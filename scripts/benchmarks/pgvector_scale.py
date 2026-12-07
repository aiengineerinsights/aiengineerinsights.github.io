# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=2", "psycopg[binary]>=3.2"]
# ///
"""How far does pgvector go on one small Postgres server?

Loads synthetic 1,536-dimension vectors into a single table at growing row
counts and, at each size, measures:

  - an exact nearest-neighbour query (no index, full scan)
  - building an HNSW index (pgvector defaults: m=16, ef_construction=64)
  - the same queries through the index, and how many of the true top 10 it finds

The numbers in the "AI system design stages" post come from this script.

Run it against a throwaway server, never a database you care about:

  docker run -d --name pgvector-bench -e POSTGRES_PASSWORD=bench \
    -p 127.0.0.1:54329:5432 --shm-size=2g pgvector/pgvector:0.8.1-pg17 \
    -c shared_buffers=1GB -c maintenance_work_mem=1GB -c max_wal_size=8GB \
    -c max_parallel_maintenance_workers=1

  uv run scripts/benchmarks/pgvector_scale.py --out results.json

The vectors are synthetic, not real embeddings: points around 2,000 centres in a
64-dimension space, projected up to 1,536 dimensions with a little noise and
scaled to unit length, so that neighbours are meaningful the way they are in
text embeddings. Treat the recall figures as indicative. Sizes, timings and
memory behaviour do not depend on what the numbers mean.
"""

from __future__ import annotations

import argparse
import json
import os
import statistics
import time

import numpy as np
import psycopg

DIM = 1536
LATENT = 64
CENTRES = 2000
SPREAD = 0.5  # how far points sit from their centre, in the 64-dimension space
NOISE = 0.02  # noise added after projecting up to 1,536 dimensions
BATCH = 5000
TOP_K = 10

ROW = np.dtype(
    [
        ("fields", ">i2"),
        ("id_len", ">i4"),
        ("id", ">i4"),
        ("vec_len", ">i4"),
        ("dim", ">i2"),
        ("unused", ">i2"),
        ("vec", ">f4", (DIM,)),
    ]
)
COPY_HEADER = b"PGCOPY\n\xff\r\n\x00" + (0).to_bytes(4, "big") + (0).to_bytes(4, "big")
COPY_TRAILER = (-1).to_bytes(2, "big", signed=True)


def make_vectors(
    rng: np.random.Generator, space: tuple[np.ndarray, np.ndarray], n: int
) -> np.ndarray:
    centres, projection = space
    picks = rng.integers(0, len(centres), size=n)
    latent = centres[picks] + SPREAD * rng.standard_normal(
        (n, LATENT), dtype=np.float32
    )
    vecs = latent @ projection + NOISE * rng.standard_normal((n, DIM), dtype=np.float32)
    vecs /= np.linalg.norm(vecs, axis=1, keepdims=True)
    return vecs.astype(np.float32)


def load_rows(conn: psycopg.Connection, rng, centres, start: int, end: int) -> float:
    """Appends rows with ids start..end-1 through a binary COPY. Returns seconds."""
    began = time.perf_counter()
    with (
        conn.cursor() as cur,
        cur.copy("COPY items (id, embedding) FROM STDIN (FORMAT BINARY)") as copy,
    ):
        copy.write(COPY_HEADER)
        for first in range(start, end, BATCH):
            n = min(BATCH, end - first)
            rows = np.zeros(n, dtype=ROW)
            rows["fields"] = 2
            rows["id_len"] = 4
            rows["id"] = np.arange(first, first + n)
            rows["vec_len"] = 4 + 4 * DIM
            rows["dim"] = DIM
            rows["vec"] = make_vectors(rng, centres, n)
            copy.write(rows.tobytes())
        copy.write(COPY_TRAILER)
    conn.commit()
    return time.perf_counter() - began


def to_literal(vec: np.ndarray) -> str:
    return "[" + ",".join(f"{x:.6f}" for x in vec) + "]"


def run_queries(
    conn: psycopg.Connection, queries: list[str]
) -> tuple[list[float], list[list[int]]]:
    """Runs each query once. Returns latencies in milliseconds and the ids found."""
    times, found = [], []
    with conn.cursor() as cur:
        for q in queries:
            began = time.perf_counter()
            cur.execute(
                "SELECT id FROM items ORDER BY embedding <=> %s::vector LIMIT %s",
                (q, TOP_K),
            )
            ids = [r[0] for r in cur.fetchall()]
            times.append((time.perf_counter() - began) * 1000)
            found.append(ids)
    conn.rollback()
    return times, found


def summarise(times: list[float]) -> dict:
    ordered = sorted(times)
    p95 = ordered[min(len(ordered) - 1, round(0.95 * len(ordered)) - 1)]
    return {
        "queries": len(times),
        "p50_ms": round(statistics.median(times), 2),
        "p95_ms": round(p95, 2),
    }


def scalar(conn: psycopg.Connection, sql: str):
    with conn.cursor() as cur:
        cur.execute(sql)
        value = cur.fetchone()[0]
    conn.rollback()
    return value


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--sizes", default="10000,100000,300000,1000000")
    parser.add_argument(
        "--queries", type=int, default=100, help="queries per measurement"
    )
    parser.add_argument(
        "--slow-queries",
        type=int,
        default=20,
        help="exact-scan queries once a scan takes over a second",
    )
    parser.add_argument("--build-timeout-min", type=int, default=60)
    parser.add_argument(
        "--maintenance-work-mem",
        default=None,
        help="e.g. 256MB; default is the server setting",
    )
    parser.add_argument(
        "--build-workers",
        type=int,
        default=None,
        help="max_parallel_maintenance_workers for the build",
    )
    parser.add_argument("--out", default=None)
    args = parser.parse_args()
    sizes = [int(s) for s in args.sizes.split(",")]

    notices: list[str] = []

    def connect() -> psycopg.Connection:
        """Connects, waiting up to ten minutes for a server that is starting or recovering."""
        deadline = time.monotonic() + 600
        while True:
            try:
                c = psycopg.connect(
                    host=os.environ.get("PGHOST", "127.0.0.1"),
                    port=int(os.environ.get("PGPORT", "54329")),
                    user=os.environ.get("PGUSER", "postgres"),
                    password=os.environ.get("PGPASSWORD", "bench"),
                    dbname=os.environ.get("PGDATABASE", "postgres"),
                )
                break
            except psycopg.OperationalError:
                if time.monotonic() > deadline:
                    raise
                time.sleep(3)
        c.add_notice_handler(lambda d: notices.append(d.message_primary or ""))
        if args.maintenance_work_mem:
            c.execute(f"SET maintenance_work_mem = '{args.maintenance_work_mem}'")
        if args.build_workers is not None:
            c.execute(f"SET max_parallel_maintenance_workers = {args.build_workers}")
        c.commit()
        return c

    def save() -> None:
        if args.out:
            with open(args.out, "w") as fh:
                json.dump(result, fh, indent=2)
                fh.write("\n")

    conn = connect()

    with conn.cursor() as cur:
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector")
        cur.execute("DROP TABLE IF EXISTS items")
        cur.execute(
            f"CREATE TABLE items (id integer PRIMARY KEY, embedding vector({DIM}) NOT NULL)"
        )
    conn.commit()

    rng = np.random.default_rng(7)
    centres = (
        rng.standard_normal((CENTRES, LATENT), dtype=np.float32),
        rng.standard_normal((LATENT, DIM), dtype=np.float32) / np.sqrt(LATENT),
    )
    queries = [
        to_literal(v)
        for v in make_vectors(np.random.default_rng(11), centres, args.queries)
    ]

    result = {
        "date": time.strftime("%Y-%m-%d"),
        "postgres": scalar(conn, "SHOW server_version"),
        "pgvector": scalar(
            conn, "SELECT extversion FROM pg_extension WHERE extname = 'vector'"
        ),
        "settings": {
            name: scalar(conn, f"SHOW {name}")
            for name in (
                "shared_buffers",
                "maintenance_work_mem",
                "max_parallel_maintenance_workers",
                "max_parallel_workers_per_gather",
            )
        },
        "dimensions": DIM,
        "index": "hnsw (embedding vector_cosine_ops), m=16, ef_construction=64, hnsw.ef_search=40",
        "sizes": [],
    }

    loaded = 0
    for size in sizes:
        row: dict = {"rows": size}
        row["load_seconds"] = round(load_rows(conn, rng, centres, loaded, size), 1)
        loaded = size
        conn.autocommit = True
        conn.execute("VACUUM ANALYZE items")
        conn.autocommit = False
        row["table_mb"] = round(
            scalar(conn, "SELECT pg_total_relation_size('items')") / 1e6
        )

        # Exact search: no vector index exists at this point, so this is a full scan.
        probe, _ = run_queries(conn, queries[:3])
        exact_set = queries if max(probe) < 1000 else queries[: args.slow_queries]
        run_queries(conn, exact_set[:5])  # warm the cache
        exact_times, truth = run_queries(conn, exact_set)
        row["exact"] = summarise(exact_times)

        result["sizes"].append(row)
        save()

        notices.clear()
        began = time.perf_counter()
        try:
            with conn.cursor() as cur:
                cur.execute(
                    f"SET LOCAL statement_timeout = '{args.build_timeout_min}min'"
                )
                cur.execute(
                    "CREATE INDEX items_hnsw ON items USING hnsw (embedding vector_cosine_ops)"
                )
            conn.commit()
            row["index_build_seconds"] = round(time.perf_counter() - began, 1)
        except psycopg.errors.QueryCanceled:
            conn.rollback()
            row["index_build_seconds"] = None
            row["index_build_note"] = (
                f"not finished after {args.build_timeout_min} minutes; stopped"
            )
        except psycopg.OperationalError:
            # The server went away mid-build (for example, killed for using too much memory).
            row["index_build_seconds"] = None
            row["index_build_failed_after_seconds"] = round(
                time.perf_counter() - began, 1
            )
            row["index_build_note"] = (
                "the server process died during the build and Postgres restarted; run stopped"
            )
            row["index_build_notices"] = [n for n in notices if n]
            print(json.dumps(row), flush=True)
            save()
            began = time.perf_counter()
            conn = connect()
            row["recovery_seconds"] = round(time.perf_counter() - began, 1)
            save()
            break
        row["index_build_notices"] = [n for n in notices if n]

        if row["index_build_seconds"] is not None:
            row["index_mb"] = round(
                scalar(conn, "SELECT pg_relation_size('items_hnsw')") / 1e6
            )
            run_queries(conn, queries)  # warm the cache
            hnsw_times, found = run_queries(conn, queries)
            row["hnsw"] = summarise(hnsw_times)
            hits = sum(len(set(t) & set(f)) for t, f in zip(truth, found))
            row["hnsw"]["recall_at_10"] = round(hits / (TOP_K * len(truth)), 3)
            with conn.cursor() as cur:
                cur.execute("DROP INDEX items_hnsw")
            conn.commit()

        print(json.dumps(row), flush=True)
        save()

    conn.close()


if __name__ == "__main__":
    main()

# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=2", "psycopg[binary]>=3.2"]
# ///
"""Does halfvec actually cut pgvector's index memory in half?

Loads the same 300,000 synthetic 1,536-dim vectors used in pgvector_scale.py
into two tables -- one `vector` (float32), one `halfvec` (float16) -- builds an
HNSW index on each, and compares index size, build time, query latency and
recall@10 against the same query set.

Run against the throwaway server started for pgvector_scale.py:
  uv run scripts/benchmarks/pgvector_halfvec.py --rows 300000 --out halfvec_results.json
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
SPREAD = 0.5
NOISE = 0.02
BATCH = 5000
TOP_K = 10


def make_vectors(rng, space, n):
    centres, projection = space
    picks = rng.integers(0, len(centres), size=n)
    latent = centres[picks] + SPREAD * rng.standard_normal((n, LATENT), dtype=np.float32)
    vecs = latent @ projection + NOISE * rng.standard_normal((n, DIM), dtype=np.float32)
    vecs /= np.linalg.norm(vecs, axis=1, keepdims=True)
    return vecs.astype(np.float32)


def to_literal(vec: np.ndarray) -> str:
    return "[" + ",".join(f"{x:.6f}" for x in vec) + "]"


def scalar(conn, sql):
    with conn.cursor() as cur:
        cur.execute(sql)
        v = cur.fetchone()[0]
    conn.rollback()
    return v


def run_queries(conn, table, queries):
    times, found = [], []
    with conn.cursor() as cur:
        for q in queries:
            began = time.perf_counter()
            cur.execute(
                f"SELECT id FROM {table} ORDER BY embedding <=> %s::{'halfvec' if table == 'items_half' else 'vector'} LIMIT %s",
                (q, TOP_K),
            )
            ids = [r[0] for r in cur.fetchall()]
            times.append((time.perf_counter() - began) * 1000)
            found.append(ids)
    conn.rollback()
    return times, found


def summarise(times):
    ordered = sorted(times)
    p95 = ordered[min(len(ordered) - 1, round(0.95 * len(ordered)) - 1)]
    return {"p50_ms": round(statistics.median(times), 2), "p95_ms": round(p95, 2)}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--rows", type=int, default=300000)
    parser.add_argument("--queries", type=int, default=100)
    parser.add_argument("--out", default=None)
    args = parser.parse_args()

    conn = psycopg.connect(
        host=os.environ.get("PGHOST", "127.0.0.1"),
        port=int(os.environ.get("PGPORT", "54330")),
        user=os.environ.get("PGUSER", "postgres"),
        password=os.environ.get("PGPASSWORD", "bench"),
        dbname=os.environ.get("PGDATABASE", "postgres"),
    )

    with conn.cursor() as cur:
        cur.execute("CREATE EXTENSION IF NOT EXISTS vector")
        cur.execute("DROP TABLE IF EXISTS items_full, items_half")
        cur.execute(f"CREATE TABLE items_full (id integer PRIMARY KEY, embedding vector({DIM}) NOT NULL)")
        cur.execute(f"CREATE TABLE items_half (id integer PRIMARY KEY, embedding halfvec({DIM}) NOT NULL)")
    conn.commit()

    rng = np.random.default_rng(7)
    centres = (
        rng.standard_normal((CENTRES, LATENT), dtype=np.float32),
        rng.standard_normal((LATENT, DIM), dtype=np.float32) / np.sqrt(LATENT),
    )

    print("loading rows...", flush=True)
    with conn.cursor() as cur:
        for start in range(0, args.rows, BATCH):
            n = min(BATCH, args.rows - start)
            vecs = make_vectors(rng, centres, n)
            lits = [to_literal(v) for v in vecs]
            cur.executemany(
                "INSERT INTO items_full (id, embedding) VALUES (%s, %s)",
                [(start + i, lits[i]) for i in range(n)],
            )
            cur.executemany(
                "INSERT INTO items_half (id, embedding) VALUES (%s, %s)",
                [(start + i, lits[i]) for i in range(n)],
            )
    conn.commit()
    conn.autocommit = True
    conn.execute("VACUUM ANALYZE items_full")
    conn.execute("VACUUM ANALYZE items_half")
    conn.autocommit = False

    queries = [to_literal(v) for v in make_vectors(np.random.default_rng(11), centres, args.queries)]

    result = {
        "date": time.strftime("%Y-%m-%d"),
        "rows": args.rows,
        "postgres": scalar(conn, "SHOW server_version"),
        "pgvector": scalar(conn, "SELECT extversion FROM pg_extension WHERE extname = 'vector'"),
    }

    for table, label in (("items_full", "vector_f32"), ("items_half", "halfvec_f16")):
        row = {}
        row["table_mb"] = round(scalar(conn, f"SELECT pg_total_relation_size('{table}')") / 1e6)
        truth_times, truth = run_queries(conn, table, queries[:20])
        began = time.perf_counter()
        idx_name = f"{table}_hnsw"
        with conn.cursor() as cur:
            op = "halfvec_cosine_ops" if table == "items_half" else "vector_cosine_ops"
            cur.execute(f"CREATE INDEX {idx_name} ON {table} USING hnsw (embedding {op})")
        conn.commit()
        row["index_build_seconds"] = round(time.perf_counter() - began, 1)
        row["index_mb"] = round(scalar(conn, f"SELECT pg_relation_size('{idx_name}')") / 1e6)
        run_queries(conn, table, queries)  # warm
        times, found = run_queries(conn, table, queries)
        row["query"] = summarise(times)
        # recall vs exact search on the SAME table/type (truth computed without index above
        # is not exact since table has no index yet at truth_times point -- it is exact, full scan)
        hits = sum(len(set(t) & set(f[:TOP_K])) for t, f in zip(truth, found[: len(truth)]))
        row["recall_at_10_vs_exact_same_type"] = round(hits / (TOP_K * len(truth)), 3)
        result[label] = row
        print(json.dumps({label: row}), flush=True)

    if args.out:
        with open(args.out, "w") as fh:
            json.dump(result, fh, indent=2)
            fh.write("\n")
    print(json.dumps(result, indent=2))
    conn.close()


if __name__ == "__main__":
    main()

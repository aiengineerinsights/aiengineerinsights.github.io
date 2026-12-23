"""Group difference records into the summary an agent works from.

Usage: python3 summarise.py diffs.jsonl > summary.json

A group is every record with the same step, piece label, kind and size difference in bytes.
The summary holds counts, the features of the affected requests and a few sample records.
It holds no request or reply text.
"""
import collections
import json
import sys

records = [json.loads(line) for line in open(sys.argv[1], encoding="utf-8") if line.strip()]
groups = collections.defaultdict(list)
for record in records:
    delta = record["rs_len"] - record["py_len"] if record.get("kind") == "text" else None
    groups[(record["step"], record.get("label"), record["kind"], delta)].append(record)

out = []
for (step, label, kind, delta), rows in sorted(groups.items(), key=lambda item: -len(item[1])):
    tally = collections.defaultdict(collections.Counter)
    for row in rows:
        for key, value in row["features"].items():
            tally[key][str(value)] += 1
    samples = [{k: v for k, v in row.items() if k not in ("id", "features")} for row in rows[:3]]
    out.append({"step": step, "label": label, "kind": kind, "rust_minus_python_bytes": delta,
                "requests": len(rows), "features": {k: dict(v.most_common(4)) for k, v in tally.items()},
                "samples": samples})

json.dump({"records": len(records), "groups": len(out), "top_groups": out[:40]}, sys.stdout, indent=1)

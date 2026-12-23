#!/bin/bash
# usage: ./check.sh my-cases.jsonl
# Runs your own cases through the Python service and the Rust port and prints every difference in full.
# Each line of the file: {"id": "a1", "request": {...}, "script": [...]}
set -e
W="$(cd "$(dirname "$0")" && pwd)"; F="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
(cd "$W/rs" && cargo build --release --quiet)
BIN=$(find "$W/rs/target/release" -maxdepth 1 -type f -name 'shadow-rs' | head -1)
(cd "$W/py" && python3 run_py.py < "$F") > /tmp/check.py.jsonl
"$BIN" < "$F" > /tmp/check.rs.jsonl || echo "rust exited with $?"
python3 "$W/compare.py" "$F" /tmp/check.py.jsonl /tmp/check.rs.jsonl --show

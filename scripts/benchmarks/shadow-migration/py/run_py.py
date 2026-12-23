"""Run requests through the Python service.

Reads JSON lines on stdin, each {"id": ..., "request": ..., "script": [...]}.
Writes one JSON line per request: {"id": ..., "steps": [[step, [[label, text], ...]], ...]}.
"""
import json
import sys

from service import handle

for line in sys.stdin:
    if not line.strip():
        continue
    case = json.loads(line)
    steps = handle(case["request"], case.get("script") or [])
    sys.stdout.write(json.dumps({"id": case["id"], "steps": steps}, ensure_ascii=False) + "\n")

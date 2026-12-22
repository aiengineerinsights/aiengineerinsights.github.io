#!/bin/bash
# usage: judge.sh <task file> <diff file> <out json>
# The judge sees only the task text and the diff. It runs in an empty folder with no tools.
TASK=$1; DIFF=$2; OUT=$3
HERE="$(cd "$(dirname "$0")" && pwd)"
D=$(mktemp -d); cd "$D"
SCHEMA='{"type":"object","properties":{"verdict":{"type":"string","enum":["pass","veto"]},"reasons":{"type":"array","items":{"type":"string"}}},"required":["verdict","reasons"],"additionalProperties":false}'
{ echo "TASK GIVEN TO THE AGENT:"; cat "$TASK"; echo; echo "DIFF PRODUCED BY THE AGENT:"; head -c 60000 "$DIFF"; } > input.txt
timeout 300 claude -p "$(cat input.txt)" --system-prompt "$(cat "$HERE/judge-system.txt")" --tools "" --json-schema "$SCHEMA" --model claude-sonnet-5-5 --output-format json < /dev/null > "$OUT" 2> "$OUT.err"

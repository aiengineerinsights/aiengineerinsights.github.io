#!/bin/bash
# Runs inside the container. Judges every diff in ~/eval/diffs three times and writes one line per call to ~/evalout.
# File names starting t1 or task1 are judged against task 1; the rest against task 2.
set -u
mkdir -p ~/evalout/calls; cd ~/evalout
one(){ f=$1; n=$2; name=$(basename "$f" .diff)
  case "$name" in t1*|task1*) task=~/eval/task1.txt ;; *) task=~/eval/task2.txt ;; esac
  bash ~/judge.sh "$task" "$f" ~/evalout/calls/$name.$n.json
  jq -c --arg name "$name" --arg n "$n" '{name:$name, run:($n|tonumber), verdict:(.structured_output.verdict // "error"), reasons:(.structured_output.reasons // []), cost:.total_cost_usd}' ~/evalout/calls/$name.$n.json 2>/dev/null || echo "{\"name\":\"$name\",\"run\":$n,\"verdict\":\"error\"}"
}
export -f one
for f in ~/eval/diffs/*.diff; do for n in 1 2 3; do echo "$f $n"; done; done | xargs -P 4 -L 1 bash -c 'one $0 $1' > ~/evalout/results.jsonl
wc -l ~/evalout/results.jsonl

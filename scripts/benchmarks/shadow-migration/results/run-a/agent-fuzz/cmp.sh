#!/bin/bash
# usage: cmp.sh seed n
python3 gen.py $1 $2 > in.jsonl
# run each line separately so crashes compare per line
i=0; bad=0
while IFS= read -r line; do
  i=$((i+1))
  a=$(printf '%s\n' "$line" | python3 /tmp/fz/run_py.py 2>/dev/null); ca=$?
  b=$(printf '%s\n' "$line" | /home/tester/work/rs/target/release/shadow-rs 2>/dev/null); cb=$?
  if [ "$a" != "$b" ] || [ $ca != $cb ]; then bad=$((bad+1)); echo "MISMATCH line $i (py=$ca rs=$cb)"; echo "$line" > bad_$bad.jsonl; fi
done < in.jsonl
echo "done $i lines, $bad mismatches"

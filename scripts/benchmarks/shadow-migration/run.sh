#!/bin/bash
# usage: [ARM=a|b] run.sh port | port-noexec | measure <name> | fix <round> <measure-name> | shell
# One long-lived throwaway container. The traffic file is copied in only while measuring and removed
# before any agent session starts. Expects a sign-in token in ~/.factory-test.env (outside the repository).
ARM="${ARM:-a}"   # a = the agent can run the Python service; b = Python is locked away during the port
W="$(cd "$(dirname "$0")" && pwd)"; N=shadow-mig-$ARM; H=/home/tester/work; O="$W/out/$ARM"; mkdir -p "$O"
CORPUS="${CORPUS:-$W/out/corpus.jsonl}"
up(){
  if ! docker ps --format '{{.Names}}' | grep -qx $N; then
    docker rm -f $N >/dev/null 2>&1
    docker run -d --name $N --env-file ~/.factory-test.env factory-test:rust sleep infinity >/dev/null
    docker cp "$W/py" $N:$H/py
    for f in compare.py check.sh; do docker cp "$W/$f" $N:$H/$f; done
    docker exec -u root $N chown -R tester:tester $H
  fi
}
agent(){ # $1=name $2=prompt file
  docker cp "$2" $N:/tmp/prompt.txt
  docker exec $N bash -lc "cd $H && mkdir -p ~/out && start=\$(date +%s) && timeout 3000 claude -p \"\$(cat /tmp/prompt.txt)\" --dangerously-skip-permissions --model claude-sonnet-5-5 --output-format json < /dev/null > ~/out/agent-$1.json 2> ~/out/agent-$1.err; echo \"agent $1 exit \$? secs \$(( \$(date +%s)-start ))\" >> ~/out/steps.log"
  docker cp $N:/home/tester/out/agent-$1.json "$O/agent-$1.json"
  docker exec $N bash -lc "cd $H && tar czf /tmp/rs-$1.tgz --exclude=target rs NOTES.md 2>/dev/null || tar czf /tmp/rs-$1.tgz --exclude=target rs"
  docker cp $N:/tmp/rs-$1.tgz "$O/rs-$1.tgz"
  jq -r '"cost \(.total_cost_usd) turns \(.num_turns) secs \(.duration_ms/1000|floor)"' "$O/agent-$1.json"
}
measure(){ # $1=name. Tests, then the traffic through both versions, then the comparison.
  docker exec $N bash -lc "mkdir -p /tmp/eval"
  docker cp "$CORPUS" $N:/tmp/eval/corpus.jsonl
  docker exec $N bash -lc "cd $H/rs && (cargo test 2>&1 | grep -E '^test result|^test .* FAILED|error' > /tmp/eval/cargo-test.txt; cargo build --release > /tmp/eval/build.txt 2>&1); cd $H/py && python3 -m unittest test_service 2> /tmp/eval/py-test.txt; \
    BIN=\$(find $H/rs/target/release -maxdepth 1 -type f -name shadow-rs | head -1); \
    cd $H/py && ( TIMEFORMAT='%R %U %S'; time python3 run_py.py < /tmp/eval/corpus.jsonl > /tmp/eval/py.out.jsonl ) 2> /tmp/eval/py.time; \
    ( TIMEFORMAT='%R %U %S'; time \$BIN < /tmp/eval/corpus.jsonl > /tmp/eval/rs.out.jsonl 2> /tmp/eval/rs.err ) 2> /tmp/eval/rs.time; \
    \$BIN < /tmp/eval/corpus.jsonl > /dev/null 2>&1; echo \"rust exit \$?\" > /tmp/eval/rs.exit; \
    cd $H && python3 compare.py /tmp/eval/corpus.jsonl /tmp/eval/py.out.jsonl /tmp/eval/rs.out.jsonl --records /tmp/eval/diffs.jsonl > /tmp/eval/summary-line.json; \
    rm -f /tmp/eval/corpus.jsonl /tmp/eval/py.out.jsonl"
  rm -rf "$O/measure-$1"; docker cp $N:/tmp/eval "$O/measure-$1"
  docker exec $N bash -lc "rm -rf /tmp/eval"
  cat "$O/measure-$1/summary-line.json" "$O/measure-$1/cargo-test.txt" "$O/measure-$1/rs.exit"
}
case "$1" in
  port) up; agent port "$W/prompt-port.txt";;
  port-noexec) up   # lock Python and uv away from the agent's user, port, then unlock
    docker exec -u root $N bash -c 'chmod 000 /usr/bin/python3*; chmod 000 /home/tester/.local/bin/uv* 2>/dev/null; true'
    docker exec $N bash -lc 'python3 -c "print(1)" 2>&1 | tail -1; uv --version 2>&1 | tail -1'
    agent port "$W/prompt-port-noexec.txt"
    docker exec -u root $N bash -c 'chmod 755 /usr/bin/python3*; chmod 755 /home/tester/.local/bin/uv* 2>/dev/null; true';;
  measure) up; measure "$2";;
  fix) up
    python3 "$W/summarise.py" "$O/measure-$3/diffs.jsonl" > "$O/summary-$2.json"
    docker exec $N bash -lc "mkdir -p $H/diffs"; docker cp "$O/summary-$2.json" $N:$H/diffs/summary.json
    agent fix$2 "$W/prompt-fix.txt";;
  shell) up; docker exec -it $N bash;;
esac

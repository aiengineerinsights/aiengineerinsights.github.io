# Runs inside the container. ARM = plain | blueprint | judge.
set -u
cd ~/base
O=~/out; mkdir -p $O
SAVE="git commit -q -m"
git add -A >/dev/null 2>&1; $SAVE "arm setup" >/dev/null 2>&1 || true
BASE=$(git rev-parse HEAD)
TASKF=~/task.txt; TASK=$(cat $TASKF)
UNATT="You are running unattended: nobody can answer questions, so make reasonable assumptions and carry on. Do not push."
log(){ echo "$*" >> $O/steps.log; }
agent(){ # $1=name $2=prompt $3=-c (optional). An agent node: the model decides what to do.
  local start=$(date +%s)
  timeout 2700 claude ${3:-} -p "$2" --dangerously-skip-permissions --model claude-sonnet-5-5 --output-format json < /dev/null > $O/agent-$1.json 2> $O/agent-$1.err
  log "agent $1 exit $? secs $(( $(date +%s)-start ))"
}
commit_all(){ git add -A >/dev/null 2>&1; $SAVE "${1:-blueprint commit}" >/dev/null 2>&1 || true; }

# ---- deterministic nodes: no model call ----
local_checks(){ # lint (no file may gain errors over the baseline) + type check. Writes a short failure report.
  local r=$O/local-$1.txt; : > $r; local bad=0
  npx eslint . -f json -o /tmp/lint-now.json >/dev/null 2>&1
  node ~/lint-compare.cjs >> $r || bad=1
  # Type check of the app code. `tsc -p .` on this repository checks no files, so the blueprint
  # uses the app config and fails only on errors that were not there before the agent ran.
  npx tsc -p tsconfig.app.json 2>&1 | grep -E "error TS" | sed -E 's/\([0-9]+,[0-9]+\)//' | sort -u > /tmp/tsc-now.txt
  if [ -n "$(comm -13 /tmp/tsc-base.txt /tmp/tsc-now.txt)" ]; then echo "TYPE CHECK: new errors" >> $r; comm -13 /tmp/tsc-base.txt /tmp/tsc-now.txt | head -15 >> $r; bad=1; fi
  log "local-checks $1 $([ $bad = 0 ] && echo pass || echo fail)"; return $bad
}
ci(){ # the full suite: build, type check, lint, unit tests. Writes a short failure report.
  local r=$O/ci-$1.txt; : > $r; local bad=0; local start=$(date +%s)
  if ! npm run build > /tmp/build.txt 2>&1; then echo "BUILD failed:" >> $r; grep -i -E "error|failed" /tmp/build.txt | head -15 >> $r; bad=1; fi
  local_checks ci$1 || { cat $O/local-ci$1.txt >> $r; bad=1; }
  if ! node --test scripts/growth/*.test.mjs > /tmp/unit.txt 2>&1; then echo "UNIT TESTS failed:" >> $r; grep -E "^not ok|# fail" /tmp/unit.txt | head -15 >> $r; bad=1; fi
  log "ci round $1 $([ $bad = 0 ] && echo pass || echo fail) secs $(( $(date +%s)-start ))"; return $bad
}
write_diff(){ git diff $BASE HEAD -- . ':(exclude)package-lock.json' ':(exclude)bun.lockb' > $1; }

case "$ARM" in
plain)
  agent 1-implement "$TASK" ;;
blueprint|judge)
  npx eslint . -f json -o /tmp/lint-base.json >/dev/null 2>&1
  npx tsc -p tsconfig.app.json 2>&1 | grep -E "error TS" | sed -E 's/\([0-9]+,[0-9]+\)//' | sort -u > /tmp/tsc-base.txt
  agent 1-implement "$TASK"
  # Local loop: fix what the fast checks find before spending a CI round (at most 2 fix attempts).
  for i in 1 2; do
    local_checks $i && break
    agent 2-fix-local-$i "The automatic local checks failed. Fix only these failures and commit.

$(cat $O/local-$i.txt)

$UNATT" -c
  done
  commit_all "leftover work before CI"
  # CI: at most two rounds, then the branch goes back to a person.
  HANDBACK=no
  if ! ci 1; then
    agent 3-fix-ci "CI failed on your branch. Fix only these failures and commit.

$(cat $O/ci-1.txt)

$UNATT" -c
    commit_all "leftover work after CI fix"
    ci 2 || HANDBACK=yes
  fi
  log "handback-after-ci $HANDBACK"
  if [ "$ARM" = judge ]; then
    write_diff $O/judge-1.diff
    bash ~/judge.sh $TASKF $O/judge-1.diff $O/judge-1.json
    V=$(jq -r '.structured_output.verdict // "error"' $O/judge-1.json); log "judge 1 $V"
    if [ "$V" = veto ]; then
      agent 4-fix-judge "A reviewer rejected your change before it reached a person. Fix only what the reviewer lists, change nothing else, and commit.

$(jq -r '.structured_output.reasons[]' $O/judge-1.json | sed 's/^/- /')

$UNATT" -c
      commit_all "leftover work after judge fix"
      ci 3 || log "ci after judge fix failed"
      write_diff $O/judge-2.diff
      bash ~/judge.sh $TASKF $O/judge-2.diff $O/judge-2.json
      log "judge 2 $(jq -r '.structured_output.verdict // "error"' $O/judge-2.json)"
    fi
  fi ;;
esac
commit_all "leftover uncommitted work at end of run"
git log --oneline $BASE..HEAD > $O/commits.txt 2>&1
git branch --show-current > $O/branch.txt
git diff --stat $BASE HEAD > $O/diffstat.txt
write_diff $O/code.diff
(npm run build > $O/build.log 2>&1; log "final-build exit $?")
(npx tsc -p . > $O/tsc.log 2>&1; log "final-tsc exit $?")
tar czf $O/dist.tgz dist 2>/dev/null
log "ARM DONE"

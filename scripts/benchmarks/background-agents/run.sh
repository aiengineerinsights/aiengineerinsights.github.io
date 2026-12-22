#!/bin/bash
# usage: run.sh <arm: plain|blueprint|judge> <task: 1|2>
# Starts one arm in its own throwaway container. Expects a sign-in token in ~/.factory-test.env (outside the repository).
W="$(cd "$(dirname "$0")" && pwd)"; ARM=$1; T=$2
SF="$W/../software-factory"; [ "$T" = 1 ] && TASK="$SF/task.txt" || TASK="$SF/task2.txt"
N=bg-$ARM-t$T
mkdir -p "$W/out"
docker rm -f $N >/dev/null 2>&1
docker create --name $N -i --env-file ~/.factory-test.env -e ARM=$ARM factory-test:base-browser bash -c 'bash ~/inner.sh' >/dev/null
docker cp "$TASK" $N:/home/tester/task.txt
for f in inner.sh judge.sh judge-system.txt lint-compare.cjs; do docker cp "$W/$f" $N:/home/tester/$f; done
docker start -a $N > "$W/out/$N.console.log" 2>&1
rm -rf "$W/out/$N"; docker cp $N:/home/tester/out "$W/out/$N"
cat "$W/out/$N/steps.log"

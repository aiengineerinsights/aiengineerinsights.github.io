#!/bin/bash
# usage: run-oc.sh <task file> <label>   (no credentials are passed to the container)
W="$(cd "$(dirname "$0")" && pwd)"; TASKF=$1; L=$2
docker rm -f oc-$L >/dev/null 2>&1
docker create --name oc-$L -i factory-test:opencode bash -c 'bash ~/inner-opencode.sh' >/dev/null
docker cp "$W/$TASKF" oc-$L:/home/tester/task.txt
docker cp "$W/inner-opencode.sh" oc-$L:/home/tester/inner-opencode.sh
docker start -a oc-$L > "$W/oc-$L.console.log" 2>&1
rm -rf "$W/out-$L"; docker cp oc-$L:/home/tester/out "$W/out-$L"
cat "$W/out-$L/steps.log"

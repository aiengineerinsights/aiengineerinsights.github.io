#!/bin/bash
# usage: run-arm.sh <arm> <image-tag>
W="$(cd "$(dirname "$0")" && pwd)"; ARM=$1; IMG=$2
docker rm -f arm-$ARM >/dev/null 2>&1
docker create --name arm-$ARM -i --env-file ~/.factory-test.env -e ARM=$ARM factory-test:$IMG bash -c 'bash ~/inner.sh' >/dev/null
docker cp "$W/task.txt" arm-$ARM:/home/tester/task.txt
docker cp "$W/inner.sh" arm-$ARM:/home/tester/inner.sh
docker start -a arm-$ARM > "$W/arm-$ARM.console.log" 2>&1
rm -rf "$W/out-$ARM"; docker cp arm-$ARM:/home/tester/out "$W/out-$ARM"
cat "$W/out-$ARM/steps.log"

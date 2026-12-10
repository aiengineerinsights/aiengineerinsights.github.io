#!/bin/bash
# usage: run-arm.sh <arm> <image-tag>
W="$(cd "$(dirname "$0")" && pwd)"; ARM=$1; IMG=$2
docker rm -f arm2-$ARM >/dev/null 2>&1
docker create --name arm2-$ARM -i --env-file ~/.factory-test.env -e ARM=$ARM factory-test:$IMG bash -c 'bash ~/inner2.sh' >/dev/null
docker cp "$W/task2.txt" arm2-$ARM:/home/tester/task2.txt
docker cp "$W/inner2.sh" arm2-$ARM:/home/tester/inner2.sh
docker start -a arm2-$ARM > "$W/arm2-$ARM.console.log" 2>&1
rm -rf "$W/out2-$ARM"; docker cp arm2-$ARM:/home/tester/out2 "$W/out2-$ARM"
cat "$W/out2-$ARM/steps.log"

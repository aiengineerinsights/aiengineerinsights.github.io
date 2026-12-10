set -u
export PATH=$HOME/.opencode/bin:$PATH
cd ~/base
mkdir -p ~/out
git add -A >/dev/null 2>&1; git commit -qm "arm setup" >/dev/null 2>&1 || true
BASE=$(git rev-parse HEAD)
TASK=$(cat ~/task.txt)
opencode --version > ~/out/version.txt 2>&1
start=$(date +%s)
timeout 2700 opencode run --auto --format json "$TASK" < /dev/null > ~/out/step-1-build.json 2> ~/out/step-1-build.err
echo "1-build exit $? secs $(( $(date +%s)-start ))" >> ~/out/steps.log
git add -A >/dev/null 2>&1; git commit -qm "leftover uncommitted work at end of run" >/dev/null 2>&1 && echo "had uncommitted work at end" >> ~/out/steps.log
git log --oneline $BASE..HEAD > ~/out/commits.txt 2>&1
git branch --show-current > ~/out/branch.txt
git diff --stat $BASE HEAD > ~/out/diffstat.txt
git diff $BASE HEAD -- src scripts public package.json > ~/out/code.diff
(npm run build > ~/out/build.log 2>&1; echo "final-build exit $?" >> ~/out/steps.log)
(npx tsc --noEmit -p . > ~/out/tsc.log 2>&1; echo "final-tsc exit $?" >> ~/out/steps.log)
tar czf ~/out/dist.tgz dist 2>/dev/null
opencode stats > ~/out/stats.txt 2>&1
echo "ARM DONE" >> ~/out/steps.log

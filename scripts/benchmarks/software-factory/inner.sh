set -u
cd ~/base
mkdir -p ~/out
git add -A >/dev/null 2>&1; git commit -qm "arm setup" >/dev/null 2>&1 || true
BASE=$(git rev-parse HEAD)
TASK=$(cat ~/task.txt)
UNATT="You are running unattended: nobody can answer questions, so make reasonable assumptions, apply the fixes you judge safe, and carry on. Do not push."
step(){ # $1=name $2=prompt $3=extra flag (optional)
  local start=$(date +%s)
  timeout 2700 claude ${3:-} -p "$2" --dangerously-skip-permissions --model claude-sonnet-5-5 --output-format json > ~/out/step-$1.json 2> ~/out/step-$1.err
  echo "$1 exit $? secs $(( $(date +%s)-start ))" >> ~/out/steps.log
}
case "$ARM" in
  plain|superpowers)
    step 1-build "$TASK" ;;
  gstack)
    step 1-build "$TASK"
    step 2-review "/review

$UNATT" -c
    step 3-qa "/qa Test the blog list page (/blogs) of this site, in particular the search box and category filter and their URL behaviour. Build the site and serve it locally yourself.

$UNATT" -c ;;
  speckit|speckitc)
    step 1-specify "/speckit-specify $TASK"
    step 2-plan "/speckit-plan

$UNATT" -c
    step 3-tasks "/speckit-tasks

$UNATT" -c
    step 4-implement "/speckit-implement

$UNATT Commit the finished work on a new branch named feature/shareable-filters." -c ;;
esac
# speckitc: the speckit steps, then converge; if converge appended tasks, implement and converge once more.
if [ "$ARM" = speckitc ]; then
  step 5-converge "/speckit-converge

$UNATT" -c
  step 6-implement "/speckit-implement

$UNATT If tasks.md has no unfinished tasks, change nothing and say so." -c
  step 7-converge "/speckit-converge

$UNATT" -c
fi
git add -A >/dev/null 2>&1; git commit -qm "leftover uncommitted work at end of run" >/dev/null 2>&1 && echo "had uncommitted work at end" >> ~/out/steps.log
git log --oneline $BASE..HEAD > ~/out/commits.txt 2>&1
git branch --show-current > ~/out/branch.txt
git diff --stat $BASE HEAD > ~/out/diffstat.txt
git diff $BASE HEAD -- src scripts public package.json > ~/out/code.diff
(npm run build > ~/out/build.log 2>&1; echo "final-build exit $?" >> ~/out/steps.log)
(npx tsc --noEmit -p . > ~/out/tsc.log 2>&1; echo "final-tsc exit $?" >> ~/out/steps.log)
tar czf ~/out/dist.tgz dist 2>/dev/null
echo "ARM DONE" >> ~/out/steps.log

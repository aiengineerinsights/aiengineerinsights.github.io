#!/bin/zsh
# Weekly newsletter draft for The AI Engineer's Brief.
#
# Run by a launchd job on the owner's Mac every Tuesday evening (and on the
# next wake if the Mac was asleep). It starts Claude Code without a window,
# asks for a draft of the coming Wednesday's issue, and stops. It writes one
# file, newsletter/issues/YYYY-MM-DD.md. It never commits, pushes, opens a
# browser or touches beehiiv.
#
#   draft-weekly.sh           write the draft for the coming Wednesday
#   draft-weekly.sh --check   confirm Claude starts from this job; writes nothing

set -u

REPO="$HOME/PycharmProjects/aiengineerinsights.github.io"
CLAUDE="$HOME/.local/bin/claude"
LOG_DIR="$HOME/Library/Logs/aei-newsletter"

mkdir -p "$LOG_DIR"
cd "$REPO" || { echo "repo not found: $REPO"; exit 1; }

# The coming Wednesday; today if today is Wednesday (the job ran late).
dow=$(date +%u)                      # 1 = Monday ... 7 = Sunday
days=$(( (3 - dow + 7) % 7 ))
SEND_DATE=$(date -v+${days}d +%F)
LOG="$LOG_DIR/$SEND_DATE.log"
DRAFT="newsletter/issues/$SEND_DATE.md"

notify() {
  osascript -e "display notification \"$1\" with title \"AI Engineer's Brief\"" 2>/dev/null
}

if [ "${1:-}" = "--check" ]; then
  out=$("$CLAUDE" -p "Reply with the single word: ready" 2>&1 | tail -1)
  echo "$out"
  [ "$out" = "ready" ]
  exit $?
fi

if [ -f "$DRAFT" ]; then
  echo "$(date) draft already exists: $DRAFT" >> "$LOG"
  exit 0
fi

PROMPT="Use the newsletter-writer skill. Draft the issue of The AI Engineer's Brief for send date $SEND_DATE and save it as $DRAFT.

Nobody is watching this run, so no question can be answered. Instead of asking for a topic, start the file with a section called 'Topic choice' that lists up to three candidate topics, each scored against the skill's four-part topic test, then draft the strongest one. If no topic passes the test, write only the 'Topic choice' section and say so plainly.

Limits for this run: write that one file and nothing else. Do not commit, push, stash or reset. Do not open a browser and do not touch beehiiv. If a hook asks for facts before the file is created, state them and try once more."

echo "$(date) starting draft for $SEND_DATE" >> "$LOG"
"$CLAUDE" -p "$PROMPT" \
  --allowedTools "Skill" "Read" "Grep" "Glob" "Write" "Edit" \
                 "Bash(git log:*)" "Bash(grep:*)" "Bash(wc:*)" \
                 "Bash(curl -s -o /dev/null:*)" \
  >> "$LOG" 2>&1
code=$?

if [ -f "$DRAFT" ]; then
  echo "$(date) draft written: $DRAFT" >> "$LOG"
  notify "Draft for $SEND_DATE is ready to review."
else
  echo "$(date) no draft written (exit $code)" >> "$LOG"
  notify "Draft for $SEND_DATE was not written. See the log."
fi
exit $code

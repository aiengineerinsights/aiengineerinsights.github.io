#!/bin/zsh
# Weekly newsletter draft for The AI Engineer's Brief.
#
# Run by a launchd job on the owner's Mac every Tuesday evening (and on the
# next wake if the Mac was asleep). It starts Claude Code without a window,
# asks for a draft of the coming Wednesday's issue, and stops. The agent has
# read-only tools and no shell; it prints the draft and this script saves it
# as newsletter/issues/YYYY-MM-DD.md. Nothing is committed, pushed or sent.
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
  out=$("$CLAUDE" -p "Reply with the single word: ready" --tools "" --strict-mcp-config --setting-sources project 2>&1 | tail -1)
  echo "$out"
  [ "$out" = "ready" ]
  exit $?
fi

if [ -f "$DRAFT" ]; then
  echo "$(date) draft already exists: $DRAFT" >> "$LOG"
  exit 0
fi

# The agent gets read-only tools and no shell. It prints the draft; this
# script writes the file, so nothing else in the repo can be changed and
# nothing can be sent anywhere by the agent.
LAST_ISSUE=$(ls newsletter/issues/ | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}\.md$' | sort | tail -1 | sed 's/\.md$//')
SINCE="14 days ago"
[ -n "$LAST_ISSUE" ] && SINCE="$LAST_ISSUE 00:00"
RECENT_COMMITS=$(git log --since="$SINCE" --pretty='%ad %s' --date=short -- src/pages | head -40)

PROMPT="Use the newsletter-writer skill. Draft the issue of The AI Engineer's Brief for send date $SEND_DATE.

Nobody is watching this run, so no question can be answered. Instead of asking for a topic, start with a section called 'Topic choice' that lists up to three candidate topics, each scored against the skill's four-part topic test, then draft the strongest one. If no topic passes the test, write only the 'Topic choice' section and say so plainly.

You have read-only tools and no shell. Do not try to write files, run commands, open a browser or touch beehiiv. You cannot check links; list every link you used under 'Links to check' and the script will test them.

Your whole reply is saved as the draft file, so reply with the Markdown of the issue file and nothing else: no preface and no closing remarks.

Commits to src/pages since the last issue ($LAST_ISSUE), for finding new posts:
$RECENT_COMMITS"

BEFORE=$(git status --porcelain)
TMP=$(mktemp "$LOG_DIR/draft.XXXXXX")

echo "$(date) starting draft for $SEND_DATE" >> "$LOG"
# --tools limits what exists for the agent (not only what is pre-approved):
# four read-only tools, no shell, no write, no web. No MCP servers and no
# user-level settings are loaded, so allow rules set elsewhere do not apply.
# The deny rules keep Read away from credentials and other private files.
DENY='{"permissions":{"deny":["Read(~/.ssh/**)","Read(~/.aws/**)","Read(~/.gnupg/**)","Read(~/.config/**)","Read(~/.composio/**)","Read(~/.claude/**)","Read(~/.claude.json)","Read(~/.netrc)","Read(~/.npmrc)","Read(~/.gitconfig)","Read(~/.zsh_history)","Read(~/Library/**)","Read(~/.*env*)","Read(**/.env)","Read(**/.env.*)"]}}'
"$CLAUDE" -p "$PROMPT" \
  --tools "Skill,Read,Grep,Glob" \
  --allowedTools "Skill" "Read" "Grep" "Glob" \
  --strict-mcp-config \
  --setting-sources project \
  --settings "$DENY" \
  > "$TMP" 2>> "$LOG"
code=$?

# The agent had no write tools; if the working tree changed anyway, stop.
if [ "$(git status --porcelain)" != "$BEFORE" ]; then
  echo "$(date) working tree changed during the run; draft kept at $TMP, nothing written" >> "$LOG"
  notify "Draft run changed files it should not have. See the log."
  exit 1
fi

if [ $code -eq 0 ] && [ "$(wc -w < "$TMP")" -gt 200 ]; then
  mv "$TMP" "$DRAFT"
  echo "$(date) draft written: $DRAFT" >> "$LOG"

  # Link check, done here with fixed arguments: only https links on the
  # site's own hosts are requested, and only their status code is kept.
  echo "$(date) link check:" >> "$LOG"
  grep -oE 'https://[A-Za-z0-9./?=&_%#~-]+' "$DRAFT" | sed -E 's/[.)]+$//' | sort -u | while read -r url; do
    case "$url" in
      https://aiengineerinsights.com/*|https://aiengineerinsights.beehiiv.com/*|https://topmate.io/*)
        status=$(curl -s -o /dev/null -m 15 -w '%{http_code}' -- "$url")
        echo "  $status $url" >> "$LOG" ;;
      *)
        echo "  not checked (other host) $url" >> "$LOG" ;;
    esac
  done
  notify "Draft for $SEND_DATE is ready to review."
else
  echo "$(date) no draft written (exit $code); output kept at $TMP" >> "$LOG"
  notify "Draft for $SEND_DATE was not written. See the log."
  [ $code -eq 0 ] && code=1
fi
exit $code

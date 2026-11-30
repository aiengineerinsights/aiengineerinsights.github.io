# Hooks and schedules for the growth system

This file describes two Claude Code hooks and the schedules the growth system needs. Nothing here is switched on by this file: the hooks run only after the block below is added to a settings file, and the schedules run only after someone creates them.

## What the two hooks do

| Hook | Script | When it runs | What it does |
|---|---|---|---|
| After a shell command | `scripts/growth/hook-post-bash.mjs` | After every successful Bash tool call | If the command was a `git push` in this repository, or a `gh issue close <n>` for this repository, it adds one `work` event to the log, runs `scripts/growth/push-log.mjs`, and tells the session in one line what it logged. For anything else it does nothing. |
| Session start | `scripts/growth/hook-session-start.mjs` | When a new session starts | Adds a short reminder to the session: the red count, up to five top red items, and checks due within 7 days. If `growth/.out/state.json` is missing or more than 36 hours old it says the panel is stale and how to refresh it. |

How the after-command hook picks the item:

- `gh issue close <n>`: the item in `growth/items.json` whose `issue` is `<n>`.
- `git push`: it reads the subject and short hash of the latest commit. A tag in the subject such as `[growth:email-capture]` names the item directly. Without a tag, an issue reference such as `#24` is mapped to the item with that issue. Without either, the event is logged with no item and shows up on the panel as unmatched, to be assigned later.

It ignores pushes whose only changed file is `growth/log.jsonl`, the log tools themselves (`log.mjs`, `push-log.mjs`), dry runs, pushes that sent nothing, and any command run outside this repository. A `gh issue close` run from another folder counts only when it names this repository with `-R` or `--repo`.

Both hooks use Node built-ins only, exit 0 whatever happens, and print nothing when they have nothing to say, so they cannot block or fail a session. The log push inside the hook is given 15 seconds; if it does not go through, the hook says so and the entry stays in the local log until `node scripts/growth/push-log.mjs` is run on `main`.

## The settings block

Add this to the `hooks` key of a Claude Code settings file. If the file already has a `hooks` key, add these two entries to the existing `PostToolUse` and `SessionStart` lists; do not replace what is there. Settings files are strict JSON: no comments, no trailing commas.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$HOME/PycharmProjects/aiengineerinsights.github.io/scripts/growth/hook-post-bash.mjs\"",
            "timeout": 30
          }
        ]
      }
    ],
    "SessionStart": [
      {
        "matcher": "startup",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$HOME/PycharmProjects/aiengineerinsights.github.io/scripts/growth/hook-session-start.mjs\"",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

Notes on the block:

- `command` has no `args`, so Claude Code passes it to a shell and `$HOME` expands. If the repository lives somewhere else, change the path in both commands.
- `timeout` is in seconds.
- The `SessionStart` matcher `startup` means new sessions only. Use `startup|resume|clear` to also get the reminder when resuming or clearing.
- A successful Bash command triggers `PostToolUse`. A command that exits with an error triggers a different event (`PostToolUseFailure`), which is not registered here, so failed pushes are never logged.

## Where to put it

Sessions usually start in `~/PycharmProjects/aiengineerinsights` (a different folder from this repository) and sometimes in this repository. Claude Code reads project settings from the folder the session starts in, so there are two workable choices.

**Recommended: the project-local file in each of the two folders.**

- `~/PycharmProjects/aiengineerinsights/.claude/settings.local.json`
- `~/PycharmProjects/aiengineerinsights.github.io/.claude/settings.local.json`

The same block goes in both, unchanged, because the commands use a full path. The hooks then run only in sessions started from one of these two folders and stay out of every other project. A `settings.local.json` file is personal: Claude Code keeps it out of git when it creates the file, but a file created by hand should be checked against `.gitignore` before the next push from this public repository.

**Alternative: the user file, `~/.claude/settings.json`.** One copy covers every session on the machine. The after-command hook still does nothing outside this repository, but the session-start reminder would appear in unrelated projects too. Choose this only if that is wanted.

Do not put the block in this repository's shared `.claude/settings.json`: that file is committed and public, and it would not cover sessions started from the other folder anyway.

If the same handler ends up in more than one settings file, Claude Code runs it once.

After adding the block, run `/hooks` inside Claude Code to confirm both entries are listed and which file each comes from. Settings edits are picked up by a running session without a restart.

## Turning them off

- **Both hooks, one session:** start Claude Code with `GROWTH_HOOKS=off` in the environment (`GROWTH_HOOKS=off claude`). Both scripts exit at once when they see it.
- **One hook, for good:** delete its entry from the settings file or files it was added to.
- **Every hook on the machine, for a while:** set `"disableAllHooks": true` in a settings file. This also switches off hooks that have nothing to do with the growth system.
- **Every hook, one run:** `claude --settings '{"disableAllHooks": true}'`.

Turning the hooks off loses nothing that cannot be added by hand: `node scripts/growth/log.mjs work --item <id> --summary "..." --ref <hash or #issue> --push`.

## Trying a hook by hand

The tests feed both hooks sample input with a stand-in log tool, so nothing real is written or pushed:

```
node --test scripts/growth/hooks.test.mjs
```

The session-start hook is safe to run directly, because it only reads:

```
echo '{"hook_event_name":"SessionStart","source":"startup"}' | node scripts/growth/hook-session-start.mjs
```

## Schedules the system needs

None of these exist yet. Times are India time (UTC+5:30). The agents are defined in `.claude/agents/`.

| What | Agent | When (India time) | Task given to the agent |
|---|---|---|---|
| Daily check | `growth-daily-check` | Every day, 07:30 | none needed |
| Check runner | `growth-check-runner` | Every day, 08:00 | none needed |
| Layer rotation | `growth-layer-analyst` | Monday 10:30 | `Measure`, then a second run with `Conversion` |
| | | Tuesday 10:30 | `Brand & distribution` |
| | | Wednesday 10:30 | `Growth loops` |
| | | Thursday 10:30 | `Off-site & AI`, then a second run with `Authority` |
| | | Friday 10:30 | `Content` |
| | | Saturday 10:30 | `Technical` |
| Weekly reconcile | no dedicated agent yet | Sunday 10:00 | Compare the last 7 days of commits on `main` (`git log --since="7 days ago" --format="%h %s"`) and of closed issues (`gh issue list -R aiengineerinsights/aiengineerinsights.github.io --state closed --search "closed:>=<date>"`) with the `work` events in `growth/log.jsonl`. Report every commit or closed issue with no matching event, and every `work` event with no item, so the owner can assign them. Log nothing without the owner's say. |

Notes for whoever creates the schedules:

- The times are suggestions. The daily check should finish before the owner's working day starts, and the check runner should run after it so that it reads a fresh state file.
- Every scheduled run must start in this repository's folder on `main`, because `push-log.mjs` refuses to push from any other branch.
- The learning writer (`growth-learning-writer`) and the issue worker (`growth-issue-worker`) are started by the owner, not on a schedule.

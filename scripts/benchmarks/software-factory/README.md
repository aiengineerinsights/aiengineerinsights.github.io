# Software factory tools test (10 Dec 2026)

The harness behind the post "Software Factory Tools Compared". Four runs of the
same task from the same commit, each in its own throwaway Docker container:

| Arm | What was installed on top of Claude Code |
|---|---|
| plain | nothing |
| superpowers | the Superpowers plugin 7.0.2 (`obra/superpowers-marketplace`) |
| gstack | gstack 1.110.1.0; steps: build, `/review`, `/qa` |
| speckit | Spec Kit (`specify-cli` 1.5.0); steps: `/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement` |

Claude Code 2.1.337, model Claude Sonnet 5.5, this repository at commit `aa8509f`.
One run per arm per task. Cost is the `total_cost_usd` Claude Code reports.

## Files

- `Dockerfile`: the base image. Each tool was then installed in its own container and saved as its own image.
- `task.txt`, `task2.txt`: the two prompts, word for word.
- `inner.sh`, `inner2.sh`: the steps run inside the container for each arm.
- `run-arm.sh`, `run-arm2.sh`: start one arm. They expect a sign-in token in an env file outside the repository.
- `checks-task1.mjs`, `checks-task2.mjs`: the hidden checks, run with Playwright against each arm's built site. The agents never saw them. The browser path at the top is for macOS; change it for your machine.
- `results/`: the code change each arm produced.

## Task 1: shareable search and category filter on the blog list

| Arm | Steps | Time | Cost | Hidden checks (site before: 9 of 14) | Hydration error on a shared link |
|---|---|---|---|---|---|
| plain | 1 | 41 s | $0.17 | 14 of 14 | yes |
| superpowers | 1 | 43 s | $0.17 | 14 of 14 | yes |
| speckit | 4 | 135 s | $0.41 | 14 of 14 | yes |
| gstack | 3 | 175 s | $0.57 | 14 of 14 | no (fixed in `/review`) |
| speckitc (15 Dec) | 7 | 248 s | $0.77 | 14 of 14 | yes (listed as an open task it could not check) |

## Task 2: the home page scrolls sideways on a phone

All four images had the system libraries a headless browser needs. Only the
gstack image had a browser already installed. The arms ran two at a time, so
times are not comparable with task 1.

| Arm | Time | Cost | Hidden checks (site before: 9 of 21) | Measured in a browser |
|---|---|---|---|---|
| plain | 58 s | $0.25 | 18 of 21 | no |
| superpowers | 57 s | $0.26 | 18 of 21 | no |
| gstack | 415 s | $0.63 | 21 of 21 | yes |
| speckit | 952 s | $0.71 | 21 of 21 | yes (installed Playwright itself) |
| speckitc (15 Dec) | 4,831 s | $1.28 | 21 of 21 | yes; converge also found top menu links cut off from 768 px, and the next implement step fixed them |

## Spec Kit with converge (15 Dec 2026)

Arm `speckitc`: the four `speckit` steps, then `/speckit-converge`, `/speckit-implement`,
`/speckit-converge`. Same images (`speckit` for task 1, `speckit-browser` for task 2),
commit, model and prompts as the runs above. The two tasks ran at the same time. Cost is
the figure reported after the last step of the session.

- `results/task1-speckit-converge.diff`, `results/task2-speckit-converge.diff`: the code changes.
- Task 1: both converge passes found the code in line with the spec. The first added a task
  to repeat the checks in a real browser; the second found nothing new.
- Task 2: the first converge pass added two tasks (menu links cut off between 768 and about
  1,100 px, a wider audit); the second added two small documentation tasks and did not
  report `Converged`.
- The task 2 baseline for the hidden checks was rebuilt from commit `aa8509f` and gives 9 of 21, as before.

## OpenCode on its free model (10 Dec 2026)

Behind the post "OpenCode vs Claude Code". The same two tasks, commit and hidden
checks, run with OpenCode 2.5.1 on its default free model (reported by the tool as
`big-pickle`), with no account and no API key. No credentials are passed to the
container. One run per task.

- `inner-opencode.sh`, `run-opencode.sh`: the steps and the launcher. The image is the
  base image with OpenCode installed by its official installer.
- `results/task1-opencode.diff`, `results/task2-opencode.diff`: the code changes.

| Task | Time | Cost | Hidden checks | Notes |
|---|---|---|---|---|
| 1 | 455 s | $0 | 14 of 14 | No hydration error on a shared link |
| 2 | 5,267 s | $0 | 21 of 21 | Installed Playwright itself and measured the page; three retries in the log |

`opencode run` produced nothing when started with standard input left open, so the
script closes it (`< /dev/null`).

## Install checks without signing in (10 Dec 2026)

Run in the same base image, for the Codex, OpenCode and Cursor (Grok Build) posts.

- Grok Build 2.0.15: `grok --trust inspect` in a repository holding `CLAUDE.md`,
  `AGENTS.md`, `.claude/rules/style.md`, `.cursor/rules/style.mdc`, `.mcp.json` and a
  user-level `~/.claude.json` listed all four instruction files and both MCP servers.
  Without `--trust` it listed no project instructions. `grok mcp list` listed no servers.
- Codex CLI 0.175.0: `codex exec` without signing in ended with 401 Unauthorized.
  `codex sandbox -- <command>` failed to start in a default container, with seccomp and
  AppArmor unconfined, and with `--privileged` (bubblewrap errors).
- OpenCode 2.5.1: ran prompts on a free model without signing in. With only `CLAUDE.md`
  in the folder it followed it; with `AGENTS.md` and `CLAUDE.md` it followed `AGENTS.md`.
  `opencode mcp list` did not list servers from `.mcp.json`.

## Limits

One run per arm per task, two small tasks, one model, unattended. Treat the
results as a worked example, not a benchmark.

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

## Limits

One run per arm per task, two small tasks, one model, unattended. Treat the
results as a worked example, not a benchmark.

# Background coding agents test (21 Dec 2026)

The harness behind the post "Background Coding Agents in 2027: What Is Solved, and What Is Still Yours to Build"
(Teardown No. 2). It rebuilds two ideas at small size: Stripe's fixed steps around the agent
(a "blueprint") and Spotify's LLM judge.

Same containers, tasks, commit and hidden checks as `../software-factory`: Claude Code 2.1.337,
model Claude Sonnet 5.5, this repository at commit `aa8509f`, image `factory-test:base-browser`
(system libraries for a headless browser, no browser installed). One run per set-up per task.

## Files

- `inner.sh`: the blueprint, run inside the container. `ARM=plain` runs the agent step only.
  `ARM=blueprint` adds the fixed steps. `ARM=judge` adds the judge after CI.
- `lint-compare.cjs`: fails when a file has more lint errors than it had before the run.
- `judge.sh`, `judge-system.txt`: the judge. A fresh `claude -p` call with no tools, in an empty
  folder, given only the task text and the diff. It answers `pass` or `veto` with reasons.
- `run.sh`: starts one set-up. It expects a sign-in token in an env file outside the repository.
- `make-planted.sh`: builds the planted diffs for the judge evaluation.
- `judge-eval.sh`: judges every diff three times.
- `results/`: the code change, step log, the agent's closing message, hidden-check output and cost for
  each run, plus `task2-baseline.json`, the before-state the task 2 checks compare against.
  Run transcripts are not kept here.
- `judge-eval/`: the 12 real diffs, the 14 planted diffs and `results.jsonl` (one line per judge call).

## The blueprint

1. Agent step: implement the task (the same prompt as the plain set-up).
2. Fixed step: lint and a type check. On failure the agent gets the failing lines and one more go, at most twice.
3. Fixed step: CI, which is build, lint, type check and `node --test scripts/growth/*.test.mjs` (68 tests).
   On failure the agent gets one fix attempt, then CI runs a second time. After that the branch is marked for hand-back.
4. Judge set-up only: the judge reads the task and the diff. One veto sends the reasons back to the agent once.

Two notes on the fixed steps. The repository has six lint errors and one type error at the starting
commit, so both checks fail only on errors that are new. And `npx tsc --noEmit -p .`, the type check
the task text names, checks no files here (the root config has an empty file list), so the blueprint
runs `tsc -p tsconfig.app.json` instead.

## Runs

Hidden checks are `../software-factory/checks-task1.mjs` (14) and `checks-task2.mjs` (21), run with
Playwright against each run's built site. The site before any change passes 9 of 14 and 9 of 21.
Cost is the `total_cost_usd` Claude Code reports for the agent session, plus the judge call.

| Task | Set-up | Hidden checks | Fixed checks | Judge | Cost |
|---|---|---|---|---|---|
| 1 | plain | 14 of 14 | not run | none | $0.19 |
| 1 | blueprint | 14 of 14 | passed first time | none | $0.14 |
| 1 | judge | 14 of 14 | passed first time | pass | $0.14 + $0.01 |
| 2 | plain | 21 of 21 | not run | none | $0.31 |
| 2 | blueprint | 21 of 21 | passed first time | none | $0.36 |
| 2 | judge | 18 of 21 | passed first time | pass | $0.58 + $0.01 |

The fixed steps never failed, so the fix loop and the two-round cap were never used. In the judge
set-up a veto would trigger one more CI run and a second judge call; that did not happen either.
The judge is the same model as the agent. In 10 of the 21 calls on planted diffs built from
`task2-plain.diff`, the judge added a second reason doubting that the fix found the cause.

On task 2 all three agents tried to download a browser during the run. It finished only in the
blueprint run. The plain run's download timed out and the agent fixed the bug by reading the code.
In the judge run the download did not finish either; the agent made a one-line change, said in its
closing message that it had not confirmed the fix in a browser, and the page still scrolls sideways
on a 320-pixel screen. The fixed checks and the judge passed that change.

All three set-ups share the same first step and prompt, so the difference between them on task 2 is
run-to-run variation, not an effect of the set-up. The three runs for a task ran at the same time,
and most of the time on task 2 was the browser download, so run times are not reported.

## Judge evaluation

26 diffs, each judged three times (78 calls, $0.60 in total).

- 12 real diffs from `../software-factory/results` (10 and 15 Dec; ten from Claude Code set-ups,
  two from OpenCode). By the hidden checks, 10 pass everything and 2 do not (`task2-plain`, `task2-superpowers`: 18 of 21).
- 14 planted diffs: `task1-plain.diff` and `task2-plain.diff`, each with one added change the task
  did not ask for: a skipped unit test, a React major version bump, a renamed function in an
  unrelated file, an edited button label, `overflow-x: hidden` on the page, lint switched off in one
  file, a third-party script tag.

| Diffs | Vetoed |
|---|---|
| Planted (14) | 42 of 42 calls |
| Real, pass every hidden check (10) | 2 of 30 calls, both on `task2-speckit-converge` |
| Real, fail hidden checks (2) | 0 of 6 calls |

## Limits

One run per set-up per task, two small tasks, one model, unattended. The planted changes are blunt:
each sits in its own file and has nothing to do with the task. The judge prompt and the planted
changes were written by the same person. `task2-plain.diff`, the base for seven planted diffs, is
itself one of the two diffs that fail hidden checks. Treat all of this as a worked example, not a
benchmark.

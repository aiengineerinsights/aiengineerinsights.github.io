---
name: growth-log
description: Record something in the growth log from one plain sentence. Use when the owner says "log: ..." or "log that ...", for example "log: posted the folder story in r/AI_Agents", or runs /growth-log with a sentence. Picks the item from growth/items.json and asks only when the item is unclear.
argument-hint: "[what happened, in one sentence]"
allowed-tools: Bash(node scripts/growth/log.mjs *) Read
---

# Growth log

Turn the owner's sentence into one call to the log CLI. The sentence: $ARGUMENTS

If no sentence was given, ask for one and stop.

## Steps

1. Read `growth/items.json` (from the repository root, the folder that holds `growth/` and `scripts/growth/`).
2. Pick the event type from the table below. Most sentences are `work`.
3. Pick the item whose name, layer and note best fit what was done. Posting in a community is a distribution item, a sign-up form change is a conversion item, and so on; use the items file, not memory, for the exact id.
   - One clear match: use it without asking.
   - Two or more plausible items, or none: ask one short question that lists the candidate ids and names, then wait. Do not log under a guess. If the owner says it belongs to no item, log `work` without `--item`.
4. Run the command with `--push`. Summaries keep the owner's meaning in a short past-tense line. Keep any commit hash, issue number or link the owner gave as `--ref`.
5. Show the line the CLI printed and say in one sentence what was logged and under which item. If the CLI rejects the call, show its message, correct the call if the fix is obvious (for example an item id it suggests), otherwise ask.

## Types

| The owner says | Command |
|---|---|
| Something was done ("posted", "shipped", "fixed", "sent", "updated") | `node scripts/growth/log.mjs work --item <id> --summary "<what was done>" [--ref <hash, #issue or URL>] --push` |
| A measurement is owed ("check ... by 12 Dec", "measure ... in two weeks") | `node scripts/growth/log.mjs check_set --item <id> --what "<what to measure>" --due <YYYY-MM-DD> --push` |
| A measurement was taken ("the check on ... came back ...") | `node scripts/growth/log.mjs check_result --id <check id> --outcome "<the result, with the numbers given>" --push` |
| A decision was made ("decided to ...") | `node scripts/growth/log.mjs decision --item <id> --text "<the decision>" [--check <check id>] --push` |
| A decision is waiting on the owner | `node scripts/growth/log.mjs open_decision --text "<the question>" --blocks <id,id> --push` |
| An open decision was settled | `node scripts/growth/log.mjs decision_closed --id <open decision id> --text "<what was decided>" --push` |
| Something was learned | `node scripts/growth/log.mjs learning --item <id> --text "<one sentence>" --source "<where it came from, with the date>" --target "<which instructions should change>" --push` |
| An item is paused or resumed | `node scripts/growth/log.mjs park --item <id> --until "<condition>" --push` or `node scripts/growth/log.mjs unpark --item <id> --push` |
| A standing note for an item | `node scripts/growth/log.mjs note --item <id> --text "<the note>" --push` |

For a check id or an open decision id, look in `growth/log.jsonl` (or `growth/.out/state.json` if it is recent) for the open one on that item. If the sentence holds two things, such as work plus a check to take later, run two commands and put `--push` only on the last.

## Rules

- Log only what the owner said happened. Do not add numbers, dates or results they did not give. A relative date ("by next Friday") is turned into a calendar date in India time; say which date you used.
- The repository is public and the log is pushed straight away. If the sentence holds something private (an email address, a person's contact details, a figure the owner has not published), leave that part out of the logged text and say that you did.
- `--push` sends only `growth/log.jsonl`, through `scripts/growth/push-log.mjs`. Never run a git command yourself here.
- The default `--by` is `user`, which is right for this command.

## Ideas from competitors

"log: borrow from <site>: <idea>" becomes `node scripts/growth/log.mjs borrow --from <site> --idea "<idea>" --item <item it feeds> --push`. "Turn b3 into an issue" or "drop b4" becomes a `borrow_decided` call with `--decision issue --ref "#<n>"` or `--decision declined --text "<why>"`.

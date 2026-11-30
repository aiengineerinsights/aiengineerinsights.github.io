# Growth control system

A daily control panel for the 32 items of an eight-layer organic growth framework. It answers three questions: what needs attention today, what was done and what came of it, and what was learned.

## The idea in one paragraph

Everything that happens is written as one line in `growth/log.jsonl`. Nothing else is stored. The colour of each item, the chain from a piece of work to its outcome, and the list of learnings are all worked out from that log and from today's date, every time the panel is built. Lines are only ever added to the log, never edited or removed.

## Files

| File | What it holds |
|---|---|
| `growth/items.json` | The 8 layers, the 32 items (layer, review cycle, issue number, standing note) and the dependencies between items |
| `growth/log.jsonl` | The log: one event per line. The only file that is committed and pushed automatically |
| `scripts/growth/lib.mjs` | Reads both files, checks them, and computes the panel state |
| `scripts/growth/log.mjs` | Command to add one event to the log |
| `scripts/growth/push-log.mjs` | Commits and pushes the log, and only the log |
| `scripts/growth/lib.test.mjs` | Tests |

## Layers

In order, with their priority: Measure (High), Conversion (Medium), Brand & distribution (Critical), Growth loops (Medium), Off-site & AI (High), Authority (High), Content (Critical), Technical (Medium). Each layer has four items.

## How a colour is decided

Each item has a review cycle: weekly (7 days), every two weeks (14), monthly (30), quarterly (90), or one-off. Items in a Critical layer use 80% of the cycle length, so a monthly item there is due after 24 days.

The first rule that fits decides the colour:

1. **Parked** by a decision and not reopened: grey, "Parked".
2. **Never worked**: red, "Needs attention".
3. **A check is overdue** (its due date has passed and no result is recorded): red.
4. **One-off item that has been worked**: green, "On track". Amber, "Due soon", if a check is due within 7 days.
5. **Recurring item**: count the days since it was last worked. More than the cycle length is red. From 60% of the cycle length up to the cycle length is amber. Less is green, raised to amber if a check is due within 7 days.

A check due today is not yet overdue. "Within 7 days" includes the seventh day.

## Events

Every line has `ts` (time with offset, such as `2026-11-30T18:40:00+05:30`), `type`, and `by` (`user`, `hook`, or `agent:<name>`).

| Type | Other fields | Meaning |
|---|---|---|
| `work` | `item` (id or null), `summary`, `ref` (optional) | Something was done on an item. `item: null` means it has not been matched to an item yet |
| `check_set` | `id`, `item`, `what`, `due` | A measurement is owed by a date |
| `check_result` | `id`, `outcome`, `on` | The measurement was taken |
| `decision` | `id`, `item` (or null), `text`, `check` (optional) | A decision that was made |
| `open_decision` | `id`, `text`, `blocks` | A decision waiting on the owner, and the items it holds up |
| `decision_closed` | `id`, `text` | Closes an open decision |
| `learning` | `id`, `item`, `text`, `source`, `target` | A learning tied to an item, and where it should be applied |
| `learning_applied` | `id`, `ref` | The learning was written into the instructions |
| `park` | `item`, `until` | The item is parked until a condition is met |
| `unpark` | `item` | The item is active again |
| `note` | `item` (or null), `text` | Replaces the item's standing note on the panel |

A line that is not valid JSON, or has an unknown type or a missing field, is skipped with a warning. The warning shows on the panel; nothing crashes.

## Adding to the log

```bash
# work done on an item
node scripts/growth/log.mjs work --item email-capture --summary "Sign-up strip on nine pages" --ref dc8cafd

# a measurement owed (an id such as c9 is made for you and printed)
node scripts/growth/log.mjs check_set --item email-capture --what "Sign-up clicks against the baseline" --due 2026-12-12

# the measurement, then the decision and the learning
node scripts/growth/log.mjs check_result --id c9 --outcome "Clicks doubled" --on 2026-12-12
node scripts/growth/log.mjs decision --item email-capture --check c9 --text "Roll the strip out to all career pages"
node scripts/growth/log.mjs learning --item email-capture --text "..." --source "Capture test, 12 Dec" --target "House style"

# once the learning is in the instructions
node scripts/growth/log.mjs learning_applied --id l9 --ref <commit>

# parking and decisions
node scripts/growth/log.mjs park --item ad-layout --until "50,000 pageviews a month"
node scripts/growth/log.mjs open_decision --id author-name --text "Which form of the name to use" --blocks author-identity
node scripts/growth/log.mjs decision_closed --id author-name --text "Use the full name"
```

`node scripts/growth/log.mjs --help` lists every type and option. The command checks the event, refuses an item id it does not know (and suggests close matches), adds exactly one line, and prints it. Add `--by hook` or `--by agent:<name>` when a person is not the one logging. Add `--push` to commit and push the log straight after.

The item ids are in `growth/items.json`.

## The chain from work to learning

For each `work` event the panel shows a chain: the work, the check that was set after it, the outcome, the decision and the learning. A check, decision or learning belongs to a piece of work when it is on the same item and comes after that work and before the next work on the same item. A decision that names a check (`check`) is attached to that check.

A check is shown as:

- **due**: no result yet, and not more than 7 days overdue (once it is overdue the item turns red)
- **on time**: the result was recorded on or before the due date
- **late**: the result was recorded after the due date
- **missed**: no result, and more than 7 days overdue

## Pushing the log

`node scripts/growth/push-log.mjs` commits `growth/log.jsonl` and pushes it. It is deliberately narrow:

- it does nothing if the log has not changed
- it only runs on the `main` branch
- it commits that one file and no other, even if other files are changed or staged
- it never pulls, rebases, force-pushes, stashes or skips commit checks
- if the push is not accepted it stops, leaves the commit in place locally and says so

`node scripts/growth/push-log.mjs --dry-run` prints what it would do without doing it.

## Using the state in code

```js
import { computeState, loadItems, loadLog } from './scripts/growth/lib.mjs';

const state = computeState(loadItems(), loadLog().events, '2026-11-30'); // date is optional; default is today in India time
```

`state` holds `counts`, `layers` (each with its items and their colours), `attention` (the red items, most important first), `chains`, `learnings`, `deps`, `openDecisions`, `unassigned` (work not yet matched to an item) and `warnings`.

## Tests

```bash
node --test scripts/growth/
```

The tests use temporary folders and never write to the real log.

## Changing the items

Edit `growth/items.json`. Keep each `id` stable once it has been used in the log, because log lines refer to items by id. This repository is public: keep secrets, contact details and private notes out of both files.

## Competitors and borrowed ideas

`competitor-watch` is a monthly item in the Measure layer (issue #42). It is not one of the framework's 32 items; it was added so the competitor check gets repeated.

Every idea taken from a competitor is logged, then decided:

```
node scripts/growth/log.mjs borrow --from example.com --idea "What they do" --item <item it feeds>
node scripts/growth/log.mjs borrow_decided --id b7 --decision issue --ref "#50"
node scripts/growth/log.mjs borrow_decided --id b8 --decision declined --text "Why not"
```

The panel lists the ideas with how many still wait for a decision, and the dependency graph shows each competitor linked to the items its ideas feed.

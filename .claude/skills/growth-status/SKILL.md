---
name: growth-status
description: Rebuild the growth control panel and print a short status of the 32 growth items - the counts, the top red items and the checks due this week. Use when the owner asks "growth status", "what is red", "what is due this week" or runs /growth-status.
allowed-tools: Bash(node scripts/growth/build-panel.mjs*) Read
---

# Growth status

Print a short, current status of the growth control system. Read only: this command logs nothing and changes nothing.

## Steps

1. From the repository root (the folder that holds `growth/` and `scripts/growth/`), run `node scripts/growth/build-panel.mjs`. If it fails, show the error and stop.
2. Read `growth/.out/state.json`.
3. Print the status below. Keep it to what fits on one screen.

## What to print

- **Counts**: red, amber, green, parked, out of `counts.total`; then how many have been worked (`counts.worked`).
- **Top red**: the first five entries of `attention`, in the order given. For each: name, layer, "never worked" or the days since it was last worked, and the issue number if it has one. Mark the ones that are red because a check is overdue. If there are more than five, end with "and N more".
- **Checks due this week**: every open check (`layers[].items[].openChecks`) due within the next 7 days or already overdue, overdue first, then by date. For each: item name, what is to be measured, due date.
- **Waiting on the owner**: the count of `openDecisions` and of `unassigned` log entries, one line, only if either is above zero.
- **Warnings**: each entry of `warnings`, only if there are any.

Use the names and labels from the state file as they are. Do not add advice, and do not describe the site's content. If `growth/panel-url.txt` exists, end with the panel link and a note that the published panel is refreshed by the daily check, not by this command.

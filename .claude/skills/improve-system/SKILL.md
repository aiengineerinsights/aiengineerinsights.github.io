---
name: improve-system
description: Apply recorded learnings to the instruction files that agents read. Use when the owner says "improve system" or runs /improve-system. Reads the learnings not yet applied, groups them by target, proposes the exact edit to each instruction file as a diff, waits for the owner's approval, then makes the edits and logs each learning as applied. It does not commit or push the instruction files.
allowed-tools: Bash(node scripts/growth/build-panel.mjs*) Read Grep
---

# Improve system

Learnings are recorded in the growth log, one per item, each with a target that says which instructions it should change. This command moves them from the log into those instructions, with the owner approving every edit first.

## Steps

1. From the repository root (the folder that holds `growth/` and `scripts/growth/`), run `node scripts/growth/build-panel.mjs`, then read `growth/.out/state.json`.
2. Take every entry in `learnings` where `applied` is false. If there are none, say so and stop.
3. Group them by target. A target may name more than one place, separated by commas ("House style, fact-check agent"); treat each part separately. Map each part to its file or files:

   | Target | Instruction file |
   |---|---|
   | New-post instructions | `CONTENT-CRON-SPEC.md` and `docs/POST-STRUCTURE.md` |
   | House style | `CONTENT-CRON-SPEC.md` and `docs/POST-STRUCTURE.md` |
   | Republishing instructions | `CONTENT-DISTRIBUTION-PLAYBOOK.md` |
   | Topic filter | `CONTENT-CRON-SPEC.md` |
   | Weekly analysis agent | `.claude/agents/growth-layer-analyst.md` |
   | fact-check agent | `docs/POST-STRUCTURE.md` |
   | anything else | ask the owner which file it belongs in |

   Match targets without regard to capital letters. Where a target maps to two files, read both and put the rule in the one where a reader doing that task would look for it; put it in both only if each file is read on its own for that task, and say which you chose and why.
4. Read each mapped file in full. For each learning, find the section it belongs in. Check whether the file already says it: if the rule is already there in substance, propose no edit for that file and say so (the learning can still be logged as applied, with that file as the reference, once the owner agrees).
5. Write the proposed edits. Each one:
   - is the smallest change that makes the learning a standing instruction: one rule, in the file's own voice and format, placed with the rules it sits beside;
   - states the rule and, where it helps the reader apply it, the reason in a few words;
   - does not copy the case history, names or private figures into the instruction file.

   Do not rewrite surrounding text, reorder sections or fix unrelated things.
6. Show the proposals and stop. For each target group: the learning ids and their sentences, then the edit as a unified diff (`--- a/<file>`, `+++ b/<file>`, with a few lines of context). End with a numbered list so the owner can approve all, some, or none, or change the wording. Do not edit any file before the owner answers.
7. After approval, make only the approved edits, exactly as approved (or as the owner reworded them).
8. For each learning whose edits were made, log it once:
   `node scripts/growth/log.mjs learning_applied --id <learning id> --ref "<file path>"`
   If one learning went into two files, put both paths in the one `--ref`, separated by a comma and a space. After the last one, run `node scripts/growth/push-log.mjs` once; it sends only the log file. Learnings the owner did not approve stay unapplied and are not logged.
9. Finish by listing the instruction files that were changed and telling the owner they are edited in the working tree and ready for the owner to review and push. Do not commit or push them yourself, and do not run any git command that changes the repository.

## Rules

- No edit without the owner's approval in this conversation.
- One `learning_applied` event per learning, only after its edit is actually in the file.
- The repository is public: nothing private goes into an instruction file or the log.
- The edited instruction files stay uncommitted until the owner publishes them. Say so plainly at the end, so they are not lost to anything that resets uncommitted work.

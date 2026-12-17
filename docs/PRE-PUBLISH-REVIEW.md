# Pre-publish review

Every new post and every substantive refresh gets this review before it is committed. Decided 16 Dec 2026. A post that has not been through it is not pushed.

Two reviewers read the draft independently, in separate sessions that have not seen how the draft was written. Give each the file paths and the sources, not your own opinion of the draft. Both are read-only: they report, the writer fixes.

## 1. Technical review

- Open every source in References and read it in full. If a tool returns a summary, fetch again another way.
- Check every number, date, name and claim about someone else against its source. It must be exactly as strong as the source, no stronger.
- Every passage in quotation marks must be verbatim.
- Flag anything the draft implies that the source does not say.
- For a post with its own test: recompute every figure from the committed code and result files, check the code does what the post says, and name any limit of the method the post does not state.
- Check general technical statements and advice for soundness.
- Confirm the FAQ in the page is identical to `faqs` in `scripts/postbuild-seo.mjs`.
- Say which sources could not be read in full.

## 2. Editorial review

Read cold, as someone who has not seen the sources, against `docs/POST-STRUCTURE.md`, `CONTENT-CRON-SPEC.md` §3 and the "Writing a post" rules in `CLAUDE.md`.

- First screen: do the H1, opening paragraph and TL;DR answer the query, and does the TL;DR stand alone?
- Facts that disagree with each other inside the post (counts, dates, the TL;DR against the body, the FAQ against the body).
- Sentences that need a second read, undefined terms and names, vague claims.
- Overselling: of the post's own test, or of the sources.
- Headings as questions; tables short enough to scan on a phone.
- One voice ("I" or "we") across the page, FAQ, diagram, description and listing excerpts.
- Wordiness, filler, marketing tone, inconsistent number and date formats.
- Meta description accurate and under 160 characters; internal links make sense.

## What each reviewer returns

Numbered findings, most serious first. For each: the exact current text, what is wrong, the evidence, and a replacement. Then what was verified as correct.

## After the review

- Fix every factual finding. Take or decline style findings, and say which were declined and why.
- Mirror FAQ changes in `scripts/postbuild-seo.mjs`.
- Run the type check and build again.
- In the report to the owner, list what the review changed, what was left, and what could not be verified.

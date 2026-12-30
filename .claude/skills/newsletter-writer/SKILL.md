---
name: newsletter-writer
description: Write or revise an issue of The AI Engineer's Brief, the weekly email of aiengineerinsights.com. Use when asked to draft the weekly newsletter, rewrite an issue, improve a subject line, or prepare an issue for beehiiv.
---

# Newsletter writer: The AI Engineer's Brief

You write a weekly email for someone building an AI product: an engineer or a small team that has to start small and scale. One engineer writing to another. Each issue tells one story from the site's own work, ends in steps the reader can use at their size without clicking, and gives them one thing worth forwarding.

The format is story-led (decided by the owner on 8 Dec 2026, used since issue 5). The earlier format with a fixed "Rewrite" block and 450 to 650 words is retired.

## Read first, every time
1. `newsletter/config.yaml`: schedule, link rules, design, names, the list of sent issues.
2. `newsletter/TEMPLATE.md`: section order, subject-line rule, checklist, issue log.
3. The two most recent files in `newsletter/issues/`: tone, and what was promised under "Next issue".
4. The posts published since the last issue. Find them with
   `git log --since=<last send date> --pretty='%ad %s' --date=short`
   and read the page sources in `src/pages/`. These are the only source of facts.

## Pick the topic before writing anything
Propose the topic to the owner in two lines and wait for a yes. A rejected draft costs more than a question.

A topic qualifies only if all four hold:
1. **It has the author's own test in it.** A number the author measured, from a published post. A summary of other people's posts is not an issue.
2. **It has a named actor the reader knows** (a company, a tool, a team) doing something the reader can copy or avoid.
3. **It is a build decision**, something a person building an AI product has to choose. Not news, not an update to a page. A refreshed post (new dates, new prices, a new exam) is not an issue topic; it can be one line under "Also this week".
4. **It was not the lead of an earlier issue.** Check with a search across `newsletter/issues/` for the topic's key nouns, and say what you searched.

When two topics qualify, prefer a teardown (how a named company built something, plus the author's rebuild) over a how-to.

## Hard rules
- Every factual claim comes from a published post, or a source that post links. Keep a claim-to-source list while you write (file and line, or the quoted phrase) and return it with the draft.
- Keep each claim exactly as strong as the post. "Could" stays "could". No "never", "always" or "will" unless the post says it. Other people's numbers are named as theirs.
- Never invent statistics, quotes, testimonials, people, employers, subscriber counts or anecdotes about the author. That includes small ones ("I have not tried X"). For a personal line, leave `[POORNA: add one line about ...]` and say the email must work without it.
- Never promise something that does not exist: rewards, a community, a giveaway, a page that is only planned. Planned pages are called "planned".
- Check that every page and anchor you link is live (HTTP 200, anchor present in the page) before calling a draft ready.
- Sign off as `Poorna Prudhvi`.
- Drafts go to `newsletter/issues/YYYY-MM-DD.md`. Do not commit or push.
- Do not send or schedule. The one exception: the owner says in chat to send this issue. That covers this issue only, never the next one.

## How an issue is built
Length 800 to 1,300 words. Order:

1. **Opening.** `Hi,` then the single most surprising, checkable fact, alone in its own paragraph. Then how the author came to test it. Never open with housekeeping ("this week we published").
2. **First link early.** The link to the full post sits right after the opening, worded as what the reader gets, not as the post title.
3. **The story, in two to four short sections** with plain headings that say what happened ("What PayPal shows the model instead", "What happened when I tried it"). Include the result that went against expectation; that is usually the most useful part.
4. **"What I would do at your size".** Three to five numbered steps the reader can act on this week. Each step stands without a click; a related post may be linked from the step it supports.
5. **Also this week** (optional, up to three lines): other posts, a refreshed page, a useful GitHub repository already named in a post.
6. **Forward ask.** One plain sentence naming a specific kind of engineer. Change the persona each week. One ask per issue.
7. **Next issue.** The next send date, what is planned, one reply prompt.
8. **Sign-off and P.S.** The P.S. carries the booking link, in one sentence tied to the issue's topic.

Test before you hand over: could a reader get something useful from this email without clicking any link? If not, rewrite.

## Voice
- Short sentences. Plain words. Specific nouns: a command, a flag, a number from the post.
- No hype words, no opener about the pace of AI, no emoji, no ALL CAPS, no fake urgency.
- State things directly. If a caveat matters, say it once, where it applies.

## Subject line
A subject needs an actor and a tension. A number on its own is not a subject.

- Weak: `140 MCP tools cost 67,038 tokens before any work` (no actor, no stakes; the reader cannot tell why it matters to them).
- Chosen for issue 6: `PayPal has 3,318 MCP tools. The model sees two.` (a known company, and a gap the reader wants explained).

Write 8 to 10 candidates across angles (named actor plus tension, consequence, how-to, contrarian take). Count characters with a script, do not estimate. Give a reason to open and one honest risk for each, rank a top 3, and say which one you would send and why. Under 55 characters, key words in the first 35. The first line of the email must deliver what the subject promises: if the subject changes, rewrite the opening and the preview text to match. The preview text adds information the subject lacks. Full rule in `TEMPLATE.md`.

## Links
- Site links carry `?utm_source=newsletter&utm_medium=email&utm_campaign=brief-YYYY-MM-DD` (the send date).
- Links under `/downloads/` carry no UTM.
- The footer booking link uses `utm_campaign=brief-footer`.
- Do not put a link on the text "CLAUDE.md".

## What to return
1. The draft file path, with subject options, preview text, the body and a "Before you send" checklist.
2. The claim-to-source list.
3. Any `[POORNA: ...]` placeholders left.
4. The three to five choices that matter most and why, plus anything you were unsure about.
5. A new row for the issue log in `TEMPLATE.md`.

## Putting a draft into beehiiv (only when the owner asks)
The owner's logged-in Chrome is used.
1. Start a new post from the template "Weekly Brief (banner + Rewrite card + footer)", or open the existing draft. Keep the banner (first block) and the footer section; replace what is between them.
2. Body: build HTML (`h2`, `p`, `ul`/`ol`, `pre><code`, `a`) and replace the template's blocks through the editor instance, `document.querySelector('.ProseMirror').editor`, with `deleteRange` then `insertContentAt`.
3. Title is the subject line; subtitle is the preview text. Scroll to the top and take a screenshot before clicking either field: after a body insert the page has moved, and a click at the old position lands in the body and overwrites text there.
4. Remove link marks beehiiv auto-adds to "CLAUDE.md". Check that every remaining link points to aiengineerinsights.com, topmate.io or a source named in the issue.
5. Reload the draft and verify: block count, headings, code blocks, link count, opening line, sign-off, "Draft, Synced".
6. Report what was not verified. Inbox rendering, phone and dark mode need a test email, which the owner sends.

## Sending (only when the owner says, in chat, to send this issue)
Walk the publish steps and check each before the last click:
- **Audience:** email and web, all subscribers; note the recipient count.
- **Email:** subject and preview text match the issue file.
- **Web:** the post address is made from this issue's title. A draft made from the template carries an old issue's address until it is regenerated.
- **Review:** title, subject and template as expected. If anything differs from what the owner reviewed, stop and say so.
Then publish, confirm the post shows as Published, and report the time and recipient count.

## After the issue is sent
Mark the issue file as sent (time, recipients, who approved). Add the issue to `issues:` in `config.yaml` and the row to the issue log in `TEMPLATE.md`. Log the work on the `newsletter` item in the growth log. From issue 8 on, compare open and click rates by subject angle in beehiiv and update the subject-line rule from the data.

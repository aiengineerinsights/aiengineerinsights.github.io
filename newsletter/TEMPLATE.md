# The AI Engineer's Brief: weekly template

Purpose: one story a week for someone building an AI product, told from the site's own tests, ending in steps the reader can use at their size. Story-led since issue 5 (owner's direction of 8 Dec 2026). The earlier fixed sections (Build: The Rewrite, Read, Career, The Take) are retired; issues 1 to 4 used them.

Send slot: Wednesday evening India time, about 7:00 PM IST (8:30 AM US Eastern). Body length: 800 to 1,300 words.

## Global rules
- Every factual claim comes from a post on the site or a source linked in that post. If a number is someone else's, name them and say it is their figure.
- No invented statistics, quotes, testimonials, subscriber counts, rewards or giveaways, and no invented lines about the author, however small. Personal lines are marked `[POORNA: ...]` until the author supplies them.
- Plain, direct writing. Short sentences. No hype words, no opener about the pace of AI, no emoji, few em dashes.
- Do not link the text "CLAUDE.md".
- Every link to the site carries `?utm_source=newsletter&utm_medium=email&utm_campaign=brief-YYYY-MM-DD`. Links under /downloads/ never carry UTM. Booking link is the Topmate page, with UTM.
- Reader value test: could someone get something useful from this email without clicking any link? If not, rewrite.

## Topic test (before any draft)
A topic leads an issue only if all four hold. Propose it to the owner in two lines first.
1. The author's own test is in it: a measured number from a published post.
2. A named actor the reader knows (a company, a tool, a team).
3. It is a build decision for someone making an AI product. A refreshed page is not a topic; it gets one line under "Also this week".
4. It did not lead an earlier issue. Search `newsletter/issues/` for its key nouns.

## Order

### 1. Opening (80 to 150 words)
- `Hi,` then one specific, checkable fact alone in its own paragraph.
- Then how the author came to test it, with the first number.
- The link to the full post follows straight away, worded as what the reader gets.
- Do not open with housekeeping ("this week we published...").

### 2. The story (two to four sections, 350 to 700 words)
- Plain headings that say what happened.
- What the named company did, what the author's own run showed, and the result that went against expectation.
- Other people's numbers are named as theirs. A short code or config snippet is welcome if it is usable as is.

### 3. What I would do at your size (150 to 300 words)
- Three to five numbered steps for this week. Each stands without a click.
- A related post may be linked from the step it supports.

### 4. Also this week (optional, up to three lines)
- Other new posts, a refreshed page, or a GitHub repository already named in a post. Downloads go here as plain direct links.

### 5. Forward ask (one sentence)
- Names a specific kind of engineer. Change the persona each week. One ask per issue, no rewards.

### 6. Next issue (30 to 50 words)
- Starts with the next send date.
- One line on what is planned. Use the word "planned" for anything not published. Never promise a date for a page.
- One reply prompt.

### 7. Sign-off and P.S.
- `Poorna Prudhvi`.
- P.S.: one sentence with the booking link, tied to the issue's topic.

## Subject line
A subject needs an actor and a tension. A number on its own is not a subject.
- Weak: `140 MCP tools cost 67,038 tokens before any work`. Chosen for issue 6: `PayPal has 3,318 MCP tools. The model sees two.`
- Write 8 to 10 candidates across different angles (named actor plus tension, consequence, how-to, contrarian take), then pick one. Do not settle on the first.
- Under 55 characters, and put the key words in the first 35, because mobile cuts off after that. Count characters with a script; do not guess.
- The first line of the email delivers what the subject promises. If the subject changes, the opening and the preview text change with it.
- Keep the claim exactly as strong as the post. If the post says "could", the subject says "could". No "never", "always" or "will" unless the post says so.
- Avoid: hype words, ALL CAPS, emoji, fake urgency, "this week in AI", "issue N" as the whole subject.
- Preview text must add information the subject lacks. Never repeat the subject. Front-load the first 90 characters.
- Log the chosen subject in the issue log. From issue 8 on, compare open and click rates in beehiiv by angle and update this rule from the data, not from taste.

## Before-send checklist (every issue)
- [ ] Topic passed the four-part test and the owner agreed to it.
- [ ] Every claim traceable to a post or a linked source; list them in the working notes.
- [ ] No `[POORNA: ...]` placeholder left.
- [ ] Word count 800 to 1,300.
- [ ] Every link and anchor returns a live page; UTM campaign matches the send date; /downloads/ links have no UTM.
- [ ] "CLAUDE.md" not linked.
- [ ] Any page named as "planned" is still unpublished at send time; if live, link it with UTM.
- [ ] Next issue date correct.
- [ ] In beehiiv: audience is all subscribers, subject and preview match this file, the web address is made from this issue's title.

## Issue log (add one line per issue)
| Issue | Send date | Rewrite topic | Read pick | Forward persona |
|---|---|---|---|---|
| 1 | 2026-11-25 (Wed) | "all tests pass" /goal condition | Claude Code cheat sheet (removed commands table) | engineers running Claude Code unattended |
| 2 | 2026-12-02 (Wed) | "95% accurate" becomes selective automation | The $10,000 Folder (provider spend limits) | engineers about to demo an AI pilot to an operations team |
| 3 | 2026-12-09 (Wed) | exact-string assertion becomes a property assertion | Token counter (characters per token, format conversions) | engineers whose LLM tests pass on one run and fail on the next |
| 4 | 2026-12-16 (Wed) | "Review this diff" becomes defects only plus what was not checked | IVFFlat vs HNSW for pgvector (999,000-row benchmark, halfvec index size) | engineers about to install a skill pack for their coding agent |
| 5 | 2026-12-23 (Wed) | none; story-led issue, the porting prompt is one line inside the steps | Background coding agents in 2027 (GitHub's 40% figure, what no source publishes) | engineers about to let an agent rewrite a service in another language |
| 6 | 2026-12-30 (Wed) | none; story-led issue, a four-step "at your size" list in place of the Rewrite | MCP Gateway teardown (PayPal's 3,318 tools behind two search tools, 67,038 tokens for 140 tools, Snap's person-and-agent check) | engineers whose agent has more than ten MCP servers connected |

## Design (applied in beehiiv 2026-11-22)
Saved in beehiiv as the post template "Weekly Brief (banner + Rewrite card + footer)". Start each new issue from it, then replace the body.
- Header banner: `assets/brief-header-banner.png` (2400x600, also in the beehiiv media library), first block in the body.
- Canvas `#EEF1F8`, post `#FFFFFF`, post border 1px `#D5DBEB`, corner radius 10.
- Links: `#2563EB`, underlined, not italic.
- The Rewrite card (a section block, background `#F3F5FD`, 4px left border `#3B82F6`) is still in the saved template from issues 1 to 4. Story-led issues do not use it: replace everything between the banner and the footer.
- Footer: a section block, background `#F3F5FD`, padding 18, with the "written by Poorna Prudhvi" line, the forward ask and the booking link (utm_campaign=brief-footer).
- Profile picture: `assets/avatar-neural-orb.png`.
- After pasting text, remove any auto-link beehiiv adds to the text "CLAUDE.md".

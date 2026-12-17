# aiengineerinsights.com — how we work

This file is loaded at the start of every Claude Code session in this repo. It holds the working rules. The repo is **public**: nothing secret, no email addresses, and no private judgement about the site goes in any file, issue or log entry.

## What this is

The source of https://aiengineerinsights.com: a practitioner blog on AI engineering (careers, agents and coding agents, RAG, LLM architecture). Vite + React + Tailwind, prerendered to static HTML and served by GitHub Pages from `main`.

- Build: `npm run build` (must finish with "routes fully prerendered" and no SEO warning for the page you touched)
- Type check: `npx tsc --noEmit -p .`
- Growth system tests: `node --test scripts/growth/`

## Rules that always apply

1. **Never commit or push unless the owner says so in that conversation** ("push"). Building, editing and testing are fine; publishing waits.
   - One standing exception, approved 30 Nov 2026: `growth/log.jsonl` may be committed and pushed without asking, only through `node scripts/growth/push-log.mjs`. If that push is rejected, leave the local commit and say so; never pull, rebase, force or stash to get it through.
2. **Nothing leaves the machine without a clear yes**: sending email, posting on Medium, dev.to, Hashnode or any community, sending or scheduling the newsletter, changing account settings. A yes covers the thing asked, not the next thing.
3. **Every factual claim is checked against a primary source on the day it is written.** Never invent a statistic, quote, price, date, person or interview question. If a figure cannot be traced, cut it or say it could not be traced.
4. **Praise is not approval.** Wait for an explicit go before acting on a proposal.
5. **An automated content job runs in this repo around 09:00 India time** and can commit, reset or stash uncommitted work. Do not leave important work uncommitted overnight without telling the owner.

## Writing a post

Read `docs/POST-STRUCTURE.md` (what goes where on the page) and `CONTENT-CRON-SPEC.md` (house style and the run sequence) first. On top of those:

- **Check search demand before writing**, not after: volume and difficulty for the working title and two alternatives. Search volume alone does not qualify a topic; it has to fit a practitioner reader. No pricing-only posts.
- **Put first-hand evidence in every post**: the author's own test, screenshot, number or account. A summary of public sources is not enough.
- **An incident needs two independent sources**, or it is described without the specific figures. One person's account is not enough to carry it.
- Figures repeated across vendor blogs often have no study behind them. Trace to the study or leave it out, and say so in the post.
- Another product's brand name brings impressions without clicks. Prefer "versus", "alternatives" and "how to" angles.
- Author name everywhere on the site (byline, author markup, authors page): "Poorna Prudhvi Gurram", decided 1 Dec 2026 (issue #22). The newsletter and outreach sign-off stays "Poorna Prudhvi" unless the owner says otherwise.
- A new post is registered in seven places plus the question list: `src/routes.tsx`, `scripts/postbuild-seo.mjs`, `public/sitemap.xml`, `public/llms.txt`, `src/components/RelatedPosts.tsx`, `src/pages/BlogsPage.tsx`, `src/components/LatestInsights.tsx`, and `src/config/exploreWithAI.ts`. It also needs a hero diagram and `public/og-<slug>.png` (1200×630).
- FAQ text on the page must match the `faqs` entry in `scripts/postbuild-seo.mjs` exactly.
- **Every post gets a technical review and an editorial review before it is published** (decided 16 Dec 2026). Two independent reviewers, read-only, as described in `docs/PRE-PUBLISH-REVIEW.md`. This applies to new posts and substantive refreshes, including ones written by the automated content job. No review, no push.

## Republishing a post elsewhere

- Only after the blog page is confirmed live, so the canonical link resolves.
- Every copy credits the blog as the original: Medium through "Import a story" with the blog URL; dev.to with `canonical_url` in the front matter; Hashnode with "Add a canonical URL".
- The shorter republishing version of each post lives in `content-drafts/`.
- On Medium, add an empty line at the start of a paragraph and paste an image there; pasting at a wrapped line splits the text.

## The growth system

Full description: `growth/README.md`. In short:

- `growth/items.json` lists the tracked items in eight layers (the 32 items of the organic growth framework, plus a monthly competitor watch).
- `growth/log.jsonl` is the single record of work, checks, decisions, learnings and ideas borrowed from competitors. The control panel, decision graph and learnings are all drawn from it. Colours are computed from dates, never stored.
- **When you finish work on an item, log it**: `node scripts/growth/log.mjs work --item <id> --summary "..." --ref "<commit or #issue>"`. If the work needs measuring later, add `check_set` with a due date. Run `node scripts/growth/log.mjs --help` for every event type.
- Rebuild the panel: `node scripts/growth/build-panel.mjs` (writes `growth/.out/`, which is not committed).
- The work queue is GitHub issues labelled `growth-stack`; the tracking issue is #41. Measurement of the sign-up and click-and-stay changes is due 12 Dec 2026 (issue #20).
- Agents in `.claude/agents/`: `growth-daily-check`, `growth-layer-analyst`, `growth-check-runner`, `growth-learning-writer`, `growth-issue-worker`. Commands in `.claude/skills/`: `growth-status`, `growth-log`, `improve-system`.
- "Improve system" means: take the learnings not yet applied, propose the edits to this file and the other instruction files, and apply them only after the owner approves.

## Practical notes

- If `git push` is refused because the active `gh` account has no access, push with the repo owner's account through a one-off credential helper:
  `git -c credential.helper= -c credential.helper='!f(){ echo username=<owner-account>; echo "password=$(gh auth token -u <owner-account>)"; }; f' push origin main`
- The shell is zsh: no `timeout` command; a variable holding a command is not split into words, so use a function; quote globs such as `--include='*.tsx'`.
- After pushing a post, confirm the live page before telling the owner it is live. Deploys take a few minutes.
- Search Console's "Request indexing" is the owner's click.

## Keeping this file current

At the end of a working session, the owner may say "wrap up": add what was learned to this file or to the growth log, in plain words, without private detail.

# Competitor list

Sites watched by the monthly competitor check (issue #42). First written 1 Dec 2026.

Traffic and keyword figures are third-party estimates for United States Google search (OpenSEO, 1 Dec 2026). They are useful for comparing sites with each other, not as real visit counts. The same tool estimates this site at about 430 visits a month from 152 keywords.

## Tier 1: independent sites of a similar kind

These are the sites to study and borrow from. They are small teams or single authors publishing guides for people who build with AI.

| Site | Est. monthly search visits | Ranking keywords | What it is | Where it overlaps with us |
|---|---|---|---|---|
| promptquorum.com | 3,600 | 1,250 | Directory of 429 local LLM apps with a review page per tool, hardware guides, a VRAM calculator, a quarterly "State of Local AI" report, pages in German, Japanese and Korean | Local models, Ollama, agent tools, MCP |
| morphllm.com | 5,300 | 2,680 | Product site with a large guide library on coding agents | Claude Code how-to pages, coding agent comparisons |
| ayautomate.com | 3,400 | 2,080 | Agency blog with list pages and glossary pages | AI engineer skills, salary and interview pages; CLAUDE.md template |

How promptquorum.com earns its visits: one review page per tool name. Its top pages rank for the tool's own name ("lm studio" position 6, "litellm" 13, "open webui" 8 to 12, "anythingllm" 13), plus comparison and hardware pages ("ollama vs lm studio" 11, "laptop local" 3). It has 448 keywords in the top 20, and most of the 40 that bring the most estimated visits are a product name.

## Tier 2: larger publishers on the same topics

Too large to copy, but they show what a finished topic cluster looks like.

| Site | Note |
|---|---|
| mindstudio.ai | About 48,000 estimated visits. Ranks on agents, MCP, LLM routing and CLAUDE.md topics |
| truefoundry.com | Ranks on LLM routing (position 4), MCP and MCP vs API |
| datacamp.com | Present on 13 of our 30 target keywords, mostly positions 12 to 50 |
| pub.towardsai.net, towardsdatascience.com | Present on RAG, agents and interview keywords |
| geeksforgeeks.org | RAG evaluation metrics (3), guardrails (5), interview questions (7) |
| daily.dev | Present on 11 of 30 keywords, all below position 25 |

## Tier 3: platforms that hold the top positions

These are not competitors to beat; they are places to publish and take part.

| Platform | Keywords of our 30 where it appears | Best positions |
|---|---|---|
| reddit.com | 25 | 1 for AI engineer salary, Claude Code cheat sheet, forward deployed engineer, MCP vs API |
| youtube.com | 27 | 4 to 9 on career and Claude Code keywords |
| github.com | 18 | 1 for Hermes Agent, CLAUDE.md template, interview questions, LLM routing |
| medium.com | 21 | 4 to 7 on chunking, CLAUDE.md template, coding agents, roadmap |
| linkedin.com | 18 | 1 for AI engineer skills, 2 for Claude Certified Architect |
| dev.to | 12 | 6 for Claude Code best practices, 8 for Claude Certified Architect |
| news.ycombinator.com | 7 | 4 for Claude Code cheat sheet and MCP vs API |

## Tier 4: vendors and reference sites

IBM, Microsoft Learn, AWS, Google Cloud, Databricks, LangChain, Coursera and Wikipedia hold positions 1 to 5 on the definition keywords ("what are AI agents", "retrieval augmented generation", "RAG vs fine-tuning", "AI guardrails"). Pages that only define a term will not outrank them; pages with a first-hand test or a comparison have more room.

## How the list was made

1. Thirty target keywords, one or more per topic cluster on this site.
2. Every domain in the top 100 for those keywords, counted by how many keywords it appears on and at what position.
3. Sites sorted into tiers by kind, since a platform, a vendor and a peer blog call for different responses.
4. promptquorum.com was added by the owner on 1 Dec 2026.

## What to do with it

- Monthly: for each Tier 1 site, list what it published since the last check and which pages gained positions.
- Log each idea worth borrowing with `node scripts/growth/log.mjs borrow --from <site> --idea "..." --item <item>`, then decide yes or no.
- Add a site to Tier 1 when it is independent, of a similar size, and appears on three or more of the target keywords or on a cluster we plan to enter.

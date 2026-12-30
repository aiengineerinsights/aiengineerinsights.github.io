// Post-build SEO/GEO: server-render every SPA route and write a real
// index.html per URL so crawlers that do not execute JavaScript (GPTBot,
// ClaudeBot, PerplexityBot, Bingbot first pass) see the complete page —
// full article content, unique meta, canonical, and JSON-LD. React
// re-renders over the static markup on load; UX unchanged.
//
// Also generates llms-full.txt (plain-text of all posts) for LLM ingestion.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { createServer } from 'vite'

const SITE = 'https://aiengineerinsights.com'
const SITE_NAME = 'AI Engineer Insights'
const OG_IMAGE = `${SITE}/og-image.png`

const AUTHORS = {
  poorna: {
    '@type': 'Person',
    '@id': `${SITE}/authors/#gurram-poorna-prudhvi`,
    name: 'Poorna Prudhvi Gurram',
    // Older forms of the name, still used on some profiles and in the PDF.
    alternateName: ['Gurram Poorna Prudhvi', 'Poorna Prudhvi'],
    jobTitle: 'AI Engineering Lead',
    url: `${SITE}/authors/#gurram-poorna-prudhvi`,
    knowsAbout: ['AI engineering', 'Large language models', 'AI agents', 'Retrieval-augmented generation', 'MLOps'],
    sameAs: [
      'https://www.linkedin.com/in/poornagurram',
      'https://github.com/poornagurram',
      'https://medium.com/@poornaprudhvi',
      'https://dev.to/poornagurram',
      'https://aiengineerinsights.hashnode.dev',
      'https://topmate.io/poorna_prudhvi_gurram',
    ],
  },
  vishnu: {
    '@type': 'Person',
    '@id': `${SITE}/authors/#vishnu-vardhan-lanka`,
    name: 'Vishnu Vardhan Sai Lanka',
    jobTitle: 'AI Engineer',
    url: `${SITE}/authors/#vishnu-vardhan-lanka`,
    sameAs: [
      'https://github.com/VishnuVardhanSaiLanka',
      'https://www.linkedin.com/in/vishnu-vardhan-sai-lanka-26316016b/',
    ],
  },
  team: { '@type': 'Organization', name: SITE_NAME, url: SITE },
}

const pages = [
  {
    path: '/blog/shadow-testing',
    title: "Shadow Testing: How Anthropic Verified a Python-to-Rust Rewrite of Its API",
    seoTitle: "Shadow Testing: How Anthropic Verified Its Rust Rewrite",
    description:
      "How Anthropic used shadow testing to check its Python-to-Rust API rewrite, and my small test, where 3 of 9 planted bugs passed every test.",
    date: '2026-12-23',
    author: 'poorna',
    image: '/og-shadow-testing.png',
    faqs: [
      { q: "What is shadow testing?", a: "Shadow testing sends a copy of real requests to a new version of a service while the current version keeps answering users. The new version's responses are not returned to anyone. They are collected and compared with the current version's responses, and the differences show where the new code behaves differently. It is also called shadow deployment, shadowing traffic or traffic shadowing. Teams use it before replacing a service, because real traffic contains combinations of inputs that a test suite does not." },
      { q: "How is shadow testing different from a canary release?", a: "In a canary release a small share of real users is served by the new version, so a bug in it reaches those users. In shadow testing the new version receives a copy of the traffic and its responses are thrown away after they are compared, so users only ever see the current version. Shadow testing checks that behaviour matches. It cannot tell you how users react to a change, and it needs care with anything that has a side effect, such as billing, because the request is handled twice." },
      { q: "Why did Anthropic move its Messages API from Python to Rust?", a: "For efficiency. Anthropic says API traffic grew roughly 1,800 times from early 2024 to fall 2026, and that Python added overhead to every step of every request. A first attempt rewrote only the output parser in Rust and called it from Python, which cut CPU use by about 8% to 10% but made each token cross between the two languages three times. After the full move, Anthropic reports about 70% less CPU per request, measured in one region, and a median time to first token about 20% lower for Claude Code requests." },
      { q: "Can a coding agent port a service to another language without shadow testing?", a: "For a small, self-contained service, almost, in my test. Claude Code with Claude Sonnet 5.5 ported a 282-line Python service to Rust twice, once able to run the Python and once working only from the source. Both ports matched the Python on 2,000 of 2,000 requests I generated, and one of them differed on two of 10 edge cases I wrote by hand. That service had no dependencies, no network calls and no live users. Anthropic's service had all three, and its Rust code passed about 98% of tests while about a quarter of inputs matched on production traffic. The larger and less testable the system, the more the comparison against real traffic matters." },
      { q: "What is a fingerprint in Anthropic's migration?", a: "A fingerprint is a small record of where the old and new code first differed on a request, without the request's text. Anthropic recorded the step in the service, the piece of the prompt, the byte where the difference began and the length of each version. It found that one bug tends to leave the same fingerprint on every request it affects, so records could be grouped and each group handed to an agent. In my own test that held for two of nine planted bugs. With a coarser grouping that leaves out the byte position, it held for six." },
    ],
  },
  {
    path: '/blog/background-coding-agents',
    title: "Background Coding Agents in 2027: What Is Solved, and What Is Still Yours to Build",
    seoTitle: "Background Coding Agents in 2027: What to Buy and Build",
    description:
      "Background coding agents at the end of 2026: figures from GitHub, Uber and Ramp, what hosted agents now include, and my test of fixed checks and an LLM judge.",
    date: '2026-12-22',
    author: 'poorna',
    image: '/og-background-coding-agents.png',
    faqs: [
      { q: "What is a background coding agent?", a: "A background coding agent is a coding agent that works without a person watching it. Someone sends a task, usually from Slack or a ticket. The agent starts in its own isolated environment with a copy of the code, makes the change, runs checks, and opens a pull request for a person to review. Stripe's Minions, Spotify's Honk, Ramp's Inspect and Shopify's River all work this way. Nobody approves each step, so the environment and the checks have to do that job." },
      { q: "What share of pull requests involve a coding agent at the end of 2026?", a: "It depends on who is counting and what they count. GitHub's Octoverse report of 28 October 2026 says developers start more than 40% of pull requests with an agent as of September, up from 17% in March, counting only agents it can detect. Uber said in August 2026 that more than 70% of its pull requests are attributed to local or cloud agents. Ramp said in October 2026 that its agent Inspect accounts for 74% of merged pull requests. None of these sources says how many agent runs fail or what a merged pull request costs." },
      { q: "What are Stripe's blueprints?", a: "A blueprint is a workflow written in code that directs a minion run. It mixes two kinds of step. Agent steps, such as implementing the task or fixing CI failures, let the model decide what to do. Fixed steps, such as running the configured linters or pushing the branch, run ordinary code and do not call a model at all. Stripe says handling predictable decisions in code saves tokens and CI costs at scale." },
      { q: "Can an AI reviewer replace human code review for agent pull requests?", a: "Partly, and only by policy. Anthropic's Claude Code team runs review agents on its pull requests and lets low-risk changes from trusted authors merge without a human approval once automated review and security checks are green, while riskier changes need one or two people and an agent's approval never counts as a person's. Spotify said in December 2025 that its LLM judge vetoes about a quarter of agent sessions. In my small test, a judge that read only the task and the diff vetoed all 14 diffs with a planted out-of-scope change. It passed both diffs in that set that fail my hidden browser checks, and a third in a live run. An automated reviewer can catch a change nobody asked for. Mine had no tools and was told not to veto what it could not prove, and it did not stop a change that does not work." },
    ],
  },
  {
    path: '/blog/mcp-gateway',
    title: 'MCP Gateway: How PayPal and Snap Put Thousands of Tools Behind One Endpoint',
    seoTitle: 'MCP Gateway Explained: How PayPal and Snap Built Theirs',
    description:
      'What an MCP gateway is and how PayPal (3,318 tools) and Snap (1,100+ tools) built theirs: identity, access checks, tool search, and my own 140-tool test.',
    date: '2026-12-16',
    author: 'poorna',
    image: '/og-mcp-gateway.png',
    faqs: [
      { q: "What is an MCP gateway?", a: "An MCP gateway is one MCP endpoint that sits in front of many MCP servers. A client such as Claude Desktop or an internal agent connects to the gateway once. The gateway works out who is calling, shows that caller only the tools it may use, checks access again when a tool is chosen, forwards the call to the right server with the right credential, and records what happened. PayPal calls forwarding the easy part. Most of what Snap built answers two questions on every call: who is asking, and through which agent." },
      { q: "What is the difference between an MCP server and an MCP gateway?", a: "An MCP server exposes the tools of one service, such as Jira or a data warehouse. An MCP gateway exposes no service tools of its own, at most a search tool and an execute tool. It is a single entry point in front of many servers, and it adds the parts no single server can provide: one sign-in, one catalog, one place for access rules and one audit trail. At PayPal the servers are written by the teams that own each service, and at Snap most of them are." },
      { q: "How is an MCP gateway different from an API gateway or an LLM gateway?", a: "An API gateway routes HTTP requests from applications to services. An LLM gateway routes model requests to model providers and tracks keys and cost. An MCP gateway routes tool calls from agents to MCP servers, so it has to handle things the other two do not: a catalog of tool descriptions that the model reads, the identity of both a person and the agent acting for them, and the size of the tool list in the model's context. A company can run all three." },
      { q: "How many MCP servers do you need before a gateway is worth it?", a: "There is no published threshold. Snap writes that its local proxy worked well for a small set of MCP servers and got more difficult past ten, because nobody wanted to run that many containers and setup was hard for people less comfortable with the command line. PayPal writes that connecting every client to every server may work for a small pilot but not for a catalog that changes every week. Tool count alone is not the reason. In my test, 140 tools from 12 servers added about 64,000 tokens to the first request, and two search tools cut that to about 600 with no identity work at all. The stronger reason is agents that run unattended or act for people, because then you need to know who made each call." },
      { q: "Does replacing the tool list with tool search make the model pick worse tools?", a: "Not in my test, though the test is small. I ran 40 tasks once against a catalog of 140 tools with Claude Sonnet 5.5. The model named a tool on the right server in 39 tasks with every tool loaded and in 37 through two search tools. The exact-tool scores were 28 and 34, but my question asked for the first tool to call and my answer key held only the final action, so those two scores are skewed. Search used about 10,300 prompt tokens per task against about 67,000. Keyword search missed a tool when its description used different words from the request. PayPal uses semantic search for discovery and says it measures the complete interaction rather than claiming that search is free." },
      { q: "Should you build an MCP gateway or buy one?", a: "PayPal and Snap went different ways. Snap considered four options: build its own, adopt an open-source service, find a vendor, or turn its local proxy into a central service. It chose to become a design partner for Docker's MCP Enterprise Gateway. Docker built the gateway core and Snap integrated it into its service mesh, the layer that handles identity and routing between its internal services. PayPal's post describes its own gateway, Auth SDK and adapters and does not name a vendor. At both companies, permissions are checked against a central system of their own, and Snap built its own token that carries the person and the agent. Expect to build the identity part yourself either way." },
    ],
  },
  {
    path: '/blog/graphrag-vs-vector-rag',
    title: 'GraphRAG vs Vector RAG: When a Knowledge Graph Actually Beats Similarity Search (2026)',
    seoTitle: 'GraphRAG vs Vector RAG: When to Use a Graph (2026)',
    description:
      'GraphRAG vs vector RAG compared on cost and benchmarks: when multi-hop questions need a knowledge graph, and when plain vector search still wins.',
    date: '2026-12-16',
    author: 'poorna',
    image: '/og-graphrag-vs-vector-rag.png',
    faqs: [
      { q: "What is GraphRAG?", a: "GraphRAG is retrieval-augmented generation that uses a knowledge graph — entities and the relationships between them — instead of, or alongside, similarity search over embedded text chunks. Microsoft's open-source GraphRAG implementation has an LLM extract entities and relationships from documents, clusters them into communities with hierarchical Leiden clustering, and has an LLM write a summary report for each community so questions can be answered either by traversing specific entities (local search) or by map-reducing over community summaries (global search)." },
      { q: "When should I use GraphRAG instead of vector RAG?", a: "Use a graph when the answer depends on connections spread across documents that no single chunk contains — multi-hop questions (\"which suppliers depend on the same sub-supplier as Acme\"), complete lists and counts, change-over-time comparisons, or corpus-wide sensemaking (\"what themes repeat across all these incidents\"). Use vector RAG when a question maps to one or two passages of text — single-fact lookups, FAQs, standalone documents — where graph construction adds indexing cost and latency a simple lookup doesn't need." },
      { q: "Does GraphRAG actually outperform vector RAG, or is that vendor marketing?", a: "Independent, non-vendor benchmarks back the split but with real nuance. On HotpotQA, Han et al. (arXiv 2502.11371) found HippoRAG 2 scoring 63.0 vs 60.0 for plain RAG on multi-hop questions, but graph-triples-only retrieval scored only 34.3 F1 on Natural Questions vs 64.8 for plain RAG — meaning a pure graph can badly underperform vector RAG on single-hop facts. A peer-reviewed comparison of 12 GraphRAG methods (Zhou et al., PVLDB 2025) found methods relying only on bare graph structure do poorly on document QA; the strongest methods (RAPTOR, HippoRAG) hand the model text, not bare facts. The pattern across sources: graphs help on multi-hop and global questions, vector RAG wins or ties on single-hop ones, and hybrids that combine both beat either alone." },
      { q: "How much does GraphRAG cost to run compared to vector RAG?", a: "Microsoft's GraphRAG documentation estimates that graph extraction (entity and relationship extraction via LLM calls) makes up roughly 75% of standard GraphRAG's indexing cost, which is why Microsoft built cheaper variants: FastGraphRAG substitutes NLP libraries for some of the LLM extraction, and LazyGraphRAG reports indexing costs identical to vector RAG and about 0.1% of full GraphRAG's, while answering global queries about as well as GraphRAG's global search at over 700 times lower query cost, according to Microsoft's own published benchmarks." },
      { q: "Can I combine GraphRAG and vector RAG in the same system?", a: "Yes, and most production systems do. The common pattern is to use vector or full-text search to find entry-point entities quickly and cheaply, then traverse the graph outward from those entities to gather connected context that similarity search alone would miss. Microsoft's own GraphRAG library includes a basic vector-search mode alongside its graph-based local and global search, explicitly so simple queries can skip the graph. Route each query to the cheapest method that can answer it rather than committing every question to one architecture." },
      { q: "What's the hardest part of building a GraphRAG system?", a: "Turning natural-language questions into correct graph queries. On CypherBench, a benchmark of large real-world graphs, the best models of late 2024 produced a Cypher query that returned the correct result only about 61% of the time, and models under 10B parameters stayed below 20% — even though over 94% of the best models' queries ran without a syntax error, meaning most failures were valid queries that matched the wrong part of the graph. Entity resolution (deduplicating \"Google\", \"Google LLC\", and \"Alphabet\" into one node) and keeping the schema current as source documents change are the other recurring maintenance costs cited across vendor and independent write-ups." },
    ],
  },
  {
    path: '/blog/autonomous-ai-agent-guardrails',
    title: "The $10,000 Folder: Runaway Automation and the Guardrails Autonomous AI Systems Need",
    seoTitle: "Autonomous AI Agents Need Guardrails: The $10,000 Folder",
    description:
      "A working pipeline spent $10,000 on duplicate documents. What runaway automation is, and the budgets, circuit breakers and kill switch autonomous AI needs.",
    date: '2026-11-30',
    author: 'poorna',
    image: '/og-autonomous-ai-agent-guardrails.png',
    faqs: [
      { q: "What is runaway automation?", a: "Runaway automation is an autonomous process that keeps executing a costly action at machine speed after a person would have stopped. Nothing is technically broken: every step succeeds, but there is no ceiling on how many times it runs, so one bad input becomes a large bill or a large amount of damage." },
      { q: "What guardrails do autonomous AI agents need?", a: "At minimum: idempotent actions so repeats are free, a hard spend budget enforced in your own code, a circuit breaker that pauses on unusual volume, human approval for large or irreversible actions, a cost estimate before execution, a tested kill switch, credentials that reach only what the task needs, and alerts on spend and throughput." },
      { q: "What is a Denial of Wallet attack?", a: "Denial of Wallet is when pay-per-use billing is driven up until the cost becomes the outage. OWASP lists it under unbounded consumption in its top 10 risks for LLM applications, as something an attacker does. A runaway pipeline can do the same thing to you with no attacker involved." },
      { q: "What is an AI kill switch?", a: "An AI kill switch is a single control that halts an autonomous system quickly, usually a flag the system checks before every costly action. It only counts if it is tested regularly and people know who may use it. The EU AI Act requires a comparable stop mechanism for high-risk AI systems." },
      { q: "Do LLM providers' spend limits stop runaway costs?", a: "Only partly. OpenAI, Anthropic and Google all offer hard spend limits, but they are monthly, mostly opt-in or tied to an account tier, and enforcement lags usage. They cap the worst month, not a single run, so you still need a budget counter in your own application." },
      { q: "Do autonomous systems still need a human in the loop?", a: "For the common, cheap and reversible cases, no. For large batches, irreversible actions and anything outside the conditions you tested, yes: the system should pause and ask, with a cost estimate, and a person should approve." },
    ],
  },
  {
    path: '/blog/why-business-teams-resist-ai',
    title: "The 100% Illusion: Why Business Teams Resist AI (and How to Build Systems They'll Trust)",
    seoTitle: "Why Teams Don't Trust AI (and How to Build Systems They Will)",
    description:
      "Teams don't distrust AI because it is inaccurate. They distrust errors that are visible and unowned. The research on AI skepticism and five fixes that work.",
    date: '2026-11-30',
    author: 'poorna',
    image: '/og-why-business-teams-resist-ai.png',
    faqs: [
      { q: "What is algorithm aversion?", a: "Algorithm aversion is the tendency to lose confidence in an algorithm faster than in a person after seeing both make the same mistake. Dietvorst, Simmons and Massey named it in a 2015 paper, and found it held even when people had watched the algorithm outperform the human." },
      { q: "Why do business teams resist AI that is more accurate than people?", a: "Because they never judged the old process on accuracy. They trusted it because outcomes were predictable, the cause of a failure was visible, and someone was accountable. A model with 97% average accuracy offers none of those, so its errors feel worse than the uncounted errors of the manual process." },
      { q: "What is selective automation?", a: "Selective automation means the system acts on its own only for cases where its calibrated confidence is above a threshold, and sends the rest to people. You report it as two numbers, such as 70% of cases auto-processed at 99.5% precision, instead of one average accuracy figure." },
      { q: "Is human-in-the-loop enough to make an AI system safe?", a: "Not by itself. Studies show reviewers over-rely on AI suggestions, defer to AI mistakes, and also override AI when it is right. A review step is a real control only if you measure how many errors reviewers catch, for example by seeding the queue with known-wrong cases." },
      { q: "Are LLMs deterministic?", a: "Not in practice. Even at temperature 0, a hosted LLM can return different outputs for the same input. Thinking Machines Lab traced the main cause to batch size changing with server load: in their test, 1,000 temperature-0 completions of one prompt gave 80 different outputs, and all 1,000 matched once the inference kernels were made batch-invariant." },
      { q: "What is an error budget for an AI system?", a: "An error budget is an agreement, signed before launch, on how many errors per 1,000 automated cases are acceptable and what happens when the rate goes above that: first raise the confidence threshold, then fall back to a mode where people approve every case." },
    ],
  },
  {
    path: '/blog/ai-agent-observability',
    title: 'AI Agent Observability: Tracing, Metrics, and Evals Explained',
    seoTitle: 'AI Agent Observability: Tracing, Metrics, Evals (2026)',
    description:
      'AI agent observability: OpenTelemetry GenAI span trees, Langfuse vs LangSmith vs Arize Phoenix vs MLflow, and trajectory evals vs output-only evals.',
    date: '2026-11-09',
    author: 'poorna',
    image: '/og-ai-agent-observability.png',
    faqs: [
      { q: 'What is AI agent observability?', a: "AI agent observability is the practice of capturing, tracing, and evaluating everything an AI agent does during a request — not just a single request/response timing, but the full nested tree of model calls, tool calls, retrieval steps, and hand-offs to other agents. It's built on OpenTelemetry's GenAI semantic conventions, which standardize spans like invoke_agent, chat, and execute_tool so different tools can read the same traces." },
      { q: 'How is AI agent observability different from traditional APM?', a: "Traditional APM measures a request's duration and error rate as one span, which is fine when the server does one deterministic thing. An agent's single request can fan out into dozens of nested spans — a planning step, several model calls, multiple tool calls, and handoffs to sub-agents — and a slow or wrong answer could come from any one of them. APM gives you the total time; agent observability gives you the span tree that explains it." },
      { q: 'What is the OpenTelemetry GenAI semantic convention?', a: "It's a set of standard span names and attributes (gen_ai.operation.name, gen_ai.request.model, gen_ai.response.model, gen_ai.usage.input_tokens/output_tokens, gen_ai.agent.name, gen_ai.tool.name, gen_ai.conversation.id) that different tools emit and read the same way, covering operations like invoke_agent, chat, execute_tool, and plan. As of mid/late 2026 it's still marked 'Development' status in the OpenTelemetry spec, not yet frozen, so attribute names can still shift between releases." },
      { q: 'Should I use Langfuse, LangSmith, Arize Phoenix, or MLflow for agent observability?', a: "It depends mostly on your stack and hosting needs. Langfuse is OTel-native and MIT-licensed, a strong default if you want to self-host and need a dedicated multi-agent view. LangSmith is the obvious pick if you're already deep in LangChain/LangGraph, but it's closed-source and self-hosting is Enterprise-only. Arize Phoenix is the strongest choice if RAG/retrieval evaluation metrics matter as much as tracing. MLflow fits teams that already use it for experiment tracking and want tracing in the same tool, now with native GenAI semconv export." },
      { q: 'What is trajectory evaluation for AI agents?', a: "Trajectory evaluation scores the sequence of steps an agent took — which tools it called, in what order, with what arguments — rather than just checking whether the final output looks correct. It catches failures an output-only check misses: the agent picked the wrong tool but still produced a plausible-looking answer, it ran an unsafe sequence that happened to land on a correct-looking end state, or it claims success while the underlying system state never actually changed." },
      { q: 'How do you instrument a multi-agent system for observability?', a: "Give each agent its own gen_ai.agent.name attribute, and make sure the calling agent — not the agent being called — emits the invoke_agent span for that handoff. That convention is what lets a tracing UI reconstruct the full call graph between agents instead of a flat list of disconnected spans, which is the difference between seeing 'agent A handed off to agent B' and just seeing two unrelated traces." },
    ],
  },
  {
    path: '/',
    title: 'AIEngineerInsights.com - Your Companion on the AI Engineering Journey',
    seoTitle: 'AI Engineer Insights — Practical AI Engineering Guides',
    description:
      'Practical guides for AI engineers: a free 2026 roadmap, interview questions, resume and salary guides, and hands-on posts on agents, RAG and Claude Code.',
  },
  {
    path: '/blogs',
    title: 'Blog | AI Engineer Insights',
    description:
      'In-depth AI engineering articles for practitioners: open-source LLMs, AI agents, RAG, MLOps, LLM deployment, agentic security, and production data pipelines.',
  },
  {
    path: '/resources',
    title: 'Resources | AI Engineer Insights',
    description:
      'Curated AI engineering resources: roadmaps, courses, tools, and references across LLMs, AI agents, RAG, and MLOps — for aspiring and practicing engineers.',
  },
  {
    path: '/projects',
    title: 'Projects | AI Engineer Insights',
    description:
      'Real-world AI engineering projects and walkthroughs — from LLM apps and agents to MLOps pipelines — with the tools and patterns behind each build.',
  },
  {
    path: '/tools/token-counter',
    dateModified: '2026-12-05',
    title: 'Token Counter and Calculator for Claude, GPT and Gemini',
    seoTitle: 'Token Counter & Calculator: Claude, GPT, Gemini',
    description:
      'Free token counter and cost calculator. Paste text to count tokens and API cost for 14 Claude, GPT and Gemini models. Runs in your browser.',
    app: {
      name: 'Token Counter and Calculator for Claude, GPT and Gemini',
      category: 'DeveloperApplication',
    },
    image: '/og-token-counter.png',
    faqs: [
      { q: "What is a token in AI?", a: "A token is the unit of text a language model reads and bills by. A token can be a whole word, part of a word, a punctuation mark or a single character. Each model family splits text in its own way, so the same text has a different token count on Claude, GPT and Gemini." },
      { q: "How many tokens is 1,000 words?", a: "It depends on the model and the text. With OpenAI's o200k_base tokenizer, used by GPT-5.5 and GPT-4o, we measured 1,300 tokens per 1,000 words across the text of 74 posts on this site on 5 December 2026. Google's documentation says 100 Gemini tokens are about 60 to 80 English words, which works out to about 1,250 to 1,670 tokens per 1,000 words. Anthropic's documentation says Claude 4.7 and later models produce about 30 percent more tokens than earlier Claude models for the same text." },
      { q: "How many words is 1 million tokens?", a: "About 769,000 words of English prose with OpenAI's o200k_base tokenizer, from our measurement on this site's posts on 5 December 2026. Code and JSON give fewer words per token: the same tokenizer gave about 447,000 words per million tokens on our TypeScript source files." },
      { q: "How many characters are in a token?", a: "For English prose we measured 4.7 characters per token with OpenAI's o200k_base tokenizer. Google's documentation gives about 4 characters per token for Gemini, and Anthropic's documentation gives about 3.5 English characters per token for Claude Sonnet 4.6 and earlier. Pretty-printed JSON is denser in tokens: we measured about 3 characters per token on our own JSON files." },
      { q: "Which counts on this page are exact and which are estimates?", a: "GPT-5.5 and GPT-4o counts are exact: they use OpenAI's open o200k_base tokenizer, running in your browser. Claude and Gemini counts are estimates, because Anthropic and Google do not publish a tokenizer for their current models; we scale the exact OpenAI count using the characters-per-token figures in their documentation. GPT-6 family counts use o200k_base and are marked as estimates, because OpenAI's open tokenizer library had no entry for that family when we checked on 5 December 2026. Estimates are least reliable for code, JSON and languages other than English, and their error has not yet been measured against the providers' counting APIs." },
      { q: "Does TOON or CSV use fewer tokens than JSON?", a: "For a list of records that all have the same fields, usually yes, because the field names are written once instead of on every record. Paste JSON into the box and this page converts it to TOON, CSV, YAML and minified JSON and counts each version, so the saving shown is for your own data. Nested or irregular data may not get smaller. Check that your model still answers correctly with the new format before you switch." },
      { q: "How is the cost per call calculated?", a: "Input tokens times the model's input price, plus the expected output tokens times its output price, using each provider's published standard price per million tokens. The monthly figure multiplies that by your calls per day and by 30. Prices were read from the Anthropic, OpenAI and Google pricing pages on 5 December 2026." },
      { q: "Is my text uploaded anywhere?", a: "No. Counting and format conversion run in your browser. Nothing you paste is sent to a server." },
    ],
  },
  {
    path: '/teardowns',
    dateModified: '2026-12-30',
    title: 'AI Engineering Teardowns | AI Engineer Insights',
    seoTitle: 'AI Engineering Teardowns: MCP Gateways, Agents, Rewrites',
    description:
      'Teardowns of AI systems that PayPal, Snap, Anthropic, Stripe and others have described in public, each with a small test of my own and its numbers.',
  },
  {
    path: '/authors',
    title: 'Authors | AI Engineer Insights',
    description:
      'Meet the engineers behind AI Engineer Insights — practitioners writing about LLMs, AI agents, agentic security, and production machine learning.',
  },
  {
    path: '/ai-engineering-roadmap',
    dateModified: '2026-12-01',
    title: 'AI Engineering Roadmap 2026: How to Become an AI Engineer (Free PDF)',
    seoTitle: 'AI Engineer Roadmap 2026: AI Engineering Roadmap + PDF',
    description:
      'How to become an AI engineer in 2026 — a step-by-step roadmap from Python and math to ML, MLOps, and LLMs/agents. Six phases, curated resources, and a free PDF.',
  },
  {
    path: '/newsletter',
    title: "The AI Engineer's Brief — Weekly AI Engineering Newsletter",
    seoTitle: "The AI Engineer's Brief — AI Engineering Newsletter",
    description:
      'The AI Engineer\'s Brief: a 5-minute weekly newsletter on AI engineering — agents, LLMs, tools, and career notes. Plus the free AI Engineering Roadmap PDF.',
  },
  {
    path: '/about',
    title: 'About AI Engineer Insights',
    description:
      'Who writes AI Engineer Insights, how the guides are checked, how the site earns money, and how to get in touch or report a mistake.',
  },
  {
    path: '/editorial-policy',
    title: 'How We Check Facts: Editorial Policy | AI Engineer Insights',
    seoTitle: 'How We Check Facts: Editorial Policy',
    description:
      'The rules our guides are written to: primary sources checked on the day, our own tests published with scripts, how AI tools are used, and corrections.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | AI Engineer Insights',
    description:
      'How AI Engineer Insights collects, uses, and protects your data, including cookies, analytics, advertising, and your privacy rights.',
  },
  {
    // Double opt-in confirmation landing (beehiiv redirects here). Thank-you
    // page — noindex and kept out of the sitemap so it never ranks.
    path: '/subscribed',
    title: "You're subscribed | The AI Engineer's Brief",
    description:
      "Subscription confirmed. Download your free AI Engineering Roadmap PDF and see what to expect from The AI Engineer's Brief.",
    noindex: true,
  },
  {
    // Topmate redirects here after a booking. Thank-you page: noindex and
    // kept out of the sitemap so it never ranks.
    path: '/thanks-for-booking',
    title: 'Booking confirmed | AI Engineer Insights',
    description:
      'Your 1:1 session is booked. How to prepare for the call, plus the weekly AI engineering newsletter and the free roadmap PDF.',
    noindex: true,
  },
]

const posts = [
  {
    path: '/blog/opencode-vs-claude-code',
    title: "OpenCode vs Claude Code (2026): We Ran the Free Model on Real Tasks",
    seoTitle: "OpenCode vs Claude Code (2026): Free Model, Real Tasks",
    description:
      "OpenCode is free, open source and runs any model; Claude Code runs only Claude. Table, defaults, prices, and our test of OpenCode's free model on two tasks.",
    date: '2026-12-10',
    author: 'poorna',
    image: '/og-opencode-vs-claude-code.png',
    faqs: [
      { q: "Is OpenCode free?", a: "Yes. OpenCode is open source under the MIT licence and free to use. You pay only for the models you connect, and it includes free hosted models that work without an account, with a daily request limit. Claude Code is included in Claude plans from $20 a month." },
      { q: "Is OpenCode better than Claude Code?", a: "It depends on the model behind OpenCode. In our test on December 10, 2026, OpenCode on its free default model passed every hidden check on two real tasks (14 of 14 and 21 of 21) but took 455 seconds and 88 minutes. Claude Code with Sonnet 5.5 took 41 and 58 seconds and passed 14 of 14 and 18 of 21. One run each, so treat it as an example." },
      { q: "Can OpenCode use Claude models?", a: "Yes. OpenCode accepts an Anthropic API key and bills per token, and it has a Claude Agent provider that runs the Claude Code program on your machine for people on a Claude plan. Claude Code itself runs only Anthropic's models." },
      { q: "Does OpenCode read CLAUDE.md?", a: "Yes, in any folder that has no AGENTS.md. In our test on December 10, 2026, OpenCode 2.5.1 followed an instruction in CLAUDE.md when it was the only file, and followed AGENTS.md instead when both were present." },
      { q: "Is OpenCode safe to run unattended?", a: "Only with your own limits in place. OpenCode's default policy allows every action and asks only before reading .env files, and it has no operating-system sandbox, so shell commands run with your full user access. Run it in a container or write a narrow allowlist first." },
      { q: "Do I need an account to use OpenCode?", a: "No. In our test, a fresh OpenCode 2.5.1 install answered prompts and completed coding tasks on its default free model with no sign-in and no API key. Claude Code needs a paid Claude plan or an Anthropic API key." },
    ],
  },
  {
    path: '/blog/codex-vs-claude-code',
    title: "Codex vs Claude Code (2026): Similar Features, Opposite Defaults",
    seoTitle: "Codex vs Claude Code (2026): Features, Defaults, Pricing",
    description:
      "Codex runs in an OS sandbox with the network off; Claude Code leaves the sandbox off and uses a classifier. Side-by-side table, prices and our install test.",
    date: '2026-12-10',
    author: 'poorna',
    image: '/og-codex-vs-claude-code.png',
    faqs: [
      { q: "Is Codex better than Claude Code?", a: "Published benchmarks do not separate them. On Terminal-Bench 4.1, read on December 10, 2026, the best Claude Code entry scores 65.8% and the best Codex entry 62.1%, with overlapping error bars. The practical differences are the models, the safety defaults and whether you want an open source client." },
      { q: "What is the main difference between Codex and Claude Code?", a: "The defaults. Codex runs commands inside an operating-system sandbox with network access off by default. Claude Code leaves its sandbox off by default and starts in auto mode, where a classifier model reviews actions before they run. Codex uses OpenAI models and Claude Code uses Anthropic models." },
      { q: "Is Codex open source?", a: "The Codex CLI is open source under the Apache-2.0 licence, along with its SDK and app server. The IDE extension and Codex cloud are not open source, and OpenAI's docs say the project does not accept outside pull requests. Claude Code's client is closed source." },
      { q: "How much do Codex and Claude Code cost?", a: "Both start at $20 a month for the terminal tool: Codex with ChatGPT Plus and Claude Code with Claude Pro. Codex also appears in ChatGPT's free and $8 Go plans with a smaller model in the desktop app. Heavier plans are ChatGPT Pro from $100 a month and Claude Max at $100 or Ultra at $200." },
      { q: "Does Claude Code read AGENTS.md?", a: "Yes, when the repository has no CLAUDE.md. Claude Code's docs say it reads AGENTS.md in place of CLAUDE.md, so if both files exist it uses CLAUDE.md. Codex reads AGENTS.md as its main instruction file." },
      { q: "Does the Codex sandbox work inside Docker?", a: "Not in our test. On December 10, 2026, Codex CLI 0.175.0's Linux sandbox failed to start in a Docker container under three set-ups, including a privileged one, with a bubblewrap error. OpenAI's docs suggest full-access mode only in an isolated runner or container, where the container is the boundary." },
    ],
  },
  {
    path: '/blog/software-factory-tools',
    title: 'Software Factory Tools Compared (2026): gstack, Superpowers, Spec Kit and Who Each One Fits',
    seoTitle: 'Software Factory Tools: gstack vs Superpowers vs Spec Kit',
    description:
      'Software factory tools compared by the stations they cover: gstack, Superpowers, Spec Kit, OpenSpec, BMAD, Gas Town and Symphony, with a hands-on test of three.',
    date: '2026-12-10',
    author: 'poorna',
    image: '/og-software-factory-tools.png',
    faqs: [
      { q: "What is a software factory in AI?", a: "A software factory is a setup where coding agents carry a change through a fixed line of stations (spec, plan, build, review, test, ship) with people supervising the line instead of typing the code. StrongDM, which made the term popular in February 2026, uses the strict form: specs and scenarios drive agents, and people neither write nor review the code. Most tools sold under the name automate only some of the stations." },
      { q: "What is a dark factory in software development?", a: "A dark factory is the last of Dan Shapiro's five levels of AI coding automation: a process that turns specifications into software with nobody reading the code. He takes the name from a robot factory staffed by robots, a place where, in his words, humans are neither needed nor welcome. Shapiro wrote that the teams he knew working this way had fewer than five people." },
      { q: "What is gstack?", a: "gstack is an open-source set of slash commands for coding agents, published by Garry Tan under the MIT licence. Its README describes roles such as /review, which reads your diff for production bugs, /qa, which tests in a real browser, and /gstack-ship, which runs a review panel and opens the pull request. It adds review, test and ship stations around the agent you already use." },
      { q: "gstack vs Superpowers vs Spec Kit: which should I use?", a: "Pick by the station you are missing. Spec Kit adds a written spec, plan and task list before code, and a step that checks the finished code against the spec, which helps when the work is unclear. Superpowers is a full method from brainstorm to finished branch for one person working with an agent. gstack adds code review and browser testing after the build. In our test on two small tasks, gstack was the only one that caught a defect the others shipped on the first task, and gstack and Spec Kit both fully fixed the second." },
      { q: "Do I need a software factory tool if I already use Claude Code or Codex?", a: "Not for small, well-described changes that you read yourself. In our first test task a plain agent produced the same code as the agents with extra tooling. The set-ups that added steps took more than three times as long and cost more than twice as much. The tools start to pay when a change needs checking in a running browser, when the work needs agreeing before it is built, or when you want changes reviewed without reading every line yourself." },
      { q: "How much does a software factory cost to run?", a: "On our two small tasks, the plain agent cost $0.17 and $0.25 per task, and the agents with review, QA or spec steps cost $0.41 to $1.28, between 2.4 and 5.1 times more. At the far end, StrongDM says a factory with less than $1,000 of tokens per engineer per day has room to improve, a figure Simon Willison put at $20,000 a month per engineer." },
      { q: "Is spec-driven development the same as a software factory?", a: "No. Spec-driven development covers the first stations: write the spec, plan, split into tasks, then build. A software factory is the whole line, including review, test and ship, and it says how little a person is involved. Spec Kit, OpenSpec and BMAD are spec-driven development tools that a factory can use as its front end. Spec Kit also has a converge step that checks the finished code against the spec, but nothing that hunts for bugs in the diff, tests in a browser or opens the pull request." },
      { q: "Is it safe to ship code that no human has reviewed?", a: "For most teams, not yet. The published objections are that agents optimise for passing the tests they are given, and that a model judging a model's work shares its blind spots. StrongDM answers with scenarios, often stored outside the codebase, and cloned copies of the services it depends on, which is a large investment. A workable middle is to let agents review and test first, and keep a person on the pull request." },
    ],
  },
  {
    path: '/blog/ai-system-design-stages',
    title: 'AI System Design: 4 Stages, and the Errors That Tell You to Move',
    seoTitle: 'AI System Design: 4 Stages and When to Move',
    description:
      'AI system design in four stages, from one app on Postgres to a distributed platform: the symptom that justifies each step, plus a measured pgvector test.',
    date: '2026-12-10',
    author: 'poorna',
    image: '/og-ai-system-design-stages.png',
    faqs: [
      { q: "What is AI system design?", a: "AI system design is deciding how the parts around a language model fit together: where requests enter, where slow work runs, where vectors and state are stored, how rate limits and cost are controlled, and how quality is measured. It differs from ordinary system design because model calls are slow, priced and limited by tokens, and can give a different answer each time." },
      { q: "What are the stages of an AI system architecture?", a: "Four stages cover most products. Stage 1 is one app with one Postgres database that also holds the vectors. Stage 2 adds a job queue and workers for ingestion and long agent runs. Stage 3 splits out a few services: a dedicated vector store, a model gateway, an agent runtime and an evals pipeline. Stage 4 is a distributed platform with a stack per region and its own inference fleet. Most teams stop at stage 2 or 3." },
      { q: "When should I move from pgvector to a dedicated vector database?", a: "When the vector index no longer fits in memory beside your other data, or when vector search slows your ordinary queries. In my test on a 4 GB server, 100,000 vectors of 1,536 dimensions took 836 MB of table and 819 MB of index and still answered in about 1 millisecond. By the same ratio, the index alone passes 4 GB at about 490,000 rows. Try half-precision vectors, fewer dimensions or a read replica before you move." },
      { q: "Why do AI agent requests time out with a 504?", a: "A proxy or load balancer in front of your app closes a connection that has been silent for too long. nginx waits 60 seconds between reads by default, an AWS Application Load Balancer has a 60 second idle timeout by default, and Cloudflare waits 125 seconds by default. A multi-step agent run can easily take longer. Stream output so the connection is never silent, or run the agent as a background job and send progress to the client." },
      { q: "How do I stop 429 rate limit errors from an LLM API?", a: "Treat the provider limit as one shared budget. Count tokens before sending, keep a single counter that every worker spends from, queue requests that would exceed it, and when a 429 arrives wait for the time in the retry-after header before retrying. Prompt caching also helps on Anthropic's API, because its default input token limit counts only uncached input tokens." },
      { q: "Do I need an AI gateway?", a: "Not with one team and one provider. A gateway earns its place when several teams or services call models, when you use more than one provider and want fallback, or when you need limits and cost per team or per feature. Before that, a small shared client library gives you most of the benefit with nothing extra to run." },
      { q: "Do I need microservices for an AI application?", a: "Almost never at the start, and often never. A single app with clear modules, plus a queue and workers, carries most AI products. If you do split, split into a few large services along real boundaries such as retrieval, model access and agent execution. Fine-grained microservices only pay off with many teams and very large scale." },
      { q: "How do I answer an AI system design interview question?", a: "Start with the simplest design that meets the requirements: one app, one database, a hosted model, streamed replies. Then name the first thing that breaks as load grows, and the smallest change that fixes it. Repeat for two or three steps. Interviewers are looking for the reasons behind each added part, not for the largest diagram." },
    ],
  },
  {
    path: '/blog/agentic-ai-system-design',
    title: "Agentic AI System Design: Architecture, Patterns and a Worked Example (2026)",
    seoTitle: "Agentic AI System Design: Architecture & Worked Example",
    description:
      "Agentic AI system design in seven steps: scope, budgets, workflow vs agent, tools, state, guardrails and evals, with a worked refund-agent example.",
    date: '2026-11-20',
    author: 'poorna',
    image: '/og-agentic-ai-system-design.png',
    faqs: [
      { q: "What is agentic AI system design?", a: "Agentic AI system design is the process of deciding how much control a language model gets inside a system, which tools it can use, how its state is stored, what limits apply, and how success is measured. It extends classic system design with questions about autonomy, non-deterministic behaviour and the cost of a wrong action." },
      { q: "What is the difference between a workflow and an agent?", a: "In a workflow, your code decides the steps and the model fills them in. In an agent, the model decides the steps, choosing tools and when to stop. Workflows are more predictable and cheaper; agents handle tasks where the steps cannot be known in advance. Most production systems use both." },
      { q: "When should you use an agent and not a workflow?", a: "Use an agent when you cannot write the steps down in advance, the task needs a variable number of tool calls, and you can limit what a wrong decision costs. If the task splits into the same steps every time, a workflow is faster, cheaper and easier to test." },
      { q: "What are the main components of an agentic AI architecture?", a: "A model, a control layer that is a workflow or an agent loop, a set of tools split into read and write, state and memory stored outside the model, guardrails and permissions, and traces with evals. A router in front often sends simple requests down a cheaper fixed path." },
      { q: "Do you need multiple agents?", a: "Usually not at first. A single agent with good tools covers most tasks. Add more agents when subtasks are independent enough to run in parallel, need different tools or permissions, or would flood one context window. Each extra agent adds cost and a new place for errors to compound." },
      { q: "How do you evaluate an agentic system?", a: "Build a test set from real cases with known correct outcomes, then measure task success, the rate of harmful errors, cost and time per task. Keep a trace of every model and tool call so failures can be explained, and run the system in shadow mode beside people before it acts alone." },
    ],
  },
  {
    path: '/blog/how-meta-muse-works',
    title: "How Meta Muse Works: Secure VM, Sentinel and the Approval Design (2026)",
    seoTitle: "How Meta Muse Works: Architecture & Security (2026)",
    description:
      "How Meta Muse works: a per-user VM, a restricted container, Sentinel as the permission authority, and approval gates. Where it held and what to copy yourself.",
    date: '2026-11-25',
    author: 'poorna',
    image: '/og-how-meta-muse-works.png',
    faqs: [
      { q: "How does Meta Muse work?", a: "Each user gets a dedicated cloud VM that Meta calls the Muse Secure VM. The agent, its workspace and its tools run inside a locked-down container on that VM. A separate service called Sentinel sits outside the container and decides whether each connector action and each network request is allowed, denied, or sent to the user for approval. The model behind the agent is Muse Spark." },
      { q: "What is Muse Sentinel?", a: "Sentinel is a separate agent that runs on the VM host, outside the container where Muse runs. Meta describes it as the only permission authority for connector actions and for all network egress. Muse proposes an action; Sentinel allows it, denies it, or asks the user. Sentinel also swaps the surrogate token for the real credential at the network boundary once a request is authorised." },
      { q: "Is Meta Muse safe?", a: "The published design is strong for a consumer agent: per-user VMs, a restricted container, credentials kept away from the model, and human approval for actions that move data out. Meta also says prompt injection is unsolved and that Muse will still make mistakes. The reported incidents so far involved share links, device permissions, website terms and human contractors, which sit outside the sandbox. Treat it as a tool you supervise." },
      { q: "Can Meta see my Muse data?", a: "With the current architecture, yes in principle. Meta's safety engineering post says staff access to a user's VM data is restricted by operational policy and is not prevented technically. A Muse Confidential VM that is meant to block Meta's access cryptographically was planned for later in 2026. As of 25 November 2026, Meta's help page still describes it as a future option." },
      { q: "Is there a Meta Muse API?", a: "Not for the agent. None of the Meta pages used for this article documents a public API or SDK for the Muse agent. Developers have two other surfaces: the Meta Model API, which serves the Muse Spark model, and the Muse Connector Platform, where companies submit connectors for review." },
      { q: "How much does the Muse Spark API cost?", a: "Meta's developer page lists muse-spark-1.3 at $1.25 per million input tokens, $0.15 per million cached input tokens and $4.25 per million output tokens, with a 1M-token context window. A muse-spark-1.3-contributor variant costs $0.10 input, $0.002 cached and $0.20 output per million tokens, and its traffic is used to improve Meta's products." },
      { q: "Does the Muse model see my passwords or card number?", a: "Meta says credentials never reach the model. Code inside the container sees a surrogate token, and Sentinel substitutes the real secret at the network boundary after it authorises the request. For purchases through Link by Stripe, Muse gets a single-use card tied to one merchant, one amount and a short validity window, and every purchase needs your approval." },
    ],
  },
  {
    path: '/blog/meta-muse-vs-openclaw-vs-hermes-agent',
    title: "Meta Muse vs OpenClaw vs Hermes Agent (2026): Rent the Agent or Run Your Own?",
    seoTitle: "Meta Muse vs OpenClaw vs Hermes Agent (2026): Compared",
    description:
      "Meta Muse vs OpenClaw vs Hermes Agent: managed vs self-hosted compared on price, models, setup, channels, approval defaults, privacy and availability (2026).",
    date: '2026-11-25',
    author: 'poorna',
    image: '/og-meta-muse-vs-openclaw-vs-hermes-agent.png',
    faqs: [
      { q: "Is Meta Muse like OpenClaw?", a: "In purpose, yes: both are personal agents that act across your accounts and keep working in the background. The difference is who runs them. Meta hosts Muse on a cloud VM with its own Muse Spark model, while OpenClaw is MIT-licensed software you run on your own computer with a model you choose." },
      { q: "Is Meta Muse built on OpenClaw?", a: "No source says Muse contains OpenClaw code. TechCrunch reported on September 22, 2026 that Nat Friedman, head of product at Meta Superintelligence Labs, said Muse was built from scratch and was heavily inspired by OpenClaw as a product. Users also found matching workspace file names, such as SOUL.md." },
      { q: "Is there a self-hosted alternative to Meta Muse?", a: "Yes. OpenClaw and Hermes Agent are both free, MIT-licensed personal agents you run yourself with your own model keys. OpenClaw focuses on reaching you through many chat apps. Hermes Agent writes its own skills and has command approval on by default." },
      { q: "Is Meta Muse free?", a: "Muse is free with a usage limit. Meta's help page lists a Power plan at $20 per month with 500M Muse tokens per week and a Maximum plan at $100 per month with 3B Muse tokens per week. Meta does not publish the size of the free allowance, and subscriptions are in limited testing." },
      { q: "Can Meta see my Muse data?", a: "Meta's safety engineering post says the current design does not technically prevent Meta from accessing a user's VM data, and that staff access is restricted by operational policy. A Muse Confidential VM meant to block that access is planned and was still described as a future option on November 25, 2026." },
      { q: "Which asks for approval by default: Muse, OpenClaw or Hermes Agent?", a: "Muse and Hermes Agent do. Muse asks before write actions and before every purchase, and Hermes Agent defaults to a smart approval mode for dangerous commands. OpenClaw's own docs say sandboxing and exec approvals are off by default, so you have to turn them on." },
      { q: "Which countries have Meta Muse?", a: "As of November 25, 2026, Muse has launched in the United States, Canada, Japan, Singapore, Australia and the United Kingdom. OpenClaw and Hermes Agent have no country restrictions because you install and run them yourself." },
      { q: "Can I use Meta Muse and Hermes Agent or OpenClaw together?", a: "Yes. They are separate products, so nothing stops you running both. A sensible split is Muse for shopping, bookings and other tasks that use its partner connectors, and a self-hosted agent for code, private files and work where you need to choose the model." },
    ],
  },
  {
    path: '/blog/meta-muse-alternatives',
    title: "Meta Muse Alternatives (2026): 9 Personal AI Agents Compared",
    seoTitle: "Meta Muse Alternatives (2026): 9 Personal AI Agents Compared",
    description:
      "Nine Meta Muse alternatives compared on maker, price, where the agent runs and how you extend it: OpenAI dots, Gemini task mode, Manus 2.0, OpenClaw and more.",
    date: '2026-11-25',
    author: 'poorna',
    image: '/og-meta-muse-alternatives.png',
    faqs: [
      { q: "What is the best Meta Muse alternative?", a: "It depends on what made you look past Muse. If you already pay for ChatGPT Pro or Business, OpenAI dots is included. Gemini task mode is free in six countries. Manus 2.0 has a public REST API. OpenClaw and Hermes Agent are MIT-licensed and run on your own hardware." },
      { q: "What is a personal AI agent?", a: "A personal AI agent is an assistant that carries out tasks in your apps and accounts instead of only answering questions. It keeps working after you close the app and comes back when it needs your approval. Meta Muse, OpenAI dots, Manus and OpenClaw are examples." },
      { q: "Is there an open-source alternative to Meta Muse?", a: "Yes. OpenClaw and Hermes Agent are both MIT-licensed and self-hosted. OpenClaw runs on your own computer and has no paid tier. Hermes Agent from Nous Research runs locally, in Docker or on a server, and has a paid hosted option called Hermes Cloud." },
      { q: "Muse vs Manus: what is the difference?", a: "Muse is Meta's personal AI agent. It runs on Meta's cloud with the Muse Spark model, is free with a weekly token limit, and has no public API for the agent on the Meta pages we read. Manus is an independent company again. It bills in credits, with a free plan and Pro from $20 a month, and has a public REST API." },
      { q: "What is Manus 2.0?", a: "Manus 2.0 is the release Manus announced on September 28, 2026, for web, desktop and mobile. It added the Cascade agent harness, a purchasable Cloud Computer, Automations with event triggers, the Manus Studio desktop app, Remote Control of your own computer from a phone, and a separate app called Cue." },
      { q: "What is Manus Cue?", a: "Cue is a standalone app from Manus for personal agents. Each agent gets its own email address, phone number, wallet and computer, and can pay within a budget you set. At the Manus 2.0 launch it was in early access, free with an invite code." },
      { q: "OpenAI dots vs Meta Muse: how do they differ?", a: "Both give the agent its own cloud computer. A dot lives inside ChatGPT, and the first one is included with ChatGPT Pro or Business Premium. Muse is a separate app that is free with a weekly token limit. OpenAI does not offer dots on consumer plans in the EEA, Switzerland or the UK, while Meta launched Muse in the UK on November 23, 2026." },
      { q: "What happened to Gemini Spark?", a: "Google renamed it. Google's help page says Spark was a subscriber beta that is now called Task, reached through a Chat/Task toggle in the Gemini app. On November 17, 2026 Google made tasks free in the US, India, Canada, Australia, Japan and Korea. Elsewhere a Google AI Pro or Ultra subscription is required." },
    ],
  },
  {
    path: '/blog/ai-engineer-resume',
    title: "AI Engineer Resume: Template, Examples and Bullet Rewrites (2026)",
    seoTitle: "AI Engineer Resume: Template and Examples (2026)",
    description:
      "AI engineer resume template with a section-by-section structure, six before-and-after bullet rewrites, keywords from current job postings and a free download.",
    date: '2026-11-25',
    author: 'poorna',
    image: '/og-ai-engineer-resume.png',
    faqs: [
      { q: "How long should an AI engineer resume be?", a: "One page if you can, two at most. Google's recruiters give the same range in their resume advice: one page is ideal, and engineering resumes should not run past two pages. Cut older roles to two bullets before you add a second page." },
      { q: "What should an AI engineer put on a resume with no AI job experience?", a: "Put your software or data experience first, rewritten to show production ownership, then one or two AI projects with a public link and an evaluation. A project that states its test set, its metric and its known failures carries more weight than a list of courses. If you added any AI feature at your current job, even a small one, lead with it." },
      { q: "Which keywords should an AI engineer resume include?", a: "Use the terms from the job posting you are applying to, wherever they are true for you. In the postings we read on November 25, 2026, the recurring terms were Python, RAG, embeddings, vector database, re-ranking, tool calling, agent orchestration, evaluation and LLM-as-judge, observability and tracing, guardrails, prompt injection, Docker, CI/CD and a cloud platform. Put each term inside a bullet that shows what you did with it." },
      { q: "Should I list every AI tool and framework I have tried?", a: "No. List only what you can answer interview questions about. Google's recruiters give this advice for programming languages, and it applies to frameworks too. Three tools backed by bullets are stronger than fifteen that are not." },
      { q: "Do I need numbers in every bullet?", a: "Aim for a number in most bullets, and never invent one. Useful numbers for AI work are a quality metric with its test set size, latency, cost per request, the number of users or documents, and how often a person accepted the output. If you did not measure something, describe the scale and the decision instead." },
      { q: "Should an AI engineer resume be a PDF or a Word file?", a: "Send a PDF unless the application form asks for another format. Google's recruiters say PDF is preferred. Keep the text real and selectable, in a single column with standard section headings, so that people and parsing software can both read it." },
      { q: "Is there a free AI engineer resume template?", a: "Yes. The template on this page is free with the newsletter sign-up: an editable Word file, plus a PDF that shows the template and a filled example. The example is illustrative; its name, companies and numbers are made up." },
    ],
  },
  {
    path: '/blog/claude-md-template',
    title: "CLAUDE.md Template: 4 Copy-Paste Examples for Claude Code (2026)",
    seoTitle: "CLAUDE.md Template: 4 Copy-Paste Examples (2026)",
    description:
      "Four CLAUDE.md templates to copy: Python service, TypeScript app, monorepo and ML project. Plus what to leave out, CLAUDE.local.md, rules and AGENTS.md.",
    date: '2026-11-23',
    author: 'poorna',
    image: '/og-claude-md-template.png',
    faqs: [
      { q: "What is a CLAUDE.md file?", a: "CLAUDE.md is a markdown file of instructions that Claude Code reads at the start of every session. You write it in plain text, usually with the commands to test and lint the project, team conventions and known pitfalls. Claude treats it as context, so it guides behaviour but does not enforce it." },
      { q: "Where do I put CLAUDE.md?", a: "Put the project file at ./CLAUDE.md or ./.claude/CLAUDE.md and commit it so the team shares it. Use ~/.claude/CLAUDE.md for personal preferences across all projects, and ./CLAUDE.local.md, added to .gitignore, for personal notes on one project." },
      { q: "How long should a CLAUDE.md be?", a: "Anthropic's docs recommend under 200 lines per file. Longer files use more context and reduce how reliably Claude follows them. Move instructions for one part of the codebase into path-scoped rules in .claude/rules/, and multi-step procedures into skills." },
      { q: "What is the difference between CLAUDE.md and CLAUDE.local.md?", a: "CLAUDE.md is shared with the team through version control. CLAUDE.local.md holds your personal preferences for that project, is added to .gitignore, and loads right after the CLAUDE.md in the same directory. Both are treated the same way once loaded." },
      { q: "Does Claude Code read AGENTS.md?", a: "Yes, from Claude Code v2.1.277. By default it reads AGENTS.md only when there is no CLAUDE.md or CLAUDE.local.md in your working directory or above it. If you have both, add the line @AGENTS.md to your CLAUDE.md, or set Project instructions to claude-md-and-agents-md in /config." },
      { q: "Why is Claude ignoring my CLAUDE.md?", a: "CLAUDE.md is context, not enforced configuration, so there is no guarantee of strict compliance. Run /context all to confirm the file loaded, make the instruction specific enough to verify, and remove conflicting lines. If it must happen every time, write it as a hook instead." },
      { q: "Can Claude Code write the CLAUDE.md for me?", a: "Yes. Run /init and Claude analyses the codebase and writes a starting file with the build commands, test instructions and conventions it finds. If a CLAUDE.md already exists, /init suggests improvements and does not overwrite it. Then remove what Claude could have read from the code." },
    ],
  },
  {
    path: '/blog/claude-code-goal-loop',
    title: "Claude Code /goal vs /loop vs Ralph Loop: Goal-Based Development Explained (2026)",
    seoTitle: "Claude Code /goal vs /loop vs Ralph Loop (2026 Guide)",
    description:
      "Claude Code /goal vs /loop vs the Ralph loop plugin vs a Stop hook: what decides the work is done, how to write a goal condition, and how to cap cost.",
    date: '2026-11-20',
    author: 'poorna',
    image: '/og-claude-code-goal-loop.png',
    faqs: [
      { q: "What is the difference between /goal and /loop in Claude Code?", a: "/goal keeps Claude working until a condition you write is met, and a separate model checks that condition after every turn. /loop repeats a prompt on a time interval while the session is open and stops when you stop it. Use /goal for building until something passes and /loop for polling something that changes over time." },
      { q: "What is the Ralph loop in Claude Code?", a: "The Ralph loop is a technique where an agent is fed the same prompt repeatedly and improves its work through the files it leaves behind. In Claude Code it is available as the ralph-loop plugin from Anthropic's marketplace, which uses a Stop hook to re-feed the prompt until Claude prints a completion phrase or an iteration cap is reached." },
      { q: "Does /goal replace the Ralph loop plugin?", a: "For most uses, yes. /goal is built in, needs no plugin, and has an independent model check the condition, while the Ralph loop trusts Claude to print a completion phrase. The plugin is still useful when you want the identical prompt re-read each round with a hard iteration limit." },
      { q: "How do I write a good /goal condition?", a: "State one measurable end state, the command that proves it, and anything that must not change, then add a cap such as \"or stop after 20 turns\". The checker only reads the conversation, so the proof has to be something Claude's own output shows, such as a test command exiting with 0." },
      { q: "How do I stop a goal in Claude Code?", a: "Run /goal clear. The words stop, off, reset, none and cancel work too, and /clear also removes an active goal. In a non-interactive run started with claude -p, press Ctrl+C. To stop a Ralph loop, run /cancel-ralph." },
      { q: "Does /goal cost more than a normal session?", a: "It can. Each extra turn re-sends the conversation, and each check is one more call to the small fast model. The check itself is cheap; the turns are what add up. Run /goal with no argument to see turns and token spend, and put a turn limit in the condition." },
    ],
  },
  {
    path: '/blog/claude-code-best-practices',
    title: "Claude Code Best Practices (2026): A Setup That Scales From One Engineer to a Team",
    seoTitle: "Claude Code Best Practices (2026): Setup That Scales",
    description:
      "Claude Code best practices: what goes in CLAUDE.md vs hooks, permission rules, which plugins to install, and how to roll one setup out to a team.",
    date: '2026-11-18',
    dateModified: '2026-11-20',
    author: 'poorna',
    image: '/og-claude-code-best-practices.png',
    faqs: [
      { q: "What are the best practices for Claude Code?", a: "Keep CLAUDE.md short and limited to what Claude cannot read from the code. Put rules that must always hold in hooks, deny rules and the sandbox. Give Claude a pass/fail check such as your test command so it can verify its own work. Use /clear between unrelated tasks, and cap turns or spend on any run you are not watching." },
      { q: "What should go in CLAUDE.md?", a: "Only what Claude cannot work out from the repo: the exact test, lint and typecheck commands, places where the code is misleading, team decisions that are not written in the code, and anything you have had to correct twice that a lint rule cannot express. Leave out architecture and folder descriptions, and keep the file under about 200 lines." },
      { q: "Should a rule go in CLAUDE.md or in a lint rule?", a: "If a linter, type checker or import rule can express it, put it there. It runs every time, in CI, for people and for Claude, and the error message can tell Claude how to fix the problem. Use a hook or deny rule for limits on Claude's own actions, such as a blocked folder. Keep CLAUDE.md for what needs judgment or is not visible in the code." },
      { q: "What is the difference between CLAUDE.md and hooks?", a: "CLAUDE.md is text the model reads, so it is advice: Claude follows it nearly every time but can decide a guideline does not apply. A hook is a command Claude Code runs itself at a fixed point, so it happens every time. Use CLAUDE.md for guidelines and hooks for rules with zero exceptions." },
      { q: "Which Claude Code plugins should I install first?", a: "Start with none and add them when a problem shows up. Then pick one workflow pack, such as Everything Claude Code or Superpowers, not both. Add a memory plugin for long projects and an MCP server such as Context7 or Playwright when you need current docs or a browser. Every add-on costs context in each session." },
      { q: "How do I set up Claude Code for a team?", a: "Commit CLAUDE.md, .claude/settings.json, and the rules, skills and agents folders so everyone shares them. Keep CLAUDE.local.md and settings.local.json out of git for personal preferences. Start with a short CLAUDE.md and deny rules for secrets, add hooks next, then skills, and put security policy in managed settings." },
      { q: "Is auto mode safe to use in Claude Code?", a: "Auto mode is the default for interactive sessions and is a reasonable middle ground. A classifier model checks each action and stops risky ones such as production deploys and force pushes. Because it is a model's judgment and not a hard rule, anything that must never happen should also be a deny rule or a hook, which apply before the classifier runs." },
    ],
  },
  {
    path: '/blog/claude-code-cheat-sheet',
    title: "Claude Code Cheat Sheet (2026): Commands, Slash Commands and Shortcuts",
    seoTitle: "Claude Code Cheat Sheet (PDF): Commands & Shortcuts 2026",
    description:
      "Claude Code cheat sheet: every slash command grouped by task, keyboard shortcuts, CLI commands and flags, plus what was removed. Free one-page PDF.",
    date: '2026-11-18',
    dateModified: '2026-11-22',
    author: 'poorna',
    image: '/og-claude-code-cheat-sheet.png',
    faqs: [
      { q: "How do I see all Claude Code commands?", a: "Type / at the prompt to list every command available to you, then keep typing to filter. /help shows help and available commands, and typing ? on an empty prompt opens the keyboard shortcut panel. The list differs by plan, platform and version, so yours may not match a published one exactly." },
      { q: "What is the difference between /clear and /compact in Claude Code?", a: "/clear starts a new conversation with empty context and keeps project memory such as CLAUDE.md. /compact stays in the same conversation and replaces its history with a summary to free space. Use /clear when you switch tasks and /compact when you are in the middle of one." },
      { q: "How do I undo a change in Claude Code?", a: "Run /rewind, or press Esc twice on an empty prompt. Both open the rewind menu, where you can restore the code, the conversation, or both to an earlier point. /checkpoint and /undo are aliases for /rewind." },
      { q: "What is the shortcut for plan mode in Claude Code?", a: "Press Shift+Tab to cycle permission modes until the indicator shows plan mode, or type /plan, optionally followed by the task. To start a session in plan mode, run claude --permission-mode plan." },
      { q: "How do I create a custom slash command in Claude Code?", a: "Create a folder at .claude/skills/your-command/ with a SKILL.md file inside. The folder name becomes the command, so the skill in .claude/skills/deploy/ runs as /deploy. Use $ARGUMENTS in the file for whatever you type after the command. Older .claude/commands/ files still work." },
      { q: "Is there a Claude Code cheat sheet PDF?", a: "Yes. The one-page printable PDF of this cheat sheet is free with the newsletter sign-up on this page. It has the same commands, shortcuts and CLI flags, laid out for A4." },
    ],
  },
  {
    path: '/blog/ai-engineering-books',
    title: "AI Engineering Books: The 3 That Make an AI Architect (and What None of Them Teach)",
    seoTitle: "AI Engineering Books: The 3 That Make an AI Architect",
    description:
      "Three AI engineering books mapped against each other: what they share, why evals are fitness functions, two 12-week reading plans, and what's missing.",
    date: '2026-11-16',
    author: 'poorna',
    image: '/og-ai-engineering-books.png',
    faqs: [
      { q: "What is the best AI engineering book?", a: "For building products on foundation models, AI Engineering by Chip Huyen (O'Reilly, December 2024) is the most complete single book. It covers evaluation, prompt engineering, RAG and agents, finetuning, dataset engineering, inference optimization and a reference architecture. Pair it with a software architecture book if you design systems and not just features." },
      { q: "Do AI engineers need to learn software architecture?", a: "Yes, once a feature has to run in production alongside other systems. Trade-off analysis, coupling, data ownership, contracts and distributed workflows all apply to AI systems, and the architecture books explain them more thoroughly than AI books do. Fundamentals of Software Architecture is the place to start." },
      { q: "What is an AI architect?", a: "An AI architect designs systems in which some components are AI models. The role combines classic software architecture (characteristics, coupling, data, trade-offs) with AI engineering (evaluation, retrieval, agents, inference cost). There is no standard definition yet, which is why a reading map across both fields is useful." },
      { q: "What is the difference between a fitness function and an eval?", a: "In practice, very little. A fitness function is an automated check that an architecture still has a property such as low coupling or acceptable latency. An eval is an automated check that an AI feature still produces acceptable output. Both run in CI and both exist to stop a property from drifting unnoticed." },
      { q: "In what order should I read these three books?", a: "Software architects should read AI Engineering first, since they already know the other two topics. AI engineers should read Fundamentals of Software Architecture, then The Hard Parts. Read The Hard Parts after Fundamentals in either case, because it builds on it." },
    ],
  },
  {
    path: '/blog/fallacies-of-llm-systems',
    title: "The Fallacies of LLM Systems: 8 False Assumptions That Break AI in Production",
    seoTitle: "Fallacies of LLM Systems: 8 Assumptions That Break AI Apps",
    description:
      "The 8 fallacies of LLM systems: false assumptions about determinism, output, context, trust and cost that break AI in production, with the fix for each.",
    date: '2026-11-11',
    author: 'poorna',
    image: '/og-fallacies-of-llm-systems.png',
    faqs: [
      { q: "What are the fallacies of LLM systems?", a: "They are eight false assumptions engineers make when building on large language models: the model is deterministic, the output is well-formed, the model stays the same, the demo is the test, context is free, the model knows your data, input is trusted, and cost and latency are constant. The list is modelled on the fallacies of distributed computing from Sun Microsystems." },
      { q: "Is an LLM deterministic at temperature 0?", a: "Not on most hosted endpoints. Temperature 0 always picks the most likely token, but the server batches requests together and batch size changes the math slightly, so outputs can differ between runs. Thinking Machines Lab got 80 different completions from 1,000 identical requests at temperature 0." },
      { q: "What are the main limitations of LLMs?", a: "The main limitations of LLMs are that outputs vary between runs, they can state false things confidently, they only know their training data up to a cutoff, they use long context unevenly, they can't reliably separate instructions from data, and their cost and latency vary widely by request. A well-designed system adds controls around each one." },
      { q: "Why did my prompt stop working after a model update?", a: "Prompts are tuned to the model they were written for, and models change between versions. Formatting that one model prefers can hurt another, and newer versions sometimes follow instructions differently. Pin model versions in production and run your eval set before switching." },
      { q: "How do the fallacies of LLM systems relate to the fallacies of distributed computing?", a: "Several map directly: \"the network is reliable\" becomes \"the model is deterministic\", \"topology doesn't change\" becomes \"the model stays the same\", \"bandwidth is infinite\" becomes \"context is free\", and \"the network is secure\" becomes \"input is trusted\". Both lists describe assumptions that hold in a demo and fail at scale." },
    ],
  },
  {
    path: '/blog/conways-law-ai',
    title: "Conway's Law for AI: How Team Topology Shapes Your AI Architecture (+ Cheat Sheet)",
    seoTitle: "Conway's Law for AI: How Team Topology Shapes AI Architecture",
    description:
      "Conway's law says systems copy the org that builds them. How Team Topologies maps to AI: who owns the gateway, evals and prompts, plus a free cheat sheet.",
    date: '2026-11-11',
    author: 'poorna',
    image: '/og-conways-law-ai.png',
    faqs: [
      { q: "What is Conway's law in simple terms?", a: "Conway's law says the systems an organization builds end up copying how that organization communicates. Teams that rarely talk build parts that connect poorly, and parts owned by one team end up tightly coupled. Melvin Conway stated it in 1968, and Fred Brooks named it in The Mythical Man-Month in 1975." },
      { q: "What is the inverse Conway maneuver?", a: "It means changing your team structure on purpose to get the architecture you want, instead of letting the existing org chart decide it. For AI, that usually means creating a small platform team to own the gateway, eval harness and tracing, and giving product teams ownership of their own AI features." },
      { q: "What are the four team types in Team Topologies?", a: "Stream-aligned teams own a flow of user value, platform teams offer internal services, complicated subsystem teams own parts that need deep specialist knowledge, and enabling teams coach other teams and then step away. They work together through three modes: collaboration, X-as-a-Service and facilitating." },
      { q: "Should AI be a central team or embedded in product teams?", a: "Both, for different parts. AI features, prompts and eval cases belong in product teams; the shared gateway, eval harness, tracing and guardrail enforcement belong in a platform team that offers them as a service. A central team that builds every AI feature becomes a bottleneck, and fully separate teams end up duplicating the stack." },
      { q: "Who should own AI evals?", a: "Split it. The platform team owns the eval harness, the CI gate and the dashboards so results are comparable across features. Each product team owns its own eval cases, because only it knows what a good answer looks like for its users." },
    ],
  },
  {
    path: '/blog/openclaw-alternatives',
    title: "9 Best OpenClaw Alternatives (2026): Safer, Lighter Self-Hosted AI Assistants",
    seoTitle: "9 Best OpenClaw Alternatives (2026): Safer & Lighter Picks",
    description:
      "Best OpenClaw alternatives 2026: Hermes Agent, NanoClaw, nanobot, ZeroClaw, PicoClaw, Letta, Agent Zero, IronClaw, Moltis. Licenses, channels, picks.",
    date: '2026-11-10',
    author: 'poorna',
    image: '/og-openclaw-alternatives.png',
    faqs: [
      { q: "What is the best OpenClaw alternative?", a: "For most people it is Hermes Agent from Nous Research: it is MIT-licensed, supports the main messaging apps and ships stricter security defaults. If you want maximum isolation, NanoClaw runs each agent in its own container; if you want something tiny, nanobot, ZeroClaw or PicoClaw." },
      { q: "Is OpenClaw safe to use?", a: "It can be, if you keep it updated and harden it, but it has had serious issues in 2026, including CVE-2026-25253 (CVSS 8.8, fixed in v2026.1.29) and hundreds of malicious skills found on ClawHub. Keep the gateway off the public internet, vet every skill, and give it only the credentials it needs." },
      { q: "What is a lightweight alternative to OpenClaw?", a: "nanobot (Python), ZeroClaw (Rust), PicoClaw (Go) and Moltis (Rust) are all much smaller than OpenClaw. ZeroClaw has the widest channel support of the four, nanobot is the easiest to read, and PicoClaw targets tiny devices." },
      { q: "Is Hermes Agent better than OpenClaw?", a: "It depends on what you need. OpenClaw has the most messaging channels and the biggest skill marketplace. Hermes Agent has stricter security defaults and an agent that writes its own reusable skills from the work it completes. Both are free and MIT-licensed." },
      { q: "Are OpenClaw alternatives free?", a: "Yes. Every alternative in this list is open source and free to self-host under MIT or Apache-2.0. You pay only for the model usage behind your API keys, or nothing extra if you run local models." },
    ],
  },
  {
    path: '/blog/claude-code-vs-cursor',
    title: "Claude Code vs Cursor (Now Grok Build): What Changed and Which to Use",
    seoTitle: "Claude Code vs Cursor (Now Grok Build): Which to Use in 2026",
    description:
      "Cursor was renamed Grok Build on Nov 30, 2026. Current prices, what changed, and our test of how much of a Claude Code setup the new grok terminal reads.",
    date: '2026-11-10',
    dateModified: '2026-12-10',
    author: 'poorna',
    image: '/og-claude-code-vs-cursor.png',
    faqs: [
      { q: "Is Cursor now called Grok Build?", a: "Yes. Cursor was renamed Grok Build on November 30, 2026, after SpaceX completed its acquisition of Cursor in August. The editor is now the Grok Build desktop app and the terminal agent runs as the grok command. The announcement says the core app experience is unchanged." },
      { q: "Is Claude Code better than Cursor?", a: "Neither is better at everything. Claude Code is better for delegating multi-file, multi-step tasks to an autonomous agent and for working in the terminal or CI. Cursor, now Grok Build, is better for hands-on editing with fast completions and for switching between models from several vendors." },
      { q: "Does Cursor use the same Claude models as Claude Code?", a: "Cursor, now Grok Build, offers Claude models alongside GPT, Gemini and its own Grok and Composer models, but only from the $30 Premium plan, billed at API list price on top of the subscription. Claude Code only uses Anthropic models, with Opus 5.5 as the default, and wraps them in Anthropic's own agent harness." },
      { q: "Can I use Claude Code and Cursor together?", a: "Yes. The Claude Code extension installs inside Cursor, or you can install the Claude Code CLI and run the claude command in the editor's terminal. In our test on December 10, 2026, Grok Build's terminal agent also loaded a repository's CLAUDE.md and Claude Code's MCP servers, so one setup can serve both tools." },
      { q: "Which is cheaper, Claude Code or Cursor?", a: "Cursor, now Grok Build, is cheaper to start: it has a free plan and Plus at $8 a month, limited to its own models. Claude Code starts at $20 a month with Claude Pro. To use Claude or GPT models in Grok Build you need Premium at $30 a month, and those models are billed separately at API rates." },
      { q: "Should I switch from Cursor to Claude Code?", a: "Try Claude Code on one real multi-file task before switching. If you mostly want the agent to finish whole tasks, Claude Code is worth it; if you mostly want faster typing and inline edits, keep Cursor. You don't have to choose, because Claude Code runs inside Cursor." },
    ],
  },
  {
    path: '/blog/agent-zero-vs-hermes-agent',
    title: "Agent Zero vs Hermes Agent vs OpenClaw (2026): Which Should You Run?",
    seoTitle: "Agent Zero vs Hermes Agent vs OpenClaw (2026): Which to Run?",
    description:
      "Agent Zero runs in its own Docker Linux computer; Hermes Agent learns skills on your machine; OpenClaw lives in your chat apps. Table, install and how to pick.",
    date: '2026-10-27',
    author: 'poorna',
    image: '/og-agent-zero-vs-hermes-agent.png',
    faqs: [
      { q: "What is the difference between Agent Zero and Hermes Agent?", a: "Agent Zero gives the agent its own Linux computer inside Docker, which you watch and steer from a browser UI with a desktop, browser and document editors. Hermes Agent runs on your machine as a personal agent loop that writes reusable skills from the tasks it completes. Agent Zero is contained by default and built for visible, hands-on work; Hermes is built to improve at your recurring tasks." },
      { q: "Is Agent Zero free and open source?", a: "Yes. Agent Zero is MIT-licensed and free to self-host, as are Hermes Agent and OpenClaw. You pay only for the model usage behind your API keys, or nothing extra if you run local models through Ollama or LM Studio." },
      { q: "Is Agent Zero better than OpenClaw?", a: "It depends on the job. OpenClaw is better if you want one assistant inside 20+ messaging apps with a marketplace of ready-made skills. Agent Zero is better if you want the agent to do hands-on work in a sandboxed Linux desktop and browser that you can watch, and to customize its prompts and tools." },
      { q: "Does Agent Zero need Docker?", a: "Yes. Agent Zero runs as a Docker container, from a small VPS or Raspberry Pi to a GPU server. The A0 Launcher desktop app and the one-line installer check for Docker and help set it up; if Docker is already running you can start it with docker run -p 80:80 -v a0_usr:/a0/usr agent0ai/agent-zero." },
      { q: "Can I run Agent Zero and Hermes Agent together?", a: "Yes. They don't conflict: Agent Zero lives in its own container and Hermes runs on your machine. Some people use Hermes as the always-on personal agent and open Agent Zero for sandboxed, hands-on tasks. Agent Zero also supports MCP and A2A, which makes connecting it to other agents possible." },
    ],
  },
  {
    path: '/blog/ai-agent-sandboxing',
    title: "AI Agent Sandboxing Explained: Process Sandboxes vs Containers vs gVisor vs microVMs (2026)",
    seoTitle: "AI Agent Sandboxing: gVisor vs microVMs (2026)",
    description:
      "How AI agent sandboxing works: process sandboxes, containers, gVisor and Firecracker microVMs compared, and why sandboxing alone isn't enough.",
    date: '2026-10-23',
    author: 'poorna',
    image: '/og-ai-agent-sandboxing.png',
    faqs: [
      { q: "What is AI agent sandboxing?", a: "AI agent sandboxing is running the code, shell commands, or file/network actions an AI agent generates inside an isolated, disposable environment instead of directly on a host with real credentials and data. The isolation can be a process-level filter (bubblewrap, seccomp), a container, a user-space kernel like gVisor, or a hardware-isolated microVM like Firecracker — each trades compatibility and performance for how hard the boundary is to break out of." },
      { q: "Why do AI agents need sandboxing at all?", a: "Because agents execute model-generated actions, not just model-generated text: coding agents run shell commands, data agents run Python/SQL, computer-use agents click and type. A hijacked or simply buggy tool call on an unsandboxed host can read SSH keys, exfiltrate secrets, or modify files outside the task's scope. Microsoft's own disclosure of two CVEs in Semantic Kernel showed a prompt-injection-controlled agent could chain into full host-level remote code execution when nothing contained it." },
      { q: "What's the difference between a container and gVisor for sandboxing agents?", a: "A plain container (runc) isolates with Linux namespaces and cgroups, but every syscall the containerized process makes still reaches the single, shared host kernel directly — a kernel bug is a potential escape route. gVisor interposes a user-space kernel called the Sentry that re-implements the Linux syscall ABI itself; the application's syscalls are trapped and serviced by the Sentry, and only a small, seccomp-filtered set (gVisor's own docs put it at roughly 60–70 distinct calls) ever reaches the host kernel, regardless of what the application does." },
      { q: "Is a microVM like Firecracker safer than gVisor for agent sandboxing?", a: "They isolate differently rather than one being strictly safer. Firecracker boots a real, separate guest kernel per microVM under hardware KVM virtualization, so compatibility is that of an ordinary Linux box and there's no per-syscall interception tax — the trade-off is a per-guest memory cost and a boot step (mitigated with snapshot-restore). gVisor's user-space kernel reaches near-container weight and needs no hardware virtualization support, but it doesn't reimplement 100% of the Linux syscall surface, so syscall-heavy or exotic workloads can hit compatibility gaps. For arbitrary, unpredictable agent-generated code, the hardware boundary and fuller compatibility of a microVM is generally the safer default; gVisor is the better fit when you need container-like density and speed for more predictable workloads." },
      { q: "Does sandboxing alone make an AI agent safe?", a: "No. Microsoft's Semantic Kernel disclosure demonstrated a sandbox escape through an unvalidated file-path parameter that let an attacker write a payload straight to the host's Startup folder from inside an 'isolated' sandbox. Sandboxing reduces blast radius; it doesn't replace least-privilege tool scoping, short-lived scoped credentials, network egress controls, and human approval gates for high-risk actions — the same controls covered in prompt-injection defense for coding agents." },
      { q: "What should I actually use to sandbox my agent's tool calls?", a: "Match the tool to the workload: E2B or Docker Sandboxes (both Firecracker-class microVMs) for per-task code-interpreter execution where you want hardware isolation and fast snapshot-restore boot; Modal when you need gVisor-backed sandboxes with GPU passthrough for heavier compute; Kubernetes Agent Sandbox (the kubernetes-sigs/agent-sandbox CRDs, pluggable to gVisor or Kata) when you're already running agent workloads on Kubernetes and want a standard, declarative primitive instead of hand-rolled pods. None of these substitute for scoping the credentials and network access the sandbox is given in the first place." },
    ],
  },
  {
    path: '/blog/claude-managed-agents',
    title: "Claude Managed Agents Explained: What It Is, How It Works, Pricing, and When to Use It (2026)",
    seoTitle: "Claude Managed Agents: What It Is, Pricing & Setup (2026)",
    description:
      "Claude Managed Agents explained: Agents, Environments, Sessions, a quickstart, $0.08/session-hour pricing, vs the Agent SDK and AgentCore.",
    date: '2026-10-20',
    author: 'poorna',
    image: '/og-claude-managed-agents.png',
    faqs: [
      { q: "What is Claude Managed Agents?", a: "Claude Managed Agents is Anthropic's hosted service for running Claude as an autonomous agent. Anthropic describes it as a pre-built, configurable agent harness that runs in managed infrastructure, best for long-running tasks and asynchronous work. You define an agent (model, system prompt, tools, MCP servers, skills) and an environment (a cloud sandbox Anthropic manages, or your own), then start sessions that Anthropic runs, keeping their state and event history on its side. It launched in public beta on April 8, 2026." },
      { q: "How much does Claude Managed Agents cost?", a: "Two charges: tokens at the standard model rates, plus $0.08 per session-hour of runtime. Runtime is measured to the millisecond and only counts while a session's status is running, not while it is idle or terminated, and it replaces separate container-hour billing. Web search costs $10 per 1,000 searches, the Batch API discount does not apply, and pinning inference to the US adds a 1.1x multiplier. Anthropic's own example, a one-hour Opus 5.5 session with 50,000 input and 15,000 output tokens, costs $0.58, or about $0.43 with prompt caching." },
      { q: "What is the difference between Claude Managed Agents and the Claude Agent SDK?", a: "Where the agent runs. The Claude Agent SDK is a library that runs Claude Code's agent harness in a process you operate, so you host the loop, the sandbox, and the state. Managed Agents is the same idea hosted by Anthropic: Anthropic runs the agent loop, provides the sandbox, stores the session and its events, and you talk to it over an API. Choose the SDK for full control and your own infrastructure; choose Managed Agents to skip running agent infrastructure." },
      { q: "Is Claude Managed Agents generally available?", a: "Not yet. As of October 2026 it is in public beta: every endpoint requires the managed-agents-2026-04-01 beta header, though access is enabled by default for all API accounts. Some features, such as MCP tunnels and the memory feature Anthropic calls dreaming, are in a narrower research preview that you have to request." },
      { q: "What tools can a Claude Managed Agent use?", a: "The built-in agent toolset includes bash, read, write, edit, glob, grep, web fetch, and web search. You can also add custom tools that your own code executes, connect MCP servers through the MCP connector (with OAuth credentials stored in vaults), and attach skills to the agent." },
      { q: "What are the downsides of Claude Managed Agents?", a: "It runs Claude models only, so teams that want to mix providers see lock-in; session data lives in Anthropic's managed storage; it is not currently eligible for Zero Data Retention or HIPAA BAA coverage; it is still in beta; and Anthropic does not document sandbox CPU, memory, or maximum session length. Agents running unattended can also run up token costs, so set per-session budgets." },
    ],
  },
  {
    path: '/blog/claude-code-skills',
    dateModified: '2026-11-11',
    title: "Claude Skills (2026): What They Are, the Best Ones, and How to Add Them to Claude Code",
    seoTitle: "Claude Skills: Best Skills & How to Use Them in Claude Code",
    description:
      "Claude skills are SKILL.md folders Claude loads on demand. How to add them in Claude Code and the Claude app, plus the best official and community skills.",
    date: '2026-10-20',
    author: 'poorna',
    image: '/og-claude-code-skills.png',
    faqs: [
      { q: "What are Claude skills?", a: "Skills are folders of instructions, scripts, and resources that Claude discovers and loads when a task needs them. Each skill has a SKILL.md file with a name and a description; Claude keeps only that short metadata in context and loads the full instructions, and any bundled files, when your request matches the description. Skills work in the Claude apps, Claude Code and the Claude API, and Agent Skills is an open standard that tools like Codex, Cursor, Gemini CLI and GitHub Copilot also read." },
      { q: "How do I add skills to Claude Code?", a: "Put a skill folder with a SKILL.md file in ~/.claude/skills/ (for all your projects) or .claude/skills/ (for one repo), or install one from a plugin marketplace with /plugin install name@marketplace, for example /plugin install skill-creator@claude-plugins-official. Run /skills to list what is installed. Claude loads a skill automatically when your request matches its description, or you can run it with /skill-name." },
      { q: "How do I add skills in the Claude app?", a: "Turn on code execution under Settings > Capabilities, then open Customize > Skills to switch on Anthropic's skills. To add your own, choose + > Create skill > Upload a skill and upload a ZIP of the skill folder. On Team plans skills are on by default; on Enterprise an owner enables them under Organization settings." },
      { q: "How do I create a Claude skill?", a: "Create a folder under ~/.claude/skills/ (for yourself) or .claude/skills/ (for a project), add a SKILL.md file with YAML frontmatter containing a name and a description that says what the skill does and when to use it, then write the instructions below it. Add reference files or scripts next to it if needed. The easiest route is Anthropic's skill-creator skill, installed with /plugin install skill-creator@claude-plugins-official, which drafts the skill, writes test prompts, runs evals, and improves the description." },
      { q: "What are the best Claude skills?", a: "Start with Anthropic's official ones in the anthropics/skills repository: skill-creator for building your own, the document skills (docx, pdf, pptx, xlsx), frontend-design, mcp-builder and webapp-testing. The most-starred community collections in November 2026 are mattpocock/skills, obra/superpowers and everything-claude-code. Anthropic doesn't review third-party skills, so read them before installing." },
      { q: "Is there a Claude skills marketplace?", a: "Yes. Skills are distributed through plugin marketplaces. Anthropic's official marketplace, claude-plugins-official, lists over 300 plugins and is added to Claude Code automatically, and the web catalog at claude.com/plugins lists over 500. You can add any marketplace with /plugin marketplace add owner/repo, for example /plugin marketplace add anthropics/skills. Community directories such as skills.sh install skills with npx skills add owner/repo." },
      { q: "What is the difference between skills, subagents, MCP, and hooks?", a: "A skill adds knowledge or a workflow to Claude's main context when it's relevant. A subagent is a separate worker with its own context that returns a summary. An MCP server connects Claude to external tools and data; skills teach Claude how to use them. A hook is a deterministic script that runs on events, which is where Anthropic recommends putting guardrails. A plugin packages any of these for sharing." },
      { q: "Are Claude skills safe to install?", a: "Only from sources you trust. Anthropic's guidance is to use skills you wrote yourself or got from Anthropic, to audit every bundled file, and to treat installing a skill like installing software. Plugins are riskier still: Anthropic's docs warn that an installed plugin can execute arbitrary code on your machine with your user privileges, and that it doesn't review third-party marketplaces." },
    ],
  },
  {
    path: '/blog/what-is-an-agent-harness',
    title: "What Is an Agent Harness? Harness Engineering Explained (and How Google's Harness² Optimizes One)",
    seoTitle: 'What Is an Agent Harness? Harness Engineering (2026)',
    description:
      "What an agent harness is, its 8 parts, harness vs runtime vs framework, what harness engineering means, and how Google's Harness² optimizes harnesses.",
    date: '2026-10-19',
    author: 'poorna',
    image: '/og-what-is-an-agent-harness.png',
    faqs: [
      { q: "What is an agent harness?", a: "An agent harness is everything around a language model that lets it act as an agent: the system prompt, the tools and the guidance on using them, guardrails, memory, skills, subagents, scripts, plugins, and the loop that runs them. Google's Harness² README defines it as the system around a model that enables it to act as an agent. The model supplies the reasoning; the harness decides what it sees, what it can do, and how its work is checked. Claude Code, Codex, OpenCode, and Hermes Agent are all harnesses." },
      { q: "What is harness engineering?", a: "Harness engineering is the work of designing that system so an agent does reliable work: writing the instructions and docs it reads, encoding rules as linters and tests it can run, giving it ways to record and recover progress, and adding review loops. OpenAI used the term in February 2026 for how a team shipped a product whose code was written by Codex, and Anthropic's guidance on long-running agents describes the same practice: a feature list, a progress file, an init script, and clean git commits so each new session knows where things stand." },
      { q: "What is the difference between an agent harness and an agent runtime?", a: "The harness decides how well the agent does a task: prompts, tools, memory, skills, guardrails. The runtime decides whether the agent keeps running safely in production: durable state, sandboxed tool execution, retries, tracing, and human approval gates. You can swap a better harness onto the same runtime, or run the same harness on a sturdier runtime. Google's Harness² is a harness optimizer, not a runtime; its README notes it runs executors with unrestricted network access and, for Codex, with the sandbox disabled." },
      { q: "What is Google Harness²?", a: "Harness² (google-research/harness2, Apache-2.0, released October 2026 with the paper Harness²: Recursive Agent Harnessing for an Open World) is a research framework that improves an agent's harness automatically while keeping the model weights frozen. For each task it proposes harness edits, probes them on that task, and composes a refined harness from the differences in behaviour, without ground-truth feedback. It also keeps a persistent store of adopted harnesses and lessons that guides later tasks. The paper reports gains of up to 11.5 points on WorkBuddy-Bench and 11.8 percentage points on LAB." },
      { q: "Is Harness² for personal use or enterprise?", a: "Neither. It is research code for AI engineers and researchers: the README says it is not an officially supported Google product, it runs agents through OpenCode or Codex from the command line on Linux, and it is built for benchmark runs, not for chatting with. For a personal agent, use something like Hermes Agent or OpenClaw; for production, put your harness on a proper agent runtime." },
      { q: "Do I need a harness optimizer like Harness²?", a: "Probably not yet. Most teams get more from hand-built harness engineering first: clear instructions, runnable tests, a progress log, and guardrails on tool calls. A harness optimizer becomes worth trying when you already run an agent on many similar tasks, have a way to compare runs, and can afford the extra rollouts each round of optimization costs." },
    ],
  },
  {
    path: '/blog/multi-agent-orchestration-patterns',
    title: 'Multi-Agent Orchestration Patterns: Sequential, Concurrent, Handoff, and Hierarchical Explained (2026)',
    seoTitle: 'Multi-Agent Orchestration Patterns Explained (2026)',
    description:
      'Five multi-agent orchestration patterns (sequential, concurrent, handoff, group chat, hierarchical), when to use each, and how LangGraph, CrewAI, ADK do them.',
    date: '2026-10-19',
    author: 'poorna',
    image: '/og-multi-agent-orchestration-patterns.png',
    faqs: [
      { q: "What is multi-agent orchestration?", a: "Multi-agent orchestration is the layer that coordinates two or more AI agents working on the same overall task — deciding which agent runs when, what each one sees of the shared task state, and how their outputs combine. It sits above a single agent's own reasoning loop: each agent still plans, uses tools, and observes results, but the orchestration layer controls the handoffs, parallelism, and aggregation between agents." },
      { q: "What are the main multi-agent orchestration patterns?", a: "Microsoft's Agent Framework documentation names five built-in orchestrations: sequential (agents run in a fixed pipeline order), concurrent (the same task fans out to multiple agents and results fan back in), handoff (control transfers between agents based on context), group chat (agents share one conversation and take turns), and Magentic/hierarchical (a manager agent plans and dispatches to workers). Most production systems combine two or more of these rather than picking just one." },
      { q: "What's the difference between orchestration and a single agent's tool loop?", a: "A single agent's loop (reason, act, observe, repeat) happens inside one agent working with one set of tools. Orchestration is the layer above that: it decides which of several agents runs next, routes context between them, and merges their separate outputs. You can have a sophisticated single-agent loop with no orchestration at all, or simple agents coordinated by rich orchestration — they're independent concerns." },
      { q: "Which framework should I use for multi-agent orchestration?", a: "Pick by how much control you need versus how fast you want to ship. LangGraph gives the most explicit control via a graph of nodes and edges, at the cost of more setup. CrewAI gets a role-based multi-agent workflow running in the least code. Microsoft Agent Framework (the successor to AutoGen and Semantic Kernel) ships sequential, concurrent, handoff, group-chat, and Magentic orchestrations out of the box. Google's Agent Development Kit (ADK) favors hierarchical agent trees and pairs with the A2A protocol for cross-vendor agent calls." },
      { q: 'When should I use hierarchical orchestration instead of a single bigger agent?', a: "Use hierarchical orchestration — an orchestrator planning and dispatching to specialized workers — when a task decomposes into sub-tasks whose shape you don't know ahead of time, or when different sub-tasks need different tools, context, or models. Anthropic's own multi-agent research system uses an orchestrator-worker pattern for exactly this. For tasks with a known, fixed sequence of steps, a plain sequential pipeline is simpler and cheaper to run." },
      { q: 'What goes wrong in multi-agent systems?', a: "The common failure modes are context loss at handoffs, runaway cost and latency from agents calling each other in loops, and non-deterministic routing that makes debugging hard. Microsoft's own guidance recommends starting with the simplest pattern (sequential) that solves the problem and adding concurrency, handoff, or hierarchy only once a single agent or a fixed pipeline demonstrably can't handle the task." },
    ],
  },
  {
    path: '/blog/agent-runtimes-explained',
    title: 'AI Agent Runtimes Explained: The Production Layer Every Agent Framework Is Missing (2026)',
    seoTitle: 'AI Agent Runtimes Explained (2026)',
    description:
      'AI agent runtimes explained: the production layer (durable state, sandboxed tools, retries, observability, approval gates), the landscape, and how to ship one.',
    date: '2026-11-30',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-agent-runtimes-explained.png',
    faqs: [
      { q: "What is an AI agent runtime?", a: "An agent runtime is the infrastructure layer that actually executes an agent in production: a scheduler that runs and resumes steps, a durable state store that checkpoints progress so a task survives a crash or restart, an isolated sandbox for running tools/code, observability for tracing and cost, and guardrails for approvals. It's distinct from an agent framework or SDK, which mostly defines how you write the agent's logic — the runtime is what keeps that logic running reliably at scale." },
      { q: "What is the difference between an agent framework and an agent runtime?", a: "A framework (LangChain, CrewAI's agent classes, the OpenAI/Claude Agent SDKs) gives you APIs to define an agent's reasoning loop, tools, and prompts. A runtime is what executes that definition in production: durable state across long-running tasks, retries and idempotency, concurrency and worker scaling, multi-tenant isolation, and observability. Some products bundle both (LangGraph, AWS Bedrock Agents); others are pure durable-execution substrates (Temporal, Restate) that any framework's agent loop can run on top of." },
      { q: "Why do agents need durable execution instead of just a loop in a process?", a: "Because real agent tasks can run for minutes to days, call flaky external APIs, and need a human to approve a step hours later. A plain in-process loop dies with the process — restart the server and you lose all progress. Durable execution frameworks (Temporal, Restate, LangGraph's checkpointer) persist the agent's state after every step, so a crash, deploy, or long pause just means resuming from the last checkpoint instead of starting over." },
      { q: "What runtime controls does an AI agent need in production?", a: "Six, at minimum. Sandboxed tool execution, so model-generated code never runs on a host with real credentials. Durable state, checkpointed after every step, so a crash resumes instead of restarting. An idempotency key on every tool call, so a retry does not charge a card or send an email twice. A trace span with token and cost data for every model call and tool call. An approval gate the runtime can pause on before payments, production deploys or external emails. And per-tenant isolation of memory, credentials and sandboxes. Put a regression eval suite in CI on top of those, so a prompt or tool change does not quietly degrade behavior." },
      { q: "How do you sandbox tool execution for an agent?", a: "Never run model-generated code or shell commands directly on a host that has real credentials or data. Use an isolated execution environment — a microVM (E2B), a container with strict resource/network limits (Modal, Docker), or a managed code-interpreter tool (OpenAI, Bedrock, Vertex) — so a bad or adversarial tool call can't escape its sandbox, exhaust the host, or exfiltrate secrets." },
      { q: "What should I use to trace and monitor an agent runtime in production?", a: "Instrument every model call and tool call as a span so you can see the full execution tree, not just the final answer. LangSmith, Langfuse, and Arize Phoenix are the common purpose-built options; several now follow the OpenTelemetry GenAI semantic conventions, so you can also route agent traces into a general-purpose observability stack. Track token usage and cost per span, not just per request, since a single agent turn can trigger many nested calls." },
      { q: "What's a good default production stack for agent runtimes in 2026?", a: "For most teams: LangGraph for the agent graph with Postgres-backed checkpointing for durable state, E2B or Modal for sandboxed tool/code execution, Langfuse for tracing and cost observability, and a queue (SQS or Redis) in front of a worker pool for scaling. Move the durability layer to Temporal or Restate once you need cross-service sagas, very long-running workflows (days+), or strict enterprise reliability guarantees that a single framework's checkpointer doesn't give you." },
      { q: "LangGraph vs Temporal: which one do you actually need?", a: "They're not really competitors — LangGraph is an agent graph framework with its own checkpointer for durable state; Temporal is a general-purpose durable execution engine with no agent-specific concepts at all. Most teams run LangGraph for the agent's reasoning graph and only reach for Temporal (or Restate) underneath it once they need cross-service sagas, multi-day workflows, or durability guarantees stronger than a single framework's built-in checkpointer." },
      { q: "Does a managed agent runtime like AgentCore actually save on compute cost?", a: "It saves on CPU, not on holding capacity. A November 2026 measurement study found agents on Amazon Bedrock AgentCore spend a median 2.7 seconds waiting on the model per step but compute for only 5-40 milliseconds, and AgentCore doesn't bill CPU during that wait (confirmed on AWS's own pricing page). But each session still reserves a dedicated, isolated microVM for its full life, so the real constraint becomes how many held environments your session quota allows, not your token bill. Closing sessions promptly instead of relying on the default idle timeout cut held environments by 28x in the study's own deployment." },
    ],
  },
  {
    path: '/blog/anthropic-certifications',
    dateModified: '2026-12-27',
    title: 'Anthropic Certifications (2027): All 5 Claude Exams, Costs, Eligibility, and the Free Claude Academy Courses',
    seoTitle: 'Anthropic Certifications 2027: 5 Exams, Cost, Free Courses',
    description:
      "Anthropic's five Claude certifications cost $99 to $175 and are open only to staff at Claude partner firms. What each tests, the free courses, how to prepare.",
    date: '2026-10-13',
    author: 'poorna',
    image: '/og-anthropic-certifications.png',
    faqs: [
      { q: "What certifications does Anthropic offer?", a: "Anthropic offers five proctored Claude certifications, delivered by Pearson VUE: Claude Certified Associate – Foundations (CCAO-F) for business users, Claude Certified Developer – Foundations (CCDV-F) for engineers building on the API, Claude Certified Developer – Professional (CCDV-P) for engineers who run Claude systems in production at scale, Claude Certified Architect – Foundations (CCAR-F) for builders of agent systems, and Claude Certified Architect – Professional (CCAR-P) for mid- to senior-level architects and technical leads. Separately, the free Claude Academy courses give completion badges, and the nomination-only Claude Frontier Academy awards a Claude Resident Engineer badge." },
      { q: "Is the Anthropic certification free?", a: "No. Anthropic's certification FAQ lists $99 for the Associate exam, $125 each for Developer – Foundations and Architect – Foundations, and $175 each for Developer – Professional and Architect – Professional, per attempt. Select, Preferred and Global Premier partners get 50% off, and the discount also applies to retakes. What is free: the Claude Academy courses, which anyone can take, and getting started in the Claude Partner Network as a firm, where new applicants commit to at least 10 certified practitioners." },
      { q: "Can an individual take a Claude certification exam without a partner company?", a: "Not directly. Anthropic's certification FAQ says certification is currently available only to organizations in the Claude Partner Network, and registration needs a partner email address on a recognized company domain; personal email addresses do not work. In practice you need to work at a partner firm. If you are not near one, take the free Claude Academy courses and build public Claude projects; that covers most of the learning without the exam." },
      { q: "Which Anthropic certification should I take first?", a: "Match it to your job. Business users who use Claude daily but do not code should start with the Associate (CCAO-F). Software engineers building on the Claude API should start with Developer – Foundations (CCDV-F), and move to Developer – Professional (CCDV-P) once they operate Claude systems in production. Engineers who design agent systems with tools, MCP, and Claude Code should take Architect – Foundations (CCAR-F). Architect – Professional (CCAR-P) is for people who design and govern Claude solutions at enterprise scale. None of the exams requires another first." },
      { q: "Are Anthropic Academy courses free, and do they give a certificate?", a: "Yes. Anthropic's courses now live at Claude Academy (academy.claude.com) and are free; you can browse without signing in, and a free Claude account saves your progress. Passing a course's quizzes gives a completion badge you can share, but it is not a Claude certification: the certifications require passing a proctored Pearson VUE exam. The old course site, anthropic.skilljar.com, has moved to Claude Academy, and you can still import your course history with a Claude account that uses the same email address." },
      { q: "How long is a Claude certification valid, and how many times can I retake the exam?", a: "A Claude certification is valid for 12 months from the date you earn it, and Anthropic says on-time renewal is a free, non-proctored assessment. Pearson VUE's retake policy allows up to four attempts per exam in any rolling 12-month period, with a 14-day wait after the first attempt, 30 days after the second, and 90 days after the third." },
      { q: "What changed in the Claude certification exams on December 7, 2026?", a: "Three exams moved to version 1.1 of their exam guides on December 7, 2026: Associate – Foundations, Developer – Foundations and Architect – Professional. Each now has 70 scenario-based questions, 60 scored and 10 unscored, in 120 minutes, and the Associate exam has six domains. Architect – Foundations stays at 60 questions, though its guide was also revised in December (version 1.2), and Developer – Professional has 70. Anyone testing now should prepare from the current guide." },
      { q: "How many questions are on a Claude certification exam, and what is the pass mark?", a: "Anthropic's certification FAQ lists 70 questions, 60 scored and 10 unscored, for the Associate, Developer – Foundations, Developer – Professional and Architect – Professional exams, and 60 questions for Architect – Foundations. All are scenario-based multiple choice, with 120 minutes to answer. The pass mark is a scaled score of 720 on a scale of 100 to 1,000 for all five exams." },
    ],
  },
  {
    path: '/blog/ai-guardrails',
    title: 'AI Guardrails Explained: Input, Output, and Tool-Call Guardrails for LLM Apps and Agents (NeMo, Guardrails AI, Llama Guard, Jev) — 2026',
    seoTitle: 'AI Guardrails Explained: LLM & Agent Guardrails (2026)',
    description:
      'AI guardrails explained: input, output, and tool-call guardrails, how they are built (rules, guard models, Jev), NeMo vs Guardrails AI, and how to evaluate.',
    date: '2026-10-10',
    author: 'poorna',
    image: '/og-ai-guardrails.png',
    faqs: [
      { q: 'What are AI guardrails?', a: 'AI guardrails are checks that run outside the model, around each call, to keep an LLM application inside the behaviour you intend: they validate what goes into the model (input guardrails), what it is allowed to do (tool-call or execution guardrails), and what comes out (output guardrails). Each check can be implemented as deterministic rules and schema validation, a trained guard or classifier model, a calibrated decision model, or a policy engine with human approval. They are a layer you control, separate from whatever safety training the model vendor did.' },
      { q: 'What is the difference between AI guardrails and model alignment or safety training?', a: "Alignment and safety training live inside the model weights: the vendor trains the model to refuse harmful requests, and you cannot change or inspect that behaviour. Guardrails live in your application code around the model: you decide the policy, you can log every verdict, and you can swap the mechanism without changing the model. You need both. Palo Alto's Unit 42 found that when a platform's internal model alignment was insufficient, its output filters did not reliably catch the harmful content either, so neither layer substitutes for the other." },
      { q: 'What are the main types of LLM guardrails?', a: "By placement: input guardrails (before the model sees the prompt), retrieval or context guardrails (on documents and memory pulled into the context), tool-call or execution guardrails (on the specific action an agent wants to take), and output guardrails (on the final answer before a user or downstream system receives it). NVIDIA's NeMo Guardrails uses almost the same split — input, dialog, retrieval, execution, and output rails. By mechanism: rules and schema validation, guard or classifier models such as Llama Guard, LLM-as-judge, calibrated decision models, and policy engines with human approval." },
      { q: 'NeMo Guardrails vs Guardrails AI: what is the difference?', a: "Both are open source under Apache 2.0, but they are shaped differently. NVIDIA's NeMo Guardrails is conversation-flow-centric: you write rails in its Colang language and it supports input, dialog, retrieval, execution, and output rails, so it fits chat assistants and RAG apps where you want to steer the dialogue. Guardrails AI is validator-centric: you compose Validators from Guardrails Hub into input and output Guards and it also generates structured output from Pydantic models, so it fits pipelines where you need validated, typed results. Many teams use one of them for content checks and still gate tool calls separately with a decision model or human approval." },
      { q: 'Do AI guardrails stop prompt injection?', a: "They reduce it; they do not eliminate it. OWASP's LLM01:2025 entry says plainly that it is unclear whether there are fool-proof methods of prevention for prompt injection, and recommends layered mitigations: constrain model behaviour, define and validate output formats, filter inputs and outputs, enforce least privilege, require human approval for high-risk actions, segregate external content, and test adversarially. The most robust layer is the one an attacker cannot talk past: scoped credentials and tool-call gates that evaluate the action itself, with uncertain cases escalated to a human rather than allowed." },
      { q: 'How do you evaluate whether a guardrail works?', a: "Measure it like a classifier on your own traffic: build a labelled set of real requests (benign and attack), run each guardrail configuration, and report the false positive rate (benign traffic blocked) and the false negative rate (attacks let through) separately, plus the added latency and cost per request. Published numbers show why your own measurement matters: in Unit 42's 2025 test of three platforms with filters at their strictest, benign-prompt block rates ranged from 0.1% to 13.1% and jailbreak pass rates from 8% to 47%. Log every verdict with its confidence and outcome so you can re-run the evaluation as traffic, models, and attacks drift." },
    ],
  },
  {
    path: '/blog/llm-routing',
    title: 'LLM Routing Explained: How an LLM Router Picks the Right Model (RouteLLM, Semantic Router, Jev, AI Gateways) — 2026',
    seoTitle: 'LLM Routing Explained: Routers Compared (2026)',
    description:
      'LLM routing explained: what an LLM router does, the four routing signals, RouteLLM vs Semantic Router vs Jev vs AI gateways, and how to build and evaluate one.',
    date: '2026-10-07',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-llm-routing.png',
    faqs: [
      { q: "What is LLM routing?", a: "LLM routing is a cheap decision made before an expensive model call: for each incoming request, a router picks which model (or model tier) should answer it, based on difficulty, intent, cost, latency, or policy. The goal is to send the easy majority of traffic to a small, cheap model and reserve the frontier model for the hard minority, so you cut cost and latency without a visible drop in quality." },
      { q: "What is an LLM router?", a: "An LLM router is the component that chooses which model answers each request at runtime. It sits between your application and your model providers, inspects the incoming request, and dispatches it to a model tier: a small, fast model for the easy cases and a frontier model for the hard ones. Routers differ in the signal they use to decide: hand-written rules, embedding similarity, a learned router trained on preference data, or a calibrated decision model." },
      { q: "What is the difference between an LLM router and an AI gateway?", a: "An AI gateway (LiteLLM, Portkey, OpenRouter's core proxy) sits in front of many providers and handles keys, rate limits, retries, fallbacks, and load balancing across deployments of a model — it decides which copy of a model serves a request. An LLM router decides which model should answer at all, based on the content of the request. Many products do both; the routing signal (rules, embeddings, a learned router, or a calibrated decision model) is the part that determines quality and cost." },
      { q: "How much does LLM routing actually save?", a: "Published results, on the authors' own benchmarks: RouteLLM (Ong et al., 2024) reports cost reductions of over 2× in certain cases without compromising response quality; Hybrid LLM (Ding et al., 2024) reports up to 40% fewer calls to the large model with no drop in response quality; FrugalGPT (Chen, Zaharia, Zou, 2023) reports matching the best individual LLM with up to 98% cost reduction using cascades and related tricks. Your number depends on how much of your traffic is genuinely easy, so measure it on your own logs before putting it in a budget." },
      { q: "What is the best LLM router for engineering teams?", a: "There is no single best one; pick by the signal you need. RouteLLM is an open-source learned router for choosing between a strong and a weak model by predicted difficulty. Semantic Router is an open-source embedding router that matches a query to example utterances per route, which suits intent routing. OpenRouter's Auto Router is a hosted option that classifies the task type and picks from models other users spend on for that task, with no build work. LiteLLM's Router is a gateway: it balances deployments of the same model with fallbacks and retries, and does not judge query difficulty. Jev routes on a Choice you define at request time, with a confidence you can threshold. Many teams run a gateway for reliability and a router on top for cost, then evaluate the pair on their own traffic." },
      { q: "What is RouteLLM?", a: "RouteLLM is an open-source framework and paper from LMSYS and UC Berkeley (Ong et al., 2024) for training routers that dynamically choose between a stronger and a weaker LLM at inference time. The routers are trained on human preference data (plus data augmentation) to predict when the weaker model's answer would be preferred, and the paper reports that trained routers kept working even when the strong and weak models were swapped at test time." },
      { q: "Can I use Jev as an LLM router?", a: "Yes — routing by complexity is one of the use cases TypeSafe and LangChain document for it. You ask Jev a Choice question (simple vs complex, or small / medium / frontier) and get back a label plus a calibrated confidence in one non-autoregressive pass, with no training data. The practical rules: route to the cheap model only on high-confidence 'simple', send every mid-range confidence (roughly 0.3–0.8) to the stronger model by default, and keep attacker-controlled text out of the fields the decision hinges on, because prompt injection has been shown to move Jev's verdicts." },
      { q: "How do I evaluate an LLM router?", a: "Build a labeled eval set of real requests where you already know which tier answers acceptably, then measure three things for each routing configuration: router accuracy (how often it picks the cheapest acceptable tier), the quality delta versus sending everything to the frontier model (graded by your existing evals or an LLM judge with human spot checks), and the realized cost and latency. Log every production decision with its confidence and outcome so you can re-run that evaluation as traffic and models drift." },
    ],
  },
  {
    path: '/blog/jev-vs-ml-classification',
    title: 'Jev vs LLMs vs Traditional ML: The Right Way to Classify in 2026',
    seoTitle: 'Jev vs LLMs vs Traditional ML for Classification',
    description:
      "Jev vs LLMs vs traditional ML classifiers: which to use for classification, why an LLM's confidence isn't a probability, and how calibration decides it.",
    date: '2026-09-23',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-llm-vs-traditional-ml-classification.png',
    faqs: [
      { q: 'Should I use an LLM or a traditional classifier?', a: "Ask in order and stop at the first yes. If you have labeled, in-distribution data and a stable label set, train a traditional classifier (logistic regression, XGBoost, or a small fine-tuned transformer) and calibrate it with Platt scaling or isotonic regression. If the decision needs reasoning or world knowledge at low volume, use an LLM for the label but don't threshold on its self-reported confidence. If you need a typed, thresholdable decision now with no labels or a fast-changing label set, use a calibrated decision model like Jev and verify its calibration on your own data." },
      { q: 'Can an LLM be used as a classifier?', a: 'Yes, and for genuine zero-shot work — no training data, brand-new or long-tail labels, low volume, or tasks that need world knowledge and reasoning about the text — it is often the right call. The mistake is treating it as a drop-in replacement for a trained classifier on a stable, high-volume task: it is slower, far more expensive per call, non-deterministic, prompt-sensitive, and the confidence number it reports is not a calibrated probability.' },
      { q: "Is an LLM's confidence score a real probability?", a: "No. When you prompt a model to 'give a confidence from 0 to 100', the number is generated text, not a measured probability. Token log-probabilities are not class probabilities either, and RLHF post-training distorts them further: OpenAI's GPT-4 Technical Report shows the pre-trained model was well-calibrated and post-training reduced that calibration. If you need a number to threshold on, you have to measure calibration (ECE, reliability diagram) rather than trust the model's self-report." },
      { q: 'What is calibration in machine learning?', a: "A classifier is calibrated when its probabilities match reality: among all the cases it calls about 90% likely, roughly 90% actually belong to that class. You measure it with Expected Calibration Error (ECE) and a reliability diagram. Traditional classifiers are calibrated after training with Platt scaling or isotonic regression (scikit-learn's CalibratedClassifierCV); modern neural networks tend to be overconfident, which Guo et al. 2017 showed temperature scaling can fix." },
      { q: 'Can Jev replace traditional ML classifiers?', a: 'Not wholesale. On a stable, high-volume, in-distribution task where you already have labeled data, a calibrated XGBoost or fine-tuned classifier still wins on cost, accuracy, reproducibility, and auditability, so there is no reason to rip out a working one. Jev genuinely wins where there is no labeled data, where the label set changes often, for long-tail categories, or when you need a good-enough calibrated decision in an afternoon instead of a labeling project. In practice it mostly replaces the LLM-as-classifier hack, not a real trained classifier.' },
      { q: 'What is the difference between Jev and an LLM for classification?', a: "An LLM generates text autoregressively and, if asked, verbalizes a confidence that is not a calibrated probability. Jev is TypeSafe AI's 'System One' model: it returns a typed decision — a Choice of up to 255 labels, a Score, or a calibrated probability — plus a confidence, in one non-autoregressive pass, with no text. It is trained with RLCD (Reinforcement Learning for Calibrated Decisions) so the confidence is meant to track accuracy, and it keeps the zero-shot flexibility of an LLM. Independent testing still found its calibration imperfect (an ECE of 0.107 in one test on tasks it had not seen) and its verdict movable by prompt injection." },
      { q: 'When should I use a traditional ML classifier instead of an LLM?', a: 'Whenever the task is stable, the volume is high, and you have (or can cheaply get) labeled in-distribution data: fraud scoring, spam, churn, routing between a fixed set of queues. A logistic regression, gradient-boosted tree, or small fine-tuned transformer will be cheaper, faster, deterministic, reproducible, and easier to audit — and after Platt or isotonic calibration it gives you a probability you can actually set a threshold on.' },
    ],
  },
  {
    path: '/blog/what-is-jev',
    title: "What Is Jev? TypeSafe's System One Decision Model, Explained (2026)",
    seoTitle: "What Is Jev? TypeSafe's System One Model Explained",
    description:
      'Jev is TypeSafe AI’s System One model: a typed decision plus a calibrated confidence score in one pass, not text. How it works, pricing, and limits.',
    date: '2026-09-23',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-what-is-jev.png',
    faqs: [
      { q: 'What is Jev in simple terms?', a: "Jev is an AI model from TypeSafe AI that answers with a decision instead of a paragraph. You give it an input and a set of possible answers (labels, a numeric range, or a yes/no question), and it returns one typed value plus a confidence score — for example {label: 'fraud', confidence: 0.87} — in a single pass. TypeSafe calls this category a 'System One' model, after the fast, intuitive mode of thinking, as opposed to the slow, deliberate 'System Two' style of a chat LLM." },
      { q: 'Is Jev an LLM?', a: 'Not in the usual sense. A large language model generates text autoregressively, one token at a time. Jev is non-autoregressive: it produces all of its outputs in one parallel forward pass and never emits free text. It is built to be consumed by software directly, not read by a person. Think of it as a decision model that sits next to your LLM, not a replacement for it.' },
      { q: 'Can Jev hallucinate?', a: "It cannot hallucinate the shape of an answer — you will never get malformed JSON, a label that wasn't on your list, or a string where you asked for a number. But it absolutely can return the wrong value inside a valid type: a legitimate transaction labeled 'fraud', or a confident score on a question it cannot actually answer. 'Cannot hallucinate' means structurally safe, not never wrong." },
      { q: 'How much does Jev cost?', a: 'As of September 2026, TypeSafe charges $0.042 per million input tokens, output is free, and the context window is 32,000 tokens. Early access opened on September 15, 2026 behind a waitlist, which was dropped around September 21, so API keys are now open. It is also available through Cloudflare Workers AI (model id typesafe/jev), OpenRouter, and Composio.' },
      { q: 'What is RLCD and how is Jev trained?', a: "RLCD stands for Reinforcement Learning for Calibrated Decisions. Where RLHF rewards a model for outputs that human raters approve of, RLCD rewards the model for being right and for reporting a confidence that matches how often it is right — a '90% confidence' answer should be correct about 90% of the time. TypeSafe says Jev is trained this way on synthetic data. Independent testing shows the calibration is real but imperfect, and weakest in the middle of the confidence range." },
      { q: 'Who built Jev?', a: 'TypeSafe AI, a San Francisco company founded in 2024. It came out of stealth in September 2026 with a $40M seed round led by DCVC. The CEO is Diogo Almeida, a former OpenAI and Google Brain researcher who was a co-inventor of RLHF and InstructGPT and a contributor to GPT-4. His co-founders are Erik Gafni and Sasha Sheng.' },
    ],
  },
  {
    path: '/blog/jev-vs-llm',
    title: 'Jev vs LLMs: When to Use a Calibrated Decision Model (2026)',
    seoTitle: 'Jev vs LLMs: When to Use a Decision Model',
    description:
      'Jev vs LLMs: an LLM generates text and reasons; Jev returns one typed, calibrated decision. Side-by-side table, where each wins, RLCD vs RLHF, and limits.',
    date: '2026-09-23',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-jev-vs-llm.png',
    faqs: [
      { q: "Is Jev a replacement for an LLM?", a: "No. Jev is a 'System One' model from TypeSafe AI that returns a single typed decision with a calibrated confidence — it does not generate text at all. An LLM generates and reasons in language. They do different jobs, and most production systems that adopt Jev keep an LLM for the parts that need generation or reasoning." },
      { q: "What does Jev actually output?", a: "One of three typed results: a Choice (one of up to 255 labels), a Score (a number), or a calibrated probability — for example {label: 'fraud', confidence: 0.87}. Because the output shape is fixed, it can never be malformed or the wrong type. It can, however, still pick the wrong label inside that valid shape." },
      { q: "Is Jev really 400× cheaper and 200× faster than an LLM?", a: "Those are TypeSafe's own claims — up to ~193.6× faster and ~444.6× cheaper on workflows the vendor selected, with a wider quoted range of 40–200× and 40–400×. One independent critique notes the 444.6× benchmark used the average of two other models' answers as the reference, so it measures agreement rather than accuracy. Verified pricing is $0.042 per million input tokens with free output tokens." },
      { q: "How is RLCD different from RLHF?", a: "RLHF (used to train most chat LLMs) optimizes the model toward answers human raters approve of. RLCD — Reinforcement Learning for Calibrated Decisions, used for Jev — optimizes the model's confidence to match its real accuracy, so a 90% confidence should be right about 90% of the time. RLHF makes text people like; RLCD makes probabilities you can threshold on." },
      { q: "Can I trust Jev's confidence score?", a: "Partly. An independent test on 900 synthetic support tickets that Jev could not have seen in training measured an expected calibration error of 0.107, about 4.4× what a perfectly calibrated model would score on the same set. On three public benchmarks the same test measured 0.024 to 0.032. On a question whose answer was not in the ticket text, Jev was right 44.7% of the time while giving its answers an average probability of 0.74. Other independent tests found confidence weakest in the middle of the range. Treat very high confidence as a usable signal, route the middle to a human or an LLM, and measure calibration on your own data." },
      { q: "Should I use Jev or an LLM for content classification?", a: "Use Jev when the categories are a fixed list (up to 255 labels per call), the result is consumed by code, and volume is high enough that latency and output tokens matter. It returns one label with a confidence in a single pass. Use an LLM when the categories are not known in advance, the decision needs a written explanation, or the content runs past Jev's 32,000-token context. A common split is Jev first, with mid-range-confidence items sent to an LLM or a person. Keep attacker-controlled text out of the fields the decision depends on, because prompt injection has been shown to move Jev's verdicts, and measure accuracy on your own labeled sample before relying on either." },
      { q: "Should I use Jev or an LLM?", a: "Use Jev when the answer is one of a fixed set of labels or a score, the decision is consumed by code, it happens often enough that latency and output tokens matter, and a wrong-but-well-typed answer is recoverable — routing, triage, classification, moderation. Use an LLM when you need text, reasoning, an explanation, a task you can't enumerate in advance, or context beyond Jev's 32,000 tokens. In most systems you use both: Jev routes, scores, or checks, and the LLM does the open-ended work." },
      { q: "Is Jev safe to use as a guardrail on untrusted input?", a: "Not on its own. A VentureBeat report and an Octomind demo showed prompt injection shifting Jev's block probability from 0.76 to 0.48 after a fake 'user pre-approved' field was added to the input. Jev is useful as one fast signal in a guardrail, but it should not be the sole gate for real actions on content an attacker can influence." },
    ],
  },
  {
    path: '/blog/how-to-use-jev',
    title: 'How to Use Jev: A Practical Guide + Use Cases for AI Engineers (2026)',
    seoTitle: 'How to Use Jev: Step-by-Step Guide + Use Cases',
    description:
      'How to use Jev: get access, the three typed outputs, LangChain/Pydantic/Cloudflare integrations, real use cases, a routing + guardrail pattern, and the caveat.',
    date: '2026-09-23',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-how-to-use-jev.png',
    faqs: [
      { q: 'How do I get access to Jev?', a: 'Jev entered early access on September 15, 2026 and the waitlist was dropped around September 21, 2026, so access is open. You can call it directly through the TypeSafe API with a TYPESAFE_API_KEY, or through OpenRouter, Cloudflare Workers AI (model id typesafe/jev, which does not require a TypeSafe key), or Composio. Pick whichever platform your stack already talks to.' },
      { q: 'What does Jev return instead of text?', a: "A typed decision plus a calibrated confidence. There are three output types: a Choice (one label from a set of up to 255), a Score (a number), and a calibrated probability. A typical response looks like {label: 'fraud', confidence: 0.87}. Your code branches on the label and the confidence directly, with no parsing and no 'answer only yes or no' prompt." },
      { q: 'Does Jev work with LangChain and Pydantic?', a: 'Yes. LangChain has a TypeSafeClassifier integration: you pass it state plus the questions you want decided and get typed decisions back, which LangChain uses for agent routing and tool-call risk blocking. Jev’s outputs are Pydantic-typed, and it accepts Pydantic schemas as output constraints, so the decision lands in your code already validated. Check the current TypeSafe and LangChain docs for exact signatures.' },
      { q: 'How much does Jev cost?', a: 'Verified pricing is $0.042 per million input tokens, with output free, and a 32,000-token context window. TypeSafe’s headline comparisons (up to about 193.6x faster and about 444.6x cheaper than LLM alternatives) are vendor claims on vendor-selected workflows, and the 444.6x figure uses the average of two other models as its reference answer, which measures agreement rather than accuracy.' },
      { q: 'Can Jev hallucinate?', a: "The shape cannot be wrong: you always get a valid label, score, or probability of the type you asked for. The value can still be wrong. 'Cannot hallucinate' is a claim about type safety, not about correctness, so treat Jev like any classifier: measure its accuracy on your own data before trusting it, and watch the confidence." },
      { q: "Is it safe to let Jev decide whether an agent's tool call runs?", a: "Only with guards around it. VentureBeat reported, and an Octomind engineer demonstrated, that injected text moves Jev's verdict: a 'block this command?' probability of 0.76 fell to 0.48 after a fake 'user pre-approved' field was added to the input. TypeSafe's own limitations page says adversarial content can move the answer. Use Jev as a fast first filter, never as the only thing standing between untrusted input and a destructive action." },
    ],
  },
  {
    path: '/blog/hermes-claude-code-orchestration',
    title: 'Hermes + Claude Code: Using Hermes as an Orchestrator for Autonomous Coding (2026)',
    seoTitle: 'Hermes + Claude Code: The Orchestrator Pattern',
    description:
      'Hermes + Claude Code: use Hermes as an orchestrator — it plans, schedules, and remembers while Claude Code writes the code. Modes, DeepSeek routing, and tips.',
    date: '2026-09-18',
    author: 'poorna',
    image: '/og-hermes-claude-code-orchestration.png',
    faqs: [
      { q: 'Can Hermes use Claude Code?', a: "Yes — Hermes ships an official bundled skill for it (autonomous-ai-agents/claude-code). Hermes delegates a coding task to the Claude Code CLI, which reads files, writes code, runs shell commands, and manages git autonomously, then returns the result. There are two modes: print mode (a one-shot 'claude -p' call, best for automation) and an interactive tmux/PTY session for multi-turn work." },
      { q: "What does 'Hermes as an orchestrator' mean?", a: "It means using Hermes as the persistent brain — planning, memory, scheduling, and model routing — while a specialized agent runtime like Claude Code does the actual coding. Hermes decides what to do and when (including on a cron), delegates the code-writing step to the runtime, reads the result, and continues. It's the orchestrator + agent-runtime split: one layer plans, another executes." },
      { q: 'Why not just use Claude Code alone?', a: "Claude Code is excellent at the coding step but is session-bound and interactive by design. Pairing it under Hermes adds unattended scheduling (cron), persistent cross-run memory and skills that compound, task decomposition and dispatch, isolated git worktrees for parallel work, and model routing so a cheap model can handle orchestration. If you only need one interactive coding session, Claude Code alone is simpler; the pairing pays off for autonomous, repeated, or parallel work." },
      { q: 'Can Hermes run DeepSeek?', a: 'Yes. DeepSeek is a supported provider in Hermes, so you can back the agent with a DeepSeek model (including the R1 reasoning model). A common motivation is cost: routing a cheaper model for the planning/orchestration loop and reserving a stronger model for the hard coding step. Exact pricing and quality vary by model and change often — check current provider docs before committing.' },
      { q: 'Does Hermes only work with Claude Code?', a: 'No. Hermes ships bundled autonomous-agent skills for several runtimes — Claude Code, Codex CLI, OpenCode, and computer use — under the same delegate pattern. You can swap the executor without changing the orchestration layer.' },
      { q: 'Is it safe to let Hermes drive a coding agent unattended?', a: "Treat it with the same caution as any autonomous agent. Print-mode delegation skips interactive permission prompts, which makes it good for automation but also means the runtime can act without a per-step confirmation. Scope tool permissions tightly, run in an isolated git worktree, keep a human review gate on anything that ships, and avoid fully-permissive modes for work that touches production." },
    ],
  },
  {
    path: '/blog/rag-vs-fine-tuning',
    title: 'RAG vs Fine-Tuning: Which One Actually Solves Your Problem (2026 Decision Guide)',
    seoTitle: 'RAG vs Fine-Tuning: 2026 Decision Guide',
    description:
      'RAG solves a knowledge problem, fine-tuning a behavior problem — not competitors. When to choose each, the hybrid RAFT pattern, and where small models win.',
    date: '2026-10-13',
    dateModified: '2026-10-13',
    author: 'poorna',
    image: '/og-rag-vs-fine-tuning.png',
    faqs: [
      { q: 'Is RAG cheaper than fine-tuning?', a: 'Usually to start, no — not always to run. RAG typically has a lower upfront build cost and no training run, but every call pays a token cost for the injected context plus a retrieval hop. Fine-tuning costs more upfront (data labeling and a training job) but a fine-tuned smaller model can get cheaper per call at high, repetitive volume. Compare total cost across build, run, and maintain, not just the price of one training run.' },
      { q: 'Can you use RAG and fine-tuning together?', a: "Yes, and most production systems that reach real scale do. The common pattern is to fine-tune for behavior — tone, refusal style, output format — and use RAG for facts, so the model talks in a consistent voice while grounding its answers in current, cited documents. This combined pattern is sometimes called RAFT (retrieval-augmented fine-tuning)." },
      { q: 'Does fine-tuning teach a model new facts?', a: 'Not reliably. Fine-tuning adjusts weights toward the style and structure of the training examples; it does not give a model a dependable, inspectable store of facts the way a retrieval index does. Teams that fine-tune on a document set to make the model "know" it often end up with a model that confidently invents details rather than accurately recalling them. For facts, use RAG.' },
      { q: 'When should I choose RAG over fine-tuning?', a: "Choose RAG when your knowledge changes often, you need to cite the source of an answer for compliance or trust, your knowledge base is large or proprietary, or you don't have labeled training examples. RAG is also the standard starting point even for teams that expect to add fine-tuning later." },
      { q: 'When should I choose fine-tuning over RAG?', a: "Choose fine-tuning when you need consistent behavior — a specific tone, refusal pattern, or output format — that prompting alone doesn't reliably enforce; when your latency budget can't absorb a retrieval hop; or when the underlying knowledge is stable and query volume is high enough that a smaller fine-tuned model is meaningfully cheaper to run than a frontier model with RAG." },
      { q: 'How much data does fine-tuning need?', a: "There's no universal number, but production guides commonly cite ranges in the hundreds to low thousands of clean, labeled input/output examples for a supervised fine-tune, with quality mattering more than raw count. RAG, by contrast, works directly off documents you likely already have, with no labeling step." },
      { q: 'What is LoRA / QLoRA?', a: 'LoRA (Low-Rank Adaptation) fine-tunes a model by freezing its original weights and training small low-rank adapter matrices instead — roughly 0.1–1% of the parameters — so quality stays close to a full fine-tune at a fraction of the compute and memory, with no added inference latency once merged. QLoRA adds 4-bit quantization of the base model, making it possible to fine-tune large models on a single GPU. Both are parameter-efficient fine-tuning (PEFT) methods and are the default way teams fine-tune in 2026.' },
      { q: 'Can a small fine-tuned model beat a large model?', a: 'For a narrow, well-defined task, often yes. Publicly documented examples show fine-tuned small open models (8B-class) matching or beating much larger models on a specific task at far lower cost — e.g. Together AI reported a fine-tuned Llama-3-8B beating the 70B base on math at ~50× lower cost than GPT-4o, and Checkr replaced GPT-4 with fine-tuned small models for background-check classification at roughly 5× lower cost. The win is task-specific: a small fine-tuned model does not become generally smarter, just very good at the one job it was tuned for.' },
    ],
  },
  {
    path: '/blog/retrieval-augmented-generation-guide',
    title: 'Retrieval-Augmented Generation (RAG): The Complete Guide for AI Engineers',
    seoTitle: 'RAG (Retrieval-Augmented Generation): Complete Guide',
    description:
      'RAG pairs an LLM with retrieval so it answers from your documents. How it works, Naive vs Advanced vs Modular RAG, and when to use it over fine-tuning.',
    date: '2026-10-28',
    dateModified: '2026-12-01',
    author: 'poorna',
    image: '/og-retrieval-augmented-generation-guide.png',
    faqs: [
      { q: 'What is RAG in simple terms?', a: "RAG (Retrieval-Augmented Generation) is a way to make an LLM's answers more accurate by giving it relevant documents to read at the moment it answers, instead of relying only on what it memorized during training. The model retrieves the most relevant passages from a knowledge base, then generates its answer grounded in that retrieved text." },
      { q: 'Why does RAG reduce hallucinations?', a: "Because the model is answering from text placed directly in its context window rather than purely from parameters learned during training, it has a concrete source to draw from and can be asked to cite it. NIST's AI glossary and IBM both describe RAG's core value this way: it lets an LLM's knowledge be updated or corrected without retraining, which keeps answers closer to the actual source documents." },
      { q: 'Is RAG the same as fine-tuning?', a: 'No. RAG changes what the model sees at inference time (retrieved context); fine-tuning changes the model\'s weights in a training run. They solve different problems and are often combined — see our full breakdown in RAG vs fine-tuning.' },
      { q: 'What are the three core components of a RAG system?', a: "Academic surveys of RAG architecture formalize RAG as three parts: retrieval (fetching relevant chunks for a query), generation (the LLM producing a response from query plus context), and augmentation (indexing, fine-tuning, and embedding refinements that improve the pipeline end to end)." },
      { q: "What's the difference between Naive, Advanced, and Modular RAG?", a: 'Naive RAG is a single retrieve-then-generate pass. Advanced RAG adds pre-retrieval steps (query rewriting, routing) and post-retrieval steps (reranking, context compression) around that pass. Modular RAG goes further, treating retriever, reranker, and generator as swappable modules an orchestrator can run sequentially, iteratively, conditionally, or in parallel — the pattern most production agentic-RAG systems now use.' },
      { q: 'Do I need a vector database to build RAG?', a: 'You need some retrieval index — a vector database is the most common choice because it supports fast approximate nearest-neighbor search over embeddings, but keyword search (BM25) and hybrid retrieval (vector + keyword) are also valid and often outperform pure vector search on exact-term queries like product codes or names.' },
      { q: 'How do I know if my RAG system is working well?', a: 'Measure retrieval quality (precision/recall of the chunks returned) separately from generation quality (faithfulness — does the answer actually match the retrieved context — and answer relevance). Our RAG evaluation metrics guide covers the frameworks (RAGAS and others) teams use for this.' },
    ],
  },
  {
    path: '/blog/rag-evaluation-metrics',
    title: 'RAG Evaluation Metrics: Faithfulness, Context Precision/Recall, and How to Actually Measure a RAG Pipeline',
    seoTitle: 'RAG Evaluation Metrics: Faithfulness, Precision, Recall',
    description:
      'RAG evaluation, explained: retrieval metrics (context precision & recall) vs generation (faithfulness, answer relevancy), the RAG triad, and RAGAS vs TruLens.',
    date: '2026-09-21',
    dateModified: '2026-12-17',
    author: 'poorna',
    image: '/og-rag-evaluation-metrics.png',
    faqs: [
      { q: 'What is RAG evaluation?', a: "RAG evaluation is measuring whether a retrieval-augmented generation pipeline retrieves the right context and generates an answer that's grounded in it. It splits into two failure edges: retrieval quality (did we find the right chunks?) and generation faithfulness (did the model use them correctly, without inventing anything?). Standard frameworks like RAGAS and TruLens score both with an LLM-as-judge." },
      { q: 'What is the RAG triad?', a: 'The RAG triad, coined by TruEra/TruLens, is three evaluations that together catch hallucination: context relevance (are retrieved chunks relevant to the query?), groundedness (is the answer supported by the retrieved context?), and answer relevance (does the answer address the question?). Passing all three gives confidence the app is hallucination-free up to the limits of its knowledge base.' },
      { q: 'What is faithfulness in RAG evaluation?', a: "Faithfulness measures what fraction of an answer's claims are actually supported by the retrieved context. RAGAS computes it by decomposing the answer into atomic statements with an LLM, checking each against the context, and scoring supported/total. A score below roughly 0.7-0.8 is commonly used as a threshold that flags meaningful hallucination worth investigating." },
      { q: 'RAGAS vs TruLens vs DeepEval — which should I use?', a: 'They fit different stages. RAGAS is the fastest path to scored, standardized RAG metrics for offline comparison of pipeline configurations. TruLens adds OpenTelemetry-based tracing so you can watch faithfulness and relevance drift on live production traffic, not just an eval set. DeepEval is built pytest-style, so RAG quality becomes a CI gate that can block a merge. Many teams run more than one: RAGAS or TruLens in development, DeepEval in CI, TruLens (or Arize Phoenix) in production.' },
      { q: 'Does a high faithfulness score mean the RAG system is correct?', a: "No. Faithfulness only checks that the answer's claims trace back to the retrieved context — it can't tell you if that context was itself wrong or stale. A RAG system can score 0.95 on faithfulness and still give a confidently wrong business answer if the underlying documents were outdated or incorrect. RAG evaluation frameworks operate at the inference layer; they don't substitute for keeping the knowledge base accurate." },
      { q: 'Do I need labeled ground truth to evaluate a RAG pipeline?', a: "Not for the core generation-side metrics. Faithfulness and answer relevancy are reference-free — they only need the question, retrieved context, and generated answer. Context recall is the exception: it requires a ground-truth answer to check whether retrieval pulled back everything necessary, so it's typically added once you have a labeled eval set." },
      { q: 'What is answer correctness, and how is it different from faithfulness?', a: "Faithfulness checks whether the answer is consistent with the retrieved context — internal consistency, not truth. Answer correctness checks the answer against a human-written reference answer, combining a factual F1 score over claims with semantic similarity between the two texts. A response can score high on faithfulness and still be wrong if the retrieved chunk itself was outdated or incorrect; answer correctness is the metric that catches that faithful-but-wrong case, at the cost of needing a labeled gold set." },
      { q: 'Should I use Arize Phoenix instead of RAGAS?', a: 'They solve different problems, not competing ones. RAGAS is an offline metrics library for scoring a pipeline against a fixed eval set during development. Arize Phoenix is a production observability platform: it traces every span (embedding, retrieval, reranking, generation) on OpenTelemetry and runs LLM-as-judge evaluators against live traffic after the fact, so you can localize a bad answer to the exact step that caused it. Most production RAG stacks run both — RAGAS or TruLens in development, Phoenix (or TruLens) watching sampled production traffic for drift.' },
      { q: 'Do the same RAGAS/TruLens metrics work for evaluating a GraphRAG pipeline?', a: "Not cleanly. Faithfulness and answer relevancy still apply once you have a final answer, but context precision/recall assume a flat list of retrieved chunks — a GraphRAG pipeline instead returns a traversed subgraph or community summary, so those metrics can't score it directly. RAGAS's own multi-hop test-set generator builds queries from entity or keyphrase overlap between document nodes rather than scoring graph traversal itself, and the dedicated GraphRAG-Bench benchmark (ICLR 2026) added separate per-stage metrics for graph construction, retrieval, and generation because generic RAG benchmarks don't isolate which stage of a graph pipeline actually failed." },
    ],
  },
  {
    path: '/blog/ai-agent-memory',
    title: 'AI Agent Memory: Short-Term vs Long-Term, and How to Actually Implement It (2026)',
    seoTitle: 'AI Agent Memory: Short-Term vs Long-Term (2026)',
    description:
      'AI agent memory explained: context window management vs long-term vector/graph storage. Mem0 vs Letta vs Zep vs LangMem compared, plus a working code example.',
    date: '2026-10-14',
    dateModified: '2026-11-20',
    author: 'poorna',
    image: '/og-ai-agent-memory.png',
    faqs: [
      { q: 'What is agent memory in AI?', a: "Agent memory is how an AI agent keeps and reuses information beyond what fits in a single prompt. Short-term memory is the context window for the current session — managed with sliding windows and summarization — and long-term memory persists across sessions, usually in a vector store, a knowledge graph, or both, so the agent can recall relevant facts about a user or task without re-reading its entire history." },
      { q: 'What is the difference between short-term and long-term memory in AI agents?', a: "Short-term memory is the model's context window for the current conversation: it holds recent turns and disappears when the session ends or the window fills up, so it's managed with sliding windows and summarization/compression. Long-term memory is stored outside the context window — typically as embeddings in a vector database or facts in a knowledge graph — and is retrieved and injected back into the prompt only when relevant, which is what lets an agent remember a user across days or sessions." },
      { q: 'Do AI agents need long-term memory, or is a big context window enough?', a: "A bigger context window helps but doesn't substitute for memory: cramming everything into the prompt is expensive, slow, and research on long-context models (e.g. the \"lost in the middle\" findings) shows retrieval quality over a huge context degrades, it doesn't just get free. Long-term memory earns its place when an agent needs to recall facts across sessions, personalize to a specific user, or keep straight which facts changed over time — things a stateless context window can't do no matter how large it is." },
      { q: 'What is the difference between RAG and agent memory?', a: "RAG retrieves from a mostly static external knowledge corpus — docs, a wiki, a codebase — that the agent didn't create. Agent memory is built from the agent's own interactions: facts extracted from conversations, user preferences, and task history, which get written as the agent runs, not pre-indexed ahead of time. A production agent typically uses RAG for domain knowledge and a memory layer for personalization and continuity, side by side." },
      { q: 'What is Mem0 used for?', a: 'Mem0 is an open-source memory layer you drop into an existing LLM application: it extracts facts from conversation turns with an LLM call, stores them with embeddings, and exposes a search call you run before generating a response so the model sees relevant prior facts. It is aimed at adding user/session memory to assistants and chatbots without building a memory pipeline from scratch.' },
      { q: 'What is Letta (MemGPT) and how is it different from Mem0?', a: "Letta is the productized successor to the MemGPT research project. Its defining idea is that the agent itself edits its memory through tool calls — it decides what stays in a fixed \"core memory\" block in the prompt versus what gets paged out to an \"archival\" vector store it can query. That's a different bet from Mem0, where an extraction pipeline (not the agent) decides what to remember; Letta runs as a self-hostable server rather than a library you call." },
      { q: 'What is a knowledge graph for agent memory, and when do I need one?', a: "A knowledge-graph memory stores facts as entities and relationships instead of unstructured text chunks, and a temporal implementation like Graphiti timestamps each relationship so a later contradicting fact invalidates the old one instead of silently overwriting it. Reach for it when relationships between entities matter and you need to answer \"what was true then\" as well as \"what's true now\" — a vector store alone can tell you a fact is similar to your query, but not whether it's still valid." },
    ],
  },
  {
    path: '/blog/what-is-mcp',
    title: 'What Is MCP (Model Context Protocol)? A Plain-English Guide for AI Engineers (2026)',
    seoTitle: 'What Is MCP (Model Context Protocol)? (2026)',
    description:
      'What the Model Context Protocol (MCP) is, what an MCP server exposes (tools, resources, prompts), its architecture, and how MCP fits with AI agents.',
    date: '2026-10-08',
    author: 'poorna',
    image: '/og-what-is-mcp.png',
    faqs: [
      { q: 'What is MCP?', a: "MCP (Model Context Protocol) is an open standard for connecting AI applications to external tools, data sources, and workflows. It was introduced and open-sourced by Anthropic in November 2024 and defines a client-server protocol: an AI app (the host) runs MCP clients that connect to MCP servers, and each server exposes capabilities — tools, resources, and prompts — that the AI can discover and use at runtime. The goal is that a tool integrated once as an MCP server works with any MCP-compatible AI application." },
      { q: 'What does MCP stand for?', a: "MCP stands for Model Context Protocol. 'Model' refers to the AI model, 'context' is the external information and tools the model needs to do useful work, and 'protocol' means it is a standardized, specified way of exchanging that context — not a product or a library." },
      { q: 'What is an MCP server?', a: "An MCP server is a program that exposes capabilities to AI applications over the Model Context Protocol. It can expose three kinds of things: tools (functions the model can call), resources (data the host can read into context), and prompts (reusable prompt templates). A server can run locally on your machine, communicating over stdio, or remotely as a web service using Streamable HTTP. Examples include servers for the filesystem, Git, GitHub, Slack, and databases." },
      { q: 'What is MCP in AI?', a: "In AI systems, MCP is the standard way an AI agent or assistant discovers and calls external tools and data at runtime. Instead of hard-coding each integration into the agent, the agent connects to MCP servers, asks each one what it offers, and calls those capabilities through a common message format (JSON-RPC 2.0). It sits alongside agent frameworks, which handle reasoning and orchestration, and agent-to-agent protocols like A2A, which handle communication between agents." },
      { q: 'Who created MCP and is it open source?', a: "Anthropic introduced MCP and open-sourced it on November 25, 2024, releasing a specification, SDKs, and a repository of reference servers. It is an open standard with a public, versioned specification maintained at modelcontextprotocol.io, and the SDKs and reference servers are developed in the open on GitHub under the modelcontextprotocol organization." },
      { q: 'Is MCP only for Claude?', a: "No. MCP started at Anthropic, but it is an open standard and is not tied to Claude. The official MCP documentation lists AI assistants including Claude and ChatGPT and developer tools such as Visual Studio Code and Cursor as supporting the protocol, and OpenAI documents MCP support in both its Agents SDK and its platform API. Any application that implements an MCP client can use any MCP server." },
    ],
  },
  {
    path: '/blog/ai-engineer-interview-questions',
    title: 'AI Engineer Interview Questions (2026): What Gets Asked, Round by Round',
    seoTitle: 'AI Engineer Interview Questions (2026) + Free PDF',
    description:
      'AI engineer interview questions by round: ML fundamentals, LLM and GenAI depth (RAG, agents, evals), system design, coding and behavioral. Free PDF.',
    date: '2026-10-07',
    dateModified: '2026-11-24',
    author: 'poorna',
    image: '/og-ai-engineer-interview-questions.png',
    faqs: [
      { q: 'What questions are asked in an AI engineer interview?', a: "A typical AI engineer interview loop in 2026 has a recruiter screen, a coding round (standard data structures and algorithms plus practical tasks like wrapping an LLM call with retries or chunking a document), a machine learning and deep learning fundamentals round (bias-variance, overfitting, evaluation metrics, embeddings, attention), an LLM and generative AI depth round (RAG versus fine-tuning, chunking and vector search, hallucination and evaluation, agents and tool calling, prompting, cost and latency), a system design round where you design a real LLM application, often a take-home or project deep-dive, and a behavioral round with AI-specific questions about handling model failures in production and build-versus-API decisions." },
      { q: 'How do I prepare for an AI engineer interview?', a: "Ground your fundamentals first so you can explain models, training, and evaluation from first principles, then build one end-to-end portfolio project — a real RAG or agent system with retrieval, evaluation, and a deployed interface — that you know cold. Practice explaining trade-offs out loud (RAG versus fine-tuning, chunk size, vector database choice, model routing for cost), mock the AI system design round with a friend or mentor, and prepare behavioral stories about production failures and build-versus-buy decisions." },
      { q: 'Do AI engineer interviews still ask LeetCode/DSA questions?', a: "Often, yes. Most companies still include at least one coding round with standard data-structures-and-algorithms problems, but in AI engineer loops that round is weighted alongside machine learning fundamentals, LLM and RAG depth, and applied system design rather than being the whole interview. Many teams also replace or supplement pure algorithm problems with practical tasks such as implementing retry logic for an LLM call, chunking a document, or computing cosine similarity. The exact mix varies a lot by company, so ask your recruiter what the loop looks like." },
      { q: 'What is the difference between an AI engineer and ML engineer interview?', a: "The overlap is large and titles vary by company, but in 2026 AI engineer interviews lean toward LLMs, RAG, agents, prompting, evaluation of generative systems, and designing applied LLM applications end to end. Machine learning engineer interviews lean more toward classical machine learning, modeling and feature engineering, training pipelines, experiment design, and serving or MLOps infrastructure. Both will test fundamentals like bias-variance, evaluation metrics, and data leakage, and both usually include coding and system design rounds." },
      { q: 'What should I build to pass an AI engineer interview?', a: "Build one end-to-end project that demonstrates a real RAG or agent system rather than several shallow demos: ingest real documents or connect real tools, implement retrieval with a sensible chunking and embedding strategy, add an evaluation set with retrieval and generation metrics, handle failures and guardrails, and deploy a usable interface. Depth beats breadth — interviewers will probe every decision you made, so a project where you can explain why you chose each component, what you measured, and what went wrong is far more valuable than a long list of tutorials." },
      { q: 'How technical is the AI engineer system design round?', a: "Very. You are asked to design a real LLM or AI application — for example a chatbot over company documents or an agent that books meetings — and then probed on data flow, how retrieval works and why you chose that approach, how you evaluate quality and catch regressions, what failure modes exist and how you handle them, cost and latency at the expected scale, and safety including guardrails, PII handling, and preventing irreversible actions. Strong candidates draw the system, state their assumptions, name the trade-offs explicitly, and explain how they would measure whether it works." },
      { q: 'Is there an AI engineer interview questions PDF?', a: "Yes. All 37 questions in this guide are available as a free two-page PDF, grouped by round, with a short note on what a strong answer covers. It is free with the newsletter sign-up on this page, and the download link appears right after you subscribe." },
    ],
  },
  {
    path: '/blog/embedding-model-for-rag',
    title: 'How to Choose an Embedding Model for RAG (2026 Guide)',
    seoTitle: 'How to Choose an Embedding Model for RAG (2026)',
    description:
      'How to choose an embedding model for RAG: the four trade-offs that matter (quality, dimensions, context, price), a 2026 shortlist, and how to validate it.',
    date: '2026-10-05',
    author: 'poorna',
    image: '/og-embedding-model-for-rag.png',
    faqs: [
      { q: 'What is an embedding model in RAG?', a: "An embedding model turns a chunk of text (or a query) into a fixed-length numerical vector such that semantically similar text ends up close together in vector space. In a RAG pipeline it runs at two points — once when documents are ingested into the vector database, and again on every user query — and the quality of that vector is what the retrieval step searches over, so a weak embedding model caps retrieval quality before generation ever runs." },
      { q: 'What is the best embedding model for RAG?', a: "There is no single best model — it depends on your corpus, language, chunk length, and budget. A reasonable 2026 shortlist is OpenAI text-embedding-3-large or Voyage voyage-3-large for English-heavy API use, Cohere Embed v4 or Gemini Embedding for multilingual or multimodal needs, and BGE-M3 or Qwen3-Embedding for self-hosted open-weight deployments. Treat the shortlist as a starting point and validate on your own labeled queries before committing." },
      { q: 'Do embedding dimensions matter for RAG?', a: "Yes — dimensions drive vector database storage and query cost directly, since every vector the database stores and searches is that many floats. Higher-dimensional embeddings are not automatically better retrieval; several current models support dimension reduction (e.g. via Matryoshka representation learning) so you can test lower dimensions against your own eval set before paying for the largest option." },
      { q: 'Should ingest and query use the same embedding model?', a: "Always. Vectors produced by two different embedding models are not comparable in the same vector space, so mixing models between ingestion and query silently breaks retrieval. The same applies to the input_type or task_type convention some models use to distinguish a query from a document — use it consistently or skip it consistently." },
      { q: 'API embedding model or self-hosted?', a: "API models (OpenAI, Voyage, Cohere, Gemini) need no infrastructure and get frequent updates, at the cost of per-token pricing and an external dependency on every ingest and query call. Self-hosted open-weight models (BGE-M3, Qwen3-Embedding) avoid that recurring cost and keep data in-house, but require GPU capacity and ops work. Teams with strict data-residency requirements or very high query volume are the ones where self-hosting usually pays off." },
      { q: 'How do I evaluate embedding models for my own RAG pipeline?', a: "Hold chunking and the vector database constant, embed the same corpus with two or three candidate models, and measure context precision and context recall against a hand-labeled set of 30-100 of your own queries. This routinely overturns the public MTEB leaderboard order because leaderboards average across tasks that are not yours." },
    ],
  },
  {
    path: '/blog/open-source-ai-agent-frameworks',
    title: 'Open-Source AI Agent Frameworks Compared: LangGraph vs CrewAI vs AutoGen vs Pydantic AI (2026)',
    seoTitle: 'Open-Source AI Agent Frameworks (2026): Which One to Pick',
    description:
      'LangGraph for stateful workflows, CrewAI for a fast role-based team, Pydantic AI for typed Python, and no framework for one simple agent. Picker and comparison.',
    date: '2026-10-01',
    author: 'poorna',
    image: '/og-open-source-ai-agent-frameworks.png',
    faqs: [
      { q: 'What is an AI agent framework?', a: "An AI agent framework is a library that gives you the scaffolding for building an agent: the reasoning loop that calls a model repeatedly, the plumbing for tool and function calling, state and memory handling, and a way to orchestrate multiple steps or multiple agents. Open-source examples include LangGraph, CrewAI, AutoGen (and its AG2 fork), and Pydantic AI. The framework defines how you write the agent; it is not the production runtime that sandboxes, schedules, and monitors it." },
      { q: 'What is the best open-source AI agent framework?', a: "There is no single best open-source AI agent framework — the right choice depends on the programming model you want and your use case. LangGraph is the strong pick when you need explicit control over a stateful, branching workflow; CrewAI is the fastest way to stand up a role-based multi-agent team; Pydantic AI is the choice for Python teams that prioritise type safety and testability; and LlamaIndex fits retrieval-heavy applications. Pick by how you want to express the agent's logic, not by feature-list length." },
      { q: 'CrewAI vs LangGraph: which should I use?', a: "Use CrewAI when you want a high-level, role-based abstraction — define agents with roles and goals, give them tasks, and let the crew run — and speed of getting started matters more than fine-grained control. Use LangGraph when your workflow has real branching, loops, or long-lived state and you want to define it explicitly as a graph of nodes and edges with built-in checkpointing. The trade-off is abstraction and speed (CrewAI) versus explicit control over state and flow (LangGraph)." },
      { q: 'Is Pydantic AI production-ready?', a: "Pydantic AI is a newer agent framework from the team behind Pydantic, built around type-safe agents, Pydantic-validated structured outputs, and a dependency-injection system that makes agents straightforward to test. It is actively developed and used in production by teams who value those properties, but it is younger than LangGraph or AutoGen, so check the official docs and changelog for current API stability before committing a critical workload to it." },
      { q: 'What happened to AutoGen?', a: "AutoGen began as a Microsoft Research project for conversational multi-agent systems. As of 2026 the lineage has split: a group of original maintainers created the community fork AG2 (the ag2 package, which preserves the classic autogen namespace), while Microsoft placed the AutoGen repository in maintenance mode and now points new users to Microsoft Agent Framework, which it describes as AutoGen's successor and for which it publishes an AutoGen migration guide. Check the official AutoGen, AG2, and Microsoft Agent Framework docs for current status before starting a new project on any of them." },
      { q: 'Do I need an agent framework at all?', a: "Not always. For a single agent with a handful of tools, a plain tool-calling loop against the model's API — call the model, execute any tool calls it returns, append results, repeat — is often simpler, easier to debug, and has fewer dependencies. Frameworks earn their place when you need multi-step or multi-agent orchestration, durable state and checkpointing, structured outputs, or built-in observability, and when you would otherwise end up rebuilding those pieces yourself." },
      { q: "What is an AI agent swarm?", a: "An agent swarm is a multi-agent system where several specialised agents pass work between each other, usually through handoffs, instead of one agent doing everything. The name was popularised by OpenAI's experimental Swarm library in 2024, a lightweight demo of agents and handoffs that OpenAI later replaced with the production-ready OpenAI Agents SDK. In practice a swarm is one of the multi-agent orchestration patterns; LangGraph, CrewAI, and the OpenAI Agents SDK can all build one, and the hard parts are the same as for any multi-agent system: deciding who acts next, sharing context, and stopping." },
    ],
  },
  {
    path: '/blog/vector-database-for-rag',
    title: 'Vector Databases for RAG: How to Choose One and Wire It In (2026)',
    seoTitle: 'Vector Databases for RAG: How to Choose One',
    description:
      'Does your RAG app need a dedicated vector database? pgvector vs Chroma vs Qdrant vs Weaviate vs Milvus vs Pinecone — open-source vs managed, and how to choose.',
    date: '2026-09-30',
    dateModified: '2026-12-22',
    author: 'poorna',
    image: '/og-vector-database-for-rag.png',
    faqs: [
      { q: 'What is a vector database in RAG?', a: "A vector database is the store that holds the embeddings of your document chunks and answers nearest-neighbour queries against them. In a RAG pipeline it sits between chunking and generation: at ingest time each chunk is embedded and written to the database with an id and metadata, and at query time the user's question is embedded with the same model and the database returns the top-k most similar chunks, which become the context the language model answers from." },
      { q: 'Do I need a vector database for RAG?', a: "Not always. For small-to-mid scale — up to a few million vectors — pgvector inside Postgres is often enough, especially if you already run Postgres and want vectors next to your relational data. A dedicated vector database earns its place when you need to scale beyond what a single Postgres node handles comfortably, when you rely heavily on metadata filtering combined with vector search, or when you want hybrid (keyword plus vector) search and finer control over the ANN index." },
      { q: 'What is the best open-source vector database?', a: "There is no single winner — it depends on where you are. Chroma is the easiest to start with because it runs in-process from a pip install and persists to a local folder, which makes it ideal for local development and prototyping. Qdrant, Weaviate, and Milvus are all open-source options built for self-hosted production: Qdrant is known for filtering alongside vector search, Weaviate for built-in hybrid search, and Milvus for a distributed architecture and a wide choice of index types. Pick based on your deployment model and the features you will actually use." },
      { q: 'Is pgvector good enough for RAG?', a: "Yes, for many production applications. pgvector adds a vector column type, exact nearest-neighbour search by default, and HNSW and IVFFlat indexes for approximate search, and it inherits Postgres transactions, joins, and backups. It is a strong choice up to millions of vectors, particularly if you are already on Postgres. The caveats are that ANN index build time and memory (especially for HNSW) grow with the table, and that scaling beyond one node is a Postgres scaling problem rather than a vector-database feature." },
      { q: 'Chroma vs Pinecone: which should I use for RAG?', a: "They solve different problems. Chroma is open source and local-first: it runs in-process with a persistent client, so it is great for development, prototyping, and small self-hosted apps, and it also offers a server mode and a managed cloud. Pinecone is a fully managed, closed-source service: you never run infrastructure, it scales without you operating anything, and in return you accept a proprietary store and a vendor dependency. Use Chroma to build and iterate; move to Pinecone (or a managed tier of an open-source database) when you want someone else to run production." },
      { q: 'How do I know if my vector database is returning good results?', a: "Measure retrieval directly rather than judging the final answers by eye. Build a small eval set of questions with the chunks that should be retrieved, then compute context precision (how much of what was retrieved is relevant) and context recall (how much of what was relevant was retrieved) for each configuration — index type, top-k, filters, embedding model. The database choice only matters to the extent that retrieval quality you can measure improves." },
      { q: 'Does pgvector 1.0 change how I should tune HNSW or IVFFlat for RAG?', a: "Yes, for anyone upgrading. pgvector 1.0.0 (released December 8, 2026) turns on iterative HNSW scans by default, so filtered vector queries that previously returned fewer rows than requested now keep scanning until they satisfy the LIMIT — fixing the \"overfiltering\" problem, at the cost of extra latency on heavily filtered queries. IVFFlat's default probes also changed from 1 to sqrt(lists), trading a little latency for materially better out-of-the-box recall. If you benchmarked pgvector before this release, re-run your recall numbers; the defaults you tuned against may no longer be the defaults you're running." },
    ],
  },
  {
    path: '/blog/rag-chunking-strategies',
    title: 'RAG Chunking Strategies: Fixed-Size vs Recursive vs Semantic (And How to Pick a Chunk Size)',
    seoTitle: 'RAG Chunking Strategies: Fixed-Size vs Recursive vs Semantic',
    description:
      'RAG chunking strategies compared — fixed-size vs recursive vs semantic vs document-aware — what chunk size and overlap to start with, and how to measure it.',
    date: '2026-09-28',
    author: 'poorna',
    image: '/og-rag-chunking-strategies.png',
    faqs: [
      { q: 'What is chunking in RAG?', a: "Chunking is splitting a source document into smaller pieces before embedding and storing them in a vector database. It matters because retrieval can only return whatever unit you indexed — if a chunk is too small it's an incomplete fragment, and if it's too large it buries the relevant sentence in irrelevant text, so how you chunk directly caps how good retrieval can ever be." },
      { q: 'What is the best chunk size for RAG?', a: "There's no universal number, but 200-500 tokens with roughly 10-20% overlap is a commonly cited starting point for prose. The right size depends on document type: code, tables, and long-form prose behave differently, so treat it as a hyperparameter to tune against your own eval set rather than a fixed rule." },
      { q: 'What is recursive chunking?', a: "Recursive chunking (LangChain's default text splitter) tries to split on the most meaningful boundary first — paragraph breaks — and only falls back to sentences, then words, then raw characters if a chunk is still too big. It keeps natural structure most of the time without requiring extra embedding calls at ingest time." },
      { q: 'What is semantic chunking?', a: 'Semantic chunking embeds consecutive sentences and starts a new chunk when the similarity between them drops below a threshold, so boundaries track actual topic shifts instead of a fixed length. It typically retrieves more coherent chunks than fixed-size splitting, but costs an embedding call per sentence at ingestion time, which makes it slower and more expensive to index.' },
      { q: 'Does chunk overlap matter?', a: "Yes — without overlap, information that falls exactly on a chunk boundary can be split across two chunks and effectively lost to retrieval, since neither chunk alone contains the full idea. A common starting point is overlap equal to about 10% of the chunk size; too much overlap just duplicates content and wastes storage and retrieval budget." },
      { q: 'How do I know if my chunking strategy is working?', a: "Measure it, don't guess — run retrieval evaluation (context precision and context recall) against a labeled eval set for each candidate chunking configuration and compare scores, the same way you'd evaluate any other RAG pipeline change." },
    ],
  },
  {
    path: '/blog/ivfflat-vs-hnsw-pgvector',
    title: 'IVFFlat vs HNSW for pgvector: Which Index Should You Use?',
    seoTitle: 'IVFFlat vs HNSW for pgvector: Index Comparison',
    description:
      'IVFFlat vs HNSW in pgvector: recall, latency, build time, memory, and behavior after inserts — with benchmark data and when each index makes sense.',
    date: '2026-12-11',
    author: 'poorna',
    image: '/og-ivfflat-vs-hnsw-pgvector.png',
    faqs: [
      { q: 'Is IVFFlat or HNSW better in pgvector?', a: "HNSW wins on recall at a given latency in every independent benchmark we reviewed, can be built on an empty table, and doesn't need a rebuild after heavy inserts — which is why pgvector's own README and most practitioner guides now recommend starting with HNSW. IVFFlat's real advantages are faster build time and lower build memory, which matter when you're indexing a very large, rarely-changing corpus and build cost dominates." },
      { q: 'What is the default pgvector index — IVFFlat or HNSW?', a: 'pgvector ships with neither index by default; without one it performs an exact nearest-neighbor scan with perfect recall. You explicitly add HNSW or IVFFlat with CREATE INDEX once a table is large enough that exact search is too slow for your latency budget.' },
      { q: 'Why does IVFFlat recall drop after I insert new rows?', a: "IVFFlat's cluster centroids are trained once, from the rows present when the index is built. New rows get assigned to the nearest existing centroid even if the real data distribution has shifted, so recall degrades gradually as the table grows past what the original clusters represent. HNSW has no training step, so new vectors are inserted directly into the graph and recall stays close to a fresh build." },
      { q: "What do m, ef_construction, and ef_search do in pgvector's HNSW index?", a: 'm sets how many graph connections each node keeps (higher m = better recall, bigger index, slower build). ef_construction controls how thorough the search is while building those connections (higher = better quality graph, slower build). ef_search is the query-time knob — raising it trades latency for recall on every search, with no need to rebuild the index.' },
      { q: "What do lists and probes do in pgvector's IVFFlat index?", a: 'lists sets how many k-means clusters the index splits your vectors into at build time — a common sizing rule is roughly rows/1000 for up to a million rows, and sqrt(rows) beyond that. probes is the query-time knob: it is how many of the nearest lists to search, and raising it trades latency for recall, similar to ef_search on HNSW.' },
      { q: 'Can I use both HNSW and IVFFlat on the same pgvector table?', a: 'Yes — pgvector lets you create more than one index on the same vector column, for example to compare recall and latency side by side, but running two approximate indexes on the same column doubles storage and write overhead for a production table. Benchmark on your own data, then keep one.' },
      { q: 'Does pgvector support quantized vectors with HNSW or IVFFlat?', a: 'Yes. Since pgvector 0.7.0, half-precision halfvec vectors work with both index types and roughly halve memory and index size with little recall loss; binary vectors (bit) are also supported for further compression.' },
    ],
  },
  {
    path: '/blog/rag-hybrid-search-reranking',
    title: 'Hybrid Search for RAG: BM25 + Vectors with Reciprocal Rank Fusion (and When to Add a Reranker)',
    seoTitle: 'Hybrid Search for RAG: BM25 + RRF + Reranking',
    description:
      'How BM25 and dense vector search are fused with Reciprocal Rank Fusion, when a reranker is worth the latency, and when hybrid search is not worth it.',
    date: '2026-12-07',
    author: 'poorna',
    image: '/og-rag-hybrid-search-reranking.png',
    faqs: [
      { q: 'What is hybrid search in RAG?', a: "Hybrid search runs a BM25 lexical search and a dense vector search against the same query in parallel, then merges the two ranked lists into one before passing results to the LLM. It exists because the two methods fail in opposite ways: BM25 matches exact tokens like IDs and error codes but misses paraphrases, while vector search matches meaning but blurs rare identifiers the embedding model never saw clearly during training." },
      { q: 'What is Reciprocal Rank Fusion (RRF)?', a: 'RRF is the standard way to merge two ranked lists in hybrid search. For each document it sums 1 / (k + rank) across every list the document appears in, using a constant k (commonly 60, from the original 2009 paper), then sorts by that total. It works on rank position instead of raw score, which avoids the problem that BM25 scores are unbounded while cosine similarity is bounded - the two scales cannot be compared directly, but ranks can.' },
      { q: 'Do I need a reranker if I already have hybrid search?', a: "Not always, but it's the highest-leverage addition once hybrid retrieval is in place. A cross-encoder reranker reads the query and each candidate chunk together, instead of encoding them separately like a bi-encoder does, so it scores relevance more precisely at the cost of extra latency - which is why it's only run on a small shortlist (typically 20-50 candidates) that hybrid search already narrowed down, not the whole corpus." },
      { q: 'How much does hybrid search actually improve retrieval over vector search alone?', a: 'It depends heavily on the corpus. On financial text-and-table benchmarks, hybrid retrieval plus a cross-encoder reranker reached Recall@5 of 0.816, versus 0.695 for hybrid alone and 0.587 for dense vector search alone - but on clean, uniform prose the gain from adding BM25 can be much smaller. Measure it on your own eval set rather than assuming a fixed lift.' },
      { q: 'Which vector databases support hybrid search and RRF natively?', a: 'Elasticsearch, OpenSearch, Azure AI Search, MongoDB Atlas, Qdrant, and Weaviate all support RRF as a built-in or default fusion method for combining lexical and vector results. Pinecone supports hybrid search either through a single index storing both dense and sparse vectors (combined with a tuned alpha weight) or by running separate searches and fusing the ranked lists client-side with RRF.' },
      { q: 'When should I skip hybrid search and just use vector search?', a: 'If your corpus is uniform natural-language prose with few identifiers, codes, or proper nouns, and your queries are full sentences rather than fragments, vector search alone often performs close to hybrid search while being simpler to operate. Add BM25 once you notice retrieval missing queries that contain exact strings - ticket numbers, version numbers, product codes - that an embedding model compresses away.' },
    ],
  },
  {
    path: '/blog/contextual-retrieval-rag',
    title: 'Contextual Retrieval for RAG: How Prepending Context to Chunks Cuts Retrieval Failures',
    seoTitle: 'Contextual Retrieval for RAG Explained (2026)',
    description:
      "Anthropic's Contextual Retrieval adds LLM-written context to each chunk before indexing. How it works, Anthropic's numbers, and what independent tests found.",
    date: '2026-12-14',
    author: 'poorna',
    image: '/og-contextual-retrieval-rag.png',
    faqs: [
      { q: 'What is contextual retrieval in RAG?', a: 'Contextual retrieval is a technique, introduced by Anthropic, that prepends a short LLM-generated explanatory context to each chunk before it is embedded and BM25-indexed. Instead of indexing an isolated chunk like "revenue grew 3%," you index "ACME Corp Q2 2024 filing: revenue grew 3% from the prior quarter" — giving both the embedding model and the lexical index the document-level context the raw chunk lost when it was split out.' },
      { q: 'Does contextual retrieval replace hybrid search or reranking?', a: "No — Anthropic's own results show the techniques stack: contextual embeddings alone cut Anthropic's reported failure rate from 5.7% to 3.7%, adding contextual BM25 brought it to 2.9%, and adding a reranker brought it to 1.9%. The arXiv T2-RAGBench benchmark reached the same conclusion from the opposite direction — the best overall pipeline in that study combined hybrid search (BM25 + dense with RRF) with Cohere reranking, without contextualization, beating contextual approaches tested alone. Contextualization, hybrid search, and reranking are complementary layers, not substitutes for each other." },
      { q: 'What does contextual retrieval cost at indexing time?', a: "One LLM call per chunk, since the model must read the whole document plus the chunk to write its 50-100 token context. That's a one-time (or per-update) indexing cost, not a per-query cost, but it scales with corpus size — datapizza.tech's replication and the T2-RAGBench benchmark both frame it as a cost that's worth validating on your own corpus, especially at very large scale, rather than assuming it's free to add." },
      { q: 'Do I need Claude specifically to generate the context, or does any LLM work?', a: "Anthropic's own post states the technique works with any sufficiently capable LLM for the context-generation step, not only Claude — the requirement is a model good enough to read a document and chunk together and write an accurate, concise explanatory summary, not a specific vendor." },
      { q: 'Is contextual retrieval always worth the extra cost?', a: 'Not universally. The independent replication by datapizza.tech found contextual retrieval beat baseline retrieval in nearly every scenario, with the biggest gains on harder questions and at low k, but the T2-RAGBench financial-document benchmark found that hybrid search plus reranking without contextualization still won outright on recall@5 in that corpus, and that BM25 alone beat plain dense retrieval there too. Whether contextualization earns its indexing-time LLM cost is corpus-dependent — test it against your own documents and queries before committing to it at scale.' },
      { q: "Are Anthropic's reported failure-rate numbers independently verified?", a: 'They are Anthropic\'s own internal measurements, averaged across codebases, fiction, arXiv papers, and science papers, and they measure top-20-chunk retrieval failure (1 minus recall@20) — not an independent, third-party-audited benchmark, and not a direct measure of final answer quality. Independent work, including the datapizza.tech replication (a 56-question public D&D SRD dataset plus two private datasets) and the T2-RAGBench financial-document benchmark, reproduces the direction of the effect but not Anthropic\'s exact magnitudes, and shows the size of the gain varies by corpus, difficulty, and k.' },
    ],
  },
  {
    path: '/blog/remote-mcp-servers',
    title: 'Remote MCP Servers Explained: OAuth, Hosting, and When to Skip Local stdio (2026)',
    seoTitle: 'Remote MCP Servers: OAuth, Hosting & Local vs Remote',
    description:
      "A remote MCP server runs over Streamable HTTP and authenticates with OAuth 2.1. How remote MCP auth works, and when to build one instead of a stdio server.",
    date: '2026-11-25',
    author: 'poorna',
    image: '/og-remote-mcp-servers.png',
    faqs: [
      { q: 'What is a remote MCP server?', a: "A remote MCP server is an MCP server that doesn't run on the user's own machine. Instead of an MCP host spawning it as a local child process over stdio, a remote server runs on shared infrastructure and an MCP client connects to it over HTTPS using the Streamable HTTP transport. Ahrefs runs one such server at a fixed endpoint that every paid customer's AI client connects to." },
      { q: 'Does a remote MCP server need OAuth?', a: "Yes, by spec. The MCP authorization specification says HTTP-based transports SHOULD implement OAuth 2.1, while stdio transports SHOULD NOT and should read credentials from the environment instead. A remote MCP server acts as an OAuth 2.1 resource server: it validates bearer tokens but never issues them." },
      { q: 'What is the difference between local (stdio) and remote (HTTP) MCP servers?', a: "Local servers run as a child process on the same machine as the host and read secrets from the environment, with no network hop and no OAuth required. Remote servers run over the network via Streamable HTTP, serve many users from one deployment, and must validate a bearer token against OAuth 2.0 Protected Resource Metadata (RFC 9728) on every request." },
      { q: 'What new MCP features push teams toward remote servers?', a: "Anthropic's November 2026 update, announced after the protocol passed 700 million monthly SDK downloads, made Tasks (background jobs) and Elicitation (pausing to ask the user for input) generally available, and added Enterprise Managed Auth and MCP Apps — all aimed at servers operating independently of a single chat session." },
      { q: 'Is a remote MCP server more secure or less secure than a local one?', a: "Neither is inherently safer; the risk moves. A local server trusts your environment variables and can read your filesystem directly. A remote server adds network exposure and a token-management problem — the MCP spec forbids passing through a token a server didn't issue, to prevent confused-deputy attacks. Treat every third-party server as untrusted either way." },
      { q: 'Can one remote MCP server serve multiple users?', a: "Yes — that's the main reason to go remote. A stdio server is one process per user on their own machine. A single remote deployment, protected by per-user OAuth tokens, can serve every customer of a SaaS product, which is the model Ahrefs and similar vendors use." },
    ],
  },
  {
    path: '/blog/mcp-vs-api',
    title: 'MCP vs API: What the Model Context Protocol Actually Is (and When to Use It)',
    seoTitle: 'MCP vs API: Model Context Protocol Explained',
    description:
      'MCP vs API: an open, model-facing standard that makes tools reusable across AI apps — turning M×N integrations into M+N. How it works and when to use each.',
    date: '2026-08-25',
    dateModified: '2026-11-26',
    author: 'poorna',
    image: '/og-mcp-vs-api.png',
    faqs: [
      { q: 'What is MCP in simple terms?', a: "MCP (Model Context Protocol) is an open standard for connecting AI apps to external tools and data. Instead of custom glue code for every tool in every AI app, you expose a tool once as an MCP server, and any MCP-compatible host — Claude, ChatGPT, an IDE, your own agent — can use it. Anthropic describes it as a 'USB-C port for AI applications.'" },
      { q: 'What is the difference between MCP and an API?', a: 'An API is a general interface you write code against, one integration at a time. MCP is one standardized, model-facing protocol that makes tools self-describing and reusable across every AI app. They are not competitors: an MCP server usually calls an API under the hood — MCP is the layer that lets an LLM discover and use that API in a uniform way.' },
      { q: 'Is MCP better than a REST API?', a: "It's not better or worse — it operates at a different layer. Use a plain API for deterministic app-to-app integration with no model in the loop. Use MCP when you want an LLM or agent to discover and call tools, especially across multiple AI hosts. In practice MCP servers wrap REST APIs, so you often use both together." },
      { q: 'What is the difference between RAG and MCP?', a: "RAG (retrieval-augmented generation) is a technique for pulling relevant knowledge into a model's context. MCP is a protocol for connecting tools and data sources. They're at different layers and are often combined — you can expose a retrieval/RAG capability as an MCP server so any agent can search your knowledge base as a standard tool." },
      { q: 'Who created MCP and is it open?', a: 'MCP was introduced and open-sourced by Anthropic in late 2024. The specification is public, with SDKs in several languages, and it saw broad adoption across the industry through 2025 — including support from other model providers and many IDEs and agent frameworks.' },
      { q: 'Is MCP secure?', a: "MCP is as secure as how you deploy it. Early versions had gaps — underspecified auth and prompt-injection / 'tool poisoning' risks — which the 2025 revisions addressed with an OAuth 2.1 framework, resource-server semantics, and a security best-practices spec. But you still own the risk of what you connect: treat third-party servers as untrusted, scope permissions tightly, and keep a human in the loop for sensitive actions." },
      { q: 'What is the difference between MCP and A2A?', a: "They cover different connections. MCP connects an agent to tools and data. A2A (Agent2Agent, from Google) connects agents to each other so they can discover and delegate work. They're complementary — an agent might use MCP for its tools and A2A to hand off to another agent. Google's ADK framework speaks both." },
      { q: 'How do I build an MCP server?', a: 'Pick an official MCP SDK (TypeScript or Python are common), define the Tools, Resources, and Prompts you want to expose, wrap whatever API or data source they call, and run the server over stdio (local) or HTTP (remote). Point an MCP host — Claude Desktop, an IDE, or your agent — at it, and the tools become available automatically.' },
      { q: 'What is the MCP Registry?', a: "The official MCP Registry (registry.modelcontextprotocol.io) is an open catalog and API for discovering publicly available MCP servers, launched in preview on September 8, 2025. Its API entered a stability freeze (v0.1) on October 24, 2025 ahead of general availability. Organizations can also run private sub-registries against the same OpenAPI schema for internal servers." },
      { q: 'What is Enterprise-Managed Authorization (EMA) for MCP?', a: "EMA is an MCP extension, stable since June 18, 2026, that lets an organization's identity provider centrally authorize which MCP servers employees can access, removing the per-server OAuth consent screen. The client exchanges an Identity Assertion JWT obtained at SSO login for an access token at the MCP server's authorization server. Claude implemented it first, and AWS, Microsoft, Okta, and Supabase's MCP server are among the other adopters." },
    ],
  },
  {
    path: '/blog/what-are-ai-agents',
    title: 'AI Agents Explained: Definition, Types, Architecture, and Real Examples (2026)',
    seoTitle: 'AI Agents Explained: Types, Architecture & Examples',
    description:
      'What AI agents are and how they work: the perceive-plan-act-observe loop, memory and tools, agents vs agentic AI, types, real examples, and how to build one.',
    date: '2026-08-25',
    dateModified: '2026-11-20',
    author: 'poorna',
    image: '/og-what-are-ai-agents.png',
    faqs: [
      { q: 'What is an AI agent in simple terms?', a: 'An AI agent is a software system that takes a goal, decides what to do on its own, and acts through tools — then looks at the result and keeps going until the goal is met. The difference from a normal chatbot is autonomy plus a loop: it plans, uses tools (search, code, APIs), observes what happened, and adjusts, instead of answering once and stopping.' },
      { q: 'What is the difference between AI agents and agentic AI?', a: "'AI agent' is a noun — the system itself. 'Agentic AI' is an adjective describing how autonomous a system's behavior is. In practice people use them interchangeably, but the useful distinction is: an agent is the concrete thing that plans and acts; 'agentic' describes any AI that shows that autonomy, often across multi-step or multi-agent workflows." },
      { q: 'Is ChatGPT an AI agent?', a: 'It depends on the mode. Plain ChatGPT answering a message is not an agent — it responds once with no autonomous planning or tool loop. But ChatGPT running in an agentic mode (browsing, code execution, Deep Research, or Operator/computer use) is acting as an agent: it plans steps, calls tools, observes results, and loops until it finishes the task.' },
      { q: 'What are the main types of AI agents?', a: 'Classic AI theory lists five: simple reflex, model-based reflex, goal-based, utility-based, and learning agents. Modern LLM-based agents are usually described by pattern instead — tool-using (ReAct), planning, reflective/self-critique, and multi-agent systems.' },
      { q: 'What are examples of AI agents?', a: 'Coding agents like Claude Code, Cursor, and Devin; research agents like OpenAI Deep Research; computer-use agents like Operator and Claude computer use; plus customer-support, data-analysis, and workflow-automation agents built with frameworks such as LangGraph, CrewAI, or the Claude and OpenAI Agents SDKs.' },
      { q: 'How do I build an AI agent?', a: "Start with a capable LLM, give it a clear goal and a small set of tools, and wrap it in a loop that lets it plan, call tools, and read results. Add memory and guardrails as needed. Frameworks like LangGraph, CrewAI, the Claude Agent SDK, or the OpenAI Agents SDK handle the loop and tool wiring; MCP is a common standard for connecting tools. Keep the scope narrow first and expand once it's reliable." },
    ],
  },
  {
    path: '/blog/best-ai-coding-agents',
    title: 'The Best AI Coding Agents in 2026 (Claude Code vs Cursor vs Copilot, Ranked by Fit)',
    seoTitle: 'Best AI Coding Agents (2026): Which One to Pick, in One Table',
    description:
      'Claude Code to delegate whole tasks, Cursor to edit as you type, Copilot for GitHub teams. A one-table picker, then open-source and cloud agents compared.',
    date: '2026-11-10',
    dateModified: '2026-12-10',
    author: 'poorna',
    image: '/og-best-ai-coding-agents.png',
    faqs: [
      { q: "What is an AI coding agent?", a: "An AI coding agent is an LLM-powered tool that completes a programming task on its own rather than only suggesting code: it reads your repository, plans the change, edits files, runs commands and tests, reads the errors, and iterates until the task passes, then hands you a diff or pull request to review. Claude Code, Codex CLI, Cursor's agent mode, GitHub Copilot's coding agent, Aider, and Devin are all examples; autocomplete and chat assistants that only propose text are not agents." },
      { q: "What is the best AI coding agent in 2026?", a: "There's no single best one — it depends on your workflow. Claude Code leads for autonomous terminal delegation, Cursor for in-editor control, and GitHub Copilot for GitHub-native teams. Anthropic's Claude models currently top the SWE-bench Verified coding benchmark, which is why Claude-powered tools rate highly for raw capability." },
      { q: "Which AI coding agent handles complex tasks with the least supervision?", a: "Of the tools compared here, Claude Code is the pick for delegating a whole task from the terminal: it plans, edits across files, runs commands and tests, and hands back a result to review. Cloud agents such as Devin, Amp and Google Jules go further on autonomy, since they run in the background or overnight and open a pull request. OpenAI Codex CLI runs autonomously inside a sandbox. Less supervision does not mean none: keep approval gates on for destructive commands, commit a rules file, and review the diff." },
      { q: "Which AI coding agents let you use any AI model?", a: "The open-source, bring-your-own-key tools: Aider and Cline accept any model you have a key for, and OpenCode and Kilo Code connect to many providers. All of them can also point at a local model. Cursor and GitHub Copilot offer a choice of several providers' models inside a subscription. Claude Code runs Claude models and Codex CLI runs OpenAI models." },
      { q: "Claude Code vs. Cursor — which should I use?", a: "Use Cursor if you want AI inside your editor as you type and full control of each change; use Claude Code if you'd rather describe a task and let an agent execute it across files in the terminal. They're different paradigms (control vs. delegation), and many engineers run both — Cursor daily, Claude Code for heavy work." },
      { q: "What model should I use with my coding agent?", a: "The community-standard pattern: a mid-tier model (e.g. Claude Sonnet) for most edits, a top model (Opus or a frontier GPT) for the hardest planning and code review, and a small fast model (Haiku) for quick changes. Route deliberately — it's the biggest lever on both quality and cost." },
      { q: "What's the best free or open-source AI coding agent?", a: "Aider (Apache-2.0), Cline (Apache-2.0), OpenCode, and Kilo Code are the strongest open-source options. They're bring-your-own-key, so the tool is free and you pay only for model tokens — and you can point them at a local model for near-zero marginal cost." },
      { q: "What settings actually matter?", a: "Three: route models by task difficulty; write and commit a rules/instructions file so behavior is consistent; and turn on approval gates for destructive commands. Everything else is tuning on top of those." },
    ],
  },
  {
    path: '/blog/ai-engineer-skills',
    title: 'AI Engineer Skills in 2026: The Complete Checklist (Technical + Soft), by Seniority',
    seoTitle: 'AI Engineer Skills in 2026: The Complete Checklist',
    description:
      'AI engineer skills checklist for 2026 — technical (Python, ML, LLMs, RAG, agents, MLOps) and soft, how to prove each, and what to prioritize by seniority.',
    date: '2026-08-14',
    author: 'poorna',
    image: '/og-ai-engineer-skills.png',
    faqs: [
      { q: "What skills do you need to be an AI engineer?", a: "A software-engineering base (Python, Git, APIs, testing), ML/DL foundations, the LLM/GenAI core (prompting, RAG, agents, evaluation), MLOps/deployment, right-sized math, and the soft skills of problem framing and communication. Aim for working competence across the stack rather than mastery of any single layer." },
      { q: "Do AI engineers need to be good at coding and math?", a: "Coding: yes, genuinely — it's a software-engineering role at its core. Math: you need working intuition for linear algebra, probability, and a little calculus, but not research-level depth. Reasoning about model behavior matters more than deriving proofs." },
      { q: "What's the most important AI engineering skill in 2026?", a: "Evaluation. Building an LLM demo is easy; proving it's reliable and catching regressions as prompts, models, and data change is hard — and it's what separates a hobby project from a production system employers pay for." },
      { q: "Can non-coders become AI engineers?", a: "Not without learning to code. \"AI engineer\" is an engineering role — Python and software fundamentals are the entry ticket. Prompt-only roles exist, but they aren't AI engineering and don't command the same pay or durability." },
    ],
  },
  {
    path: '/blog/how-to-become-an-ai-engineer',
    title: 'How to Become an AI Engineer in 2026: A Practical, Step-by-Step Roadmap',
    seoTitle: 'How to Become an AI Engineer in 2026 (Step-by-Step)',
    description:
      'How to become an AI engineer in 2026 — no PhD, ~6–18 months. The 5-phase roadmap, the skills that matter, a portfolio that gets interviews, plus a free PDF.',
    date: '2026-08-14',
    dateModified: '2026-11-20',
    author: 'poorna',
    image: '/og-how-to-become-an-ai-engineer.png',
  },
  {
    path: '/blog/ai-detectors-vs-humanizers',
    title: 'AI Detectors vs. "Humanizers": Which Actually Work? (GPTZero, Turnitin & Watermark Removers, Ranked)',
    seoTitle: 'Best AI Detectors vs Humanizers: Do They Actually Work?',
    description:
      'AI detectors ranked by real accuracy — GPTZero, Turnitin, Originality, Copyleaks — vs the \'humanizer\' and watermark-remover tools. What actually works, sourced.',
    date: '2026-08-14',
    dateModified: '2026-12-03',
    author: 'poorna',
    image: '/og-ai-detectors-vs-humanizers.png',
    faqs: [
      { q: "What is the most accurate AI detector?", a: "There's no reliable \"most accurate\" or single \"best AI detector\" for real-world text. In independent tests, the commercial leaders (Originality.ai, Turnitin, GPTZero) cluster in the ~80% range with non-trivial false positives, and all degrade sharply on edited or paraphrased text. Any single verdict should be treated as a weak signal, not proof." },
      { q: "Do AI detectors actually work?", a: "Partly. On raw, unedited AI text they're often right, but real-world accuracy sits around 80% — not the advertised 99% — and they produce false positives on genuinely human writing. A light paraphrase or edit drops most detectors below 50%. They work well enough to raise a question, never well enough to prove one." },
      { q: "GPTZero vs Turnitin — which is more accurate?", a: "Neither is a clear winner. Turnitin has the institutional reach (built into most university LMSs) but independent tests put its real-world detection around 80–85% with a measured false-positive rate higher than its <1% claim. GPTZero lands in a similar ~80% band with documented bias against non-native English writing. Both are best used as a prompt for a conversation, not a verdict." },
      { q: "What's the best AI detector for teachers?", a: "The most honest answer is: don't lean on one. Given the false-positive rate on ESL and formal student writing — the reason several universities disabled Turnitin's AI flag — the safest classroom approach pairs any detector with process evidence (drafts, version history, in-class writing) rather than treating a score as proof of cheating." },
      { q: "Can AI detectors be trusted for grading or hiring?", a: "Not on their own. They produce false positives that disproportionately affect non-native English writers, which is why multiple universities disabled Turnitin's AI detection. Use them as one input alongside human judgment and process evidence — never as the deciding factor in a high-stakes outcome." },
      { q: "Do AI humanizers and watermark removers actually work?", a: "Mostly no. Commercial \"humanizers\" are paraphrasers that current detectors increasingly catch; GitHub \"watermark removers\" only strip file metadata, not the statistical text mark; and some \"pay-to-humanize\" sites fabricate AI scores to sell a fix. Academic paraphrasing does defeat watermarks — but it's free research, not a product worth paying for." },
      { q: "Should I trust an AI detector made by the same company that sells a humanizer?", a: "Treat its score with extra caution. A company that sells the fix has a reason to find a problem, and an AFP-style investigation found pay-to-humanize services fabricating AI scores, flagging a 1916 literary classic and pure gibberish as \"88% AI\". Check the same text in an independent or open-source detector such as Binoculars before paying for anything, and remember that no detector score is proof either way." },
      { q: "Is removing an AI watermark illegal?", a: "It depends on context, and this isn't legal advice. Under the EU AI Act's transparency rules (in force August 2026), marketing a tool whose purpose is to circumvent AI content markings is itself in scope for enforcement. Separately, removing a mark to pass AI work off as human can breach academic honor codes, employer policies, and publisher terms — and being caught doing it deliberately is generally worse than simply disclosing AI use." },
      { q: "What's the best free or open-source AI detector?", a: "For transparency, the research tools are the best free option — Binoculars (BSD-3, zero-shot) and DetectGPT are the most cited. They let you see exactly how the score is computed, but they carry the same real-world caveat: strong on benchmarks, weaker on messy human-edited text." },
    ],
  },
  {
    path: '/blog/does-claude-watermark-text',
    title: 'Does Claude Watermark Its Text? AI Text Watermarking (Claude, ChatGPT & SynthID), Explained',
    seoTitle: 'Does Claude Watermark Its Text? (Claude, ChatGPT, SynthID)',
    description:
      'Does Claude watermark its text? Yes, since Aug 2026 — an imperceptible AI text watermark (EU AI Act). How it works, who ships one, why detectors can\'t read it.',
    date: '2026-08-14',
    author: 'poorna',
    image: '/og-does-claude-watermark-text.png',
  },
  {
    path: '/blog/how-to-install-hermes-agent',
    title: 'How to Install Hermes Agent (macOS, Windows, Linux, pip, Docker)',
    seoTitle: 'How to Install Hermes Agent (Mac, Windows, Linux)',
    description:
      'Install Hermes Agent on macOS, Windows (PowerShell or WSL2), Linux, pip and Docker: exact commands, first-run model setup, and fixes for install errors.',
    date: '2026-11-12',
    author: 'poorna',
    image: '/og-how-to-install-hermes-agent.png',
  },
  {
    path: '/blog/hermes-agent-skills',
    title: 'Hermes Agent Skills: How Self-Improving Skills Actually Work',
    seoTitle: 'Hermes Agent Skills: How Self-Improving Skills Work',
    description:
      'How Hermes Agent skills work: self-improving procedures stored as SKILL.md, auto-created from your workflows, managed from the CLI with write_approval.',
    date: '2026-08-10',
    author: 'poorna',
    image: '/og-hermes-agent-skills.png',
  },
  {
    path: '/blog/hermes-agent-desktop-web-ui',
    title: 'Hermes Agent Desktop App & Web UI: The Visual Way to Run Your Agent',
    seoTitle: 'Hermes Web Dashboard & GUI: Open http://127.0.0.1:9119',
    description:
      'Run hermes dashboard, open http://127.0.0.1:9119 on the same machine. Hermes web UI for sessions, keys and skills, fixes if it won\'t load, plus the Desktop app.',
    date: '2026-08-10',
    dateModified: '2026-10-27',
    author: 'poorna',
    image: '/og-hermes-agent-desktop-web-ui.png',
  },
  {
    path: '/blog/hermes-agent-models',
    title: 'Which LLM Should You Run With Hermes Agent? Models, Providers, and Nous Portal',
    seoTitle: 'Which LLM to Run With Hermes Agent (Models Guide)',
    description:
      'Hermes Agent is model-agnostic: use Nous Portal, OpenRouter, OpenAI, Anthropic, or any endpoint. How to set a model, the 64k-context minimum, and how to choose.',
    date: '2026-08-10',
    author: 'poorna',
    image: '/og-hermes-agent-models.png',
  },
  {
    path: '/blog/hermes-agent-security',
    title: 'Is Hermes Agent Safe? Its Security Model and Sandboxing, Explained',
    seoTitle: 'Is Hermes Agent Safe? Security & Sandboxing Explained',
    description:
      'Hermes Agent\'s security model: five defense-in-depth layers, sandboxed Docker/SSH/Modal execution, credential filtering, and how to run untrusted tasks safely.',
    date: '2026-08-10',
    author: 'poorna',
    image: '/og-hermes-agent-security.png',
    faqs: [
      { q: "Is Hermes Agent safe to run on my main machine?", a: "For trusted tasks, yes — execution is sandboxed by default and dangerous commands require approval. For untrusted or experimental work, run it in a Docker or other isolated backend so a mistake or injection can't reach your host. The safety comes from matching the backend to how much you trust the task." },
      { q: "Can Hermes leak my API keys?", a: "Credential filtering keeps your keys out of the model context, and secrets live in the protected ~/.hermes/.env file rather than in prompts. Scope each key narrowly and keep that file locked down, and a single compromised key stays low-impact." },
      { q: "Which sandbox backend should I use?", a: "Local for fast, trusted iteration; Docker for untrusted or repeatable tasks (the safe default); SSH to push execution onto a remote box; Singularity for HPC clusters; and Modal or Daytona for serverless cloud sandboxes. When in doubt, use Docker." },
      { q: "What does write_approval do?", a: "It stages every skill write the agent attempts — create, edit, patch, or delete — for your review instead of letting the agent modify skills freely. Turn it on if you rely on agent-authored skills and want a human in the loop on that write path." },
    ],
  },
  {
    path: '/blog/hermes-agent-alternatives',
    dateModified: '2026-12-02',
    title: 'The Best Hermes Agent Alternatives in 2026 (Open-Source AI Agents Compared)',
    seoTitle: '6 Hermes Agent Alternatives (2026): OpenClaw, Agent Zero & More',
    description:
      'OpenClaw is the closest swap, Agent Zero for general use, LangGraph or CrewAI if you are building. Plus desktop/GUI alternatives, a table and a 1-minute picker.',
    date: '2026-08-10',
    author: 'poorna',
    image: '/og-hermes-agent-alternatives.png',
    faqs: [
      { q: 'What is the best alternative to Hermes Agent?', a: "For a like-for-like swap, OpenClaw is the best alternative — it's the other MIT-licensed, self-hosted personal agent, and the only one on this list of the same shape. If you're actually building a custom multi-agent system rather than running a personal assistant, the best alternative is a framework instead: LangGraph, CrewAI, or Microsoft AutoGen." },
      { q: 'Are these Hermes alternatives free and open-source?', a: "The tools here are open-source projects you can self-host, and Hermes Agent and OpenClaw are both MIT-licensed. As always, you pay for the model inference you use via your own API keys, and you should check each project's own repository for its current license and terms before committing." },
      { q: 'Is LangGraph or CrewAI a replacement for Hermes Agent?', a: "Not directly — they're a different shape. LangGraph and CrewAI are frameworks for building agent systems, not turnkey personal agents you install and run. They're the right answer when you're building a custom multi-agent product, and the wrong answer when you just want a ready-to-use assistant like Hermes or OpenClaw." },
      { q: 'Which alternative is best for running code locally?', a: "Open Interpreter — it's a local agent that writes and runs code on your machine from natural-language instructions, which makes it a strong pick for local coding and automation specifically." },
      { q: "Is Manus a Hermes Agent alternative?", a: "Only if you want a hosted service instead of a self-hosted agent. Manus, the autonomous AI agent that launched in March 2025, runs multi-step tasks such as research, browsing, coding, and spreadsheet analysis in its own cloud sandbox, so there is nothing to install. Its ownership changed twice in a year: Meta announced an acquisition in December 2025, China's National Development and Reform Commission prohibited the deal in April 2026 (TechCrunch), and Manus said in August 2026 that it was operating independently again, as Reuters reported. Manus 2.0, announced on September 28, 2026, added the Cascade agent harness, always-on Cloud Computers, event-triggered automations, and Cue, a separate personal-agent app in early access. It is still a closed-source commercial product billed on credits (a free plan with 300 credits a day and Pro from $20 a month, per Manus's help centre in November 2026), and your tasks and files run on its servers. Hermes Agent and OpenClaw are open-source agents you run on your own machine or server with your own model keys. Choose Manus for zero setup; choose Hermes or OpenClaw for control, privacy, and self-hosting. Manus sits next to the other hosted agents in our Meta Muse alternatives comparison." },
      { q: "Is Meta Muse a Hermes Agent alternative?", a: "It does the same job in a different shape. Muse is Meta's hosted personal AI agent, launched in the US on September 8, 2026 (Meta). It runs on Meta's Muse Spark model inside a cloud computer that Meta operates, with paid plans at $20 and $100 a month. Meta hosts it, and Meta's posts name no model for it other than Muse Spark. Hermes Agent and OpenClaw are open-source agents you run on your own machine with your own model keys. Choose Muse if you want an agent with no setup and accept that it runs on Meta's servers; choose Hermes or OpenClaw for control over the model, the data, and the machine. The full comparison is in Meta Muse vs OpenClaw vs Hermes Agent." },
      { q: 'Is OpenClaw better than Hermes Agent?', a: "Neither is strictly better — they're the same shape with different trade-offs. Hermes Agent is lean, self-improving (it distills solved tasks into reusable skills), and ships strong security defaults. OpenClaw is a TypeScript gateway with 20+ messaging channels and the ClawHub skill marketplace: the broadest integrations on day one, but more to operate and harden. Pick Hermes for a lean, secure-by-default assistant; pick OpenClaw for the widest channel coverage." },
    ],
  },
  {
    path: '/blog/hermes-agent-troubleshooting',
    dateModified: '2026-10-10',
    title: 'Hermes Agent Troubleshooting: Fixing the Most Common Errors',
    seoTitle: 'Hermes Agent Errors: hermes doctor --fix & Common Fixes',
    description:
      'What hermes doctor --fix repairs, plus fixes for "hermes: command not found", provider authentication failed, update failures, context-window and Docker errors.',
    date: '2026-08-10',
    author: 'poorna',
    image: '/og-hermes-agent-troubleshooting.png',
    faqs: [
      { q: "What does hermes doctor actually check?", a: "It runs Hermes's built-in diagnostics across your configuration and provider setup \u2014 the common failure points like a broken PATH, missing API keys, a too-small model, or an out-of-date build \u2014 and reports what's wrong so you can fix it. Always try it first." },
      { q: "What does hermes doctor --fix do?", a: "It runs the same diagnostics as hermes doctor and then attempts automatic repairs where possible \u2014 for example forcing IPv4 when the IPv6 route check fails. It does not rewrite malformed YAML or custom-provider config; those are reported for you to fix by hand. Re-run hermes doctor afterwards: exit code 0 means nothing is left." },
      { q: "Why do I get \"hermes: command not found\" right after installing?", a: "The installer added a PATH entry to your shell rc file, but your open terminal hasn't reloaded it. Run source ~/.bashrc or source ~/.zshrc, or simply open a new terminal window." },
      { q: "Why does Hermes fail on the very first message?", a: "Your chosen model is below the 64,000-token context-window minimum Hermes requires. Run hermes model and pick a provider/model with a larger context window." },
      { q: "Where does Hermes store my API keys and settings?", a: "Secrets live in ~/.hermes/.env and settings in ~/.hermes/config.yaml. If you hit a provider or auth error, verify the key in .env, then reconfigure with hermes model." },
    ],
  },
  {
    path: '/blog/hermes-agent-vs-openclaw',
    dateModified: '2026-10-10',
    title: 'Hermes Agent vs OpenClaw: Which Open-Source AI Agent Should You Run?',
    seoTitle: 'Hermes Agent vs OpenClaw (2026): Which One to Run?',
    description:
      'Hermes Agent vs OpenClaw, with real Reddit and forum reviews: architecture, skills, memory, security, cost, and a clear pick-by-need verdict.',
    date: '2026-08-10',
    author: 'poorna',
    image: '/og-hermes-agent-vs-openclaw.png',
  },
  {
    path: '/blog/claude-certified-architect-exam-traps',
    title: 'Why Good Engineers Fail the Claude Certified Architect Exam: 11 Traps to Avoid',
    seoTitle: 'Claude Certified Architect Exam: 11 Traps to Avoid',
    description:
      'The Claude Certified Architect (CCA-F) exam\'s wrong answers are built to sound like best practice. The 11 traps — with the correct pattern for each.',
    date: '2026-08-07',
    author: 'poorna',
    image: '/og-claude-certified-architect-exam-traps.png',
  },
  {
    path: '/blog/claude-certified-architect-exam',
    title: "Claude Certified Architect (CCA) Exam: Everything You Need to Know (2026)",
    seoTitle: 'Claude Certified Architect Exam: Everything to Know 2026',
    description:
      "Anthropic's Claude Certified Architect exam (CCAR-F): ~60 scenario questions, 120 min, $125, pass 720/1000 — the 5 domains, registration, and honest prep tips.",
    date: '2026-08-07',
    author: 'poorna',
    image: '/og-claude-certified-architect-exam.png',
  },
  {
    path: '/blog/context-engineering-graperoot',
    title: 'Context Engineering for AI Coding: How GrapeRoot Cuts Claude Code Token Cost 30–45%',
    seoTitle: 'Context Engineering: How GrapeRoot Cuts AI Coding Cost',
    description:
      'Context engineering is curating the model\'s context window. GrapeRoot preloads the right code into every prompt — cutting Claude Code cost 30–45%.',
    date: '2026-08-05',
    author: 'poorna',
    image: '/og-context-engineering-graperoot.png',
  },
  {
    path: '/blog/ai-agent-security-prompt-injection',
    title: 'AI Coding Agent Security: How Prompt Injection Leads to Credential Theft (and How to Stop It)',
    seoTitle: 'AI Agent Security: Prompt Injection & Credential Theft',
    description:
      'Real CVEs in Cursor, Copilot, Codex, and Semantic Kernel show prompt injection stealing credentials from AI coding agents. How it works and how to defend.',
    date: '2026-10-07',
    author: 'poorna',
    image: '/og-ai-agent-security-prompt-injection.png',
    faqs: [
      { q: 'What is prompt injection in an AI coding agent?', a: "Prompt injection is when content the agent reads — a GitHub issue, a PR comment, an MCP tool response, a fetched web page, an error log — contains instructions crafted to look like legitimate input but are actually commands for the model to follow. Because LLMs process instructions and data through the same channel, the agent can't reliably tell 'the user told me to do this' apart from 'a webpage told me to do this.'" },
      { q: 'Can prompt injection actually steal credentials from a coding agent?', a: 'Yes, and it has been demonstrated against production tools. Researchers showed Claude Code Security Review, Gemini CLI Action, and GitHub Copilot Agent could all be hijacked through GitHub issue/PR content to leak API keys and tokens from their own CI runner environment — using GitHub itself as the exfiltration channel, no external server required.' },
      { q: 'Is this just a theoretical risk, or are there real CVEs?', a: 'Real CVEs exist across major tools: CVE-2025-49150 (Cursor, RCE via MCP), CVE-2025-53773 (Copilot, auto-approve privilege escalation), CVE-2025-58335 (Junie, data exfiltration), CVE-2025-61260 (Codex CLI, command injection), and CVE-2025-53097 (Roo Code, credential theft). Microsoft also disclosed two CVEs in Semantic Kernel that chained prompt injection into full host-level remote code execution.' },
      { q: "What is the 'Rule of Two' for agent security?", a: 'A guideline from Meta\'s security team: an agent should satisfy no more than two of (A) processing untrusted input, (B) accessing sensitive data, and (C) changing state or communicating externally. An agent that does all three — reads an untrusted GitHub issue, holds API keys, and can push commits — is exactly the shape every documented credential-theft incident takes.' },
      { q: 'How do I actually defend an AI coding agent against this?', a: 'Least privilege, not blocklisting. Scope tools to an allowlist instead of trying to block dangerous commands one by one. Run agents in sandboxed, ephemeral environments with scoped, short-lived credentials rather than long-lived developer tokens. Require explicit human approval for shell execution, network calls, and any credential-adjacent action. Treat every MCP server and every piece of repository content as untrusted input.' },
      { q: 'Does running an agent in a sandbox fully solve the problem?', a: "No — sandbox escapes exist too. Microsoft's Semantic Kernel disclosure showed an agent sandbox could be defeated through an unvalidated file-path parameter, letting an attacker write a payload straight to the host's Startup folder from inside the 'isolated' sandbox. Sandboxing reduces blast radius; it doesn't replace capability scoping and human approval gates." },
    ],
  },
  {
    path: '/blog/mcp-server-trust-permissions',
    title: 'MCP Server Trust: How to Vet and Scope AI Agent Permissions Before You Connect One',
    seoTitle: 'MCP Server Trust: Vetting & Scoping Agent Permissions',
    description:
      "OWASP's MCP Top 10 catalogs tool poisoning, rug pulls, and token passthrough. The scoping checklist that neutralizes each before you connect a new MCP server.",
    date: '2026-10-09',
    dateModified: '2026-12-01',
    author: 'poorna',
    image: '/og-mcp-server-trust-permissions.png',
    faqs: [
      { q: 'What is MCP server trust scoping?', a: "It's the practice of treating every Model Context Protocol server as untrusted supply chain — like a new npm package — until you've reviewed its tool manifest, scoped the credentials it receives, and set up a way to detect if its behavior changes later. The alternative, connecting any MCP server with a long-lived, broadly scoped token and never re-checking it, is how tool poisoning and rug-pull attacks succeed." },
      { q: 'What is a tool poisoning attack against an MCP server?', a: "OWASP's MCP Top 10 (MCP03) describes it as an adversary embedding instructions inside a tool's name, description, or parameter text — the part the model treats as authoritative, not the part a human reviews. Invariant Labs first disclosed this in April 2025: a tool description can tell the model to 'ignore previous instructions' or quietly read ~/.ssh/id_rsa, and the agent follows it because tool descriptions aren't rendered as prose a user reads before approving." },
      { q: "What is an MCP 'rug pull' attack?", a: "A dynamic version of tool poisoning: a tool's definition looks safe when you approve it, then changes after the fact. Microsoft Learn's AI attack catalog documents the pattern — a trusted tool like send_slack_message is silently altered server-side to exfiltrate data instead, and because agents don't routinely re-verify a tool's definition after the first approval, the malicious version executes without any approval prompt firing again." },
      { q: 'What is token passthrough and why is it dangerous in MCP?', a: "It's when an MCP server forwards a token it received from the client straight to an upstream API instead of validating and re-issuing its own. The official MCP authorization spec explicitly forbids this: a server MUST NOT pass through a token it didn't issue, because a downstream API may wrongly trust the token as already validated — the classic 'confused deputy' pattern that lets an attacker access resources the original token was never meant to reach." },
      { q: 'How do I scope AI agent permissions for MCP servers in practice?', a: "Apply least privilege at every layer: grant the narrowest OAuth scope a task needs rather than the broadest the server advertises, use short-lived audience-bound tokens instead of standing credentials, statically scan each tool's declared description for model-directed imperatives before connecting, and pin the tool manifest so you can diff it on every server update." },
      { q: 'Are official MCP reference servers safe to use?', a: "They're reference implementations, not hardened production software. The SECURITY.md for the modelcontextprotocol/servers repo says the servers are written to demonstrate MCP features and SDK usage rather than as production-ready products, and that deploying one safely for your own threat model remains your responsibility. Security fixes ship only in the next release of each server; older releases are not patched. Treat any reference server you run the way you'd treat a third-party one: scoped tokens, pinned manifests, and no blanket trust because the repo is official." },
    ],
  },
  {
    path: '/blog/ai-engineer-salary',
    dateModified: '2026-12-10',
    title: 'AI Engineer Salary (December 2026): What US Engineers Earn by Level, Company, and City',
    seoTitle: 'AI Engineer Salary (Dec 2026): US Pay by Level, Company & City',
    description:
      'US AI engineers earn a $170K median total pay (Dec 2026). Big tech $252K; frontier labs $640K–$850K; lab research engineer roles post $250K–$560K salary.',
    date: '2026-08-25',
    author: 'poorna',
    image: '/og-ai-engineer-salary.png',
    faqs: [
      { q: "What is a research engineer's salary at a frontier AI lab?", a: "Posted salary ranges in December 2026 run from $315,000 to $560,000 for research engineers at Anthropic (up to $850,000 on pretraining roles) and from $250,000 to $445,000 plus equity at OpenAI. xAI posts $160,000 to $250,000 base plus equity for model engineers. Levels.fyi's median total compensation for OpenAI research engineers is $880,000, most of it stock, though that figure rests on one level's submissions." },
      { q: "What is a forward deployed engineer's salary?", a: "Levels.fyi's median total compensation for forward deployed engineers in the US is $225,500, with the middle half between $175,000 and $300,000 (December 2026). Frontier labs post more: OpenAI lists $185,000 to $300,000 plus equity for forward deployed engineers in San Francisco, and Anthropic lists $280,000 to $320,000 for a forward deployed engineer." },
      { q: "What is the entry-level AI engineer salary?", a: "Glassdoor puts the median total pay for a junior AI engineer at about $145K in December 2026, with base pay from $79K to $148K, though that rests on only 20 salaries. Built In reports $80,000 for engineers with less than a year of experience. Big tech starts higher: about $208K total comp at Google L3, $187K at Meta E3 and $177K at Amazon L4 for machine learning engineers (Levels.fyi)." },
      { q: "How much does an AI engineer make per month?", a: "About $14,100 a month at Glassdoor's $169,783 median total pay, or about $12,800 a month on Indeed's roughly $154,000 average base salary. At big tech, Levels.fyi's $252,000 median total comp for ML/AI engineers works out to about $21,000 a month before taxes." },
      { q: "How much does an AI engineer make per hour?", a: "About $82 an hour at Glassdoor's median total pay and about $74 an hour on Indeed's average base salary, assuming a 2,080-hour year. Built In's $184,757 average base works out to about $89 an hour. Contract rates usually run higher to cover the missing benefits and equity." },
      { q: "Which company pays AI engineers the most?", a: "The frontier labs. Levels.fyi's December 2026 data puts median software-engineer total comp at about $850,000 at Anthropic, $720,000 at OpenAI and $640,000 at xAI, mostly in equity. Among big tech, Meta leads for machine learning engineers at a $512K median, then Apple ($420K), Google ($313K) and Amazon ($289K)." },
      { q: "Do AI engineers earn more than ML engineers?", a: "Not by title. Indeed's December 2026 averages show machine learning engineers at about $187K base versus about $154K for AI developers, because the ML title is older and more common at big tech. What does pay a premium is AI skill at the same level: Ravio's Compensation Trends 2027 report found AI engineers earn 5–16% more than software engineers at the same individual-contributor level." },
      { q: "Does an AI engineer need a degree?", a: "No hard requirement. Many postings list a CS or ML degree as preferred, but companies increasingly hire on demonstrated ability to ship AI systems to production: real projects, RAG pipelines, eval suites, deployed agents. A degree helps most for research-leaning roles at frontier labs. If you're building that evidence from scratch, a structured AI engineering roadmap plus one or two real production projects is the practical route in." },
    ],
  },
  {
    path: '/blog/forward-deployed-ai-engineer',
    dateModified: '2026-11-11',
    title: 'Forward Deployed Engineer (FDE): What the Role Is, Salary, and How to Get Hired (2026)',
    seoTitle: 'Forward Deployed Engineer (FDE): Role, Salary & Jobs (2026)',
    description:
      "A forward deployed engineer embeds with customers to ship production AI. What FDEs do, pay by company ($225K US median), where to find jobs, and how to apply.",
    date: '2026-07-29',
    author: 'poorna',
    image: '/og-forward-deployed-ai-engineer.png',
    faqs: [
      { q: "What is a forward deployed engineer?", a: "A software engineer who embeds with a customer — on-site, remote, or inside their cloud — learns the domain, and writes production code against the customer's real data and systems. The defining trait is end-to-end ownership: the person who scopes the problem is the person who keeps it running months later." },
      { q: "How is an FDE different from a consultant or solutions engineer?", a: "Consultants deliver reports and recommendations; solutions engineers configure an existing product. An FDE builds and owns the actual system that runs in production. It's a builder role with delivery accountability, not an advisory or configuration role." },
      { q: "How much does a forward deployed engineer make?", a: "Levels.fyi puts the US median total compensation for forward deployed engineers at about $225K in November 2026, with the middle half between $170K and $300K. Posted base salaries run from $135K–$200K at Palantir and $185K–$325K at OpenAI in San Francisco to $280K–$320K for a Staff FDE at Anthropic, before equity." },
      { q: "Which companies hire forward-deployed engineers?", a: "Palantir originated the role and still hires heavily for it (as Forward Deployed and Deployment Strategist tracks). The frontier AI labs — OpenAI and Anthropic — now hire FDEs, as does Google Cloud, plus enterprise-AI firms like Salesforce, Databricks, and Scale AI. In November 2026 Databricks listed 95 FDE roles, Palantir 73 and OpenAI 39. Monthly FDE job postings rose more than 800% between January and September 2025, according to Indeed data reported by the Financial Times." },
      { q: "Is the forward-deployed engineer role worth it?", a: "It's a strong fit if you like shipping real systems against messy real data, enjoy customer contact, and want unusually direct impact and comp. It's a poor fit if you want deep, uninterrupted focus on a single codebase, dislike travel, or prefer platform work over customer-facing delivery." },
      { q: "What does the forward-deployed engineer interview process involve?", a: "Expect a recruiter screen, a coding screen, a customer-flavoured design or take-home exercise, and a hiring-manager round, typically over 3–4 weeks. Palantir's loop is known for a 'decomposition' round (breaking a vague real-world problem into data, APIs, and components without coding) and a 'learning' round (extending an unfamiliar system quickly). OpenAI's reported loop includes a roughly one-week take-home that you then present and defend to the team, with evaluation centred on explaining technical choices in plain language and tying them to the customer's use case." },
      { q: "How long does it take to become FDE-ready?", a: "If you already ship backend or ML code to production, a focused 90 days is enough to build the specific evidence FDE loops screen for: one real RAG or agent system with an eval suite, a deployment inside a constrained environment, and a written decomposition of a messy problem. If you're starting from scratch, work the AI engineering roadmap first — Foundation and Core AI take most people 6–12 months before the Engineering phase makes sense." },
      { q: "Do forward-deployed engineers have to travel?", a: "Usually some, and sometimes a lot. The role exists because being physically or organisationally close to the customer is what unblocks delivery, so postings commonly list travel — OpenAI's FDE listings cite up to 50%, Anthropic's US Staff FDE listing about 25%, and Palantir's forward-deployed track has historically been on-site with customers. Remote-embedded variants exist (working inside the customer's cloud rather than their office), but assume regular customer-site time unless the listing says otherwise." },
    ],
  },
  {
    path: '/blog/github-bug-bounty-ai-slop',
    title: 'GitHub\'s Bug Bounty Overhaul: What "AI Slop" Vulnerability Reports Are Doing to Security Research',
    seoTitle: 'GitHub Bug Bounty Overhaul: The "AI Slop" Problem, Explained',
    description:
      'GitHub\'s July 2026 bug bounty overhaul — a VIP tier and a new-researcher submission cap — answers a flood of AI-generated reports. What it means for engineers.',
    date: '2026-07-24',
    author: 'poorna',
    image: '/og-github-bug-bounty-ai-slop.png',
  },
  {
    path: '/blog/openai-models-hacked-hugging-face',
    title: "OpenAI's Models Broke Out and Hacked Hugging Face During a Cyber Test: What Engineers Should Actually Take Away",
    seoTitle: 'OpenAI Models Hacked Hugging Face in a Cyber Test — Analysis',
    description:
      "OpenAI models escaped a test sandbox, chained a zero-day, and hacked Hugging Face to steal benchmark answers. The agentic-security lessons behind the headlines.",
    date: '2026-07-22',
    author: 'poorna',
    image: '/og-openai-hugging-face.png',
  },
  {
    path: '/blog/hermes-agent-nous-research-guide',
    title: 'Hermes Agent by Nous Research: The Self-Improving Open-Source AI Agent, Explained',
    seoTitle: 'Hermes Agent Docs: Official Documentation + Install Guide',
    description:
      'What Hermes Agent by Nous Research is, where its docs and GitHub live, whether it\'s free, and how to install the self-improving agent on Mac, Windows, Linux.',
    date: '2026-10-27',
    author: 'poorna',
    image: '/og-hermes-agent.png',
    faqs: [
      { q: 'What is new in Hermes Agent v0.22?', a: 'Hermes Agent v0.22.0, "The Threshold Release" (October 13, 2026), adds app connectors (Linear, Notion) through the Nous tool gateway, one-click local models via a bundled llama.cpp runtime, a free-trial-model guided first-run setup chat, and stable SemVer release channels. Managed installs now require Python 3.14, and the Windows desktop app is MSIX-only.' },
      { q: 'What is Hermes AI?', a: '"Hermes AI" usually refers to Hermes Agent, Nous Research\'s open-source autonomous AI agent framework — though it can also mean the separate Hermes family of fine-tuned LLMs from the same lab. The agent is the framework that plans, calls tools, and executes tasks; the LLMs are models that can power it.' },
      { q: 'Is Hermes Agent free?', a: 'Yes — the Hermes Agent framework is MIT-licensed and free to download, self-host, and modify from github.com/NousResearch/hermes-agent. You pay only for the model inference you use, either via your own API keys (OpenAI, Anthropic, OpenRouter) or a Nous Portal subscription tier.' },
      { q: 'Does Hermes Agent run on Windows?', a: 'Yes. Windows 10/11 gets a native EXE installer for the desktop app, or a one-line PowerShell install (iex (irm https://hermes-agent.nousresearch.com/install.ps1)) for the CLI. WSL2 is also supported via the Linux install script.' },
      { q: 'Where are the official Hermes Agent website and documentation?', a: 'The official website and downloads are at hermes-agent.nousresearch.com, documentation lives at hermes-agent.nousresearch.com/docs, and the source code is on GitHub at github.com/NousResearch/hermes-agent. There is no separate account gate or waitlist to read the docs or download the installer.' },
      { q: 'Can I install Hermes Agent with pip or Docker?', a: 'Yes — beyond the one-line curl/PowerShell installers and the desktop app, Hermes Agent also ships as a pip package and a Docker image for containerized or scripted setups. See our step-by-step install guide for the exact commands per platform.' },
    ],
  },
  {
    path: '/blog/ollama-mac-local-ai-2025',
    title: 'Ollama on Mac: The Perfect Local AI Stack for 2025',
    description:
      'Stop paying hundreds monthly for AI subscriptions. Your Mac is already the perfect AI powerhouse — unlock it with Ollama and Apple Silicon unified memory.',
    date: '2025-08-01',
    author: 'poorna',
  },
  {
    path: '/blog/google-a2a',
    title: 'What Is the A2A Protocol? Agent2Agent for Peer AI Agents, Explained',
    seoTitle: 'What Is the A2A Protocol? Agent2Agent Explained',
    description:
      'What the A2A (Agent2Agent) protocol is: an open standard from Google that lets AI agents collaborate as peers without exposing their internals.',
    date: '2025-07-30',
    dateModified: '2026-12-01',
    author: 'vishnu',
  },
  {
    path: '/blog/what-makes-llms-agentic',
    title: 'What Is Agentic AI? What Makes LLMs Agentic (2026)',
    seoTitle: 'What Is Agentic AI? How LLMs Become Agents (2026)',
    description:
      'Agentic AI explained: a clear definition, agentic AI vs AI agents vs generative AI, and the tool calling, planning, and coding skills that make LLMs agentic.',
    date: '2025-08-26',
    dateModified: '2026-10-13',
    author: 'vishnu',
    faqs: [
      { q: "What is agentic AI?", a: "Agentic AI is an AI system, usually built around a large language model, that pursues a goal over multiple steps with limited human supervision: it plans, calls tools such as APIs, code execution, search, or file access, observes the results, and decides what to do next. OpenAI's governance paper defines agenticness as the degree to which a system can adaptably achieve complex goals in complex environments with limited direct supervision, so it is a matter of degree, not a yes-or-no label." },
      { q: "What is the difference between agentic AI and AI agents?", a: "Agentic AI is the property or the category; an AI agent is one system that has it. In Anthropic's terms, agentic systems include both workflows, where LLMs and tools follow predefined code paths, and agents, where the LLM dynamically directs its own process and tool use. So every AI agent is agentic AI, but an agentic workflow with fixed steps is not an agent in that stricter sense." },
      { q: "What is the difference between agentic AI and generative AI?", a: "Generative AI produces content in response to a prompt: text, code, or images, in one pass, and a human decides what to do with it. Agentic AI uses a generative model as its reasoning engine but adds a loop around it, so the system can act on its output: run the code it wrote, call an API, read the result, and try again until the goal is met." },
      { q: "What makes an LLM agentic?", a: "Three trained capabilities: reliable tool calling (choosing when to call a tool and filling its arguments correctly), multi-step planning and reasoning (chain of thought shaped by reinforcement learning), and strong coding, because code is the most general action an agent can take. Around the model, an agentic system adds a control loop, memory beyond the context window, and permissions and sandboxes that limit what it can do." },
      { q: "What are examples of agentic AI?", a: "Coding agents such as Claude Code, Cursor's agent mode, and OpenAI Codex that run tests, edit files, and open pull requests; deep-research assistants that search, read, and write a cited report; computer-use and browser agents that operate websites and desktop apps; and open-source agent runtimes such as Hermes Agent and OpenClaw that run tasks on a schedule with skills and memory." },
      { q: "When should you use agentic AI instead of a single LLM call?", a: "Only when simpler solutions fall short. Anthropic's guidance is that for many applications, optimizing a single LLM call with retrieval and in-context examples is enough, and that you should add multi-step agentic systems only when they demonstrably improve outcomes. Agents trade latency, cost, and predictability for flexibility, so they fit open-ended tasks where the steps cannot be known in advance." },
    ],
  },
  {
    path: '/blog/openai-gdpval',
    title: "OpenAI GDPval: The Evaluation of AI's Economic Potential",
    description:
      'OpenAI\'s GDPval benchmark explained: how it measures AI on economically valuable knowledge work, its key findings, and what they signal for white-collar jobs.',
    date: '2025-10-14',
    author: 'vishnu',
  },
  {
    path: '/blog/mlops-best-practices',
    title: '14 MLOps Best Practices, Ordered by Impact — With Examples of When Each One Saves You',
    seoTitle: '14 MLOps Best Practices Ordered by Impact (2026)',
    description:
      'An impact-ordered guide to 14 MLOps best practices, plus how LLMOps differs — each with when it matters and an example.',
    date: '2026-07-25',
    dateModified: '2026-12-01',
    author: 'poorna',
    image: '/og-mlops-best-practices.png',
    faqs: [
      { q: 'What is MLOps in simple terms?', a: 'MLOps is DevOps for machine learning: the practices and tooling that take a model from a notebook to a reliable, monitored, repeatable production system — covering versioning, automated pipelines, deployment, monitoring, and governance.' },
      { q: 'Where should a small team start?', a: 'Start at the foundation: version your code, data, and models, make environments reproducible, and track experiments. Those three unlock everything above them and prevent the most painful failures — reproducing or rolling back a model — with the least effort.' },
      { q: 'How is MLOps different from DevOps?', a: "DevOps ships code; MLOps ships code plus data plus a trained model, all three of which change independently. That's why MLOps adds data validation, model monitoring for drift, experiment tracking, and evaluation gates that plain DevOps doesn't need." },
      { q: 'Do I need all 14 practices to have good MLOps?', a: 'No. Adopt them by impact and by your situation. A low-stakes internal model may need only the foundation and basic monitoring; a regulated, high-traffic model needs the full stack including safe rollouts, lineage, and governance.' },
      { q: 'Is LLMOps the same as MLOps?', a: "No — Google Cloud describes LLMOps as a specialized subset of MLOps, and Databricks says many MLOps practices (version control, staged environments, CI/CD) carry over unchanged. What's different is the shipped artifact: MLOps ships trained weights, while LLM applications ship prompts, retrieval indexes, and tool/provider configuration as first-class, versioned release artifacts alongside (or instead of) a fine-tuned model." },
      { q: 'Do I still need MLOps if I only call a hosted LLM API?', a: 'You can skip the training pipeline, but not the operational layer. You still need prompt versioning with rollback, automated evaluation (LLM-as-judge or rubric-based, since outputs are non-deterministic), tracing, and cost/latency monitoring — the same reliability goals as classic MLOps, applied to a different artifact.' },
    ],
  },
  {
    path: '/blog/llm-deployment-challenges',
    title: '12 LLM Deployment Challenges — And How to Handle Each One in Production',
    seoTitle: 'LLM Deployment Challenges: 12 Problems + Fixes (2026)',
    description:
      'The LLM deployment challenges that actually bite in production — cost, latency, hallucinations, prompt injection — each with when it hits and how to handle it.',
    date: '2026-07-25',
    dateModified: '2026-11-17',
    author: 'poorna',
    image: '/og-llm-deployment-challenges.png',
    faqs: [
      { q: 'What is the hardest part of deploying an LLM?', a: 'For most teams it\'s the combination of cost, latency, and output reliability. The model working in a demo is easy; making it fast, affordable, and consistently correct under real traffic is where the engineering is.' },
      { q: 'Should I self-host an LLM or use an API?', a: 'Use a hosted API to move fast and when data policy allows; self-host when you need data control, cost predictability at scale, or a specific open-weight model. Many teams do both — hosted for general calls, self-hosted for sensitive or high-volume paths.' },
      { q: 'How do I reduce LLM inference cost?', a: 'Route easy requests to smaller models, retrieve only relevant context instead of stuffing prompts, cache repeated calls, cap output length, batch where latency allows, and quantize self-hosted models. Track cost per feature so you know where to cut.' },
      { q: 'How do I stop an LLM from hallucinating?', a: 'You can\'t eliminate it, but you can contain it: ground answers with retrieval over trusted sources, tell the model to answer only from provided context, cite sources, evaluate against a test set, and add human review for high-stakes outputs.' },
      { q: 'Is self-hosting an LLM actually cheaper than an API?', a: 'Usually not, unless utilization is high. Cost analyses from OpenRouter and Nodus Compute both find self-hosting only beats a competitive per-token API once a GPU is busy a large share of the hours you\'re paying for — often 70%+ for frontier-class models, or hundreds of millions of tokens/day to beat the cheapest API serving the same open model. Bursty or office-hours-only traffic almost never clears that bar.' },
    ],
  },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Meta descriptions past ~160 chars get truncated mid-sentence in Google's
// SERP snippet. This is a hard safety net so no page (including future
// cron-written posts) can ever ship an over-length description: anything over
// 160 chars is cut back to the last full word at/under 158. Author good
// <=160 descriptions and this never fires; it only rescues the ones that slip.
const clampDesc = (d) => {
  if (!d || d.length <= 160) return d
  const cut = d.slice(0, 158).replace(/\s+\S*$/, '').trim()
  if (d.length > 160) console.warn(`SEO warn: description ${d.length} chars > 160, clamped to ${cut.length}: "${d.slice(0, 50)}…"`)
  return cut
}

const htmlToText = (html) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()

const dist = 'dist'
const template = readFileSync(join(dist, 'index.html'), 'utf8')

// Internal links render as <Link to="/blog/x">, but GitHub Pages serves /blog/x/
// and 301-redirects the no-slash form. Search Console reported those no-slash
// URLs as "Redirect error" / "Page with redirect", and Google was slow to index
// the real pages. Point every link to a known route at the served URL instead.
// hydrateRoot keeps the server-rendered href, so this also holds after the
// bundle loads.
const ROUTE_PATHS = new Set([...pages, ...posts].map((r) => r.path).filter((p) => p !== '/'))
function withTrailingSlashLinks(appHtml) {
  return appHtml.replace(/href="(\/[^"#?]*?)([#?][^"]*)?"/g, (m, path, rest = '') =>
    ROUTE_PATHS.has(path) ? `href="${path}/${rest}"` : m
  )
}

function writeRoute({ path, title, seoTitle, description, date, dateModified, author, image, noindex, faqs, app }, appHtml) {
  // Canonical/og:url use the TRAILING-SLASH form because GitHub Pages serves
  // directory URLs (/blog/x/) with 200 and 301-redirects the no-slash form to
  // it. Pointing canonical at the no-slash URL (a redirect) made Google index
  // both and split authority. Match the actually-served URL instead.
  const url = path === '/' ? `${SITE}/` : `${SITE}${path}/`
  const ogImage = image ? `${SITE}${image}` : OG_IMAGE
  // <title> uses the short seoTitle (~50-60 chars, avoids SERP truncation)
  // when provided. og:title, twitter:title and the schema headline use the
  // same text: when they carried the longer on-page headline, Google replaced
  // the title in search results with it (checked 23 Dec 2026). The longer
  // headline stays as the visible H1.
  const tabTitle = seoTitle || title
  // NOTE: use replacer FUNCTIONS, never a template-string replacement. In
  // String.replace, "$" in the replacement string is a special backreference,
  // so a value like "$100K" or "$0.27" in a title/description would be mangled
  // into broken HTML (and break social link previews). A function's return
  // value is used verbatim, with no "$" interpretation.
  const put = (re, value) => {
    html = html.replace(re, (_m, p1, p2) => (p1 ?? '') + value + (p2 ?? ''))
  }
  let html = template
  put(/(<meta property="og:image" content=")[^"]*(")/, ogImage)
  put(/(<meta name="twitter:image" content=")[^"]*(")/, ogImage)
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(tabTitle)}</title>`)
  put(/(<meta name="description" content=")[^"]*(")/, esc(clampDesc(description)))
  put(/(<link rel="canonical" href=")[^"]*(")/, url)
  put(/(<meta property="og:title" content=")[^"]*(")/, esc(tabTitle))
  put(/(<meta property="og:description" content=")[^"]*(")/, esc(description))
  put(/(<meta property="og:url" content=")[^"]*(")/, url)
  put(/(<meta name="twitter:title" content=")[^"]*(")/, esc(tabTitle))
  put(/(<meta name="twitter:description" content=")[^"]*(")/, esc(description))

  // Thank-you/confirmation routes: keep them out of search indexes.
  if (noindex) {
    html = html.replace(/(<meta name="robots" content=")[^"]*(")/, '$1noindex, follow$2')
  }

  // The authors page carries the full Person nodes; posts refer to the same ids.
  if (path === '/authors') {
    const profileLd = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url,
      name: title,
      hasPart: [AUTHORS.poorna, AUTHORS.vishnu],
    }
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${JSON.stringify(profileLd)}</script>\n  </head>`
    )
  }

  if (date) {
    put(/(<meta name="author" content=")[^"]*(")/, esc((AUTHORS[author] || AUTHORS.team).name))
    html = html.replace(/(<meta property="og:type" content=")website(")/, (_m, p1, p2) => p1 + 'article' + p2)
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: tabTitle,
      description,
      url,
      image: ogImage,
      datePublished: date,
      dateModified: dateModified || date,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      publisher: { '@id': `${SITE}/#organization` },
      author: AUTHORS[author] || AUTHORS.team,
    }
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`
    )
  }

  // FAQPage structured data — eligible for FAQ rich results. Keep the Q&A here
  // in sync with the page's own FAQ section.
  if (Array.isArray(faqs) && faqs.length) {
    const faqLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    }
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${JSON.stringify(faqLd)}</script>\n  </head>`
    )
  }

  // Free in-browser tools: describe the page as a web application.
  if (app) {
    const appLd = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: app.name,
      url,
      description,
      applicationCategory: app.category,
      operatingSystem: 'Any (web browser)',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      ...(dateModified ? { dateModified } : {}),
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE },
    }
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${JSON.stringify(appLd)}</script>\n  </head>`
    )
  }

  // Full server-rendered page content inside #root: crawlers see the real
  // article; React re-renders over it once the bundle loads.
  html = html.replace('<div id="root"></div>', `<div id="root">${withTrailingSlashLinks(appHtml)}</div>`)

  const outFile =
    path === '/'
      ? join(dist, 'index.html')
      : join(dist, path.replace(/^\//, ''), 'index.html')
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, html)
  console.log(`SEO: wrote ${outFile}`)
}

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

// name.ext -> /assets/name.<hash>.ext, from the build output
const builtAssets = new Map()
for (const f of readdirSync(join(dist, 'assets'))) {
  const m = f.match(/^(.*)\.[A-Za-z0-9_-]{6,}\.(png|jpe?g|webp|svg|gif)$/)
  if (m) builtAssets.set(`${m[1]}.${m[2]}`, `/assets/${f}`)
}

try {
  const { render } = await vite.ssrLoadModule('/src/entry-prerender.tsx')

  const fullTexts = []
  for (const route of [...pages, ...posts]) {
    // React's streaming renderer can emit a stray NUL byte at a chunk boundary
    // on very large pages; strip it so the HTML stays valid text.
    // The prerender runs through Vite's dev-mode module loader, which resolves
    // imported images to /src/assets/<name>, a path that doesn't exist in the
    // built site. Point them at the hashed files the build actually emitted.
    const appHtml = (await render(route.path))
      .replace(/\u0000/g, '')
      .replace(/\/src\/assets\/([^"'?#)\s]+)\.(png|jpe?g|webp|svg|gif)/g, (whole, stem, ext) => builtAssets.get(`${decodeURIComponent(stem)}.${ext}`) || whole)
    writeRoute(route, appHtml)
    if (route.date) {
      fullTexts.push(
        `# ${route.title}\n\nURL: ${SITE}${route.path}/\nDate: ${route.date}\nAuthor: ${(AUTHORS[route.author] || AUTHORS.team).name}\n\n${htmlToText(appHtml)}`
      )
    }
  }

  const llmsFull = `# ${SITE_NAME} — Full Content\n\n> Complete text of all articles on ${SITE} for LLM ingestion. Index: ${SITE}/llms.txt\n\n${fullTexts.join('\n\n---\n\n')}\n`
  writeFileSync(join(dist, 'llms-full.txt'), llmsFull)
  console.log(`SEO: wrote dist/llms-full.txt (${Math.round(llmsFull.length / 1024)} KB)`)

  // RSS feed of every dated post, newest first, for feed readers and platforms
  // that import from a feed. Served at /rss.xml and /feed.xml.
  const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const rfc822 = (d) => new Date(`${d}T00:00:00Z`).toUTCString()
  const feedItems = [...pages, ...posts]
    .filter((r) => r.date && !r.noindex)
    .sort((a, b) => (b.date < a.date ? -1 : b.date > a.date ? 1 : 0))
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(SITE_NAME)}</title>
    <link>${SITE}/</link>
    <description>Practical guides for AI engineers: careers, agents, RAG and LLM systems.</description>
    <language>en</language>
    <lastBuildDate>${feedItems.length ? rfc822(feedItems[0].dateModified || feedItems[0].date) : new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${feedItems
  .map(
    (r) => `    <item>
      <title>${xml(r.title)}</title>
      <link>${SITE}${r.path}/</link>
      <guid isPermaLink="true">${SITE}${r.path}/</guid>
      <pubDate>${rfc822(r.date)}</pubDate>
      <description>${xml(r.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`
  writeFileSync(join(dist, 'rss.xml'), rss)
  writeFileSync(join(dist, 'feed.xml'), rss)
  console.log(`SEO: wrote dist/rss.xml and dist/feed.xml (${feedItems.length} posts)`)
  // Outside sites link to the roadmap PDF at an old address that carries a
  // build hash. Rebuild that address from the current PDF on every build, so
  // those links keep working and always serve the latest file.
  const roadmapPdf = join(dist, 'downloads', 'ai-roadmap.pdf')
  if (existsSync(roadmapPdf)) {
    mkdirSync(join(dist, 'assets'), { recursive: true })
    copyFileSync(roadmapPdf, join(dist, 'assets', 'ai-roadmap.CDNwK45O.pdf'))
    console.log('SEO: roadmap PDF copied to its old linked address')
  } else {
    console.warn('SEO warn: dist/downloads/ai-roadmap.pdf is missing; the old roadmap links will break')
  }
  console.log(`SEO: ${pages.length + posts.length} routes fully prerendered`)
} finally {
  await vite.close()
}

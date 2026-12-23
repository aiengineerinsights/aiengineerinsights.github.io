// "Explore with AI" CTA — per-post follow-up questions (see docs/adr/0001-explore-with-ai-cta.md).
//
// Each question is something readers of that post actually search next (Search
// Console queries for the page + the post's FAQ). `askFor` names what the
// assistant should ask the reader before answering, so the answer is applied to
// their situation instead of being a generic re-summary.
//
// Adding a post: add an entry keyed by its path (no trailing slash), 3–4
// questions, then render <ExploreWithAI path="..." variant="strip" /> before
// <article> and <ExploreWithAI path="..." variant="questions" /> before the FAQ.

export interface ExploreQuestion {
  /** Shown to the reader and sent as their question. Phrase it the way they'd type it. */
  q: string;
  /** What the assistant should ask the reader first, e.g. "my traffic mix and model prices". */
  askFor: string;
}

export interface ExploreConfig {
  /** Short topic noun used in headings: "LLM routing", "Hermes Agent". */
  topic: string;
  questions: ExploreQuestion[];
}

export const EXPLORE_WITH_AI: Record<string, ExploreConfig> = {
  "/blog/codex-vs-claude-code": {
    topic: "Codex vs Claude Code",
    questions: [
      { q: "Should I use Codex or Claude Code for my project?", askFor: "my stack, whether I already pay for ChatGPT or Claude, and how much I want the agent to run unattended" },
      { q: "How should I set up sandboxing for a coding agent in CI?", askFor: "my CI system, whether jobs run in containers, and what the agent needs network access for" },
      { q: "Write one AGENTS.md that works for both Codex and Claude Code", askFor: "my project's stack, commands and coding conventions" },
      { q: "Which plan do I need for how much I code with an agent?", askFor: "how many hours a day I use a coding agent and which models I prefer" },
    ],
  },
  "/blog/opencode-vs-claude-code": {
    topic: "OpenCode vs Claude Code",
    questions: [
      { q: "Should I use OpenCode or Claude Code for my project?", askFor: "my stack, my budget for models, and whether my code can be sent to a free hosted model" },
      { q: "Which model should I put behind OpenCode for my work?", askFor: "the kind of tasks I give a coding agent, my budget, and whether I can run a local model" },
      { q: "Write a permission allowlist so I can run OpenCode unattended", askFor: "my project's build, test and lint commands and what the agent must never touch" },
      { q: "How do I move my Claude Code setup (CLAUDE.md, skills, MCP servers) to OpenCode?", askFor: "which of those I use today and whether I will keep using Claude Code alongside" },
    ],
  },
  "/blog/software-factory-tools": {
    topic: "software factory tools",
    questions: [
      { q: "Which software factory tool fits my team: gstack, Superpowers, Spec Kit or none?", askFor: "my team size, which coding agent I use, and what goes wrong most often with agent-written changes" },
      { q: "Which station am I missing: spec, plan, review or test?", askFor: "how I describe tasks to the agent today, who reviews the changes, and how they are tested before release" },
      { q: "How do I give my coding agent a browser so it can check its own work?", askFor: "my stack, how the app is built and served locally, and which coding agent I use" },
      { q: "Is a dark factory realistic for my codebase?", askFor: "what the software does, how good my automated tests are, and what a bad release would cost" },
    ],
  },
  "/blog/ai-system-design-stages": {
    topic: "AI system design",
    questions: [
      { q: "Which stage is my AI backend in, and what should I change next?", askFor: "what my system looks like today, which errors or slowdowns I see, and how many documents and requests it handles" },
      { q: "Should I stay on pgvector or move to a dedicated vector database?", askFor: "my row count, vector dimensions, server memory, and whether search slows my other queries" },
      { q: "How do I stop my agent runs from timing out?", askFor: "how long a run takes, what proxy or load balancer sits in front, and whether I stream output today" },
      { q: "How should I walk through an AI system design question in an interview?", askFor: "the role and level I am interviewing for and a sample question I expect" },
    ],
  },
  "/blog/shadow-testing": {
    topic: "shadow testing",
    questions: [
      { q: "How do I set up shadow testing for a service I am rewriting?", askFor: "what the service does, its language and the target language, whether requests have side effects such as billing or emails, and whether I can copy production traffic" },
      { q: "Should I rewrite my whole service with a coding agent or only the slow parts?", askFor: "the size of the codebase, where profiling says the time goes, how many services it calls, and how good my tests are" },
      { q: "How do I compare two versions of a service when the output is not deterministic?", askFor: "which parts of the response vary between runs, whether I can record and replay them, and what must match exactly" },
      { q: "What checks should I give a coding agent so it can verify its own port?", askFor: "whether the old code can run next to the new code, what test suite exists, and what data the agent is allowed to see" },
    ],
  },
  "/blog/background-coding-agents": {
    topic: "background coding agents",
    questions: [
      { q: "Should my team build a background coding agent or buy one?", askFor: "my team size, which coding agent my team already uses, how many repeatable tasks come up each week, and which parts of my stack a hosted agent cannot run" },
      { q: "What checks should run around a coding agent before a person reviews its pull request?", askFor: "my stack, the lint, type and test commands I have today, how long CI takes, and how much of the code has tests" },
      { q: "How do I write an LLM judge for agent pull requests, and what will it miss?", askFor: "what my agent is asked to do, examples of changes it made that nobody asked for, and whether I can label a few past diffs as good or bad" },
      { q: "How should my team review agent pull requests without reading every diff?", askFor: "how many pull requests my team merges a week, who reviews today, which changes are high-risk for me, and whether I track reverts" },
    ],
  },
  "/blog/mcp-gateway": {
    topic: "MCP gateways",
    questions: [
      { q: "Do I need an MCP gateway yet, or should I connect servers directly?", askFor: "how many MCP servers and tools I run, who uses them (people, agents, or agents acting for people), and whether I already have single sign-on and a token service" },
      { q: "How should my agents be identified and given permissions to tools?", askFor: "which agents I run, whether they act on their own or for a person, and how my services authenticate callers today" },
      { q: "How do I cut the context my MCP tools take up without hurting tool choice?", askFor: "how many tools load at session start, which client I use, and whether I can measure tool selection on real tasks" },
      { q: "Should I build an MCP gateway or adopt an open-source or vendor one?", askFor: "my team size, my existing identity and authorization systems, and which controls I must own myself" },
    ],
  },
  "/blog/graphrag-vs-vector-rag": {
    topic: "GraphRAG vs vector RAG",
    questions: [
      { q: "Should I add a knowledge graph to my RAG pipeline?", askFor: "what kinds of questions my users actually ask — single-fact lookups vs multi-hop or cross-document questions — and whether I already have hybrid search and reranking" },
      { q: "Which GraphRAG method should I use: Microsoft GraphRAG, LightRAG, or a curated graph?", askFor: "whether my questions are corpus-wide summaries, multi-hop lookups over documents, or exact lists/counts from a fixed domain" },
      { q: "How do I measure whether a graph is actually helping over vector search?", askFor: "my current retrieval setup and whether I can tag failures by type (single passage, list, multi-hop, time comparison)" },
      { q: "How much will indexing a knowledge graph cost compared to my current vector index?", askFor: "roughly how many documents I have and which LLM I'd use for entity/relationship extraction" },
    ],
  },
  "/blog/contextual-retrieval-rag": {
    topic: "contextual retrieval for RAG",
    questions: [
      { q: "Is contextual retrieval worth adding to my RAG pipeline?", askFor: "what my corpus looks like (long reports, code, fiction, support docs), whether chunks lose meaning out of context, and whether I already have hybrid search and reranking" },
      { q: "How do I implement contextual retrieval without using Claude?", askFor: "which LLM provider I use for generation today and my indexing pipeline (chunker, embedding model, BM25 engine)" },
      { q: "How much will contextualizing my chunks cost to index?", askFor: "roughly how many chunks I have, my preferred LLM, and whether I re-index the whole corpus or only updates" },
      { q: "Should I add contextual retrieval or hybrid search and reranking first?", askFor: "what my current retrieval setup looks like today and where I'm seeing retrieval misses" },
    ],
  },
  "/blog/rag-hybrid-search-reranking": {
    topic: "hybrid search and reranking for RAG",
    questions: [
      { q: "Should my RAG pipeline use hybrid search or just vector search?", askFor: "what my corpus looks like — prose, code, tables, or lots of IDs/codes — and whether users type full sentences or fragments" },
      { q: "How do I implement Reciprocal Rank Fusion for my retriever?", askFor: "which vector database and search stack I'm using, and whether it has RRF built in" },
      { q: "Is a reranker worth the extra latency for my use case?", askFor: "my latency budget, how important precision is, and roughly how many candidates I retrieve today" },
      { q: "Which open-source reranker should I self-host vs which API should I use?", askFor: "whether I have GPU infrastructure, my query volume, and my budget per query" },
    ],
  },
  "/blog/autonomous-ai-agent-guardrails": {
    topic: "guardrails for autonomous AI systems",
    questions: [
      { q: "Which guardrails is our autonomous pipeline missing?", askFor: "what the pipeline does, what each run costs, and what stops it today" },
      { q: "Design a spend budget and kill switch for our agent", askFor: "the agent's tools, typical cost per run, and who should be able to stop it" },
      { q: "What is our worst-case cost for a single mistake?", askFor: "the paid services the system calls, their prices, and any limits already set" },
      { q: "Where should a human approve in our workflow?", askFor: "the actions the system takes and which of them are costly or hard to undo" },
    ],
  },
  "/blog/why-business-teams-resist-ai": {
    topic: "getting business teams to trust AI",
    questions: [
      { q: "How do I answer \"which 3 in 100 will be wrong?\" for our pilot", askFor: "what the AI does, the accuracy we measured, and who is asking" },
      { q: "Design a confidence threshold for our workflow", askFor: "the task, how many labeled cases we have, and the precision the business needs" },
      { q: "Write an error budget our operations team can sign", askFor: "the process being automated, its current error rate if known, and what a wrong output costs" },
      { q: "Plan a staged rollout from shadow mode to automation", askFor: "the workflow, the team that reviews outputs today, and our timeline" },
    ],
  },
  "/blog/remote-mcp-servers": {
    topic: "remote MCP servers",
    questions: [
      { q: "Should I build my MCP server as local stdio or remote HTTP?", askFor: "who will connect to it — just me on one machine, or multiple users/devices — and whether you need centralized admin approval" },
      { q: "How do I add OAuth 2.1 to my remote MCP server?", askFor: "which SDK and language you're using, and whether you already have an identity provider like Auth0 or Keycloak" },
      { q: "How do I avoid confused-deputy token issues in my MCP server?", askFor: "whether your server calls any upstream API with a token it received from the client" },
      { q: "What does Anthropic's Tasks and Elicitation feature change for my server?", askFor: "whether your MCP server runs any job that takes more than a few seconds" },
    ],
  },
  "/blog/ai-agent-observability": {
    topic: "AI agent observability",
    questions: [
      { q: "Which agent observability tool should I use — Langfuse, LangSmith, Phoenix, or MLflow?", askFor: "my stack, whether I need self-hosting, and whether RAG evaluation matters as much as tracing" },
      { q: "How do I instrument my multi-agent system with OpenTelemetry GenAI spans?", askFor: "my framework, how many agents I run, and whether they hand off work to each other" },
      { q: "How do I write a trajectory eval instead of just checking the final output?", askFor: "what my agent's tools are and what a correct sequence of tool calls looks like for a typical task" },
      { q: "What should I trace first if I only have an hour to add observability?", askFor: "my current stack and whether cost, latency, or correctness is hurting me most right now" },
    ],
  },
  "/blog/multi-agent-orchestration-patterns": {
    topic: "multi-agent orchestration",
    questions: [
      { q: "Which orchestration pattern fits my use case?", askFor: "what my task looks like — a fixed sequence of steps, independent sub-tasks, or something I can't decompose ahead of time" },
      { q: "Should I use LangGraph, CrewAI, or Microsoft Agent Framework?", askFor: "my stack, how much control I need over routing, and how fast I need a prototype" },
      { q: "How do I stop context from getting lost at agent handoffs?", askFor: "what data each of my agents needs to see from prior steps" },
      { q: "Is my multi-agent design over-engineered?", askFor: "a description of my current agent setup and what problem it's solving" },
    ],
  },
  "/blog/ai-agent-memory": {
    topic: "AI agent memory",
    questions: [
      { q: "Should my agent use Mem0, Letta, or Zep for memory?", askFor: "what my agent does, whether I'm already on LangGraph, and whether relationships between facts matter" },
      { q: "Do I need long-term memory or is RAG enough for my use case?", askFor: "whether my agent needs to persist facts across sessions or just retrieve from a static knowledge base" },
      { q: "How do I build a basic memory layer myself without a third-party tool?", askFor: "my stack (Python/JS), which vector store I already use, and roughly how many users" },
      { q: "How should I handle facts that change over time in agent memory?", askFor: "how often the underlying facts change and whether I need to query past states" },
    ],
  },
  "/blog/hermes-agent-alternatives": {
    topic: "Hermes Agent alternatives",
    questions: [
      { q: "Which Hermes Agent alternative fits what I want to automate?", askFor: "what I want the agent to do, where it should run, and whether I code" },
      { q: "Agent Zero vs Hermes Agent: which should I pick?", askFor: "my use case, hardware, and how much setup I'm willing to do" },
      { q: "Should I use a personal agent or build with a framework like LangGraph or CrewAI?", askFor: "whether I'm automating my own work or building a product" },
      { q: "What's the safest way to self-host one of these agents?", askFor: "my OS, what data and accounts the agent will touch, and my threat model" },
    ],
  },
  "/blog/hermes-agent-vs-openclaw": {
    topic: "Hermes vs OpenClaw",
    questions: [
      { q: "Hermes Agent or OpenClaw: which should I run for my setup?", askFor: "which messaging channels I use, my hardware, and whether I want skills built for me or by the agent" },
      { q: "How do Hermes and OpenClaw compare for hosting and running costs?", askFor: "where I plan to host it and which model provider I'll use" },
      { q: "How do I migrate from OpenClaw to Hermes Agent (or back)?", askFor: "which one I run today and what config, skills, and memory I need to keep" },
      { q: "Which one is safer by default, and what should I harden?", askFor: "what the agent will have access to on my machine and accounts" },
    ],
  },
  "/blog/hermes-agent-troubleshooting": {
    topic: "Hermes Agent errors",
    questions: [
      { q: "What does hermes doctor --fix change, and is it safe to run?", askFor: "my OS and the output of hermes doctor" },
      { q: "Why does Hermes say provider authentication failed?", askFor: "which provider I use and how I set the API key" },
      { q: "\"hermes: command not found\" after install — how do I fix it?", askFor: "my OS, shell, and how I installed Hermes" },
      { q: "hermes update failed — how do I recover without losing my setup?", askFor: "the exact error message and how I installed Hermes" },
    ],
  },
  "/blog/hermes-agent-nous-research-guide": {
    topic: "Hermes Agent",
    questions: [
      { q: "Is Hermes Agent the right agent for what I want to do?", askFor: "what I want to automate and what I've tried before" },
      { q: "How do I install Hermes Agent and get my first useful session?", askFor: "my OS and which model provider I want to use" },
      { q: "Which model should I run Hermes Agent with?", askFor: "my budget, whether I need it local, and my main tasks" },
      { q: "How does Hermes Agent's self-improving skills loop actually work?", askFor: "how technical I am, so the explanation fits" },
    ],
  },
  "/blog/jev-vs-ml-classification": {
    topic: "LLM vs ML classification",
    questions: [
      { q: "Should I use an LLM, a trained classifier, or Jev for my classification task?", askFor: "my labels, how much labeled data I have, volume per day, and latency budget" },
      { q: "How do I calibrate my classifier's confidence scores?", askFor: "which model I use and what a wrong prediction costs me" },
      { q: "Can I go from zero labels to a production classifier?", askFor: "my task, my label set, and how often it changes" },
      { q: "How do I set a confidence threshold for auto-accept vs human review?", askFor: "my error costs and how many items a human can review per day" },
    ],
  },
  "/blog/ai-engineer-salary": {
    topic: "AI engineer salary",
    questions: [
      { q: "What should I expect to earn as an AI engineer?", askFor: "my country or city, years of experience, and current role" },
      { q: "How do I negotiate an AI engineer offer?", askFor: "the offer I have (or expect), my location, and competing options" },
      { q: "Which skills raise AI engineer pay the most?", askFor: "my current skills and the role I'm targeting" },
      { q: "Is moving from software engineering to AI engineering worth it financially?", askFor: "my current role, salary range, and location" },
    ],
  },
  "/blog/forward-deployed-ai-engineer": {
    topic: "the forward-deployed AI engineer role",
    questions: [
      { q: "Am I a good fit for a forward-deployed AI engineer role?", askFor: "my background, what I enjoy about my current work, and how I feel about customer-facing work" },
      { q: "Build me a 90-day plan to become FDE-ready", askFor: "my current skills, hours per week, and target companies" },
      { q: "How should I prepare for an FDE interview loop?", askFor: "which company I'm interviewing with and my strongest and weakest areas" },
      { q: "Which portfolio project would best show FDE readiness?", askFor: "my experience and the industry I want to work with" },
    ],
  },
  "/blog/llm-routing": {
    topic: "LLM routing",
    questions: [
      { q: "How do I pick the confidence threshold for my LLM router?", askFor: "my traffic, my two model tiers, and what a wrong cheap-model answer costs me" },
      { q: "Would routing actually save money on my traffic?", askFor: "my request mix, my model prices, and current monthly spend" },
      { q: "RouteLLM vs Semantic Router vs Jev: which fits my stack?", askFor: "my stack, latency budget, and whether I have labeled routing data" },
      { q: "How do I measure my router's accuracy before trusting it?", askFor: "what logs I keep and how I judge a good answer today" },
    ],
  },
  "/blog/anthropic-certifications": {
    topic: "Anthropic certifications",
    questions: [
      { q: "Which Claude certification fits my role and experience?", askFor: "my job, how I use Claude today, and whether I write code" },
      { q: "Can I get a Claude certification if my company isn't an Anthropic partner?", askFor: "where I work and whether we build on Claude for clients" },
      { q: "Build me a study plan for the Claude Developer or Architect exam", askFor: "which exam, my experience with the Claude API and agents, and my weekly hours" },
      { q: "Is a Claude certification worth it for my AI career?", askFor: "my current role, target role, and what I've already built" },
    ],
  },
  "/blog/what-makes-llms-agentic": {
    topic: "agentic AI",
    questions: [
      { q: "Does my use case need an AI agent or just a single LLM call?", askFor: "what I'm trying to automate and how predictable the steps are" },
      { q: "Agentic AI vs AI agents vs workflows: which am I building?", askFor: "what my system does today and who decides each step" },
      { q: "Which model and framework should I use to build an agent?", askFor: "my task, language, budget, and whether I need to self-host" },
      { q: "How do I keep an agentic system safe in production?", askFor: "which tools and data my agent can touch" },
    ],
  },
  "/blog/what-is-an-agent-harness": {
    topic: "agent harnesses",
    questions: [
      { q: "Which harness changes would most improve my agent?", askFor: "what my agent does, how it fails today, and which model it uses" },
      { q: "Do I need a better harness, a better model, or a runtime?", askFor: "my agent's failure modes and whether it runs in production" },
      { q: "Write an AGENTS.md / CLAUDE.md for my project", askFor: "my repo's stack, build and test commands, and what done means" },
      { q: "Is Google Harness² worth trying for my use case?", askFor: "how many similar tasks my agent runs and my budget for extra runs" },
    ],
  },
  "/blog/claude-code-skills": {
    topic: "Claude Code skills",
    questions: [
      { q: "Which Claude Code skills should I install for my workflow?", askFor: "my stack and the tasks I repeat most" },
      { q: "Write a SKILL.md for a task I repeat", askFor: "the task, the steps, and an example of good output" },
      { q: "Should this be a skill, a hook, a subagent, or an MCP server?", askFor: "what I want Claude to do and whether it must always happen" },
      { q: "Is this third-party skill or plugin safe to install?", askFor: "the skill or plugin repo and what it says it does" },
    ],
  },
  "/blog/claude-code-vs-cursor": {
    topic: "Claude Code vs Cursor",
    questions: [
      { q: "Should I use Claude Code or Cursor for my project?", askFor: "my stack, repo size, and whether I prefer delegating tasks or editing hands-on" },
      { q: "How do I set up Claude Code inside Cursor?", askFor: "my OS and whether I already have a Claude plan or API key" },
      { q: "Write one CLAUDE.md that works for both Claude Code and Grok Build (Cursor)", askFor: "my project's stack, commands and coding conventions" },
      { q: "Which is cheaper for how I work, Claude Code or Cursor?", askFor: "how many hours a day I code with AI and which models I use" },
    ],
  },
  "/blog/openclaw-alternatives": {
    topic: "OpenClaw alternatives",
    questions: [
      { q: "Which OpenClaw alternative fits my setup?", askFor: "which chat apps I use, my hardware or VPS, and what I use OpenClaw for today" },
      { q: "How do I migrate from OpenClaw to Hermes Agent?", askFor: "my OpenClaw channels, skills and model provider" },
      { q: "Is my OpenClaw install exposed or vulnerable?", askFor: "my OpenClaw version, how the gateway is bound, and which skills I installed" },
      { q: "Which lightweight assistant runs on my Raspberry Pi or VPS?", askFor: "the device's RAM and CPU and the channels I need" },
    ],
  },
  "/blog/conways-law-ai": {
    topic: "Conway's law for AI",
    questions: [
      { q: "How should I structure AI work across my teams?", askFor: "how many engineers we have, how many teams ship AI features, and who owns model access today" },
      { q: "Do we need a dedicated AI platform team yet?", askFor: "our team count, how many AI features are live, and where we duplicate gateways, evals or vector stores" },
      { q: "Which parts of our AI stack should be centralized?", askFor: "our current AI components and which team owns each one" },
      { q: "Turn our AI center of excellence into something that ships", askFor: "what the CoE does today and the complaints product teams have about it" },
    ],
  },
  "/blog/fallacies-of-llm-systems": {
    topic: "the fallacies of LLM systems",
    questions: [
      { q: "Which of these fallacies is our LLM feature most exposed to?", askFor: "what the feature does, which model and tools it uses, and how we test it today" },
      { q: "Write property-based tests for our LLM output", askFor: "an example input and output, and what a correct answer must always contain" },
      { q: "Plan a safe model upgrade for our app", askFor: "the current and target model versions, and how many eval cases we have" },
      { q: "Set token and step budgets for our agent", askFor: "the agent's tools, typical number of steps, and our cost or latency target" },
    ],
  },
  "/blog/ai-engineering-books": {
    topic: "AI engineering books and the AI architect reading map",
    questions: [
      { q: "Which of these three books should I read first?", askFor: "my current role, how many years I have built software, and whether I have shipped an AI feature" },
      { q: "Turn our evals into architecture fitness functions", askFor: "what our AI feature does, the evals we run today, and where they run" },
      { q: "Write an ADR for a model or RAG decision", askFor: "the decision, the options we considered, and our constraints on cost and latency" },
      { q: "Map saga patterns onto our agent workflow", askFor: "the steps our agent takes, which ones call tools, and what happens today when a step fails" },
    ],
  },
  "/blog/claude-code-cheat-sheet": {
    topic: "Claude Code commands, slash commands, keyboard shortcuts and CLI flags",
    questions: [
      { q: "Which Claude Code commands should I learn first?", askFor: "how I use Claude Code today, my editor and terminal, and what slows me down" },
      { q: "Write a custom slash command (skill) for my workflow", askFor: "the task I repeat, the tools or CLIs it uses, and whether Claude should run it on its own" },
      { q: "Set up claude -p in my CI pipeline", askFor: "my CI system, what the job should check, and the output format I need" },
      { q: "Which permission mode should I use?", askFor: "the kind of repo, how much I trust the changes, and whether it runs in a sandbox" },
    ],
  },
  "/blog/claude-code-best-practices": {
    topic: "Claude Code best practices and team setup (CLAUDE.md, hooks, permissions, plugins)",
    questions: [
      { q: "Audit my CLAUDE.md and tell me what to cut", askFor: "the contents of my CLAUDE.md, my stack, and the mistakes Claude keeps making" },
      { q: "Which of my rules should be hooks instead of CLAUDE.md lines?", askFor: "the rules I have today and which ones must never be broken" },
      { q: "Write a Stop hook and deny rules for my project", askFor: "my test, lint and typecheck commands, my package manager, and the files Claude must not read or edit" },
      { q: "Plan a Claude Code rollout for my team", askFor: "team size, repos, what we use today, and our security requirements" },
    ],
  },
  "/blog/how-meta-muse-works": {
    topic: "Meta Muse's architecture",
    questions: [
      { q: "Which parts of the Muse design should I copy into my own agent first?", askFor: "what my agent can do today, which accounts and data it touches, and where it runs" },
      { q: "How do I build a Sentinel-style permission service with surrogate credentials?", askFor: "my stack, how my agent calls external APIs now, and where I store secrets" },
      { q: "How would I present this design in an agent system design interview?", askFor: "the role and level I'm interviewing for and how much time the design round gives me" },
      { q: "Is Meta Muse safe enough for my email, accounts and payments?", askFor: "which accounts I'd connect, what devices I use, and how sensitive the data is" },
    ],
  },
  "/blog/meta-muse-vs-openclaw-vs-hermes-agent": {
    topic: "Meta Muse vs OpenClaw vs Hermes Agent",
    questions: [
      { q: "Should I use Meta Muse or run OpenClaw or Hermes Agent myself?", askFor: "what I want the agent to do, my country, how much setup I'm willing to do, and how sensitive the data is" },
      { q: "What would a self-hosted agent cost me compared with a Muse plan?", askFor: "which model provider I'd use, how many hours a day the agent would run, and whether I already have a server" },
      { q: "How do I make OpenClaw or Hermes Agent as locked down as Muse's defaults?", askFor: "my OS, which accounts and files the agent will touch, and whether I can run Docker" },
      { q: "How should I split tasks between Muse and a self-hosted agent?", askFor: "which tasks involve shopping or bookings, which involve code or private files, and which accounts each agent would connect to" },
    ],
  },
  "/blog/meta-muse-alternatives": {
    topic: "Meta Muse alternatives",
    questions: [
      { q: "Which Meta Muse alternative fits how I work?", askFor: "my country, which subscriptions I already pay for, and what I want the agent to do" },
      { q: "Muse vs Manus 2.0: which should I pick?", askFor: "whether I need an API, which apps I want connected, and my monthly budget" },
      { q: "Should I self-host OpenClaw or Hermes Agent instead of using a managed agent?", askFor: "my hardware or VPS, how comfortable I am with sandboxing, and which accounts the agent will touch" },
      { q: "OpenAI dots vs Gemini task mode: which is better for me?", askFor: "whether I use ChatGPT or Google apps more, my plan, and my country" },
    ],
  },
  "/blog/ai-engineer-resume": {
    topic: "your AI engineer resume",
    questions: [
      { q: "Rewrite my resume bullets in the built, measured, how format", askFor: "my current bullets and which numbers I actually measured for each" },
      { q: "Tailor my resume to a specific AI engineer job posting", askFor: "the job posting text and my current resume" },
      { q: "How do I write an AI engineer resume with no AI job experience?", askFor: "my current role, the AI projects I have built and the kind of role I want" },
      { q: "Which of my projects should go on my resume?", askFor: "a short description of each project, its users and how I evaluated it" },
    ],
  },
  "/blog/claude-md-template": {
    topic: "CLAUDE.md templates for Claude Code, CLAUDE.local.md, .claude/rules and AGENTS.md",
    questions: [
      { q: "Write a CLAUDE.md for my project", askFor: "my stack, the commands to test, lint and typecheck, and the mistakes Claude keeps making" },
      { q: "Cut my CLAUDE.md down to what matters", askFor: "the contents of my CLAUDE.md and how many lines it is" },
      { q: "Split my CLAUDE.md into path-scoped rules", askFor: "my CLAUDE.md and the folders each rule applies to" },
      { q: "Make AGENTS.md and CLAUDE.md work together", askFor: "which coding tools my team uses and what each file contains today" },
    ],
  },
  "/blog/claude-code-goal-loop": {
    topic: "Claude Code /goal, /loop, the Ralph loop plugin and Stop hooks",
    questions: [
      { q: "Write a /goal condition for my task", askFor: "the task, the command that proves it is done, and what must not change" },
      { q: "Should I use /goal, /loop, Ralph loop or a Stop hook?", askFor: "what I want Claude to keep doing, what should end it, and whether I will be watching" },
      { q: "Why does my goal never resolve?", askFor: "the exact condition I set and what Claude printed in the last few turns" },
      { q: "Set up a safe overnight Claude Code run", askFor: "the repo, the task, my budget, and what Claude must never touch" },
    ],
  },
  "/blog/agentic-ai-system-design": {
    topic: "agentic AI system design, agent architecture and system design interviews",
    questions: [
      { q: "Design an agentic system for my use case", askFor: "the task, who starts it, what it may change, expected volume, and the worst acceptable outcome" },
      { q: "Should this be a workflow or an agent?", askFor: "the steps involved, how much they vary between requests, and my latency and cost limits" },
      { q: "Review my agent's tool design", askFor: "the list of tools with their inputs, which ones change data, and who approves what" },
      { q: "Run a mock agentic system design interview with me", askFor: "the role and level I am interviewing for and how long the round is" },
    ],
  },
  "/blog/agent-zero-vs-hermes-agent": {
    topic: "Agent Zero vs Hermes Agent",
    questions: [
      { q: "Should I run Agent Zero, Hermes Agent or OpenClaw?", askFor: "what tasks I want the agent to do, where I want to talk to it (browser, terminal, chat apps), and my hardware" },
      { q: "How do I set up Agent Zero with a local model?", askFor: "my OS, whether Docker is installed, and my GPU or RAM" },
      { q: "Is Agent Zero's Docker sandbox enough for my use case?", askFor: "what files, accounts and networks the agent would need to touch" },
      { q: "Can I use Agent Zero and Hermes together?", askFor: "what I already run Hermes for and what I'd want Agent Zero to handle" },
    ],
  },
  "/blog/ai-agent-sandboxing": {
    topic: "AI agent sandboxing",
    questions: [
      { q: "Which sandbox should I use for my agent's tool calls?", askFor: "what my agent runs (shell, code, browser), my stack (local, cloud, Kubernetes), and how often it spins up a sandbox" },
      { q: "gVisor vs Firecracker: which fits my workload?", askFor: "whether my agent's code is predictable or arbitrary, and whether I have hardware virtualization available" },
      { q: "How do I lock down a Docker container for an untrusted agent?", askFor: "what the agent needs to do and whether it needs network access" },
      { q: "Does my current setup actually sandbox the agent or just the tool call?", askFor: "a description of how my agent currently runs" },
    ],
  },
  "/blog/claude-managed-agents": {
    topic: "Claude Managed Agents",
    questions: [
      { q: "Should I use Claude Managed Agents or the Agent SDK?", askFor: "where my agent must run, my data rules, and whether I use other model providers" },
      { q: "Estimate my Claude Managed Agents cost", askFor: "model, session length, and tokens per session" },
      { q: "Design a Managed Agents setup for my use case", askFor: "the task, tools it needs, and how long it runs" },
      { q: "How do I keep a hosted agent safe and on budget?", askFor: "which tools and data the agent can touch" },
    ],
  },
  "/blog/ai-guardrails": {
    topic: "AI guardrails",
    questions: [
      { q: "Which guardrails does my LLM app or agent actually need?", askFor: "what my app does, its inputs, and which tools or data it can touch" },
      { q: "NeMo Guardrails vs Guardrails AI vs Llama Guard: which should I use?", askFor: "my stack, latency budget, and what I need to block" },
      { q: "How do I protect my agent's tool calls from prompt injection?", askFor: "which tools my agent calls and where untrusted text enters" },
      { q: "How do I test my guardrails for false positives and misses?", askFor: "my traffic and what a wrong block versus a missed attack costs me" },
    ],
  },
  "/blog/ivfflat-vs-hnsw-pgvector": {
    topic: "IVFFlat vs HNSW for pgvector",
    questions: [
      { q: "Should I use IVFFlat or HNSW for my pgvector table?", askFor: "how many rows and dimensions I have, whether the table keeps growing, and whether build time or query recall matters more" },
      { q: "Why did my IVFFlat recall drop after I added more rows?", askFor: "roughly how many rows I added after the index was built and whether I've run a REINDEX since" },
      { q: "What m, ef_construction, and ef_search should I use for my HNSW index?", askFor: "my vector count, dimensions, and latency budget per query" },
      { q: "How do I measure recall of my approximate index against exact search?", askFor: "which pgvector index I'm using and how I'm running queries today" },
    ],
  },
  "/ai-engineering-roadmap": {
    topic: "the AI engineer roadmap",
    questions: [
      { q: "Turn this roadmap into a week-by-week plan for me", askFor: "my background, Python level, hours per week, target role, and deadline" },
      { q: "Which phases can I skip or speed through?", askFor: "what I already know and have built" },
      { q: "Which portfolio projects would get me hired as an AI engineer?", askFor: "my experience and the kind of company I'm targeting" },
      { q: "How long will it realistically take me to become an AI engineer?", askFor: "my starting point and weekly hours" },
    ],
  },
};

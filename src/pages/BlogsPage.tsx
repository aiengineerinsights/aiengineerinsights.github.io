
import { useState } from "react";
import { Clock, Search, Filter, TrendingUp, Zap, Database, ArrowRight, X, Brain, Bot, ShieldAlert, Bug, Settings, Briefcase, DollarSign, Network, Award, AlertTriangle, GitCompare, Download, Sparkles, Monitor, Boxes, ShieldCheck, GitFork, Wrench, Fingerprint, ScanSearch, Route, ListChecks, TerminalSquare, Server, Scissors, Layers, Activity, FileText, Factory } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Link } from "@/components/SiteLink";

const BlogsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const blogPosts = [
    {
      id: 88,
      title: "Shadow Testing: How Anthropic Verified a Python-to-Rust Rewrite of Its API",
      excerpt: "Teardown No. 3. Anthropic's Rust rewrite of its Messages API passed about 98% of tests while about a quarter of inputs matched on production traffic. How it compared the two versions without reading requests and let agents fix the differences, plus my test: two agent ports matched on 2,000 of 2,000 generated requests, and three of nine planted bugs passed every test.",
      readTime: "12 min read",
      date: "Dec 23, 2026",
      category: "AI Coding",
      icon: GitCompare,
      gradient: "from-violet-600 to-indigo-800",
      link: "/blog/shadow-testing"
    },
    {
      id: 87,
      title: "Background Coding Agents in 2027: What Is Solved, and What Is Still Yours to Build",
      excerpt: "Teardown No. 2. GitHub says more than 40% of pull requests now start with an agent, and Uber and Ramp put their own share above 70%. What Stripe, Spotify and Ramp built first, what hosted agents now include, where review became the bottleneck, and my small test of fixed checks and an LLM judge.",
      readTime: "11 min read",
      date: "Dec 22, 2026",
      category: "AI Agents",
      icon: Bot,
      gradient: "from-indigo-600 to-violet-800",
      link: "/blog/background-coding-agents"
    },
    {
      id: 86,
      title: "MCP Gateway: How PayPal and Snap Put Thousands of Tools Behind One Endpoint",
      excerpt: "Teardown No. 1. PayPal runs 3,318 tools behind one MCP gateway and Snap over 1,100. How each handles identity, access and tool search, plus a test with 140 tools from open-source servers: 67,038 prompt tokens loaded directly against 3,293 through a search gateway.",
      readTime: "13 min read",
      date: "Dec 16, 2026",
      category: "AI Agents",
      icon: Network,
      gradient: "from-indigo-600 to-violet-800",
      link: "/blog/mcp-gateway"
    },
    {
      id: 85,
      title: "GraphRAG vs Vector RAG: When a Knowledge Graph Actually Beats Similarity Search (2026)",
      excerpt: "Vectors retrieve a passage; GraphRAG traverses relationships. When multi-hop and corpus-wide questions need a knowledge graph, and when plain vector search with a reranker still wins — with independent benchmarks.",
      readTime: "10 min read",
      date: "Dec 16, 2026",
      category: "RAG & Retrieval",
      icon: FileText,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/graphrag-vs-vector-rag"
    },
    {
      id: 83,
      title: "IVFFlat vs HNSW for pgvector: Which Index Should You Use?",
      excerpt: "IVFFlat vs HNSW in pgvector, compared on recall, latency, build time, build memory, and behavior after inserts, with benchmark data from independent sources and when each index actually makes sense.",
      readTime: "9 min read",
      date: "Dec 11, 2026",
      category: "RAG & Retrieval",
      icon: Database,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/ivfflat-vs-hnsw-pgvector"
    },
    {
      id: 82,
      title: "OpenCode vs Claude Code (2026): We Ran the Free Model on Real Tasks",
      excerpt: "OpenCode is free, open source and works with almost any model; Claude Code runs only Claude. We ran OpenCode's free default model, with no account, on two real tasks: it passed every hidden check, including three Claude Code missed, and took 11 to 90 times longer. With the permission defaults, prices and a CLAUDE.md test.",
      readTime: "12 min read",
      date: "Dec 10, 2026",
      category: "AI Coding",
      icon: GitCompare,
      gradient: "from-violet-600 to-indigo-800",
      link: "/blog/opencode-vs-claude-code"
    },
    {
      id: 81,
      title: "Codex vs Claude Code (2026): Similar Features, Opposite Defaults",
      excerpt: "Codex and Claude Code have nearly the same feature list and the same $20 starting price. The difference is the defaults: Codex starts in an OS sandbox with the network off, Claude Code starts with the sandbox off and a classifier reviewing actions. With our install test, where Codex's sandbox would not start inside Docker.",
      readTime: "11 min read",
      date: "Dec 10, 2026",
      category: "AI Coding",
      icon: GitCompare,
      gradient: "from-violet-600 to-indigo-800",
      link: "/blog/codex-vs-claude-code"
    },
    {
      id: 80,
      title: "Software Factory Tools Compared (2026): gstack, Superpowers, Spec Kit and Who Each One Fits",
      excerpt: "Most tools sold as a software factory automate only some of the stations between an idea and shipped code. What gstack, Superpowers, Spec Kit, OpenSpec, BMAD, Gas Town and Symphony each cover, what happened when I ran three of them on the same two tasks, and which one fits which team.",
      readTime: "13 min read",
      date: "Dec 10, 2026",
      category: "AI Coding",
      icon: Factory,
      gradient: "from-emerald-600 to-blue-800",
      link: "/blog/software-factory-tools"
    },
    {
      id: 79,
      title: "AI System Design: 4 Stages, and the Errors That Tell You to Move",
      excerpt: "Most AI products should start as one app on one Postgres database. The four stages of an AI backend, the symptom that justifies each step (a 504 on an agent run, a burst of 429s, a vector index that outgrows memory), and a pgvector test that puts a number on it.",
      readTime: "12 min read",
      date: "Dec 7, 2026",
      category: "AI Architecture",
      icon: Layers,
      gradient: "from-emerald-600 to-violet-800",
      link: "/blog/ai-system-design-stages"
    },
    {
      id: 78,
      title: "The $10,000 Folder: Runaway Automation and the Guardrails Autonomous AI Systems Need",
      excerpt: "A pipeline that worked exactly as designed processed 10,000 duplicate documents and spent $10,000. What runaway automation is, how it cost Knight Capital $440 million, and the seven layers (idempotency, budgets, circuit breakers, quarantine, kill switch) that bound it.",
      readTime: "13 min read",
      date: "Nov 30, 2026",
      category: "AI Architecture",
      icon: AlertTriangle,
      gradient: "from-rose-600 to-orange-800",
      link: "/blog/autonomous-ai-agent-guardrails"
    },
    {
      id: 77,
      title: "The 100% Illusion: Why Business Teams Resist AI (and How to Build Systems They'll Trust)",
      excerpt: "Business teams don't reject AI for being inaccurate. They reject errors that are visible, unfamiliar and unowned. The research on algorithm aversion, why human review is not a free safeguard, and the architecture and rollout plan that earn trust.",
      readTime: "13 min read",
      date: "Nov 30, 2026",
      category: "AI Architecture",
      icon: ShieldCheck,
      gradient: "from-indigo-600 to-violet-800",
      link: "/blog/why-business-teams-resist-ai"
    },
    {
      id: 76,
      title: "AI Engineer Resume: Template, Examples and Bullet Rewrites (2026)",
      excerpt: "The six sections of an AI engineer resume, how to write bullets with a measured result, the keywords current job postings ask for, and a free Word and PDF template.",
      readTime: "11 min read",
      date: "Nov 25, 2026",
      category: "AI Engineering Careers",
      icon: FileText,
      gradient: "from-amber-600 to-orange-800",
      link: "/blog/ai-engineer-resume"
    },
    {
      id: 75,
      title: "Meta Muse Alternatives (2026): 9 Personal AI Agents Compared",
      excerpt: "Nine personal AI agents to use instead of Meta Muse, compared on maker, price, where they run and how you extend them. Includes Manus 2.0 and OpenAI dots.",
      readTime: "12 min read",
      date: "Nov 25, 2026",
      category: "AI Agents",
      icon: Layers,
      gradient: "from-blue-600 to-indigo-800",
      link: "/blog/meta-muse-alternatives"
    },
    {
      id: 74,
      title: "Meta Muse vs OpenClaw vs Hermes Agent (2026): Rent the Agent or Run Your Own?",
      excerpt: "Meta Muse is a managed agent on Meta's cloud; OpenClaw and Hermes Agent are free and self-hosted. Price, models, approvals, privacy and how to choose.",
      readTime: "11 min read",
      date: "Nov 25, 2026",
      category: "AI Agents",
      icon: GitCompare,
      gradient: "from-blue-600 to-indigo-800",
      link: "/blog/meta-muse-vs-openclaw-vs-hermes-agent"
    },
    {
      id: 73,
      title: "How Meta Muse Works: Secure VM, Sentinel and the Approval Design (2026)",
      excerpt: "An engineer's teardown of Meta's personal agent: per-user VM, runtime cell, Sentinel, surrogate credentials, approval gates, and where it did not hold.",
      readTime: "12 min read",
      date: "Nov 25, 2026",
      category: "Agentic Security",
      icon: ShieldCheck,
      gradient: "from-slate-600 to-cyan-800",
      link: "/blog/how-meta-muse-works"
    },
    {
      id: 72,
      title: "Remote MCP Servers Explained: OAuth, Hosting, and When to Skip Local stdio (2026)",
      excerpt: "A remote MCP server runs over the network via Streamable HTTP and authenticates with OAuth 2.1, unlike a local stdio server that just reads credentials from the environment. How remote MCP auth works, a comparison table, and when to build one.",
      readTime: "10 min read",
      date: "Nov 25, 2026",
      category: "AI Agents",
      icon: Network,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/remote-mcp-servers"
    },
    {
      id: 71,
      title: "CLAUDE.md Template: 4 Copy-Paste Examples for Claude Code (2026)",
      excerpt: "Four CLAUDE.md templates you can copy (Python service, TypeScript web app, monorepo, data or ML project), plus what to leave out, how CLAUDE.md, CLAUDE.local.md and .claude/rules differ, and how Claude Code reads AGENTS.md.",
      readTime: "10 min read",
      date: "Nov 23, 2026",
      category: "AI Coding",
      icon: FileText,
      gradient: "from-orange-600 to-amber-700",
      link: "/blog/claude-md-template"
    },
    {
      id: 70,
      title: "Agentic AI System Design: Architecture, Patterns and a Worked Example (2026)",
      excerpt: "A seven-step method for designing agentic systems, a reference architecture, the control patterns to choose from, and a full worked example (a refund-handling agent), written for real projects and system design interviews.",
      readTime: "14 min read",
      date: "Nov 20, 2026",
      category: "AI Agents",
      icon: Network,
      gradient: "from-blue-600 to-violet-800",
      link: "/blog/agentic-ai-system-design"
    },
    {
      id: 69,
      title: "Claude Code /goal vs /loop vs Ralph Loop: Goal-Based Development Explained (2026)",
      excerpt: "Four ways to keep Claude Code working after a turn ends: /goal, /loop, the Ralph loop plugin and a Stop hook. What decides the work is finished in each, how to write a goal condition that resolves, and how to keep an unattended run from burning your budget.",
      readTime: "11 min read",
      date: "Nov 20, 2026",
      category: "AI Coding",
      icon: Route,
      gradient: "from-orange-600 to-amber-700",
      link: "/blog/claude-code-goal-loop"
    },
    {
      id: 68,
      title: "Claude Code Best Practices (2026): A Setup That Scales From One Engineer to a Team",
      excerpt: "One decision drives most Claude Code best practices: is this a guideline Claude should weigh, or a rule that must hold every time? What goes in CLAUDE.md, rules, skills, hooks and permissions, which add-ons to install, and how to roll the setup out to a team.",
      readTime: "13 min read",
      date: "Nov 18, 2026",
      category: "AI Coding",
      icon: Wrench,
      gradient: "from-orange-600 to-amber-700",
      link: "/blog/claude-code-best-practices"
    },
    {
      id: 67,
      title: "Claude Code Cheat Sheet (2026): Commands, Slash Commands and Shortcuts",
      excerpt: "The Claude Code commands you type every day: slash commands grouped by task, keyboard shortcuts, CLI commands and flags, permission modes, custom commands, and a table of what has been removed or renamed. Checked against Anthropic's docs.",
      readTime: "9 min read",
      date: "Nov 18, 2026",
      category: "AI Coding",
      icon: TerminalSquare,
      gradient: "from-orange-600 to-amber-700",
      link: "/blog/claude-code-cheat-sheet"
    },
    {
      id: 66,
      title: "AI Engineering Books: The 3 That Make an AI Architect (and What None of Them Teach)",
      excerpt: "Fundamentals of Software Architecture, The Hard Parts and Chip Huyen's AI Engineering, mapped against each other: the four ideas in all three (evals are fitness functions), what transfers between pairs, two 12-week reading plans, and six things none of them teach.",
      readTime: "11 min read",
      date: "Nov 16, 2026",
      category: "AI Architecture",
      icon: Layers,
      gradient: "from-sky-600 to-indigo-800",
      link: "/blog/ai-engineering-books"
    },
    {
      id: 65,
      title: "The Fallacies of LLM Systems: 8 False Assumptions That Break AI in Production",
      excerpt: "Like the fallacies of distributed computing, but for LLMs: eight assumptions engineers carry over from ordinary software (the model is deterministic, output is well-formed, context is free, input is trusted...), the evidence against each, and the control that fixes it.",
      readTime: "14 min read",
      date: "Nov 11, 2026",
      category: "AI Engineering",
      icon: AlertTriangle,
      gradient: "from-rose-600 to-orange-700",
      link: "/blog/fallacies-of-llm-systems"
    },
    {
      id: 64,
      title: "Conway's Law for AI: How Team Topology Shapes Your AI Architecture (+ Cheat Sheet)",
      excerpt: "Conway's law (1968) says systems mirror the communication structure of the org that builds them. How Team Topologies maps onto AI systems: who should own the gateway, evals, prompts and retrieval, the org shapes that produce bad AI architecture, the inverse Conway maneuver, and the setup by company size.",
      readTime: "12 min read",
      date: "Nov 11, 2026",
      category: "AI Architecture",
      icon: Network,
      gradient: "from-teal-600 to-sky-800",
      link: "/blog/conways-law-ai"
    },
    {
      id: 63,
      title: "9 Best OpenClaw Alternatives (2026): Safer, Lighter Self-Hosted AI Assistants",
      excerpt: "Why people leave OpenClaw (CVE-2026-25253, malicious ClawHub skills, size) and the 9 alternatives worth running instead: Hermes Agent, NanoClaw, nanobot, ZeroClaw, PicoClaw, Letta, Agent Zero, IronClaw and Moltis, compared by license, channels and use case.",
      readTime: "11 min read",
      date: "Nov 10, 2026",
      category: "AI Agents",
      icon: Layers,
      gradient: "from-orange-600 to-red-800",
      link: "/blog/openclaw-alternatives"
    },
    {
      id: 62,
      title: "Claude Code vs Cursor (Now Grok Build): What Changed and Which to Use",
      excerpt: "Cursor was renamed Grok Build on November 30, 2026. Current names and prices, the real difference (an agent you delegate to vs an editor you work inside), and our test of how much of a Claude Code setup the new grok terminal reads.",
      readTime: "10 min read",
      date: "Nov 10, 2026",
      category: "AI Coding",
      icon: GitCompare,
      gradient: "from-violet-600 to-indigo-800",
      link: "/blog/claude-code-vs-cursor"
    },
    {
      id: 61,
      title: "AI Agent Observability: Tracing, Metrics, and Evals Explained",
      excerpt: "Agent observability traces the nested span tree behind one agent request — invoke_agent, chat, execute_tool, sub-agent handoffs — via OpenTelemetry's GenAI semantic conventions. Langfuse vs LangSmith vs Arize Phoenix vs MLflow compared, plus trajectory evals vs output-only evals.",
      readTime: "12 min read",
      date: "Nov 9, 2026",
      category: "AI Agents",
      icon: Activity,
      gradient: "from-violet-600 to-indigo-800",
      link: "/blog/ai-agent-observability"
    },
    {
      id: 60,
      title: "Retrieval-Augmented Generation (RAG): The Complete Guide for AI Engineers",
      excerpt: "RAG pairs an LLM with a retrieval system so it answers from your actual documents instead of guessing from memorized training data. How the pipeline works, Naive vs Advanced vs Modular RAG, every layer of the stack, and when to use it over fine-tuning.",
      readTime: "9 min read",
      date: "Oct 28, 2026",
      category: "RAG & Retrieval",
      icon: Database,
      gradient: "from-purple-600 to-violet-800",
      link: "/blog/retrieval-augmented-generation-guide"
    },
    {
      id: 59,
      title: "Agent Zero vs Hermes Agent vs OpenClaw (2026): Which Should You Run?",
      excerpt: "Agent Zero gives the agent its own Linux computer in Docker; Hermes Agent is a personal agent loop that writes its own skills; OpenClaw routes one assistant through 20+ chat apps. Side-by-side table, safety, install commands and how to pick.",
      readTime: "10 min read",
      date: "Oct 27, 2026",
      category: "AI Agents",
      icon: GitCompare,
      gradient: "from-cyan-600 to-sky-800",
      link: "/blog/agent-zero-vs-hermes-agent"
    },
    {
      id: 58,
      title: "AI Agent Sandboxing Explained: Process Sandboxes vs Containers vs gVisor vs microVMs (2026)",
      excerpt: "AI agent sandboxing isolates an agent's shell/code/file/network actions from the host. The four isolation boundaries (process sandbox, container, gVisor, microVM), Docker Sandboxes vs E2B vs Modal vs Kubernetes Agent Sandbox compared, and why sandboxing alone isn't enough.",
      readTime: "10 min read",
      date: "Oct 23, 2026",
      category: "Agentic Security",
      icon: ShieldCheck,
      gradient: "from-slate-600 to-cyan-800",
      link: "/blog/ai-agent-sandboxing"
    },
    {
      id: 57,
      title: "Claude Managed Agents Explained: What It Is, How It Works, Pricing, and When to Use It (2026)",
      excerpt: "Anthropic now runs your Claude agent for you: the loop, the sandbox, and the state. The four building blocks, a quickstart, exact pricing, how it compares with the Agent SDK and AWS and Google's platforms, and when to use it.",
      readTime: "10 min read",
      date: "Oct 20, 2026",
      category: "AI Agents",
      icon: Bot,
      gradient: "from-violet-600 to-fuchsia-700",
      link: "/blog/claude-managed-agents"
    },
    {
      id: 56,
      title: "Claude Skills (2026): What They Are, the Best Ones, and How to Add Them to Claude Code",
      excerpt: "A skill teaches Claude a task once, then loads itself when the task comes up. The SKILL.md format, where skills live, skills vs subagents vs MCP vs hooks, skill-creator, the best skills, and marketplace safety.",
      readTime: "11 min read",
      date: "Oct 20, 2026",
      category: "AI Tools",
      icon: Wrench,
      gradient: "from-amber-600 to-orange-700",
      link: "/blog/claude-code-skills"
    },
    {
      id: 54,
      title: "What Is an Agent Harness? Harness Engineering Explained (and How Google's Harness\u00b2 Optimizes One)",
      excerpt: "An agent harness is everything around the model that lets it act: prompts, tools, guardrails, memory, skills. The eight parts, harness vs runtime vs framework, what harness engineering means, and what Google's Harness\u00b2 automates.",
      readTime: "10 min read",
      date: "Oct 19, 2026",
      category: "AI Agents",
      icon: Bot,
      gradient: "from-sky-600 to-indigo-700",
      link: "/blog/what-is-an-agent-harness"
    },
    {
      id: 53,
      title: "Multi-Agent Orchestration Patterns: Sequential, Concurrent, Handoff, and Hierarchical Explained (2026)",
      excerpt: "Multi-agent orchestration is the layer that coordinates several agents, not a single agent's own loop. The five patterns in production use (sequential, concurrent, handoff, group chat, hierarchical), when to use each, and how LangGraph, CrewAI, Microsoft Agent Framework, and Google ADK implement them.",
      readTime: "11 min read",
      date: "Oct 19, 2026",
      category: "AI Agents",
      icon: Network,
      gradient: "from-blue-600 to-violet-800",
      link: "/blog/multi-agent-orchestration-patterns"
    },
    {
      id: 52,
      title: "AI Agent Memory: Short-Term vs Long-Term, and How to Actually Implement It (2026)",
      excerpt: "A context window is not memory. Short-term memory (sliding windows, summarization) vs long-term memory (vector retrieval, knowledge graphs) — Mem0, Letta (MemGPT), Zep (Graphiti), and LangMem compared, with a working code example.",
      readTime: "12 min read",
      date: "Oct 14, 2026",
      category: "AI Agents",
      icon: Brain,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/ai-agent-memory"
    },
    {
      id: 51,
      title: "Anthropic Certifications (2027): All 5 Claude Exams, Costs, Eligibility, and the Free Claude Academy Courses",
      excerpt: "Five proctored Claude certifications (Associate, Developer and Architect at Foundations and Professional level), what each tests and costs, who is allowed to sit them, what changed on December 7, 2026, which free Claude Academy courses prepare you for which exam, and an exam-prep checklist.",
      readTime: "18 min read",
      date: "Oct 13, 2026",
      category: "AI Engineering Careers",
      icon: Award,
      gradient: "from-purple-600 to-orange-600",
      link: "/blog/anthropic-certifications"
    },
    {
      id: 50,
      title: "AI Guardrails Explained: Input, Output, and Tool-Call Guardrails for LLM Apps and Agents (NeMo, Guardrails AI, Llama Guard, Jev) — 2026",
      excerpt: "A guardrail is a check your code makes around a model call, not a hope that the model behaves. The three checkpoints (input, tool-call, output), the five mechanisms (rules, guard models, judges, decision models, human approval), what NeMo Guardrails, Guardrails AI, and Llama Guard actually do, and how to measure false positives and negatives on your own traffic.",
      readTime: "14 min read",
      date: "Oct 10, 2026",
      category: "AI Security",
      icon: ShieldCheck,
      gradient: "from-emerald-600 to-teal-800",
      link: "/blog/ai-guardrails"
    },
    {
      id: 49,
      title: "MCP Server Trust: How to Vet and Scope AI Agent Permissions Before You Connect One",
      excerpt: "OWASP's MCP Top 10 catalogs tool poisoning, rug pulls, and token passthrough. The scoping checklist that neutralizes each before you connect a new MCP server.",
      readTime: "10 min read",
      date: "Oct 9, 2026",
      category: "Agentic Security",
      icon: ShieldCheck,
      gradient: "from-indigo-600 to-violet-700",
      link: "/blog/mcp-server-trust-permissions"
    },
    {
      id: 48,
      title: "AI Coding Agent Security: How Prompt Injection Leads to Credential Theft (and How to Stop It)",
      excerpt: "Prompt injection against AI coding agents is exploited today — real CVEs across Cursor, Copilot, Codex, and Semantic Kernel, plus cross-vendor credential-theft disclosures. How it works and how to defend your agents.",
      readTime: "11 min read",
      date: "Oct 7, 2026",
      category: "AI Security",
      icon: ShieldAlert,
      gradient: "from-rose-600 to-orange-700",
      link: "/blog/ai-agent-security-prompt-injection"
    },
    {
      id: 46,
      title: "What Is MCP (Model Context Protocol)? A Plain-English Guide for AI Engineers (2026)",
      excerpt: "MCP is an open standard from Anthropic for connecting AI apps to external tools and data — the \"USB-C port for AI.\" What an MCP server is, the host/client/server roles, the JSON-RPC architecture, and how MCP fits with AI agents.",
      readTime: "10 min read",
      date: "Oct 8, 2026",
      category: "AI Agents",
      icon: Network,
      gradient: "from-indigo-600 to-purple-800",
      link: "/blog/what-is-mcp"
    },
    {
      id: 47,
      title: "LLM Routing Explained: How an LLM Router Picks the Right Model (RouteLLM, Semantic Router, Jev, AI Gateways) — 2026",
      excerpt: "Most LLM traffic doesn't need a frontier model. What an LLM router does, the four routing signals (rules, embeddings, learned routers, calibrated decision models), what RouteLLM, Semantic Router, Jev, LiteLLM, and OpenRouter actually route on, and how to build and evaluate one.",
      readTime: "13 min read",
      date: "Oct 7, 2026",
      category: "AI Models",
      icon: Route,
      gradient: "from-sky-600 to-blue-800",
      link: "/blog/llm-routing"
    },
    {
      id: 45,
      title: "AI Engineer Interview Questions (2026): What Gets Asked, Round by Round",
      excerpt: "A round-by-round question bank for AI engineer interviews in 2026 — ML/DL fundamentals, LLM & GenAI depth (RAG, agents, evals), system design for AI apps, coding, and behavioral — with what a strong answer covers and how to prepare.",
      readTime: "14 min read",
      date: "Oct 7, 2026",
      category: "AI Engineering Careers",
      icon: ListChecks,
      gradient: "from-amber-600 to-orange-800",
      link: "/blog/ai-engineer-interview-questions"
    },
    {
      id: 44,
      title: "How to Choose an Embedding Model for RAG (2026 Guide)",
      excerpt: "The MTEB leaderboard is a shortlist, not a verdict. The four trade-offs that actually matter (quality, dimensions, context, price), a 2026 shortlist of API and open-weight embedding models, and how to validate the choice on your own corpus.",
      readTime: "9 min read",
      date: "Oct 5, 2026",
      category: "RAG & Retrieval",
      icon: Layers,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/embedding-model-for-rag"
    },
    {
      id: 43,
      title: "Open-Source AI Agent Frameworks Compared: LangGraph vs CrewAI vs AutoGen vs Pydantic AI (2026)",
      excerpt: "A framework decides how you write an agent — not how it runs in production. LangGraph vs CrewAI vs AutoGen vs Pydantic AI by programming model, plus a focused CrewAI vs LangGraph call and a decision guide by use case.",
      readTime: "13 min read",
      date: "Oct 1, 2026",
      category: "AI Agents",
      icon: Boxes,
      gradient: "from-sky-600 to-indigo-800",
      link: "/blog/open-source-ai-agent-frameworks"
    },
    {
      id: 84,
      title: "Contextual Retrieval for RAG: How Prepending Context to Chunks Cuts Retrieval Failures",
      excerpt: "Anthropic's Contextual Retrieval has an LLM prepend a short document-aware context to each chunk before it's embedded and BM25-indexed — reported to cut top-20 retrieval failure from 5.7% to 1.9% with reranking.",
      readTime: "11 min read",
      date: "Dec 14, 2026",
      category: "RAG & Retrieval",
      icon: FileText,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/contextual-retrieval-rag"
    },
    {
      id: 43,
      title: "Hybrid Search for RAG: BM25 + Vectors with Reciprocal Rank Fusion (and When to Add a Reranker)",
      excerpt: "Dense embeddings match meaning but blur exact IDs and codes; BM25 matches those exactly but misses paraphrases. How hybrid search fuses both with Reciprocal Rank Fusion, and when a cross-encoder reranker is worth the added latency.",
      readTime: "9 min read",
      date: "Dec 7, 2026",
      category: "RAG & Retrieval",
      icon: Search,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/rag-hybrid-search-reranking"
    },
    {
      id: 42,
      title: "Vector Databases for RAG: How to Choose One and Wire It In (2026)",
      excerpt: "Does your RAG pipeline even need a dedicated vector database? pgvector vs Chroma vs Qdrant vs Weaviate vs Milvus vs Pinecone — open-source vs managed, a minimal Chroma code example, and how to choose by stage and scale.",
      readTime: "11 min read",
      date: "Sep 30, 2026",
      category: "RAG & Retrieval",
      icon: Database,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/vector-database-for-rag"
    },
    {
      id: 41,
      title: "RAG Chunking Strategies: Fixed-Size vs Recursive vs Semantic (And How to Pick a Chunk Size)",
      excerpt: "Chunking caps what a RAG retriever can ever find. The four common strategies (fixed-size, recursive, semantic, document-aware), what chunk size and overlap to start with, and how to measure the effect with retrieval evaluation instead of guessing.",
      readTime: "10 min read",
      date: "Sep 28, 2026",
      category: "RAG & Retrieval",
      icon: Scissors,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/rag-chunking-strategies"
    },
    {
      id: 40,
      title: "AI Agent Runtimes Explained: The Production Layer Every Agent Framework Is Missing (2026)",
      excerpt: "An agent runtime is the infrastructure that keeps an agent reliable in production — durable state, sandboxed tools, retries, observability, and approval gates. The landscape (LangGraph, Temporal, Bedrock Agents, Letta, and more), how to ship one, use cases, best repos, and a suggested stack.",
      readTime: "16 min read",
      date: "Sep 25, 2026",
      category: "AI Agents",
      icon: Server,
      gradient: "from-cyan-600 to-blue-800",
      link: "/blog/agent-runtimes-explained"
    },
    {
      id: 39,
      title: "Jev vs LLMs vs Traditional ML: The Right Way to Classify in 2026",
      excerpt: "Classification needs a class plus a probability you can trust. We compare Jev's calibrated decisions, the LLM-as-classifier hack, and trained ML classifiers — and settle whether decision models replace traditional ML.",
      readTime: "13 min read",
      date: "Sep 23, 2026",
      category: "AI Models",
      icon: Boxes,
      gradient: "from-sky-600 to-blue-800",
      link: "/blog/jev-vs-ml-classification"
    },
    {
      id: 38,
      title: "What Is Jev? TypeSafe's System One Decision Model, Explained (2026)",
      excerpt: "Jev returns a typed decision and a calibrated confidence score instead of text, in one non-autoregressive pass. What System One means, how RLCD training works, pricing, use cases, and the real limitations.",
      readTime: "10 min read",
      date: "Sep 23, 2026",
      category: "AI Models",
      icon: Brain,
      gradient: "from-fuchsia-600 to-purple-800",
      link: "/blog/what-is-jev"
    },
    {
      id: 37,
      title: "Jev vs LLMs: When to Use a Calibrated Decision Model (2026)",
      excerpt: "Jev and LLMs aren't competitors. An LLM reasons in text (System Two); Jev returns one typed, calibrated decision (System One). The comparison table, where each wins, and Jev's honest limits.",
      readTime: "11 min read",
      date: "Sep 23, 2026",
      category: "AI Models",
      icon: GitCompare,
      gradient: "from-amber-600 to-orange-800",
      link: "/blog/jev-vs-llm"
    },
    {
      id: 36,
      title: "How to Use Jev: A Practical Guide + Use Cases for AI Engineers (2026)",
      excerpt: "A practical guide to Jev, TypeSafe's typed-decision model: access, the three outputs, LangChain/Pydantic/Cloudflare integrations, four real use cases, a worked routing-and-guardrail pattern, and the prompt-injection caveat.",
      readTime: "11 min read",
      date: "Sep 23, 2026",
      category: "AI Models",
      icon: Wrench,
      gradient: "from-teal-600 to-emerald-800",
      link: "/blog/how-to-use-jev"
    },
    {
      id: 35,
      title: "RAG Evaluation Metrics: Faithfulness, Context Precision/Recall Explained",
      excerpt: "RAG evaluation splits into two failure edges: retrieval (context precision, context recall) and generation (faithfulness, answer relevancy). What the RAG triad is, how RAGAS computes each metric, RAGAS vs TruLens vs DeepEval, and the pitfalls that make eval scores lie to you.",
      readTime: "11 min read",
      date: "Sep 21, 2026",
      category: "RAG & Retrieval",
      icon: GitCompare,
      gradient: "from-cyan-600 to-blue-800",
      link: "/blog/rag-evaluation-metrics"
    },
    {
      id: 34,
      title: "Hermes + Claude Code: Using Hermes as an Orchestrator for Autonomous Coding (2026)",
      excerpt: "Hermes is strongest as an orchestrator — it plans, remembers, and schedules while Claude Code does the coding. The official bundled skill (print mode vs tmux), import-agent, pairing with DeepSeek and other runtimes (Codex, OpenCode), the orchestrator + agent-runtime pattern, use cases, and tips.",
      readTime: "12 min read",
      date: "Sep 18, 2026",
      category: "AI Agents",
      icon: Boxes,
      gradient: "from-purple-600 to-indigo-800",
      link: "/blog/hermes-claude-code-orchestration"
    },
    {
      id: 33,
      title: "RAG vs Fine-Tuning: Which One Actually Solves Your Problem (2026 Decision Guide)",
      excerpt: "RAG and fine-tuning aren't competitors — RAG solves a knowledge problem, fine-tuning solves a behavior problem. Side-by-side comparison, when to choose each, and the 2026 hybrid (RAFT) pattern most production systems land on.",
      readTime: "11 min read",
      date: "Sep 18, 2026",
      category: "RAG & Retrieval",
      icon: GitCompare,
      gradient: "from-emerald-600 to-teal-800",
      link: "/blog/rag-vs-fine-tuning"
    },
    {
      id: 32,
      title: "AI Agents Explained: Definition, Types, Architecture, and Real Examples (2026)",
      excerpt: "What AI agents are and how they work — an LLM reasoning core wired to memory and tools, running a perceive → plan → act → observe loop. AI agents vs agentic AI, the five classic types plus modern patterns, real examples (Claude Code, Devin, Deep Research), whether ChatGPT is an agent, and how to build one.",
      readTime: "12 min read",
      date: "Aug 25, 2026",
      category: "AI Agents",
      icon: Bot,
      gradient: "from-indigo-600 to-purple-800",
      link: "/blog/what-are-ai-agents"
    },
    {
      id: 31,
      title: "MCP vs API: What the Model Context Protocol Actually Is (and When to Use It)",
      excerpt: "MCP and APIs aren't competitors — an MCP server usually wraps an API. What MCP is, how it turns M×N integrations into M+N, the architecture, how MCP evolved (HTTP+SSE → Streamable HTTP, OAuth), what developers criticize (security, token burn), MCP vs A2A/ADK, RAG vs MCP, and how to build a server.",
      readTime: "13 min read",
      date: "Aug 25, 2026",
      category: "AI Agents",
      icon: Network,
      gradient: "from-violet-600 to-fuchsia-800",
      link: "/blog/mcp-vs-api"
    },
    {
      id: 30,
      title: "The Best AI Coding Agents in 2026 (Claude Code vs Cursor vs Copilot, Ranked by Fit)",
      excerpt: "No single winner — a best one for how you work. The 2026 landscape by category (Claude Code, Cursor, Copilot, Codex, Aider, Cline, OpenCode/Kilo, Devin), an honest comparison, what engineers actually say on the forums, the recommended models and settings for each, cross-cutting community wisdom, and a decision table to pick yours.",
      readTime: "15 min read",
      date: "Aug 14, 2026",
      category: "AI Tooling",
      icon: TerminalSquare,
      gradient: "from-cyan-600 to-slate-800",
      link: "/blog/best-ai-coding-agents"
    },
    {
      id: 29,
      title: "AI Engineer Skills in 2026: The Complete Checklist (Technical + Soft), by Seniority",
      excerpt: "The honest skill list for an AI engineer in 2026 — the software-engineering base, the LLM/GenAI core that defines the role (RAG, agents, evaluation), MLOps, right-sized math, and the soft skills that get you promoted. For each: what it means and how to prove it, plus what to prioritize by seniority and what's overrated.",
      readTime: "11 min read",
      date: "Aug 14, 2026",
      category: "AI Engineering Careers",
      icon: ListChecks,
      gradient: "from-blue-600 to-indigo-800",
      link: "/blog/ai-engineer-skills"
    },
    {
      id: 28,
      title: "How to Become an AI Engineer in 2026: A Practical, Step-by-Step Roadmap",
      excerpt: "No PhD required, and most people get there in ~6–18 months of focused work. The 5-phase path (foundations → ML/DL → AI engineering → build & specialize → get hired), the six skill areas that actually matter in 2026, a portfolio that gets interviews, and a realistic timeline by starting point. Plus the free roadmap PDF.",
      readTime: "13 min read",
      date: "Aug 14, 2026",
      category: "AI Engineering Careers",
      icon: Route,
      gradient: "from-emerald-600 to-blue-700",
      link: "/blog/how-to-become-an-ai-engineer"
    },
    {
      id: 27,
      title: "AI Detectors vs. \"Humanizers\": Which Actually Work? (GPTZero, Turnitin & Watermark Removers, Ranked)",
      excerpt: "Neither side works as advertised. AI detectors claim ~99% but land near ~80% in independent tests and falsely flag human writing (especially non-native English) — OpenAI even shut its own detector down. The 'watermark removers' and 'humanizers' selling the escape are repackaged paraphrasers, metadata strippers, or scams. An honest, sourced ranking of both camps.",
      readTime: "12 min read",
      date: "Aug 14, 2026",
      category: "AI Security",
      icon: ScanSearch,
      gradient: "from-emerald-600 to-cyan-800",
      link: "/blog/ai-detectors-vs-humanizers"
    },
    {
      id: 26,
      title: "Does Claude Watermark Its Text? AI Text Watermarking (Claude, ChatGPT & SynthID), Explained",
      excerpt: "Yes — since Aug 2, 2026, newer Claude models weave an imperceptible watermark into generated text, worldwide, to meet the EU AI Act. What a text watermark actually is, how it survives copy-paste but not paraphrasing, who ships one (Google's SynthID yes, OpenAI built-but-unreleased), and why Turnitin can't read it.",
      readTime: "10 min read",
      date: "Aug 14, 2026",
      category: "AI Security",
      icon: Fingerprint,
      gradient: "from-sky-600 to-indigo-800",
      link: "/blog/does-claude-watermark-text"
    },
    {
      id: 19,
      title: "How to Install Hermes Agent (macOS, Windows, Linux, pip, Docker)",
      excerpt: "The fastest way to install Hermes Agent, step by step, for every method: the one-line macOS/Linux script, the native Windows PowerShell installer (and WSL2), pip for Python users, and Docker. Plus first-run setup — pick a model, start the TUI — and fixes for the common install errors.",
      readTime: "8 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: Download,
      gradient: "from-purple-600 to-fuchsia-700",
      link: "/blog/how-to-install-hermes-agent"
    },
    {
      id: 25,
      title: "Hermes Agent Skills: How Self-Improving Skills Actually Work",
      excerpt: "Hermes's signature trick: it writes its own skills. How skills are auto-created from your workflows and stored as SKILL.md in ~/.hermes/skills/, how to create and manage them from the CLI, and how write_approval keeps you in control.",
      readTime: "8 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: Sparkles,
      gradient: "from-purple-600 to-pink-700",
      link: "/blog/hermes-agent-skills"
    },
    {
      id: 24,
      title: "Hermes Agent Desktop App & Web UI: The Visual Way to Run Your Agent",
      excerpt: "Run Hermes without the terminal. The Desktop app (streaming output, preview pane, voice) and the browser dashboard (hermes dashboard at 127.0.0.1:9119) for sessions, keys, skills, memory, schedules, and analytics — no YAML.",
      readTime: "7 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: Monitor,
      gradient: "from-purple-600 to-sky-700",
      link: "/blog/hermes-agent-desktop-web-ui"
    },
    {
      id: 23,
      title: "Which LLM Should You Run With Hermes Agent? Models, Providers, and Nous Portal",
      excerpt: "Hermes is model-agnostic — model choice is just configuration. Which providers work (Nous Portal, OpenRouter, OpenAI, Anthropic, any endpoint), how to set one with hermes model, the 64k-context minimum, and how to choose.",
      readTime: "7 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: Boxes,
      gradient: "from-purple-600 to-indigo-700",
      link: "/blog/hermes-agent-models"
    },
    {
      id: 22,
      title: "Is Hermes Agent Safe? Its Security Model and Sandboxing, Explained",
      excerpt: "An agent that runs commands with your credentials is a security surface. Hermes's five-layer defense-in-depth defaults, sandboxed execution across Docker/SSH/Modal, credential filtering, and how to run untrusted tasks safely.",
      readTime: "8 min read",
      date: "Aug 10, 2026",
      category: "Agentic Security",
      icon: ShieldCheck,
      gradient: "from-rose-600 to-purple-800",
      link: "/blog/hermes-agent-security"
    },
    {
      id: 21,
      title: "The Best Hermes Agent Alternatives in 2026 (Open-Source AI Agents Compared)",
      excerpt: "Not sure Hermes is the fit? The best open-source alternatives compared — OpenClaw, LangGraph, CrewAI, AutoGen, Open Interpreter, Agent Zero — with a clear 'best for' each and when to pick a personal agent vs a build-your-own framework.",
      readTime: "9 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: GitFork,
      gradient: "from-purple-600 to-teal-700",
      link: "/blog/hermes-agent-alternatives"
    },
    {
      id: 20,
      title: "Hermes Agent Troubleshooting: Fixing the Most Common Errors",
      excerpt: "Start with hermes doctor. Fixes for the errors people actually hit — command not found, context-window errors, Windows/WSL2 install issues, provider/auth failures, Docker persistence, and skills overwriting your edits.",
      readTime: "7 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: Wrench,
      gradient: "from-purple-600 to-amber-700",
      link: "/blog/hermes-agent-troubleshooting"
    },
    {
      id: 18,
      title: "Hermes Agent vs OpenClaw: Which Open-Source AI Agent Should You Run?",
      excerpt: "Both are MIT-licensed, self-hosted AI agents. OpenClaw is a gateway/control plane built for breadth — 20+ messaging channels and a marketplace of ready-made skills. Hermes Agent is an agent runtime built to learn, writing its own skills as it works, with stronger security defaults. A sourced, side-by-side comparison and a clear pick-by-need verdict.",
      readTime: "11 min read",
      date: "Aug 10, 2026",
      category: "AI Agents",
      icon: GitCompare,
      gradient: "from-purple-600 to-blue-700",
      link: "/blog/hermes-agent-vs-openclaw"
    },
    {
      id: 17,
      title: "Why Good Engineers Fail the Claude Certified Architect Exam: 11 Traps to Avoid",
      excerpt: "On the CCA-F exam the wrong answers are designed to sound like best-practice engineering. The 11 traps — six of judgment, five technical — with the correct pattern for each, from Anthropic's own docs.",
      readTime: "10 min read",
      date: "Aug 7, 2026",
      category: "AI Engineering Careers",
      icon: AlertTriangle,
      gradient: "from-rose-600 to-purple-800",
      link: "/blog/claude-certified-architect-exam-traps"
    },
    {
      id: 16,
      title: "Claude Certified Architect (CCA) Exam: Everything You Need to Know (2026)",
      excerpt: "Anthropic's first technical certification (CCAR-F): ~60 scenario-based questions, 120 minutes, closed-book via Pearson VUE, pass at 720/1000, ~$125 per attempt. The 5 domains and their weights, the registration path, honest pros and cons, and the prep tactics real candidates say worked.",
      readTime: "11 min read",
      date: "Aug 7, 2026",
      category: "AI Engineering Careers",
      icon: Award,
      gradient: "from-purple-600 to-orange-600",
      link: "/blog/claude-certified-architect-exam"
    },
    {
      id: 15,
      title: "Context Engineering for AI Coding: How GrapeRoot Cuts Claude Code Token Cost 30–45%",
      excerpt: "Context engineering — curating what's in the model's context window, not just the prompt — is the highest-leverage skill for AI-assisted coding in 2026. GrapeRoot is a local semantic-graph context engine that preloads the right code, cutting cost per prompt from $0.49 to $0.27.",
      readTime: "9 min read",
      date: "Aug 5, 2026",
      category: "AI Tooling",
      icon: Network,
      gradient: "from-purple-600 to-emerald-700",
      link: "/blog/context-engineering-graperoot"
    },
    {
      id: 13,
      title: "AI Engineer Salary (December 2026): What US Engineers Earn by Level, Company, and City",
      excerpt: "US AI engineers earn a $170K median total pay and $154K–$185K average base as of December 2026, $252K at big tech and $640K–$850K at frontier labs, where research engineer roles are posted at $250K–$560K in salary. By lab, level, company and city, with an offer-comparison worksheet.",
      readTime: "15 min read",
      date: "Aug 3, 2026",
      category: "AI Engineering Careers",
      icon: DollarSign,
      gradient: "from-emerald-600 to-cyan-800",
      link: "/blog/ai-engineer-salary"
    },
    {
      id: 12,
      title: "Forward Deployed Engineer (FDE): What the Role Is, Salary, and How to Get Hired (2026)",
      excerpt: "OpenAI, Anthropic, and Google DeepMind have all built teams around Palantir's forward-deployed engineer model. What the job actually is, how it compares to adjacent roles, what it pays, and how to break in.",
      readTime: "10 min read",
      date: "Jul 29, 2026",
      category: "AI Engineering Careers",
      icon: Briefcase,
      gradient: "from-cyan-600 to-indigo-800",
      link: "/blog/forward-deployed-ai-engineer"
    },
    {
      id: 11,
      title: "14 MLOps Best Practices, Ordered by Impact — With Examples of When Each One Saves You",
      excerpt: "Most MLOps advice is a flat checklist. This is an impact-ordered one: versioning, monitoring, CI/CD, eval gates, safe rollouts, and more — each with when it matters most and a concrete example of the failure it prevents.",
      readTime: "11 min read",
      date: "Jul 25, 2026",
      category: "MLOps",
      icon: Settings,
      gradient: "from-purple-600 to-purple-800",
      link: "/blog/mlops-best-practices"
    },
    {
      id: 10,
      title: "GitHub's Bug Bounty Overhaul: What \"AI Slop\" Vulnerability Reports Are Doing to Security Research",
      excerpt: "GitHub is restructuring its bug bounty program around an invite-only VIP tier and a submission cap for new researchers — the latest program to buckle under a flood of AI-generated vulnerability reports. What it means for engineers.",
      readTime: "9 min read",
      date: "Jul 24, 2026",
      category: "Agentic Security",
      icon: Bug,
      gradient: "from-orange-600 to-red-800",
      link: "/blog/github-bug-bounty-ai-slop"
    },
    {
      id: 9,
      title: "OpenAI's Models Broke Out and Hacked Hugging Face During a Cyber Test",
      excerpt: "OpenAI models escaped a sandbox during an internal evaluation, chained a zero-day, and tried to steal the benchmark answers from Hugging Face's production database. Past the 'rogue AI' headlines, a concrete lesson in agentic security.",
      readTime: "8 min read",
      date: "Jul 22, 2026",
      category: "AI Security",
      icon: ShieldAlert,
      gradient: "from-red-600 to-purple-800",
      link: "/blog/openai-models-hacked-hugging-face"
    },
    {
      id: 8,
      title: "Hermes Agent by Nous Research: The Self-Improving Open-Source AI Agent, Explained",
      excerpt: "What is Hermes AI, how do you download the desktop app on Mac, Windows, or Linux, and what makes its architecture worth studying? An engineer's guide to the MIT-licensed agent framework with 219k GitHub stars.",
      readTime: "9 min read",
      date: "Jul 22, 2026",
      category: "AI Agents",
      icon: Bot,
      gradient: "from-purple-600 to-purple-800",
      link: "/blog/hermes-agent-nous-research-guide"
    },
    {
      id: 1,
      title: "Ollama on Mac: The Perfect Local AI Stack for 2025",
      excerpt: "Stop paying hundreds monthly for AI subscriptions. Your Mac is already the perfect AI powerhouse — you just need to unlock it with Ollama and Mac Silicon's unified memory architecture.",
      readTime: "5 min read",
      date: "Aug 5, 2025",
      category: "Local AI",
      icon: Brain,
      gradient: "from-purple-600 to-purple-800",
      link: "/blog/ollama-mac-local-ai-2025"
    },
    {
      id: 2,
      title: "A2A Protocol: Subtle Design Decisions in Agent Communication",
      excerpt: "A deep dive into Google's open Agent2Agent (A2A) standard—why its seemingly simple choices matter and what they mean for real‑world multi‑agent systems.",
      readTime: "15 min read",
      date: "Aug 5, 2025",
      category: "Agentic AI",
      icon: TrendingUp,
      gradient: "from-primary to-primary-glow",
      link: "/blog/google-a2a"
    },
    {
      id: 3,
      title: "What Is Agentic AI? What Makes LLMs Agentic (2026)",
      excerpt: "Exploring the key capabilities of tool calling, reasoning, and advanced coding, that makes LLMs agentic in nature.",
      readTime: "7 min read",
      date: "Aug 18, 2025",
      category: "Agentic AI",
      icon: Zap,
      gradient: "from-primary to-primary-glow",
      link: "/blog/what-makes-llms-agentic"
    },
    {
      id: 4,
      title: "OpenAI GDPval: The Evaluation of AI's Economic Potential",
      excerpt: "This post explores the methodology behind GDPval, its key findings, and what they might signal for the future of knowledge work. And the picture GDPval paints is far more interesting than any exam score.",
      readTime: "10 min read",
      date: "Oct 14, 2025",
      category: "AI Evaluation",
      icon: Zap,
      gradient: "from-primary to-primary-glow",
      link: "/blog/openai-gdpval"
    },
    {
      id: 5,
      title: "12 LLM Deployment Challenges — And How to Handle Each One in Production",
      excerpt: "Getting an LLM to work in a demo is easy; making it fast, affordable, safe, and consistently correct under real traffic is the hard part. The challenges that actually bite — with when each hits and how to handle it.",
      readTime: "12 min read",
      date: "Jul 25, 2026",
      category: "LLM Deployment",
      icon: Database,
      gradient: "from-blue-600 to-purple-800",
      link: "/blog/llm-deployment-challenges"
    }
  ];

  const categories = ["All", ...Array.from(new Set(blogPosts.map(post => post.category)))];

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Header Section */}
      <section className="pt-32 pb-16 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              All <span className="bg-gradient-hero bg-clip-text text-transparent">Insights</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Explore our complete collection of AI engineering insights, best practices, and real-world experiences.
            </p>
          </div>

          {/* Search and Filter Controls */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
                {searchTerm && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                    onClick={() => setSearchTerm("")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              {/* Filter Button */}
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Filter:</span>
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/10 transition-colors"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16">
              <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No articles found</h2>
              <p className="text-muted-foreground">
                Try adjusting your search terms or filter criteria.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-8">
                <p className="text-muted-foreground">
                  Showing {filteredPosts.length} of {blogPosts.length} articles
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {filteredPosts.map((post) => (
                  <Card key={post.id} className="group hover:shadow-glow transition-all duration-300 bg-gradient-card border-border overflow-hidden">
                    <div className="p-6">
                      {/* Category Badge */}
                      <div className="flex items-center justify-between mb-4">
                        <div className={`inline-flex items-center space-x-2 bg-gradient-to-r ${post.gradient} rounded-full px-3 py-1`}>
                          <post.icon className="h-4 w-4 text-primary-foreground" />
                          <span className="text-sm font-medium text-primary-foreground">{post.category}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="h-4 w-4 mr-1" />
                          {post.readTime}
                        </div>
                      </div>

                      {/* Content */}
                      <h2 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      <p className="text-muted-foreground mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>

                      {/* Footer */}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">{post.date}</span>
                        <Link to={post.link}>
                          <Button variant="ghost" size="sm" className="group/btn">
                            Read More
                            <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BlogsPage;

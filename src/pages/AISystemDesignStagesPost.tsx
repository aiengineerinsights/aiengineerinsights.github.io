import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, User, Calendar, Layers, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import ExploreWithAI from "@/components/ExploreWithAI";
import TableOfContents from "@/components/TableOfContents";
import AISystemDesignStagesHeroDiagram from "@/components/AISystemDesignStagesHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import TopmateCTA from "@/components/TopmateCTA";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const REPO = "https://github.com/aiengineerinsights/aiengineerinsights.github.io/blob/main/scripts/benchmarks";

const symptoms = [
  {
    symptom: "One large upload makes every other request slow",
    cause: "Parsing, chunking and embedding run inside the web process",
    fix: "A job queue and an ingestion worker",
    stage: "2",
  },
  {
    symptom: "Agent runs end in a 504 after about a minute",
    cause: "The proxy or load balancer closes a connection that has sent nothing for its timeout",
    fix: "Stream progress now; run the agent as a background job next",
    stage: "2",
  },
  {
    symptom: "429 errors arrive in bursts at busy times",
    cause: "Every process spends against the same per-minute provider limit without knowing what the others spent",
    fix: "One shared token budget, a queue in front of it, and retries that wait as long as the provider says",
    stage: "2",
  },
  {
    symptom: "A restart mid-run sends the same email or charge twice",
    cause: "The run kept its progress only in memory",
    fix: "Saved progress per step (durable execution) and an idempotency key on every tool that writes",
    stage: "2",
  },
  {
    symptom: "Ordinary database queries slow down when search is busy",
    cause: "The vector index and your transactional tables compete for the same memory and disk",
    fix: "Smaller vectors or a read replica first; then a dedicated vector store",
    stage: "3",
  },
  {
    symptom: "Nobody can say what each feature costs, and every team has its own keys and retry code",
    cause: "No single place where model calls pass through",
    fix: "A model gateway: keys, limits, fallback and cost per feature in one place",
    stage: "3",
  },
  {
    symptom: "Evals and tracing add time to user requests",
    cause: "They run inline, before the reply is sent",
    fix: "Write traces to a queue; score them in a separate pipeline",
    stage: "3",
  },
  {
    symptom: "A customer contract says data must stay in one region",
    cause: "One deployment serves everyone",
    fix: "A full stack per region, including the vector store and the model endpoint",
    stage: "4",
  },
];

// Measured with scripts/benchmarks/pgvector_scale.py on 7 Dec 2026.
const bench = [
  { rows: "10,000", table: "84 MB", index: "82 MB", exact: "13 ms / 18 ms", build: "8.8 s", hnsw: "1.2 ms / 1.6 ms", recall: "0.984" },
  { rows: "100,000", table: "836 MB", index: "819 MB", exact: "141 ms / 188 ms", build: "79.8 s", hnsw: "0.8 ms / 1.0 ms", recall: "1.000" },
  {
    rows: "300,000",
    table: "2,508 MB",
    index: "2,458 MB",
    exact: "861 ms / 1,024 ms",
    build: "Killed at 1 GB build memory. About 24 min at 256 MB",
    hnsw: "0.7 ms / 1.1 ms",
    recall: "1.000",
  },
  { rows: "1,000,000", table: "8,360 MB", index: "not built", exact: "about 7 s", build: "not run", hnsw: "not measured", recall: "not measured" },
];

const notYet = [
  {
    part: "A dedicated vector database",
    wait: "Your vectors fit in Postgres memory and search is fast",
    add: "The index no longer fits in memory beside your other data, or search slows your other queries",
  },
  {
    part: "A job queue and workers",
    wait: "Every request finishes well inside the proxy timeout",
    add: "Uploads or agent runs block requests or time out",
  },
  {
    part: "A model gateway",
    wait: "One team, one provider, one set of keys",
    add: "Several teams or providers, or nobody can attribute cost",
  },
  {
    part: "A response cache that matches by meaning",
    wait: "You have not measured how often questions repeat",
    add: "Logs show heavy repetition, and a wrong cached answer is cheap",
  },
  {
    part: "Separate services",
    wait: "One team deploys everything together without pain",
    add: "Teams block each other, or one part needs to scale on its own signal",
  },
  {
    part: "Your own GPU servers",
    wait: "A hosted API meets your quality, latency and data rules",
    add: "Data rules, unit cost at steady high volume, or a model you fine-tuned",
  },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is AI system design?",
    a: "AI system design is deciding how the parts around a language model fit together: where requests enter, where slow work runs, where vectors and state are stored, how rate limits and cost are controlled, and how quality is measured. It differs from ordinary system design because model calls are slow, priced and limited by tokens, and can give a different answer each time.",
  },
  {
    q: "What are the stages of an AI system architecture?",
    a: "Four stages cover most products. Stage 1 is one app with one Postgres database that also holds the vectors. Stage 2 adds a job queue and workers for ingestion and long agent runs. Stage 3 splits out a few services: a dedicated vector store, a model gateway, an agent runtime and an evals pipeline. Stage 4 is a distributed platform with a stack per region and its own inference fleet. Most teams stop at stage 2 or 3.",
  },
  {
    q: "When should I move from pgvector to a dedicated vector database?",
    a: "When the vector index no longer fits in memory beside your other data, or when vector search slows your ordinary queries. In my test on a 4 GB server, 100,000 vectors of 1,536 dimensions took 836 MB of table and 819 MB of index and still answered in about 1 millisecond. By the same ratio, the index alone passes 4 GB at about 490,000 rows. Try half-precision vectors, fewer dimensions or a read replica before you move.",
  },
  {
    q: "Why do AI agent requests time out with a 504?",
    a: "A proxy or load balancer in front of your app closes a connection that has been silent for too long. nginx waits 60 seconds between reads by default, an AWS Application Load Balancer has a 60 second idle timeout by default, and Cloudflare waits 125 seconds by default. A multi-step agent run can easily take longer. Stream output so the connection is never silent, or run the agent as a background job and send progress to the client.",
  },
  {
    q: "How do I stop 429 rate limit errors from an LLM API?",
    a: "Treat the provider limit as one shared budget. Count tokens before sending, keep a single counter that every worker spends from, queue requests that would exceed it, and when a 429 arrives wait for the time in the retry-after header before retrying. Prompt caching also helps on Anthropic's API, because its default input token limit counts only uncached input tokens.",
  },
  {
    q: "Do I need an AI gateway?",
    a: "Not with one team and one provider. A gateway earns its place when several teams or services call models, when you use more than one provider and want fallback, or when you need limits and cost per team or per feature. Before that, a small shared client library gives you most of the benefit with nothing extra to run.",
  },
  {
    q: "Do I need microservices for an AI application?",
    a: "Almost never at the start, and often never. A single app with clear modules, plus a queue and workers, carries most AI products. If you do split, split into a few large services along real boundaries such as retrieval, model access and agent execution. Fine-grained microservices only pay off with many teams and very large scale.",
  },
  {
    q: "How do I answer an AI system design interview question?",
    a: "Start with the simplest design that meets the requirements: one app, one database, a hosted model, streamed replies. Then name the first thing that breaks as load grows, and the smallest change that fixes it. Repeat for two or three steps. Interviewers are looking for the reasons behind each added part, not for the largest diagram.",
  },
];

const AISystemDesignStagesPost = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          <TableOfContents />

          <div className="flex-1 w-full max-w-none lg:max-w-4xl">
            <Link to="/#blogs">
              <Button variant="ghost" className="mb-6 sm:mb-8 group">
                <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-sm sm:text-base">Back to Insights</span>
              </Button>
            </Link>

            <header className="mb-8 sm:mb-12">
              <div className="flex items-center space-x-2 mb-4">
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-violet-800 rounded-full px-3 py-1">
                  <Layers className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Architecture</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                AI System Design: 4 Stages, and the Errors That Tell You to Move
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>Most AI products should start as one app on one Postgres database, and stay there longer than
                feels comfortable.</strong> You do not need a vector database, a gateway or microservices on day one.
                You need them when a specific symptom shows up: a 504 on an agent run, a burst of 429s, a search index
                that no longer fits in memory. This guide walks through four stages of an AI backend, the symptom that
                justifies each step, and a test I ran to put a number on the first big one.
              </p>

              <Card className="p-4 sm:p-6 bg-gradient-card border-border">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <AuthorAvatar />
                  <div className="flex-1 min-w-0">
                    <Link to="/authors" className="hover:text-primary transition-colors">
                      <div className="font-semibold text-base sm:text-lg hover:underline">Poorna Prudhvi Gurram</div>
                    </Link>
                    <p className="text-muted-foreground text-sm sm:text-base">AI Engineering Lead</p>
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground space-y-1 flex-shrink-0">
                    <div className="flex items-center">
                      <BarChart3 className="h-4 w-4 mr-1" />
                      Technical Guide
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Dec 7, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      12 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <AISystemDesignStagesHeroDiagram />

            <div className="bg-muted/50 border-l-4 border-primary p-4 sm:p-6 rounded-lg mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> AI system design goes through four stages. Stage 1 is one app and one Postgres
                database with pgvector. Stage 2 adds a job queue and workers when uploads block requests, agent runs
                hit the proxy timeout, or 429 errors arrive in bursts. Stage 3 splits out a vector store, a model
                gateway and an agent runtime when the vector index outgrows memory or teams need separate releases.
                Stage 4, a distributed platform, is for data residency and very large scale. Move when a symptom
                appears, not when a user count is reached.
              </p>
            </div>

            <ExploreWithAI path="/blog/ai-system-design-stages" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="why-ai-backends-differ" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Why does an AI backend outgrow its architecture sooner than a normal web app?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  An ordinary web app changes shape when the processor, memory or database connections run out, which
                  usually takes real traffic. An AI backend hits its limits earlier and for different reasons. Four of
                  them do most of the damage:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Calls are slow.</strong> A model reply takes seconds. An agent that plans, calls tools and tries again can take minutes. The proxies in front of your app were set up for requests that finish quickly: nginx waits <RefLink href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_read_timeout">60 seconds between reads by default</RefLink>, an AWS Application Load Balancer has a <RefLink href="https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-load-balancer-attributes.html">60 second idle timeout by default</RefLink>, and Cloudflare returns error 524 after its <RefLink href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/">default 125 second read timeout</RefLink>.</li>
                    <li>• <strong>The limit is tokens per minute, not requests.</strong> Anthropic measures its rate limits in <RefLink href="https://platform.claude.com/docs/en/api/rate-limits">requests per minute, input tokens per minute and output tokens per minute</RefLink>, and answers with a 429 when any one is exceeded. OpenAI <RefLink href="https://platform.openai.com/docs/guides/rate-limits">limits requests and tokens per minute and per day</RefLink>. Ten requests with long prompts can use up a limit that a thousand short ones would not.</li>
                    <li>• <strong>Connections stay open.</strong> Replies are <RefLink href="https://platform.claude.com/docs/en/build-with-claude/streaming">streamed as server-sent events</RefLink>, so each active user holds a connection for the whole reply, not for a few milliseconds.</li>
                    <li>• <strong>Vectors are big.</strong> In the test further down, each 1,536-dimension vector took about 8.4 KB in the table and about 8.2 KB more in the search index. That is memory your ordinary queries also want.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  None of these depends on how many users you have. One customer who uploads a 500-page PDF, or one
                  agent task that runs for two minutes, is enough. That is why the stages below are tied to symptoms
                  and not to user counts. The wrong assumptions behind most of these failures are listed in{" "}
                  <Link to="/blog/fallacies-of-llm-systems" className="text-primary hover:underline">the fallacies of LLM systems</Link>.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="symptom-table" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which symptom means which change?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Find the symptom you have. Apply the smallest fix in that row. If you have none of these symptoms,
                  the right move is to change nothing.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Symptom</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Cause</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Smallest fix</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Stage</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {symptoms.map((r) => (
                            <TableRow key={r.symptom}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.symptom}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.cause}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.fix}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.stage}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="stage-1" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Stage 1: what does the simplest AI backend that works look like?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  One app, one database, one hosted model.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>One codebase with clear modules</strong>: ingestion, retrieval, the agent or chat logic, evals and logging, billing. Modules, not services. They call each other as functions.</li>
                    <li>• <strong>One Postgres database with <RefLink href="https://github.com/pgvector/pgvector">pgvector</RefLink></strong>. Users, documents, chat history and vectors live together, so deleting a document and its chunks is one transaction, and a search can filter by tenant with an ordinary <code>WHERE</code>.</li>
                    <li>• <strong>A hosted model API, called directly, with streaming.</strong> The user sees the first words early even when the full reply takes many seconds. Streaming also keeps the connection from going silent, which is what the proxy timeouts above measure.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The reasons to stay here are practical. Retrieval and generation happen in one process, so there is
                  no network hop between them. A bad answer can be traced in one log. There is one thing to deploy and
                  one bill to read. Anthropic gives the same advice for agents: it recommends{" "}
                  <RefLink href="https://www.anthropic.com/engineering/building-effective-agents">"finding the simplest solution possible, and only increasing complexity when needed"</RefLink>.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  At this size you may not even need a vector index. In my test, an exact search across 10,000 vectors
                  with no index took 13 milliseconds. How to choose between pgvector and the dedicated options is in{" "}
                  <Link to="/blog/vector-database-for-rag" className="text-primary hover:underline">vector databases for RAG</Link>, and once you're on pgvector,{" "}
                  <Link to="/blog/ivfflat-vs-hnsw-pgvector" className="text-primary hover:underline">IVFFlat vs HNSW</Link> covers which index to add.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="stage-2" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Stage 2: when do you need a queue and workers?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  When slow work starts to hurt fast work. The three usual symptoms: a large upload slows every other
                  request, an agent run ends in a 504, or 429s arrive in bursts. The fix is the same for all three.
                  Keep the web app for the quick things (sign-in, reads and writes, short streamed chats) and move the
                  slow things to background jobs.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Ingestion workers</strong> parse files, split them into chunks and call the embedding API. Heavy on processor and network, with no user waiting on the connection.</li>
                    <li>• <strong>Agent workers</strong> run multi-step tasks. The web app returns a job id at once and sends progress to the browser as the worker reports it.</li>
                    <li>• <strong>Saved progress.</strong> A worker can restart in the middle of a run. If progress lived only in memory, the run starts again and repeats its tool calls. Durable execution engines solve this: Temporal <RefLink href="https://docs.temporal.io/temporal">records each step so a run resumes where it left off</RefLink>. Whatever you use, give every tool that writes (send, charge, update) an idempotency key so that a repeat does nothing.</li>
                    <li>• <strong>One token budget.</strong> Several workers calling the same provider will overrun a per-minute limit unless they share a counter. Count tokens before sending (the <Link to="/tools/token-counter" className="text-primary hover:underline">token counter</Link> shows how prompt size turns into tokens), queue what does not fit, and on a 429 wait for the <code>retry-after</code> time the provider returns.</li>
                    <li>• <strong>A spending limit per job.</strong> A background agent with no cap is how a small bug becomes a large invoice. The guardrails are in <Link to="/blog/autonomous-ai-agent-guardrails" className="text-primary hover:underline">the $10,000 folder</Link>.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  One detail worth knowing before you add a cache: on Anthropic's API, the default input token limit{" "}
                  <RefLink href="https://platform.claude.com/docs/en/api/rate-limits">counts only uncached input tokens</RefLink>.
                  If your prompts share a long prefix, <RefLink href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">prompt caching</RefLink>{" "}
                  raises your real ceiling as well as cutting cost. Use that, and an exact-match cache for repeated
                  requests, before a cache that matches by meaning. A meaning-based cache can return the answer to a
                  similar-looking but different question, and nothing in your logs will flag it.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Stage 2 is still one codebase and one database. You have added a queue and a second way to start the
                  same code. Many products never need more than this.
                </p>
              </section>

              <NewsletterSignup
                heading="One practical AI engineering email a week"
                subtext="Design decisions like these, with the test or the number behind them. Written for engineers who ship."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="pgvector-test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How far does pgvector go on one small server? What I measured</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  "Move off pgvector when it gets slow" is not a number, so I measured one. Setup, on 7 Dec 2026:
                  Postgres 17.8 with pgvector 0.8.1 in a Docker container on an Apple M5 laptop, with Docker limited to
                  2 processors and 4 GB of memory shared with other containers. Postgres had{" "}
                  <code>shared_buffers</code> and <code>maintenance_work_mem</code> at 1 GB each. The vectors were
                  synthetic, 1,536 dimensions. The index was HNSW with pgvector's default settings. Each figure is 100
                  queries for the 10 nearest rows by cosine distance, timed from the client with a warm cache (20 queries
                  for exact search at 300,000 rows and above).
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Rows</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Table size</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Exact search, no index (median / 95th)</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Index build</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Index size</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Indexed search (median / 95th)</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">True top 10 found</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {bench.map((r) => (
                            <TableRow key={r.rows}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.rows}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.table}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.exact}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.build}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.index}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.hnsw}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.recall}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-2 text-sm sm:text-base">
                  What the rows say:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Small collections need no index.</strong> At 10,000 rows an exact search took 13 ms and is correct by definition.</li>
                    <li>• <strong>Exact search grows with the data.</strong> Ten times the rows took about eleven times as long: 141 ms at 100,000 rows, 861 ms at 300,000, and about 7 seconds at a million, where the table no longer fits in memory. Fine for one user at small sizes, not for fifty at once.</li>
                    <li>• <strong>The index makes search time flat.</strong> About 1 ms at all three sizes I indexed, and it found all of the true top 10 at 100,000 and 300,000 rows.</li>
                    <li>• <strong>The price is memory.</strong> The index was about as large as the table: 819 MB for 100,000 rows and 2,458 MB for 300,000, or about 8.2 KB a row. By the same ratio, the index alone passes this server's 4 GB at about 490,000 rows, and a million rows needs about 8.2 GB of index on top of the 8.4 GB table I measured. Those two index figures are arithmetic from the measured ratio, not measurements.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  That last point is the real limit. The pgvector documentation says an index{" "}
                  <RefLink href="https://github.com/pgvector/pgvector#do-indexes-need-to-fit-into-memory">does not have to fit into memory, but will likely perform better if it does</RefLink>,
                  and that an HNSW index{" "}
                  <RefLink href="https://github.com/pgvector/pgvector#index-build-time">builds much faster while its graph fits in <code>maintenance_work_mem</code></RefLink>.
                  The memory it wants is the same memory your users table and your orders table want. So the question
                  is not "how many vectors can Postgres hold". It is "when does the vector index start taking memory
                  from everything else on this server". For 1,536-dimension vectors on a small server, that is in the
                  hundreds of thousands of rows, not the millions.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <strong>The index build is where it broke.</strong> With 1 GB of build memory, building the index at
                  300,000 rows got the Postgres process killed by the operating system (signal 9), on both attempts.
                  Postgres restarted, dropped every open connection and took about 9 seconds to accept new ones. That
                  is what running out of memory looks like, though I could not read the kernel log to confirm it, and
                  other containers were using about 1.6 GB of the 4 GB at the time. With build memory cut to 256 MB
                  and no parallel worker, the same build finished, slowly: pgvector reported that the graph{" "}
                  <RefLink href="https://github.com/pgvector/pgvector#index-build-time">no longer fit in <code>maintenance_work_mem</code></RefLink>{" "}
                  after about 39,000 rows, the 100,000-row build took 197 seconds, about two and a half times as long
                  as before, and the 300,000-row build took about 24 minutes. On a small server that also runs your
                  product, the choice was a fast build that can take the database down or a safe one that takes many
                  times longer. That is the stage 3 symptom in miniature.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Limits of this test: four sizes, one small machine, one query at a time, no filters, and synthetic
                  vectors, so read the top-10 figures as indicative. The laptop slept briefly during the 24-minute build
                  and the million-row step, so treat those two timings as approximate. I did not build an index at a
                  million rows or measure concurrent load.
                  The <RefLink href={`${REPO}/pgvector_scale.py`}>script</RefLink> and the{" "}
                  <RefLink href={REPO.replace("/blob/", "/tree/")}>raw results of all three runs</RefLink> are in this
                  site's repository; run it on your own hardware with your own row count before you decide anything.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="halfvec-test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Does switching to halfvec actually buy you more rows before the memory wall?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The memory wall above assumes <code>vector</code>, pgvector's 32-bit float type. pgvector 0.7.0 added{" "}
                  <code>halfvec</code>, which stores the same embedding as a 16-bit float and, on paper, should roughly
                  halve both the table and the index. I re-ran the 100,000-row step from the test above, same server,
                  same synthetic vectors, loading the identical set into a <code>vector(1536)</code> table and a{" "}
                  <code>halfvec(1536)</code> table side by side, on 10 Dec 2026:
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Type</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Table size</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">HNSW index size</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Index build</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Query (median / 95th)</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Recall@10 vs. its own exact scan</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">vector (f32), 100,000 rows</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">836 MB</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">819 MB</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">74.8 s</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">0.88 ms / 1.13 ms</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">1.000</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">halfvec (f16), 100,000 rows</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">422 MB</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">410 MB</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">46.8 s</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">0.77 ms / 0.90 ms</TableCell>
                            <TableCell className="text-xs sm:text-sm px-2 sm:px-4">1.000</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>The halving is close to exact, not just directional.</strong> Table size went from 836 MB
                      to 422 MB (49.5% smaller) and the HNSW index from 819 MB to 410 MB (49.9% smaller). Applied to the
                      earlier memory-wall arithmetic, that roughly doubles the row count a given server can index before
                      the index alone exceeds available memory: about 980,000 rows instead of 490,000 on this 4 GB
                      container, for the same 1,536-dimension vectors.</li>
                    <li>• <strong>It was not slower.</strong> The halfvec build finished in 46.8 s against 74.8 s for the
                      same 100,000 rows (37% faster), and query latency was marginally lower (0.77 ms vs 0.88 ms median).
                      Recall@10 was 1.000 for both, each measured against its own type's exact scan, so this run cannot
                      say how much precision halfvec loses against a true float32 ground truth at harder, less
                      synthetic recall targets.</li>
                    <li>• <strong>This matches independently published numbers, not just this one run.</strong> Supabase's
                      own 0.7.0 benchmark reports 900K OpenAI embeddings at 7 GB as <code>vector</code> and 3.5 GB as{" "}
                      <code>halfvec</code> — also almost exactly half — with build time improved further by parallelism.{" "}
                      <RefLink href="https://aws.amazon.com/blogs/database/load-vector-embeddings-up-to-67x-faster-with-pgvector-and-amazon-aurora/">AWS's pgvector 0.7.0 test</RefLink>{" "}
                      on 5–10 million row Cohere/OpenAI datasets found the same 50% index-size reduction with recall
                      within 0.002 of full precision.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The practical read: if your embeddings already exist as float32 (the default from OpenAI, Cohere, and
                  most open embedding models), casting the column to <code>halfvec</code> is close to a free doubling of
                  how far the same small server goes before you need the queue-and-replica stage. It is not a substitute
                  for sharding past that point, and it does not fix the index-build memory spike from the previous
                  section — the build itself briefly needs the graph in <code>maintenance_work_mem</code> regardless of
                  element width. Limits of this run: one row count (100,000), one server, no filtering, and recall
                  compared within each type rather than against a single float32 ground truth, so read it as confirming
                  direction and rough magnitude, not as a precision guarantee for your embeddings.
                  The <RefLink href={`${REPO}/pgvector_halfvec.py`}>script</RefLink> and{" "}
                  <RefLink href={`${REPO.replace("/blob/", "/tree/")}`}>raw result</RefLink> are in this site's repository.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="stage-3" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Stage 3: when do you split into services and add a gateway?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  When one part needs to scale, fail or be released on its own. Three symptoms: vector search slows
                  your ordinary queries, you start running your own model servers, or separate teams keep blocking each
                  other's releases. The answer is a few large services, not dozens of small ones:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>The core product</strong>: accounts, permissions, billing and the usage ledger. It stays on Postgres.</li>
                    <li>• <strong>Retrieval</strong>: ingestion plus the vector store. Before you leave Postgres, try the cheap steps: <RefLink href="https://github.com/pgvector/pgvector#half-precision-vectors">half-precision vectors</RefLink>, an <Link to="/blog/embedding-model-for-rag" className="text-primary hover:underline">embedding model with fewer dimensions</Link>, or a read replica that serves only search. Then a dedicated store.</li>
                    <li>• <strong>A model gateway</strong>: one place for provider keys, limits per team, fallback between providers and cost per feature. What a gateway does and does not decide is in <Link to="/blog/llm-routing" className="text-primary hover:underline">LLM routing explained</Link>.</li>
                    <li>• <strong>An agent runtime</strong>: where long agent runs and any code they write execute, isolated from everything else. See <Link to="/blog/agent-runtimes-explained" className="text-primary hover:underline">agent runtimes explained</Link>.</li>
                    <li>• <strong>Evals and traces</strong>: the request path only writes a trace. Scoring, drift checks and cost reports read those traces later, so they add nothing to what the user waits for. See <Link to="/blog/ai-agent-observability" className="text-primary hover:underline">AI agent observability</Link>.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The split is as much about people as about load. Once more than one team ships AI features, shared
                  parts such as the gateway need an owner, which is the subject of{" "}
                  <Link to="/blog/conways-law-ai" className="text-primary hover:underline">Conway's law for AI</Link>.
                  If the system you are splitting is an agent, the choices inside it (tools, state, permissions) are
                  covered in <Link to="/blog/agentic-ai-system-design" className="text-primary hover:underline">agentic AI system design</Link>.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="stage-4" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Stage 4: do you ever need a distributed AI platform?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Probably not. Two things push a company here. The first is data residency: when contracts or law
                  require a customer's data to stay in one region, the whole stack has to exist in that region,
                  including the vector store and the model endpoint. The second is running inference at a scale where
                  the serving system itself becomes the product. At that scale teams do things like split the two
                  phases of generation onto different GPUs, as the{" "}
                  <RefLink href="https://arxiv.org/abs/2401.09670">DistServe paper</RefLink> describes.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If you call a hosted model API, the second reason is your provider's problem, not yours. Know that
                  this stage exists, be able to say why you are not in it, and move on.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="what-not-to-build" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What should you not build yet?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Every part you add is another thing that can fail, another bill and another thing to explain to a
                  new engineer. Add each one for a symptom you can point at.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Part</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Wait while</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Add it when</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {notYet.map((r) => (
                            <TableRow key={r.part}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.part}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.wait}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.add}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="interview" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How do you use this in an AI system design interview?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The staircase is a ready structure for the usual prompt, "design a chat assistant over our
                  documents". A strong answer does not open with the stage 3 diagram. It grows the design one symptom
                  at a time:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal list-inside">
                    <li><strong>Ask for the numbers that matter here</strong>: how many documents, how large, how long a reply may take, what one request may cost.</li>
                    <li><strong>Draw stage 1 and say why it is enough to start.</strong> One app, one database, a hosted model, streamed replies.</li>
                    <li><strong>Name the first thing that breaks.</strong> "A 500-page upload will block the web process, so ingestion goes to a queue."</li>
                    <li><strong>Name the next one.</strong> Rate limits, then the vector index and memory. Give the smallest fix each time.</li>
                    <li><strong>Say what you would measure</strong> before each move: time to first word, 429 rate, index size against memory, cost per request.</li>
                    <li><strong>Stop when the requirements are met</strong>, and say what you chose not to build and why.</li>
                  </ol>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  More practice questions are in{" "}
                  <Link to="/blog/ai-engineer-interview-questions" className="text-primary hover:underline">AI engineer interview questions</Link>.
                </p>
                <TopmateCTA
                  placement="system-design-interview"
                  heading="Practise an AI system design round"
                  text="A mock system design interview with feedback on how you grow a design and defend each choice, 1:1 with an AI Engineering Lead."
                />
              </section>

              <ExploreWithAI path="/blog/ai-system-design-stages" variant="questions" />

              <section className="mb-6 sm:mb-8">
                <h2 id="faq" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Frequently Asked Questions</h2>
                {faqs.map((f) => (
                  <div key={f.q} className="mb-4">
                    <h3 className="text-lg sm:text-xl font-semibold mb-1">{f.q}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">{f.a}</p>
                  </div>
                ))}
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="references" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">References</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Sources were read on 7 Dec 2026, with the halfvec comparison and its two sources added 10 Dec 2026.
                  The stage names follow common software architecture styles; for
                  the styles themselves, see the architecture titles in{" "}
                  <Link to="/blog/ai-engineering-books" className="text-primary hover:underline">our AI engineering books list</Link>.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <RefLink href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_read_timeout">nginx: proxy_read_timeout (default 60s)</RefLink></li>
                  <li>• <RefLink href="https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-load-balancer-attributes.html">AWS: Application Load Balancer attributes, connection idle timeout</RefLink></li>
                  <li>• <RefLink href="https://developers.cloudflare.com/support/troubleshooting/http-status-codes/cloudflare-5xx-errors/error-524/">Cloudflare: Error 524, a timeout occurred</RefLink></li>
                  <li>• <RefLink href="https://platform.claude.com/docs/en/api/rate-limits">Anthropic: rate limits</RefLink></li>
                  <li>• <RefLink href="https://platform.openai.com/docs/guides/rate-limits">OpenAI: rate limits</RefLink></li>
                  <li>• <RefLink href="https://platform.claude.com/docs/en/build-with-claude/streaming">Anthropic: streaming messages</RefLink></li>
                  <li>• <RefLink href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">Anthropic: prompt caching</RefLink></li>
                  <li>• <RefLink href="https://github.com/pgvector/pgvector">pgvector: README (HNSW, index build time, memory, half-precision vectors)</RefLink></li>
                  <li>• <RefLink href="https://docs.temporal.io/temporal">Temporal: what is Temporal, durable execution</RefLink></li>
                  <li>• <RefLink href="https://www.anthropic.com/engineering/building-effective-agents">Anthropic: Building effective agents</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/abs/2401.09670">Zhong et al. 2024: DistServe, disaggregating prefill and decoding for LLM serving (arXiv)</RefLink></li>
                  <li>• <RefLink href={`${REPO}/pgvector_scale.py`}>This site: pgvector scale test script and results</RefLink></li>
                  <li>• <RefLink href="https://supabase.com/blog/pgvector-0-7-0">Supabase: what's new in pgvector v0.7.0 (halfvec, float16 vectors)</RefLink></li>
                  <li>• <RefLink href="https://aws.amazon.com/blogs/database/load-vector-embeddings-up-to-67x-faster-with-pgvector-and-amazon-aurora/">AWS: pgvector 0.7.0 halfvec benchmark on Aurora (5–10M rows)</RefLink></li>
                  <li>• <RefLink href={`${REPO}/pgvector_halfvec.py`}>This site: pgvector halfvec vs. vector test script and results (10 Dec 2026)</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/ai-system-design-stages" />
      <Footer />
    </div>
  );
};

export default AISystemDesignStagesPost;

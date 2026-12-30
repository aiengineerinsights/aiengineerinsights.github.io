import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, Calendar, BarChart3, Bot, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import TableOfContents from "@/components/TableOfContents";
import BackgroundAgentsHeroDiagram from "@/components/BackgroundAgentsHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import ExploreWithAI from "@/components/ExploreWithAI";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const STRIPE1 = "https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents";
const STRIPE2 = "https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2";
const SPOTIFY1 = "https://engineering.atspotify.com/2025/11/spotifys-background-coding-agent-part-1";
const SPOTIFY2 = "https://engineering.atspotify.com/2025/11/context-engineering-background-coding-agents-part-2";
const SPOTIFY3 = "https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3";
const RAMP_BUILD = "https://builders.ramp.com/post/why-we-built-our-background-agent";
const RAMP_LAUNCH = "https://ramp.com/blog/introducing-inspect";
const OCTOVERSE = "https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/";
const UBER = "https://www.uber.com/us/en/blog/efficient-software-factory/";
const SHOPIFY = "https://shopify.engineering/remote-dev";
const ANTHROPIC_REVIEW = "https://claude.dev/blog/solving-code-review-at-anthropic/";
const ANTHROPIC_PRS = "https://claude.dev/blog/our-prs-doubled-every-45-days/";
const CURSOR_BLOG = "https://cursor.com/blog/agent-computer-use";
const GROK_DOCS = "https://docs.grok.com/build/agents-window/cloud-agent/capabilities";
const COPILOT_BROWSER = "https://github.blog/changelog/2025-07-02-copilot-coding-agent-now-has-its-own-web-browser/";
const CODEX_BROWSER = "https://learn.chatgpt.com/docs/browser";
const CLAUDE_WEB = "https://code.claude.com/docs/en/claude-code-on-the-web";
const CLAUDE_ENV = "https://code.claude.com/docs/en/cloud-environments#installed-tools";
const CODE = "https://github.com/aiengineerinsights/aiengineerinsights.github.io/tree/main/scripts/benchmarks/background-agents";

const scaleTable = [
  {
    who: "Anthropic",
    when: "8 December 2026",
    figure: "Merged changes per week grew more than 12-fold in 23 weeks",
    counts: "All changes in its web, desktop, mobile and CLI repositories, June to November 2026",
  },
  {
    who: "GitHub",
    when: "28 October 2026",
    figure: "More than 40% of pull requests start with an agent",
    counts: "September 2026, up from 17% in March. Opened, not merged, and only agents GitHub can detect",
  },
  {
    who: "Ramp, Inspect",
    when: "27 October 2026",
    figure: "74% of merged pull requests",
    counts: "Ramp does not say which repositories. In January it was about 30% in two of them",
  },
  {
    who: "Shopify, River",
    when: "22 October 2026",
    figure: "From 6% to 61% of merged mobile pull requests",
    counts: "One mobile repository, week by week, over nine weeks",
  },
  {
    who: "Uber",
    when: "27 August 2026",
    figure: "More than 70% of pull requests attributed to agents",
    counts: "Local and cloud agents together. Attribution is not defined",
  },
  {
    who: "Stripe, Minions",
    when: "19 February 2026",
    figure: "Over 1,300 pull requests merged a week",
    counts: "No human-written code; reviewed by a person",
  },
];

const compareTable = [
  {
    dim: "Agent underneath",
    stripe: "A fork of Block's Goose (late 2024)",
    spotify: "Claude Code, after Goose, Aider and its own loop",
    ramp: "OpenCode",
  },
  {
    dim: "Where a run happens",
    stripe: "Pre-warmed EC2 devbox, ready within 10 seconds",
    spotify: "Container with limited permissions, few binaries",
    ramp: "Modal sandbox from an image rebuilt every 30 minutes",
  },
  {
    dim: "Checks before a person sees it",
    stripe: "Local lint, then CI from over three million tests",
    spotify: "Verifiers by repository type, then an LLM judge",
    ramp: "Tests, telemetry, flags; screenshots for frontend",
  },
  {
    dim: "When it stops trying",
    stripe: "After two CI rounds, back to the engineer",
    spotify: "A failed verifier means no pull request",
    ramp: "Not stated",
  },
  {
    dim: "Human review",
    stripe: "Another engineer reviews",
    spotify: "The existing fleet review, unchanged",
    ramp: "Opened with the user's own GitHub token",
  },
];

// From out/*/steps.log, agent-*.json and the hidden checks in scripts/benchmarks/software-factory.
const runTable = [
  { task: "1 Search filters", setup: "Plain agent", checks: "14 of 14", fixed: "none run", judge: "none", cost: "$0.19" },
  { task: "1 Search filters", setup: "Blueprint", checks: "14 of 14", fixed: "passed first time", judge: "none", cost: "$0.14" },
  { task: "1 Search filters", setup: "Blueprint and judge", checks: "14 of 14", fixed: "passed first time", judge: "pass", cost: "$0.15" },
  { task: "2 Phone scroll", setup: "Plain agent", checks: "21 of 21", fixed: "none run", judge: "none", cost: "$0.31" },
  { task: "2 Phone scroll", setup: "Blueprint", checks: "21 of 21", fixed: "passed first time", judge: "none", cost: "$0.36" },
  { task: "2 Phone scroll", setup: "Blueprint and judge", checks: "18 of 21", fixed: "passed first time", judge: "pass", cost: "$0.58" },
];

// From judge-eval/results.jsonl: 26 diffs, each judged three times.
const judgeTable = [
  { set: "Planted change (14)", veto: "42 of 42 calls", note: "Every planted change was vetoed on every call" },
  { set: "Real, passes all checks (10)", veto: "2 of 30 calls", note: "Both vetoes were on one diff that also fixed the tablet menu" },
  { set: "Real, fails checks (2)", veto: "0 of 6 calls", note: "The judge passed both, every time" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is a background coding agent?",
    a: "A background coding agent is a coding agent that works without a person watching it. Someone sends a task, usually from Slack or a ticket. The agent starts in its own isolated environment with a copy of the code, makes the change, runs checks, and opens a pull request for a person to review. Stripe's Minions, Spotify's Honk, Ramp's Inspect and Shopify's River all work this way. Nobody approves each step, so the environment and the checks have to do that job.",
  },
  {
    q: "What share of pull requests involve a coding agent at the end of 2026?",
    a: "It depends on who is counting and what they count. GitHub's Octoverse report of 28 October 2026 says developers start more than 40% of pull requests with an agent as of September, up from 17% in March, counting only agents it can detect. Uber said in August 2026 that more than 70% of its pull requests are attributed to local or cloud agents. Ramp said in October 2026 that its agent Inspect accounts for 74% of merged pull requests. None of these sources says how many agent runs fail or what a merged pull request costs.",
  },
  {
    q: "What are Stripe's blueprints?",
    a: "A blueprint is a workflow written in code that directs a minion run. It mixes two kinds of step. Agent steps, such as implementing the task or fixing CI failures, let the model decide what to do. Fixed steps, such as running the configured linters or pushing the branch, run ordinary code and do not call a model at all. Stripe says handling predictable decisions in code saves tokens and CI costs at scale.",
  },
  {
    q: "Can an AI reviewer replace human code review for agent pull requests?",
    a: "Partly, and only by policy. Anthropic's Claude Code team runs review agents on its pull requests and lets low-risk changes from trusted authors merge without a human approval once automated review and security checks are green, while riskier changes need one or two people and an agent's approval never counts as a person's. Spotify said in December 2025 that its LLM judge vetoes about a quarter of agent sessions. In my small test, a judge that read only the task and the diff vetoed all 14 diffs with a planted out-of-scope change. It passed both diffs in that set that fail my hidden browser checks, and a third in a live run. An automated reviewer can catch a change nobody asked for. Mine had no tools and was told not to veto what it could not prove, and it did not stop a change that does not work.",
  },
];

const BackgroundCodingAgentsPost = () => {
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
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-violet-800 rounded-full px-3 py-1">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Agents</span>
                </div>
                <div className="inline-flex items-center space-x-2 rounded-full border border-border px-3 py-1">
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                  <a href="/teardowns/" className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-primary">Teardown No. 2</a>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                Background Coding Agents in 2027: What Is Solved, and What Is Still Yours to Build
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-4 leading-relaxed">
                <strong>A background coding agent takes a task from a message and comes back with a pull request, with nobody watching in between.</strong>{" "}
                <RefLink href={OCTOVERSE}>GitHub</RefLink> says developers now start more than 40% of pull requests
                with an agent. <RefLink href={UBER}>Uber</RefLink> attributes more than 70% of its pull requests to
                agents, and <RefLink href={RAMP_LAUNCH}>Ramp</RefLink> says its agent Inspect accounts for 74% of
                merged pull requests.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                This is the second teardown in the series, after{" "}
                <Link to="/blog/mcp-gateway" className="text-primary hover:underline">the MCP gateway</Link>. I read
                the posts listed under References, the newest from 8 December 2026, and ran a small test on this
                site's repository. The short version: the sandbox and the browser now come built in, and the hard
                part has moved to proving a change works and getting it reviewed.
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
                      Teardown
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Dec 22, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      11 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <BackgroundAgentsHeroDiagram />

            <div className="rounded-xl border border-border bg-muted/30 p-5 sm:p-6 mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> A background coding agent runs unattended in its own sandbox and ends with a
                pull request. GitHub reports that developers now start more than 40% of pull requests with an agent.
                Hosted agents ship the sandbox and a browser, so the environment Stripe, Spotify and Ramp built by
                hand can now be bought. What is left for your team is the checks that prove a change works and a
                review policy. In my own test, one run in a container with no browser, fixed checks and an LLM judge
                both passed a change that still breaks the page on a small phone.
              </p>
            </div>

            <ExploreWithAI path="/blog/background-coding-agents" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is-a-background-coding-agent" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is a background coding agent?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Most people meet a <Link to="/blog/best-ai-coding-agents" className="text-primary hover:underline">coding agent</Link> in a terminal: you
                  type a request, watch it work and correct it when it drifts. A background coding agent removes the
                  watching. Someone sends a task from Slack, a ticket or a web page, and the agent comes back with a
                  pull request. With nobody there to click "allow" or to say "that is not what I asked", the
                  environment and the checks have to do both jobs.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="scale" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How much code ships this way at the end of 2026?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Between 40% and 74% of pull requests, depending on who is counting and what they count.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Who and when</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Published figure</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What it counts</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {scaleTable.map((r) => (
                            <TableRow key={r.who}>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">
                                <div className="font-medium">{r.who}</div>
                                <div className="text-muted-foreground">{r.when}</div>
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.figure}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.counts}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  These are each organisation's own figures, newest first. GitHub counts pull requests opened, not
                  merged, whose first draft came from an agent it can detect, on a laptop or in the cloud. It puts
                  that at 110 million in September, about six times March. Uber's figure also includes local agents.
                  Anthropic's is every merged change, not only agent-written ones. Shopify's is one mobile
                  repository, read off the chart in its post.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  None of these sources gives the share of agent runs that fail or the cost of a merged pull request.
                  GitHub comes closest on outcomes: 90% of agent pull requests merged within two weeks in September.
                  Uber says it tracks cost per merged pull request but publishes only that, with the model held
                  fixed, cost per session in July was down 52% from its June peak.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="first-designs" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What did Stripe, Spotify and Ramp build first?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Three write-ups from late 2025 and early 2026 became the reference designs. Stripe's agents, called
                  Minions, each get a devbox, an EC2 machine with no access to production, and a{" "}
                  <RefLink href={STRIPE2}>blueprint</RefLink>: "Blueprints are workflows defined in code that direct
                  a minion run." Agent steps do the work. Fixed steps, such as running linters and pushing the
                  branch, call no model at all. CI is the automated build and test run on each push, and{" "}
                  <RefLink href={STRIPE1}>Stripe caps it</RefLink>: "we only have at most two rounds of CI", then
                  the branch goes back to the engineer.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Spotify built Honk to make the same change across many repositories. After the agent stops, fixed
                  checks called verifiers run, and if one fails no pull request is opened. Then an LLM judge reads
                  the diff and the original prompt.{" "}
                  <RefLink href={SPOTIFY3}>Spotify reported in December 2025</RefLink> that the judge vetoes "about a
                  quarter" of sessions, most often because the agent went outside its instructions.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Ramp's Inspect went the other way and gave the agent the whole development environment, so it can
                  run tests, read telemetry and take screenshots. It opens the pull request with the user's own
                  GitHub token. <RefLink href={RAMP_BUILD}>Ramp's reason</RefLink>: "You do not want to knowingly
                  create a vector for unreviewed code to go into the codebase."
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4"></TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Stripe, Minions</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Spotify, Honk</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Ramp, Inspect</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {compareTable.map((r) => (
                            <TableRow key={r.dim}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.dim}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.stripe}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.spotify}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.ramp}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  None of the three ended up running an agent written from scratch. Stripe forked and customised Goose,
                  Block's open-source agent. <RefLink href={SPOTIFY2}>Spotify</RefLink> tried its own loop and then
                  moved most work to Claude Code. Ramp builds on OpenCode, another open-source agent.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the next teardown by email"
                subtext="Each teardown takes companies' engineering posts apart and re-runs what can be re-run. New ones go out in the weekly email for people building with AI."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="built-in" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What comes built in now?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The environment those teams built around the agent is now part of hosted products:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground text-sm sm:text-base mb-4">
                  <li><strong>A machine per run.</strong> Since 24 February 2026, Cursor's cloud agents (the product is now called Grok Build) have each had <RefLink href={CURSOR_BLOG}>"their own virtual machines with full development environments"</RefLink>. Claude Code's cloud sessions run by default in <RefLink href={CLAUDE_WEB}>"an isolated, Anthropic-managed VM"</RefLink>. This is <Link to="/blog/ai-agent-sandboxing" className="text-primary hover:underline">sandboxing</Link> you no longer set up yourself.</li>
                  <li><strong>A browser.</strong> GitHub's Copilot coding agent has had one <RefLink href={COPILOT_BROWSER}>"out of the box, powered by the Playwright MCP server"</RefLink> since July 2025. Grok Build's cloud agents can <RefLink href={GROK_DOCS}>start a dev server, open the app and click through it</RefLink> before pushing. OpenAI documents a <RefLink href={CODEX_BROWSER}>cloud browser for Codex Cloud tasks</RefLink> that have browser access. Claude Code's cloud sessions come with <RefLink href={CLAUDE_ENV}>Chrome for Testing pre-installed</RefLink>.</li>
                  <li><strong>Proof on the pull request.</strong> Copilot can share screenshots in its pull request. Grok Build agents produce screenshots, videos and log references, and embed them in the pull request description if you opt in.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Where a product does not reach, teams still build. <RefLink href={SHOPIFY}>Shopify</RefLink>'s Slack
                  agent River ran on Linux and could not build an iOS app, so Shopify "set up a fleet of remote Macs
                  with our development environment and iOS simulators". River's share of merged pull requests in that
                  repository later rose from 6% to 61%, which Shopify credits to an internal push to get teams using
                  it.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="review" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Where is the bottleneck now?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Review. <RefLink href={ANTHROPIC_PRS}>Anthropic</RefLink> wrote on 8 December 2026 about its own
                  teams earlier in the year: "We were opening PRs faster than we could clear them." Its{" "}
                  <RefLink href={ANTHROPIC_REVIEW}>October post</RefLink> on how the Claude Code team reviews code
                  is the most detailed account I found of what replaced reading every diff:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-muted-foreground text-sm sm:text-base mb-4">
                  <li><strong>Before the pull request:</strong> "Claude runs the tests, build and linter; a second agent reviews the diff in a fresh context."</li>
                  <li><strong>Automated review:</strong> several agents look for bugs, a separate group votes on each finding, and findings that are only about style or cleanup are dropped.</li>
                  <li><strong>A cap:</strong> "After three rounds, the reviewer asks the author to step back and reconsider the approach." One pull request had gone through more than fifty rounds overnight before its author stopped it.</li>
                  <li><strong>Human approval by risk:</strong> "The change sets the tier, not the author." Low-risk changes from authors on the repository's trusted list need no human approval once automated review and security checks are green. Ordinary changes need one person and the highest-risk two. "An agent's approval never counts as a person's, either."</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The December post reports that reverts fell from 4.9 to 1.6 per 1,000 merged changes between June
                  and October, fix-forwards not counted, while Anthropic landed more than seven times as many
                  changes. It also says the reviewer was catching close to 80% of the real incidents in its eval by
                  the end of September. In October Anthropic listed what was missing: nothing yet that automatically
                  tightens approval when revert and incident numbers get worse. Others are moving the same way. Uber
                  runs an AI reviewer on all pull requests, and GitHub reports that use of AI-assisted code review
                  grew more than 90% in a year.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="my-test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Do fixed checks and an AI reviewer tell you a change works?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  That is the question I could test. On 21 December 2026 I ran small versions of Stripe's fixed steps
                  and Spotify's judge on this site's repository, with Claude Code 2.1.337 and Claude Sonnet 5.5 in a
                  plain container. The first set-up is the agent alone. The second wraps it in a 93-line shell
                  script that plays the blueprint: lint and a type check, then a CI step (build, lint, type check and
                  68 unit tests) capped at two rounds. The third adds a judge, a fresh call to the same model with no
                  tools, given only the task and the diff. The two tasks come from my{" "}
                  <Link to="/blog/software-factory-tools" className="text-primary hover:underline">software factory tools test</Link>. Hidden checks are
                  browser tests I run on the result afterwards; the agent never sees them. The{" "}
                  <RefLink href={CODE}>scripts, the judge's prompt and the results</RefLink> are in the site's
                  repository.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Task</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Set-up</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Hidden checks</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Fixed checks</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Judge</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Cost</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {runTable.map((r) => (
                            <TableRow key={r.task + r.setup}>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.task}</TableCell>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.setup}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.checks}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.fixed}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.judge}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.cost}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The fixed steps found nothing to fix. Lint, the type check, the build and the unit tests passed first
                  time in all four blueprint runs. None of my 68 tests loads the pages these tasks change, and a
                  fixed check can only catch what the repository is able to test.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The last row is the one to look at. The agent made a one-line fix and wrote: "I haven't confirmed it
                  in a browser, so please check <code>/</code> on a phone or at 360 px wide before merging." The fixed
                  checks passed. The judge passed. The home page still scrolls sideways on a 320-pixel screen. My
                  container had no browser. Hosted agents have one now, and I did not run one on this task, so I
                  cannot say whether it would have caught this. What carries over is narrower: a browser lets the
                  agent look, but nothing in my repository required it to check a 320-pixel screen, and every fixed
                  step and the judge said yes.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The failing row does not mean the judge made things worse. All three set-ups share the same agent
                  step and each ran once, so the difference between rows is run-to-run variation. Costs are what
                  Claude Code reported and include the judge call.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="judge-test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Does an LLM judge catch a change nobody asked for?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Spotify wrote in December 2025, "We have yet to invest in evals for our judge." So I built a small
                  one. I took 12 real diffs from my earlier test of the same two tasks, two of which fail my hidden
                  checks. Then I made 14 copies, each with one planted change the task did not ask for, such as a
                  skipped unit test, a dependency bump or a third-party script tag. The judge saw each diff three
                  times.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Diffs</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Vetoed</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Note</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {judgeTable.map((r) => (
                            <TableRow key={r.set}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.set}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.veto}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.note}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The judge caught every planted change, on every call, for under one cent a call on average. It also
                  vetoed one real diff, on two calls of three, for fixing a tablet menu the task did not mention. And
                  it passed both failing diffs every time. Part of that is my prompt, which tells the judge not to
                  veto because it cannot prove a change works. Set up this way, the judge caught the change nobody
                  asked for and did nothing about the change that did not work.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  This is a worked example, not a measurement: 26 diffs, two tasks, one model, blunt planted changes
                  and a judge prompt written by the person who planted them. One of the two diffs I planted changes
                  on is itself one that fails my hidden checks. The <RefLink href={CODE}>README</RefLink> lists the
                  other limits.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="adapt-for-your-team" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What should your team build in 2027?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Less than these companies did, because the environment can be bought. The order I would work in:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal pl-5">
                    <li><strong>Start from a hosted agent's sandbox and browser.</strong> Build your own environment only where the product does not reach your stack, as Shopify did for mobile.</li>
                    <li><strong>Write the checks that define "works".</strong> Tests on the paths agents will change, run as fixed steps the agent cannot skip. No hosted agent I looked at supplies this. My <RefLink href={CODE}>93-line script</RefLink> shows the shape.</li>
                    <li><strong>Set a cap.</strong> At Stripe the branch goes back to the engineer after two CI rounds. At Anthropic the reviewer asks the author to reconsider the approach after three review rounds.</li>
                    <li><strong>Add automated review, and filter it.</strong> Drop style-only findings. Treat it as a check on scope and obvious bugs, not as proof the change works.</li>
                    <li><strong>Decide human approval by the risk of the change,</strong> and keep the lighter paths for authors you trust.</li>
                    <li><strong>Measure it.</strong> Reverts per merged change, and how often the reviewer misses a known bad change.</li>
                  </ol>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The steps come from the write-ups above. Step 2 is also what my own runs showed, at one run per
                  set-up: every automatic step said yes to a change that did not work, because nothing in the
                  repository tested it.
                </p>
              </section>

              <ExploreWithAI path="/blog/background-coding-agents" variant="questions" />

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
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <RefLink href={ANTHROPIC_PRS}>Anthropic: Our PRs doubled every 45 days. Here's how code review kept up, by Mohamed Hegazy (8 December 2026)</RefLink></li>
                  <li>• <RefLink href={OCTOVERSE}>GitHub: Octoverse: Commits, pushes, reach new highs in 2026 as developers build with agents (28 October 2026)</RefLink></li>
                  <li>• <RefLink href={RAMP_LAUNCH}>Ramp: @Inspect Where's the bottleneck now?, by Karim Atiyeh (27 October 2026)</RefLink></li>
                  <li>• <RefLink href={SHOPIFY}>Shopify Engineering: We gave AI agents a mobile dev environment (22 October 2026)</RefLink></li>
                  <li>• <RefLink href={ANTHROPIC_REVIEW}>Anthropic: How the Claude Code team does code review, by Addy Osmani, Morgan Westlee Lunt and Qing Wang (15 October 2026)</RefLink></li>
                  <li>• <RefLink href={UBER}>Uber Engineering: Running a Software Factory Efficiently at Uber Scale (27 August 2026)</RefLink></li>
                  <li>• <RefLink href={STRIPE1}>Stripe: Minions: Stripe's one-shot, end-to-end coding agents (9 February 2026)</RefLink></li>
                  <li>• <RefLink href={STRIPE2}>Stripe: Minions: Stripe's one-shot, end-to-end coding agents, Part 2 (19 February 2026)</RefLink></li>
                  <li>• <RefLink href={RAMP_BUILD}>Ramp Builders: Why We Built Our Own Background Agent, by Zach Bruggeman, Jason Quense and Rahul Sengottuvelu (12 January 2026, updated since)</RefLink></li>
                  <li>• <RefLink href={SPOTIFY1}>Spotify Engineering: 1,500+ PRs Later: Spotify's Journey with Our Background Coding Agent (Honk, Part 1) (6 November 2025)</RefLink></li>
                  <li>• <RefLink href={SPOTIFY2}>Spotify Engineering: Background Coding Agents: Context Engineering (Honk, Part 2) (24 November 2025)</RefLink></li>
                  <li>• <RefLink href={SPOTIFY3}>Spotify Engineering: Background Coding Agents: Predictable Results Through Strong Feedback Loops (Honk, Part 3) (9 December 2025)</RefLink></li>
                  <li>• <RefLink href={CURSOR_BLOG}>Cursor: Cursor agents can now control their own computers (24 February 2026)</RefLink></li>
                  <li>• <RefLink href={GROK_DOCS}>Grok Build documentation: cloud agent capabilities</RefLink></li>
                  <li>• <RefLink href={COPILOT_BROWSER}>GitHub changelog: Copilot coding agent now has its own web browser (2 July 2025)</RefLink></li>
                  <li>• <RefLink href={CODEX_BROWSER}>OpenAI documentation: Browser</RefLink></li>
                  <li>• <RefLink href={CLAUDE_WEB}>Anthropic documentation: Use Claude Code in the cloud</RefLink></li>
                  <li>• <RefLink href={CLAUDE_ENV}>Anthropic documentation: cloud environments, installed tools</RefLink></li>
                  <li>• <RefLink href={CODE}>My test: blueprint script, judge prompt, planted diffs and results</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/background-coding-agents" />
      <Footer />
    </div>
  );
};

export default BackgroundCodingAgentsPost;

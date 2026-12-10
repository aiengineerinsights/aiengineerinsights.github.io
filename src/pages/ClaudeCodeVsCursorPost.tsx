import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, User, Calendar, GitCompare, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import ExploreWithAI from "@/components/ExploreWithAI";
import TableOfContents from "@/components/TableOfContents";
import ColumnsHeroDiagram from "@/components/ColumnsHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";

const PATH = "/blog/claude-code-vs-cursor";

const P = ({ children }: { children: React.ReactNode }) => (
  <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">{children}</p>
);
const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">{children}</h2>
);
const H3 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h3 id={id} className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">{children}</h3>
);
const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{children}</a>
);
const DataTable = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
    <div className="min-w-full inline-block align-middle">
      <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
        <Table>
          <TableHeader>
            <TableRow>{head.map((h) => <TableHead key={h} className="text-xs sm:text-sm px-2 sm:px-4">{h}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={i}>
                {r.map((c, j) => (
                  <TableCell key={j} className={`${j === 0 ? "font-medium " : ""}text-xs sm:text-sm px-2 sm:px-4`}>{c}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  </div>
);

const CodeBlock = ({ children }: { children: string }) => (
  <pre className="bg-muted/60 border border-border rounded-lg p-3 sm:p-4 overflow-x-auto text-xs sm:text-sm mb-4 sm:mb-6"><code>{children}</code></pre>
);

const ClaudeCodeVsCursorPost = () => {
  const compare = [
    ["What it is", "An agentic coding tool from Anthropic that reads your repo, edits files and runs commands", "The editor formerly called Cursor (built on VS Code), now the Grok Build desktop app, plus a terminal agent"],
    ["Who makes it", "Anthropic", "SpaceXSI; SpaceX completed its acquisition of Cursor in August 2026"],
    ["Where you use it", "Terminal CLI, VS Code and JetBrains extensions, desktop app, web, CI", "Desktop app, the `grok` terminal agent, cloud agents, Slack and GitHub"],
    ["Default way of working", "Delegate a task, review the diff", "Edit alongside the AI inside the editor"],
    ["Models", "Anthropic only: Opus 5.5 (default), Sonnet 5.5, Haiku 5.5, Fable 5.2", "Its own Grok 4.x and Composer 2.5, plus Claude, GPT, Gemini and Muse models billed separately"],
    ["Project instructions", "CLAUDE.md; reads AGENTS.md in place of it when there is no CLAUDE.md", ".cursor/rules (.mdc files) or AGENTS.md; the terminal agent also loads CLAUDE.md"],
    ["Extending it", "Skills, hooks, subagents, plugins, MCP servers", "Rules, skills, hooks, subagents, plugins, MCP servers"],
    ["Background / cloud work", "Background agents, scheduled tasks, GitHub Actions, headless `claude -p`", "Cloud agents and Bugbot PR reviews (Premium plan and up), `grok agent` without the UI"],
    ["Price to start", "Claude Pro $20/mo (the Free plan has no Claude Code)", "Free plan; Plus $8/mo (own models only); Premium $30/mo"],
  ];

  const loaded = [
    ["CLAUDE.md", "Claude Code's project instructions", "Loaded"],
    ["AGENTS.md", "The cross-tool instruction file", "Loaded (alongside CLAUDE.md, not instead of it)"],
    [".claude/rules/style.md", "A Claude Code rules file", "Loaded, tagged [claude]"],
    [".cursor/rules/style.mdc", "A Cursor rule with alwaysApply: true", "Loaded, tagged [cursor]"],
    [".mcp.json", "Claude Code's project MCP servers", "Server listed"],
    ["~/.claude.json", "Claude Code's user MCP servers", "Server listed, tagged [claude]"],
  ];

  const prices = [
    ["Free", "$0, no Claude Code", "$0, limited agent requests"],
    ["Entry", "Pro $20/mo ($17/mo billed yearly), includes Claude Code", "Plus $8/mo: Grok 4.x and Composer 2.5 only. No cloud agents, Bugbot or third-party models"],
    ["Middle", "—", "Premium $30/mo: 4x Plus usage, cloud agents, Bugbot, third-party models at API list price"],
    ["Heavy", "Max $100/mo: 5x Pro usage", "Super $100/mo: 15x Plus usage"],
    ["Top", "Ultra $200/mo: 10x Pro usage each week", "Ultra $200/mo: 50x Plus usage"],
  ];

  const pick = [
    ["Want to hand off whole tasks and review the result", "Claude Code"],
    ["Live in the terminal, or work over SSH and in CI", "Claude Code"],
    ["Want Anthropic's models at a flat monthly price", "Claude Code"],
    ["Want fast inline completions and edits while you type", "Cursor / Grok Build"],
    ["Want to switch between Grok, Claude, GPT and Gemini in one tool", "Cursor / Grok Build (Premium and up)"],
    ["Want a visual diff-and-accept loop inside a familiar editor", "Cursor / Grok Build"],
    ["Want both", "Install the Claude Code extension in the editor, and keep one CLAUDE.md"],
  ];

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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-800 rounded-full px-3 py-1">
                  <GitCompare className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Coding</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                Claude Code vs Cursor (Now Grok Build): What Changed and Which to Use
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                Cursor was renamed <strong>Grok Build</strong> on November 30, 2026, so most Claude Code vs Cursor
                comparisons now quote plans and commands that no longer exist. The choice itself has not changed:{" "}
                <strong>Claude Code is an agent you delegate to</strong>, and <strong>Cursor is an editor you work
                inside</strong>. This page has the current names and prices, checked on December 10, 2026, and the
                result of our own test: we installed the new terminal agent and looked at how much of a Claude Code
                setup it reads.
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
                    <div className="flex items-center"><BarChart3 className="h-4 w-4 mr-1" />Intermediate</div>
                    <div className="flex items-center"><Calendar className="h-4 w-4 mr-1" />Updated Dec 10, 2026</div>
                    <div className="flex items-center"><Clock className="h-4 w-4 mr-1" />11 min read</div>
                  </div>
                </div>
              </Card>
            </header>

            <ColumnsHeroDiagram
              gradientId="ccvcBg"
              title="CLAUDE CODE vs CURSOR (NOW GROK BUILD)"
              subtitle="an agent you delegate to vs an editor you work inside"
              columns={[
                { name: "CLAUDE CODE", tag: "delegate the task, review the diff", color: "#f97316", lines: ["terminal, IDE, desktop, web, CI", "skills, hooks, subagents, MCP", "Anthropic models (Opus 5.5)", "from $20/mo (Claude Pro)"], best: "best for: multi-file, autonomous work" },
                { name: "CURSOR → GROK BUILD", tag: "work alongside the AI in an editor", color: "#a78bfa", lines: ["renamed Nov 30, 2026", "desktop app + grok terminal", "Grok, Composer + other vendors", "Free, $8 own models, $30 all"], best: "best for: hands-on, in-editor edits" },
              ]}
              footer="our test: the grok terminal loaded CLAUDE.md and Claude Code's MCP servers"
              ariaLabel="Claude Code vs Cursor, which was renamed Grok Build on November 30, 2026. Claude Code is an agent you delegate tasks to and then review the diff; it runs in the terminal, IDE extensions, a desktop app, the web and CI, supports skills, hooks, subagents and MCP, uses Anthropic models with Opus 5.5 as default, and starts at $20 a month with Claude Pro. Grok Build, formerly Cursor, is a desktop editor built on VS Code plus a terminal agent run as grok; it uses its own Grok and Composer models and, from the $30 Premium plan, models from other vendors, with a free plan and an $8 plan limited to its own models. In our test on December 10, 2026 the grok terminal agent loaded a repository's CLAUDE.md and Claude Code's MCP servers."
              source="aiengineerinsights.com · from Anthropic's and Grok Build's docs and our own install, Dec 10 2026"
            />

            <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-6 sm:mb-8 border-l-4 border-primary" aria-label="TL;DR">
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>TL;DR — Claude Code vs Cursor:</strong> Cursor is now called Grok Build (renamed November 30,
                2026); the editor is the same product. Pick <strong>Claude Code</strong> to delegate whole tasks to an
                agent in your terminal, IDE or CI on Anthropic models, from $20 a month. Pick{" "}
                <strong>Cursor / Grok Build</strong> to stay in an editor with completions and inline edits; it is
                free to start, $8 a month on its own models, and $30 a month before Claude or GPT models are
                available. You can run both on one setup: in our test, Grok Build's terminal agent loaded a repo's
                CLAUDE.md and Claude Code's MCP servers without any conversion.
              </p>
            </div>

            <ExploreWithAI path={PATH} variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <H2 id="renamed">1. Is Cursor Now Grok Build?</H2>
                <P>
                  Yes. On November 30, 2026 the company announced that Cursor and its parent's coding products now
                  share one name, Grok Build. The announcement says SpaceX completed its acquisition of Cursor in
                  August and that "the core app experience is unchanged." What changed is the naming:
                </P>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4">
                  <li>• <strong>The Cursor editor</strong> is now the Grok Build desktop app.</li>
                  <li>• <strong>The terminal agent</strong> is the Grok Build TUI, started with <code>grok</code>. The installer also links the older <code>agent</code> command to it.</li>
                  <li>• <strong>Pricing and docs moved.</strong> When we opened cursor.com/pricing on December 10 it redirected to grok.com/pricing, and the plans there cover Grok chat, Grok Build and X in one subscription.</li>
                </ul>
                <P>
                  People still search for and say "Cursor", so this page uses both names. If a comparison quotes
                  Cursor Pro at $20 or a Business plan, it was written before the change; those are legacy plans that
                  existing customers keep.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="difference">2. What Is the Difference Between Claude Code and Cursor?</H2>
                <P>
                  Both tools can read your codebase, edit many files and run commands, so feature lists overlap. The real
                  difference is <strong>who drives</strong>:
                </P>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4">
                  <li>• <strong>Claude Code is agent-first.</strong> You state the goal, it explores the repo, makes a plan, edits, runs tests and comes back with a result. You review it, much like reviewing a pull request.</li>
                  <li>• <strong>Cursor is editor-first.</strong> You keep your hands on the code; the AI completes lines, edits selections and runs an agent in a side panel, and you accept changes as you go.</li>
                </ul>
                <P>
                  The feature gap has narrowed. Hooks, skills and subagents used to be a reason to choose Claude Code;
                  Grok Build's docs now cover all three. What still differs is the default: Claude Code starts from a
                  task, Cursor starts from an open file. The{" "}
                  <Link to="/blog/claude-code-cheat-sheet" className="text-primary hover:underline">Claude Code cheat sheet</Link>{" "}
                  lists Claude Code's commands and shortcuts on one page.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="side-by-side">3. Claude Code vs Cursor Side by Side</H2>
                <DataTable head={["", "Claude Code", "Cursor (now Grok Build)"]} rows={compare} />
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="our-test">4. Does Grok Build Read a Claude Code Setup? Our Test</H2>
                <P>
                  If you already have a CLAUDE.md and MCP servers set up for Claude Code, the practical question is
                  whether the other tool can use them. We tested it on December 10, 2026 instead of taking the docs'
                  word for it.
                </P>
                <P>
                  <strong>Method.</strong> In a clean Linux container with no account signed in, we installed the Grok
                  Build terminal agent (version 2.0.15) with the official installer. We made an empty git repository
                  holding six small files a Claude Code or Cursor user would have, each with a marker line, and ran{" "}
                  <code>grok inspect</code>, which prints the configuration the tool discovers for a folder without
                  starting a session.
                </P>
                <DataTable head={["File in the test repo", "What it is", "Result in Grok Build 2.0.15"]} rows={loaded} />
                <P>
                  The relevant part of the output, after trusting the folder:
                </P>
                <CodeBlock>{`$ grok --trust inspect
  Project trusted: yes

  Project Instructions (4)
  └ CLAUDE.md (project, ~14 tokens)
  └ AGENTS.md (project, ~6 tokens)
  └ .claude/rules/style.md (project, ~4 tokens) [claude]
  └ .cursor/rules/style.mdc (project, ~2 tokens) [cursor]

  MCP Servers (2)
  └ probe-user-server (http)      ~/.claude.json [claude]
  └ probe-project-server (stdio)  .mcp.json`}</CodeBlock>
                <P>Three things we would not have known from a feature table:</P>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4">
                  <li>• <strong>Nothing loads until the folder is trusted.</strong> The first run reported "Project trusted: no" and zero project instructions. The MCP servers were listed either way.</li>
                  <li>• <strong><code>grok mcp list</code> said "No MCP servers configured"</strong> in the same folder where <code>grok inspect</code> listed two. The list command appears to show only servers added through Grok Build itself, so use <code>inspect</code> to see what the tool discovers.</li>
                  <li>• <strong>CLAUDE.md and AGENTS.md both load.</strong> Claude Code does the opposite: its docs say it reads AGENTS.md in place of CLAUDE.md, so with both files present it uses CLAUDE.md. A repo that keeps different text in the two files will brief the two tools differently.</li>
                </ul>
                <P>
                  Limits of this test: it shows what the terminal agent discovers, on one version, on Linux. We did not
                  sign in, so we did not run a coding task with Grok Build or test the desktop app, and we did not
                  check whether a model follows the loaded files. For what Claude Code alone does on a real task, with
                  time and cost, see our{" "}
                  <Link to="/blog/software-factory-tools" className="text-primary hover:underline">software factory tools test</Link>.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="workflow">5. Which Is Better for Real Projects?</H2>
                <H3 id="workflow-claude-code">Where Claude Code is stronger</H3>
                <P>
                  Long, multi-step tasks: "add this feature across the API, the client and the tests," "find why this
                  integration test is flaky," "migrate these 40 files." Claude Code can split work across{" "}
                  <strong>subagents</strong> with their own context, enforce rules with <strong>hooks</strong> (for example
                  running the formatter after every edit), and load reusable <strong>skills</strong> for your team's
                  workflows. It also runs where an editor can't: over SSH, in GitHub Actions, or headless with{" "}
                  <code>claude -p</code> in a script. Our <Link to="/blog/claude-code-best-practices" className="text-primary hover:underline">Claude Code best practices</Link> guide covers that setup.
                </P>
                <H3 id="workflow-cursor">Where Cursor (Grok Build) is stronger</H3>
                <P>
                  Moment-to-moment coding. Tab completion predicts your next edit, you can select code and ask for a
                  change inline, and every change shows up as a diff in the editor you already know. It also lets you
                  switch models per task: its own Grok and Composer models on every paid plan, and Claude, GPT, Gemini
                  and Muse models from the Premium plan. Cloud agents and Bugbot handle background work and pull
                  request review on GitHub.
                </P>
                <P>
                  Survey data shows both are widely used. In the 2026 Stack Overflow Developer Survey, among developers who
                  answered the coding-agent question, 65.5% had used Claude Code in the past year and 25.5% had used Cursor
                  (respondents could pick several tools). The survey predates the rename.
                </P>
              </section>

              <NewsletterSignup
                heading="Get one practical AI coding email a week"
                subtext="Claude Code and Grok Build changes tested on real repos, and whether they're worth switching for. One email a week."
              />

              <section className="mb-6 sm:mb-8">
                <H2 id="pricing">6. Claude Code vs Cursor Pricing</H2>
                <P>
                  US prices from claude.com/pricing and grok.com/pricing, read on December 10, 2026:
                </P>
                <DataTable head={["Tier", "Claude (includes Claude Code)", "Grok Build (formerly Cursor)"]} rows={prices} />
                <P>
                  Two things decide the real cost. First, <strong>the $8 Plus plan does not include Claude or GPT
                  models</strong>; if you want those inside the editor, the starting price is $30, not $8. Second,
                  from Premium up, other vendors' models are billed separately at API list price from prepaid credit,
                  on top of the subscription, while a Claude plan is one monthly price with usage limits. For heavy
                  use of Claude models, that makes a Claude plan the more predictable bill. Existing Cursor customers
                  on older plans (Pro, Pro+) keep them.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="both">7. Can You Use Claude Code Inside Cursor?</H2>
                <P>
                  Yes. Anthropic's VS Code extension also installs in Cursor (Anthropic's docs carry an "Install for
                  Cursor" link and still use the old name), so you can keep the editor's completions for hands-on
                  editing and open Claude Code in a panel for bigger tasks. To run <code>claude</code> in the
                  editor's terminal instead, install the standalone Claude Code CLI; the extension on its own does
                  not add the command.
                </P>
                <P>
                  For shared instructions, keep one file as the source. The simplest setup that our test supports:
                  write <code>CLAUDE.md</code>, and Grok Build's terminal agent reads it as is. If you prefer{" "}
                  <code>AGENTS.md</code>, use it alone, because Claude Code reads it only in place of a missing{" "}
                  <code>CLAUDE.md</code>. For what to put in the file, see the{" "}
                  <Link to="/blog/claude-md-template" className="text-primary hover:underline">CLAUDE.md template</Link>.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="which-to-pick">8. Which Should You Pick?</H2>
                <DataTable head={["If you…", "Lean toward"]} rows={pick} />
                <P>
                  Still deciding between more tools? Our{" "}
                  <Link to="/blog/best-ai-coding-agents" className="text-primary hover:underline">best AI coding agents roundup</Link>{" "}
                  compares Claude Code, Cursor, Copilot, Devin and more, and our{" "}
                  <Link to="/blog/claude-code-skills" className="text-primary hover:underline">Claude Code skills guide</Link>{" "}
                  shows how to get more out of Claude Code once you choose it.
                </P>
              </section>

              <ExploreWithAI path={PATH} variant="questions" />

              <section className="mb-6 sm:mb-8">
                <H2 id="faq">9. Frequently Asked Questions</H2>

                <H3 id="faq-renamed">Is Cursor now called Grok Build?</H3>
                <P>
                  Yes. Cursor was renamed Grok Build on November 30, 2026, after SpaceX completed its acquisition of
                  Cursor in August. The editor is now the Grok Build desktop app and the terminal agent runs as the
                  grok command. The announcement says the core app experience is unchanged.
                </P>

                <H3 id="faq-better">Is Claude Code better than Cursor?</H3>
                <P>
                  Neither is better at everything. Claude Code is better for delegating multi-file, multi-step tasks to an
                  autonomous agent and for working in the terminal or CI. Cursor, now Grok Build, is better for
                  hands-on editing with fast completions and for switching between models from several vendors.
                </P>

                <H3 id="faq-same-model">Does Cursor use the same Claude models as Claude Code?</H3>
                <P>
                  Cursor, now Grok Build, offers Claude models alongside GPT, Gemini and its own Grok and Composer
                  models, but only from the $30 Premium plan, billed at API list price on top of the subscription.
                  Claude Code only uses Anthropic models, with Opus 5.5 as the default, and wraps them in Anthropic's
                  own agent harness.
                </P>

                <H3 id="faq-together">Can I use Claude Code and Cursor together?</H3>
                <P>
                  Yes. The Claude Code extension installs inside Cursor, or you can install the Claude Code CLI and
                  run the claude command in the editor's terminal. In our test on December 10, 2026, Grok Build's
                  terminal agent also loaded a repository's CLAUDE.md and Claude Code's MCP servers, so one setup can
                  serve both tools.
                </P>

                <H3 id="faq-cheaper">Which is cheaper, Claude Code or Cursor?</H3>
                <P>
                  Cursor, now Grok Build, is cheaper to start: it has a free plan and Plus at $8 a month, limited to
                  its own models. Claude Code starts at $20 a month with Claude Pro. To use Claude or GPT models in
                  Grok Build you need Premium at $30 a month, and those models are billed separately at API rates.
                </P>

                <H3 id="faq-switch">Should I switch from Cursor to Claude Code?</H3>
                <P>
                  Try Claude Code on one real multi-file task before switching. If you mostly want the agent to finish
                  whole tasks, Claude Code is worth it; if you mostly want faster typing and inline edits, keep Cursor. You
                  don't have to choose, because Claude Code runs inside Cursor.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="sources">10. Sources</H2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <A href="https://grok.com/news/cursor-is-now-grok-build">Grok — Cursor is now Grok Build (Nov 30, 2026)</A></li>
                  <li>• <A href="https://grok.com/pricing">Grok pricing</A> · <A href="https://docs.grok.com/build/agents-window/models-and-pricing">Grok Build docs — Models and pricing</A></li>
                  <li>• <A href="https://docs.grok.com/build/overview">Grok Build docs — Overview</A> · <A href="https://docs.grok.com/build/agents-window/cloud-agent">Cloud Agents</A> · <A href="https://docs.grok.com/build/features/project-rules">Project rules</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/overview">Claude Code docs — Overview</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/vs-code">Claude Code docs — VS Code and Cursor extension</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/memory">Claude Code docs — CLAUDE.md and AGENTS.md</A> · <A href="https://code.claude.com/docs/en/model-config">Model configuration</A></li>
                  <li>• <A href="https://claude.com/pricing">Claude pricing</A></li>
                  <li>• <A href="https://survey.stackoverflow.co/2026/ai/data/ai-code-agent">Stack Overflow Developer Survey 2026 — AI coding agents</A></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-4 text-xs sm:text-sm italic">
                  Checked against Anthropic's and Grok Build's docs and pricing pages on December 10, 2026; the
                  compatibility test was run the same day on Grok Build 2.0.15. Both tools ship updates weekly, so
                  verify current details before you commit.
                </p>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current={PATH} />
      <Footer />
    </div>
  );
};

export default ClaudeCodeVsCursorPost;

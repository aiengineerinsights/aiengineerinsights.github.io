import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, Calendar, GitCompare, BarChart3 } from "lucide-react";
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

const PATH = "/blog/codex-vs-claude-code";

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
const UL = ({ children }: { children: React.ReactNode }) => (
  <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4">{children}</ul>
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

const HARNESS = "https://github.com/aiengineerinsights/aiengineerinsights.github.io/tree/main/scripts/benchmarks/software-factory";

const CodexVsClaudeCodePost = () => {
  const compare = [
    ["Maker", "OpenAI", "Anthropic"],
    ["Source", "CLI is open source (Apache-2.0, Rust); IDE extension and cloud are not", "Closed source"],
    ["Where it runs", "Terminal, IDE extension, ChatGPT desktop and mobile apps, web, cloud", "Terminal, VS Code and JetBrains, desktop app, web, mobile"],
    ["Models", "OpenAI's GPT-6 family; local models through Ollama or LM Studio; custom providers", "Anthropic's Claude models only (Opus 5.5 by default)"],
    ["Instruction file", "AGENTS.md", "CLAUDE.md; reads AGENTS.md in place of it when there is no CLAUDE.md"],
    ["Skills, hooks, MCP, subagents, plan mode", "All five", "All five"],
    ["Undo", "No built-in rewind found in the docs; they suggest Git checkpoints", "Automatic checkpoints with /rewind"],
    ["Headless run", "codex exec \"task\"", "claude -p \"task\""],
    ["Cheapest plan with the terminal tool", "ChatGPT Plus, $20/mo", "Claude Pro, $20/mo"],
  ];

  const defaults = [
    ["OS sandbox for shell commands", "On by default", "Off by default; turn on with /sandbox"],
    ["Network for commands", "Off by default in the local sandbox", "Not restricted unless the sandbox is on"],
    ["What decides whether an action runs", "The sandbox boundary, plus approval prompts", "Auto mode: a classifier model reviews actions before they run"],
    ["Headless default", "codex exec runs in a read-only sandbox", "claude -p starts in the default (ask) permission mode"],
    ["Skip everything", "--sandbox danger-full-access", "--dangerously-skip-permissions"],
  ];

  const ours = [
    ["Install", "npm install -g @openai/codex gave codex-cli 0.175.0", "Preinstalled in the test image: Claude Code 2.1.337"],
    ["Run a prompt with no sign-in", "Failed: 401 Unauthorized from api.openai.com after five retries", "Not tested this way; our runs used a signed-in token"],
    ["Start the OS sandbox inside a Docker container", "Failed in all three container set-ups we tried", "Not tested (the sandbox is off by default)"],
    ["Task 1 (shareable blog filters), unattended", "Not run: no OpenAI account in the test", "41 s, $0.17, 14 of 14 hidden checks"],
    ["Task 2 (phone layout bug), unattended", "Not run: no OpenAI account in the test", "58 s, $0.25, 18 of 21 hidden checks"],
  ];

  const plans = [
    ["Free", "$0: GPT-6 Luna in the desktop app, subject to rollout", "$0: no Claude Code"],
    ["Low", "Go $8/mo: lightweight coding tasks", "—"],
    ["Standard", "Plus $20/mo: web, CLI, IDE extension and iOS", "Pro $20/mo ($17/mo billed yearly)"],
    ["Heavy", "Pro from $100/mo (plans at $100, $200 or $500)", "Max $100/mo, Ultra $200/mo"],
    ["Team", "Business $20 per user/mo billed yearly", "Team standard seat $20 per seat/mo billed yearly"],
  ];

  const pick = [
    ["Want the agent boxed in by the operating system from the first run", "Codex"],
    ["Already pay for ChatGPT Plus or Pro", "Codex"],
    ["Want to read or fork the agent's source, or point it at a local model", "Codex"],
    ["Want checkpoints you can rewind without touching Git", "Claude Code"],
    ["Already have CLAUDE.md, skills and hooks set up", "Claude Code"],
    ["Run agents inside containers in CI", "Either, but plan the sandbox: see our test"],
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
                Codex vs Claude Code (2026): Similar Features, Opposite Defaults
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                Most Codex vs Claude Code comparisons argue about which model writes better code. The published
                benchmarks put the two within each other's error bars. The difference you will feel on day one is in
                the <strong>defaults</strong>: Codex starts inside an operating-system sandbox with the network off,
                and Claude Code starts with the sandbox off and a classifier deciding what may run. This page
                compares the two from their docs as of December 10, 2026, and reports what happened when we installed
                both in a clean container.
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
                    <div className="flex items-center"><Calendar className="h-4 w-4 mr-1" />Dec 10, 2026</div>
                    <div className="flex items-center"><Clock className="h-4 w-4 mr-1" />11 min read</div>
                  </div>
                </div>
              </Card>
            </header>

            <ColumnsHeroDiagram
              gradientId="cxccBg"
              title="CODEX vs CLAUDE CODE"
              subtitle="similar features, opposite defaults"
              columns={[
                { name: "CODEX", tag: "OpenAI's coding agent", color: "#34d399", lines: ["sandbox on, network off", "CLI is open source (Apache-2.0)", "reads AGENTS.md", "ChatGPT Plus, $20/mo"], best: "best for: boxed-in runs by default" },
                { name: "CLAUDE CODE", tag: "Anthropic's coding agent", color: "#f97316", lines: ["sandbox off, auto mode reviews", "closed source", "reads CLAUDE.md", "Claude Pro, $20/mo"], best: "best for: checkpoints and a mature add-on set" },
              ]}
              footer="our test: Codex's Linux sandbox would not start inside a Docker container"
              ariaLabel="Codex vs Claude Code, compared by their defaults on December 10, 2026. Codex, OpenAI's coding agent, starts with an operating-system sandbox on and network access off, has an open source command-line client under Apache-2.0, reads AGENTS.md, and comes with ChatGPT Plus at $20 a month. Claude Code, Anthropic's coding agent, starts with the sandbox off and an auto mode in which a classifier reviews actions, is closed source, reads CLAUDE.md, and comes with Claude Pro at $20 a month. In our test, Codex's Linux sandbox would not start inside a Docker container."
              source="aiengineerinsights.com · from OpenAI's and Anthropic's docs and our own install, Dec 10 2026"
            />

            <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-6 sm:mb-8 border-l-4 border-primary" aria-label="TL;DR">
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>TL;DR — Codex vs Claude Code:</strong> both are terminal-first coding agents with skills,
                hooks, MCP, subagents and a plan mode, and both start at $20 a month. Codex (OpenAI) runs commands in
                an OS sandbox with the network off by default, and its CLI is open source. Claude Code (Anthropic)
                leaves the sandbox off by default, uses a classifier to review actions, and has built-in checkpoints
                you can rewind. On Terminal-Bench 4.1 the best Claude Code row is 65.8% and the best Codex row 62.1%,
                with overlapping error bars. In our test, Codex's Linux sandbox failed to start inside a Docker
                container, which matters if you plan to run it in CI.
              </p>
            </div>

            <ExploreWithAI path={PATH} variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <H2 id="difference">1. What Is the Difference Between Codex and Claude Code?</H2>
                <P>
                  Codex is OpenAI's coding agent and Claude Code is Anthropic's. Each reads your repository, edits
                  files, runs commands, and can work from a terminal, an editor, a desktop app or the cloud. On a
                  feature checklist they are close to identical: both have skills, hooks, MCP servers, subagents and
                  a plan mode.
                </P>
                <P>Three things actually differ:</P>
                <UL>
                  <li>• <strong>The models.</strong> Codex runs OpenAI's GPT-6 family and can be pointed at local models. Claude Code runs Anthropic's models only; its docs say routing it to non-Claude models is not supported.</li>
                  <li>• <strong>The defaults.</strong> Codex boxes commands in an OS sandbox from the first run. Claude Code leaves its sandbox off and relies on a permission mode. Section 3 covers this.</li>
                  <li>• <strong>The source.</strong> The Codex CLI is open source under Apache-2.0, though OpenAI's docs say it does not accept outside pull requests. Claude Code's client is closed.</li>
                </UL>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="side-by-side">2. Codex vs Claude Code Side by Side</H2>
                <DataTable head={["", "Codex", "Claude Code"]} rows={compare} />
                <P>
                  Versions at the time of writing: Codex CLI 0.175.0 (released December 9, 2026) and Claude Code
                  2.1.341 (released the same day). Both ship several releases a week.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="defaults">3. How Do Their Safety Defaults Differ?</H2>
                <P>
                  This is the part that changes how the tool feels, and the part most comparisons skip.
                </P>
                <DataTable head={["Out of the box", "Codex", "Claude Code"]} rows={defaults} />
                <P>
                  Codex's docs describe two separate controls: a sandbox that limits what a command can reach, and
                  approvals that decide when the agent must stop and ask. Locally, the default mode lets the agent
                  write inside the workspace and keeps network access off unless you turn it on in the config file.
                </P>
                <P>
                  Claude Code works the other way round. Its sandbox exists (Seatbelt on macOS, bubblewrap on Linux)
                  but is off until you run <code>/sandbox</code>. From version 2.1.283, interactive sessions start in
                  auto mode, where a separate classifier model reviews actions before they run. Anthropic's own docs
                  say auto mode reduces prompts but "does not guarantee safety."
                </P>
                <P>
                  Neither default is wrong. A sandbox is a hard boundary, and it also breaks things: package
                  installs, test suites that call the network, tools that write outside the project. A classifier
                  gets in the way less and can be wrong. If you care about this boundary, our guide to{" "}
                  <Link to="/blog/ai-agent-sandboxing" className="text-primary hover:underline">AI agent sandboxing</Link>{" "}
                  explains the mechanisms.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="our-test">4. What Happened When We Installed Both? Our Test</H2>
                <P>
                  On December 10, 2026 we installed both tools in the same clean Linux container (Debian 12, Node 22,
                  no accounts signed in for Codex) and tried the things a new user or a CI job would try first.
                </P>
                <DataTable head={["Check", "Codex", "Claude Code"]} rows={ours} />
                <H3 id="sandbox-in-docker">The sandbox did not start inside Docker</H3>
                <P>
                  Codex ships a <code>codex sandbox</code> command that runs any command inside its sandbox, so we
                  used it to check what the sandbox blocks. It never got that far:
                </P>
                <CodeBlock>{`$ codex sandbox -- bash -c "touch ./inside.txt"
bwrap: No permissions to create a new namespace, likely because the kernel
does not allow non-privileged user namespaces.

# same container image, started with seccomp and AppArmor unconfined,
# and again with --privileged:
bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`}</CodeBlock>
                <P>
                  Codex's Linux sandbox is built on bubblewrap, which needs kernel features a default Docker
                  container does not hand out. So the headline default, sandbox on, did not hold in the place many
                  teams run agents: a container in CI. OpenAI's docs point the same way; they say to use{" "}
                  <code>danger-full-access</code> only in a controlled environment such as an isolated CI runner or
                  container. In that setup the container is the boundary, not Codex.
                </P>
                <P>
                  This is one image on Docker Desktop for Mac, on one day. A Linux host with user namespaces enabled
                  may behave differently, and we did not test macOS, where Codex uses Seatbelt.
                </P>
                <H3 id="same-task">What we did not run</H3>
                <P>
                  We did not run Codex on a coding task, because the test had no OpenAI account. The Claude Code
                  figures in the table come from our{" "}
                  <Link to="/blog/software-factory-tools" className="text-primary hover:underline">software factory tools test</Link>{" "}
                  on this site's own repository: one run per task, Claude Sonnet 5.5, unattended, with hidden browser
                  checks the agent never saw. The tasks, scripts and results are in the{" "}
                  <A href={HARNESS}>benchmark folder</A>, so the same two tasks can be run with Codex. Until that is
                  done, this page makes no claim about which tool writes better code.
                </P>
              </section>

              <NewsletterSignup
                heading="Get one practical AI coding email a week"
                subtext="Coding agents tested on a real repository, with the scripts published. One email a week."
              />

              <section className="mb-6 sm:mb-8">
                <H2 id="benchmarks">5. Which Scores Higher on Benchmarks?</H2>
                <P>
                  On the Terminal-Bench 4.1 leaderboard, read on December 10, 2026, the best Claude Code entry
                  resolves <strong>65.8% ± 3.1%</strong> of tasks and the best Codex entry (with GPT-6.2 Astra){" "}
                  <strong>62.1% ± 2.3%</strong>. The intervals overlap, so the leaderboard does not separate them.
                </P>
                <P>
                  Read any such number with three cautions. Each agent is paired with its own vendor's model, so the
                  score measures the pair. Every row is run at maximum effort, which is not how most people work. And
                  the tasks are terminal tasks; your repository is not on the list. A test on your own code tells
                  you more than a leaderboard gap of a few points.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="pricing">6. Codex vs Claude Code Pricing</H2>
                <P>
                  Both come bundled with a chat subscription. Prices from OpenAI's and Anthropic's pricing pages, read
                  on December 10, 2026:
                </P>
                <DataTable head={["Tier", "Codex (ChatGPT plans)", "Claude Code (Claude plans)"]} rows={plans} />
                <P>
                  Neither vendor publishes a fixed message count. OpenAI gives ranges per five-hour window that
                  depend on the model and calls them estimates, "not fixed message limits"; Anthropic says limits
                  reset on a rolling five-hour window with weekly limits on top. Both tools also accept an API key
                  and bill per token instead. With an API key, Codex loses its cloud features such as GitHub code
                  review.
                </P>
                <P>
                  One line in each pricing table is easy to miss. Codex has a free and an $8 tier, limited to a
                  smaller model in the desktop app. Claude's free plan does not include Claude Code at all.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="switching">7. Can You Move a Claude Code Setup to Codex?</H2>
                <P>
                  Partly. Codex has an <code>/import</code> command that offers Claude Code or Cursor as the source,
                  and it reads <code>AGENTS.md</code> where Claude Code reads <code>CLAUDE.md</code>. Going the other
                  way, Claude Code reads a repository's <code>AGENTS.md</code> when there is no{" "}
                  <code>CLAUDE.md</code>. If a team uses both tools, one <code>AGENTS.md</code> and no{" "}
                  <code>CLAUDE.md</code> is the setup both will read without extra steps.
                </P>
                <P>
                  Skills live in different folders (<code>.agents/skills</code> for Codex,{" "}
                  <code>.claude/skills</code> for Claude Code) but use the same <code>SKILL.md</code> format. Our{" "}
                  <Link to="/blog/claude-code-skills" className="text-primary hover:underline">Claude Code skills guide</Link>{" "}
                  covers the format, and the{" "}
                  <Link to="/blog/claude-md-template" className="text-primary hover:underline">CLAUDE.md template</Link>{" "}
                  works as an AGENTS.md with the file renamed.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="which-to-pick">8. Which Should You Pick?</H2>
                <DataTable head={["If you…", "Lean toward"]} rows={pick} />
                <P>
                  If you are choosing among more than these two, the{" "}
                  <Link to="/blog/best-ai-coding-agents" className="text-primary hover:underline">best AI coding agents roundup</Link>{" "}
                  covers the wider field,{" "}
                  <Link to="/blog/opencode-vs-claude-code" className="text-primary hover:underline">OpenCode vs Claude Code</Link>{" "}
                  covers the open source option, and{" "}
                  <Link to="/blog/claude-code-vs-cursor" className="text-primary hover:underline">Claude Code vs Cursor</Link>{" "}
                  covers the editor-first alternative.
                </P>
              </section>

              <ExploreWithAI path={PATH} variant="questions" />

              <section className="mb-6 sm:mb-8">
                <H2 id="faq">9. Frequently Asked Questions</H2>
                <H3 id="faq-better">Is Codex better than Claude Code?</H3>
                <P>
                  Published benchmarks do not separate them. On Terminal-Bench 4.1, read on December 10, 2026, the best Claude Code entry scores 65.8% and the best Codex entry 62.1%, with overlapping error bars. The practical differences are the models, the safety defaults and whether you want an open source client.
                </P>

                <H3 id="faq-difference">What is the main difference between Codex and Claude Code?</H3>
                <P>
                  The defaults. Codex runs commands inside an operating-system sandbox with network access off by default. Claude Code leaves its sandbox off by default and starts in auto mode, where a classifier model reviews actions before they run. Codex uses OpenAI models and Claude Code uses Anthropic models.
                </P>

                <H3 id="faq-open-source">Is Codex open source?</H3>
                <P>
                  The Codex CLI is open source under the Apache-2.0 licence, along with its SDK and app server. The IDE extension and Codex cloud are not open source, and OpenAI's docs say the project does not accept outside pull requests. Claude Code's client is closed source.
                </P>

                <H3 id="faq-price">How much do Codex and Claude Code cost?</H3>
                <P>
                  Both start at $20 a month for the terminal tool: Codex with ChatGPT Plus and Claude Code with Claude Pro. Codex also appears in ChatGPT's free and $8 Go plans with a smaller model in the desktop app. Heavier plans are ChatGPT Pro from $100 a month and Claude Max at $100 or Ultra at $200.
                </P>

                <H3 id="faq-agents-md">Does Claude Code read AGENTS.md?</H3>
                <P>
                  Yes, when the repository has no CLAUDE.md. Claude Code's docs say it reads AGENTS.md in place of CLAUDE.md, so if both files exist it uses CLAUDE.md. Codex reads AGENTS.md as its main instruction file.
                </P>

                <H3 id="faq-docker">Does the Codex sandbox work inside Docker?</H3>
                <P>
                  Not in our test. On December 10, 2026, Codex CLI 0.175.0's Linux sandbox failed to start in a Docker container under three set-ups, including a privileged one, with a bubblewrap error. OpenAI's docs suggest full-access mode only in an isolated runner or container, where the container is the boundary.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="sources">10. Sources</H2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <A href="https://learn.chatgpt.com/docs/codex/cli">OpenAI — Codex CLI docs</A> · <A href="https://github.com/openai/codex">openai/codex on GitHub</A> · <A href="https://learn.chatgpt.com/docs/open-source">What is open source</A></li>
                  <li>• <A href="https://learn.chatgpt.com/docs/sandboxing">OpenAI — Sandbox</A> · <A href="https://learn.chatgpt.com/docs/agent-approvals-security">Agent approvals and security</A> · <A href="https://learn.chatgpt.com/docs/non-interactive-mode">Non-interactive mode</A></li>
                  <li>• <A href="https://learn.chatgpt.com/docs/pricing">OpenAI — Codex pricing</A> · <A href="https://learn.chatgpt.com/docs/agent-configuration/agents-md">AGENTS.md</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/overview">Anthropic — Claude Code overview</A> · <A href="https://code.claude.com/docs/en/sandboxing">Sandboxing</A> · <A href="https://code.claude.com/docs/en/permission-modes">Permission modes</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/memory">Anthropic — CLAUDE.md and AGENTS.md</A> · <A href="https://code.claude.com/docs/en/checkpointing">Checkpointing</A> · <A href="https://code.claude.com/docs/en/llm-gateway">LLM gateways</A> · <A href="https://claude.com/pricing">Claude pricing</A></li>
                  <li>• <A href="https://www.tbench.ai">Terminal-Bench 4.1 leaderboard</A></li>
                  <li>• <A href={HARNESS}>Our test tasks, scripts and results</A></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-4 text-xs sm:text-sm italic">
                  Checked against OpenAI's and Anthropic's docs and pricing pages on December 10, 2026; the install
                  test was run the same day. Both tools change weekly, so verify current details before you commit.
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

export default CodexVsClaudeCodePost;

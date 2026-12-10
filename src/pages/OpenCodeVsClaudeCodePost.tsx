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

const PATH = "/blog/opencode-vs-claude-code";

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

const OpenCodeVsClaudeCodePost = () => {
  const compare = [
    ["Maker", "Anomaly (open source project)", "Anthropic"],
    ["Source", "Open source, MIT", "Closed source"],
    ["Price of the tool", "Free; you pay for models, or use the free ones", "Included in Claude plans from $20/mo"],
    ["Models", "Any provider through Models.dev, local models, and free hosted models", "Anthropic's Claude models only"],
    ["Works with no account", "Yes, on free models with a daily limit", "No"],
    ["Where it runs", "Terminal, desktop app, mobile app, SDK; editors through ACP", "Terminal, VS Code and JetBrains, desktop app, web, mobile"],
    ["Instruction file", "AGENTS.md; reads CLAUDE.md where there is no AGENTS.md", "CLAUDE.md; reads AGENTS.md where there is no CLAUDE.md"],
    ["Default permissions", "Allow everything; ask only before reading .env files", "Auto mode: a classifier model reviews actions"],
    ["OS sandbox", "None; shell runs with your full user access", "Available (Seatbelt, bubblewrap), off by default"],
    ["Undo", "/undo and /redo from snapshots (needs a Git repository)", "Automatic checkpoints with /rewind"],
  ];

  const instr = [
    ["Only CLAUDE.md (says: end with PINEAPPLE)", "Reply ended with PINEAPPLE", "CLAUDE.md is followed"],
    ["CLAUDE.md (PINEAPPLE) and AGENTS.md (MANGO)", "Reply ended with MANGO", "AGENTS.md wins; CLAUDE.md is ignored"],
    ["Neither file", "No extra word", "Control"],
  ];

  const task = [
    ["Cost of the runs", "$0", "$0.17 and $0.25"],
    ["Task 1: shareable search and filter on the blog list", "455 s · 14 of 14 hidden checks", "41 s · 14 of 14 hidden checks"],
    ["Task 1: hydration error when opening a shared link", "None", "Yes"],
    ["Task 2: home page scrolls sideways on a phone", "5,267 s (88 min) · 21 of 21 hidden checks", "58 s · 18 of 21 hidden checks"],
    ["Task 2: measured the page in a real browser", "Yes; it installed Playwright itself", "No; it read the code"],
    ["Build and type check at the end", "Both passed, both tasks", "Both passed, both tasks"],
  ];

  const cost = [
    ["The tool", "$0", "Bundled with a Claude plan"],
    ["Cheapest way to use it", "Free models, no account", "Claude Pro, $20/mo ($17/mo billed yearly)"],
    ["Vendor's own model plan", "OpenCode Go $10/mo; Go Plus $40/mo", "Max $100/mo; Ultra $200/mo"],
    ["Pay per token", "Any provider's API key, or OpenCode Models at list price", "Anthropic API key"],
    ["Use a Claude plan", "Through the Claude Agent provider, which runs Claude Code on your machine", "Yes"],
  ];

  const pick = [
    ["Want to try a coding agent today without paying or signing up", "OpenCode"],
    ["Want to choose the model per task, including local ones", "OpenCode"],
    ["Want to read, fork or self-host the agent", "OpenCode"],
    ["Want the vendor's own harness for Claude models, with checkpoints and a classifier on by default", "Claude Code"],
    ["Work in a company that needs managed settings and a support contract", "Claude Code"],
    ["Already have a CLAUDE.md", "Either: OpenCode follows it as long as there is no AGENTS.md"],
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
                OpenCode vs Claude Code (2026): We Ran the Free Model on Real Tasks
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                OpenCode is a free, open source coding agent that works with almost any model. Claude Code is
                Anthropic's agent and runs only Claude models. That makes the usual question, which one is better,
                mostly a question about which model you put behind OpenCode. This page compares the two from their
                docs as of December 10, 2026, and reports our own test: OpenCode on its free default model, with no
                account, on the same two tasks we gave Claude Code.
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
                    <div className="flex items-center"><Clock className="h-4 w-4 mr-1" />12 min read</div>
                  </div>
                </div>
              </Card>
            </header>

            <ColumnsHeroDiagram
              gradientId="occcBg"
              title="OPENCODE vs CLAUDE CODE"
              subtitle="an open agent for any model vs one vendor's agent for its own models"
              columns={[
                { name: "OPENCODE", tag: "open source, any model", color: "#38bdf8", lines: ["MIT licence, free", "free models, no account needed", "allow-all by default, no sandbox", "reads AGENTS.md, then CLAUDE.md"], best: "best for: model choice and zero cost to start" },
                { name: "CLAUDE CODE", tag: "Anthropic's agent, Claude only", color: "#f97316", lines: ["closed source", "from $20/mo (Claude Pro)", "classifier reviews actions", "reads CLAUDE.md, then AGENTS.md"], best: "best for: Claude models with guardrails on" },
              ]}
              footer="our test: the free model passed every hidden check, and took 11x to 90x longer"
              ariaLabel="OpenCode vs Claude Code, compared on December 10, 2026. OpenCode is an open source coding agent under the MIT licence that is free to use, works with models from many providers including free hosted models that need no account, allows every action by default with no operating-system sandbox, and reads AGENTS.md, falling back to CLAUDE.md. Claude Code is Anthropic's closed source coding agent, included in Claude plans from $20 a month, runs only Claude models, starts in an auto mode where a classifier reviews actions, and reads CLAUDE.md, falling back to AGENTS.md. In our test, OpenCode on its free default model with no account passed 14 of 14 and 21 of 21 hidden checks on two tasks, taking 455 seconds and 88 minutes, where Claude Code with Sonnet 5.5 took 41 and 58 seconds and passed 14 of 14 and 18 of 21."
              source="aiengineerinsights.com · from OpenCode's and Anthropic's docs and our own test, Dec 10 2026"
            />

            <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-6 sm:mb-8 border-l-4 border-primary" aria-label="TL;DR">
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>TL;DR — OpenCode vs Claude Code:</strong> OpenCode is free and open source (MIT), works
                with models from many providers, and runs on free models with no account. Claude Code is closed
                source, costs from $20 a month with Claude Pro, and runs only Anthropic's models. OpenCode allows
                every action by default and has no OS sandbox; Claude Code starts with a classifier reviewing
                actions. In our test OpenCode's free default model, with no account, passed every hidden check on two real tasks (14 of 14 and 21 of 21) but took 455 seconds and 88 minutes; Claude Code with Sonnet 5.5 took 41 and 58 seconds and passed 14 of 14 and 18 of 21. OpenCode follows an existing CLAUDE.md as long as the folder has no AGENTS.md.
              </p>
            </div>

            <ExploreWithAI path={PATH} variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <H2 id="difference">1. What Is the Difference Between OpenCode and Claude Code?</H2>
                <P>
                  Both are coding agents you run from a terminal: you describe a task, the agent reads the
                  repository, edits files and runs commands. The difference is what each is tied to.
                </P>
                <UL>
                  <li>• <strong>OpenCode is tied to no model.</strong> It is an open source agent (MIT licence) that connects to providers through the Models.dev catalogue, to local models through Ollama or LM Studio, and to a set of free hosted models that need no account.</li>
                  <li>• <strong>Claude Code is tied to Claude.</strong> It is Anthropic's own agent, closed source, and its docs say routing it to non-Claude models is not supported.</li>
                </UL>
                <P>
                  So "OpenCode vs Claude Code" is two comparisons in one: the agent (the loop, the tools, the
                  permission system) and the model behind it. With a Claude model behind OpenCode, you are comparing
                  two agents on the same model. With a free model behind it, you are mostly comparing models.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="side-by-side">2. OpenCode vs Claude Code Side by Side</H2>
                <DataTable head={["", "OpenCode", "Claude Code"]} rows={compare} />
                <P>
                  Versions at the time of writing: OpenCode 2.5.1 and Claude Code 2.1.341, both released December 9,
                  2026. OpenCode's version 2 changed the install command and the npm package name, so older guides
                  show commands that install version 1.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="our-test">3. How Did OpenCode Do on a Real Task? Our Test</H2>
                <P>
                  We gave OpenCode the same two tasks we gave Claude Code in our{" "}
                  <Link to="/blog/software-factory-tools" className="text-primary hover:underline">software factory tools test</Link>:
                  the same commit of this site's repository, the same prompts word for word, the same hidden browser
                  checks that the agents never saw.
                </P>
                <P>
                  <strong>Set-up.</strong> OpenCode 2.5.1 in a clean Docker container, no account, no API key, run
                  unattended with <code>opencode run --auto</code>. It used its default free model, which the tool
                  reports as "big-pickle". Claude Code 2.1.337 ran with Claude Sonnet 5.5 on a signed-in plan. One run
                  per task on each side.
                </P>
                <DataTable head={["", "OpenCode (free default model)", "Claude Code (Sonnet 5.5)"]} rows={task} />
                <P>
                  The result we did not expect: <strong>the free model passed every hidden check on both tasks</strong>,
                  including three on the second task that Claude Code missed. On that task OpenCode looked for a
                  browser, found none in the container, installed Playwright on its own and measured the page at
                  phone widths before changing anything. Claude Code read the code, fixed the cause it found there,
                  and stopped, which left three of the hidden checks failing.
                </P>
                <P>
                  The price was time. The first task took 455 seconds against 41, about 11 times longer. The second
                  took 88 minutes against 58 seconds, about 90 times longer, and the log shows three retries along
                  the way. For a job you start and walk away from, that may not matter. For work where you wait on
                  the answer, it does.
                </P>
                <P>
                  Two cautions before reading too much into the scores. In our wider test, Claude Code also reached
                  21 of 21 on the second task in the two runs where it measured the page in a browser; in this
                  plain run it did not, and no browser was installed in either tool's container. And the free model's name tells you nothing about what
                  it is or how long it will stay free.
                </P>
                <P>
                  <strong>What this does and does not show.</strong> It shows what you get from OpenCode for nothing,
                  with no sign-up, on a real repository. It does not compare the two agents on equal terms: the
                  models differ, and one run per task cannot separate skill from luck. A fair agent-against-agent
                  test would put the same Claude model behind both, which needs an API key we did not use here. The
                  tasks, scripts and code changes are in the <A href={HARNESS}>benchmark folder</A>.
                </P>
                <P>
                  One practical note from running it: started from a script with standard input left open,{" "}
                  <code>opencode run</code> sat idle and produced nothing. Adding <code>&lt; /dev/null</code> fixed it.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="claude-md">4. Does OpenCode Read CLAUDE.md?</H2>
                <P>
                  Yes, with a condition. OpenCode's docs say it reads <code>CLAUDE.md</code> in any directory that
                  has no <code>AGENTS.md</code>. We checked the behaviour instead of the wording: three empty
                  repositories, one question ("What is 2+2?"), and instruction files that tell the agent to end
                  every reply with a marker word.
                </P>
                <DataTable head={["Files in the folder", "What OpenCode 2.5.1 did", "Meaning"]} rows={instr} />
                <P>
                  If you move a Claude Code project to OpenCode, the existing <code>CLAUDE.md</code> works as it is.
                  The trap is a repository that has both files with different content: OpenCode follows only{" "}
                  <code>AGENTS.md</code>, and Claude Code follows only <code>CLAUDE.md</code>. Keep one file.
                </P>
                <P>
                  MCP servers do not carry over the same way. In a folder with Claude Code's <code>.mcp.json</code>{" "}
                  and a user-level <code>~/.claude.json</code>, <code>opencode mcp list</code> reported "No MCP
                  servers configured". Add them again with <code>opencode mcp add</code>. OpenCode's docs do say it
                  reads skills from <code>.claude/skills</code>; we did not test that.
                </P>
              </section>

              <NewsletterSignup
                heading="Get one practical AI coding email a week"
                subtext="Coding agents tested on a real repository, with the scripts published. One email a week."
              />

              <section className="mb-6 sm:mb-8">
                <H2 id="permissions">5. Which Is Safer to Leave Running?</H2>
                <P>
                  Out of the box, Claude Code has more between the agent and your machine.
                </P>
                <UL>
                  <li>• <strong>OpenCode's default policy allows everything</strong> and asks only before reading <code>.env</code> files. We confirmed this on a fresh install: the default agent's first rule is allow, for every action on every resource. Its docs warn that the shell tool runs with your user's file, process and network access, and that edits outside the project go ahead without a prompt.</li>
                  <li>• <strong>Claude Code starts in auto mode</strong>, where a classifier model reviews actions before they run. It also has an OS sandbox, though that is off until you turn it on.</li>
                </UL>
                <P>
                  OpenCode's permission system is capable: ordered allow, ask and deny rules per action and resource.
                  It is the default that is open. If you run OpenCode unattended, write a narrow shell allowlist
                  first, or run it in a container, which is what we did. Our{" "}
                  <Link to="/blog/ai-agent-sandboxing" className="text-primary hover:underline">AI agent sandboxing guide</Link>{" "}
                  covers the options.
                </P>
                <P>
                  One more line from OpenCode's own product page that matters for private code: it says data is
                  stored only when you use its free models. For a public repository like ours that is fine. For a
                  private one, use a paid model or your own key.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="pricing">6. OpenCode vs Claude Code Pricing</H2>
                <DataTable head={["", "OpenCode", "Claude Code"]} rows={cost} />
                <P>
                  Prices from opencode.ai and claude.com/pricing, read on December 10, 2026. OpenCode's free models
                  have a daily request limit; the page does not give the number. OpenCode Go is a subscription to a
                  set of mostly open-weight models, and its page says it also works inside Claude Code and Codex.
                </P>
                <P>
                  A common question is whether a Claude subscription can power OpenCode. OpenCode's docs describe a
                  "Claude Agent" provider that runs the Claude Code program on your machine, so you still need
                  Claude Code installed. For direct access to Claude models, OpenCode takes an Anthropic API key and
                  bills per token.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="which-to-pick">7. Which Should You Pick?</H2>
                <DataTable head={["If you…", "Lean toward"]} rows={pick} />
                <P>
                  For the wider field, see the{" "}
                  <Link to="/blog/best-ai-coding-agents" className="text-primary hover:underline">best AI coding agents roundup</Link>;
                  for OpenAI's agent, <Link to="/blog/codex-vs-claude-code" className="text-primary hover:underline">Codex vs Claude Code</Link>;
                  and for the editor-first option,{" "}
                  <Link to="/blog/claude-code-vs-cursor" className="text-primary hover:underline">Claude Code vs Cursor</Link>.
                </P>
              </section>

              <ExploreWithAI path={PATH} variant="questions" />

              <section className="mb-6 sm:mb-8">
                <H2 id="faq">8. Frequently Asked Questions</H2>
                <H3 id="faq-free">Is OpenCode free?</H3>
                <P>
                  Yes. OpenCode is open source under the MIT licence and free to use. You pay only for the models you connect, and it includes free hosted models that work without an account, with a daily request limit. Claude Code is included in Claude plans from $20 a month.
                </P>

                <H3 id="faq-better">Is OpenCode better than Claude Code?</H3>
                <P>
                  It depends on the model behind OpenCode. In our test on December 10, 2026, OpenCode on its free default model passed every hidden check on two real tasks (14 of 14 and 21 of 21) but took 455 seconds and 88 minutes. Claude Code with Sonnet 5.5 took 41 and 58 seconds and passed 14 of 14 and 18 of 21. One run each, so treat it as an example.
                </P>

                <H3 id="faq-claude-models">Can OpenCode use Claude models?</H3>
                <P>
                  Yes. OpenCode accepts an Anthropic API key and bills per token, and it has a Claude Agent provider that runs the Claude Code program on your machine for people on a Claude plan. Claude Code itself runs only Anthropic's models.
                </P>

                <H3 id="faq-claude-md">Does OpenCode read CLAUDE.md?</H3>
                <P>
                  Yes, in any folder that has no AGENTS.md. In our test on December 10, 2026, OpenCode 2.5.1 followed an instruction in CLAUDE.md when it was the only file, and followed AGENTS.md instead when both were present.
                </P>

                <H3 id="faq-safe">Is OpenCode safe to run unattended?</H3>
                <P>
                  Only with your own limits in place. OpenCode's default policy allows every action and asks only before reading .env files, and it has no operating-system sandbox, so shell commands run with your full user access. Run it in a container or write a narrow allowlist first.
                </P>

                <H3 id="faq-account">Do I need an account to use OpenCode?</H3>
                <P>
                  No. In our test, a fresh OpenCode 2.5.1 install answered prompts and completed coding tasks on its default free model with no sign-in and no API key. Claude Code needs a paid Claude plan or an Anthropic API key.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="sources">9. Sources</H2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <A href="https://opencode.ai/docs/">OpenCode docs</A> · <A href="https://github.com/anomalyco/opencode">anomalyco/opencode on GitHub</A> · <A href="https://opencode.ai/product">OpenCode product page</A></li>
                  <li>• <A href="https://opencode.ai/docs/permissions/">OpenCode — Permissions</A> · <A href="https://opencode.ai/docs/instructions/">Instructions (AGENTS.md and CLAUDE.md)</A> · <A href="https://opencode.ai/docs/providers/">Providers</A></li>
                  <li>• <A href="https://opencode.ai/console/go">OpenCode Go pricing</A> · <A href="https://opencode.ai/docs/snapshots/">Snapshots and undo</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/overview">Anthropic — Claude Code overview</A> · <A href="https://code.claude.com/docs/en/permission-modes">Permission modes</A> · <A href="https://code.claude.com/docs/en/sandboxing">Sandboxing</A></li>
                  <li>• <A href="https://code.claude.com/docs/en/memory">Anthropic — CLAUDE.md and AGENTS.md</A> · <A href="https://code.claude.com/docs/en/llm-gateway">LLM gateways</A> · <A href="https://claude.com/pricing">Claude pricing</A></li>
                  <li>• <A href={HARNESS}>Our test tasks, scripts and results</A></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-4 text-xs sm:text-sm italic">
                  Checked against OpenCode's and Anthropic's docs and pricing pages on December 10, 2026; the tests
                  were run the same day. Both tools change weekly, so verify current details before you commit.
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

export default OpenCodeVsClaudeCodePost;

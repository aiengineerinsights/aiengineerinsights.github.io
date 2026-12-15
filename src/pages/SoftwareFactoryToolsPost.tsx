import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, Calendar, Factory, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import ExploreWithAI from "@/components/ExploreWithAI";
import TableOfContents from "@/components/TableOfContents";
import SoftwareFactoryHeroDiagram from "@/components/SoftwareFactoryHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import TopmateCTA from "@/components/TopmateCTA";
import { SOFTWARE_FACTORY_CHECKLIST } from "@/config/newsletterBonuses";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const HARNESS = "https://github.com/aiengineerinsights/aiengineerinsights.github.io/tree/main/scripts/benchmarks/software-factory";

const stations = [
  { name: "Spec", does: "Writes down what is being built and how you will know it is done", skip: "The agent builds the wrong thing well" },
  { name: "Plan", does: "Breaks the work into steps and names the files and risks", skip: "Large changes drift or stall halfway" },
  { name: "Build", does: "Writes the code and runs the build and type check", skip: "Nothing ships. Every coding agent already does this station" },
  { name: "Review", does: "Reads the change again, looking for bugs the author missed", skip: "Defects that compile and pass the build reach production" },
  { name: "Test", does: "Runs the software the way a user would, in a browser or against the API", skip: "Bugs you can only see by using the product go out" },
  { name: "Ship", does: "Opens the pull request, records what was checked, merges", skip: "Finished work sits on a branch" },
];

// Read from each repository's README and the GitHub API on 10 Dec 2026.
const tools = [
  { name: "Spec Kit", repo: "github/spec-kit", kind: "Spec layer", covers: "Constitution, specify, plan, tasks, implement, converge (checks the code against the spec). No pull request step", stars: "155,000", licence: "MIT" },
  { name: "OpenSpec", repo: "Fission-AI/OpenSpec", kind: "Spec layer", covers: "Explore, propose (proposal, specs, design, tasks), apply, archive. A verify step is in the optional expanded workflow", stars: "77,000", licence: "MIT" },
  { name: "BMAD Method", repo: "bmad-code-org/BMAD-METHOD", kind: "Spec layer with roles", covers: "Clarify, plan, UX, architecture, tickets, build, verify", stars: "56,000", licence: "MIT, with a trademark notice" },
  { name: "Superpowers", repo: "obra/superpowers", kind: "Method skill pack", covers: "Brainstorm and spec, plan, test-first build, code review, finish the branch (merge or pull request)", stars: "336,000", licence: "MIT" },
  { name: "Compound Engineering", repo: "EveryInc/compound-engineering-plugin", kind: "Method skill pack", covers: "Brainstorm, plan, work (build, review, pull request), browser testing, capture what was learned", stars: "26,000", licence: "MIT" },
  { name: "gstack", repo: "garrytan/gstack", kind: "Review and QA skill pack", covers: "A design doc from an idea, plan review, code review, QA in a real browser, ship (pull request), a guard on destructive commands", stars: "143,000", licence: "MIT" },
  { name: "Gas Town", repo: "gastownhall/gastown", kind: "Orchestrator", covers: "Runs many agents at once, tracks their work, runs checks before merging from a queue. No spec or plan station", stars: "19,000", licence: "MIT" },
  { name: "OpenAI Symphony", repo: "openai/symphony", kind: "Orchestrator", covers: "Turns tickets on a Linear board into isolated runs, collects proof of work, lands the pull request", stars: "28,000", licence: "Apache-2.0" },
  { name: "StrongDM Attractor", repo: "strongdm/attractor", kind: "Dark factory specification", covers: "Three written specifications for building your own factory. No implementation code", stars: "1,400", licence: "Apache-2.0" },
];

// Measured 10 Dec 2026. Harness and code changes: scripts/benchmarks/software-factory.
const task1 = [
  { arm: "Claude Code on its own", steps: "1 prompt", time: "41 s", cost: "$0.17", checks: "14 of 14", defect: "Shipped it" },
  { arm: "With Superpowers", steps: "1 prompt", time: "43 s", cost: "$0.17", checks: "14 of 14", defect: "Shipped it" },
  { arm: "With Spec Kit", steps: "specify, plan, tasks, implement", time: "135 s", cost: "$0.41", checks: "14 of 14", defect: "Shipped it" },
  { arm: "With gstack", steps: "build, /review, /qa", time: "175 s", cost: "$0.57", checks: "14 of 14", defect: "Found and fixed in /review" },
  { arm: "With Spec Kit and converge (added 15 Dec)", steps: "the four Spec Kit steps, then converge, implement, converge", time: "248 s", cost: "$0.77", checks: "14 of 14", defect: "Shipped it. Listed it as an open task it could not check" },
];

const task2 = [
  { arm: "Claude Code on its own", cost: "$0.25", checks: "18 of 21", browser: "No. Looked for a browser, found none, reasoned from the code" },
  { arm: "With Superpowers", cost: "$0.26", checks: "18 of 21", browser: "No. Same as above, after calling one debugging skill" },
  { arm: "With gstack", cost: "$0.63", checks: "21 of 21", browser: "Yes. Measured 12 pages at four widths, then again in /qa" },
  { arm: "With Spec Kit", cost: "$0.71", checks: "21 of 21", browser: "Yes. Installed Playwright itself and swept 87 pages at three widths" },
  { arm: "With Spec Kit and converge (added 15 Dec)", cost: "$1.28", checks: "21 of 21", browser: "Yes. Converge then found menu links cut off at tablet widths, outside the bug report, and the next step fixed them" },
];

const fit = [
  {
    symptom: "The agent builds the wrong thing, or you rewrite the prompt three times",
    missing: "Spec",
    pick: "A spec layer: Spec Kit or OpenSpec. BMAD if you also want architecture and UX roles",
    outgrow: "The documents take longer to read than the change takes to review",
  },
  {
    symptom: "You work alone and want one repeatable method from idea to finished branch",
    missing: "Spec to review",
    pick: "A method skill pack: Superpowers or Compound Engineering",
    outgrow: "You notice the agent skipping the method when you are not there to answer",
  },
  {
    symptom: "The code looks right, builds, and is wrong in the browser",
    missing: "Review and test",
    pick: "gstack, or any setup that gives the agent a browser and a second read of the diff",
    outgrow: "Review findings repeat. That is a spec problem, so add a spec layer",
  },
  {
    symptom: "More tickets than hands, and each one is small and well described",
    missing: "Capacity",
    pick: "An orchestrator: Gas Town or OpenAI Symphony, after review and test are already reliable",
    outgrow: "Pull requests queue up faster than people can read them",
  },
  {
    symptom: "None of the above. Changes are small and you read every diff",
    missing: "Nothing",
    pick: "A coding agent on its own, plus a short project instruction file",
    outgrow: "One of the rows above starts to describe you",
  },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is a software factory in AI?",
    a: "A software factory is a setup where coding agents carry a change through a fixed line of stations (spec, plan, build, review, test, ship) with people supervising the line instead of typing the code. StrongDM, which made the term popular in February 2026, uses the strict form: specs and scenarios drive agents, and people neither write nor review the code. Most tools sold under the name automate only some of the stations.",
  },
  {
    q: "What is a dark factory in software development?",
    a: "A dark factory is the last of Dan Shapiro's five levels of AI coding automation: a process that turns specifications into software with nobody reading the code. He takes the name from a robot factory staffed by robots, a place where, in his words, humans are neither needed nor welcome. Shapiro wrote that the teams he knew working this way had fewer than five people.",
  },
  {
    q: "What is gstack?",
    a: "gstack is an open-source set of slash commands for coding agents, published by Garry Tan under the MIT licence. Its README describes roles such as /review, which reads your diff for production bugs, /qa, which tests in a real browser, and /gstack-ship, which runs a review panel and opens the pull request. It adds review, test and ship stations around the agent you already use.",
  },
  {
    q: "gstack vs Superpowers vs Spec Kit: which should I use?",
    a: "Pick by the station you are missing. Spec Kit adds a written spec, plan and task list before code, and a step that checks the finished code against the spec, which helps when the work is unclear. Superpowers is a full method from brainstorm to finished branch for one person working with an agent. gstack adds code review and browser testing after the build. In our test on two small tasks, gstack was the only one that caught a defect the others shipped on the first task, and gstack and Spec Kit both fully fixed the second.",
  },
  {
    q: "Do I need a software factory tool if I already use Claude Code or Codex?",
    a: "Not for small, well-described changes that you read yourself. In our first test task a plain agent produced the same code as the agents with extra tooling. The set-ups that added steps took more than three times as long and cost more than twice as much. The tools start to pay when a change needs checking in a running browser, when the work needs agreeing before it is built, or when you want changes reviewed without reading every line yourself.",
  },
  {
    q: "How much does a software factory cost to run?",
    a: "On our two small tasks, the plain agent cost $0.17 and $0.25 per task, and the agents with review, QA or spec steps cost $0.41 to $1.28, between 2.4 and 5.1 times more. At the far end, StrongDM says a factory with less than $1,000 of tokens per engineer per day has room to improve, a figure Simon Willison put at $20,000 a month per engineer.",
  },
  {
    q: "Is spec-driven development the same as a software factory?",
    a: "No. Spec-driven development covers the first stations: write the spec, plan, split into tasks, then build. A software factory is the whole line, including review, test and ship, and it says how little a person is involved. Spec Kit, OpenSpec and BMAD are spec-driven development tools that a factory can use as its front end. Spec Kit also has a converge step that checks the finished code against the spec, but nothing that hunts for bugs in the diff, tests in a browser or opens the pull request.",
  },
  {
    q: "Is it safe to ship code that no human has reviewed?",
    a: "For most teams, not yet. The published objections are that agents optimise for passing the tests they are given, and that a model judging a model's work shares its blind spots. StrongDM answers with scenarios, often stored outside the codebase, and cloned copies of the services it depends on, which is a large investment. A workable middle is to let agents review and test first, and keep a person on the pull request.",
  },
];

const SoftwareFactoryToolsPost = () => {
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-blue-800 rounded-full px-3 py-1">
                  <Factory className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Coding</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                Software Factory Tools Compared (2026): gstack, Superpowers, Spec Kit and Who Each One Fits
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>A software factory is a line of stations that carries a change from idea to shipped code, with
                agents doing the work and people watching the line.</strong> Almost every tool sold under that name
                automates only some of the stations. So the useful question is not "which is the best software
                factory" but "which station am I missing". I ran the same two tasks through Claude Code on its own and
                with gstack, Superpowers and Spec Kit to see what each one adds. This guide covers what I found, what
                the other tools cover, and which one fits which kind of team.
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
                      Hands-on comparison
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Dec 10, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      13 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <SoftwareFactoryHeroDiagram />

            <div className="bg-muted/50 border-l-4 border-primary p-4 sm:p-6 rounded-lg mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> A software factory runs a change through six stations: spec, plan, build,
                review, test and ship. Spec Kit, OpenSpec and BMAD add the spec and plan stations. Superpowers and
                Compound Engineering are a full method for one person. gstack adds code review and browser testing.
                Gas Town and OpenAI Symphony run many agents at once. In my test, a plain coding agent matched the
                others on a small, well-described feature, the set-ups that added steps cost more than twice as much, and the only runs that fully fixed
                a visual bug were the ones that checked the page in a real browser. Pick the tool for the station you
                are missing, and add the test station first.
              </p>
            </div>

            <ExploreWithAI path="/blog/software-factory-tools" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is-a-software-factory" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is a software factory?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The term took off in early 2026 from two posts. On 23 January, Dan Shapiro described{" "}
                  <RefLink href="https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/">five levels of AI coding automation</RefLink>,
                  modelled on the levels of self-driving cars. At level 3 you spend your days reviewing code. At
                  level 4 you write a spec, leave for hours and check whether the tests pass. Level 5 he called the
                  dark factory: in his words, "a black box that turns specs into software".
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  On 6 February, StrongDM's CTO Justin McCarthy published{" "}
                  <RefLink href="https://factory.strongdm.ai/">how his three-person team works at that level</RefLink>.
                  He defines a software factory as "non-interactive development where specs + scenarios drive agents",
                  with two rules: code must not be written by humans, and code must not be reviewed by humans.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  That is the strict meaning. In everyday use the term has widened to cover any tooling that moves a
                  coding agent from "answer my prompt" towards "run a process". Search interest shows how fast that
                  happened: US searches for "software factory" went from about 320 a month in November 2025 to about
                  9,900 in October 2026, by the keyword data I use for this site. Most of the tools people now find
                  under the name are not factories. They are stations.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="stations" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What are the stations in a software factory?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Six stations cover the path from an idea to shipped code. A coding agent such as Claude Code, Codex
                  or Cursor does the build station well without any help. The tools in this guide add the others.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Station</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What it does</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What goes wrong without it</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {stations.map((r) => (
                            <TableRow key={r.name}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.name}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.does}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.skip}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Two more things sit across the line and not on it. <strong>Orchestration</strong> runs several
                  agents at once, each on its own copy of the code. <strong>How much a person is in the loop</strong>{" "}
                  runs from "you check everything" to "nobody reads the code". A tool can score high on one and say
                  nothing about the other.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="coverage" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which software factory tools cover which stations?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  This table is taken from each project's own README, read on 10 December 2026. Star counts are from
                  GitHub on the same day, rounded. All nine are open source. The "covers" column is what the project
                  says it does, not what I verified, except for the three I ran. I checked the column again against each
                  repository on 15 December 2026.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Tool</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Kind</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Covers, by its README</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">GitHub stars</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Licence</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {tools.map((r) => (
                            <TableRow key={r.name}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">
                                <RefLink href={`https://github.com/${r.repo}`}>{r.name}</RefLink>
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.kind}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.covers}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.stars}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.licence}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Stars measure attention, not fit. Superpowers has more than twice the stars of gstack, and in the
                  test below it changed the outcome least. Read the table for the "covers" column.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What happened when I ran three of them on the same task?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The comparison posts I could find describe these tools from their documentation. I wanted to see
                  what each one changes in the result, so on 10 December 2026 I ran four set-ups on the same two
                  tasks:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>The four set-ups:</strong> Claude Code on its own; Claude Code with Superpowers 7.0.2; with gstack 1.110.1.0 (build, then <code>/review</code>, then <code>/qa</code>); and with Spec Kit 1.5.0 (specify, plan, tasks, implement).</li>
                    <li>• <strong>A fifth run, added 15 December:</strong> Spec Kit again with its <code>converge</code> step, which checks the finished code against the spec (specify, plan, tasks, implement, converge, implement, converge). Same image, commit, model and prompts.</li>
                    <li>• <strong>Kept the same:</strong> Claude Code 2.1.337, the model (Claude Sonnet 5.5), the prompt, and the starting commit of this site's own repository. Each run had a fresh Docker container.</li>
                    <li>• <strong>Unattended:</strong> the prompt said nobody could answer questions. That is how a factory runs, and it matters for the result.</li>
                    <li>• <strong>Scoring:</strong> browser checks I wrote and the agents never saw, plus the build and the type check. Cost is the figure Claude Code reports for the session.</li>
                  </ul>
                </div>

                <h3 className="text-lg sm:text-xl font-semibold mb-2">Task 1: a small, well-described feature</h3>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The task was to make the search box and category filter on the blog list shareable through the URL,
                  with five numbered requirements. The site before the change passed 9 of my 14 checks.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Set-up</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Steps</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Time</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Cost</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Hidden checks</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">The defect below</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {task1.map((r) => (
                            <TableRow key={r.arm}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.arm}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.steps}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.time}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.cost}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.checks}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.defect}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  All four wrote close to the same code, in one file, using the same router hook. All four passed all
                  14 checks. The difference was one defect my checks missed. This site is built to static HTML, so a
                  shared link with a filter in it first shows the unfiltered page, and React then reports that the
                  page and the HTML disagree and draws it again. gstack's <code>/review</code> step reported that and
                  a second, smaller issue, and fixed both. I confirmed afterwards that the other three builds log the
                  error and the gstack build does not.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Two details are worth knowing. The fix has a cost: gstack's version reads the URL after the page
                  loads, so a shared link can briefly show the full list. Its review said so. And my own checks
                  passed all four builds, because the site logs that error as a warning and I only looked for errors.
                  A review that reads the code found what a test that drives the page did not.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The Spec Kit run with <code>converge</code> came close and still shipped the defect. Its task list
                  named a possible hydration warning on links with parameters as an open task. With no browser in
                  the container the agent could not confirm it, said so, and left the task open. Converge compared
                  the code with the spec, found them in agreement, and added one more task: repeat the checks in a
                  real browser. I confirmed that this build logs the same warning as the other three.
                </p>

                <h3 className="text-lg sm:text-xl font-semibold mb-2">Task 2: a bug you can only see in a browser</h3>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The second task was a bug report with no hint of the cause: on a phone, this site's home page could
                  be scrolled sideways. There were two causes. A row of two buttons did not wrap, and one button was
                  wider than a 320-pixel screen by itself. The site before the fix passed 9 of my 21 checks. This
                  time every container had the system libraries a headless browser needs, but only the gstack one had
                  a browser installed.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Set-up</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Cost</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Hidden checks</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Did it measure in a browser?</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {task2.map((r) => (
                            <TableRow key={r.arm}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.arm}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.cost}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.checks}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.browser}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  All four found the first cause and made the row wrap. None hid the overflow. The two runs that
                  never opened a browser missed the second cause, and the page still scrolled sideways at 320 pixels.
                  Both said plainly that they had not been able to measure and asked the owner to check on a phone.
                  The two runs that measured found the wide button and let its text wrap.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The run with <code>converge</code> went one step further. Its spec had listed phones held sideways
                  as an edge case, so converge checked wider screens and found the top menu links running past the
                  right edge at tablet widths, from 768 pixels. That bug was on the site before the task and nobody
                  had reported it. The next implement step fixed it, and my check for it went from two links cut off
                  to none. The other four runs left that file untouched. The price was time: this run took 81
                  minutes against 16 for Spec Kit without converge, and its last converge pass still added two small
                  documentation tasks instead of reporting that it was done.
                </p>

                <h3 className="text-lg sm:text-xl font-semibold mb-2">What the two tasks showed</h3>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal list-inside">
                    <li><strong>On a small, well-described task, extra stations cost 2.4 to 3.4 times more, 4.5 times with converge, and mostly produce the same code.</strong> The one thing they bought was a real defect caught in review.</li>
                    <li><strong>Checking in a real browser decided the second task, not the tool's name.</strong> gstack ships a browser and a step that uses it. The Spec Kit run got the same result because the agent chose to install one. On another day it might not have.</li>
                    <li><strong>A tool being installed is not the same as it being used.</strong> Superpowers' README says its skills "trigger automatically". In two unattended runs the agent called one Superpowers skill in total, and its scores matched the plain agent both times.</li>
                    <li><strong>A check finds what it is pointed at.</strong> Spec Kit's converge reads the code against the spec. It found a bug the spec's edge cases covered and nobody had reported, and it missed a defect the spec did not describe. gstack's review reads the diff for bugs, and on task 1 it caught the defect that converge missed.</li>
                    <li><strong>Unattended, the spec steps ran out of order.</strong> In both of the first Spec Kit runs the agent wrote and committed the fix during the first step, <code>specify</code>. The plan and task documents were written afterwards, about 290 lines of them around a change of a few lines.</li>
                  </ol>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <strong>Limits.</strong> This is one run per set-up on two small tasks with one model, so treat it
                  as a worked example and not a benchmark. Superpowers and Spec Kit are designed around a person who
                  answers questions and approves each step, and an unattended run undersells them. The Spec Kit run
                  with <code>converge</code> was added five days after the others. The times for task
                  2 are not shown because the runs shared a machine. The prompts, the scripts, the hidden checks and
                  each run's code change are in{" "}
                  <RefLink href={HARNESS}>this site's repository</RefLink>.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the software factory checklist"
                subtext="One page: the six stations, the question that tells you which one you are missing, and the test set-up from this post. It comes with one practical AI engineering email a week."
                bonus={SOFTWARE_FACTORY_CHECKLIST}
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="which-one-fits" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which software factory tool fits you?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Start from the problem you have, not from the tool with the most stars. Find your row, and add only
                  what that row names. The last column is the sign that you have outgrown the choice.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What you see</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Station missing</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What to add</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">You have outgrown it when</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fit.map((r) => (
                            <TableRow key={r.symptom}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.symptom}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.missing}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.pick}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.outgrow}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  By team shape, that usually works out as follows:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>One person building a product.</strong> A coding agent, a good instruction file, and the test station. Add gstack or give the agent a browser another way. Add a spec layer when you start rewriting prompts.</li>
                    <li>• <strong>One person with a backlog of unclear features.</strong> A spec layer first. Spec Kit and OpenSpec keep the documents small. BMAD adds roles and is heavier.</li>
                    <li>• <strong>A small team.</strong> Agree one review and test routine that every change passes, then let agents open pull requests and keep a person on the merge. Only then look at an orchestrator.</li>
                    <li>• <strong>A team with a real ticket queue.</strong> An orchestrator such as OpenAI Symphony or Gas Town, on top of review and test stations you already trust. More agents on a line with no checks only ship defects faster.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If you are still choosing the agent itself, start with{" "}
                  <Link to="/blog/best-ai-coding-agents" className="text-primary hover:underline">the best AI coding agents</Link>.
                  For getting more out of one agent before adding anything, see{" "}
                  <Link to="/blog/claude-code-best-practices" className="text-primary hover:underline">Claude Code best practices</Link>{" "}
                  and <Link to="/blog/claude-code-skills" className="text-primary hover:underline">Claude Code skills</Link>.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="not-tested" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What about the tools I did not test?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  I ran three. For the other six, this is what each project says about itself, read on 10 December
                  2026. I have not verified these claims.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>OpenSpec.</strong> Spec-driven development with a lighter cycle than Spec Kit: explore, propose, apply, archive, with a verify step in its optional expanded workflow. Its README says it scales "from personal projects to enterprises".</li>
                    <li>• <strong>BMAD Method.</strong> An agile process acted out by agent roles, from clarifying the idea through architecture and tickets to build and verify. Its README says it is for solo builders and for teams. An unattended loop is a separate project.</li>
                    <li>• <strong>Compound Engineering.</strong> A plugin of 39 skills from Every: brainstorm, plan, work, then a step that records what was learned so the next run starts with it. It also has skills for browser testing and for opening the pull request. It lists 14 agent hosts.</li>
                    <li>• <strong>Gas Town.</strong> Steve Yegge's orchestrator, now under the <code>gastownhall</code> organisation. It runs many agents at once, tracks their work and queues their merges. Its README talks of scaling to 20 to 30 agents. It has no spec or plan station of its own.</li>
                    <li>• <strong>OpenAI Symphony.</strong> Turns tickets on a Linear board into isolated agent runs, each of which has to show proof of work before its pull request lands. The README calls it an engineering preview and names Codex as the agent. Its last push was in September 2026.</li>
                    <li>• <strong>StrongDM Attractor.</strong> Not a tool you install. The repository holds three written specifications and no code, and tells you to give them to a coding agent to build your own.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="dark-factory" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Should you run a dark factory?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  For most teams the honest answer today is no, and the reasons come from the people who have looked
                  hardest at it.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>The checks are the hard part.</strong> StrongDM found that agents left alone passed narrow tests by returning <code>true</code>. Their answer was scenarios, often stored outside the codebase like a held-out test set, and working copies of Okta, Jira, Slack and Google's apps to run those scenarios against. That is a product's worth of work before the factory makes anything.</li>
                    <li>• <strong>The cost is real.</strong> StrongDM's own yardstick is $1,000 of tokens per engineer per day. <RefLink href="https://simonwillison.net/2026/Feb/7/software-factory/">Simon Willison</RefLink>, who saw their demo, put that at $20,000 a month per engineer and wrote that if the patterns really cost that much they were "far less interesting" to him.</li>
                    <li>• <strong>The judge shares the author's blind spots.</strong> Writing for Stanford Law School's CodeX, <RefLink href="https://law.stanford.edu/2026/02/08/built-by-agents-tested-by-agents-trusted-by-whom/">Eran Kahana</RefLink> argues that when one kind of model writes the code and decides whether it works, the difference in assumptions that makes testing useful shrinks, and that liability and contract rules still assume a person reviewed the code.</li>
                    <li>• <strong>Even the tool makers measure modest gains.</strong> gstack publishes its own tests. Its review panel caught 78.9% of planted bugs against 42.2% for one plain read on one model, at about 2.4 times the cost. The same README says the result on a second model had a range that crossed zero, that the planted bugs came from gstack's own pull requests, that the panel was not shown to beat two plain reads plus a second-model reviewer, and that two skills were deleted after they failed to beat a plain request. That candour is a reason to trust the project, and a reason not to expect miracles.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  My own two tasks point the same way. The agents were good at building. What separated a correct
                  result from a partly correct one was whether anything checked the work in the place where it runs.
                  Shapiro's level 4, where you write the spec and review the result, is within reach for one person
                  today. Level 5 is a decision about how much you are willing to spend on checks you never read. The
                  failure modes that come with unattended agents are covered in{" "}
                  <Link to="/blog/autonomous-ai-agent-guardrails" className="text-primary hover:underline">guardrails for autonomous AI systems</Link>.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="start-this-week" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How do you start a software factory this week?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  You do not need to adopt a framework to get most of the benefit. Build the line one station at a
                  time, in this order:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal list-inside">
                    <li><strong>Give the agent a way to check its work where it runs.</strong> For a web app that is a headless browser and one command that builds and serves the site. In my test this was the difference between 18 and 21 of 21.</li>
                    <li><strong>Add a second read of every diff.</strong> A review command, a second agent, or gstack's <code>/review</code>. Ask it for defects only, and make it say what it did not check.</li>
                    <li><strong>Write requirements as numbered, checkable statements.</strong> Task 1 went well for every set-up because it had five of them. This costs nothing and is most of what a spec layer gives you.</li>
                    <li><strong>Keep a few checks the agent cannot see or edit.</strong> My hidden checks were one short browser script per task. They are how you find out what the agent's own tests miss.</li>
                    <li><strong>Measure before you add the next station.</strong> Run one real task with and without the new tool, and compare cost, time and defects. If you cannot tell the difference, you do not need it yet.</li>
                    <li><strong>Only then run agents in parallel.</strong> An orchestrator multiplies whatever your line already does, including its mistakes.</li>
                  </ol>
                </div>
                <TopmateCTA
                  placement="software-factory-setup"
                  heading="Setting up agents for your team's codebase?"
                  text="A 1:1 session on which stations to add first, how to check agent work in your stack, and what to measure, with an AI Engineering Lead."
                />
              </section>

              <ExploreWithAI path="/blog/software-factory-tools" variant="questions" />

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
                  All sources were read on 10 December 2026. Tool descriptions come from each project's README on
                  that day. The search figures are from the keyword tool this site uses, for the United States.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <RefLink href="https://factory.strongdm.ai/">StrongDM: Software Factories and the Agentic Moment (Justin McCarthy, 6 Feb 2026)</RefLink></li>
                  <li>• <RefLink href="https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/">Dan Shapiro: The Five Levels, from Spicy Autocomplete to the Dark Factory (23 Jan 2026)</RefLink></li>
                  <li>• <RefLink href="https://simonwillison.net/2026/Feb/7/software-factory/">Simon Willison: How StrongDM's AI team build serious software without even looking at the code (7 Feb 2026)</RefLink></li>
                  <li>• <RefLink href="https://law.stanford.edu/2026/02/08/built-by-agents-tested-by-agents-trusted-by-whom/">Eran Kahana, Stanford Law School CodeX: Built by Agents, Tested by Agents, Trusted by Whom? (8 Feb 2026)</RefLink></li>
                  <li>• <RefLink href="https://github.com/garrytan/gstack">gstack: README, including the "Measured" section</RefLink></li>
                  <li>• <RefLink href="https://github.com/obra/superpowers">Superpowers: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/github/spec-kit">Spec Kit: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/Fission-AI/OpenSpec">OpenSpec: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/bmad-code-org/BMAD-METHOD">BMAD Method: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/EveryInc/compound-engineering-plugin">Compound Engineering plugin: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/gastownhall/gastown">Gas Town: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/openai/symphony">OpenAI Symphony: README</RefLink></li>
                  <li>• <RefLink href="https://github.com/strongdm/attractor">StrongDM Attractor: README</RefLink></li>
                  <li>• <RefLink href={HARNESS}>This site: the test harness, prompts, hidden checks and each run's code change (10 Dec 2026)</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/software-factory-tools" />
      <Footer />
    </div>
  );
};

export default SoftwareFactoryToolsPost;

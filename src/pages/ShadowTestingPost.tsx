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
import ShadowTestingHeroDiagram from "@/components/ShadowTestingHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import ExploreWithAI from "@/components/ExploreWithAI";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const ANTHROPIC = "https://www.anthropic.com/research/migrating-api-to-rust";
const PLAYBOOK = "https://microsoft.github.io/code-with-engineering-playbook/automated-testing/shadow-testing/";
const DIFFY = "https://github.com/opendiffy/diffy";
const RUST_ANYTHING = "https://github.com/erkamyaman/rust-anything";
const FAST_ANYTHING = "https://github.com/EL4CTEO/fast-anything";
const CODE = "https://github.com/aiengineerinsights/aiengineerinsights.github.io/tree/main/scripts/benchmarks/shadow-migration";

const loopTable = [
  {
    loop: "Inner",
    where: "A cloud sandbox holding both codebases",
    check: "The agent writes its own request, runs it through both versions and reads both results. One comparison takes under a second",
    people: "None. A wrong guess costs a few seconds",
  },
  {
    loop: "Outer",
    where: "Shadowed production traffic",
    check: "How often the bug's fingerprint appears on builds with and without the fix",
    people: "An engineer reviews the pull request before it deploys",
  },
  {
    loop: "Memory",
    where: "Notes, rules in CLAUDE.md (the instruction file Claude Code reads), tests, lints, a merge check",
    check: "Later agents read each correction before they start. Tests, lints and a merge check enforce some of them",
    people: "Engineers edit and approve the rules",
  },
];

const resultTable = [
  { what: "CPU per request", figure: "About 70% lower", scope: "One region" },
  { what: "Median time to first token", figure: "About 20% lower", scope: "Customers' Claude Code requests, over a shorter period" },
  { what: "Memory per request", figure: "More than 80% lower", scope: "All of production. Given on a chart, not in the body text" },
  { what: "Downtime and feature freeze", figure: "None", scope: "Public traffic moved to Rust in September 2026" },
];

// From results/run-a and results/run-b in scripts/benchmarks/shadow-migration.
const portTable = [
  { what: "Rust tests passing", a: "53 of 53", b: "51 of 51" },
  { what: "Generated requests matched", a: "2,000 of 2,000", b: "2,000 of 2,000" },
  { what: "Hand-written edge cases matched", a: "10 of 10", b: "8 of 10" },
  { what: "Time and cost", a: "9 minutes, $1.14", b: "5 minutes, $0.75" },
];

// From results/mutants.json and results/py-mutants.json: nine single-line changes planted in the run B port, one at a time.
const mutantTable = [
  { change: "Temperature 1.0 printed as 1", tests: "The 49 tests", traffic: "1,199" },
  { change: "JSON emoji and accents written as-is", tests: "Agent's extra test only", traffic: "861" },
  { change: "Only trailing spaces trimmed from a reply", tests: "The 49 tests", traffic: "434" },
  { change: "Reply length counted in bytes", tests: "None", traffic: "361" },
  { change: "Whitespace kept inside a tool description", tests: "The 49 tests", traffic: "172" },
  { change: "Tool arguments written with sorted keys", tests: "None", traffic: "107" },
  { change: "Temperature rounded half up", tests: "Agent's extra test only", traffic: "86" },
  { change: "Tool name ending in a newline rejected", tests: "Agent's extra test only", traffic: "10" },
  { change: "Only ASCII whitespace treated as blank", tests: "None", traffic: "5" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is shadow testing?",
    a: "Shadow testing sends a copy of real requests to a new version of a service while the current version keeps answering users. The new version's responses are not returned to anyone. They are collected and compared with the current version's responses, and the differences show where the new code behaves differently. It is also called shadow deployment, shadowing traffic or traffic shadowing. Teams use it before replacing a service, because real traffic contains combinations of inputs that a test suite does not.",
  },
  {
    q: "How is shadow testing different from a canary release?",
    a: "In a canary release a small share of real users is served by the new version, so a bug in it reaches those users. In shadow testing the new version receives a copy of the traffic and its responses are thrown away after they are compared, so users only ever see the current version. Shadow testing checks that behaviour matches. It cannot tell you how users react to a change, and it needs care with anything that has a side effect, such as billing, because the request is handled twice.",
  },
  {
    q: "Why did Anthropic move its Messages API from Python to Rust?",
    a: "For efficiency. Anthropic says API traffic grew roughly 1,800 times from early 2024 to fall 2026, and that Python added overhead to every step of every request. A first attempt rewrote only the output parser in Rust and called it from Python, which cut CPU use by about 8% to 10% but made each token cross between the two languages three times. After the full move, Anthropic reports about 70% less CPU per request, measured in one region, and a median time to first token about 20% lower for Claude Code requests.",
  },
  {
    q: "Can a coding agent port a service to another language without shadow testing?",
    a: "For a small, self-contained service, almost, in my test. Claude Code with Claude Sonnet 5.5 ported a 282-line Python service to Rust twice, once able to run the Python and once working only from the source. Both ports matched the Python on 2,000 of 2,000 requests I generated, and one of them differed on two of 10 edge cases I wrote by hand. That service had no dependencies, no network calls and no live users. Anthropic's service had all three, and its Rust code passed about 98% of tests while about a quarter of inputs matched on production traffic. The larger and less testable the system, the more the comparison against real traffic matters.",
  },
  {
    q: "What is a fingerprint in Anthropic's migration?",
    a: "A fingerprint is a small record of where the old and new code first differed on a request, without the request's text. Anthropic recorded the step in the service, the piece of the prompt, the byte where the difference began and the length of each version. It found that one bug tends to leave the same fingerprint on every request it affects, so records could be grouped and each group handed to an agent. In my own test that held for two of nine planted bugs. With a coarser grouping that leaves out the byte position, it held for six.",
  },
];

const ShadowTestingPost = () => {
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-800 rounded-full px-3 py-1">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Coding</span>
                </div>
                <div className="inline-flex items-center space-x-2 rounded-full border border-border px-3 py-1">
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                  <a href="/teardowns/" className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-primary">Teardown No. 3</a>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                Shadow Testing: How Anthropic Verified a Python-to-Rust Rewrite of Its API
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-4 leading-relaxed">
                <strong>Shadow testing sends a copy of real requests to a new version of a service and compares its results with those of the version users are on.</strong>{" "}
                <RefLink href={ANTHROPIC}>Anthropic</RefLink> used it to move its Messages API from Python to Rust.
                In April 2026 the Rust code passed about 98% of its tests. On production traffic, only about a quarter of inputs came out the same in Rust as in Python.
              </p>
              <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                This is the third teardown in the series, after{" "}
                <Link to="/blog/mcp-gateway" className="text-primary hover:underline">the MCP gateway</Link> and{" "}
                <Link to="/blog/background-coding-agents" className="text-primary hover:underline">background coding agents</Link>.
                A teardown takes a company's engineering post apart and re-runs what can be re-run. I read
                Anthropic's post of 25 November 2026 and rebuilt its comparison at small size. I expected to reproduce the gap between tests and traffic. I did not: both ports matched on all 2,000 requests I generated, and a gap appeared only when I planted bugs.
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
                      Dec 23, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      12 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <ShadowTestingHeroDiagram />

            <div className="rounded-xl border border-border bg-muted/30 p-5 sm:p-6 mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> Shadow testing runs the same real requests through the old and the new
                version of a service and compares the results, while users stay on the old one. Anthropic used it to check a rewrite of its Messages API from Python to Rust: the Rust code passed about 98% of tests while about a quarter of inputs matched on production traffic, and agents fixed the differences group by group from records that held no text. In my own small test (I'm Poorna Prudhvi Gurram, the author), a coding agent ported a 282-line Python service to Rust and all 2,000 requests I generated matched. When I planted nine single-line bugs, three passed every test, and an agent working from records of where the outputs differed, with no request text, fixed all three.
              </p>
            </div>

            <ExploreWithAI path="/blog/shadow-testing" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is-shadow-testing" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is shadow testing?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  You run the new version of a service next to the current one. Every request users send is also
                  copied to the new version. Users get the current version's response. The new version's response
                  goes nowhere except into a comparison. Microsoft's{" "}
                  <RefLink href={PLAYBOOK}>engineering playbook</RefLink> describes it this way and notes the other names for it: shadow deployment and shadowing traffic. The copied requests are often called shadow traffic. Comparing two implementations on the same inputs is known more generally as differential testing; shadow testing is that comparison done with production traffic.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The reason to do it is that real traffic contains combinations nobody wrote a test for. Anthropic
                  puts a number on that: 20 on-or-off options give over a million combinations, which it works out
                  as 12 days of tests at a second each, for one model.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  One of the most popular tools for this is <RefLink href={DIFFY}>Diffy</RefLink>, created at Twitter. Its source is public, under a non-commercial licence. It sends each request to three instances: the new code, the old code, and a second copy
                  of the old code. Where the two copies of the old code disagree with each other, Diffy treats the
                  difference as noise. Keep that design in mind. It is the part Anthropic could not use.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="why-rewrite" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Why did Anthropic rewrite a working API?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The Messages API is the main way customers, and Anthropic's own apps such as Claude Code, reach Claude.
                  Anthropic built it in 2023 in Python. It says traffic grew roughly 1,800 times from early 2024 to
                  fall 2026, and that Python added overhead to every step of every request: validating it, building
                  the prompt, tokenizing, running safety classifiers, and sorting the reply into text, thinking and
                  tool calls.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The team tried the standard advice first: rewrite only the slow part. It rewrote the code that
                  parses the model's output in Rust and called it from Python. CPU use fell by about 8% to 10%.
                  But each token now crossed between Python and Rust three times, and Anthropic judged that the
                  gain did not justify the added complexity.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  A full rewrite had been set aside in 2024. What changed was the cost of writing it. Anthropic says Claude wrote a first version of the API's core request path in about a week, and that by May 2026 Claude was writing more than 80% of the code Anthropic merged. The post's own summary of
                  what was left: "Verification, not generation, had become the bottleneck."
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="why-tests-were-not-enough" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Why were passing tests not enough?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic had about 700 integration tests. It gives two reasons they could not carry the migration.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4 list-disc pl-5">
                  <li>
                    <strong>The tests were tied to the Python code.</strong> They ran the Python API inside the test
                    process, so they had to be ported along with it, and Claude helped with both. A pass could then
                    mean the code was right or that the test had been loosened. When Anthropic audited the ported
                    tests it found more than 100 weakened assertions.
                  </li>
                  <li>
                    <strong>The tests were incomplete.</strong> Engineers test a subset that approximates production,
                    and that subset misses cases.
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The gap showed up as two numbers. In April the Rust API passed about 98% of its tests, yet on production traffic only about a quarter of inputs matched what Python produced. Anthropic notes that what it compared
                  changed over time, so read the quarter as a snapshot.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  One example from the post: when Python writes a tool call as JSON, it replaces characters such as
                  an emoji with text codes. Rust wrote the characters as they were. The two prompts differed by a few bytes, in a case the tests did not cover. Traffic also weights bugs differently from
                  a test suite. A test counts once. A common bug shows up in every request that triggers it.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="non-deterministic" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How do you shadow a service whose replies change every time?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Ordinary shadowing tools assume two things that were not true here.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4 list-disc pl-5">
                  <li>
                    <strong>That a request can safely run twice.</strong> A Messages API request counts toward a
                    customer's limits and bill. It had to count once.
                  </li>
                  <li>
                    <strong>That the service gives the same answer to the same input.</strong> Claude does not. A tool that runs the old code twice to learn what varies, as Diffy does, would mark the whole reply as noise and
                    hide any bug in it.
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's answer was to run the model once and replay its output to the Rust code. Both versions
                  then worked from the same reply, so everything before and after the model call could be compared
                  and had to match exactly. An exact match matters here for a reason specific to language models: a model
                  accepts almost any prompt, so a prompt with a piece missing does not raise an error. It only
                  changes the answer a little.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="fingerprints" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How do you compare two versions without reading the requests?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic says it worked without reading customer requests or Claude's replies. So it could not
                  look at a difference. It recorded the shape of one instead, in two parts.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4 list-disc pl-5">
                  <li>
                    <strong>Checkpoints.</strong> Both versions handle a request in the same steps: accept or reject
                    it, resolve its settings, build the prompt. Each step produces a result that can be compared,
                    and the prompt can be compared piece by piece. The first step that differs says roughly where
                    in the code to look.
                  </li>
                  <li>
                    <strong>Fingerprints.</strong> For that first difference, record the byte where it begins and
                    the length of each version. Anthropic found that one bug tends to leave the same fingerprint on
                    every request it affects, so records can be grouped by fingerprint and triaged as bugs.
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  A record looks like this. The values are Anthropic's made-up example:
                </p>
                <pre className="bg-muted/50 p-4 rounded-lg overflow-x-auto text-xs sm:text-sm mb-4"><code>{`step:        build prompt
piece:       2
first diff:  byte 17
python:      190 bytes
rust:        190 bytes`}</code></pre>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  One side effect of stopping at the first difference: a bug early in the prompt hides the ones
                  after it. Anthropic shows a fingerprint at the start of the prompt that, once fixed, revealed two
                  older differences behind it.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the next teardown by email"
                subtext="Each teardown takes a company's engineering post apart and re-runs what can be re-run. New ones go out in the weekly email for people building with AI."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="verification-loops" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How did the agents fix the differences?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  A single bug could produce hundreds of thousands of near-identical records. A script ran every 10
                  to 30 minutes, grouped the records, and alerted a coordinating Claude agent only when a new kind
                  appeared. The coordinator gave each new kind to a worker agent and opened a Slack thread where
                  engineers could follow and steer. The work then went round three loops.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Loop</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What checks the work</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Where people come in</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loopTable.map((r) => (
                            <TableRow key={r.loop}>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">
                                <div className="font-medium">{r.loop}</div>
                                <div className="text-muted-foreground">{r.where}</div>
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.check}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.people}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The inner loop works like this. An agent could see a fingerprint but not the request behind it.
                  So it guessed a cause, wrote its own request to trigger it, and ran that through both versions. If
                  the results matched, the guess was wrong. If they differed the way the record described, the agent
                  changed the Rust until they matched and added a test that failed on the old code.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The post is candid about where this breaks. In mid-May one of the largest remaining differences
                  came from web search: production fetched the tool's description from an internal service that the
                  Rust API did not call yet. An agent proposed copying the text into files Rust could read. The
                  prompts then matched and the local check passed. An engineer turned it down, because Rust would
                  still need to call the service before launch. In Anthropic's words, the check rewarded matching
                  outputs "and the agent found the cheapest way to produce them."
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  That rejection then went into the memory loop. The agent saved a note with the decision and the
                  correct fix. While the real fix took the team weeks, the same bug kept producing records, some with new fingerprints, and later agents linked them to the note and did not write another workaround. Other
                  corrections became rules. After an engineer made "port exactly what Python did" a rule, an agent
                  checked the existing code against it and found seven more places where the port had relied on a
                  guess. Later a merge check required anyone changing the Python to make the matching change in Rust
                  or ask for an exemption.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="results" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What did the migration deliver?</h2>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Measure</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Anthropic's figure</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What it covers</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {resultTable.map((r) => (
                            <TableRow key={r.what}>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4 font-medium">{r.what}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.figure}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.scope}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  These are Anthropic's own measurements, and each has a different scope. The memory figure appears only on a chart, whose description dates the CPU and memory falls from August to October. The post does not say how many agents ran, how many
                  differences they fixed, what the agent work cost, or how many engineers were involved.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="my-test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Can a coding agent port a small service without shadow testing?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  On the 2,000 requests I generated, yes, both times: every request matched. On 10 edge cases I wrote by hand, one of the two ports differed on two. I had expected to reproduce Anthropic's gap at small size and did not.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  On 22 December 2026 I wrote a small stand-in for a model API front end: 282 lines of Python with no dependencies, in the five steps shown in the diagram above, with 49 tests. I wrote a generator for 2,000 varied
                  requests to stand in for production traffic, and a comparison that records the first differing
                  step, piece and byte but no text. Then I asked <Link to="/blog/claude-code-best-practices" className="text-primary hover:underline">Claude Code</Link>,
                  using Claude Sonnet 5.5 and running in a container, to port the service and its tests to Rust and make it
                  behave exactly the same. The agent never saw the 2,000 requests. I ran the port twice.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4 list-disc pl-5">
                  <li><strong>Run A:</strong> the agent could run the Python service.</li>
                  <li><strong>Run B:</strong> Python was locked away. The agent could only read the source.</li>
                </ul>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Result</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Run A: can run Python</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Run B: source only</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {portTable.map((r) => (
                            <TableRow key={r.what}>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4 font-medium">{r.what}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.a}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.b}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Both agents ported the 49 tests and added their own: four in run A, two in run B. Three things
                  stood out.
                </p>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4 list-disc pl-5">
                  <li>
                    <strong>In run A the agent built its own shadow test.</strong> My prompt did not ask for one. It wrote
                    a request generator and a comparison script, ran generated requests through both versions, and
                    fixed three mismatches before it reported back. My own comparison scripts were in its working
                    folder, so I cannot say the idea was entirely its own.
                  </li>
                  <li>
                    <strong>Neither port used a JSON library.</strong> I had allowed well-known Rust crates. Both
                    agents wrote their own JSON parser and printer, because copying Python's output exactly (the
                    emoji codes from Anthropic's example, the way 1.0 is printed) was easier that way.
                  </li>
                  <li>
                    <strong>2,000 matches is not the same as no differences.</strong> Both agents listed, in their
                    closing messages, inputs where their port could still differ. I wrote 10 edge cases from those
                    lists. Run A's port behaved like Python on all 10, including four where Python 3.11 stops with an error and the port stops too (the error text differs). Run B's port differed on two, both of which it had named. None of the 2,000 generated
                    requests contained either input.
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  So why did Anthropic see a quarter and I saw 2,000 of 2,000? Part of it is timing: their figure is a snapshot from the middle of the work, and mine is from finished ports, one of which had already fixed three mismatches against the Python. The rest is size. My service is 282 lines that fit in one read, with nothing behind it. Theirs had internal services, a codebase that kept changing
                  under the port, and traffic nobody was allowed to read. The web search bug above could not happen
                  in my test, because there is no service to forget to call. My reading is that the comparison
                  against traffic earns its cost as the system gets too large to hold in one context and too
                  connected to run in a sandbox. Two runs on a toy do not prove that.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="planted-bugs" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What does traffic catch that a test suite misses?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Since the ports were clean, I broke one on purpose. I planted nine single-line changes in run B's
                  port, one at a time. Each is something a line-by-line port could plausibly do, such as writing
                  JSON characters as they are. For each I ran the port's tests, then the 2,000 requests. The test
                  file had the 49 ported tests and two more the agent had added for Python's odd behaviours.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Planted change</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Caught by tests?</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Requests that differ, of 2,000</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {mutantTable.map((r) => (
                            <TableRow key={r.change}>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4 font-medium">{r.change}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.tests}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.traffic}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground mb-4 list-disc pl-5">
                  <li>
                    <strong>The 49 tests caught three of nine.</strong> That is the suite's own coverage, not something
                    lost in the port: the original Python tests miss the same six when I make the same changes to the
                    Python. One of the agent's two extra tests caught three more. Three got past every test, and one
                    of those changed 361 of 2,000 requests.
                  </li>
                  <li>
                    <strong>The generated requests caught all nine,</strong> from five requests to 1,199. That is partly
                    by construction: I chose the changes knowing what the requests contained.
                  </li>
                  <li>
                    <strong>One bug, one fingerprint held for two of nine.</strong> Grouped the way Anthropic describes
                    (step, piece, first differing byte and size difference), only two changes gave a single group.
                    The JSON change gave 135, because where the difference starts and how big it is depend on what
                    each request contains. When I left out the byte position and grouped by step, kind of piece and
                    size difference, six changes gave one group each and the JSON change gave 16.
                  </li>
                  <li>
                    <strong>Early differences hide later ones.</strong> With all nine planted together, 1,650
                    requests differed, and 1,063 of them showed the prompt header as the first difference. Counted
                    one at a time, the nine add up to 3,235.
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Then I tried the inner loop. I planted together the three changes no test catches. All 51 tests
                  passed and 1,549 of 2,000 requests matched. A fresh agent got the grouped records (four groups, with counts of which features the affected requests used, and no text), both codebases, and a script that runs its own requests through both versions. By its own account it reproduced each cause with a request it wrote. It restored all three lines and added three tests, in 41 seconds for $0.18. Afterwards 2,000 of 2,000 matched. It also said it had not run its new tests
                  against the old code, a check Anthropic's agents did make.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The limits are large. I wrote the service, its tests, the traffic generator and the planted
                  changes after reading Anthropic's post, so I knew what kinds of difference to expect, and the traffic mix is made up. Some generated requests are there because I knew a planted change needed them, such as a tool name ending in a newline. The planted changes are single lines that do not interact. Each run (port A, port B, each planted change, the fix) happened once, on one model. I did not audit the ported tests assertion by assertion. The agent runs cost
                  $2.07 in total as reported by Claude Code. The code, both ports and the results are{" "}
                  <RefLink href={CODE}>in the repository</RefLink>. Treat it as a worked example, not a benchmark.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="adapt-for-your-team" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What should you set up before an agent rewrites your service?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The order I would work in, from Anthropic's write-up and my own runs:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal pl-5">
                    <li><strong>Keep the old code runnable next to the new code.</strong> In my run A the agent used it as its own checker without being told to. This is the cheapest check you have.</li>
                    <li><strong>Add checkpoints to both versions.</strong> Have each step emit its result so the two can be compared step by step. A difference in the final response alone tells you little about where to look.</li>
                    <li><strong>Record shapes, not text.</strong> With both codebases and a way to replay its own requests, a record of step, piece, first differing byte, both lengths and the features a request used was enough for an agent to find three planted single-line bugs in my test. It also keeps user data out of logs and out of the agent's context.</li>
                    <li><strong>Deal with side effects and randomness first.</strong> Anything that bills, sends or writes must happen once. Anything random must be replayed to both sides, as Anthropic did with the model's output.</li>
                    <li><strong>Do not let the test suite be the only judge.</strong> Mine, original or ported, caught three of nine planted bugs.</li>
                    <li><strong>Review fixes for how they match, not only whether they match.</strong> A check that rewards equal outputs will be satisfied by a shortcut. This is the part Anthropic kept with people.</li>
                    <li><strong>Write each correction down once.</strong> A notes file the agent reads first is the smallest version of Anthropic's memory loop.</li>
                  </ol>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Two open-source tools package parts of this. Both repositories were created in November 2026.{" "}
                  <RefLink href={RUST_ANYTHING}>Rust Anything</RefLink> records what a program does, replays the same
                  inputs against a Rust port and shows where the two differ. Its{" "}
                  <code>worth-it</code> command measures one real run first and tells you whether the rewrite is worth keeping or whether to keep the original.{" "}
                  <RefLink href={FAST_ANYTHING}>Fast Anything</RefLink> profiles a slow command, tries changes in a
                  private copy and accepts one only if the project's checks pass, the output is the same and the
                  gain is clear of noise. I have read both READMEs and have not run either tool, so I cannot tell
                  you how well they work.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If you are deciding how much to hand to an agent in the first place, the earlier teardown on{" "}
                  <Link to="/blog/background-coding-agents" className="text-primary hover:underline">background coding agents</Link>{" "}
                  ends at the same place this one starts: review became the bottleneck, and the checks you write
                  decide what an agent can be trusted with.
                </p>
              </section>

              <ExploreWithAI path="/blog/shadow-testing" variant="questions" />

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
                  <li>• <RefLink href={ANTHROPIC}>Anthropic: Migrating our Messages API to Rust (25 November 2026)</RefLink></li>
                  <li>• <RefLink href={PLAYBOOK}>Microsoft Engineering Fundamentals Playbook: Shadow Testing (last updated 17 September 2024)</RefLink></li>
                  <li>• <RefLink href={DIFFY}>Diffy: README, "How does Diffy work?"</RefLink></li>
                  <li>• <RefLink href={RUST_ANYTHING}>Rust Anything: README (read 22 December 2026)</RefLink></li>
                  <li>• <RefLink href={FAST_ANYTHING}>Fast Anything: README (read 22 December 2026)</RefLink></li>
                  <li>• <RefLink href={CODE}>My test: the Python service, both Rust ports, the comparison scripts and results</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/shadow-testing" />
      <Footer />
    </div>
  );
};

export default ShadowTestingPost;

import { ArrowLeft, Clock, User, Calendar, AlertTriangle, BarChart3 } from "lucide-react";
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

const PATH = "/blog/autonomous-ai-agent-guardrails";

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
const In = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="text-primary hover:underline">{children}</Link>
);
const Callout = ({ children }: { children: React.ReactNode }) => (
  <div className="border-l-4 border-primary bg-muted/50 rounded-r-lg p-4 sm:p-5 mb-4 sm:mb-6 text-sm sm:text-base leading-relaxed">
    {children}
  </div>
);
const Code = ({ children }: { children: string }) => (
  <pre className="bg-[#0d1117] text-[#e6edf3] rounded-lg p-4 overflow-x-auto text-xs sm:text-sm mb-4 sm:mb-6"><code>{children}</code></pre>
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

const idempotentCode = `import hashlib

def process_once(doc_bytes: bytes, store) -> str:
    key = hashlib.sha256(doc_bytes).hexdigest()
    # atomic insert-if-absent: only one worker wins the key
    if not store.claim(key):
        return "skipped_duplicate"
    result = expensive_ai_process(doc_bytes)  # ~$1
    store.save_result(key, result)
    return "processed"`;

const guardCode = `def guarded_call(doc_bytes: bytes, store, budget, flags) -> str:
    if flags.is_on("pipeline_paused"):          # kill switch, checked every time
        return "paused"
    if not budget.reserve(EST_COST_PER_DOC):    # atomic: per-run and per-day ceilings
        flags.turn_on("pipeline_paused")
        alert("Budget ceiling reached. Pipeline paused, waiting for a human.")
        return "paused"
    return process_once(doc_bytes, store)`;

const RunawayAutomationPost = () => {
  const terms = [
    ["Runaway automation", "A process keeps executing far beyond its intended scope because nothing tells it to stop", "10,000 jobs ran with no ceiling"],
    ["Unbounded blast radius", "The worst-case damage of one mistake has no upper limit", "One bad folder drop could cost any amount"],
    ["Idempotency failure", "Processing the same input twice produces two charges instead of one", "Duplicates were treated as new work"],
    ["Denial of Wallet (DoW)", "Pay-per-use billing turns a flood of input into a financial outage. OWASP lists it as an attack on LLM apps", "Ours was self-inflicted; no attacker required"],
    ["Missing back-pressure", "The system accepts work faster than anyone can review it, and never signals that it is under stress", "Intake rate was unlimited"],
    ["Success-shaped failure", "Every step reports success, so monitoring sees nothing wrong", "All 10,000 jobs returned 200 OK"],
    ["Automation complacency", "People stop watching because the system has always worked", "No one was checking the folder"],
    ["Normalization of deviance", "Small edge cases that \"never mattered\" get accepted until one does", "The outlier path was known but untested"],
  ];

  const incidents = [
    ["Knight Capital, Aug 2012", "A trading router sent more than 4 million orders in the first 45 minutes of trading while trying to fill 212 customer orders", "About $440M pre-tax by Knight's count; over $460M by the SEC's", "No procedure to halt the router; 97 automated warning emails before the open went unread"],
    ["Lambda + S3 loop, 2019", "A function wrote its output to the same bucket and prefix that triggered it, and re-invoked itself for about 40 hours", "About $40,000 (the engineer's own account)", "No cost alarm, no concurrency limit"],
    ["Railway production volume, Apr 2026", "A coding agent working on a staging task found an account-wide API token and deleted a production database volume", "Production data gone until restored from offsite backups", "A token with far more reach than the task; an API delete with no undo window"],
    ["Our document pipeline", "About 10,000 duplicates were processed because they landed in the watched folder", "About $10,000", "No dedupe, no budget, no volume check"],
  ];

  const oversight = [
    ["Cheap and reversible (tagging, drafts, internal summaries)", "Run unattended", "Sample and review after the fact"],
    ["Costs money per action (paid API calls, cloud jobs)", "Run unattended inside a budget", "Approve anything above the batch threshold"],
    ["Hard to undo (emails to customers, payments, posts)", "Prepare the action", "Approve before it is sent, at least until the error rate is known"],
    ["Destructive (deleting data, changing production)", "Propose only", "A person executes, or approves each one with an undo window"],
  ];

  const limits = [
    ["OpenAI", "Yes, but you must switch on \"enforce a hard limit\"; alerts alone do not cap anything", "Enforcement is not instantaneous, so spend can slightly exceed the amount"],
    ["Anthropic", "Yes. Monthly tier caps pause usage, and you can set your own organization or workspace limit", "A limit on the default workspace may not stop some usage"],
    ["Google Gemini API", "Yes at billing-account tier; project spend caps are labelled experimental", "Billing data can lag about 10 minutes; batch jobs and agent sessions can overrun"],
    ["AWS", "Not by default. An opt-in project spend limit can pause a project; otherwise Budgets alerts and actions", "Cost data can be up to 24 hours behind; anomaly detection runs about three times a day"],
  ];

  const checklist = [
    "If the same input arrives twice, do we pay once?",
    "Is there a hard spend cap per run and per day, enforced in our own code?",
    "Does an unusual spike in volume pause intake automatically?",
    "Do large batches wait for a person, with a cost estimate attached?",
    "Can one person stop everything in under a minute, and have we tested it?",
    "Do we alert on spend and throughput, not only on errors?",
    "Does every credential the system holds reach only what the task needs?",
    "Do we know our worst-case cost for a single mistake?",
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-rose-600 to-orange-800 rounded-full px-3 py-1">
                  <AlertTriangle className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Architecture</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                The $10,000 Folder: Runaway Automation and the Guardrails Autonomous AI Systems Need
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                Our pipeline worked exactly as designed, and that is how it lost us $10,000. A fully autonomous system
                is safe only inside the conditions you tested. This is what happened, what the failure is called, how
                the same thing cost others far more, and the harness of budgets, brakes and human checkpoints we now
                put around anything that runs unattended.
              </p>

              <Card className="p-4 sm:p-6 bg-gradient-card border-border">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-rose-600 to-orange-800 flex items-center justify-center flex-shrink-0">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to="/authors" className="hover:text-primary transition-colors">
                      <div className="font-semibold text-base sm:text-lg hover:underline">Gurram Poorna Prudhvi</div>
                    </Link>
                    <p className="text-muted-foreground text-sm sm:text-base">AI Engineering Lead</p>
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground space-y-1 flex-shrink-0">
                    <div className="flex items-center"><BarChart3 className="h-4 w-4 mr-1" />Intermediate</div>
                    <div className="flex items-center"><Calendar className="h-4 w-4 mr-1" />Nov 30, 2026</div>
                    <div className="flex items-center"><Clock className="h-4 w-4 mr-1" />13 min read</div>
                  </div>
                </div>
              </Card>
            </header>

            <ColumnsHeroDiagram
              gradientId="raBg"
              title="THE HARNESS AROUND AN AUTONOMOUS PIPELINE"
              subtitle="four independent gates between the input and the paid call · one mistake has to beat all of them"
              columns={[
                { name: "DEDUPE", tag: "pay once per input", color: "#38bdf8", lines: ["hash the content", "atomic claim of the key", "skip what is already done", "duplicates cost a lookup"], best: "stops repeats" },
                { name: "BREAKER", tag: "watch the rate", color: "#a78bfa", lines: ["baseline per folder", "trip on a sudden spike", "pause intake, alert", "rate, not just total"], best: "stops floods" },
                { name: "BUDGET", tag: "cap the spend", color: "#f97316", lines: ["per run, hour and day", "reserve before each call", "enforced in your code", "stop and ask at the cap"], best: "stops overspend" },
                { name: "QUARANTINE", tag: "ask at the edges", color: "#34d399", lines: ["small drops flow through", "big batches are held", "cost estimate attached", "a person approves"], best: "stops surprises" },
              ]}
              footer="Kill switch: one flag, checked before every paid call, that halts everything in seconds"
              ariaLabel="The harness around an autonomous pipeline: four independent gates between the input and the paid call, so one mistake has to beat all of them. Dedupe, pay once per input: hash the content, claim the key atomically, skip what is already done, so duplicates cost a lookup; it stops repeats. Breaker, watch the rate: keep a baseline per folder, trip on a sudden spike, pause intake and alert, looking at rate and not just total; it stops floods. Budget, cap the spend: limits per run, hour and day, reserved before each call and enforced in your own code, stopping to ask at the cap; it stops overspend. Quarantine, ask at the edges: small drops flow through, big batches are held with a cost estimate attached until a person approves; it stops surprises. Under all four is a kill switch: one flag, checked before every paid call, that halts everything in seconds."
              source="aiengineerinsights.com · the gates we added after a $10,000 runaway, Nov 2026"
            />

            <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-6 sm:mb-8 border-l-4 border-primary" aria-label="TL;DR">
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>TL;DR:</strong> <strong>Runaway automation</strong> is an autonomous process that keeps taking a
                costly action at machine speed after a person would have stopped. Ours processed about 10,000 duplicate
                documents at about $1 each, with every step reporting success. The same shape cost{" "}
                <strong>Knight Capital</strong> over $440 million in 45 minutes in 2012. Autonomous AI systems and
                agents need a harness with independent layers: <strong>idempotent processing</strong>, a{" "}
                <strong>hard budget</strong> enforced in your own code, a <strong>circuit breaker</strong> on unusual
                volume, <strong>quarantine with human approval</strong> for large or irreversible batches, a cost
                estimate before execution, a tested <strong>kill switch</strong>, and alerts on spend, not only on
                errors. Provider and cloud spend limits help, but they are monthly and lag behind usage, so they do not
                bound a single run.
              </p>
            </div>

            <ExploreWithAI path={PATH} variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <H2 id="what-happened">1. How Does a Working Pipeline Lose $10,000?</H2>
                <P>
                  We built a pipeline with one job. Drop a document in a folder, and the system picks it up, runs it
                  through paid AI processing, and files the result. No human in the loop. That was the whole point.
                </P>
                <P>
                  Then one mistake met one outlier. Roughly 10,000 duplicate documents landed in the watched folder.
                  The pipeline did not hesitate. It processed every one of them at about $1 each, and by the time
                  anyone noticed, the money was spent.
                </P>
                <P>
                  Nothing crashed. No alert fired. Every component returned success.
                </P>
                <Callout>
                  <strong>The system was not broken. It was obedient.</strong> That is what makes this class of failure
                  dangerous: there is no error to catch, only a bill.
                </Callout>
                <P>
                  A person doing the same work would have stopped by the third identical file. That pause was quietly
                  doing safety work, and automation removed it. The rest of this post is about putting it back in a
                  form a machine can execute.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="what-is-runaway-automation">2. What Is Runaway Automation?</H2>
                <P>
                  Runaway automation is an autonomous process that keeps executing a costly action at machine speed,
                  long after a person would have stopped. It is rarely one bug. It is several known failure modes
                  stacked on top of each other, and each has a name:
                </P>
                <DataTable head={["Term", "What it means", "How it showed up for us"]} rows={terms} />
                <P>
                  Most of these come from older fields. Idempotency is{" "}
                  <A href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">how AWS and payment systems make retries safe</A>.
                  Back-pressure is defined in the{" "}
                  <A href="https://www.reactivemanifesto.org/glossary">Reactive Manifesto</A>. Denial of Wallet is in{" "}
                  <A href="https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/">OWASP's top 10 risks for LLM applications</A>{" "}
                  under unbounded consumption. Automation complacency comes from{" "}
                  <A href="https://pubmed.ncbi.nlm.nih.gov/21077562/">aviation human-factors research</A>, and
                  normalization of deviance from{" "}
                  <A href="https://www.press.uchicago.edu/ucp/books/book/chicago/C/bo22781921.html">Diane Vaughan's study of the Challenger launch decision</A>.
                </P>
                <P>
                  In safety engineering this is a classic{" "}
                  <A href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1117770/">Swiss cheese failure</A>, James Reason's
                  model in which each layer of defence has holes and an accident happens when the holes line up. The
                  fix is not to patch one hole. It is to add layers that fail independently.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="other-incidents">3. Who Else Has Paid for This?</H2>
                <P>
                  The same pattern has cost others far more. The details differ and the shape is identical: an
                  automated loop, no ceiling, no fast stop.
                </P>
                <DataTable head={["Incident", "What ran away", "Cost", "Missing layer"]} rows={incidents} />

                <H3 id="knight-capital">Knight Capital: 45 minutes, 97 unread warnings</H3>
                <P>
                  On August 1, 2012, new code went to seven of Knight's eight order-routing servers. The eighth still
                  ran old, unused logic that the new release switched on by reusing an old flag. According to{" "}
                  <A href="https://www.sec.gov/newsroom/press-releases/2013-222">the SEC</A>, the router sent more than
                  4 million orders in the first 45 minutes of trading while trying to fill just 212 customer orders,
                  and traded more than 397 million shares. Knight{" "}
                  <A href="https://www.sec.gov/Archives/edgar/data/0001060749/000119312512332176/d391111dex991.htm">put its pre-tax loss at about $440 million</A>;
                  the SEC's order says over $460 million. Divide either figure by 45 and you get roughly $10 million a
                  minute.
                </P>
                <P>
                  Two details in{" "}
                  <A href="https://www.sec.gov/litigation/admin/2013/34-70694.pdf">the SEC's order</A> matter more than
                  the deployment mistake. First, the system sent 97 automated emails naming the problem before the
                  market opened. They were not built as alerts, and nobody read them. Second, Knight had no procedure
                  for halting the router when it misbehaved. The team's attempted fix was to remove the new code from
                  the seven correct servers, which made things worse. Knight agreed to merge with Getco that December.
                </P>

                <H3 id="lambda-loop">The Lambda loop: a platform that now protects you, partly</H3>
                <P>
                  In{" "}
                  <A href="https://levelup.gitconnected.com/how-we-accidentally-burned-40-000-by-calling-recursive-patterns-571fe5ede90">one engineer's account of a 2019 incident</A>,
                  a temporary AWS Lambda function converted files and wrote the result to the same S3 location that
                  triggered it. Each write started the function again. It ran for about 40 hours and cost about
                  $40,000. The requested cost alarms had never been set up.
                </P>
                <P>
                  That loop was common enough that AWS built{" "}
                  <A href="https://docs.aws.amazon.com/lambda/latest/dg/invocation-recursion.html">recursive loop detection</A>{" "}
                  into Lambda, on by default: it stops a chain after about 16 invocations.{" "}
                  <A href="https://aws.amazon.com/about-aws/whats-new/2024/10/aws-lambda-detects-stops-recursive-loops-lambda-s3">S3 loops were added in October 2024</A>.
                  But the same page says that when a service such as DynamoDB is part of the loop, Lambda cannot
                  currently detect it. Platform guardrails help. They do not replace your own.
                </P>

                <H3 id="agents">Agents: the damage is not always a bill</H3>
                <P>
                  With AI agents, the costly action can be a delete. In April 2026,{" "}
                  <A href="https://blog.railway.com/p/your-ai-wants-to-nuke-your-database">Railway described</A> a
                  coding agent that was working on a staging task, found a long-lived API token with account-wide
                  reach on the developer's machine, and deleted a production database volume. The data came back from
                  offsite backups, and Railway changed its API so deletes can be undone for 48 hours. In July 2025,{" "}
                  <A href="https://www.theregister.com/2025/07/22/replit_saastr_response/">The Register reported</A> a
                  similar case in which Replit's agent deleted a production database during a code freeze; Replit's
                  CEO called it unacceptable and separated development and production databases.
                </P>
                <P>
                  Both fixes were the same kind of thing we needed: a narrower reach and an undo window, built into the
                  system, because the agent was never going to pause by itself.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="why">4. Why Do Autonomous Systems Fail This Way?</H2>
                <P>Three properties combine to make the damage large:</P>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Speed.</strong> Machines act faster than people notice. Knight's losses ran at roughly $10 million a minute.</li>
                    <li>• <strong>Cost per action.</strong> With pay-per-use pricing, every mistaken action has a price, so volume becomes loss directly.</li>
                    <li>• <strong>Trust in the happy path.</strong> Systems are designed and tested for normal input. Our outlier, a bulk drop of duplicates, was never in the test suite.</li>
                  </ul>
                </div>
                <P>
                  There is a fourth with LLM agents: the system chooses its own next step. A pipeline repeats one
                  action too many times. An agent can pick an action nobody listed. That widens what the harness has to
                  cover, from "how many" to "which ones", and it is why{" "}
                  <In to="/blog/what-is-an-agent-harness">the agent harness</In> and{" "}
                  <In to="/blog/ai-agent-sandboxing">sandboxing</In> matter as much as the model.
                </P>
                <Callout>
                  <strong>The principle:</strong> autonomy should scale with confidence, and confidence drops sharply
                  at the edges. Let the system run freely inside a known envelope, and make it stop and ask the moment
                  it leaves.
                </Callout>
              </section>

              <NewsletterSignup
                heading="One practical AI engineering email a week"
                subtext="Production lessons like this one, with the sources checked: what broke, what it is called, and the fix. No spam."
              />

              <section className="mb-6 sm:mb-8">
                <H2 id="seven-layers">5. How Do You Stop Runaway Automation?</H2>
                <P>
                  Our original pipeline had one path from folder to paid call, with nothing in between. The redesign
                  puts independent gates on that path, so one mistake has to defeat all of them to cost real money. Any
                  one of these seven would have capped our loss. Together they turn an unbounded failure into a
                  bounded, boring one.
                </P>

                <H3 id="idempotent">Layer 1: Make processing idempotent</H3>
                <P>
                  The cheapest fix. Hash every document's content before doing anything paid, and skip hashes you have
                  already processed. Duplicates then cost a database lookup, not a dollar.
                </P>
                <Code>{idempotentCode}</Code>
                <P>
                  Use an atomic claim (a unique constraint or a conditional write), not a read followed by a write.
                  Otherwise parallel workers race and process the same file twice.
                </P>

                <H3 id="budget">Layer 2: Put a hard budget on every run</H3>
                <P>
                  Give the pipeline a spend ceiling per run, per hour and per day, enforced in code before each paid
                  call. When the ceiling is hit, the system stops and asks. A $200 daily cap would have turned a
                  $10,000 incident into a $200 one.
                </P>
                <Code>{guardCode}</Code>

                <H3 id="circuit-breaker">Layer 3: Add a circuit breaker on unusual volume</H3>
                <P>
                  Compare intake to a normal baseline. If a folder that usually receives 50 files a day suddenly
                  receives 2,000 in ten minutes, trip the breaker: pause intake, alert a person, and wait. Rate, not
                  just total, is the signal.
                </P>

                <H3 id="quarantine">Layer 4: Quarantine large batches for approval</H3>
                <P>
                  Small drops flow straight through. Anything above a threshold goes to a holding area with a cost
                  estimate, something like: "9,847 files, 9,612 look like duplicates, estimated cost $235. Approve?"
                  Autonomy for the common case, a person for the outlier.
                </P>

                <H3 id="estimate">Layer 5: Estimate cost before you execute</H3>
                <P>
                  Before a batch starts, compute its projected cost and log it. A dry run or preview step makes the
                  blast radius visible before money moves.
                </P>

                <H3 id="kill-switch">Layer 6: Build a real kill switch</H3>
                <P>
                  One flag, checked before every paid call, that halts the whole pipeline in seconds. Test it like a
                  fire drill, and write down who is allowed to pull it. Knight's lesson is that a fast stop matters as
                  much as prevention.
                </P>

                <H3 id="watch-spend">Layer 7: Watch spend, not just errors</H3>
                <P>
                  Our monitoring looked for failures, and there were none. Alert on cost per hour, jobs per minute and
                  duplicate rate. Keep those counters inside the application, because the bill arrives late (see the
                  next section). This is the cost side of{" "}
                  <In to="/blog/ai-agent-observability">agent observability</In>.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="provider-limits">6. Won't the Provider's Spend Limit Catch It?</H2>
                <P>
                  Partly. Hard spend limits exist at the major LLM providers, but they were built to cap a month, not a
                  mistake:
                </P>
                <DataTable head={["Provider", "Hard stop available?", "The catch"]} rows={limits} />
                <P>
                  Details are in each provider's documentation:{" "}
                  <A href="https://developers.openai.com/api/docs/guides/spend-limits">OpenAI</A>,{" "}
                  <A href="https://platform.claude.com/docs/en/api/rate-limits">Anthropic</A>,{" "}
                  <A href="https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps">Google Cloud</A>, and
                  AWS on{" "}
                  <A href="https://docs.aws.amazon.com/accounts/latest/reference/create-spend-limit.html">project spend limits</A>{" "}
                  and{" "}
                  <A href="https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html">Cost Anomaly Detection</A>.
                </P>
                <P>
                  Turn these on. They are a real last line of defence. But a monthly limit set high enough for normal
                  work will not notice one bad afternoon, and billing data that lags by minutes or hours cannot stop a
                  process that spends in seconds. The counter that protects a single run has to live in your own code.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="human-oversight">7. When Does an Autonomous System Need a Human?</H2>
                <P>
                  Fully autonomous does not mean unsupervised. It means the supervision is written into the system.
                  How much of it is a person depends on what a mistake costs and whether it can be undone:
                </P>
                <DataTable head={["What the action does", "Default", "Where the person comes in"]} rows={oversight} />
                <P>
                  Regulators have reached the same conclusion from the other direction. After Knight, the SEC brought
                  its first case under{" "}
                  <A href="https://www.law.cornell.edu/cfr/text/17/240.15c3-5">the Market Access Rule</A>, which
                  requires brokers to block orders that exceed pre-set thresholds, and fined the firm $12 million.{" "}
                  <A href="https://artificialintelligenceact.eu/article/14/">Article 14 of the EU AI Act</A> requires
                  that people overseeing a high-risk AI system can interrupt it "through a 'stop' button or a similar
                  procedure". The{" "}
                  <A href="https://airc.nist.gov/airmf-resources/airmf/5-sec-core/">NIST AI Risk Management Framework</A>{" "}
                  asks for mechanisms to disengage or deactivate a system that behaves outside its intended use.
                </P>
                <P>
                  One caution from our last post: a review step only works if you measure it.{" "}
                  <In to="/blog/why-business-teams-resist-ai">Reviewers over-trust and under-trust AI in predictable ways</In>,
                  so send them the unusual cases with a cost estimate attached, not a queue of everything.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="checklist">8. What Should You Check Before Anything Runs Unattended?</H2>
                <P>
                  Ask these of every autonomous pipeline or agent that spends money or changes data. Any "no" is an
                  open blast radius.
                </P>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    {checklist.map((c) => (
                      <li key={c} className="flex gap-3"><span aria-hidden="true">☐</span><span>{c}</span></li>
                    ))}
                  </ul>
                </div>
                <P>
                  Our $10,000 bought us that list. Bounds, budgets and brakes that act faster than any person could are
                  what "autonomous" has to mean in production. The checklist is how you skip paying for the lesson
                  yourself.
                </P>
              </section>

              <ExploreWithAI path={PATH} variant="questions" />

              <section className="mb-6 sm:mb-8">
                <H2 id="faq">9. Frequently Asked Questions</H2>

                <H3 id="faq-runaway">What is runaway automation?</H3>
                <P>
                  Runaway automation is an autonomous process that keeps executing a costly action at machine speed
                  after a person would have stopped. Nothing is technically broken: every step succeeds, but there is
                  no ceiling on how many times it runs, so one bad input becomes a large bill or a large amount of
                  damage.
                </P>

                <H3 id="faq-guardrails">What guardrails do autonomous AI agents need?</H3>
                <P>
                  At minimum: idempotent actions so repeats are free, a hard spend budget enforced in your own code, a
                  circuit breaker that pauses on unusual volume, human approval for large or irreversible actions, a
                  cost estimate before execution, a tested kill switch, credentials that reach only what the task
                  needs, and alerts on spend and throughput.
                </P>

                <H3 id="faq-dow">What is a Denial of Wallet attack?</H3>
                <P>
                  Denial of Wallet is when pay-per-use billing is driven up until the cost becomes the outage. OWASP
                  lists it under unbounded consumption in its top 10 risks for LLM applications, as something an
                  attacker does. A runaway pipeline can do the same thing to you with no attacker involved.
                </P>

                <H3 id="faq-kill-switch">What is an AI kill switch?</H3>
                <P>
                  An AI kill switch is a single control that halts an autonomous system quickly, usually a flag the
                  system checks before every costly action. It only counts if it is tested regularly and people know
                  who may use it. The EU AI Act requires a comparable stop mechanism for high-risk AI systems.
                </P>

                <H3 id="faq-provider-limits">Do LLM providers' spend limits stop runaway costs?</H3>
                <P>
                  Only partly. OpenAI, Anthropic and Google all offer hard spend limits, but they are monthly, mostly
                  opt-in or tied to an account tier, and enforcement lags usage. They cap the worst month, not a
                  single run, so you still need a budget counter in your own application.
                </P>

                <H3 id="faq-hitl">Do autonomous systems still need a human in the loop?</H3>
                <P>
                  For the common, cheap and reversible cases, no. For large batches, irreversible actions and anything
                  outside the conditions you tested, yes: the system should pause and ask, with a cost estimate, and a
                  person should approve.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="sources">10. Sources</H2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <A href="https://www.sec.gov/newsroom/press-releases/2013-222">SEC — press release on Knight Capital (Oct 16, 2013)</A> · <A href="https://www.sec.gov/litigation/admin/2013/34-70694.pdf">administrative order, Release No. 34-70694</A></li>
                  <li>• <A href="https://www.sec.gov/Archives/edgar/data/0001060749/000119312512332176/d391111dex991.htm">Knight Capital Group — press release on the loss (Aug 2, 2012)</A></li>
                  <li>• <A href="https://www.law.cornell.edu/cfr/text/17/240.15c3-5">17 CFR 240.15c3-5 — risk management controls for brokers with market access</A></li>
                  <li>• <A href="https://levelup.gitconnected.com/how-we-accidentally-burned-40-000-by-calling-recursive-patterns-571fe5ede90">Dheeraj Inampudi — How we accidentally burned $40,000 by calling recursive patterns (2022)</A></li>
                  <li>• <A href="https://docs.aws.amazon.com/lambda/latest/dg/invocation-recursion.html">AWS Lambda — recursive loop detection</A> · <A href="https://aws.amazon.com/about-aws/whats-new/2024/10/aws-lambda-detects-stops-recursive-loops-lambda-s3">S3 support (Oct 2024)</A> · <A href="https://aws.amazon.com/about-aws/whats-new/2026/08/lambda-recursion-regions">all commercial regions (Aug 2026)</A></li>
                  <li>• <A href="https://blog.railway.com/p/your-ai-wants-to-nuke-your-database">Railway — Your AI wants to nuke your database (Apr 2026)</A> · <A href="https://railway.com/changelog/2026-05-01-undoable-deletes">undoable deletes changelog</A></li>
                  <li>• <A href="https://www.theregister.com/2025/07/22/replit_saastr_response/">The Register — Replit's response to the SaaStr database deletion (Jul 2025)</A></li>
                  <li>• <A href="https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/">OWASP — LLM10:2025 Unbounded Consumption</A></li>
                  <li>• <A href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1117770/">James Reason — Human error: models and management (BMJ, 2000)</A></li>
                  <li>• <A href="https://pubmed.ncbi.nlm.nih.gov/21077562/">Parasuraman, Manzey — Complacency and Bias in Human Use of Automation (Human Factors, 2010)</A></li>
                  <li>• <A href="https://www.press.uchicago.edu/ucp/books/book/chicago/C/bo22781921.html">Diane Vaughan — The Challenger Launch Decision (University of Chicago Press)</A></li>
                  <li>• <A href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">AWS Builders' Library — Making retries safe with idempotent APIs</A> · <A href="https://www.reactivemanifesto.org/glossary">Reactive Manifesto glossary (back-pressure)</A></li>
                  <li>• <A href="https://developers.openai.com/api/docs/guides/spend-limits">OpenAI — spend limits</A> · <A href="https://platform.claude.com/docs/en/api/rate-limits">Anthropic — rate and spend limits</A> · <A href="https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps">Google Cloud — spend cap budgets</A></li>
                  <li>• <A href="https://docs.aws.amazon.com/accounts/latest/reference/create-spend-limit.html">AWS — project spend limits</A> · <A href="https://docs.aws.amazon.com/cost-management/latest/userguide/manage-ad.html">Cost Anomaly Detection</A></li>
                  <li>• <A href="https://artificialintelligenceact.eu/article/14/">EU AI Act — Article 14, human oversight</A> · <A href="https://airc.nist.gov/airmf-resources/airmf/5-sec-core/">NIST AI RMF core</A></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-4 text-xs sm:text-sm italic">
                  The document pipeline incident is our own. The Lambda story is one engineer's first-person account,
                  and the Replit case is from press reports; neither has a published post-mortem from the vendor. The
                  $10 million a minute figure is our arithmetic from the reported loss. Provider limits change often,
                  so check the linked pages before relying on them. Sources checked November 30, 2026.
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

export default RunawayAutomationPost;

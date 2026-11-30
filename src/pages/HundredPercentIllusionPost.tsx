import { ArrowLeft, Clock, User, Calendar, ShieldCheck, BarChart3 } from "lucide-react";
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

const PATH = "/blog/why-business-teams-resist-ai";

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

const thresholdCode = `import numpy as np
from sklearn.isotonic import IsotonicRegression

# raw_scores: composite confidence per case, correct: 1 if the output was right
raw_scores, correct = np.asarray(raw_scores), np.asarray(correct)

iso = IsotonicRegression(out_of_bounds="clip").fit(raw_scores, correct)
calibrated = iso.predict(raw_scores)

def pick_threshold(calibrated, correct, target_precision=0.995):
    """Lowest threshold that still meets the precision the business signed."""
    for t in np.sort(np.unique(calibrated)):
        mask = calibrated >= t
        if mask.sum() and correct[mask].mean() >= target_precision:
            return t, mask.mean()  # threshold, share of cases auto-processed
    return None, 0.0`;

const HundredPercentIllusionPost = () => {
  const humanBaseline = [
    ["Typing data from paper forms into a database, one person (clinical research)", "0.29% of fields", "Garza et al., pooled from 93 studies"],
    ["Copying values out of medical records by hand (clinical research)", "6.57% of fields", "Garza et al., same review"],
    ["Clinic staff typing a glucose reading into the patient record", "3.7% differed from the device's own reading", "Mays & Mathias, JAMIA 2019 (260 of 6,930 entries)"],
    ["Simple but nontrivial tasks in general", "1% to 5% per action", "Raymond Panko's human error compilation"],
  ];

  const sayThis = [
    ["\"The model is 95% accurate.\"", "\"We auto-process 70% of cases at 99.5% precision and send the other 30% to your team.\"", "They can see which cases the system is unsure about"],
    ["\"A human reviews everything.\"", "\"Reviewers see flagged cases plus a random sample, and we measure how many planted errors they catch.\"", "Review becomes a measured control"],
    ["\"The AI will make some mistakes.\"", "\"Here is your current error rate, here is ours on the same cases, and here is the budget we agreed.\"", "The comparison is with today's process, not with perfection"],
    ["\"Trust the confidence score.\"", "\"The threshold is yours. Raise it and more cases come to your team.\"", "Control sits with the business"],
  ];

  const stages = [
    ["1. Shadow", "AI runs silently next to the current process", "It matches people on the agreed test set"],
    ["2. Assist", "AI suggests; a person accepts or edits every case", "The edit rate falls below the target"],
    ["3. Supervised auto", "AI acts above the threshold; people review flagged and sampled cases", "The sampled error rate holds steady for several weeks"],
    ["4. Auto", "People watch the metrics and handle exceptions", "Stays here while the error budget holds"],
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-violet-800 rounded-full px-3 py-1">
                  <ShieldCheck className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Architecture</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                The 100% Illusion: Why Business Teams Resist AI (and How to Build Systems They'll Trust)
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                Business teams don't reject AI because it is inaccurate. They reject it because its errors are visible,
                unfamiliar and owned by nobody. Give the errors a boundary, a flag and an owner, and the accuracy
                argument mostly takes care of itself. This is what the research says about why that happens, and the
                architecture and rollout plan that fix it.
              </p>

              <Card className="p-4 sm:p-6 bg-gradient-card border-border">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-indigo-600 to-violet-800 flex items-center justify-center flex-shrink-0">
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
              gradientId="hpiBg"
              title="THE 100% ILLUSION · WHAT BUSINESS TEAMS ACTUALLY TRUSTED"
              subtitle="never perfection · three properties that probabilistic systems lose, and how to rebuild each"
              columns={[
                { name: "PREDICTABLE", tag: "same input, same output", color: "#38bdf8", lines: ["rules before the LLM", "LLM writes rules at build time", "pinned model + prompt versions", "replayable audit log"], best: "errors are bounded" },
                { name: "LEGIBLE", tag: "you can see why it broke", color: "#a78bfa", lines: ["validation stack", "calibrated confidence", "source span for every value", "weekly scoreboard"], best: "errors are visible" },
                { name: "OWNED", tag: "someone is accountable", color: "#34d399", lines: ["business owns the threshold", "error budget signed up front", "named reviewer per queue", "corrections become rules"], best: "errors have an owner" },
              ]}
              footer="Sell “70% automated at 99.5% precision, the rest flagged” — not “95% accurate”"
              ariaLabel="The 100% illusion: what business teams actually trusted was never perfection but three properties. Predictable, meaning the same input gives the same output, rebuilt with rules before the LLM, using the LLM to write rules at build time, pinned model and prompt versions and a replayable audit log, so errors are bounded. Legible, meaning you can see why something broke, rebuilt with a validation stack, calibrated confidence, a source span for every value and a weekly scoreboard, so errors are visible. Owned, meaning someone is accountable, rebuilt with a threshold the business owns, an error budget signed up front, a named reviewer per queue and corrections that become rules, so errors have an owner. Sell selective automation, for example 70% automated at 99.5% precision with the rest flagged, not 95% average accuracy."
              source="aiengineerinsights.com · the three properties and the patterns that rebuild them, Nov 2026 · percentages in the footer are an example"
            />

            <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-6 sm:mb-8 border-l-4 border-primary" aria-label="TL;DR">
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>TL;DR:</strong> Business teams resist AI because of <strong>algorithm aversion</strong>: people
                lose confidence in an algorithm faster than in a person after watching both make the same mistake
                (Dietvorst, Simmons and Massey, 2015). What they trusted in the old process was never 100% accuracy. It
                was that outcomes were <strong>predictable, legible and owned</strong>. To get adoption, measure the
                human error rate first, route known cases through deterministic rules and only the long tail through
                the LLM, calibrate confidence on labeled data, and sell <strong>selective automation</strong> ("70% of
                cases auto-processed at 99.5% precision, the rest flagged") with a threshold and an error budget the
                business owns. Giving people control over the output is the documented remedy, and a human review step
                only counts as a safeguard if you measure how well reviewers catch errors.
              </p>
            </div>

            <ExploreWithAI path={PATH} variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <H2 id="the-meeting">1. Why Do Business Teams Reject AI That Is 97% Accurate?</H2>
                <P>
                  If you have shipped AI into an enterprise workflow, you have been in this meeting. The demo goes
                  well. The evaluation shows 97% field-level accuracy. Then someone from operations asks:
                </P>
                <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground mb-4 text-sm sm:text-base">
                  "So 3 in every 100 will be wrong? Which ones?"
                </blockquote>
                <P>
                  The room goes quiet, and the pilot quietly stalls.
                </P>
                <P>
                  That question is the real adoption problem, and it is where most AI skepticism inside a company
                  comes from. It is not a model problem, and no amount of prompt tuning answers it. The person asking is not being unreasonable. They are applying the standard they have
                  always used to judge a system, and a probabilistic system fails that standard in a way a rules engine
                  or a trained clerk never did. This post is what I have learned about closing that gap, from the
                  architecture side and the people side.
                </P>
                <Callout>
                  <strong>The short version:</strong> "Which ones?" is a request for a boundary, a flag and an owner.
                  Average accuracy gives none of the three. A system that says "these 70 I am sure about, these 30 are
                  for you" gives all of them.
                </Callout>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="the-100-percent-illusion">2. What Is the 100% Illusion?</H2>
                <P>
                  The 100% illusion is the belief that the process AI is replacing was error-free. It never was.
                  Business teams did not have perfect outcomes. They had outcomes with three properties:
                </P>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Predictable.</strong> The same input gave the same output. A bug, once fixed, stayed fixed.</li>
                    <li>• <strong>Legible.</strong> When something broke, you could see why: rule X fired, field Y was blank.</li>
                    <li>• <strong>Owned.</strong> A person or a line of code was accountable, and everyone knew the escalation path.</li>
                  </ul>
                </div>
                <P>
                  The manual work underneath always made mistakes. Nobody counted them. Where researchers have counted,
                  the rates are small but far from zero, and they swing widely with the task:
                </P>
                <DataTable head={["Manual task", "Measured error rate", "Source"]} rows={humanBaseline} />
                <P>
                  The first two rows come from{" "}
                  <A href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10775420/">a systematic review of 93 studies</A>{" "}
                  by Garza and colleagues. The third is from{" "}
                  <A href="https://academic.oup.com/jamia/article/26/3/269/5287977">a study at UW Medicine clinics</A>,
                  where 37 of the 260 wrong entries were off by more than 20%. The last is{" "}
                  <A href="https://panko.com/HumanErr/SimpleNontrivial.html">Raymond Panko's compilation</A> of human
                  error studies.
                </P>
                <P>
                  You will also see "manual data entry has a 1% to 4% error rate" and "2% of invoices contain errors"
                  repeated across automation vendors' blogs. I could not trace either figure to a primary study, so I
                  have left them out. That is the point of this section anyway: published numbers will not persuade
                  your client. Their own number will. Measure the error rate of the current process before the pilot
                  starts. In my experience it is the single most persuasive number in any AI adoption conversation.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="algorithm-aversion">3. Why Do AI Errors Feel Worse Than Human Errors?</H2>
                <P>
                  Researchers have a name for this: <strong>algorithm aversion</strong>. In{" "}
                  <A href="https://pubmed.ncbi.nlm.nih.gov/25401381/">a 2015 paper</A>, Berkeley Dietvorst, Joseph
                  Simmons and Cade Massey ran five forecasting studies and found that people lose confidence in an
                  algorithm more quickly than in a human forecaster after seeing both make the same mistake. That held
                  even among people who had watched the algorithm outperform the human.
                </P>
                <P>
                  The mechanism matters for us as builders, because it explains why trust in AI breaks so much faster
                  than trust in a colleague. A person's mistake reads as a one-off. A machine's mistake
                  reads as a defect that will keep happening.
                </P>
                <P>
                  <A href="https://pubmed.ncbi.nlm.nih.gov/32916083/">Later work by Dietvorst and Soaham Bharti</A>{" "}
                  (nine studies, 4,820 participants) explains the fixation on 100% directly. People have diminishing
                  sensitivity to error: the first unit of error hurts most, and each further unit hurts less. So they
                  judge a method by its chance of producing a near-perfect answer and prefer methods with more variance
                  in performance, which often means human judgment. As{" "}
                  <A href="https://www.chicagobooth.edu/review/2020/october/even-when-algorithms-outperform-humans-people-often-reject-them">Chicago Booth Review</A>{" "}
                  summarised it, people will risk a prediction that is well off the mark for a shot at a near-perfect
                  one. A system that is reliably a little wrong loses to a person who is sometimes exactly right.
                </P>
                <P>
                  The same research group also found the cure.{" "}
                  <A href="https://pubsonline.informs.org/doi/10.1287/mnsc.2016.2643">In a follow-up paper</A>,
                  participants were considerably more likely to use an imperfect algorithm when they could modify its
                  forecasts, and they performed better as a result. The preference held even when the changes they were
                  allowed to make were severely restricted.
                </P>
                <Callout>
                  <strong>Control buys adoption, more than accuracy does.</strong> An edit button, an override and a
                  threshold the business can move are the documented remedy for algorithm aversion.
                </Callout>
                <P>Language models add two problems on top of classic algorithm aversion:</P>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Confident errors.</strong> A wrong answer looks exactly like a right one, so the reader cannot tell which outputs to distrust.</li>
                    <li>
                      • <strong>Non-determinism.</strong> The same input can give a different output, even at temperature 0.{" "}
                      <A href="https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/">Thinking Machines Lab</A>{" "}
                      showed the main reason: server load changes the batch size, and most inference kernels give
                      slightly different numbers at different batch sizes. In their test, 1,000 temperature-0
                      completions of one prompt produced 80 different outputs; with batch-invariant kernels all 1,000
                      were identical. So it is an engineering problem, but not one a hosted API solves for you today.
                      It is also the first of the{" "}
                      <In to="/blog/fallacies-of-llm-systems">fallacies of LLM systems</In>.
                    </li>
                  </ul>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="human-in-the-loop">4. Is Human-in-the-Loop Automation Enough to Make AI Safe?</H2>
                <P>
                  No, not by default. "Keep a human in the loop" is the standard answer to AI risk, and the evidence
                  says reviewers fail in both directions.
                </P>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-3 text-sm sm:text-base">
                    <li>
                      • <strong>They over-rely.</strong> This is usually called automation bias. In{" "}
                      <A href="https://arxiv.org/abs/2509.08514">a randomized experiment with 2,784 participants</A>{" "}
                      (Beck and colleagues, a 2025 preprint), people skeptical of AI detected errors more reliably,
                      while those favorable toward automation over-relied on its suggestions. Financial incentives had
                      no consistent effect.
                    </li>
                    <li>
                      • <strong>They defer to the machine.</strong>{" "}
                      <A href="https://doi.org/10.1093/pnasnexus/pgag146">A PNAS Nexus study of 1,339 teachers</A>{" "}
                      showed each of them a grade that was too harsh. Teachers corrected it less when it was labeled as
                      AI-generated than when it was labeled as a colleague's: the remaining gap to the fair grade was
                      22% larger. There was no difference for grades that were too lenient. These teachers also rated
                      AI as less fair than a human grader, and deferred to it anyway.
                    </li>
                    <li>
                      • <strong>They ignore the machine when it is right.</strong> In{" "}
                      <A href="https://www.nber.org/papers/w33949">a working paper by Agarwal, Moehring and Wolitzky</A>,
                      people doing a fact-checking task with an AI score did worse than the AI alone on the cases where
                      the AI was confident. The main cause was overconfidence in their own judgment. They did beat the
                      AI on the cases where it was unsure.
                    </li>
                  </ul>
                </div>
                <P>
                  Note the tension between the first two results. In one, stated skepticism made people better
                  reviewers. In the other, stated distrust did not stop them deferring. You cannot predict how your
                  reviewers will behave from what they say about AI. You have to measure it.
                </P>
                <Callout>
                  <strong>If your safety story is "a human reviews it", you need data on how well that human
                  reviews.</strong> Without it, the review step is a compliance checkbox. The third study also tells
                  you where to spend reviewer time: on the cases the model is unsure about, which is exactly what a
                  confidence threshold does.
                </Callout>
              </section>

              <NewsletterSignup
                heading="One practical AI engineering email a week"
                subtext="Patterns like the ones in this post: how to get AI systems past the pilot and into production, with the sources checked. No spam."
              />

              <section className="mb-6 sm:mb-8">
                <H2 id="architecture">5. How Do You Build an AI System a Business Team Will Trust?</H2>
                <P>
                  The goal is not a model that is never wrong. It is a system whose errors are bounded, visible and
                  routed to someone who owns them. Known inputs never touch the LLM, every case ends with a named
                  owner, and every human correction flows back as a new rule. Five patterns do most of the work.
                </P>

                <H3 id="rules-first">Pattern 1: Rules first, LLM second</H3>
                <P>
                  Send every input through a router. Known patterns, such as a vendor template you have seen or a
                  document type you have rules for, run through deterministic rules. Only novel cases reach the LLM.
                  Predictability rises and cost per case falls. (The same idea, applied to choosing between models, is{" "}
                  <In to="/blog/llm-routing">LLM routing</In>.)
                </P>

                <H3 id="compile-ai">Pattern 2: Compile AI into deterministic artifacts</H3>
                <P>
                  This is the most underrated pattern I know. Use the LLM at build time to write extraction rules,
                  regular expressions, SQL or field mappings, then run those at runtime. When the LLM has handled the
                  same new pattern often enough, generate a rule for it. Over time the deterministic share grows. You
                  get AI's speed at writing the logic with ordinary software's repeatability and audit trail.
                </P>

                <H3 id="validation-stack">Pattern 3: A validation stack, cheapest checks first</H3>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal pl-5">
                    <li><strong>Schema and type checks</strong>, using strict structured outputs.</li>
                    <li><strong>Field rules</strong>: formats, ranges, allowed values.</li>
                    <li><strong>Cross-field checks</strong>: line items sum to the total, dates are in order.</li>
                    <li><strong>Reconciliation against master data</strong>: the vendor exists, the purchase order matches.</li>
                    <li><strong>Grounding</strong>: the cited source span actually contains the value.</li>
                  </ol>
                </div>
                <P>
                  These are the output-side half of <In to="/blog/ai-guardrails">AI guardrails</In>. Each check that
                  fails is also a legible reason, which is what the operations lead was asking for.
                </P>

                <H3 id="calibrated-confidence">Pattern 4: Calibrated confidence, not self-reported confidence</H3>
                <P>
                  Do not use the model's own stated confidence. Build a composite score from the validation results,
                  agreement between the rule path and the LLM path (or between repeated samples), the grounding check,
                  and historical accuracy for that input type. Then calibrate it on labeled data and pick the threshold
                  that hits the precision the business needs:
                </P>
                <pre className="bg-[#0d1117] text-[#e6edf3] rounded-lg p-4 overflow-x-auto text-xs sm:text-sm mb-4 sm:mb-6"><code>{thresholdCode}</code></pre>
                <P>
                  Fit the calibration on one labeled set and choose the threshold on another, and redo both whenever
                  the model or the mix of inputs changes. For plain classification and routing decisions, a model that
                  returns calibrated probabilities directly can replace the composite; see{" "}
                  <In to="/blog/jev-vs-llm">when to use a calibrated decision model</In>.
                </P>

                <H3 id="selective-automation">Pattern 5: Sell selective automation, not average accuracy</H3>
                <P>
                  "95% accurate" scares people because nobody knows which 5% is wrong. "We auto-process 70% of cases at
                  99.5% precision and flag the other 30% for review" is a number a business can sign. The threshold
                  becomes a dial the business owns, which is exactly the kind of control the algorithm aversion
                  research says people need. (The percentages are an example; yours come out of the threshold code
                  above.)
                </P>
                <DataTable head={["Instead of saying", "Say", "Why it lands"]} rows={sayThis} />
                <P>
                  Two more things close the loop. An <strong>audit log</strong> records the input hash, model, prompt
                  and rule versions, outputs, checks, confidence and human action for every decision, so any case can
                  be replayed (the tracing side is covered in{" "}
                  <In to="/blog/ai-agent-observability">AI agent observability</In>). A <strong>feedback loop</strong>{" "}
                  turns every reviewer correction into a test case and, eventually, a new rule.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="business-readiness">6. What AI Adoption Strategy Gets the Business Team Ready?</H2>
                <P>
                  The large surveys agree that the bottleneck is organizational.{" "}
                  <A href="https://mlq.ai/media/quarterly_decks/v0.1_State_of_AI_in_Business_2025_Report.pdf">MIT NANDA's 2025 report</A>{" "}
                  found 95% of organizations getting zero return from generative AI, and says the divide is not driven
                  by model quality or regulation but by approach.{" "}
                  <A href="https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai-2025">McKinsey's 2025 survey</A>{" "}
                  found high performers nearly three times as likely to have fundamentally redesigned workflows (55%
                  against 20%), and far more likely to have defined when model outputs need human validation (65%
                  against 23%). In{" "}
                  <A href="https://web-assets.bcg.com/35/b4/84dd34074e659e1fe61484c95238/ceos-are-starting-to-see-value-from-ai-now-comes-execution.pdf">BCG's 2026 survey of 152 CEOs</A>,
                  only 14% clearly define the P&amp;L impact for all AI initiatives, and 55% say people, workflows and
                  incentives have not been redesigned. All three are surveys of what leaders report, so read them as
                  direction. Here is what acting on them looks like.
                </P>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-3 text-sm sm:text-base list-decimal pl-5">
                    <li><strong>Measure the baseline before the pilot.</strong> Audit the current process for time, cost and error rate. Once a team sees its own error rate, the question shifts from "is AI perfect?" to "is AI plus review better than us?"</li>
                    <li><strong>Make the business co-own "correct".</strong> Have subject-matter experts label the test set and define what each kind of error costs: a wrong invoice amount is not a wrong address. The results become their numbers, not the vendor's claims.</li>
                    <li><strong>Sign an error budget before launch.</strong> For example: "up to X errors per 1,000 auto-processed cases, found by sampling; above Y we raise the threshold; above Z we go back to assist mode." Without it, the first visible mistake becomes a political event.</li>
                    <li><strong>Give them control.</strong> Editable outputs, override rights and a business-owned threshold.</li>
                    <li><strong>Stage autonomy</strong>, with an exit test for each stage (table below).</li>
                    <li><strong>Fix reviewer targets and test reviewers.</strong> If reviewers are measured on cases per hour, they will rubber-stamp. Measure errors caught, and seed the queue with known-wrong cases to measure the catch rate.</li>
                    <li><strong>Publish the scoreboard, human errors included.</strong> A weekly side-by-side of AI and people on the same cases, including the cases where the AI was right and the person wrong. Hiding AI errors destroys trust faster than the errors do.</li>
                    <li><strong>Put the people change into governance.</strong> Decide who owns the redesigned workflow, the reviewer roles and the incentives, alongside who owns the model.</li>
                  </ol>
                </div>
                <DataTable head={["Stage", "What the AI does", "Move on when"]} rows={stages} />
                <P>
                  Who owns the threshold, the test set and the review queue is an org-design question as much as a
                  technical one. <In to="/blog/conways-law-ai">Conway's law for AI</In> covers how to split that
                  ownership across teams.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="takeaways">7. What Should You Take Away?</H2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• Business teams trusted predictability, legibility and ownership, never perfection. Rebuild those three properties and trust follows.</li>
                    <li>• Measure the human baseline first. It is the most persuasive number you have.</li>
                    <li>• Give the business control: editable outputs and a threshold they own.</li>
                    <li>• Treat the human review step as a component you design and test.</li>
                    <li>• Compile AI into rules wherever you can; keep the LLM for the long tail.</li>
                    <li>• Agree the error budget before launch, not after the first mistake.</li>
                  </ul>
                </div>
                <P>
                  Model capability is becoming a commodity. The teams that win enterprise AI will not have the smartest
                  model. They will have the system a risk-averse business team can say yes to.
                </P>
              </section>

              <ExploreWithAI path={PATH} variant="questions" />

              <section className="mb-6 sm:mb-8">
                <H2 id="faq">8. Frequently Asked Questions</H2>

                <H3 id="faq-algorithm-aversion">What is algorithm aversion?</H3>
                <P>
                  Algorithm aversion is the tendency to lose confidence in an algorithm faster than in a person after
                  seeing both make the same mistake. Dietvorst, Simmons and Massey named it in a 2015 paper, and found
                  it held even when people had watched the algorithm outperform the human.
                </P>

                <H3 id="faq-why-resist">Why do business teams resist AI that is more accurate than people?</H3>
                <P>
                  Because they never judged the old process on accuracy. They trusted it because outcomes were
                  predictable, the cause of a failure was visible, and someone was accountable. A model with 97%
                  average accuracy offers none of those, so its errors feel worse than the uncounted errors of the
                  manual process.
                </P>

                <H3 id="faq-selective-automation">What is selective automation?</H3>
                <P>
                  Selective automation means the system acts on its own only for cases where its calibrated confidence
                  is above a threshold, and sends the rest to people. You report it as two numbers, such as 70% of
                  cases auto-processed at 99.5% precision, instead of one average accuracy figure.
                </P>

                <H3 id="faq-hitl">Is human-in-the-loop enough to make an AI system safe?</H3>
                <P>
                  Not by itself. Studies show reviewers over-rely on AI suggestions, defer to AI mistakes, and also
                  override AI when it is right. A review step is a real control only if you measure how many errors
                  reviewers catch, for example by seeding the queue with known-wrong cases.
                </P>

                <H3 id="faq-deterministic">Are LLMs deterministic?</H3>
                <P>
                  Not in practice. Even at temperature 0, a hosted LLM can return different outputs for the same input. Thinking Machines Lab traced the main cause to batch size changing with server load: in their test, 1,000 temperature-0 completions of one prompt gave 80 different outputs, and all 1,000 matched once the inference kernels were made batch-invariant.
                </P>

                <H3 id="faq-error-budget">What is an error budget for an AI system?</H3>
                <P>
                  An error budget is an agreement, signed before launch, on how many errors per 1,000 automated cases
                  are acceptable and what happens when the rate goes above that: first raise the confidence threshold,
                  then fall back to a mode where people approve every case.
                </P>
              </section>

              <section className="mb-6 sm:mb-8">
                <H2 id="sources">9. Sources</H2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <A href="https://pubmed.ncbi.nlm.nih.gov/25401381/">Dietvorst, Simmons, Massey — Algorithm Aversion: People Erroneously Avoid Algorithms After Seeing Them Err (J. Exp. Psychol.: General, 2015)</A></li>
                  <li>• <A href="https://pubsonline.informs.org/doi/10.1287/mnsc.2016.2643">Dietvorst, Simmons, Massey — Overcoming Algorithm Aversion: People Will Use Imperfect Algorithms If They Can (Even Slightly) Modify Them (Management Science, 2018)</A></li>
                  <li>• <A href="https://pubmed.ncbi.nlm.nih.gov/32916083/">Dietvorst, Bharti — People Reject Algorithms in Uncertain Decision Domains Because They Have Diminishing Sensitivity to Forecasting Error (Psychological Science, 2020)</A></li>
                  <li>• <A href="https://www.chicagobooth.edu/review/2020/october/even-when-algorithms-outperform-humans-people-often-reject-them">Chicago Booth Review — Even When Algorithms Outperform Humans, People Often Reject Them (2020)</A></li>
                  <li>• <A href="https://arxiv.org/abs/2509.08514">Beck, Eckman, Kern, Kreuter — Bias in the Loop: How Humans Evaluate AI-Generated Suggestions (arXiv preprint, 2025)</A></li>
                  <li>• <A href="https://doi.org/10.1093/pnasnexus/pgag146">Goulas, Megalokonomou, Sotirakopoulos — Why do experts miss AI's errors? Evidence from a randomized labeling experiment (PNAS Nexus, 2026)</A></li>
                  <li>• <A href="https://www.nber.org/papers/w33949">Agarwal, Moehring, Wolitzky — Designing Human-AI Collaboration: A Sufficient-Statistic Approach (NBER Working Paper 33949)</A> · <A href="https://ide.mit.edu/insights/research-shows-human-ai-shortcomings-and-how-to-fix-them">MIT IDE interview with Alex Moehring</A></li>
                  <li>• <A href="https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/">Thinking Machines Lab — Defeating Nondeterminism in LLM Inference (2025)</A> · <A href="https://simonwillison.net/2025/Sep/11/defeating-nondeterminism/">Simon Willison's notes</A></li>
                  <li>• <A href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10775420/">Garza et al. — Error Rates of Data Processing Methods in Clinical Research: A Systematic Review and Meta-Analysis</A></li>
                  <li>• <A href="https://academic.oup.com/jamia/article/26/3/269/5287977">Mays, Mathias — Measuring the rate of manual transcription error in outpatient point-of-care testing (JAMIA, 2019)</A></li>
                  <li>• <A href="https://panko.com/HumanErr/SimpleNontrivial.html">Raymond Panko — Human error rates in simple but nontrivial activities</A></li>
                  <li>• <A href="https://mlq.ai/media/quarterly_decks/v0.1_State_of_AI_in_Business_2025_Report.pdf">MIT NANDA — The GenAI Divide: State of AI in Business 2025</A></li>
                  <li>• <A href="https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai-2025">McKinsey — The state of AI in 2025</A></li>
                  <li>• <A href="https://web-assets.bcg.com/35/b4/84dd34074e659e1fe61484c95238/ceos-are-starting-to-see-value-from-ai-now-comes-execution.pdf">BCG — CEOs Are Starting to See Value from AI. Now Comes Execution. (2026)</A></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-4 text-xs sm:text-sm italic">
                  The predictable, legible, owned framing, the five patterns and the rollout steps are our own, from
                  practice. Research findings are as the cited papers state them; two of the human-oversight studies
                  are preprints or working papers and have not been peer reviewed. Sources checked November 30, 2026.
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

export default HundredPercentIllusionPost;

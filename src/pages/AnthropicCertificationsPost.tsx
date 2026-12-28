import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, User, Calendar, Award, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import ExploreWithAI from "@/components/ExploreWithAI";
import TableOfContents from "@/components/TableOfContents";
import AnthropicCertificationsHeroDiagram from "@/components/AnthropicCertificationsHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import { CLAUDE_CERT_PREP_CHECKLIST } from "@/config/newsletterBonuses";
import TopmateCTA from "@/components/TopmateCTA";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

// Names and codes: Pearson VUE's Anthropic page. Prices: Anthropic's Partner Academy
// certification FAQ. Audience, question counts and domain weights: Anthropic's own exam
// guides (v1.1 for CCAO-F, CCDV-F and CCAR-P; v1.2 for CCAR-F; v1.0 for CCDV-P), read
// on Dec 27, 2026. Domains are listed heaviest first. `note` is our reading of the guide.
const certifications = [
  {
    name: "Claude Certified Associate – Foundations",
    code: "CCAO-F",
    who: "Business professionals who use Claude as a core productivity tool: analysts, project managers, operations, marketing, HR",
    covers: "Output evaluation and quality control (20%), workflow design and integration (18%), responsible use, data protection and governance (17%), task definition and prompting (15%), capability, model and context selection (15%), configuration and knowledge management (15%)",
    items: "70 (60 scored)",
    price: "$99",
    note: "Judging output is the largest domain, ahead of writing prompts. The guide says questions test judgment in work scenarios and do not ask you to recall published figures such as pricing, context-window sizes or rate limits.",
  },
  {
    name: "Claude Certified Developer – Foundations",
    code: "CCDV-F",
    who: "Software engineers who build and ship Claude applications and agents",
    covers: "Applications and integration (20%), agents and workflows (17%), prompt and context engineering (15%), model selection and optimization (12%), eval, testing and debugging (10%), tools and MCP (10%), Claude Code (8%), security and safety (8%)",
    items: "70 (60 scored)",
    price: "$125",
    note: "Applications and integration plus agents and workflows make up 37% of the exam; Claude Code is 8%.",
  },
  {
    name: "Claude Certified Developer – Professional",
    code: "CCDV-P",
    who: "Senior engineers who run Claude systems in production",
    covers: "Production integration, reliability and knowledge grounding (20%), advanced agent architecture and orchestration (17%), observability and production monitoring (12%), evaluation engineering and quality assurance (12%), runtime guardrails and production security (11%), advanced debugging and incident response (10%), agent fleet operations for software delivery (10%), cost and latency optimization at scale (8%)",
    items: "70 (60 scored)",
    price: "$175",
    note: "This is an operations exam: production integration and reliability, observability, incident response and evaluation together are 54%. The guide expects that you have built and deployed at least one tool-using agent in production.",
  },
  {
    name: "Claude Certified Architect – Foundations",
    code: "CCAR-F",
    who: "Solution architects who design production applications with Claude",
    covers: "Agentic architecture and orchestration (27%), Claude Code configuration and workflows (20%), prompt engineering and structured output (20%), tool design and MCP integration (18%), context management and reliability (15%)",
    items: "60",
    price: "$125",
    note: "Agentic architecture and orchestration is the largest single domain on any of the five exams. The exam presents four scenarios drawn from a bank of six, which cover customer support agents, code generation with Claude Code, multi-agent research, developer productivity tools, CI/CD integration and structured data extraction.",
  },
  {
    name: "Claude Certified Architect – Professional",
    code: "CCAR-P",
    who: "Mid- to senior-level architects, technical leads and senior engineers who own, or help own, a Claude solution end to end",
    covers: "Integration (21%), solution design and architecture (18%), evaluation, testing and optimization (17%), governance, safety and risk management (16%), Claude models, prompting and context engineering (13%), developer productivity and operational enablement (8%), stakeholder communication and lifecycle management (7%)",
    items: "70 (60 scored)",
    price: "$175",
    note: "Integration and solution design lead, and stakeholder communication and lifecycle management is the smallest domain.",
  },
];

// Course titles: the public catalog at academy.claude.com/courses (read Dec 27, 2026).
// The mapping to exams is our recommendation, not Anthropic's.
const coursePaths = [
  {
    exam: "Associate (CCAO-F)",
    courses: "Claude 101 · AI Fluency: Framework and foundations · AI capabilities and limitations · Introduction to Claude Cowork",
  },
  {
    exam: "Developer – Foundations (CCDV-F)",
    courses: "Claude Platform 101 · Building with the Claude API · Tool use with the Messages API · Give Claude the right context · Introduction to Model Context Protocol · Build an MCP server · Claude Code 101 · Introduction to evals",
  },
  {
    exam: "Developer – Professional (CCDV-P)",
    courses: "Everything on the Developer – Foundations path · Introduction to subagents · Model Context Protocol: Advanced topics · The AI-native SDLC playbook",
  },
  {
    exam: "Architect – Foundations (CCAR-F)",
    courses: "Building with the Claude API · Build an MCP server · Model Context Protocol: Advanced topics · Claude Code in action · Introduction to subagents · Introduction to agent skills",
  },
  {
    exam: "Architect – Professional (CCAR-P)",
    courses: "Everything on the Architect – Foundations path · Introduction to evals · Claude on Google Cloud or Claude with Amazon Bedrock (whichever is your platform)",
  },
];

// The checklist below is the short version of the subscriber PDF. Every rule is from
// Pearson VUE's Anthropic pages or Anthropic's Partner Academy certification FAQ.
const prepChecklist = [
  { when: "Before you book", items: "Confirm your firm is in the Claude Partner Network and sign in to the Partner Academy with your company email. Make the name in your exam profile match your government ID exactly; it locks for a year once confirmed. Download the current exam guide for your exam and check its version line." },
  { when: "While you prepare", items: "Work through the exam guide domain by domain; it is the authoritative scope. Take the free courses mapped above and build one small project per domain. Practise on scenario questions, since every exam is scenario-based." },
  { when: "The week before (online exams)", items: "Run Pearson's system test on the same computer and network you will use. Plan a personal network: VPNs and corporate networks are not allowed. One screen only, with a working webcam, microphone and speakers; no headphones." },
  { when: "Exam day", items: "Start check-in 30 minutes early. Have a valid, physical government photo ID. Clear the desk: no notes, paper, pens or phone. The exam is closed book; you get a digital whiteboard. Allow about 135 minutes in total." },
  { when: "Afterwards", items: "Your score shows on screen at the end. If you pass, claim the badge from the Credly email. If not, the score report shows your percentage per section; the first retake is allowed after 14 days." },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What certifications does Anthropic offer?",
    a: "Anthropic offers five proctored Claude certifications, delivered by Pearson VUE: Claude Certified Associate – Foundations (CCAO-F) for business users, Claude Certified Developer – Foundations (CCDV-F) for engineers building on the API, Claude Certified Developer – Professional (CCDV-P) for engineers who run Claude systems in production at scale, Claude Certified Architect – Foundations (CCAR-F) for builders of agent systems, and Claude Certified Architect – Professional (CCAR-P) for mid- to senior-level architects and technical leads. Separately, the free Claude Academy courses give completion badges, and the nomination-only Claude Frontier Academy awards a Claude Resident Engineer badge.",
  },
  {
    q: "Is the Anthropic certification free?",
    a: "No. Anthropic's certification FAQ lists $99 for the Associate exam, $125 each for Developer – Foundations and Architect – Foundations, and $175 each for Developer – Professional and Architect – Professional, per attempt. Select, Preferred and Global Premier partners get 50% off, and the discount also applies to retakes. What is free: the Claude Academy courses, which anyone can take, and getting started in the Claude Partner Network as a firm, where new applicants commit to at least 10 certified practitioners.",
  },
  {
    q: "Can an individual take a Claude certification exam without a partner company?",
    a: "Not directly. Anthropic's certification FAQ says certification is currently available only to organizations in the Claude Partner Network, and registration needs a partner email address on a recognized company domain; personal email addresses do not work. In practice you need to work at a partner firm. If you are not near one, take the free Claude Academy courses and build public Claude projects; that covers most of the learning without the exam.",
  },
  {
    q: "Which Anthropic certification should I take first?",
    a: "Match it to your job. Business users who use Claude daily but do not code should start with the Associate (CCAO-F). Software engineers building on the Claude API should start with Developer – Foundations (CCDV-F), and move to Developer – Professional (CCDV-P) once they operate Claude systems in production. Engineers who design agent systems with tools, MCP, and Claude Code should take Architect – Foundations (CCAR-F). Architect – Professional (CCAR-P) is for people who design and govern Claude solutions at enterprise scale. None of the exams requires another first.",
  },
  {
    q: "Are Anthropic Academy courses free, and do they give a certificate?",
    a: "Yes. Anthropic's courses now live at Claude Academy (academy.claude.com) and are free; you can browse without signing in, and a free Claude account saves your progress. Passing a course's quizzes gives a completion badge you can share, but it is not a Claude certification: the certifications require passing a proctored Pearson VUE exam. The old course site, anthropic.skilljar.com, has moved to Claude Academy, and you can still import your course history with a Claude account that uses the same email address.",
  },
  {
    q: "How long is a Claude certification valid, and how many times can I retake the exam?",
    a: "A Claude certification is valid for 12 months from the date you earn it, and Anthropic says on-time renewal is a free, non-proctored assessment. Pearson VUE's retake policy allows up to four attempts per exam in any rolling 12-month period, with a 14-day wait after the first attempt, 30 days after the second, and 90 days after the third.",
  },
  {
    q: "What changed in the Claude certification exams on December 7, 2026?",
    a: "Three exams moved to version 1.1 of their exam guides on December 7, 2026: Associate – Foundations, Developer – Foundations and Architect – Professional. Each now has 70 scenario-based questions, 60 scored and 10 unscored, in 120 minutes, and the Associate exam has six domains. Architect – Foundations stays at 60 questions, though its guide was also revised in December (version 1.2), and Developer – Professional has 70. Anyone testing now should prepare from the current guide.",
  },
  {
    q: "How many questions are on a Claude certification exam, and what is the pass mark?",
    a: "Anthropic's certification FAQ lists 70 questions, 60 scored and 10 unscored, for the Associate, Developer – Foundations, Developer – Professional and Architect – Professional exams, and 60 questions for Architect – Foundations. All are scenario-based multiple choice, with 120 minutes to answer. The pass mark is a scaled score of 720 on a scale of 100 to 1,000 for all five exams.",
  },
];

const AnthropicCertificationsPost = () => {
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-orange-600 rounded-full px-3 py-1">
                  <Award className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Engineering Careers</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                Anthropic Certifications (2027): All 5 Claude Exams, Costs, Eligibility, and the Free Claude Academy Courses
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>Anthropic has five proctored Claude certifications, priced from $99 to $175 and open only to
                people at Claude Partner Network firms.</strong>{" "}
                Its free Claude Academy courses are open to anyone, but they give completion badges, not
                certifications. This guide covers what each exam tests, with the domain weights from Anthropic's own
                exam guides, what changed on December 7, 2026, which free courses match which exam, how the
                invitation-only Claude Frontier Academy fits in, and whether any of it is worth your time.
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
                      Career Guide
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Published Oct 13, 2026 · Updated Dec 27, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      18 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <AnthropicCertificationsHeroDiagram />

            <div className="bg-muted/50 border-l-4 border-primary p-4 sm:p-6 rounded-lg mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> Anthropic offers five proctored Claude certifications through Pearson VUE:
                Associate – Foundations (CCAO-F, $99), Developer – Foundations (CCDV-F, $125), Developer –
                Professional (CCDV-P, $175), Architect – Foundations (CCAR-F, $125) and Architect – Professional
                (CCAR-P, $175). Each is a 120-minute exam of 70 questions (60 on Architect – Foundations) with a pass
                mark of 720 on a 100–1,000 scale, valid for 12 months. Only people at Claude Partner Network firms
                can register. The free Claude Academy courses are open to anyone and give completion badges, not
                certifications.
              </p>
            </div>

            <ExploreWithAI path="/blog/anthropic-certifications" variant="strip" />

            <NewsletterSignup
              compact
              heading="Get the Claude certification exam-prep checklist (PDF)"
              subtext="Free with the weekly email for AI engineers. Unsubscribe anytime."
              bonus={CLAUDE_CERT_PREP_CHECKLIST}
            />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-certifications" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What certifications does Anthropic offer?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's certification program has five exams. The names and exam codes below are the ones on{" "}
                  <RefLink href="https://www.pearsonvue.com/us/en/anthropic.html">Pearson VUE's Anthropic page</RefLink>,
                  which delivers the exams, and the prices are from{" "}
                  <RefLink href="https://anthropic-partners.skilljar.com/page/faq-certifications">Anthropic's certification FAQ</RefLink>,
                  in US dollars before any partner discount. The audience and question counts here, and the domain
                  weights in the next section, are from Anthropic's own exam guides, which we read on December 27,
                  2026: version 1.1 for Associate,
                  Developer – Foundations and Architect – Professional, version 1.2 for Architect – Foundations, and
                  version 1.0 for Developer – Professional. The guides are linked in the references. Each one says it
                  can change without notice, so check the version line on the guide you study from.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Certification</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Who it is for</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Questions</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Price</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {certifications.map((c) => (
                            <TableRow key={c.code}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">
                                {c.name}
                                <span className="block font-normal text-muted-foreground">{c.code}</span>
                              </TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{c.who}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{c.items}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{c.price}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The Architect – Foundations exam came first: Anthropic launched it in March 2026 with the{" "}
                  <RefLink href="https://www.anthropic.com/news/claude-partner-network">Claude Partner Network</RefLink>. Its code is CCAR-F; some third-party prep material writes it as CCA-F. We cover it in our{" "}
                  <Link to="/blog/claude-certified-architect-exam" className="text-primary hover:underline">Claude Certified Architect exam guide</Link>{" "}
                  and{" "}
                  <Link to="/blog/claude-certified-architect-exam-traps" className="text-primary hover:underline">11 exam traps</Link>{" "}
                  post. The guides for the Associate, Developer – Foundations, and Architect – Professional exams were
                  first published in July 2026, and Developer – Professional has since been added (its guide is
                  effective November 2026), giving
                  the Developer and Architect tracks two levels each. In October 2026 Anthropic reported that
                  professionals across
                  46,000 firms had earned{" "}
                  <RefLink href="https://www.anthropic.com/news/claude-frontier-academy">more than 175,000 Claude certifications</RefLink>.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  One detail matters if you work at a partner firm: Anthropic's FAQ says the Associate exam does not
                  count towards Claude Partner Network eligibility. The other four do.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="domain-weights" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What do the domain weights tell you to study?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Each guide says its weights are the approximate share of scored questions drawn from each domain.
                  These are the domains of each exam, heaviest first, with what stood out to us when we read the
                  five guides side by side:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-3 text-sm sm:text-base">
                    {certifications.map((c) => (
                      <li key={c.code}>
                        • <strong>{c.name.replace("Claude Certified ", "")} ({c.code}):</strong> {c.covers}.{" "}
                        <span className="text-muted-foreground">{c.note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If you studied from older prep material, re-plan your revision on these weights; three of the
                  five exams moved to new guides on December 7, and the Architect – Foundations guide was also
                  revised in December, as the section after next explains.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="exam-format" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is the exam format, and how long is a certification valid?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The five exams share most of their format. These points are from Anthropic's certification FAQ,
                  Pearson VUE and the exam guides:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Length:</strong> 120 minutes to answer scenario-based multiple-choice questions; four of the guides say each question states how many answers to select. Anthropic says to plan about 135 minutes of seat time, including check-in and a short survey.</li>
                    <li>• <strong>Questions:</strong> 70 on four of the exams, of which 60 are scored and 10 are unscored. The guides say the unscored questions are not identified and do not affect your score. Architect – Foundations has 60 questions.</li>
                    <li>• <strong>Pass mark:</strong> a scaled score of 720 on a 100–1,000 scale. Scaled means it is not a raw 72%; scores are equated across exam forms of slightly different difficulty.</li>
                    <li>• <strong>Closed book:</strong> no notes, documentation, translation tools or AI assistants. Online candidates get a digital whiteboard.</li>
                    <li>• <strong>Delivery:</strong> Pearson VUE, either online with OnVUE proctoring (webcam, room scan, photo ID) or at a Pearson test center, in English or Japanese.</li>
                    <li>• <strong>Results:</strong> your score shows on screen at the end. The score report gives your percentage correct per section, which tells you what to review before a retake.</li>
                    <li>• <strong>Rescheduling:</strong> test-center exams up to 48 hours before the appointment; online exams up to one hour before. Miss the window, or the appointment, and the fee is forfeited.</li>
                    <li>• <strong>Retakes:</strong> up to four attempts per exam in any rolling 12 months. Pearson VUE's policy is a 14-day wait after the first attempt, 30 days after the second, and 90 days after the third.</li>
                    <li>• <strong>Validity:</strong> 12 months from the date you earn it. Anthropic says on-time renewal is a free, non-proctored assessment; let it lapse and you retake the full exam at the full fee. The guides add that if exam content changes significantly, Anthropic may require a full retake instead of the renewal assessment. Certifications earned before June 30, 2026 under the earlier 6-month validity were extended to 12 months.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="december-7-update" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What changed on December 7, 2026?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <strong>Three exams moved to version 1.1 of their exam guides on December 7, 2026: Associate –
                  Foundations, Developer – Foundations, and Architect – Professional.</strong> Each guide is marked
                  "Effective December 7, 2026". All three now have 70 questions, of which 60 are scored, and the
                  Associate exam has six domains. If you are testing now, the version 1.1 guide is the one to
                  prepare from, whenever you booked.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  We did not compare the old guides ourselves.{" "}
                  <RefLink href="https://certmadeeasy.com/blog/claude-exam-update-december-2026/">Cert Made Easy, which read both versions</RefLink>,
                  reports that Associate, Developer – Foundations and Architect – Professional previously had 60,
                  53 and 63 questions respectively, that the Associate exam dropped a seventh domain, and that
                  Developer – Foundations moved the most: applications and integration fell from about a third of
                  the exam to 20%, while eval, testing and debugging rose from under 3% to 10%.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The other two guides are not dated December 7. The Architect – Foundations guide is version 1.2,
                  marked "Effective December 2026" with no day given, and lists 60 questions. Its change log says
                  version 1.2 updated the knowledge and skills, the in-scope topics and the item format; we did not
                  compare it with the version before it. The Developer – Professional guide is version 1.0, effective November
                  2026. One process change from November is also still current:
                  since November 12, 2026 you sign in to Pearson through the Partner Academy and pay at Pearson's
                  checkout.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="who-can-take" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Who can take an Anthropic certification exam?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Pearson VUE states plainly that "certification is open to
                  organizations in the Claude Partner Network," and you register through the{" "}
                  <strong>Anthropic Partner Academy</strong>, not through a public signup page. Anthropic's FAQ adds
                  that registration needs a partner email address on a recognized company domain, that personal
                  addresses do not work, and that candidates must be at least 18. Anthropic's{" "}
                  <RefLink href="https://www.anthropic.com/news/services-track-partner-hub">partner announcement</RefLink>{" "}
                  describes the model: getting started in the network is free, and member firms gain Partner Academy
                  access, including the certification exams. Partners on the Registered and Certified tiers pay full
                  price; Select and Preferred partners get 50% off, and the discount applies to retakes too.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Three details from the FAQ are easy to miss. Global Premier partners pay nothing for any exam
                  through December 31, 2026; from January 1, 2027 they get the same 50%. Your price is fixed when
                  you schedule: rescheduling keeps it, while cancelling and booking again means paying the price in
                  effect on the new booking day. And location matters: exams are offered only in the countries
                  Anthropic supports, and the FAQ lists 13 countries where Pearson cannot take payment, among them
                  Bangladesh, Ghana, Nigeria and Pakistan, plus sanctioned locations, with no other way to pay or register from there.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  So the realistic routes to a Claude certification are:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>You work at a partner firm</strong> (consultancies, systems integrators, and software companies that build on Claude). Ask your partner or training lead for Partner Academy access.</li>
                    <li>• <strong>Your company could become a partner.</strong> Getting started is free for firms at <RefLink href="https://claude.com/partners">claude.com/partners</RefLink>, though Anthropic's partner announcement says new applicants commit to at least 10 certified practitioners. If your team already ships Claude work for clients, this is worth raising internally.</li>
                    <li>• <strong>Neither applies.</strong> You cannot book the exam yourself today. Take the free Claude Academy courses below, build public Claude projects, and check the Pearson VUE page every few months in case eligibility opens up.</li>
                  </ul>
                </div>
              </section>

              <div id="prep-checklist-download">
                <NewsletterSignup
                  heading="Sitting an exam? Get the exam-prep checklist"
                  subtext="A two-page PDF to tick off: what to settle before you book, a four-week study plan, the online-proctoring computer and room rules, and exam day. Every rule is taken from Pearson VUE and Anthropic's own pages. Free with the weekly email."
                  bonus={CLAUDE_CERT_PREP_CHECKLIST}
                />
              </div>

              <section className="mb-6 sm:mb-8">
                <h2 id="anthropic-academy" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What are the free Anthropic Academy courses?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's free courses now live at{" "}
                  <RefLink href="https://academy.claude.com/courses">Claude Academy</RefLink> (academy.claude.com).
                  You can browse the catalog without signing in, and a free Claude account saves your progress; you
                  do not need a paid plan or a partner company. Passing a course's quizzes gives you a completion
                  badge you can share. That is useful as a signal of effort, but it is <em>not</em> a Claude
                  certification, which always means a proctored Pearson VUE exam.
                </p>
                <div className="bg-muted/50 border-l-4 border-primary p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <p className="text-sm sm:text-base leading-relaxed m-0">
                    <strong>If you took courses on the old site:</strong> Anthropic's{" "}
                    <RefLink href="https://academy.claude.com/help/faq">Claude Academy FAQ</RefLink> says
                    anthropic.skilljar.com has moved to Claude Academy, and links to its courses now lead there.
                    You can still import your history: sign in with a Claude account that uses the same email
                    address and use the import option on Your journey or in Settings. Certificates carry over as
                    completion badges with their original dates. The partner training site,
                    anthropic-partners.skilljar.com, is not affected.
                  </p>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The public catalog on December 27, 2026 is grouped like this:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Start your journey:</strong> Claude 101, Claude Code 101, Introduction to Claude Cowork, Introduction to Claude Tag, Claude Platform 101.</li>
                    <li>• <strong>Learn the products:</strong> Claude Code in action, Build an MCP server, Introduction to Model Context Protocol, Model Context Protocol: Advanced topics, Introduction to subagents, Introduction to agent skills, The AI-native SDLC playbook, Deploying Claude Enterprise with confidence.</li>
                    <li>• <strong>Build with the API:</strong> Building with the Claude API, Tool use with the Messages API, Give Claude the right context, Introduction to evals, Claude with Amazon Bedrock, Claude on Google Cloud.</li>
                    <li>• <strong>Become AI fluent:</strong> AI Fluency: Framework and foundations, AI capabilities and limitations, Building effective human-agent teams (beta), AI Fluency for Scientists (beta), plus AI Fluency versions for builders, creative work, educators, pK–12 educators, facilitators, nonprofits, small businesses and students, among others.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Three of these were not in the catalog on November 26, 2026: Build an MCP server, Give Claude the
                  right context, and AI Fluency for Scientists (beta). Our November list also missed Deploying Claude
                  Enterprise with confidence, which was already there. The first two line up with the tools and MCP domain and the prompt and context
                  engineering domain of the Developer – Foundations exam. Note that badges come from passing quizzes: the catalog
                  shows no quiz for Introduction to subagents, Introduction to agent skills, The AI-native SDLC
                  playbook or AI Fluency for Scientists (beta), and the Academy FAQ says courses without a quiz do not award a badge.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If you are an engineer, skip the audience-specific AI Fluency variants and go straight to the
                  product and API tracks. They cover the same products the Developer and Architect exams test, and
                  they are the closest thing to official exam prep that is open to everyone. Partner firms also get
                  exam-specific prep courses inside the Partner Academy.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="course-to-exam" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which Anthropic Academy courses prepare you for which exam?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's Partner Academy lists{" "}
                  <RefLink href="https://anthropic-partners.skilljar.com/page/claude-certification-exam-prep-courses">exam-prep courses for each exam</RefLink>,
                  but they sit behind partner sign-in. It publishes no mapping from the free Claude Academy courses to
                  the exams. This one is ours, built by matching the domains in each exam guide to the course catalog:
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Exam</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Free courses to take first</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {coursePaths.map((p) => (
                            <TableRow key={p.exam}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{p.exam}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{p.courses}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Courses alone will not get you through the Developer or Architect exams. They are scenario-based and
                  reward people who have actually shipped: designed a tool interface, debugged an agent loop, decided
                  what goes in the context window. Pair every course with a small project. If you need ideas for what
                  to build, the projects in our{" "}
                  <Link to="/ai-engineering-roadmap" className="text-primary hover:underline">AI engineer roadmap</Link>{" "}
                  and the agent concepts in{" "}
                  <Link to="/blog/what-is-mcp" className="text-primary hover:underline">What is MCP?</Link> cover
                  several of the exam domains.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="which-first" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which Anthropic certification should you take first?</h2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>You use Claude every day but do not code</strong> (analyst, PM, consultant, operations): Associate – Foundations (CCAO-F). It tests judgment about outputs, workflows, and governance, not programming.</li>
                    <li>• <strong>You are a software engineer adding Claude to products:</strong> Developer – Foundations (CCDV-F). The exam guide describes the typical candidate as having one to five years of software engineering experience and at least six months of hands-on work with Claude.</li>
                    <li>• <strong>You already run Claude systems in production:</strong> Developer – Professional (CCDV-P). Its guide covers reliability, observability, incident response, evaluation, cost and latency, security, and fleets of coding agents.</li>
                    <li>• <strong>You design agent systems</strong> with tools, MCP servers, subagents, and Claude Code: Architect – Foundations (CCAR-F). This is the oldest of the five exams, and its guide describes the candidate as typically having six months or more of practical experience building with the Claude API, the Agent SDK, Claude Code and MCP.</li>
                    <li>• <strong>You lead Claude delivery for clients or a platform team:</strong> Architect – Professional (CCAR-P). Its guide describes candidates as typically having three or more years in systems architecture or platform engineering, and it adds governance, stakeholder and lifecycle domains the Foundations exam does not test.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  You do not have to climb in order. Anthropic's FAQ confirms there is no formal prerequisite, so
                  you can take Architect – Professional without holding Foundations, and Foundations does not
                  convert or upgrade to Professional automatically. The guides name each Foundations exam as recommended, but not required,
                  preparation for the Professional exam on the same track.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="exam-prep-checklist" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What should you check before a Claude certification exam?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  An exam fee can be forfeited over logistics alone: a name that does not match the ID, a setup
                  that fails the online-proctoring rules, a missed reschedule window. This is the short version of
                  the checklist. Each rule comes from{" "}
                  <RefLink href="https://www.pearsonvue.com/us/en/anthropic/onvue.html">Pearson VUE's online-testing requirements for Anthropic</RefLink>{" "}
                  or Anthropic's certification FAQ.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">When</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">What to do</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {prepChecklist.map((c) => (
                            <TableRow key={c.when}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{c.when}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{c.items}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The{" "}
                  <a href="#prep-checklist-download" className="text-primary hover:underline">two-page PDF version</a>{" "}
                  has tick boxes, the full computer and room rules, and a four-week study plan. If you would rather
                  talk through which exam fits your role and how to prepare around a full-time job, book a 1:1
                  session.
                </p>
                <TopmateCTA placement="certification" />
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="frontier-academy" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is the Claude Frontier Academy?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The{" "}
                  <RefLink href="https://www.anthropic.com/news/claude-frontier-academy">Claude Frontier Academy</RefLink>,
                  announced on October 2, 2026, is not a certification you can sign up for. It is a nomination-only
                  program, backed by $100 million, that trains what Anthropic calls Frontier Deployed Engineers to
                  the same standard as its own engineers. Organizations nominate hands-on engineers and ask their
                  Anthropic account team or Partner Account Manager whether they are eligible. Engineers complete a
                  multi-day in-person program and a graded practical to earn the <strong>Claude Resident
                  Engineer</strong> badge, then lead a real Claude project at their own company in a 12-week
                  residency. Those who pass a second assessment at the end earn the <strong>Claude Frontier Deployed
                  Engineer</strong> badge; Anthropic expects the first of those in early 2027, and aims to train
                  10,000 engineers by the end of 2027.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If that role sounds interesting, our guide to the{" "}
                  <Link to="/blog/forward-deployed-ai-engineer" className="text-primary hover:underline">forward-deployed AI engineer</Link>{" "}
                  role explains what the job involves and how to move into it.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="worth-it" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Are Anthropic certifications worth it for an AI engineering career?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  It depends on where you work. Inside a Claude partner firm it matters: Anthropic's FAQ says
                  certification counts toward a firm's standing in the Claude Partner Network, so your employer has
                  a reason to want you certified. Outside that world, it is a useful but secondary signal. Our view
                  is that a portfolio of shipped LLM systems still counts for more than any vendor exam; see our
                  guides to{" "}
                  <Link to="/blog/ai-engineer-salary" className="text-primary hover:underline">what AI engineers are paid for</Link>{" "}
                  and{" "}
                  <Link to="/blog/ai-engineer-skills" className="text-primary hover:underline">which AI engineer skills employers ask for</Link>.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Worth it:</strong> you are at or near a partner firm, you build on Claude professionally, and the $99–$175 fee is covered or small for you.</li>
                    <li>• <strong>Do the free courses instead:</strong> you are early in your career, you are switching into AI engineering, or no partner firm is in reach. The courses cover much of the same ground; spend the time on projects. Our{" "}
                      <Link to="/blog/how-to-become-an-ai-engineer" className="text-primary hover:underline">how to become an AI engineer</Link>{" "}
                      guide shows the order to learn things in.</li>
                    <li>• <strong>Remember the renewal:</strong> a 12-month validity means the certification needs attention every year. On-time renewal is a free assessment; a lapsed one means the full exam at the full fee.</li>
                  </ul>
                </div>
              </section>

              <ExploreWithAI path="/blog/anthropic-certifications" variant="questions" />

              <section className="mb-6 sm:mb-8">
                <h2 id="faq" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Frequently Asked Questions</h2>
                {faqs.map((f) => (
                  <div key={f.q} className="mb-4">
                    <h3 className="text-lg sm:text-xl font-semibold mb-1">{f.q}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">{f.a}</p>
                  </div>
                ))}
                <TopmateCTA placement="certification" />
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="references" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">References</h2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <RefLink href="https://www.pearsonvue.com/us/en/anthropic.html">Pearson VUE — Claude Certification Program (names, codes, eligibility, scheduling, retake policy; last updated December 10, 2026)</RefLink></li>
                  <li>• <RefLink href="https://www.pearsonvue.com/us/en/anthropic/onvue.html">Pearson VUE — online testing requirements for Anthropic exams (computer, room, ID, check-in)</RefLink></li>
                  <li>• <RefLink href="https://anthropic-partners.skilljar.com/page/faq-certifications">Anthropic Partner Academy — certification FAQ (prices, discounts, eligibility, countries, format, scoring, validity)</RefLink></li>
                  <li>• <RefLink href="https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161305/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf">Anthropic — Claude Certified Associate – Foundations exam guide, version 1.1 (PDF)</RefLink></li>
                  <li>• <RefLink href="https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161303/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf">Anthropic — Claude Certified Developer – Foundations exam guide, version 1.1 (PDF)</RefLink></li>
                  <li>• <RefLink href="https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161300/Claude_Certified_Developer-Professional_Exam_Guide.pdf">Anthropic — Claude Certified Developer – Professional exam guide, version 1.0 (PDF)</RefLink></li>
                  <li>• <RefLink href="https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161298/Claude_Certified_Architect_-_Foundations_Exam_Guide_v1.2.pdf">Anthropic — Claude Certified Architect – Foundations exam guide, version 1.2 (PDF)</RefLink></li>
                  <li>• <RefLink href="https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1798161304/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf">Anthropic — Claude Certified Architect – Professional exam guide, version 1.1 (PDF)</RefLink></li>
                  <li>• <RefLink href="https://www.anthropic.com/news/claude-partner-network">Anthropic — Claude Partner Network launch and the first Claude certification (March 12, 2026)</RefLink></li>
                  <li>• <RefLink href="https://www.anthropic.com/news/services-track-partner-hub">Anthropic — Claude Partner Network Services Track and Partner Hub (June 3, 2026)</RefLink></li>
                  <li>• <RefLink href="https://www.anthropic.com/news/claude-frontier-academy">Anthropic — Claude Frontier Academy (October 2, 2026)</RefLink></li>
                  <li>• <RefLink href="https://academy.claude.com/courses">Claude Academy — free course catalog</RefLink></li>
                  <li>• <RefLink href="https://academy.claude.com/help/faq">Claude Academy — FAQ (free access, completion badges, the move from Skilljar)</RefLink></li>
                  <li>• <RefLink href="https://claude.com/partners">Claude Partner Network — official page</RefLink></li>
                  <li>• <RefLink href="https://certmadeeasy.com/blog/claude-exam-update-december-2026/">Cert Made Easy — what the December 2026 exam guides changed (old and new guides compared)</RefLink></li>
                </ul>
                <p className="text-muted-foreground leading-relaxed mt-4 text-sm sm:text-base">
                  <em>Every source was re-read on December 27, 2026. Audiences, question counts and domain weights
                  are from Anthropic's exam guides. The figures for the exams before December 7 are as reported by
                  Cert Made Easy. The exam guide links point to the PDF files as they were on that day; if one
                  stops working, the current guide is on each certification's page in the Partner Academy. Check
                  the guide and Pearson VUE before you book.</em>
                </p>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/anthropic-certifications" />
      <Footer />
    </div>
  );
};

export default AnthropicCertificationsPost;

import { FileDown, Code, Brain, Settings, Database, Target, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "@/components/SiteLink";
import ExploreWithAI from "@/components/ExploreWithAI";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import TopmateCTA from "@/components/TopmateCTA";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import { affiliateUrl } from "@/config/affiliates";

const PDF = "/downloads/ai-roadmap.pdf";

const phases = [
  {
    phase: "Phase 1 · Foundation",
    duration: "2–4 months",
    title: "Programming & Math Fundamentals",
    project: "A command-line tool or small API in Python with tests, kept in Git, that loads a dataset and reports summary statistics.",
    ready: "You can write and test a few hundred lines of Python without a tutorial open, and explain what a matrix multiplication and a derivative are doing in plain words.",
    icon: Code,
    summary:
      "Every AI engineer stands on solid software and math foundations. Get fluent in Python and comfortable with the math that makes models tick before touching a neural network.",
    items: [
      "Python proficiency and software-engineering best practices",
      "Statistics, linear algebra, and calculus fundamentals",
      "Data structures, algorithms, and basic system design",
      "Version control (Git) and collaborative development",
    ],
    resources: [
      { text: "Python Docs", url: "https://docs.python.org/3/tutorial/" },
      { text: "Real Python", url: "https://realpython.com/" },
      { text: "3Blue1Brown (Math)", url: "https://www.3blue1brown.com/" },
      { text: "Khan Academy Statistics", url: "https://www.khanacademy.org/math/statistics-probability" },
    ],
  },
  {
    phase: "Phase 2 · Core AI",
    duration: "3–6 months",
    title: "Machine Learning & Deep Learning",
    project: "Train a classical model and a small neural network on the same public dataset, compare them on a held-out test set, and write up why one won.",
    ready: "You can pick an evaluation metric for a problem and defend it, and you can tell overfitting from underfitting by reading a training curve.",
    icon: Brain,
    summary:
      "Learn how models actually learn. Work through classical ML first, then deep learning, always pairing theory with hands-on training so the intuition sticks.",
    items: [
      "ML algorithms, model selection, and evaluation metrics",
      "Neural networks and a framework (PyTorch or TensorFlow)",
      "Computer vision, NLP, and other domain applications",
      "Model training, validation, and hyperparameter tuning",
    ],
    resources: [
      { text: "Coursera ML (Andrew Ng)", url: "https://www.coursera.org/learn/machine-learning" },
      { text: "Deep Learning Specialization", url: "https://www.coursera.org/specializations/deep-learning" },
      { text: "fast.ai Course", url: "https://course.fast.ai/" },
      { text: "PyTorch Tutorials", url: "https://docs.pytorch.org/tutorials/" },
    ],
  },
  {
    phase: "Phase 3 · Engineering",
    duration: "3–5 months",
    title: "MLOps & Production Systems",
    project: "Take the Phase 2 model and serve it: an API in a container, deployed to a cloud service, with request logging and one automated test that runs on every commit.",
    ready: "Someone else can call your model over the network, and you would know within an hour if its inputs or its quality changed.",
    icon: Settings,
    summary:
      "The gap between a notebook and a product is engineering. This is where most aspiring AI engineers stall — and where the real jobs are. Learn to ship, monitor, and maintain models in production.",
    items: [
      "Model versioning, experiment tracking, and reproducibility",
      "CI/CD for ML, automated testing, and monitoring",
      "Cloud platforms (AWS/GCP/Azure) and containerization",
      "Model serving, API design, and performance optimization",
    ],
    resources: [
      { text: "Google MLOps Guide", url: "https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning" },
      { text: "Full Stack Deep Learning", url: "https://fullstackdeeplearning.com/" },
      { text: "Docker Curriculum", url: "https://docker-curriculum.com/" },
    ],
  },
  {
    phase: "Phase 4 · Data",
    duration: "2–4 months",
    title: "Data Engineering & Infrastructure",
    project: "A scheduled pipeline that pulls from a real source, validates the data, and writes a clean table your Phase 3 service reads from.",
    ready: "You can re-run yesterday's pipeline without creating duplicates, and a bad upstream file gets rejected instead of reaching the model.",
    icon: Database,
    summary:
      "Models are only as good as their data. Learn to build reliable pipelines and feature stores so your systems are fed clean, well-governed data at scale.",
    items: [
      "Data pipelines, ETL, and data-quality checks",
      "Database design, warehousing, and streaming systems",
      "Feature engineering, preprocessing, and validation",
      "Privacy, security, and compliance considerations",
    ],
    resources: [
      { text: "Data Engineering Zoomcamp", url: "https://github.com/DataTalksClub/data-engineering-zoomcamp" },
      { text: "GCP Data Engineer Path", url: "https://cloud.google.com/learn/certification/data-engineer" },
      { text: "dbt Docs", url: "https://docs.getdbt.com/docs/introduction" },
    ],
  },
  {
    phase: "Phase 5 · Specialization",
    duration: "Ongoing",
    title: "Choose Your Focus Area",
    project: "For the LLM track: a retrieval-augmented question-answering app over your own documents, with a small evaluation set and a written note on where it fails.",
    ready: "You have one project in your focus area that a stranger can run from the README, with measured results instead of screenshots.",
    icon: Target,
    summary:
      "Generalists get hired; specialists get promoted. Pick a lane — LLMs and agents are the hottest right now — and go deep enough to build non-trivial systems in it.",
    items: [
      "LLMs and agents (prompt engineering, fine-tuning, RAG)",
      "Computer vision (detection, segmentation, generation)",
      "Robotics and autonomous-systems integration",
      "AI product management and business applications",
    ],
    resources: [
      { text: "Hugging Face Course", url: "https://huggingface.co/learn/llm-course/chapter1/1" },
      { text: "OpenAI Cookbook", url: "https://developers.openai.com/cookbook" },
      { text: "Stanford CS231n", url: "https://cs231n.stanford.edu/" },
    ],
  },
  {
    phase: "Phase 6 · Leadership",
    duration: "Ongoing",
    title: "Team & Communication Skills",
    project: "A one-page design document for one of your projects: the problem, the options you rejected, the risks, and how you would know it is working.",
    ready: "You can explain a trade-off you made to a non-engineer in two minutes, and review someone else's pull request usefully.",
    icon: Users,
    summary:
      "Senior AI engineering is as much about judgment and communication as code. Learn to align stakeholders, mentor others, and build AI responsibly.",
    items: [
      "Technical communication and stakeholder management",
      "Code review, mentoring, and knowledge sharing",
      "Project planning, risk assessment, and timelines",
      "Ethics, bias detection, and responsible-AI practices",
    ],
    resources: [
      { text: "re:Work by Google", url: "https://rework.withgoogle.com/intl/en/" },
      { text: "Ethics of AI (University of Helsinki)", url: "https://ethics-of-ai.mooc.fi/" },
    ],
  },
];

const faqs = [
  {
    q: "How long does it take to become an AI engineer?",
    a: "For someone starting from basic programming, a focused path through this roadmap typically takes 12–18 months to reach a hireable level, and longer to reach senior. The Foundation and Core AI phases are the heaviest; Engineering and Specialization are where you become employable.",
  },
  {
    q: "Is there a free AI engineering roadmap PDF?",
    a: "Yes. You can download the full AI engineering roadmap as a free PDF from this page — no signup required. It summarizes all six phases and the recommended resources so you can follow along offline.",
  },
  {
    q: "Do I need a degree to become an AI engineer?",
    a: "No. A degree helps but is not required. What matters is demonstrable skill: shipped projects, a portfolio, and the ability to take a model to production. This roadmap is built around building things, not collecting credentials.",
  },
  {
    q: "What should I specialize in for 2026?",
    a: "LLMs and agentic systems have the strongest demand right now, followed by applied computer vision. Whichever you pick, go deep enough to build and deploy non-trivial systems — depth beats breadth for getting hired.",
  },
  {
    q: "How much do AI engineers make?",
    a: "In the US in 2026, AI engineers earn roughly $100K–$250K, with a Glassdoor average around $144K and big-tech total compensation well above that (often $250K+). See our full 2026 AI engineer salary breakdown by level, company, and city for the details.",
  },
];

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "AI Engineering Roadmap",
  description:
    "A step-by-step roadmap to become an AI engineer, from programming and math fundamentals through machine learning, MLOps, data engineering, specialization, and leadership.",
  totalTime: "P18M",
  step: phases.map((p, i) => ({
    "@type": "HowToStep",
    position: i + 1,
    name: p.title,
    text: p.summary,
  })),
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const RoadmapPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-4xl mx-auto">
          <header className="mb-10">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 leading-tight">
              AI Engineer Roadmap 2026: The Complete AI Engineering Roadmap, Step by Step (Free PDF)
            </h1>
            <p className="text-sm text-muted-foreground mb-4">
              Updated <time dateTime="2026-12-01">Dec 1, 2026</time>
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              This AI engineer roadmap (also called the AI engineering roadmap) takes you from Python and math fundamentals through
              machine learning, MLOps, data engineering, and specializing in LLMs and agents. Six phases, curated
              resources, and a free downloadable PDF. Built by practitioners, not theorists.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-auto min-h-11 whitespace-normal text-center sm:h-11 sm:whitespace-nowrap">
                <a href={PDF} download="ai-engineering-roadmap.pdf">
                  <FileDown className="mr-2 h-5 w-5" />
                  Download the free roadmap PDF
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-auto min-h-11 whitespace-normal text-center sm:h-11 sm:whitespace-nowrap">
                <Link to="/blogs">Read the latest AI engineering articles</Link>
              </Button>
            </div>
          </header>

          {/* TL;DR — short, self-contained direct answer */}
          <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-10 border-l-4 border-primary" aria-label="TL;DR">
            <p className="text-sm sm:text-base leading-relaxed">
              <strong>TL;DR — the AI engineer roadmap for 2026 in six phases:</strong> (1) programming &amp; math
              fundamentals, 2–4 months; (2) machine learning &amp; deep learning, 3–6 months; (3) MLOps &amp; production
              systems, 3–5 months — the phase most people skip and the one that gets you hired; (4) data engineering
              &amp; infrastructure, 2–4 months; then (5) specialize — LLMs, RAG, and agents are the highest-demand
              focus — and (6) grow team and communication skills. From basic programming, expect roughly 12–18 months
              to a hireable level. This AI roadmap is also available as a free PDF.
            </p>
          </div>

          <ExploreWithAI path="/ai-engineering-roadmap" variant="strip" />

          <NewsletterSignup
            compact
            heading="Get the weekly email for AI engineers"
            subtext="One practical email a week: what to learn next, interview prep and tools worth your time. Unsubscribe anytime."
          />

          <section className="mb-10">
            <h2 id="how-to-become" className="text-2xl font-bold mb-3">How do you become an AI engineer?</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">
              In short: <strong>learn Python and the math fundamentals, get hands-on with machine learning and deep
              learning, then — the step most people skip — build and ship real projects to production</strong> (MLOps),
              and specialize in a high-demand area like LLMs and agents. You do not need a formal degree; a portfolio of
              shipped work is what actually gets you hired. The six phases below are that path in order, and you can grab
              the whole thing as a <a href={PDF} download="ai-engineering-roadmap.pdf" className="text-primary hover:underline">free AI engineer roadmap PDF</a>.
              Curious what it pays? See our{" "}
              <Link to="/blog/ai-engineer-salary" className="text-primary hover:underline">2026 AI engineer salary breakdown</Link>.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-3">How to use this roadmap</h2>
            <p className="text-muted-foreground leading-relaxed">
              Work the phases roughly in order, but treat them as overlapping, not strictly sequential — you will
              revisit fundamentals as you specialize. The single biggest differentiator between people who stall and
              people who get hired is <strong>Phase 3 (MLOps &amp; Production)</strong>: the ability to take a model out
              of a notebook and into a running product. Don't skip it.
            </p>
          </section>

          <section className="mb-10">
            <h2 id="at-a-glance" className="text-2xl font-bold mb-3">The AI engineer roadmap at a glance</h2>
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="p-3 font-semibold">Phase</th>
                    <th className="p-3 font-semibold">What you learn</th>
                    <th className="p-3 font-semibold">Time</th>
                    <th className="p-3 font-semibold">Proof you finished</th>
                  </tr>
                </thead>
                <tbody>
                  {phases.map((p) => (
                    <tr key={p.phase} className="border-t border-border align-top">
                      <td className="p-3 whitespace-nowrap">{p.phase.split(" · ")[0]}</td>
                      <td className="p-3">{p.title}</td>
                      <td className="p-3 whitespace-nowrap">{p.duration}</td>
                      <td className="p-3 text-muted-foreground">{p.project}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground mt-3">
              The time ranges are planning estimates, not measurements. Your starting point changes them more than
              anything else.
            </p>
          </section>

          <section className="mb-10">
            <h2 id="where-to-start" className="text-2xl font-bold mb-3">Where to start, by background</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Few people need all six phases from the top. Start where your gap is.
            </p>
            <ul className="space-y-3 text-muted-foreground">
              <li>
                <strong className="text-foreground">Software engineer.</strong> Skim Phase 1 for the math only. Spend
                your time on Phase 2, then go straight to Phase 5: your production habits already cover much of
                Phase 3, and LLM application work rewards them. See{" "}
                <Link to="/blog/how-to-become-an-ai-engineer" className="text-primary hover:underline">how to become an AI engineer</Link>{" "}
                for the transition in detail.
              </li>
              <li>
                <strong className="text-foreground">Data scientist or analyst.</strong> You have Phase 2. Your gap is
                Phases 3 and 4: serving a model, testing it, and feeding it data on a schedule. Do the Phase 3
                milestone project before anything else.
              </li>
              <li>
                <strong className="text-foreground">Student or career changer.</strong> Do the phases in order and do
                not skip the milestone projects. They become the portfolio that an{" "}
                <Link to="/blog/ai-engineer-resume" className="text-primary hover:underline">AI engineer resume</Link>{" "}
                is built from.
              </li>
              <li>
                <strong className="text-foreground">Already shipping LLM features.</strong> Use Phases 3 to 5 as a
                checklist of gaps: evaluation, monitoring and data quality are the usual ones. The{" "}
                <Link to="/blog/ai-engineer-skills" className="text-primary hover:underline">AI engineer skills</Link>{" "}
                guide lists what employers ask for.
              </li>
            </ul>
          </section>

          <div className="space-y-6">
            {phases.map((p) => {
              const Icon = p.icon;
              return (
                <Card key={p.phase} className="p-6 bg-gradient-card border-border">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-lg bg-gradient-to-r from-purple-600 to-purple-800 flex items-center justify-center flex-shrink-0">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold uppercase tracking-wide text-primary">{p.phase}</span>
                        <span className="text-xs text-muted-foreground">{p.duration}</span>
                      </div>
                      <h2 className="text-xl font-bold mb-2">{p.title}</h2>
                      <p className="text-muted-foreground leading-relaxed mb-3">{p.summary}</p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground mb-3">
                        {p.items.map((it) => (
                          <li key={it}>{it}</li>
                        ))}
                      </ul>
                      <div className="bg-muted/50 rounded-lg p-4 mb-3 space-y-2 text-sm">
                        <p>
                          <strong className="text-foreground">Milestone project:</strong>{" "}
                          <span className="text-muted-foreground">{p.project}</span>
                        </p>
                        <p>
                          <strong className="text-foreground">Move on when:</strong>{" "}
                          <span className="text-muted-foreground">{p.ready}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {p.resources.map((r) => {
                          const { href, sponsored } = affiliateUrl(r.url);
                          return (
                            <a
                              key={r.url}
                              href={href}
                              target="_blank"
                              rel={sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
                              className="text-primary hover:underline"
                            >
                              {r.text}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <AffiliateDisclosure className="max-w-3xl mx-auto" />

          <TopmateCTA placement="roadmap-page" />

          <section className="my-10 rounded-xl border border-border bg-muted/40 p-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Get the full roadmap as a PDF</h2>
            <p className="text-muted-foreground mb-4">
              Prefer to follow along offline? Download the complete AI engineering roadmap — all six phases and
              resources — as a free PDF.
            </p>
            <Button asChild size="lg" className="h-auto min-h-11 whitespace-normal text-center sm:h-11 sm:whitespace-nowrap">
              <a href={PDF} download="ai-engineering-roadmap.pdf">
                <FileDown className="mr-2 h-5 w-5" />
                Download the roadmap PDF
              </a>
            </Button>
          </section>

          <NewsletterSignup
            heading="Want the roadmap sent to you — plus what's next?"
            subtext="Join the AI engineering newsletter for practical breakdowns on agents, LLMs, and breaking into the field. Subscribe and we'll email you the roadmap PDF too."
          />

          <section className="mb-10">
            <h2 id="free-ai-courses" className="text-2xl font-bold mb-4">Best free resources to learn AI engineering</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You don't need a paid course to follow this roadmap. These free courses map onto its phases:
            </p>
            <ul className="space-y-2 text-muted-foreground mb-4">
              <li>• <a href="https://developers.google.com/machine-learning/crash-course" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Machine Learning Crash Course</a> — ML fundamentals for beginners (Core AI phase)</li>
              <li>• <a href="https://course.fast.ai/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">fast.ai Practical Deep Learning for Coders</a> — hands-on deep learning, code first</li>
              <li>• <a href="https://huggingface.co/learn" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Hugging Face Learn</a> — free LLM and AI agents courses</li>
              <li>• <a href="https://www.deeplearning.ai/short-courses/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">DeepLearning.AI short courses</a> — one-to-two-hour courses on RAG, agents, and evaluation</li>
              <li>• <a href="https://anthropic.skilljar.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Anthropic Academy</a> — free Claude API, MCP, and Claude Code courses with certificates of completion (see our <Link to="/blog/anthropic-certifications" className="text-primary hover:underline">guide to Anthropic certifications</Link>)</li>
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-4">Where to go next</h2>
            <p className="text-muted-foreground leading-relaxed">
              Once you reach the specialization phase, our articles go deep on the highest-demand tracks: running{" "}
              <Link to="/blog/ollama-mac-local-ai-2025" className="text-primary hover:underline">
                local LLMs on your own machine
              </Link>
              , understanding{" "}
              <Link to="/blog/what-makes-llms-agentic" className="text-primary hover:underline">
                what makes an LLM agentic
              </Link>
              , and the{" "}
              <Link to="/blog/open-source-ai-agent-frameworks" className="text-primary hover:underline">
                open-source agent frameworks
              </Link>{" "}
              engineers are building on today.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-4">
              When you reach the job search, see{" "}
              <Link to="/blog/ai-engineer-interview-questions" className="text-primary hover:underline">
                AI engineer interview questions
              </Link>{" "}
              for what gets asked at each level, and{" "}
              <Link to="/blog/ai-engineer-salary" className="text-primary hover:underline">
                AI engineer salary
              </Link>{" "}
              for what the role pays.
            </p>
          </section>

          <ExploreWithAI path="/ai-engineering-roadmap" variant="questions" />

          <section className="mb-6">
            <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
            <div className="space-y-5">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="text-lg font-semibold mb-1">{f.q}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RoadmapPage;

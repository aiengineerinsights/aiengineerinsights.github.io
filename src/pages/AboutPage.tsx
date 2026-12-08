import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import AuthorAvatar from "@/components/AuthorAvatar";
import { Link } from "@/components/SiteLink";
import { topmateUrl } from "@/config/topmate";

const CONTACT = "aiengineerinsights@gmail.com";
const REPO = "https://github.com/aiengineerinsights/aiengineerinsights.github.io";

const linkClass = "text-primary hover:underline";

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">About AI Engineer Insights</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-10">
            AI Engineer Insights is an independent site of practical guides on AI engineering: getting hired as an AI
            engineer, building and running agents, retrieval (RAG), and the architecture of LLM systems. It is written
            for people who do this work or are moving into it.
          </p>

          <section className="mb-10">
            <h2 className="text-xl sm:text-2xl font-bold mb-4">Who writes it</h2>
            <div className="rounded-xl border border-border bg-gradient-card p-6 flex flex-col sm:flex-row gap-5 items-start">
              <AuthorAvatar size="lg" />
              <div className="min-w-0">
                <p className="text-lg font-semibold">Poorna Prudhvi Gurram</p>
                <p className="text-muted-foreground mb-3">AI Engineering Lead · Hyderabad, India</p>
                <p className="text-muted-foreground leading-relaxed mb-3">
                  Poorna has spent a decade building applied AI and ML systems: NLP, LLM applications and agents, from
                  data pipelines and model training through to production. He writes and edits the guides on this site.
                </p>
                <p className="text-sm flex flex-wrap gap-x-4 gap-y-1">
                  <a href="https://www.linkedin.com/in/poornagurram" target="_blank" rel="noopener noreferrer" className={linkClass}>
                    LinkedIn
                  </a>
                  <a href="https://github.com/poornagurram" target="_blank" rel="noopener noreferrer" className={linkClass}>
                    GitHub
                  </a>
                  <Link to="/authors" className={linkClass}>
                    Full author profiles
                  </Link>
                </p>
              </div>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-xl sm:text-2xl font-bold mb-3">How the guides are made</h2>
            <ul className="text-muted-foreground leading-relaxed list-disc pl-5 space-y-2">
              <li>Facts are checked against the original source on the day a guide is written, and the source is linked.</li>
              <li>
                Where a guide reports a number of our own, the script and raw results are published in the{" "}
                <a href={REPO} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  site's public repository
                </a>
                , so you can rerun the test.
              </li>
              <li>Figures that cannot be traced to a study are left out, or the guide says so.</li>
            </ul>
            <p className="mt-3">
              <Link to="/editorial-policy" className={linkClass}>
                Read the full policy on fact-checking, AI tools and corrections
              </Link>
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-xl sm:text-2xl font-bold mb-3">How the site earns money</h2>
            <ul className="text-muted-foreground leading-relaxed list-disc pl-5 space-y-2">
              <li>
                <strong>Paid 1:1 calls.</strong> Poorna offers mentoring and interview preparation sessions through{" "}
                <a href={topmateUrl("about-page")} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Topmate
                </a>
                .
              </li>
              <li>
                <strong>Affiliate links.</strong> A few pages link to products and services through affiliate links. Those
                pages carry a notice, and a purchase costs you nothing extra.
              </li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-3">
              The site shows no advertising today. The guides, the roadmap PDF, the tools and the weekly newsletter are
              free.
            </p>
          </section>

          <section id="contact" className="mb-4 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-bold mb-3">Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              Found a mistake, have a question, or want to suggest a topic? Email{" "}
              <a href={`mailto:${CONTACT}`} className={linkClass}>
                {CONTACT}
              </a>
              . Corrections are welcome and are handled as described in the{" "}
              <Link to="/editorial-policy" className={linkClass}>
                editorial policy
              </Link>
              . The site's code and content history are public on{" "}
              <a href={REPO} target="_blank" rel="noopener noreferrer" className={linkClass}>
                GitHub
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;

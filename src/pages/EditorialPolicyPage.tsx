import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Link } from "@/components/SiteLink";

const UPDATED = "December 8, 2026";
const CONTACT = "aiengineerinsights@gmail.com";
const REPO = "https://github.com/aiengineerinsights/aiengineerinsights.github.io";

const linkClass = "text-primary hover:underline";

const EditorialPolicyPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">How We Check Facts</h1>
          <p className="text-sm text-muted-foreground mb-8">Editorial policy. Last updated: {UPDATED}</p>

          <article className="space-y-8 text-muted-foreground leading-relaxed">
            <section>
              <p>
                This page sets out the rules the guides on AI Engineer Insights are written to. If you find a guide that
                breaks one of them, tell us and we will fix it.
              </p>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Sources</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  Every factual claim is checked against a primary source on the day it is written: the vendor's own
                  documentation or pricing page, the paper, the standard, or the company's announcement.
                </li>
                <li>Sources are linked in the text or listed at the end of the guide, with the date we read them where it matters.</li>
                <li>We do not invent statistics, quotes, prices, dates, people or interview questions.</li>
                <li>
                  A figure that is repeated across blogs but has no study behind it is left out. If it is too widely
                  quoted to ignore, the guide says it could not be traced.
                </li>
                <li>
                  An incident is reported with specific figures only when two independent sources support it. Otherwise
                  it is described without them.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Our own tests and numbers</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>Guides include first-hand evidence where we have it: a test we ran, a measurement, or the author's own account.</li>
                <li>
                  When a guide reports a measurement of ours, the script and the raw results are published in the{" "}
                  <a href={REPO} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    site's public repository
                  </a>
                  , and the guide states the hardware, versions and limits of the test.
                </li>
                <li>Estimates are labelled as estimates, and a result we could not explain is reported as unexplained.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Use of AI tools</h2>
              <p>
                We use AI tools for research, drafting, code and diagrams. The rules on this page apply to that work in
                the same way: claims are checked against primary sources, and nothing is published on the strength of a
                model's memory alone. The named author is responsible for what appears under their name.
              </p>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Updates and corrections</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>Prices, model names and product details change. Guides that depend on them are revisited, and an updated guide carries the date of the update.</li>
                <li>
                  To report an error, email{" "}
                  <a href={`mailto:${CONTACT}`} className={linkClass}>
                    {CONTACT}
                  </a>{" "}
                  with the page and the source that shows the mistake. We correct confirmed errors and update the date
                  on the guide.
                </li>
                <li>
                  Every change to every page is recorded in the{" "}
                  <a href={`${REPO}/commits/main`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    public change history
                  </a>
                  .
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl sm:text-2xl font-bold mb-2 text-foreground">Independence and money</h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>Pages with affiliate links carry a notice. An affiliate link does not change what we recommend.</li>
                <li>
                  How the site earns money is listed on the <Link to="/about" className={linkClass}>About page</Link>.
                </li>
              </ul>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EditorialPolicyPage;

import { ArrowRight, Github, Linkedin, Video } from "lucide-react";
import { Link } from "@/components/SiteLink";
import AuthorAvatar from "@/components/AuthorAvatar";
import { topmateUrl } from "@/config/topmate";

// Who writes the site and how the content is checked. Sits directly under the
// hero so a first-time visitor sees a named person and the checking rules
// before being asked for anything.
const checks = [
  {
    title: "Claims are checked at the source",
    text: "Prices, limits, dates and quotes are read from the vendor's own page or the paper on the day a guide is written, and linked.",
  },
  {
    title: "Tests you can rerun",
    text: "Where a guide gives a number of our own, the script and the raw results are in the site's public repository.",
  },
  {
    title: "Figures we cannot trace are cut",
    text: "If a statistic has no study behind it, it is left out, or the guide says it could not be traced.",
  },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-16 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center">Who writes this</h2>

          <div className="rounded-xl border border-border bg-gradient-card p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
            <AuthorAvatar size="lg" />
            <div className="min-w-0">
              <p className="text-xl font-semibold">Poorna Prudhvi Gurram</p>
              <p className="text-muted-foreground mb-4">AI Engineering Lead · Hyderabad, India</p>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-5">
                I have spent a decade building applied AI and ML systems: NLP, LLM applications and agents, from data
                pipelines and model training through to production. I write these guides for engineers doing the same
                work, and for people working to get hired into it.
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a
                  href="https://www.linkedin.com/in/poornagurram"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  LinkedIn
                </a>
                <a
                  href="https://github.com/poornagurram"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  GitHub
                </a>
                <a
                  href={topmateUrl("home-about")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  Book a 1:1 call
                </a>
                <Link to="/about" className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  About the site
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {checks.map((check) => (
              <div key={check.title} className="rounded-lg border border-border p-5">
                <h3 className="text-base font-semibold mb-2">{check.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{check.text}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-sm mt-6">
            <Link to="/editorial-policy" className="text-primary hover:underline">
              How we check facts and handle corrections
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;

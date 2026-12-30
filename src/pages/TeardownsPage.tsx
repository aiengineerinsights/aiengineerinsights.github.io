import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { Link } from "@/components/SiteLink";

// Hub for the Teardown series. Each entry repeats facts already published in
// the post it links to. When a teardown is added, add it here, newest first.
const teardowns = [
  {
    number: 3,
    title: "Shadow Testing: How Anthropic Verified a Python-to-Rust Rewrite of Its API",
    link: "/blog/shadow-testing",
    date: "Dec 23, 2026",
    readTime: "12 min read",
    company: "Anthropic",
    summary:
      "Anthropic's Rust rewrite of its Messages API passed about 98% of tests while about a quarter of inputs matched on production traffic. The post covers how it compared the two versions without reading requests and let agents fix the differences.",
    myTest:
      "Two agent ports matched on 2,000 of 2,000 generated requests, and three of nine planted bugs passed every test.",
  },
  {
    number: 2,
    title: "Background Coding Agents in 2027: What Is Solved, and What Is Still Yours to Build",
    link: "/blog/background-coding-agents",
    date: "Dec 22, 2026",
    readTime: "11 min read",
    company: "GitHub, Uber, Ramp, Stripe, Spotify",
    summary:
      "GitHub says more than 40% of pull requests now start with an agent. Uber attributes more than 70% of its pull requests to agents, and Ramp 74% of its merged pull requests. The post covers what Stripe, Spotify and Ramp built first, what hosted agents now include, and where review became the bottleneck.",
    myTest:
      "An LLM judge vetoed all 14 planted changes on every call (42 of 42), and passed both real diffs that failed the checks, on all 6 calls.",
  },
  {
    number: 1,
    title: "MCP Gateway: How PayPal and Snap Put Thousands of Tools Behind One Endpoint",
    link: "/blog/mcp-gateway",
    date: "Dec 16, 2026",
    readTime: "13 min read",
    company: "PayPal, Snap",
    summary:
      "PayPal runs 3,318 tools behind one MCP gateway and Snap over 1,100. The post covers how each handles identity and access, and how PayPal's tool search works.",
    myTest:
      "140 tools from open-source servers: 67,038 prompt tokens loaded directly against 3,293 through a search gateway.",
  },
];

const TeardownsPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-16">
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                AI Engineering <span className="bg-gradient-hero bg-clip-text text-transparent">Teardowns</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Each teardown takes a system that named companies have described in public, lays out how it works, and
                adds a small test of my own with the numbers.
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              {teardowns.map((t) => (
                <Card key={t.number} className="mb-8 overflow-hidden bg-gradient-card border-border">
                  <div className="p-8">
                    <p className="text-sm font-medium text-muted-foreground mb-2">
                      Teardown No. {t.number} · {t.company} · {t.date} · {t.readTime}
                    </p>
                    <h2 className="text-2xl md:text-3xl font-bold mb-4">
                      <Link to={t.link} className="hover:text-primary transition-colors">
                        {t.title}
                      </Link>
                    </h2>
                    <p className="text-muted-foreground mb-3">{t.summary}</p>
                    <p className="mb-5">
                      <span className="font-semibold">My test: </span>
                      {t.myTest}
                    </p>
                    <Link to={t.link} className="inline-flex items-center gap-2 font-medium text-primary hover:underline">
                      Read teardown No. {t.number}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default TeardownsPage;

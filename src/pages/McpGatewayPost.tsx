import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, Calendar, BarChart3, Network, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import TableOfContents from "@/components/TableOfContents";
import McpGatewayHeroDiagram from "@/components/McpGatewayHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import ExploreWithAI from "@/components/ExploreWithAI";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const PAYPAL = "https://developer.paypal.com/community/blog/PayPal_MCP_Gateway/";
const SNAP = "https://eng.snap.com/mcp-gateway";
const UBER = "https://www.uber.com/us/en/blog/efficient-software-factory/";
const CLOUDFLARE = "https://blog.cloudflare.com/internal-ai-engineering-stack/";
const SPEC_TOOLS = "https://modelcontextprotocol.io/specification/2025-06-18/server/tools";
const DOCKER = "https://docs.docker.com/ai/mcp-catalog-and-toolkit/mcp-gateway/";
const CODE = "https://github.com/aiengineerinsights/aiengineerinsights.github.io/tree/main/scripts/benchmarks/mcp-gateway";

const scaleTable = [
  { what: "MCP servers behind the gateway", paypal: "Close to 200 active", snap: "More than 60" },
  { what: "Callable tools", paypal: "3,318", snap: "Over 1,100" },
  { what: "Tool calls (PayPal per month, Snap per week)", paypal: "More than 3.6 million", snap: "About 1.6 million by people and Snap's agent Casper, plus several million by service accounts" },
  { what: "Earliest date given", paypal: "July 2025, when work started", snap: "November 2025, a demo. A local proxy came before it" },
  { what: "Published", paypal: "8 October 2026", snap: "23 November 2026" },
];

const compareTable = [
  {
    dim: "Who built the core",
    paypal: "PayPal's own platform team. No vendor or open-source base is named",
    snap: "Docker, with Snap as design partner",
  },
  {
    dim: "Who can call",
    paypal: "Employees, internal agents, Claude Desktop, ChatGPT, approved vendors",
    snap: "Employees, their agents, service accounts",
  },
  {
    dim: "Identity",
    paypal: "The caller signs in once and the identity stays attached through to audit. Token handling is not described",
    snap: "A token names both the requester and the agent. Both must be allowed",
  },
  {
    dim: "Where permissions live",
    paypal: "A central identity and access system (IAM), enforced per server or per tool through an Auth SDK",
    snap: "An internal authorization service. Agents get tools through pull requests",
  },
  {
    dim: "Credentials for the server being called",
    paypal: "Prepared per destination. One incoming credential is not valid everywhere",
    snap: "Third-party credentials sit in an existing token service owned by Security",
  },
  {
    dim: "Tool discovery",
    paypal: "Two fixed tools, tool_search and execute_tool, over semantic search",
    snap: "Not detailed. The advice is to load tools on demand",
  },
];

const tokenTable = [
  { setup: "No MCP servers", listed: "0", tokens: "2,696", cost: "$0.008" },
  { setup: "All 140 tools listed", listed: "140", tokens: "67,038", cost: "$0.268" },
  { setup: "Two search tools listed", listed: "2", tokens: "3,293", cost: "$0.013" },
];

// From results-select-*.json and search-eval.mjs in scripts/benchmarks/mcp-gateway.
const selectionTable = [
  { setup: "All 140 tools in the prompt", exact: "28 of 40", loose: "39 of 40 (right server)", tokens: "67,067" },
  { setup: "Two search tools, the model writes the query", exact: "34 of 40", loose: "37 of 40 (right server)", tokens: "10,326" },
  { setup: "Keyword search on the user's words, no model", exact: "13 of 40", loose: "25 of 40 (in the first five)", tokens: "0" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is an MCP gateway?",
    a: "An MCP gateway is one MCP endpoint that sits in front of many MCP servers. A client such as Claude Desktop or an internal agent connects to the gateway once. The gateway works out who is calling, shows that caller only the tools it may use, checks access again when a tool is chosen, forwards the call to the right server with the right credential, and records what happened. PayPal calls forwarding the easy part. Most of what Snap built answers two questions on every call: who is asking, and through which agent.",
  },
  {
    q: "What is the difference between an MCP server and an MCP gateway?",
    a: "An MCP server exposes the tools of one service, such as Jira or a data warehouse. An MCP gateway exposes no service tools of its own, at most a search tool and an execute tool. It is a single entry point in front of many servers, and it adds the parts no single server can provide: one sign-in, one catalog, one place for access rules and one audit trail. At PayPal the servers are written by the teams that own each service, and at Snap most of them are.",
  },
  {
    q: "How is an MCP gateway different from an API gateway or an LLM gateway?",
    a: "An API gateway routes HTTP requests from applications to services. An LLM gateway routes model requests to model providers and tracks keys and cost. An MCP gateway routes tool calls from agents to MCP servers, so it has to handle things the other two do not: a catalog of tool descriptions that the model reads, the identity of both a person and the agent acting for them, and the size of the tool list in the model's context. A company can run all three.",
  },
  {
    q: "How many MCP servers do you need before a gateway is worth it?",
    a: "There is no published threshold. Snap writes that its local proxy worked well for a small set of MCP servers and got more difficult past ten, because nobody wanted to run that many containers and setup was hard for people less comfortable with the command line. PayPal writes that connecting every client to every server may work for a small pilot but not for a catalog that changes every week. Tool count alone is not the reason. In my test, 140 tools from 12 servers added about 64,000 tokens to the first request, and two search tools cut that to about 600 with no identity work at all. The stronger reason is agents that run unattended or act for people, because then you need to know who made each call.",
  },
  {
    q: "Does replacing the tool list with tool search make the model pick worse tools?",
    a: "Not in my test, though the test is small. I ran 40 tasks once against a catalog of 140 tools with Claude Sonnet 5.5. The model named a tool on the right server in 39 tasks with every tool loaded and in 37 through two search tools. The exact-tool scores were 28 and 34, but my question asked for the first tool to call and my answer key held only the final action, so those two scores are skewed. Search used about 10,300 prompt tokens per task against about 67,000. Keyword search missed a tool when its description used different words from the request. PayPal uses semantic search for discovery and says it measures the complete interaction rather than claiming that search is free.",
  },
  {
    q: "Should you build an MCP gateway or buy one?",
    a: "PayPal and Snap went different ways. Snap considered four options: build its own, adopt an open-source service, find a vendor, or turn its local proxy into a central service. It chose to become a design partner for Docker's MCP Enterprise Gateway. Docker built the gateway core and Snap integrated it into its service mesh, the layer that handles identity and routing between its internal services. PayPal's post describes its own gateway, Auth SDK and adapters and does not name a vendor. At both companies, permissions are checked against a central system of their own, and Snap built its own token that carries the person and the agent. Expect to build the identity part yourself either way.",
  },
];

const McpGatewayPost = () => {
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-indigo-600 to-violet-800 rounded-full px-3 py-1">
                  <Network className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">AI Agents</span>
                </div>
                <div className="inline-flex items-center space-x-2 rounded-full border border-border px-3 py-1">
                  <Wrench className="h-4 w-4 text-muted-foreground" />
                  <a href="/teardowns/" className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-primary">Teardown No. 1</a>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                MCP Gateway: How PayPal and Snap Put Thousands of Tools Behind One Endpoint
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>An MCP gateway is one endpoint in front of many MCP servers.</strong> It works out who is
                calling, which tools that caller may see, and whether each call may run.{" "}
                <RefLink href={PAYPAL}>PayPal</RefLink> runs close to 200 servers and 3,318 tools behind one.{" "}
                <RefLink href={SNAP}>Snap</RefLink> runs more than 60 servers and over 1,100 tools. Both published
                how they did it in late 2026. This is the first in a series of teardowns: I take a company's
                engineering write-up apart, check it against other sources, and re-run the part I can. Here I read
                the two posts side by side, then put a small gateway in front of 13 open-source MCP servers, 12 of
                which loaded, and measured what changed.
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
                      Dec 16, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      13 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <McpGatewayHeroDiagram />

            <div className="rounded-xl border border-border bg-muted/30 p-5 sm:p-6 mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> An MCP gateway is one endpoint in front of a company's MCP servers: every
                client connects once, and the gateway checks identity and access on every tool call and keeps the
                audit record. At PayPal (3,318 tools) and Snap (over 1,100), the work was in identity, not in
                forwarding calls. Snap allows a call only when both the person and the agent acting for them are
                permitted. In my test with 140 tools, loading every tool put 67,038 tokens in the first request and
                a gateway listing two search tools put 3,293. Over 40 tasks the model chose tools about as well
                either way. Search was far cheaper on a cold first request, but cost more per task ($0.0135 against
                $0.0091) once the long tool list was in the prompt cache.
              </p>
            </div>

            <ExploreWithAI path="/blog/mcp-gateway" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is-an-mcp-gateway" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is an MCP gateway?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  An <Link to="/blog/what-is-mcp" className="text-primary hover:underline">MCP</Link> server exposes
                  the tools of one service. A gateway exposes no service tools of its own. It is a single MCP
                  endpoint that clients connect to, with the real servers behind it. PayPal states the problem it
                  removes: without a gateway, "every client would need to know every server address, transport,
                  authentication flow, and tool schema", and every server team would have to solve the same client
                  and security problems again.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  That sounds like a reverse proxy, and for{" "}
                  <Link to="/blog/remote-mcp-servers" className="text-primary hover:underline">remote MCP servers</Link>{" "}
                  the forwarding part is one. The difference is what rides on each request. A tool call made by an
                  agent has two identities behind it, a person and a program. The model picks the tool by reading
                  descriptions that someone else wrote. And every tool the client can see costs space in the model's
                  context before any work starts. A gateway is where those three things get handled once. The
                  second half of this post tests the third with 140 tools.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="scale" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How big are PayPal's and Snap's gateways?</h2>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4"></TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">PayPal</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Snap</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {scaleTable.map((r) => (
                            <TableRow key={r.what}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.what}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.paypal}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.snap}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  PayPal's call count is for "the past month" before its post. Snap's is for the week ending 11
                  October 2026. These are the companies' own figures and nobody outside has checked them. They are
                  not the only ones at this size. <RefLink href={UBER}>Uber</RefLink> writes that all of its MCP
                  traffic goes through one gateway covering more than 1,000 internal and third-party MCP servers.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Snap's account of why it moved is the most useful for a smaller team. It started with a local
                  proxy on each laptop that knew how to sign in to Snap's internal services, with most MCP servers
                  running as local Docker containers. That worked for a small set of servers and got harder past
                  ten. Nobody wanted to run that many containers, and people who were not comfortable on the
                  command line struggled to get set up. Logins for services such as Jira and Slack also expired
                  about daily.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="paypal-call-path" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What happens to a tool call inside PayPal's MCP gateway?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  PayPal splits the work into two journeys. The first, which it calls the capability journey,
                  happens before anyone can use a tool: a server is built, registered, scanned, reviewed where
                  needed and added to the catalog. The second, the request journey, happens on every call:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal pl-5">
                    <li>The gateway authenticates the user, agent or approved client.</li>
                    <li>The gateway finds a matching tool among those the caller is allowed to see.</li>
                    <li>Authorization is checked again for the selected server and tool.</li>
                    <li>The gateway maps the tool to its MCP server and prepares the authentication approved for that server.</li>
                    <li>The call runs and the response comes back through the gateway.</li>
                    <li>Request, response and audit checks are recorded.</li>
                  </ol>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Two details are worth copying. Access is checked twice, once when the tool is found and again when
                  it is run, so finding a tool in search does not mean you may run it. And the gateway "does not
                  treat one incoming credential as valid everywhere". It uses the identity it established to prepare
                  the request for the server being called.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The checks start earlier than the call. Before a server is published, PayPal scans its source and
                  dependencies for insecure code, exposed secrets and known vulnerable packages, and inspects the
                  tool metadata for "misleading instructions, hidden characters, obfuscated content, and
                  descriptions that do not match the expected behavior". Sensitive servers get a manual review.
                  That is the{" "}
                  <Link to="/blog/mcp-server-trust-permissions" className="text-primary hover:underline">vetting every MCP server needs</Link>,
                  done once for the whole company.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="snap-both-identities" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How does Snap check both the person and the agent?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Snap's post starts from a failure. An MCP server that worked on a laptop failed as forbidden once
                  it sat behind the central gateway, because the receiving service saw the MCP server's service
                  account, not the engineer. In another test an agent opened a pull request for an engineer and the
                  pull request looked as though the agent's GitHub app had opened it. Snap's internal
                  authentication is service to service: if A calls B and B calls C, C knows about B and nothing
                  about A. An agent adds one more hop, and the person at the start disappears.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The fix has four parts.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Every agent has its own identity.</strong> A registered agent is a service account
                      that starts with read-only default permissions. Anything more is a grant.</li>
                    <li>• <strong>A token carries both names.</strong> Snap's Agent Attestation Token names the
                      original requester and the agent making the call. Only a few trusted services may get a token
                      that names someone else as the requester, and each must first check who that requester is.
                      For a request that starts in Slack, Snap verifies Slack's signature on the message and looks
                      up the sender before the token is minted.</li>
                    <li>• <strong>Both must be allowed.</strong> An agent may hold a tool restricted to one team; if
                      the person using the agent is not on that team, the call is denied. It works the other way
                      too: the agent cannot use everything the person can, only the tools it was granted.</li>
                    <li>• <strong>Grants are pull requests.</strong> To give an agent tools X, Y and Z, someone opens
                      a pull request and an approver listed for those tools approves it. A destructive tool needs
                      approval from the agent's own team and the tool's owner. A tool nobody has classified cannot
                      be granted at all.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Snap gives one example of how narrow a grant is: an on-call agent that needed A/B test data for a
                  weekly report got six read-only tools and nothing else. Since the first grant in August 2026,
                  more than 60 agents have been given tools beyond their defaults.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The reason an agent does not simply inherit its user's access is{" "}
                  <Link to="/blog/ai-agent-security-prompt-injection" className="text-primary hover:underline">prompt injection</Link>.
                  In Snap's words, "text an agent reads from one tool can steer what it does with the next". An
                  agent that could read everything its person can read would be a target worth attacking.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the next teardown by email"
                subtext="Each teardown takes a company's engineering post apart and re-runs what can be re-run. New ones go out in the weekly email for people building with AI."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="side-by-side" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How do PayPal's and Snap's MCP gateways compare?</h2>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Decision</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">PayPal</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Snap</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {compareTable.map((r) => (
                            <TableRow key={r.dim}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.dim}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.paypal}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.snap}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The two agree on more than they differ. Neither treats one credential as good for every server.
                  Both leave the MCP servers with the teams that own the services: PayPal's server teams build in
                  any language against shared SDKs, and Snap tried building servers centrally first and found it
                  did not scale. Both put the caller's identity on the audit record. PayPal's summary would fit
                  either post: "Forwarding requests was the easy part. Identity, authorization, and onboarding took
                  most of our time."
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="context-cost" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Why do MCP gateways use tool search instead of listing every tool?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  A standard MCP client loads the name, description and input schema of every tool into the model's
                  context at the start of a session. Two companies have published what that costs.{" "}
                  <RefLink href={UBER}>Uber</RefLink> measured about 50,000 to 70,000 tokens with more than 100
                  tools installed.{" "}
                  <RefLink href={CLOUDFLARE}>Cloudflare</RefLink> found that the 34 tools of its GitLab MCP server
                  took roughly 15,000 tokens per request. PayPal, with 3,318 tools, gives no number.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  PayPal's answer is two fixed tools. <code>tool_search</code> runs a semantic search (matching by
                  meaning, not by shared words) over the catalog the caller is allowed to see and returns a few
                  candidates with their schemas. <code>execute_tool</code> runs one of them after access is checked
                  again. <RefLink href={CLOUDFLARE}>Cloudflare's MCP portal</RefLink> also shows the client two
                  tools, a search and an execute, though there the model writes code against the tools instead of
                  naming one. PayPal is careful about the price: "It does add a search step, so we measure the
                  complete interaction rather than claiming that search is free."
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="my-test" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What happened when I built a small MCP gateway?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  I cannot test PayPal's identity system from outside. I can test the parts that are plain
                  engineering. On 16 December 2026 I wrote a small gateway (about 150 lines, plus 120 lines of
                  access rules and search) with the official MCP SDK, version 1.32.2. I put it in front of 13
                  open-source MCP servers: the reference servers for files, Git, GitHub, GitLab, Slack, memory,
                  fetch, time and sequential thinking, the reference "everything" test server, and Playwright,
                  Notion and Context7. Twelve loaded, giving 140 tools; 14 of those belong to the two demo servers.
                  The gateway has the two modes described above: list every tool, or list only{" "}
                  <code>tool_search</code> and <code>execute_tool</code>. Its search is plain keyword ranking
                  (BM25), not semantic search. The client was Claude Code 2.1.337 with Claude Sonnet 5.5, in a
                  throwaway container. The <RefLink href={CODE}>code, tool catalog, tasks and results</RefLink> are
                  in the site's repository.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  This is a small test. Each measurement ran once, with one model and one client. I wrote the tasks
                  and the answer key myself after seeing the tool list. No tool was executed; the model only named
                  the tool it would call. The caller always had access to every server, so the access rules did not
                  filter anything during the measurements. And 140 tools says nothing certain about 1,100 or 3,318.
                </p>

                <h3 className="text-lg sm:text-xl font-semibold mb-2">How many tokens does the tool list cost?</h3>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  I sent one prompt ("Reply with the single word ok. Do not call any tool.") under three setups.
                  Claude Code's built-in tools and its own tool search were switched off, so the MCP tool
                  definitions were the only difference and the 140-tool row is what a client without tool search
                  would send.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Setup</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Tools listed</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">First-request tokens</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Cost</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {tokenTable.map((r) => (
                            <TableRow key={r.setup}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.setup}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.listed}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.tokens}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.cost}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The 140 tool definitions account for 64,342 tokens, about 460 a tool. That lands inside Uber's
                  range of 50,000 to 70,000 for more than 100 tools. The two search tools account for 597. The cost
                  column is what Claude Code reported for one cold request with nothing cached.
                </p>

                <h3 className="text-lg sm:text-xl font-semibold mb-2">Does the model still find the right tool?</h3>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  I wrote 40 tasks in the words a person would use ("were there any JavaScript errors on the page",
                  "undo everything I staged") and marked the tool or tools that fit each one. Then I asked for the
                  first tool to call, three ways. In the search setup the model was told to use{" "}
                  <code>tool_search</code>, so this does not show whether it would search unprompted.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">How the tool is chosen</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Exact tool</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Looser match</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Prompt tokens per task</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectionTable.map((r) => (
                            <TableRow key={r.setup}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.setup}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.exact}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.loose}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.tokens}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  With everything loaded each task took one request. Through search it took two or three, with 1.1
                  searches on average, and the token figure is the sum over those requests.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Read the exact scores with care, because my question was flawed. I asked for the first tool to
                  call. With the whole catalog in view, the model often named a sensible look-up step (list the
                  channels before posting, read the issue before replying), and my answer key held only the action
                  itself. 11 of its 12 inexact answers were of that kind. Counting any tool on the right server, the
                  scores are 39 of 40 with everything loaded and 37 of 40 through search. So I cannot say search
                  made tool choice worse, and I cannot say it made it better. The difference between 39 and 37 is
                  too small, and my grading too rough, to call.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Search did fail when the request and the tool used different words. For "download this web page
                  and give me its contents", the model's search never returned the fetch tool, whose description
                  talks about fetching a URL and never says "download", and the model settled for opening the page
                  in a browser. For "what do you know about the billing service", it ended up on a demo tool. Semantic
                  search exists to close that gap, and PayPal lists better semantic discovery first among its next
                  steps. One miss I cannot blame on search: asked to "remember that Asha owns the billing
                  service", the model missed the memory server in both setups.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Per task, search was not cheaper in dollars. These are means over the 40 tasks, not the single
                  cold request in the first table: $0.0135 through search and $0.0091 with everything loaded. The
                  40 sessions ran back to back, so the long tool list was most likely read from the prompt cache,
                  which bills repeated prompt text at a lower rate, while search needed two or three requests per
                  task. The loaded figure also leaves out the cold start that filled the cache, about $0.27 by
                  itself. What search reliably saved was context: 10,326 prompt tokens per task on average against
                  67,067. PayPal's caution that search is not free held up.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  I did not get a valid measurement of the tool search built into Claude Code itself. I ran it once
                  with the built-in tools switched off, and everything still loaded (67,131 tokens).
                </p>

                <h3 className="text-lg sm:text-xl font-semibold mb-2">Three problems the test found</h3>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>You cannot classify tools from what servers say about themselves.</strong> MCP
                      lets a server attach annotations that mark a tool as read-only or destructive. Of the 140
                      tools, 34 carried none (all 26 on the GitHub reference server and all 8 on the Slack one).
                      The Notion server marks its search tool as destructive. The{" "}
                      <RefLink href={SPEC_TOOLS}>MCP specification</RefLink> says clients must treat annotations as
                      untrusted unless the server is trusted. Snap's rule, that a tool nobody has classified cannot
                      be granted, is the practical answer. My gateway only half follows it. I classified 28 tools
                      by hand (the 26 GitHub tools and two Notion tools the server had marked destructive), left
                      the 8 Slack tools unclassified, and for the other 104 it still takes the server's word. A
                      production gateway should not.</li>
                    <li>• <strong>One server in 13 did not load.</strong> The GitLab reference server returned tool
                      schemas that the SDK client rejected, because they did not declare an object type. Connected
                      directly, that is one broken server. Behind a gateway it is a decision: fail the whole
                      catalog, or serve the other 12 and report it. Mine serves the 12 and, when an audit log is
                      configured, records the failed server's name there.</li>
                    <li>• <strong>My first version leaked every server it started.</strong> When the client exited,
                      the gateway and its 13 child processes stayed alive. After about 30 sessions the container's
                      3.9 GB of memory was gone and the test stalled. A handler that shuts the servers down when the
                      client disconnects fixed it. Snap's laptop problem was different (too many containers to
                      manage), but the lesson is the same: run the gateway as one shared service.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The access rules are the part I could copy most directly. The gateway takes a person, an agent, or
                  both, and applies rules modelled on Snap's: read-only defaults for agents, single-tool grants, two
                  approvals for destructive tools, no grants for unclassified tools, and both identities checked
                  when an agent acts for a person. The same function filters search results and guards execution.
                  That follows PayPal's rule that "discovery never replaces the final authorization check". Eight
                  tests cover the rules against the tool catalog and pass. What I did not build is the hard part:
                  in my gateway the caller's name arrives in an environment variable, where Snap's arrives in an
                  Agent Attestation Token minted only after the requester is verified.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="unsolved" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What do PayPal and Snap say is still unsolved?</h2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Prompt injection.</strong> Snap says it "isn't fully solved". Narrow grants limit
                      the damage; they do not remove the cause.</li>
                    <li>• <strong>Risky combinations.</strong> Snap says central enforcement could look at
                      combinations of permissions: an agent that can reach two non-sensitive MCP servers and asks
                      for a sensitive one may be too risky as a set.</li>
                    <li>• <strong>A person in the loop for risky actions.</strong> Snap says some actions might need
                      to pause and ask the human to confirm, and names MCP elicitation, the protocol's way for a
                      server to ask the user for input during a call, as a way to do it.</li>
                    <li>• <strong>Search quality.</strong> PayPal lists better semantic discovery first among its
                      next steps.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Neither post gives latency, error rates, cost, or how often a call is denied. PayPal leaves out
                  token handling on purpose. Treat both as architecture descriptions from the teams that built the
                  systems, not as benchmarks.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="do-you-need-one" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Do you need an MCP gateway yet?</h2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>With a handful of servers, one team and people at the keyboard, you do not need
                      one.</strong> Connect directly and{" "}
                      <Link to="/blog/mcp-server-trust-permissions" className="text-primary hover:underline">vet each server</Link>.
                      Snap ran without a central gateway while its set of servers was small.</li>
                    <li>• <strong>If the tool list is eating your context, fix that first.</strong> It does not take
                      identity work. Turn on tool search in the client, or put a thin proxy with two search tools in
                      front of your servers. Measure tool choice before and after; PayPal measures the whole
                      interaction.</li>
                    <li>• <strong>If agents run without a person watching, or act for people, you need one.</strong>{" "}
                      This is the point where a shared service account hides who did what. Snap hit it as soon as
                      it put a server behind a central gateway: calls arrived as a service account, not as the
                      engineer. Its advice is "Build identity early."</li>
                    <li>• <strong>If you already have a token service or an authorization service, use it.</strong>{" "}
                      Snap put third-party credentials in a token service it already had, not in the gateway. Both
                      companies check permissions against a central system, not inside each MCP server alone.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="build-or-buy" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Should you build an MCP gateway or buy one?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The two companies went different ways. Snap considered four options: build its own, adopt an
                  open-source service, find a vendor, or turn its local proxy into a central service. It chose to
                  become a design partner for Docker's MCP Enterprise Gateway, with Docker building the gateway
                  core. PayPal's post describes its own gateway, Auth SDK and adapters and names no vendor.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If you want a starting point that is not a blank file,{" "}
                  <RefLink href={DOCKER}>Docker's MCP Gateway</RefLink> is open source and runs MCP servers in
                  isolated containers, which also helps with{" "}
                  <Link to="/blog/ai-agent-sandboxing" className="text-primary hover:underline">sandboxing</Link>{" "}
                  servers you did not write. Snap worked with Docker on the Enterprise Gateway, and neither source
                  says how much the two share. Whichever you pick, expect to build the identity part yourself:
                  Snap's token that carries the person and the agent was its own work.
                </p>
              </section>

              <ExploreWithAI path="/blog/mcp-gateway" variant="questions" />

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
                  <li>• <RefLink href={PAYPAL}>PayPal Cosmos.AI Agentic Platform Team: What We Learned Building PayPal's MCP Gateway (8 October 2026)</RefLink></li>
                  <li>• <RefLink href={SNAP}>Snap Engineering: MCP Gateway: How Snap Checks Both the Person and the Agent (23 November 2026)</RefLink></li>
                  <li>• <RefLink href={UBER}>Uber Engineering: Running a Software Factory Efficiently at Uber Scale (27 August 2026)</RefLink></li>
                  <li>• <RefLink href={CLOUDFLARE}>Cloudflare: The AI engineering stack we built internally, on the platform we ship (20 April 2026)</RefLink></li>
                  <li>• <RefLink href={SPEC_TOOLS}>Model Context Protocol specification: Tools</RefLink></li>
                  <li>• <RefLink href={DOCKER}>Docker Docs: MCP Gateway</RefLink></li>
                  <li>• <RefLink href={CODE}>My test: gateway code, tool catalog, 40 tasks and results</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/mcp-gateway" />
      <Footer />
    </div>
  );
};

export default McpGatewayPost;

import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, Calendar, Database, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import TableOfContents from "@/components/TableOfContents";
import IvfflatHnswHeroDiagram from "@/components/IvfflatHnswHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import TopmateCTA from "@/components/TopmateCTA";
import ExploreWithAI from "@/components/ExploreWithAI";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const compareTable = [
  { aspect: "Structure", ivf: "k-means clusters (\"lists\"); query scans the nearest few list(s)", hnsw: "Navigable multilayer graph; query walks the graph toward the target" },
  { aspect: "Needs data at build time?", ivf: "Yes — centroids are trained on the rows present when you run CREATE INDEX", hnsw: "No — can be built on an empty table, since there's no training step" },
  { aspect: "Recall vs latency", ivf: "Lower recall at a given latency in every independent benchmark we found", hnsw: "Higher recall at a given latency" },
  { aspect: "Build time (100K rows, 1,536-dim)", ivf: "~10–25 s for 100–316 lists", hnsw: "~3.4 min at m=16, ef_construction=64" },
  { aspect: "Build memory", ivf: "Small — only the list centroids", hnsw: "Larger — the whole graph must fit in maintenance_work_mem to build fast" },
  { aspect: "Behavior after inserts", ivf: "Centroids go stale as data drifts; needs a REINDEX to stay accurate", hnsw: "Graph stays accurate without rebuilding" },
  { aspect: "Tunable parameters", ivf: "lists (build), probes (query)", hnsw: "m, ef_construction (build), ef_search (query)" },
  { aspect: "Added to pgvector", ivf: "Original index type (parallel builds added in 0.5.0)", hnsw: "0.5.0 (August 2023)" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "Is IVFFlat or HNSW better in pgvector?",
    a: "HNSW wins on recall at a given latency in every independent benchmark we reviewed, can be built on an empty table, and doesn't need a rebuild after heavy inserts — which is why pgvector's own README and most practitioner guides now recommend starting with HNSW. IVFFlat's real advantages are faster build time and lower build memory, which matter when you're indexing a very large, rarely-changing corpus and build cost dominates.",
  },
  {
    q: "What is the default pgvector index — IVFFlat or HNSW?",
    a: "pgvector ships with neither index by default; without one it performs an exact nearest-neighbor scan with perfect recall. You explicitly add HNSW or IVFFlat with CREATE INDEX once a table is large enough that exact search is too slow for your latency budget.",
  },
  {
    q: "Why does IVFFlat recall drop after I insert new rows?",
    a: "IVFFlat's cluster centroids are trained once, from the rows present when the index is built. New rows get assigned to the nearest existing centroid even if the real data distribution has shifted, so recall degrades gradually as the table grows past what the original clusters represent. HNSW has no training step, so new vectors are inserted directly into the graph and recall stays close to a fresh build.",
  },
  {
    q: "What do m, ef_construction, and ef_search do in pgvector's HNSW index?",
    a: "m sets how many graph connections each node keeps (higher m = better recall, bigger index, slower build). ef_construction controls how thorough the search is while building those connections (higher = better quality graph, slower build). ef_search is the query-time knob — raising it trades latency for recall on every search, with no need to rebuild the index.",
  },
  {
    q: "What do lists and probes do in pgvector's IVFFlat index?",
    a: "lists sets how many k-means clusters the index splits your vectors into at build time — a common sizing rule is roughly rows/1000 for up to a million rows, and sqrt(rows) beyond that. probes is the query-time knob: it's how many of the nearest lists to search, and raising it trades latency for recall, similar to ef_search on HNSW.",
  },
  {
    q: "Can I use both HNSW and IVFFlat on the same pgvector table?",
    a: "Yes — pgvector lets you create more than one index on the same vector column, for example to compare recall and latency side by side, but running two approximate indexes on the same column doubles storage and write overhead for a production table. Benchmark on your own data, then keep one.",
  },
  {
    q: "Does pgvector support quantized vectors with HNSW or IVFFlat?",
    a: "Yes. Since pgvector 0.7.0, half-precision halfvec vectors work with both index types and roughly halve memory and index size with little recall loss; binary vectors (bit) are also supported for further compression. See our measured pgvector memory test for the before/after numbers on a real table.",
  },
];

const IvfflatVsHnswPgvectorPost = () => {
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
                <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-fuchsia-800 rounded-full px-3 py-1">
                  <Database className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">RAG & Retrieval</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                IVFFlat vs HNSW for pgvector: Which Index Should You Use?
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>Default to HNSW.</strong> Independent benchmarks agree it gives higher recall at a given
                latency than IVFFlat, needs no training data so it can be built on an empty table, and keeps
                serving accurate results after inserts without a rebuild. IVFFlat's real advantage is build
                speed and lower build memory — reach for it only when you're indexing a large, rarely-changing
                table and build cost matters more than query quality. Here's the data, the parameters each index
                actually exposes, and when the trade-off flips.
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
                      Technical Guide
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Dec 11, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      9 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <IvfflatHnswHeroDiagram />

            <div className="bg-muted/50 border border-border rounded-lg p-4 sm:p-6 mb-6 sm:mb-8">
              <p className="text-sm sm:text-base font-semibold mb-2">TL;DR</p>
              <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                HNSW and IVFFlat are pgvector's two approximate-nearest-neighbor index types. HNSW (added in
                pgvector 0.5.0) is a graph index: it gives better recall at the same query latency, needs no
                training data, and tolerates inserts without going stale — so it's the right default for most
                RAG and search workloads. IVFFlat is a cluster index: it builds faster and uses less memory to
                build, but its recall trails HNSW at every latency point independent benchmarks have measured,
                and its cluster centroids drift as you insert new rows. Pick IVFFlat only when build time or
                build memory is the bottleneck on a large, mostly-static table.
              </p>
            </div>

            <ExploreWithAI path="/blog/ivfflat-vs-hnsw-pgvector" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-are-they" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What are IVFFlat and HNSW?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <RefLink href="https://github.com/pgvector/pgvector">pgvector</RefLink> performs exact nearest-neighbor
                  search by default — perfect recall, but a full scan that gets slow as a table grows. Adding an{" "}
                  <strong>approximate nearest neighbor (ANN) index</strong> trades a little recall for much lower
                  latency, and pgvector gives you two index types to choose from: <strong>IVFFlat</strong> and{" "}
                  <strong>HNSW</strong>. If you haven't decided whether you even need an ANN index yet, or whether
                  pgvector is the right store at all, start with{" "}
                  <Link to="/blog/ai-system-design-stages" className="text-primary hover:underline">how far pgvector goes on one server</Link>{" "}
                  and <Link to="/blog/vector-database-for-rag" className="text-primary hover:underline">choosing a vector database for RAG</Link>.
                  This post assumes you're already on pgvector and need to pick the index.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <strong>IVFFlat</strong> (inverted file, flat storage) splits your vectors into <code>lists</code>{" "}
                  clusters using k-means at build time, then at query time compares the query vector against the
                  cluster centroids and scans only the nearest <code>probes</code> lists. <strong>HNSW</strong>{" "}
                  (hierarchical navigable small world) builds a multilayer graph where each vector connects to its
                  approximate nearest neighbors; a query walks the graph toward the target instead of scanning
                  clusters. pgvector's own README describes the trade-off directly: HNSW "has better query
                  performance than IVFFlat (in terms of speed-recall tradeoff), but has slower build times and uses
                  more memory," and — unlike IVFFlat — "an index can be created without any data in the table since
                  there isn't a training step."
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="comparison-table" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">IVFFlat vs HNSW: side-by-side</h2>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Aspect</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">IVFFlat</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">HNSW</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {compareTable.map((r) => (
                            <TableRow key={r.aspect}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.aspect}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.ivf}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.hnsw}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  pgvector added HNSW in{" "}
                  <RefLink href="https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md">version 0.5.0, released August 28, 2023</RefLink>{" "}
                  — confirmed by both the{" "}
                  <RefLink href="https://postgresql.org/about/news/pgvector-050-released-2700">official PostgreSQL.org release announcement</RefLink>{" "}
                  and pgvector's own changelog. IVFFlat predates it and was the only approximate index pgvector had
                  before that release.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="recall-latency" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which has better recall at the same latency?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  HNSW, consistently. Two independently run benchmarks on 100,000 rows of 1,536-dimension OpenAI
                  embeddings tell the same story. One measured HNSW reaching <strong>0.983 recall@10 at 5.3 ms</strong>{" "}
                  median latency (<code>ef_search=100</code>), while IVFFlat at a comparable <strong>316 lists /
                  probes=16</strong> only reached <strong>0.912 recall@10 at 9.9 ms</strong> — slower{" "}
                  <em>and</em> lower recall at that setting (
                  <RefLink href="https://pgvector.app/benchmarks">pgvector.app benchmark data</RefLink>).
                  A second, separate benchmark on 999,000 rows found the same pattern at larger scale: IVFFlat with
                  1,000 lists needed <code>probes=40</code> and a 122 ms p95 to reach <strong>0.971 recall</strong>,
                  while HNSW reached <strong>0.977 recall</strong> at a 13 ms p95 — roughly 9x lower latency for
                  slightly better recall (
                  <RefLink href="https://selfhost.dev/blog/pgvector-hnsw">Selfhost.dev — pgvector HNSW best settings</RefLink>).
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  A third source makes the general shape explicit without citing exact numbers:{" "}
                  <RefLink href="https://blog.elevarq.com/hnsw-vs-ivfflat-pgvector">Elevarq's pgvector index guide</RefLink>{" "}
                  concludes "start with HNSW... treat it as a starting point to validate against your own data, not
                  a universal winner," and flags IVFFlat specifically for "a large corpus that changes rarely"
                  rather than as a general-purpose default. All three sources agree on direction even though their
                  exact recall numbers differ by test setup — which is the honest way to read any ANN benchmark:
                  trust the direction, measure your own data before trusting the magnitude.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the weekly AI engineering brief"
                subtext="RAG, vector databases, agents, and the tools worth using — one practical email a week. Plus the free roadmap PDF."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="build-time" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Which builds faster and uses less memory?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  IVFFlat, by a wide margin, in every benchmark reviewed here. On 100,000 rows of 1,536-dimension
                  vectors, the pgvector.app benchmark measured IVFFlat building in <strong>23 seconds</strong> (316
                  lists) versus <strong>3.4 minutes</strong> for HNSW (m=16, ef_construction=64) — HNSW took roughly{" "}
                  <strong>9x longer to build</strong> on the same data (
                  <RefLink href="https://pgvector.app/ivfflat">pgvector.app — IVFFlat guide</RefLink>). The
                  999,000-row Selfhost.dev benchmark found the same direction at larger scale: IVFFlat finished in{" "}
                  <strong>492 seconds</strong> against <strong>868 seconds</strong> for HNSW — about 1.8x faster to
                  build (<RefLink href="https://selfhost.dev/blog/pgvector-hnsw">Selfhost.dev</RefLink>). pgvector's
                  own README documents why: HNSW has no training step and keeps the whole graph in memory while
                  building, so build time and memory both scale with the data in a way IVFFlat's centroid-only
                  training doesn't.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Index size on disk was close to a wash in both benchmarks — not a differentiator either way.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="inserts" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What happens to each index after you insert new rows?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  This is where IVFFlat's trade-off gets worse than a one-time build cost. Its cluster centroids
                  are trained once, from the rows present <em>at build time</em> — pgvector's README is explicit
                  that it "performs best when the table has already been populated." If your data distribution
                  shifts as you add rows — new topics, a new document type, a growing corpus — those centroids no
                  longer represent your real data, and recall degrades until you run a{" "}
                  <code>REINDEX</code>. <RefLink href="https://aiandsoftwarehub.com/blog/pgvector-ivfflat-vs-hnsw-recall-latency-build-time-new-data-measured">One measured test</RefLink>{" "}
                  of this exact scenario found IVFFlat's recall fall from 0.997 to <strong>0.473</strong> after
                  adding vectors from clusters the index had never seen — recovering only after a full{" "}
                  <code>REINDEX</code>. The same test found HNSW stayed within <strong>0.003</strong> of a
                  freshly-built index after the same inserts, because new vectors are simply added to the graph
                  with no training step to go stale.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <RefLink href="https://blog.elevarq.com/hnsw-vs-ivfflat-pgvector">Elevarq's guide</RefLink> makes the
                  same point independently: "the centroids are trained on the rows present at build time... build
                  the index on an empty or tiny table and the centroids won't represent your real distribution,
                  giving poor recall that query tuning may not adequately recover without rebuilding." For any table
                  that keeps growing — which describes most RAG corpora — this alone is a strong reason to default
                  to HNSW.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="parameters" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How do I tune lists/probes vs m/ef_construction/ef_search?</h2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>IVFFlat — <code>lists</code> (build-time).</strong> How many k-means clusters to split the table into. A common sizing rule from{" "}
                      <RefLink href="https://blog.elevarq.com/hnsw-vs-ivfflat-pgvector">Elevarq's guide</RefLink> is roughly <code>rows / 1000</code> for tables up to a million rows, and <code>sqrt(rows)</code> beyond that.</li>
                    <li>• <strong>IVFFlat — <code>probes</code> (query-time).</strong> How many of the nearest lists to scan per query. pgvector's default is 1, which the same guide notes is often too low for good recall; a documented starting point is <code>sqrt(lists)</code>.</li>
                    <li>• <strong>HNSW — <code>m</code> and <code>ef_construction</code> (build-time).</strong> <code>m</code> controls how many graph edges each node keeps (pgvector's default is 16); <code>ef_construction</code> controls how thoroughly the graph is built (default 64). Both trade build time and memory for recall.</li>
                    <li>• <strong>HNSW — <code>ef_search</code> (query-time).</strong> How wide the graph search explores per query — the same lever as <code>probes</code> for IVFFlat. Both the pgvector.app and Selfhost.dev benchmarks show recall climbing from under 0.90 at the default <code>ef_search=40</code> to above 0.98 at <code>ef_search=200</code>, at a few extra milliseconds of latency.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Either way, <strong>measure recall against exact search on your own data</strong> rather than
                  trusting defaults — pgvector's README shows how: run a query with{" "}
                  <code>SET LOCAL enable_indexscan = off;</code> inside a transaction to get the exact result, and
                  compare it against the approximate result at your chosen query-time setting.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="quantization" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Does quantization change the choice?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Not fundamentally — both index types work with pgvector's reduced-precision vector types, so
                  quantization is a separate lever you can combine with either. Since{" "}
                  <RefLink href="https://github.com/pgvector/pgvector">pgvector 0.7.0</RefLink>, the half-precision{" "}
                  <code>halfvec</code> type roughly halves both the table and the index size with little recall
                  loss — we measured this directly in our{" "}
                  <Link to="/blog/ai-system-design-stages" className="text-primary hover:underline">pgvector memory test</Link>,
                  where an HNSW index on 1,536-dim vectors shrank from 819 MB to 410 MB after switching to{" "}
                  <code>halfvec</code>. If memory is the real constraint rather than build time, try quantization
                  with HNSW before switching to IVFFlat — you keep HNSW's recall and insert behavior while cutting
                  the memory cost that made IVFFlat tempting in the first place.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="when-ivfflat" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">When does IVFFlat actually make sense?</h2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>A very large, rarely-changing corpus</strong> where the one-time build cost in time and memory matters more than squeezing out the last bit of recall — for example a nightly batch rebuild of a static reference index.</li>
                    <li>• <strong>You're memory-constrained at build time</strong> (limited <code>maintenance_work_mem</code>) and can tolerate periodic <code>REINDEX</code> to keep centroids fresh.</li>
                    <li>• <strong>You need the index to exist quickly</strong> after a bulk load, and can accept somewhat lower recall until you have time to benchmark and switch.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Outside those cases — and especially for a RAG knowledge base that keeps growing, where{" "}
                  <Link to="/blog/rag-chunking-strategies" className="text-primary hover:underline">chunking</Link>{" "}
                  and ingestion add new vectors continuously — <strong>HNSW is the better default</strong>, which
                  is also why pgvector's own documentation and every independent benchmark cited above converge on
                  the same recommendation.
                </p>
              </section>

              <ExploreWithAI path="/blog/ivfflat-vs-hnsw-pgvector" variant="questions" />

              <section className="mb-6 sm:mb-8">
                <h2 id="faq" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Frequently Asked Questions</h2>
                {faqs.map((f) => (
                  <div key={f.q} className="mb-4">
                    <h3 className="text-lg sm:text-xl font-semibold mb-1">{f.q}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">{f.a}</p>
                  </div>
                ))}
                <TopmateCTA />
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="references" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">References</h2>
                <ul className="space-y-2 text-sm sm:text-base text-muted-foreground">
                  <li>• <RefLink href="https://github.com/pgvector/pgvector">pgvector (GitHub) — README: indexing, HNSW, IVFFlat, FAQ, monitoring recall</RefLink></li>
                  <li>• <RefLink href="https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md">pgvector CHANGELOG — 0.5.0 added HNSW (2023-08-28); 0.7.0 added halfvec</RefLink></li>
                  <li>• <RefLink href="https://postgresql.org/about/news/pgvector-050-released-2700">PostgreSQL.org — pgvector 0.5.0 Released (official announcement)</RefLink></li>
                  <li>• <RefLink href="https://pgvector.app/benchmarks">pgvector.app — HNSW & IVFFlat recall, latency and build-time benchmarks (100K / 500K rows)</RefLink></li>
                  <li>• <RefLink href="https://pgvector.app/ivfflat">pgvector.app — Choosing lists &amp; probes for IVFFlat, measured</RefLink></li>
                  <li>• <RefLink href="https://selfhost.dev/blog/pgvector-hnsw">Selfhost.dev — pgvector HNSW: best settings, measured on ~1M vectors</RefLink></li>
                  <li>• <RefLink href="https://blog.elevarq.com/hnsw-vs-ivfflat-pgvector">Elevarq — HNSW vs IVFFlat: choosing and tuning your pgvector index</RefLink></li>
                  <li>• <RefLink href="https://aiandsoftwarehub.com/blog/pgvector-ivfflat-vs-hnsw-recall-latency-build-time-new-data-measured">AI and Software Hub — pgvector IVFFlat vs HNSW, measured on 100,000 vectors (including the new-data recall-drop test)</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/ivfflat-vs-hnsw-pgvector" />
      <Footer />
    </div>
  );
};

export default IvfflatVsHnswPgvectorPost;

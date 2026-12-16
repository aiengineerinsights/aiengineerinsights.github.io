import AuthorAvatar from "@/components/AuthorAvatar";
import { ArrowLeft, Clock, Calendar, BarChart3, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import TableOfContents from "@/components/TableOfContents";
import GraphRagHeroDiagram from "@/components/GraphRagHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import ExploreWithAI from "@/components/ExploreWithAI";
import TopmateCTA from "@/components/TopmateCTA";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const compareTable = [
  { dim: "Retrieval mechanism", vector: "Nearest-neighbor similarity over embedded chunks", graph: "Traversal across entities and relationships (plus vector/full-text search to find entry points)" },
  { dim: "Best fit", vector: "Single-fact lookups, FAQs, standalone documents", graph: "Multi-hop reasoning, cross-document synthesis, complete lists, audit trails" },
  { dim: "Explainability", vector: "Chunks are inspectable, but no relationship path is returned", graph: "Returns the relationship path behind the answer" },
  { dim: "Setup cost", vector: "Chunk, embed, index — days", graph: "Entity extraction, relationship modeling, clustering — weeks" },
  { dim: "Indexing cost", vector: "One embedding call per chunk", graph: "LLM calls for entity/relationship extraction and community summaries — Microsoft estimates graph extraction at roughly 75% of GraphRAG's indexing cost" },
  { dim: "Maintenance", vector: "Re-embed on document change", graph: "Reconcile entities (dedupe \"Google\" / \"Google LLC\" / \"Alphabet\"), keep the schema current" },
];

const multiHopTable = [
  { bench: "HotpotQA (single-pass retrieval)", result: "HippoRAG 2 scores 63.0 vs 60.0 for plain RAG", note: "Han et al., arXiv 2502.11371" },
  { bench: "Natural Questions (triples-only retrieval)", result: "34.3 F1 for extracted-triples-only vs 64.8 for plain RAG", note: "Han et al.; merging vector + graph beat either alone by up to 6.4%" },
  { bench: "Three multi-hop sets, 7B model, single-pass", result: "Best of 5 graph variants beat dense retrieval by 27 points on average; the gap narrowed with multi-round agentic search", note: "RAGSearch, arXiv 2604.09666" },
  { bench: "NICD study, 510 complex questions", result: "Vector+graph answered 65.3% correctly vs 28.9% for vector-only; ~80% higher truthfulness score", note: "Neo4j-published 2026 study" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is GraphRAG?",
    a: "GraphRAG is retrieval-augmented generation that uses a knowledge graph — entities and the relationships between them — instead of, or alongside, similarity search over embedded text chunks. Microsoft's open-source GraphRAG implementation has an LLM extract entities and relationships from documents, clusters them into communities with hierarchical Leiden clustering, and has an LLM write a summary report for each community so questions can be answered either by traversing specific entities (local search) or by map-reducing over community summaries (global search).",
  },
  {
    q: "When should I use GraphRAG instead of vector RAG?",
    a: "Use a graph when the answer depends on connections spread across documents that no single chunk contains — multi-hop questions (\"which suppliers depend on the same sub-supplier as Acme\"), complete lists and counts, change-over-time comparisons, or corpus-wide sensemaking (\"what themes repeat across all these incidents\"). Use vector RAG when a question maps to one or two passages of text — single-fact lookups, FAQs, standalone documents — where graph construction adds indexing cost and latency a simple lookup doesn't need.",
  },
  {
    q: "Does GraphRAG actually outperform vector RAG, or is that vendor marketing?",
    a: "Independent, non-vendor benchmarks back the split but with real nuance. On HotpotQA, Han et al. (arXiv 2502.11371) found HippoRAG 2 scoring 63.0 vs 60.0 for plain RAG on multi-hop questions, but graph-triples-only retrieval scored only 34.3 F1 on Natural Questions vs 64.8 for plain RAG — meaning a pure graph can badly underperform vector RAG on single-hop facts. A peer-reviewed comparison of 12 GraphRAG methods (Zhou et al., PVLDB 2025) found methods relying only on bare graph structure do poorly on document QA; the strongest methods (RAPTOR, HippoRAG) hand the model text, not bare facts. The pattern across sources: graphs help on multi-hop and global questions, vector RAG wins or ties on single-hop ones, and hybrids that combine both beat either alone.",
  },
  {
    q: "How much does GraphRAG cost to run compared to vector RAG?",
    a: "Microsoft's GraphRAG documentation estimates that graph extraction (entity and relationship extraction via LLM calls) makes up roughly 75% of standard GraphRAG's indexing cost, which is why Microsoft built cheaper variants: FastGraphRAG substitutes NLP libraries for some of the LLM extraction, and LazyGraphRAG reports indexing costs identical to vector RAG and about 0.1% of full GraphRAG's, while answering global queries about as well as GraphRAG's global search at over 700 times lower query cost, according to Microsoft's own published benchmarks.",
  },
  {
    q: "Can I combine GraphRAG and vector RAG in the same system?",
    a: "Yes, and most production systems do. The common pattern is to use vector or full-text search to find entry-point entities quickly and cheaply, then traverse the graph outward from those entities to gather connected context that similarity search alone would miss. Microsoft's own GraphRAG library includes a basic vector-search mode alongside its graph-based local and global search, explicitly so simple queries can skip the graph. Route each query to the cheapest method that can answer it rather than committing every question to one architecture.",
  },
  {
    q: "What's the hardest part of building a GraphRAG system?",
    a: "Turning natural-language questions into correct graph queries. On CypherBench, a benchmark of large real-world graphs, the best models of late 2024 produced a Cypher query that returned the correct result only about 61% of the time, and models under 10B parameters stayed below 20% — even though over 94% of the best models' queries ran without a syntax error, meaning most failures were valid queries that matched the wrong part of the graph. Entity resolution (deduplicating \"Google\", \"Google LLC\", and \"Alphabet\" into one node) and keeping the schema current as source documents change are the other recurring maintenance costs cited across vendor and independent write-ups.",
  },
];

const GraphRagVsVectorRagPost = () => {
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
                  <FileText className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">RAG &amp; Retrieval</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                GraphRAG vs Vector RAG: When a Knowledge Graph Actually Beats Similarity Search (2026)
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>Vector RAG retrieves a passage; GraphRAG traverses relationships.</strong> Plain{" "}
                <Link to="/blog/retrieval-augmented-generation-guide" className="text-primary hover:underline">vector search</Link>{" "}
                wins on single-fact lookups where one chunk has the answer, but has nothing to find when the answer
                depends on connections spread across many documents — "which suppliers depend on the same
                sub-supplier as this one?" has no matching chunk, only a chain of relationships.{" "}
                <RefLink href="https://arxiv.org/abs/2502.11371">Independent benchmarks</RefLink> and{" "}
                <RefLink href="https://microsoft.github.io/graphrag/">Microsoft's own GraphRAG research</RefLink>{" "}
                agree on the shape of the trade-off even as they diverge on the exact numbers: graphs help on
                multi-hop and corpus-wide questions, vector search wins or ties on single-hop ones, and hybrids that
                combine both outperform either alone.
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
                      Dec 16, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      10 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <GraphRagHeroDiagram />

            <div className="rounded-xl border border-border bg-muted/30 p-5 sm:p-6 mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> Use vector RAG when a question maps to one or two passages — FAQs,
                documentation search, standalone reports. Reach for GraphRAG (a knowledge graph of entities and
                relationships) when the answer requires multi-hop reasoning, complete lists, or corpus-wide
                sensemaking that no single chunk contains. Independent benchmarks (HippoRAG 2 vs plain RAG on
                HotpotQA, a 2026 NICD study published by Neo4j) show graphs winning on multi-hop questions by a
                margin that varies a lot by method and shrinks once vector RAG gets a{" "}
                <Link to="/blog/rag-hybrid-search-reranking" className="text-primary hover:underline">reranker</Link>.
                Pure graph-structure retrieval can do worse than plain RAG on simple fact lookups. Most mature systems
                run both: vector search finds entry-point entities, the graph expands from there.
              </p>
            </div>

            <ExploreWithAI path="/blog/graphrag-vs-vector-rag" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is-graphrag" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is GraphRAG?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  "GraphRAG" covers a family of approaches, not one technique. The best-known is{" "}
                  <RefLink href="https://www.microsoft.com/en-us/research/blog/graphrag-new-tool-for-complex-data-discovery-now-on-github">Microsoft's open-source GraphRAG</RefLink>,
                  released on GitHub: an LLM extracts entities, relationships, and claims from{" "}
                  <Link to="/blog/rag-chunking-strategies" className="text-primary hover:underline">chunked text</Link>,
                  the resulting graph is partitioned into nested "communities" with hierarchical Leiden clustering, and
                  an LLM writes a bottom-up summary report for every community — so the index itself reports on the
                  semantic structure of a dataset before any question is even asked. Other systems take different
                  routes to the same idea: LightRAG follows the same LLM-extraction-plus-community pattern;{" "}
                  <RefLink href="https://arxiv.org/abs/2502.14802">HippoRAG 2</RefLink> links passages through shared
                  entities while keeping the original text as the unit retrieved; and a curated knowledge graph built
                  from structured sources can be queried directly with a graph query language such as Cypher. What
                  they share: the index is a graph of connected entities, not a flat list of embedded chunks.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="how-it-works" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How Microsoft GraphRAG answers a question</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Microsoft's library exposes three query modes with different strengths:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Global search</strong> runs a map-reduce over community summaries instead of picking
                      "top-k" by embedding similarity — in the map step each summary produces a partial answer and a
                      0–100 helpfulness score (zero-scored ones are dropped), then the reduce step sorts and combines
                      the surviving partial answers. Microsoft's docs call this resource-intensive but well-suited to
                      dataset-wide, sensemaking questions.</li>
                    <li>• <strong>Local search</strong> combines the extracted graph with raw text chunks for
                      questions about specific entities — closer in spirit to how a reranked vector search behaves,
                      but it can follow an entity's graph neighbors instead of only its embedding neighbors.</li>
                    <li>• <strong>Basic search</strong> is plain vector retrieval, included for comparison and for
                      queries that don't need the graph at all.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  <RefLink href="https://microsoft.github.io/graphrag/index/methods">Microsoft's own docs</RefLink>{" "}
                  note that graph extraction — the entity and relationship extraction step — makes up roughly 75% of
                  standard GraphRAG's indexing cost, which is why the project ships cheaper variants: FastGraphRAG
                  substitutes traditional NLP libraries (NLTK, spaCy) for some of that LLM reasoning, and{" "}
                  <RefLink href="https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost">LazyGraphRAG</RefLink>{" "}
                  reports indexing costs identical to vector RAG and about 0.1% of full GraphRAG's, while matching
                  global-search answer quality at over 700 times lower query cost — figures Microsoft itself
                  publishes and that have not been independently re-measured.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the weekly AI engineering brief"
                subtext="RAG, retrieval, and the techniques worth shipping — one practical email a week. Plus the free roadmap PDF."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="comparison-table" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">GraphRAG vs vector RAG, side by side</h2>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Dimension</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Vector RAG</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">GraphRAG</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {compareTable.map((r) => (
                            <TableRow key={r.dim}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.dim}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.vector}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.graph}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Sources on this comparison agree on direction but hedge the magnitude.{" "}
                  <RefLink href="https://neo4j.com/blog/agentic-ai/vector-rag-vs-graphrag">Neo4j's own comparison</RefLink>{" "}
                  frames it the same way: "vectors retrieve, graphs reason," with vector search staying the right
                  tool whenever a question can be answered from one relevant passage.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="multi-hop-evidence" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What do multi-hop benchmarks actually show?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Four independent (non-vendor) data points, pulled from peer-reviewed and arXiv-published work
                  rather than marketing posts:
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Benchmark</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Result</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Source</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {multiHopTable.map((r) => (
                            <TableRow key={r.bench}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.bench}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.result}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.note}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The same{" "}
                  <RefLink href="https://arxiv.org/abs/2502.11371">Han et al. paper</RefLink>{" "}
                  that reports HippoRAG 2's multi-hop win also reports the opposite result on single-hop facts:
                  retrieval from extracted triples alone scored 34.3 F1 on Natural Questions against 64.8 for plain
                  RAG — a large loss for the pure-graph approach — and merging vector and graph results beat the best
                  single method by up to 6.4%. A peer-reviewed comparison of 12 GraphRAG methods (
                  <RefLink href="https://arxiv.org/abs/2503.04338">Zhou et al., PVLDB 2025</RefLink>) reached a
                  compatible conclusion: methods relying only on bare graph structure do poorly on document QA, and
                  its strongest-performing methods (RAPTOR, HippoRAG) hand the model text passages rather than bare
                  extracted facts. Graphs help most when they're a scaffold for finding the right text, not a
                  replacement for it.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="when-to-use-which" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">When should you actually reach for a graph?</h2>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Stick with vector RAG</strong> — with{" "}
                      <Link to="/blog/rag-hybrid-search-reranking" className="text-primary hover:underline">hybrid search and a reranker</Link>{" "}
                      — if your corpus is mostly flat (FAQs, product docs, standalone reports) and your real
                      questions resolve from one or two passages. It's the cheapest, fastest path to a working
                      system, and it's how you find out which questions actually need more.</li>
                    <li>• <strong>Add a graph</strong> once your failures cluster on multi-hop questions ("which X
                      depend on the same Y"), requests for complete lists or counts rather than top-k similar chunks,
                      or questions that span many documents that were never written together.</li>
                    <li>• <strong>Reach for community-summary GraphRAG</strong> (Microsoft GraphRAG, LightRAG)
                      specifically for corpus-wide sensemaking — "what themes repeat across this entire dataset" —
                      where a vector store has nothing to rank against because the question isn't about any one
                      chunk.</li>
                    <li>• <strong>Don't build the graph by letting an LLM "just extract everything."</strong> Multiple
                      independent write-ups note the common failure: unsupervised extraction produces a noisy graph,
                      and a curated graph is only as good as its schema and entity resolution — the hard part is
                      deduplicating "Google," "Google LLC," and "Alphabet" into one node, not running the extraction
                      pipeline once.</li>
                    <li>• <strong>Measure before committing at scale.</strong> Build a plain{" "}
                      <Link to="/blog/rag-evaluation-metrics" className="text-primary hover:underline">vector RAG baseline with a reranker</Link>{" "}
                      first — it takes a day or two — then tag your real failures by type (single passage, list, multi-hop,
                      time comparison) before deciding whether the gap a graph would close is actually the gap you have.</li>
                  </ul>
                </div>
              </section>

              <ExploreWithAI path="/blog/graphrag-vs-vector-rag" variant="questions" />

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
                  <li>• <RefLink href="https://www.microsoft.com/en-us/research/blog/graphrag-new-tool-for-complex-data-discovery-now-on-github">Microsoft Research — GraphRAG: New Tool for Complex Data Discovery, Now on GitHub</RefLink></li>
                  <li>• <RefLink href="https://microsoft.github.io/graphrag/index/methods">Microsoft GraphRAG docs — Methods (FastGraphRAG, choosing a method)</RefLink></li>
                  <li>• <RefLink href="https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost">Microsoft Research — LazyGraphRAG: Setting a New Standard for Quality and Cost</RefLink></li>
                  <li>• <RefLink href="https://neo4j.com/blog/agentic-ai/vector-rag-vs-graphrag">Neo4j — Vector RAG vs. GraphRAG: Which Retrieval Do You Need?</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/abs/2502.11371">Han et al. — HippoRAG 2 / RAG vs GraphRAG benchmark comparison (arXiv 2502.11371)</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/abs/2502.14802">HippoRAG 2 paper (arXiv 2502.14802)</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/abs/2604.09666">RAGSearch — multi-hop retrieval benchmark (arXiv 2604.09666)</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/abs/2503.04338">Zhou et al. — comparison of 12 GraphRAG methods, PVLDB 2025 (arXiv 2503.04338)</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/abs/2412.18702">CypherBench — text-to-Cypher benchmark on large real-world graphs (arXiv 2412.18702)</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/graphrag-vs-vector-rag" />
      <Footer />
    </div>
  );
};

export default GraphRagVsVectorRagPost;

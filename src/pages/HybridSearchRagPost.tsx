import { ArrowLeft, Clock, User, Calendar, Search, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Link } from "@/components/SiteLink";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import RelatedPosts from "@/components/RelatedPosts";
import TableOfContents from "@/components/TableOfContents";
import HybridSearchHeroDiagram from "@/components/HybridSearchHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import TopmateCTA from "@/components/TopmateCTA";
import ExploreWithAI from "@/components/ExploreWithAI";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const retrieverTable = [
  { method: "BM25 (lexical)", wins: "Exact tokens — IDs, error codes, SKUs, names", loses: "Paraphrases and synonyms it has never seen verbatim" },
  { method: "Dense vector search", wins: "Meaning — paraphrased questions, synonyms", loses: "Rare identifiers and jargon the embedding model blurs together" },
  { method: "Hybrid (BM25 + vector, fused)", wins: "Both of the above in one query", loses: "Needs a fusion step — raw scores from the two methods aren't comparable" },
  { method: "Hybrid + reranker", wins: "Best precision on the final top-k", loses: "Extra latency and cost per query from the cross-encoder pass" },
];

const fusionTable = [
  { method: "Convex combination (weighted sum)", how: "combined = alpha × dense + (1 − alpha) × sparse, after normalizing both scores", note: "Needs a tuned alpha per corpus since BM25 scores are unbounded and cosine similarity isn't" },
  { method: "Reciprocal Rank Fusion (RRF)", how: "Sum 1 / (k + rank) for each document across the two ranked lists, k = 60 by default", note: "Ignores raw scores entirely — only rank position matters, so no normalization is needed" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is hybrid search in RAG?",
    a: "Hybrid search runs a BM25 lexical search and a dense vector search against the same query in parallel, then merges the two ranked lists into one before passing results to the LLM. It exists because the two methods fail in opposite ways: BM25 matches exact tokens like IDs and error codes but misses paraphrases, while vector search matches meaning but blurs rare identifiers the embedding model never saw clearly during training.",
  },
  {
    q: "What is Reciprocal Rank Fusion (RRF)?",
    a: "RRF is the standard way to merge two ranked lists in hybrid search. For each document it sums 1 / (k + rank) across every list the document appears in, using a constant k (commonly 60, from the original 2009 paper), then sorts by that total. It works on rank position instead of raw score, which avoids the problem that BM25 scores are unbounded while cosine similarity is bounded — the two scales can't be compared directly, but ranks can.",
  },
  {
    q: "Do I need a reranker if I already have hybrid search?",
    a: "Not always, but it's the highest-leverage addition once hybrid retrieval is in place. A cross-encoder reranker reads the query and each candidate chunk together, instead of encoding them separately like a bi-encoder does, so it scores relevance more precisely at the cost of extra latency — which is why it's only run on a small shortlist (typically 20–50 candidates) that hybrid search already narrowed down, not the whole corpus.",
  },
  {
    q: "How much does hybrid search actually improve retrieval over vector search alone?",
    a: "It depends heavily on the corpus. On financial text-and-table benchmarks, hybrid retrieval plus a cross-encoder reranker reached Recall@5 of 0.816, versus 0.695 for hybrid alone and 0.587 for dense vector search alone — but on clean, uniform prose the gain from adding BM25 can be much smaller. Measure it on your own eval set rather than assuming a fixed lift.",
  },
  {
    q: "Which vector databases support hybrid search and RRF natively?",
    a: "Elasticsearch, OpenSearch, Azure AI Search, MongoDB Atlas, Qdrant, and Weaviate all support RRF as a built-in or default fusion method for combining lexical and vector results. Pinecone supports hybrid search either through a single index storing both dense and sparse vectors (combined with a tuned alpha weight) or by running separate searches and fusing the ranked lists client-side with RRF.",
  },
  {
    q: "When should I skip hybrid search and just use vector search?",
    a: "If your corpus is uniform natural-language prose with few identifiers, codes, or proper nouns, and your queries are full sentences rather than fragments, vector search alone often performs close to hybrid search while being simpler to operate. Add BM25 once you notice retrieval missing queries that contain exact strings — ticket numbers, version numbers, product codes — that an embedding model compresses away.",
  },
];

const HybridSearchRagPost = () => {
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
                  <Search className="h-4 w-4 text-primary-foreground" />
                  <span className="text-sm font-medium text-primary-foreground">RAG & Retrieval</span>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 leading-tight">
                Hybrid Search for RAG: BM25 + Vectors with Reciprocal Rank Fusion (and When to Add a Reranker)
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>Hybrid search fixes a blind spot plain vector search can't fix on its own:</strong> dense
                embeddings match meaning but blur exact tokens like IDs, error codes, and product names, while BM25
                keyword search matches those tokens exactly but misses paraphrases. Running both and merging the
                results with <strong>Reciprocal Rank Fusion (RRF)</strong> gets you both kinds of recall, and an
                optional <strong>cross-encoder reranker</strong> on top sharpens precision on the final shortlist.
                This guide covers how hybrid search and RRF actually work, when a reranker is worth the extra
                latency, and how this step fits with{" "}
                <Link to="/blog/rag-chunking-strategies" className="text-primary hover:underline">chunking</Link> and{" "}
                <Link to="/blog/embedding-model-for-rag" className="text-primary hover:underline">embedding model choice</Link>{" "}
                earlier in the pipeline.
              </p>

              <Card className="p-4 sm:p-6 bg-gradient-card border-border">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-800 flex items-center justify-center flex-shrink-0">
                    <User className="h-6 w-6 text-white" />
                  </div>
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
                      Dec 7, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      9 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <HybridSearchHeroDiagram />

            <ExploreWithAI path="/blog/rag-hybrid-search-reranking" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is hybrid search in RAG?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Hybrid search runs two retrieval methods against the same query at the same time — a{" "}
                  <strong>BM25 lexical search</strong> that scores exact word overlap, and a{" "}
                  <strong>dense vector search</strong> that scores semantic similarity between embeddings — then
                  merges the two ranked lists into one before anything reaches the{" "}
                  <Link to="/blog/retrieval-augmented-generation-guide" className="text-primary hover:underline">RAG pipeline's</Link>{" "}
                  generation step (
                  <RefLink href="https://docs.pinecone.io/guides/search/hybrid-search">Pinecone — Hybrid search</RefLink>
                  ; <RefLink href="https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval">
                    Azure Architecture Center — RAG information-retrieval phase
                  </RefLink>
                  ). It exists because the two retrievers fail in opposite ways on the same query.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  An embedding model compresses a chunk of text into a few hundred or thousand numbers that capture
                  gist, not identity — a ticket number like <code>HL-1042</code> or a command like{" "}
                  <code>beaconctl certs renew</code> is a tiny fraction of a chunk's meaning and gets averaged away
                  in that compression. BM25 has no such blind spot for exact strings, because it scores literal
                  token overlap, weighted so rare terms count more than common ones (
                  <RefLink href="https://docs.pinecone.io/guides/search/search-overview">Pinecone — Search overview</RefLink>
                  ). The trade is symmetric: BM25 misses a question phrased with different words than the source
                  document uses, which is exactly where vector search wins.
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Method</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Wins on</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Loses on</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {retrieverTable.map((r) => (
                            <TableRow key={r.method}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.method}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.wins}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.loses}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="rrf" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How does Reciprocal Rank Fusion (RRF) merge the two lists?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  You can't just add a BM25 score to a cosine similarity score — BM25 is unbounded and changes scale
                  from query to query, while cosine similarity is bounded, typically in roughly [-1, 1] (
                  <RefLink href="https://docs.pinecone.io/guides/search/hybrid-search/single-index">
                    Pinecone — Run hybrid search on a single index
                  </RefLink>
                  ). <strong>Reciprocal Rank Fusion</strong> sidesteps the problem by ignoring raw scores entirely
                  and working on rank position instead: for every document, it sums{" "}
                  <code>1 / (k + rank)</code> across each ranked list the document appears in, then sorts by that
                  total. The method comes from a 2009 SIGIR paper by Cormack, Clarke, and Buettcher, which found it
                  consistently beat other fusion methods including trained learning-to-rank models, using{" "}
                  <code>k = 60</code> (
                  <RefLink href="https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf">
                    Cormack, Clarke &amp; Buettcher — Reciprocal Rank Fusion Outperforms Condorcet (SIGIR 2009)
                  </RefLink>
                  ).
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Fusion method</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">How it works</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Note</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {fusionTable.map((r) => (
                            <TableRow key={r.method}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.method}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.how}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.note}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  RRF's rank-only approach is why it's become the default fusion method across most managed and
                  open-source hybrid search implementations — Elasticsearch, OpenSearch, Azure AI Search, and
                  MongoDB Atlas all ship it as a built-in option (
                  <RefLink href="https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval">
                    Azure Architecture Center — hybrid queries and RRF ranking
                  </RefLink>
                  ; <RefLink href="https://docs.pinecone.io/guides/search/hybrid-search">Pinecone — Hybrid search</RefLink>
                  ), while Pinecone supports it either as a convex combination inside a single dense+sparse index or
                  as client-side RRF across separate searches.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the weekly AI engineering brief"
                subtext="RAG, agents, evals, and the tools worth using — one practical email a week. Plus the free roadmap PDF."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="reranker" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">When should I add a reranker on top of hybrid search?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Hybrid search and RRF are built for <strong>recall</strong> — getting the right chunk into a
                  shortlist at all. A <strong>cross-encoder reranker</strong> does the opposite job: it reads the
                  query and each candidate chunk together, rather than encoding them separately like the bi-encoder
                  behind vector search does, so it can score relevance far more precisely. The cost is that it's
                  too slow to run over an entire corpus, which is why it only reorders the small shortlist — typically
                  20 to 50 candidates — that hybrid retrieval already narrowed down (
                  <RefLink href="https://arxiv.org/html/2604.01733">
                    From BM25 to Corrective RAG: Benchmarking Retrieval Strategies for Text-and-Table Documents (arXiv)
                  </RefLink>
                  ).
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The lift is real but corpus-dependent: on a financial text-and-table benchmark, a two-stage
                  pipeline of hybrid RRF retrieval followed by a cross-encoder reranker reached{" "}
                  <strong>Recall@5 of 0.816</strong>, against <strong>0.695</strong> for hybrid RRF alone (a
                  +17.4% relative gain) and <strong>0.587</strong> for dense vector search alone — with MRR@3
                  jumping from 0.433 to 0.605 once the reranker was added (
                  <RefLink href="https://arxiv.org/html/2604.01733">
                    arXiv 2604.01733 — Hybrid + cross-encoder reranking results
                  </RefLink>
                  ). A separate financial-filings benchmark reported cross-encoder reranking lifting Mean Reciprocal
                  Rank from 0.160 to 0.750 at the optimal retrieval-depth setting — a 59-point absolute improvement
                  — at roughly 2 seconds of added latency per query (
                  <RefLink href="https://arxiv.org/html/2511.18177">
                    arXiv 2511.18177 — Rethinking Retrieval: cross-encoder reranking results
                  </RefLink>
                  ). Both papers also found diminishing or negative returns from an undersized candidate pool —
                  reranking only 10–20 initial candidates performed worse than reranking 50+, because the correct
                  chunk sometimes wasn't in the small pool to begin with.
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Add a reranker</strong> when precision on the final top-k matters more than raw latency — support search, compliance Q&amp;A, anything where a wrong chunk in context causes a wrong answer.</li>
                    <li>• <strong>Skip it</strong> for latency-sensitive paths (sub-second chat) unless you've measured the accuracy gap is worth it, or start with a smaller, faster cross-encoder before reaching for the biggest model.</li>
                    <li>• <strong>Candidate pool size matters</strong> — retrieve at least 20–50 candidates into the reranker, not just the final top-5, or the reranker has nothing useful to reorder.</li>
                    <li>• <strong>Open-source options</strong> (BGE reranker family, ColBERT-style late-interaction models) avoid a per-call API cost but need a GPU for low latency; hosted rerank APIs trade a per-query fee for zero infrastructure.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="when-to-use" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">When is hybrid search worth the extra complexity?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Hybrid search adds a second retrieval system to run and fuse, so it's not free complexity. Pinecone's
                  own guidance frames it plainly: reach for hybrid when your corpus mixes natural language with exact
                  identifiers — part numbers, error strings, legal section numbers, customer names — where no single
                  signal orders results well on its own (
                  <RefLink href="https://docs.pinecone.io/guides/search/search-overview">Pinecone — Search overview</RefLink>
                  ). A benchmark on financial documents with mixed text and tables found BM25 actually outperformed a
                  modern dense retriever on its own, which the authors note challenges the common assumption that
                  semantic search always dominates — a reminder that the right retriever is domain-dependent, not a
                  universal default (
                  <RefLink href="https://arxiv.org/html/2604.01733">arXiv 2604.01733 — BM25 vs dense retrieval on financial documents</RefLink>
                  ).
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  If your corpus is uniform long-form prose and your users type full sentences rather than fragments,
                  vector search alone often gets you most of the way there, and adding BM25 may only move the needle
                  a point or two — which is why this, like{" "}
                  <Link to="/blog/rag-chunking-strategies" className="text-primary hover:underline">chunking strategy</Link>{" "}
                  and{" "}
                  <Link to="/blog/vector-database-for-rag" className="text-primary hover:underline">vector database choice</Link>, is
                  a decision to validate on your own{" "}
                  <Link to="/blog/rag-evaluation-metrics" className="text-primary hover:underline">retrieval eval set</Link>,
                  not a rule to apply blindly.
                </p>
              </section>

              <ExploreWithAI path="/blog/rag-hybrid-search-reranking" variant="questions" />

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
                  <li>• <RefLink href="https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf">Cormack, Clarke &amp; Buettcher — Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods (SIGIR 2009)</RefLink></li>
                  <li>• <RefLink href="https://docs.pinecone.io/guides/search/hybrid-search">Pinecone Docs — Hybrid Search</RefLink></li>
                  <li>• <RefLink href="https://docs.pinecone.io/guides/search/hybrid-search/single-index">Pinecone Docs — Run Hybrid Search on a Single Index</RefLink></li>
                  <li>• <RefLink href="https://docs.pinecone.io/guides/search/search-overview">Pinecone Docs — Search Overview</RefLink></li>
                  <li>• <RefLink href="https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-information-retrieval">Microsoft Azure Architecture Center — Develop a RAG Solution: Information-Retrieval Phase</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/html/2604.01733">arXiv 2604.01733 — From BM25 to Corrective RAG: Benchmarking Retrieval Strategies for Text-and-Table Documents</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/html/2511.18177">arXiv 2511.18177 — Rethinking Retrieval: From Traditional RAG to Agentic and Non-Vector Reasoning Systems</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/rag-hybrid-search-reranking" />
      <Footer />
    </div>
  );
};

export default HybridSearchRagPost;

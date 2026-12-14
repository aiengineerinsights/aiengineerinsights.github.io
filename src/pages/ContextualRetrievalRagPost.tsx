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
import ContextualRetrievalHeroDiagram from "@/components/ContextualRetrievalHeroDiagram";
import NewsletterSignup from "@/components/NewsletterSignup";
import ExploreWithAI from "@/components/ExploreWithAI";
import TopmateCTA from "@/components/TopmateCTA";

/** Underlined, high-contrast external reference link. */
const RefLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
    {children}
  </a>
);

const failureTable = [
  { setup: "Baseline (plain embeddings only)", rate: "5.7%", note: "No contextualization, no BM25, no reranking" },
  { setup: "Contextual Embeddings", rate: "3.7%", note: "35% relative reduction vs baseline" },
  { setup: "Contextual Embeddings + Contextual BM25", rate: "2.9%", note: "49% relative reduction vs baseline" },
  { setup: "+ Reranking (150 candidates → top 20)", rate: "1.9%", note: "67% relative reduction vs baseline" },
];

// Q&A also emitted as FAQPage JSON-LD at build time (see postbuild-seo.mjs).
const faqs = [
  {
    q: "What is contextual retrieval in RAG?",
    a: "Contextual retrieval is a technique, introduced by Anthropic, that prepends a short LLM-generated explanatory context to each chunk before it is embedded and BM25-indexed. Instead of indexing an isolated chunk like \"revenue grew 3%,\" you index \"ACME Corp Q2 2024 filing: revenue grew 3% from the prior quarter\" — giving both the embedding model and the lexical index the document-level context the raw chunk lost when it was split out.",
  },
  {
    q: "Does contextual retrieval replace hybrid search or reranking?",
    a: "No — Anthropic's own results show the techniques stack: contextual embeddings alone cut Anthropic's reported failure rate from 5.7% to 3.7%, adding contextual BM25 brought it to 2.9%, and adding a reranker brought it to 1.9%. The arXiv T2-RAGBench benchmark reached the same conclusion from the opposite direction — the best overall pipeline in that study combined hybrid search (BM25 + dense with RRF) with Cohere reranking, without contextualization, beating contextual approaches tested alone. Contextualization, hybrid search, and reranking are complementary layers, not substitutes for each other.",
  },
  {
    q: "What does contextual retrieval cost at indexing time?",
    a: "One LLM call per chunk, since the model must read the whole document plus the chunk to write its 50-100 token context. That's a one-time (or per-update) indexing cost, not a per-query cost, but it scales with corpus size — datapizza.tech's replication and the T2-RAGBench benchmark both frame it as a cost that's worth validating on your own corpus, especially at very large scale, rather than assuming it's free to add.",
  },
  {
    q: "Do I need Claude specifically to generate the context, or does any LLM work?",
    a: "Anthropic's own post states the technique works with any sufficiently capable LLM for the context-generation step, not only Claude — the requirement is a model good enough to read a document and chunk together and write an accurate, concise explanatory summary, not a specific vendor.",
  },
  {
    q: "Is contextual retrieval always worth the extra cost?",
    a: "Not universally. The independent replication by datapizza.tech found contextual retrieval beat baseline retrieval in nearly every scenario, with the biggest gains on harder questions and at low k, but the T2-RAGBench financial-document benchmark found that hybrid search plus reranking without contextualization still won outright on recall@5 in that corpus, and that BM25 alone beat plain dense retrieval there too. Whether contextualization earns its indexing-time LLM cost is corpus-dependent — test it against your own documents and queries before committing to it at scale.",
  },
  {
    q: "Are Anthropic's reported failure-rate numbers independently verified?",
    a: "They are Anthropic's own internal measurements, averaged across codebases, fiction, arXiv papers, and science papers, and they measure top-20-chunk retrieval failure (1 minus recall@20) — not an independent, third-party-audited benchmark, and not a direct measure of final answer quality. Independent work, including the datapizza.tech replication (a 56-question public D&D SRD dataset plus two private datasets) and the T2-RAGBench financial-document benchmark, reproduces the direction of the effect but not Anthropic's exact magnitudes, and shows the size of the gain varies by corpus, difficulty, and k.",
  },
];

const ContextualRetrievalRagPost = () => {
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
                Contextual Retrieval for RAG: How Prepending Context to Chunks Cuts Retrieval Failures
              </h1>

              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                <strong>Contextual retrieval fixes the biggest hidden flaw in standard RAG chunking:</strong> a chunk
                embedded in isolation loses the document context that explains what it's actually about. Anthropic's{" "}
                <RefLink href="https://anthropic.com/engineering/contextual-retrieval">Contextual Retrieval</RefLink>{" "}
                technique has an LLM write a short context for each chunk — using the whole document plus that chunk
                — and prepends it before the chunk is embedded <em>and</em> BM25-indexed. Anthropic reports this
                cutting its own measured top-20 retrieval failure rate from 5.7% to as low as 1.9% once combined with
                reranking. Here's what it is, how it works, Anthropic's numbers, and what independent testing found.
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
                      Dec 14, 2026
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      11 min read
                    </div>
                  </div>
                </div>
              </Card>
            </header>

            <ContextualRetrievalHeroDiagram />

            <div className="rounded-xl border border-border bg-muted/30 p-5 sm:p-6 mb-8 sm:mb-10">
              <p className="text-sm sm:text-base leading-relaxed m-0">
                <strong>TL;DR:</strong> Contextual retrieval has an LLM prepend a short (50-100 token), document-aware
                context to each chunk before it's embedded and BM25-indexed — fixing the context loss that happens
                when a chunk is split out of its source document. Anthropic reports its own top-20 retrieval failure
                rate falling from 5.7% (plain embeddings) to 3.7% (contextual embeddings), 2.9% (+ contextual BM25),
                and 1.9% (+ reranking). Independent replications confirm the direction but show the size of the gain
                depends on your corpus, question difficulty, and k — it's a real, complementary improvement, not a
                substitute for <Link to="/blog/rag-hybrid-search-reranking" className="text-primary hover:underline">hybrid search and reranking</Link>, and it costs one LLM call per chunk at indexing time.
              </p>
            </div>

            <ExploreWithAI path="/blog/contextual-retrieval-rag" variant="strip" />

            <article className="prose prose-sm sm:prose-base lg:prose-lg max-w-none">
              <section className="mb-6 sm:mb-8">
                <h2 id="what-is" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What is contextual retrieval?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Contextual retrieval is a technique Anthropic{" "}
                  <RefLink href="https://anthropic.com/engineering/contextual-retrieval">introduced on September 19, 2024</RefLink>{" "}
                  to fix a specific, well-known failure mode in retrieval-augmented generation: when a document is{" "}
                  <Link to="/blog/rag-chunking-strategies" className="text-primary hover:underline">split into chunks</Link>{" "}
                  for indexing, each chunk is embedded and searched in isolation. A chunk that reads "revenue grew 3%
                  from the prior quarter" carries no signal about which company or which quarter it refers to — that
                  context lived in the surrounding paragraphs, and standard chunking throws it away before the chunk
                  ever reaches an embedding model or a lexical index.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's fix has two parts that are usually described together as <strong>Contextual
                  Embeddings</strong> and <strong>Contextual BM25</strong>: before a chunk is indexed, a model is
                  given the whole document plus that specific chunk, and asked to write a short explanatory context —
                  typically 50 to 100 tokens — that situates the chunk within the document. That context is prepended
                  to the chunk, and it's the <em>combined</em> text — context plus original chunk — that gets both
                  embedded for vector search and indexed into BM25 for lexical search. The chunk a reader eventually
                  sees in a retrieved result can still be the original text; the context exists to make retrieval find
                  it in the first place.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="how-it-works" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">How contextual retrieval works</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The core move happens once, at indexing time, per chunk:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ol className="space-y-2 text-sm sm:text-base list-decimal list-inside">
                    <li><strong>Split the document into chunks</strong>, the same way any RAG pipeline would.</li>
                    <li><strong>For each chunk</strong>, give a model the full document and that chunk, and ask it to
                      write a short context explaining what the chunk is about and where it sits in the document — in
                      words, Anthropic's prompt pattern is roughly: "here is the whole document; here is a chunk we
                      want to situate within it; write a short, succinct context to situate this chunk for the
                      purposes of improving search retrieval."</li>
                    <li><strong>Prepend that context</strong> to the chunk's text, producing a "contextualized chunk."</li>
                    <li><strong>Embed and BM25-index the contextualized chunk</strong> — not the raw chunk — so both
                      the vector index and the lexical index carry the document-level signal.</li>
                  </ol>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's own post states this works with <strong>any sufficiently capable LLM</strong> for the
                  context-generation step — it isn't a Claude-only technique, though running it at scale means one
                  model call per chunk, which is the main practical cost (more on that below). At query time, nothing
                  about retrieval itself changes: you still run{" "}
                  <Link to="/blog/rag-hybrid-search-reranking" className="text-primary hover:underline">hybrid search</Link>{" "}
                  (or vector search alone) and, optionally, a reranking pass — contextual retrieval only changes what
                  gets indexed, not how it's searched.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="anthropic-numbers" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Anthropic's reported numbers</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic measured <strong>top-20-chunk retrieval failure rate</strong> (1 minus recall@20),
                  averaged across codebases, fiction, arXiv papers, and science papers. These are Anthropic's own
                  internal measurements, not an independently audited benchmark, and they measure retrieval failure —
                  not final answer quality:
                </p>
                <div className="overflow-x-auto mb-4 sm:mb-6 -mx-4 sm:mx-0">
                  <div className="min-w-full inline-block align-middle">
                    <div className="overflow-hidden border rounded-lg mx-4 sm:mx-0">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Setup</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Top-20 failure rate</TableHead>
                            <TableHead className="text-xs sm:text-sm px-2 sm:px-4">Note</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {failureTable.map((r) => (
                            <TableRow key={r.setup}>
                              <TableCell className="font-medium text-xs sm:text-sm px-2 sm:px-4">{r.setup}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.rate}</TableCell>
                              <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{r.note}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Read as relative reduction from baseline: contextual embeddings alone cut Anthropic's reported
                  failure rate by <strong>35%</strong>, adding contextual BM25 reached <strong>49%</strong>, and
                  adding a reranking pass — retrieving roughly 150 candidates, reranking, and keeping the top 20 —
                  reached <strong>67%</strong>. Each layer adds on top of the last; none of them is a substitute for
                  the others in Anthropic's own data.
                </p>
              </section>

              <NewsletterSignup
                heading="Get the weekly AI engineering brief"
                subtext="RAG, retrieval, and the techniques worth shipping — one practical email a week. Plus the free roadmap PDF."
              />

              <section className="mb-6 sm:mb-8">
                <h2 id="independent-replication" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">What independent testing found</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Two independent write-ups give a more textured picture than Anthropic's own numbers alone.{" "}
                  <RefLink href="https://datapizza.tech/en/blog/lessons-from-testing-contextual-retrieval-on-multiple-datasets">datapizza.tech's replication</RefLink>{" "}
                  tested on a 56-question public D&amp;D SRD dataset plus two private, NDA-covered datasets, using
                  Cohere embed-v4.0 and Qdrant for retrieval, with Cohere Rerank v4 Pro and Qwen3 Reranker 8B as
                  rerankers. Contextual retrieval beat baseline retrieval in nearly every scenario they tested, but
                  with real nuance:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Gains were larger on harder questions.</strong> "Medium difficulty" questions saw
                      bigger improvements than easy ones, because baseline retrieval was already near 100% recall on
                      easy questions — there wasn't much room left to improve.</li>
                    <li>• <strong>Gains were biggest at low k</strong> (k=5), and sometimes flat or slightly negative
                      around k=10 when no reranker was used.</li>
                    <li>• <strong>A reranker removed that dip.</strong> Adding a reranker stabilized the gains, and
                      contextual retrieval still beat baseline in almost every case with a reranker in place.</li>
                    <li>• <strong>One documented exception:</strong> Private Dataset 1 with the Qwen3 Reranker 8B,
                      which the source attributes to that dataset's messy chunking — described as an edge case, not a
                      trend against contextual retrieval.</li>
                  </ul>
                </div>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  A separate, peer-reviewed-adjacent benchmark,{" "}
                  <RefLink href="https://arxiv.org/html/2604.01733">"From BM25 to Corrective RAG: Benchmarking Retrieval Strategies for Text-and-Table Documents"</RefLink>,
                  tested 10 retrieval strategies on T2-RAGBench — 23,088 queries over 7,318 financial documents (SEC
                  filings and annual reports). Contextual Dense retrieval improved Recall@5 by +2.8 percentage points
                  over plain dense retrieval (0.587 → ~0.615), and Contextual Hybrid (contextual retrieval plus
                  BM25+dense fused with RRF) improved Recall@5 by +2.2 points over plain Hybrid RRF (0.695 → 0.717).
                  But the single best pipeline in that benchmark was <strong>Hybrid (BM25+Dense, RRF) + Cohere Rerank
                  v4 Pro</strong> — no contextualization at all — reaching Recall@5 of <strong>0.816</strong>. In this
                  specific financial-document corpus, hybrid search plus reranking outright beat contextual retrieval
                  tested without a reranker, even though contextualization still helped whenever it was added to a
                  given baseline. The same study also found BM25 alone outperforming dense retrieval
                  (text-embedding-3-large) on this corpus — a finding about lexical vs. dense search specifically,
                  worth noting but not a claim about contextual retrieval.
                </p>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="comparison-table" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Plain embeddings vs. contextual embeddings vs. +BM25 vs. +reranking</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  Anthropic's own failure-rate table (above) is the clearest side-by-side of what each additional
                  layer buys, read the other direction — as what each layer protects against:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Plain embeddings</strong> — simplest to build, but every chunk is searched blind to
                      its document context; this is the 5.7% failure baseline.</li>
                    <li>• <strong>Contextual embeddings</strong> — fixes semantic context loss for vector search
                      specifically; one LLM call per chunk at indexing time; 3.7% in Anthropic's data.</li>
                    <li>• <strong>Contextual embeddings + contextual BM25</strong> — also fixes lexical context loss,
                      so exact terms the context adds (company names, dates, section headers) become matchable by
                      keyword search too; 2.9% in Anthropic's data.</li>
                    <li>• <strong>+ reranking</strong> — adds a precision pass over a wider candidate pool (Anthropic
                      retrieves ~150 candidates before reranking down to 20); highest accuracy, highest latency; 1.9%
                      in Anthropic's data.</li>
                  </ul>
                </div>
              </section>

              <section className="mb-6 sm:mb-8">
                <h2 id="when-worth-it" className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">When is contextual retrieval worth the indexing cost?</h2>
                <p className="text-muted-foreground leading-relaxed mb-4 text-sm sm:text-base">
                  The honest practitioner read, combining Anthropic's numbers with both independent studies:
                </p>
                <div className="bg-muted/50 p-4 sm:p-6 rounded-lg mb-4 sm:mb-6">
                  <ul className="space-y-2 text-sm sm:text-base">
                    <li>• <strong>Reach for it</strong> when chunks genuinely lose meaning out of context — long
                      reports, codebases, legal or financial documents, fiction, anything where a chunk's referents
                      (which company, which section, which function) live outside the chunk itself.</li>
                    <li>• <strong>It's cheapest to add</strong> if you already re-embed on document updates rather than
                      streaming new chunks constantly — the LLM call happens once per chunk at index time, not per
                      query, so the cost scales with how much content you index and re-index, not with query volume.</li>
                    <li>• <strong>It's least likely to be the highest-leverage change</strong> if you haven't added{" "}
                      <Link to="/blog/rag-hybrid-search-reranking" className="text-primary hover:underline">hybrid search and reranking</Link>{" "}
                      yet — the T2-RAGBench benchmark found hybrid+reranking without contextualization beat
                      contextualization tested alone, so if you're starting from a plain vector-only baseline, hybrid
                      search and a reranker are the more proven first moves.</li>
                    <li>• <strong>Measure before committing at scale.</strong> Both independent studies found the gain
                      is corpus- and question-dependent, not a fixed percentage you can assume applies to your data.
                      Run it on a representative{" "}
                      <Link to="/blog/rag-evaluation-metrics" className="text-primary hover:underline">retrieval eval set</Link>{" "}
                      before paying the indexing-time LLM cost across your whole corpus.</li>
                  </ul>
                </div>
              </section>

              <ExploreWithAI path="/blog/contextual-retrieval-rag" variant="questions" />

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
                  <li>• <RefLink href="https://anthropic.com/engineering/contextual-retrieval">Anthropic — Introducing Contextual Retrieval (Sep 19, 2024)</RefLink></li>
                  <li>• <RefLink href="https://datapizza.tech/en/blog/lessons-from-testing-contextual-retrieval-on-multiple-datasets">datapizza.tech — Lessons from Testing Contextual Retrieval on Multiple Datasets</RefLink></li>
                  <li>• <RefLink href="https://arxiv.org/html/2604.01733">arXiv — From BM25 to Corrective RAG: Benchmarking Retrieval Strategies for Text-and-Table Documents</RefLink></li>
                </ul>
              </section>
            </article>
          </div>
        </div>
      </main>

      <RelatedPosts current="/blog/contextual-retrieval-rag" />
      <Footer />
    </div>
  );
};

export default ContextualRetrievalRagPost;

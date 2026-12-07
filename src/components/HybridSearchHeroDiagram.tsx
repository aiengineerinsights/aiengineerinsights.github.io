// Hero diagram for "Hybrid Search for RAG". Pure inline SVG so it prerenders
// to crawler-visible markup and doubles as the OG image (viewBox 1200x630).
// Shows a query fanning into a BM25 lexical branch and a dense vector branch,
// fused by Reciprocal Rank Fusion, then optionally reordered by a reranker.
const HybridSearchHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 630"
        role="img"
        aria-label="How hybrid search works in RAG. A single query is sent to two retrievers in parallel: BM25 lexical search, which matches exact tokens like IDs and error codes, and dense vector search, which matches meaning and paraphrases. Reciprocal Rank Fusion merges the two ranked lists by rank position, not raw score, into one candidate list. An optional cross-encoder reranker then reads the query and each candidate together and reorders the top results for precision before they are passed to the LLM."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="hybridBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="hybridArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#5b7488" />
          </marker>
        </defs>

        <rect width="1200" height="630" fill="url(#hybridBg)" />
        <g fill="#a78bfa" opacity="0.05">
          {Array.from({ length: 13 }).map((_, r) =>
            Array.from({ length: 24 }).map((_, c) => (
              <circle key={`${r}-${c}`} cx={40 + c * 49} cy={24 + r * 46} r="1.6" />
            ))
          )}
        </g>

        <text x="600" y="46" textAnchor="middle" fill="#f1e9ff" fontSize="19" fontWeight="800" letterSpacing="1">
          HYBRID SEARCH FOR RAG
        </text>
        <text x="600" y="70" textAnchor="middle" fill="#c4b5fd" fontSize="12.5">
          BM25 + vectors, fused by rank — then an optional reranker for precision
        </text>

        {/* query */}
        <rect x="40" y="150" width="160" height="90" rx="10" fill="#0e1a24" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="120" y="188" textAnchor="middle" fill="#eaf4fb" fontSize="14" fontWeight="700">Query</text>
        <text x="120" y="208" textAnchor="middle" fill="#c4b5fd" fontSize="10.5">"HL-1042 return policy"</text>

        <line x1="200" y1="175" x2="280" y2="130" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#hybridArrow)" />
        <line x1="200" y1="215" x2="280" y2="260" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#hybridArrow)" />

        {/* BM25 branch */}
        <rect x="290" y="90" width="260" height="80" rx="10" fill="#0e1a24" stroke="#2563eb" strokeWidth="1.6" />
        <text x="420" y="122" textAnchor="middle" fill="#eaf4fb" fontSize="14" fontWeight="700">BM25 lexical search</text>
        <text x="420" y="144" textAnchor="middle" fill="#93c5fd" fontSize="10.5">exact tokens: IDs, codes, names</text>

        {/* dense branch */}
        <rect x="290" y="220" width="260" height="80" rx="10" fill="#0e1a24" stroke="#059669" strokeWidth="1.6" />
        <text x="420" y="252" textAnchor="middle" fill="#eaf4fb" fontSize="14" fontWeight="700">Dense vector search</text>
        <text x="420" y="274" textAnchor="middle" fill="#6ee7b7" fontSize="10.5">meaning &amp; paraphrases</text>

        <line x1="550" y1="130" x2="640" y2="195" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#hybridArrow)" />
        <line x1="550" y1="260" x2="640" y2="225" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#hybridArrow)" />

        {/* RRF fusion */}
        <rect x="650" y="160" width="220" height="100" rx="10" fill="#0e1a24" stroke="#f59e0b" strokeWidth="1.8" />
        <text x="760" y="198" textAnchor="middle" fill="#eaf4fb" fontSize="14" fontWeight="700">Reciprocal Rank</text>
        <text x="760" y="218" textAnchor="middle" fill="#fcd34d" fontSize="12.5" fontWeight="700">Fusion (RRF, k=60)</text>
        <text x="760" y="240" textAnchor="middle" fill="#8fb8cc" fontSize="10">fuses by rank, not raw score</text>

        <line x1="870" y1="210" x2="940" y2="210" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#hybridArrow)" />

        {/* reranker */}
        <rect x="950" y="160" width="210" height="100" rx="10" fill="#0e1a24" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5,4" />
        <text x="1055" y="198" textAnchor="middle" fill="#eaf4fb" fontSize="14" fontWeight="700">Cross-encoder</text>
        <text x="1055" y="218" textAnchor="middle" fill="#fca5a5" fontSize="12.5" fontWeight="700">reranker (optional)</text>
        <text x="1055" y="240" textAnchor="middle" fill="#8fb8cc" fontSize="10">reads query+doc together</text>

        <line x1="760" y1="260" x2="760" y2="330" stroke="#33506a" strokeWidth="1.4" markerEnd="url(#hybridArrow)" />
        <line x1="1055" y1="260" x2="900" y2="330" stroke="#33506a" strokeWidth="1.4" markerEnd="url(#hybridArrow)" strokeDasharray="5,4" />

        <text x="600" y="370" textAnchor="middle" fill="#eaf4fb" fontSize="15" fontWeight="700">
          Top-k passed to the LLM
        </text>

        <rect x="150" y="410" width="900" height="34" rx="8" fill="#0e1a24" stroke="#33506a" strokeWidth="1.4" />
        <rect x="150" y="410" width="300" height="34" rx="8" fill="#2563eb" opacity="0.25" />
        <rect x="450" y="410" width="300" height="34" fill="#f59e0b" opacity="0.25" />
        <rect x="750" y="410" width="300" height="34" rx="8" fill="#dc2626" opacity="0.25" />
        <text x="300" y="433" textAnchor="middle" fill="#bfdbfe" fontSize="12">BM25 alone: misses paraphrases</text>
        <text x="600" y="433" textAnchor="middle" fill="#fde68a" fontSize="12">Hybrid + RRF: broad recall</text>
        <text x="900" y="433" textAnchor="middle" fill="#ffd7d7" fontSize="12">+ reranker: best precision, added latency</text>

        <text x="600" y="480" textAnchor="middle" fill="#8fb8cc" fontSize="11.5">
          Measure the gain on your own corpus — hybrid helps most on identifiers and jargon, less on clean prose.
        </text>
      </svg>
    </div>
  );
};

export default HybridSearchHeroDiagram;

// Hero diagram for "Contextual Retrieval for RAG". Pure inline SVG so it
// prerenders to crawler-visible markup and doubles as the OG image
// (viewBox 1200x560). Shows a raw chunk losing its surrounding document
// context, an LLM rewriting a short explanatory prefix from the whole
// document + that chunk, the contextualized chunk feeding both an embedding
// index and a BM25 index, and retrieval with an optional reranking step.
const ContextualRetrievalHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 560"
        role="img"
        aria-label="How contextual retrieval works. A raw chunk pulled out of a document loses the surrounding context that would explain what it refers to. An LLM is given the whole document plus that chunk and writes a short 50 to 100 token explanatory context. That context is prepended to the chunk to form a contextualized chunk. The contextualized chunk is indexed twice: once as a contextual embedding for vector search, and once as contextual BM25 for lexical search. At query time both indexes are searched, candidates are merged, and an optional reranker narrows 150 candidates down to the final top 20 passed to the LLM."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="ctxBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="ctxArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#5b7488" />
          </marker>
        </defs>

        <rect width="1200" height="560" fill="url(#ctxBg)" />
        <g fill="#a78bfa" opacity="0.05">
          {Array.from({ length: 12 }).map((_, r) =>
            Array.from({ length: 24 }).map((_, c) => (
              <circle key={`${r}-${c}`} cx={40 + c * 49} cy={24 + r * 44} r="1.6" />
            ))
          )}
        </g>

        <text x="600" y="40" textAnchor="middle" fill="#f1e9ff" fontSize="19" fontWeight="800" letterSpacing="1">
          CONTEXTUAL RETRIEVAL
        </text>
        <text x="600" y="62" textAnchor="middle" fill="#c4b5fd" fontSize="12.5">
          Prepend LLM-written context to each chunk before embedding and BM25-indexing it
        </text>

        {/* raw chunk, isolated from document */}
        <rect x="30" y="110" width="190" height="95" rx="10" fill="#0e1a24" stroke="#dc2626" strokeWidth="1.6" />
        <text x="125" y="140" textAnchor="middle" fill="#eaf4fb" fontSize="13.5" fontWeight="700">Raw chunk</text>
        <text x="125" y="160" textAnchor="middle" fill="#fca5a5" fontSize="10">"revenue grew 3% from</text>
        <text x="125" y="174" textAnchor="middle" fill="#fca5a5" fontSize="10">the prior quarter"</text>
        <text x="125" y="193" textAnchor="middle" fill="#8fb8cc" fontSize="9.5">which company? which quarter?</text>

        <line x1="220" y1="157" x2="280" y2="157" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />

        {/* LLM context generation, fed whole doc + chunk */}
        <rect x="290" y="80" width="230" height="155" rx="10" fill="#0e1a24" stroke="#f59e0b" strokeWidth="1.8" />
        <text x="405" y="108" textAnchor="middle" fill="#eaf4fb" fontSize="13.5" fontWeight="700">LLM writes context</text>
        <text x="405" y="126" textAnchor="middle" fill="#fcd34d" fontSize="10">given: whole document + chunk</text>
        <rect x="305" y="138" width="200" height="34" rx="6" fill="#132231" stroke="#33506a" strokeWidth="1" />
        <text x="405" y="158" textAnchor="middle" fill="#8fb8cc" fontSize="9.5">"ACME Corp Q2 2024 filing:</text>
        <rect x="305" y="178" width="200" height="40" rx="6" fill="#132231" stroke="#f59e0b" strokeWidth="1.1" />
        <text x="405" y="196" textAnchor="middle" fill="#fde68a" fontSize="9.5">50–100 tokens of context,</text>
        <text x="405" y="210" textAnchor="middle" fill="#fde68a" fontSize="9.5">any capable LLM can write it"</text>

        <line x1="520" y1="157" x2="580" y2="157" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />

        {/* contextualized chunk */}
        <rect x="590" y="100" width="230" height="115" rx="10" fill="#0e1a24" stroke="#059669" strokeWidth="1.8" />
        <text x="705" y="128" textAnchor="middle" fill="#eaf4fb" fontSize="13.5" fontWeight="700">Contextualized chunk</text>
        <text x="705" y="148" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">context + original chunk text</text>
        <text x="705" y="168" textAnchor="middle" fill="#8fb8cc" fontSize="9.5">"ACME Corp Q2 2024: revenue</text>
        <text x="705" y="183" textAnchor="middle" fill="#8fb8cc" fontSize="9.5">grew 3% from the prior quarter"</text>
        <text x="705" y="202" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">this is what gets indexed</text>

        {/* fan into two indexes */}
        <line x1="705" y1="215" x2="705" y2="250" stroke="#33506a" strokeWidth="1.4" />
        <line x1="705" y1="250" x2="500" y2="290" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />
        <line x1="705" y1="250" x2="910" y2="290" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />

        <rect x="370" y="300" width="260" height="75" rx="10" fill="#0e1a24" stroke="#2563eb" strokeWidth="1.6" />
        <text x="500" y="330" textAnchor="middle" fill="#eaf4fb" fontSize="13" fontWeight="700">Contextual embeddings</text>
        <text x="500" y="350" textAnchor="middle" fill="#93c5fd" fontSize="10">vector index — dense/semantic</text>

        <rect x="790" y="300" width="260" height="75" rx="10" fill="#0e1a24" stroke="#a78bfa" strokeWidth="1.6" />
        <text x="920" y="330" textAnchor="middle" fill="#eaf4fb" fontSize="13" fontWeight="700">Contextual BM25</text>
        <text x="920" y="350" textAnchor="middle" fill="#c4b5fd" fontSize="10">lexical index — exact tokens</text>

        <line x1="500" y1="375" x2="600" y2="410" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />
        <line x1="920" y1="375" x2="800" y2="410" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />

        <rect x="460" y="420" width="280" height="56" rx="10" fill="#0e1a24" stroke="#f59e0b" strokeWidth="1.6" />
        <text x="600" y="444" textAnchor="middle" fill="#eaf4fb" fontSize="13" fontWeight="700">Retrieve &amp; merge candidates</text>
        <text x="600" y="462" textAnchor="middle" fill="#fcd34d" fontSize="9.5">e.g. top ~150 before reranking</text>

        <line x1="740" y1="448" x2="810" y2="448" stroke="#33506a" strokeWidth="1.6" markerEnd="url(#ctxArrow)" />

        <rect x="820" y="420" width="220" height="56" rx="10" fill="#0e1a24" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5,4" />
        <text x="930" y="444" textAnchor="middle" fill="#eaf4fb" fontSize="12.5" fontWeight="700">Rerank (optional)</text>
        <text x="930" y="462" textAnchor="middle" fill="#fca5a5" fontSize="9.5">keep top 20 for the LLM</text>

        <text x="600" y="520" textAnchor="middle" fill="#8fb8cc" fontSize="11.5">
          Anthropic reports top-20 retrieval failure falling 5.7% → 1.9% as these layers are added — its own measurements, not independently confirmed.
        </text>
      </svg>
    </div>
  );
};

export default ContextualRetrievalHeroDiagram;

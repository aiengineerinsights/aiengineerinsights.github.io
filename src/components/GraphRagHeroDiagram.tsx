// Hero diagram for "GraphRAG vs Vector RAG". Pure inline SVG so it prerenders
// to crawler-visible markup and doubles as the OG image (viewBox 1200x560).
// Shows a single-hop query answered by vector similarity on the left, and a
// multi-hop query answered by graph traversal across entities on the right,
// converging on a hybrid "vector finds the entry point, graph expands" row.
const GraphRagHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 560"
        role="img"
        aria-label="GraphRAG versus vector RAG. On the left, a single-hop question such as what is the refund window is answered by vector similarity search over embedded chunks, returning one relevant passage. On the right, a multi-hop question such as which suppliers depend on the same sub-supplier as Acme has no single matching chunk, so a knowledge graph is traversed across entities and relationships — supplier to component to sub-supplier — to assemble the answer. A third row shows the hybrid pattern most production systems use: vector search finds the entry-point entities, then graph traversal expands outward from them."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="graphBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="graphArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#5b7488" />
          </marker>
        </defs>

        <rect width="1200" height="560" fill="url(#graphBg)" />
        <g fill="#a78bfa" opacity="0.05">
          {Array.from({ length: 12 }).map((_, r) =>
            Array.from({ length: 24 }).map((_, c) => (
              <circle key={`${r}-${c}`} cx={40 + c * 49} cy={24 + r * 44} r="1.6" />
            ))
          )}
        </g>

        <text x="600" y="38" textAnchor="middle" fill="#f1e9ff" fontSize="19" fontWeight="800" letterSpacing="1">
          GRAPHRAG VS VECTOR RAG
        </text>
        <text x="600" y="60" textAnchor="middle" fill="#c4b5fd" fontSize="12.5">
          Vectors retrieve a passage; a graph traverses relationships across many
        </text>

        {/* Row 1: single-hop vector RAG */}
        <text x="180" y="96" textAnchor="middle" fill="#8fb8cc" fontSize="11.5" fontWeight="700">SINGLE-HOP · VECTOR RAG</text>
        <rect x="40" y="108" width="280" height="50" rx="8" fill="#0e1a24" stroke="#2563eb" strokeWidth="1.6" />
        <text x="180" y="130" textAnchor="middle" fill="#eaf4fb" fontSize="11">"What is our refund window?"</text>
        <text x="180" y="146" textAnchor="middle" fill="#93c5fd" fontSize="9.5">one question, one passage has the answer</text>
        <line x1="180" y1="158" x2="180" y2="186" stroke="#33506a" strokeWidth="1.4" markerEnd="url(#graphArrow)" />
        <rect x="40" y="190" width="280" height="50" rx="8" fill="#0e1a24" stroke="#2563eb" strokeWidth="1.6" />
        <text x="180" y="212" textAnchor="middle" fill="#eaf4fb" fontSize="11" fontWeight="700">Embedding similarity search</text>
        <text x="180" y="228" textAnchor="middle" fill="#93c5fd" fontSize="9.5">top-k nearest chunks by cosine similarity</text>

        {/* Row 2: multi-hop graph RAG */}
        <text x="880" y="96" textAnchor="middle" fill="#8fb8cc" fontSize="11.5" fontWeight="700">MULTI-HOP · GRAPHRAG</text>
        <rect x="740" y="108" width="320" height="50" rx="8" fill="#0e1a24" stroke="#059669" strokeWidth="1.6" />
        <text x="900" y="130" textAnchor="middle" fill="#eaf4fb" fontSize="10.5">"Which suppliers depend on Acme's</text>
        <text x="900" y="146" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">same sub-supplier?" — no single chunk has this</text>

        <line x1="900" y1="158" x2="900" y2="186" stroke="#33506a" strokeWidth="1.4" markerEnd="url(#graphArrow)" />
        {/* three entity nodes with edges */}
        <circle cx="800" cy="215" r="26" fill="#132231" stroke="#059669" strokeWidth="1.6" />
        <text x="800" y="219" textAnchor="middle" fill="#6ee7b7" fontSize="9.5">Acme</text>
        <circle cx="900" cy="215" r="26" fill="#132231" stroke="#059669" strokeWidth="1.6" />
        <text x="900" y="219" textAnchor="middle" fill="#6ee7b7" fontSize="8.5">Component</text>
        <circle cx="1000" cy="215" r="26" fill="#132231" stroke="#059669" strokeWidth="1.6" />
        <text x="1000" y="219" textAnchor="middle" fill="#6ee7b7" fontSize="8.5">Sub-supplier</text>
        <line x1="826" y1="215" x2="874" y2="215" stroke="#059669" strokeWidth="1.4" markerEnd="url(#graphArrow)" />
        <line x1="926" y1="215" x2="974" y2="215" stroke="#059669" strokeWidth="1.4" markerEnd="url(#graphArrow)" />

        {/* Row 3: hybrid pattern, spanning the width */}
        <line x1="180" y1="240" x2="180" y2="300" stroke="#33506a" strokeWidth="1.2" strokeDasharray="4,4" />
        <line x1="900" y1="241" x2="900" y2="300" stroke="#33506a" strokeWidth="1.2" strokeDasharray="4,4" />
        <rect x="260" y="300" width="680" height="110" rx="10" fill="#0e1a24" stroke="#f59e0b" strokeWidth="1.8" />
        <text x="600" y="328" textAnchor="middle" fill="#eaf4fb" fontSize="14" fontWeight="700">Most production systems run both</text>
        <text x="600" y="350" textAnchor="middle" fill="#fcd34d" fontSize="10.5">Vector search finds the entry-point entities (fast, cheap, semantic)</text>
        <text x="600" y="368" textAnchor="middle" fill="#fcd34d" fontSize="10.5">→ graph traversal expands from those entities across relationships</text>
        <text x="600" y="390" textAnchor="middle" fill="#8fb8cc" fontSize="9.5">Route each query to the cheapest method that can answer it — not every question needs a graph.</text>

        <text x="600" y="440" textAnchor="middle" fill="#8fb8cc" fontSize="11">
          Neo4j-run 2026 study (NICD, 510 questions): GraphRAG answered 65.3% of complex questions vs 28.9% for vector-only RAG.
        </text>
        <text x="600" y="460" textAnchor="middle" fill="#8fb8cc" fontSize="11">
          Han et al. (HippoRAG 2, arXiv 2502.11371): pure extracted-triple retrieval scored 34.3 F1 on NQ vs 64.8 for plain RAG — hybrids won.
        </text>
      </svg>
    </div>
  );
};

export default GraphRagHeroDiagram;

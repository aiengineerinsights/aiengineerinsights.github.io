// Hero diagram for "IVFFlat vs HNSW for pgvector". Pure inline SVG so it
// prerenders to crawler-visible markup and doubles as the OG image
// (viewBox 1200x630, rasterised to public/og-ivfflat-vs-hnsw-pgvector.png).
// Two columns contrast the graph-based HNSW index against the
// cluster-based IVFFlat index on the axes engineers actually decide on.
const rows = [
  { label: "Structure", ivf: "Clusters (k-means lists)", hnsw: "Multilayer graph" },
  { label: "Needs data to build?", ivf: "Yes — trains on existing rows", hnsw: "No — builds on an empty table" },
  { label: "Recall at same latency", ivf: "Lower", hnsw: "Higher" },
  { label: "Build time (100K rows)", ivf: "Faster", hnsw: "Slower" },
  { label: "Build memory", ivf: "Lower (centroids only)", hnsw: "Higher (whole graph)" },
  { label: "Inserts after build", ivf: "Centroids go stale", hnsw: "Graph stays accurate" },
];

const IvfflatHnswHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 560"
        role="img"
        aria-label="IVFFlat vs HNSW for pgvector, compared across six axes: structure (IVFFlat uses k-means clusters, HNSW uses a multilayer graph), whether the index needs data to build (IVFFlat trains on existing rows, HNSW can build on an empty table), recall at the same latency (lower for IVFFlat, higher for HNSW), build time on 100,000 rows (faster for IVFFlat, slower for HNSW), build memory (lower for IVFFlat, higher for HNSW), and behavior after inserts (IVFFlat's centroids go stale, HNSW's graph stays accurate). The rule at the bottom: default to HNSW, choose IVFFlat only when build time and memory matter more than recall."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="ivfHnswBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0e1420" />
            <stop offset="100%" stopColor="#120e24" />
          </linearGradient>
        </defs>
        <rect width="1200" height="560" fill="url(#ivfHnswBg)" />

        <text x="48" y="46" fill="#e6f6ff" fontSize="22" fontWeight="800" letterSpacing="0.4">
          IVFFlat vs HNSW — pgvector index selection
        </text>
        <text x="48" y="70" fill="#8fb8cc" fontSize="13.5">
          same table, same vectors — the index decides the recall/latency/build-time trade-off
        </text>

        {/* column headers */}
        <rect x="480" y="92" width="320" height="34" rx="8" fill="#0e1a24" stroke="#2563eb" strokeWidth="1.4" />
        <text x="640" y="114" textAnchor="middle" fill="#93c5fd" fontSize="15" fontWeight="800">IVFFlat</text>
        <rect x="820" y="92" width="320" height="34" rx="8" fill="#150e24" stroke="#7c3aed" strokeWidth="1.4" />
        <text x="980" y="114" textAnchor="middle" fill="#c4b5fd" fontSize="15" fontWeight="800">HNSW</text>

        {rows.map((r, i) => {
          const y = 146 + i * 62;
          return (
            <g key={r.label}>
              <text x="48" y={y + 20} fill="#9db6c6" fontSize="13" fontWeight="700">{r.label}</text>
              <rect x="480" y={y} width="320" height="44" rx="8" fill="#0b1420" stroke="#1e3a5f" strokeWidth="1" />
              <text x="640" y={y + 27} textAnchor="middle" fill="#cfe4f7" fontSize="13">{r.ivf}</text>
              <rect x="820" y={y} width="320" height="44" rx="8" fill="#140f22" stroke="#4c3a7a" strokeWidth="1" />
              <text x="980" y={y + 27} textAnchor="middle" fill="#e3d9f9" fontSize="13">{r.hnsw}</text>
            </g>
          );
        })}

        <text x="48" y="538" fill="#5eead4" fontSize="14.5" fontWeight="800">
          DEFAULT TO HNSW — REACH FOR IVFFLAT ONLY WHEN BUILD TIME OR MEMORY MATTERS MORE THAN RECALL
        </text>
        <text x="1152" y="538" textAnchor="end" fill="#4b6f7f" fontSize="11">
          aiengineerinsights.com
        </text>
      </svg>
    </div>
  );
};

export default IvfflatHnswHeroDiagram;

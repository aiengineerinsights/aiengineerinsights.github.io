// Hero diagram for the "AI System Design: 4 Stages" post. Pure inline SVG so it
// prerenders to crawler-visible markup and doubles as the OG image
// (viewBox 1200x630, rasterised to public/og-ai-system-design-stages.png).
// A staircase of four stages; the symptom that justifies each step up is
// written above the step you are leaving.
// Targets "ai system design" / "llm system design" / "ai system architecture".
const steps = [
  {
    x: 48,
    top: 408,
    color: "#059669",
    fill: "#0b1a15",
    accent: "#5eead4",
    stage: "STAGE 1",
    name: "One app, one database",
    lines: ["Postgres + pgvector", "hosted model API, streamed replies"],
    moveLabel: "MOVE UP WHEN",
    move: ["uploads slow every request", "agent runs hit the proxy timeout", "429s arrive in bursts"],
  },
  {
    x: 328,
    top: 318,
    color: "#2563eb",
    fill: "#0e1a24",
    accent: "#93c5fd",
    stage: "STAGE 2",
    name: "App + queue + workers",
    lines: ["ingestion and agent runs as jobs", "one shared token budget", "saved progress, safe retries"],
    moveLabel: "MOVE UP WHEN",
    move: ["the vector index outgrows RAM", "you run your own GPUs", "teams need separate releases"],
  },
  {
    x: 608,
    top: 228,
    color: "#7c3aed",
    fill: "#150e24",
    accent: "#c4b5fd",
    stage: "STAGE 3",
    name: "A few services + a gateway",
    lines: ["dedicated vector store", "model gateway: keys, limits, fallback", "agent runtime in a sandbox", "evals and traces off the request path"],
    moveLabel: "MOVE UP WHEN",
    move: ["data must stay in a region", "inference is your largest cost"],
  },
  {
    x: 888,
    top: 138,
    color: "#b45309",
    fill: "#1a150e",
    accent: "#fde68a",
    stage: "STAGE 4",
    name: "Distributed AI platform",
    lines: ["a stack per region", "event-driven agent workflows", "your own inference fleet", "a database per service"],
    moveLabel: "MOST TEAMS",
    move: ["never need this stage"],
  },
];

const AISystemDesignStagesHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 630"
        role="img"
        aria-label="AI system design in four stages, drawn as a staircase. Stage 1: one app and one database, with Postgres and pgvector and a hosted model API with streamed replies. Move up when uploads slow every request, agent runs hit the proxy timeout, or 429 errors arrive in bursts. Stage 2: the app plus a queue and workers, with ingestion and agent runs as background jobs, one shared token budget, saved progress and safe retries. Move up when the vector index outgrows memory, you run your own GPUs, or teams need separate releases. Stage 3: a few services and a gateway, with a dedicated vector store, a model gateway for keys, limits and fallback, an agent runtime in a sandbox, and evals and traces off the request path. Move up when data must stay in a region or inference is your largest cost. Stage 4: a distributed AI platform with a stack per region, event-driven agent workflows, your own inference fleet and a database per service. Most teams never need this stage. The rule along the bottom: move when a symptom shows up, not when a user count is reached."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="stagesBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="stagesArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#d97706" />
          </marker>
        </defs>

        <rect width="1200" height="630" fill="url(#stagesBg)" />

        <text x="48" y="50" fill="#e6f6ff" fontSize="23" fontWeight="800" letterSpacing="0.5">
          AI SYSTEM DESIGN IN 4 STAGES
        </text>
        <text x="48" y="76" fill="#8fb8cc" fontSize="14">
          and the symptom that tells you to take the next step
        </text>

        {steps.map((s, i) => (
          <g key={s.stage}>
            {/* the step */}
            <rect x={s.x} y={s.top} width="264" height={540 - s.top} rx="12" fill={s.fill} stroke={s.color} strokeWidth="1.6" />
            <rect x={s.x} y={s.top} width="264" height="6" rx="3" fill={s.color} />
            <text x={s.x + 18} y={s.top + 32} fill={s.accent} fontSize="12" fontWeight="800" letterSpacing="1.2">
              {s.stage}
            </text>
            <text x={s.x + 18} y={s.top + 56} fill="#eaf4fb" fontSize="16.5" fontWeight="700">
              {s.name}
            </text>
            {s.lines.map((line, j) => (
              <text key={line} x={s.x + 18} y={s.top + 82 + j * 20} fill="#9db6c6" fontSize="12.5">
                {line}
              </text>
            ))}

            {/* what tells you to leave this step, written above it */}
            <text x={s.x + 18} y={s.top - 20 - s.move.length * 18} fill={i === 3 ? "#8fb8cc" : "#fbbf24"} fontSize="11" fontWeight="800" letterSpacing="1.2">
              {s.moveLabel}
            </text>
            {s.move.map((line, j) => (
              <text key={line} x={s.x + 18} y={s.top - 16 - (s.move.length - 1 - j) * 18} fill={i === 3 ? "#c8dbe6" : "#fde68a"} fontSize="13">
                {line}
              </text>
            ))}
            {i < 3 && (
              <line
                x1={s.x + 240}
                y1={s.top - 22}
                x2={s.x + 276}
                y2={s.top - 58}
                stroke="#d97706"
                strokeWidth="1.8"
                markerEnd="url(#stagesArrow)"
              />
            )}
          </g>
        ))}

        <text x="48" y="582" fill="#5eead4" fontSize="14.5" fontWeight="800">
          MOVE WHEN A SYMPTOM SHOWS UP, NOT WHEN A USER COUNT IS REACHED
        </text>
        <text x="48" y="604" fill="#9fe8da" fontSize="12.5">
          each step adds parts that can fail · stay on the lowest step that has no open symptom
        </text>
        <text x="1152" y="604" textAnchor="end" fill="#4b6f7f" fontSize="11">
          aiengineerinsights.com
        </text>
      </svg>
    </div>
  );
};

export default AISystemDesignStagesHeroDiagram;

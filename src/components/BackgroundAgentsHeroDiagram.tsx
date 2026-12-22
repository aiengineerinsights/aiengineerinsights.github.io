// Hero diagram for the background coding agents teardown. Pure inline SVG so it prerenders to
// crawler-visible markup and doubles as the OG image (viewBox 1200x560).
// Top: the five stages every run passes through. Rows: the three reference designs, then what a
// hosted agent covered at the end of 2026. Bottom: the latest published figures and this post's test.
const stages = [
  { n: "1", title: "A message starts it" },
  { n: "2", title: "A fresh sandbox" },
  { n: "3", title: "The agent writes" },
  { n: "4", title: "Checks before review" },
  { n: "5", title: "A person reviews" },
];

const rows = [
  {
    who: "STRIPE",
    color: "#60a5fa",
    cells: ["Slack, CLI, web, tickets", "EC2 devbox, ready in 10 s", "A fork of Block's Goose", "Lint, then at most 2 CI rounds", "Another engineer reviews"],
  },
  {
    who: "SPOTIFY",
    color: "#34d399",
    cells: ["Slack, GitHub, fleet tooling", "Container, few binaries", "Claude Code", "Verifiers, then an LLM judge", "Existing fleet review"],
  },
  {
    who: "RAMP",
    color: "#fbbf24",
    cells: ["Slack, web, GitHub, Linear", "Modal sandbox, image every 30 min", "OpenCode", "Tests, telemetry, screenshots", "PR under the user's own token"],
  },
  {
    who: "HOSTED",
    color: "#f472b6",
    cells: ["Built in", "A VM per run, with a browser", "Built in", "Still yours to write", "Still yours to decide"],
  },
];

const stats = [
  { color: "#8fb8cc", who: "GITHUB · OCTOBER 2026", l1: "40%+ of pull requests start with an agent", l2: "September figure, up from 17% in March" },
  { color: "#8fb8cc", who: "UBER · AUGUST 2026", l1: "70%+ of pull requests attributed to agents", l2: "local and cloud agents together" },
  { color: "#8fb8cc", who: "RAMP · OCTOBER 2026", l1: "74% of merged pull requests", l2: "Ramp's figure for its agent Inspect" },
  { color: "#c4b5fd", who: "THIS POST'S TEST", l1: "judge caught 14 of 14 planted changes", l2: "passed 3 of 3 failing diffs (2 in the set, 1 live)" },
];

const colX = (i: number) => 132 + i * 208;

const BackgroundAgentsHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 560"
        role="img"
        aria-label="How a background coding agent run works in the reference designs from Stripe, Spotify and Ramp, in five stages. Stage 1, a message starts it: Stripe from Slack, the command line, the web or a ticket; Spotify from Slack, GitHub or its fleet tooling; Ramp from Slack, the web, GitHub or Linear. Stage 2, a fresh sandbox: Stripe uses an EC2 devbox that is ready in 10 seconds; Spotify a container with few binaries; Ramp a Modal sandbox from an image rebuilt every 30 minutes. Stage 3, the agent writes the change: Stripe runs a fork of Block's Goose, Spotify runs Claude Code, Ramp runs OpenCode. Stage 4, checks before review: Stripe runs lint and then at most two rounds of CI; Spotify runs verifiers and then an LLM judge; Ramp runs tests, reads telemetry and takes screenshots. Stage 5, a person reviews: at Stripe another engineer, at Spotify the existing fleet review, at Ramp the pull request is opened under the user's own token. Latest published figures: GitHub said in October 2026 that more than 40 percent of pull requests start with an agent, up from 17 percent in March; Uber said in August 2026 that more than 70 percent of its pull requests are attributed to local or cloud agents; Ramp said on 27 October 2026 that Inspect accounts for 74 percent of merged pull requests. A hosted agent at the end of 2026 covers stages 1 to 3: the entry point, a virtual machine per run with a browser, and the agent. The checks in stage 4 and the review policy in stage 5 are still yours. In this post's test, a judge caught 14 of 14 planted out-of-scope changes and passed 3 of 3 diffs that fail hidden checks, 2 in the evaluation set and 1 from a live run."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="bgaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="bgaArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#5b7488" />
          </marker>
        </defs>

        <rect width="1200" height="560" fill="url(#bgaBg)" />
        <g fill="#a78bfa" opacity="0.05">
          {Array.from({ length: 12 }).map((_, r) =>
            Array.from({ length: 24 }).map((_, c) => <circle key={`${r}-${c}`} cx={40 + c * 49} cy={24 + r * 44} r="1.6" />)
          )}
        </g>

        <rect x="40" y="22" width="132" height="24" rx="12" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="106" y="38" textAnchor="middle" fill="#ddd6fe" fontSize="11" fontWeight="700" letterSpacing="1">TEARDOWN NO. 2</text>
        <text x="600" y="42" textAnchor="middle" fill="#f1e9ff" fontSize="19" fontWeight="800" letterSpacing="1">
          BACKGROUND CODING AGENTS GOING INTO 2027
        </text>
        <text x="600" y="64" textAnchor="middle" fill="#c4b5fd" fontSize="12.5">
          Three reference designs, and what a hosted agent covers at the end of 2026. Stages 4 and 5 are still yours.
        </text>

        {/* stage headers */}
        {stages.map((s, i) => (
          <g key={s.n}>
            <rect x={colX(i)} y="88" width="196" height="40" rx="8" fill="#16122e" stroke="#a78bfa" strokeWidth="1.6" />
            <text x={colX(i) + 98} y="113" textAnchor="middle" fill="#f1e9ff" fontSize="13" fontWeight="700">
              {s.n}  {s.title}
            </text>
            {i < stages.length - 1 && (
              <line x1={colX(i) + 197} y1="108" x2={colX(i) + 207} y2="108" stroke="#5b7488" strokeWidth="1.6" markerEnd="url(#bgaArrow)" />
            )}
          </g>
        ))}

        {/* one row per company */}
        {rows.map((r, ri) => {
          const y = 138 + ri * 50;
          return (
            <g key={r.who}>
              <rect x="40" y={y} width="84" height="42" rx="8" fill="#0e1a24" stroke={r.color} strokeWidth="1.6" />
              <text x="82" y={y + 26} textAnchor="middle" fill={r.color} fontSize="11.5" fontWeight="800" letterSpacing="0.5">{r.who}</text>
              {r.cells.map((c, ci) => (
                <g key={r.who + ci}>
                  <rect x={colX(ci)} y={y} width="196" height="42" rx="8" fill="#0e1a24" stroke="#1f3344" strokeWidth="1.2" />
                  <text x={colX(ci) + 98} y={y + 26} textAnchor="middle" fill="#eaf4fb" fontSize="11.5">{c}</text>
                </g>
              ))}
            </g>
          );
        })}

        {/* published numbers and this post's test */}
        <text x="40" y="356" fill="#8fb8cc" fontSize="11.5" fontWeight="700">HOW MUCH SHIPS THIS WAY, AND WHAT I MEASURED</text>
        {stats.map((s, i) => {
          const x = 40 + i * 283;
          return (
            <g key={s.who}>
              <rect x={x} y="370" width="271" height="92" rx="10" fill="#0e1a24" stroke={s.color} strokeWidth="1.6" />
              <text x={x + 16} y="394" fill={s.color} fontSize="11" fontWeight="800" letterSpacing="0.5">{s.who}</text>
              <text x={x + 16} y="420" fill="#eaf4fb" fontSize="12.5" fontWeight="700">{s.l1}</text>
              <text x={x + 16} y="442" fill="#a9c3d3" fontSize="11.5">{s.l2}</text>
            </g>
          );
        })}

        <text x="600" y="496" textAnchor="middle" fill="#8fb8cc" fontSize="11.5">
          None of these sources publishes the share of agent runs that fail, or the cost of a merged pull request.
        </text>
        <text x="600" y="530" textAnchor="middle" fill="#6b8496" fontSize="11">
          aiengineerinsights.com · company figures are their own and unaudited · tests: one run per set-up; judge set of 26 diffs; one model
        </text>
      </svg>
    </div>
  );
};

export default BackgroundAgentsHeroDiagram;

// Hero diagram for the "Software Factory Tools Compared" post. Pure inline SVG
// so it prerenders to crawler-visible markup and doubles as the OG image
// (viewBox 1200x630, rasterised to public/og-software-factory-tools.png).
// A production line of six stations; one bar per tool group. The solid bar is
// the group's main workflow; the dashed outline (alsoFrom/alsoTo) marks stations
// it has extra, optional commands for, by each project's README on 15 Dec 2026.
// Each row also says who it fits and how much a person stays in the loop.
// Targets "software factory" / "ai software factory" / "software factory tools".
const STATIONS = ["SPEC", "PLAN", "BUILD", "REVIEW", "TEST", "SHIP"];
const COL_X = 330;
const COL_W = 106;

type Row = {
  name: string;
  tools: string;
  fits: string;
  from: number;
  to: number;
  alsoFrom?: number;
  alsoTo?: number;
  color: string;
  fill: string;
  accent: string;
  human: string;
};

const rows: Row[] = [
  {
    name: "A coding agent on its own",
    tools: "Claude Code, Codex, Cursor",
    fits: "small, well-described changes",
    from: 2,
    to: 2,
    color: "#64748b",
    fill: "#131a22",
    accent: "#cbd5e1",
    human: "you check everything",
  },
  {
    name: "Spec layer",
    tools: "Spec Kit, OpenSpec, BMAD",
    fits: "work that is unclear before it is hard",
    from: 0,
    to: 2,
    alsoTo: 3,
    color: "#2563eb",
    fill: "#0e1a2b",
    accent: "#93c5fd",
    human: "you approve the spec",
  },
  {
    name: "Method skill pack",
    tools: "Superpowers, Compound Engineering",
    fits: "one person, idea to finished branch",
    from: 0,
    to: 3,
    alsoTo: 5,
    color: "#7c3aed",
    fill: "#170f2a",
    accent: "#c4b5fd",
    human: "you answer its questions",
  },
  {
    name: "Review and QA skill pack",
    tools: "gstack",
    fits: "you build fast and ship bugs",
    from: 1,
    to: 5,
    alsoFrom: 0,
    color: "#059669",
    fill: "#0b1d17",
    accent: "#5eead4",
    human: "you read the findings",
  },
  {
    name: "Orchestrator",
    tools: "Gas Town, OpenAI Symphony",
    fits: "a team with a queue of tickets",
    from: 2,
    to: 5,
    color: "#b45309",
    fill: "#1d160c",
    accent: "#fde68a",
    human: "you review pull requests",
  },
  {
    name: "Dark factory",
    tools: "StrongDM's method (Attractor)",
    fits: "very few teams today",
    from: 0,
    to: 5,
    color: "#be123c",
    fill: "#210d14",
    accent: "#fda4af",
    human: "nobody reads the code",
  },
];

const SoftwareFactoryHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 630"
        role="img"
        aria-label="Software factory tools drawn against a production line of six stations: spec, plan, build, review, test and ship. A coding agent on its own covers only build and fits small, well-described changes. A solid bar marks the main workflow of each kind of tool and a dashed outline marks stations it has extra, optional commands for. A spec layer such as Spec Kit, OpenSpec or BMAD has a main workflow of spec, plan and build, an optional check after the build, and fits work that is unclear before it is hard. A method skill pack such as Superpowers or Compound Engineering has a main workflow of spec through review, extra commands for test and ship, and fits one person taking an idea to a finished branch. gstack, a review and QA skill pack, has a main workflow of plan review through ship, an extra command that writes a design doc from an idea, and fits people who build fast and ship bugs. Orchestrators such as Gas Town and OpenAI Symphony cover build through ship for a team with a queue of tickets. A dark factory covers the whole line with nobody reading the code and fits very few teams today. Start with the shortest solid bar that fixes your problem."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="factoryBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
        </defs>

        <rect width="1200" height="630" fill="url(#factoryBg)" />

        <text x="40" y="48" fill="#e6f6ff" fontSize="23" fontWeight="800" letterSpacing="0.5">
          SOFTWARE FACTORY TOOLS: WHICH STATIONS EACH ONE COVERS
        </text>
        <text x="40" y="74" fill="#8fb8cc" fontSize="14">
          six stations from idea to shipped code, and who each kind of tool fits
        </text>
        <rect x="984" y="40" width="30" height="12" rx="4" fill="#101b26" stroke="#8fb8cc" strokeWidth="1.6" />
        <text x="1022" y="51" fill="#c8dbe6" fontSize="12">
          main workflow
        </text>
        <rect x="984" y="62" width="30" height="12" rx="4" fill="none" stroke="#8fb8cc" strokeWidth="1.4" strokeDasharray="5 4" />
        <text x="1022" y="73" fill="#c8dbe6" fontSize="12">
          extra, optional commands
        </text>

        {/* the line: six stations */}
        {STATIONS.map((s, i) => (
          <g key={s}>
            <rect x={COL_X + i * COL_W + 4} y="96" width={COL_W - 8} height="34" rx="8" fill="#101b26" stroke="#27475a" strokeWidth="1.2" />
            <text x={COL_X + i * COL_W + COL_W / 2} y="118" textAnchor="middle" fill="#cfe7f3" fontSize="13" fontWeight="800" letterSpacing="1.4">
              {s}
            </text>
            <line x1={COL_X + i * COL_W + COL_W / 2} y1="134" x2={COL_X + i * COL_W + COL_W / 2} y2="536" stroke="#1b2c3a" strokeWidth="1" strokeDasharray="3 6" />
          </g>
        ))}
        <text x="1160" y="118" textAnchor="end" fill="#8fb8cc" fontSize="11" fontWeight="800" letterSpacing="1.2">
          PERSON IN THE LOOP
        </text>

        {rows.map((r, i) => {
          const y = 150 + i * 65;
          const x = COL_X + r.from * COL_W + 6;
          const w = (r.to - r.from + 1) * COL_W - 12;
          const alsoFrom = r.alsoFrom ?? r.from;
          const alsoTo = r.alsoTo ?? r.to;
          const hasAlso = alsoFrom < r.from || alsoTo > r.to;
          const ax = COL_X + alsoFrom * COL_W + 6;
          const aw = (alsoTo - alsoFrom + 1) * COL_W - 12;
          return (
            <g key={r.name}>
              <text x="40" y={y + 18} fill="#eaf4fb" fontSize="15.5" fontWeight="700">
                {r.name}
              </text>
              <text x="40" y={y + 37} fill="#9db6c6" fontSize="12">
                {r.tools}
              </text>
              {hasAlso && (
                <rect x={ax} y={y + 4} width={aw} height="38" rx="9" fill="none" stroke={r.color} strokeWidth="1.4" strokeDasharray="6 5" opacity="0.8" />
              )}
              <rect x={x} y={y + 4} width={w} height="38" rx="9" fill={r.fill} stroke={r.color} strokeWidth="1.6" />
              <rect x={x} y={y + 4} width="6" height="38" rx="3" fill={r.color} />
              <text
                x={w < 150 ? x + w + 12 : x + w / 2 + 3}
                y={y + 28}
                textAnchor={w < 150 ? "start" : "middle"}
                fill={r.accent}
                fontSize="12.5"
                fontWeight="700"
              >
                fits: {r.fits}
              </text>
              <text x="1160" y={y + 28} textAnchor="end" fill="#c8dbe6" fontSize="12">
                {r.human}
              </text>
            </g>
          );
        })}

        <text x="40" y="572" fill="#5eead4" fontSize="14.5" fontWeight="800">
          START WITH THE SHORTEST SOLID BAR THAT FIXES YOUR PROBLEM
        </text>
        <text x="40" y="596" fill="#9fe8da" fontSize="12.5">
          in our two-task test, the runs that checked the page in a real browser passed 21 of 21 checks · the runs that only read the code passed 18
        </text>
        <text x="1160" y="572" textAnchor="end" fill="#4b6f7f" fontSize="11">
          aiengineerinsights.com
        </text>
      </svg>
    </div>
  );
};

export default SoftwareFactoryHeroDiagram;

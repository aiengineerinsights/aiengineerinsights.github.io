// Hero diagram for the shadow testing teardown (Anthropic's Messages API, Python to Rust).
// Pure inline SVG so it prerenders to crawler-visible markup and doubles as the OG image (viewBox 1200x560).
// Top: one request goes through the old and the new code, with a comparison at each checkpoint.
// Bottom: Anthropic's published figures and this post's own small test.
const checkpoints = ["Validate", "Resolve settings", "Build prompt", "Parse reply", "Count usage"];

const stats = [
  { color: "#fbbf24", who: "ANTHROPIC · APRIL 2026", l1: "about 98% of Rust tests passed", l2: "about 1 in 4 inputs matched in production" },
  { color: "#60a5fa", who: "ANTHROPIC · AFTER THE MOVE", l1: "about 70% less CPU per request", l2: "median time to first token about 20% lower" },
  { color: "#34d399", who: "THIS POST'S TEST · THE PORT", l1: "2,000 of 2,000 requests matched", l2: "generated requests, two agent ports" },
  { color: "#c4b5fd", who: "THIS POST'S TEST · 9 PLANTED BUGS", l1: "3 of 9 passed every test", l2: "generated requests showed all 9" },
];

const colX = (i: number) => 232 + i * 190;

const ShadowTestingHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 560"
        role="img"
        aria-label="How shadow testing checked Anthropic's rewrite of its Messages API from Python to Rust. One request is handled by the old Python code and copied to the new Rust code. Both go through the same steps, drawn here as the five steps of this post's small test: validate the request, resolve its settings, build the prompt, parse the model's reply and count usage. The model runs once and its reply is replayed to the Rust code, so a request is billed once and both versions work from the same reply. After every step the two results are compared. In this post's test the comparison stops at the first step that differs; Anthropic compared replies separately from inputs. The first difference is recorded as a fingerprint: the step, the piece of the prompt, the first byte that differs and both lengths, but never the text. Records are grouped by fingerprint and agents fix one group at a time. Only the Python reply goes back to the customer. Anthropic's published figures: in April 2026 the Rust code passed about 98 percent of its tests while about a quarter of inputs matched on production traffic. After the move, the Rust API uses about 70 percent less CPU per request and median time to first token is about 20 percent lower. In this post's own test, a coding agent ported a 282-line Python service to Rust twice and 2,000 of 2,000 generated requests matched both times. Of nine planted single-line bugs, 3 passed every test, and the generated requests showed all 9."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="shtBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="shtArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#5b7488" />
          </marker>
        </defs>

        <rect width="1200" height="560" fill="url(#shtBg)" />
        <g fill="#a78bfa" opacity="0.05">
          {Array.from({ length: 12 }).map((_, r) =>
            Array.from({ length: 24 }).map((_, c) => <circle key={`${r}-${c}`} cx={40 + c * 49} cy={24 + r * 44} r="1.6" />)
          )}
        </g>

        <rect x="40" y="22" width="132" height="24" rx="12" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="106" y="38" textAnchor="middle" fill="#ddd6fe" fontSize="11" fontWeight="700" letterSpacing="1">TEARDOWN NO. 3</text>
        <text x="600" y="42" textAnchor="middle" fill="#f1e9ff" fontSize="19" fontWeight="800" letterSpacing="1">
          SHADOW TESTING A PYTHON-TO-RUST REWRITE
        </text>
        <text x="600" y="64" textAnchor="middle" fill="#c4b5fd" fontSize="12.5">
          The method Anthropic describes, drawn with the five steps of this post's small test: same request, both versions, compared step by step.
        </text>

        {/* request */}
        <rect x="40" y="150" width="150" height="76" rx="8" fill="#0e1a24" stroke="#5b7488" strokeWidth="1.6" />
        <text x="115" y="182" textAnchor="middle" fill="#eaf4fb" fontSize="13" fontWeight="700">One request</text>
        <text x="115" y="202" textAnchor="middle" fill="#a9c3d3" fontSize="10.5">its text is not recorded</text>
        <path d="M190,172 C208,172 208,115 228,115" fill="none" stroke="#5b7488" strokeWidth="1.6" markerEnd="url(#shtArrow)" />
        <path d="M190,204 C208,204 208,261 228,261" fill="none" stroke="#5b7488" strokeWidth="1.6" markerEnd="url(#shtArrow)" />

        {/* lanes */}
        <text x="232" y="88" fill="#fbbf24" fontSize="11.5" fontWeight="800" letterSpacing="0.5">PYTHON, THE OLD CODE · ITS REPLY GOES TO THE CUSTOMER</text>
        <text x="232" y="302" fill="#fb923c" fontSize="11.5" fontWeight="800" letterSpacing="0.5">RUST, THE NEW CODE · GETS A COPY, AND THE SAME MODEL REPLY REPLAYED</text>
        {checkpoints.map((c, i) => (
          <g key={c}>
            <rect x={colX(i)} y="96" width="176" height="38" rx="8" fill="#0e1a24" stroke="#fbbf24" strokeWidth="1.4" />
            <text x={colX(i) + 88} y="120" textAnchor="middle" fill="#eaf4fb" fontSize="12.5">{c}</text>
            <rect x={colX(i)} y="242" width="176" height="38" rx="8" fill="#0e1a24" stroke="#fb923c" strokeWidth="1.4" />
            <text x={colX(i) + 88} y="266" textAnchor="middle" fill="#eaf4fb" fontSize="12.5">{c}</text>
            <line x1={colX(i) + 88} y1="134" x2={colX(i) + 88} y2="170" stroke="#33506a" strokeWidth="1.4" />
            <line x1={colX(i) + 88} y1="206" x2={colX(i) + 88} y2="242" stroke="#33506a" strokeWidth="1.4" />
            <rect x={colX(i) + 34} y="170" width="108" height="36" rx="18" fill={i === 2 ? "#3b1d1d" : i < 2 ? "#10241c" : "#0e1a24"} stroke={i === 2 ? "#f87171" : i < 2 ? "#34d399" : "#5b7488"} strokeWidth="1.4" />
            <text x={colX(i) + 88} y="193" textAnchor="middle" fill={i === 2 ? "#fecaca" : i < 2 ? "#a7f3d0" : "#a9c3d3"} fontSize="11.5" fontWeight="700">
              {i === 2 ? "first difference" : i < 2 ? "same" : "not reached"}
            </text>
          </g>
        ))}

        {/* fingerprint record */}
        <rect x="40" y="322" width="1120" height="34" rx="8" fill="#16122e" stroke="#a78bfa" strokeWidth="1.4" />
        <text x="600" y="344" textAnchor="middle" fill="#ddd6fe" fontSize="12.5">
          What is kept: step: build prompt · piece: 2 · first diff: byte 17 · python: 190 bytes · rust: 190 bytes. Agents fix one group of records at a time.
        </text>

        {/* numbers */}
        {stats.map((s, i) => {
          const x = 40 + i * 283;
          return (
            <g key={s.who}>
              <rect x={x} y="378" width="271" height="92" rx="10" fill="#0e1a24" stroke={s.color} strokeWidth="1.6" />
              <text x={x + 16} y="402" fill={s.color} fontSize="11" fontWeight="800" letterSpacing="0.5">{s.who}</text>
              <text x={x + 16} y="428" fill="#eaf4fb" fontSize="12.5" fontWeight="700">{s.l1}</text>
              <text x={x + 16} y="450" fill="#a9c3d3" fontSize="11.5">{s.l2}</text>
            </g>
          );
        })}

        <text x="600" y="502" textAnchor="middle" fill="#8fb8cc" fontSize="11.5">
          The record uses Anthropic's made-up example values. Anthropic compared replies separately; this post's comparison stops at the first difference.
        </text>
        <text x="600" y="530" textAnchor="middle" fill="#6b8496" fontSize="11">
          aiengineerinsights.com · Anthropic's figures are its own, from its post of 25 November 2026 · CPU figure: one region · this post's test: each run done once, generated requests, one model
        </text>
      </svg>
    </div>
  );
};

export default ShadowTestingHeroDiagram;

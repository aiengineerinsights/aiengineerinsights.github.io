// Hero diagram for the MCP gateway teardown (PayPal and Snap). Pure inline SVG so it
// prerenders to crawler-visible markup and doubles as the OG image (viewBox 1200x560).
// Left: the three kinds of caller. Middle: what the gateway does on every call.
// Right: the MCP servers behind it. Bottom: the published numbers and our own measurement.
const callers = [
  { y: 118, title: "A person", sub: "signs in once with company sign-on" },
  { y: 196, title: "An agent on its own", sub: "its own identity and grants" },
  { y: 274, title: "An agent for a person", sub: "must pass as both" },
];

const steps = [
  "1  Work out who is calling, and through which agent",
  "2  Search only the tools that caller may use",
  "3  Check access again for the chosen tool",
  "4  Attach the right credential for that server",
  "5  Forward the call, inspect the response",
  "6  Write the audit record",
];

const servers = ["Jira", "GitHub", "Slack", "Data warehouse", "Experiments", "…and many more"];

const stats = [
  { x: 40, color: "#60a5fa", who: "PAYPAL", l1: "close to 200 MCP servers, 3,318 tools", l2: "3.6 million+ tool calls in a month" },
  { x: 420, color: "#fbbf24", who: "SNAP", l1: "60+ MCP servers, 1,100+ tools", l2: "about 1.6 million tool calls in a week" },
  { x: 800, color: "#34d399", who: "THIS POST'S TEST · 140 TOOLS", l1: "67,038 prompt tokens with every tool loaded", l2: "3,293 with two search tools instead" },
];

const McpGatewayHeroDiagram = () => {
  return (
    <div className="rounded-xl border border-border overflow-hidden mb-8 sm:mb-12 bg-[#0a0f14]">
      <svg
        viewBox="0 0 1200 560"
        role="img"
        aria-label="How an MCP gateway works, as a composite of the designs PayPal and Snap describe. On the left are three kinds of caller: a person who signs in once with company single sign-on, an agent acting on its own with its own identity and grants, and an agent acting for a person, which must pass as both. In the middle the gateway does six things on every call: works out who is calling and through which agent, searches only the tools that caller may use, checks access again for the chosen tool, attaches the right credential for that server, forwards the call and inspects the response, and writes the audit record. On the right are the MCP servers behind it, such as Jira, GitHub, Slack, a data warehouse and an experiments service. Along the bottom: PayPal reports close to 200 MCP servers, 3,318 tools and more than 3.6 million tool calls in a month. Snap reports more than 60 MCP servers, over 1,100 tools and about 1.6 million tool calls in a week. In this post's own test with 140 tools from open-source servers, the first request carried 67,038 prompt tokens with every tool loaded and 3,293 with two search tools instead."
        className="w-full h-auto block"
      >
        <defs>
          <linearGradient id="gwBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a0f14" />
            <stop offset="60%" stopColor="#0b1420" />
            <stop offset="100%" stopColor="#0c1a26" />
          </linearGradient>
          <marker id="gwArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#5b7488" />
          </marker>
        </defs>

        <rect width="1200" height="560" fill="url(#gwBg)" />
        <g fill="#a78bfa" opacity="0.05">
          {Array.from({ length: 12 }).map((_, r) =>
            Array.from({ length: 24 }).map((_, c) => <circle key={`${r}-${c}`} cx={40 + c * 49} cy={24 + r * 44} r="1.6" />)
          )}
        </g>

        <rect x="40" y="22" width="132" height="24" rx="12" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="1.2" />
        <text x="106" y="38" textAnchor="middle" fill="#ddd6fe" fontSize="11" fontWeight="700" letterSpacing="1">TEARDOWN NO. 1</text>
        <text x="600" y="42" textAnchor="middle" fill="#f1e9ff" fontSize="19" fontWeight="800" letterSpacing="1">
          THE MCP GATEWAY AT PAYPAL AND SNAP
        </text>
        <text x="600" y="64" textAnchor="middle" fill="#c4b5fd" fontSize="12.5">
          A composite of the two designs. Identity and policy are checked on every call.
        </text>

        {/* callers */}
        <text x="170" y="100" textAnchor="middle" fill="#8fb8cc" fontSize="11.5" fontWeight="700">WHO CALLS</text>
        {callers.map((c) => (
          <g key={c.title}>
            <rect x="40" y={c.y} width="260" height="60" rx="8" fill="#0e1a24" stroke="#2563eb" strokeWidth="1.6" />
            <text x="170" y={c.y + 26} textAnchor="middle" fill="#eaf4fb" fontSize="13" fontWeight="700">{c.title}</text>
            <text x="170" y={c.y + 44} textAnchor="middle" fill="#93c5fd" fontSize="10.5">{c.sub}</text>
            <line x1="300" y1={c.y + 30} x2="392" y2={c.y + 30} stroke="#33506a" strokeWidth="1.4" markerEnd="url(#gwArrow)" />
          </g>
        ))}

        {/* gateway */}
        <text x="600" y="100" textAnchor="middle" fill="#8fb8cc" fontSize="11.5" fontWeight="700">THE GATEWAY, ON EVERY CALL</text>
        <rect x="400" y="110" width="400" height="232" rx="10" fill="#0e1a24" stroke="#a78bfa" strokeWidth="1.8" />
        {steps.map((s, i) => (
          <text key={s} x="424" y={142 + i * 35} fill={i === 2 ? "#fcd34d" : "#eaf4fb"} fontSize="12.5" fontWeight={i === 2 ? 700 : 500}>
            {s}
          </text>
        ))}

        {/* servers */}
        <text x="1030" y="100" textAnchor="middle" fill="#8fb8cc" fontSize="11.5" fontWeight="700">MCP SERVERS, OWNED BY THEIR TEAMS</text>
        {servers.map((s, i) => (
          <g key={s}>
            <rect x="900" y={112 + i * 39} width="260" height="30" rx="6" fill="#0e1a24" stroke="#059669" strokeWidth="1.4" />
            <text x="1030" y={132 + i * 39} textAnchor="middle" fill="#6ee7b7" fontSize="11.5">{s}</text>
          </g>
        ))}
        <line x1="800" y1="226" x2="892" y2="226" stroke="#33506a" strokeWidth="1.4" markerEnd="url(#gwArrow)" />

        {/* numbers */}
        {stats.map((s) => (
          <g key={s.who}>
            <rect x={s.x} y="384" width="360" height="92" rx="10" fill="#0e1a24" stroke={s.color} strokeWidth="1.6" />
            <text x={s.x + 20} y="410" fill={s.color} fontSize="11.5" fontWeight="800" letterSpacing="1">{s.who}</text>
            <text x={s.x + 20} y="435" fill="#eaf4fb" fontSize="12.5">{s.l1}</text>
            <text x={s.x + 20} y="457" fill="#eaf4fb" fontSize="12.5">{s.l2}</text>
          </g>
        ))}

        <text x="600" y="512" textAnchor="middle" fill="#8fb8cc" fontSize="11">
          PayPal and Snap figures are the companies' own, from their engineering posts of 8 October and 23 November 2026.
        </text>
        <text x="600" y="532" textAnchor="middle" fill="#8fb8cc" fontSize="11">
          Test figures: 12 open-source MCP servers behind a small gateway, Claude Code 2.1.337, Claude Sonnet 5.5, 16 December 2026.
        </text>
      </svg>
    </div>
  );
};

export default McpGatewayHeroDiagram;

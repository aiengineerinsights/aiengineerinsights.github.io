// Inline SVG: the document processing system as one block, with the guardrails
// and the human owner around it. Solid arrows are the path a document takes;
// dashed lines are controls that can pause or stop the system. Pure SVG so it
// prerenders to crawler-visible markup. Used by RunawayAutomationPost.
const C = {
  bg: "#0a0f16",
  text: "#e8ecf4",
  muted: "#9aa5b8",
  core: "#dfe6f7",
  coreFg: "#10141c",
  coreSub: "#3b4660",
  intake: "#62bdf0",
  intakeBg: "#12303f",
  run: "#f5a55b",
  runBg: "#3a2713",
  watch: "#b79cf2",
  watchBg: "#2a2140",
  stop: "#f28b82",
  stopBg: "#3d1b19",
  human: "#6fd3a0",
  humanBg: "#153326",
};

type BoxProps = { x: number; y: number; w: number; color: string; fill: string; title: string; lines: [string, string] };

const Box = ({ x, y, w, color, fill, title, lines }: BoxProps) => (
  <g>
    <rect x={x} y={y} width={w} height="84" rx="10" fill={fill} stroke={color} strokeWidth="1.5" />
    <text x={x + 16} y={y + 28} fill={color} fontSize="14.5" fontWeight="700">{title}</text>
    <text x={x + 16} y={y + 49} fill={C.muted} fontSize="12">{lines[0]}</text>
    <text x={x + 16} y={y + 66} fill={C.muted} fontSize="12">{lines[1]}</text>
  </g>
);

const Step = ({ x, title, sub }: { x: number; title: string; sub: string }) => (
  <g>
    <rect x={x} y="272" width="80" height="54" rx="8" fill="none" stroke={C.coreSub} strokeWidth="1.4" />
    <text x={x + 40} y="296" textAnchor="middle" fill={C.coreFg} fontSize="12" fontWeight="600">{title}</text>
    <text x={x + 40} y="312" textAnchor="middle" fill={C.coreFg} fontSize="11">{sub}</text>
  </g>
);

const GuardrailMapDiagram = () => (
  <figure className="rounded-xl border border-border overflow-hidden mb-4 sm:mb-6 bg-[#0a0f16] not-prose">
    <div className="overflow-x-auto">
      <svg
        viewBox="0 0 1000 640"
        role="img"
        fontFamily="Inter, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"
        className="block w-full h-auto min-w-[760px]"
        aria-label="A document processing system in the centre, surrounded by its guardrails. On the left, three intake gates every document passes through before any money is spent: dedupe, a volume circuit breaker, and quarantine for large batches. Above the system, a budget that is reserved before each paid call. Below it, a kill switch checked before every paid call. On the right, what you watch and limit: spend alerts, an audit log, and scoped credentials. At the bottom left, a human owner who approves quarantined batches, receives the alerts and can pull the kill switch."
      >
        <defs>
          <marker id="gmArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={C.text} />
          </marker>
        </defs>
        <rect width="1000" height="640" fill={C.bg} />

        <text x="155" y="96" textAnchor="middle" fill={C.intake} fontSize="11" fontWeight="700" letterSpacing="1.2">BEFORE MONEY IS SPENT</text>
        <text x="500" y="34" textAnchor="middle" fill={C.run} fontSize="11" fontWeight="700" letterSpacing="1.2">ON EVERY PAID CALL</text>
        <text x="845" y="96" textAnchor="middle" fill={C.watch} fontSize="11" fontWeight="700" letterSpacing="1.2">WHAT YOU WATCH AND LIMIT</text>

        <Box x={40} y={112} w={230} color={C.intake} fill={C.intakeBg} title="Dedupe" lines={["Hash the content, claim the key.", "The same file is paid for once."]} />
        <Box x={40} y={232} w={230} color={C.intake} fill={C.intakeBg} title="Circuit breaker" lines={["Compare intake to the baseline.", "A sudden spike pauses intake."]} />
        <Box x={40} y={352} w={230} color={C.intake} fill={C.intakeBg} title="Quarantine" lines={["Big batches are held with a cost", "estimate until someone approves."]} />
        <path d="M155 196 V232" stroke={C.text} strokeWidth="1.6" fill="none" markerEnd="url(#gmArrow)" />
        <path d="M155 316 V352" stroke={C.text} strokeWidth="1.6" fill="none" markerEnd="url(#gmArrow)" />

        <Box x={350} y={48} w={300} color={C.run} fill={C.runBg} title="Budget" lines={["Ceilings per run, per hour and per day.", "Reserved in your own code before each call."]} />

        <rect x="350" y="214" width="300" height="172" rx="14" fill={C.core} />
        <text x="500" y="250" textAnchor="middle" fill={C.coreFg} fontSize="17" fontWeight="800">Document processing system</text>
        <Step x={368} title="Pick up" sub="from folder" />
        <Step x={460} title="Paid AI call" sub="about $1 each" />
        <Step x={552} title="File" sub="the result" />
        <path d="M448 299 H460 M540 299 H552" stroke={C.coreFg} strokeWidth="1.4" />
        <text x="500" y="362" textAnchor="middle" fill={C.coreFg} fontSize="12">No human in the loop for normal work</text>

        <Box x={350} y={468} w={300} color={C.stop} fill={C.stopBg} title="Kill switch" lines={["One flag, checked before every paid call.", "Halts everything in seconds. Tested regularly."]} />

        <Box x={730} y={112} w={230} color={C.watch} fill={C.watchBg} title="Spend alerts" lines={["Cost per hour, jobs per minute,", "duplicate rate. Not only errors."]} />
        <Box x={730} y={232} w={230} color={C.watch} fill={C.watchBg} title="Audit log" lines={["Input hash, cost, checks, outcome.", "Any run can be replayed."]} />
        <Box x={730} y={352} w={230} color={C.watch} fill={C.watchBg} title="Scoped credentials" lines={["Keys reach only what the task", "needs, with provider limits on."]} />

        <Box x={40} y={484} w={230} color={C.human} fill={C.humanBg} title="Human owner" lines={["Approves held batches, gets the", "alerts, can pull the switch."]} />

        {/* the path a document takes */}
        <path d="M270 394 H310 V300 H350" stroke={C.text} strokeWidth="1.6" fill="none" markerEnd="url(#gmArrow)" />
        <path d="M650 300 H690 V274 H730" stroke={C.text} strokeWidth="1.6" fill="none" markerEnd="url(#gmArrow)" />
        <path d="M690 274 V154 H730" stroke={C.text} strokeWidth="1.6" fill="none" markerEnd="url(#gmArrow)" />

        {/* controls that can pause or stop it */}
        <path d="M500 132 V214" stroke={C.run} strokeWidth="1.6" fill="none" strokeDasharray="5 4" markerEnd="url(#gmArrow)" />
        <path d="M500 468 V386" stroke={C.stop} strokeWidth="1.6" fill="none" strokeDasharray="5 4" markerEnd="url(#gmArrow)" />
        <path d="M155 436 V484" stroke={C.human} strokeWidth="1.6" fill="none" strokeDasharray="5 4" markerStart="url(#gmArrow)" markerEnd="url(#gmArrow)" />
        <path d="M270 526 H350" stroke={C.human} strokeWidth="1.6" fill="none" strokeDasharray="5 4" markerEnd="url(#gmArrow)" />
        <path d="M730 394 H690 V330 H650" stroke={C.watch} strokeWidth="1.6" fill="none" strokeDasharray="5 4" markerEnd="url(#gmArrow)" />
        <path d="M960 154 H984 V606 H155 V568" stroke={C.human} strokeWidth="1.6" fill="none" strokeDasharray="5 4" markerEnd="url(#gmArrow)" />

        <text x="508" y="178" fill={C.muted} fontSize="12">reserve, or stop and ask</text>
        <text x="508" y="432" fill={C.muted} fontSize="12">is the flag on?</text>
        <text x="163" y="464" fill={C.muted} fontSize="12">approve?</text>
        <text x="310" y="518" textAnchor="middle" fill={C.muted} fontSize="12">stop</text>
        <text x="570" y="600" textAnchor="middle" fill={C.muted} fontSize="12">alerts reach the owner</text>
        <text x="318" y="412" textAnchor="middle" fill={C.muted} fontSize="12">cleared</text>
      </svg>
    </div>
    <figcaption className="px-4 py-3 text-xs sm:text-sm text-muted-foreground border-t border-border">
      The system in the middle only does the work. Solid arrows are the path a document takes; dashed lines are the
      controls that can pause or stop it, and the one person they report to.
    </figcaption>
  </figure>
);

export default GuardrailMapDiagram;

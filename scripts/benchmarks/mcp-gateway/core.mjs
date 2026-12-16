// Pure logic for the gateway: tool classification, the access decision and tool search.
// Kept free of I/O so the rules can be tested without starting any server.

/** Class of a tool, from a human override first, then from the server's own MCP annotations. */
export function classify(tool, overrides = {}) {
  if (overrides[tool.id]) return overrides[tool.id];
  const a = tool.annotations || {};
  if (a.readOnlyHint === true) return "read";
  if (a.destructiveHint === true) return "destructive";
  if (a.readOnlyHint === false) return "write";
  return "unclassified";
}

/** Tools an agent holds: read tools on its default servers, plus tools granted one at a time. */
export function agentHolds(agentName, tool, policy) {
  const agent = policy.agents[agentName];
  if (!agent) return false;
  const cls = classify(tool, policy.classOverrides);
  if (cls === "unclassified") return false;
  if (cls === "read" && (agent.defaultServers || []).includes(tool.server)) return true;
  return policy.grants.some((g) => g.agent === agentName && g.tool === tool.id && grantProblem(g, tool, policy) === null);
}

/** Why a grant is not valid, or null when it is. */
export function grantProblem(grant, tool, policy) {
  const cls = classify(tool, policy.classOverrides);
  if (cls === "unclassified") return "tool has no class, so it cannot be granted";
  if (cls === "destructive") {
    const agent = policy.agents[grant.agent];
    const owner = policy.serverOwners[tool.server];
    const approvals = grant.approvals || [];
    if (!agent || !approvals.includes(agent.team)) return "destructive tool needs approval from the agent's team";
    if (!owner || !approvals.includes(owner)) return "destructive tool needs approval from the tool's owner";
  }
  return null;
}

export function personHolds(personName, tool, policy) {
  const person = policy.people[personName];
  if (!person) return false;
  return person.servers.includes("*") || person.servers.includes(tool.server);
}

/**
 * The access decision. A caller is a person, an agent, or an agent acting for a person.
 * An agent acting for a person must pass as both.
 */
export function authorize(caller, tool, policy) {
  const { person, agent } = caller;
  if (!person && !agent) return { allow: false, reason: "no identity on the call" };
  if (agent && !policy.agents[agent]) return { allow: false, reason: `unknown agent ${agent}` };
  if (person && !policy.people[person]) return { allow: false, reason: `unknown person ${person}` };

  if (agent && person) {
    if (!policy.agents[agent].mayActForPeople) return { allow: false, reason: `${agent} is not allowed to act for a person` };
    if (!agentHolds(agent, tool, policy)) return { allow: false, reason: `${agent} does not hold ${tool.id}` };
    if (!personHolds(person, tool, policy)) return { allow: false, reason: `${person} has no access to ${tool.server}` };
    return { allow: true, reason: "allowed for both the person and the agent" };
  }
  if (agent) {
    return agentHolds(agent, tool, policy)
      ? { allow: true, reason: "agent holds the tool" }
      : { allow: false, reason: `${agent} does not hold ${tool.id}` };
  }
  return personHolds(person, tool, policy)
    ? { allow: true, reason: "person has access to the server" }
    : { allow: false, reason: `${person} has no access to ${tool.server}` };
}

// ---- tool search: plain BM25 over the tool name and description ----

const STOP = new Set("a an the of to in on for and or with by from is are be this that it as at into your you can will if not use used using".split(" "));

export function tokenize(text) {
  return String(text)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t));
}

export function buildIndex(tools) {
  const docs = tools.map((t) => {
    const terms = [...tokenize(t.name), ...tokenize(t.name), ...tokenize(t.server), ...tokenize(t.description || "")];
    const tf = new Map();
    for (const term of terms) tf.set(term, (tf.get(term) || 0) + 1);
    return { tool: t, tf, len: terms.length };
  });
  const df = new Map();
  for (const d of docs) for (const term of d.tf.keys()) df.set(term, (df.get(term) || 0) + 1);
  const avgLen = docs.reduce((s, d) => s + d.len, 0) / Math.max(docs.length, 1);
  return { docs, df, avgLen };
}

export function search(index, query, limit = 5, keep = () => true) {
  const k1 = 1.2;
  const b = 0.75;
  const N = index.docs.length;
  const terms = tokenize(query);
  return index.docs
    .filter((d) => keep(d.tool))
    .map((d) => {
      let score = 0;
      for (const term of terms) {
        const f = d.tf.get(term);
        if (!f) continue;
        const n = index.df.get(term) || 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        score += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / index.avgLen));
      }
      return { tool: d.tool, score };
    })
    .filter((r) => r.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
}

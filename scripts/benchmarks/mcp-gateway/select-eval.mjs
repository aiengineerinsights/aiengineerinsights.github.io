// Does the model name the right tool for each task in tasks.json?
//   passthrough: all tool definitions are in the prompt, the model names one without calling anything
//   search:      the model has tool_search and execute_tool, and may only call tool_search
// Run inside the test container: node select-eval.mjs passthrough|search
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const mode = process.argv[2];
if (!["passthrough", "search"].includes(mode)) throw new Error("usage: node select-eval.mjs passthrough|search");
const here = new URL(".", import.meta.url).pathname;
const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const catalog = read("./catalog.json");
const tasks = read("./tasks.json");
const model = process.env.MODEL || "claude-sonnet-5-5";
const ids = catalog.map((t) => t.id).sort((a, b) => b.length - a.length);
mkdirSync(`${here}out/select-${mode}`, { recursive: true });

const config = JSON.stringify({
  mcpServers: { gateway: { command: "node", args: [`${here}gateway.mjs`], env: { MODE: mode, CALLER_PERSON: "priya" } } },
});
const prompt = (q) =>
  mode === "passthrough"
    ? `Task: ${q}\n\nWhich one tool would you call first for this task? Do not call any tool. Reply with only that tool's full name.`
    : `Task: ${q}\n\nUse tool_search to find the tool you would call first for this task. Do not call execute_tool. Reply with only that tool's id.`;

function ask(task, i) {
  return new Promise((resolve) => {
    const args = ["-p", prompt(task.q), "--model", model, "--tools", "", "--strict-mcp-config", "--mcp-config", config,
      "--output-format", "stream-json", "--verbose"];
    if (mode === "search") args.push("--allowedTools", "mcp__gateway__tool_search");
    const child = spawn("claude", args, { env: { ...process.env, ENABLE_TOOL_SEARCH: "false", MCP_TIMEOUT: "240000" } });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.on("close", () => {
      writeFileSync(`${here}out/select-${mode}/${String(i).padStart(2, "0")}.jsonl`, out);
      const events = out.split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const result = events.find((e) => e.type === "result") || {};
      const searches = events
        .filter((e) => e.type === "assistant")
        .flatMap((e) => e.message?.content || [])
        .filter((c) => c.type === "tool_use" && c.name === "mcp__gateway__tool_search")
        .map((c) => c.input?.query);
      const answer = String(result.result || "");
      const picked = ids.find((id) => answer.includes(id)) || null;
      const u = result.usage || {};
      resolve({
        q: task.q,
        picked,
        correct: picked !== null && task.expect.includes(picked),
        answer: answer.slice(0, 160),
        searches,
        turns: result.num_turns ?? null,
        promptTokens: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
        outputTokens: u.output_tokens || 0,
        cost: result.total_cost_usd ?? null,
      });
    });
  });
}

const rows = new Array(tasks.length);
let next = 0;
async function worker() {
  while (next < tasks.length) {
    const i = next++;
    rows[i] = await ask(tasks[i], i);
    console.error(`${mode} ${i + 1}/${tasks.length} ${rows[i].correct ? "ok  " : "MISS"} ${rows[i].picked}`);
  }
}
await Promise.all(Array.from({ length: Number(process.env.WORKERS || 3) }, worker));

const sum = (f) => rows.reduce((s, r) => s + (f(r) || 0), 0);
const summary = {
  mode,
  model,
  tasks: rows.length,
  correct: rows.filter((r) => r.correct).length,
  noAnswer: rows.filter((r) => r.picked === null).length,
  meanPromptTokens: Math.round(sum((r) => r.promptTokens) / rows.length),
  meanOutputTokens: Math.round(sum((r) => r.outputTokens) / rows.length),
  meanSearches: mode === "search" ? +(sum((r) => r.searches.length) / rows.length).toFixed(2) : 0,
  totalCost: +sum((r) => r.cost).toFixed(4),
};
writeFileSync(`${here}results-select-${mode}.json`, JSON.stringify({ summary, rows }, null, 1));
console.log(JSON.stringify(summary, null, 1));

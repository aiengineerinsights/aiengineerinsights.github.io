#!/usr/bin/env node
// A small MCP gateway: one MCP server in front of many.
//
//   MODE=passthrough  every tool the caller may use is listed, as "<server>__<tool>"
//   MODE=search       two tools are listed: tool_search and execute_tool
//
// The caller's identity comes from CALLER_PERSON and CALLER_AGENT. In a real gateway it
// would come from a verified token; this file only shows what is done with it afterwards.
import { appendFileSync, readFileSync } from "node:fs";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { authorize, buildIndex, search } from "./core.mjs";
import { connectAll } from "./upstream.mjs";

const MODE = process.env.MODE || "search";
const caller = { person: process.env.CALLER_PERSON || null, agent: process.env.CALLER_AGENT || null };
const policy = JSON.parse(readFileSync(new URL("./policy.json", import.meta.url), "utf8"));
const auditFile = process.env.AUDIT_LOG || null;

const { clients, catalog, failed } = await connectAll();
const byId = new Map(catalog.map((t) => [t.id, t]));
const index = buildIndex(catalog);
const allowed = (tool) => authorize(caller, tool, policy).allow;

function audit(event) {
  if (auditFile) appendFileSync(auditFile, JSON.stringify({ at: new Date().toISOString(), ...caller, ...event }) + "\n");
}
audit({ event: "start", mode: MODE, tools: catalog.length, failedServers: failed.map((f) => f.server) });

const text = (value, isError = false) => ({
  content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 1) }],
  isError,
});

// Access is checked here again, whatever discovery returned earlier.
async function run(toolId, args) {
  const tool = byId.get(toolId);
  if (!tool) {
    audit({ event: "call", tool: toolId, allow: false, reason: "unknown tool" });
    return text(`Unknown tool ${toolId}. Call tool_search first.`, true);
  }
  const decision = authorize(caller, tool, policy);
  audit({ event: "call", tool: toolId, allow: decision.allow, reason: decision.reason });
  if (!decision.allow) return text(`Denied: ${decision.reason}`, true);
  return clients[tool.server].callTool({ name: tool.name, arguments: args || {} });
}

const META_TOOLS = [
  {
    name: "tool_search",
    description:
      "Search the catalog of tools you are allowed to use. Describe the task in plain words. Returns up to `limit` tools with their input schemas. Call this before execute_tool.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What you want to do" },
        limit: { type: "number", description: "How many tools to return (default 5, at most 10)" },
      },
      required: ["query"],
    },
  },
  {
    name: "execute_tool",
    description: "Run one tool returned by tool_search. `tool` is its id; `arguments` must match its input schema.",
    inputSchema: {
      type: "object",
      properties: {
        tool: { type: "string", description: "Tool id from tool_search" },
        arguments: { type: "object", description: "Arguments for the tool" },
      },
      required: ["tool"],
    },
  },
];

const server = new Server({ name: "teardown-gateway", version: "0.1.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => {
  if (MODE === "search") return { tools: META_TOOLS };
  return {
    tools: catalog.filter(allowed).map((t) => ({
      name: t.id,
      description: t.description,
      inputSchema: t.inputSchema,
      ...(t.annotations ? { annotations: t.annotations } : {}),
    })),
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;
  if (MODE !== "search") return run(name, args);
  if (name === "tool_search") {
    const hits = search(index, String(args.query || ""), Math.min(Number(args.limit) || 5, 10), allowed);
    audit({ event: "search", query: args.query, returned: hits.map((h) => h.tool.id) });
    return text(hits.map((h) => ({ tool: h.tool.id, description: h.tool.description, inputSchema: h.tool.inputSchema })));
  }
  if (name === "execute_tool") return run(String(args.tool || ""), args.arguments);
  return text(`Unknown tool ${name}`, true);
});

// When the client goes away, stop the upstream servers too. Without this the gateway and
// every server it started stay alive after the client exits.
async function shutdown() {
  await Promise.allSettled(Object.values(clients).map((c) => c.close()));
  process.exit(0);
}
process.stdin.on("end", shutdown);
process.stdin.on("close", shutdown);
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

await server.connect(new StdioServerTransport());

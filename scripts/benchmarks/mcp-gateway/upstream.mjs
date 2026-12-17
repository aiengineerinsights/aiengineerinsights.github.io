// Starts every server in servers.json and returns one catalog of their tools.
import { readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport, getDefaultEnvironment } from "@modelcontextprotocol/sdk/client/stdio.js";

export async function connectAll(file = new URL("./servers.json", import.meta.url)) {
  const servers = JSON.parse(readFileSync(file, "utf8"));
  const clients = {};
  const catalog = [];
  const failed = [];
  await Promise.all(
    Object.entries(servers).map(async ([server, spec]) => {
      let client = null;
      try {
        const transport = new StdioClientTransport({
          command: spec.command,
          args: spec.args,
          // Only the SDK's short safe list of variables (PATH, HOME and similar) plus what
          // servers.json names for this server. Never the gateway's whole environment.
          env: { ...getDefaultEnvironment(), ...(spec.env || {}) },
          stderr: "ignore",
        });
        client = new Client({ name: "teardown-gateway", version: "0.1.0" });
        await client.connect(transport, { timeout: 180000 });
        const { tools } = await client.listTools(undefined, { timeout: 180000 });
        clients[server] = client;
        for (const t of tools) {
          catalog.push({
            id: `${server}__${t.name}`,
            server,
            name: t.name,
            description: t.description || "",
            inputSchema: t.inputSchema,
            annotations: t.annotations || null,
          });
        }
      } catch (err) {
        failed.push({ server, error: String(err.message || err) });
        // A server that connected but returned a bad tool list must still be stopped.
        if (client) await client.close().catch(() => {});
      }
    }),
  );
  catalog.sort((x, y) => x.id.localeCompare(y.id));
  return { clients, catalog, failed };
}

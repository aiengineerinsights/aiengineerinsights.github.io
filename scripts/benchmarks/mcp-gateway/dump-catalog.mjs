// Writes catalog.json: every tool definition the upstream servers return, as returned.
import { writeFileSync } from "node:fs";
import { connectAll } from "./upstream.mjs";
import { classify } from "./core.mjs";

const { clients, catalog, failed } = await connectAll();
const perServer = {};
const perClass = {};
for (const t of catalog) {
  perServer[t.server] = (perServer[t.server] || 0) + 1;
  const c = classify(t);
  perClass[c] = (perClass[c] || 0) + 1;
}
writeFileSync(new URL("./catalog.json", import.meta.url), JSON.stringify(catalog, null, 1));
console.log(JSON.stringify({ tools: catalog.length, perServer, perClass, failed }, null, 1));
await Promise.all(Object.values(clients).map((c) => c.close().catch(() => {})));
process.exit(0);

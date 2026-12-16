// How often does plain keyword search put the right tool in the first 1, 3 and 5 results?
import { readFileSync } from "node:fs";
import { buildIndex, search } from "./core.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const catalog = read("./catalog.json");
const tasks = read("./tasks.json");
const index = buildIndex(catalog);

const hit = { 1: 0, 3: 0, 5: 0 };
const misses = [];
for (const task of tasks) {
  const ids = search(index, task.q, 5).map((r) => r.tool.id);
  for (const k of [1, 3, 5]) if (ids.slice(0, k).some((id) => task.expect.includes(id))) hit[k] += 1;
  if (!ids.some((id) => task.expect.includes(id))) misses.push({ q: task.q, expected: task.expect, got: ids });
}
console.log(
  JSON.stringify(
    { tools: catalog.length, tasks: tasks.length, top1: hit[1], top3: hit[3], top5: hit[5], missesAtTop5: misses },
    null,
    1,
  ),
);

#!/usr/bin/env node
// Builds the growth control panel page from the computed state.
//
//   node scripts/growth/build-panel.mjs [--out <path>] [--today YYYY-MM-DD]
//
// Reads growth/items.json and growth/log.jsonl through lib.mjs, computes the
// state, embeds it in panel-template.html and writes the page. The state is
// also written next to the page as state.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..', '..');

export const TEMPLATE_PATH = path.join(HERE, 'panel-template.html');
export const DEFAULT_OUT = path.join(REPO_ROOT, 'growth', '.out', 'panel.html');
export const PLACEHOLDER = '/*__STATE__*/null';

/**
 * JSON that is safe inside an inline <script>: no "<" (so "</script" and
 * "<!--" cannot end or confuse the script block) and no raw U+2028 / U+2029.
 */
export function safeJson(value) {
  const json = JSON.stringify(value);
  if (json === undefined) throw new Error('The state cannot be written as JSON.');
  return json
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Pure: returns the template with the state embedded in place of the placeholder. */
export function renderPanel(templateText, state) {
  if (state === null || typeof state !== 'object' || Array.isArray(state)) {
    throw new Error('renderPanel needs the state object.');
  }
  const found = templateText.split(PLACEHOLDER).length - 1;
  if (found !== 1) {
    throw new Error(`The template must contain the placeholder ${PLACEHOLDER} exactly once; found ${found}.`);
  }
  // A function is used so "$" sequences in the data are not treated as patterns.
  return templateText.replace(PLACEHOLDER, () => safeJson(state));
}

export function parseArgs(argv) {
  const args = { out: DEFAULT_OUT, today: undefined };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' || a === '--today') {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value.`);
      if (a === '--out') args.out = path.resolve(v);
      else args.today = v;
    } else {
      throw new Error(`Unknown option: ${a}`);
    }
  }
  if (args.today !== undefined) {
    const ok = /^\d{4}-\d{2}-\d{2}$/.test(args.today) && !Number.isNaN(Date.parse(args.today + 'T00:00:00Z'));
    if (!ok) throw new Error('--today must be a date written as YYYY-MM-DD.');
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { loadItems, loadLog, computeState } = await import('./lib.mjs');

  const items = await loadItems();
  const log = await loadLog();
  const state = await computeState(items, log.events, args.today);

  // Warnings from reading the log belong on the panel too.
  const warnings = [...(log.warnings || []), ...(state.warnings || [])].map(String);
  state.warnings = [...new Set(warnings)];

  const html = renderPanel(fs.readFileSync(TEMPLATE_PATH, 'utf8'), state);
  const statePath = path.join(path.dirname(args.out), 'state.json');
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, html);
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n');

  const c = state.counts || {};
  console.log(`Panel written to ${args.out}`);
  console.log(`State written to ${statePath}`);
  console.log(`Today ${state.today} · refreshed ${state.generatedAt}`);
  console.log(
    `Items: ${c.total} total · ${c.red} red · ${c.amber} amber · ${c.green} green · ${c.grey} grey · ${c.worked} of ${c.live} worked on`
  );
  console.log(
    `Pieces of work: ${(state.chains || []).length} · learnings: ${(state.learnings || []).length} · open decisions: ${(state.openDecisions || []).length} · not matched to an item: ${(state.unassigned || []).length} · warnings: ${state.warnings.length}`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`build-panel: ${err.message}`);
    process.exit(1);
  });
}

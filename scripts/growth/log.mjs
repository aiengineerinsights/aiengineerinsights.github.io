#!/usr/bin/env node
// Append one event to growth/log.jsonl.
//
//   node scripts/growth/log.mjs work --item email-capture --summary "Sign-up strip added" --ref dc8cafd
//   node scripts/growth/log.mjs check_set --item email-capture --what "Sign-up clicks" --due 2026-12-12
//   node scripts/growth/log.mjs check_result --id c5 --outcome "Clicks doubled"
//
// Run with --help for every type and its options.

import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EVENT_FIELDS, EVENT_TYPES, ITEMS_PATH, LOG_PATH,
  loadItems, loadLog, nowKolkataIso, todayKolkata, validateEvent,
} from './lib.mjs';

const VALUE_FLAGS = ['item', 'summary', 'ref', 'id', 'what', 'due', 'outcome', 'on', 'text', 'source', 'target', 'until', 'blocks', 'check', 'from', 'idea', 'decision', 'by', 'ts', 'log-file', 'items-file'];
const BOOLEAN_FLAGS = ['push', 'help'];
const ID_PREFIX = { check_set: 'c', decision: 'd', open_decision: 'od', learning: 'l', borrow: 'b' };

const HELP = `Append one event to growth/log.jsonl.

Usage: node scripts/growth/log.mjs <type> [options] [--by user] [--push]

Types and their options ([..] = optional):
  work             [--item <id>] --summary "..." [--ref <commit, #issue or URL>]
  check_set        --item <id> --what "..." --due YYYY-MM-DD [--id <id>]
  check_result     --id <check id> --outcome "..." [--on YYYY-MM-DD, default today]
  decision         [--item <id>] --text "..." [--check <check id>] [--id <id>]
  open_decision    --text "..." --blocks item-a,item-b [--id <id>]
  decision_closed  --id <open decision id> --text "..."
  learning         --item <id> --text "..." --source "..." --target "..." [--id <id>]
  learning_applied --id <learning id> --ref "..."
  park             --item <id> --until "..."
  unpark           --item <id>
  note             [--item <id>] --text "..."
  borrow           --from <competitor> --idea "..." [--item <id it feeds>] [--id <id>]
  borrow_decided   --id <borrow id> --decision issue|declined [--ref "#issue"] [--text "why"]

Other options:
  --by <who>   "user" (default), "hook" or "agent:<name>"
  --ts <time>  ISO 8601 time with offset; default is now in India time
  --push       after appending, commit and push the log (scripts/growth/push-log.mjs)
`;

function fail(message) {
  process.stderr.write(message.trimEnd() + '\n');
  process.exit(1);
}

function parseArgs(argv) {
  const opts = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { positional.push(a); continue; }
    let name = a.slice(2);
    let value;
    const eq = name.indexOf('=');
    if (eq !== -1) { value = name.slice(eq + 1); name = name.slice(0, eq); }
    if (BOOLEAN_FLAGS.includes(name)) { opts[name] = true; continue; }
    if (!VALUE_FLAGS.includes(name)) fail(`Unknown option --${name}. Run with --help to see the options.`);
    if (value === undefined) {
      value = argv[++i];
      if (value === undefined) fail(`Option --${name} needs a value.`);
    }
    opts[name] = value;
  }
  return { opts, positional };
}

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** Item ids that look like what was typed: shared words, substrings, or a few letters off. */
export function closeMatches(typed, items) {
  const t = typed.toLowerCase();
  const words = t.split(/[^a-z0-9]+/).filter(w => w.length > 2);
  return items
    .map(it => {
      const id = it.id;
      const name = it.name.toLowerCase();
      let score = editDistance(t, id);
      if (id.includes(t) || t.includes(id) || name.includes(t)) score = 0;
      else if (words.some(w => id.includes(w) || name.includes(w))) score = Math.min(score, 1);
      return { id, score };
    })
    .filter(m => m.score <= Math.max(2, Math.floor(t.length / 3)))
    .sort((a, b) => a.score - b.score)
    .slice(0, 5)
    .map(m => m.id);
}

function nextId(prefix, taken) {
  let n = 1;
  while (taken.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

function main() {
  const { opts, positional } = parseArgs(process.argv.slice(2));
  if (opts.help || positional.length === 0) {
    process.stdout.write(HELP);
    process.exit(opts.help ? 0 : 1);
  }
  const type = positional[0];
  if (positional.length > 1) fail(`Unexpected extra words: ${positional.slice(1).join(' ')}. Put text in quotes.`);
  if (!Object.hasOwn(EVENT_FIELDS, type)) fail(`Unknown type "${type}". Known types: ${EVENT_TYPES.join(', ')}.`);

  const logPath = opts['log-file'] || LOG_PATH;
  const itemsPath = opts['items-file'] || ITEMS_PATH;
  const items = loadItems(itemsPath);
  const { events } = loadLog(logPath);

  // Build the event from the options this type uses.
  const spec = EVENT_FIELDS[type];
  const event = { ts: opts.ts || nowKolkataIso(), type, by: opts.by || 'user' };
  const fields = { ...spec.required, ...spec.optional };
  const allowed = new Set([...Object.keys(fields), 'by', 'ts', 'log-file', 'items-file', 'push']);
  for (const name of Object.keys(opts)) {
    if (!allowed.has(name)) fail(`--${name} is not used by "${type}". Run with --help to see the options.`);
  }
  for (const [name, rule] of Object.entries(fields)) {
    if (opts[name] !== undefined) {
      event[name] = rule.type === 'list' ? opts[name].split(',').map(x => x.trim()).filter(Boolean) : opts[name];
    } else if (rule.nullable && name in spec.required) {
      event[name] = null;
    }
  }
  if (type === 'check_result' && event.on === undefined) event.on = todayKolkata();

  // Ids: make one when a new thing is recorded, and check references to existing things.
  const idsOf = t => new Set(events.filter(e => e.type === t).map(e => e.id));
  if (ID_PREFIX[type]) {
    const taken = idsOf(type);
    if (event.id === undefined) event.id = nextId(ID_PREFIX[type], taken);
    else if (taken.has(event.id)) fail(`The id "${event.id}" is already used by another ${type}. Choose a different --id or leave it out.`);
  }
  const mustExist = (id, kind, t) => {
    if (id !== undefined && !idsOf(t).has(id)) {
      const known = [...idsOf(t)];
      fail(`No ${kind} with id "${id}" in the log.${known.length ? ` Known ids: ${known.join(', ')}.` : ''}`);
    }
  };
  if (type === 'check_result') {
    mustExist(event.id, 'check', 'check_set');
    if (event.id !== undefined && idsOf('check_result').has(event.id)) fail(`Check "${event.id}" already has a result.`);
  }
  if (type === 'decision') mustExist(event.check, 'check', 'check_set');
  if (type === 'learning_applied') mustExist(event.id, 'learning', 'learning');
  if (type === 'borrow_decided') {
    mustExist(event.id, 'borrowed idea', 'borrow');
    if (event.decision !== 'issue' && event.decision !== 'declined') fail('--decision must be "issue" or "declined".');
  }
  if (type === 'decision_closed') {
    mustExist(event.id, 'open decision', 'open_decision');
    if (event.id !== undefined && idsOf('decision_closed').has(event.id)) fail(`Open decision "${event.id}" is already closed.`);
  }

  // Unknown items are rejected, with suggestions.
  const known = new Set(items.items.map(it => it.id));
  const named = [...(typeof event.item === 'string' ? [event.item] : []), ...(Array.isArray(event.blocks) ? event.blocks : [])];
  for (const id of named) {
    if (!known.has(id)) {
      const close = closeMatches(id, items.items);
      fail(`Unknown item "${id}".${close.length ? ` Did you mean: ${close.join(', ')}?` : ''}\nThe item ids are listed in growth/items.json.`);
    }
  }

  const v = validateEvent(event, known);
  if (!v.ok) fail(`Not logged:\n  - ${v.errors.join('\n  - ')}`);

  const line = JSON.stringify(event);
  mkdirSync(dirname(logPath), { recursive: true });
  const needsNewline = existsSync(logPath) && (() => { const t = readFileSync(logPath, 'utf8'); return t.length > 0 && !t.endsWith('\n'); })();
  appendFileSync(logPath, (needsNewline ? '\n' : '') + line + '\n');
  process.stdout.write(line + '\n');

  if (opts.push) {
    const script = join(dirname(fileURLToPath(import.meta.url)), 'push-log.mjs');
    const r = spawnSync(process.execPath, [script], { stdio: 'inherit' });
    process.exit(r.status ?? 1);
  }
}

if (process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) main();

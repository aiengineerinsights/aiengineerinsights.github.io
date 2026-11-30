// Growth control system: load the items and the log, and compute the panel state.
// Node built-ins only. Colours are never stored; they are computed here from dates.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, '..', '..');
export const GROWTH_DIR = join(REPO_ROOT, 'growth');
export const ITEMS_PATH = join(GROWTH_DIR, 'items.json');
export const LOG_PATH = join(GROWTH_DIR, 'log.jsonl');

export const CYCLE_DAYS = { weekly: 7, biweekly: 14, monthly: 30, quarterly: 90 };
export const CYCLES = [...Object.keys(CYCLE_DAYS), 'one-off'];
export const PRIORITIES = ['Critical', 'High', 'Medium'];
export const LABELS = { red: 'Needs attention', amber: 'Due soon', green: 'On track', grey: 'Parked' };
export const CRITICAL_FACTOR = 0.8; // Critical layers run on a shorter cycle
export const AMBER_FROM = 0.6; // amber starts at 60% of the cycle length
export const SOON_DAYS = 7; // a check due within this many days raises green to amber
export const MISSED_AFTER_DAYS = 7; // an unanswered check is "missed" once it is this many days overdue

const s = { type: 'string' };
const sOrNull = { type: 'string', nullable: true };
const date = { type: 'date' };
// Fields each event type carries besides ts, type and by.
export const EVENT_FIELDS = {
  work: { required: { item: sOrNull, summary: s }, optional: { ref: s } },
  check_set: { required: { id: s, item: s, what: s, due: date }, optional: {} },
  check_result: { required: { id: s, outcome: s, on: date }, optional: {} },
  decision: { required: { id: s, item: sOrNull, text: s }, optional: { check: s } },
  open_decision: { required: { id: s, text: s, blocks: { type: 'list' } }, optional: {} },
  decision_closed: { required: { id: s, text: s }, optional: {} },
  learning: { required: { id: s, item: s, text: s, source: s, target: s }, optional: {} },
  learning_applied: { required: { id: s, ref: s }, optional: {} },
  park: { required: { item: s, until: s }, optional: {} },
  unpark: { required: { item: s }, optional: {} },
  note: { required: { item: sOrNull, text: s }, optional: {} },
  borrow: { required: { id: s, from: s, idea: s, item: sOrNull }, optional: {} },
  borrow_decided: { required: { id: s, decision: s }, optional: { ref: s, text: s } },
};
export const EVENT_TYPES = Object.keys(EVENT_FIELDS);

const TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// ---------- dates ----------

export function isDate(v) {
  if (typeof v !== 'string' || !DATE_RE.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

const KOLKATA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** ISO 8601 timestamp in India time, e.g. 2026-11-30T18:40:00+05:30. */
export function nowKolkataIso(now = new Date()) {
  return new Date(now.getTime() + KOLKATA_OFFSET_MS).toISOString().slice(0, 19) + '+05:30';
}

/** Today's date (YYYY-MM-DD) in India time. */
export function todayKolkata(now = new Date()) {
  return nowKolkataIso(now).slice(0, 10);
}

/** The India-time calendar date of an event timestamp. */
export function dateOfTs(ts) {
  return todayKolkata(new Date(ts));
}

/** Whole days from date a to date b (b - a). */
export function daysBetween(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}

// ---------- loading ----------

/** Read and check growth/items.json. Throws with a plain message if the file is wrong. */
export function loadItems(path = ITEMS_PATH) {
  const data = JSON.parse(readFileSync(path, 'utf8'));
  const problems = [];
  if (!Array.isArray(data.layers) || !Array.isArray(data.items)) {
    throw new Error(`${path}: needs a "layers" list and an "items" list`);
  }
  if (!Array.isArray(data.deps)) data.deps = [];
  const layerNames = new Set();
  for (const l of data.layers) {
    if (!l || typeof l.name !== 'string') problems.push('a layer has no name');
    else if (layerNames.has(l.name)) problems.push(`layer "${l.name}" is listed twice`);
    else layerNames.add(l.name);
    if (l && !PRIORITIES.includes(l.priority)) problems.push(`layer "${l.name}" has priority "${l.priority}"; use ${PRIORITIES.join(', ')}`);
  }
  const ids = new Set();
  for (const it of data.items) {
    const where = `item "${it && it.id}"`;
    if (!it || typeof it.id !== 'string' || !ID_RE.test(it.id)) { problems.push(`${where}: id must be kebab-case`); continue; }
    if (ids.has(it.id)) problems.push(`${where} is listed twice`);
    ids.add(it.id);
    if (typeof it.name !== 'string' || !it.name) problems.push(`${where}: missing name`);
    if (!layerNames.has(it.layer)) problems.push(`${where}: unknown layer "${it.layer}"`);
    if (!CYCLES.includes(it.cycle)) problems.push(`${where}: cycle "${it.cycle}" is not one of ${CYCLES.join(', ')}`);
    if (it.issue != null && !Number.isInteger(it.issue)) problems.push(`${where}: issue must be a number or null`);
  }
  for (const d of data.deps) {
    if (!d || !ids.has(d.from) || !ids.has(d.to) || typeof d.rel !== 'string') {
      problems.push(`dependency ${JSON.stringify(d)} points at an unknown item or has no "rel"`);
    }
  }
  if (problems.length) throw new Error(`${path}:\n  - ${problems.join('\n  - ')}`);
  return data;
}

/**
 * Check one log event. Pass the known item ids as the second argument to also
 * reject events that point at an item that does not exist.
 */
export function validateEvent(e, knownItemIds = null) {
  const errors = [];
  if (!e || typeof e !== 'object' || Array.isArray(e)) return { ok: false, errors: ['not a JSON object'] };
  if (typeof e.ts !== 'string' || !TS_RE.test(e.ts) || Number.isNaN(Date.parse(e.ts))) {
    errors.push('ts must be an ISO 8601 time with an offset, e.g. 2026-11-30T18:40:00+05:30');
  }
  if (typeof e.by !== 'string' || !(e.by === 'user' || e.by === 'hook' || /^agent:\S+/.test(e.by))) {
    errors.push('by must be "user", "hook" or "agent:<name>"');
  }
  const spec = EVENT_FIELDS[e.type];
  if (!spec || !Object.hasOwn(EVENT_FIELDS, e.type)) {
    errors.push(`unknown type "${e.type}"; known types: ${EVENT_TYPES.join(', ')}`);
    return { ok: false, errors };
  }
  const check = (name, rule, required) => {
    const v = e[name];
    if (v === undefined) { if (required) errors.push(`${e.type} needs "${name}"`); return; }
    if (v === null) { if (!rule.nullable) errors.push(`"${name}" cannot be null`); return; }
    if (rule.type === 'string' && (typeof v !== 'string' || !v.trim())) errors.push(`"${name}" must be non-empty text`);
    if (rule.type === 'date' && !isDate(v)) errors.push(`"${name}" must be a date like 2026-12-12`);
    if (rule.type === 'list' && !(Array.isArray(v) && v.every(x => typeof x === 'string' && x))) errors.push(`"${name}" must be a list of item ids`);
  };
  for (const [name, rule] of Object.entries(spec.required)) check(name, rule, true);
  for (const [name, rule] of Object.entries(spec.optional)) check(name, rule, false);
  if (knownItemIds && !errors.length) {
    const known = knownItemIds instanceof Set ? knownItemIds : new Set(knownItemIds);
    const refs = [];
    if (typeof e.item === 'string') refs.push(e.item);
    if (Array.isArray(e.blocks)) refs.push(...e.blocks);
    for (const id of refs) if (!known.has(id)) errors.push(`unknown item "${id}"`);
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Read growth/log.jsonl. Malformed lines and unknown types are skipped with a
 * warning. The warnings are also carried on the events array (events.warnings),
 * so computeState() can pass them on to the panel.
 */
export function loadLog(path = LOG_PATH) {
  const events = [];
  const warnings = [];
  if (existsSync(path)) {
    const lines = readFileSync(path, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (!line.trim()) return;
      let e;
      try { e = JSON.parse(line); } catch { warnings.push(`log line ${i + 1}: not valid JSON, skipped`); return; }
      const v = validateEvent(e);
      if (!v.ok) { warnings.push(`log line ${i + 1}: ${v.errors.join('; ')}, skipped`); return; }
      events.push(e);
    });
  } else {
    warnings.push(`no log file at ${path}`);
  }
  Object.defineProperty(events, 'warnings', { value: warnings, enumerable: false });
  return { events, warnings };
}

// ---------- state ----------

function checkState(check, today) {
  if (check.result) return check.result.on <= check.due ? 'ontime' : 'late';
  if (check.due >= today) return 'due';
  return daysBetween(check.due, today) > MISSED_AFTER_DAYS ? 'missed' : 'due';
}

/**
 * Turn the items and the log into everything the panel shows.
 * items: the object from loadItems(). events: the list from loadLog().events.
 * today: YYYY-MM-DD (defaults to today in India time).
 */
export function computeState(items, events, today = todayKolkata()) {
  if (!isDate(today)) throw new Error(`today must be a date like 2026-11-30, got "${today}"`);
  const warnings = [...((events && events.warnings) || [])];
  const priorityOf = new Map(items.layers.map(l => [l.name, l.priority]));
  const itemById = new Map(items.items.map(it => [it.id, it]));

  // Keep valid events only, oldest first; lines with the same time keep their file order.
  const ordered = [];
  (events || []).forEach((e, i) => {
    const v = validateEvent(e);
    if (!v.ok) { warnings.push(`event ${i + 1}: ${v.errors.join('; ')}, skipped`); return; }
    ordered.push({ e, i, t: Date.parse(e.ts) });
  });
  ordered.sort((a, b) => a.t - b.t || a.i - b.i);

  const per = new Map(items.items.map(it => [it.id, { works: [], checkSets: [], decisions: [], learnings: [], parkedUntil: null, note: null }]));
  const checks = new Map();
  const decisionByCheck = new Map();
  const learnings = new Map();
  const openDecisions = new Map();
  const unassigned = [];
  const borrows = new Map();
  const allWorks = [];
  const knownItem = (id, what) => {
    if (per.has(id)) return true;
    warnings.push(`${what} points at unknown item "${id}"`);
    return false;
  };

  ordered.forEach(({ e }, pos) => {
    switch (e.type) {
      case 'work': {
        const row = { pos, ts: e.ts, summary: e.summary, ref: e.ref ?? null, item: e.item };
        if (e.item === null || !knownItem(e.item, `work "${e.summary}"`)) { unassigned.push(row); break; }
        per.get(e.item).works.push(row);
        allWorks.push(row);
        break;
      }
      case 'check_set': {
        if (checks.has(e.id)) { warnings.push(`check "${e.id}" is set twice; the later one is ignored`); break; }
        const c = { pos, id: e.id, item: e.item, what: e.what, due: e.due, result: null };
        checks.set(e.id, c);
        if (knownItem(e.item, `check "${e.id}"`)) per.get(e.item).checkSets.push(c);
        break;
      }
      case 'check_result': {
        const c = checks.get(e.id);
        if (!c) { warnings.push(`check result for "${e.id}" has no matching check`); break; }
        if (c.result) { warnings.push(`check "${e.id}" has two results; the later one is ignored`); break; }
        c.result = { outcome: e.outcome, on: e.on };
        break;
      }
      case 'decision': {
        const d = { pos, id: e.id, text: e.text };
        if (e.check && !decisionByCheck.has(e.check)) decisionByCheck.set(e.check, d);
        if (e.item !== null && knownItem(e.item, `decision "${e.id}"`)) per.get(e.item).decisions.push(d);
        break;
      }
      case 'open_decision': {
        const blocks = e.blocks.filter(id => knownItem(id, `open decision "${e.id}"`));
        openDecisions.set(e.id, { id: e.id, text: e.text, blocks });
        break;
      }
      case 'decision_closed': {
        if (!openDecisions.delete(e.id)) warnings.push(`"${e.id}" was closed but is not an open decision`);
        break;
      }
      case 'learning': {
        if (learnings.has(e.id)) { warnings.push(`learning "${e.id}" is recorded twice; the later one is ignored`); break; }
        const l = { pos, id: e.id, item: e.item, itemName: itemById.get(e.item)?.name ?? e.item, text: e.text, source: e.source, target: e.target, applied: false, appliedRef: null };
        learnings.set(e.id, l);
        if (knownItem(e.item, `learning "${e.id}"`)) per.get(e.item).learnings.push(l);
        break;
      }
      case 'learning_applied': {
        const l = learnings.get(e.id);
        if (!l) { warnings.push(`learning "${e.id}" was marked applied but was never recorded`); break; }
        l.applied = true;
        l.appliedRef = e.ref;
        break;
      }
      case 'borrow': {
        if (borrows.has(e.id)) { warnings.push(`borrowed idea "${e.id}" is recorded twice; the later one is ignored`); break; }
        const item = e.item !== null && knownItem(e.item, `borrowed idea "${e.id}"`) ? e.item : null;
        borrows.set(e.id, { pos, id: e.id, ts: e.ts, from: e.from, idea: e.idea, item, itemName: item ? itemById.get(item).name : null, status: 'open', ref: null, text: null });
        break;
      }
      case 'borrow_decided': {
        const b = borrows.get(e.id);
        if (!b) { warnings.push(`a decision was logged for borrowed idea "${e.id}", which was never recorded`); break; }
        if (e.decision !== 'issue' && e.decision !== 'declined') { warnings.push(`borrowed idea "${e.id}": decision must be "issue" or "declined", got "${e.decision}"`); break; }
        b.status = e.decision; b.ref = e.ref ?? null; b.text = e.text ?? null;
        break;
      }
      case 'park':
        if (knownItem(e.item, 'park')) per.get(e.item).parkedUntil = e.until;
        break;
      case 'unpark':
        if (knownItem(e.item, 'unpark')) per.get(e.item).parkedUntil = null;
        break;
      case 'note':
        if (e.item !== null && knownItem(e.item, 'note')) per.get(e.item).note = e.text;
        break;
    }
  });

  // ----- items and colours -----
  const itemState = new Map();
  for (const it of items.items) {
    const p = per.get(it.id);
    const priority = priorityOf.get(it.layer);
    const last = p.works.at(-1) ?? null;
    const lastWorked = last ? dateOfTs(last.ts) : null;
    const daysSince = lastWorked ? Math.max(0, daysBetween(lastWorked, today)) : null;
    const openChecks = p.checkSets
      .filter(c => !c.result)
      .map(c => ({ id: c.id, what: c.what, due: c.due, overdue: c.due < today }))
      .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
    const overdue = openChecks.some(c => c.overdue);
    const soon = openChecks.some(c => !c.overdue && daysBetween(today, c.due) <= SOON_DAYS);

    let color;
    if (p.parkedUntil !== null) color = 'grey'; // rule 1
    else if (!last) color = 'red'; // rule 2
    else if (overdue) color = 'red'; // rule 3
    else if (it.cycle === 'one-off') color = soon ? 'amber' : 'green'; // rule 4
    else { // rule 5
      const length = CYCLE_DAYS[it.cycle] * (priority === 'Critical' ? CRITICAL_FACTOR : 1);
      if (daysSince > length) color = 'red';
      else if (daysSince >= AMBER_FROM * length) color = 'amber';
      else color = soon ? 'amber' : 'green';
    }

    itemState.set(it.id, {
      id: it.id, name: it.name, layer: it.layer, priority,
      cycle: it.cycle, color, label: LABELS[color],
      lastWorked, daysSince, issue: it.issue ?? null, note: p.note ?? it.note ?? '',
      parkedUntil: p.parkedUntil, openChecks,
    });
  }

  const layers = items.layers.map(l => {
    const its = items.items.filter(it => it.layer === l.name).map(it => itemState.get(it.id));
    return { name: l.name, priority: l.priority, worked: its.filter(x => x.lastWorked !== null).length, items: its };
  });
  const all = layers.flatMap(l => l.items);
  const n = c => all.filter(x => x.color === c).length;
  const counts = {
    red: n('red'), amber: n('amber'), green: n('green'), grey: n('grey'),
    total: all.length, worked: all.filter(x => x.lastWorked !== null).length, live: all.length - n('grey'),
  };

  // Red items: Critical, then High, then Medium; within a priority the longest-idle first, never-worked before all.
  const idle = x => (x.daysSince === null ? Infinity : x.daysSince);
  const attention = all
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => x.color === 'red')
    .sort((a, b) =>
      PRIORITIES.indexOf(a.x.priority) - PRIORITIES.indexOf(b.x.priority) ||
      (idle(a.x) === idle(b.x) ? 0 : idle(b.x) > idle(a.x) ? 1 : -1) ||
      a.i - b.i)
    .map(({ x }) => x);

  // ----- chains: one per piece of work, newest first -----
  const chains = allWorks
    .slice()
    .sort((a, b) => b.pos - a.pos)
    .map(w => {
      const p = per.get(w.item);
      const next = p.works.find(o => o.pos > w.pos);
      const end = next ? next.pos : Infinity;
      const inWindow = o => o.pos > w.pos && o.pos < end;
      const c = p.checkSets.find(inWindow) ?? null;
      const decision = (c && decisionByCheck.get(c.id)) || p.decisions.find(inWindow) || null;
      const learning = p.learnings.find(inWindow) ?? null;
      return {
        layer: itemById.get(w.item).layer, item: w.item, itemName: itemById.get(w.item).name,
        work: { ts: w.ts, summary: w.summary, ref: w.ref },
        check: c ? { id: c.id, what: c.what, due: c.due, state: checkState(c, today), on: c.result ? c.result.on : null } : null,
        outcome: c && c.result ? c.result.outcome : null,
        decision: decision ? decision.text : null,
        learning: learning ? learning.text : null,
      };
    });

  // Learnings: those still to apply first, then newest first.
  const learningList = [...learnings.values()]
    .sort((a, b) => Number(a.applied) - Number(b.applied) || b.pos - a.pos)
    .map(({ pos, ...l }) => l);

  return {
    generatedAt: nowKolkataIso(),
    today,
    counts,
    layers,
    attention,
    chains,
    learnings: learningList,
    deps: items.deps.map(d => ({ from: d.from, rel: d.rel, to: d.to })),
    openDecisions: [...openDecisions.values()],
    unassigned: unassigned.sort((a, b) => b.pos - a.pos).map(u => ({ ts: u.ts, summary: u.summary, ref: u.ref })),
    // Ideas taken from competitors: open ones first, then newest first.
    borrows: [...borrows.values()].sort((a, b) => Number(a.status !== 'open') - Number(b.status !== 'open') || b.pos - a.pos).map(({ pos, ...b }) => b),
    warnings,
  };
}

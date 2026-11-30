// Tests for the growth control system. Run: node --test scripts/growth/
// Nothing here writes to the real growth/log.jsonl; every write goes to a temp folder.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GROWTH_DIR, ITEMS_PATH, LOG_PATH,
  computeState, loadItems, loadLog, validateEvent,
} from './lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const LOG_CLI = join(HERE, 'log.mjs');
const PUSH_CLI = join(HERE, 'push-log.mjs');
const TODAY = '2026-11-30';

// A small set of items: one Critical layer and one Medium layer.
const ITEMS = {
  layers: [{ name: 'Content', priority: 'Critical' }, { name: 'Measure', priority: 'High' }, { name: 'Technical', priority: 'Medium' }],
  items: [
    { id: 'hubs', name: 'Hubs', layer: 'Content', cycle: 'monthly', issue: 24, note: 'Standing note' },
    { id: 'queries', name: 'Queries', layer: 'Measure', cycle: 'weekly', issue: null },
    { id: 'vitals', name: 'Vitals', layer: 'Technical', cycle: 'monthly', issue: 38, note: '' },
    { id: 'setup', name: 'Setup', layer: 'Technical', cycle: 'one-off', issue: null },
  ],
  deps: [{ from: 'hubs', rel: 'HELPS', to: 'vitals' }],
};

let clock = 0;
// Each event gets a later time of day than the one before, so same-day events keep their order.
const two = n => String(n).padStart(2, '0');
const ev = (date, type, fields = {}) => {
  const n = clock++ % 86400;
  return { ts: `${date}T${two(Math.floor(n / 3600))}:${two(Math.floor(n / 60) % 60)}:${two(n % 60)}+05:30`, type, by: 'user', ...fields };
};
const work = (date, item, summary = 'Did something', extra = {}) => ev(date, 'work', { item, summary, ...extra });
const item = (state, id) => state.layers.flatMap(l => l.items).find(x => x.id === id);
const colour = (events, id, today = TODAY) => item(computeState(ITEMS, events, today), id).color;

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'growth-test-'));
}

// ---------- the real files ----------

test('items.json has 8 layers, 4 framework items each plus the competitor watch, and valid dependencies', () => {
  const items = loadItems();
  assert.equal(items.layers.length, 8);
  assert.equal(items.items.length, 33);
  for (const l of items.layers) assert.equal(items.items.filter(i => i.layer === l.name).length, l.name === 'Measure' ? 5 : 4, l.name);
  assert.deepEqual(items.layers.map(l => `${l.name}:${l.priority}`), [
    'Measure:High', 'Conversion:Medium', 'Brand & distribution:Critical', 'Growth loops:Medium',
    'Off-site & AI:High', 'Authority:High', 'Content:Critical', 'Technical:Medium',
  ]);
  assert.equal(items.deps.length, 27);
  assert.equal(new Set(items.items.map(i => i.id)).size, 33);
});

test('path constants point into the repo growth folder', () => {
  assert.equal(GROWTH_DIR, join(HERE, '..', '..', 'growth'));
  assert.equal(ITEMS_PATH, join(GROWTH_DIR, 'items.json'));
  assert.equal(LOG_PATH, join(GROWTH_DIR, 'log.jsonl'));
});

test('the seed log loads cleanly and gives a complete state', () => {
  const items = loadItems();
  const { events, warnings } = loadLog();
  assert.deepEqual(warnings, []);
  const s = computeState(items, events, TODAY);
  assert.deepEqual(s.warnings, []);
  assert.equal(s.today, TODAY);
  assert.equal(s.counts.total, 33);
  assert.equal(s.counts.red + s.counts.amber + s.counts.green + s.counts.grey, 33);
  assert.equal(s.counts.live, 33 - s.counts.grey);
  assert.deepEqual(Object.keys(s), ['generatedAt', 'today', 'counts', 'layers', 'attention', 'chains', 'learnings', 'deps', 'openDecisions', 'unassigned', 'borrows', 'warnings']);
  assert.deepEqual(Object.keys(s.layers[0].items[0]), ['id', 'name', 'layer', 'priority', 'cycle', 'color', 'label', 'lastWorked', 'daysSince', 'issue', 'note', 'parkedUntil', 'openChecks']);
  assert.match(s.generatedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/);
});

// ---------- colour rule ----------

test('rule 1: a parked item is grey until it is unparked', () => {
  const park = ev('2026-11-01', 'park', { item: 'vitals', until: 'the site carries ads' });
  let s = computeState(ITEMS, [work('2026-11-29', 'vitals'), park], TODAY);
  assert.equal(item(s, 'vitals').color, 'grey');
  assert.equal(item(s, 'vitals').label, 'Parked');
  assert.equal(item(s, 'vitals').parkedUntil, 'the site carries ads');
  assert.equal(s.counts.grey, 1);
  assert.equal(s.counts.live, 3);
  s = computeState(ITEMS, [park, ev('2026-11-02', 'unpark', { item: 'vitals' })], TODAY);
  assert.equal(item(s, 'vitals').color, 'red');
  assert.equal(item(s, 'vitals').parkedUntil, null);
});

test('rule 2: an item that was never worked is red', () => {
  const s = computeState(ITEMS, [], TODAY);
  const x = item(s, 'queries');
  assert.equal(x.color, 'red');
  assert.equal(x.label, 'Needs attention');
  assert.equal(x.lastWorked, null);
  assert.equal(x.daysSince, null);
  assert.deepEqual(s.counts, { red: 4, amber: 0, green: 0, grey: 0, total: 4, worked: 0, live: 4 });
});

test('rule 3: an overdue open check turns the item red; a result clears it', () => {
  const events = [work('2026-11-29', 'vitals'), ev('2026-11-29', 'check_set', { id: 'c1', item: 'vitals', what: 'Field data', due: '2026-11-29' })];
  const s = computeState(ITEMS, events, TODAY);
  assert.equal(item(s, 'vitals').color, 'red');
  assert.deepEqual(item(s, 'vitals').openChecks, [{ id: 'c1', what: 'Field data', due: '2026-11-29', overdue: true }]);
  events.push(ev('2026-11-30', 'check_result', { id: 'c1', outcome: 'Fine', on: '2026-11-30' }));
  const after = computeState(ITEMS, events, TODAY);
  assert.equal(item(after, 'vitals').color, 'green');
  assert.deepEqual(item(after, 'vitals').openChecks, []);
});

test('rule 3: a check due today is not overdue', () => {
  const events = [work('2026-11-29', 'vitals'), ev('2026-11-29', 'check_set', { id: 'c1', item: 'vitals', what: 'x', due: TODAY })];
  const x = item(computeState(ITEMS, events, TODAY), 'vitals');
  assert.equal(x.openChecks[0].overdue, false);
  assert.equal(x.color, 'amber'); // due within 7 days
});

test('rule 4: a worked one-off item is green however old, amber with a check due soon, red when overdue', () => {
  assert.equal(colour([work('2025-01-01', 'setup')], 'setup'), 'green');
  const soon = [work('2026-11-01', 'setup'), ev('2026-11-01', 'check_set', { id: 'c1', item: 'setup', what: 'x', due: '2026-12-07' })];
  assert.equal(colour(soon, 'setup'), 'amber');
  const later = [work('2026-11-01', 'setup'), ev('2026-11-01', 'check_set', { id: 'c1', item: 'setup', what: 'x', due: '2026-12-08' })];
  assert.equal(colour(later, 'setup'), 'green');
  const overdue = [work('2026-11-01', 'setup'), ev('2026-11-01', 'check_set', { id: 'c1', item: 'setup', what: 'x', due: '2026-11-20' })];
  assert.equal(colour(overdue, 'setup'), 'red');
});

test('rule 5: a recurring item goes green, amber, red with days since the last work', () => {
  // monthly, Medium layer: 30 days; amber from day 18; red after day 30
  assert.equal(colour([work('2026-11-13', 'vitals')], 'vitals'), 'green'); // 17 days
  assert.equal(colour([work('2026-11-12', 'vitals')], 'vitals'), 'amber'); // 18 days
  assert.equal(colour([work('2026-10-31', 'vitals')], 'vitals'), 'amber'); // 30 days
  assert.equal(colour([work('2026-10-30', 'vitals')], 'vitals'), 'red'); // 31 days
  const x = item(computeState(ITEMS, [work('2026-11-12', 'vitals')], TODAY), 'vitals');
  assert.equal(x.daysSince, 18);
  assert.equal(x.lastWorked, '2026-11-12');
  assert.equal(x.label, 'Due soon');
});

test('rule 5: the latest work event is the one that counts', () => {
  assert.equal(colour([work('2026-08-01', 'vitals'), work('2026-11-29', 'vitals')], 'vitals'), 'green');
});

test('rule 5: a check due within 7 days raises green to amber, but not later ones', () => {
  const at = due => [work('2026-11-29', 'vitals'), ev('2026-11-29', 'check_set', { id: 'c1', item: 'vitals', what: 'x', due })];
  assert.equal(colour(at('2026-12-07'), 'vitals'), 'amber');
  assert.equal(colour(at('2026-12-08'), 'vitals'), 'green');
});

test('Critical layers run on 80% of the cycle length', () => {
  // monthly in a Critical layer: 24 days; amber from 14.4 days; red after 24
  assert.equal(colour([work('2026-11-16', 'hubs')], 'hubs'), 'green'); // 14 days
  assert.equal(colour([work('2026-11-15', 'hubs')], 'hubs'), 'amber'); // 15 days
  assert.equal(colour([work('2026-11-06', 'hubs')], 'hubs'), 'amber'); // 24 days
  assert.equal(colour([work('2026-11-05', 'hubs')], 'hubs'), 'red'); // 25 days
  // the same 25 days in a Medium layer is still amber
  assert.equal(colour([work('2026-11-05', 'vitals')], 'vitals'), 'amber');
});

test('counts, layer totals and the attention order', () => {
  const s = computeState(ITEMS, [work('2026-10-01', 'vitals'), work('2026-11-01', 'hubs'), work('2026-11-30', 'setup')], TODAY);
  assert.deepEqual(s.counts, { red: 3, amber: 0, green: 1, grey: 0, total: 4, worked: 3, live: 4 });
  assert.deepEqual(s.layers.map(l => [l.name, l.worked]), [['Content', 1], ['Measure', 0], ['Technical', 2]]);
  // Critical first, then High, then Medium
  assert.deepEqual(s.attention.map(x => x.id), ['hubs', 'queries', 'vitals']);
  assert.equal(s.attention[0], s.layers[0].items[0]);
  // within one priority, never-worked comes first, then the longest idle
  const two = { ...ITEMS, items: [...ITEMS.items, { id: 'crawl', name: 'Crawl', layer: 'Technical', cycle: 'monthly', issue: null }, { id: 'maps', name: 'Maps', layer: 'Technical', cycle: 'monthly', issue: null }] };
  const s2 = computeState(two, [work('2026-10-01', 'vitals'), work('2026-09-01', 'crawl')], TODAY);
  assert.deepEqual(s2.attention.filter(x => x.layer === 'Technical').map(x => x.id), ['setup', 'maps', 'crawl', 'vitals']);
});

test('a note event replaces the standing note', () => {
  assert.equal(item(computeState(ITEMS, [], TODAY), 'hubs').note, 'Standing note');
  assert.equal(item(computeState(ITEMS, [ev('2026-11-30', 'note', { item: 'hubs', text: 'New note' })], TODAY), 'hubs').note, 'New note');
  assert.equal(item(computeState(ITEMS, [], TODAY), 'queries').note, '');
});

// ---------- chains ----------

test('a chain links work, check, outcome, decision and learning', () => {
  const events = [
    work('2026-11-20', 'hubs', 'Audit', { ref: '#24' }),
    ev('2026-11-20', 'check_set', { id: 'c1', item: 'hubs', what: 'Clicks', due: '2026-11-25' }),
    ev('2026-11-24', 'check_result', { id: 'c1', outcome: 'Clicks rose', on: '2026-11-24' }),
    ev('2026-11-24', 'decision', { id: 'd1', item: 'hubs', text: 'Keep going', check: 'c1' }),
    ev('2026-11-24', 'learning', { id: 'l1', item: 'hubs', text: 'Audits pay off', source: 'Audit', target: 'House style' }),
  ];
  const s = computeState(ITEMS, events, TODAY);
  assert.equal(s.chains.length, 1);
  assert.deepEqual(s.chains[0], {
    layer: 'Content', item: 'hubs', itemName: 'Hubs',
    work: { ts: events[0].ts, summary: 'Audit', ref: '#24' },
    check: { id: 'c1', what: 'Clicks', due: '2026-11-25', state: 'ontime', on: '2026-11-24' },
    outcome: 'Clicks rose', decision: 'Keep going', learning: 'Audits pay off',
  });
});

test('check states: due, ontime, late, missed', () => {
  const chainFor = (due, result) => {
    const events = [work('2026-10-01', 'vitals'), ev('2026-10-01', 'check_set', { id: 'c1', item: 'vitals', what: 'x', due })];
    if (result) events.push(ev('2026-10-02', 'check_result', { id: 'c1', outcome: 'ok', on: result }));
    return computeState(ITEMS, events, TODAY).chains[0];
  };
  assert.equal(chainFor('2026-12-12').check.state, 'due');
  assert.equal(chainFor('2026-11-30').check.state, 'due'); // due today
  assert.equal(chainFor('2026-11-23').check.state, 'due'); // 7 days overdue: still due, item red
  assert.equal(chainFor('2026-11-22').check.state, 'missed'); // 8 days overdue
  assert.equal(chainFor('2026-11-10', '2026-11-10').check.state, 'ontime');
  assert.equal(chainFor('2026-11-10', '2026-11-09').check.state, 'ontime');
  assert.equal(chainFor('2026-11-10', '2026-11-11').check.state, 'late');
  assert.equal(chainFor('2026-11-10', '2026-11-11').check.on, '2026-11-11');
  const waiting = chainFor('2026-12-12');
  assert.equal(waiting.check.on, null);
  assert.equal(waiting.outcome, null);
  assert.equal(waiting.decision, null);
  assert.equal(waiting.learning, null);
});

test('chains are newest first and each takes only what follows it before the next work on the item', () => {
  const events = [
    work('2026-10-01', 'hubs', 'First'),
    ev('2026-10-01', 'check_set', { id: 'c1', item: 'hubs', what: 'First check', due: '2026-10-05' }),
    ev('2026-10-02', 'decision', { id: 'd1', item: 'hubs', text: 'First decision' }),
    ev('2026-10-02', 'learning', { id: 'l1', item: 'hubs', text: 'First learning', source: 's', target: 't' }),
    work('2026-11-01', 'vitals', 'Other item'),
    work('2026-11-20', 'hubs', 'Second'),
    ev('2026-11-21', 'learning', { id: 'l2', item: 'hubs', text: 'Second learning', source: 's', target: 't' }),
    work('2026-11-25', null, 'Not matched yet', { ref: 'abc1234' }),
  ];
  const s = computeState(ITEMS, events, TODAY);
  assert.deepEqual(s.chains.map(c => c.work.summary), ['Second', 'Other item', 'First']);
  const [second, other, first] = s.chains;
  assert.equal(second.check, null);
  assert.equal(second.decision, null);
  assert.equal(second.learning, 'Second learning');
  assert.equal(other.check, null);
  assert.equal(other.work.ref, null);
  assert.equal(first.check.id, 'c1');
  assert.equal(first.decision, 'First decision');
  assert.equal(first.learning, 'First learning');
  assert.deepEqual(s.unassigned, [{ ts: events[7].ts, summary: 'Not matched yet', ref: 'abc1234' }]);
});

test('a decision tied to the check wins over an earlier decision on the item', () => {
  const events = [
    work('2026-11-01', 'hubs'),
    ev('2026-11-01', 'check_set', { id: 'c1', item: 'hubs', what: 'x', due: '2026-11-05' }),
    ev('2026-11-02', 'decision', { id: 'd1', item: 'hubs', text: 'Unrelated' }),
    ev('2026-11-03', 'decision', { id: 'd2', item: null, text: 'From the check', check: 'c1' }),
  ];
  assert.equal(computeState(ITEMS, events, TODAY).chains[0].decision, 'From the check');
});

// ---------- learnings and decisions ----------

test('learnings are marked applied or not', () => {
  const events = [
    ev('2026-11-01', 'learning', { id: 'l1', item: 'hubs', text: 'One', source: 'A', target: 'House style' }),
    ev('2026-11-02', 'learning', { id: 'l2', item: 'vitals', text: 'Two', source: 'B', target: 'Topic filter' }),
    ev('2026-11-03', 'learning_applied', { id: 'l1', ref: 'abc1234' }),
  ];
  const s = computeState(ITEMS, events, TODAY);
  assert.deepEqual(s.learnings, [
    { id: 'l2', item: 'vitals', itemName: 'Vitals', text: 'Two', source: 'B', target: 'Topic filter', applied: false, appliedRef: null },
    { id: 'l1', item: 'hubs', itemName: 'Hubs', text: 'One', source: 'A', target: 'House style', applied: true, appliedRef: 'abc1234' },
  ]);
  assert.deepEqual(s.warnings, []);
});

test('open decisions stay until closed', () => {
  const open = ev('2026-11-01', 'open_decision', { id: 'pace', text: 'How fast to publish', blocks: ['hubs', 'vitals'] });
  let s = computeState(ITEMS, [open], TODAY);
  assert.deepEqual(s.openDecisions, [{ id: 'pace', text: 'How fast to publish', blocks: ['hubs', 'vitals'] }]);
  s = computeState(ITEMS, [open, ev('2026-11-02', 'decision_closed', { id: 'pace', text: 'Weekly' })], TODAY);
  assert.deepEqual(s.openDecisions, []);
});

test('dependencies are passed through', () => {
  assert.deepEqual(computeState(ITEMS, [], TODAY).deps, [{ from: 'hubs', rel: 'HELPS', to: 'vitals' }]);
});

// ---------- bad input ----------

test('validateEvent accepts good events and explains bad ones', () => {
  assert.deepEqual(validateEvent(work('2026-11-30', 'hubs')), { ok: true, errors: [] });
  assert.equal(validateEvent(work('2026-11-30', null)).ok, true);
  assert.equal(validateEvent({ ...work('2026-11-30', 'hubs'), by: 'agent:growth-daily' }).ok, true);
  assert.equal(validateEvent({ ...work('2026-11-30', 'hubs'), by: 'someone' }).ok, false);
  assert.equal(validateEvent({ ...work('2026-11-30', 'hubs'), ts: '2026-11-30' }).ok, false);
  assert.equal(validateEvent({ ts: '2026-11-30T12:00:00+05:30', type: 'work', by: 'user', item: 'hubs' }).ok, false); // no summary
  assert.equal(validateEvent({ ts: '2026-11-30T12:00:00+05:30', type: 'work', by: 'user', summary: 'x' }).ok, false); // item missing, must be an id or null
  assert.equal(validateEvent(ev('2026-11-30', 'check_set', { id: 'c1', item: 'hubs', what: 'x', due: '12 Dec' })).ok, false);
  assert.equal(validateEvent(ev('2026-11-30', 'check_set', { id: 'c1', item: 'hubs', what: 'x', due: '2026-02-30' })).ok, false);
  assert.equal(validateEvent(ev('2026-11-30', 'open_decision', { id: 'a', text: 'x', blocks: 'hubs' })).ok, false);
  assert.match(validateEvent(ev('2026-11-30', 'celebrate', {})).errors.join(' '), /unknown type/);
  assert.equal(validateEvent(null).ok, false);
  assert.equal(validateEvent('work').ok, false);
  // with the item ids supplied, unknown items are rejected too
  assert.equal(validateEvent(work('2026-11-30', 'hubs'), ['hubs']).ok, true);
  assert.match(validateEvent(work('2026-11-30', 'nope'), ['hubs']).errors.join(' '), /unknown item "nope"/);
});

test('loadLog skips malformed lines and unknown types with a warning', () => {
  const dir = tempDir();
  try {
    const path = join(dir, 'log.jsonl');
    writeFileSync(path, [
      JSON.stringify(work('2026-11-29', 'hubs')),
      '{ this is not json',
      '',
      JSON.stringify(ev('2026-11-29', 'celebrate', { item: 'hubs' })),
      JSON.stringify({ type: 'work', by: 'user', item: 'hubs', summary: 'no time' }),
      '"just a string"',
      JSON.stringify(work('2026-11-30', 'vitals')),
    ].join('\n'));
    const { events, warnings } = loadLog(path);
    assert.equal(events.length, 2);
    assert.equal(warnings.length, 4);
    assert.match(warnings[0], /line 2/);
    assert.match(warnings[1], /line 4.*unknown type/);
    // the warnings travel with the events into the state
    const s = computeState(ITEMS, events, TODAY);
    assert.equal(s.warnings.length, 4);
    assert.equal(item(s, 'hubs').color, 'green');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('loadLog on a missing file gives no events and one warning', () => {
  const { events, warnings } = loadLog(join(tmpdir(), 'growth-test-no-such-file.jsonl'));
  assert.deepEqual([...events], []);
  assert.equal(warnings.length, 1);
});

test('computeState never crashes on bad or dangling events', () => {
  const events = [
    { type: 'work' },
    null,
    ev('2026-11-30', 'celebrate', {}),
    work('2026-11-30', 'not-an-item', 'Stray work'),
    ev('2026-11-30', 'check_result', { id: 'ghost', outcome: 'x', on: '2026-11-30' }),
    ev('2026-11-30', 'learning_applied', { id: 'ghost', ref: 'x' }),
    ev('2026-11-30', 'decision_closed', { id: 'ghost', text: 'x' }),
    ev('2026-11-30', 'park', { item: 'not-an-item', until: 'x' }),
    work('2026-11-30', 'hubs'),
  ];
  const s = computeState(ITEMS, events, TODAY);
  assert.equal(s.warnings.length, 8);
  assert.equal(item(s, 'hubs').color, 'green');
  assert.deepEqual(s.unassigned.map(u => u.summary), ['Stray work']);
  assert.equal(s.chains.length, 1);
});

test('events are read in time order even if the file is not', () => {
  const late = work('2026-11-29', 'vitals', 'Later');
  const early = work('2026-09-01', 'vitals', 'Earlier');
  const s = computeState(ITEMS, [late, early], TODAY);
  assert.equal(item(s, 'vitals').lastWorked, '2026-11-29');
  assert.deepEqual(s.chains.map(c => c.work.summary), ['Later', 'Earlier']);
});

test('loadItems rejects a broken items file', () => {
  const dir = tempDir();
  try {
    const path = join(dir, 'items.json');
    writeFileSync(path, JSON.stringify({ layers: [{ name: 'A', priority: 'High' }], items: [{ id: 'x', name: 'X', layer: 'B', cycle: 'daily' }], deps: [] }));
    assert.throws(() => loadItems(path), /unknown layer "B"[\s\S]*cycle "daily"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- log.mjs ----------

function runLog(dir, args) {
  const r = spawnSync(process.execPath, [LOG_CLI, ...args, '--log-file', join(dir, 'log.jsonl'), '--items-file', ITEMS_PATH], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout, err: r.stderr };
}
const linesOf = dir => readFileSync(join(dir, 'log.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));

test('log.mjs appends exactly one valid line and prints it', () => {
  const dir = tempDir();
  const realBefore = readFileSync(LOG_PATH, 'utf8');
  try {
    let r = runLog(dir, ['work', '--item', 'email-capture', '--summary', 'Sign-up strip added', '--ref', 'dc8cafd']);
    assert.equal(r.status, 0, r.err);
    let lines = linesOf(dir);
    assert.equal(lines.length, 1);
    assert.equal(r.out.trim(), JSON.stringify(lines[0]));
    assert.deepEqual({ ...lines[0], ts: 0 }, { ts: 0, type: 'work', by: 'user', item: 'email-capture', summary: 'Sign-up strip added', ref: 'dc8cafd' });
    assert.equal(validateEvent(lines[0]).ok, true);

    // ids are generated when needed
    r = runLog(dir, ['check_set', '--item', 'email-capture', '--what', 'Sign-up clicks', '--due', '2026-12-12', '--by', 'agent:growth-check']);
    assert.equal(r.status, 0, r.err);
    r = runLog(dir, ['check_set', '--item', 'email-capture', '--what', 'Bookings', '--due', '2026-12-12']);
    r = runLog(dir, ['check_result', '--id', 'c1', '--outcome', 'Clicks doubled', '--on', '2026-12-12']);
    assert.equal(r.status, 0, r.err);
    r = runLog(dir, ['learning', '--item', 'email-capture', '--text', 'Strips work', '--source', 'Capture test', '--target', 'House style']);
    r = runLog(dir, ['learning_applied', '--id', 'l1', '--ref', 'abc1234']);
    assert.equal(r.status, 0, r.err);
    r = runLog(dir, ['open_decision', '--text', 'Which name', '--blocks', 'author-identity,calculators', '--id', 'author-name']);
    assert.equal(r.status, 0, r.err);
    r = runLog(dir, ['work', '--summary', 'Not matched to an item']);
    assert.equal(r.status, 0, r.err);
    lines = linesOf(dir);
    assert.deepEqual(lines.map(l => l.type), ['work', 'check_set', 'check_set', 'check_result', 'learning', 'learning_applied', 'open_decision', 'work']);
    assert.deepEqual([lines[1].id, lines[2].id, lines[4].id], ['c1', 'c2', 'l1']);
    assert.equal(lines[1].by, 'agent:growth-check');
    assert.deepEqual(lines[6].blocks, ['author-identity', 'calculators']);
    assert.equal(lines[7].item, null);
    const s = computeState(loadItems(), loadLog(join(dir, 'log.jsonl')).events, '2026-12-12');
    assert.deepEqual(s.warnings, []);
    assert.equal(s.learnings[0].applied, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.equal(readFileSync(LOG_PATH, 'utf8'), realBefore, 'the real log must not change');
});

test('log.mjs rejects an unknown item and lists close matches', () => {
  const dir = tempDir();
  try {
    writeFileSync(join(dir, 'log.jsonl'), '');
    let r = runLog(dir, ['work', '--item', 'email-captur', '--summary', 'x']);
    assert.equal(r.status, 1);
    assert.match(r.err, /Unknown item "email-captur"/);
    assert.match(r.err, /email-capture/);
    r = runLog(dir, ['work', '--item', 'sitemap', '--summary', 'x']);
    assert.match(r.err, /Did you mean: sitemaps/);
    r = runLog(dir, ['open_decision', '--text', 'x', '--blocks', 'calculators,zzzz']);
    assert.equal(r.status, 1);
    assert.match(r.err, /Unknown item "zzzz"/);
    assert.equal(readFileSync(join(dir, 'log.jsonl'), 'utf8'), '');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('log.mjs rejects bad input without writing', () => {
  const dir = tempDir();
  try {
    writeFileSync(join(dir, 'log.jsonl'), '');
    const bad = [
      ['celebrate', '--item', 'newsletter'],
      ['work', '--item', 'newsletter'], // no summary
      ['check_set', '--item', 'newsletter', '--what', 'x', '--due', 'next week'],
      ['check_result', '--id', 'c9', '--outcome', 'x'], // no such check
      ['learning_applied', '--id', 'l9', '--ref', 'x'], // no such learning
      ['work', '--item', 'newsletter', '--summary', 'x', '--by', 'someone'],
      ['work', '--item', 'newsletter', '--summary', 'x', '--due', '2026-12-12'], // --due is not a work option
      ['work', '--item', 'newsletter', '--summary', 'x', '--colour', 'red'],
    ];
    for (const args of bad) {
      const r = runLog(dir, args);
      assert.equal(r.status, 1, args.join(' '));
      assert.ok(r.err.trim().length > 0, args.join(' '));
    }
    assert.equal(readFileSync(join(dir, 'log.jsonl'), 'utf8'), '');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ---------- push-log.mjs (dry run only, in a throwaway repo) ----------

function tempRepo(branch) {
  const dir = tempDir();
  const git = (...args) => {
    const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout;
  };
  git('init', '-q', '-b', branch);
  mkdirSync(join(dir, 'growth'));
  copyFileSync(LOG_PATH, join(dir, 'growth', 'log.jsonl'));
  writeFileSync(join(dir, 'other.txt'), 'unrelated change\n');
  return { dir, git };
}
const runPush = (dir, ...args) => {
  const r = spawnSync(process.execPath, [PUSH_CLI, '--repo', dir, ...args], { encoding: 'utf8' });
  return { status: r.status, out: r.stdout, err: r.stderr };
};

test('push-log.mjs --dry-run prints the commit and push for the log only, and changes nothing', () => {
  const { dir, git } = tempRepo('main');
  try {
    const before = git('status', '--porcelain', '--untracked-files=all');
    const r = runPush(dir, '--dry-run');
    assert.equal(r.status, 0, r.err);
    const n = readFileSync(LOG_PATH, 'utf8').split('\n').filter(Boolean).length;
    assert.match(r.out, /Dry run/);
    assert.ok(r.out.includes(`git commit --only growth/log.jsonl -m "growth log: ${n} new entries"`), r.out);
    assert.ok(r.out.includes('git push origin HEAD'), r.out);
    assert.doesNotMatch(r.out, /other\.txt|add -A|--no-verify|--force|rebase|stash|pull/);
    assert.equal(git('status', '--porcelain', '--untracked-files=all'), before);
    assert.match(before, /\?\? growth\/log\.jsonl/); // still untracked: nothing was added or committed
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('push-log.mjs refuses to run off the main branch', () => {
  const { dir } = tempRepo('some-feature');
  try {
    const r = runPush(dir, '--dry-run');
    assert.equal(r.status, 1);
    assert.match(r.err, /only pushed from "main"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('push-log.mjs exits quietly when the log has no changes', () => {
  const { dir } = tempRepo('main');
  try {
    rmSync(join(dir, 'growth', 'log.jsonl'));
    const r = runPush(dir, '--dry-run');
    assert.equal(r.status, 0);
    assert.equal(r.out + r.err, '');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('push-log.mjs rejects unknown options', () => {
  const r = runPush(tmpdir(), '--force');
  assert.equal(r.status, 1);
  assert.match(r.err, /Unknown option/);
});

// ---------- ideas borrowed from competitors ----------

test('borrowed ideas start open, take a decision, and warn on bad input', () => {
  const items = { layers: [{ name: 'Measure', priority: 'High' }], items: [{ id: 'a', name: 'A', layer: 'Measure', cycle: 'monthly', issue: null }], deps: [] };
  const ev = (o) => ({ ts: '2026-11-30T12:00:00+05:30', by: 'user', ...o });
  const s = computeState(items, [
    ev({ type: 'borrow', id: 'b1', from: 'example.com', idea: 'Glossary pages', item: 'a' }),
    ev({ type: 'borrow', id: 'b2', from: 'example.com', idea: 'List pages', item: null }),
    ev({ type: 'borrow', id: 'b3', from: 'other.com', idea: 'How-to pages', item: 'nope' }),
    ev({ type: 'borrow_decided', id: 'b1', decision: 'issue', ref: '#9' }),
    ev({ type: 'borrow_decided', id: 'b2', decision: 'maybe' }),
    ev({ type: 'borrow_decided', id: 'zz', decision: 'declined' }),
  ], '2026-11-30');
  assert.deepEqual(s.borrows.map(b => `${b.id}:${b.status}`), ['b3:open', 'b2:open', 'b1:issue']);
  assert.equal(s.borrows.find(b => b.id === 'b1').ref, '#9');
  assert.equal(s.borrows.find(b => b.id === 'b1').itemName, 'A');
  assert.equal(s.borrows.find(b => b.id === 'b3').item, null);
  assert.equal(s.warnings.length, 3);
});

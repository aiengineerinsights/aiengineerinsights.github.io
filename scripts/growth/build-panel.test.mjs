import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import { renderPanel, safeJson, parseArgs, PLACEHOLDER, TEMPLATE_PATH, DEFAULT_OUT } from './build-panel.mjs';

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

// A hand-written state in the shape the spec gives for computeState().
function sampleState() {
  const emailCapture = {
    id: 'email-capture', name: 'Email capture', layer: 'Conversion', priority: 'Medium',
    cycle: 'quarterly', color: 'green', label: 'On track', lastWorked: '2026-11-28', daysSince: 2,
    issue: 20, note: 'Sign-up strip live', parkedUntil: null,
    openChecks: [{ id: 'c1', what: 'Sign-up clicks against the baseline', due: '2026-12-12', overdue: false }],
  };
  const aiVisibility = {
    id: 'ai-visibility', name: 'AI visibility', layer: 'Measure', priority: 'High',
    cycle: 'monthly', color: 'red', label: 'Needs attention', lastWorked: null, daysSince: null,
    issue: 29, note: 'Never measured', parkedUntil: null, openChecks: [],
  };
  return {
    generatedAt: '2026-11-30T18:40:00+05:30',
    today: '2026-11-30',
    counts: { red: 1, amber: 0, green: 1, grey: 0, total: 2, worked: 1, live: 2 },
    layers: [
      { name: 'Measure', priority: 'High', worked: 0, items: [aiVisibility] },
      { name: 'Conversion', priority: 'Medium', worked: 1, items: [emailCapture] },
    ],
    attention: [aiVisibility],
    chains: [{
      layer: 'Conversion', item: 'email-capture', itemName: 'Email capture',
      work: { ts: '2026-11-28T12:00:00+05:30', summary: 'Sign-up strip on nine career pages', ref: 'dc8cafd' },
      check: { id: 'c1', what: 'Sign-up clicks against the baseline', due: '2026-12-12', state: 'due', on: null },
      outcome: null, decision: null, learning: null,
    }],
    learnings: [{
      id: 'l1', item: 'email-capture', itemName: 'Email capture', text: 'Put the sign-up strip above the fold',
      source: 'Capture fix, 28 Nov', target: 'New-post instructions', applied: false, appliedRef: null,
    }],
    deps: [{ from: 'email-capture', rel: 'FEEDS', to: 'ai-visibility' }],
    openDecisions: [{ id: 'author-name', text: 'Which single form of the author name to use', blocks: ['ai-visibility'] }],
    unassigned: [{ ts: '2026-11-30T12:00:00+05:30', summary: 'Tidied a config file', ref: 'abc1234' }],
    warnings: ['Line 4 skipped: not valid JSON'],
  };
}

// Pulls the embedded state back out of a rendered page by running only the
// line that defines it, the way a browser would read it.
function embeddedState(html) {
  const line = html.split('\n').find((l) => l.startsWith('const STATE = '));
  assert.ok(line, 'the page has a line that defines STATE');
  // Stringified inside the sandbox so the result is a plain object in this realm.
  return JSON.parse(vm.runInNewContext(line.replace('const STATE = ', 'JSON.stringify(').replace(/;\s*$/, ')')));
}

test('the template has the placeholder exactly once', () => {
  assert.equal(template.split(PLACEHOLDER).length - 1, 1);
  assert.ok(template.includes('const STATE = /*__STATE__*/null;'));
});

test('renderPanel replaces the placeholder and leaves none behind', () => {
  const html = renderPanel(template, sampleState());
  assert.ok(!html.includes(PLACEHOLDER));
  assert.ok(!html.includes('__STATE__'));
  assert.ok(html.includes('"generatedAt":"2026-11-30T18:40:00+05:30"'));
  assert.equal(html.length > template.length, true);
});

test('the embedded state reads back identical to the input', () => {
  const state = sampleState();
  assert.deepEqual(embeddedState(renderPanel(template, state)), state);
});

test('"</script" inside the data cannot close the script block', () => {
  const state = sampleState();
  state.layers[0].items[0].note = 'x</script><script>window.broken = 1</script>';
  state.unassigned[0].summary = '</SCRIPT ><!-- <img src=x onerror=1>';
  const html = renderPanel(template, state);

  // The only script tags in the output are the two the template already has.
  const count = (text, re) => (text.match(re) || []).length;
  assert.equal(count(html, /<\/script/gi), count(template, /<\/script/gi));
  assert.equal(count(html, /<script/gi), count(template, /<script/gi));
  assert.equal(count(html, /<!--/g), count(template, /<!--/g));

  // No "<" at all survives inside the data line, and the text still reads back unchanged.
  const line = html.split('\n').find((l) => l.startsWith('const STATE = '));
  assert.ok(!line.includes('<'));
  assert.deepEqual(embeddedState(html), state);
});

test('line and paragraph separator characters are escaped', () => {
  const state = sampleState();
  state.learnings[0].text = 'before\u2028middle\u2029after';
  const html = renderPanel(template, state);
  assert.ok(!html.includes('\u2028'));
  assert.ok(!html.includes('\u2029'));
  assert.equal(embeddedState(html).learnings[0].text, 'before\u2028middle\u2029after');
});

test('"$" sequences in the data are kept as written', () => {
  const state = sampleState();
  state.learnings[0].text = "costs $& and $1 and $$ and $' and $`";
  const html = renderPanel(template, state);
  assert.equal(embeddedState(html).learnings[0].text, state.learnings[0].text);
  assert.ok(!html.includes(PLACEHOLDER));
});

test('safeJson output is still valid JSON', () => {
  const value = { a: '</script>', b: '\u2028', c: ['<', '>', '&'] };
  assert.deepEqual(JSON.parse(safeJson(value)), value);
});

test('renderPanel refuses a template without exactly one placeholder, or a missing state', () => {
  assert.throws(() => renderPanel('<script>const STATE = null;</script>', sampleState()), /exactly once/);
  assert.throws(() => renderPanel(`${PLACEHOLDER} ${PLACEHOLDER}`, sampleState()), /exactly once/);
  assert.throws(() => renderPanel(template, null), /state object/);
});

test('the template keeps to the published page rules', () => {
  assert.ok(template.startsWith('<title>'), 'a <title> comes first');
  assert.ok(!/<!doctype|<html[\s>]|<head[\s>]|<body[\s>]/i.test(template), 'no document skeleton tags');
  assert.ok(!/\b(alert|confirm|prompt)\s*\(/.test(template), 'no alert, confirm or prompt');
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(template), 'the page is built with createElement and textContent');
  assert.ok(!/class="mock"|<b>Mock\.<\/b>/.test(template), 'the mock banner is gone');

  const scripts = [...template.matchAll(/<script[^>]*\ssrc="([^"]+)"[^>]*>/g)];
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0][1], 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js');
  assert.ok(scripts[0][0].includes('integrity="sha384-'));

  assert.ok(template.includes('@media (prefers-color-scheme: dark)'));
  assert.ok(template.includes(':root:not([data-theme="light"])'));
  assert.ok(template.includes(':root[data-theme="dark"]'));
});

test('the page script in the template is valid JavaScript', () => {
  const html = renderPanel(template, sampleState());
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.equal(inline.length, 1);
  assert.doesNotThrow(() => new vm.Script(inline[0]));
});

test('parseArgs reads --out and --today and rejects bad input', () => {
  assert.deepEqual(parseArgs([]), { out: DEFAULT_OUT, today: undefined });
  assert.ok(DEFAULT_OUT.endsWith('growth/.out/panel.html'));
  const a = parseArgs(['--today', '2026-11-30', '--out', '/tmp/x/panel.html']);
  assert.equal(a.today, '2026-11-30');
  assert.equal(a.out, '/tmp/x/panel.html');
  assert.throws(() => parseArgs(['--today', '30-11-2026']), /YYYY-MM-DD/);
  assert.throws(() => parseArgs(['--today']), /needs a value/);
  assert.throws(() => parseArgs(['--nope']), /Unknown option/);
});

// Tests for the two Claude Code hook scripts.
// Each test runs the hook from a temporary copy of the repo layout, with a fake log CLI,
// a fake push script and a fake git, so no real log, push or git command ever runs.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

const ITEMS = {
  layers: [{ name: 'Conversion', priority: 'Medium' }, { name: 'Technical', priority: 'Medium' }],
  items: [
    { id: 'email-capture', name: 'Email capture', layer: 'Conversion', cycle: 'monthly', issue: 20 },
    { id: 'crawl-and-index', name: 'Crawl and index', layer: 'Technical', cycle: 'monthly', issue: 38 },
    { id: 'sitemaps', name: 'Sitemaps', layer: 'Technical', cycle: 'monthly', issue: null },
  ],
  deps: [],
};

const FAKE_RECORDER = `
import fs from 'node:fs';
const name = process.env.FAKE_NAME;
fs.appendFileSync(process.env.FAKE_RECORD, JSON.stringify({ tool: name, args: process.argv.slice(2) }) + '\\n');
if (process.env.FAKE_FAIL === name) process.exit(1);
`;

// Answers the three read-only git questions the hook asks, from environment variables.
const FAKE_GIT = `
import fs from 'node:fs';
const args = process.argv.slice(2);
fs.appendFileSync(process.env.FAKE_RECORD, JSON.stringify({ tool: 'git', args }) + '\\n');
if (args[0] === 'log') process.stdout.write((process.env.FAKE_HASH || 'abc1234') + '\\t' + (process.env.FAKE_SUBJECT || 'Update') + '\\n');
else if (args[0] === 'show' || args[0] === 'diff') process.stdout.write((process.env.FAKE_FILES || 'src/pages/Home.tsx') + '\\n');
else process.exit(1);
`;

function makeRepo(t) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'growth-hooks-')));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'scripts', 'growth'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'growth', '.out'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'fakes'));
  fs.mkdirSync(path.join(dir, 'elsewhere'));
  for (const f of ['hook-post-bash.mjs', 'hook-session-start.mjs']) {
    fs.copyFileSync(path.join(HERE, f), path.join(dir, 'scripts', 'growth', f));
  }
  fs.writeFileSync(path.join(dir, 'growth', 'items.json'), JSON.stringify(ITEMS));
  fs.writeFileSync(path.join(dir, 'fakes', 'log.mjs'), `process.env.FAKE_NAME = 'log';${FAKE_RECORDER}`);
  fs.writeFileSync(path.join(dir, 'fakes', 'push.mjs'), `process.env.FAKE_NAME = 'push';${FAKE_RECORDER}`);
  fs.writeFileSync(path.join(dir, 'fakes', 'git.mjs'), FAKE_GIT);
  return dir;
}

function runHook(dir, hook, stdin, env = {}) {
  const record = path.join(dir, 'record.jsonl');
  const r = spawnSync(process.execPath, [path.join(dir, 'scripts', 'growth', hook)], {
    input: stdin,
    encoding: 'utf8',
    timeout: 20000,
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      GROWTH_LOG_CLI: path.join(dir, 'fakes', 'log.mjs'),
      GROWTH_PUSH_CLI: path.join(dir, 'fakes', 'push.mjs'),
      GROWTH_GIT: path.join(dir, 'fakes', 'git.mjs'),
      FAKE_RECORD: record,
      ...env,
    },
  });
  const calls = fs.existsSync(record)
    ? fs.readFileSync(record, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
    : [];
  return {
    status: r.status,
    stdout: r.stdout,
    calls,
    log: calls.filter((c) => c.tool === 'log'),
    push: calls.filter((c) => c.tool === 'push'),
    git: calls.filter((c) => c.tool === 'git'),
  };
}

function bashEvent(dir, command, extra = {}) {
  return JSON.stringify({
    session_id: 's1',
    cwd: dir,
    hook_event_name: 'PostToolUse',
    tool_name: 'Bash',
    tool_input: { command },
    tool_response: { stdout: '', stderr: '', interrupted: false, isImage: false },
    tool_use_id: 'toolu_1',
    ...extra,
  });
}

function context(stdout, eventName) {
  const out = JSON.parse(stdout);
  assert.equal(out.hookSpecificOutput.hookEventName, eventName);
  assert.equal(typeof out.hookSpecificOutput.additionalContext, 'string');
  return out.hookSpecificOutput.additionalContext;
}

function flag(args, name) {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
}

// ---------- hook-post-bash.mjs ----------

test('post-bash: push with a [growth:<item>] tag logs work on that item and pushes the log', (t) => {
  const dir = makeRepo(t);
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push origin main'), {
    FAKE_SUBJECT: 'Add sign-up strip [growth:email-capture]',
    FAKE_HASH: 'dc8cafd',
  });
  assert.equal(r.status, 0);
  assert.equal(r.log.length, 1);
  const args = r.log[0].args;
  assert.equal(args[0], 'work');
  assert.equal(flag(args, '--item'), 'email-capture');
  assert.equal(flag(args, '--summary'), 'Add sign-up strip');
  assert.equal(flag(args, '--ref'), 'dc8cafd');
  assert.equal(flag(args, '--by'), 'hook');
  assert.equal(r.push.length, 1);
  const text = context(r.stdout, 'PostToolUse');
  assert.match(text, /email-capture/);
  assert.equal(r.stdout.trim().split('\n').length, 1);
});

test('post-bash: push with an issue reference maps the issue to its item', (t) => {
  const dir = makeRepo(t);
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push'), {
    FAKE_SUBJECT: 'Fix indexing gaps (#38)',
  });
  assert.equal(r.status, 0);
  assert.equal(flag(r.log[0].args, '--item'), 'crawl-and-index');
});

test('post-bash: an unknown tag falls back to the issue reference, then to no item', (t) => {
  const dir = makeRepo(t);
  const a = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push'), {
    FAKE_SUBJECT: 'Tidy [growth:not-an-item] #20',
  });
  assert.equal(flag(a.log[0].args, '--item'), 'email-capture');

  const dir2 = makeRepo(t);
  const b = runHook(dir2, 'hook-post-bash.mjs', bashEvent(dir2, 'git push'), {
    FAKE_SUBJECT: 'Routine dependency tidy',
  });
  assert.equal(b.status, 0);
  assert.equal(b.log.length, 1);
  assert.equal(b.log[0].args.includes('--item'), false);
  assert.match(context(b.stdout, 'PostToolUse'), /unmatched/);
  assert.equal(b.push.length, 1);
});

test('post-bash: a push whose only change is growth/log.jsonl is ignored', (t) => {
  const dir = makeRepo(t);
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push origin HEAD'), {
    FAKE_FILES: 'growth/log.jsonl',
    FAKE_SUBJECT: 'growth log: 2 new entries',
  });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, '');
  assert.equal(r.log.length, 0);
  assert.equal(r.push.length, 0);
});

test('post-bash: uses the pushed range from the push output when it names one', (t) => {
  const dir = makeRepo(t);
  const r = runHook(
    dir,
    'hook-post-bash.mjs',
    bashEvent(dir, 'git push', {
      tool_response: { stdout: '', stderr: '   1111111..2222222  main -> main\n', interrupted: false },
    }),
    { FAKE_SUBJECT: 'Sitemap update' },
  );
  assert.equal(r.status, 0);
  assert.deepEqual(r.git[0].args, ['diff', '--name-only', '1111111..2222222']);
  assert.equal(r.log.length, 1);
});

test('post-bash: the log tools themselves are ignored', (t) => {
  const dir = makeRepo(t);
  for (const command of [
    'node scripts/growth/push-log.mjs',
    'node scripts/growth/log.mjs work --item sitemaps --summary "git push done" --push',
  ]) {
    const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, command));
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
    assert.equal(r.calls.length, 0);
  }
});

test('post-bash: gh issue close maps the issue number to its item', (t) => {
  const dir = makeRepo(t);
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'gh issue close 38 -c "done"'));
  assert.equal(r.status, 0);
  assert.equal(r.log.length, 1);
  assert.equal(flag(r.log[0].args, '--item'), 'crawl-and-index');
  assert.equal(flag(r.log[0].args, '--ref'), '#38');
  assert.equal(r.git.length, 0);
  assert.equal(r.push.length, 1);
  assert.match(context(r.stdout, 'PostToolUse'), /#38/);
});

test('post-bash: gh issue close for an issue with no item logs with no item', (t) => {
  const dir = makeRepo(t);
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'gh issue close 999'));
  assert.equal(r.log.length, 1);
  assert.equal(r.log[0].args.includes('--item'), false);
});

test('post-bash: gh issue close naming this repo with -R counts from another folder; another repo does not', (t) => {
  const dir = makeRepo(t);
  const other = path.join(dir, '..');
  const a = runHook(
    dir,
    'hook-post-bash.mjs',
    bashEvent(other, 'gh issue close 20 -R aiengineerinsights/aiengineerinsights.github.io'),
  );
  assert.equal(a.log.length, 1);
  assert.equal(flag(a.log[0].args, '--item'), 'email-capture');

  const dir2 = makeRepo(t);
  const b = runHook(dir2, 'hook-post-bash.mjs', bashEvent(dir2, 'gh issue close 20 -R someone/else'));
  assert.equal(b.status, 0);
  assert.equal(b.calls.length, 0);
  assert.equal(b.stdout, '');
});

test('post-bash: does nothing when the working directory is not this repo', (t) => {
  const dir = makeRepo(t);
  const outside = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'growth-outside-')));
  t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
  for (const command of ['git push origin main', 'gh issue close 38']) {
    const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(outside, command));
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
    assert.equal(r.calls.length, 0);
  }
});

test('post-bash: a push that changes into this repo first is logged', (t) => {
  const dir = makeRepo(t);
  const outside = os.tmpdir();
  for (const command of [`cd "${dir}" && git push origin main`, `git -C ${dir} push`]) {
    const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(outside, command));
    assert.equal(r.status, 0);
    assert.ok(r.log.length >= 1, command);
  }
  const away = runHook(makeRepo(t), 'hook-post-bash.mjs', bashEvent(dir, `cd ${outside} && git push`));
  assert.equal(away.calls.length, 0);
});

test('post-bash: failed, interrupted, dry-run and no-op pushes are ignored', (t) => {
  const dir = makeRepo(t);
  const cases = [
    bashEvent(dir, 'git push', { hook_event_name: 'PostToolUseFailure', error: 'Exit code 1' }),
    bashEvent(dir, 'git push', { tool_response: { stdout: '', stderr: '', interrupted: true } }),
    bashEvent(dir, 'git push --dry-run'),
    bashEvent(dir, 'git push', { tool_response: { stdout: '', stderr: 'Everything up-to-date\n' } }),
    bashEvent(dir, 'git push || true', {
      tool_response: { stdout: '', stderr: ' ! [rejected]        main -> main (fetch first)\n' },
    }),
    bashEvent(dir, 'git push', { tool_name: 'Read' }),
    bashEvent(dir, 'git commit -m "remember to git push; gh issue close 38 later"'),
    bashEvent(dir, 'git status && npm run build'),
  ];
  for (const stdin of cases) {
    const r = runHook(dir, 'hook-post-bash.mjs', stdin);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
    assert.equal(r.log.length, 0);
    assert.equal(r.push.length, 0);
  }
});

test('post-bash: bad input never fails', (t) => {
  const dir = makeRepo(t);
  for (const stdin of ['', 'not json', '[]', 'null', '{"hook_event_name":"PostToolUse","tool_name":"Bash"}']) {
    const r = runHook(dir, 'hook-post-bash.mjs', stdin);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
    assert.equal(r.calls.length, 0);
  }
});

test('post-bash: exits 0 and skips the push when the log CLI fails or is missing', (t) => {
  const dir = makeRepo(t);
  const failed = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push'), { FAKE_FAIL: 'log' });
  assert.equal(failed.status, 0);
  assert.equal(failed.push.length, 0);
  assert.match(context(failed.stdout, 'PostToolUse'), /could not record/);

  const dir2 = makeRepo(t);
  const missing = runHook(dir2, 'hook-post-bash.mjs', bashEvent(dir2, 'git push'), {
    GROWTH_LOG_CLI: path.join(dir2, 'fakes', 'nope.mjs'),
  });
  assert.equal(missing.status, 0);
  assert.equal(missing.push.length, 0);
});

test('post-bash: exits 0 and says so when the log push fails', (t) => {
  const dir = makeRepo(t);
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push'), { FAKE_FAIL: 'push' });
  assert.equal(r.status, 0);
  assert.equal(r.log.length, 1);
  assert.match(context(r.stdout, 'PostToolUse'), /not pushed/);
});

test('post-bash: exits 0 without the items file', (t) => {
  const dir = makeRepo(t);
  fs.rmSync(path.join(dir, 'growth', 'items.json'));
  const r = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push'), {
    FAKE_SUBJECT: 'Thing [growth:email-capture]',
  });
  assert.equal(r.status, 0);
  assert.equal(r.log[0].args.includes('--item'), false);
});

// ---------- hook-session-start.mjs ----------

const NOW = '2026-11-30T09:00:00+05:30';

function writeState(dir, state) {
  fs.writeFileSync(path.join(dir, 'growth', '.out', 'state.json'), JSON.stringify(state));
}

function sampleState(generatedAt) {
  const red = (n, daysSince) => ({
    id: `item-${n}`, name: `Item ${n}`, layer: 'Content', priority: 'Critical', color: 'red', daysSince, openChecks: [],
  });
  return {
    generatedAt,
    today: generatedAt.slice(0, 10),
    counts: { red: 7, amber: 3, green: 20, grey: 2, total: 32, worked: 12, live: 30 },
    layers: [
      {
        name: 'Conversion', priority: 'Medium', worked: 2,
        items: [
          { id: 'email-capture', name: 'Email capture', openChecks: [{ id: 'c1', what: 'Sign-up clicks', due: '2026-12-05', overdue: false }] },
          { id: 'scroll-depth', name: 'Scroll depth', openChecks: [{ id: 'c2', what: 'Scroll depth against control', due: '2026-12-12', overdue: false }] },
          { id: 'newsletter', name: 'Newsletter', openChecks: [{ id: 'c3', what: 'Issue 2 drafted', due: '2026-11-28', overdue: true }] },
        ],
      },
    ],
    attention: [red(1, null), red(2, 40), red(3, 35), red(4, 30), red(5, 20), red(6, 10), red(7, 9)],
    warnings: [],
  };
}

const startEvent = JSON.stringify({ session_id: 's1', cwd: '/tmp', hook_event_name: 'SessionStart', source: 'startup' });

test('session-start: a fresh state gives the red count, five top items and checks due within 7 days', (t) => {
  const dir = makeRepo(t);
  writeState(dir, sampleState('2026-11-29T18:00:00+05:30'));
  const r = runHook(dir, 'hook-session-start.mjs', startEvent, { GROWTH_NOW: NOW });
  assert.equal(r.status, 0);
  const text = context(r.stdout, 'SessionStart');
  assert.match(text, /7 red of 32 items/);
  assert.match(text, /Item 1 \(Content, never worked\)/);
  assert.match(text, /Item 5/);
  assert.doesNotMatch(text, /Item 6/);
  assert.match(text, /Email capture: Sign-up clicks \(due 2026-12-05\)/);
  assert.match(text, /Newsletter: Issue 2 drafted \(due 2026-11-28, overdue\)/);
  assert.doesNotMatch(text, /Scroll depth/);
  assert.doesNotMatch(text, /stale/);
  assert.equal(r.calls.length, 0);
});

test('session-start: a state older than 36 hours is reported as stale in one line', (t) => {
  const dir = makeRepo(t);
  writeState(dir, sampleState('2026-11-28T18:00:00+05:30'));
  const r = runHook(dir, 'hook-session-start.mjs', startEvent, { GROWTH_NOW: NOW });
  assert.equal(r.status, 0);
  const text = context(r.stdout, 'SessionStart');
  assert.match(text, /stale/);
  assert.match(text, /node scripts\/growth\/build-panel\.mjs/);
  assert.equal(text.includes('\n'), false);
});

test('session-start: a state just inside 36 hours is still fresh', (t) => {
  const dir = makeRepo(t);
  writeState(dir, sampleState('2026-11-28T22:00:00+05:30'));
  const r = runHook(dir, 'hook-session-start.mjs', startEvent, { GROWTH_NOW: NOW });
  assert.doesNotMatch(context(r.stdout, 'SessionStart'), /stale/);
});

test('session-start: a missing or unreadable state is reported as stale', (t) => {
  const dir = makeRepo(t);
  const missing = runHook(dir, 'hook-session-start.mjs', startEvent, { GROWTH_NOW: NOW });
  assert.equal(missing.status, 0);
  assert.match(context(missing.stdout, 'SessionStart'), /stale.*build-panel\.mjs/);

  fs.writeFileSync(path.join(dir, 'growth', '.out', 'state.json'), '{ not json');
  const broken = runHook(dir, 'hook-session-start.mjs', '', { GROWTH_NOW: NOW });
  assert.equal(broken.status, 0);
  assert.match(context(broken.stdout, 'SessionStart'), /stale/);
});

test('session-start: a state with missing parts never fails', (t) => {
  const dir = makeRepo(t);
  writeState(dir, { generatedAt: '2026-11-30T08:00:00+05:30' });
  const r = runHook(dir, 'hook-session-start.mjs', 'garbage', { GROWTH_NOW: NOW });
  assert.equal(r.status, 0);
  const text = context(r.stdout, 'SessionStart');
  assert.match(text, /0 red/);
  assert.match(text, /No checks due within 7 days/);
});

test('both hooks do nothing when GROWTH_HOOKS=off', (t) => {
  const dir = makeRepo(t);
  writeState(dir, sampleState('2026-11-29T18:00:00+05:30'));
  const a = runHook(dir, 'hook-session-start.mjs', startEvent, { GROWTH_NOW: NOW, GROWTH_HOOKS: 'off' });
  const b = runHook(dir, 'hook-post-bash.mjs', bashEvent(dir, 'git push'), { GROWTH_HOOKS: 'off' });
  for (const r of [a, b]) {
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
    assert.equal(r.calls.length, 0);
  }
});

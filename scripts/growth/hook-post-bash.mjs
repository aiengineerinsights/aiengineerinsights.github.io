#!/usr/bin/env node
// PostToolUse hook for the Bash tool (Claude Code).
//
// After a successful `git push` in this repo (of something other than the growth log)
// or a successful `gh issue close <n>`, it appends one `work` event through the log CLI,
// runs push-log.mjs, and prints one line of context back to the session.
//
// It never throws and always exits 0, so it cannot block a session.
// Registration is described in growth/HOOKS-SETUP.md. This file registers nothing itself.
// Set GROWTH_HOOKS=off in the environment to make it do nothing.
//
// Overrides, used by the tests so that no real log, push or git command runs:
//   GROWTH_LOG_CLI   path of the log CLI        (default scripts/growth/log.mjs)
//   GROWTH_PUSH_CLI  path of the push script    (default scripts/growth/push-log.mjs)
//   GROWTH_GIT       git executable or a .mjs   (default git)

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_SLUG = 'aiengineerinsights/aiengineerinsights.github.io';
const LOG_FILE = 'growth/log.jsonl';
const GIT_TIMEOUT_MS = 3000;
const LOG_TIMEOUT_MS = 5000;
const PUSH_TIMEOUT_MS = 15000;

process.on('uncaughtException', () => process.exit(0));
process.on('unhandledRejection', () => process.exit(0));

function real(p) {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

const ROOT = real(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));

function inRepo(dir) {
  const d = real(dir);
  return d === ROOT || d.startsWith(ROOT + path.sep);
}

// Run a tool. A spec ending in .mjs or .js is run with this Node binary.
function run(spec, args, cwd, timeout) {
  try {
    const isScript = /\.(mjs|js)$/.test(spec);
    const r = spawnSync(isScript ? process.execPath : spec, isScript ? [spec, ...args] : args, {
      cwd,
      timeout,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: r.status === 0, out: String(r.stdout || ''), err: String(r.stderr || '') };
  } catch {
    return { ok: false, out: '', err: '' };
  }
}

function readStdin() {
  try {
    if (process.stdin.isTTY) return '';
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

// Split a shell command into simple commands on ; && || | and newlines, ignoring
// separators inside quotes. Each simple command is returned as a list of words.
function splitCommand(command) {
  const segments = [];
  let words = [];
  let word = '';
  let hasWord = false;
  let quote = null;
  const endWord = () => {
    if (hasWord) words.push(word);
    word = '';
    hasWord = false;
  };
  const endSegment = () => {
    endWord();
    if (words.length) segments.push(words);
    words = [];
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (quote) {
      if (c === quote) quote = null;
      else if (c === '\\' && quote === '"' && i + 1 < command.length) word += command[++i];
      else word += c;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      hasWord = true;
    } else if (c === '\\' && i + 1 < command.length) {
      word += command[++i];
      hasWord = true;
    } else if (c === ';' || c === '\n' || c === '|' || c === '&' || c === '(' || c === ')') {
      endSegment();
    } else if (c === ' ' || c === '\t') {
      endWord();
    } else {
      word += c;
      hasWord = true;
    }
  }
  endSegment();
  return segments;
}

function resolveDir(base, target) {
  let t = target;
  if (t === '~') t = os.homedir();
  else if (t.startsWith('~/')) t = path.join(os.homedir(), t.slice(2));
  return path.resolve(base, t);
}

// Find the pushes and issue closes in a command, with the directory each one ran in.
function findActions(command, startDir) {
  const actions = [];
  let dir = startDir;
  for (const raw of splitCommand(command)) {
    const words = [...raw];
    while (words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[0])) words.shift();
    if (!words.length) continue;
    const [cmd, ...rest] = words;
    if (cmd === 'cd' && rest[0] && rest[0] !== '-') {
      dir = resolveDir(dir, rest[0]);
    } else if (cmd === 'git') {
      let gitDir = dir;
      let i = 0;
      while (i < rest.length && rest[i].startsWith('-')) {
        if (rest[i] === '-C' && rest[i + 1]) gitDir = resolveDir(gitDir, rest[i + 1]);
        i += rest[i] === '-C' || rest[i] === '-c' ? 2 : 1;
      }
      if (rest[i] !== 'push') continue;
      const pushArgs = rest.slice(i + 1);
      if (pushArgs.some((a) => a === '--dry-run' || a === '-n' || a === '--help' || a === '-h')) continue;
      actions.push({ kind: 'push', dir: gitDir });
    } else if (cmd === 'gh' && rest[0] === 'issue' && rest[1] === 'close') {
      const args = rest.slice(2);
      let repo = null;
      let number = null;
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if ((a === '-R' || a === '--repo') && args[i + 1]) repo = args[++i];
        else if (a.startsWith('--repo=')) repo = a.slice('--repo='.length);
        else if (a === '-c' || a === '--comment' || a === '-r' || a === '--reason') i++;
        else if (number === null && /^#?\d+$/.test(a)) number = Number(a.replace('#', ''));
        else if (number === null) {
          const m = a.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/issues\/(\d+)/);
          if (m) {
            repo = repo || m[1];
            number = Number(m[2]);
          }
        }
      }
      if (number !== null) actions.push({ kind: 'close', dir, repo, number });
    }
  }
  return actions;
}

function loadItems() {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'growth', 'items.json'), 'utf8'));
    return Array.isArray(data.items) ? data.items : [];
  } catch {
    return [];
  }
}

function clip(text, max) {
  const t = String(text).replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max - 1) + '…' : t;
}

function describePush(output, items, git) {
  if (/Everything up-to-date/i.test(output)) return null;
  if (/\[(remote )?rejected\]|error: failed to push|^fatal:/m.test(output)) return null;

  // Which files went up: the pushed range when the output names one, else the last commit.
  const range = output.match(/\b([0-9a-f]{7,40})\.\.\.?([0-9a-f]{7,40})\s+\S+\s+->\s+\S+/);
  const filesRun = range
    ? run(git, ['diff', '--name-only', `${range[1]}..${range[2]}`], ROOT, GIT_TIMEOUT_MS)
    : run(git, ['show', '--name-only', '--format=', 'HEAD'], ROOT, GIT_TIMEOUT_MS);
  const files = filesRun.ok ? filesRun.out.split('\n').map((s) => s.trim()).filter(Boolean) : [];
  if (files.length && files.every((f) => f === LOG_FILE)) return null;

  const head = run(git, ['log', '-1', '--format=%h%x09%s'], ROOT, GIT_TIMEOUT_MS);
  if (!head.ok) return null;
  const tab = head.out.indexOf('\t');
  if (tab < 1) return null;
  const hash = head.out.slice(0, tab).trim();
  const subject = head.out.slice(tab + 1).split('\n')[0].trim();
  if (!hash || !subject) return null;

  let item = null;
  const tag = subject.match(/\[growth:([a-z0-9-]+)\]/i);
  if (tag) {
    const found = items.find((it) => it.id === tag[1].toLowerCase());
    if (found) item = found.id;
  }
  if (!item) {
    for (const m of subject.matchAll(/#(\d+)/g)) {
      const found = items.find((it) => it.issue === Number(m[1]));
      if (found) {
        item = found.id;
        break;
      }
    }
  }
  const summary = clip(subject.replace(/\s*\[growth:[^\]]*\]\s*/gi, ' '), 200) || 'Pushed a commit';
  return { item, summary, ref: hash };
}

function describeClose(action, items) {
  const found = items.find((it) => it.issue === action.number);
  return {
    item: found ? found.id : null,
    summary: found ? `Closed issue #${action.number} (${found.name})` : `Closed issue #${action.number}`,
    ref: `#${action.number}`,
  };
}

function main() {
  if (process.env.GROWTH_HOOKS === 'off') return;
  let input;
  try {
    input = JSON.parse(readStdin());
  } catch {
    return;
  }
  if (!input || typeof input !== 'object') return;
  if (input.hook_event_name !== 'PostToolUse' || input.tool_name !== 'Bash') return;

  const command = input.tool_input && input.tool_input.command;
  if (typeof command !== 'string' || !command.trim()) return;
  // The log tools commit and push the log themselves; never react to them.
  if (/scripts\/growth\/(push-log|log)\.mjs/.test(command)) return;
  if (!/\bgit\b[\s\S]*\bpush\b|\bgh\s+issue\s+close\b/.test(command)) return;

  const response = input.tool_response;
  if (response && typeof response === 'object' && response.interrupted === true) return;
  const output =
    typeof response === 'string'
      ? response
      : response && typeof response === 'object'
        ? `${response.stdout || ''}\n${response.stderr || ''}`
        : '';

  const startDir = typeof input.cwd === 'string' && input.cwd ? input.cwd : process.cwd();
  const actions = findActions(command, startDir).filter((a) => {
    if (a.kind === 'push') return inRepo(a.dir);
    if (a.repo) return a.repo.replace(/^https:\/\/github\.com\//, '').toLowerCase() === REPO_SLUG;
    return inRepo(a.dir);
  });
  if (!actions.length) return;

  const git = process.env.GROWTH_GIT || 'git';
  const logCli = process.env.GROWTH_LOG_CLI || path.join(ROOT, 'scripts', 'growth', 'log.mjs');
  const pushCli = process.env.GROWTH_PUSH_CLI || path.join(ROOT, 'scripts', 'growth', 'push-log.mjs');
  const items = loadItems();

  const logged = [];
  const failed = [];
  let pushSeen = false;
  for (const action of actions.slice(0, 3)) {
    if (action.kind === 'push') {
      if (pushSeen) continue;
      pushSeen = true;
    }
    const event = action.kind === 'push' ? describePush(output, items, git) : describeClose(action, items);
    if (!event) continue;
    const args = ['work'];
    if (event.item) args.push('--item', event.item);
    args.push('--summary', event.summary, '--ref', event.ref, '--by', 'hook');
    const r = run(logCli, args, ROOT, LOG_TIMEOUT_MS);
    if (r.ok) logged.push(event);
    else failed.push(event);
  }
  if (!logged.length && !failed.length) return;

  const parts = [];
  if (logged.length) {
    const pushed = run(pushCli, [], ROOT, PUSH_TIMEOUT_MS);
    const what = logged
      .map((e) => `"${e.summary}" (${e.ref}) on ${e.item ? `item ${e.item}` : 'no item yet (unmatched)'}`)
      .join('; ');
    parts.push(`Growth log: recorded work ${what}.`);
    parts.push(
      pushed.ok
        ? 'The log file was pushed.'
        : 'The log file was not pushed; run `node scripts/growth/push-log.mjs` on main to send it.',
    );
  }
  if (failed.length) {
    parts.push(
      `Growth log: could not record ${failed.map((e) => e.ref).join(', ')}; add it with \`node scripts/growth/log.mjs work ...\`.`,
    );
  }

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: parts.join(' ') },
    }) + '\n',
  );
}

try {
  main();
} catch {
  // Never block the session.
}
process.exitCode = 0;

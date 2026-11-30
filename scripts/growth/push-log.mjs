#!/usr/bin/env node
// Commit and push growth/log.jsonl, and nothing else.
//
//   node scripts/growth/push-log.mjs            commit and push the log
//   node scripts/growth/push-log.mjs --dry-run  only print what it would do
//
// What it will never do: add or commit any other path, skip commit checks,
// pull, rebase, force-push or stash. It uses the repo's normal git sign-in.
// If the push is rejected the local commit is left in place for a person to sort out.

import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { REPO_ROOT } from './lib.mjs';

const LOG_REL = 'growth/log.jsonl';
const BRANCH = 'main';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
// --repo is for tests, so they can point at a throwaway repo.
const repoFlag = args.indexOf('--repo');
const repo = repoFlag !== -1 && args[repoFlag + 1] ? args[repoFlag + 1] : REPO_ROOT;
const unknown = args.filter((a, i) => a !== '--dry-run' && a !== '--repo' && i !== repoFlag + 1);
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(' ')}. Use --dry-run or no options.`);
  process.exit(1);
}

function git(gitArgs, { inherit = false } = {}) {
  const r = spawnSync('git', gitArgs, { cwd: repo, encoding: 'utf8', stdio: inherit ? 'inherit' : 'pipe' });
  return { status: r.status ?? 1, out: (r.stdout || '').trimEnd(), err: (r.stderr || '').trim() };
}

// 1. Nothing to do if the log has not changed.
const status = git(['status', '--porcelain', '--untracked-files=all', '--', LOG_REL]);
if (status.status !== 0) {
  console.error(`Could not read git status: ${status.err}`);
  process.exit(1);
}
if (!status.out.trim()) process.exit(0);

// 2. Only ever push from main.
const branch = git(['symbolic-ref', '--short', 'HEAD']);
if (branch.status !== 0 || branch.out !== BRANCH) {
  console.error(`Not pushing the growth log: the current branch is "${branch.out || 'unknown'}", and the log is only pushed from "${BRANCH}". Nothing was committed.`);
  process.exit(1);
}

// 3. Count the new lines for the commit message.
const untracked = status.out.startsWith('??');
let added = 0;
if (untracked) {
  added = readFileSync(join(repo, LOG_REL), 'utf8').split('\n').filter(l => l.trim()).length;
} else {
  const numstat = git(['diff', '--numstat', 'HEAD', '--', LOG_REL]);
  added = Number.parseInt(numstat.out.split(/\s+/)[0], 10) || 0;
}
const message = `growth log: ${added} new ${added === 1 ? 'entry' : 'entries'}`;

const steps = [
  ...(untracked ? [['add', '--', LOG_REL]] : []), // a new file has to be added once before --only can commit it
  ['commit', '--only', LOG_REL, '-m', message],
  ['push', 'origin', 'HEAD'],
];

if (dryRun) {
  console.log('Dry run. Nothing was committed or pushed. It would run:');
  for (const s of steps) console.log('  git ' + s.map(a => (/\s/.test(a) ? JSON.stringify(a) : a)).join(' '));
  process.exit(0);
}

for (const s of steps) {
  const r = git(s, { inherit: true });
  if (r.status === 0) continue;
  if (s[0] === 'push') {
    console.error(`The push was not accepted. The commit "${message}" is saved locally and nothing else was changed. Bring the branch up to date by hand, then push again.`);
  } else {
    console.error(`"git ${s[0]}" failed, so the growth log was not pushed.`);
  }
  process.exit(1);
}
console.log(`Pushed: ${message}`);

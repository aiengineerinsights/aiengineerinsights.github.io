#!/usr/bin/env node
// SessionStart hook (Claude Code).
//
// Prints a short growth reminder as session context: how many items are red, the top
// red items, and the checks due within 7 days. If growth/.out/state.json is missing or
// more than 36 hours old it prints one line saying the panel is stale.
//
// It never throws and always exits 0, so it cannot block a session.
// Registration is described in growth/HOOKS-SETUP.md. This file registers nothing itself.
// Set GROWTH_HOOKS=off in the environment to make it do nothing.
//
// Override used by the tests: GROWTH_NOW (an ISO date-time used as "now").

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_AGE_HOURS = 36;
const REFRESH = 'node scripts/growth/build-panel.mjs';

process.on('uncaughtException', () => process.exit(0));
process.on('unhandledRejection', () => process.exit(0));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const STATE_PATH = path.join(ROOT, 'growth', '.out', 'state.json');

function emit(text) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text },
    }) + '\n',
  );
}

function now() {
  const forced = process.env.GROWTH_NOW ? Date.parse(process.env.GROWTH_NOW) : NaN;
  return Number.isNaN(forced) ? Date.now() : forced;
}

// YYYY-MM-DD in India time, offset by a number of days.
function istDate(ms, addDays = 0) {
  return new Date(ms + addDays * 86400000 + 5.5 * 3600000).toISOString().slice(0, 10);
}

function stale(reason) {
  emit(`Growth panel is stale (${reason}). Refresh it by running \`${REFRESH}\` in ${ROOT}.`);
}

function main() {
  if (process.env.GROWTH_HOOKS === 'off') return;
  // Drain stdin if the hook JSON was piped in; the content is not needed.
  try {
    if (!process.stdin.isTTY) fs.readFileSync(0, 'utf8');
  } catch {
    // no stdin
  }

  let stat;
  try {
    stat = fs.statSync(STATE_PATH);
  } catch {
    return stale('no state file yet');
  }

  let state;
  try {
    state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return stale('the state file could not be read');
  }
  if (!state || typeof state !== 'object') return stale('the state file could not be read');

  const t = now();
  const generated = Date.parse(state.generatedAt);
  const builtAt = Number.isNaN(generated) ? stat.mtimeMs : generated;
  const ageHours = (t - builtAt) / 3600000;
  if (ageHours > MAX_AGE_HOURS) return stale(`last built ${Math.round(ageHours)} hours ago`);

  const counts = state.counts && typeof state.counts === 'object' ? state.counts : {};
  const attention = Array.isArray(state.attention) ? state.attention : [];
  const red = Number.isFinite(counts.red) ? counts.red : attention.length;
  const total = Number.isFinite(counts.total) ? counts.total : null;

  const top = attention
    .slice(0, 5)
    .map((it) => {
      const name = String((it && (it.name || it.id)) || 'unnamed item');
      const since =
        it && Number.isFinite(it.daysSince) ? `last worked ${it.daysSince} days ago` : 'never worked';
      return `${name} (${it && it.layer ? `${it.layer}, ` : ''}${since})`;
    });

  const limit = istDate(t, 7);
  const today = istDate(t);
  const due = [];
  for (const layer of Array.isArray(state.layers) ? state.layers : []) {
    for (const item of Array.isArray(layer && layer.items) ? layer.items : []) {
      for (const check of Array.isArray(item && item.openChecks) ? item.openChecks : []) {
        if (!check || typeof check.due !== 'string' || check.due > limit) continue;
        due.push({
          due: check.due,
          text: `${item.name || item.id}: ${check.what || 'check'} (due ${check.due}${check.due < today ? ', overdue' : ''})`,
        });
      }
    }
  }
  due.sort((a, b) => a.due.localeCompare(b.due));

  const lines = [
    `Growth panel (built ${state.today || istDate(builtAt)}): ${red} red${total !== null ? ` of ${total} items` : ''}.`,
    top.length ? `Top red: ${top.join('; ')}.` : 'No red items.',
    due.length
      ? `Checks due within 7 days: ${due.slice(0, 8).map((d) => d.text).join('; ')}${due.length > 8 ? `; and ${due.length - 8} more` : ''}.`
      : 'No checks due within 7 days.',
    `Run /growth-status for the full picture.`,
  ];
  emit(lines.join('\n'));
}

try {
  main();
} catch {
  // Never block the session.
}
process.exitCode = 0;

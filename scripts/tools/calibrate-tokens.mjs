// Measures how each provider's real token count compares with OpenAI's open
// o200k_base tokenizer, so the token counter page can replace its documented
// characters-per-token estimates with measured ratios and a measured error.
//
//   npm run build
//   ANTHROPIC_API_KEY=... GEMINI_API_KEY=... OPENAI_API_KEY=... node scripts/tools/calibrate-tokens.mjs
//
// Any provider whose key is missing is skipped and keeps its documented
// estimate. Only token-counting endpoints are called; no text is generated.
// The samples are pieces of this repo's own public files. The result is
// written to src/data/tokenRatios.json; rebuild the site to use it.
//
//   --dry-run      use made-up provider counts to test the script (never writes
//                  to src/ unless --out is given)
//   --out <file>   write somewhere else
//   --limit <n>    samples per kind of text (default 60)
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { countTokens } from 'gpt-tokenizer/encoding/o200k_base'
import { loadDocuments, chunk, root } from './samples.mjs'

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const value = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback)
const dryRun = flag('--dry-run')
const limit = Number(value('--limit', '60'))
const outFile = value('--out', dryRun ? null : join(root, 'src', 'data', 'tokenRatios.json'))

const o200k = (text) => countTokens(text, { disallowedSpecial: new Set() })

// One representative model per tokenizer family.
const MODELS = {
  'claude-new': 'claude-sonnet-5-5',
  'claude-prev': 'claude-sonnet-4-6',
  gemini: 'gemini-4-hydrogen',
  gpt6: 'gpt-6.2-sol',
}

async function anthropicCounter(model) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  const client = new Anthropic()
  return async (text) => (await client.messages.countTokens({ model, messages: [{ role: 'user', content: text }] })).input_tokens
}

async function postJson(url, headers, body) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) })
    if (res.ok) return res.json()
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt))
      continue
    }
    throw new Error(`${url} returned ${res.status}: ${(await res.text()).slice(0, 200)}`)
  }
}

const geminiCounter = (model, key) => async (text) =>
  (await postJson(`https://generativelanguage.googleapis.com/v1beta/models/${model}:countTokens`, { 'x-goog-api-key': key }, { contents: [{ parts: [{ text }] }] }))
    .totalTokens

const openaiCounter = (model, key) => async (text) =>
  (await postJson('https://api.openai.com/v1/responses/input_tokens', { authorization: `Bearer ${key}` }, { model, input: text })).input_tokens

// Made-up counts for --dry-run, shaped like the documented estimates.
const fake = {
  'claude-new': (t) => Math.ceil((t.length / 3.5) * 1.3),
  'claude-prev': (t) => Math.ceil(t.length / 3.5),
  gemini: (t) => Math.ceil(t.length / 4),
  gpt6: (t) => o200k(t),
}

async function counterFor(family) {
  if (dryRun) return async (t) => fake[family](t) + 7 // 7 stands in for message overhead
  const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (family.startsWith('claude')) return process.env.ANTHROPIC_API_KEY ? anthropicCounter(MODELS[family]) : null
  if (family === 'gemini') return geminiKey ? geminiCounter(MODELS[family], geminiKey) : null
  if (family === 'gpt6') return process.env.OPENAI_API_KEY ? openaiCounter(MODELS[family], process.env.OPENAI_API_KEY) : null
  return null
}

async function mapLimit(items, n, fn) {
  const out = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await fn(items[i], i)
      }
    })
  )
  return out
}

const percentile = (values, p) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)]
}

const docs = loadDocuments()
const samples = {
  prose: chunk(docs.prose, 1500, limit),
  code: chunk(docs.code, 1500, limit),
  json: docs.json.map((d) => ({ name: d.name, text: d.text.slice(0, 6000) })).slice(0, limit),
}
const total = Object.values(samples).reduce((n, list) => n + list.length, 0)
console.log(`Samples: ${samples.prose.length} prose, ${samples.code.length} code, ${samples.json.length} JSON`)

const result = { calibrated: false, date: new Date().toISOString().slice(0, 10), samples: total, models: {}, families: {} }

for (const family of Object.keys(MODELS)) {
  const count = await counterFor(family)
  if (!count) {
    console.log(`${family}: no API key, skipped`)
    continue
  }
  // A request carries a few tokens besides the text; measure and remove them.
  const overhead = (await count('a')) - 1
  const fam = {}
  let allIdentical = true
  for (const [kind, list] of Object.entries(samples)) {
    const rows = await mapLimit(list, 4, async (s) => ({ base: o200k(s.text), actual: (await count(s.text)) - overhead }))
    // Fit on every other sample, check on the rest.
    const fit = rows.filter((_r, i) => i % 2 === 0)
    const held = rows.filter((_r, i) => i % 2 === 1)
    const ratio = fit.reduce((n, r) => n + r.actual, 0) / fit.reduce((n, r) => n + r.base, 0)
    const errors = held.map((r) => (Math.abs(r.base * ratio - r.actual) / r.actual) * 100)
    if (rows.some((r) => r.base !== r.actual)) allIdentical = false
    fam[kind] = { ratio: Number(ratio.toFixed(4)), p90: Number(percentile(errors, 0.9).toFixed(1)), fitted: fit.length, checked: held.length }
    console.log(`${family} ${kind}: ratio to o200k ${fam[kind].ratio}, 90% of ${held.length} held-out samples within ${fam[kind].p90}%`)
  }
  // The GPT-6 family counts as exact only if every sample matched o200k_base.
  if (family === 'gpt6' && allIdentical) fam.identical = true
  result.families[family] = fam
  result.models[family] = MODELS[family]
  result.calibrated = true
}

if (!result.calibrated) {
  console.log('Nothing measured. Set ANTHROPIC_API_KEY, GEMINI_API_KEY and/or OPENAI_API_KEY and run again.')
} else if (outFile) {
  writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n')
  console.log(`Wrote ${outFile}`)
} else {
  console.log('Dry run: nothing written. Pass --out <file> to keep the result.')
}

// Measures tokens per 1,000 words and characters per token with OpenAI's
// o200k_base tokenizer on this repo's own files. The figures on the token
// counter page come from this script; re-run it to refresh them:
//   npm run build && node scripts/tools/measure-tokens.mjs
import { countTokens } from 'gpt-tokenizer/encoding/o200k_base'
import { loadDocuments } from './samples.mjs'
import { SAMPLE_PROMPT, SAMPLE_PROMPT_O200K } from '../../src/data/tokenSamples.ts'

const count = (text) => countTokens(text, { disallowedSpecial: new Set() })

if (count('hello world') !== 2) throw new Error('tokenizer self-check failed')
if (count(SAMPLE_PROMPT) !== SAMPLE_PROMPT_O200K) {
  throw new Error(`SAMPLE_PROMPT_O200K in src/data/tokenSamples.ts should be ${count(SAMPLE_PROMPT)}`)
}

const docs = loadDocuments()
const groups = {
  'English prose (visible text of published posts)': docs.prose,
  'Code (TypeScript and React page sources)': docs.code,
  'JSON, pretty-printed (config files and growth log records)': docs.json,
  'JSON, minified (same data)': docs.json
    .map((d) => {
      try {
        return { ...d, text: JSON.stringify(JSON.parse(d.text)) }
      } catch {
        return null
      }
    })
    .filter(Boolean),
}

for (const [name, list] of Object.entries(groups)) {
  let chars = 0
  let words = 0
  let tokens = 0
  for (const d of list) {
    chars += d.text.length
    words += (d.text.match(/\S+/g) || []).length
    tokens += count(d.text)
  }
  console.log(
    `${name}\n  documents ${list.length}, words ${words}, characters ${chars}, tokens ${tokens}\n` +
      `  tokens per 1,000 words: ${Math.round((tokens / words) * 1000)}\n` +
      `  characters per token: ${(chars / tokens).toFixed(2)}\n` +
      `  words per 1,000,000 tokens: ${Math.round((words / tokens) * 1e6)}`
  )
}

// Pretty-printed against minified, on exactly the same documents.
const pretty = groups['JSON, minified (same data)'].map((d) => JSON.stringify(JSON.parse(d.text), null, 2))
const prettyTokens = pretty.reduce((n, t) => n + count(t), 0)
const miniTokens = groups['JSON, minified (same data)'].reduce((n, d) => n + count(d.text), 0)
console.log(
  `Minified JSON against the same ${pretty.length} documents pretty-printed: ${prettyTokens} -> ${miniTokens} tokens, ` +
    `${Math.round((1 - miniTokens / prettyTokens) * 100)}% fewer`
)

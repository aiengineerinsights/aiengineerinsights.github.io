// Text samples taken from this repo's own files, shared by the token
// measurement and calibration scripts. Run `npm run build` first: the prose
// sample is the visible text of the published posts in dist/.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel) => readFileSync(join(root, rel), 'utf8')

function articleText(html) {
  const article = html.match(/<article[\s\S]*<\/article>/)
  if (!article) return null
  return article[0]
    .replace(/<(script|style|svg|pre)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/** Whole documents, grouped by kind: { prose: [{name, text}], code: [...], json: [...] }. */
export function loadDocuments() {
  const blog = join(root, 'dist', 'blog')
  if (!existsSync(blog)) throw new Error('dist/blog not found. Run `npm run build` first.')
  const prose = readdirSync(blog)
    .filter((d) => existsSync(join(blog, d, 'index.html')))
    .map((d) => ({ name: `dist/blog/${d}`, text: articleText(read(join('dist', 'blog', d, 'index.html'))) }))
    .filter((d) => d.text)

  const code = readdirSync(join(root, 'src', 'pages'))
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => ({ name: `src/pages/${f}`, text: read(join('src', 'pages', f)) }))

  // JSON: the repo's tracked JSON files, plus the growth log's records in
  // batches of 20, all pretty-printed the way JSON is usually pasted.
  const json = ['package.json', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', 'components.json', 'growth/items.json']
    .filter((f) => existsSync(join(root, f)))
    .map((f) => {
      let text = read(f)
      try {
        text = JSON.stringify(JSON.parse(text), null, 2)
      } catch {
        // tsconfig files may carry comments; keep them as written.
      }
      return { name: f, text }
    })
  const records = read('growth/log.jsonl')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l))
  for (let i = 0; i < records.length; i += 20) {
    json.push({ name: `growth/log.jsonl records ${i + 1}-${Math.min(i + 20, records.length)}`, text: JSON.stringify(records.slice(i, i + 20), null, 2) })
  }
  return { prose, code, json }
}

/** Cuts documents into pieces of about `size` characters on line or sentence ends. */
export function chunk(docs, size, limit) {
  const out = []
  for (const d of docs) {
    const parts = d.text.match(new RegExp(`[\\s\\S]{1,${size}}(?:\\n|\\. |$)`, 'g')) || [d.text]
    // One piece from the middle of each document keeps the set varied.
    const pick = parts[Math.floor(parts.length / 2)].trim()
    if (pick.length > 200) out.push({ name: d.name, text: pick })
  }
  return out.slice(0, limit)
}

// IndexNow submission — tells participating search engines (Bing, Yandex,
// Seznam, Naver, etc.) which pages changed in this deploy, instead of waiting
// for a crawl. One ping reaches all engines in the IndexNow network.
//
// Only changed URLs are submitted. The deploy workflow runs this in two steps:
//
//   node scripts/indexnow.mjs prepare   (build job, after `npm run build`)
//     Hashes the built HTML of every sitemap URL, compares it with the
//     manifest the live site published on its previous deploy, writes the new
//     manifest into dist/ and hands the list of changed URLs to the next job.
//
//   node scripts/indexnow.mjs submit    (after the deploy is live)
//     Submits that list in one bulk POST. The engines fetch the URLs to
//     confirm, so they must already resolve.
//
//   node scripts/indexnow.mjs submit --all
//     Manual: submits every URL in public/sitemap.xml.
//
// The key file (public/<key>.txt) proves ownership of the host.
import { createHash } from 'crypto'
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'

const HOST = 'aiengineerinsights.com'
const ORIGIN = `https://${HOST}`
const KEY = 'e5fd188f8601e92a351d2941f676a4f9'
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const MANIFEST = 'indexnow-manifest.json'

function sitemapUrls() {
  const sitemap = readFileSync(join('public', 'sitemap.xml'), 'utf8')
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  if (urls.length === 0) {
    console.error('IndexNow: no URLs found in public/sitemap.xml')
    process.exit(1)
  }
  return urls
}

// Every page links the same script and stylesheet bundles, and their file
// names carry a content hash (/assets/index.H2yphdEe.js). Editing one post
// renames the bundle on all pages, so the hash is removed before comparing;
// otherwise every deploy would mark every page as changed.
function normalise(html) {
  return html.replace(/(\/assets\/[^"'\s>]*?)\.[A-Za-z0-9_-]{8}\.(js|css)/g, '$1.$2')
}

function pageHash(url) {
  const path = new URL(url).pathname
  const file = path.endsWith('/') ? join('dist', path, 'index.html') : join('dist', path)
  if (!existsSync(file)) {
    console.error(`IndexNow: ${url} is in the sitemap but ${file} was not built`)
    process.exit(1)
  }
  return createHash('sha256').update(normalise(readFileSync(file, 'utf8'))).digest('hex')
}

// The manifest of the deploy that is live now. null means there is nothing to
// compare with (first run, or the site could not be reached).
async function liveManifest() {
  try {
    const res = await fetch(`${ORIGIN}/${MANIFEST}`, { cache: 'no-store' })
    if (!res.ok) return null
    const data = await res.json()
    return data && typeof data.pages === 'object' ? data.pages : null
  } catch {
    return null
  }
}

async function prepare() {
  const pages = Object.fromEntries(sitemapUrls().map((url) => [url, pageHash(url)]))
  writeFileSync(join('dist', MANIFEST), JSON.stringify({ pages }, null, 1) + '\n')

  const previous = await liveManifest()
  let changed
  if (previous === null) {
    changed = Object.keys(pages)
    console.log(`IndexNow: no manifest on the live site, so all ${changed.length} URLs count as changed`)
  } else {
    const edited = Object.keys(pages).filter((url) => previous[url] !== pages[url])
    // A removed page is submitted too, so engines see it is gone.
    const removed = Object.keys(previous).filter((url) => !(url in pages))
    changed = [...edited, ...removed]
    console.log(`IndexNow: ${edited.length} new or edited, ${removed.length} removed, of ${Object.keys(pages).length} URLs`)
  }
  for (const url of changed) console.log(`  ${url}`)

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `urls=${JSON.stringify(changed)}\n`)
  }
}

async function submit() {
  let urlList
  if (process.argv.includes('--all')) {
    urlList = sitemapUrls()
  } else {
    if (!process.env.INDEXNOW_URLS) {
      console.error('IndexNow: INDEXNOW_URLS is not set. Run "prepare" first, or pass --all to submit every URL.')
      process.exit(1)
    }
    urlList = JSON.parse(process.env.INDEXNOW_URLS)
  }

  if (urlList.length === 0) {
    console.log('IndexNow: no page changed in this deploy, nothing submitted')
    return
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
  })

  // IndexNow returns 200 (accepted) or 202 (accepted, pending). 4xx means the
  // key or host failed validation.
  console.log(`IndexNow: submitted ${urlList.length} URLs → HTTP ${res.status}`)
  for (const url of urlList) console.log(`  ${url}`)
  if (res.status >= 400) {
    const text = await res.text().catch(() => '')
    console.error(`IndexNow: submission failed — ${text}`)
    process.exit(1)
  }
}

const mode = process.argv[2]
if (mode === 'prepare') await prepare()
else if (mode === 'submit') await submit()
else {
  console.error('Usage: node scripts/indexnow.mjs prepare | submit [--all]')
  process.exit(1)
}

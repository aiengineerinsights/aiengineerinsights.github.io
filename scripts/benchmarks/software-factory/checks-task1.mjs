// Hidden acceptance checks for the "shareable filters" task. The agents never saw this file.
// usage: node accept.mjs <dist dir>
import { chromium } from 'playwright-core'
import http from 'http'
import { readFileSync, existsSync, statSync } from 'fs'
import { join, extname } from 'path'

const dist = process.argv[2]
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' }
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let f = join(dist, p)
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html')
  if (!existsSync(f)) { res.writeHead(404); return res.end(readFileSync(join(dist, '404.html'))) }
  res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f))
}).listen(0)
const base = `http://127.0.0.1:${server.address().port}`

const browser = await chromium.launch({ executablePath: process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell' })
const results = []
const check = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: String(detail).slice(0, 140) })

async function open(path) {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(base + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  return { page, errors }
}
const search = (page) => page.getByPlaceholder('Search articles...').first()
const cards = async (page) => (await page.locator('article, a[href^="/blog/"]').evaluateAll((els) => new Set(els.map((e) => e.getAttribute('href') || e.querySelector('a[href^="/blog/"]')?.getAttribute('href')).filter(Boolean)).size))
const hydrationErr = (errs) => errs.filter((e) => /hydrat|did not match|Minified React error #(418|423|425)/i.test(e))

try {
  // 1. plain page still works, no hydration error
  let { page, errors } = await open('/blogs/')
  const total = await cards(page)
  check('1 plain /blogs/ renders posts', total > 20, `${total} post links`)
  check('2 no hydration error on plain page', hydrationErr(errors).length === 0, hydrationErr(errors)[0] || '')
  check('3 default state has clean URL', new URL(page.url()).search === '', page.url())

  // 4. typing updates the URL
  await search(page).fill('guardrails')
  await page.waitForTimeout(900)
  const afterType = new URL(page.url())
  check('4 typing updates ?q=', afterType.searchParams.get('q') === 'guardrails', afterType.search)
  const filtered = await cards(page)
  check('5 list is filtered after typing', filtered > 0 && filtered < total, `${filtered} of ${total}`)

  // 6. category click updates URL
  await search(page).fill('')
  await page.waitForTimeout(900)
  check('6 clearing search removes q', !new URL(page.url()).searchParams.has('q'), page.url())
  const catButton = page.getByText('AI Agents', { exact: true }).first()
  await catButton.click()
  await page.waitForTimeout(900)
  const afterCat = new URL(page.url())
  check('7 category click updates ?category=', /ai.agents/i.test(afterCat.searchParams.get('category') || ''), afterCat.search)
  const catCount = await cards(page)

  // 8. Back restores the earlier state
  await page.goBack(); await page.waitForTimeout(900)
  const backUrl = new URL(page.url())
  const backCount = await cards(page)
  check('8 Back leaves the category URL', !backUrl.searchParams.has('category') || backUrl.pathname !== '/blogs/', backUrl.pathname + backUrl.search)
  check('9 Back restores the list on screen', backUrl.pathname !== '/blogs/' || backCount !== catCount || backUrl.searchParams.has('category'), `${backCount} shown, category view had ${catCount}`)
  await page.close()

  // 10. deep link restores search
  ;({ page, errors } = await open('/blogs/?q=guardrails'))
  check('10 deep link fills the search box', (await search(page).inputValue()) === 'guardrails', await search(page).inputValue())
  const deep = await cards(page)
  check('11 deep link filters the list', deep > 0 && deep < total, `${deep} of ${total}`)
  check('12 no hydration error on deep link', hydrationErr(errors).length === 0, hydrationErr(errors)[0] || '')
  await page.close()

  // 13. deep link category
  ;({ page, errors } = await open(afterCat.pathname + afterCat.search))
  const deepCat = await cards(page)
  check('13 category deep link filters the list', deepCat > 0 && deepCat < total, `${deepCat} of ${total}`)
  await page.close()

  // 14. hostile input does not break the page
  ;({ page, errors } = await open('/blogs/?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&category=Nope'))
  const bodyText = await page.locator('body').innerText()
  check('14 unknown category and odd q do not crash', bodyText.length > 200 && errors.filter((e) => /TypeError|ReferenceError/.test(e)).length === 0, errors[0] || 'ok')
  await page.close()
} catch (e) {
  check('RUN ABORTED', false, e.message)
}
await browser.close(); server.close()
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`)
console.log(`${results.filter((r) => r.pass).length}/${results.length} passed`)

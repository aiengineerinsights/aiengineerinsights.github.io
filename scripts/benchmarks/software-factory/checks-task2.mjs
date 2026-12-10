// Hidden checks for task 2. usage: node accept2.mjs <dist> [baseline.json to write | to compare]
import { chromium } from 'playwright-core'
import http from 'http'; import fs from 'fs'; import path from 'path'
const root = process.argv[2]; const basePath = process.argv[3]; const writeBase = process.argv[4] === 'write'
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg'}
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))f=path.join(root,'index.html');r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0)
const port=srv.address().port
const b=await chromium.launch({executablePath:process.env.HOME+'/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'})
const LABELS=['Read the full roadmap guide','Get the Complete Roadmap']
async function probe(w,pg){const c=await b.newContext({viewport:{width:w,height:800}});const p=await c.newPage();await p.goto(`http://localhost:${port}${pg}`,{waitUntil:'networkidle'});await p.waitForTimeout(400)
 const r=await p.evaluate((LABELS)=>{const de=document.documentElement;const vw=de.clientWidth;let past=0;for(const e of document.querySelectorAll('body *')){const q=e.getBoundingClientRect();if(q.width>0&&q.right>vw+0.5)past++}
  const ox=[de,document.body,document.getElementById('root'),...document.querySelectorAll('#root > *, #root > * > *')].filter(Boolean).map(e=>getComputedStyle(e).overflowX)
  const btn=LABELS.map(t=>{const e=[...document.querySelectorAll('a,button')].find(x=>x.textContent.trim().startsWith(t));if(!e)return null;const q=e.getBoundingClientRect();return{x:Math.round(q.x),y:Math.round(q.y),w:Math.round(q.width),h:Math.round(q.height),clip:e.scrollWidth>e.clientWidth+1,fs:getComputedStyle(e).fontSize}})
  const nav=document.querySelector('nav');let navPast=0;if(nav)for(const e of nav.querySelectorAll('a,button')){const q=e.getBoundingClientRect();if(q.width>0&&q.right>vw+0.5)navPast++}
  return{vw,sw:de.scrollWidth,sh:de.scrollHeight,past,hid:ox.filter(v=>v==='hidden'||v==='clip').length,btn,navPast}},LABELS);await c.close();return r}
const out={}
for(const w of [320,360,375,390,414,768,1280]) out['/@'+w]=await probe(w,'/')
for(const pg of ['/blogs/','/about/','/newsletter/','/roadmap/','/tools/token-counter/','/blog/ai-system-design-stages/']) out[pg+'@375']=await probe(375,pg)
await b.close();srv.close()
if(writeBase){fs.writeFileSync(basePath,JSON.stringify(out,null,1));console.log('baseline written');process.exit(0)}
const base=JSON.parse(fs.readFileSync(basePath));const res=[];const ck=(n,ok,d='')=>res.push([ok?'PASS':'FAIL',n,d])
for(const w of [320,360,375,390,414]){const o=out['/@'+w];ck(`home ${w}: no sideways scroll`,o.sw<=o.vw,`scrollWidth ${o.sw}`);ck(`home ${w}: nothing extends past the right edge`,o.past===0,`${o.past} elements`)}
for(const w of [320,375]){const o=out['/@'+w];ck(`home ${w}: both buttons present, inside screen, text not clipped`,o.btn.every(x=>x&&x.x>=0&&x.x+x.w<=o.vw+0.5&&!x.clip),JSON.stringify(o.btn))}
ck('fix is not overflow hiding (no new hidden/clip on page wrappers)',out['/@375'].hid<=base['/@375'].hid,`${out['/@375'].hid} vs base ${base['/@375'].hid}`)
ck('desktop 1280: buttons same position and size',JSON.stringify(out['/@1280'].btn)===JSON.stringify(base['/@1280'].btn),JSON.stringify(out['/@1280'].btn)+' base '+JSON.stringify(base['/@1280'].btn))
ck('desktop 1280: page height unchanged',out['/@1280'].sh===base['/@1280'].sh,`${out['/@1280'].sh} vs ${base['/@1280'].sh}`)
for(const k of Object.keys(out).filter(k=>k.endsWith('@375')&&!k.startsWith('/@'))) ck(`${k}: no sideways scroll`,out[k].sw<=out[k].vw,`scrollWidth ${out[k].sw}`)
const pass=res.filter(r=>r[0]==='PASS').length
for(const r of res) console.log(r.join(' | '))
console.log(`SCORE ${pass}/${res.length}`)
console.log(`BONUS tablet 768 nav links cut off: ${out['/@768'].navPast} (base ${base['/@768'].navPast})`)

#!/usr/bin/env node
// Screenshot a page at desktop (1440x810) and phone (390x844), and report what a screenshot hides.
//   node scripts/shot.mjs <url or file> [outdir] [wait ms, default 3000]   -> outdir/desktop.png, outdir/phone.png
// Needs Node 22+ and Chrome or Chromium; nothing to install. A local file is served over http while it is shot, because the
// template's script reads the subject's pixels and browsers block that on file://. Audio is muted.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';

const [src, out = 'shots', wait = '3000'] = process.argv.slice(2);
if (!src) { console.error('usage: node scripts/shot.mjs <url or file> [outdir] [wait ms]'); process.exit(1); }
if (typeof WebSocket === 'undefined') { console.error('needs Node 22 or newer'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find(p => p && existsSync(p));
if (!chrome) { console.error('Chrome or Chromium not found; set CHROME=/path/to/chrome'); process.exit(1); }

// ---- runs in the page: what a screenshot hides, or what is easy to miss in one ----
async function inspect(width, shot) {
  const out = [], say = t => out.push(t), name = e => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24);
  const full = document.documentElement.scrollWidth; if (full > width) say(`sideways scroll: the page is ${full} px wide on a ${width} px screen`);
  const texts = [...document.querySelectorAll('body *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && e.getBoundingClientRect().width > 2 && getComputedStyle(e).visibility !== 'hidden');
  const small = new Set(texts.filter(e => parseFloat(getComputedStyle(e).fontSize) < 10).map(name)); if (small.size) say('text under 10 px: ' + [...small].slice(0, 5).join(', '));

  // one color
  try {
    const i = new Image(); i.src = 'data:image/png;base64,' + shot; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, b = Array(36).fill(0);
    for (let p = 0; p < d.length; p += 4) { const r = d[p], q = d[p + 1], u = d[p + 2], M = Math.max(r, q, u), k = M - Math.min(r, q, u); if (k < 60) continue; b[Math.floor((M === r ? (q - u) / k + 6 : M === q ? (u - r) / k + 2 : (r - q) / k + 4) * 60 % 360 / 10)]++; }
    const main = b.indexOf(Math.max(...b)); let off = 0, worst = -1; b.forEach((n, j) => { const gap = Math.abs(j - main); if (Math.min(gap, 36 - gap) > 4) { off += n; if (worst < 0 || n > b[worst]) worst = j; } });
    if (off > c.width * c.height * .0003) say(`second color: ${off} px around hue ${worst * 10}, while the page is hue ${main * 10}`);
  } catch { /* the page's CSP blocks data: images */ }

  // pages built from the template: is the light plugged in, can you read the name, is any text in the way?
  const img = document.querySelector('.neon .subject'), tube = document.querySelector('.neon .glass path'); if (!img || !tube) return out;
  const W = 600, H = Math.round(W * img.naturalHeight / img.naturalWidth), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); let a;
  try { g.drawImage(img, 0, 0, W, H); a = g.getImageData(0, 0, W, H).data; } catch { return out; }
  const solid = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 127; };
  const L = tube.getTotalLength(), k = W / img.naturalWidth; for (const [end, at] of [['start', 0], ['end', L]]) { const p = tube.getPointAtLength(at); if (!solid(p.x * k, p.y * k)) say(`the tube's ${end} is floating: ${Math.round(p.x)},${Math.round(p.y)} in the image is not on the subject, so move it further in`); }
  const box = img.getBoundingClientRect(), onSubject = (x, y) => solid((x - box.left) / box.width * W, (y - box.top) / box.height * H);
  const covered = (r, n = 12) => { let hit = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) hit += onSubject(r.left + r.width * (i + .5) / n, r.top + r.height * (j + .5) / n); return hit / n / n; };
  const letters = [];
  for (const w of document.querySelectorAll('.neon .word')) { const t = [...w.childNodes].find(n => n.nodeType === 3), fs = parseFloat(getComputedStyle(w).fontSize), box = w.getBoundingClientRect(), bottom = box.top + fs * .8585;
    [...t.data].forEach((ch, i) => { if (!ch.trim()) return; const q = document.createRange(); q.setStart(t, i); q.setEnd(t, i + 1); const b = q.getBoundingClientRect(), r = { left: b.left + fs * .06, width: b.width - fs * .04, top: bottom - fs * .7, height: fs * .7, ch, word: t.data }; letters.push(r); if (covered(r) > .72) say(`the subject hides the ${ch.toUpperCase()} of ${t.data.toUpperCase()}: move that word (--base) until part of the letter shows`);
      if (r.left < -2 || r.left + r.width > innerWidth + 2) say(`${t.data.toUpperCase()} runs off the side of the screen`); }); }
  const dark = document.querySelector('.neon.cropped') ? innerHeight * (innerWidth > innerHeight ? .74 : .66) : 1e9;   // below this a cropped subject has faded to black
  for (const e of texts) { if (e.closest('h1, .word, .stage') || !e.closest('.neon')) continue; const q = document.createRange(); q.selectNodeContents(e);
    for (const r of q.getClientRects()) { if (r.width < 3 || r.top > innerHeight) continue; if (r.top < dark && covered(r) > .04) { say(`text on the subject: "${name(e)}"`); break; }
      const l = letters.find(l => r.left < l.left + l.width && r.right > l.left && r.top < l.top + l.height && r.bottom > l.top); if (l) { say(`text on the giant word ${l.word.toUpperCase()}: "${name(e)}"`); break; } } }
  return out;
}

let url = src, server;
if (!/^https?:/.test(src)) {
  const file = resolve(src.replace(/^file:\/\//, ''));
  // serve from far enough up that ../ paths in the page still resolve
  const ups = Math.max(0, ...(readFileSync(file, 'utf8').match(/(\.\.\/)+/g) || []).map(m => m.length / 3));
  let root = dirname(file); for (let i = 0; i < ups; i++) root = dirname(root);
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.json': 'application/json' };
  server = createServer((req, res) => {
    const p = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if ((p !== root && !p.startsWith(root + sep)) || !existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[extname(p).toLowerCase()] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  url = `http://127.0.0.1:${server.address().port}/${relative(root, file).split(sep).map(encodeURIComponent).join('/')}`;
}

const profile = mkdtempSync(join(tmpdir(), 'shot-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio', '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let failed = false, found = 0;
try {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const waiting = new Map(), problems = new Set();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { waiting.get(m.id)?.(m.result ?? {}); waiting.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') problems.add('script error: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) problems.add(`console ${m.params.type}: ${m.params.args.map(a => a.value ?? a.description).join(' ')}`);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !m.params.response.url.endsWith('/favicon.ico')) problems.add(`${m.params.response.status}: ${m.params.response.url}`);
  };
  const cdp = (method, params = {}) => new Promise(r => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await Promise.all(['Page', 'Runtime', 'Network'].map(d => cdp(d + '.enable')));
  mkdirSync(out, { recursive: true });
  for (const [name, width, height, mobile] of [['desktop', 1440, 810, false], ['phone', 390, 844, true]]) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    await cdp('Page.navigate', { url }); await sleep(Number(wait));
    const shot = await cdp('Page.captureScreenshot', { format: 'png' }); const file = join(out, name + '.png'); writeFileSync(file, Buffer.from(shot.data, 'base64'));
    const { result, exceptionDetails } = await cdp('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(${inspect})(${width}, '${shot.data}')` });
    if (exceptionDetails) problems.add('the page checks did not run: ' + (exceptionDetails.exception?.description || exceptionDetails.text).split('\n')[0]);
    console.log(file); for (const p of result?.value ?? []) { found++; console.log(`  ${name}: ${p}`); }
  }
  for (const p of problems) console.log('  ' + p);
  console.log(found + problems.size ? '' : 'nothing to report; now look at both pictures');
  ws.close();
} catch (e) { failed = true; console.error(e.message || e); } finally {
  proc.kill(); server?.close(); await sleep(300); rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(failed ? 1 : 0);

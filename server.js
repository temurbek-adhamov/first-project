'use strict';
// Saytni beradi va arizani Bitrix24’ga lid qilib yuboradi. Qo‘shimcha paket kerak emas.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const SOURCE = process.env.BITRIX_SOURCE_ID || 'UC_5QGUNK'; // Bitrix’dagi “web site” manbasi
const text = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

const json = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };

const hits = new Map();
setInterval(() => hits.clear(), 10 * 60e3).unref();
function tooMany(req) { // bitta manzildan 10 daqiqada 20 ta ariza
  const ip = (process.env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress;
  const n = (hits.get(ip) || 0) + 1; hits.set(ip, n); return n > 20;
}

async function body(req) {
  let raw = '';
  req.setEncoding('utf8');
  for await (const c of req) { raw += c; if (raw.length > 8192) throw new Error('katta'); }
  return JSON.parse(raw);
}

async function ariza(req, res) {
  if (req.method !== 'POST') return json(res, 405, { ok: false });
  if (tooMany(req)) return json(res, 429, { ok: false });
  let d;
  try { d = await body(req); } catch { return json(res, 400, { ok: false }); }
  const ism = text(d?.ism, 80), telefon = text(d?.telefon, 20), guruh = text(d?.guruh, 120);
  if (ism.length < 2 || !/^\+998\d{9}$/.test(telefon)) return json(res, 422, { ok: false });
  if (d.sayt) return json(res, 200, { ok: true }); // yashirin maydonni faqat bot to‘ldiradi
  const hook = process.env.BITRIX_WEBHOOK_URL;
  if (!hook) { console.error('BITRIX_WEBHOOK_URL berilmagan: ariza qabul qilinmadi'); return json(res, 503, { ok: false }); }
  const fields = { TITLE: 'Prompt Engineering: saytdan ariza', NAME: ism, PHONE: [{ VALUE: telefon, VALUE_TYPE: 'MOBILE' }], SOURCE_ID: SOURCE, COMMENTS: `Guruh: ${(guruh || 'tanlanmagan').replace(/[<>\[\]]/g, '')}` };
  for (const k of ['source', 'medium', 'campaign', 'content', 'term']) { const v = text(d.utm?.['utm_' + k], 200); if (v) fields['UTM_' + k.toUpperCase()] = v; }
  try {
    const r = await fetch(hook.replace(/\/+$/, '') + '/crm.lead.add.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields, params: { REGISTER_SONET_EVENT: 'Y' } }), signal: AbortSignal.timeout(10e3) });
    const out = await r.json();
    if (!r.ok || !out.result) throw new Error(out.error || r.status);
    json(res, 200, { ok: true });
  } catch (e) { console.error('Bitrix javobi:', e.name === 'Error' ? e.message : e.name); json(res, 502, { ok: false }); }
}

function file(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  let name;
  try { name = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  const full = path.join(PUBLIC, name === '/' ? 'index.html' : name);
  if (!full.startsWith(PUBLIC + path.sep) || name.includes('\0')) { res.writeHead(404); return res.end(); }
  fs.stat(full, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Sahifa topilmadi'); }
    const head = { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': name.startsWith('/assets/') ? 'public, max-age=604800' : 'no-cache' };
    let a = 0, b = st.size - 1, code = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); // Safari videoni bo‘laklab so‘raydi
    if (m && (m[1] || m[2])) {
      if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]);
      if (a > b) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      code = 206; head['Content-Range'] = `bytes ${a}-${b}/${st.size}`;
    }
    head['Content-Length'] = b - a + 1;
    res.writeHead(code, head);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(full, { start: a, end: b }).on('error', () => res.destroy()).pipe(res);
  });
}

const server = http.createServer((req, res) => (req.url.split('?')[0] === '/api/ariza' ? ariza(req, res).catch(() => json(res, 500, { ok: false })) : file(req, res)));
if (require.main === module) server.listen(process.env.PORT || 3000, () => console.log('http://localhost:' + server.address().port));
module.exports = server;

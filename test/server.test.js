'use strict';
const { test, before, after } = require('node:test'), assert = require('node:assert'), http = require('node:http');
const app = require('../server.js');
let url, crm, got, reply;
const on = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r('http://127.0.0.1:' + s.address().port)));
const send = (d) => fetch(url + '/api/ariza', { method: 'POST', body: typeof d === 'string' ? d : JSON.stringify(d) });
const good = { ism: 'Nodira', telefon: '+998901234567', guruh: '12-yanvar, Samarqand, 14:00', utm: { utm_source: 'instagram', begona: 'x' } };

before(async () => {
  crm = http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c; got = { path: q.url, body: JSON.parse(b) }; s.end(JSON.stringify(reply)); });
  process.env.BITRIX_WEBHOOK_URL = (await on(crm)) + '/rest/1/sinov/';
  url = await on(app);
});
after(() => { app.close(); crm.close(); app.closeAllConnections(); crm.closeAllConnections(); });

test('ariza Bitrix’ga lid bo‘lib boradi', async () => {
  reply = { result: 7 };
  const r = await send(good);
  assert.equal(r.status, 200);
  assert.equal(got.path, '/rest/1/sinov/crm.lead.add.json');
  const f = got.body.fields;
  assert.equal(f.PHONE[0].VALUE, '+998901234567');
  assert.equal(f.SOURCE_ID, 'UC_5QGUNK');
  assert.equal(f.UTM_SOURCE, 'instagram');
  assert.match(f.COMMENTS, /Samarqand/);
});
test('Bitrix xato bersa, sayt muvaffaqiyat demaydi', async () => { reply = { error: 'ACCESS_DENIED' }; assert.equal((await send(good)).status, 502); });
test('webhook yo‘q bo‘lsa 503', async () => { const h = process.env.BITRIX_WEBHOOK_URL; delete process.env.BITRIX_WEBHOOK_URL; assert.equal((await send(good)).status, 503); process.env.BITRIX_WEBHOOK_URL = h; });
test('noto‘g‘ri raqam va buzuq so‘rov rad etiladi', async () => { assert.equal((await send({ ...good, telefon: '123' })).status, 422); assert.equal((await send('{')).status, 400); assert.equal((await send('null')).status, 422); });
test('bot arizasi CRM’ga bormaydi', async () => { got = null; assert.equal((await send({ ...good, sayt: 'spam' })).status, 200); assert.equal(got, null); });
test('fayl bo‘laklab beriladi, tashqi fayl berilmaydi', async () => {
  const r = await fetch(url + '/assets/stol.webp', { headers: { Range: 'bytes=0-99' } });
  assert.equal(r.status, 206); assert.equal((await r.arrayBuffer()).byteLength, 100);
  assert.equal((await fetch(url + '/..%2fserver.js')).status, 404);
});

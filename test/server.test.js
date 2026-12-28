'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server.js');

const JPG = 'data:image/jpeg;base64,' + Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]).toString('base64');
async function up(t, opt = {}) {
  const dataDir = opt.dataDir || fs.mkdtempSync(path.join(os.tmpdir(), 'lapi-'));
  const s = createServer({ dataDir, ...opt });
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  t.after(() => { s.closeAllConnections(); s.close(); });
  const base = `http://127.0.0.1:${s.address().port}/`;
  const call = async (p, method = 'GET', body, token) => {
    const r = await fetch(base + 'api/' + p, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: 'Bearer ' + token }) }, body: body && JSON.stringify(body) });
    return { status: r.status, ...(await r.json().catch(() => ({}))) };
  };
  return { base, call, dataDir };
}
const join = (call, code, name) => call(`rooms/${code}/players`, 'POST', { name, avatar: 'kar-0-1' });

test('oyuncular katılır, eser asar ve birbirini oylar', async t => {
  const { call, dataDir } = await up(t);
  const { code, key } = await call('rooms', 'POST', {});
  const a = await join(call, code, 'Işıl'), b = await join(call, code, 'Tilki');
  assert.equal((await join(call, code, 'ışıl')).status, 409);
  const w = await call(`rooms/${code}/works`, 'POST', { title: 'Robot', img: JPG }, a.token);
  assert.equal(w.status, 201);
  const vote = (tok, on = true, cat = 'y') => call(`rooms/${code}/works/${w.id}/vote`, 'POST', { cat, on }, tok);
  assert.equal((await vote(a.token)).status, 403, 'kendine oy yok');
  await vote(b.token); await vote(b.token);
  let s = await call(`rooms/${code}`, 'GET', null, b.token);
  assert.deepEqual(s.works[0].votes, { y: 1, e: 0, r: 0 });
  assert.deepEqual(s.works[0].mine, ['y']);
  assert.ok(s.players.every(p => p.online && !('token' in p)));
  await call(`rooms/${code}/voting`, 'POST', { open: false }, key);
  assert.equal((await vote(b.token, false)).status, 403, 'oylama kapalı');

  const again = await up(t, { dataDir });
  s = await again.call(`rooms/${code}`, 'GET', null, a.token);
  assert.equal(s.works[0].votes.y, 1, 'yeniden başlatınca veriler durur');
});

test('yetkiler: başkasının eseri, öğretmen işleri', async t => {
  const { call, dataDir } = await up(t);
  const { code, key } = await call('rooms', 'POST', {});
  const a = await join(call, code, 'Ada'), b = await join(call, code, 'Bora');
  const w = await call(`rooms/${code}/works`, 'POST', { title: 'Ev', img: JPG }, a.token);
  assert.equal((await call(`rooms/${code}/works/${w.id}`, 'DELETE', null, b.token)).status, 403);
  assert.equal((await call(`rooms/${code}/players/${a.id}`, 'DELETE', null, b.token)).status, 403);
  assert.equal((await call(`rooms/${code}`)).status, 401);
  assert.equal((await call(`rooms/${code}/players/${a.id}`, 'DELETE', null, key)).status, 200);
  const s = await call(`rooms/${code}`, 'GET', null, key);
  assert.equal(s.works.length, 0); assert.equal(s.players.length, 1);
  await call(`rooms/${code}`, 'DELETE', null, key);
  assert.equal((await call(`rooms/${code}/check`)).status, 404);
  assert.deepEqual(fs.readdirSync(dataDir), []);
});

test('hatalı girdiler geri çevrilir', async t => {
  const { call, base } = await up(t, { password: 'kartopu' });
  assert.equal((await call('rooms', 'POST', { pass: 'x' })).status, 403);
  const { code } = await call('rooms', 'POST', { pass: 'kartopu' });
  assert.equal((await join(call, code, '<b>x</b>')).status, 400);
  const a = await join(call, code, 'Ada');
  assert.equal((await call(`rooms/${code}/works`, 'POST', { title: 'x', img: 'data:text/html;base64,AAAA' }, a.token)).status, 400);
  assert.equal((await call(`rooms/${code}/works`, 'POST', { title: 'x', img: 'data:image/jpeg;base64,' + 'A'.repeat(500000) }, a.token)).status, 413);
  assert.equal((await fetch(base + '..%2fserver.js')).status, 404);
  assert.equal((await fetch(base)).status, 200);
});

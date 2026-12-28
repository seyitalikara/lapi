'use strict';
/* Lapi sunucusu. Ek paket gerektirmez: node server.js
   Oyunu yayınlar; odaları, takma adları, eserleri ve oyları data/ klasöründe tutar. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');

const PUBLIC = path.join(__dirname, 'public');
const LIMIT = { body: 400_000, players: 60, worksPerPlayer: 8, rooms: 500 };
const CATS = ['y', 'e', 'r'];
const NAME = /^[\p{L}\p{N} ._-]{2,14}$/u;
const AVATAR = /^(kar|tek|uzay|deniz)-[0-5]-[0-5]$/;
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // karışan I, L, O, 0, 1 yok
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

const hash = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const secret = () => crypto.randomBytes(24).toString('hex');
const newId = () => crypto.randomBytes(8).toString('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const stop = (status, message) => { throw new HttpError(status, message); };

function createServer({ dataDir = path.join(__dirname, 'data'), password = '', keepDays = 30, trustProxy = false } = {}) {
  fs.mkdirSync(dataDir, { recursive: true });
  const rooms = new Map();
  const seen = new Map();   // oyuncu kimliği -> son görülme
  const hits = new Map();   // IP -> deneme sayısı

  const roomFile = c => path.join(dataDir, c + '.json');
  const imgDir = c => path.join(dataDir, c);
  for (const f of fs.readdirSync(dataDir)) {
    if (!/^[A-Z2-9]{6}\.json$/.test(f)) continue;
    try { const r = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')); rooms.set(r.code, r); }
    catch { console.error('Okunamayan oda dosyası atlandı:', f); }
  }
  function save(room) {
    room.used = Date.now();
    const f = roomFile(room.code);
    fs.writeFileSync(f + '.tmp', JSON.stringify(room));
    fs.renameSync(f + '.tmp', f);
  }
  function removeRoom(code) {
    rooms.delete(code);
    fs.rmSync(roomFile(code), { force: true });
    fs.rmSync(imgDir(code), { recursive: true, force: true });
  }
  function cleanup() {
    const old = Date.now() - keepDays * 864e5;
    for (const r of [...rooms.values()]) if (r.used < old) removeRoom(r.code);
    hits.clear();
    for (const [k, v] of seen) if (v < Date.now() - 6e5) seen.delete(k);
  }
  cleanup();
  const timer = setInterval(cleanup, 60_000); timer.unref();

  /* Kod ve şifre tahminini yavaşlatır. Bir okul tek IP kullanabildiği için sınır yüksek. */
  function throttle(req, cost = 1) {
    const fwd = trustProxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim();
    const ip = fwd || req.socket.remoteAddress, n = (hits.get(ip) || 0) + cost;
    hits.set(ip, n);
    if (n > 120) stop(429, 'Çok fazla deneme oldu. Bir dakika bekle.');
  }
  async function body(req) {
    if (!String(req.headers['content-type']).startsWith('application/json')) stop(415, 'JSON bekleniyor.');
    let size = 0; const parts = [];
    for await (const p of req) { size += p.length; if (size > LIMIT.body) stop(413, 'Resim çok büyük.'); parts.push(p); }
    try { const j = JSON.parse(Buffer.concat(parts)); if (j && typeof j === 'object') return j; } catch { /* aşağıda */ }
    stop(400, 'İstek okunamadı.');
  }
  function auth(req, room) {
    const token = /^Bearer ([0-9a-f]{48})$/.exec(req.headers.authorization || '')?.[1];
    const h = token && hash(token);
    const player = h && room.players.find(p => p.token === h);
    const teacher = !!h && room.key === h;
    if (!player && !teacher) stop(401, 'Bu odada kayıtlı değilsin. Yeniden katıl.');
    return { player, teacher };
  }
  const asPlayer = a => a.player || stop(403, 'Önce bir takma ad seç.');
  const asTeacher = a => a.teacher || stop(403, 'Bunu yalnızca öğretmen yapabilir.');
  function dropWork(room, id) {
    room.works = room.works.filter(w => w.id !== id);
    fs.rmSync(path.join(imgDir(room.code), id + '.jpg'), { force: true });
  }

  async function api(req, res, parts) {
    const m = req.method, send = (o, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    if (parts[0] === 'ping' && m === 'GET') return send({ lapi: 1, pass: !!password });
    if (parts[0] !== 'rooms') stop(404, 'Bulunamadı.');

    if (parts.length === 1 && m === 'POST') {
      throttle(req, 5);
      const b = await body(req);
      if (password && !same(b.pass ?? '', password)) stop(403, 'Öğretmen şifresi yanlış.');
      if (rooms.size >= LIMIT.rooms) stop(503, 'Sunucu dolu. Daha sonra dene.');
      let code; do code = Array.from({ length: 6 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join(''); while (rooms.has(code));
      const key = secret(), room = { code, key: hash(key), voting: true, players: [], works: [], used: 0 };
      rooms.set(code, room); save(room);
      return send({ code, key }, 201);
    }

    const room = rooms.get(parts[1]);
    if (!room) { throttle(req); stop(404, 'Böyle bir oda yok. Kodu kontrol et.'); }
    const [, , what, id, act] = parts, route = `${m} ${what || ''}${id ? '/:id' : ''}${act ? '/' + act : ''}`;

    if (route === 'GET check') return send({ ok: true });
    if (route === 'GET img/:id') {
      if (!room.works.some(w => w.id === id)) stop(404, 'Resim yok.');
      const buf = await fs.promises.readFile(path.join(imgDir(room.code), id + '.jpg')).catch(() => stop(404, 'Resim yok.'));
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=86400' }); return res.end(buf);
    }
    if (route === 'POST players') {
      const b = await body(req), name = String(b.name ?? '').trim().replace(/\s+/g, ' ');
      if (!NAME.test(name) || !AVATAR.test(b.avatar)) stop(400, 'Ad 2-14 harf olsun. Harf ve rakam kullan.');
      if (room.players.length >= LIMIT.players) stop(409, 'Oda dolu.');
      const low = name.toLocaleLowerCase('tr');
      if (room.players.some(p => p.name.toLocaleLowerCase('tr') === low)) stop(409, 'Bu ad alınmış. Başka bir ad dene.');
      const token = secret(), p = { id: newId(), name, avatar: b.avatar, token: hash(token) };
      room.players.push(p); save(room); seen.set(p.id, Date.now());
      return send({ id: p.id, token }, 201);
    }

    const who = auth(req, room);
    if (who.player) seen.set(who.player.id, Date.now());

    if (route === 'GET ') {
      const now = Date.now(), mine = who.player?.id;
      return send({
        voting: room.voting,
        players: room.players.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, online: now - (seen.get(p.id) || 0) < 25_000 })),
        works: room.works.map(w => ({ id: w.id, by: w.by, title: w.title, at: w.at, votes: Object.fromEntries(CATS.map(c => [c, w.v[c].length])), mine: CATS.filter(c => w.v[c].includes(mine)) })),
      });
    }
    if (route === 'DELETE ') { asTeacher(who); removeRoom(room.code); return send({ ok: true }); }
    if (route === 'POST voting') { asTeacher(who); room.voting = !!(await body(req)).open; save(room); return send({ ok: true }); }
    if (route === 'DELETE players/:id') {
      asTeacher(who);
      room.works.filter(w => w.by === id).forEach(w => dropWork(room, w.id));
      room.works.forEach(w => CATS.forEach(c => { w.v[c] = w.v[c].filter(p => p !== id); }));
      room.players = room.players.filter(p => p.id !== id); save(room); return send({ ok: true });
    }
    if (route === 'POST works') {
      const p = asPlayer(who), b = await body(req), title = String(b.title ?? '').replace(/\p{C}/gu, '').trim();
      if (!title || title.length > 24) stop(400, 'Eser adı 1-24 harf olsun.');
      const raw = /^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(b.img)?.[1], buf = raw && Buffer.from(raw, 'base64');
      if (!buf || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) stop(400, 'Resim okunamadı.');
      if (!room.players.includes(p)) stop(401, 'Bu odada kayıtlı değilsin. Yeniden katıl.');
      if (room.works.filter(w => w.by === p.id).length >= LIMIT.worksPerPlayer) stop(409, 'En çok 8 eser asabilirsin. Önce birini sil.');
      const w = { id: newId(), by: p.id, title, at: Date.now(), v: { y: [], e: [], r: [] } };
      fs.mkdirSync(imgDir(room.code), { recursive: true });
      fs.writeFileSync(path.join(imgDir(room.code), w.id + '.jpg'), buf);
      room.works.push(w); save(room); return send({ id: w.id }, 201);
    }
    const work = what === 'works' && room.works.find(w => w.id === id);
    if (!work) stop(what === 'works' && id ? 410 : 404, 'Bu eser artık yok.');
    if (route === 'DELETE works/:id') {
      if (!who.teacher && work.by !== who.player.id) stop(403, 'Yalnızca kendi eserini silebilirsin.');
      dropWork(room, id); save(room); return send({ ok: true });
    }
    if (route === 'POST works/:id/vote') {
      const p = asPlayer(who), b = await body(req);
      if (!CATS.includes(b.cat)) stop(400, 'Böyle bir oy türü yok.');
      if (!room.voting) stop(403, 'Oylama şu an kapalı.');
      if (work.by === p.id) stop(403, 'Kendi eserine oy veremezsin.');
      work.v[b.cat] = work.v[b.cat].filter(x => x !== p.id);
      if (b.on) work.v[b.cat].push(p.id);
      save(room); return send({ ok: true });
    }
    stop(404, 'Bulunamadı.');
  }

  async function page(req, res, name) {
    if (req.method !== 'GET' && req.method !== 'HEAD') stop(405, 'Desteklenmiyor.');
    const file = path.join(PUBLIC, name === '/' ? 'index.html' : name);
    if (!file.startsWith(PUBLIC + path.sep) || !TYPES[path.extname(file)]) stop(404, 'Bulunamadı.');
    const buf = await fs.promises.readFile(file).catch(() => stop(404, 'Bulunamadı.'));
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : buf);
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; frame-ancestors 'none'");
    try {
      let name; try { name = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { stop(400, 'Adres hatalı.'); }
      if (name.includes('\0')) stop(400, 'Adres hatalı.');
      if (name.startsWith('/api/')) await api(req, res, name.slice(5).split('/').filter(Boolean));
      else await page(req, res, name);
    } catch (e) {
      if (!(e instanceof HttpError)) console.error(e);
      if (res.headersSent) return res.destroy();
      res.writeHead(e.status || 500, { 'Content-Type': 'application/json; charset=utf-8', ...(e.status === 413 ? { Connection: 'close' } : {}) });
      res.end(JSON.stringify({ error: e.status ? e.message : 'Sunucuda bir sorun oldu.' }));
    }
  });
  server.on('close', () => clearInterval(timer));
  return server;
}

module.exports = { createServer };

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer({
    dataDir: process.env.LAPI_DATA || undefined,
    password: process.env.LAPI_SIFRE || '',
    keepDays: Number(process.env.LAPI_GUN) || 30,
    trustProxy: process.env.LAPI_PROXY === '1',
  }).listen(port, () => {
    console.log(`Lapi hazır:\n  Bu bilgisayar:  http://localhost:${port}`);
    for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`  Aynı ağdakiler: http://${a.address}:${port}`);
    if (!process.env.LAPI_SIFRE) console.log('Not: LAPI_SIFRE ayarlı değil, bu adresi açan herkes oda kurabilir.');
  });
}

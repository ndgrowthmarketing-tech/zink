// Z'ink Tattoo – helyi szerver (nincs szükség npm install-ra)
// Indítás:  node server.js   →  http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || 'zink2026';
const PUBLIC = path.join(__dirname, 'public');
const DB = path.join(__dirname, 'data', 'bookings.json');

// Nyitvatartás: kedd–szombat, ezek az időpontok foglalhatók
const SLOTS = ['10:00', '12:00', '14:00', '16:00', '18:00'];
const OPEN_DAYS = [2, 3, 4, 5, 6]; // 0 = vasárnap

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4'
};

function load() {
  try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return []; }
}
function save(list) {
  fs.mkdirSync(path.dirname(DB), { recursive: true });
  fs.writeFileSync(DB, JSON.stringify(list, null, 2));
}
function send(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let b = '';
    req.on('data', c => { b += c; if (b.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch (e) { reject(e); } });
  });
}
function isOpenDay(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d)) return false;
  const tomorrow = new Date(); tomorrow.setHours(0, 0, 0, 0); tomorrow.setDate(tomorrow.getDate() + 1);
  return OPEN_DAYS.includes(d.getDay()) && d >= tomorrow; // legkorábban holnapra
}
const clean = (s, n = 300) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);

async function api(req, res, url) {
  const p = url.pathname;

  if (p === '/api/slots' && req.method === 'GET') {
    const date = url.searchParams.get('date') || '';
    const taken = load().filter(b => b.date === date && b.status !== 'cancelled').map(b => b.time);
    const open = isOpenDay(date);
    return send(res, 200, { date, open, slots: SLOTS.map(t => ({ time: t, available: open && !taken.includes(t) })) });
  }

  if (p === '/api/bookings' && req.method === 'POST') {
    let body;
    try { body = await readBody(req); } catch { return send(res, 400, { error: 'Hibás kérés.' }); }
    const b = {
      style: clean(body.style, 60), size: clean(body.size, 30), placement: clean(body.placement, 60),
      idea: clean(body.idea, 1500), date: clean(body.date, 10), time: clean(body.time, 5),
      name: clean(body.name, 80), phone: clean(body.phone, 30), email: clean(body.email, 120),
      instagram: clean(body.instagram, 60), flash: clean(body.flash, 60)
    };
    if (!b.name || !b.phone || !b.email || !b.date || !b.time || !b.style)
      return send(res, 400, { error: 'Hiányzó kötelező mező.' });
    if (!/^\S+@\S+\.\S+$/.test(b.email)) return send(res, 400, { error: 'Érvénytelen e-mail cím.' });
    if (!isOpenDay(b.date) || !SLOTS.includes(b.time)) return send(res, 400, { error: 'Ez az időpont nem foglalható.' });
    const list = load();
    if (list.some(x => x.date === b.date && x.time === b.time && x.status !== 'cancelled'))
      return send(res, 409, { error: 'Ezt az időpontot közben már lefoglalták. Válassz másikat!' });
    b.id = 'ZK-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    b.status = 'pending';
    b.createdAt = new Date().toISOString();
    list.push(b); save(list);
    console.log(`📅 Új foglalás: ${b.id} – ${b.name} – ${b.date} ${b.time} (${b.style})`);
    return send(res, 201, { ok: true, id: b.id });
  }

  // Admin végpontok
  const key = url.searchParams.get('key') || req.headers['x-admin-key'];
  if (p.startsWith('/api/admin')) {
    if (key !== ADMIN_KEY) return send(res, 401, { error: 'Hibás admin kulcs.' });
    if (p === '/api/admin/bookings' && req.method === 'GET') {
      return send(res, 200, load().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)));
    }
    const m = p.match(/^\/api\/admin\/bookings\/([\w-]+)$/);
    if (m && req.method === 'PATCH') {
      const body = await readBody(req).catch(() => ({}));
      const list = load(); const item = list.find(x => x.id === m[1]);
      if (!item) return send(res, 404, { error: 'Nincs ilyen foglalás.' });
      if (['pending', 'confirmed', 'cancelled', 'done'].includes(body.status)) item.status = body.status;
      save(list); return send(res, 200, item);
    }
    if (m && req.method === 'DELETE') {
      save(load().filter(x => x.id !== m[1])); return send(res, 200, { ok: true });
    }
  }
  send(res, 404, { error: 'Nincs ilyen végpont.' });
}

function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  if (p === '/admin') p = '/admin.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('404 – nincs ilyen oldal'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) return api(req, res, url).catch(e => { console.error(e); send(res, 500, { error: 'Szerverhiba.' }); });
  serveStatic(req, res, url);
}).listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat()
    .filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('\n  ███ Z\'INK TATTOO – a szerver fut ███\n');
  console.log(`  Gépen:     http://localhost:${PORT}`);
  ips.forEach(ip => console.log(`  Telefonon: http://${ip}:${PORT}   (ugyanazon a Wi-Fin)`));
  console.log(`  Admin:     http://localhost:${PORT}/admin   (kulcs: ${ADMIN_KEY})`);
  console.log('\n  Leállítás: Ctrl + C\n');
});

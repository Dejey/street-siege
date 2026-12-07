// Street Siege server: serves the game and relays multiplayer messages between players in the same room.
// Run:  node server.js   then open http://localhost:8870  (friends on the same Wi-Fi use the LAN address it prints)
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { WebSocketServer } = require('ws');
const ROOT = __dirname, PORT = +process.env.PORT || 8870;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT) || file.includes('node_modules')) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server });
const rooms = new Map();   // code -> { clients:Set, host }
let nextId = 1;
function roster(code) {
  const r = rooms.get(code); if (!r) return;
  const players = [...r.clients].map(c => ({ id: c.id, name: c.name }));
  for (const c of r.clients) if (c.readyState === 1) c.send(JSON.stringify({ t: 'roster', host: r.host.id, you: c.id, players, room: code }));
}
wss.on('connection', ws => {
  ws.id = nextId++;
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'join') {
      const code = String(m.room || 'STREET').replace(/[^A-Za-z0-9]/g, '').slice(0, 12).toUpperCase() || 'STREET';
      ws.name = String(m.name || 'Player').slice(0, 14);
      if (!rooms.has(code)) rooms.set(code, { clients: new Set(), host: null });
      const r = rooms.get(code);
      if (r.clients.size >= 8) { ws.send(JSON.stringify({ t: 'full' })); return; }
      ws.room = code; r.clients.add(ws);
      if (!r.host || !r.clients.has(r.host)) r.host = ws;
      roster(code);
      return;
    }
    const r = rooms.get(ws.room); if (!r) return;
    m.from = ws.id;
    const s = JSON.stringify(m);
    for (const c of r.clients) if (c !== ws && c.readyState === 1 && (!m.to || m.to === c.id)) c.send(s);
  });
  ws.on('close', () => {
    const r = rooms.get(ws.room); if (!r) return;
    r.clients.delete(ws);
    if (!r.clients.size) { rooms.delete(ws.room); return; }
    if (r.host === ws) r.host = [...r.clients][0];
    roster(ws.room);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Street Siege running: http://localhost:${PORT}`);
  for (const list of Object.values(os.networkInterfaces())) for (const a of list || [])
    if (a.family === 'IPv4' && !a.internal) console.log(`  friends on your Wi-Fi: http://${a.address}:${PORT}`);
});

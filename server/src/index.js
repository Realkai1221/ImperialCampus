// Imperial Simulator multiplayer rooms, one Cloudflare Durable Object per room.
// A room holds up to MAX_PLAYERS players and sends everyone's position to everyone ten times a second.
// Players share only where they are, how they move and their outfit (picked from fixed lists).
// There is no chat, no names and no free text of any kind, so there is nothing to moderate.
// The message formats must match web/src/protocol.js.

const MAX_PLAYERS = 50;
const MAX_PER_IP = 4;
const TICK_MS = 100;
const IDLE_MS = 60000;
const MAX_MSGS_PER_SEC = 20;
const LIMIT = { x0: -6000, x1: 8000, y0: -600, y1: 1500, z0: -9000, z1: 8000 }; // decimetres, around the map (ground dips below 0)

const LOOKS = {
  skin: ['#f2d0b5', '#e2b48f', '#c68c63', '#a26a45', '#6e4630', '#4b2f22'],
  hair: ['short', 'long', 'bun', 'curly', 'buzz'],
  hairColor: ['#2a1f1a', '#5a3b26', '#8b5a2b', '#c9a16b', '#e3d0a1', '#a33b2a', '#1e2a44'],
  top: ['hoodie', 'tshirt', 'jacket'],
  topColor: ['#003e74', '#0b1f3f', '#7a1f2b', '#2f5f3a', '#e5e2da', '#d8a33d', '#5b6470', '#c75b3b'],
  legColor: ['#2c3a55', '#1f2228', '#6b6255', '#3f4f3a', '#8b8c8f'],
};
const DEFAULT_LOOK = { skin: '#e2b48f', hair: 'short', hairColor: '#2a1f1a', top: 'hoodie', topColor: '#003e74', legColor: '#2c3a55' };

/** Keep only known outfit values; anything else falls back to the default. Names are never kept. */
export function cleanLook(look) {
  const out = {};
  for (const key of Object.keys(LOOKS)) {
    const value = look && typeof look === 'object' ? look[key] : undefined;
    out[key] = LOOKS[key].includes(value) ? value : DEFAULT_LOOK[key];
  }
  return out;
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export class CampusRoom {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.players = new Map();
    this.nextId = 1;
    this.timer = null;
  }

  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/count') return Response.json({ count: this.players.size });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });

    const pair = new WebSocketPair();
    const client = pair[0];
    const ws = pair[1];
    ws.accept();

    const ip = request.headers.get('CF-Connecting-IP') || '';
    let sameIp = 0;
    for (const q of this.players.values()) if (ip && q.ip === ip) sameIp++;
    if (this.players.size >= MAX_PLAYERS || sameIp >= MAX_PER_IP) {
      const full = this.players.size >= MAX_PLAYERS;
      ws.send(JSON.stringify({ t: full ? 'full' : 'busy' }));
      ws.close(full ? 4001 : 4002, full ? 'Room full' : 'Too many connections');
      return new Response(null, { status: 101, webSocket: client });
    }

    const now = Date.now();
    const p = { id: this.newId(), ws, ip, look: null, s: null, last: now, win: now, n: 0, gone: false };
    this.players.set(p.id, p);
    ws.addEventListener('message', (e) => this.onMessage(p, e.data));
    ws.addEventListener('close', () => this.remove(p));
    ws.addEventListener('error', () => this.remove(p));
    if (!this.timer) this.timer = setInterval(() => this.tick(), TICK_MS);
    return new Response(null, { status: 101, webSocket: client });
  }

  newId() {
    for (let i = 0; i < 9999; i++) {
      const id = 1 + ((this.nextId - 1 + i) % 9999);
      if (!this.players.has(id)) {
        this.nextId = id + 1;
        return id;
      }
    }
    return 0;
  }

  onMessage(p, data) {
    const now = Date.now();
    if (now - p.win >= 1000) { p.win = now; p.n = 0; }
    if (++p.n > MAX_MSGS_PER_SEC) return; // ignore floods
    p.last = now;

    if (typeof data === 'string') {
      if (data.length > 600) return;
      let msg;
      try { msg = JSON.parse(data); } catch { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.t === 'hello' && !p.look) {
        p.look = cleanLook(msg.look);
        const others = [];
        for (const q of this.players.values()) if (q !== p && q.look) others.push({ id: q.id, look: q.look });
        this.sendJSON(p, { t: 'welcome', id: p.id, players: others, max: MAX_PLAYERS });
        this.broadcastJSON({ t: 'join', id: p.id, look: p.look }, p);
      } else if (msg.t === 'look' && p.look) {
        p.look = cleanLook(msg.look);
        this.broadcastJSON({ t: 'look', id: p.id, look: p.look }, p);
      }
      return; // anything else (such as "ping") only keeps the connection alive
    }

    if (!(data instanceof ArrayBuffer) || data.byteLength !== 10 || !p.look) return;
    const v = new DataView(data);
    if (v.getUint8(0) !== 1) return;
    p.s = {
      x: clamp(v.getInt16(1, true), LIMIT.x0, LIMIT.x1),
      y: clamp(v.getInt16(3, true), LIMIT.y0, LIMIT.y1),
      z: clamp(v.getInt16(5, true), LIMIT.z0, LIMIT.z1),
      yaw: v.getUint8(7),
      flags: v.getUint8(8) & 3,
      speed: Math.min(200, v.getUint8(9)),
    };
  }

  tick() {
    const now = Date.now();
    for (const p of [...this.players.values()]) {
      if (now - p.last > IDLE_MS) {
        try { p.ws.close(4000, 'Idle'); } catch { /* already closed */ }
        this.remove(p);
      }
    }
    if (!this.players.size) return this.stop();
    const active = [];
    for (const p of this.players.values()) if (p.s && p.look) active.push(p);
    const buf = new ArrayBuffer(4 + active.length * 11);
    const v = new DataView(buf);
    v.setUint8(0, 2);
    v.setUint8(1, Math.min(255, this.players.size));
    v.setUint16(2, active.length, true);
    let o = 4;
    for (const p of active) {
      v.setUint16(o, p.id, true);
      v.setInt16(o + 2, p.s.x, true);
      v.setInt16(o + 4, p.s.y, true);
      v.setInt16(o + 6, p.s.z, true);
      v.setUint8(o + 8, p.s.yaw);
      v.setUint8(o + 9, p.s.flags);
      v.setUint8(o + 10, p.s.speed);
      o += 11;
    }
    for (const p of this.players.values()) {
      if (!p.look) continue;
      try { p.ws.send(buf); } catch { /* closing */ }
    }
  }

  sendJSON(p, msg) {
    try { p.ws.send(JSON.stringify(msg)); } catch { /* closing */ }
  }

  broadcastJSON(msg, except) {
    const text = JSON.stringify(msg);
    for (const q of this.players.values()) {
      if (q === except || !q.look) continue;
      try { q.ws.send(text); } catch { /* closing */ }
    }
  }

  remove(p) {
    if (p.gone) return;
    p.gone = true;
    this.players.delete(p.id);
    if (p.look) this.broadcastJSON({ t: 'leave', id: p.id });
    if (!this.players.size) this.stop();
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}

export default {
  fetch() {
    return new Response('Imperial Simulator multiplayer rooms. Connect through the website.', { status: 404 });
  },
};

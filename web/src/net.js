// Multiplayer: see other students walking and cycling around campus.
// Only position, movement and outfit are shared. There is no chat and no free text; others show as "Student 12".
import * as THREE from 'three';
import { Avatar, makeBike, DEFAULT_LOOK } from './player.js';
import { encodeState, decodeSnapshot, FLAG_RIDING, FLAG_AIRBORNE } from './protocol.js';

const ROOMS = 6;
const SEND_MS = 100; // up to 10 updates a second while moving
const IDLE_SEND_MS = 2500; // keep-alive while standing still
const INTERP_MS = 160; // draw others slightly in the past so their movement is smooth
const DRAW_DIST = 230;
const TAG_DIST = 75;
const TAU = Math.PI * 2;

const angleDiff = (a, b) => ((((a - b + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const outfit = (look) => {
  const { name, ...rest } = look || DEFAULT_LOOK; // the name is never sent
  return rest;
};

export class Multiplayer {
  constructor({ scene, camera, player, getLook, onChange }) {
    this.scene = scene;
    this.camera = camera;
    this.player = player;
    this.getLook = getLook;
    this.onChange = onChange || (() => {});
    this.tags = document.getElementById('tags');
    this.remotes = new Map();
    this.enabled = false;
    this.available = null; // null = not checked yet, false = no server here
    this.status = 'off';
    this.count = 0;
    this.room = 1;
    this.backoff = 1000;
    this.ws = null;
    this.myId = 0;
    this.last = { t: 0, x: 0, y: 0, z: 0, yaw: 0, flags: -1 };
    this.tmp = new THREE.Vector3();
  }

  setStatus(s) {
    this.status = s;
    this.onChange();
  }

  async start() {
    if (this.enabled) return;
    this.enabled = true;
    if (this.available === null) {
      try {
        const r = await fetch('/api/mp/status', { cache: 'no-store' });
        this.available = r.ok;
      } catch {
        this.available = false;
      }
    }
    if (!this.available) return this.setStatus('unavailable');
    if (this.enabled) this.connect();
  }

  stop() {
    this.enabled = false;
    clearTimeout(this.retryTimer);
    if (this.ws) {
      try { this.ws.close(1000, 'Offline'); } catch { /* ignore */ }
    }
    this.ws = null;
    this.myId = 0;
    this.clearRemotes();
    this.setStatus('off');
  }

  connect() {
    if (!this.enabled || this.ws) return;
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    let ws;
    try {
      ws = new WebSocket(`${proto}://${location.host}/api/mp/ws?room=${this.room}`);
    } catch {
      return this.retry();
    }
    ws.binaryType = 'arraybuffer';
    this.ws = ws;
    this.setStatus('connecting');
    ws.onopen = () => {
      ws.send(JSON.stringify({ t: 'hello', look: outfit(this.getLook()) }));
      clearInterval(this.pingTimer);
      this.pingTimer = setInterval(() => { if (ws.readyState === 1) ws.send('ping'); }, 20000);
    };
    ws.onmessage = (e) => (typeof e.data === 'string' ? this.onText(e.data) : this.onBinary(e.data));
    ws.onclose = (e) => {
      clearInterval(this.pingTimer);
      if (this.ws === ws) this.ws = null;
      this.myId = 0;
      this.clearRemotes();
      if (!this.enabled) return;
      if (e.code === 4001 && this.room < ROOMS) {
        this.room += 1; // that room is full: try the next one straight away
        return this.connect();
      }
      this.setStatus(e.code === 4002 ? 'busy' : 'offline');
      this.retry();
    };
    ws.onerror = () => {};
  }

  retry() {
    if (!this.enabled) return;
    clearTimeout(this.retryTimer);
    this.retryTimer = setTimeout(() => {
      this.room = 1;
      this.connect();
    }, this.backoff);
    this.backoff = Math.min(30000, this.backoff * 2);
  }

  sendLook() {
    if (this.ws && this.ws.readyState === 1 && this.myId) this.ws.send(JSON.stringify({ t: 'look', look: outfit(this.getLook()) }));
  }

  onText(text) {
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (m.t === 'welcome') {
      this.myId = m.id;
      this.backoff = 1000;
      for (const p of m.players || []) this.addRemote(p.id, p.look);
      this.count = (m.players || []).length + 1;
      this.setStatus('online');
    } else if (m.t === 'join') {
      this.addRemote(m.id, m.look);
    } else if (m.t === 'leave') {
      this.removeRemote(m.id);
    } else if (m.t === 'look') {
      const r = this.remotes.get(m.id);
      if (r) r.avatar.setLook(m.look);
    }
  }

  onBinary(buf) {
    const snap = decodeSnapshot(buf);
    if (!snap) return;
    const now = performance.now();
    for (const p of snap.players) {
      if (p.id === this.myId) continue;
      const r = this.remotes.get(p.id);
      if (!r) continue;
      p.t = now;
      r.samples.push(p);
      if (r.samples.length > 30) r.samples.shift();
    }
    if (snap.count !== this.count) {
      this.count = snap.count;
      this.onChange();
    }
  }

  addRemote(id, look) {
    if (id === this.myId || this.remotes.has(id)) return;
    const avatar = new Avatar({ ...DEFAULT_LOOK, ...look }, { shadows: false });
    const bike = makeBike(false);
    bike.visible = false;
    const group = new THREE.Group();
    group.add(avatar.root, bike);
    group.visible = false;
    this.scene.add(group);
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = `Student ${id}`;
    tag.style.display = 'none';
    this.tags.appendChild(tag);
    this.remotes.set(id, { id, avatar, bike, group, tag, samples: [] });
  }

  removeRemote(id) {
    const r = this.remotes.get(id);
    if (!r) return;
    this.scene.remove(r.group);
    r.avatar.dispose();
    r.bike.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    r.tag.remove();
    this.remotes.delete(id);
  }

  clearRemotes() {
    for (const id of [...this.remotes.keys()]) this.removeRemote(id);
  }

  /** Positions of other players, for the minimap. */
  others() {
    const out = [];
    for (const r of this.remotes.values()) if (r.group.visible || r.samples.length) out.push(r.group.position);
    return out;
  }

  update(dt) {
    const now = performance.now();
    const ws = this.ws;
    if (ws && ws.readyState === 1 && this.myId) {
      const p = this.player;
      const flags = (p.riding ? FLAG_RIDING : 0) | (p.onGround ? 0 : FLAG_AIRBORNE);
      const L = this.last;
      const moved = Math.abs(p.pos.x - L.x) + Math.abs(p.pos.y - L.y) + Math.abs(p.pos.z - L.z) > 0.03
        || Math.abs(angleDiff(p.yaw, L.yaw)) > 0.03 || flags !== L.flags;
      const gap = now - L.t;
      if ((moved && gap >= SEND_MS) || gap >= IDLE_SEND_MS) {
        ws.send(encodeState(p.pos.x, p.pos.y, p.pos.z, p.yaw, flags, p.speed));
        Object.assign(L, { t: now, x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: p.yaw, flags });
      }
    }

    const cam = this.camera;
    const W = innerWidth, H = innerHeight;
    const rt = now - INTERP_MS;
    for (const r of this.remotes.values()) {
      const S = r.samples;
      if (!S.length) continue;
      while (S.length > 2 && S[1].t <= rt) S.shift();
      let a = S[0], b = S[0], t = 0;
      if (S.length > 1 && rt > S[0].t) {
        b = S[1];
        t = Math.min(1, (rt - a.t) / Math.max(1, b.t - a.t));
      }
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t;
      r.group.position.set(x, y, z);
      r.group.rotation.y = a.yaw + angleDiff(b.yaw, a.yaw) * t;
      const riding = (b.flags & FLAG_RIDING) !== 0;
      r.bike.visible = riding;
      r.avatar.animate(dt, b.speed, (b.flags & FLAG_AIRBORNE) === 0, riding);
      const d = cam.position.distanceTo(r.group.position);
      r.group.visible = d < DRAW_DIST;

      let show = false;
      if (d < TAG_DIST) {
        const v = this.tmp.set(x, y + (riding ? 2.3 : 2.15), z).project(cam);
        if (v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1) {
          show = true;
          r.tag.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px) translate(-50%, -100%)`;
          r.tag.style.opacity = String(Math.max(0.25, 1 - d / TAG_DIST));
        }
      }
      r.tag.style.display = show ? '' : 'none';
    }
  }
}

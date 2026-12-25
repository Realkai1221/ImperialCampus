// Lecture Dash: race to a randomly chosen campus building before the lecture starts.
import * as THREE from 'three';

export function fmt(t) {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
}

export class LectureDash {
  constructor(world, scene) {
    this.world = world;
    this.targets = world.data.dash || [];
    this.active = null;
    this.last = null;
    this.el = {
      box: document.getElementById('dash'),
      target: document.getElementById('dash-target'),
      time: document.getElementById('dash-time'),
      par: document.getElementById('dash-par'),
      arrow: document.getElementById('dash-arrow'),
    };
    const glow = new THREE.MeshBasicMaterial({
      color: '#ffd27a', transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide, fog: false,
    });
    this.beacon = new THREE.Group();
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 140, 20, 1, true), glow);
    col.position.y = 70;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 3.0, 32),
      new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.15;
    this.beacon.add(col, ring);
    this.beacon.visible = false;
    this.glow = glow;
    scene.add(this.beacon);
  }

  get target() { return this.active; }

  start(pos) {
    if (!this.targets.length) return null;
    const far = this.targets.filter((t) => t.n !== this.last && Math.hypot(t.x - pos.x, t.z - pos.z) > 90);
    const pool = far.length ? far : this.targets;
    const t = pool[Math.floor(Math.random() * pool.length)];
    const dist = Math.hypot(t.x - pos.x, t.z - pos.z);
    this.active = { ...t, time: 0, par: Math.round(dist / 4.2 + 12) };
    this.last = t.n;
    this.beacon.position.set(t.x, this.world.groundAt(t.x, t.z, this.world.surfaceAt(t.x, t.z)), t.z);
    this.beacon.visible = true;
    this.el.target.textContent = t.n;
    this.el.par.textContent = `Lecture starts in ${fmt(this.active.par)} · L to give up`;
    this.el.box.classList.remove('hidden');
    return this.active;
  }

  cancel() {
    this.active = null;
    this.beacon.visible = false;
    this.el.box.classList.add('hidden');
  }

  update(dt, player, camYaw) {
    const a = this.active;
    if (!a) return null;
    a.time += dt;
    const dx = a.x - player.pos.x, dz = a.z - player.pos.z;
    const rel = Math.atan2(dx, -dz) + camYaw;
    this.el.arrow.style.transform = `rotate(${rel}rad)`;
    this.el.time.textContent = fmt(a.time);
    this.el.time.style.color = a.time > a.par ? '#ff8a7a' : '';
    this.glow.opacity = 0.24 + 0.1 * Math.sin(a.time * 4);
    if (Math.hypot(dx, dz) < 5 && player.pos.y < this.beacon.position.y + 3) return this.finish();
    return null;
  }

  finish() {
    const a = this.active;
    let best = null;
    let newBest = false;
    try {
      const key = 'imperial-sim:dash:' + a.n;
      best = Number(localStorage.getItem(key)) || null;
      if (!best || a.time < best) {
        localStorage.setItem(key, a.time.toFixed(2));
        newBest = !!best;
        best = a.time;
      }
    } catch { /* storage blocked: no personal bests */ }
    this.cancel();
    return { name: a.n, time: a.time, par: a.par, best, newBest };
  }
}

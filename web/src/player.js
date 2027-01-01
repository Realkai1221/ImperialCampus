// The player: a low-poly student, a bike, movement with collisions, and the follow camera.
// The same Avatar and bike are used to draw other players online (see net.js).
import * as THREE from 'three';
import { part, mergeParts, BOX } from './geom.js';

export const LOOKS = {
  skin: ['#f2d0b5', '#e2b48f', '#c68c63', '#a26a45', '#6e4630', '#4b2f22'],
  hair: ['short', 'long', 'bun', 'curly', 'buzz'],
  hairColor: ['#2a1f1a', '#5a3b26', '#8b5a2b', '#c9a16b', '#e3d0a1', '#a33b2a', '#1e2a44'],
  top: ['hoodie', 'tshirt', 'jacket'],
  topColor: ['#003e74', '#0b1f3f', '#7a1f2b', '#2f5f3a', '#e5e2da', '#d8a33d', '#5b6470', '#c75b3b'],
  legColor: ['#2c3a55', '#1f2228', '#6b6255', '#3f4f3a', '#8b8c8f'],
};
export const DEFAULT_LOOK = { name: '', skin: '#e2b48f', hair: 'short', hairColor: '#2a1f1a', top: 'hoodie', topColor: '#003e74', legColor: '#2c3a55' };

export function randomLook(name = '') {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  return {
    name, skin: pick(LOOKS.skin), hair: pick(LOOKS.hair), hairColor: pick(LOOKS.hairColor),
    top: pick(LOOKS.top), topColor: pick(LOOKS.topColor), legColor: pick(LOOKS.legColor),
  };
}

// Each moving body part is one merged mesh with vertex colours, so a character costs about 7 draw calls.
const AV_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const TORUS = new THREE.TorusGeometry(0.34, 0.035, 6, 18);
const B = (c, sx, sy, sz, x = 0, y = 0, z = 0, rx = 0) => part(BOX, c, { x, y, z, sx, sy, sz, rx });
function darker(hex, k = 0.75) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return '#' + c.getHexString();
}

export class Avatar {
  constructor(look, { shadows = true } = {}) {
    this.root = new THREE.Group();
    this.phase = 0;
    this.shadows = shadows;
    this.setLook(look);
  }

  mesh(parts) {
    const m = new THREE.Mesh(mergeParts(parts), AV_MAT);
    m.castShadow = this.shadows;
    return m;
  }

  dispose() {
    this.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
  }

  setLook(look) {
    this.look = { ...DEFAULT_LOOK, ...look };
    this.dispose();
    for (const c of [...this.root.children]) this.root.remove(c);
    const L = this.look;
    const sleeve = L.top === 'tshirt' ? L.skin : L.topColor;
    const body = (this.body = new THREE.Group());
    this.root.add(body);

    this.legL = new THREE.Group();
    this.legR = new THREE.Group();
    for (const [g, x] of [[this.legL, -0.1], [this.legR, 0.1]]) {
      g.position.set(x, 0.9, 0);
      g.add(this.mesh([B(L.legColor, 0.15, 0.84, 0.17, 0, -0.42, 0), B('#1d1d22', 0.16, 0.09, 0.27, 0, -0.86, 0.04)]));
      body.add(g);
    }
    body.add(this.mesh([B(L.legColor, 0.34, 0.14, 0.2, 0, 0.92, 0)]));

    const torso = (this.torso = new THREE.Group());
    torso.position.set(0, 0.92, 0);
    body.add(torso);
    const tp = [B(L.topColor, 0.38, 0.56, 0.23, 0, 0.3, 0)];
    if (L.top === 'hoodie') {
      tp.push(B(L.topColor, 0.3, 0.14, 0.09, 0, 0.5, -0.15));
      tp.push(B(darker(L.topColor, 0.82), 0.22, 0.12, 0.02, 0, 0.12, 0.12));
    }
    if (L.top === 'jacket') {
      tp.push(B(darker(L.topColor, 0.7), 0.035, 0.5, 0.02, 0, 0.3, 0.118));
      tp.push(B(darker(L.topColor, 0.85), 0.3, 0.07, 0.25, 0, 0.56, 0));
    }
    tp.push(B('#1b2433', 0.3, 0.36, 0.13, 0, 0.3, -0.18));
    torso.add(this.mesh(tp));

    this.armL = new THREE.Group();
    this.armR = new THREE.Group();
    for (const [g, x] of [[this.armL, -0.255], [this.armR, 0.255]]) {
      g.position.set(x, 0.5, 0);
      g.add(this.mesh([
        B(L.topColor, 0.11, 0.3, 0.13, 0, -0.15, 0),
        B(sleeve, 0.1, 0.32, 0.12, 0, -0.46, 0),
        B(L.skin, 0.09, 0.1, 0.1, 0, -0.67, 0),
      ]));
      torso.add(g);
    }

    const head = (this.head = new THREE.Group());
    head.position.set(0, 0.6, 0);
    torso.add(head);
    const hp = [
      B(L.skin, 0.11, 0.08, 0.11, 0, 0.02, 0),
      B(L.skin, 0.24, 0.27, 0.25, 0, 0.19, 0),
      B('#202024', 0.04, 0.04, 0.02, -0.055, 0.21, 0.126),
      B('#202024', 0.04, 0.04, 0.02, 0.055, 0.21, 0.126),
    ];
    const hc = L.hairColor;
    const cap = () => hp.push(B(hc, 0.26, 0.08, 0.27, 0, 0.35, -0.005));
    switch (L.hair) {
      case 'long':
        cap();
        hp.push(B(hc, 0.27, 0.36, 0.07, 0, 0.17, -0.12));
        hp.push(B(hc, 0.03, 0.22, 0.2, -0.13, 0.22, -0.02));
        hp.push(B(hc, 0.03, 0.22, 0.2, 0.13, 0.22, -0.02));
        break;
      case 'bun':
        cap();
        hp.push(B(hc, 0.26, 0.14, 0.06, 0, 0.27, -0.11));
        hp.push(B(hc, 0.12, 0.11, 0.12, 0, 0.42, -0.08));
        break;
      case 'curly':
        hp.push(B(hc, 0.31, 0.14, 0.31, 0, 0.36, -0.01));
        hp.push(B(hc, 0.3, 0.18, 0.07, 0, 0.25, -0.13));
        break;
      case 'buzz':
        hp.push(B(hc, 0.25, 0.03, 0.26, 0, 0.33, 0));
        break;
      default:
        cap();
        hp.push(B(hc, 0.26, 0.14, 0.06, 0, 0.27, -0.11));
    }
    head.add(this.mesh(hp));
  }

  animate(dt, speed, onGround, riding) {
    const k = Math.min(1, speed / 3.4);
    this.phase += dt * (riding ? 1.5 + speed * 0.9 : 3 + speed * 2.2);
    const body = this.body;
    if (riding) {
      const s = Math.sin(this.phase);
      this.legL.rotation.x = -1.15 + s * 0.45;
      this.legR.rotation.x = -1.15 - s * 0.45;
      this.armL.rotation.x = this.armR.rotation.x = -1.0;
      this.torso.rotation.x = 0.28;
      body.position.set(0, 0.08, -0.2);
    } else if (!onGround) {
      this.legL.rotation.x = -0.55;
      this.legR.rotation.x = 0.25;
      this.armL.rotation.x = -0.9;
      this.armR.rotation.x = 0.4;
      this.torso.rotation.x = 0.05;
      body.position.set(0, 0, 0);
    } else {
      const s = Math.sin(this.phase) * k;
      this.legL.rotation.x = s * 0.75;
      this.legR.rotation.x = -s * 0.75;
      this.armL.rotation.x = -s * 0.6;
      this.armR.rotation.x = s * 0.6;
      this.torso.rotation.x = speed > 4.5 ? 0.18 : 0.03 * k;
      body.position.set(0, Math.abs(Math.cos(this.phase)) * 0.04 * k, 0);
    }
  }
}

/** A red bike as one merged mesh. */
export function makeBike(shadows = true) {
  const frame = '#c8262b', dark = '#1f1f24';
  const p = [];
  for (const z of [0.52, -0.52]) p.push(part(TORUS, dark, { y: 0.36, z, ry: Math.PI / 2 }));
  const tube = (sx, sy, sz, x, y, z, rx = 0, c = frame) => p.push(B(c, sx, sy, sz, x, y, z, rx));
  tube(0.045, 0.045, 0.82, 0, 0.8, 0.02);
  tube(0.045, 0.045, 0.85, 0, 0.58, 0.2, 0.55);
  tube(0.04, 0.42, 0.04, 0, 0.7, -0.2, -0.25);
  tube(0.13, 0.05, 0.26, 0, 0.95, -0.24, 0, dark);
  tube(0.04, 0.04, 0.55, 0, 0.38, -0.26);
  tube(0.04, 0.5, 0.04, 0, 0.62, 0.5, 0.2);
  tube(0.52, 0.035, 0.035, 0, 1.05, 0.44, 0, dark);
  tube(0.3, 0.2, 0.25, 0, 0.98, 0.68, 0, '#3a3d42');
  const g = new THREE.Group();
  const m = new THREE.Mesh(mergeParts(p), AV_MAT);
  m.castShadow = shadows;
  g.add(m);
  return g;
}

function lerpAngle(a, b, t) {
  const d = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return a + d * t;
}

export class Player {
  constructor(world, look) {
    this.world = world;
    this.avatar = new Avatar(look);
    this.bike = makeBike();
    this.bike.visible = false;
    this.object = new THREE.Group();
    this.object.add(this.avatar.root, this.bike);
    this.pos = new THREE.Vector3();
    this.vy = 0;
    this.yaw = 0;
    this.speed = 0;
    this.onGround = true;
    this.riding = false;
  }

  place(x, z, y = 0, yaw = this.yaw) {
    this.pos.set(x, y, z);
    this.vy = 0;
    this.speed = 0;
    this.yaw = yaw;
    this.object.position.copy(this.pos);
    this.object.rotation.y = yaw;
  }

  setRiding(on) {
    this.riding = on;
    this.bike.visible = on;
  }

  update(dt, input, camYaw) {
    let mx = 0, mz = 0;
    const ix = input.moveX, iy = input.moveY;
    if (ix || iy) {
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
      mx = fx * iy + rx * ix;
      mz = fz * iy + rz * ix;
      const l = Math.hypot(mx, mz);
      if (l > 1) { mx /= l; mz /= l; }
    }
    const mag = Math.hypot(mx, mz);
    const top = this.riding ? (input.sprint ? 12 : 8.5) : input.sprint ? 6.8 : 3.4;
    const target = top * mag;
    const acc = target > this.speed ? (this.riding ? 6 : 16) : this.riding ? 9 : 22;
    this.speed += Math.sign(target - this.speed) * Math.min(Math.abs(target - this.speed), acc * dt);
    if (mag > 0.05) this.yaw = lerpAngle(this.yaw, Math.atan2(mx, mz), 1 - Math.exp(-dt * (this.riding ? 3.4 : 14)));
    let vx, vz;
    if (this.riding || mag < 0.05) { vx = Math.sin(this.yaw); vz = Math.cos(this.yaw); } else { vx = mx / mag; vz = mz / mag; }
    const dx = vx * this.speed * dt, dz = vz * this.speed * dt;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2));
    for (let i = 0; i < steps; i++) {
      this.pos.x += dx / steps;
      this.pos.z += dz / steps;
      this.world.collide(this.pos, 0.35);
    }
    this.world.clampToBounds(this.pos);

    const wasOnGround = this.onGround;
    if (input.consume('jump') && this.onGround) this.vy = this.riding ? 4.0 : 5.6;
    this.vy = Math.max(-40, this.vy - 16 * dt);
    this.pos.y += this.vy * dt;
    const g = this.world.groundAt(this.pos.x, this.pos.z, this.pos.y);
    // stay on the ground walking down slopes; drops bigger than a step still fall
    if (this.pos.y <= g || (wasOnGround && this.vy <= 0 && this.pos.y - g < 0.45)) {
      this.pos.y = g;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = this.pos.y - g < 0.06;
    }
    this.object.position.copy(this.pos);
    this.object.rotation.y = this.yaw;
    this.avatar.animate(dt, this.speed, this.onGround, this.riding);
  }
}

export class CameraRig {
  constructor(camera, world) {
    this.camera = camera;
    this.world = world;
    this.yaw = 0;
    this.pitch = 0.28;
    this.dist = 6.5;
    this.first = false;
    this.head = new THREE.Vector3();
    this.tmp = new THREE.Vector3();
  }

  look(dx, dy, invert) {
    this.yaw -= dx * 0.0032;
    this.pitch += (invert ? -dy : dy) * 0.0028;
    this.pitch = THREE.MathUtils.clamp(this.pitch, this.first ? -1.2 : -0.35, 1.35);
  }

  zoom(delta) {
    this.dist = THREE.MathUtils.clamp(this.dist * Math.exp(delta * 0.0012), 2.2, 18);
  }

  update(player) {
    const head = this.head.set(player.pos.x, player.pos.y + (player.riding ? 1.75 : 1.6), player.pos.z);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    if (this.first || this.world.studyLift?.inside || this.world.libraryPlatform?.inside || this.world.sherfieldPlatform?.inside ||
        this.world.huxleyLift?.inside || this.world.blackettLift?.inside || this.world.flemingLift?.inside || this.world.businessLift?.inside || this.world.bessemerPassengerLift?.inside) {
      player.avatar.root.visible = false;
      this.camera.position.set(head.x, head.y + 0.12, head.z);
      this.tmp.set(head.x - Math.sin(this.yaw) * cp, head.y + 0.12 - sp, head.z - Math.cos(this.yaw) * cp);
      this.camera.lookAt(this.tmp);
      return;
    }
    player.avatar.root.visible = true;
    const ox = Math.sin(this.yaw) * cp * this.dist, oy = sp * this.dist, oz = Math.cos(this.yaw) * cp * this.dist;
    let t = 1;
    const steps = Math.ceil(this.dist / 0.35);
    for (let i = 1; i <= steps; i++) {
      const f = i / steps;
      if (this.world.solidAt(head.x + ox * f, head.z + oz * f, head.y + oy * f)) {
        t = Math.max(0.08, (i - 1.5) / steps);
        break;
      }
    }
    const cx = head.x + ox * t, cz = head.z + oz * t;
    const ground=this.world.basementFloor?.(cx,cz,player.pos.y)??this.world.heightAt(cx,cz);
    this.camera.position.set(cx, Math.max(ground + 0.35, head.y + oy * t), cz);
    this.camera.lookAt(head);
  }
}

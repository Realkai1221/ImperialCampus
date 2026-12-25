// Keyboard, mouse (with pointer lock) and touch controls.
const KEYMAP = {
  Space: 'jump', KeyE: 'act', KeyB: 'bike', KeyV: 'view', KeyM: 'map', KeyG: 'guide', KeyL: 'dash', KeyY: 'north',
  Backquote: 'fps', Escape: 'menu', KeyP: 'photo', KeyT: 'time',
};

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.queue = new Set();
    this.lookDX = 0;
    this.lookDY = 0;
    this.wheel = 0;
    this.stick = { x: 0, y: 0 };
    this.run = false;
    this.enabled = false; // looking around and zooming
    this.allowLock = true; // pointer lock while playing
    this.onAction = null;
    this.touch = matchMedia('(pointer: coarse)').matches;

    addEventListener('keydown', (e) => {
      const t = e.target;
      if (e.code !== 'Escape' && t?.closest?.('input, select, textarea')) return;
      if (e.code === 'Space' && t?.closest?.('button')) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code);
      if (e.repeat) return;
      const a = KEYMAP[e.code];
      if (a === 'jump' && this.allowLock) this.queue.add('jump');
      if (a && this.onAction) this.onAction(a);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('mousedown', () => {
      if (!this.enabled || this.touch) return;
      this.dragging = true;
      if (this.allowLock && document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        try {
          const r = canvas.requestPointerLock();
          if (r && r.catch) r.catch(() => {});
        } catch { /* pointer lock unavailable: dragging still works */ }
      }
    });
    addEventListener('mouseup', () => { this.dragging = false; });
    addEventListener('mousemove', (e) => {
      if (!this.enabled) return;
      if (document.pointerLockElement === canvas || this.dragging) {
        this.lookDX += e.movementX || 0;
        this.lookDY += e.movementY || 0;
      }
    });
    canvas.addEventListener('wheel', (e) => {
      if (!this.enabled) return;
      this.wheel += e.deltaY;
      e.preventDefault();
    }, { passive: false });
    if (this.touch) this.setupTouch();
  }

  setupTouch() {
    const stick = document.getElementById('stick');
    const knob = document.getElementById('stick-knob');
    let sid = null, cx = 0, cy = 0;
    const move = (dx, dy) => {
      const r = 54, l = Math.hypot(dx, dy), k = l > r ? r / l : 1;
      dx *= k; dy *= k;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.stick.x = dx / r;
      this.stick.y = -dy / r;
    };
    stick.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0];
      sid = t.identifier;
      const r = stick.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
      move(t.clientX - cx, t.clientY - cy);
      e.preventDefault();
    }, { passive: false });
    stick.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) if (t.identifier === sid) move(t.clientX - cx, t.clientY - cy);
      e.preventDefault();
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === sid) { sid = null; this.stick.x = this.stick.y = 0; knob.style.transform = ''; }
      }
    };
    stick.addEventListener('touchend', end);
    stick.addEventListener('touchcancel', end);

    let lid = null, lx = 0, ly = 0;
    this.canvas.addEventListener('touchstart', (e) => {
      if (lid !== null) return;
      const t = e.changedTouches[0];
      lid = t.identifier; lx = t.clientX; ly = t.clientY;
    }, { passive: true });
    this.canvas.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== lid || !this.enabled) continue;
        this.lookDX += (t.clientX - lx) * 1.8;
        this.lookDY += (t.clientY - ly) * 1.8;
        lx = t.clientX; ly = t.clientY;
      }
      e.preventDefault();
    }, { passive: false });
    const lend = (e) => { for (const t of e.changedTouches) if (t.identifier === lid) lid = null; };
    this.canvas.addEventListener('touchend', lend);
    this.canvas.addEventListener('touchcancel', lend);

    const btn = (id, fn) => {
      const b = document.getElementById(id);
      b.addEventListener('touchstart', (e) => { e.preventDefault(); fn(b); }, { passive: false });
      b.addEventListener('click', () => fn(b));
    };
    btn('t-jump', () => this.queue.add('jump'));
    btn('t-act', () => this.onAction && this.onAction('act'));
    btn('t-map', () => this.onAction && this.onAction('map'));
    btn('t-dash', () => this.onAction && this.onAction('dash'));
    btn('t-photo', () => this.onAction && this.onAction('photo'));
    btn('t-run', (b) => { this.run = !this.run; b.classList.toggle('on', this.run); });
  }

  get moveX() {
    const k = this.keys;
    const x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    return x || this.stick.x;
  }

  get moveY() {
    const k = this.keys;
    const y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    return y || this.stick.y;
  }

  get sprint() { return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.run; }

  consume(action) {
    if (!this.queue.has(action)) return false;
    this.queue.delete(action);
    return true;
  }

  takeLook() {
    const r = [this.lookDX, this.lookDY];
    this.lookDX = this.lookDY = 0;
    return r;
  }

  takeWheel() {
    const w = this.wheel;
    this.wheel = 0;
    return w;
  }

  releaseLock() {
    if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
  }
}

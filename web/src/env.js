// Sky, sun, live London time and weather, rain and stars.
import * as THREE from 'three';

const RAD = Math.PI / 180;
const LAT = 51.4984, LON = -0.1769; // Queen's Tower

/** Sun altitude and azimuth (radians; azimuth clockwise from north) for a date at LAT/LON. */
export function sunPosition(date) {
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const g = (357.529 + 0.98560028 * d) * RAD;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * d) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (((18.697374558 + 24.06570982441908 * d) % 24) + 24) % 24;
  const H = (gmst * 15 + LON) * RAD - ra;
  const lat = LAT * RAD;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(H));
  return { alt, az: (az + Math.PI * 2) % (Math.PI * 2) };
}

// ------------------------------------------------------------------ London clock helpers
let londonFmt = null;
function londonParts(d) {
  try {
    londonFmt ||= new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    const p = {};
    for (const x of londonFmt.formatToParts(d)) p[x.type] = x.value;
    return { y: +p.year, mo: +p.month, d: +p.day, h: +p.hour % 24, mi: +p.minute };
  } catch {
    return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
  }
}

/** Minutes after midnight on London clocks right now. */
export function londonNowMinutes() {
  const p = londonParts(new Date());
  return p.h * 60 + p.mi;
}

/** The moment today when London clocks show `minutes` after midnight (works in both GMT and BST). */
export function londonDateAt(minutes) {
  const p = londonParts(new Date());
  const t = Date.UTC(p.y, p.mo - 1, p.d) + minutes * 60000;
  const q = londonParts(new Date(t));
  let diff = q.h * 60 + q.mi - (((minutes % 1440) + 1440) % 1440);
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  return new Date(t - diff * 60000);
}

export function fmtMinutes(m) {
  m = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

let sunCache = null;
/** Today's sunrise, midday (highest sun) and sunset in London, as minutes after midnight. */
export function sunTimes() {
  const p = londonParts(new Date());
  const key = `${p.y}-${p.mo}-${p.d}`;
  if (sunCache && sunCache.key === key) return sunCache;
  const horizon = -0.833 * RAD;
  let rise = null, set = null, noon = 720, best = -Infinity, prev = null;
  for (let m = 0; m <= 1440; m += 5) {
    const a = sunPosition(londonDateAt(m)).alt;
    if (a > best) { best = a; noon = m; }
    if (prev !== null) {
      if (rise === null && prev < horizon && a >= horizon) rise = m;
      if (rise !== null && set === null && prev >= horizon && a < horizon) set = m;
    }
    prev = a;
  }
  sunCache = { key, rise: rise ?? 360, noon, set: set ?? 1080 };
  return sunCache;
}

const WMO = {
  0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog',
  51: 'Drizzle', 53: 'Drizzle', 55: 'Drizzle', 56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers',
  85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
};

// sky key colours by sun altitude (degrees): [alt, zenith, horizon]
const SKY = [
  [-18, '#04070f', '#0b1222'],
  [-8, '#0a1430', '#1e2848'],
  [-2, '#22356b', '#c77a6a'],
  [4, '#3d64a8', '#f0b38c'],
  [12, '#4f86c6', '#c8dcef'],
  [40, '#3f7cc4', '#c0d7ee'],
];
const ca = new THREE.Color(), cb = new THREE.Color();
function skyAt(altDeg, out1, out2) {
  let i = 0;
  while (i < SKY.length - 2 && altDeg > SKY[i + 1][0]) i++;
  const [a0, z0, h0] = SKY[i];
  const [a1, z1, h1] = SKY[i + 1];
  const t = THREE.MathUtils.clamp((altDeg - a0) / (a1 - a0), 0, 1);
  out1.copy(ca.set(z0)).lerp(cb.set(z1), t);
  out2.copy(ca.set(h0)).lerp(cb.set(h1), t);
}

export function londonMonth() {
  try {
    return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', month: 'numeric' }).format(new Date())) - 1;
  } catch {
    return new Date().getMonth();
  }
}

export function seasonFor(month) {
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

export class Env {
  constructor(scene, renderer, { quality = 'high' } = {}) {
    this.scene = scene;
    this.quality = quality;
    this.timeMode = 'live'; // 'live' follows London clocks; 'custom' uses customMinutes (today, London time)
    this.customMinutes = 750;
    this.weatherMode = 'live';
    this.live = null; // weather from Open-Meteo
    this.night = 0;
    this.cloud = 0.6;
    this.rain = 0;

    this.uniforms = {
      top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, bottom: { value: new THREE.Color('#2c2a2a') },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color('#fff2d8') }, sunAmt: { value: 1 },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunAmt; varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          vec3 c = d.y > 0.0 ? mix(horizon, top, pow(clamp(d.y, 0.0, 1.0), 0.55)) : mix(horizon, bottom, clamp(-d.y * 3.0, 0.0, 1.0));
          float s = max(dot(d, normalize(sunDir)), 0.0);
          c += sunCol * (pow(s, 900.0) * 4.0 + pow(s, 14.0) * 0.35) * sunAmt;
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), skyMat);
    this.sky.renderOrder = -1000;
    this.sky.frustumCulled = false;
    scene.add(this.sky);

    // stars
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = Math.random() * Math.PI * 2, v = Math.acos(Math.random() * 0.95);
      pos.set([Math.cos(u) * Math.sin(v) * 2200, Math.cos(v) * 2200, Math.sin(u) * Math.sin(v) * 2200], i * 3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false });
    this.stars = new THREE.Points(sg, this.starMat);
    this.stars.renderOrder = -999;
    this.stars.frustumCulled = false;
    scene.add(this.stars);

    this.hemi = new THREE.HemisphereLight('#bcd3ee', '#8a8272', 1.1);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff2d8', 2.4);
    this.sun.castShadow = quality === 'high';
    if (this.sun.castShadow) {
      const s = this.sun.shadow;
      s.mapSize.set(2048, 2048);
      s.camera.left = -75; s.camera.right = 75; s.camera.top = 75; s.camera.bottom = -75;
      s.camera.near = 1; s.camera.far = 700;
      s.bias = -0.0006;
      s.normalBias = 0.09;
    }
    scene.add(this.sun, this.sun.target);
    scene.fog = new THREE.Fog('#cfe1f2', 150, 1100);

    // rain
    const N = quality === 'high' ? 2600 : 1200;
    this.drops = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) this.drops.set([(Math.random() - 0.5) * 70, Math.random() * 32, (Math.random() - 0.5) * 70], i * 3);
    this.rainPos = new Float32Array(N * 6);
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    this.rainMesh = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#c3ccd6', transparent: true, opacity: 0.5, depthWrite: false }));
    this.rainMesh.frustumCulled = false;
    this.rainMesh.visible = false;
    scene.add(this.rainMesh);

    this.sunDir = new THREE.Vector3();
    this.moonDir = new THREE.Vector3();
    this.fetchWeather();
    setInterval(() => this.fetchWeather(), 15 * 60 * 1000);
  }

  async fetchWeather() {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,cloud_cover&timezone=Europe%2FLondon`;
      const r = await fetch(url);
      if (!r.ok) throw new Error(String(r.status));
      const c = (await r.json()).current;
      this.live = { temp: c.temperature_2m, code: c.weather_code, cloud: (c.cloud_cover ?? 60) / 100 };
    } catch {
      this.live = null;
    }
  }

  weatherState() {
    const mode = this.weatherMode;
    if (mode === 'clear') return { cloud: 0.1, rain: 0, fog: 0, text: 'Clear' };
    if (mode === 'cloudy') return { cloud: 0.95, rain: 0, fog: 0, text: 'Overcast' };
    if (mode === 'rain') return { cloud: 1, rain: 1, fog: 0, text: 'Rain' };
    const w = this.live;
    if (!w) return { cloud: 0.6, rain: 0, fog: 0, text: '' };
    const code = w.code;
    const rain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95 ? (code === 51 || code === 61 || code === 80 ? 0.55 : 1) : 0;
    const snow = (code >= 71 && code <= 77) || code === 85 || code === 86 ? 1 : 0;
    return { cloud: Math.max(w.cloud, rain || snow ? 0.9 : 0), rain: rain || snow, snow, fog: code === 45 || code === 48 ? 1 : 0, text: WMO[code] || '', temp: w.temp };
  }

  /** Text for the HUD clock: London time and weather. */
  label() {
    const custom = this.timeMode === 'custom';
    const time = fmtMinutes(custom ? this.customMinutes : londonNowMinutes());
    const w = this.weatherState();
    const parts = [];
    if (w.text) parts.push(w.text);
    if (this.weatherMode === 'live' && this.live) parts.push(`${Math.round(this.live.temp)}°C`);
    return { time, weather: parts.join(' · ') || 'London', custom };
  }

  update(dt, focus, camera) {
    const sp = sunPosition(this.timeMode === 'custom' ? londonDateAt(this.customMinutes) : new Date());
    const altDeg = sp.alt / RAD;
    const w = this.weatherState();
    this.cloud += (w.cloud - this.cloud) * Math.min(1, dt * 0.5);
    this.rain += (w.rain - this.rain) * Math.min(1, dt * 0.5);

    this.sunDir.set(Math.cos(sp.alt) * Math.sin(sp.az), Math.sin(sp.alt), -Math.cos(sp.alt) * Math.cos(sp.az));
    const night = THREE.MathUtils.smoothstep(-altDeg, -4, 6);
    this.night = Math.min(1, night + this.rain * 0.12 * (1 - night));

    // sky colours, greyed by cloud
    const U = this.uniforms;
    skyAt(altDeg, U.top.value, U.horizon.value);
    const grey = THREE.MathUtils.clamp(this.cloud * 0.85 + this.rain * 0.15, 0, 1);
    const dayGrey = ca.set('#8e98a4').lerp(cb.set('#141a26'), night);
    U.top.value.lerp(dayGrey, grey * 0.85);
    const horGrey = ca.set('#c9ced3').lerp(cb.set('#2a3040'), night);
    U.horizon.value.lerp(horGrey, grey * 0.75);
    if (this.rain > 0.05) { U.top.value.multiplyScalar(1 - this.rain * 0.18); U.horizon.value.multiplyScalar(1 - this.rain * 0.12); }
    U.bottom.value.copy(U.horizon.value).multiplyScalar(0.6);
    U.sunDir.value.copy(this.sunDir);
    U.sunAmt.value = (1 - grey * 0.9) * THREE.MathUtils.smoothstep(altDeg, -3, 2);
    U.sunCol.value.set(altDeg < 8 ? '#ffb27a' : '#fff1d6');

    // lights
    const day = 1 - night;
    const sunUp = THREE.MathUtils.smoothstep(altDeg, -2, 8);
    this.sun.color.set(altDeg < 10 ? '#ffc08a' : '#fff3dc');
    this.sun.intensity = (2.5 * (1 - grey * 0.72)) * sunUp + 0.14 * night;
    if (sunUp < 0.05) { this.sun.color.set('#9fb3d9'); }
    this.hemi.intensity = 0.25 + day * (1.2 + grey * 0.5);
    this.hemi.color.copy(U.top.value).lerp(ca.set('#ffffff'), 0.45);
    this.hemi.groundColor.set(night > 0.5 ? '#2a2a33' : '#8a8272');

    const dir = sunUp >= 0.05 ? this.sunDir : this.moonDir.set(-this.sunDir.x, Math.abs(this.sunDir.y) + 0.4, -this.sunDir.z).normalize();
    const fx = Math.round(focus.x / 2) * 2, fz = Math.round(focus.z / 2) * 2;
    const fy = Math.round((focus.y || 0) / 2) * 2;
    this.sun.position.set(fx + dir.x * 320, fy + Math.max(40, dir.y * 320), fz + dir.z * 320);
    this.sun.target.position.set(fx, fy, fz);

    // fog
    const f = this.scene.fog;
    f.color.copy(U.horizon.value);
    f.near = 220 - grey * 120 - this.rain * 50 - w.fog * 100;
    f.far = 1500 - grey * 650 - this.rain * 250 - w.fog * 500;

    // stars
    this.starMat.opacity = night * (1 - grey) * 0.9;
    this.sky.position.copy(camera.position);
    this.stars.position.copy(camera.position);

    // rain
    this.rainMesh.visible = this.rain > 0.03;
    if (this.rainMesh.visible) {
      const D = this.drops, P = this.rainPos, n = D.length / 3;
      const snow = w.snow;
      const fall = snow ? 2.2 : 17, len = snow ? 0.08 : 0.55;
      this.rainMesh.material.opacity = (snow ? 0.9 : 0.45) * Math.min(1, this.rain * 1.4);
      this.rainMesh.material.color.set(snow ? '#ffffff' : '#c3ccd6');
      const active = Math.floor(n * Math.min(1, this.rain));
      for (let i = 0; i < n; i++) {
        let y = D[i * 3 + 1] - fall * dt;
        if (y < 0) {
          y += 32;
          D[i * 3] = (Math.random() - 0.5) * 70;
          D[i * 3 + 2] = (Math.random() - 0.5) * 70;
        }
        D[i * 3 + 1] = y;
        const x = D[i * 3], z = D[i * 3 + 2];
        const yy = i < active ? y : -100;
        P[i * 6] = x; P[i * 6 + 1] = yy; P[i * 6 + 2] = z;
        P[i * 6 + 3] = x + 0.08; P[i * 6 + 4] = yy - len; P[i * 6 + 5] = z;
      }
      this.rainMesh.geometry.attributes.position.needsUpdate = true;
      this.rainMesh.position.set(camera.position.x, camera.position.y - 12, camera.position.z);
    }
  }
}

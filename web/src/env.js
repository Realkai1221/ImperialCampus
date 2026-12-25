// Sky, clouds, sun and shadows, live London time and weather, rain and stars.
import * as THREE from 'three';
import { CSM } from 'three/addons/csm/CSM.js';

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
  [12, '#346db0', '#dfecfc'],
  [40, '#2d63a1', '#cedff2'],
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
    this.wet = -1; // how wet the ground is: rises over a minute of rain, dries over several minutes

    this.uniforms = {
      top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, bottom: { value: new THREE.Color('#2c2a2a') },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color('#fff2d8') }, sunAmt: { value: 1 },
      glowCol: { value: new THREE.Color('#ff9a5a') }, glowAmt: { value: 0 },
      cloud: { value: 0.5 }, cloudLit: { value: new THREE.Color('#ffffff') }, cloudDark: { value: new THREE.Color('#b8c0ca') },
      time: { value: 0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      defines: quality === 'low' ? { LIGHT_SKY: 1 } : {},
      uniforms: this.uniforms,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunAmt;
        uniform vec3 glowCol; uniform float glowAmt; uniform float cloud; uniform vec3 cloudLit; uniform vec3 cloudDark; uniform float time;
        varying vec3 vDir;
        float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vnoise(vec2 p) {
          vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
        }
        float fbm(vec2 p) {
          float a = 0.5, s = 0.0;
          for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.624,1.218,-1.218,1.624)*p + vec2(17.1, 9.2); a *= 0.515; }
          return s;
        }
        void main(){
          vec3 d = normalize(vDir);
          vec3 sd = normalize(sunDir);
          vec3 c = d.y > 0.0 ? mix(horizon, top, 1.0 - pow(1.0-clamp(d.y,0.,1.), 2.8)) : mix(horizon, bottom, clamp(-d.y * 3.0, 0.0, 1.0));
          float s = max(dot(d, sd), 0.0);
          // warm band along the horizon on the sun's side at sunrise and sunset
          float az = max(dot(normalize(d.xz + 1e-5), normalize(sd.xz + 1e-5)), 0.0);
          c += glowCol * glowAmt * pow(1.0 - clamp(abs(d.y), 0.0, 1.0), 7.0) * (0.35 + 0.65 * pow(az, 3.0));
          // Two projected cloud layers. Compare a nearby sunward sample to
          // pick up the bright rim of a bank and retain cooler, denser bases.
          float cov = 0.0;
          if (d.y > 0.0 && cloud > 0.02) {
            // Compress the projection near the horizon. A small curl breaks
            // up the radial streaks produced by a flat infinite sky plane.
            vec2 ray = d.xz / (.34 + .66 * d.y);
            vec2 warp = vec2(vnoise(ray*8.5+time*.006),vnoise(ray*10.1+11.+time*.008));
            ray += (warp-.5)*.066;
            vec2 uv = ray * 2.62 + vec2(23.6,14.2) + vec2(.0051,.0019) * time;
            float n = fbm(uv) + .029*(vnoise(uv*35.)-.5);
            float limit = .704 - cloud * .452;
            float fade = smoothstep(.012,.21,d.y);
            float edge = smoothstep(limit-.066,limit+.061,n);
            float shade = smoothstep(limit-.04,limit+.24,n);
            float rim = .5;
            #ifndef LIGHT_SKY
              float lit = fbm(uv + .11 * sd.xz + .045 * d.xz);
              rim = clamp(.46 + 3.6 * (n-lit),.0,1.);
              float cirrus = fbm(ray * vec2(3.1,5.8) + vec2(.002,.0006)*time);
              c = mix(c,cloudLit,fade*.21*smoothstep(.51,.78,cirrus));
            #endif
            cov = edge * fade;
            vec3 body = mix(cloudDark,cloudLit,clamp(.45 + .75*rim - .59*shade,0.,1.));
            body += sunCol * sunAmt * (.16+.66*pow(s,6.))*(1.-shade);
            c = mix(c,body,cov);
          }
          // Small solar disc and broad forward scattering in the damp air.
          float disc = smoothstep(.999972,.999994,s);
          c += sunCol * (disc*12. + pow(s,480.)*1.3 + pow(s,10.)*.38) * sunAmt * (1.-cov*.94);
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
    this.starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, depthTest: true, fog: false });
    this.stars = new THREE.Points(sg, this.starMat);
    this.stars.renderOrder = -999;
    this.stars.frustumCulled = false;
    scene.add(this.stars);

    this.hemi = new THREE.HemisphereLight('#bcd3ee', '#8a8272', 1.1);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff2d8', 2.4);
    this.sun.castShadow = quality === 'medium'; // 'high' uses cascaded shadows instead: see useCascades()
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
    const N = quality !== 'low' ? 2600 : 1200;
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

  /** Shadows across the whole view: three shadow maps (near, middle, far) that follow the camera. High quality only. */
  useCascades(camera) {
    this.csm = new CSM({
      camera, parent: this.scene, cascades: 3, maxFar: 700, mode: 'custom', shadowMapSize: 2048,
      customSplitsCallback: (n, near, far, out) => { out.push(45 / far, 190 / far, 1); },
      lightDirection: new THREE.Vector3(-0.5, -1, -0.3).normalize(), lightIntensity: 2.4, lightMargin: 260, lightFar: 3000,
    });
    this.csm.fade = true;
    const normalBias = [0.04, 0.14, 0.5], bias = [-0.0002, -0.0004, -0.0008];
    this.csm.lights.forEach((l, i) => { l.shadow.normalBias = normalBias[i]; l.shadow.bias = bias[i]; });
    this.scene.remove(this.sun); // the cascade lights take over from the single sun
    this.csm.updateFrustums();
  }

  /** Every lit material has to know about the cascades, or it would be lit by all three of their lights. */
  setupMaterials(root) {
    if (!this.csm) return;
    root.traverse((o) => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) {
        if (m.userData.csm || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial)) continue;
        const before = m.onBeforeCompile;
        this.csm.setupMaterial(m);
        const csmHook = m.onBeforeCompile;
        m.onBeforeCompile = (shader, renderer) => { before.call(m, shader, renderer); csmHook.call(m, shader, renderer); };
        m.userData.csm = true;
        m.needsUpdate = true;
      }
    });
  }

  resize() { if (this.csm) this.csm.updateFrustums(); }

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
    const wetGoal = Math.min(1, w.rain * 1.6);
    if (this.wet < 0) { if (this.weatherMode !== 'live' || this.live) this.wet = wetGoal; } // start as the weather already is
    else this.wet += (wetGoal - this.wet) * Math.min(1, dt * (wetGoal > this.wet ? 0.02 : 0.003));

    this.sunDir.set(Math.cos(sp.alt) * Math.sin(sp.az), Math.sin(sp.alt), -Math.cos(sp.alt) * Math.cos(sp.az));
    const night = THREE.MathUtils.smoothstep(-altDeg, -4, 6);
    this.night = Math.min(1, night + this.rain * 0.12 * (1 - night));

    // sky colours, greyed by cloud
    const U = this.uniforms;
    skyAt(altDeg, U.top.value, U.horizon.value);
    // the cloud layer shows broken cloud itself; the whole sky only turns grey as it becomes overcast
    const grey = THREE.MathUtils.clamp(THREE.MathUtils.smoothstep(this.cloud, 0.4, 0.95) * 0.92 + this.rain * 0.2, 0, 1);
    const dayGrey = ca.set('#8e98a4').lerp(cb.set('#141a26'), night);
    U.top.value.lerp(dayGrey, grey * 0.85);
    const horGrey = ca.set('#c9ced3').lerp(cb.set('#2a3040'), night);
    U.horizon.value.lerp(horGrey, grey * 0.75);
    if (this.rain > 0.05) { U.top.value.multiplyScalar(1 - this.rain * 0.18); U.horizon.value.multiplyScalar(1 - this.rain * 0.12); }
    U.bottom.value.copy(U.horizon.value).multiplyScalar(0.6);
    U.sunDir.value.copy(this.sunDir);
    U.sunAmt.value = (1 - grey * 0.9) * THREE.MathUtils.smoothstep(altDeg, -3, 2);
    U.sunCol.value.set(altDeg < 8 ? '#ffb27a' : '#fff1d6');
    // sunrise and sunset glow, strongest with the sun just below or on the horizon
    const lowSun = THREE.MathUtils.smoothstep(altDeg, -9, -2) * (1 - THREE.MathUtils.smoothstep(altDeg, 6, 16));
    U.glowAmt.value = lowSun * 0.55 * (1 - grey * 0.8);
    U.glowCol.value.set(altDeg < 1 ? '#ff7a4d' : '#ffa765');
    // clouds: live cover, lit white by day, warm at sunset, dark at night
    U.cloud.value = THREE.MathUtils.clamp(this.cloud * 0.95 + this.rain * 0.1, 0, 1);
    U.time.value += dt;
    const dayLit = ca.set('#ffffff').lerp(cb.set('#ffc49a'), lowSun * 0.8);
    U.cloudLit.value.copy(dayLit).lerp(cb.set('#2a3142'), night);
    U.cloudLit.value.lerp(ca.set('#b9bfc7').lerp(cb.set('#232833'), night), grey * 0.7);
    U.cloudDark.value.copy(U.cloudLit.value).multiplyScalar(0.49).lerp(U.horizon.value, 0.23);

    U.cloudLit.value.multiplyScalar(1 + (1-night) * (1-grey) * .52);

    // lights
    const day = 1 - night;
    const sunUp = THREE.MathUtils.smoothstep(altDeg, -2, 8);
    this.sun.color.set(altDeg < 10 ? '#ffc08a' : '#fff3dc');
    this.sun.intensity = (2.82 * (1 - grey * 0.90)) * sunUp + 0.14 * night;
    if (sunUp < 0.05) { this.sun.color.set('#9fb3d9'); }
    this.hemi.intensity = 0.63 + day * (1.55 + grey * 0.38); // London streets are never fully dark
    this.hemi.color.copy(U.top.value).lerp(ca.set('#ffffff'), 0.45 + .13*day);
    this.hemi.groundColor.set('#b9aa98').lerp(cb.set('#50526a'), night);

    const dir = sunUp >= 0.05 ? this.sunDir : this.moonDir.set(-this.sunDir.x, Math.abs(this.sunDir.y) + 0.4, -this.sunDir.z).normalize();
    const fx = Math.round(focus.x / 2) * 2, fz = Math.round(focus.z / 2) * 2;
    const fy = Math.round((focus.y || 0) / 2) * 2;
    this.sun.position.set(fx + dir.x * 320, fy + Math.max(40, dir.y * 320), fz + dir.z * 320);
    this.sun.target.position.set(fx, fy, fz);
    if (this.csm) {
      this.csm.lightDirection.set(-dir.x, -Math.max(0.08, dir.y), -dir.z).normalize();
      for (const l of this.csm.lights) { l.color.copy(this.sun.color); l.intensity = this.sun.intensity; }
      camera.updateMatrixWorld();
      this.csm.update();
    }

    // fog
    const f = this.scene.fog;
    f.color.copy(U.horizon.value);
    f.near = Math.max(0, 52 - grey * 25 - this.rain * 15 - w.fog * 30);
    f.far = Math.max(95, 1050 - grey * 360 - this.rain * 205 - w.fog * 540);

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

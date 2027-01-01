// Imperial Simulator: boot, game states, HUD and the main loop.
import * as THREE from 'three';
import { CampusGuide, places, readView, landing, guideLanding, walkingFov } from './guide.js';
import { campusRenderer } from './photography.js';
import { campusVisibility,prepareInteriors } from './visibility.js';
import { World } from './world.js';
import { prepareCampus, buildLandmarks } from './landmarks.js';
import { Env, londonMonth, seasonFor, fmtMinutes, londonNowMinutes, sunTimes } from './env.js';
import { Player, CameraRig, LOOKS, DEFAULT_LOOK, randomLook } from './player.js';
import { Input } from './input.js';
import { floorChooser } from './floorChooser.js';
import { MapImage, MiniMap, BigMap } from './map.js';
import { LectureDash, fmt } from './dash.js';
import { Multiplayer } from './net.js';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('imperial-sim:' + k);
      return v == null ? d : JSON.parse(v);
    } catch { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('imperial-sim:' + k, JSON.stringify(v)); } catch { /* private mode */ }
  },
};

let booted = false;
const note = (m) => { $('title-note').textContent = m; };
addEventListener('error', (e) => { if (!booted && e.message) note(`Could not start the game: ${String(e.message).slice(0, 140)}. Try reloading.`); });
addEventListener('unhandledrejection', (e) => { if (!booted) note(`Could not start the game: ${String(e.reason?.message ?? e.reason).slice(0, 140)}.`); });
const slowNote = setTimeout(() => { if (!booted && !$('title-note').textContent) note('Building the campus. On a phone this can take a little while.'); }, 9000);
const setBar = (f) => { $('bar').style.transform = `scaleX(${Math.min(1, f)})`; };
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

const savedSettings = store.get('settings', null);
const settings = { quality: 'high', time: 'custom', timeMinutes: 750, weather: 'clear', season: 'summer', invert: false, northUp: false, fps: false, online: true, ...(savedSettings || {}) };
if (!savedSettings && (matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600)) settings.quality = 'low';
// Earlier versions stored a named time ("morning" etc.); keep it as a chosen clock time.
const NAMED_TIMES = { morning: 540, noon: 750, sunset: 960, night: 1350 };
if (NAMED_TIMES[settings.time] !== undefined) { settings.timeMinutes = NAMED_TIMES[settings.time]; settings.time = 'custom'; }
if (settings.time !== 'custom') settings.time = 'live';
const saveSettings = () => store.set('settings', settings);

// fingerprints of the data files (written into index.html by tools/stamp_versions.py), so a new page never gets old data
const DATA_V = Object.fromEntries((document.querySelector('meta[name="data-version"]')?.content || '')
  .split(';').filter(Boolean).map((kv) => kv.split('=')));
const dataUrl = (file, key) => (DATA_V[key] ? `data/${file}?v=${DATA_V[key]}` : `data/${file}`);

// Only the static Python preview lacks the room service. A local Cloudflare
// development server can still supply multiplayer, just like production.
let mpAvailable = true;
async function download(file, key, read) {
  // A transfer can also fail halfway through reading the response body.
  const url = dataUrl(file, key);
  for (let i = 0; ; i++) {
    try {
      const fresh = url + (url.includes('?') ? '&' : '?') + 'retry=' + Date.now();
      const res = await fetch(i ? fresh : url);
      if (!res.ok || res.headers.get('content-type')?.includes('text/html')) throw Error('Invalid response');
      return await read(res);
    } catch (err) {
      if (i || navigator.onLine === false) {
        console.warn(file, err);
        throw Error(`Could not download ${file}`);
      }
      await new Promise(resolve => setTimeout(resolve, 650));
    }
  }
}

async function readWorld(res) {
  mpAvailable = res.headers.get('X-Imperial-Preview') !== 'solo';
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !total) { setBar(0.6); return res.json(); }
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    setBar((0.7 * got) / total);
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { buf.set(c, o); o += c.length; }
  return JSON.parse(new TextDecoder().decode(buf));
}

/** The ground height grid that goes with world.json (int16 decimetres), or null to play on flat ground. */
async function loadTerrain(data) {
  const meta = data.terrain;
  if (!meta) return null;
  try {
    return await download(meta.file, 'terrain', async res => {
      const buf = await res.arrayBuffer();
      if (buf.byteLength !== meta.nx * meta.nz * 2) throw Error('Incomplete ground heights');
      return { meta, heights: new Int16Array(buf) };
    });
  } catch (err) {
    console.warn('Ground heights unavailable, using flat ground', err);
    return null;
  }
}

async function main() {
  const canvas = $('game');
  if (!document.createElement('canvas').getContext('webgl2')) {
    throw Error('This browser has no WebGL 2, which the 3D view needs.');
  }
  if (!['high', 'medium', 'low'].includes(settings.quality)) settings.quality = 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: settings.quality !== 'low', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, { high: 1.75, medium: 1.25, low: 1 }[settings.quality]));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = settings.quality !== 'low';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.3, 3000);
  let eyeFov=walkingFov(camera.aspect);
  addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    eyeFov=walkingFov(camera.aspect);
    camera.updateProjectionMatrix();
    if (env) env.resize();
  });
  let env = null;

  const data = await download('world.json', 'world', readWorld);
  prepareCampus(data);
  const terrain = await loadTerrain(data);
  setBar(0.75);
  await nextFrame();
  const liveSeason = () => seasonFor(londonMonth());
  const world = new World(data, { quality: settings.quality, season: settings.season === 'live' ? liveSeason() : settings.season, terrain });
  scene.add(world.group);
  const landmarks=buildLandmarks(world, data);
  scene.add(landmarks);
  // Keep the character, lighting and the active building. Inside rooms
  // without an outside sight line, skip the rest of the campus entirely.
  const interiors=world.interiors??[];
  for(const {group} of interiors)scene.attach(group);
  setBar(0.9);
  await nextFrame();

  env = new Env(scene, renderer, { quality: settings.quality });
  env.timeMode = settings.time;
  env.customMinutes = settings.timeMinutes;
  env.weatherMode = settings.weather;
  let look = { ...DEFAULT_LOOK, ...store.get('look', {}) };
  const player = new Player(world, look);
  const lifts=[world.studyLift,world.libraryPlatform,world.sherfieldPlatform,world.huxleyLift,
    world.blackettLift,world.bessemerLift,world.bessemerPassengerLift,world.flemingLift,
    world.chemistryLift,world.businessLift].filter(Boolean);
  const liftPrompt=()=>{
    for(const car of lifts) {
      const message=car.prompt(player.pos);
      if(message)return message;
    }
    return '';
  };
  scene.add(player.object);
  if (settings.quality === 'high') {
    env.useCascades(camera); // shadows across the whole view
    env.setupMaterials(scene);
  }
  campusVisibility(scene, world, env);
  const renderCampus = campusRenderer(renderer, scene, camera, settings.quality);
  const draw=()=>{
    landmarks.visible=world.group.visible=prepareInteriors(interiors,camera);
    renderCampus();
  };
  const rig = new CameraRig(camera, world);
  const input = new Input(canvas);
  const picker=$('floor-lift');
  const chooseFloor=floorChooser(picker,level=>{
    if(state!=='lift')return;
    if(level!=null)world.studyLift.go(player,level,still,rig);
    setState('play');
  });
  const mapImg = new MapImage(world);
  const mini = new MiniMap($('minimap'), mapImg);
  mini.northUp = settings.northUp;
  const dash = new LectureDash(world, scene);

  // ------------------------------------------------------------ online (other students; no chat)
  const mp = new Multiplayer({ scene, camera, player, getLook: () => look, onChange: () => renderOnline() });
  function renderOnline() {
    const el = $('online');
    let text = '';
    let live = false;
    if (settings.online) {
      if (mp.status === 'online') { text = `${mp.count} on campus`; live = true; }
      else if (mp.status === 'connecting') text = 'Connecting…';
      else if (mp.status === 'offline') text = 'Offline · retrying';
      else if (mp.status === 'busy') text = 'Too many tabs open';
    }
    el.textContent = text;
    el.classList.toggle('live', live);
  }
  async function pollOnline() {
    if (!mpAvailable) return;
    try {
      const r = await fetch('/api/mp/status', { cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      $('title-online').textContent = j.online > 0 ? `${j.online} on campus now` : 'Be the first on campus';
    } catch {
      $('title-online').textContent = '';
    }
  }
  const qt = data.landmarks.queensTower || { x: 0, z: 0, a: 0 };
  const towerFocus = new THREE.Vector3(qt.x, 0, qt.z);

  const spawn = () => {
    const s = world.spawn;
    const face = Math.atan2(s.faceX - s.x, s.faceZ - s.z);
    player.place(s.x, s.z, world.heightAt(s.x, s.z), face);
    rig.yaw = face + Math.PI;
    rig.pitch = 0.22;
  };
  spawn();

  // ------------------------------------------------------------ HUD helpers
  let toastTimer = 0;
  const toast = (html, secs = 3.2) => {
    const t = $('toast');
    t.innerHTML = html;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), secs * 1000);
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const showPrompt = (text) => {
    const p = $('prompt');
    if (!text) { p.classList.add('hidden'); return; }
    p.innerHTML = text;
    p.classList.remove('hidden');
  };
  if (input.touch) $('hints').classList.add('hidden');

  // ------------------------------------------------------------ states
  let state = 'title';
  let returnTo = 'title';
  const big = new BigMap($('bigmap'), $('mapcanvas'), mapImg, (x, z, room) => {
    // In the guide, a map selection is a preview. It must not move the
    // player, leave a bike behind or cancel an active Lecture Dash.
    if(big.player?.preview){
      const distance=p=>Math.hypot(p.x-x,p.z-z)+(p.level!=null?18:0);
      const spot=room??places.reduce((a,b)=>distance(a)<distance(b)?a:b);
      openGuide({index:places.findIndex(p=>p.id===spot.id),aerial:!room&&guide.aerial});
      return;
    }
    const at = room?guideLanding(world,room):landing(world, x, z);
    if (!at) { closeMap(); toast('Try a spot on open ground'); return; }
    const {x:fx, z:fz, y} = at;
    dash.cancel();
    player.setRiding(false);
    if(room){
      rig.first=true;
      rig.yaw=Math.atan2(fx-room.tx,fz-room.tz);
      rig.pitch=-room.pitch;
    }
    player.place(fx, fz, y,room?rig.yaw+Math.PI:player.yaw);
    closeMap();
    const where = world.placeAt(fx, fz, y);
    toast(where ? `Teleported to <b>${esc(where)}</b>` : 'Teleported');
  });

  let guideReturn = 'title';
  const viewURL = hash => {
    if (location.hash !== hash) history.replaceState(null, '', location.pathname+location.search+hash);
  };
  const guide = new CampusGuide(world, canvas, {
    url: viewURL,
    time() { openTime('guide'); },
    close() { viewURL(''); setState(guideReturn); },
    walk(p, yaw, pitch) {
      const at = guide.spot;
      if (!at) return;
      dash.cancel();
      player.setRiding(false);
      rig.first = true;
      rig.yaw = guide.aerial ? Math.atan2(at.x-p.tx, at.z-p.tz) : yaw;
      rig.pitch = guide.aerial ? -p.pitch : pitch;
      player.place(at.x, at.z, at.y, rig.yaw+Math.PI);
      viewURL('');
      setState('play');
      if (settings.online && mpAvailable) mp.start();
    },
  });
  function openGuide(view) {
    if (state !== 'guide' && !(state==='map'&&big.player?.preview))
      guideReturn = state === 'title' ? 'title' : 'play';
    if (!view && guideReturn === 'play') {
      const level=mapImg.planAt(player.pos)?.floor(player.pos);
      const dist = p => p.id === 'tower-gallery' ? (onGallery() ? 0 : Infinity)
        : Math.hypot(p.x-player.pos.x,p.z-player.pos.z)+(level!=null&&p.level!==level?24:0);
      const nearest = places.reduce((a,b)=>dist(a)<dist(b)?a:b);
      view = {index:places.indexOf(nearest), aerial:state === 'map'&&level==null};
    }
    guide.select(view?.index ?? guide.index, view?.aerial ?? false);
    setState('guide');
  }
  function setState(s) {
    state = s;
    if(s!=='lift'&&picker.open)picker.close();
    guide.setActive(s === 'guide');
    if (s === 'play') hudTimer = 0;
    player.object.visible = !(s === 'guide' || (s === 'time' && timeReturn === 'guide'));
    if (s === 'play' || s === 'guide') document.activeElement?.blur();
    if (s !== 'play') input.queue.clear();
    const playing = s === 'play';
    input.enabled = playing || s === 'avatar';
    input.allowLock = playing;
    if (!playing) input.releaseLock();
    const overTitle = s === 'title' || (s === 'time' && timeReturn === 'title');
    $('title').classList.toggle('off', !overTitle);
    $('hud').classList.toggle('hidden', !(s === 'play' || s === 'menu' || s === 'map' || (s === 'time' && timeReturn === 'play')));
    $('settings').classList.toggle('hidden', s !== 'menu');
    $('avatar').classList.toggle('hidden', s !== 'avatar');
    $('timepanel').classList.toggle('hidden', s !== 'time');
    $('touch').classList.toggle('hidden', !(playing && input.touch));
    if (s !== 'map') big.close();
  }
  // Esc while the mouse is captured only releases the capture in most browsers, so open the menu then
  let lockMenuAt = 0;
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && state === 'play') { lockMenuAt = performance.now(); setState('menu'); }
  });
  function openMap() {
    const preview=state==='guide';
    // Draw the direction of the guided camera, including where the
    // visitor has dragged the view away from the line of travel.
    const marker=preview?{pos:guide.spot??guide.place,yaw:guide.yaw+Math.PI,preview}:player;
    setState('map');
    $('map-guide').classList.toggle('hidden',preview);
    $('map-hint').textContent=preview?'Tap for the nearest guide stop':'Tap a spot to travel';
    $('map-close').textContent=preview?'Back':'Close';
    big.open(marker,preview?null:dash.target);
  }
  function closeMap() { setState(big.player?.preview?'guide':'play'); }
  addEventListener('resize',()=>{
    if(state==='map')big.open(big.player,big.target,big.zoom,big.level,big.plan);
  });

  // ------------------------------------------------------------ time of day
  // Real London time, or any chosen clock time today (the sun is placed where it really is in London then).
  let timeReturn = 'play';
  const tp = { slider: $('tp-slider'), time: $('tp-time'), sub: $('tp-sub'), live: $('tp-live'), custom: $('tp-custom') };
  const shownMinutes = () => (env.timeMode === 'custom' ? env.customMinutes : londonNowMinutes());
  function refreshTimeUI() {
    const custom = env.timeMode === 'custom';
    const m = shownMinutes();
    const st = sunTimes();
    tp.live.classList.toggle('on', !custom);
    tp.custom.classList.toggle('on', custom);
    if (document.activeElement !== tp.slider) tp.slider.value = String(Math.min(1435, Math.round(m / 5) * 5));
    tp.time.textContent = fmtMinutes(m);
    const light = m >= st.rise && m < st.set ? 'Daylight' : 'Dark';
    tp.sub.textContent = `${custom ? 'Chosen time' : 'Live'} · ${light} · sunrise ${fmtMinutes(st.rise)} · sunset ${fmtMinutes(st.set)}`;
    $('opt-time-open').textContent = custom ? `Chosen: ${fmtMinutes(m)}` : 'Real London time';
    $('title-time-kind').textContent = custom ? 'Chosen time' : 'Live London time';
    $('title-time-val').textContent = fmtMinutes(m);
  }
  function paintSliderTrack() {
    // night blue, orange at sunrise and sunset, sky blue in between: today's real sunrise and sunset in London
    const st = sunTimes();
    const at = (m) => `${Math.max(0, Math.min(100, (m / 1440) * 100)).toFixed(1)}%`;
    tp.slider.style.background = `linear-gradient(90deg, #0b1630 0%, #0b1630 ${at(st.rise - 45)}, #f2a65a ${at(st.rise)}, #8ec5f0 ${at(st.rise + 80)}, `
      + `#8ec5f0 ${at(st.set - 80)}, #f08a5d ${at(st.set)}, #0b1630 ${at(st.set + 45)}, #0b1630 100%)`;
  }
  function setChosenTime(m) {
    env.timeMode = 'custom';
    env.customMinutes = m;
    settings.time = 'custom';
    settings.timeMinutes = m;
    saveSettings();
    refreshTimeUI();
    hudTimer = 0;
  }
  function setRealTime() {
    env.timeMode = 'live';
    settings.time = 'live';
    saveSettings();
    refreshTimeUI();
    hudTimer = 0;
  }
  tp.slider.addEventListener('input', () => setChosenTime(Number(tp.slider.value)));
  tp.slider.addEventListener('change', () => tp.slider.blur());
  tp.live.addEventListener('click', setRealTime);
  tp.custom.addEventListener('click', () => setChosenTime(env.timeMode === 'custom' ? env.customMinutes : Math.round(londonNowMinutes() / 5) * 5));
  document.querySelectorAll('#tp-presets button').forEach((b) => b.addEventListener('click', () => {
    const st = sunTimes();
    const m = { sunrise: st.rise + 20, morning: Math.max(st.rise + 90, 540), noon: st.noon, sunset: st.set - 25, night: 1350 }[b.dataset.p];
    setChosenTime(Math.round(m / 5) * 5);
  }));
  function openTime(from) {
    timeReturn = from;
    paintSliderTrack();
    refreshTimeUI();
    setState('time');
  }
  function closeTime() { setState(timeReturn); }
  $('tp-done').addEventListener('click', closeTime);
  $('opt-time-open').addEventListener('click', () => openTime('menu'));
  $('title-time').addEventListener('click', () => openTime('title'));
  $('clock').addEventListener('click', () => { if (state === 'play' || state === 'menu') openTime(state); });

  const qtBase = qt.base || 0;
  const nearTowerBase = () => Math.hypot(player.pos.x - qt.x, player.pos.z - qt.z) < 15 && player.pos.y < qtBase + 2;
  const onGallery = () => player.pos.y > qtBase + 60;

  input.onAction = (a) => {
    if (a === 'menu') {
      if (state === 'guide') { guide.events.close(); return; }
      if (state === 'play') setState('menu');
      else if (state === 'menu') { if (performance.now() - lockMenuAt > 400) setState('play'); }
      else if (state === 'map') closeMap();
      else if (state === 'avatar') finishAvatar();
      else if (state === 'time') closeTime();
      return;
    }
    if (a === 'guide') {
      if(state==='map'&&big.player?.preview)closeMap();
      else if (state === 'play' || state === 'title' || state === 'map') openGuide();
      else if (state === 'guide') guide.events.close();
      return;
    }
    if (state === 'guide' && a === 'photo') { snapRequested = true; return; }
    if (a === 'time') {
      if (state === 'play' || state === 'guide') openTime(state);
      else if (state === 'time') closeTime();
      return;
    }
    if (a === 'map') {
      if (state === 'play'||state==='guide') openMap();
      else if (state === 'map') closeMap();
      return;
    }
    if (state !== 'play') return;
    if (a === 'photo') { snapRequested = true; return; }
    if (a === 'act' || a === 'bike') {
      if (a==='act'){
        const call=world.studyLift?.call(player.pos);
        if(call){
          setState('lift');
          input.keys.clear();
          chooseFloor(call);
          return;
        }
      }
      if (lifts.some(car=>car.inside))return;
      if (a === 'act' && lifts.some(car=>car.start(player,still))) return;
      if (a === 'act' && nearTowerBase()) {
        player.setRiding(false);
        // land in the middle of the gallery's nearest side, clear of the corner turrets
        const face = qt.faceAngle || 0, q = Math.PI / 2;
        const ang = face + Math.round((Math.atan2(player.pos.x - qt.x, player.pos.z - qt.z) - face) / q) * q;
        player.place(qt.x + Math.sin(ang) * 6.0, qt.z + Math.cos(ang) * 6.0, (qt.galleryY ?? qtBase + 66) + 0.3, ang);
        rig.yaw = ang + Math.PI;
        rig.pitch = 0.35;
        toast("<b>Top of Queen's Tower</b><small>66 m up. Walk off the edge if you dare, or press E to ride back down.</small>", 4.5);
        return;
      }
      if (a === 'act' && onGallery()) {
        const ang = Math.atan2(player.pos.x - qt.x, player.pos.z - qt.z);
        const [fx, fz] = world.freeSpot(qt.x + Math.sin(ang) * 11, qt.z + Math.cos(ang) * 11);
        player.place(fx, fz, world.groundAt(fx, fz, qtBase), ang);
        rig.yaw = ang + Math.PI;
        rig.pitch = .08;
        return;
      }
      player.setRiding(!player.riding);
      toast(player.riding ? 'On your bike · <kbd>Shift</kbd> to go faster' : 'Off the bike', 1.6);
      return;
    }
    if (a === 'view') { rig.first = !rig.first; return; }
    if (a === 'north') { mini.northUp = settings.northUp = !mini.northUp; saveSettings(); return; }
    if (a === 'fps') { settings.fps = !settings.fps; saveSettings(); $('fps').classList.toggle('hidden', !settings.fps); return; }
    if (a === 'dash') {
      if (dash.active) { dash.cancel(); toast('Lecture dash cancelled', 1.6); return; }
      const t = dash.start(player.pos);
      if (t) toast(`<b>Lecture Dash</b><small>Your lecture is in ${esc(t.n)}. Follow the gold beam. Par ${fmt(t.par)}.</small>`, 4);
    }
  };

  // ------------------------------------------------------------ title
  $('play').addEventListener('click', () => {
    setState('play');
    if (settings.online && mpAvailable) mp.start();
    if (!input.touch) toast('Click to look around · <kbd>W A S D</kbd> to walk · <kbd>Esc</kbd> for settings', 4);
  });
  $('explore').onclick = () => openGuide();
  $('hud-guide').onclick = () => openGuide();
  $('map-guide').onclick = () => openGuide();
  $('guide-map').onclick = openMap;
  $('map-close').onclick = closeMap;
  $('custom').addEventListener('click', () => { returnTo = 'title'; openAvatar(); });
  $('minimap').addEventListener('click', () => { if (state === 'play') openMap(); });
  $('gear').addEventListener('click', () => { if (state === 'play') setState('menu'); });
  const facts = data.facts || [];
  let factIdx = 0;
  const showFact = () => {
    const f = $('fact');
    f.style.opacity = 0;
    setTimeout(() => { f.textContent = facts[factIdx++ % facts.length] || ''; f.style.opacity = 1; }, 400);
  };
  showFact();
  setInterval(() => { if (state === 'title') showFact(); }, 6000);
  pollOnline();
  setInterval(() => { if (state === 'title') pollOnline(); }, 60000);

  // ------------------------------------------------------------ settings panel
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('hidden', t.dataset.tab !== b.dataset.tab));
  }));
  const bindSelect = (id, key, apply) => {
    const el = $(id);
    el.value = settings[key];
    el.addEventListener('change', () => { settings[key] = el.value; saveSettings(); apply(el.value); });
  };
  bindSelect('opt-quality', 'quality', () => location.reload());
  bindSelect('opt-weather', 'weather', (v) => { env.weatherMode = v; });
  bindSelect('opt-season', 'season', (v) => world.setSeason(v === 'live' ? liveSeason() : v));
  $('opt-online').checked = settings.online && mpAvailable;
  $('opt-online').disabled = !mpAvailable;
  if (!mpAvailable) $('opt-online').parentElement.firstChild.textContent = 'Solo preview ';
  $('opt-online').addEventListener('change', (e) => {
    settings.online = e.target.checked;
    saveSettings();
    if (settings.online && mpAvailable) mp.start(); else mp.stop();
    renderOnline();
  });
  $('opt-invert').checked = settings.invert;
  $('opt-invert').addEventListener('change', (e) => { settings.invert = e.target.checked; saveSettings(); });
  $('fps').classList.toggle('hidden', !settings.fps);
  $('btn-resume').addEventListener('click', () => setState('play'));
  $('btn-menu').addEventListener('click', () => { dash.cancel(); setState('title'); });
  $('btn-character').addEventListener('click', () => { returnTo = 'menu'; openAvatar(); });

  // ------------------------------------------------------------ character editor
  const avatarSaved = () => { store.set('look', look); mp.sendLook(); };
  const renderAvatarUI = () => {
    const swatch = (id, key, list) => {
      const box = $(id);
      box.innerHTML = '';
      for (const c of list) {
        const b = document.createElement('button');
        b.style.background = c;
        b.title = c;
        b.classList.toggle('on', look[key] === c);
        b.addEventListener('click', () => { look = { ...look, [key]: c }; player.avatar.setLook(look); avatarSaved(); renderAvatarUI(); });
        box.appendChild(b);
      }
    };
    const chips = (id, key, list) => {
      const box = $(id);
      box.innerHTML = '';
      for (const v of list) {
        const b = document.createElement('button');
        b.textContent = { tshirt: 'T-shirt' }[v] || v[0].toUpperCase() + v.slice(1);
        b.classList.toggle('on', look[key] === v);
        b.addEventListener('click', () => { look = { ...look, [key]: v }; player.avatar.setLook(look); avatarSaved(); renderAvatarUI(); });
        box.appendChild(b);
      }
    };
    swatch('av-skin', 'skin', LOOKS.skin);
    chips('av-hair', 'hair', LOOKS.hair);
    swatch('av-hairc', 'hairColor', LOOKS.hairColor);
    chips('av-top', 'top', LOOKS.top);
    swatch('av-topc', 'topColor', LOOKS.topColor);
    swatch('av-legc', 'legColor', LOOKS.legColor);
  };
  $('av-name').value = look.name || '';
  $('av-name').addEventListener('input', (e) => { look = { ...look, name: e.target.value.slice(0, 18) }; avatarSaved(); });
  $('av-random').addEventListener('click', () => { look = randomLook(look.name); player.avatar.setLook(look); avatarSaved(); renderAvatarUI(); });
  $('av-done').addEventListener('click', () => finishAvatar());
  function openAvatar() { renderAvatarUI(); setState('avatar'); }
  function finishAvatar() { setState(returnTo); }

  // ------------------------------------------------------------ photo mode
  // The canvas holds only the 3D view (the HUD is HTML), so a copy taken right after a frame is drawn is a clean picture.
  let snapRequested = false;
  function savePhoto() {
    const src = renderer.domElement;
    const c = document.createElement('canvas');
    c.width = src.width;
    c.height = src.height;
    const g = c.getContext('2d');
    g.drawImage(src, 0, 0);
    const s = c.height / 900;
    g.font = `300 ${Math.round(21 * s)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    g.textAlign = 'right';
    g.textBaseline = 'alphabetic';
    g.shadowColor = 'rgba(0, 0, 0, 0.45)';
    g.shadowBlur = 10 * s;
    g.fillStyle = 'rgba(255, 255, 255, 0.9)';
    g.fillText('I M P E R I A L   S I M U L A T O R', c.width - 26 * s, c.height - 24 * s);
    c.toBlob((blob) => {
      if (!blob) { toast('Could not save the photo in this browser'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `imperial-simulator-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast('Photo saved to your Downloads', 2);
    }, 'image/png');
  }

  // ------------------------------------------------------------ loop
  let last = performance.now();
  let matTimer = 2;
  // if the game runs slowly at this quality, suggest a lighter setting once
  let perfT = 0, perfN = 0, perfPrev = 0, slowTipDone = !!store.get('slowTip', 0) || settings.quality === 'low';
  let hudTimer = 0, fpsTimer = 0, frames = 0, seasonTimer = 0;
  let orbit = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let first = true;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let focus = player.pos;
    if (state === 'play') {
      const [dx, dy] = input.takeLook();
      rig.look(dx, dy, settings.invert);
      const w = input.takeWheel();
      if (w) rig.zoom(w);
      if (!lifts.some(car=>car.update(player,dt,rig))) player.update(dt, input, rig.yaw);
      rig.update(player);
      const done = dash.update(dt, player, rig.yaw);
      if (done) {
        const onTime = done.time <= done.par;
        toast(`<b>${onTime ? 'Made it on time!' : 'Late for the lecture'}</b><small>${esc(done.name)} in ${fmt(done.time)} (par ${fmt(done.par)})${done.newBest ? ' · new personal best' : done.best ? ` · best ${fmt(done.best)}` : ''}</small>`, 5);
      }
      showPrompt(nearTowerBase() ? "<kbd>E</kbd> Ride up Queen's Tower" : onGallery() ? '<kbd>E</kbd> Ride back down' : liftPrompt());
    } else if (state === 'guide' || (state === 'time' && timeReturn === 'guide')) {
      focus = guide.update(camera, state === 'guide' ? dt : 0);
    } else if (state === 'title' || (state === 'time' && timeReturn === 'title')) {
      input.takeLook();
      if (!still) orbit += dt * .048;
      const a = -.74 + Math.sin(orbit) * .25;
      const compact = camera.aspect < .94;
      const radius = compact ? 130 : 92;
      const offset = compact ? 8 : Math.min(56, camera.aspect * 21);
      camera.position.set(qt.x + Math.sin(a)*radius, compact ? 68 : 55, qt.z + Math.cos(a)*radius);
      camera.lookAt(qt.x - Math.cos(a)*offset, compact ? 29 : 40, qt.z + Math.sin(a)*offset);
      focus = towerFocus;
      showPrompt('');
    } else if (state === 'avatar') {
      const [dx] = input.takeLook();
      player.yaw += dx * 0.012;
      player.object.rotation.y = player.yaw;
      player.avatar.root.visible = true;
      player.avatar.animate(dt, 0, true, false);
      const fwdX = Math.sin(player.yaw), fwdZ = Math.cos(player.yaw);
      camera.position.set(player.pos.x + fwdX * 3.1 - fwdZ * 0.9, player.pos.y + 1.45, player.pos.z + fwdZ * 3.1 + fwdX * 0.9);
      camera.lookAt(player.pos.x - fwdZ * 0.75, player.pos.y + 1.05, player.pos.z + fwdX * 0.75);
    } else {
      input.takeLook();
      input.takeWheel();
    }

    // Keep the same lens on handover from a guided walk to first person.
    // Overlays retain the framing behind them, including the map preview.
    const mode=state==='time'?timeReturn:state;
    if(mode==='guide'||mode==='play'||mode==='title'||mode==='avatar'){
      const onFoot=mode==='guide'?!guide.aerial:mode==='play'&&rig.first;
      const fov=onFoot?eyeFov:62;
      if(camera.fov!==fov){
        camera.fov=fov;
        camera.updateProjectionMatrix();
        env.resize();
      }
    }
    world.updateEntrance?.(focus, dt, false);
    env.update(dt, focus, camera);
    if (env.rainMesh.visible && world.sheltered(camera.position)) env.rainMesh.visible = false;
    world.setNight(env.night);
    world.setSky(env.uniforms);
    world.setWet(Math.max(0, env.wet));
    world.updateLamps(camera.position, dt);
    world.updateTreeDetail(camera.position);
    world.updateLeaves(dt, env.sun);
    world.animate(now / 1000, env.night);
    if ((matTimer -= dt) <= 0) { matTimer = 2; env.setupMaterials(scene); } // e.g. other students joining

    hudTimer -= dt;
    if (hudTimer <= 0) {
      hudTimer = 0.3;
      refreshTimeUI();
      world.beitClock?.(shownMinutes());
      world.musicClock?.(shownMinutes());
      if (state !== 'title') {
        const lab = env.label();
        $('time').textContent = lab.time;
        $('weather').textContent = lab.custom ? `Chosen time · ${lab.weather}` : lab.weather;
        let place, zone;
        if (onGallery()) { place = "Top of Queen's Tower"; zone = '66 metres above the Queen’s Lawn'; }
        else { place = world.placeAt(player.pos.x, player.pos.z, player.pos.y); zone = world.zoneAt(player.pos.x, player.pos.z); }
        if ($('place').textContent !== place) $('place').textContent = place;
        $('zone').textContent = zone;
        $('mm-label').textContent = place;
      }
    }
    seasonTimer -= dt;
    if (seasonTimer <= 0) {
      seasonTimer = 600;
      if (settings.season === 'live') world.setSeason(liveSeason());
    }
    mp.update(dt);
    if (state === 'play' || state === 'menu' || state === 'map' || (state === 'time' && timeReturn === 'play')) mini.draw(player, rig.yaw, dash.target, mp.others());

    draw();
    if (snapRequested) { snapRequested = false; savePhoto(); }
    if (!slowTipDone && state === 'play' && !document.hidden) {
      const raw = (now - perfPrev) / 1000;
      if (raw > 0 && raw < 1) { perfT += raw; perfN++; }
      if (perfT > 12) {
        slowTipDone = true;
        if (perfN / perfT < 35) {
          store.set('slowTip', 1);
          const lighter = settings.quality === 'high' ? 'Medium' : 'Low';
          toast(`<b>Running slowly?</b><small>Esc → Display → Quality → ${lighter} makes it smoother.</small>`, 7);
        }
      }
    }
    perfPrev = now;
    frames++;
    fpsTimer += dt;
    if (fpsTimer >= 0.5) {
      if (settings.fps) $('fps').textContent = `${Math.round(frames / fpsTimer)} fps · ${renderer.info.render.calls} draws`;
      frames = 0;
      fpsTimer = 0;
    }
    if (first) {
      first = false;
      booted = true;
      clearTimeout(slowNote);
      setBar(1);
      note('');
      setTimeout(() => {
        $('boot').classList.add('done');
        $('title').classList.replace('loading', 'ready');
      }, 150);
    }
  }
  function visitLink() {
    const view = readView(location.hash);
    if (view) openGuide(view);
    else if (state === 'guide') guide.events.close();
  }
  setState('title');
  visitLink();
  addEventListener('hashchange', visitLink);
  requestAnimationFrame(frame);
  window.imperialSim = { world, player, rig, env, scene, renderer, camera, dash, mp, draw };
}

main().catch((e) => {
  console.error(e);
  note(`Could not start the game. ${String(e?.message ?? e).slice(0, 160)}`);
  $('retry-load').hidden = false;
  $('retry-load').onclick = () => location.reload();
});

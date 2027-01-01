// A pre-drawn top-down map of the world, the round minimap and the full-screen map with teleport.
import { ringOf, centroidOf, pointInRing } from './geom.js';
import {huxleyMap} from './huxleyMap.js';
import {blackettMap} from './blackettMap.js';
import {studyMaps} from './studyMaps.js';
import {openPlan} from './indoorMap.js';
import {roomSearch} from './roomSearch.js';
import { WALKWAY_DOOR, WALKWAY_ROUTE } from './dalby.js';

// same order as AREA_KINDS in world.js
const AREA_FILL = ['#b5d391', '#bcd89a', '#b2d08c', '#a9cf8b', '#9cc3e0', '#ece7dd', '#d2cec6', '#a9c98a', '#dcd2bf', '#e3cfa9', '#d49a83'];
const ROAD_FILL = ['#fbe3a0', '#ffffff', '#f7f4ee', '#f3eee4', '#f6f2ea', '#d6cfc2', '#cfd8e8', '#e7dcc1', '#efe6d8'];
const MAP_LABELS = [
  "Queen's Tower", 'Royal Albert Hall', 'Dalby Court', 'Skempton Building', 'Chemistry Building', 'Chemistry RCS1',
  'Natural History Museum', 'Science Museum', 'Victoria and Albert Museum',
  'Royal School of Mines', 'Imperial College Union', 'Sherfield Building', 'Abdus Salam Library', 'Blackett Laboratory',
  'Huxley Building', 'Imperial College Business School', 'Sir Alexander Fleming Building', 'Faculty Building', 'Bessemer Building',
  "Queen's Lawn", 'Beit Quadrangle', 'Royal College of Music', 'Dyson School of Design Engineering', 'City & Guilds Building',
  'Electrical & Electronic Engineering Building', 'Bone Building', 'South Kensington',
];

export class MapImage {
  planAt(pos){ return this.plans.find(p=>Object.hasOwn(p.levels,p.floor(pos))); }
  constructor(world) {
    const d = world.data;
    this.plans=[blackettMap(world),huxleyMap(world),...studyMaps(world)].filter(Boolean);
    const [x0, z0, x1, z1] = d.bounds;
    const pad = 30;
    this.x0 = x0 - pad;
    this.z0 = z0 - pad;
    this.s = 1.6;
    this.w = Math.ceil((x1 - x0 + 2 * pad) * this.s);
    this.h = Math.ceil((z1 - z0 + 2 * pad) * this.s);
    const c = (this.canvas = document.createElement('canvas'));
    c.width = this.w;
    c.height = this.h;
    const g = c.getContext('2d');
    const s = this.s;
    const ring = (flat, move = true) => {
      for (let i = 0; i < flat.length; i += 2) {
        const px = (flat[i] - this.x0) * s, pz = (flat[i + 1] - this.z0) * s;
        if (i === 0 && move) g.moveTo(px, pz); else g.lineTo(px, pz);
      }
    };
    g.fillStyle = '#e4ded3';
    g.fillRect(0, 0, this.w, this.h);
    for (const a of d.areas) {
      g.fillStyle = AREA_FILL[a.k];
      g.beginPath();
      for (const r of a.r) { ring(r); g.closePath(); }
      g.fill('evenodd');
    }
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const r of d.roads) {
      if (r.k > 2 && r.k !== 8) continue;
      g.strokeStyle = '#c3bcae';
      g.lineWidth = (r.w + 2.5) * s;
      g.beginPath(); ring(r.p); g.stroke();
    }
    const order = d.roads.slice().sort((a, b) => (b.k > 2 && b.k !== 8 ? 0 : 1) - (a.k > 2 && a.k !== 8 ? 0 : 1));
    for (const r of order) {
      g.strokeStyle = ROAD_FILL[r.k];
      g.lineWidth = Math.max(1.3, r.w * s);
      g.beginPath(); ring(r.p); g.stroke();
    }
    // raised decks (Dalby Court), under the buildings round them
    g.fillStyle = '#e6e1d6';
    g.strokeStyle = '#9b958a';
    g.lineWidth = 1;
    for (const dk of d.decks || []) for (const r of [...dk.s, ...dk.b]) { g.beginPath(); ring(r); g.closePath(); g.fill(); g.stroke(); }
    const campus = world.zones.find((z) => z.campus);
    for (const b of d.buildings) {
      const outer = ringOf(b.r[0]);
      const [cx, cz] = centroidOf(outer);
      const onCampus = campus && pointInRing(cx, cz, campus.ring);
      g.fillStyle = onCampus ? '#9db3d8' : '#cfc4b4';
      g.strokeStyle = onCampus ? '#7f97c2' : '#b3a795';
      g.lineWidth = 1;
      g.beginPath();
      for (const r of b.r) { ring(r); g.closePath(); }
      g.fill('evenodd');
      g.stroke();
    }
    const L = d.landmarks || {};
    if (L.albertHall) {
      const a = L.albertHall;
      g.fillStyle = '#c97c62';
      g.beginPath();
      g.ellipse((a.x - this.x0) * s, (a.z - this.z0) * s, a.rx * 0.86 * s, a.rz * 0.86 * s, a.a, 0, Math.PI * 2);
      g.fill();
    }
    if (L.queensTower) {
      const q = L.queensTower;
      g.save();
      g.translate((q.x - this.x0) * s, (q.z - this.z0) * s);
      g.rotate(q.a);
      g.fillStyle = '#d9a66b';
      g.fillRect(-8 * s, -8 * s, 16 * s, 16 * s);
      g.restore();
    }
    if (L.albertMemorial) {
      const m = L.albertMemorial;
      g.fillStyle = '#d9c58a';
      g.beginPath();
      g.arc((m.x - this.x0) * s, (m.z - this.z0) * s, 7 * s, 0, Math.PI * 2);
      g.fill();
    }
    // the Sherfield Walkway: its route through the buildings, and its door on Dalby Court
    if ((d.decks || []).length) {
      const P = (x, z) => [(x - this.x0) * s, (z - this.z0) * s];
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const [col, w] of [['#ffffff', 3.2], ['#003e74', 1.8]]) {
        g.strokeStyle = col;
        g.lineWidth = Math.max(w * 0.8, w * s * 1.2);
        g.setLineDash(col === '#003e74' ? [Math.max(3, 4 * s), Math.max(2, 3 * s)] : []);
        g.beginPath();
        if (d.facultyRamp) {
          g.moveTo(...P(105.28,-75.79));
          for(const pt of [d.facultyRamp.top,d.facultyRamp.foot,[47.88,-28.44],[38.87,-28.93],[34.73,-28.34]]) g.lineTo(...P(...pt));
        }
        WALKWAY_ROUTE.forEach(([x, z], i) => (i ? g.lineTo(...P(x, z)) : g.moveTo(...P(x, z))));
        g.stroke();
      }
      g.setLineDash([]);
      // Entrance markers distinguish the RCS1, Fleming and Chemistry doors.
      const named = new Set(['Skempton Building','Sir Alexander Fleming Building','Chemistry Building','Chemistry RCS1',
        'Faculty Building','Bessemer Building','Electrical & Electronic Engineering Building']);
      const doors = d.entrances.filter(e=>named.has(e.n)).map(e=>[e.x,e.z]);
      g.fillStyle = '#003e74';
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(1.5, 1.2 * s);
      for(const point of [WALKWAY_DOOR,...doors]){
        const [dx,dz]=P(...point);
        g.beginPath();
        g.arc(dx,dz,point===WALKWAY_DOOR ? 3.5*s : 2.2*s,0,Math.PI*2);
        g.fill(); g.stroke();
      }
      g.restore();
    }
    this.labels = [];
    for (const name of MAP_LABELS) {
      const l = d.labels.find((x) => x.n === name);
      if (l) this.labels.push({ n: name, x: l.x, z: l.z });
    }
    if (L.albertMemorial) this.labels.splice(2, 0, { n: 'Albert Memorial', x: L.albertMemorial.x, z: L.albertMemorial.z });
    if ((d.decks || []).length) this.labels.push({ n: 'Sherfield Walkway', x: WALKWAY_DOOR[0] + 6, z: WALKWAY_DOOR[1] + 4 });
  }

  toPx(x, z) { return [(x - this.x0) * this.s, (z - this.z0) * this.s]; }
  toWorld(px, pz) { return [px / this.s + this.x0, pz / this.s + this.z0]; }
}

export class MiniMap {
  constructor(canvas, img) {
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.img = img;
    this.northUp = false;
  }

  draw(player, camYaw, target, others = []) {
    const g = this.g, W = this.c.width, R = W / 2;
    const plan=this.img.planAt(player.pos),level=plan?.floor(player.pos);
    const k = R / ((plan ? 18 : 115) * this.img.s);
    const rot = this.northUp ? 0 : camYaw;
    g.save();
    g.clearRect(0, 0, W, W);
    g.beginPath();
    g.arc(R, R, R, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#e4ded3';
    g.fillRect(0, 0, W, W);
    g.translate(R, R);
    g.rotate(rot);
    if(plan){
      const [x,z]=plan.loc(player.pos);
      g.rotate(-plan.angle);
      g.scale(k*this.img.s,k*this.img.s);
      g.translate(-x,-z);
      plan.paint(g,level,1,true);
    }else{
      g.scale(k, k);
      const [px, pz] = this.img.toPx(player.pos.x, player.pos.z);
      g.drawImage(this.img.canvas, -px, -pz);
    }
    g.restore();
    if(plan){
      g.fillStyle='#133451';g.font='700 22px -apple-system,sans-serif';
      g.textAlign='center';g.textBaseline='middle';
      g.fillText('L'+level,R,R+R*.71);
    }
    // other players online
    g.fillStyle = '#ffffff';
    g.strokeStyle = 'rgba(0, 30, 70, 0.8)';
    g.lineWidth = 2;
    for (const o of others) {
      const dx = (o.x - player.pos.x) * this.img.s * k, dz = (o.z - player.pos.z) * this.img.s * k;
      const ox = dx * Math.cos(rot) - dz * Math.sin(rot), oy = dx * Math.sin(rot) + dz * Math.cos(rot);
      if (ox * ox + oy * oy > (R - 6) * (R - 6)) continue;
      g.beginPath();
      g.arc(R + ox, R + oy, 5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    if (target) {
      const dx = (target.x - player.pos.x) * this.img.s * k, dz = (target.z - player.pos.z) * this.img.s * k;
      let ox = dx * Math.cos(rot) - dz * Math.sin(rot), oy = dx * Math.sin(rot) + dz * Math.cos(rot);
      const l = Math.hypot(ox, oy);
      if (l > R - 12) { ox *= (R - 12) / l; oy *= (R - 12) / l; }
      g.fillStyle = '#ffb703';
      g.strokeStyle = '#ffffff';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(R + ox, R + oy, 9, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    g.save();
    g.translate(R, R);
    g.rotate(rot + Math.PI - player.yaw);
    g.fillStyle = '#003e74';
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -15); g.lineTo(11, 12); g.lineTo(0, 6); g.lineTo(-11, 12); g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    if (!this.northUp) {
      // a small N on the rim
      const nx = R + Math.sin(-rot) * (R - 14), ny = R - Math.cos(-rot) * (R - 14);
      g.fillStyle = '#003e74';
      g.font = '600 20px -apple-system, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('N', nx, ny);
    }
  }
}

// Let the three Imperial College Road buildings fit on the same map even
// when a narrow phone screen leaves little space for the full names.
const shortNames = {
  'Chemistry Building':'Chemistry', 'Chemistry RCS1':'RCS1', 'Skempton Building':'Skempton',
  'Sir Alexander Fleming Building':'Fleming', 'Electrical & Electronic Engineering Building':'EEE',
  'City & Guilds Building':'City & Guilds', 'Dyson School of Design Engineering':'Dyson',
  'Imperial College Business School':'Business School', 'Imperial College Union':'Union',
  'Bessemer Building':'Bessemer', 'Faculty Building':'Faculty', 'Abdus Salam Library':'Library',
  'Huxley Building':'Huxley', 'Sherfield Building':'Sherfield', 'Blackett Laboratory':'Blackett',
};
const campus = [-216,-203,214,110];
const insideCampus = ({x,z}) => x>=campus[0] && z>=campus[1] && x<=campus[2] && z<=campus[3];

export class BigMap {
  constructor(overlay, canvas, img, onTeleport) {
    this.overlay = overlay;
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.img = img;
    this.toggle=overlay.querySelector('#map-scale');
    this.toggle.onclick=()=>this.open(this.player,this.target,this.plan?true:!this.zoom,0,null);
    if(img.plans.length){
      this.switchFloor=overlay.querySelector('#map-floor');
      const choices=[];
      for(const plan of img.plans)for(const n of Object.keys(plan.levels)){
        const index=choices.push([plan,+n]);
        this.switchFloor.add(new Option(plan.title+' · '+(plan.levels[n].short||'L'+n),index));
      }
      this.switchFloor.hidden=false;
      this.switchFloor.onchange=()=>{
        const [plan,level]=choices[this.switchFloor.selectedIndex-1]||[null,0];
        this.open(this.player,this.target,true,level,plan);
        this.switchFloor.blur();
      };
      this.choices=choices;
      this.search=roomSearch(overlay,this,onTeleport);
    }
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      if(this.pickRoom){
        const p=this.pickRoom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
        if(p)onTeleport(p.x,p.z,p);
        return;
      }
      const px = this.left + ((e.clientX - r.left) / r.width) * this.width;
      const pz = this.top + ((e.clientY - r.top) / r.height) * this.height;
      const [x, z] = this.img.toWorld(px, pz);
      onTeleport(x, z);
    });
  }

  open(player, target, zoom=insideCampus(player.pos) && (!target || insideCampus(target)),level,plan=target?null:this.img.planAt(player.pos)) {
    this.player=player;
    this.target=target;
    this.zoom=zoom;
    this.pickRoom=null;
    this.plan=plan;
    this.level=level??plan?.floor(player.pos);
    if(this.switchFloor){
      this.switchFloor.selectedIndex=1+this.choices.findIndex(([p,l])=>p===plan&&l===this.level);
      this.overlay.classList.toggle('indoor',!!plan);
    }
    if(plan){
      this.toggle.textContent='Campus map';
      this.pickRoom=openPlan(this.c,plan,this.level,player);
      this.overlay.classList.remove('hidden');
      return;
    }
    this.c.setAttribute?.('aria-label',zoom?'Campus map':'Wider map');
    this.toggle.textContent=zoom?'Wider map':'Campus map';
    const img=this.img;
    [this.left,this.top]=zoom?img.toPx(campus[0],campus[1]):[0,0];
    this.width=zoom?(campus[2]-campus[0])*img.s:img.w;
    this.height=zoom?(campus[3]-campus[1])*img.s:img.h;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const scale = Math.min((innerWidth-32)/this.width,(innerHeight-90)/this.height);
    this.c.style.width = `${Math.floor(this.width * scale)}px`;
    this.c.style.height = `${Math.floor(this.height * scale)}px`;
    this.c.width = Math.floor(this.width * scale * dpr);
    this.c.height = Math.floor(this.height * scale * dpr);
    const project=(x,z)=>{
      const [u,v]=img.toPx(x,z);
      return [(u-this.left)*this.c.width/this.width,(v-this.top)*this.c.height/this.height];
    };
    const g = this.g;
    g.drawImage(img.canvas,this.left,this.top,this.width,this.height,0,0,this.c.width,this.c.height);
    g.font = `600 ${Math.round(11 * dpr)}px -apple-system, BlinkMacSystemFont, sans-serif`;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    const [px,pz]=project(player.pos.x,player.pos.z);
    const placed = [[px-9*dpr,pz-9*dpr,px+9*dpr,pz+9*dpr]];
    for (const l of img.labels) {
      const [X,Z]=project(l.x,l.z);
      const name=zoom && shortNames[l.n] || l.n;
      const w=g.measureText(name).width/2+3*dpr;
      if(X-w<0 || X+w>this.c.width || Z<0 || Z>this.c.height) continue;
      for(const offset of [0,-15,19]){
        const Y=Z+offset*dpr;
        const box=[X-w,Y-12*dpr,X+w,Y+4*dpr];
        if(box[1]<0 || box[3]>this.c.height) continue;
        if(placed.some(b=>!(box[2]<b[0] || box[0]>b[2] || box[3]<b[1] || box[1]>b[3]))) continue;
        placed.push(box);
        g.lineWidth = 3 * dpr;
        g.strokeStyle = 'rgba(255,255,255,0.9)';
        g.strokeText(name, X, Y);
        g.fillStyle = '#2b3446';
        g.fillText(name, X, Y);
        break;
      }
    }
    if (target) {
      const [x, z] = project(target.x, target.z);
      g.fillStyle = '#ffb703';
      g.beginPath(); g.arc(x,z,7*dpr,0,Math.PI*2); g.fill();
    }
    g.fillStyle = '#003e74';
    g.strokeStyle = '#fff';
    g.lineWidth = 3 * dpr;
    g.beginPath(); g.arc(px,pz,7*dpr,0,Math.PI*2); g.fill(); g.stroke();
    this.overlay.classList.remove('hidden');
  }

  close() { this.search?.close(); this.overlay.classList.add('hidden'); }
  get isOpen() { return !this.overlay.classList.contains('hidden'); }
}

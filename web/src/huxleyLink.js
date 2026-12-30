// The turn into Huxley at the west end of Sherfield Walkway, down one
// storey to the Queen's Gate reception. Coordinates in the frame of No. 180.
// +u is south along the façade, +v is west towards the street.
import * as THREE from 'three';
import {BuildingBuilder,ringOf} from './geom.js';
import {trimSolid,openingFrame} from './openings.js';
import {automaticDoor} from './doors.js';
import {TURN,FOOT,TOP,RUN,SPLIT,SOUTH,RISE,STREET_DOOR,UPPER,UPPER_TURN,installFloors,labU,labOpenings,labVoids} from './huxleyPlan.js';
import {streetFront} from './huxleyFront.js';
import {interiorKit} from './huxleyLight.js';
import {polishedFloors} from './reflections.js';
import {computingWing} from './huxleyEast.js';
import {southRooms} from './huxleySouth.js';
import {concourse} from './huxleyConcourse.js';
import {teachingLobby} from './huxleyTheatre.js';
import {welcome} from './huxleyReception.js';
import {computingLabs} from './huxleyLabs.js';
import {finishScreens} from './huxleyScreens.js';

const ALLOY='#b5b9ba', DARK='#263d4d', WHITE='#edeae2', BLUE='#19497a';
const RIGHT=Math.PI/2;

// The south lightwell ends at the roof of the teaching rooms. Keep the
// original opening on upper storeys and close it above Room 340.
// Clip the two doorway boxes out of the generated Huxley base. Carry through
// every vertex attribute, including storey datum and procedural window UVs.
// Splitting the outline into two buildings would shift all 45 precast bays.
function portals(geometry,local,holes) {
  const attributes=Object.entries(geometry.attributes);
  const result=attributes.map(()=>[]);
  function vertex(i) {
    const fields=[];
    for (const [,a] of attributes) for (let j=0;j<a.itemSize;j++) fields.push(a.array[i*a.itemSize+j]);
    const [u,v]=local(fields[0],fields[2]);
    return [u,v,...fields];
  }
  function emit(p) {
    let k=2;
    for (let i=0;i<attributes.length;i++) {
      const n=attributes[i][1].itemSize;
      for (let j=0;j<n;j++) result[i].push(p[k++]);
    }
  }
  function draw(poly) {
    for (let i=1;i<poly.length-1;i++) {
      emit(poly[0]); emit(poly[i]); emit(poly[i+1]);
    }
  }
  function cut(poly,h) {
    if (poly.length<3) return;
    if (h===holes.length) return draw(poly);
    const [u0,u1,v0,v1,y0,y1]=holes[h];
    const faces=[[0,u0,1],[0,u1,-1],[1,v0,1],[1,v1,-1],[3,y0,1],[3,y1,-1]];
    if (faces.some(([axis,b,s])=>poly.every(p=>(p[axis]-b)*s<=0))) return cut(poly,h+1);
    for (const [axis,b,s] of faces) {
      const inside=[], outside=[];
      for (let j=0;j<poly.length;j++) {
        const a=poly[j], next=poly[(j+1)%poly.length];
        const da=(a[axis]-b)*s, db=(next[axis]-b)*s;
        (da>=0 ? inside:outside).push(a);
        if ((da>=0)!==(db>=0)) {
          const t=da/(da-db), hit=a.map((v,k)=>v+(next[k]-v)*t);
          inside.push(hit);
          outside.push(hit);
        }
      }
      cut(outside,h+1);
      poly=inside;
      if (poly.length<3) return;
    }
  }
  for (let i=0;i<geometry.attributes.position.count;i+=3) cut([vertex(i),vertex(i+1),vertex(i+2)],0);
  for (const [i,[name,a]] of attributes.entries()) geometry.setAttribute(name,new THREE.Float32BufferAttribute(result[i],a.itemSize));
  geometry.computeBoundingSphere();
  return geometry;
}

function shell(world,group,at,local,lobby,Y) {
  const {data}=world;
  const records=data.buildings.filter(b=>data.facades[b.fs]?.name==='Huxley Building');
  const base=records.find(b=>!b.m);
  const outline=ringOf(base.r[0]);
  // The low south return previously overlapped the north wall of the bridge.
  for (const i of [11,12,13,14]) outline[i][1]-=1.1;
  const bb=new BuildingBuilder((x,z)=>world.heightAt(x,z));
  bb.addBuilding({...base,r:[outline.flat(),...base.r.slice(1)]},data.facades);
  const mesh=new THREE.Mesh(portals(bb.geometry(),local,[
    [-10.77,1.81,-3.75,.46,lobby-1.03,lobby+3.799],
    [-42.85,-30.36,-1.31,.46,lobby-.03,lobby+2.836],
    [4.74,10.22,-35.06,-28.32,Y-.16,Y+3.06],
    [5.35,18.43,-20.99,-11.16,base.b-.2,Y+4.489],
    // The rear court begins on the roof of Computing. Only its four
    // inner walls need trimming, the outer precast bays stay continuous.
    [-31,-5.27,-33.05,-16.68,lobby-.1,Y+.04],
    [-5.948,-4.912,-31.897,-18.344,Y+.19,Y+3.121],
    [-44.32,-29.942,-40.283,-37.165,Y+.11,Y+3.128],
    [3.18,11.1,-60.18,-47.96,base.b-.5,3.301],
  ]),world.buildingMat || world.propMat);
  mesh.name='Huxley · open base';
  mesh.castShadow=mesh.receiveShadow=true;
  group.add(mesh);
  for (const b of records) {
    const old=world.col.polys.find(p=>p.ring.length*2===b.r[0].length && p.ring.some(([x,z])=>x===b.r[0][0] && z===b.r[0][1]));
    if (!old) continue;
    if (b.m) { old.y0=b.b+b.m; continue; }
    world.col.remove(old);
    // Register each level separately. In particular the room over the
    // auditorium has a different outline from the raked theatre below it.
    const lower=[...outline.slice(0,23),at(1.82,.041),at(1.82,-3.28),
      at(5.98,-3.28),at(5.98,-7.271),at(24.22,-7.271),at(24.22,-20.315),
      at(17.748,-20.315),at(17.748,-26.821),at(5.957,-26.821),
      at(5.957,TOP-.07),at(2.41,TOP-.07),at(2.41,FOOT-.04),
      at(-.75,FOOT-.04),at(-.75,-13),at(-8.43,-13),at(-8.43,-3.28),
      at(-3.39,-3.28),at(-3.39,-1.79),at(-10.51,-1.79),at(-10.51,.041),outline[23]];
    // The low wing bridges the bend from Ayrton Road into Wells Way.
    // A solid outline here used to meet Sherfield across the whole lane.
    const e=data.entrances.find(e=>e.n==='Huxley Building');
    const passage=openingFrame(e.x,e.z,e.a,[
      [3.18,-60.18,11.1,-47.96,b.b-.4,3.301],
      ...labVoids(b.b-.4,Y-.279),
    ]);
    trimSolid({p:lower.flat(),b:b.b-.4,h:Y-.279-(b.b-.4),openings:passage.cuts},
      (poly,b,t)=>world.addCollider(poly,b,t));
    const rim=[...outline.slice(0,14),at(7.54,-35.041),at(5.861,-35.041),
      at(5.861,-47.789),at(-3.321,-47.789),at(-3.321,-56.114),at(-34.23,-56.114),
      at(-34.23,-43.556),at(-30.13,-43.556),at(-30.13,-34.986),at(-5.25,-34.986),
      at(-5.25,-18.26),at(-.75,-18.26),at(-.75,-12.78),at(-3.26,-12.78),
      at(-3.26,-7.627),at(5.3,-7.627),at(5.3,-11.721),at(18.326,-11.721),
      at(18.326,-13.84),at(25.05,-13.84),at(25.05,-27.436),at(5.967,-27.436),
      at(5.967,-28.476),at(7.39,-28.476),...outline.slice(14)];
    // The northern doorway leads out under the old spine of Huxley.
    // Preserve the floor above and the shared wall next to Room 308.
    const link=openingFrame(e.x,e.z,e.a,[[-44.32,-40.283,-29.94,-37.165,Y-.279,Y+3.086]]);
    trimSolid({p:rim.flat(),b:Y-.279,h:3.365,openings:link.cuts},
      (poly,b,t)=>world.addCollider(poly,b,t));
    // Keep headroom over the tiered rooms and cap the occupied top floor
    // with the actual soffits for the follow camera.
    world.addCollider(outline,b.b+b.h-.19,b.b+b.h);
  }
}

// The final turn on the deck is west of the original model's dead end.
// It follows the south wall as far as the door behind the last blue post.
function returnLanding(f){
  const {world,group,at,Y,box,block,floor,ceiling,wall,sign,s,c}=f;
  const end=-28.307,roof=Y+2.796;
  floor(6.9,10.983,-35,end,Y,'#afaea6','stone',.35);
  ceiling(6.89,10.985,-35.012,end,roof);
  wall(8.92,end-.043,4.055,.124,Y,roof,'#dddacf');
  wall(7.101,-34.945,2.529,.17,Y,roof,'#e6e5e1');
  block(10.866,(-35+end)/2,.135,35+end,Y-.394,roof);
  for(const h of [.074,1.062])box(BLUE,10.789,Y+h,(-35+end)/2,.102,.084,35+end);
  for(let i=0;i<54;i++)box(BLUE,10.79,Y+.558,end-.074-.121*i,.038,.938,.073);
  for(const z of [-34.89,-32.76,-30.46,-28.445])box(BLUE,10.799,Y+1.402,z,.116,2.815,.112);
  box('#eceddf',9.064,Y+1.438,end-.168,2.123,2.01,.102);
  for(let k=0;k<7;k++)box(k%2?'#c6d3e4':'#a9c2d5',9.064,Y+.762+.161*k,end-.234,1.856,.153,.041);
  sign('Huxley Building',9.064,Y+2.121,end-.234,1.923,.301,Math.PI);
  sign('Entrance   →',9.064,Y+.563,end-.235,1.937,.219,Math.PI);
  wall(7.081,-33.208,.17,3.642,Y,roof,'#ebe8df');
  for(const side of [-1,1]){
    for(const dist of [.793,1.554])box(WHITE,7.08,Y+1.141,TURN+side*dist,.119,2.282,.076);
    box('#89a6b0',7.08,Y+1.151,TURN+side*1.159,.019,2.233,.714,'glass');
    block(7.08,TURN+side*1.17,.159,.828,Y-.351,roof);
    for(const h of [.066,2.219])box(WHITE,7.08,Y+h,TURN+side*1.158,.135,.093,.722);
    for(const h of [.964,1.496])for(let i=0;i<5;i++)box('#a8b5b6',7.113,Y+h,TURN+side*(.909+.121*i),.041,.029,.029);
  }
  box(WHITE,7.08,Y+2.521,TURN,.214,.577,3.159);
  box('#646762',7.21,Y+2.295,TURN,.082,.116,3.151,'steel');
  box('#1b2123',7.247,Y+2.301,TURN,.094,.062,.227);
  box('#898e8e',7.081,Y+.002,TURN,.206,.004,1.536,'steel');
  block(7.08,TURN,.24,3.143,Y+2.237,roof);
  automaticDoor(world,group,{centre:at(7.08,TURN),axis:[s,c],sill:Y,width:1.51,height:2.235,
    name:'Huxley · Walkway entrance',frame:WHITE});
  sign('Huxley Building    ·    Level 3',7.24,Y+2.563,TURN,3.046,.296,RIGHT);
  sign('Sherfield Walkway     ·     Dalby Court   →',6.94,Y+2.521,TURN,3.073,.266,-RIGHT);
  sign('IMPERIAL',7.19,Y+1.751,-31.81,.669,.261,RIGHT,'#ecece8','#123d83');
}

function stair(f) {
  const {box,beam,block,wall,floor,shade,lo,lobby,Y,hi,ceiling,sign}=f;
  const mid=(lobby+Y)/2,rise=(Y-lobby)/18,len=9*RUN;
  const first=TOP+len,last=FOOT-len,centre=(SPLIT+SOUTH)/2,width=SOUTH-SPLIT;
  for(const [v,y] of [[TOP,Y],[last,mid]]){
    for(let j=0;j<9;j++){
      const h=y-(j+1)*rise, z=v+(j+.5)*RUN;
      box('#d1cdc2',centre,h-.19,z,width,.38,RUN);
      box('#44443f',centre,h+.003,z+RUN/2-.035,width,.006,.053);
      box('#91928c',centre,h-.031,z+RUN/2-.006,width,.058,.011,'steel');
      box('#96958f',centre,h+.002,z-RUN*.464,width,.004,.022);
      if(!f.low)shade(centre,h,z-.107,width,.144,.25);
    }
    for(const u of [SPLIT+.124,SOUTH-.148]){
      for (const dy of [.145,.77,.93])beam(dy>.84?'#464849':'#202d31',[u,y+dy,v],[u,y-9*rise+dy,v+len],dy>.84?.033:.018);
      for(let k=0;k<21;k++) {
        const z=v+len*k/21, h=y-k*rise*9/21;
        box('#2e3537',u,h+.43,z,.021,.926,.032);
      }
    }
  }
  floor(SPLIT,SOUTH,first,last,mid,'#c9c7bc','stone');
  shade(centre,mid,first+.119,width,.67,.25);
  for(const x of [SPLIT+.124,SOUTH-.148]){
    for(const h of [.145,.77,.93])beam('#393d3f',[x,mid+h,first],[x,mid+h,last],h>.84?.034:.017);
    for(let i=0;i<11;i++)box('#252e30',x,mid+.461,first+(last-first)*i/10,.024,.923,.03);
    block(x,(TOP+FOOT)/2,.079,FOOT-TOP+.23,lobby-.39,hi);
    beam('#363b3d',[x,Y+.93,TOP],[x,Y+.93,TOP-.218],.033);
    beam('#363b3d',[x,lobby+.93,FOOT+.213],[x,lobby+.93,FOOT],.033);
  }
  // The gallery parapet is open above the stair void, with a clear view
  // from the seats on the upper floor to the entrance at the foot.
  {
    const a=TOP,b=FOOT;
    const x=2.424, z=(a+b)/2,n=Math.ceil((b-a)/.129);
    for(const h of [.109,1.021])box('#263037',x,Y+UPPER+h,z,.05,.046,b-a,'steel');
    for(let i=0;i<=n;i++)box('#161e23',x,Y+UPPER+.568,a+(b-a)*i/n,.03,.942,.026);
    block(x,z,.09,b-a,lobby-.48,hi);
    wall(2.377,z,.166,b-a,lobby,Y+.19,'#ece9df');
  }
  wall(5.973,(FOOT+TOP)/2,.166,FOOT-TOP,lobby,hi,'#eeede9');
  floor(2.47,SOUTH,TOP,FOOT,lobby-.37,'#777771','stone');
  ceiling(SPLIT,SOUTH,TOP,FOOT,hi);
  sign('3    Sherfield Walkway    ↑',4.192,Y+2.531,TOP-.062,2.993,.333);
}

function stairsHall(f){
  const {Y,lobby,lo,hi,floor,ceiling,wall,box,block,sign}=f;
  // Level 2. Reception and the lower lift bank are in a wider bay.
  floor(labU(449),SOUTH,-12.96,STREET_DOOR,lobby);
  floor(-.74,SOUTH,FOOT,-12.96,lobby);
  ceiling(-8.36,SOUTH,-12.96,STREET_DOOR,lo);
  ceiling(-.74,SOUTH,FOOT,-12.96,lo);
  block(-1.213,-8.12,14.28,9.647,lo,lo+.131);
  block(2.602,-16.86,6.642,7.804,lo,lo+.13);
  wall(-3.2625,-13.042,5.075,.166,lobby,lo);
  wall(-5.861,-3.207,5.024,.168,lobby,lo);
  wall(3.861,-3.21,4.179,.162,lobby,lo);
  wall(5.978,-5.315,.18,4.14,lobby,lo);
  wall(.873,-20.847,3.209,.174,lobby,lo);
  const w=5.127;
  box('#393f42',-.79,lobby+.006,-4.209,w,.012,1.837,'carpet');
  for(let i=0;i<36;i++)box('#586162',-.79,lobby+.014,-3.322-i*.05,w,.006,.012);
  for (const [u,v,width,depth] of [[-3.2625,-12.919,5.075,.082],
    [-5.869,-3.33,5.024,.063],[3.845,-3.33,4.082,.063],[5.856,-5.342,.071,4.06],[.884,-20.715,3.154,.054]]) {
    box('#5a5c5a',u,lobby+.068,v,width,.131,depth,'steel');
  }
  for(const z of [-5.793,-12.256,-18.427]){
    for(const x of [2.054,4.931]){
      box('#d6d6ce',x,lo-.011,z,.527,.021,.413);
      box('#767773',x,lo-.018,z,.479,.023,.358);
      if(!f.low)for(let j=0;j<7;j++)box('#b8b8b1',x,lo-.037,z+j*.048-.148,.468,.017,.028);
    }
  }
  sign('Queen’s Gate    ↑',-.703,lobby+2.632,STREET_DOOR-.18,2.271,.284,Math.PI);
  sign('3    Walkway      ↑        Clore    →',2.548,lo-.218,-12.902,3.392,.329);
  sign('2    Reception      ·      Queen’s Gate    ↑',2.548,lo-.218,-13.002,3.392,.329,Math.PI);
  for(const x of [1.133,3.963])box('#72777a',x,lo-.056,-12.956,.017,.118,.019);
  block(2.548,-12.96,3.41,.148,lo-.411,lo);
}

export function buildHuxleyLink(world,Y) {
  const group=new THREE.Group();
  group.name='Huxley · Sherfield Walkway to Queen’s Gate';
  const e=world.data.entrances.find(e=>e.n==='Huxley Building');
  if(!e)return group;
  const c=Math.cos(e.a),s=Math.sin(e.a);
  const at=(u,v)=>[e.x+u*c+v*s,e.z-u*s+v*c];
  const local=(x,z)=>[(x-e.x)*c-(z-e.z)*s,(x-e.x)*s+(z-e.z)*c];
  const lobby=world.heightAt(...at(0,2))+RISE;
  const slopeStart=world.heightAt(...at(-9.383,.208))+.038;
  shell(world,group,at,local,lobby,Y);
  const hall=new THREE.Group();
  hall.position.set(e.x,0,e.z); hall.rotation.y=e.a; group.add(hall);
  const f=interiorKit({world,group,hall,at,local,lobby,Y,c,s,slopeStart,low:world.quality==='low'});
  streetFront(f);
  stairsHall(f);
  stair(f);
  returnLanding(f);
  welcome(f);
  concourse(f);
  southRooms(f);
  computingWing(f);
  teachingLobby(f);
  f.flush('Huxley · teaching rooms and reception');
  computingLabs(f);
  finishScreens(f);
  f.inLabs=(u,v)=>(u>=-8.36&&u<=labU(449)&&v< -9.35&&v>=-12.96)||
    labOpenings.some(([a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d);
  f.finish();
  // Restrict the reflection pass to the interior so it never renders
  // the campus again. The angled return and the lecture halls are carpet.
  polishedFloors(f,[
    {y:lobby,bounds:[labU(449),SOUTH,FOOT,STREET_DOOR],
      includes:(u,v,y)=>y<lobby+2.937&&(u>=-.74||v>=-12.96)},
    {y:Y+UPPER,bounds:[-5.146,5.3,TOP,-7.717],
      includes:(u,v,y)=>y>Y&&y<Y+3.28&&(u<=2.46||v> -20.76)}
  ],f.hall);
  installFloors(f);
  return group;
}

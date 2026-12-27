import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s]?new URL(aliases[s],page).href:s,c); }});
const THREE = await import('three');
const {World} = await import('../web/src/world.js');
const {ringOf} = await import('../web/src/geom.js');
const {Player,DEFAULT_LOOK} = await import('../web/src/player.js');
const {prepareDalby,buildDecks} = await import('../web/src/dalby.js');
const {prepareExhibition,buildExhibition}=await import('../web/src/exhibition.js');
const {prepareSkempton,buildSkempton} = await import('../web/src/skempton.js');
const {courtyardMaterial}=await import('../web/src/dalbyEast.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain = readFileSync(new URL('data/terrain.bin',page));
const heights = new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
prepareSkempton(data);
prepareExhibition(data);
prepareDalby(data);
const world = Object.assign(Object.create(World.prototype),{
  data,quality:'high',bounds:data.bounds,platforms:[],nightHooks:[],
  decks:data.decks.map(d=>({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
  propMat:new THREE.MeshLambertMaterial({vertexColors:true}),drapeMat:new THREE.MeshLambertMaterial(),
  hideTrees(){}, addShrubs(){},
});
world.buildColliders();
world.buildDecks();
const context=new Proxy({measureText:t=>({width:t.length*53})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const foyer=buildExhibition(world,data);
foyer.updateMatrixWorld(true);
const wing=buildSkempton(world,data);
wing.updateMatrixWorld(true);
const model = buildDecks(world,data);
delete globalThis.document;
model.updateMatrixWorld(true);
const player = new Player(world,DEFAULT_LOOK);
const Y = world.decks[0].y;

function walk([x,z],[tx,tz],y) {
  const length = Math.hypot(tx-x,tz-z);
  player.place(x,z,y);
  player.onGround=true;
  const yaw=Math.atan2(x-tx,z-tz), input={moveX:0,moveY:1,consume:()=>false};
  const levels=new Set([y]);
  for (let i=0; i<Math.round(length/3.4*60)+6; i++) {
    player.update(1/60,input,yaw);
    levels.add(player.pos.y);
    assert.ok(player.onGround,'fell off the route at '+player.pos.toArray());
  }
  assert.ok(Math.hypot(tx-player.pos.x,tz-player.pos.z)<.35,'missed '+[tx,tz]+' at '+player.pos.toArray());
  return levels;
}

test('diagonal Faculty boardwalk joins the east bridge to the foot of the Skempton passage',()=>{
  const upper = [105.28,-75.71], lower = [51.9,-31.75];
  walk(upper,lower,Y);
  assert.ok(Math.abs(player.pos.y-world.heightAt(...lower))<.08);
  walk(lower,upper,world.heightAt(...lower));
  assert.equal(player.pos.y,Y);
});

test('both flights beside EEE work in both directions',()=>{
  const upper=[49.21,-58.76], lower=[51.51,-40.83];
  walk(upper,lower,Y);
  assert.ok(Math.abs(player.pos.y-world.heightAt(...lower))<.1);
  walk(lower,upper,world.heightAt(...lower));
  assert.equal(player.pos.y,Y);
});

test('the Bessemer landing sits fourteen steps above Dalby Court',()=>{
  const levels = walk([91.95,-95.94],[91.1,-102.99],Y);
  assert.equal(levels.size,15);
  assert.ok(Math.abs(player.pos.y-Y-2.24)<.001);
});

test('the covered way through Skempton has an uninterrupted sightline',()=>{
  const ray = new THREE.Raycaster(new THREE.Vector3(33,1,-29),new THREE.Vector3(1,0,0),0,18);
  assert.equal(ray.intersectObjects([model,wing]).length,0);
  walk([33,-29],[51,-29],world.heightAt(33,-29));
});

test('no solid glass or deck crosses the open ramp below the Faculty Building',()=>{
  for (let i=0;i<=38;i++) {
    const t=i/38, x=103.36-51.46*t, z=-74.13+42.38*t;
    const y=Y+(world.heightAt(51.9,-31.75)+.035-Y)*t;
    assert.ok(!world.solidAt(x,z,y+1.72),'headroom at '+[x,z]);
    const ray = new THREE.Raycaster(new THREE.Vector3(x,y+.1,z),new THREE.Vector3(0,1,0),0,2.04);
    assert.equal(ray.intersectObject(model).length,0,'mesh at '+[x,z]);
  }
});

test('the Sherfield Walkway is open from the court at first-floor height',()=>{
  const v = new THREE.Vector3(-1,0,.12).normalize();
  const ray = new THREE.Raycaster(new THREE.Vector3(55,Y+1.65,-60.49),v,0,9.5);
  assert.equal(ray.intersectObject(model).length,0);
  walk([55,-60.49],[47,-59.5],Y);
  walk([47,-59.5],[43.5,-57.7],Y);
  assert.equal(player.pos.y,Y);
});

test('the ramp landing feeds directly into the passage towards the plaza',()=>{
  walk([51.9,-31.75],[51.6,-29],world.heightAt(51.9,-31.75));
  walk([51.6,-29],[33,-29],world.heightAt(51.6,-29));
});

test('the Dalby race targets are on accessible parts of the raised court',()=>{
  for (const name of ['Bessemer Building','Faculty Building','Electrical & Electronic Engineering Building']) {
    const {x,z} = data.dash.find(e=>e.n===name);
    assert.equal(world.surfaceAt(x,z),Y,name);
    assert.ok(!world.solidAt(x,z,Y+.36),name);
    const p = new THREE.Vector3(x,Y,z);
    world.collide(p,.35);
    assert.ok(Math.hypot(x-p.x,z-p.z)<.01,name);
  }
});

test('the City and Guilds doorway joins the outside mat across its full walking width',()=>{
  const eye=new THREE.Vector3(126.4,Y,-84.21);
  world.updateEntrance(eye,1);
  foyer.updateMatrixWorld(true);
  for (const off of [-1.13,0,1.13]) {
    const inner=[127.56,-84.39+off], outer=[121.32,-83.65+off];
    walk(inner,outer,Y);
    assert.equal(player.pos.y,Y);
    walk(outer,inner,Y);
    assert.equal(player.pos.y,Y);
    const start=new THREE.Vector3(inner[0],Y+1.68,inner[1]);
    const end=new THREE.Vector3(outer[0],Y+1.68,outer[1]);
    const ray=new THREE.Raycaster(start,end.clone().sub(start).normalize(),0,start.distanceTo(end));
    assert.equal(ray.intersectObjects([foyer,model]).length,0,'blocked threshold at '+off);
  }
});

test('the east crossing stays level through the turn to Faculty and the branch into Dalby',()=>{
  const door=[125.37,-84.19], junction=[115.3,-85.12];
  for (const path of [
    [door,junction,[109,-81.1],[105.28,-75.79],[103.36,-74.13]],
    [door,junction,[110,-86],[92,-86]],
  ]) {
    for (const route of [path,path.toReversed()]) for (let i=1; i<route.length; i++) {
      const levels=walk(route[i-1],route[i],Y);
      assert.ok([...levels].every(y=>Math.abs(y-Y)<.018),'incorrect level at '+route[i]);
    }
  }
});

test('the old spur to the brick wall no longer obstructs Unwin Road below the bridge',()=>{
  for (const [x,z] of [[109,-78],[109,-75],[109,-70],[110,-61]]) {
    const g=world.heightAt(x,z);
    assert.ok(!world.solidAt(x,z,g+1.62),'headroom at '+[x,z]);
    assert.equal(world.groundAt(x,z,g),g);
  }
});

test('curtain walls and illuminated signs use finite geometry and respond at night',()=>{
  const panes = model.getObjectByName('Dalby Court · curtain walls');
  const tones = new Set(), face = new THREE.Vector3(Math.sin(.1195),0,Math.cos(.1195));
  for (let i=0;i<25;i++) {
    const u=(i+.5)*36.4/25;
    const eye=new THREE.Vector3(61.45+u*face.z,15,-57.3-u*face.x).addScaledVector(face,-3);
    const hit=new THREE.Raycaster(eye,face,0,4).intersectObject(panes)[0];
    assert.ok(hit,'missing court-facing panel '+i);
    tones.add(new THREE.Color().fromBufferAttribute(panes.geometry.attributes.color,hit.face.a).getHex());
  }
  assert.ok(tones.size>=5,'the clear and opaque panes should have distinct tints');
  const labels = [];
  model.traverse(obj=>{
    if (!obj.isMesh) return;
    assert.ok(obj.geometry.attributes.position.array.every(Number.isFinite));
    if (obj.material.map?.isCanvasTexture) labels.push(obj.material);
  });
  assert.ok(labels.length);
  world.nightHooks.forEach(h=>h(0));
  const day = labels[0].emissiveIntensity;
  world.nightHooks.forEach(h=>h(1));
  assert.ok(labels[0].emissiveIntensity>day);
});

test('boardwalk floor and continuous weathered material follow the mapped gradient',()=>{
  const deck=model.getObjectByName('Faculty Building · timber boardwalk');
  const normal=deck.geometry.attributes.normal;
  assert.ok(normal.getY(0)>.99 && normal.getY(0)<1);
  for (let i=1;i<24;i++) {
    const t=i/24, x=103.36-51.46*t, z=-74.13+42.38*t;
    const y=world.rampHeight(x,z);
    const ray=new THREE.Raycaster(new THREE.Vector3(x,y+1,z),new THREE.Vector3(0,-1,0),0,2);
    const surface=ray.intersectObject(deck)[0];
    assert.ok(surface && Math.abs(surface.point.y-y)<.01,'missing plank at '+[x,z]);
  }
  for (const low of [true,false]) for (const ramp of [true,false]) {
    const shader={...THREE.ShaderLib.lambert,uniforms:{},defines:{USE_COLOR:''}};
    courtyardMaterial(low,ramp).onBeforeCompile(shader);
    assert.equal(shader.fragmentShader.match(/vec3 boardGrain\(/g)?.length,1);
    assert.ok(shader.fragmentShader.includes('uniform float uWet;'));
    assert.ok(shader.uniforms.uGround.value.isDataTexture);
  }
});

const {faculty,entrance,row,bay,courses,TILT,lintel}=await import('../web/src/faculty.js');
const intoFaculty=new THREE.Vector3(-Math.sin(TILT),0,Math.cos(TILT));
function northPane(u,y) {
  const [x,z]=faculty(u,-.744);
  const mesh=model.getObjectByName('Dalby Court · curtain walls');
  const hit=new THREE.Raycaster(new THREE.Vector3(x,y,z),intoFaculty,0,.89).intersectObject(mesh)[0];
  return hit?mesh.geometry.attributes.treatment.getX(hit.face.a):null;
}

test('Faculty has 16 glazed courses, with a short doorway and a separate open crossing',()=>{
  assert.deepEqual(courses.map(s=>s.length),Array(16).fill(27));
  const types=new Set();
  for(let j=0;j<16;j++)for(let i=0;i<27;i++) {
    const type=northPane((i+.5)*bay,Y+row*(j+.5));
    if(j<3&&((i>=2&&i<5)||(i>=15&&i<22)))assert.equal(type,null);
    else {
      assert.ok([1,3,4].includes(type),'missing glass at '+[i,j]);
      types.add(type);
    }
  }
  assert.equal(types.size,3);
  assert.ok(Math.abs(lintel-Y-2.73)<.001);
});

test('the Faculty pin and automatic leaves line up with the 1.05 m opening between planters',()=>{
  const [x,z]=faculty(entrance,0);
  const marker=data.entrances.find(p=>p.n==='Faculty Building');
  assert.ok(Math.hypot(marker.x-x,marker.z-z)<.004);
  const left=model.getObjectByName('Faculty Building · outer doors · left');
  const right=model.getObjectByName('Faculty Building · outer doors · right');
  world.updateEntrance({x:0,y:0,z:0},2,false);
  assert.ok(Math.abs(right.position.x-left.position.x-.525)<.0001);
  const [ax,az]=faculty(entrance,-.361);
  world.updateEntrance({x:ax,y:Y,z:az},.001,false);
  assert.ok(right.position.x-left.position.x>1.575);
  for(const side of [-1,1]) {
    assert.ok(!world.solidAt(...faculty(entrance+side*.52,0),Y+1.36));
    assert.ok(world.solidAt(...faculty(entrance+side*.54,0),Y+1.36));
    assert.ok(world.solidAt(...faculty(entrance+side*2.547,-.52),Y+.26));
  }
  walk(faculty(entrance,-3.64),faculty(entrance,1.86),Y);
  assert.equal(world.placeAt(x,z,Y),'Faculty Building');
  assert.equal(world.sheltered({x:player.pos.x,y:Y+1.7,z:player.pos.z}),true);
  assert.equal(world.sheltered({x:ax,y:Y+1.7,z:az}),false);
  assert.ok(world.solidAt(...faculty(entrance,2.71),Y+1.32));
  walk(faculty(entrance,1.86),faculty(entrance,-3.64),Y);
  world.updateEntrance({x:0,y:0,z:0},2,false);
  assert.ok(Math.abs(right.position.x-left.position.x-.525)<.0001);
});

test('the west seating terrace stays at court level round the corner, clear of the descending ramp',()=>{
  for(const sign of [-1,1]) {
    const path=[[-5.532,-2.56],[-5.532,3.64],[-5.532,6.413],[-7.31,9.73],[-7.31,12.04]].map(p=>faculty(...p));
    if(sign<0)path.reverse();
    for(let i=1;i<path.length;i++) {
      assert.equal(world.surfaceAt(...path[i]),Y);
      walk(path[i-1],path[i],Y);
    }
  }
  assert.ok(world.solidAt(...faculty(-1.83,.923),Y+.3));
  assert.ok(world.surfaceAt(...faculty(-4,20))<Y-3);
});

const ee=(u,v)=>[45.3+Math.cos(-1.6911)*u-Math.sin(-1.6911)*v,
  -73.99+Math.sin(-1.6911)*u+Math.cos(-1.6911)*v];

test('the two routes at Grantham share a plan position but not a floor',()=>{
  const start=ee(-27.21,6.4), door=ee(-27.21,1.08);
  for(const [a,b] of [[start,door],[door,start]]) {
    const levels=walk(a,b,Y);
    assert.deepEqual([...levels],[Y]);
  }
  for(let u=-24.222;u>=-30.13;u-=.156) {
    const [x,z]=ee(u,2.117);
    assert.equal(world.surfaceAt(x,z),Y);
    const lower=world.groundAt(x,z,Y-1.877);
    assert.ok(lower<Y-2.345,'clearance under Grantham at '+[x,z,lower]);
    assert.ok(world.sheltered({x,y:lower+1.69,z}));
    assert.ok(!world.solidAt(x,z,lower+1.89));
    const ray=new THREE.Raycaster(new THREE.Vector3(x,lower+.075,z),new THREE.Vector3(0,1,0),0,1.94);
    assert.equal(ray.intersectObject(model).length,0,'soffit or handrail at '+[x,z,lower]);
  }
  const [x,z]=ee(-27.21,2.12);
  assert.equal(world.placeAt(x,z,Y),'Grantham Institute');
  assert.ok(world.solidAt(...ee(-27.21,.17),Y+.722));
});

test('the framed wider Walkway entrance is clear across the opening at the directory',()=>{
  const board=model.getObjectByName('Dalby Court · Walkway directions and directory');
  assert.ok(board);
  const toward=new THREE.Vector3(Math.sin(-1.6911),0,-Math.cos(-1.6911));
  const cast=(u,y,start,end)=>{
    const [x,z]=ee(u,start);
    return new THREE.Raycaster(new THREE.Vector3(x,Y+y,z),toward,0,start-end);
  };
  for(const u of [-16.22,-15.4,-14.08,-12.76,-11.94]) {
    assert.equal(cast(u,1.641,4.62,.125).intersectObject(model).length,0,'u = '+u);
    assert.ok(cast(u,4.235,4.62,.126).intersectObject(board).length>0);
  }
  assert.ok(cast(-11.117,1.417,4.62,1.68).intersectObject(board).length>0);
  assert.ok(world.solidAt(...ee(-11.117,1.66),Y+1.512));
  assert.equal(cast(-18.76,1.417,7,4.12).intersectObject(board).length,0);
});

const bs=(u,v)=>[89.84+u*Math.cos(.1232)+v*Math.sin(.1232),-105.68-u*Math.sin(.1232)+v*Math.cos(.1232)];

test('Bessemer lift travels between opposite gates and respects a map jump or reduced motion',()=>{
  const down=bs(2.217,7.704),up=bs(2.217,3.994);
  const lift=world.bessemerLift,car=model.getObjectByName('Bessemer · platform lift');
  const set=([x,z],y)=>player.place(x,z,y);
  assert.ok(car);
  set(bs(.4,8.3),Y);
  assert.equal(lift.start(player,false),false,'no action on the steps');
  for(const instant of [false,true]) {
    set(down,Y);
    for(const upTrip of [true,false]) {
      assert.match(lift.prompt(player.pos),upTrip?/Bessemer/:/Dalby/);
      player.setRiding(true);
      assert.equal(lift.start(player,instant),true);
      assert.equal(player.riding,false);
      let count=0,prev=player.pos.y;
      while(lift.update(player,1/60)) {
        assert.ok(++count<500);
        assert.ok(Math.abs(player.pos.y-prev)<.024,"frame "+count+" height "+player.pos.y+" previous "+prev);
        assert.ok(Math.abs(player.pos.y-car.position.y)<.001 || Math.abs(player.pos.y-Y)<.01 || Math.abs(player.pos.y-Y-2.24)<.01);
        prev=player.pos.y;
      }
      assert.equal(count>420,!instant);
      const [x,z]=upTrip?up:down;
      assert.ok(Math.hypot(x-player.pos.x,z-player.pos.z)<.003);
      assert.equal(player.pos.y,upTrip?Y+2.24:Y);
      assert.ok(!world.solidAt(x,z,player.pos.y));
      assert.equal(world.groundAt(x,z,player.pos.y),player.pos.y);
      assert.ok(Math.abs(car.position.y-player.pos.y)<.001);
    }
  }
  assert.ok(lift.start(player,false));
  for(let i=0;i<90;i++)assert.ok(lift.update(player,.05));
  player.place(70,-70,Y);
  assert.equal(lift.update(player,.05),false);
  assert.deepEqual(player.pos.toArray(),[70,Y,-70]);
  assert.equal(lift.prompt(player.pos),'');
});

test('Bessemer canopy, automatic door and raised north terrace follow the landings',()=>{
  const p=bs(0,2.57),upper=Y+2.24;
  world.updateEntrance({x:p[0],z:p[1],y:upper},.05);
  assert.ok(model.getObjectByName('Bessemer · entrance · right').position.x>1.005);
  for(const side of [-1,1]) {
    assert.ok(!world.solidAt(...bs(.671*side,2.46),upper+.795));
    assert.ok(world.solidAt(...bs(.697*side,2.46),upper+.795));
  }
  assert.ok(world.sheltered({x:p[0],z:p[1],y:upper+1.696}));
  walk(bs(0,9.837),bs(0,2.123),Y);
  assert.equal(player.pos.y,upper);
  walk(bs(0,2.123),bs(0,9.827),upper);
  assert.equal(player.pos.y,Y);
  for(const [a,b] of [[7.32,2.6],[2.6,7.32]]) {
    const levels=walk(bs(-14,a),bs(-14,b),world.surfaceAt(...bs(-14,a)));
    assert.equal(levels.size,4);
  }
});

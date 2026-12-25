// Exercise the full set of campus landmarks against the actual walking model.
// Only the browser canvas and decorative planting are unnecessary in Node.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); }});
const THREE = await import('three');
const {World} = await import('../web/src/world.js');
const {ringOf} = await import('../web/src/geom.js');
const {Player, DEFAULT_LOOK} = await import('../web/src/player.js');
const {prepareCampus, buildLandmarks} = await import('../web/src/landmarks.js');
const {places, readView, guideLanding, landing} = await import('../web/src/guide.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareCampus(data);
const terrain = readFileSync(new URL('data/terrain.bin',page));
const heights = new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, quality:'high', platforms:[], nightHooks:[],
  decks:data.decks.map(d => ({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  terrain:{...data.terrain,h:Float32Array.from(heights,x=>x/10)},
  group:new THREE.Group(), propMat:new THREE.MeshLambertMaterial(),
  buildingMat:new THREE.MeshLambertMaterial(), drapeMat:new THREE.MeshLambertMaterial(),
  addShrubs(){}, addHedgePieces(){}, hideTrees(){},
});
world.buildColliders();
world.buildDecks();
const context = new Proxy({measureText:s=>({width:s.length*19})},{ get:(o,k)=>o[k]??(()=>{}) });
globalThis.document = {createElement:()=>({getContext:()=>context})};
const campus = buildLandmarks(world,data);
delete globalThis.document;
campus.updateMatrixWorld(true);
const player = new Player(world, DEFAULT_LOOK);
const stand = {moveX:0, moveY:0, consume:()=>false};
const at = id => guideLanding(world,places.find(p=>p.id===id));

test('every guide location has unique street and aerial links',()=>{
  assert.equal(new Set(places.map(p=>p.id)).size, places.length);
  for (const [index,p] of places.entries()) {
    assert.deepEqual(readView('#'+p.id),{index,aerial:false});
    assert.deepEqual(readView('#flyover/'+p.id),{index,aerial:true});
  }
  assert.deepEqual(readView('#flyover'),{index:0,aerial:true});
  for(const hash of ['','#','#unknown','#flyoverxyz','#flyover/unknown','#mines/']) assert.equal(readView(hash),null);
});

test('all guide landings stay put through a frame of player physics',()=>{
  for (const p of places) {
    const spot = guideLanding(world,p);
    assert.ok(spot,p.name);
    assert.ok(Math.hypot(spot.x-p.x,spot.z-p.z)<.01,p.name+' moved to a fallback');
    player.place(spot.x,spot.z,spot.y);
    player.update(1/60,stand,0);
    assert.ok(player.onGround,p.name);
    assert.ok(player.pos.distanceTo(new THREE.Vector3(spot.x,spot.y,spot.z))<.001,p.name);
    assert.ok(!world.solidAt(spot.x,spot.z,spot.y+1.72),p.name);
  }
});

test('deck, gallery and ground-level teleports resolve to distinct walkable surfaces',()=>{
  const deck=at('dalby-court'), gallery=at('tower-gallery');
  assert.ok(deck.y-world.heightAt(deck.x,deck.z)>3);
  assert.equal(gallery.y,data.landmarks.queensTower.galleryY);
  assert.ok(gallery.y>64 && gallery.y<68);
  assert.ok(landing(world,gallery.x,gallery.z).y<4);
});

test('the path between the lions climbs to the wooden door without a phantom tree',()=>{
  for(let i=0;i<data.trees.length;i+=4) assert.ok(Math.hypot(data.trees[i],data.trees[i+1])>10);
  const start=at('dangoor-plaza');
  player.place(start.x,start.z,start.y);
  const yaw=data.landmarks.queensTower.faceAngle+Math.PI;
  for(let f=0;f<300;f++) player.update(1/60,{...stand,moveY:1},yaw);
  assert.ok(Math.abs(player.pos.y-data.landmarks.queensTower.base)<.001);
  assert.ok(Math.hypot(player.pos.x-.41,player.pos.z-.39)>7);
});

const mines=campus.getObjectByName('Royal School of Mines · Prince Consort Road');
const local=(x,y,z)=>mines.localToWorld(new THREE.Vector3(x,y,z));
const down=new THREE.Vector3(0,-1,0);

test('the ten Royal School of Mines steps match the model and rise to the recessed doors',()=>{
  let previous=mines.position.y;
  for (let i=0; i<10; i++) {
    const p=local(0,3,7.56-i*.31);
    const floor=world.groundAt(p.x,p.z,previous);
    assert.ok(Math.abs(floor-previous-.16)<.001);
    const hit=new THREE.Raycaster(p,down).intersectObject(mines)[0];
    assert.ok(Math.abs(hit.point.y-floor)<.001);
    assert.ok(!world.solidAt(p.x,p.z,floor+1.5));
    previous=floor;
  }
  const wall=local(0,2.6,.9);
  assert.ok(world.solidAt(wall.x,wall.z,wall.y));
});

test('the arched recess curves inwards and its lights respond at night',()=>{
  const depth = x => {
    const origin=local(x,8.5,12);
    const dir=local(x,8.5,0).sub(origin).normalize();
    return new THREE.Raycaster(origin,dir).intersectObject(mines)[0].distance;
  };
  assert.ok(depth(0)>depth(2.9)+1);
  assert.ok(depth(0)>depth(8.6)+3);
  world.nightHooks.forEach(f=>f(1));
  assert.ok(mines.children.some(m=>m.material.emissiveIntensity>.2 && m.material.emissive.r>0));
  assert.ok(mines.children.length<=6);
  for(const mesh of mines.children) assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
});

test('updated race destinations have an open approach at the new facades',()=>{
  const names=['Royal School of Mines','Abdus Salam Library','Imperial College Main Entrance',
    'Imperial College Business School','Dyson School of Design Engineering','Blackett Laboratory'];
  for (const name of names) {
    const {x,z}=data.dash.find(t=>t.n===name);
    const p=landing(world,x,z);
    assert.ok(p && Math.hypot(p.x-x,p.z-z)<.01,name);
  }
});

test('nearby branches return after crossing campus and winter keeps distant limbs',()=>{
  const scene=Object.assign(Object.create(World.prototype),{
    quality:'high', season:'summer',
    limbs:new THREE.InstancedMesh(new THREE.BoxGeometry(),world.propMat,3),
    branchTransforms:new Float32Array(48),
  });
  [0,225,500].forEach((x,i)=>new THREE.Matrix4().makeTranslation(x,4,0).toArray(scene.branchTransforms,i*16));
  const positions=x=>{
    scene.updateTreeDetail({x,z:0});
    return Array.from({length:scene.limbs.count},(_,i)=>scene.limbs.instanceMatrix.array[16*i+12]);
  };
  assert.deepEqual(positions(0),[0]);
  assert.deepEqual(positions(500),[500]);
  assert.deepEqual(positions(0),[0]);
  scene.season='winter';
  assert.deepEqual(positions(20),[0,225]);
});

test('the Dalby Court camera clears the canopy of the deck planters',()=>{
  const {x,z}=at('dalby-court');
  const trees=data.trees;
  for (let i=0;i<trees.length;i+=4) {
    assert.ok(Math.hypot(trees[i]-x,trees[i+1]-z) > trees[i+3]);
  }
});

test('Huxley precast surrounds project beyond the glass with an open centre',()=>{
  const frames=campus.getObjectByName('Huxley · precast window surrounds');
  assert.ok(frames.isInstancedMesh && frames.count>=45);
  const m=new THREE.Matrix4();
  let firstRow=0;
  for(let i=0;i<frames.count;i++) {
    frames.getMatrixAt(i,m);
    assert.ok(m.elements.every(Number.isFinite));
    if(Math.abs(m.elements[13]-7.288)<.001) firstRow++;
  }
  assert.equal(firstRow,45);
  frames.getMatrixAt(0,m);
  const rayAt=x=>{
    const start=new THREE.Vector3(x,0,.8).applyMatrix4(m);
    const direction=new THREE.Vector3(0,0,-1).transformDirection(m);
    return new THREE.Raycaster(start,direction,0,1).intersectObject(frames);
  };
  assert.equal(rayAt(0).length,0);
  assert.ok(rayAt(.70)[0].distance<.63);
});

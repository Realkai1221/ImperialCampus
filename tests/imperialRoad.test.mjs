import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(imports[s]?new URL(imports[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {SURF}=await import('../web/src/geom.js');
const {buildImperialRoad,prepareImperialRoad}=await import('../web/src/imperialRoad.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const bytes=readFileSync(new URL('data/terrain.bin',page));
const terrain={...data.terrain,h:Float32Array.from(
  new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),h=>h/10)};
prepareImperialRoad(data);
function roadScene(quality){
  const world=Object.assign(Object.create(World.prototype),{
    data,terrain,quality,bounds:data.bounds,nightHooks:[],decks:[],platforms:[],
    propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const text=[];
  const ctx={fillRect(){},fillText(value){text.push(value);}};
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try {
    const road=buildImperialRoad(world,data);
    road.updateMatrixWorld(true);
    const point=(u,v,h=0)=>{
      const p=road.localToWorld(new THREE.Vector3(u,0,v));
      p.y=world.heightAt(p.x,p.z)+h;
      return p;
    };
    return {world,road,point,text};
  } finally {
    delete globalThis.document;
  }
}
const {world,road,point,text}=roadScene('high');
const down=new THREE.Vector3(0,-1,0);

test('walk from Exhibition Road to Queen’s Gate along the mapped road alignment',()=>{
  const p=new Player(world,DEFAULT_LOOK);
  const start=point(185,0);
  p.place(start.x,start.z,start.y);
  for(const [u,v] of [[150,0],[118,0],[30,0],[-68,.25],[-118,.6],[-127,.85],[-173,.75]]){
    const goal=point(u,v);
    const distance=()=>Math.hypot(p.pos.x-goal.x,p.pos.z-goal.z);
    const limit=Math.ceil(distance()*20)+50;
    for(let i=0;i<limit&&distance()>.08;i++){
      p.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.pos.x-goal.x,p.pos.z-goal.z));
      assert.ok(p.onGround);
    }
    assert.ok(distance()<.1,'blocked at '+p.pos.toArray());
  }
});

test('the gatehouse has a roof, physical walls, a raised arm and space to pass on both sides',()=>{
  const solid=(u,v)=>{const p=point(u,v,1.2);return world.solidAt(p.x,p.z,p.y);};
  assert.ok(solid(132,-5));
  assert.ok(solid(135,-2.89));
  assert.ok(solid(143.6,4.05));
  const roof=new THREE.Raycaster(point(132,-5,8),down).intersectObject(road)[0];
  assert.ok(roof.distance>4.8&&roof.distance<5.3);
  const lamps=road.getObjectByName('Vehicle entrance · windows and lamps');
  for(const v of [-8.65,-1.5,0,1.5]){
    for(let u=126;u<140;u+=.2)assert.ok(!solid(u,v),[u,v].join(','));
    const a=point(140,v,1.45),b=point(126,v,1.45);
    assert.equal(new THREE.Raycaster(a,b.sub(a).normalize(),0,14).intersectObject(road).length,0);
  }
  assert.equal(lamps.material.emissiveIntensity,0);
  world.nightHooks.forEach(f=>f(1));
  assert.ok(lamps.material.emissiveIntensity>.5);
});

test('the west court uses reddish blocks, the public approach is asphalt and signs share one atlas',()=>{
  const surfaces=road.geometry.getAttribute('surf');
  function materialAt(u,v){
    const hits=new THREE.Raycaster(point(u,v,4),down).intersectObject(road,false);
    return hits.map(hit=>surfaces.getX(hit.face.a));
  }
  for(const u of [-95,-40,17])assert.ok(materialAt(u,.13).includes(SURF.setts));
  for(const u of [-151,76,157])assert.ok(materialAt(u,.13).includes(SURF.asphalt));
  for(const str of ['Vehicle entrance','10','STOP','Imperial College London','WELLS WAY'])assert.ok(text.includes(str));
  assert.equal(road.getObjectByName('Imperial College Road · signs').material.map.image.width,1024);
});

test('the reduced-detail streetscape keeps signage and finite geometry',()=>{
  const low=roadScene('low');
  assert.deepEqual(low.text,text);
  assert.ok(low.road.geometry.attributes.position.count<road.geometry.attributes.position.count);
  for(const scene of [low.road,road]){
    let count=0;
    scene.traverse(o=>{
      if(!o.isMesh)return;
      count++;
      for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
    });
    assert.ok(count<=6);
  }
});

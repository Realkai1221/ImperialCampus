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
const {SURF,FlatBuilder}=await import('../web/src/geom.js');
const {prepareQueensGateRoad,levelQueensGateRoad,buildQueensGateRoad}=await import('../web/src/queensGateRoad.js');
const {buildStreets}=await import('../web/src/streets.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const bytes=readFileSync(new URL('data/terrain.bin',page));
const terrain={...data.terrain,h:Float32Array.from(
  new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),h=>h/10)};
const before=terrain.h.slice();
prepareQueensGateRoad(data);
levelQueensGateRoad(terrain);
function scene(quality){
  const world=Object.assign(Object.create(World.prototype),{
    data,terrain,quality,bounds:data.bounds,nightHooks:[],decks:[],platforms:[],
    propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
    skipFarShadow(){},lampHeadMat:new THREE.MeshLambertMaterial(),group:new THREE.Group(),
  });
  world.buildColliders();
  const labels=[];
  const context=new Proxy({fillText(s){labels.push(s);}},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try{
    const street=buildQueensGateRoad(world,data);
    street.updateMatrixWorld(true);
    return {world,street,labels};
  } finally {
    delete globalThis.document;
  }
}
const {world,street,labels}=scene('high');

const east=[[-195.3,-144.1],[-194.6,-139.3],[-188.3,-93.4],[-181.7,-32.2],
  [-176.4,12.3],[-171.1,52.5],[-170,60.6],[-169.7,63.4]];
const across=[[-193.4,55.6],[-188.3,54.9],[-184.6,54.4],[-177.5,53.5],[-175,53.1],[-171.1,52.5]];
const door=[[-190.5,-42.6],[-180.97,-42.6]];

test('Queen’s Gate road grade crosses the smoothed basement edge without filling the court',()=>{
  let changed=0;
  for(let i=0;i<before.length;i++){
    if(before[i]===terrain.h[i])continue;
    changed++;
    const x=terrain.x0+terrain.step*(i%terrain.nx),z=terrain.z0+terrain.step*Math.floor(i/terrain.nx);
    assert.ok(z>=-12 && z<=48 && x> -184 && x< -167);
    assert.ok(terrain.h[i]>before[i]);
  }
  assert.ok(changed>0);
  for(const [x,z] of [[-178.62,-4],[-175.6,20],[-174.2,31]]){
    assert.ok(Math.abs(world.heightAt(x,z)-world.heightAt(x-4,z))<.18);
  }
});

test('both zebra halves, Huxley approach and the surveyed east path stay walkable',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  const objects=new THREE.Group();
  objects.add(street);
  const streets=buildStreets(world,new FlatBuilder());
  objects.add(...streets.meshes);
  world.buildFurniture();
  objects.add(world.group);
  objects.updateMatrixWorld(true);
  for(const route of [east,across,door])for(const path of [route,[...route].reverse()]){
    player.place(...path[0],world.surfaceAt(...path[0]));
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i];
      const dist=()=>Math.hypot(player.pos.x-x,player.pos.z-z);
      const limit=Math.ceil(dist()*21+20);
      for(let j=0;j<limit && dist()>.09;j++){
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(player.pos.x-x,player.pos.z-z));
        assert.ok(player.onGround,'step at '+player.pos.toArray());
      }
      assert.ok(dist()<=.09,'blocked near '+player.pos.toArray());
      const [a,b]=path[i-1],p=new THREE.Vector3(a,world.heightAt(a,b)+1.2,b);
      const delta=new THREE.Vector3(x,world.heightAt(x,z)+1.2,z).sub(p),len=delta.length();
      const hit=new THREE.Raycaster(p,delta.normalize(),0,len).intersectObject(objects,true)[0];
      assert.equal(hit,undefined,'obstruction near '+hit?.point.toArray());
    }
  }
});

test('Queen’s Gate labels and lanterns survive low and high detail',()=>{
  for(const s of [{world,street,labels},scene('low')]){
    for(const text of ['QUEEN’S GATE  SW7','RT','70','BUS STOP','392','Santander Cycles','Telephone'])
      assert.ok(s.labels.includes(text));
    assert.equal(s.street.children.length,6);
    const lamp=s.street.getObjectByName('Queen’s Gate · lanterns').material;
    s.world.nightHooks.forEach(f=>f(0));
    const day=lamp.emissiveIntensity;
    s.world.nightHooks.forEach(f=>f(1));
    assert.ok(lamp.emissiveIntensity>day);
    for(const m of s.street.children){
      for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    }
    const road=s.street.getObjectByName('Queen’s Gate · divided carriageway and paving');
    const types=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,18,z),new THREE.Vector3(0,-1,0))
      .intersectObject(road,false).map(h=>road.geometry.attributes.surf.getX(h.face.a));
    assert.ok(types(-183.1,-42).includes(SURF.paving));
    assert.ok(types(-199,-122).includes(SURF.asphalt));
    assert.ok(types(-184.6,54.4).includes(SURF.paving));
    assert.ok(types(-208.1,-42.1).includes(SURF.paving));
  }
});

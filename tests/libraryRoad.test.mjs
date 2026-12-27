// South face of the library, its planted strip and the public footway.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(name,c,next){return next(aliases[name]?new URL(aliases[name],page).href:name,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {prepareWestRoad,buildWestRoad}=await import('../web/src/westRoad.js');
const {prepareImperialRoad,buildImperialRoad}=await import('../web/src/imperialRoad.js');
const bytes=readFileSync(new URL('data/terrain.bin',page));
const grid=Float32Array.from(new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),x=>x/10);
const C=Math.cos(.117),S=Math.sin(.117);
const road=(u,v)=>[C*u+S*v,42.75-S*u+C*v];
const length=Math.hypot(47.6,5.9),c=47.6/length,s=5.9/length;
const wall=(u,v,y)=>new THREE.Vector3(-88.2+c*u+s*v,y,43.95-s*u+c*v);
const inward=new THREE.Vector3(-s,0,-c);

function sample(quality){
  const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
  prepareImperialRoad(data);
  prepareWestRoad(data);
  const world=Object.assign(Object.create(World.prototype),{
    data,quality,bounds:data.bounds,platforms:[],decks:[],nightHooks:[],terrain:{...data.terrain,h:grid},
    buildingMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),
    drapeMat:new THREE.MeshLambertMaterial(),group:new THREE.Group(),addShrubs(){},addHedgePieces(){},
  });
  world.buildColliders();
  const all=data.buildings;
  data.buildings=all.filter(b=>data.facades?.[b.fs]?.name==='Abdus Salam Library');
  world.buildBuildings();
  data.buildings=all;
  const canvas=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>canvas})};
  try {world.group.add(buildImperialRoad(world,data),buildWestRoad(world));}
  finally {delete globalThis.document;}
  world.group.updateMatrixWorld(true);
  return world;
}

for(const quality of ['high','low']){
  const world=sample(quality);
  const cast=(u,y)=>new THREE.Raycaster(wall(u,1.45,y),inward,0,2).intersectObject(world.group,true)[0];
  test(quality+' · two rows of precast panels support two floors of glazing',()=>{
    const precast=world.group.getObjectByName('Library · Imperial College Road precast panels');
    const glass=cast(.6,14.46).object;
    const mullions=world.group.getObjectByName('Timber, mullions and railings');
    assert.notEqual(glass,precast);
    assert.notEqual(glass,mullions);
    for(const y of [5.61,11.37]){
      const slit=cast(0,y),front=cast(.64,y);
      assert.equal(front.object,precast);
      assert.equal(slit.object,glass);
      assert.ok(slit.distance-front.distance>.21);
    }
    for(const y of [3.87,12.83])assert.equal(cast(.71,y).object,precast);
    assert.equal(cast(.6,15.98).object,mullions);
    assert.equal(cast(.6,17.91).object,glass);
    assert.equal(cast(.6,19.68).object,mullions);
    assert.equal(cast(.6,20.1),undefined);
    const sideDoor=length/2-3.97;
    assert.equal(cast(sideDoor+.426,1.35).object,glass);
    assert.equal(cast(sideDoor+.134,.61).object,mullions);
    assert.equal(cast(sideDoor-1.43,1.35).object,mullions);
    const p=wall(sideDoor,.172,1.35);
    assert.ok(world.solidAt(p.x,p.z,1.35));
  });

  test(quality+' · library footway joins the zebra and Wells Way past the planted bed',()=>{
    const player=new Player(world,DEFAULT_LOOK);
    const path=[[-62,-8.5],[-65.85,-8.45],[-67.8,-7.712],[-111.59,-7.712],[-112.42,-5.83]];
    for(const route of [path,[...path].reverse()]){
      const start=road(...route[0]);
      player.place(...start,world.surfaceAt(...start));
      for(const point of route.slice(1)){
        const [x,z]=road(...point);
        const distance=()=>Math.hypot(player.pos.x-x,player.pos.z-z);
        const steps=Math.ceil(distance()/3.4*60)+36;
        for(let i=0;i<steps && distance()>.09;i++){
          player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(player.pos.x-x,player.pos.z-z));
          assert.ok(player.onGround);
        }
        assert.ok(distance()<=.09,'blocked at '+player.pos.toArray());
      }
    }
    for(const u of [-108,-90,-72]){
      const [x,z]=road(u,-4.45);
      assert.ok(world.solidAt(x,z,world.heightAt(x,z)+.19));
    }
    const flags=world.group.getObjectByName('Library · Imperial College Road pavement');
    for(const [u,v] of [[-65.2,-8.57],[-79,-7.72],[-111.3,-7.77]]){
      const [x,z]=road(u,v);
      const hit=new THREE.Raycaster(new THREE.Vector3(x,2,z),new THREE.Vector3(0,-1,0)).intersectObject(flags)[0];
      assert.ok(Math.abs(hit.point.y-world.heightAt(x,z)-.094)<.035);
    }
  });
}

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {prepareCampus}=await import('../web/src/landmarks.js');
const {campusEntrances}=await import('../web/src/campus.js');
const {ringOf}=await import('../web/src/geom.js');
const {buildDecks,WALKWAY_ROUTE}=await import('../web/src/dalby.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
prepareCampus(data);
const world=Object.assign(Object.create(World.prototype),{
  data,quality:'high',bounds:data.bounds,platforms:[],nightHooks:[],
  decks:data.decks.map(d=>({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
  group:new THREE.Group(),buildingMat:new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),
  propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  hideTrees(){},addShrubs(){},addHedgePieces(){},
});
world.buildColliders();
world.buildDecks();
world.buildBuildings();
const text=new Set();
const ctx=new Proxy({measureText:t=>({width:t.length*32}),fillText:t=>text.add(t)},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
world.group.add(campusEntrances(world,data),buildDecks(world,data));
world.group.updateMatrixWorld(true);
delete globalThis.document;
const route=[[55,-60.49],...WALKWAY_ROUTE.slice(0,7)];
const Y=world.decks.find(d=>d.n==='Dalby Court').y;

test('the actual player can walk to Huxley level 3 and back to Dalby Court without a step',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  for (const path of [route,[...route].reverse()]) {
    player.place(...path[0],Y);
    for (const [tx,tz] of path.slice(1)) {
      for(let n=0;n<=1300;n++) {
        const dx=tx-player.pos.x,dz=tz-player.pos.z,d=Math.hypot(dx,dz);
        if(d<.061) break;
        assert.ok(n<1300,`stopped at ${player.pos.toArray()} going to ${tx},${tz}`);
        player.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
        assert.equal(player.onGround,true);
        assert.equal(player.pos.y,Y,`discontinuity at ${player.pos.toArray()}`);
      }
    }
  }
});

test('the whole route is open at body and eye level including generated building walls',()=>{
  const v=new THREE.Vector3();
  for(let i=1;i<route.length;i++) {
    const [x,z]=route[i-1], [tx,tz]=route[i],dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz);
    const dir=new THREE.Vector3(dx/L,0,dz/L);
    for (const [h,offset] of [[.51,0],[1.72,0],[1.72,-.39],[1.72,.39]]) {
      const eye=v.set(x-dir.z*offset,Y+h,z+dir.x*offset);
      const hit=new THREE.Raycaster(eye,dir,0,L).intersectObject(world.group)[0];
      assert.ok(!hit,`mesh ${hit?.object.name} at ${hit?.point.toArray()}`);
    }
    for(let u=0;u<L;u+=.25) {
      const px=x+u*dir.x,pz=z+u*dir.z;
      assert.ok(!world.solidAt(px,pz,Y+1.72),`head at ${px},${pz}`);
      if(i>1) assert.equal(world.sheltered({x:px,z:pz,y:Y+1.72}),true);
    }
  }
});

test('the deck and its shelter are distinct from the service road underneath',()=>{
  const [x,z]=[-132,-37.62],lower=world.heightAt(x,z);
  assert.ok(lower<Y-3);
  assert.equal(world.groundAt(x,z,lower),lower);
  assert.equal(world.groundAt(x,z,Y),Y);
  assert.equal(world.sheltered({x,z,y:lower+1.7}),false);
  for(const t of ['Union Shop','William Penney Laboratory','Senior Common Room','ACE Extension','Data Science Institute']) {
    assert.ok([...text].some(s=>s.toLowerCase()===t.toLowerCase()),t);
  }
  const bridge=world.group.getObjectByName('Walkway windows');
  assert.ok(bridge.material.transparent && bridge.material.opacity<.5);
});

test('railings and inset lab walls leave the gallery clear between both rows of pillars',()=>{
  const [x,z]=route[2], [tx,tz]=route[6],d=Math.hypot(tx-x,tz-z);
  const dir=new THREE.Vector3((tx-x)/d,0,(tz-z)/d), obstacles=[];
  for(const offset of [-1.74,-.25,.25,1.74]) {
    for(const h of [.25,.48,.98,1.22,1.72]) {
      const origin=new THREE.Vector3(x-dir.z*offset,Y+h,z+dir.x*offset);
      const hit=new THREE.Raycaster(origin,dir,0,d).intersectObject(world.group)[0];
      if(hit) obstacles.push([hit.object.name,hit.point.toArray()]);
    }
  }
  assert.deepEqual(obstacles,[]);
});

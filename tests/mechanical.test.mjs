import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next) { return next(imports[s] ? new URL(imports[s],page).href : s,c); }});
const THREE=await import('three');
const {buildMechanical}=await import('../web/src/mechanical.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const block=data.buildings.find(b=>data.facades[b.fs]?.name==='City & Guilds Building' && !b.m);
const footprint=structuredClone(block.r);
const world={quality:'high',propMat:new THREE.MeshLambertMaterial(),nightHooks:[]};
const context=new Proxy({}, {get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const model=buildMechanical(world,data);
delete globalThis.document;
model.updateMatrixWorld(true);

test('both laboratory elevations follow the mapped walls and stop below the upper wings',()=>{
  assert.deepEqual(block.r,footprint);
  const bounds=new THREE.Box3().setFromObject(model);
  assert.ok(Math.abs(bounds.max.y-(block.b+block.h))<.001);
  const wall=block.r[0];
  const corner=wall.slice(-2);
  for (const [x,z] of [wall.slice(0,2),wall.slice(-4,-2)]) {
    const tangent=new THREE.Vector3(corner[0]-x,0,corner[1]-z);
    const normal=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
    if (normal.x<0) normal.negate();
    for (let t=.02;t<1;t+=.031) for (const y of [.52,2.16,5.44,8.21,9.53]) {
      const origin=new THREE.Vector3(x,y,z).addScaledVector(tangent,t).addScaledVector(normal,2);
      const ray=new THREE.Raycaster(origin,normal.clone().negate(),0,2);
      const hit=ray.intersectObject(model)[0];
      assert.ok(hit && hit.distance>1.59 && hit.distance<2);
    }
  }
});

test('the two elevations share four batches and the laboratory glass responds to night',()=>{
  assert.equal(model.children.length,4);
  for(const m of model.children) {
    for (const a of Object.values(m.geometry.attributes)) assert.ok(a.array.every(Number.isFinite));
  }
  const panes=model.getObjectByName('Laboratory glazing').material;
  assert.equal(panes.emissiveIntensity,0);
  world.nightHooks.forEach(f=>f(1));
  assert.ok(panes.emissiveIntensity>.4);
});

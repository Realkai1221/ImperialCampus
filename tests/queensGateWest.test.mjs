// Validate the street view from public space, including both side roads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(imports[s]?new URL(imports[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {prepareQueensGateWest,buildQueensGateWest}=await import('../web/src/queensGateWest.js');
const {prepareConsortTerrace,buildConsortTerrace}=await import('../web/src/consortTerrace.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const raw=readFileSync(new URL('data/terrain.bin',page));
const terrain={...data.terrain,h:Float32Array.from(
  new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2),h=>h/10)};
const outlines=JSON.stringify(data.buildings.map(b=>b.r));
prepareConsortTerrace(data);
prepareQueensGateWest(data);

function scene(quality) {
  const world=Object.assign(Object.create(World.prototype),{
    data,quality,terrain,bounds:data.bounds,platforms:[],decks:[],nightHooks:[],
    group:new THREE.Group(),propMat:new THREE.MeshLambertMaterial(),
    addShrubs(shrubs){assert.ok(shrubs.every(b=>b.slice(0,4).every(Number.isFinite)));},
  });
  world.buildColliders();
  const labels=[];
  const context=new Proxy({fillText(t){labels.push(t);}},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try {
    const group=buildQueensGateWest(world,data);
    group.updateMatrixWorld(true);
    buildConsortTerrace(world,data);
    return {group,world,labels};
  } finally {
    delete globalThis.document;
  }
}

const high=scene('high'), low=scene('low');
test('the mapped footprints and layered Thai, hotel and Elvaston roofs survive',()=>{
  assert.equal(JSON.stringify(data.buildings.map(b=>b.r)),outlines);
  for(const [x,z] of [[-224.4,27.1],[-227.5,-9.1],[-218.3,62.2]]){
    const b=data.buildings.find(b=>b.r[0][0]===x&&b.r[0][1]===z);
    assert.ok(b.walkwayShell?.length);
    assert.equal(b.walkwayShell[0].h,b.h);
  }
});

test('front walls face Queen’s Gate at the surveyed edges on both quality settings',()=>{
  const probe=new THREE.Raycaster();
  for(const {group} of [low,high]) {
    for(const [x,z] of [[-221.5,-98.65],[-219.25,-81.85],[-211.35,-25.6],
      [-209.95,-13.7],[-208.025,2.3],[-206.075,18.7],[-204.55,31.6],[-198.35,72.725]]){
      probe.set(new THREE.Vector3(x+9,11,z),new THREE.Vector3(-1,0,0));
      const hits=probe.intersectObject(group,true);
      assert.ok(hits.length&&hits[0].distance>8.15&&hits[0].distance<9.1,'unexpected wall at '+[x,z]);
    }
  }
});

test('the west pavement and both side streets remain open while the railings stop the player',()=>{
  const {world}=high;
  const free=(x,z)=>!world.solidAt(x,z,world.heightAt(x,z)+1.23);
  for(let v=-132;v<=62;v+=.3){
    const u=-19.13,c=Math.cos(.128),s=Math.sin(.128);
    const x=-183.72+c*u+s*v,z=c*v-s*u;
    assert.ok(free(x,z),'blocked pavement at '+[x,z]);
  }
  for(const z of [-53,50])for(let x=-235;x< -195;x+=.31)assert.ok(free(x,z),'side street '+[x,z]);
  for(const [x,z] of [[-221.5,-98.65],[-211.35,-25.6],[-208,2.3],[-198,74]])assert.ok(!free(x+1.25,z));
});

test('the window lighting, flags and hotel sign stay in six batches',()=>{
  for(const {group,world,labels} of [low,high]){
    assert.equal(group.children.length,6);
    assert.ok(labels.includes('THE QUEEN’S GATE HOTEL'));
    for(const mesh of group.children){
      for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
      if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    }
    const mat=group.getObjectByName('Queen’s Gate · west sashes and fanlights').material;
    world.nightHooks.forEach(f=>f(1));
    assert.ok(mat.emissiveIntensity>.25);
    world.nightHooks.forEach(f=>f(0));
    assert.equal(mat.emissiveIntensity,0);
  }
  const count=({group})=>group.children.reduce((n,m)=>n+(m.count||0),0);
  assert.ok(count(low)<count(high));
});

test('the brick house at No. 25 breaks the three-bay window rhythm on both floors and roof',()=>{
  for(const {group} of [low,high]){
    const panes=group.getObjectByName('Queen’s Gate · west sashes and fanlights');
    for(const [x,z,dx,dz,bays] of [[-221,-94.6,1.2,8.5,3],[-219.8,-86.1,1.1,8.5,2],[-218.7,-77.6,1.1,9.5,3]]) {
      const w=Math.hypot(dx,dz),a=dx/w,b=dz/w;
      for(const y of [8.54,23.24]){
        let count=0,inside=false;
        for(let u=.1;u<w;u+=.15){
          const p=new THREE.Vector3(x+a*u+b*3,y,z+b*u-a*3);
          const hits=new THREE.Raycaster(p,new THREE.Vector3(-b,0,a),0,3.5).intersectObject(panes);
          if(hits.length&&!inside)count++;
          inside=hits.length>0;
        }
        assert.equal(count,bays,'at '+[x,z,y]);
      }
    }
  }
});

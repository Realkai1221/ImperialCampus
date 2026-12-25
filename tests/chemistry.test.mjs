import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const imports = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({ resolve(name,context,next) {
  return next(imports[name] ? new URL(imports[name],page).href : name,context);
}});
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { Player, DEFAULT_LOOK } = await import('../web/src/player.js');
const { buildChemistry, prepareChemistry } = await import('../web/src/chemistry.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareChemistry(data);
const heights = readFileSync(new URL('data/terrain.bin',page));
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, platforms:[], decks:[], quality:'high', nightHooks:[],
  propMat:new THREE.MeshLambertMaterial(),
  terrain:{ ...data.terrain, h:Float32Array.from(
    new Int16Array(heights.buffer,heights.byteOffset,heights.byteLength/2),h=>h/10) },
});
world.buildColliders();
const group = buildChemistry(world,data);
group.updateMatrixWorld(true);
const pos=(u,v,y=0)=>group.localToWorld(new THREE.Vector3(u,y,v));
const blocked=(u,v,y=1)=>{
  const p=pos(u,v,y);
  return world.solidAt(p.x,p.z,y);
};
function front(u,y) {
  const p=pos(u,-16,y);
  const dir=pos(u,0,y).sub(p).normalize();
  return new THREE.Raycaster(p,dir).intersectObject(group)[0].distance-16;
}

test('the three map entries follow Imperial College Road and lead to unobstructed approaches',()=>{
  const expected=[
    ['Chemistry Building',-58.29,-.36,-7.23],
    ['Sir Alexander Fleming Building',23.9,-1.4,-4],
    ['Chemistry RCS1',84.05,7.6,4.2],
  ];
  for(const [n,u,v,a] of expected) {
    const e=data.entrances.find(t=>t.n===n), target=data.dash.find(t=>t.n===n);
    const p=pos(u,v), q=pos(u,a);
    assert.ok(Math.hypot(e.x-p.x,e.z-p.z)<.01,n);
    assert.ok(Math.hypot(target.x-q.x,target.z-q.z)<.01,n);
    assert.ok(Math.cos(e.a)<-.98,n);
    for(let x=u-.5;x<=u+.5;x+=.5) {
      for(let z=-15;z<v-.35;z+=.25) assert.equal(blocked(x,z),false,n+' at '+z);
    }
    assert.equal(blocked(u,v+.07,1.5),true,n);
  }
});

test('walking straight from Imperial College Road reaches each door and stops at the glass',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  const input={moveX:0,moveY:1,consume:()=>false};
  for(const [u,door,height] of [[-58.29,-.36,1.63],[5,-.15,.21],[23.9,-1.4,0],[84.05,7.6,.54]]) {
    const start=pos(u,-14);
    player.place(start.x,start.z,world.heightAt(start.x,start.z));
    for(let i=0;i<450;i++) player.update(1/60,input,group.rotation.y+Math.PI);
    const p=group.worldToLocal(player.pos.clone());
    assert.ok(Math.abs(p.x-u)<.01);
    assert.ok(door-p.z>.3 && door-p.z<.5);
    assert.ok(Math.abs(p.y-height)<.06);
    assert.ok(player.onGround);
  }
});

test('the laboratory podium projects beyond the upper storeys, clear of the footway',()=>{
  for(const u of [-54,-41,-22,-4]) {
    assert.ok(front(u,5)<-4.26);
    assert.ok(front(u,20)>-.65);
    assert.ok(front(u,28)>.48);
    assert.equal(blocked(u,-4.91),false);
    assert.equal(blocked(u,-4.11),true);
    assert.equal(blocked(u,-2,13),false);
  }
  for(let i=0;i<data.trees.length;i+=4) {
    const p=group.worldToLocal(new THREE.Vector3(data.trees[i],0,data.trees[i+1]));
    assert.ok(p.x<-56 || p.x>2 || p.z<-4.32 || p.z>0);
  }
});

test('the glazed stairs, projecting east wing and recessed Fleming colonnade have different depths',()=>{
  assert.ok(front(4.92,12)<-1.96);
  assert.ok(front(43,13)<-8.45);
  assert.ok(front(23.9,4)>-1.57);
  assert.ok(front(23.9,13)<-3.82);
  for(let i=0;i<=5;i++) assert.equal(blocked(10.9+i*5.2,-3.64),true);
  assert.equal(blocked(23.9,-2.1),false);
  assert.equal(blocked(23.9,-2.1,10),true);
  assert.equal(blocked(18,-6.4,.3),true);
});

test('the Chemistry and Wolfson link has eleven steps between the handrails',()=>{
  const p=pos(-59.36,-5.65);
  let feet=world.heightAt(p.x,p.z);
  for(let i=0;i<11;i++) {
    const v=-5.64+.322*(i+.5);
    const origin=pos(-58.29,v,2.9);
    const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(group)[0];
    const y=world.groundAt(origin.x,origin.z,feet);
    assert.ok(Math.abs(y-feet-.15)<.001);
    assert.ok(Math.abs(y-hit.point.y)<.001);
    assert.equal(blocked(-59.36,v),true);
    assert.equal(blocked(-58.29,v,y+1.5),false);
    feet=y;
  }
  assert.equal(blocked(5,-.7),false);
  assert.equal(blocked(5,-.13),true);
});

test('RCS1 projects in front of the door and the six stairs match their walking surfaces',()=>{
  assert.ok(front(75.2,5)<2.1);
  assert.ok(front(84.05,5)>7.3);
  assert.ok(front(96.75,5)>7.5);
  assert.equal(blocked(82.28,2),true);
  assert.equal(blocked(85.84,2),true);
  const p=pos(84.05,5.4);
  let feet=world.heightAt(p.x,p.z);
  for(let i=0;i<6;i++) {
    const origin=pos(84.05,5.629+i*.3,2);
    const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(group)[0];
    const y=world.groundAt(origin.x,origin.z,feet);
    assert.ok(Math.abs(y-feet-.15)<.001);
    assert.ok(Math.abs(y-hit.point.y)<.001);
    feet=y;
  }
});

test('the shared batches have finite geometry, night lighting and a smaller low-detail path',()=>{
  assert.ok(group.children.length<=6);
  for(const mesh of group.children) {
    const g=mesh.geometry;
    assert.ok(g.getAttribute('position').array.every(Number.isFinite));
    assert.ok(g.getAttribute('normal').array.every(Number.isFinite));
    assert.equal(g.getAttribute('position').count,g.getAttribute('color').count);
  }
  world.nightHooks.forEach(f=>f(1));
  assert.ok(group.children.some(o=>o.material.emissiveIntensity>.25 && o.material.emissive.r>0));
  const smaller=buildChemistry(Object.assign(Object.create(world),{quality:'low',platforms:[],addCollider(){},nightHooks:[]}),data);
  const count=g=>g.children.reduce((s,m)=>s+m.geometry.index.count/3,0);
  assert.ok(count(smaller)<count(group));
});

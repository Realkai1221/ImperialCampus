// Run with Node 22.15+ using node --test tests/beit.test.mjs.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve(s, c, next) { return next(aliases[s] ? new URL(aliases[s],page).href : s, c); } });
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { buildBeit } = await import('../web/src/beit.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page), 'utf8'));
const terrain = readFileSync(new URL('data/terrain.bin', page));
const heights = new Int16Array(terrain.buffer, terrain.byteOffset, terrain.byteLength/2);
const world = Object.assign(Object.create(World.prototype), {
  data: {...data, buildings: data.buildings.filter(b =>
    ['Beit Hall','Imperial College Union'].includes(data.facades?.[b.fs]?.name))},
  terrain: {...data.terrain, h:Float32Array.from(heights,x=>x/10)},
  nightHooks: [], decks: [], group:new THREE.Group(),
  buildingMat:new THREE.MeshLambertMaterial(), propMat:new THREE.MeshLambertMaterial(),
  drapeMat:new THREE.MeshLambertMaterial(),
});
world.buildColliders();
world.buildBuildings();
const hall = buildBeit(world, data);
world.group.add(hall);
world.group.updateMatrixWorld(true);
const route = data.roads.find(r => r.p[0] === -81.9 && r.p[1] === -171.4);
const [ax,az,bx,bz] = route.p;
const ray = new THREE.Raycaster();
const direction = new THREE.Vector3(bx-ax,0,bz-az).normalize();

test('the mapped footpath goes through the hall at walking and cycling height', () => {
  for (let t=-0.15;t<1.16;t+=0.025) {
    const x = ax+t*(bx-ax), z = az+t*(bz-az);
    const y = world.heightAt(x,z);
    assert.equal(world.solidAt(x,z,y+1.75),false);
    const player = new THREE.Vector3(x,y,z);
    world.collide(player,0.46);
    assert.ok(Math.hypot(player.x-x,player.z-z)<0.001);
  }
  const x=(ax+bx)/2,z=(az+bz)/2;
  for (const dx of [-2.2,2.2]) assert.ok(world.solidAt(x+dx,z,world.heightAt(x,z)+1.6));
  // A collider bypass alone would leave the original closed wall visible.
  for (const offset of [-0.8,0,0.8]) {
    ray.set(new THREE.Vector3(ax+offset-direction.x*2,world.heightAt(ax,az)+1.7,az-direction.z*2),direction);
    assert.ok(ray.intersectObject(world.group)[0].distance>50);
  }
  ray.set(new THREE.Vector3(x,world.heightAt(x,z)+1.6,z),new THREE.Vector3(0,1,0));
  const soffit = ray.intersectObject(world.group)[0].point.y-world.heightAt(x,z);
  assert.ok(soffit>4.7 && soffit<5.3);
});

test('the Union clock follows chosen time and the room lights follow night', () => {
  const lights = hall.getObjectByName('Occupied rooms').material;
  const hand = hall.getObjectByName('Leaded lights and ironwork').geometry.attributes.position;
  world.beitClock(0);
  const midnight = hand.array.slice();
  world.beitClock(195);
  assert.ok(midnight.some((v,i)=>v!==hand.array[i]));
  const version = hand.version;
  world.beitClock(195);
  assert.equal(hand.version,version);
  world.beitClock(720);
  assert.deepEqual(hand.array,midnight);
  const day = lights.emissiveIntensity;
  world.nightHooks.forEach(f => f(1));
  assert.ok(lights.emissiveIntensity>day+0.4);
  assert.ok(hall.children.length<=7);
  for (const child of hall.children) {
    for (const attr of Object.values(child.geometry.attributes)) {
      assert.equal(attr.count, child.geometry.attributes.position.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
  }
});

test('both quadrangle lawns are green above the larger paved polygon', () => {
  const path = world.group.getObjectByName('Beit lawns and path');
  for (const [x,z] of [[-95,-201],[-75,-202]]) {
    ray.set(new THREE.Vector3(x,8,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObject(path)[0];
    const colour = path.geometry.attributes.color;
    assert.ok(colour.getY(hit.face.a)>colour.getX(hit.face.a));
    assert.ok(Math.abs(hit.point.y-world.heightAt(x,z))<0.12);
  }
});

test('raised roof ends match the local LiDAR samples', () => {
  for (const [u,v,y] of [[-37.06,-5.19,25.3],[33.15,-6.27,26.1],[0,-6,22.65]]) {
    const origin = hall.localToWorld(new THREE.Vector3(u,35,v));
    ray.set(origin,new THREE.Vector3(0,-1,0));
    assert.ok(Math.abs(ray.intersectObject(world.group)[0].point.y-y)<0.12);
  }
});

test('the cycle shelters and paired lamp posts leave a continuous central route', () => {
  const blocked = (x,z) => {
    const p = hall.localToWorld(new THREE.Vector3(x,0,z));
    return world.solidAt(p.x,p.z,world.heightAt(p.x,p.z)+0.5);
  };
  for (const side of [-1,1]) {
    assert.equal(blocked(side*2.16,-21.08),true);
    assert.equal(blocked(side*2.3,-41.06),true);
    assert.equal(blocked(side*8.65,-18.86),true);
  }
  for (let z=-1;z>-53;z-=0.25) {
    for (const dx of [-1,0,1]) assert.equal(blocked(dx,z),false);
  }
});

test('three groin vaults open up over the side bays and shelter the footpath', () => {
  const overhead = (x,z) => {
    const p = hall.localToWorld(new THREE.Vector3(x,1.6,z));
    ray.set(p,new THREE.Vector3(0,1,0));
    const hit = ray.intersectObject(hall)[0];
    assert.ok(hit);
    return hit.point.y-hall.position.y;
  };
  for (const side of [-1,1]) {
    const x=side*1.28;
    for (const mid of [-1.755,-5.265,-8.775]) {
      assert.ok(Math.abs(overhead(x,mid)-5.08)<.02);
      assert.ok(overhead(x,mid)-overhead(x,mid+1.41)>.51);
      const p=hall.localToWorld(new THREE.Vector3(x,1.72,mid));
      assert.ok(world.sheltered(p));
      assert.equal(world.placeAt(p.x,p.z,p.y),'Beit Hall');
    }
  }
  assert.ok(!world.sheltered(hall.localToWorld(new THREE.Vector3(0,1.72,1))));
});

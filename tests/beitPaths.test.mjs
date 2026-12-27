// Exercise the court at low detail as well as the full-detail Beit tests.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); } });
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { buildBeit, levelBeitCourt } = await import('../web/src/beit.js');
const { SURF } = await import('../web/src/geom.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page), 'utf8'));
const raw = readFileSync(new URL('data/terrain.bin', page));
const h = Float32Array.from(new Int16Array(raw.buffer, raw.byteOffset, raw.byteLength/2), x=>x/10);
const world = Object.assign(Object.create(World.prototype), {
  data, quality:'low', terrain:{...data.terrain,h}, decks:[], platforms:[], nightHooks:[],
  group:new THREE.Group(), drapeMat:new THREE.MeshLambertMaterial(),
});
const original = h.slice();
levelBeitCourt(world.terrain);
world.buildColliders();
const hall = buildBeit(world,data);
hall.updateMatrixWorld(true);
const paths = world.group.getObjectByName('Beit lawns and path');
const roof = hall.getObjectByName('Beit shelter glazing');
const at = (x,z)=>{
  const p=hall.localToWorld(new THREE.Vector3(x,0,z));
  p.y=world.heightAt(p.x,p.z);
  return p;
};
const ray=new THREE.Raycaster();
const down=new THREE.Vector3(0,-1,0);
function surface(x,z) {
  const p=at(x,z);
  ray.set(p.clone().addScaledVector(down,-1),down);
  const hit=ray.intersectObject(paths)[0];
  assert.ok(hit && hit.point.y>p.y && hit.point.y<p.y+.15,`pavement at ${x}, ${z}`);
  return paths.geometry.attributes.surf.getX(hit.face.a);
}

test('the east pavement keeps the court grade and the basement repair is local',()=>{
  const t=world.terrain;
  for (let z=-13;z>-40;z-=.5) {
    for (const x of [14,17,19.5]) assert.ok(Math.abs(at(x,z).y-at(8,z).y)<.17);
  }
  original.forEach((height,k)=>{
    if (height===t.h[k]) return;
    const p=hall.worldToLocal(new THREE.Vector3(t.x0+(k%t.nx)*t.step,0,t.z0+Math.floor(k/t.nx)*t.step));
    assert.ok(height<t.h[k] && p.x>11.9 && p.x<25.1 && p.z< -7.9 && p.z> -47.1);
  });
  const before=h.slice();
  levelBeitCourt(t);
  assert.deepEqual(h,before);
});

test('both aisles past each cycle shelter lead to the side doors',()=>{
  const walk=(x,z)=>{
    const p=at(x,z), player=p.clone();
    world.collide(player,.46);
    assert.ok(player.distanceTo(p)<.001,`blocked at ${x}, ${z}`);
    assert.equal(surface(x,z),SURF.paving);
  };
  for (const end of [-16.4,18.9]) {
    for (const z of [-15.57,-21.99]) for (let i=0;i<=80;i++) walk(end*i/80,z);
    for (let z=-15.57;z>=-22;z-=.15) walk(end,z);
  }
  for (const z of [-23.1,-38.8]) assert.equal(surface(0,z),SURF.setts);
  for (const z of [-12,-30,-43,-52]) assert.equal(surface(0,z),SURF.paving);
});

test('rain stops under the translucent cycle and Union roofs and returns on the path',()=>{
  assert.equal(world.sheltered(at(0,-53.1)),true);
  for (const z of [-18.23,-51.72]) for (const x of [-6.9,0,7.2]) {
    const p=at(x,z);
    p.y+=1.62;
    ray.set(p,new THREE.Vector3(0,1,0));
    const hits=ray.intersectObject(roof);
    assert.equal(hits.length>0,x!==0);
    assert.equal(world.sheltered(p),x!==0);
    if (hits.length) assert.equal(world.sheltered(hits[0].point.clone().addScaledVector(down,-.09)),false);
  }
});

import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); } });
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { buildBeit } = await import('../web/src/beit.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
const raw = readFileSync(new URL('data/terrain.bin', page));
const h = Float32Array.from(new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2), x=>x/10);

for (const quality of ['low','high']) {
  const world = Object.assign(Object.create(World.prototype), {
    data, quality, terrain:{...data.terrain,h}, decks:[], platforms:[], nightHooks:[],
    group:new THREE.Group(), drapeMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const hall = buildBeit(world,data);
  hall.updateMatrixWorld(true);
  // Cast in the rotated local frame of the entrance. Stop at the wall
  // plane so objects in the tunnel cannot hide a missing iron bar.
  const direction = new THREE.Vector3(0,0,-1).transformDirection(hall.matrixWorld);
  function front(x,y) {
    const origin = hall.localToWorld(new THREE.Vector3(x,y,3));
    return new THREE.Raycaster(origin,direction,0,3.01).intersectObject(hall)[0];
  }
  const depth = (x,y) => 3 - front(x,y).distance;

  test(`Beit fanlight is open between the spokes with a projecting carved stone above (${quality})`,()=>{
    assert.equal(front(0,1.7),undefined);
    const spoke = a=>front(Math.cos(a),3.36+Math.sin(a));
    for (const i of [3,9,15]) {
      assert.ok(spoke(i*Math.PI/18));
      assert.equal(spoke((i+.5)*Math.PI/18),undefined);
    }
    assert.ok(depth(0,5.286)>depth(1.94,3.685)+.24);
  });

  test(`Beit dressings project beyond the glazing on both sides of the gate (${quality})`,()=>{
    for (const side of [-1,1]) {
      const oculus = side*4.2, arch = side*8.4;
      assert.equal(front(oculus,4.474).object.name,'Occupied rooms');
      assert.ok(depth(oculus,5.29)>depth(oculus,4.474)+.1);
      assert.equal(front(arch-.23,3.247).object.name,'Occupied rooms');
      assert.ok(depth(arch+1.95,3.8)>depth(arch-.23,3.247)+.1);
      for (const shaft of [1.433,2.279]) {
        assert.ok(depth(side*shaft,11.2)>depth(0,11.2)+.5);
      }
    }
  });
}

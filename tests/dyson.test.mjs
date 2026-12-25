import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html', import.meta.url);
const imports = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({
  resolve(name, context, next) {
    return next(imports[name] ? new URL(imports[name], page).href : name, context);
  },
});
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { buildDyson, prepareDyson } = await import('../web/src/dyson.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
prepareDyson(data);
const heights = readFileSync(new URL('data/terrain.bin', page));
const world = Object.assign(Object.create(World.prototype), {
  data, platforms: [], decks: [], quality: 'high', nightHooks: [],
  propMat: new THREE.MeshLambertMaterial(),
  terrain: { ...data.terrain, h: Float32Array.from(
    new Int16Array(heights.buffer, heights.byteOffset, heights.byteLength / 2), h => h / 10) },
});
world.buildColliders();
// Node has no canvas. The lettering texture is the only DOM dependency.
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {}, fillRect() {} }) }) };
const model = buildDyson(world, data);
delete globalThis.document;
model.updateMatrixWorld(true);
const pos = (u,v,y=0) => new THREE.Vector3(u,y,v).applyMatrix4(model.matrixWorld);
const blocked = (u,v) => {
  const p = pos(u,v,.85);
  return world.solidAt(p.x,p.z,p.y);
};

const middle = Math.hypot(37.2,4.5)/2;
const door = 2*middle-3.2;
test('the dash ends outside the glazed entrance and both streets are walkable', () => {
  const dash = data.dash.find(t=>t.n===model.name);
  const target = pos(door,3);
  assert.ok(Math.hypot(dash.x-target.x,dash.z-target.z)<.01);
  assert.equal(blocked(door,3),false);
  assert.equal(blocked(door,.7),false);
  assert.equal(blocked(door,.22),true);
  assert.equal(blocked(door-1.42,1.55),true);
  assert.equal(blocked(middle-4,1.4),true);
  for (const u of [3,7,12,17,22,27,32,36]) assert.equal(blocked(u,2.2),false);
  for (const v of [-2,-8,-15,-20]) {
    assert.equal(blocked(-.25,v),true);
    assert.equal(blocked(-2.35,v),false);
  }
});

test('both timber entrances have accessible granite treads at their rendered heights', () => {
  const ray = new THREE.Raycaster();
  for(const east of [true,false]) {
    for(let i=0;i<4;i++){
      const z=1.88-i*.34;
      const p=east ? pos(-z,6.64-25,1.8) : pos(middle,z,1.8);
      assert.equal(world.solidAt(p.x,p.z,p.y),false);
      const height=world.groundAt(p.x,p.z,p.y);
      ray.set(p,new THREE.Vector3(0,-1,0));
      const hit=ray.intersectObject(model)[0];
      assert.ok(Math.abs(hit.point.y-height)<.01);
      assert.ok(Math.abs(height-model.position.y-(i+1)*.175)<.01);
    }
  }
});

test('the curved surrounds, signs and glass use five finite geometry batches with night lighting', () => {
  assert.equal(model.children.length,5);
  for (const mesh of model.children) {
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
  }
  const lights = model.getObjectByName('Lit studios and lanterns').material;
  assert.equal(lights.emissiveIntensity,0);
  world.nightHooks.forEach(fn=>fn(1));
  assert.ok(lights.emissiveIntensity>.5);
});

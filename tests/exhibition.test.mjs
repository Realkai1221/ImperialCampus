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
const { buildExhibition, prepareExhibition } = await import('../web/src/exhibition.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
const before = structuredClone(data);
prepareExhibition(data);
const heights = readFileSync(new URL('data/terrain.bin', page));
const world = Object.assign(Object.create(World.prototype), {
  data, platforms: [], decks: [], quality: 'high', nightHooks: [],
  propMat: new THREE.MeshLambertMaterial(),
  terrain: { ...data.terrain, h: Float32Array.from(
    new Int16Array(heights.buffer, heights.byteOffset, heights.byteLength / 2), h => h / 10) },
});
world.buildColliders();
// Node has no canvas. The lettering texture is the only DOM dependency.
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) };
const model = buildExhibition(world, data);
delete globalThis.document;
model.updateMatrixWorld(true);
const pos = (u,v,y=0) => new THREE.Vector3(u,y,v).applyMatrix4(model.matrixWorld);
const blocked = (u,v) => {
  const p = pos(u,v,1.4);
  return world.solidAt(p.x,p.z,p.y);
};

test('the colonnade, doors and curtain wall block the player but the footway stays open', () => {
  for (let i=-4; i<=7; i++) {
    assert.equal(blocked(i*6.55,5.06), true);
    assert.equal(blocked(i*6.55,6.8), false);
  }
  for (const u of [-2.85,2.31]) {
    assert.equal(blocked(u,1.5), true);
    assert.equal(blocked(u,2.24), false);
  }
  assert.equal(blocked(27,1.2), true);
  assert.equal(blocked(27,2.0), false);
  assert.equal(blocked(-1.1,-1), true);
});

test('both approaches climb the visible granite treads and meet the door landing', () => {
  const ray = new THREE.Raycaster();
  for (const u of [-2.85,2.31]) {
    let h = -Infinity;
    for(let i=0; i<6; i++) {
      const p = pos(u,4.29-i*0.43,1.9);
      assert.equal(blocked(u,4.29-i*0.43),false);
      const height = world.groundAt(p.x,p.z,p.y);
      assert.ok(height > h && (i===0 || height-h <= 0.15));
      ray.set(p,new THREE.Vector3(0,-1,0));
      const hit = ray.intersectObject(model)[0];
      assert.ok(Math.abs(hit.point.y-height) < 0.01);
      h=height;
    }
    assert.ok(Math.abs(h - pos(0,0,0.86).y)<0.01);
  }
});

test('the model batches street details and responds to sunset', () => {
  assert.equal(model.children.length,4);
  let verts=0;
  for (const obj of model.children) {
    const p = obj.geometry.attributes.position;
    verts += p.count;
    assert.ok(p.array.every(Number.isFinite));
  }
  assert.ok(verts < 70000);
  const lit = model.children.find(o => o.material.customProgramCacheKey()==='exhibition-lights-v1');
  world.nightHooks[0](0);
  const day = lit.material.emissiveIntensity;
  world.nightHooks[0](1);
  assert.ok(lit.material.emissiveIntensity > day);
});

test('the scanned atrium crown clears the City & Guilds overlap and retains the mapped base', () => {
  const changed = data.buildings.filter((b,i) => b.r[0].length !== before.buildings[i].r[0].length);
  assert.equal(changed.length,1);
  assert.equal(data.facades[changed[0].fs].name,'City & Guilds Building');
  assert.ok(changed[0].m>0);
  assert.deepEqual(data.colliders,before.colliders);
  // Returns under the open roof and behind the sign belong to the steel
  // structure and stair. Preserve all other trees in their original order.
  const retained=[];
  for(let i=0;i<before.trees.length;i+=4){
    const row=before.trees.slice(i,i+4);
    const p=model.worldToLocal(new THREE.Vector3(row[0],0,row[1]));
    if(p.x<=-33 || p.x>=-10.37 || p.z<=-23 || p.z>=0) retained.push(...row);
  }
  assert.equal(before.trees.length-retained.length,40);
  assert.deepEqual(data.trees,retained);
  const ray = new THREE.Raycaster();
  for (const [v,expected] of [[-6,26],[-15,26.5],[-24,26]]) {
    ray.set(pos(29,v,40),new THREE.Vector3(0,-1,0));
    const h = ray.intersectObject(model)[0].point.y;
    assert.ok(Math.abs(h-expected)<0.24);
  }
});

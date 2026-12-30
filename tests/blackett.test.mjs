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
const { places } = await import('../web/src/guide.js');
const { buildBlackett } = await import('../web/src/blackett.js');
const { tutorial } = await import('../web/src/blackettPlan.js');
const { prepareBlackett, buildBlackettLink } = await import('../web/src/blackettLink.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
const heights = readFileSync(new URL('data/terrain.bin', page));
const world = Object.assign(Object.create(World.prototype), {
  data, platforms: [], decks: [], quality: 'high', nightHooks: [],
  propMat: new THREE.MeshLambertMaterial(),
  terrain: { ...data.terrain, h: Float32Array.from(
    new Int16Array(heights.buffer, heights.byteOffset, heights.byteLength / 2), h => h / 10) },
});
prepareBlackett(data);
world.buildColliders();
const noop = () => {};
globalThis.document = { createElement: () => ({ getContext: () => ({
  fillRect: noop, fillText: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop,
}) }) };
const model = buildBlackett(world, data);
const low = Object.assign(Object.create(World.prototype), {...world, quality: 'low', nightHooks: []});
low.buildColliders();
const reduced = buildBlackett(low, data);
globalThis.document.createElement=()=>({getContext:()=>new Proxy({measureText:t=>({width:46*t.length})},{get:(obj,k)=>obj[k]??noop})});
const interior = buildBlackettLink(world, data);
delete globalThis.document;

const ground = world.heightAt(-159,-140.8);
const angle = Math.atan2(-8,-61.9), c = Math.cos(angle), s = Math.sin(angle);
const pos = (u,y,v) => new THREE.Vector3(-159.05+c*u+s*v,ground+y,-140-s*u+c*v);
function blocked(u,y,v) {
  const p = pos(u,y,v);
  return world.solidAt(p.x,p.z,p.y);
}
test('the street wing fills the original collider right out to both ends', () => {
  const ray = new THREE.Raycaster();
  for (const u of [-30,-21,0,18,30]) {
    assert.equal(blocked(u,1.4,-0.1),true);
    assert.equal(blocked(u,1.4,0.9),false);
    ray.set(pos(u,10,5),new THREE.Vector3(-s,0,-c));
    const hit = ray.intersectObject(model)[0];
    assert.ok(hit && hit.distance > 4 && hit.distance < 5.1);
  }
});
test('four teaching room casements look through the street wing and retain their sills',()=>{
  interior.updateMatrixWorld(true);
  for(const k of [-1,1])for(const d of [-1,1]){
    const u=tutorial.centre+k*tutorial.bay/2+d*.66;
    const sightLine=h=>new THREE.Raycaster(pos(u,h-ground,-1.59),new THREE.Vector3(s,0,c),0,3)
      .intersectObjects([interior,model]);
    const clear=sightLine(tutorial.sill+.773);
    assert.ok(clear.some(hit=>hit.object.material.transparent),u+' missing glass');
    assert.ok(clear.every(hit=>hit.object.material.transparent),u+' opaque backing');
    assert.ok(sightLine(tutorial.sill-.076).some(hit=>!hit.object.material.transparent),u+' missing sill');
    assert.equal(blocked(u,tutorial.sill+.773-ground,-.67),true);
  }
});
test('the Blackett doorway, canopy, guide viewpoint and dash landing agree with collisions', () => {
  assert.equal(blocked(4.1,1.5,0.25),true);
  assert.equal(blocked(5.492,1.5,.296),false);
  assert.equal(blocked(5.492,1.5,-3.307),false);
  assert.equal(blocked(2.702,1.5,-1.859),true);
  assert.equal(blocked(3.316,1.5,-1.859),false);
  assert.ok(interior.getObjectByName('Blackett Laboratory · revolving door'));
  assert.equal(blocked(4.1,1.5,1.25),false);
  assert.equal(blocked(4.1,2.9,1.25),true);
  const dash = data.dash.find(d=>d.n==='Blackett Laboratory');
  const guide = places.find(d=>d.id==='blackett');
  const ray = new THREE.Raycaster(pos(4.1,1.5,1.25),new THREE.Vector3(0,1,0));
  const canopy = ray.intersectObject(model)[0];
  assert.ok(canopy && canopy.distance > 1.1 && canopy.distance < 1.35);
  for (const {x,z} of [dash,guide])
    assert.equal(world.solidAt(x,z,world.surfaceAt(x,z)+1.4),false);
});
test('the tiled frontage, canopy and windows share four draws and adapt to the time of day', () => {
  assert.equal(model.children.length,4);
  let vertices=0;
  for (const mesh of model.children) {
    const p = mesh.geometry.attributes.position;
    vertices += p.count;
    assert.ok(p.array.every(Number.isFinite));
  }
  assert.ok(vertices < 23000);
  const lamp = model.getObjectByName('Canopy downlights').material;
  world.nightHooks[0](0);
  const day = lamp.emissiveIntensity;
  world.nightHooks[0](1);
  assert.ok(lamp.emissiveIntensity>day);
});

test('low quality keeps the relief and windows, omitting projecting casements and shadow passes', () => {
  assert.equal(reduced.children.length,4);
  assert.ok(reduced.children.every(m=>!m.castShadow));
  const count = mesh => mesh.geometry.attributes.position.count;
  assert.ok(count(reduced.children[0]) < count(model.children[0]));
  for (let i=1; i<4; i++) assert.equal(count(reduced.children[i]),count(model.children[i]));
});

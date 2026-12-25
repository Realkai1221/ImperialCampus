import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page, 'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({ resolve(specifier, context, next) {
  return next(aliases[specifier] ? new URL(aliases[specifier], page).href : specifier, context);
} });
const THREE = await import('three');
const { buildLawn, prepareLawn } = await import('../web/src/lawn.js');
const { BuildingBuilder, pointInRing, ringOf } = await import('../web/src/geom.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
const lib = data.buildings.find(b => data.facades[b.fs]?.name === 'Abdus Salam Library');
const original = structuredClone(lib.r);
const collider = data.colliders.find(b => b.p[0] === original[0][0] && b.p[1] === original[0][1]);
prepareLawn(data);
const lettering = [];
globalThis.document = {
  createElement: () => ({ getContext: () => ({ fillText: s => lettering.push(s), fillRect() {} }) }),
};
const h = -0.7;
function sample(quality) {
  const world = { data, quality, surfaceAt: () => h, propMat: new THREE.MeshLambertMaterial(),
    buildingMat: new THREE.MeshLambertMaterial(), nightHooks: [], addShrubs() {} };
  const group = buildLawn(world, data);
  const bb = new BuildingBuilder(() => h);
  for (const b of data.buildings) if (['Sherfield Building', 'Abdus Salam Library'].includes(data.facades[b.fs]?.name)) {
    bb.addBuilding(b, data.facades);
  }
  const shell = new THREE.Mesh(bb.geometry(), world.buildingMat);
  function ray(origin, dir) {
    const ray = new THREE.Raycaster(new THREE.Vector3(...origin), new THREE.Vector3(...dir).normalize());
    return ray.intersectObjects([group, shell])[0];
  }
  return { world, group, ray };
}
const high = sample('high'), low = sample('low');

test('only the upper wing steps back, the original entrance still blocks the player', () => {
  const prepared = structuredClone(lib.r);
  prepareLawn(data);
  assert.deepEqual(prepared, lib.r);
  assert.deepEqual(collider.p, original[0]);
  assert.ok(pointInRing(-66, 2, ringOf(collider.p)));
  assert.ok(!pointInRing(-66, 2, ringOf(lib.r[0])));
  assert.ok(pointInRing(-77, -9, ringOf(lib.r[0])));
  assert.ok(!pointInRing(-72.5, -9, ringOf(lib.r[0])));
});

test('the entrance screen ends below the two glazed storeys and the podium reaches the north wing', () => {
  for (const { ray } of [high, low]) {
    const roof = (x, z) => ray([x, 40, z], [0, -1, 0]).point.y;
    assert.ok(Math.abs(roof(-66, 2) - 14.31) < 0.1);
    assert.ok(Math.abs(roof(-71, 27) - 19.75) < 0.2);
    assert.ok(Math.abs(roof(-74, -11) - 3.24) < 0.1);
    assert.ok(Math.abs(roof(-36, -29) - 19.86) < 0.2);
  }
});

test('the library sign faces the lawn and the new glazing is visible from the plaza', () => {
  assert.ok(lettering.includes('Abdus Salam Library'));
  assert.ok(lettering.includes('SHERFIELD  BUILDING'));
  for (const { ray } of [high, low]) {
    assert.equal(ray([-44, h + 3.43, 6], [-20.65, 0, -4.2]).object.name, 'Library and Sherfield signs');
    const point = (u, y) => [-72 + 0.9925 * u, h + y, -19.7 - 0.122 * u + 12];
    assert.equal(ray(point(54.55, 10.75), [0, 0, -1]).object.name, 'Glazing');
    assert.equal(ray(point(26.9, 16.6), [0, 0, -1]).object.name, 'Aggregate panels');
  }
});

test('low quality uses fewer triangles, signs and colonnade respond to dusk', () => {
  const tris = scene => scene.children.reduce((n, mesh) => n + mesh.geometry.attributes.position.count / 3, 0);
  assert.ok(tris(low.group) < tris(high.group));
  assert.ok(tris(high.group) < 18000);
  for (const { group, world } of [low, high]) {
    assert.ok(group.children.length <= 5);
    for (const mesh of group.children) {
      const count = mesh.geometry.attributes.position.count;
      for (const attribute of Object.values(mesh.geometry.attributes)) {
        assert.equal(attribute.count, count);
        assert.ok(attribute.array.every(Number.isFinite));
      }
    }
    for (const name of ['Library and Sherfield signs', 'Colonnade lighting']) {
      const mat = group.getObjectByName(name).material;
      world.nightHooks[0](0);
      const day = mat.emissiveIntensity;
      world.nightHooks[0](1);
      assert.ok(mat.emissiveIntensity > day);
    }
  }
});

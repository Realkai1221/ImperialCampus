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
const { prepareSherfield } = await import('../web/src/sherfield.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
const lib = data.buildings.find(b => data.facades[b.fs]?.name === 'Abdus Salam Library');
const original = structuredClone(lib.r);
const collider = data.colliders.find(b => b.p[0] === original[0][0] && b.p[1] === original[0][1]);
prepareSherfield(data, data.decks.find(d => d.n === 'Dalby Court').y);
prepareLawn(data);
const lettering = [];
globalThis.document = {
  createElement: () => ({ getContext: () => ({ fillText: s => lettering.push(s), fillRect() {} }) }),
};
const h = -0.7;
function sample(quality) {
  const world = { data, quality, surfaceAt: () => h, propMat: new THREE.MeshLambertMaterial(),
    buildingMat: new THREE.MeshLambertMaterial(), nightHooks: [], addShrubs() {}, addCollider() {}, addPlatform() {} };
  const group = buildLawn(world, data);
  const bb = new BuildingBuilder(() => h);
  for (const b of data.buildings) if (['Sherfield Building', 'Abdus Salam Library'].includes(data.facades[b.fs]?.name)) {
    for (const volume of b.walkwayShell || [b]) bb.addBuilding(volume, data.facades);
  }
  const shell = new THREE.Mesh(bb.geometry(), world.buildingMat);
  function ray(origin, dir) {
    const ray = new THREE.Raycaster(new THREE.Vector3(...origin), new THREE.Vector3(...dir).normalize());
    return ray.intersectObjects([group, shell])[0];
  }
  return { world, group, ray };
}
const high = sample('high'), low = sample('low');

test('the upper library wing steps back, the bay opens at ground level and the upper projection stays solid', () => {
  const prepared = structuredClone(lib.r);
  prepareLawn(data);
  assert.deepEqual(prepared, lib.r);
  assert.deepEqual(collider.p, original[0]);
  const lower = data.colliders.find(c => c.p[0] === original[0][0] && c.p[1] === original[0][1] && c.b < 0);
  assert.ok(!pointInRing(-66, 2, ringOf(lower.p)));
  assert.ok(pointInRing(-66, 2, ringOf(collider.p)));
  assert.ok(!pointInRing(-72.72, -16.59, ringOf(lower.p)));
  assert.ok(pointInRing(-72.72, -16.59, ringOf(collider.p)));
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
  assert.ok(tris(high.group) < 38000);
  for (const { group, world } of [low, high]) {
    assert.ok(group.children.length <= 7);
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

test('the canopy faces the terrace and the recessed doors face south, around the corner', () => {
  assert.ok(lettering.includes('Queen’s Tower Rooms'));
  assert.ok(lettering.includes('café'));
  for (const { ray } of [high, low]) {
    const sign = ray([-61, h + 3.63, -17.95], [-0.9925, 0, 0.122]);
    assert.equal(sign.object.name, 'Library and Sherfield signs');
    assert.ok(sign.face.normal.x > 0.99);
    const back = ray([-61, h + 1.68, -18.4], [-0.9925, 0, 0.122]);
    assert.equal(back.object.name, 'Glazing');
    assert.ok(back.distance - sign.distance > 6.1);
    const innerDoors = ray([-72.72, h + 1.68, -16.59], [-0.122, 0, -0.9925]);
    // The inner pair is now open. Both leaves are held against the
    // side returns, leaving the centre clear through to the concourse.
    assert.ok(!innerDoors||innerDoors.distance>11);
    for(const s of [-1,1]){
      const side=ray([-73.88+2.26*s,h+1.68,-26-.279*s],[-.122,0,-.9925]);
      assert.ok(side&&side.distance>.96&&side.distance<1.57);
    }
    const height = ray([-72.72, h + 1.68, -16.59], [0, 1, 0]).point.y - h;
    assert.ok(height > 3 && height < 3.22);
  }
});

test('walk from both plaza paths, turn right into the foyer and walk back between the folded doors', async () => {
  const { World } = await import('../web/src/world.js');
  const { Player, DEFAULT_LOOK } = await import('../web/src/player.js');
  const { prepareCampus } = await import('../web/src/landmarks.js');
  const campus = JSON.parse(readFileSync(new URL('data/world.json', page)));
  const terrain = readFileSync(new URL('data/terrain.bin', page));
  const heights = new Int16Array(terrain.buffer, terrain.byteOffset, terrain.byteLength / 2);
  prepareCampus(campus);
  const world = Object.assign(Object.create(World.prototype), {
    data: campus, quality: 'high', bounds: campus.bounds, platforms: [], nightHooks: [],
    decks: campus.decks.map(d => ({ n: d.n, y: d.y, solid: d.s.map(ringOf), bridge: d.b.map(ringOf) })),
    terrain: { ...campus.terrain, h: Float32Array.from(heights, h => h / 10) },
    group: new THREE.Group(), buildingMat: new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }),
    propMat: new THREE.MeshLambertMaterial(), addShrubs() {},
  });
  world.buildColliders();
  world.buildDecks();
  world.buildBuildings();
  world.group.add(buildLawn(world, campus));
  const player = new Player(world, DEFAULT_LOOK);
  const terrace = [[-61, -17.95], [-69.64, -16.95]];
  const diagonal = [[-61, -9.2], [-69.7, -15.7]];
  const entrance = [[-72.72, -16.59], [-73.36, -21.75], [-73.88, -26]];
  for (const approach of [terrace, diagonal]) {
    const route = approach.concat(entrance);
    player.place(...route[0], world.surfaceAt(...route[0]));
    for (const [x, z] of [...route.slice(1), ...route.reverse().slice(1)]) {
      const p = player.pos;
      const dir = new THREE.Vector3(x - p.x, 0, z - p.z).normalize();
      for (const offset of [-0.36, 0.36]) {
        const eye = new THREE.Vector3(p.x - dir.z * offset, p.y + 1.65, p.z + dir.x * offset);
        const hit = new THREE.Raycaster(eye, dir, 0, Math.hypot(x - p.x, z - p.z)).intersectObject(world.group)[0];
        assert.ok(!hit, `blocked by ${hit?.object.name} at ${hit?.point.toArray()}`);
      }
      for (let i = 0; i < 600; i++) {
        const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
        if (d < 0.065) break;
        assert.ok(i < 599, `blocked at ${p.toArray()} walking towards ${x},${z}`);
        player.update(1 / 60, { moveX: dx / d, moveY: -dz / d, consume: () => false }, 0);
        assert.ok(!world.solidAt(p.x, p.z, p.y + 1.65));
      }
    }
  }
  for (const [x, z] of entrance) {
    assert.equal(world.placeAt(x, z, 0.98), 'Sherfield Building');
    assert.ok(world.sheltered({ x, z, y: 0.98 }));
  }
  assert.ok(world.solidAt(-73.36, -21.75, 3.1));
  assert.ok(!world.solidAt(-66, 2, 0.98));
  assert.ok(world.solidAt(-66, 2, 3.1));
  assert.ok(!world.solidAt(-74.2,-28.65,.98));
  assert.ok(world.solidAt(-74.2,-28.65,3.19));
});

test('the three glass tiers turn both corners, with open gaps over the recessed glazing', () => {
  const a = 1.694, c = Math.cos(a), s = Math.sin(a);
  const point = (u, y, v) => [-64.65 + u*c + v*s, h+y, 1.8 - u*s + v*c];
  for (const {ray,group} of [high,low]) {
    const fins = group.getObjectByName('Abdus Salam Library · glass fins');
    const stone = group.getObjectByName('Aggregate panels');
    assert.notEqual(fins.material.customProgramCacheKey(), stone.material.customProgramCacheKey());
    for (const y of [5.7,9.4,13.2]) {
      const hit = u => ray(point(u,y,2),[-s,0,-c]);
      assert.equal(hit(3.55/32).object.name, fins.name);
      assert.ok(hit(0).distance - hit(3.55/32).distance > .35);
      for (const side of [-1,1]) {
        const start = point(6*side,y,-.66-3.918/36);
        assert.equal(ray(start,[-c*side,0,s*side]).object.name, fins.name);
      }
    }
  }
});

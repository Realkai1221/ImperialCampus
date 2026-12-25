import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html', import.meta.url);
const imports = JSON.parse(readFileSync(page, 'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({
  resolve(name, context, next) {
    return next(imports[name] ? new URL(imports[name], page).href : name, context);
  },
});
const THREE = await import('three');
const { planeMaterial, planeTrunk } = await import('../web/src/planeTrees.js');
const { World } = await import('../web/src/world.js');

test('the flared instanced trunk closes at the texture seam on both quality levels', () => {
  for (const low of [true, false]) {
    const geometry = planeTrunk(low);
    const { position, normal, uv } = geometry.attributes;
    assert.ok(geometry.index.count / 3 <= (low ? 24 : 32));
    const roots = [], tops = [];
    for (let i = 0; i < position.count; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(position, i);
      assert.ok(Math.abs(new THREE.Vector3().fromBufferAttribute(normal, i).length() - 1) < 1e-5);
      assert.equal(uv.getY(i), p.y);
      if (p.y === 0) roots.push(Math.hypot(p.x, p.z));
      if (p.y === 1) tops.push(Math.hypot(p.x, p.z));
      if (uv.getX(i) === 1) {
        const first = new THREE.Vector3().fromBufferAttribute(position, i - (low ? 6 : 8));
        assert.ok(p.distanceTo(first) < 1e-5);
      }
    }
    assert.ok(Math.min(...roots) > Math.max(...tops));
  }
});

test('the bark tile is deterministic, filtered and shared by both levels of detail', () => {
  const full = planeMaterial(false), low = planeMaterial(true);
  assert.deepEqual(full.map.image.data, low.map.image.data);
  assert.ok(full.map.image.data.byteLength <= 256 * 1024);
  assert.equal(full.map.colorSpace, THREE.SRGBColorSpace);
  assert.equal(full.map.wrapS, THREE.RepeatWrapping);
  assert.equal(full.map.wrapT, THREE.RepeatWrapping);
  assert.equal(full.map.generateMipmaps, true);
  assert.equal(full.map.minFilter, THREE.LinearMipmapLinearFilter);
  assert.notEqual(full.customProgramCacheKey(), low.customProgramCacheKey());
});

test('season changes preserve tree origins and hidden trees', () => {
  const trees = [18, -31, 17, 3.5, 97, 4, 12, 2];
  const makeMesh = () => new THREE.InstancedMesh(planeTrunk(false), new THREE.MeshLambertMaterial(), 2);
  const world = Object.assign(Object.create(World.prototype), {
    data: { trees }, treeH: [17, 12], treeBase: [-0.1, 3.2], hiddenTree: [0, 1],
    trunks: makeMesh(), farTrunks: makeMesh(), limbs: makeMesh(),
    bareVariant: [0, 0], leafVariant: [0, 0], bareCrowns: [makeMesh()], leafCrowns: [makeMesh()],
  });
  for (const season of ['winter', 'spring', 'summer', 'autumn']) {
    world.setSeason(season);
    for (const mesh of [world.trunks, world.limbs, ...world.bareCrowns, ...world.leafCrowns]) {
      const m = mesh.instanceMatrix.array;
      assert.equal(m[12], trees[0]);
      assert.equal(m[14], trees[1]);
      assert.equal(m[16], 0);
      assert.equal(m[21], 0);
      assert.equal(m[26], 0);
    }
    assert.equal(world.leafCrowns[0].visible, season !== 'winter');
    assert.equal(world.bareCrowns[0].visible, season === 'winter');
    world.updateTreeDetail({ x: 500, z: 500 });
    assert.equal(world.trunks.count, 0);
    assert.equal(world.farTrunks.count, 2);
    assert.equal(world.farTrunks.instanceMatrix.array[12], trees[0]);
    world.updateTreeDetail({ x: 70, z: -31 });
    assert.equal(world.trunks.count, 2);
    assert.equal(world.farTrunks.count, 0);
    assert.equal(world.trunks.instanceMatrix.array[12], trees[0]);
  }
});

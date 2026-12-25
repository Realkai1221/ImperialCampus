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
const { drapeSurfaces, terrainSurfaces, wetUniforms } = await import('../web/src/surfaces.js');

function materialShader(apply, low) {
  const shader = { ...THREE.ShaderLib.lambert, uniforms: {}, defines: { USE_COLOR: '' } };
  apply(shader, low);
  return shader;
}

const texture = materialShader(drapeSurfaces, false).uniforms.uGround.value;

test('Lambert ground materials share one filtered texture and the live weather uniforms', () => {
  assert.equal(texture.isDataTexture, true);
  assert.equal(texture.colorSpace, THREE.NoColorSpace);
  assert.equal(texture.wrapS, THREE.RepeatWrapping);
  assert.equal(texture.wrapT, THREE.RepeatWrapping);
  assert.equal(texture.minFilter, THREE.LinearMipmapLinearFilter);
  assert.equal(texture.generateMipmaps, true);
  assert.ok(texture.image.data.byteLength <= 256 * 1024);
  for (const apply of [drapeSurfaces, terrainSurfaces]) {
    for (const low of [true, false]) {
      const shader = materialShader(apply, low);
      assert.equal(shader.uniforms.uGround.value, texture);
      assert.equal(shader.uniforms.uWet, wetUniforms.uWet);
      assert.equal('GROUND_LOW' in shader.defines, low);
      assert.ok('USE_COLOR' in shader.defines);
      assert.match(shader.vertexShader, /vWxz\s*=/);
      assert.match(shader.fragmentShader, /uniform sampler2D uGround;/);
      assert.match(shader.fragmentShader, /outgoingLight = wetLight\(/);
    }
  }
});

test('surface grain and blade patterns remain anchored across reloads', async () => {
  const fresh = await import('../web/src/surfaces.js?reload');
  const next = materialShader(fresh.terrainSurfaces, true).uniforms.uGround.value;
  assert.notEqual(next, texture);
  assert.deepEqual(next.image.data, texture.image.data);
});

test('the tile wraps with no jump in grain, blade or clump contrast', () => {
  const { width, height, data } = texture.image;
  const read = (x, y, c) => data[4 * ((y % height) * width + x % width) + c];
  const gradients = [];
  for (let c = 0; c < 4; c++) {
    let dx = 0, dy = 0, seamX = 0, seamY = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const value = read(x, y, c);
        const gx = Math.abs(read(x + 1, y, c) - value);
        const gy = Math.abs(read(x, y + 1, c) - value);
        dx += gx;
        dy += gy;
        if (x === width - 1) seamX += gx;
        if (y === height - 1) seamY += gy;
      }
    }
    // A tile edge should have about as much contrast as an ordinary column or row.
    assert.ok(Math.abs(seamX * width / dx - 1) < 0.3);
    assert.ok(Math.abs(seamY * height / dy - 1) < 0.3);
    gradients.push([dx, dy]);
  }
  const [grain, blades, clumps, patches] = gradients;
  assert.ok(grain[0] > clumps[0] && clumps[0] > patches[0]);
  assert.ok(blades[0] > blades[1] * 1.2, 'blade strokes should have a visible lean');
});

test('Exhibition Road clears the bank along the whole width of both carriageways', async () => {
  const { FlatBuilder, ringOf, SURF } = await import('../web/src/geom.js');
  const { paveExhibitionRoad } = await import('../web/src/streets.js');
  const { World } = await import('../web/src/world.js');
  const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
  const bytes = readFileSync(new URL('data/terrain.bin', page));
  const grid = new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);
  const terrain = { ...data.terrain, h: Float32Array.from(grid, h => h / 10) };
  const height = (x, z) => World.prototype.heightAt.call({ terrain }, x, z);
  const road = new FlatBuilder(height);
  const maxEdge = road.maxEdge;
  road.surface = SURF.diamond;
  for (const r of data.roads.filter(r => r.k === 8)) {
    paveExhibitionRoad(road, ringOf(r.p), r.w, 0.06, [1, 1, 1], terrain);
  }
  const p = road.p;
  assert.equal(road.maxEdge, maxEdge);
  assert.ok(p.length > 0 && p.length / 9 < 8000);
  // The terrain uses two planes per 4 m grid square. At each triangle centre and
  // edge midpoint the road should track the ground below to within a millimetre.
  for (let i = 0; i < p.length; i += 9) {
    for (const [u, v] of [[1 / 3, 1 / 3], [0, 0.5], [0.5, 0], [0.5, 0.5]]) {
      const interpolate = j => (1 - u - v) * p[i + j] + u * p[i + j + 3] + v * p[i + j + 6];
      const clearance = interpolate(1) - height(interpolate(0), interpolate(2));
      assert.ok(Math.abs(clearance - 0.06) < 0.001);
    }
  }
  // Look across the area where the old ribbon intersected the bank opposite Main Entrance.
  const mesh = road.mesh(new THREE.MeshLambertMaterial(), 0);
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  for (const z of [-81.5, -75.5, -69.5]) {
    for (let x = 169; x < 192; x += 1) {
      ray.ray.origin.set(x, 10, z);
      const [hit] = ray.intersectObject(mesh);
      assert.ok(hit && Math.abs(hit.point.y - height(x, z) - 0.06) < 0.001);
    }
  }
});

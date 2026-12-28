import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page, 'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({
  resolve(s, c, next) { return next(aliases[s] ? new URL(aliases[s], page).href : s, c); },
});
const THREE = await import('three');
const { BuildingBuilder, buildingUniforms, makeBuildingMaterial } = await import('../web/src/geom.js');

function patchLambert(low) {
  const material = makeBuildingMaterial(low);
  const shader = { ...THREE.ShaderLib.lambert, uniforms: {} };
  material.onBeforeCompile(shader);
  return { ...shader, key: material.customProgramCacheKey() };
}

test('both façade shaders use the scene sky and night cycle, with a shared grain tile on full quality', () => {
  const low = patchLambert(true);
  const full = patchLambert(false);
  assert.notEqual(low.key, full.key);
  for (const shader of [low, full]) {
    for (const [name, value] of Object.entries(buildingUniforms)) assert.equal(shader.uniforms[name], value);
    // The glass needs the final camera-space normal, and must contribute before Lambert lighting.
    const at = shader.fragmentShader.indexOf('= streetReflection(');
    assert.ok(shader.fragmentShader.indexOf('#include <normal_fragment_maps>') < at);
    assert.ok(at < shader.fragmentShader.indexOf('#include <lights_lambert_fragment>'));
  }
  assert.match(low.fragmentShader, /^#define FACADE_LOW/);
  assert.equal(low.uniforms.uFacadeGrain, undefined);
  const grain = full.uniforms.uFacadeGrain.value;
  assert.equal(grain, patchLambert(false).uniforms.uFacadeGrain.value);
  assert.equal(grain.minFilter, THREE.LinearMipmapLinearFilter);
  assert.equal(grain.generateMipmaps, true);
  assert.equal(grain.format, THREE.RedFormat);
  assert.ok(grain.image.data.byteLength <= 64 * 1024);
});

test('a wall shares a single height seed across each pane, even at exact multiples of a metre', () => {
  for(const low of [true,false]){
    const {vertexShader,fragmentShader}=patchLambert(low);
    for(const code of [vertexShader,fragmentShader])assert.match(code,/flat varying float vTop;/);
  }
  const bb=new BuildingBuilder();
  bb.walls([[1,1],[1.7,15],[-10,4]],-1,5,[1,1,1],7,2,-1);
  const {aTop}=bb.geometry().attributes;
  assert.ok(aTop.count>0 && aTop.array.every(y=>y===6));
});

test('the reflection tangent follows increasing metres on angled outer and courtyard walls', () => {
  const bb = new BuildingBuilder();
  const ring = [[-3, 2], [5, 6], [2, 12], [-6, 8]];
  for (const points of [ring, [...ring].reverse()]) bb.walls(points, -2, 12, [1, 1, 1], 4, 3.5, -2);
  const { aWin, normal, position } = bb.geometry().attributes;
  for (let i = 0; i < position.count; i += 6) {
    const dx = position.getX(i + 2) - position.getX(i);
    const dz = position.getZ(i + 2) - position.getZ(i);
    const tangent = -normal.getZ(i) * dx + normal.getX(i) * dz;
    assert.ok(Math.abs(aWin.getX(i + 2) - aWin.getX(i) - tangent) < 1e-5);
    assert.equal(aWin.getY(i + 1) - aWin.getY(i), 14);
  }
});

test('campus walls have finite window inputs and roof triangles share continuous plan coordinates', () => {
  const { buildings, facades } = JSON.parse(readFileSync(new URL('data/world.json', page)));
  const bb = new BuildingBuilder();
  for (const b of buildings) if (b.fs != null) bb.addBuilding(b, facades);
  const attributes = bb.geometry().attributes;
  for (const [name, attr] of Object.entries(attributes)) assert.ok(attr.array.every(Number.isFinite), name);
  const { aWin, position } = attributes;
  let roof = 0, wall = 0;
  for (let i = 0; i < position.count; i++) {
    if (aWin.getZ(i) === 0) {
      roof++;
      assert.equal(aWin.getX(i), position.getX(i));
      assert.equal(aWin.getY(i), position.getZ(i));
    } else if (aWin.getW(i) === 7) wall++;
  }
  assert.ok(roof > 0 && wall > 0);
});

test('Huxley’s projecting grid lines up with 45 complete window openings on Queen’s Gate', () => {
  const { buildings, facades } = JSON.parse(readFileSync(new URL('data/world.json', page)));
  const block = buildings.find(b => facades[b.fs]?.name === 'Huxley Building' && !b.m);
  const bb = new BuildingBuilder(() => 1);
  bb.addBuilding(block, facades);
  const { position, aWin, aFac, aFac2 } = bb.geometry().attributes;
  const close = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} and ${b} differ`);
  let checked = false;
  for (let i = 0; i < position.count - 2; i += 3) {
    if (aWin.getW(i) !== 7 || aWin.getX(i + 2) - aWin.getX(i) < 70) continue;
    checked = true;
    assert.equal(aFac2.getW(i), 5);
    assert.equal(aFac2.getX(i), 45);
    close(position.getY(i), 5.2);
    close(-aWin.getX(i) + aFac.getX(i) * 0.5, 1.460934);
    close(aFac.getY(i) * aFac.getX(i), 1.271);
    close(block.b + (2 + aFac.getZ(i)) * aWin.getZ(i), 6.226);
    close(block.b + (2 + aFac.getW(i)) * aWin.getZ(i), 8.350);
  }
  assert.ok(checked);
});

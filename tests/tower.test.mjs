import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page, 'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s], page).href : s,c); } });
const THREE = await import('three');
const { buildQueensTower } = await import('../web/src/queenstower.js');
const landmark = { x:0, z:0, a:0 };
const world = {
  heightAt: () => 0, groundUnder: () => ({min:0}),
  nightHooks: [], addShrubs(){}, addCollider(){}, addPlatform(){},
};
const tower = buildQueensTower(landmark, world);
tower.updateMatrixWorld(true);

// Cast inward from 20 m away. The hit distance from the axis gives the
// depth of a reveal independently of how its wall has been triangulated.
function radius(angle, x, y) {
  const axis = new THREE.Vector3(0,1,0);
  const origin = new THREE.Vector3(x,y,20).applyAxisAngle(axis, angle);
  const direction = new THREE.Vector3(0,0,-1).applyAxisAngle(axis, angle);
  const hit = new THREE.Raycaster(origin,direction).intersectObject(tower)[0];
  return hit && 20 - hit.distance;
}

test('tower geometry is finite and the gallery and finial retain their heights', () => {
  for (const mesh of tower.children) {
    for (const attr of Object.values(mesh.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite));
  }
  assert.equal(landmark.galleryY, 65.9);
  assert.ok(Math.abs(new THREE.Box3().setFromObject(tower).max.y - 87.5) < .01);
});

test('the stone returns enclose recessed glazing and timber louvres on every face', () => {
  for (let k=0; k<4; k++) {
    const a = k * Math.PI/2;
    const pane = radius(a,4.76,7.12);
    assert.ok(pane > 7.8 && pane < 7.95);
    assert.ok(radius(a,4.76,10.38) > pane + .25);
    for (const u of [-1.61,1.61]) {
      const blades = radius(a,u+.31,58.1);
      assert.ok(blades > 4.8 && blades < 5.29);
      assert.ok(radius(a,u,62.18) < 5.3);
      assert.ok(radius(a,u+.94,62.18) >= 5.59);
    }
    assert.ok(radius(a,.15,68.15) < 4.1);
  }
});

test('the lantern is open between its copper columns', () => {
  assert.equal(radius(0,.5,81.4), undefined);
  assert.ok(radius(0,0,81.4) > 1.4);
});

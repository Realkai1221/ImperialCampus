// Run with Node 22.15+ using node --test tests/albert.test.mjs.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve(s, c, next) { return next(aliases[s] ? new URL(aliases[s],page).href : s, c); } });
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { prepareAlbert, buildAlbert } = await import('../web/src/albert.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page),'utf8'));

const {landmarks}=data;
const terrain=readFileSync(new URL('data/terrain.bin',page));
const h=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const oldStairs=data.roads.filter(r=>r.k===5);
prepareAlbert(data);

test('only the five South Steps centrelines become map footpaths',()=>{
  assert.equal(oldStairs.filter(r=>r.k===4).length,5);
  assert.ok(oldStairs.filter(r=>r.k===4).every(r=>r.p[0]>-35 && r.p[0]<-19 && r.p[1]>-224 && r.p[1]<-180));
});

for (const quality of ['low','high']) {
  const world = Object.assign(Object.create(World.prototype),{
    data, quality, nightHooks: [], platforms: [], decks: [],
    terrain:{...data.terrain,h:Float32Array.from(h,x=>x/10)}
  });
  world.buildColliders();
  const hall = buildAlbert(world, landmarks.albertHall);
  hall.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();

  test(quality+' Hall retains the four projecting porches of the mapped footprint', () => {
    const doors = [[-29.4,-245.6],[9.7,-302],[-41.6,-346.3],[-80.85,-290.75]];
    for(const [x,z] of doors) {
      const d = new THREE.Vector3(hall.position.x-x,0,hall.position.z-z).normalize();
      const p = new THREE.Vector3(x,10,z);
      ray.set(p.clone().addScaledVector(d,-4),d);
      const hit = ray.intersectObject(hall)[0];
      assert.ok(hit && hit.point.distanceTo(p)<1.1);
    }
  });

  test(quality+' Hall dome, lantern and perimeter follow the LiDAR section', () => {
    for(const [radius,height] of [[1.3,54],[17,49],[31,40.5],[36,33.24],[41,31.98],[48,27.8]]) {
      const origin = hall.localToWorld(new THREE.Vector3(.6,70,radius));
      ray.set(origin,new THREE.Vector3(0,-1,0));
      const hit = ray.intersectObject(hall)[0];
      assert.ok(hit && Math.abs(hit.point.y-height)<1.0, 'at '+radius+' m, hit '+hit?.point.y);
    }
  });

  test(quality+' South Steps have tread surfaces on both routes and a clear crossing',()=>{
    const at=(x,z)=>hall.localToWorld(new THREE.Vector3(x,0,z));
    for(const sign of [-1,1]) {
      let prevY, nextSample=118;
      for(let d=118;d>=57;d-=.12) {
        const u=sign*(2.9+Math.min(4.4,Math.max(0,(90-d)*.4)))-.4;
        const p=at(u,d);
        const y=world.groundAt(p.x,p.z,prevY ?? 5);
        if(prevY!=null) assert.ok(Math.abs(y-prevY)<.31, 'rise at '+d+' m from '+prevY+' to '+y);
        prevY=y;
        p.y=y;
        const before=p.clone();
        world.collide(p,.46);
        assert.ok(p.distanceTo(before)<.001,'blocked at '+d+' m');
        if(d<nextSample && ((d>89.2 && d<117.1) || (d>58 && d<79.4))) {
          nextSample=d-.32;
          ray.set(new THREE.Vector3(p.x,16,p.z),new THREE.Vector3(0,-1,0));
          const hit=ray.intersectObject(hall)[0];
          assert.ok(hit && Math.abs(hit.point.y-y)<.01,'no matching tread at '+d+' m');
        }
      }
    }
    for(let u=-18;u<=18;u++) {
      const p=at(u,81);
      assert.equal(world.solidAt(p.x,p.z,world.heightAt(p.x,p.z)+.8),false);
    }
  });

  test(quality+' Hall batches geometry and only lights the glazing at night', () => {
    assert.equal(hall.children.length,2);
    let triangles=0;
    for (const mesh of hall.children) {
      const g=mesh.geometry;
      assert.ok(g.attributes.position.array.every(Number.isFinite));
      assert.equal(g.attributes.color.count,g.attributes.position.count);
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
      triangles+=g.index.count/3;
    }
    assert.ok(triangles < (quality==='low' ? 24000 : 32000), triangles+' triangles');
    const [shell,glazing]=hall.children;
    assert.equal(shell.castShadow,quality!=='low');
    world.nightHooks[0](1);
    assert.ok(glazing.material.emissiveIntensity>0);
    assert.equal(shell.material.emissive.getHex(),0);
    world.nightHooks[0](0);
    assert.equal(glazing.material.emissiveIntensity,0);
  });
}

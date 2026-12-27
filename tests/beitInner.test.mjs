// A camera in the court sees the handcrafted elevations before the survey
// shells. Use real terrain and the player's collision radius on the steps.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({ resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); } });
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { buildBeit, levelBeitCourt } = await import('../web/src/beit.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page),'utf8'));
const raw = readFileSync(new URL('data/terrain.bin',page));
const h = Float32Array.from(new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2),v=>v/10);
const terrain = {...data.terrain,h};
levelBeitCourt(terrain);
const buildings = data.buildings.filter(b=>['Beit Hall','Imperial College Union'].includes(data.facades?.[b.fs]?.name));

for (const quality of ['low','high']) {
  const world = Object.assign(Object.create(World.prototype), {
    data:{...data,buildings}, quality, terrain, decks:[], platforms:[], nightHooks:[],
    group:new THREE.Group(), drapeMat:new THREE.MeshLambertMaterial(),
    propMat:new THREE.MeshLambertMaterial(), buildingMat:new THREE.MeshLambertMaterial()
  });
  world.buildColliders();
  world.buildBuildings();
  const hall = buildBeit(world,data);
  world.group.add(hall);
  world.group.updateMatrixWorld(true);
  const at = (x,y,z)=>hall.localToWorld(new THREE.Vector3(x,y,z));
  const dir = (x,z)=>new THREE.Vector3(x,0,z).transformDirection(hall.matrixWorld);
  const first = (p,v)=>new THREE.Raycaster(p,v).intersectObject(world.group)[0];
  const glass = hall.getObjectByName('Occupied rooms');

  test(`Union doors, arch and clock project in front of the Union shell (${quality})`,()=>{
    const c=Math.cos(.0966), s=Math.sin(.0966);
    const base=world.surfaceAt(-87.6,-224.81);
    const from=(x,y,z)=>new THREE.Vector3(-87.6+x*c+z*s,base+y,-225.51-x*s+z*c);
    const hit=(x,y)=>first(from(x,y,2.1),new THREE.Vector3(-s,0,-c));
    const depth=(x,y)=>2.1-hit(x,y).distance;
    assert.ok(depth(.23,1.15)>.5);
    assert.ok(depth(0,2.73)>1.6);
    assert.equal(hit(.09,4.132).object,glass);
    assert.ok(depth(.05,4.62)-depth(.09,4.132)>.18);
    assert.ok(depth(.15,6.32)>1.34);
    assert.equal(hit(.25,12).object,glass);
    for (const side of [-1,1]) {
      // The exterior lights in both returns are visible from the terrace.
      const sideView=first(from(2*side,8.2,.643),new THREE.Vector3(-side*c,0,side*s));
      assert.equal(sideView.object,glass);
      assert.ok(sideView.distance<.65);
    }
    const door=from(0,1.5,.45);
    assert.ok(world.solidAt(door.x,door.z,door.y));
  });

  test(`both residential entrances have three walkable steps and two glazed roof floors (${quality})`,()=>{
    for (const wall of [-18.74,21.26]) {
      const side=Math.sign(wall), z=-17.1;
      const start=at(wall-side*1.8,0,z);
      let y=world.heightAt(start.x,start.z);
      for (const offset of [1.55,1.24,.98]) {
        const p=at(wall-side*offset,0,z);
        p.y=world.groundAt(p.x,p.z,y);
        assert.ok(p.y-y>.10 && p.y-y<.22);
        y=p.y;
        const step=first(p.clone().add(new THREE.Vector3(0,1,0)),new THREE.Vector3(0,-1,0));
        assert.ok(Math.abs(step.point.y-y)<.003);
        const player=p.clone();
        world.collide(player,.35);
        assert.ok(player.distanceTo(p)<.001);
      }
      const door=first(at(wall-side*2,1.94,z-.235),dir(side,0));
      assert.equal(door.object,glass);
      assert.ok(door.distance<1.6);
      for (const height of [14.35,17.81]) {
        const upper=first(at(wall-side*2,height,z-.235),dir(side,0));
        assert.equal(upper.object,glass);
        assert.ok(upper.distance-door.distance>.2);
      }
    }
  });

  test(`seven dormers and two taller gables stand proud of the south slope (${quality})`,()=>{
    const south=(x,y)=>first(at(x,y,-12.3),dir(0,1)).distance;
    for(let bay=-4;bay<=4;bay++){
      const x=bay*4.04+.177;
      assert.ok(south(x,16.83)<1.75);
      assert.equal(south(x,18.83)<1.75,Math.abs(bay)===3);
    }
  });
}

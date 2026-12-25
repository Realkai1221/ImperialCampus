import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const imports = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next) { return next(imports[s] ? new URL(imports[s],page).href : s,c); }});
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { ringOf } = await import('../web/src/geom.js');
const { Player,DEFAULT_LOOK } = await import('../web/src/player.js');
const { prepareSkempton,buildSkempton } = await import('../web/src/skempton.js');
const { prepareDalby,buildDecks } = await import('../web/src/dalby.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
const heights = readFileSync(new URL('data/terrain.bin',page));
prepareSkempton(data);
prepareDalby(data);
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, quality:'high', nightHooks:[], platforms:[], addShrubs(){}, hideTrees(){},
  decks:data.decks.map(d=>({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  propMat:new THREE.MeshLambertMaterial({vertexColors:true}), drapeMat:new THREE.MeshLambertMaterial(),
  terrain:{...data.terrain,h:Float32Array.from(
    new Int16Array(heights.buffer,heights.byteOffset,heights.byteLength/2),h=>h/10)},
});
world.buildColliders();
world.buildDecks();
const context = new Proxy({measureText:s=>({width:s.length*53})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document = {createElement:()=>({getContext:()=>context})};
const model = buildSkempton(world,data);
const courtyard = buildDecks(world,data);
delete globalThis.document;
model.updateMatrixWorld(true);
courtyard.updateMatrixWorld(true);
const pos = (u,v,y=1.2) => model.localToWorld(new THREE.Vector3(u,y,v));
const blocked = (u,v) => {
  const p=pos(u,v);
  return world.solidAt(p.x,p.z,p.y);
};
const roofAt = (u,v,y=40) => new THREE.Raycaster(pos(u,v,y),new THREE.Vector3(0,-1,0)).intersectObject(model)[0]?.point.y;

test('the canopy is west of the old map pin and both doorways have clear approaches',()=>{
  const door=data.entrances.find(e=>e.n===model.name);
  const dash=data.dash.find(e=>e.n===model.name);
  assert.ok(door.x>50 && door.x<56 && door.z>17 && door.z<20);
  const target=pos(-19.5,2.5);
  assert.ok(Math.hypot(dash.x-target.x,dash.z-target.z)<.001);
  assert.equal(world.solidAt(dash.x,dash.z,1),false);
  for(const u of [-24,-19.5]) {
    for (let v=8;v>=-3.85;v-=.2) assert.equal(blocked(u,v),false);
    assert.equal(blocked(u,-4.25),true);
    assert.ok(Math.abs(roofAt(u,0)-4.0475)<.01);
  }
  assert.equal(blocked(-21.75,-2.55),true);
  for (const u of [-34,0,21,35]) {
    assert.equal(blocked(u,-2.4),false);
    assert.equal(blocked(u,-3.2),true);
  }
});

test('walkable granite and modelled steps coincide at both banks of doors',()=>{
  for (const u of [-24,-19.5]) {
    let y=world.heightAt(pos(u,.7).x,pos(u,.7).z);
    for(const v of [.45,0,-.48,-2.7]) {
      const p=pos(u,v);
      const next=world.groundAt(p.x,p.z,y);
      assert.ok(next>=y && next-y<.30);
      assert.ok(Math.abs(next-roofAt(u,v,2))<.001);
      y=next;
    }
    assert.ok(Math.abs(y-.08)<.001);
  }
});

test('a pedestrian can walk along the road from Exhibition Road and climb the entrance steps',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  const input={moveX:0,moveY:1,consume:()=>false};
  const local=()=>model.worldToLocal(player.pos.clone());
  // Imperial College Road meets Exhibition Road at (197.6, 19.3).
  const start=pos(122.5,14.2);
  player.place(start.x,start.z,world.heightAt(start.x,start.z));
  for (let i=0;i<3000 && local().x> -19.5;i++) player.update(1/60,input,model.rotation.y+Math.PI/2);
  assert.ok(Math.abs(local().x+19.5)<.15);
  for (let i=0;i<360;i++) player.update(1/60,input,model.rotation.y);
  const end=local();
  assert.ok(end.z > -4.1 && end.z < -3.60);
  assert.ok(Math.abs(end.y-.08)<.001);
});

test('teaching bar, setback, return wing and lab match the scan height bands',()=>{
  assert.ok(Math.abs(roofAt(0,-11)-24)<.25);
  assert.ok(Math.abs(roofAt(0,-3.4)-20.53)<.25);
  assert.ok(Math.abs(roofAt(-30,-38)-20.53)<.25);
  assert.ok(roofAt(8,-32)>9 && roofAt(8,-32)<11);
  assert.ok(roofAt(0,-1.1)<.25);
  assert.equal(roofAt(-28,-1.1)>3,true);
});

test('the Dalby covered way has a physical opening in both sides of the return wing',()=>{
  for (const z of [-31,-29,-27,-24,-23.4]) for (const y of [.15,1.95]) {
    for (const s of [-1,1]) {
      const ray=new THREE.Raycaster(new THREE.Vector3(s===1?32:52,y,z),new THREE.Vector3(s,0,0),0,20);
      assert.equal(ray.intersectObject(model).length,0);
    }
  }
  const lintel=new THREE.Raycaster(new THREE.Vector3(32,3,-29),new THREE.Vector3(1,0,0),0,20);
  assert.ok(lintel.intersectObject(model).length>0);
  for(const z of [-29,-24]) {
    assert.equal(world.solidAt(42,z,1.85),false);
    assert.equal(world.solidAt(42,z,2.5),true);
  }
});

test('the last part of the ramp, the covered way and the plaza form one continuous walk',()=>{
  const path=[[60,-38.42],[51.9,-31.75],[51.6,-29],[43,-29],[34,-28.55],[26.6,-26.6],[20.7,-26.1],[12,-24.85]];
  const player=new Player(world,DEFAULT_LOOK);
  const input={moveX:0,moveY:1,consume:()=>false};
  for (const [[x,z],...segments] of [path,path.toReversed()]) {
    player.place(x,z,world.groundAt(x,z,1));
    for(const [tx,tz] of segments) {
      const distance=()=>Math.hypot(player.pos.x-tx,player.pos.z-tz);
      for(let i=0;i<200 && distance()>.09;i++) {
        const yaw=Math.atan2(player.pos.x-tx,player.pos.z-tz);
        player.update(1/60,input,yaw);
        assert.ok(player.onGround);
        if (i%14===0) {
          const eye=player.pos.clone();
          eye.y+=.16;
          const ray=new THREE.Raycaster(eye,new THREE.Vector3(0,1,0),0,1.95);
          assert.equal(ray.intersectObjects([model,courtyard]).length,0,'headroom at '+eye.toArray());
        }
      }
      assert.ok(distance()<.09,'blocked approaching '+[tx,tz]+' from '+player.pos.toArray());
    }
  }
});

test('paving, timber seats, illuminated signage and tunnel walls follow the mapped route',()=>{
  const board=model.getObjectByName('Queen’s Lawn wayfinding');
  const floor=model.getObjectByName('Stone path from Faculty ramp to Dangoor Plaza');
  assert.ok(board.material.map.isCanvasTexture);
  assert.equal(data.skemptonSeats.length,3);
  for (const [x,z] of [[12.2,-24.9],[26.6,-26.6],[34.7,-29],[42.5,-29],[49.9,-29],[51.6,-29]]) {
    const ray=new THREE.Raycaster(new THREE.Vector3(x,1,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObject(floor)[0];
    assert.ok(hit && Math.abs(hit.point.y-world.heightAt(x,z))<.12);
  }
  for (const direction of [-1,1]) {
    const ray=new THREE.Raycaster(new THREE.Vector3(40,.7,-29),new THREE.Vector3(0,0,direction));
    const hit=ray.intersectObjects([model,courtyard])[0];
    assert.ok(Math.abs(hit.distance-(direction<0?2.23:7.52))<.05);
    if(direction>0) assert.equal(hit.object.name,'Underpass lights and Sherfield glazing');
  }
  world.nightHooks.forEach(fn=>fn(1));
  assert.ok(board.material.emissiveIntensity>.6);
  world.nightHooks.forEach(fn=>fn(0));
});

test('the main building and approach share eleven batches with night lighting',()=>{
  assert.equal(model.children.filter(obj=>obj.isMesh).length,5);
  assert.equal(model.getObjectByName('Skempton covered way and plaza approach').children.length,6);
  model.traverse(mesh=>{
    if(!mesh.isMesh) return;
    for (const a of Object.values(mesh.geometry.attributes)) assert.ok(a.array.every(Number.isFinite));
  });
  const lamps=model.getObjectByName('Lab windows and canopy lights').material;
  assert.equal(lamps.emissiveIntensity,0);
  world.nightHooks.forEach(fn=>fn(1));
  assert.ok(lamps.emissiveIntensity>.5);
});

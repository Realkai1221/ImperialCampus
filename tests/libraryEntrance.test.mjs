import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const page = new URL('../web/index.html',import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({ resolve(s,context,next) {
  return next(aliases[s] ? new URL(aliases[s],page).href : s,context);
} });
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { Player,DEFAULT_LOOK } = await import('../web/src/player.js');
const { ringOf } = await import('../web/src/geom.js');
const { prepareCampus } = await import('../web/src/landmarks.js');
const { buildLawn } = await import('../web/src/lawn.js');

const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain = readFileSync(new URL('data/terrain.bin',page));
const heights = new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
prepareCampus(data);
const c = Math.cos(1.694), s = Math.sin(1.694);
const point = (u,v=-2.56) => [-64.65+u*c+v*s,1.8-u*s+v*c];

function build(quality) {
  const world = Object.assign(Object.create(World.prototype),{
    data, quality, bounds:data.bounds, platforms:[], nightHooks:[],
    decks:data.decks.map(d=>({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
    terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
    group:new THREE.Group(), buildingMat:new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),
    propMat:new THREE.MeshLambertMaterial(), addShrubs(){},
  });
  world.buildColliders();
  world.buildDecks();
  world.buildBuildings();
  const context = new Proxy({measureText:s=>({width:s.length*13})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document = {createElement:()=>({getContext:()=>context})};
  try { world.group.add(buildLawn(world,data)); }
  finally { delete globalThis.document; }
  world.group.updateMatrixWorld(true);
  return world;
}

for (const quality of ['low','high']) {
  const world = build(quality);
  const ground = world.heightAt(...point(0));
  function ray([x,z],[tx,tz],y) {
    const d = new THREE.Vector3(tx-x,0,tz-z);
    return new THREE.Raycaster(new THREE.Vector3(x,ground+y,z),d.clone().normalize(),0,d.length())
      .intersectObject(world.group)[0];
  }
  test(quality+' · library thresholds, glass corners and inner glazing align with the openings',()=>{
    for(const d of [-1,1]) {
      for(const offset of [-.61,0,.61]) {
        assert.equal(ray(point(d*6,-2.56+offset),point(-d*6,-2.56+offset),1.78),undefined);
      }
      for(const offset of [-.72,.72]) {
        const hit = ray(point(d*6,-2.56+offset),point(d*3,-2.56+offset),1.78);
        assert.equal(hit?.object.name,'Library vestibule glass');
        assert.ok(world.solidAt(...point(d*4.21,-2.56+offset),ground+1.78));
      }
      const corner = ray(point(d*4.8,.59),point(d*3.55,-.66),1.83);
      assert.equal(corner?.object.name,'Library vestibule glass');
      assert.ok(world.solidAt(...point(d*4,-.22),ground+1.78));
      assert.equal(ray(point(.8*d),point(.8*d,-6),1.82),undefined);
      assert.ok(world.solidAt(...point(.95*d,-4.56),ground+1.82));
    }
    // A vertical slice through the shaded floor and ceiling should stay
    // covered, even at the short corners where the two routes meet.
    for (const [x,z] of [point(3.7,-.79),point(-3.7,-.79),point(0,-5.65)]) {
      for(const sign of [-1,1]) {
        const origin = new THREE.Vector3(x,ground+1.72,z);
        const hit = new THREE.Raycaster(origin,new THREE.Vector3(0,sign,0)).intersectObject(world.group)[0];
        const expected = ground + (sign>0 ? 3.281 : .124);
        assert.ok(Math.abs(hit.point.y-expected)<.01,'surface mismatch at '+hit.point.toArray());
      }
    }
    const marker = data.entrances.find(e=>e.n==='Abdus Salam Library');
    const sign = ray(point(7),point(3),3.46);
    assert.equal(sign?.object.name,'Library and Sherfield signs');
    assert.ok(Math.hypot(sign.point.x-marker.x,sign.point.z-marker.z)<.18);
    assert.ok(world.solidAt(...point(0),3.1));
    assert.ok(!world.solidAt(...point(0),ground+1.78));
    assert.ok(world.solidAt(...point(1.5,-8),ground+.72));
  });

  test(quality+' · both automatic doors and the west turn to Welcome are walkable in both directions',()=>{
    const player = new Player(world,DEFAULT_LOOK);
    const stops=[point(8),point(4.21),point(0),point(0,-6.1),point(0),point(-4.21),point(-8)];
    player.place(...stops[0],world.surfaceAt(...stops[0]));
    for (const [x,z] of [...stops.slice(1),...stops.reverse().slice(1)]) {
      for(let i=0;i<220;i++){
        const p=player.pos, dx=x-p.x, dz=z-p.z, dist=Math.hypot(dx,dz);
        if(dist<.074) break;
        assert.ok(i<219,'blocked at '+p.toArray());
        player.update(1/60,{moveX:dx/dist,moveY:-dz/dist,consume:()=>false},0);
        assert.ok(player.onGround && !world.solidAt(p.x,p.z,p.y+1.72));
      }
    }
    for (const [x,z] of [point(0),point(0,-6.1),point(2.85),point(-2.85)]) {
      const y=world.groundAt(x,z,ground);
      assert.ok(Math.abs(y-ground-.124)<.005);
      assert.ok(world.sheltered({x,z,y:y+1.7}));
      assert.equal(world.placeAt(x,z,y),'Abdus Salam Library');
    }
    for(const [x,z] of [point(5),point(-5),point(0,.8)])
      assert.ok(!world.libraryEntranceContains(x,z));
  });
}

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); }});
const THREE = await import('three');
const {World} = await import('../web/src/world.js');
const {prepareCampus} = await import('../web/src/landmarks.js');
const {buildLawn} = await import('../web/src/lawn.js');
const {ringOf} = await import('../web/src/geom.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const raw=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2);
prepareCampus(data);
const c=Math.cos(1.694), s=Math.sin(1.694);
const at=(u,v)=>[-64.65+c*u+s*v,1.8-s*u+c*v];

for(const quality of ['low','high']) {
  test(quality+' library planting leaves the footway clear and follows the lawn wall',()=>{
    const planting=[];
    const world=Object.assign(Object.create(World.prototype),{
      data, quality, platforms:[], nightHooks:[], bounds:data.bounds,
      terrain:{...data.terrain,h:Float32Array.from(heights,v=>v/10)},
      group:new THREE.Group(), propMat:new THREE.MeshLambertMaterial(),
      buildingMat:new THREE.MeshLambertMaterial(),
      decks:data.decks.map(d=>({y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
      addShrubs(points){ planting.push(...points); },
    });
    world.buildColliders();
    world.buildDecks();
    const ctx=new Proxy({measureText:t=>({width:t.length*18})},{get:(o,k)=>o[k]??(()=>{})});
    globalThis.document={createElement:()=>({getContext:()=>ctx})};
    let group;
    try { group=buildLawn(world,data); } finally { delete globalThis.document; }
    group.updateMatrixWorld();
    const ray=new THREE.Raycaster();
    for(let u=-8.6;u>-36;u-=.4) {
      const [x,z]=at(u,-2.65);
      const g=world.surfaceAt(x,z);
      const p=new THREE.Vector3(x,g,z);
      world.collide(p,.46);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.001,'path obstructed at '+u);
      for(const [px,,pz,r] of planting)
        assert.ok(Math.hypot(px-x,pz-z)>r+.46,'foliage obstructs the path at '+u);
    }
    for (const u of [-10,-18,-25,-32]) {
      const [x,z]=at(u,-1.4), y=world.surfaceAt(x,z)+.265;
      ray.set(new THREE.Vector3(x,y,z),new THREE.Vector3(s,0,c));
      const hit=ray.intersectObject(group)[0];
      assert.ok(hit.distance>1.49 && hit.distance<1.93,'retaining wall missing at '+u);
      assert.ok(world.solidAt(...at(u,1.1),y));
    }
    for(const u of [-2.985,-.995,.995,2.985]) {
      const [x,z]=at(u,2.78), h=world.surfaceAt(x,z);
      assert.ok(world.solidAt(x,z,h+.47));
      const [a,b]=at(u,1.42);
      assert.ok(!world.solidAt(a,b,h+.47));
      ray.set(new THREE.Vector3(x,h+1.4,z),new THREE.Vector3(0,-1,0));
      const hit=ray.intersectObject(group)[0];
      assert.ok(hit && Math.abs(hit.point.y-h-.552)<.015,'seat height at '+u);
    }
  });
}

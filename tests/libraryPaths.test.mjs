// Keep the library's two aprons, exterior bypass and zebra landing joined.
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next){return next(imports[s]?new URL(imports[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {SURF,FlatBuilder}=await import('../web/src/geom.js');
const {buildPlaza}=await import('../web/src/plaza.js');
const {buildLawn}=await import('../web/src/lawn.js');
const {prepareCampus}=await import('../web/src/landmarks.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {paveLibrary}=await import('../web/src/libraryPaths.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const raw=readFileSync(new URL('data/terrain.bin',page));
const h=Float32Array.from(new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2),x=>x/10);
prepareCampus(data);
const world=Object.assign(Object.create(World.prototype),{
  data,bounds:data.bounds,nightHooks:[],addShrubs(){},quality:'high',terrain:{...data.terrain,h},platforms:[],decks:[],
  buildingMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),
});
world.buildColliders();
const context=new Proxy({measureText:s=>({width:s.length*13})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
let plaza;
try {
  buildLawn(world,data);
  plaza=buildPlaza(world);
} finally {
  delete globalThis.document;
}
plaza.updateMatrixWorld(true);
const flags=plaza.getObjectByName('Sherfield flags and the diagonal granite path');
const steps=plaza.getObjectByName('Three granite steps');
const road=(u,v)=>[Math.cos(.117)*u+Math.sin(.117)*v,42.75-Math.sin(.117)*u+Math.cos(.117)*v];
const cast=(mesh,x,z)=>new THREE.Raycaster(new THREE.Vector3(x,2,z),new THREE.Vector3(0,-1,0)).intersectObject(mesh);

test('both external approaches and the bypass stay paved to the western crossing',()=>{
  const stops=[[-68.9,-8],[-67.85,-4.98],[-67.77,-2.24],[-67.85,-4.98],[-64.33,-4.89],
    [-63.17,1.53],[-62.55,8.48],[-66.34,8.72],[-66.61,6.83],[-66.34,8.72],
    [-65.96,12.04],[-63.2,35.5],road(-61.2,-8.04)];
  for(let j=1;j<stops.length;j++) {
    const [a,b]=stops[j-1],[c,d]=stops[j];
    const n=Math.ceil(Math.hypot(c-a,d-b)/.22);
    for(let i=0;i<=n;i++) {
      const x=a+(c-a)*i/n,z=b+(d-b)*i/n,y=world.heightAt(x,z);
      const hit=cast(flags,x,z)[0];
      assert.ok(hit && hit.point.y>y+.052 && hit.point.y<y+.13,'missing paving at '+[x,z]);
      assert.ok(!world.solidAt(x,z,y+1.6),'blocked at '+[x,z]);
    }
  }
  const player=new Player(world,DEFAULT_LOOK);
  player.place(...stops[0],world.surfaceAt(...stops[0]));
  for(const [x,z] of [...stops.slice(1),...stops.reverse().slice(1)]) {
    const p=player.pos;
    for(let tick=0;Math.hypot(x-p.x,z-p.z)>.075;tick++) {
      assert.ok(tick<550,'blocked near '+p.toArray()+' walking to '+[x,z]);
      player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.x-x,p.z-z));
      assert.ok(player.onGround);
    }
  }
  // Nothing in this batch may overpaint the zebra or the red setts.
  for(const u of [-62.6,-61.2,-59.7]) {
    assert.ok(cast(flags,...road(u,-8.1)).length);
    assert.equal(cast(flags,...road(u,-7.97)).length,0);
  }
});

test('three west treads meet the lawn in front of the bay and stop at the garden wall',()=>{
  for(const s of [-3.262,1.93,7.972,15.12,24.93]) {
    for(const [i,v] of [3.49,3.89,4.59].entries()){
      const x=-64.65-s*Math.cos(1.694)+v*Math.sin(1.694),z=1.8+s*Math.sin(1.694)+v*Math.cos(1.694);
      const hit=cast(steps,x,z)[0];
      if(s>8.45)assert.equal(hit,undefined);
      else {
        assert.ok(Math.abs(hit.point.y-(-.465+i*.14))<.003);
        assert.ok(Math.abs(hit.point.y-world.groundAt(x,z,-.47))<.003);
      }
    }
  }
});

test('library paving and drain grilles share a finite drape on both detail settings',()=>{
  const counts=[];
  for(const quality of ['high','low']) {
    const p=new FlatBuilder((x,z)=>world.heightAt(x,z),1.3);
    paveLibrary({quality},p);
    assert.equal(p.s.length*3,p.p.length);
    assert.equal(p.s.length*2,p.uv.length);
    assert.ok([p.p,p.uv,p.c].every(values=>values.every(Number.isFinite)));
    assert.ok(p.s.includes(SURF.plain) && p.s.includes(SURF.granite));
    counts.push(p.s.length);
  }
  assert.ok(counts[1]<counts[0]);
});

test('the two bollards flank the paving bands without narrowing the zebra approach',()=>{
  const metal=plaza.getObjectByName('Timber seats and path lights');
  for(const u of [-62.77,-59.63]) {
    const [x,z]=road(u,-9.75), ground=world.heightAt(x,z)+.091;
    assert.ok(Math.abs(cast(metal,x,z)[0].point.y-ground-.985)<.01);
    assert.ok(world.solidAt(x,z,ground+.75));
    assert.ok(!world.solidAt(x,z,ground+1.1));
  }
  for(let u=-62.6;u<-59.79;u+=.1) {
    const [x,z]=road(u,-9.75);
    assert.ok(!world.solidAt(x,z,world.heightAt(x,z)+.6));
  }
});

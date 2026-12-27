import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {SURF}=await import('../web/src/geom.js');
const {levelPrincesStreets,preparePrincesStreets,buildPrincesStreets}=await import('../web/src/princesStreets.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const raw=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2);
preparePrincesStreets(data);

function sample(quality) {
  const t={...data.terrain,h:Float32Array.from(heights,v=>v/10)};
  levelPrincesStreets(t);
  const world=Object.assign(Object.create(World.prototype),{
    data,bounds:data.bounds,terrain:t,quality,nightHooks:[],decks:[],platforms:[],
    drapeMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial()
  });
  world.buildColliders();
  const group=buildPrincesStreets(world,data);
  group.updateMatrixWorld(true);
  const flags=group.getObjectByName('Prince’s Gardens · flags, channels and parking');
  return {world,group,flags};
}
const full=sample('high'),low=sample('low');

test('Prince’s Gardens keeps its two street axes while replacing the default pavements once',()=>{
  const north=data.roads.filter(r=>data.names[r.n]==="Prince's Gardens");
  assert.equal(north.filter(r=>!r.s).length,2);
  assert.ok(north.find(r=>r.p[0]===175.6)?.s);
  const sizes=[data.roads.length,data.furniture.length];
  preparePrincesStreets(data);
  assert.deepEqual([data.roads.length,data.furniture.length],sizes);
  const t=full.world.terrain;
  const prior=t.h.slice();
  levelPrincesStreets(t);
  assert.deepEqual(prior,t.h);
  for(let i=0;i<t.h.length;i++) {
    const x=t.x0+(i%t.nx)*t.step,z=t.z0+Math.floor(i/t.nx)*t.step;
    if(x<206 || x>364 || z<-68 || z>-17)assert.ok(Math.abs(t.h[i]-heights[i]/10)<.0001);
  }
});

test('the paving meets the dropped gates on both streets and the two approaches remain walkable',()=>{
  const {world,flags}=full;
  const player=new Player(world,DEFAULT_LOOK);
  for(const [x,z,X,Z] of [[236.5,-37.3,235.83,-43.41],[220,-166.1,220.77,-160.73]]) {
    for(let i=0;i<=10;i++) {
      const a=x+(X-x)*i/10,b=z+(Z-z)*i/10;
      const hits=new THREE.Raycaster(new THREE.Vector3(a,10,b),new THREE.Vector3(0,-1,0)).intersectObject(flags);
      assert.ok(hits.length,'missing paving at '+[a,b]);
      assert.ok(hits[0].point.y-world.heightAt(a,b)<.15);
    }
    player.place(x,z,world.surfaceAt(x,z));
    for(const [a,b] of [[X,Z],[x,z]]) {
      const p=player.pos;
      for(let i=0;Math.hypot(a-p.x,b-p.z)>.08;i++) {
        assert.ok(i<220,'obstruction at '+p.toArray());
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.x-a,p.z-b));
        assert.ok(player.onGround);
      }
    }
  }
});

test('the lamps leave continuous walking lines beside both rows of front doors',()=>{
  const {world}=full;
  const player=new Player(world,DEFAULT_LOOK);
  for(const [from,to] of [[[234,-32.0],[351.1,-47.7]],[[211,-170.4],[348,-190.7]]]) {
    player.place(...from,world.surfaceAt(...from));
    for(const [x,z] of [to,from]) {
      const p=player.pos;
      for(let i=0;Math.hypot(x-p.x,z-p.z)>.088;i++) {
        assert.ok(i<2800,'obstruction near '+p.toArray());
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.x-x,p.z-z));
        assert.ok(player.onGround);
      }
    }
  }
});

test('stone, markings, ironwork and glass fit in three draws in both quality modes',()=>{
  for(const {group,flags,world} of [full,low]) {
    assert.equal(group.children.length,3);
    const surf=flags.geometry.attributes.surf.array;
    for(const id of [SURF.asphalt,SURF.granite,SURF.paint,SURF.stone])assert.ok(surf.includes(id));
    for(const mesh of group.children)for(const attr of Object.values(mesh.geometry.attributes))
      assert.ok(attr.array.every(Number.isFinite));
    const glass=group.getObjectByName('Prince’s Gardens · lantern panes');
    const standards=group.getObjectByName('Prince’s Gardens · cast iron standards');
    assert.equal(standards.count,glass.count);
    assert.ok(glass.count>=15);
    assert.deepEqual(glass.instanceMatrix.array,standards.instanceMatrix.array);
    world.nightHooks[0](0);
    const day=glass.material.emissiveIntensity;
    world.nightHooks[0](1);
    assert.ok(glass.material.emissiveIntensity>day);
  }
  assert.ok(low.flags.geometry.attributes.position.count<full.flags.geometry.attributes.position.count);
});

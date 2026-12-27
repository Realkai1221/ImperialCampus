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
const {preparePrincesSquare,buildPrincesSquare}=await import('../web/src/princesSquare.js');
const {preparePrincesFurniture,buildPrincesFurniture}=await import('../web/src/princesFurniture.js');
const {levelPrincesStreets}=await import('../web/src/princesStreets.js');
const {levelPrincesEast}=await import('../web/src/princesEast.js');

const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const original=data.trees.slice(), fenceCount=data.barriers.length;
preparePrincesFurniture(data);
preparePrincesSquare(data);
const {lines,trees}=data.princesSquare;

function sample(quality) {
  const ground={...data.terrain,h:Float32Array.from(heights,h=>h/10)};
  levelPrincesEast(ground);
  levelPrincesStreets(ground);
  const world=Object.assign(Object.create(World.prototype),{data,quality,nightHooks:[],
    terrain:ground,platforms:[],decks:[],bounds:data.bounds,roadNames:new Map(),
    addHedgePieces(){},drapeMat:new THREE.MeshLambertMaterial(),
    propMat:new THREE.MeshLambertMaterial()});
  world.buildColliders();
  globalThis.document={createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})};
  try {
    const group=buildPrincesSquare(world,data);
    group.add(buildPrincesFurniture(world,data));
    group.updateMatrixWorld(true);
    return {world,group};
  } finally {delete globalThis.document;}
}
const high=sample('high'),low=sample('low');

test('five garden paths replace the default finishes and cut the two fences only once',()=>{
  const initial=structuredClone(data.princesSquare);
  preparePrincesSquare(data);
  assert.deepEqual(initial,data.princesSquare);
  assert.equal(data.roads.filter(r=>r.gardenWalk).length,5);
  assert.equal(data.barriers.length,fenceCount-2);
  assert.equal(data.trees.length,original.length);
  for(let i=2;i<original.length;i+=4)assert.equal(original[i],data.trees[i]);
  assert.ok(trees.length>=50);
  for(const point of [[272,-86],[244.8,-50.3]])assert.equal(high.world.placeAt(...point),'Prince’s Gardens');
});

test('all five centrelines stay clear of the railings, seats and plane trunks on foot',()=>{
  const player=new Player(high.world,DEFAULT_LOOK);
  for(const line of lines) for(const path of [line,[...line].reverse()]) {
    player.place(...path[0],high.world.surfaceAt(...path[0]));
    for(const [x,z] of path.slice(1)){
      const p=player.pos;
      for(let i=0;Math.hypot(p.x-x,p.z-z)>.08;i++){
        assert.ok(i<2200,'obstruction near '+p.toArray());
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.x-x,p.z-z));
        assert.ok(player.onGround);
        if(i%4===0) for(const [u,v] of trees)
          assert.ok(Math.hypot(p.x-u,p.z-v)>1.44,'trunk at '+[u,v]);
      }
    }
  }
});

test('the garden paving stays above the terrain at gates, forks and path bends',()=>{
  for(const {group,world} of [low,high]){
    const mesh=group.getObjectByName('Prince’s Gardens · bound gravel and sett edges');
    const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
    for(const path of lines)for(let i=1;i<path.length;i++) {
      const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/1.2);
      for(let k=0;k<n;k++) {
        const a=x+(u-x)*(k+.5)/n,b=z+(v-z)*(k+.5)/n;
        ray.ray.origin.set(a,12,b);
        const y=world.heightAt(a,b),hit=ray.intersectObject(mesh)[0];
        assert.ok(hit&&hit.point.y>y+.019&&hit.point.y<y+.158,'paving at '+[a,b]);
      }
    }
  }
});

test('leaf cover thins in winter and both quality settings have finite geometry',()=>{
  for(const {group,world} of [low,high]){
    const shade=group.getObjectByName('Prince’s Gardens · filtered daylight');
    world.season='summer';shade.onBeforeRender();
    const green=shade.material.opacity;
    world.season='winter';shade.onBeforeRender();
    assert.ok(shade.material.opacity<green*.3);
    group.traverse(o=>{
      if(!o.isMesh)return;
      for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
    });
  }
});

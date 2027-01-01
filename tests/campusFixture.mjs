// Exercise the full set of campus landmarks against the actual walking model.
// Only the browser canvas and decorative planting are unnecessary in Node.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); }});
const THREE = await import('three');
const {World} = await import('../web/src/world.js');
const {ringOf} = await import('../web/src/geom.js');
const {Player, DEFAULT_LOOK} = await import('../web/src/player.js');
const {prepareCampus, buildLandmarks} = await import('../web/src/landmarks.js');
const {places, readView, guideLanding, landing, streetViewURL} = await import('../web/src/guide.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareCampus(data);
const terrain = readFileSync(new URL('data/terrain.bin',page));
const heights = new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, quality:'high', platforms:[], nightHooks:[],
  decks:data.decks.map(d => ({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  terrain:{...data.terrain,h:Float32Array.from(heights,x=>x/10)},
  group:new THREE.Group(), propMat:new THREE.MeshLambertMaterial(),
  buildingMat:new THREE.MeshLambertMaterial(), drapeMat:new THREE.MeshLambertMaterial(),
  addShrubs(){}, addHedgePieces(){}, hideTrees(){},
});
const {levelConsortRoad}=await import('../web/src/consortRoad.js');
levelConsortRoad(world.terrain);
const {levelQueensGateRoad}=await import('../web/src/queensGateRoad.js');
levelQueensGateRoad(world.terrain);
const {levelWells}=await import('../web/src/callendar.js');
levelWells(world.terrain);
const {levelBeitCourt}=await import('../web/src/beit.js');
levelBeitCourt(world.terrain);
const {levelPrincesEast}=await import('../web/src/princesEast.js');
levelPrincesEast(world.terrain);
const {levelPrincesStreets}=await import('../web/src/princesStreets.js');
levelPrincesStreets(world.terrain);
world.buildColliders();
world.buildDecks();
const context = new Proxy({measureText:s=>({width:s.length*19})},{ get:(o,k)=>o[k]??(()=>{}) });
globalThis.document = {createElement:()=>({getContext:()=>context})};
const campus = buildLandmarks(world,data);
delete globalThis.document;
campus.updateMatrixWorld(true);
const player = new Player(world, DEFAULT_LOOK);
const stand = {moveX:0, moveY:0, consume:()=>false};
const at = id => guideLanding(world,places.find(p=>p.id===id));

// Drive the ordinary player at 60 Hz. A clear line of sight alone misses
// collisions at the elbows of narrow passages and the lips of steps.
export function walkPoints(points,level){
  const [sx,sz]=points[0],forward={...stand,moveY:1};
  player.place(sx,sz,world.surfaceAt(sx,sz,level));
  for(const [x,z] of points.slice(1)){
    const distance=()=>Math.hypot(player.pos.x-x,player.pos.z-z);
    const limit=Math.ceil(distance()/3.4*60)+35;
    for(let i=0;i<limit && distance()>.09;i++){
      player.update(1/60,forward,Math.atan2(player.pos.x-x,player.pos.z-z));
      assert.ok(player.onGround,'lost footing near '+player.pos.toArray());
    }
    assert.ok(distance()<=.09,'blocked towards '+[x,z]+' at '+player.pos.toArray());
  }
}

export {page,THREE,World,ringOf,data,world,campus,player,stand,at,places,readView,guideLanding,landing,streetViewURL};

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(name,context,next){
  return next(imports[name]?new URL(imports[name],page).href:name,context);
}});
const THREE=await import('three');
const { World }=await import('../web/src/world.js');
const { Player, DEFAULT_LOOK }=await import('../web/src/player.js');
const { prepareChemistry, buildChemistry }=await import('../web/src/chemistry.js');
const { prepareWestRoad, buildWestRoad }=await import('../web/src/westRoad.js');
const {buildScience,prepareScience}=await import('../web/src/science.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareChemistry(data);
prepareWestRoad(data);
prepareScience(data);
const bytes=readFileSync(new URL('data/terrain.bin',page));
const world=Object.assign(Object.create(World.prototype),{
  data,bounds:data.bounds,platforms:[],decks:[],quality:'high',nightHooks:[],
  group:new THREE.Group(),addShrubs(){},addHedgePieces(){},buildingMat:new THREE.MeshLambertMaterial(),
  drapeMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),
  terrain:{...data.terrain,h:Float32Array.from(new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),h=>h/10)},
});
world.buildColliders();
// Include the original generated shell to catch the old full-height roof
// peeking through the lower strip of curtain wall beside the entrance.
const buildings=data.buildings;
data.buildings=buildings.filter(b=>data.facades?.[b.fs]?.name.includes('Wolfson'));
world.buildBuildings();
data.buildings=buildings;
const chem=buildChemistry(world,data);
const context=new Proxy({},{get:()=>()=>({width:220})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const road=buildWestRoad(world);
world.group.add(buildScience(world,data));
delete globalThis.document;
world.group.add(chem,road);
world.group.updateMatrixWorld(true);

const pos=(u,v,y)=>chem.localToWorld(new THREE.Vector3(u,y,v));
const first=(p,dir)=>new THREE.Raycaster(p,dir).intersectObject(world.group,true)[0];
const forward=pos(0,1,0).sub(pos(0,0,0)).normalize();
const down=new THREE.Vector3(0,-1,0);

test('one eleven-step link serves both Sir Ernst Chain and Chemistry',()=>{
  const west='Sir Ernst Chain Building - Wolfson Laboratories';
  const target=data.dash.find(e=>e.n===west);
  const player=new Player(world,DEFAULT_LOOK);
  const input={moveX:0,moveY:1,consume:()=>false};
  for(const [name,u] of [[west,-60.43],['Chemistry Building',-58.29]]){
    const e=data.entrances.find(e=>e.n===name);
    const expected=pos(u,-.36,0);
    assert.ok(Math.hypot(e.x-expected.x,e.z-expected.z)<.01,name);
    if(name===west) {
      const q=pos(u,-7.23,0);
      assert.ok(Math.hypot(target.x-q.x,target.z-q.z)<.01);
    }
    const p=pos(u,-12,0);
    player.place(p.x,p.z,world.heightAt(p.x,p.z));
    for(const door of world.nearbyDoors)door(player.pos,3);
    world.group.updateMatrixWorld(true);
    const hit=first(pos(u,-6,2.68),forward);
    assert.ok(Math.abs(hit.distance-5.61)<.063,'no obstruction ahead of doors');
    let steps=0;
    for(let i=0;i<225;i++){
      const y=player.pos.y;
      for(const door of world.nearbyDoors)door(player.pos,1/60);
      player.update(1/60,input,chem.rotation.y+Math.PI);
      if(player.pos.y-y>.1) steps++;
      assert.ok(player.onGround);
    }
    const end=chem.worldToLocal(player.pos.clone());
    assert.equal(steps,11);
    assert.ok(Math.abs(end.x-u)<.01 && end.z>.16,name+' at '+end.z);
    assert.ok(Math.abs(end.y-1.63)<.06);
    world.group.updateMatrixWorld(true);
    assert.ok(first(pos(u,-6,2.68),forward).distance>6.82,'doors clear the route');
  }
});

test('the former Wolfson doors are continuous stone below the curtain wall',()=>{
  const glass=road.getObjectByName('Wolfson · library reflection');
  for(const u of [-102.9,-86,-72,-66.31,-65.13,-63.44]) {
    const plinth=first(pos(u,-8,1.47),forward);
    const window=first(pos(u,-8,3.39),forward);
    assert.equal(plinth.object.name,'Timber, mullions and railings');
    assert.ok(Math.abs(plinth.distance-2.54)<.04);
    assert.equal(window.object,glass);
    const expected=u<-70?2.62:2.82;
    assert.ok(Math.abs(window.distance-expected)<.03);
  }
  const shade={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <emissivemap_fragment>'};
  glass.material.onBeforeCompile(shade);
  assert.ok(shade.uniforms.uNight && shade.uniforms.uSkyHorizon);
  assert.ok(glass.geometry.attributes.position.array.every(Number.isFinite));
});

test('Wolfson drops one storey at the chemistry link, retaining its recessed roof behind',()=>{
  const roof=(u,v)=>first(pos(u,v,40),down).point.y;
  for(const u of [-103,-89,-72]) assert.ok(Math.abs(roof(u,-3)-26)<.16);
  for(const u of [-67,-65,-64]) {
    assert.ok(Math.abs(roof(u,-3)-22.3)<.46);
    assert.ok(Math.abs(roof(u,2.3)-26)<.44);
  }
});

test('the west return has a stair window, vent and a clear approach around the corner',()=>{
  const facingEast=pos(1,0,0).sub(pos(0,0,0)).normalize();
  const vent=first(pos(-111,-2.385,1.045),facingEast);
  assert.ok(Math.abs(vent.distance-2.815)<.055);
  const grille=pos(-108.101,-2.38,1.061);
  assert.ok(world.solidAt(grille.x,grille.z,grille.y));
  for(let i=0;i<4;i++){
    const pane=first(pos(-111,.12,2.466+i),facingEast);
    assert.ok(Math.abs(pane.distance-2.988)<.04);
  }
  for(let u=-111;u<=-62;u+=.2){
    const p=pos(u,-7.992,1);
    assert.equal(world.solidAt(p.x,p.z,p.y),false);
  }
});

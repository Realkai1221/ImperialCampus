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
const { prepareJamaica, buildJamaica }=await import('../web/src/jamaica.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const bytes=readFileSync(new URL('data/terrain.bin',page));
prepareJamaica(data);
const world=Object.assign(Object.create(World.prototype),{
  data,bounds:data.bounds,platforms:[],decks:[],quality:'low',nightHooks:[],
  group:new THREE.Group(),buildingMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),
  terrain:{...data.terrain,h:Float32Array.from(new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),h=>h/10)},
});
world.buildColliders();
const buildings=data.buildings;
data.buildings=buildings.filter(b=>b.r[0][0]===122.9&&b.r[0][1]===-195.9);
assert.equal(data.buildings.length,1);
world.buildBuildings();
data.buildings=buildings;
const house=buildJamaica(world,data);
world.group.add(house);
world.group.updateMatrixWorld(true);
const pos=(x,y,z)=>house.localToWorld(new THREE.Vector3(x,y,z));
const down=new THREE.Vector3(0,-1,0);
function roof(x,z){
  const hit=new THREE.Raycaster(pos(x,30,z),down).intersectObject(world.group,true)[0];
  return hit.point.y-house.position.y;
}

test('the double gable, chimneys and glazed wing replace one uniform roof',()=>{
  for(const sign of [-1,1]) {
    assert.ok(roof(7.26*sign,-1)>18);
    assert.ok(roof(4.8*sign,-5.32)>21);
  }
  assert.ok(roof(0,-1.1)<15.5);
  const wing=roof(-15.78,-4.24);
  assert.ok(wing>5&&wing<6.3);
  assert.ok(roof(11.8,-6.1)>14);
});

test('the player can walk up the staircase from the east and reach the left portal',()=>{
  const p=new Player(world,DEFAULT_LOOK);
  const start=pos(2.62,0,1.62);
  p.place(start.x,start.z,world.heightAt(start.x,start.z));
  let rises=0;
  const walk=(x,y)=>p.update(1/60,{moveX:x,moveY:y,consume:()=>false},house.rotation.y);
  for(let i=0;i<84;i++){
    const y=p.pos.y;
    walk(-1,0);
    if(p.pos.y>y+.13)rises++;
    assert.ok(p.onGround);
  }
  for(let i=0;i<45;i++)walk(0,1);
  const end=house.worldToLocal(p.pos.clone());
  assert.equal(rises,9);
  assert.ok(Math.abs(end.y-1.71)<.01);
  assert.ok(Math.abs(end.x+1.78)<.16&&end.z>.25&&end.z<.5);
});

test('railings keep the pavement clear from the extension to the corner',()=>{
  for(let x=-20;x<14;x+=.25){
    const p=pos(x,1,3.32);
    assert.ok(!world.solidAt(p.x,p.z,p.y));
  }
  assert.ok(house.children.length<=5);
  let triangles=0;
  for(const m of house.children){
    const n=m.geometry.index?.count??m.geometry.attributes.position.count;
    triangles+=(m.isInstancedMesh?m.count:1)*n/3;
  }
  assert.ok(triangles<35000,triangles);
});

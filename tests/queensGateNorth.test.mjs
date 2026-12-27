import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {buildHuxleyLink}=await import('../web/src/huxleyLink.js');
const {prepareQueensGateNorth,buildQueensGateNorth}=await import('../web/src/queensGateNorth.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
prepareQueensGateNorth(data);

function scene(quality){
  const world=Object.assign(Object.create(World.prototype),{
    data,quality,bounds:data.bounds,platforms:[],nightHooks:[],decks:[],
    terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
    group:new THREE.Group(),propMat:new THREE.MeshLambertMaterial(),buildingMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const model=buildQueensGateNorth(world,data);
  model.updateMatrixWorld(true);
  const local=(x,y,z)=>model.localToWorld(new THREE.Vector3(x,y,z));
  const ray=(x,y,z,distance)=>new THREE.Raycaster(local(x,y,z),
    local(x,y,z-1).sub(local(x,y,z)).normalize(),0,distance).intersectObject(model,true);
  return {world,model,local,ray};
}

for(const quality of ['low','high']){
  const {world,model,local,ray}=scene(quality);
  test(quality+' Queen’s Gate has a blank end wall at Blackett and a setback glazed spine behind the cycle store',()=>{
    const glass=model.getObjectByName('Queen’s Gate · court and basement windows');
    for(const y of [1.9,5.6,11.8,18.2,22.1]){
      const wall=ray(-83,y,3,8)[0];
      assert.ok(wall && wall.distance<4.6 && wall.distance>4.15);
      assert.notEqual(wall.object,glass);
    }
    for(let row=0;row<9;row++){
      const lab=ray(-60.098,4.848+row*3.71,-19,8).find(h=>h.object===glass);
      assert.ok(lab && Math.abs(lab.distance-4.93)<.05);
    }
    const gate=local(-51.35,2,-1.915);
    assert.ok(world.solidAt(gate.x,gate.z,gate.y));
    assert.ok(!data.barriers.some(b=>b.p[0]===-187.1&&b.p[1]===-117.6));
    assert.ok(model.getObjectByName('Blackett · cycle wheels').count>30);
  });

  test(quality+' Huxley retains the recessed door and both runs of basement windows',()=>{
    const glass=model.getObjectByName('Queen’s Gate · court and basement windows');
    assert.equal(ray(.59,2.31,4,6).length,0);
    for(const u of [-41.425,6.561]){
      assert.ok(ray(u,2.55,3,4).some(h=>h.object===glass));
      assert.ok(ray(u,4.56,3,4).some(h=>h.object.name==='Blackett end and Huxley plinth'));
    }
    for(const {geometry,instanceMatrix} of model.children){
      assert.ok(geometry.attributes.position.array.every(Number.isFinite));
      if(instanceMatrix)assert.ok(instanceMatrix.array.every(Number.isFinite));
    }
    assert.ok(model.children.length<=4);
    const day=glass.material.emissiveIntensity;
    world.nightHooks.forEach(f=>f(1));
    assert.ok(glass.material.emissiveIntensity>day);
  });
}

test('Queen’s Gate pavement and the path into Huxley stay open after adding the new plinths',()=>{
  const {world}=scene('high');
  const context=new Proxy({measureText:t=>({width:t.length*29})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try {buildHuxleyLink(world,4.07);}finally{delete globalThis.document;}
  const player=new Player(world,DEFAULT_LOOK);
  const pavement=[[-194.6,-139.3],[-188.3,-93.4],[-182.96,-41.65],[-181.7,-32.2],[-179.98,-17.3]];
  const entry=[pavement[2],[-180.3534,-43.3123],[-178.9972,-43.4091],[-178.2171,-41.8027],[-176.7641,-41.9486],[-174.7291,-42.1966]];
  for(const path of [pavement,entry])for(const route of [path,[...path].reverse()]){
    const [x,z]=route[0];
    player.place(x,z,world.groundAt(x,z,1.05));
    for(const [a,b] of route.slice(1)){
      const dist=()=>Math.hypot(a-player.pos.x,b-player.pos.z);
      const limit=Math.ceil(dist()*22)+40;
      for(let i=0;i<limit && dist()>.065;i++){
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(player.pos.x-a,player.pos.z-b));
        assert.ok(player.onGround,'lost contact at '+player.pos.toArray());
      }
      assert.ok(dist()<=.065,'blocked at '+player.pos.toArray());
    }
  }
});

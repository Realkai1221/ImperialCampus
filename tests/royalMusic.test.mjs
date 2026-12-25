import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const page = new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(imports[s]?new URL(imports[s],page).href:s,c);}});
const THREE=await import('three');
const { World }=await import('../web/src/world.js');
const { Player,DEFAULT_LOOK }=await import('../web/src/player.js');
const { prepareRoyalMusic,buildRoyalMusic }=await import('../web/src/royalMusic.js');
const { levelConsortRoad }=await import('../web/src/consortRoad.js');

const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareRoyalMusic(data);
const raw=readFileSync(new URL('data/terrain.bin',page));
const terrain={...data.terrain,h:Float32Array.from(
  new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2),h=>h/10)};
levelConsortRoad(terrain);

function street(quality) {
  const world=Object.assign(Object.create(World.prototype),{
    data,quality,terrain,bounds:data.bounds,platforms:[],decks:[],nightHooks:[],
    group:new THREE.Group(),propMat:new THREE.MeshLambertMaterial(),buildingMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const texts=[];
  const context={fillRect(){},fillText(t){texts.push(t);}};
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try {
    const group=buildRoyalMusic(world,data);
    group.updateMatrixWorld(true);
    const [college,court]=group.children;
    const at=(u,v)=>college.localToWorld(new THREE.Vector3(u,0,v));
    return {world,group,college,court,at,texts};
  } finally {
    delete globalThis.document;
  }
}

const {world,group,college,court,at,texts}=street('high');

test('the mapped stair foot and door align with the Royal College of Music entrance',()=>{
  assert.ok(texts.some(t=>t.replaceAll(' ','')==='ROYALCOLLEGEOFMUSIC'));
  const door=at(0,0),foot=at(0,4.6);
  assert.ok(door.distanceTo(new THREE.Vector3(-18.3,0,-155.1))<.01);
  assert.ok(foot.distanceTo(new THREE.Vector3(-18.9,0,-159.6))<.11);
  const p=new Player(world,DEFAULT_LOOK),start=at(0,5.739);
  p.place(start.x,start.z,world.surfaceAt(start.x,start.z));
  let distance=0, steps=0;
  for(let i=0;i<180;i++){
    distance=Math.hypot(p.pos.x-door.x,p.pos.z-door.z);
    if(distance<1.16)break;
    const before=p.pos.y;
    p.update(1/60,{moveX:0,moveY:1,consume:()=>false},college.rotation.y);
    const dh=p.pos.y-before;
    if(dh>.09)steps++;
    assert.ok(p.onGround && Math.abs(dh)<.18,'uneven surface at '+p.pos.toArray());
  }
  assert.ok(distance<1.17,'stopped at '+p.pos.toArray());
  assert.equal(steps,10);
});

test('the stone steps have physical tops and the canopy clears the landing',()=>{
  const down=new THREE.Vector3(0,-1,0);
  for(let j=0;j<10;j++){
    const p=at(0,1.549+(j-.5)*.343);
    const h=world.groundAt(p.x,p.z,7);
    p.y=7;
    const hit=new THREE.Raycaster(p,down).intersectObject(college,true)[0];
    assert.ok(Math.abs(hit.point.y-h)<.01);
  }
  assert.ok(college.getObjectByName('Royal College of Music canopy').position.y>8.2);
});

test('the clock follows the simulator and evening lights reach both elevations',()=>{
  world.musicClock(195);
  const hands=college.children.filter(c=>c.isGroup);
  assert.equal(hands.length,2);
  assert.ok(Math.abs(hands[0].rotation.z+195*Math.PI/360)<.0001);
  assert.ok(Math.abs(hands[1].rotation.z+195*Math.PI/30)<.0001);
  world.nightHooks.forEach(h=>h(.89));
  for(const model of [college,court]){
    assert.ok(model.getObjectByName('Glazing').material.emissiveIntensity>.43);
    const extent=new THREE.Box3().setFromObject(model);
    assert.ok(extent.max.y>35 && extent.max.y<41);
  }
});

test('both detailed frontages leave the Prince Consort Road pavements open on Low and High',()=>{
  for(const scene of [{group,world},street('low')]){
    let triangles=0;
    scene.group.traverse(m=>{
      if(!m.geometry)return;
      const g=m.geometry;
      triangles+=(g.index?.count??g.attributes.position.count)*(m.count??1)/3;
      if(m.isInstancedMesh) m.computeBoundingSphere();
      else g.computeBoundingSphere();
      assert.ok(Number.isFinite((m.boundingSphere??g.boundingSphere).radius));
    });
    assert.ok(triangles<(scene.world.quality==='low'?85000:120000),'triangles '+triangles);
    for(const [model,left,right,v] of [[college,-25,25,5.67],[court,-39,39,5.67]]) {
      for(let u=left;u<right;u+=.46) {
        const p=model.localToWorld(new THREE.Vector3(u,0,v));
        const y=scene.world.heightAt(p.x,p.z);
        assert.ok(!scene.world.solidAt(p.x,p.z,y+.7),'blocked pavement at '+p.toArray());
      }
    }
  }
});

test('the old roof volumes stay behind the restored street elevations',()=>{
  const facade=Object.assign(Object.create(World.prototype),{
    data:{...data,buildings:data.buildings.filter(b=>b.walkwayShell)},
    terrain,buildingMat:world.buildingMat,group:new THREE.Group()
  });
  facade.buildBuildings();
  facade.group.updateMatrixWorld(true);
  for(const [model,w,v] of [[college,17,0],[court,37,-.46]]){
    const normal=new THREE.Vector3(0,0,-1).applyQuaternion(model.quaternion);
    for(let x=-w;x<=w;x+=1.24) for(const y of [7.5,15.5,20.3]){
      const start=model.localToWorld(new THREE.Vector3(x,y,v+2.5));
      const hits=new THREE.Raycaster(start,normal,0,2.55).intersectObject(facade.group,true);
      assert.equal(hits.length,0,'generated wall at '+start.toArray());
    }
  }
});

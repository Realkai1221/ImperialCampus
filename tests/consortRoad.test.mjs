import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(imports[s]?new URL(imports[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {SURF,FlatBuilder}=await import('../web/src/geom.js');
const {prepareConsortRoad,levelConsortRoad,buildConsortRoad}=await import('../web/src/consortRoad.js');
const {buildStreets}=await import('../web/src/streets.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const bytes=readFileSync(new URL('data/terrain.bin',page));
const terrain={...data.terrain,h:Float32Array.from(
  new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2),h=>h/10)};
const before=terrain.h.slice();
prepareConsortRoad(data);
levelConsortRoad(terrain);
function scene(quality){
  const world=Object.assign(Object.create(World.prototype),{
    data,terrain,quality,bounds:data.bounds,nightHooks:[],decks:[],platforms:[],
    propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
    addShrubs(balls){this.planting=balls;},
    skipFarShadow(){},lampHeadMat:new THREE.MeshLambertMaterial(),group:new THREE.Group(),
  });
  world.buildColliders();
  const labels=[];
  const context=new Proxy({fillText(s){labels.push(s);}},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try{
    const street=buildConsortRoad(world,data);
    street.updateMatrixWorld(true);
    return {world,street,labels};
  } finally {
    delete globalThis.document;
  }
}
const {world,street,labels}=scene('high');
const {consortRoute}=await import('../web/src/walk.js');
const route=consortRoute.map(([x,z])=>[x,z]);

test('the pavement remains at street level as it passes the sunken area in front of the college of music',()=>{
  for(let i=0;i<before.length;i++){
    if(before[i]===terrain.h[i])continue;
    const x=terrain.x0+(i%terrain.nx)*terrain.step;
    const z=terrain.z0+Math.floor(i/terrain.nx)*terrain.step;
    assert.ok(x>=-110&&x<=40&&z<-142&&z>=-177);
    assert.ok(terrain.h[i]>before[i]);
  }
  const kioskHeights=[-1,0,1].map(d=>world.heightAt(16.7,-158.9+d));
  assert.ok(Math.max(...kioskHeights)-Math.min(...kioskHeights)<.13);
  const heights=[];
  for(let x=-19;x<31;x+=.3)heights.push(world.heightAt(x,-160.52-.121*x));
  assert.ok(Math.max(...heights)-Math.min(...heights)<.57);
  assert.ok(Math.min(...heights)>3.72);
});

test('both pavements and the crossing at the South Steps stay clear of poles, bins and shelters',()=>{
  for(const [x,h,r] of [[-94.6,7,2.4],[-141,8,2.3]]) {
    const i=data.trees.findIndex((v,i)=>i%4===0&&Math.abs(v-x)<.01);
    assert.ok(i>=0);
    assert.deepEqual(data.trees.slice(i+2,i+4),[h,r]);
  }
  assert.ok(data.furniture.some((k,i)=>i%4===0&&data.furnitureKinds[k]==='lampR'&&Math.abs(data.furniture[i+1]+69)<.01));
  const player=new Player(world,DEFAULT_LOOK);
  const objects=new THREE.Group();
  objects.add(street);
  const streets=buildStreets(world,new FlatBuilder());
  objects.add(...streets.meshes);
  world.buildFurniture();
  objects.add(world.group);
  objects.updateMatrixWorld(true);
  for(const path of [route,[...route].reverse()]){
    player.place(...path[0],world.surfaceAt(...path[0]));
    for(const [x,z] of path.slice(1)){
      const dist=()=>Math.hypot(player.pos.x-x,player.pos.z-z);
      const limit=Math.ceil(dist()*21+20);
      for(let i=0;i<limit && dist()>.09;i++){
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(player.pos.x-x,player.pos.z-z));
        assert.ok(player.onGround,'step at '+player.pos.toArray());
      }
      assert.ok(dist()<=.09,'blocked near '+player.pos.toArray());
    }
    const points=path.map(([x,z])=>new THREE.Vector3(x,world.heightAt(x,z)+1.27,z));
    for(let i=1;i<points.length;i++){
      const a=points[i-1],delta=points[i].clone().sub(a),len=delta.length();
      const hit=new THREE.Raycaster(a,delta.normalize(),0,len).intersectObject(objects,true)[0];
      assert.equal(hit,undefined,'obstruction near '+hit?.point.toArray());
    }
  }
});

test('the two bus stops differ and the RZ shelter lights up at night',()=>{
  const solid=(x,z)=>world.solidAt(x,z,world.heightAt(x,z)+1.4);
  assert.ok(solid(-90.7,-164.35));
  assert.ok(!solid(-138,-158.49));
  for(const str of ['RZ','RW','PRINCE CONSORT ROAD','ZONE','20','360','LOOK RIGHT →','← LOOK LEFT'])assert.ok(labels.includes(str));
  const lamp=street.getObjectByName('Prince Consort Road · shelter light');
  assert.equal(lamp.material.emissiveIntensity,0);
  world.nightHooks.forEach(f=>f(1));
  assert.ok(lamp.material.emissiveIntensity>1);
});

test('the markings sit above asphalt and the two walking sections use paving at both quality levels',()=>{
  const low=scene('low');
  const name='Prince Consort Road · paving, crossings and bays';
  assert.ok(low.street.getObjectByName(name).geometry.attributes.position.count<street.getObjectByName(name).geometry.attributes.position.count);
  for(const group of [street,low.street]){
    assert.ok(group.children.length<=6);
    for(const mesh of group.children){
      for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    }
    const surface=group.getObjectByName(name);
    const types=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,13,z),new THREE.Vector3(0,-1,0))
      .intersectObject(surface,false).map(h=>surface.geometry.attributes.surf.getX(h.face.a));
    assert.ok(types(82,-170.6).includes(SURF.paving));
    assert.ok(types(-81.55,-167.37).includes(SURF.paving));
    assert.ok(types(-13.4,-166.23).includes(SURF.paint));
    assert.ok(types(95,-179).includes(SURF.asphalt));
    // At the same offset from the centreline, parking cuts into the
    // pavement either side of Mines but stops before the front steps.
    const surfaceAt=(u,v)=>types(u+.121*v,-167.6-(u+.9)*14.1/115+.99265*v);
    for(const u of [55,106])assert.ok(surfaceAt(u,5).includes(SURF.asphalt));
    assert.ok(surfaceAt(82,5).includes(SURF.paving));
  }
});


test('the planted verges and two banners flank the South Steps without blocking them',()=>{
  assert.ok(labels.includes('ROYAL ALBERT HALL'));
  assert.ok(world.planting.length>0);
  const hall=world.data.landmarks.albertHall;
  for(const [x,y,z,r] of world.planting){
    const u=(x-hall.x)*Math.cos(.119)-(z-hall.z)*Math.sin(.119);
    assert.ok(Math.abs(u+.48)>5.6);
    assert.ok(y>=world.heightAt(x,z) && r>0);
  }
  const ray=new THREE.Raycaster(new THREE.Vector3(-21.65,5.5,-177),new THREE.Vector3(-.118,0,-.993).normalize(),0,8);
  assert.equal(ray.intersectObject(street,true).length,0);
});

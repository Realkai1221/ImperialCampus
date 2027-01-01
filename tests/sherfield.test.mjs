import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {prepareCampus}=await import('../web/src/landmarks.js');
const {campusEntrances}=await import('../web/src/campus.js');
const {ringOf}=await import('../web/src/geom.js');
const {buildDecks,WALKWAY_ROUTE}=await import('../web/src/dalby.js');
const {buildStudyRooms}=await import('../web/src/studyRooms.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
prepareCampus(data);
const world=Object.assign(Object.create(World.prototype),{
  data,quality:'high',bounds:data.bounds,platforms:[],nightHooks:[],
  decks:data.decks.map(d=>({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
  group:new THREE.Group(),buildingMat:new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),
  propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  hideTrees(){},addShrubs(){},addHedgePieces(){},
});
world.buildColliders();
world.buildDecks();
world.buildBuildings();
const text=new Set();
const ctx=new Proxy({measureText:t=>({width:t.length*32}),fillText:t=>text.add(t)},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
world.group.add(campusEntrances(world,data),buildDecks(world,data));
delete globalThis.document;
// The working lift doors and the north return of each lobby now
// belong to the same floor meshes as the rooms beyond them.
world.group.add(buildStudyRooms(world,data));
world.group.updateMatrixWorld(true);
const route=[[55,-60.49],...WALKWAY_ROUTE.slice(0,7)];
const court=world.decks.find(d=>d.n==='Dalby Court').y,Y=court-.22;
const at=(u,v=0)=>[43.5+(-165.55*u-18.95*v)/Math.hypot(165.55,18.95),-57.7+(18.95*u-165.55*v)/Math.hypot(165.55,18.95)];

test('the actual player can walk to Huxley level 3 and back to Dalby Court without a step',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  for (const path of [route,[...route].reverse()]) {
    player.place(...path[0],court);
    let bottom=court;
    for (const [tx,tz] of path.slice(1)) {
      for(let n=0;n<=1300;n++) {
        const dx=tx-player.pos.x,dz=tz-player.pos.z,d=Math.hypot(dx,dz);
        if(d<.061) break;
        assert.ok(n<1300,`stopped at ${player.pos.toArray()} going to ${tx},${tz}`);
        const lastY=player.pos.y;
        player.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
        assert.equal(player.onGround,true);
        assert.ok(Math.abs(player.pos.y-lastY)<.013,`discontinuity at ${player.pos.toArray()}`);
        bottom=Math.min(bottom,player.pos.y);
      }
    }
    assert.equal(bottom,3.85);
    assert.equal(player.pos.y,court);
  }
});

test('the whole route is open at body and eye level including generated building walls',()=>{
  const v=new THREE.Vector3();
  for(let i=1;i<route.length;i++) {
    const [x,z]=route[i-1], [tx,tz]=route[i],dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz);
    const dir=new THREE.Vector3(dx/L,0,dz/L);
    for (const [h,offset] of [[.51,0],[1.72,0],[1.72,-.39],[1.72,.39]]) {
      const eye=v.set(x-dir.z*offset,Y+h,z+dir.x*offset);
      const hit=new THREE.Raycaster(eye,dir,0,L).intersectObject(world.group)[0];
      assert.ok(!hit,`mesh ${hit?.object.name} at ${hit?.point.toArray()}`);
    }
    for(let u=0;u<L;u+=.25) {
      const px=x+u*dir.x,pz=z+u*dir.z;
      assert.ok(!world.solidAt(px,pz,Y+1.72),`head at ${px},${pz}`);
      if(i>1) assert.equal(world.sheltered({x:px,z:pz,y:Y+1.72}),true);
    }
  }
});

test('the deck and its shelter are distinct from the service road underneath',()=>{
  const [x,z]=at(176,1.15),lower=world.heightAt(x,z);
  assert.ok(lower<Y-3);
  assert.equal(world.groundAt(x,z,lower),lower);
  assert.ok(Math.abs(world.groundAt(x,z,Y)-3.9594)<.001);
  assert.equal(world.sheltered({x,z,y:lower+1.7}),false);
  for(const t of ['William Penney Laboratory','UNION SHOP','Senior Common Room','ACE Extension','Data Science Institute','shop','extra']) {
    assert.ok([...text].some(s=>s.toLowerCase()===t.toLowerCase()),t);
  }
  const bridge=world.group.getObjectByName('Walkway windows');
  assert.ok(bridge.material.transparent && bridge.material.opacity<.5);
});

test('railings, recessed labs and the narrower open gallery leave clear pedestrian widths',()=>{
  for(const [start,end,width]of [[at(16),at(131),1.74],[at(132.21,.85),at(166.5,.85),.985],[at(166.78,1.15),at(188.9,1.15),1]]) {
  const [x,z]=start, [tx,tz]=end,d=Math.hypot(tx-x,tz-z);
  const dir=new THREE.Vector3((tx-x)/d,0,(tz-z)/d), obstacles=[];
  for(const offset of [-width,-.25,.25,width]) {
    for(const h of [.25,.48,.98,1.22,1.72]) {
      const origin=new THREE.Vector3(x-dir.z*offset,Y+h,z+dir.x*offset);
      const hit=new THREE.Raycaster(origin,dir,0,d).intersectObject(world.group)[0];
      if(hit) obstacles.push([hit.object.name,hit.point.toArray()]);
    }
  }
  assert.deepEqual(obstacles,[]);
  }
});

const lobbies=[
  {side:'East',door:[-5.505,-49.232],outer:1.22,inner:1.34},
  {side:'West',door:[-78.389,-40.889],outer:1.54,inner:1.54},
];
for(const {side,door:[x,z],outer,inner} of lobbies) {
  const toward=new THREE.Vector3(18.95,0,165.55).normalize();
  const pos=(d,offset=0,h=0)=>new THREE.Vector3(
    x+d*toward.x-offset*toward.z,Y+h,z+d*toward.z+offset*toward.x);

  test(side+' Sherfield entrance, both pairs of doors and the lift lobby are walkable in both directions',()=>{
    assert.ok(text.has('Sherfield Building ('+side+')'));
    assert.ok(text.has(side+' lifts   ↑'));
    const player=new Player(world,DEFAULT_LOOK), start=pos(-3.86);
    player.place(start.x,start.z,Y);
    for(const d of [1.44,8.99,-3.86]) {
      const end=pos(d);
      for(let i=0;i<=300;i++) {
        const delta=end.clone().sub(player.pos);
        if(delta.length()<.061) break;
        assert.ok(i<300,'stopped at '+player.pos.toArray());
        delta.normalize();
        player.update(1/60,{moveX:delta.x,moveY:-delta.z,consume:()=>false},0);
        assert.equal(player.onGround,true);
        assert.equal(player.pos.y,Y);
        assert.equal(world.sheltered(player.pos.clone().setY(Y+1.72)),true);
      }
      assert.equal(world.inSherfieldLobby(player.pos.x,player.pos.z),d>0);
      assert.equal(world.placeAt(player.pos.x,player.pos.z,Y),d>0?'Sherfield Building':'Sherfield Walkway');
    }
    for(const [d,width] of [[0,outer],[3.6,inner]]) {
      for(const s of [-1,1]) {
        const clear=pos(d,s*(width/2-.02)), jamb=pos(d,s*(width/2+.06));
        assert.equal(world.solidAt(clear.x,clear.z,Y+1.6),false);
        assert.equal(world.solidAt(jamb.x,jamb.z,Y+1.6),true);
        assert.equal(world.solidAt(clear.x,clear.z,Y-1),true);
      }
    }
    // Continuing forward must stop at the lift, without teleporting back
    // through the exported building footprint or falling off the slab.
    const lobby=pos(8.75);
    player.place(lobby.x,lobby.z,Y);
    for(let i=0;i<60;i++) player.update(1/60,{moveX:toward.x,moveY:-toward.z,consume:()=>false},0);
    assert.ok(player.pos.distanceTo(pos(9.28))<.075,player.pos.toArray().join(','));
  });

  test(side+' doorway does not catch a player following the southern edge of the Walkway',()=>{
    const player=new Player(world,DEFAULT_LOOK), start=pos(-1.297,-1.8);
    player.place(start.x,start.z,Y);
    for(let i=0;i<72;i++) player.update(1/60,{moveX:-toward.z,moveY:-toward.x,consume:()=>false},0);
    assert.ok(player.pos.distanceTo(pos(-1.297,1.95))<.1,player.pos.toArray().join(','));
  });

  test(side+' entrance has clear sightlines through the complete generated building and level 2 shell',()=>{
    for(const offset of [-.44,0,.44]) for(const h of [.21,1.02,1.72,2]) {
      const origin=pos(-3.87,offset,h);
      const hit=new THREE.Raycaster(origin,toward,0,13.12).intersectObject(world.group)[0];
      assert.ok(!hit,'unexpected obstruction at '+hit?.point.toArray()+' ('+hit?.object.name+')');
    }
    const lift=new THREE.Raycaster(pos(5,0,1.4),toward,0,5).intersectObject(world.group)[0];
    assert.ok(lift?.distance>4.35 && lift.distance<4.9,'missing lift wall');
  });
}

function through(open) {
  for(const update of world.nearbyDoors)update({x:37,y:4.07,z:-58},2,open);
  world.group.updateMatrixWorld(true);
}
function testFloor(u,v,y,tolerance=.006) {
  const [x,z]=at(u,v), surface=world.surfaceAt(x,z);
  assert.ok(Math.abs(surface-y)<.0001,'wrong surface at '+[u,v,surface,y]);
  const hit=new THREE.Raycaster(new THREE.Vector3(x,surface+.53,z),new THREE.Vector3(0,-1,0),0,.853).intersectObject(world.group)[0];
  assert.ok(hit&&Math.abs(hit.point.y-y)<tolerance,'floor near '+[u,v,y]+' is '+[hit?.point.y,hit?.object.name]);
  assert.ok(world.sheltered({x,z,y:y+1.72}),'unsheltered '+[u,v]);
}

test('both ends of the raised route and the Penney approach follow the slope of the stone',()=>{
  through(true);
  for(let i=1;i<12;i++){
    const t=i/12;
    testFloor(14.47+t*1.44,0,court-.22*t);
    testFloor(167.45+17.19*t,1.156,Y+.22*t);
    testFloor(46.66,1.5431+t*1.3039,Y+.143*t);
  }
  const player=new Player(world,DEFAULT_LOOK);
  const [x,z]=at(46.66,0);
  player.place(x,z,Y);
  const [tx,tz]=at(46.66,5.6);
  for(let i=0;i<134;i++){
    player.update(1/60,{moveX:(tx-x)/5.6,moveY:(z-tz)/5.6,consume:()=>false},0);
    assert.ok(player.onGround);
  }
  assert.equal(world.placeAt(player.pos.x,player.pos.z,player.pos.y),'William Penney Laboratory');
  assert.ok(player.pos.distanceTo(new THREE.Vector3(tx,Y+.143,tz))<.69);
  assert.ok(player.pos.distanceTo(new THREE.Vector3(tx,Y+.143,tz))>.5);
  assert.equal(player.pos.y,Y+.143);
});

test('both sides of the central ACEX handrail have 13 marked, walkable treads at the collision heights',()=>{
  through(true);
  const player=new Player(world,DEFAULT_LOOK);
  for(const side of [-1,1]){
    const u=82.87+side*.889;
    for(let step=0;step<13;step++)testFloor(u,4.66+.291*(step+.5),Y+(step+1)*.12);
    const points=[[82.87,0],[82.87,3.25],[u,4.214],[u,8.94],[82.87,9.496],[82.87,11.64]];
    for(const path of [points,[...points].reverse()]){
      const [x,z]=at(...path[0]);
      player.place(x,z,world.surfaceAt(x,z));
      let count=0;
      for(const pt of path.slice(1)){
        const [tx,tz]=at(...pt);
        for(let i=0;i<137;i++) {
          const {x,y,z}=player.pos,dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz);
          if(d<.065)break;
          assert.ok(i<136,'blocked near '+player.pos.toArray());
          player.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
          assert.ok(player.onGround);
          if(Math.abs(player.pos.y-y)>.001) {
            assert.ok(Math.abs(Math.abs(player.pos.y-y)-.12)<.001);
            count++;
          }
        }
      }
      assert.equal(count,13);
    }
  }
  assert.equal(world.solidAt(...at(82.87,6.001),Y+.871),true);
  assert.equal(world.placeAt(...at(82.87,11.6),Y+1.56),'ACE Extension');
});

test('the two SCR openings and automatic lab doors retract clear of their measured jambs',()=>{
  for(const [u,v,width,h]of [[82.87,-2.749,1.45,0],[89.55,-2.749,1.45,0],
      [46.66,2.986,1.19,.143],[82.87,2.685,1.18,0],[82.87,10.04,1.24,1.56]]) {
    const [x,z]=at(u,v);
    const ray=(offset)=>{
      const [a,b]=at(u+offset,v-.879),[c,d]=at(u+offset,v+.879);
      return new THREE.Raycaster(new THREE.Vector3(a,Y+h+1.322,b),new THREE.Vector3(c-a,0,d-b).normalize(),0,1.758).intersectObject(world.group)[0];
    };
    through(false);
    assert.ok(ray(.12),'closed leaf missing near '+[x,z]);
    for(const update of world.nearbyDoors)update({x,y:Y+h,z},1);
    world.group.updateMatrixWorld(true);
    for(const s of [-1,1]){
      assert.ok(world.solidAt(...at(u+s*(width*.5+.048),v),Y+h+1.62),'missing jamb at '+[u,v]);
      assert.ok(!world.solidAt(...at(u+s*(width*.5-.016),v),Y+h+1.62),'opening too narrow at '+[u,v]);
      const hit=ray(s*(width/2-.104));
      assert.ok(!hit,'opening obstructed at '+[u,v,hit?.point.toArray(),hit?.object.name]);
    }
  }
  assert.equal(world.placeAt(...at(86,-5.21),Y),'Senior Common Room');
});


test('both doors of the curved Junior Common Room lead to the same tables and clear central aisle',()=>{
  const steps=[[31.4,0],[31.4,-6.893],[35.14,-6.963],[35.14,-14.151],
    [35.14,-6.963],[38.88,-6.95],[38.88,0]];
  const player=new Player(world,DEFAULT_LOOK);
  for(const path of [steps,[...steps].reverse()]){
    through(false);
    player.place(...at(...path[0]),Y);
    for(const [u,v] of path.slice(1)){
      const [tx,tz]=at(u,v);
      for(let i=0;i<201;i++){
        const {x,y,z}=player.pos,d=Math.hypot(tx-x,tz-z);
        if(d<.058)break;
        assert.ok(i<200,'stopped near '+[x,y,z,u,v]);
        for(const update of world.nearbyDoors)update(player.pos,1/60);
        player.update(1/60,{moveX:(tx-x)/d,moveY:(z-tz)/d,consume:()=>false},0);
        assert.ok(player.onGround);
        assert.equal(player.pos.y,Y);
        assert.ok(world.sheltered({x,z,y:Y+1.72}));
      }
      assert.equal(world.placeAt(tx,tz,Y),v===0?'Sherfield Walkway':'Junior Common Room');
    }
  }
  through(true);
  for(const u of [31.4,38.88]){
    for(const s of [-.268,.268]) {
      const [x,z]=at(u+s,0),[a,b]=at(u+s,-6.986);
      const ray=new THREE.Raycaster(new THREE.Vector3(x,1.575+Y,z),new THREE.Vector3(a-x,0,b-z).normalize(),0,6.986);
      const hit=ray.intersectObject(world.group)[0];
      assert.ok(!hit,'panel crossing the doors at '+hit?.point.toArray());
    }
  }
  for(const u of [32.481,37.799])for(const depth of [6.015,13.293]) {
    assert.ok(world.solidAt(...at(u,-depth),Y+1.566));
    assert.ok(world.solidAt(...at(u,-depth),Y-1.456));
  }
  assert.ok(world.solidAt(...at(35.14,-4.38),Y+1.4),'missing curved front');
  for(const v of [-6.5,-10.41,-14.283])testFloor(35.14,v,Y);
});

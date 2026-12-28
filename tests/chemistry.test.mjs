import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const imports = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({ resolve(name,context,next) {
  return next(imports[name] ? new URL(imports[name],page).href : name,context);
}});
const THREE = await import('three');
const { World } = await import('../web/src/world.js');
const { Player, DEFAULT_LOOK } = await import('../web/src/player.js');
const { buildChemistry, prepareChemistry } = await import('../web/src/chemistry.js');
const {buildScience,prepareScience}=await import('../web/src/science.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareChemistry(data);
prepareScience(data);
const heights = readFileSync(new URL('data/terrain.bin',page));
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, platforms:[], decks:[], quality:'high', nightHooks:[],
  drapeMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),
  terrain:{ ...data.terrain, h:Float32Array.from(
    new Int16Array(heights.buffer,heights.byteOffset,heights.byteLength/2),h=>h/10) },
});
world.buildColliders();
const group = buildChemistry(world,data);
const ctx=new Proxy({},{get:()=>()=>({width:220})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const rooms=buildScience(world,data);
delete globalThis.document;
rooms.updateMatrixWorld(true);
group.updateMatrixWorld(true);
const pos=(u,v,y=0)=>group.localToWorld(new THREE.Vector3(u,y,v));
const blocked=(u,v,y=1)=>{
  const p=pos(u,v,y);
  return world.solidAt(p.x,p.z,y);
};
function front(u,y) {
  const p=pos(u,-16,y);
  const dir=pos(u,0,y).sub(p).normalize();
  return new THREE.Raycaster(p,dir).intersectObjects([group,rooms],true)[0].distance-16;
}

test('the three map entries follow Imperial College Road and lead to unobstructed approaches',()=>{
  const expected=[
    ['Chemistry Building',-58.29,-.36,-7.23],
    ['Sir Alexander Fleming Building',25.2,-1.4,-4],
    ['Chemistry RCS1',84.05,7.6,4.2],
  ];
  for(const [n,u,v,a] of expected) {
    const e=data.entrances.find(t=>t.n===n), target=data.dash.find(t=>t.n===n);
    const p=pos(u,v), q=pos(u,a);
    assert.ok(Math.hypot(e.x-p.x,e.z-p.z)<.01,n);
    assert.ok(Math.hypot(target.x-q.x,target.z-q.z)<.01,n);
    assert.ok(Math.cos(e.a)<-.98,n);
    for(let x=u-.5;x<=u+.5;x+=.5) {
      for(let z=-15;z<v-.35;z+=.25) assert.equal(blocked(x,z),false,n+' at '+z);
    }
    const y=world.surfaceAt(e.x,e.z);
    assert.equal(blocked(u,v+.07,y+1.6),false,n);
    assert.equal(blocked(u-.718,n==='Chemistry RCS1'?v+.264:v,y+1.5),true,n);
  }
});

test('walk through each set of doors from the road, staying on the sill and clear of the glazing',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  const input={moveX:0,moveY:1,consume:()=>false};
  for(const [u,door,height] of [[-58.29,-.36,1.63],[5,-.15,.21],[25.2,-1.4,.111],[22.6,-1.4,.111],[-60.43,-.36,1.63],[84.05,7.6,.54]]) {
    const start=pos(u,-14);
    player.place(start.x,start.z,world.heightAt(start.x,start.z));
    for(let i=0;i<500&&group.worldToLocal(player.pos.clone()).z<door+2.209;i++){
      for(const animate of world.nearbyDoors)animate(player.pos,1/60);
      player.update(1/60,input,group.rotation.y+Math.PI);
      assert.ok(player.onGround,u+' lost footing at '+i);
    }
    rooms.updateMatrixWorld(true);
    const ray=new THREE.Raycaster(pos(u,door-1.5,height+1.336),pos(u,1).sub(pos(u,0)).normalize(),0,2.861);
    assert.deepEqual(ray.intersectObjects([rooms,group],true).map(h=>h.object.name),[],u+' facing doors');
    const p=group.worldToLocal(player.pos.clone());
    assert.ok(Math.abs(p.x-u)<.01);
    assert.ok(p.z-door>=2.2 && p.z-door<2.31,u+' stopped at '+p.z);
    assert.ok(Math.abs(p.y-height)<.06);
    assert.ok(player.onGround);
  }
});

test('the laboratory podium projects beyond the upper storeys, clear of the footway',()=>{
  for(const u of [-54,-41,-22,-4]) {
    assert.ok(front(u,5)<-4.26);
    assert.ok(front(u,20)>-.65);
    assert.ok(front(u,28)>.48);
    assert.equal(blocked(u,-4.91),false);
    assert.equal(blocked(u,-4.11),true);
    assert.equal(blocked(u,-2,13),false);
  }
  for(let i=0;i<data.trees.length;i+=4) {
    const p=group.worldToLocal(new THREE.Vector3(data.trees[i],0,data.trees[i+1]));
    assert.ok(p.x<-56 || p.x>2 || p.z<-4.32 || p.z>0);
  }
});

test('the glazed stairs, projecting east wing and recessed Fleming colonnade have different depths',()=>{
  assert.ok(front(4.92,12)<-1.96);
  assert.ok(front(43,13)<-8.45);
  assert.ok(front(23.9,4)>-1.57);
  assert.ok(front(23.9,13)<-3.82);
  for(let i=0;i<=5;i++) assert.equal(blocked(10.9+i*5.2,-3.64),true);
  assert.equal(blocked(23.9,-2.1),false);
  assert.equal(blocked(23.9,-2.1,10),true);
  assert.equal(blocked(18,-6.4,.3),true);
});

test('the Chemistry and Wolfson link has eleven steps between the handrails',()=>{
  const p=pos(-59.36,-5.65);
  let feet=world.heightAt(p.x,p.z);
  for(let i=0;i<11;i++) {
    const v=-5.64+.322*(i+.5);
    const origin=pos(-58.29,v,2.9);
    const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(group)[0];
    const y=world.groundAt(origin.x,origin.z,feet);
    assert.ok(Math.abs(y-feet-.15)<.001);
    assert.ok(Math.abs(y-hit.point.y)<.001);
    assert.equal(blocked(-59.36,v),true);
    assert.equal(blocked(-58.29,v,y+1.5),false);
    feet=y;
  }
  assert.equal(blocked(5,-.7),false);
  assert.equal(blocked(5,-.13),false);
  assert.equal(blocked(5.91,-.13),true);
});

test('RCS1 projects in front of the door and the six stairs match their walking surfaces',()=>{
  assert.ok(front(75.2,5)<2.1);
  assert.ok(front(84.05,5)>7.3);
  assert.ok(front(96.75,5)>7.5);
  assert.equal(blocked(82.28,2),true);
  // The dropped eastern apron runs to the second pier before the
  // balustrade returns to the narrow flight beside the window well.
  assert.equal(blocked(85.84,2),false);
  assert.equal(blocked(85.84,5),true);
  assert.equal(blocked(88.418,-.81),true);
  assert.equal(blocked(88.418,2),true);
  assert.equal(blocked(68.502,-.81,3.28),false);
  const p=pos(84.05,5.4);
  let feet=world.heightAt(p.x,p.z);
  for(let i=0;i<6;i++) {
    const origin=pos(84.05,5.629+i*.3,2);
    const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(group)[0];
    const y=world.groundAt(origin.x,origin.z,feet);
    assert.ok(Math.abs(y-feet-.15)<.001);
    assert.ok(Math.abs(y-hit.point.y)<.001);
    feet=y;
  }
});

test('the shared batches have finite geometry, night lighting and a smaller low-detail path',()=>{
  assert.ok(group.children.length<=6);
  for(const mesh of group.children) {
    const g=mesh.geometry;
    assert.ok(g.getAttribute('position').array.every(Number.isFinite));
    assert.ok(g.getAttribute('normal').array.every(Number.isFinite));
    assert.equal(g.getAttribute('position').count,g.getAttribute('color').count);
  }
  world.nightHooks.forEach(f=>f(1));
  assert.ok(group.children.some(o=>o.material.emissiveIntensity>.25 && o.material.emissive.r>0));
  const smaller=buildChemistry(Object.assign(Object.create(world),{quality:'low',platforms:[],addCollider(){},nightHooks:[]}),data);
  const count=g=>g.children.reduce((s,m)=>s+m.geometry.index.count/3,0);
  assert.ok(count(smaller)<count(group));
});

function checkRoute(stops,risers) {
  const player=new Player(world,DEFAULT_LOOK);
  for(const points of [stops,[...stops].reverse()]){
    const p=pos(...points[0]);
    player.place(p.x,p.z,world.surfaceAt(p.x,p.z));
    let stairs=0;
    for(const target of points.slice(1)){
      const t=pos(...target);
      for(let i=0;;i++){
        const dx=t.x-player.pos.x,dz=t.z-player.pos.z,d=Math.hypot(dx,dz);
        if(d<.065)break;
        assert.ok(i<410,'blocked at '+group.worldToLocal(player.pos.clone()).toArray()+' heading to '+target);
        const h=player.pos.y;
        player.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
        assert.ok(player.onGround,'lost contact at '+target);
        if(Math.abs(player.pos.y-h)>.123)stairs++;
        assert.ok(!world.solidAt(player.pos.x,player.pos.z,player.pos.y+1.66));
      }
    }
    assert.equal(stairs,risers);
  }
}

test('Fleming has two independent stair lanes and a route behind the gallery to the lifts',()=>{
  for(const u of [26.02,27.96]){
    checkRoute([[25.19,-9],[25.19,3.484],[24.99,5.71],[u,7.439],[u,17.511],
      [18.281,17.417],[17.41,19.416],[17.244,27.53],[15.49,27.53]],24);
  }
  const p=pos(23.613,20.736);
  const {G,1:first}=world.flemingLevels;
  assert.equal(world.groundAt(p.x,p.z,G),G);
  assert.equal(world.groundAt(p.x,p.z,first),first);
  assert.equal(world.placeAt(p.x,p.z,G),'The Loud Bird');
  assert.equal(world.placeAt(p.x,p.z,first),'Fleming · First floor');
  assert.ok(blocked(26.964,10,2.2));
});

test('all three Fleming lifts travel unobstructed between G and 1 and return on the chosen floor',()=>{
  const lift=world.flemingLift,player=new Player(world,DEFAULT_LOOK);
  const up=new THREE.Vector3(0,1,0);
  for(const instant of [false,true])for(const v of [24.817,27.532,30.247]){
    const p=pos(15.653,v),{G,1:first}=world.flemingLevels;
    player.place(p.x,p.z,G);
    for(const [to,label] of [[first,'Level 1'],[G,'Level G']]){
      assert.ok(lift.prompt(player.pos).includes(label));
      assert.equal(lift.start(player,instant),true);
      let i=0;
      while(lift.update(player,1/60)){
        assert.ok(i++<488);
        if(lift.inside && i%16===0){
          rooms.updateMatrixWorld(true);
          const ray=new THREE.Raycaster(player.pos.clone().addScaledVector(up,.04),up,0,1.759);
          const hits=ray.intersectObject(rooms,true);
          assert.deepEqual(hits.map(h=>h.object.name),[],v+' at frame '+i);
        }
      }
      assert.equal(i===0,instant);
      assert.ok(Math.abs(player.pos.y-to)<.001);
      const saved=player.pos.clone();
      player.update(1/60,{moveX:0,moveY:0,consume:()=>false},0);
      assert.ok(player.onGround&&saved.distanceTo(player.pos)<.001);
    }
  }
});

test('the raised Chemistry platform can be called at both gates and cancels a trip on teleport',()=>{
  const lift=world.chemistryLift,player=new Player(world,DEFAULT_LOOK);
  const p=pos(-61.83,-4.89),t=pos(-61.83,-1.28);
  const upper=world.surfaceAt(t.x,t.z),grade=world.heightAt(p.x,p.z);
  assert.ok(upper-grade>1.53);
  const platform=rooms.getObjectByName('Chemistry · platform lift');
  for(const instant of [false,true]){
    player.place(p.x,p.z,grade);
    for(const bottom of [true,false]){
      assert.match(lift.prompt(player.pos),bottom?/to Chemistry/:/to Imperial College Road/);
      assert.equal(lift.start(player,instant),true);
      let i=0;
      while(lift.update(player,1/60)){
        assert.ok(i++<462);
        const v=group.worldToLocal(player.pos.clone()).z;
        if(Math.abs(v+2.951)<.641)assert.ok(Math.abs(player.pos.y-platform.position.y)<.004);
      }
      assert.equal(i===0,instant);
      assert.ok(Math.abs(player.pos.y-(bottom?upper:grade))<.048);
      const before=player.pos.clone();
      player.update(1/60,{moveX:0,moveY:0,consume:()=>false},0);
      assert.ok(player.onGround&&player.pos.distanceTo(before)<.01);
    }
  }
  assert.ok(lift.start(player,false));
  for(let i=0;i<231;i++)lift.update(player,1/60);
  player.place(0,0,0);
  assert.equal(lift.update(player,1/60),false);
  assert.equal(player.pos.length(),0);
});

test('the link return stair clears reception and the RCS1 ramp bypasses just the inner flight',()=>{
  checkRoute([[-58.29,-9.412],[-58.29,2.016],[-58.28,4.286],[-57.282,4.619],
    [-57.204,5.734],[-56.463,6.373],[-56.459,7.931],[-55.531,8.658],
    [-55.531,13.39],[-57.259,13.393],[-57.259,6.576]],31);
  checkRoute([[84.046,-4.771],[84.047,9.718],[85.576,10.977],[85.574,16.658],
    [84.342,19.09],[83.532,23.457]],6);
  checkRoute([[84.046,-4.771],[84.047,10.768],[83.75,16.869],[82.521,17.467],
    [80.126,17.78],[80.124,24.45]],24);
  for(let i=0;i<13;i++){
    const p=pos(85.552,11.416+3.448*i/12);
    const origin=pos(85.552,11.416+3.448*i/12,1.82);
    const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0),0,1.49).intersectObject(rooms,true)[0];
    assert.ok(hit&&Math.abs(hit.point.y-world.groundAt(p.x,p.z,1.32))<.046);
  }
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {campusEntrances}=await import('../web/src/campus.js');
const {buildWalkway,prepareSherfield}=await import('../web/src/sherfield.js');
const {buildHuxleyLink}=await import('../web/src/huxleyLink.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const world=Object.assign(Object.create(World.prototype),{
  data,quality:'high',bounds:data.bounds,platforms:[],nightHooks:[],decks:[],
  terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
  group:new THREE.Group(),buildingMat:new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),
  propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  hideTrees(){},addShrubs(){},addHedgePieces(){},
});
prepareSherfield(data,4.07);
world.buildColliders();
// Use real generated walls in and around Huxley so a collision exception
// alone cannot hide an uncut façade in the doorway.
const buildings=data.buildings;
data.buildings=buildings.filter(b=>b.r[0][0]<-95&&b.r[0][0]>-220&&b.r[0][1]>-130&&b.r[0][1]<-5);
world.buildBuildings();
data.buildings=buildings;
const context=new Proxy({measureText:t=>({width:t.length*29})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const doors=campusEntrances(world,data);
world.group.add(buildWalkway(world,4.07));
const link=buildHuxleyLink(world,4.07);
world.group.add(doors,link);
world.group.updateMatrixWorld(true);
delete globalThis.document;
const route=[[-141.0036,-37.7527],[-144.3116,-37.3697],[-146.4804,-37.1456],[-149.3399,-36.9683],[-149.6231,-39.2911],[-149.978,-42.2026],
  [-152.3307,-41.9168],[-155.6164,-41.5163],[-159.0609,-41.0964],[-163.7306,-41.9678],[-168.5154,-42.3778],[-174.7291,-42.1966],
  [-176.7641,-41.9486],[-178.2171,-41.8027],[-178.9972,-43.4091],[-180.3534,-43.3123],[-182.4632,-42.3389],[-186.5375,-41.2186]];

test('the west end of the bridge turns onto level 3, descends to reception and exits through the south door',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  for (const path of [route,[...route].reverse()]) {
    const [x,z]=path[0];
    player.place(x,z,world.surfaceAt(x,z));
    let steps=0;
    for (const [tx,tz] of path.slice(1)) {
      for(let n=0;n<=200;n++) {
        const dx=tx-player.pos.x,dz=tz-player.pos.z,d=Math.hypot(dx,dz);
        if(d<.062) break;
        assert.ok(n<200,`stopped at ${player.pos.toArray()} walking to ${tx},${tz}`);
        const prev=player.pos.y;
        player.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
        const step=Math.abs(player.pos.y-prev);
        if (step>.09) steps++;
        assert.ok(step<.181&&player.onGround,`drop at ${player.pos.toArray()}`);
      }
    }
    assert.equal(steps,21); // 18 internal, three external rises above 90 mm
  }
});

test('all meshes leave headroom through both portals, preserving the other bays',()=>{
  for(const update of world.nearbyDoors)update({x:-149.6231,y:4.07,z:-39.2911},1);
  world.group.updateMatrixWorld(true);
  const ray=new THREE.Raycaster();
  for (let i=1;i<route.length;i++) {
    const [x,z]=route[i-1], [tx,tz]=route[i],dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz);
    const dir=new THREE.Vector3(dx/L,0,dz/L);
    for (let d=0;d<L;d+=.39) {
      const px=x+d*dir.x, pz=z+d*dir.z, h=world.surfaceAt(px,pz);
      for(const update of world.nearbyDoors)update({x:px,y:h,z:pz},1);
      world.group.updateMatrixWorld(true);
      assert.ok(!world.solidAt(px,pz,h+1.72),`blocked at ${px},${pz}`);
      ray.set(new THREE.Vector3(px,h+1.72,pz),dir);ray.far=Math.min(.41,L-d);
      const hit=ray.intersectObject(world.group)[0];
      assert.ok(!hit,`${hit?.object.name} at ${hit?.point.toArray()}`);
    }
  }
  assert.equal(world.group.getObjectByName('Huxley · open base').isMesh,true);
  assert.ok(world.group.getObjectByName('Huxley · precast window surrounds').count>=45);
});

test('stair heights match the actual treads and both sets of floor landings',()=>{
  const ray=new THREE.Raycaster(), levels=new Set();
  for (let i=0;i<=80;i++) {
    const t=i/80,x=-151.49-7.85*t,z=-42.34+.96*t,h=world.surfaceAt(x,z);
    levels.add(h.toFixed(3));
    ray.set(new THREE.Vector3(x,h+.55,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObject(link)[0];
    assert.ok(Math.abs(hit.point.y-h)<.01,`tread at ${x},${z}: ${hit.point.y} vs ${h}`);
  }
  assert.equal(levels.size,19);
});

test('the bridge turns through a flush opening onto the upper landing',()=>{
  for(const update of world.nearbyDoors)update({x:-149.6231,y:4.07,z:-39.2911},1);
  world.group.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(), down=new THREE.Vector3(0,-1,0);
  for (let j=0;j<=68;j++) {
    const t=j/68, x=route[3][0]+(route[5][0]-route[3][0])*t, z=route[3][1]+(route[5][1]-route[3][1])*t;
    ray.set(new THREE.Vector3(x,5.47,z),down);
    const hit=ray.intersectObject(link)[0];
    assert.ok(hit && Math.abs(hit.point.y-4.07)<.01,`threshold obstruction at ${x},${z}`);
  }
});

test('the automatic Walkway doors clear the full 1.51 m between their jambs',()=>{
  const e=data.entrances.find(e=>e.n==='Huxley Building');
  const c=Math.cos(e.a),s=Math.sin(e.a),toward=new THREE.Vector3(-c,0,s);
  const at=(u,offset,y=5.64)=>new THREE.Vector3(e.x+u*c+(-29.91+offset)*s,y,e.z-u*s+(-29.91+offset)*c);
  const update=p=>{
    for(let i=0;i<80;i++)for(const tick of world.nearbyDoors)tick(p,1/60);
    world.group.updateMatrixWorld(true);
  };
  const hit=offset=>new THREE.Raycaster(at(8.635,offset),toward,0,3).intersectObject(link)[0];
  update(at(0,20,4.07));
  assert.ok(hit(-.021)&&hit(.021),'doors do not close');
  update(at(8.14,0,4.07));
  for(const side of [-1,1]){
    for(const v of [0,.52,.743]){
      const p=at(7.08,v*side);
      assert.equal(world.solidAt(p.x,p.z,p.y),false);
      assert.ok(!hit(v*side),'panel at '+v);
    }
    const p=at(7.08,side*.769);
    assert.ok(world.solidAt(p.x,p.z,p.y));
    assert.ok(hit(side*.769));
  }
});

const entry=data.entrances.find(e=>e.n==='Huxley Building'), c=Math.cos(entry.a),s=Math.sin(entry.a);
const at=(u,v)=>[entry.x+c*u+s*v,entry.z-s*u+c*v];
const point=(u,v,y)=>{
  const [x,z]=at(u,v);
  return new THREE.Vector3(x,y,z);
};
const {2:lower,3:upper}=world.huxleyLevels;
const {places,guideLanding}=await import('../web/src/guide.js');
const stop=id=>guideLanding(world,places.find(p=>p.id===id));

test('the same plan coordinate supports two floors including the below-grade presentation area',()=>{
  assert.ok(Math.abs(lower-.99)<.001 && Math.abs(upper-4.294)<.001);
  const stage=at(21.46,-14.504);
  const floor=world.surfaceAt(...stage);
  assert.ok(floor<world.heightAt(...stage)-1);
  assert.equal(world.groundAt(...stage,floor),floor);
  assert.equal(world.groundAt(...stage,upper),upper);
  assert.equal(world.solidAt(...stage,floor+.44),false);
  assert.equal(world.placeAt(...stage,floor),'Clore Lecture Theatre');
  assert.equal(world.placeAt(...stage,upper),'Huxley · Room 341');
  assert.equal(world.surfaceAt(...at(10,-23.4)),lower);
  assert.ok(world.surfaceAt(...at(10,-23.4),upper)>upper+.7);
  assert.equal(world.huxleyHeight(...at(9.8,-31.544),-.18),null);
  for(const [id,name]of [['huxley-340','Huxley · Room 340'],['huxley-341','Huxley · Room 341'],
    ['clore','Clore Lecture Theatre'],['maths-room','Maths Common Room'],
    ['huxley-308-top','Huxley · Room 308'],['huxley-311-top','Huxley · Room 311']]) {
    const {x,y,z}=stop(id);
    assert.equal(world.placeAt(x,z,y),name);
    assert.ok(world.sheltered({x,y:y+1.72,z}),id);
    assert.ok(world.interiors[0].enclosed({x,y:y+1.72,z}),id);
  }
  for(const id of ['huxley-walkway','huxley-bridge','huxley-stairs','huxley-reception','huxley-concourse']){
    const {x,y,z}=stop(id);
    assert.ok(!world.interiors[0].enclosed({x,y:y+1.72,z}),id);
  }
});

test('the five teaching rooms have their separate seating plans and the rakes meet the walking surface',()=>{
  for(const [name,count] of [['Clore · seats',255],['340 · fixed seating',153],
    ['341 · seminar chairs',54],['308 · curved banks',159],['311 · curved banks',139]]) {
    assert.equal(link.getObjectByName(name).count,count,name);
  }
  const down=new THREE.Vector3(0,-1,0);
  for(const [u0,v,step,n,base,rise] of [
    [8.16,-13.741,.967/2,26,lower,-.114],
    [-18.218+3.486,-50.9765,1.027/2,20,upper,.114],
    [-34.055+3.486,-50.7655,1.048/2,20,upper,.126],
  ]) {
    for(let j=0;j<n;j++){
      const u=u0+(j+.5)*step, y=base+(j+1)*rise;
      assert.ok(Math.abs(world.surfaceAt(...at(u,v),y)-y)<.0001);
      const hit=new THREE.Raycaster(point(u,v,y+.48),down,0,.53).intersectObject(link)[0];
      assert.ok(hit&&Math.abs(hit.point.y-y)<.01,'step '+j+' at '+[u,v]);
    }
  }
});

test('both main lifts call, open, carry the visitor and return without a height jump',()=>{
  const lift=world.huxleyLift,player=new Player(world,DEFAULT_LOOK);
  for(const id of ['huxley-lifts','huxley-upper']){
    const {x,y,z}=stop(id);
    assert.match(lift.prompt({x,y,z}),id==='huxley-lifts'?/Level 3/:/Level 2/);
  }
  assert.equal(lift.prompt(point(4.2,-13.741,lower)),'');
  // The cars start on opposite floors. Exercise both an empty call and
  // a call on a floor that the car already serves.
  for(const [i,v] of [-14.313,-17.328].entries()) {
    const car=link.getObjectByName('Huxley · lift '+(i+1));
    for(const [start,dest]of [[lower,upper],[upper,lower]]){
      player.place(...at(.617,v+.349),start);
      player.setRiding(true);
      assert.equal(lift.start(player,false),true);
      assert.equal(player.riding,false);
      for(let j=1;j<=241;j++){
        const before=player.pos.clone();
        const active=lift.update(player,1/30);
        assert.ok(player.pos.distanceTo(before)<.102,'frame '+j+' at '+v);
        if(j<95)assert.equal(player.pos.y,start);
        if(j>=99&&j<=171){
          assert.ok(lift.inside);
          assert.ok(Math.abs(player.pos.y-car.position.y)<.001);
          assert.ok(player.pos.distanceTo(point(-1.44,v,player.pos.y))<.001);
        }
        if([60,69,200,207].includes(j)){
          link.updateMatrixWorld(true);
          const direction=new THREE.Vector3(-c,0,s);
          const ray=new THREE.Raycaster(point(.67,v,player.pos.y+1.67),direction,0,2.079);
          assert.equal(ray.intersectObject(link).length,0,'closed car at frame '+j);
        }
        if(j===241)assert.equal(active,false);
      }
      assert.equal(lift.inside,false);
      assert.ok(player.pos.distanceTo(point(.731,v,dest))<.001);
      assert.equal(world.groundAt(player.pos.x,player.pos.z,player.pos.y),dest);
    }
  }
});

test('a reduced-motion trip is immediate and a new destination cancels a trip in progress',()=>{
  const lift=world.huxleyLift,player=new Player(world,DEFAULT_LOOK);
  player.place(...at(1,-14.313),lower);
  assert.ok(lift.start(player,true));
  assert.equal(player.pos.y,upper);
  assert.equal(lift.inside,false);
  assert.ok(lift.start(player,false));
  for(let i=0;i<80;i++)lift.update(player,1/30);
  assert.ok(lift.inside);
  player.place(...at(4.11,-29.91),4.07);
  assert.equal(lift.update(player,.03),false);
  assert.equal(lift.inside,false);
  assert.equal(lift.start(player,false),false);
  assert.ok(player.pos.distanceTo(point(4.11,-29.91,4.07))<.0001);
});

function traverse(path,inspect=()=>{}){
  const p=new Player(world,DEFAULT_LOOK);
  const [sx,sz]=at(...path[0]);
  p.place(sx,sz,world.surfaceAt(sx,sz));
  for(const pos of path.slice(1)){
    const [tx,tz]=at(...pos);
    for(let j=0;j<=125;j++){
      const dx=tx-p.pos.x,dz=tz-p.pos.z,d=Math.hypot(dx,dz);
      if(d<.058)break;
      assert.ok(j<125,'blocked at '+p.pos.toArray());
      const h=p.pos.y;
      p.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
      for(const tick of world.nearbyDoors)tick(p.pos,1/60);
      assert.ok(p.onGround && Math.abs(h-p.pos.y)<.061,'step on level route');
      inspect(p);
    }
  }
  return p;
}

test('a second approach starts north of the grille and clears the side door without steps',()=>{
  const path=[[-9.64,2.66],[-9.638,.12],[-9.56,-.804],[-8.609,-.982],[-5.687,-.991],
    [-3.646,-.991],[-2.515,-1.045],[-.043,-1.186],[1.115,-1.562],[1.125,-3.29],[1.121,-5.833]];
  const side=link.getObjectByName('Huxley · side door');
  for(const route of [path,path.slice().reverse()]){
    let open=false;
    traverse(route,({pos})=>{
      if(pos.distanceTo(point(1.144,-3.29,lower))<.4){
        assert.ok(side.rotation.y>1.55);
        open=true;
      }
    });
    assert.ok(open);
  }
  for(const tick of world.nearbyDoors)tick(point(1,-12,lower),2);
  assert.equal(side.rotation.y,0);
  for(const [k,h]of [.09,.19,.29,.39].entries()){
    const u=-.46,v=.55-.344*(k+.5),y=lower-.39+h;
    const hit=new THREE.Raycaster(point(u,v,y+.5),new THREE.Vector3(0,-1,0),0,.59).intersectObject(link)[0];
    assert.ok(hit&&Math.abs(hit.point.y-y)<.01);
    assert.ok(Math.abs(world.surfaceAt(...at(u,v))-y)<.001);
  }
});

test('both glass drums have a clear moving pocket on each side of the spindle',()=>{
  const rotors=[];
  link.traverse(m=>{if(m.name==='Huxley · revolving door')rotors.push(m);});
  assert.equal(rotors.length,2);
  const arc=[[0,1.79],[0,1.11],[.11,.637],[.32,.388],[.487,.112],
    [.476,-.154],[.316,-.423],[.119,-.698],[0,-1.132],[0,-1.94]];
  for(const rotor of rotors){
    const u=rotor.position.x;
    assert.ok(world.solidAt(...at(u,-3.29),lower+1.33));
    for(const d of [-1,1]){
      const path=arc.map(([du,dv])=>[u+du*d,-3.29+dv]);
      if(d<0)path.reverse();
      let travel=0;
      let angle=rotor.rotation.y;
      traverse(path,({pos})=>{
        const radius=pos.distanceTo(point(u,-3.29,lower));
        if(radius<.92){
          const delta=rotor.rotation.y-angle;
          assert.ok(Math.abs(delta)<.211);
          travel+=Math.abs(delta);
          rotor.updateWorldMatrix(true,true);
          const p=rotor.worldToLocal(pos.clone());
          assert.ok(Math.abs(p.z)>.361,'spinning leaf too close to player');
        }
        angle=rotor.rotation.y;
      });
      assert.ok(travel>2.4);
    }
  }
});

test('the Huxley plan picks the right room even when another one shares its footprint',async()=>{
  const {huxleyMap}=await import('../web/src/huxleyMap.js');
  const plan=huxleyMap(world);
  assert.equal(plan.floor(point(1.1,3,.6)),0);
  assert.equal(plan.floor(point(9.66,-32.57,-.85)),0);
  for(const [l,x,z,name]of [[2,13.74,14,'clore'],[2,23,12,'maths-room'],[2,16,-1.1,'huxley-lifts'],
    [2,6.27,-7,'computing-entrance'],[2,29.64,-17.36,'computing-lab'],[2,17.1,-23.5,'computing-social'],
    [2,37.45,-27.8,'computing-east'],[2,37.45,-12.9,'computing-rear'],[2,35.9,0,'computing-projects'],
    [3,16,-1.1,'huxley-upper'],[3,23,12,'huxley-340'],[3,22,21,'huxley-341'],
    [3,50.9,-15,'huxley-311'],[3,51.1,-23.4,'huxley-308'],[3,22,-1.2,'huxley-concourse']]) {
    const id=plan.destination(l,x,z)?.id;
    assert.equal(id,name);
    const p=stop(id);
    assert.equal(plan.floor(p),l,id);
    const [a,b]=plan.loc(point(z,-x,p.y));
    assert.ok(Math.hypot(x-a,z-b)<.001);
  }
  assert.equal(plan.destination(3,22,-17),undefined);
  assert.equal(plan.destination(3,38.718,-33.358)?.id,'blackett-link');
});

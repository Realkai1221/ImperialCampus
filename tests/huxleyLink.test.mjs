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
const route=[[-141,-37.755],[-144.32,-37.373],[-146.343,-37.137],[-146.64,-39.63],[-147.04,-42.88],[-151.71,-42.31],
  [-155.29,-41.87],[-159.06,-41.41],[-163.76,-42],[-168.46,-42.47],[-175.22,-42.6],
  [-178.3,-42.22],[-180.09,-42.01],[-182.96,-41.65],[-186.54,-41.22]];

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
    assert.equal(steps,21);
  }
});

test('all meshes leave headroom through both portals, preserving the other bays',()=>{
  for(const update of world.nearbyDoors)update({x:-146.64,y:4.07,z:-39.63},1);
  world.group.updateMatrixWorld(true);
  const ray=new THREE.Raycaster();
  for (let i=1;i<route.length;i++) {
    const [x,z]=route[i-1], [tx,tz]=route[i],dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz);
    const dir=new THREE.Vector3(dx/L,0,dz/L);
    for (let d=0;d<L;d+=.39) {
      const px=x+d*dir.x, pz=z+d*dir.z, h=world.surfaceAt(px,pz);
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
  for(const update of world.nearbyDoors)update({x:-146.64,y:4.07,z:-39.63},1);
  world.group.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(), down=new THREE.Vector3(0,-1,0);
  for (let j=0;j<=68;j++) {
    const t=j/68, x=-146.343-.697*t, z=-37.137-5.743*t;
    ray.set(new THREE.Vector3(x,5.47,z),down);
    const hit=ray.intersectObject(link)[0];
    assert.ok(hit && Math.abs(hit.point.y-4.07)<.01,`threshold obstruction at ${x},${z}`);
  }
});

test('the automatic Walkway doors clear the full 1.51 m between their jambs',()=>{
  const e=data.entrances.find(e=>e.n==='Huxley Building');
  const c=Math.cos(e.a),s=Math.sin(e.a),toward=new THREE.Vector3(-c,0,s);
  const at=(u,offset,y=5.64)=>new THREE.Vector3(e.x+u*c+(-32.91+offset)*s,y,e.z-u*s+(-32.91+offset)*c);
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

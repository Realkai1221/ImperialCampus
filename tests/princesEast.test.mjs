import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const page=new URL('../web/index.html',import.meta.url);
const imports=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,context,next) {
  return next(imports[s]?new URL(imports[s],page).href:s,context);
}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {preparePrincesEast,levelPrincesEast,buildPrincesEast}=await import('../web/src/princesEast.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const raw=readFileSync(new URL('data/terrain.bin',page));
const source=new Int16Array(raw.buffer,raw.byteOffset,raw.byteLength/2);
const terrain={...data.terrain,h:Float32Array.from(source,k=>k/10)};
preparePrincesEast(data);
levelPrincesEast(terrain);

function sample(quality) {
  const world=Object.assign(Object.create(World.prototype),{
    data,bounds:data.bounds,quality,terrain,platforms:[],decks:[],nightHooks:[],
    buildingMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const lettering=[];
  globalThis.document={createElement:()=>({getContext:()=>({fillText:s=>lettering.push(s),fillRect(){}})})};
  try {world.group=buildPrincesEast(world,data);}
  finally {delete globalThis.document;}
  world.group.updateMatrixWorld(true);
  return {world,lettering};
}
const high=sample('high'),low=sample('low');
const doors=[
  [323.9,-173.6,326,-134.1,-148.5],[326,-134.1,328.5,-94.7,-101.64],
  [328.5,-94.7,330.7,-57.4,-81],[328.5,-94.7,330.7,-57.4,-65],
].map(([x,z,x1,z1,entry])=>{
  const len=Math.hypot(x1-x,z1-z);
  const s=(z1-z)/len,c=(x1-x)/len;
  return (u,v)=>[x+(entry-z)*c/s+c*u-s*v,entry+s*u+c*v];
});

test('the location follows the entrance on each flight and its ramp',()=>{
  const names=['Wilkinson Hall','Gabor Hall','Eastside Bar','Linstead Hall'];
  for(const {world} of [high,low]) for(const [index,at] of doors.entries()) {
    for(const [u,v] of [[.94,1.21],[-.95,2.92],[-8,1.17]])
      assert.equal(world.placeAt(...at(u,v)),names[index]);
  }
});

test('all four staircases have distinct physical treads, a raised landing and left ramp',()=>{
  for(const {world} of [high,low]) for(const at of doors) {
    const stone=world.group.getObjectByName('Eastside limestone and steps');
    const surface=(u,v)=>{
      const [x,z]=at(u,v),y=world.surfaceAt(x,z);
      const hit=new THREE.Raycaster(new THREE.Vector3(x,y+.31,z),new THREE.Vector3(0,-1,0)).intersectObject(stone)[0];
      assert.ok(hit && Math.abs(hit.point.y-y)<.003,'tread mismatch at '+[x,y,z,hit?.point.y]);
      assert.equal(world.groundAt(x,z,y),y);
      return y;
    };
    const top=surface(.94,1.21);
    for(let i=0;i<4;i++)assert.ok(Math.abs(top-surface(-.945,1.918+i*.35)-i*.145)<.003);
    const ramp=Array.from({length:18},(_,i)=>surface(-11.08+i*.51,1.17));
    assert.ok(ramp.every((y,i)=>!i||(y>ramp[i-1] && y-ramp[i-1]<.051)));
    assert.ok(world.solidAt(...at(0,2.68),top+.2));
    assert.ok(!world.solidAt(...at(.93,2.68),top+.2));
  }
});

test('a player can climb the right flight, descend the left ramp and return past the terrace',()=>{
  const {world}=high, player=new Player(world,DEFAULT_LOOK);
  const input={consume:()=>false,moveX:0,moveY:1};
  const walk=route=>{
    const [first,...rest]=route;
    player.place(...first,world.surfaceAt(...first));
    const p=player.pos;
    for(const [x,z] of rest) {
      for(let tick=0;Math.hypot(x-p.x,z-p.z)>.078;tick++) {
        assert.ok(tick<1600,'obstruction at '+p.toArray()+' towards '+[x,z]);
        player.update(1/60,input,Math.atan2(p.x-x,p.z-z));
        assert.ok(player.onGround);
        assert.ok(!world.solidAt(p.x,p.z,p.y+1.65));
      }
    }
  };
  for(const at of doors) {
    const path=[at(.945,5.45),at(.945,1.14),at(-.945,1.14),at(-11.79,1.19),at(-11.79,5.45)];
    walk(path);
    walk(path.reverse());
  }
  walk([[317.7,-169.4],[320,-131.5],[323.1,-60.1],[320,-131.5],[317.7,-169.4]]);
});

test('the hall, shop and bar elevations share six batches and respond to dusk',()=>{
  const sizes=[];
  for(const {world,lettering} of [low,high]) {
    for(const name of ['Wilkinson','Gabor','Linstead','Essentials','eastside'])assert.ok(lettering.includes(name));
    const group=world.group;
    assert.equal(group.children.length,6);
    let count=0;
    for(const m of group.children) {
      const g=m.geometry;
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
      count+=(g.index?g.index.count:g.attributes.position.count)/3;
    }
    sizes.push(count);
    const signs=group.getObjectByName('Eastside hall and shop signs').material;
    world.nightHooks[0](0);
    const day=signs.emissiveIntensity;
    world.nightHooks[0](1);
    assert.ok(signs.emissiveIntensity>day);
  }
  assert.ok(sizes[0]<sizes[1] && sizes[1]<48000,sizes);
});

test('the Gabor stairs land directly below the canopy and clear the centre handrail',()=>{
  const {world}=high, at=doors[1];
  const metal=world.group.getObjectByName('Eastside railings and terrace');
  const ray=new THREE.Raycaster();
  const player=new Player(world,DEFAULT_LOOK);
  for(let j=0;j<=112;j++) {
    const [x,z]=at(.945,6.8-.05*j),y=world.surfaceAt(x,z);
    player.place(x,z,y);
    player.update(1/60,{moveX:0,moveY:0,consume:()=>false},0);
    assert.ok(player.pos.distanceTo(new THREE.Vector3(x,y,z))<.001);
    ray.set(new THREE.Vector3(x,y+1.61,z),new THREE.Vector3(0,1,0));
    const canopy=ray.intersectObject(metal)[0];
    if(j>=92)assert.ok(canopy && canopy.distance>1 && canopy.distance<1.5);
  }
  const top=world.surfaceAt(...at(0,1.2));
  assert.ok(Math.abs(top-3.2143)<.01);
});

test('the pale kerb follows the bends of the service lane without gaps between the halls',()=>{
  const {world}=high;
  const paving=world.group.getObjectByName('Eastside paving');
  const path=data.roads.find(r=>r.p[0]===324.2 && r.p[1]===-48.4);
  for(let j=2;j<path.p.length;j+=2) {
    const [x,z,tx,tz]=path.p.slice(j-2,j+2);
    for(let k=0;k<90;k++) {
      const wz=z+(tz-z)*k/90;
      if(wz< -173 || wz> -57.2)continue;
      const wx=x+(tx-x)*k/90+path.w/2;
      const hit=new THREE.Raycaster(new THREE.Vector3(wx,8,wz),new THREE.Vector3(0,-1,0)).intersectObject(paving)[0];
      assert.ok(hit && hit.point.y>world.heightAt(wx,wz)+.08,'kerb missing at '+[wx,wz]);
    }
  }
});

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
    data,bounds:data.bounds,quality,terrain,platforms:[],decks:[],nightHooks:[],roadNames:new Map(),
    buildingMat:new THREE.MeshLambertMaterial(),propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const lettering=[];
  const context=new Proxy({fillText:s=>lettering.push(s),measureText:s=>({width:s.length*43})},
    {get:(target,key)=>target[key]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try {world.group=buildPrincesEast(world,data);}
  finally {delete globalThis.document;}
  world.group.updateMatrixWorld(true);
  return {world,lettering};
}
const high=sample('high'),low=sample('low');
const doors=[
  [323.9,-173.6,326,-134.1,-141.9],[326,-134.1,328.5,-94.7,-101.64],
  [328.5,-94.7,330.7,-57.4,-63.9],
].map(([x,z,x1,z1,entry])=>{
  const len=Math.hypot(x1-x,z1-z);
  const s=(z1-z)/len,c=(x1-x)/len;
  return (u,v)=>[x+(entry-z)*c/s+c*u-s*v,entry+s*u+c*v];
});

test('the location follows the entrance on each flight and its ramp',()=>{
  const names=['Wilkinson Hall','Gabor Hall','Linstead Hall'];
  for(const {world} of [high,low]) for(const [index,at] of doors.entries()) {
    for(const [u,v] of [[.94,1.21],[-.95,4.82],[-8,4.17],[.8,-2.21]])
      assert.equal(world.placeAt(...at(u,v)),names[index]);
  }
});

test('all three hall staircases have distinct physical treads, a raised landing and left ramp',()=>{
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
    for(let i=0;i<4;i++)assert.ok(Math.abs(top-surface(-.945,3.84+i*.36)-i*.145)<.003);
    const ramp=Array.from({length:18},(_,i)=>surface(-14.23+i*.537,4.17));
    assert.ok(ramp.every((y,i)=>!i||(y>ramp[i-1] && y-ramp[i-1]<.051)));
    assert.ok(world.solidAt(...at(0,4.68),top+.2));
    assert.ok(!world.solidAt(...at(.93,4.68),top+.2));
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
    const path=[at(.945,6.38),at(.945,-2.14),at(0,2.63),at(-2.04,2.63),
      at(-4.28,2.83),at(-4.28,4.146),at(-14.94,4.146),at(-14.94,6.36)];
    walk(path);
    walk(path.reverse());
  }
  walk([[317.7,-169.4],[320,-131.5],[323.1,-60.1],[320,-131.5],[317.7,-169.4]]);
});

test('the hall, shop and bar elevations share eight batches and respond to dusk',()=>{
  const sizes=[];
  for(const {world,lettering} of [low,high]) {
    for(const name of ['Wilkinson','Gabor','Linstead','Essentials','eastside'])assert.ok(lettering.includes(name));
    const group=world.group;
    const exterior=group.children.filter(m=>m.isMesh);
    assert.equal(exterior.length,8);
    let count=0;
    for(const m of exterior) {
      const g=m.geometry;
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
      count+=(g.index?g.index.count:g.attributes.position.count)/3;
    }
    sizes.push(count);
    const signs=group.getObjectByName('Eastside hall and shop signs').material;
    const canopy=group.getObjectByName('Eastside limestone and steps').material;
    const shader={vertexShader:'',fragmentShader:'#include <emissivemap_fragment>',uniforms:{}};
    canopy.onBeforeCompile(shader);
    assert.equal(shader.uniforms.uPorch.value.length,3);
    world.nightHooks[0](0);
    assert.equal(shader.uniforms.uPorchNight.value,0);
    const day=signs.emissiveIntensity;
    world.nightHooks[0](1);
    assert.equal(shader.uniforms.uPorchNight.value,1);
    assert.ok(signs.emissiveIntensity>day);
  }
  assert.ok(sizes[0]<sizes[1] && sizes[1]<85000,sizes);
});

test('the Gabor stairs land directly below the canopy and clear the centre handrail',()=>{
  const {world}=high, at=doors[1];
  const metal=world.group.getObjectByName('Eastside railings and terrace');
  const ray=new THREE.Raycaster();
  const player=new Player(world,DEFAULT_LOOK);
  for(let j=0;j<=180;j++) {
    const [x,z]=at(.945,6.8-.05*j),y=world.surfaceAt(x,z);
    player.place(x,z,y);
    player.update(1/60,{moveX:0,moveY:0,consume:()=>false},0);
    assert.ok(player.pos.distanceTo(new THREE.Vector3(x,y,z))<.001);
    ray.set(new THREE.Vector3(x,y+1.61,z),new THREE.Vector3(0,1,0));
    const canopy=ray.intersectObject(metal)[0];
    if(j>=102) {
      assert.ok(canopy && canopy.distance>1.80 && canopy.distance<1.94,j+' '+canopy?.distance);
      assert.ok(world.sheltered({x,y:y+1.6,z}));
    }
    if(j<84)assert.equal(world.sheltered({x,y:y+1.6,z}),false);
  }
  const top=world.surfaceAt(...at(0,1.2));
  assert.ok(Math.abs(top-3.2143)<.015);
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

test('the pub uses the side door at Linstead and has no fourth stair in the middle of its tables',()=>{
  const at=doors[2],{world}=high;
  assert.equal(world.placeAt(...at(-1.63,-1.23)),'Eastside Bar');
  assert.equal(world.placeAt(...at(.84,-1.23)),'Linstead Hall');
  const bar=at(-17.1,4.1);
  assert.equal(world.princesEastHeight(...bar),undefined);
  assert.ok(world.placeAt(...at(-17.1,.7))==='Eastside Bar');
  assert.ok(world.solidAt(...at(-17.1,2.2),world.heightAt(...bar)+.23));
});

test('all three doors share the same setback, with a working leaf at Gabor and solid upper floors',()=>{
  const {world}=high;
  const glass=world.group.getObjectByName('Eastside entrance glass');
  const door=world.group.getObjectByName('Gabor Hall · outer door');
  for(const [i,at] of doors.entries()) {
    const [x,z]=at(.8,.21), y=world.surfaceAt(x,z);
    const [x1,z1]=at(.8,-2.19);
    assert.ok(!world.solidAt(x1,z1,y+1.67));
    assert.ok(world.solidAt(x1,z1,y+6.2));
    assert.equal(world.solidAt(...at(.8,-2.96),y+.32),i!==1);
    const ray=new THREE.Raycaster(new THREE.Vector3(x,y+1.72,z),
      new THREE.Vector3(x1-x,0,z1-z).normalize());
    const hit=ray.intersectObject(i===1?door:glass,true).find(row=>row.object.material.transparent);
    assert.ok(hit && Math.abs(hit.distance-2.888)<.002);
    assert.ok(glass.material.transparent && !glass.material.depthWrite);
  }
});

test('each basement is an actual opening in the tilted terrain, with the pavement left intact',async()=>{
  const {cutLightwells}=await import('../web/src/terrainCuts.js');
  const grid={x0:310,z0:-184,step:4,nx:10,nz:36};
  const xyz=[],uv=[],index=[];
  for(let j=0;j<grid.nz;j++)for(let i=0;i<grid.nx;i++) {
    xyz.push(grid.x0+4*i,3+.01*j-.02*i,grid.z0+4*j);
    uv.push(i/9,j/35);
    if(i<9 && j<35) {
      const k=i+j*10;
      index.push(k,k+11,k+1,k,k+10,k+11);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(index);
  assert.equal(data.lightwells.length,6);
  cutLightwells(g,grid,data.lightwells);
  assert.ok(g.attributes.uv.array.every(Number.isFinite));
  const floor=new THREE.Mesh(g,new THREE.MeshBasicMaterial());
  function intersects([x,z]) {
    const ray=new THREE.Raycaster(new THREE.Vector3(x,9,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObject(floor)[0];
    if(hit) {
      assert.ok(Math.abs(hit.uv.x-(x-310)/36)<.00001);
      assert.ok(Math.abs(hit.uv.y-(z+184)/140)<.00001);
      assert.ok(Math.abs(hit.point.y-(3+.01*(z+184)/4-.02*(x-310)/4))<.00001);
    }
    return !!hit;
  }
  for(const [a,b,c,d] of data.lightwells) {
    const mid=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
    for(const s of [.02,.28,.6,.87,.98])for(const t of [-.15,.05,.5,.95,1.15]) {
      const p=mid(mid(a,b,s),mid(d,c,s),t);
      assert.equal(intersects(p),t<0||t>1,'incorrect ground cut at '+p);
    }
  }
});

test('the raised path from the corner to Essentials stays clear of the shop lightwell',()=>{
  for(const {world} of [high,low]) {
    const player=new Player(world,DEFAULT_LOOK);
    const angle=Math.atan2(2.1,39.5);
    const x=323.9-.823*Math.cos(angle),z=-173.6+.823*Math.sin(angle);
    player.place(x-Math.sin(angle),z-Math.cos(angle),world.heightAt(x,z));
    for(let i=0;i<99;i++) {
      player.update(1/60,{moveX:0,moveY:1,consume:()=>false},angle-Math.PI);
      assert.ok(player.onGround);
    }
    assert.ok(player.pos.z> -170.2);
    assert.equal(world.placeAt(player.pos.x,player.pos.z),'Essentials');
  }
});

const glazedDoors=[
  ['Gabor Hall · outer door',1,1.19,(d,s)=>doors[1](.786+s,-2.678+d)],
  ['Eastside · restaurant door',2,1.08,(d,s)=>doors[2](-2.18+d,-1.622-s)],
  ['Eastside · inner door',2,1.30,(d,s)=>doors[2](-4.284+d,-1.622-s)],
];

test('each passage has its surveyed clear opening and a continuous floor across the sill',()=>{
  for(const {world} of [high,low]) for(const [name,i,width,at] of glazedDoors) {
    const top=world.surfaceAt(...doors[i](.94,1.8));
    for(const s of [-1,1]){
      assert.ok(!world.solidAt(...at(0,s*(width/2-.035)),top+1.22),name+' opening');
      assert.ok(world.solidAt(...at(0,s*(width/2+.06)),top+1.22),name+' sidelight');
    }
    for(let j=-16;j<=16;j++){
      const p=at(j*.047,0);
      assert(Math.abs(world.surfaceAt(...p,top)-top)<.001,name+' uneven sill at '+p);
      assert(!world.solidAt(...p,top+1.64),name+' blocked at '+p);
    }
  }
});

test('the pane, vertical pull and blue pad swing clear in either direction and close after passage',()=>{
  for(const {world} of [high,low])for(const [name,i,width,at] of glazedDoors){
    const y=world.surfaceAt(...doors[i](.94,1.8))+1.72;
    const leaf=world.group.getObjectByName(name),pivot=leaf.children[0];
    const tick=d=>{
      const [x,z]=at(d,0);
      for(const update of world.nearbyDoors)update({x,y,z},1/60,false);
    };
    const ray=(d,s=0)=>{
      const [x,z]=at(d,s),[u,v]=at(-d,s);
      leaf.updateWorldMatrix(true,true);
      return new THREE.Raycaster(new THREE.Vector3(x,y,z),
        new THREE.Vector3(u-x,0,v-z).normalize(),0,Math.abs(d)*2).intersectObject(leaf,true);
    };
    for(const sign of [-1,1]) {
      for(let t=0;t<80;t++)tick(3.2*sign);
      assert.equal(pivot.rotation.y,0);
      assert.ok(ray(sign).some(h=>h.object.material.transparent),name+' missing pane');
      for(let t=54;t>=-54;t--){
        tick(sign*t*.05);
        if(Math.abs(t)>24)continue;
        assert.ok(pivot.rotation.y>1.535,name+' still closed at '+t);
        for(const offset of [-.267,0,.267])
          assert.equal(ray(sign*(width+.06),offset).length,0,name+' in the walking line');
      }
    }
    for(let t=0;t<80;t++)tick(-3.2);
    assert.equal(pivot.rotation.y,0);
  }
});

test('reception and restaurant stay sheltered, with a solid inner hall door, desk and rear return',()=>{
  for(const {world} of [high,low]){
    const g=doors[1],r=doors[2];
    for(const [at,name,points] of [
      [g,'Gabor Hall · Reception',[[.79,-3.52],[-.429,-3.52],[.82,-4.934]]],
      [r,'Eastside · Entrance',[[-3.335,-1.621]]],
      [r,'Eastside Restaurant and Bar',[[-5.19,-4.821],[-9,-3.19],[-15,-3.21],[-23,-4.56],[-25.81,-7.4],[-28.9,-4.69]]],
    ]){
      const top=world.surfaceAt(...at(.79,1));
      for(const point of points){
        const [x,z]=at(...point);
        assert.equal(world.placeAt(x,z,top),name,point.toString());
        assert.ok(world.sheltered({x,y:top+1.72,z}));
        assert.ok(!world.solidAt(x,z,top+.36));
        assert.equal(world.groundAt(x,z,top),top);
      }
    }
    const gLevel=world.surfaceAt(...g(.8,1.4)), rLevel=world.surfaceAt(...r(.8,1.4));
    for(const point of [[.77,-5.39],[-.63,-4.52],[-1.49,-4.47]]){
      assert.ok(world.solidAt(...g(...point),gLevel+.655));
    }
    for(let j=0;j<70;j++){
      assert.ok(world.solidAt(...r(-4.39-.025*j,-5.202),rLevel+.87),'gap behind the first till');
    }
    assert.ok(world.solidAt(...r(-12.392,-5.401),rLevel+.98));
    assert.ok(world.solidAt(...r(-24.422,-2.89),rLevel+.48));
    assert.ok(world.solidAt(...r(-16.069,-1.476),rLevel+.69));
  }
});

test('both rooms are batched on Low and High and have a working day and night lighting input',()=>{
  const counts=[];
  for(const {world} of [low,high]) {
    let faces=0,meshes=0;
    for(const label of ['Gabor Hall · Reception','Eastside Restaurant and Bar']){
      const group=world.group.getObjectByName(label);
      group.traverse(m=>{
        if(!m.isMesh)return;
        const g=m.geometry;
        for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
        faces+=(g.index?g.index.count:g.attributes.position.count)/3;
        meshes++;
      });
      const fittings=group.getObjectByName(label+' · interior fittings');
      const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}};
      fittings.material.onBeforeCompile(shader);
      for(const n of [0,1,0]){
        for(const update of world.nightHooks)update(n);
        assert.equal(shader.uniforms.uHallNight.value,n);
      }
    }
    counts.push(faces);
    assert.ok(meshes<23,meshes+' draws');
  }
  assert.ok(counts[0]<counts[1]&&counts[1]<65000,counts.join(', '));
});

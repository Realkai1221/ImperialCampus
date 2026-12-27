// The square’s south side from the garden, from the footway and across
// the short stone bridges over the lightwell.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,context,next){
  return next(aliases[s]?new URL(aliases[s],page).href:s,context);
}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {preparePrincesSouth,buildPrincesSouth,glazing}=await import('../web/src/princesSouth.js');
const {levelPrincesStreets}=await import('../web/src/princesStreets.js');
const buffer=readFileSync(new URL('data/terrain.bin',page));
const h=Float32Array.from(new Int16Array(buffer.buffer,buffer.byteOffset,buffer.byteLength/2),v=>v/10);
const length=Math.hypot(99.7,13.8), c=99.7/length,s=13.8/length;
const at=(u,v)=>[254.4+u*c-v*s,-30.3-u*s-v*c];

function sample(quality) {
  const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
  preparePrincesSouth(data);
  const world=Object.assign(Object.create(World.prototype),{
    data,bounds:data.bounds,quality,terrain:{...data.terrain,h:h.slice()},platforms:[],decks:[],nightHooks:[],
  });
  levelPrincesStreets(world.terrain);
  world.buildColliders();
  const labels=[];
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText:t=>labels.push(t)})})};
  let group;
  try { group=buildPrincesSouth(world,data); } finally {delete globalThis.document;}
  group.updateMatrixWorld(true);
  const ray=(u,y)=>{
    const [x,z]=at(u,5);
    return new THREE.Raycaster(new THREE.Vector3(x,y,z),new THREE.Vector3(s,0,c),0,5)
      .intersectObject(group,true)[0];
  };
  return {world,group,labels,ray};
}
const high=sample('high'), low=sample('low');

test('the three level roof edges share a datum, with the east and west hall returns intact',()=>{
  const {data}=high.world;
  const halls=data.buildings.filter(b=>['Falmouth Hall','Tizard Hall','Selkirk Hall'].includes(data.facades?.[b.fs]?.name));
  assert.equal(halls.length,3);
  const before=structuredClone(halls);
  preparePrincesSouth(data);
  assert.deepEqual(halls,before);
  for(const b of halls) {
    assert.equal(b.h+b.b,21.5);
    assert.equal(b.rs,0);
    assert.equal(data.facades[b.fs].recess,0);
  }
});

test('six levels of glazing, limestone screens, deep reveals and readable entry boards face the square',()=>{
  for(const {ray,labels} of [high,low]) {
    for(const name of ['Falmouth','Tizard','Selkirk','Imperial College Health Centre'])assert.ok(labels.includes(name));
    const x=length/24*10.5+.16;
    for(let j=0;j<6;j++) {
      const y=4.55+(j+.575)*(21.5-4.55)/6;
      const wall=ray(x+.94,y),glass=ray(x-.683,y);
      assert.equal(wall.object.name,'Southside · Limestone grid');
      assert.equal(glass.object.name,'Southside · Garden reflections');
      assert.ok(glass.distance-wall.distance>1);
    }
    for(const i of [2,10,18]) {
      const u=length/24*(i+.5);
      assert.equal(ray(u-1.572,high.world.heightAt(...at(u,2.895))+2.1).object.name,'Southside · Entrance boards');
    }
  }
});

test('all five front bridges admit the walker up to the closed doors and back for the full frontage',()=>{
  for(const {world} of [high,low]) {
    const points=[at(0,4.45)];
    for(const i of [2,8,10,16,18]) {
      const u=length/24*(i+.5), [x,z]=at(u,1.17);
      const g=world.heightAt(...at(u,2.895));
      assert.ok(Math.abs(world.groundAt(x,z,g)-g-.119)<.002);
      assert.ok(world.solidAt(x,z,Math.min(4.16,g+2.893)));
      assert.ok(!world.solidAt(x,z,g+1.7));
      assert.ok(world.solidAt(...at(u,.2),g+1));
      assert.ok(world.solidAt(...at(u+3.57,2.11),g+.63));
      points.push(at(u,4.45),[x,z],at(u,4.45));
    }
    points.push(at(length,4.45));
    const player=new Player(world,DEFAULT_LOOK);
    player.place(...points[0],world.surfaceAt(...points[0]));
    const p=player.pos;
    for(const [x,z] of [...points.slice(1),...points.reverse().slice(1)]) {
      const distance=()=>Math.hypot(p.x-x,p.z-z);
      for(let j=0;distance()>.068;j++) {
        assert.ok(j<690,'blocked at '+p.toArray()+' heading towards '+[x,z]);
        player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.x-x,p.z-z));
        assert.ok(player.onGround);
      }
    }
  }
});

test('stone, glass, rails, signs and downlights use five draw calls, with fewer details on low',()=>{
  for(const {group,world} of [high,low]) {
    assert.equal(group.children.length,5);
    for(const child of group.children) {
      if(child.instanceMatrix)assert.ok(child.instanceMatrix.array.every(Number.isFinite));
      for(const attr of Object.values(child.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
    }
    const light=group.getObjectByName('Southside · Recessed canopy lights').material;
    const day=light.emissiveIntensity;
    world.nightHooks.forEach(f=>f(1));
    assert.ok(light.emissiveIntensity>day);
  }
  const count=scene=>scene.group.getObjectByName('Southside · Reveals and railings').count;
  assert.ok(count(low)<count(high));
});

test('the two garden reflections use their own tree projections while sharing a shader',()=>{
  function view(east) {
    const m=glazing(false,high.world.data.trees,east);
    const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <emissivemap_fragment>'};
    m.onBeforeCompile(shader);
    const {uGarden,uGardenTangent,uGardenInward}=shader.uniforms;
    assert.ok(Math.abs(uGardenTangent.value.dot(uGardenInward.value))<1e-5);
    const pixels=uGarden.value.image.data;
    assert.ok(pixels.some((v,i)=>i%4===0 && v>0));
    assert.ok(pixels.some((v,i)=>i%4===2 && v>0));
    return {m,shader,pixels};
  }
  const south=view(false),east=view(true);
  assert.equal(south.m.customProgramCacheKey(),east.m.customProgramCacheKey());
  assert.equal(south.shader.fragmentShader,east.shader.fragmentShader);
  assert.notEqual(south.pixels,east.pixels);
  assert.ok(south.pixels.some((v,i)=>v!==east.pixels[i]));
});

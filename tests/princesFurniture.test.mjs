import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {preparePrincesFurniture,buildPrincesFurniture}=await import('../web/src/princesFurniture.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const h=Float32Array.from(new Int16Array(terrain.buffer,terrain.byteOffset,terrain.length/2),x=>x/10);
const original=data.furniture.slice();
preparePrincesFurniture(data);
const items=data.princesFurniture;

test('only park furniture is replaced, once, preserving the lamps on the surrounding streets',()=>{
  const rest=data.furniture.slice();
  preparePrincesFurniture(data);
  assert.deepEqual(data.furniture,rest);
  assert.equal(original.length-rest.length,4*(16+6+19));
  for(const [kind,n] of [['bench',16],['bin',6],['lamp',19+3]])
    assert.equal(items.filter(([k])=>k===kind).length,n);
  assert.ok(rest.some((x,i)=>i%4===1 && x===233.5 && rest[i+1]===-162.9));
});

const build=quality=>{
  const world=Object.assign(Object.create(World.prototype),{quality,data,
    terrain:{...data.terrain,h},propMat:new THREE.MeshLambertMaterial(),nightHooks:[]});
  world.buildColliders();
  const from=world.col.polys.length;
  const group=buildPrincesFurniture(world,data);
  group.updateMatrixWorld(true);
  return {group,world,colliders:world.col.polys.slice(from)};
};
const low=build('low'), high=build('high');

test('benches, bins and low lamps leave a metre either side of each walking line clear',()=>{
  for(const {colliders,world} of [low,high]) {
    assert.equal(colliders.length,items.length);
    for(const [,x,z] of items) {
      const ground=world.heightAt(x,z);
      assert.ok(world.solidAt(x,z,ground+.36));
      assert.ok(!world.solidAt(x,z,ground+1.28));
    }
    const paths=data.roads.filter(r=>r.k===4 && r.p[0]>=220 && r.p[0]<319 && r.p[1]>=-167 && r.p[1]<-45);
    assert.equal(paths.length,5);
    for(const {p} of paths) {
      for(let i=0;i<p.length-2;i+=2) {
        const x=p[i],z=p[i+1],dx=p[i+2]-x,dz=p[i+3]-z;
        const n=Math.ceil(Math.hypot(dx,dz)/.1);
        for(let j=0;j<=n;j++){
          const px=x+dx*j/n,pz=z+dz*j/n;
          const player=new THREE.Vector3(px,world.heightAt(px,pz),pz);
          world.col.resolve(player,1);
          assert.ok(Math.hypot(player.x-px,player.z-pz)<.001,'narrow path at '+[px,pz]);
        }
      }
    }
  }
});

test('contact shading follows sloping grass and the recessed panels light up at dusk',()=>{
  const triangleCount=scene=>scene.group.children.reduce((acc,{geometry:g})=>
    acc+(g.index?.count??g.attributes.position.count)/3,0);
  assert.ok(triangleCount(low)<triangleCount(high));
  assert.ok(triangleCount(high)<21000);
  for (const {group,world} of [low,high]) {
    assert.equal(group.children.length,3);
    const [,lamps,shadow]=group.children;
    const p=shadow.geometry.attributes.position;
    for(let i=0;i<p.count;i++)
      assert.ok(Math.abs(p.getY(i)-world.heightAt(p.getX(i),p.getZ(i))-.015)<.001);
    const initial=lamps.material.emissiveIntensity;
    world.nightHooks.forEach(fn=>fn(1));
    assert.ok(lamps.material.emissiveIntensity>initial+1);
  }
});

test('a view from the path sees daylight between the back slats and the recessed bin opening',()=>{
  for(const {world,group} of [high,low]) {
    const atHeight=(kind,y)=>{
      const [,x,z,a]=items.find(([k])=>k===kind);
      const origin=new THREE.Vector3(x+Math.sin(a),world.heightAt(x,z)+y,z+Math.cos(a));
      const ray=new THREE.Raycaster(origin,new THREE.Vector3(-Math.sin(a),0,-Math.cos(a)),0,1.5);
      return ray.intersectObject(group.children[0])[0]?.distance;
    };
    assert.ok(atHeight('bench',.543)>1.18);
    assert.equal(atHeight('bench',.589),undefined);
    assert.ok(atHeight('bin',.763)-atHeight('bin',.62)>.016);
  }
});

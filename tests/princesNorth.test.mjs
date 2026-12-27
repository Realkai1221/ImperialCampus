import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {buildPrincesNorth}=await import('../web/src/princesNorth.js');
const original=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const h=Float32Array.from(new Int16Array(terrain.buffer,terrain.byteOffset,terrain.length/2),x=>x/10);

function scene(quality) {
  const data=structuredClone(original);
  const world=Object.assign(Object.create(World.prototype),{
    data,quality,bounds:data.bounds,platforms:[],decks:[],nightHooks:[],terrain:{...data.terrain,h},
    propMat:new THREE.MeshLambertMaterial(),buildingMat:new THREE.MeshLambertMaterial(),
  });
  world.buildColliders();
  const labels=[];
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(t){labels.push(t);}})})};
  try {
    const group=buildPrincesNorth(world,data);
    group.updateMatrixWorld(true);
    return {world,group,labels};
  } finally {
    delete globalThis.document;
  }
}

const high=scene('high'), low=scene('low');
const wall=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
const gym=wall(214.2,-175.9,Math.atan2(8.1,52.4));
const weeks=wall(337.4,-192.1,Math.atan2(2.1,14.7));
const terrace=wall(284.3,-186.1,Math.atan2(4.3,33.5));
const cast=(mesh,[x,z],y=12,d=[0,-1,0])=>new THREE.Raycaster(
  new THREE.Vector3(x,y,z),new THREE.Vector3(...d).normalize()).intersectObject(mesh,true)[0];

test('the two Ethos ramps lead up to a level 4 metre landing by the glazed doors',()=>{
  const {world,group,labels}=high;
  assert.deepEqual(labels,['Ethos Sports Centre']);
  const stone=group.getObjectByName('Ethos, the stucco terrace and Weeks Hall');
  const sign=group.getObjectByName('Ethos Sports Centre');
  const entrance=cast(sign,gym(27.325,4),8.01,[-8.1,0,-52.4]);
  assert.ok(entrance && Math.abs(entrance.distance-3.64)<.02);
  for(const side of [-1,1]){
    let last=4;
    for(let i=0;i<=200;i++) {
      const p=gym(27.325+side*(19.96-i*.0998),1.841);
      const y=world.groundAt(...p,5);
      const hit=cast(stone,p,6.88);
      assert.ok(y>=last-.001);
      assert.ok(hit&&Math.abs(y-hit.point.y)<.04,`mismatch at ${p} ${y} vs ${hit?.point.y}`);
      assert.ok(!world.solidAt(...p,y+1.7));
      if(i>180)assert.equal(y,5.09);
      last=y;
    }
  }
  assert.ok(world.solidAt(...gym(27.325,2.52),5.52));
});

test('walk both directions along the ramps and approach from the garden street',()=>{
  const {world}=high;
  const player=new Player(world,DEFAULT_LOOK);
  const route=[[5.3,5.8],[6.35,1.85],[27.32,1.85],[48.52,1.85],[49.7,5.8]].map(p=>gym(...p));
  player.place(...route[0],world.surfaceAt(...route[0]));
  for(const [x,z] of [...route.slice(1),...route.reverse().slice(1)]){
    const p=player.pos;
    for(let i=0;Math.hypot(x-p.x,z-p.z)>.09;i++) {
      assert.ok(i<515,`blocked at ${p.x},${p.z} towards ${x},${z}`);
      player.update(1/60,{moveX:0,moveY:1,consume:()=>false},Math.atan2(p.x-x,p.z-z));
      assert.ok(player.onGround);
      assert.ok(!world.solidAt(p.x,p.z,p.y+1.67));
    }
  }
});

test('the terrace porches have three steps, with solid columns clear of the treads',()=>{
  const {world}=high;
  const u=Math.hypot(33.5,4.3)/24;
  for(let j=0;j<3;j++){
    assert.ok(Math.abs(world.groundAt(...terrace(u,.17+2.08-.328*j),5)-(4.652-(2-j)*.157))<.001);
  }
  assert.ok(world.solidAt(...terrace(u+1.053,1.453),6.11));
  assert.ok(!world.solidAt(...terrace(u,1.453),6.11));
  const glass=high.group.getObjectByName('North side glazing');
  const head=offset=>cast(glass,terrace(3*u+offset,3),13.794,[-4.3,0,-33.5]);
  assert.ok(head(.163));
  assert.equal(head(.642),undefined);
});

test('Weeks Hall has four projecting bays with eight glazed floors above the recessed lobby',()=>{
  for(const {group} of [high,low]){
    const dir=[-2.1,0,-14.7];
    const bay=(Math.hypot(14.7,2.1)-.21)/4;
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const y=7.31+i*2.914+1.38;
      const mullion=cast(group,weeks(.105+j*bay,2),y,dir);
      const pane=cast(group,weeks(.105+(j+.25)*bay,2),y,dir);
      assert.ok(mullion.distance<1.02);
      assert.equal(pane.object.name,'North side glazing');
      assert.ok(pane.distance-mullion.distance>.76);
    }
    assert.ok(cast(group,weeks(16.52,-5.307),40).point.y>33);
  }
});

test('the north façades share five draw calls, with daylight and evening lighting',()=>{
  function stats({group,world}) {
    assert.equal(group.children.length,5);
    const lamp=group.getObjectByName('Ethos strip lights').material;
    for(const fn of world.nightHooks)fn(0);
    const day=lamp.emissiveIntensity;
    for(const fn of world.nightHooks)fn(1);
    assert.ok(lamp.emissiveIntensity>day);
    let total=0;
    for(const mesh of group.children) {
      const geometry=mesh.geometry;
      for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
      total+=(geometry.index?.count??geometry.attributes.position.count)/3;
    }
    return total;
  }
  const hi=stats(high),lo=stats(low);
  assert.ok(lo<hi);
  assert.ok(hi<30000,String(hi));
});

test('the west edge of Weeks has a recessed strip of glazing between roof fins',()=>{
  const {group}=high;
  const direction=[14.7,0,-2.1];
  const stone=group.getObjectByName('Ethos, the stucco terrace and Weeks Hall');
  const glass=group.getObjectByName('North side glazing');
  for(const v of [-.201,-5.35]) {
    const pier=cast(stone,weeks(-1.3,v),19.65,direction);
    const cap=cast(stone,weeks(-.327,v),39);
    assert.ok(pier.distance<.69 && cap.point.y>34);
  }
  const window=cast(glass,weeks(-1.3,-2.78),19.65,direction);
  assert.ok(window.distance>1.11 && window.distance<1.25);
});

test('the daylight shaders retain the shared interior lighting and garden reflections',()=>{
  const north=high.group;
  const glass=north.getObjectByName('North side glazing').material;
  const panels=north.getObjectByName('Ethos, the stucco terrace and Weeks Hall').material;
  assert.notEqual(glass.customProgramCacheKey(),panels.customProgramCacheKey());
  for (const [material,token] of [[glass,'vGardenPoint'],[panels,'vNorthWall']]) {
    const program={vertexShader:THREE.ShaderLib.lambert.vertexShader,
      fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};
    material.onBeforeCompile(program);
    assert.ok(program.vertexShader.includes(token+'='));
    if(material===glass) {
      assert.ok(program.fragmentShader.includes('garden=gardenPlane('));
      assert.ok(program.uniforms.uNight);
    } else assert.ok(program.fragmentShader.includes('northFleck('));
  }
});

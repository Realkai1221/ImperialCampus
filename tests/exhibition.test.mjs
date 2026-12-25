import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html', import.meta.url);
const imports = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({
  resolve(name, context, next) {
    return next(imports[name] ? new URL(imports[name], page).href : name, context);
  },
});
const THREE = await import('three');
const { Player, DEFAULT_LOOK } = await import('../web/src/player.js');
const { World } = await import('../web/src/world.js');
const { buildExhibition, prepareExhibition } = await import('../web/src/exhibition.js');
const data = JSON.parse(readFileSync(new URL('data/world.json', page)));
const before = structuredClone(data);
prepareExhibition(data);
const heights = readFileSync(new URL('data/terrain.bin', page));
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, platforms: [], decks: [], quality: 'high', nightHooks: [],
  propMat: new THREE.MeshLambertMaterial(),
  terrain: { ...data.terrain, h: Float32Array.from(
    new Int16Array(heights.buffer, heights.byteOffset, heights.byteLength / 2), h => h / 10) },
});
world.buildColliders();
// Node has no canvas. The lettering texture is the only DOM dependency.
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) };
const model = buildExhibition(world, data);
delete globalThis.document;
model.updateMatrixWorld(true);
const pos = (u,v,y=0) => new THREE.Vector3(u,y,v).applyMatrix4(model.matrixWorld);
const blocked = (u,v) => {
  const p = pos(u,v,1.4);
  return world.solidAt(p.x,p.z,p.y);
};

test('the colonnade and glazing are solid while the frontage and vestibule are walkable', () => {
  for (let i=-4; i<=7; i++) {
    assert.equal(blocked(i*6.55,5.06), true);
    assert.equal(blocked(i*6.55,6.8), false);
  }
  for (const v of [-2.86,-1.5,0,1.5]) assert.equal(blocked(-2.4,v), false);
  for (const [u,v] of [[-5,0],[2,0],[-5.44,-1.5],[-2.4,-10],[2.08,-10.73],[2.31,-18],[7.48,-19]]) {
    assert.equal(blocked(u,v),true,`expected obstruction at ${u},${v}`);
  }
  assert.equal(blocked(27,1.2), true);
  assert.equal(blocked(27,2.0), false);
  assert.equal(blocked(-1.1,-1), false);
});

test('both approaches climb the visible granite treads and meet the door landing', () => {
  const ray = new THREE.Raycaster();
  for (const u of [-2.85,2.31]) {
    let h = -Infinity;
    for(let i=0; i<6; i++) {
      const p = pos(u,4.29-i*0.43,1.9);
      assert.equal(blocked(u,4.29-i*0.43),false);
      const height = world.groundAt(p.x,p.z,p.y);
      assert.ok(height > h && (i===0 || height-h <= 0.15));
      ray.set(p,new THREE.Vector3(0,-1,0));
      const hit = ray.intersectObject(model)[0];
      assert.ok(Math.abs(hit.point.y-height) < 0.01);
      h=height;
    }
    assert.ok(Math.abs(h - pos(0,0,0.86).y)<0.01);
  }
});

test('the model batches street details and responds to sunset', () => {
  assert.ok(model.children.length<=14);
  let verts=0;
  for (const obj of model.children) {
    const p = obj.geometry.attributes.position;
    verts += p.count;
    assert.ok(p.array.every(Number.isFinite));
  }
  assert.ok(verts < 118000,`vertex count ${verts}`);
  const lit = model.children.find(o => o.material.customProgramCacheKey()==='exhibition-lights-v1');
  world.nightHooks[0](0);
  const day = lit.material.emissiveIntensity;
  world.nightHooks[0](1);
  assert.ok(lit.material.emissiveIntensity > day);
});

test('only the surveyed entrance and City & Guilds volumes change, preserving the roof profile', () => {
  const changed = data.buildings.filter((b,i) => b.r[0].length !== before.buildings[i]?.r[0].length);
  assert.equal(changed.length,3);
  assert.ok(changed.every(b=>data.facades[b.fs].name==='City & Guilds Building'));
  assert.equal(changed.filter(b=>!b.m).length,2);
  assert.equal(data.colliders.length,before.colliders.length+1);
  const edited=before.colliders.filter((c,i)=>c.b!==data.colliders[i].b || c.p.length!==data.colliders[i].p.length);
  assert.equal(edited.length,4);
  for (const old of edited) {
    const b=before.buildings.find(b=>b.r[0].length===old.p.length && b.r[0].every((v,i)=>v===old.p[i]));
    assert.ok(['City & Guilds Building','Imperial College Main Entrance'].includes(data.facades[b.fs].name));
  }
  // Returns under the open roof and behind the sign belong to the steel
  // structure and stair. Preserve all other trees in their original order.
  const retained=[];
  for(let i=0;i<before.trees.length;i+=4){
    const row=before.trees.slice(i,i+4);
    const p=model.worldToLocal(new THREE.Vector3(row[0],0,row[1]));
    if(p.x<=-33 || p.x>=-10.37 || p.z<=-23 || p.z>=0) retained.push(...row);
  }
  assert.equal(before.trees.length-retained.length,40);
  assert.deepEqual(data.trees,retained);
  const ray = new THREE.Raycaster();
  for (const [v,expected] of [[-6,26],[-15,26.5],[-24,26]]) {
    ray.set(pos(29,v,40),new THREE.Vector3(0,-1,0));
    const h = ray.intersectObject(model)[0].point.y;
    assert.ok(Math.abs(h-expected)<0.24);
  }
});

test('automatic leaves clear the opening in both directions and close after the visitor leaves',()=>{
  const east=model.getObjectByName('Exhibition Road · north leaf');
  const west=model.getObjectByName('Dalby Court · south leaf');
  world.updateEntrance(pos(-2.4,0,0.86),1/60,false);
  assert.ok(east.position.x>2);
  assert.equal(Math.abs(west.position.x),0);
  world.updateEntrance(pos(7.52,-40.29,2),2,false);
  assert.equal(east.position.x,0);
  assert.ok(west.position.x < -1.9);
  world.updateEntrance(pos(0,-19,1),2,false);
  assert.equal(Math.abs(west.position.x),0);
});

test('the stone floor, ten stair treads and sloping alternative meet the deck at 4.07 m',()=>{
  const ray=new THREE.Raycaster(), down=new THREE.Vector3(0,-1,0);
  for (const u of [3.3,7.52]) {
    let prev=null, steps=0;
    for(let i=0;i<150;i++) {
      const p=pos(u,-25.5-i*0.09,3.32);
      const h=world.foyerHeight(p.x,p.z);
      assert.ok(!world.solidAt(p.x,p.z,h+0.42));
      assert.ok(Math.abs(world.groundAt(p.x,p.z,h)-h)<0.001);
      assert.equal(world.surfaceAt(p.x,p.z),h);
      if (prev!==null) {
        assert.ok(h>=prev && h-prev<=(u<4 ? 0.016:0.17));
        if (h-prev>0.08) steps++;
      }
      ray.set(p,down);
      const hit=ray.intersectObject(model)[0];
      assert.ok(Math.abs(hit.point.y-h)<0.012,`${u} sample ${i}, expected ${h}, got ${hit.point.y}`);
      prev=h;
    }
    assert.equal(steps,u<4 ? 0 : 10);
    assert.equal(prev,4.07);
  }
});

function follow(route,maxStep) {
  const player=new Player(world,DEFAULT_LOOK);
  const p=pos(...route[0]);
  player.place(p.x,p.z,world.surfaceAt(p.x,p.z));
  const ray=new THREE.Raycaster();
  for (const [u,v] of route.slice(1)) {
    const target=pos(u,v);
    for (let n=0; n<=400; n++) {
      const dx=target.x-player.pos.x, dz=target.z-player.pos.z;
      const d=Math.hypot(dx,dz);
      if (d<0.064) break;
      assert.ok(n<400,`unable to reach ${u},${v}, stopped at ${model.worldToLocal(player.pos.clone()).toArray()}`);
      const prev=player.pos.y;
      player.update(1/60,{moveX:dx/d,moveY:-dz/d,consume:()=>false},0);
      assert.ok(player.onGround && Math.abs(player.pos.y-prev)<maxStep);
      world.updateEntrance(player.pos,1/60,false);
      if (n%8===0) {
        model.updateMatrixWorld();
        const eye=player.pos.clone();
        eye.y+=1.72;
        ray.set(eye,new THREE.Vector3(dx/d,0,dz/d));
        ray.far=Math.min(d,0.29);
        assert.equal(ray.intersectObject(model).length,0,`blocked sightline approaching ${u},${v}`);
      }
    }
    if (v < -39) assert.equal(player.pos.y,4.07);
  }
  return player.pos;
}

test('walk through both vestibule doors, round reception and out to Dalby Court, then return by ramp',()=>{
  const common=[[-2.4,8],[-2.4,-6],[4.7,-9],[5.3,-22]];
  follow([...common,[7.52,-27.5],[7.52,-41.12],[7.52,-39.1],[3.3,-39.1],[3.3,-25],...common.reverse()],0.18);
});

test('walk in from the north without using steps at either entrance',()=>{
  const p=follow([[18.2,2.63],[7.3,2.63],[7.1,1.45],[-1.2,1.45],[-1.2,-5.3],
    [4.2,-9],[4.7,-21.2],[3.3,-25],[3.3,-39.1],[7.52,-39.1],[7.52,-41.12]],0.035);
  assert.equal(p.y,4.07);
});

test('overhead camera collisions leave the full route clear at eye height',()=>{
  for (const [u,v,h] of [[-1.2,-1.4,2.95],[4.41,-12.06,3.31],[5,-16,4.36],[7.52,-40.6,2.89]]) {
    const {x,z}=pos(u,v), floor=world.surfaceAt(x,z);
    assert.equal(world.solidAt(x,z,floor+1.72),false);
    assert.equal(world.solidAt(x,z,floor+h),true);
  }
});

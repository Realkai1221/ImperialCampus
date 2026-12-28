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
const {buildExhibition,prepareExhibition}=await import('../web/src/exhibition.js');
const {buildForum,prepareForum}=await import('../web/src/forum.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareExhibition(data);
prepareForum(data);
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const world=Object.assign(Object.create(World.prototype),{
  data,quality:'high',bounds:data.bounds,platforms:[],nightHooks:[],decks:[],
  terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},paintShade(){return {};},
  group:new THREE.Group(),buildingMat:new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),
  propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  shadeUniforms:{shadeMap:{},shadeBox:{value:new THREE.Vector4()}},
});
world.buildColliders();
const buildings=data.buildings;
data.buildings=buildings.filter(b=>b.openings);
world.buildBuildings();
data.buildings=buildings;
const ctx=new Proxy({measureText:s=>({width:s.length*24})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const entrance=buildExhibition(world,data);
const forum=buildForum(world,data);
const terrainMesh=world.buildTerrainMesh();
delete globalThis.document;
world.group.add(entrance,forum);
world.group.updateMatrixWorld(true);
const {G,LG}=world.businessLevels;
const pos=(u,v,y=G)=>entrance.localToWorld(new THREE.Vector3(u,y-entrance.position.y,v));
const zero={moveX:0,moveY:0,consume:()=>false};
const up=new THREE.Vector3(0,1,0),down=up.clone().negate();

test('the Business School pin is at the internal G doors and the dash leads onto the bridge',()=>{
  const label='Imperial College Business School';
  const e=data.entrances.find(e=>e.n===label),p=pos(27.591,-18.577);
  const dash=data.dash.find(t=>t.n===label);
  assert.ok(Math.hypot(e.x-p.x,e.z-p.z)<.001);
  assert.equal(world.surfaceAt(e.x,e.z),G);
  assert.equal(world.surfaceAt(dash.x,dash.z),G);
  assert.ok(!world.solidAt(dash.x,dash.z,G+1.72));
  assert.ok(!world.solidAt(e.x,e.z,G+1.72));
  const doors=forum.getObjectByName('Business School · G');
  world.updateEntrance(p,1/60,false);
  doors.updateMatrixWorld(true);
  const wall=new THREE.Raycaster(pos(25.1,-18.577,G+1.72),pos(27,-18.577).sub(pos(25,-18.577)).normalize(),0,4);
  assert.equal(wall.intersectObject(world.group,true).length,0);
});

test('reception opens into the atrium and the slope ends at a full-height glass screen',()=>{
  const x=pos(9.7,-7.14,G+1.64),z=pos(31.143,-8.79,G+1.64);
  const view=new THREE.Raycaster(x,z.clone().sub(x).normalize());
  const hit=view.intersectObject(world.group,true).find(h=>h.point.y>G+1.5);
  assert.equal(hit.object.name,'Business School · circular lecture theatres');
  assert.ok(Math.abs(x.distanceTo(z)-hit.distance-7.405)<.01);
  for(let u=8.3;u<45.89;u+=.27){
    const a=pos(u,1.3);
    assert.ok(world.solidAt(a.x,a.z,G+1.2));
    const b=pos(u,2.86);
    assert.ok(!world.solidAt(b.x,b.z,G+.51));
  }
});

test('the terrace, Forum and two levels of the lift lobby stay separate below the street',()=>{
  for(const [u,v] of [[12.939,-5.21],[24.74,-18.33],[36.733,-19.98],[41.721,-18.792]]){
    const p=pos(u,v);
    assert.equal(world.surfaceAt(p.x,p.z),G);
    for(const level of [LG,G]){
      assert.equal(world.surfaceAt(p.x,p.z,level),level);
      assert.equal(world.groundAt(p.x,p.z,level),level);
      assert.ok(world.sheltered({x:p.x,y:level+1.72,z:p.z}));
      assert.ok(!world.solidAt(p.x,p.z,level+1.72));
    }
    const ray=new THREE.Raycaster(pos(u,v,G+1),down,0,9);
    assert.equal(ray.intersectObject(terrainMesh).length,0);
  }
  const outside=new THREE.Raycaster(pos(20.12,3.123,G+1),down,0,9);
  assert.equal(outside.intersectObject(terrainMesh).length,1);
});

function follow(route,count) {
  for(const path of [route,[...route].reverse()]){
    const p=pos(...path[0]),player=new Player(world,DEFAULT_LOOK);
    player.place(p.x,p.z,p.y);
    let steps=0,frame=0;
    for(const [u,v]of path.slice(1)){
      const target=pos(u,v);
      for(let i=0;;i++){
        const {x,y,z}=player.pos,dx=target.x-x,dz=target.z-z,len=Math.hypot(dx,dz);
        if(len<.062)break;
        assert.ok(i<380,'stuck heading for '+[u,v]);
        player.update(1/60,{...zero,moveX:dx/len,moveY:-dz/len},0);
        if(Math.abs(y-player.pos.y)>.091)steps++;
        assert.ok(player.onGround);
        assert.ok(!world.solidAt(x,z,y+1.71));
        if(++frame%7===0){
          const sample=new THREE.Vector3(x,y+.071,z);
          const ray=new THREE.Raycaster(sample,up.clone(),0,1.685);
          assert.deepEqual(ray.intersectObject(world.group,true).map(h=>h.object.name),[],'headroom near '+[u,v]);
          ray.set(sample,down);ray.far=.094;
          assert.ok(ray.intersectObject(forum,true).length,'no floor at '+[u,v]);
        }
      }
    }
    assert.equal(steps,count);
    assert.ok(Math.abs(player.pos.y-path.at(-1)[2])<.001);
  }
}

test('both flights and the way round the theatre drum work in both directions',()=>{
  follow([[15.451,-17.768,G],[21.922,-17.394],[21.91,-7.339],[19.973,-6.781,LG]],24);
  follow([[39.248,-18.029,G],[40.946,-16.698],[40.934,-10.839],[42.73,-10.823],
    [42.72,-16.82],[41.498,-18.265],[36.737,-18.261,LG]],24);
  follow([[16.741,-.125,LG],[24.577,.128],[28,.711],[34,.536],[38.863,.247],[40.537,-.457],
    [42.127,-2.152],[42.29,-6.42],[44.987,-8.58,LG]],0);
});

test('the three Forum cars travel between the lobby and the café without crossing a floor or wall',()=>{
  const player=new Player(world,DEFAULT_LOOK),lift=world.businessLift;
  for(const u of [34.128,36.733,39.338])for(const instant of [false,true]){
    const start=pos(u,-19.927);
    player.place(start.x,start.z,G);
    for(const target of [LG,G]){
      assert.ok(lift.prompt(player.pos).includes(target===LG?'LG':'Level G'));
      assert.ok(lift.start(player,instant));
      let t=0;
      while(lift.update(player,1/60)){
        assert.ok(t++<492);
        if(lift.inside&&t%18===0){
          forum.updateMatrixWorld(true);
          const ray=new THREE.Raycaster(player.pos.clone().addScaledVector(up,.063),up,0,1.679);
          assert.deepEqual(ray.intersectObject(world.group,true).map(h=>h.object.name),[]);
        }
      }
      assert.equal(t===0,instant);
      assert.ok(Math.abs(player.pos.y-target)<.001);
      const saved=player.pos.clone();
      player.update(1/60,zero,0);
      assert.ok(player.onGround&&player.pos.distanceTo(saved)<.001);
    }
  }
});

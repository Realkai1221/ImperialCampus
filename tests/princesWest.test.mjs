import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {buildPrincesWest}=await import('../web/src/princesWest.js');
const {BuildingBuilder}=await import('../web/src/geom.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const rows=[187,186,190,185,184,189,183,179,182];
const backing=rows.concat([1693,1694,1695,1696,1701]).map(i=>data.buildings[i]);
const original=structuredClone(backing);
const bb=new BuildingBuilder();
for(const b of backing)bb.addBuilding(b,data.facades);
const wall=new THREE.Mesh(bb.geometry(),new THREE.MeshLambertMaterial());
function sample(quality) {
  const obstacles=[];
  const world={quality,propMat:new THREE.MeshLambertMaterial(),buildingMat:new THREE.MeshLambertMaterial(),
    addCollider(r,y0,y1){obstacles.push({r,y0,y1});}};
  const group=buildPrincesWest(world,data);
  group.updateMatrixWorld(true);
  return {group,obstacles};
}
const high=sample('high'),low=sample('low');

test('the garden elevations follow the nine rear walls and leave Exhibition Road untouched',()=>{
  assert.deepEqual(backing,original);
  for(const {obstacles} of [high,low]) {
    assert.equal(obstacles.length,rows.length);
    for(const [i,{r,y0,y1}] of obstacles.entries()) {
      const p=backing[i].r[0];
      assert.ok(y1>y0);
      for(const [x,z] of r.slice(0,2)) {
        assert.ok(p.some((a,k)=>k%2===0&&Math.hypot(a-x,p[k+1]-z)<.01));
      }
      for(const [x,z] of r) {
        const edge=216.8+(160+z)*15.5/117;
        assert.ok(edge-x>6.5,'obstruction near the stone garden rail or gate');
      }
    }
  }
});

test('the original shell never obscures the sashes on the upper floors',()=>{
  const {group}=high,glass=group.getObjectByName('West garden sash windows');
  const pos=glass.geometry.attributes.position;
  assert.equal(pos.count,6*6*30);
  for(let i=0;i<pos.count;i+=6) {
    const left=new THREE.Vector3().fromBufferAttribute(pos,i);
    if(left.y<3)continue;
    const target=left.clone().lerp(new THREE.Vector3().fromBufferAttribute(pos,i+2),.263);
    target.y=THREE.MathUtils.lerp(left.y,pos.getY(i+2),.721);
    const ray=new THREE.Raycaster(target.clone().add(new THREE.Vector3(10,0,0)),new THREE.Vector3(-1,0,0));
    const hit=ray.intersectObjects([group,wall],true)[0];
    assert.equal(hit?.object.name,glass.name,'obscured at '+target.toArray());
  }
});

test('both levels of detail use two draw calls and stay under ten thousand triangles',()=>{
  function count({group}) {
    assert.equal(group.children.length,2);
    let total=0;
    for(const m of group.children){
      for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
      total+=m.geometry.attributes.position.count/3;
    }
    assert.ok(total<10000,String(total));
    return total;
  }
  assert.ok(count(low)<count(high));
});

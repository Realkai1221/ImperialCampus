import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const imports = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next) { return next(imports[s] ? new URL(imports[s],page).href : s,c); }});
const THREE = await import('three');
const {buildLawn,prepareLawn} = await import('../web/src/lawn.js');
const {prepareSherfield} = await import('../web/src/sherfield.js');
const {LIBRARY_GLASS} = await import('../web/src/libraryWings.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareSherfield(data,data.decks.find(d=>d.n==='Dalby Court').y);
prepareLawn(data);
globalThis.document = {createElement:()=>({getContext:()=>({fillText(){},fillRect(){}})})};
const base = -.7;

function elevation(scene,x,z,angle,bay=1) {
  const c=Math.cos(angle),s=Math.sin(angle);
  return (u,h,v=1.15) => {
    const origin=new THREE.Vector3(x+c*u*bay+s*v,h+base,z-s*u*bay+c*v);
    const ray=new THREE.Raycaster(origin,new THREE.Vector3(-s,0,-c));
    const hit=ray.intersectObject(scene)[0];
    assert.ok(hit,'missing wall at '+[u,h]);
    const colour=hit.object.geometry.attributes.color;
    return {name:hit.object.name,depth:v-hit.distance,marker:colour?.getZ(hit.face.a)};
  };
}

for (const quality of ['low','high']) {
  const world={data,quality,surfaceAt:()=>base,propMat:new THREE.MeshLambertMaterial(),
    buildingMat:new THREE.MeshLambertMaterial(),nightHooks:[],addShrubs(){},addCollider(){},addPlatform(){}};
  const group=buildLawn(world,data);
  const south=elevation(group,-64.4,41,Math.atan2(34,-4),Math.hypot(4,34)/18);
  const north=elevation(group,-74.9,7.8,Math.atan2(26.74,-3.3),Math.hypot(3.3,26.74)/13);
  const cafe=elevation(group,-64.65,1.8,1.694);
  test(quality+' · both aggregate wings have inset slits and a distinct upper elevation',()=>{
    for (const face of [north,south]) {
      for (const y of [6.6,10.6]) {
        const pier=face(6.5,y), slot=face(6,y);
        assert.equal(pier.name,'Aggregate panels');
        assert.equal(slot.name,'Glazing');
        assert.ok(pier.depth-slot.depth>.24);
      }
      assert.equal(face(6.5,18).name,'Glazing');
    }
    assert.equal(north(6.5,14.4).name,'Aggregate panels');
    assert.equal(north(6,14.4).name,'Glazing');
    assert.equal(south(6.5,14.4).name,'Glazing');
  });

  test(quality+' · café glass is behind the sill and the closed doors project in front of the garden windows',()=>{
    const blue=new THREE.Color(LIBRARY_GLASS).b;
    const window=cafe(8.3,1.55,-3.95);
    assert.ok(Math.abs(window.marker-blue)<.001);
    assert.ok(cafe(8.3,.68,-3.95).depth-window.depth>.15);
    assert.ok(cafe(8.3,3.53,-3.95).depth-window.depth>.17);
    const plain=south(7.5,1.53);
    assert.ok(Math.abs(plain.marker-blue)<.001);
    for (const door of [9.09,12.25]) {
      const top=south(door,1.53);
      assert.ok(top.depth-plain.depth>.105);
      assert.ok(Math.abs(top.marker-blue)<.001);
    }
    assert.ok(south(12.25,.83).marker<.1);
    assert.ok(Math.abs(south(9.09,.83).marker-blue)<.001);
  });
}

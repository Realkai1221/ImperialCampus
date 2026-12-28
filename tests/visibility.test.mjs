import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); }});
const THREE = await import('three');
const { groundStrips, instanceViews, campusVisibility } = await import('../web/src/visibility.js');

function eye(x, span = 4) {
  const camera = new THREE.OrthographicCamera(-span, span, span, -span, 1, 60);
  camera.position.set(x, 0, 10);
  camera.updateMatrixWorld();
  return camera;
}
function view(x, span) {
  const c = eye(x, span);
  return new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
}

test('paving and the indexed ground retain triangle order through turns, gaps and overlapping layers',()=>{
  for(const indexed of [true,false]) {
    const g = new THREE.BufferGeometry();
    const vertices = [], full = [];
    for (const x of [-400, 215, 215, 900, -400, -715, 215]) {
      const j = vertices.length / 3;
      vertices.push(x,1,0, x+1,0,0, x,0,-1);
      full.push(...(indexed ? [j,j+2,j+1] : [j,j+1,j+2]));
    }
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    if (indexed) g.setIndex(full);
    const select = groundStrips(g);
    for (const [x,w] of [[215,4],[215,4],[-400,4],[0,1200],[0,5],[-715,300],[900,4],[0,1200]]) {
      select(view(x,w));
      const keep = full.filter(k=>Math.abs(vertices[k*3]-x)<=w);
      assert.deepEqual([...g.index.array.slice(0,g.drawRange.count)],keep);
      const version = g.index.version;
      select(view(x,w));
      assert.equal(g.index.version,version,'a stationary camera should not write the index again');
    }
  }
});

function trees() {
  const source = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 4);
  source.castShadow = true;
  source.customDepthMaterial = new THREE.MeshDepthMaterial();
  const m = new THREE.Matrix4();
  [-72,0,80].forEach((x,i)=>{
    source.setMatrixAt(i,m.makeTranslation(x,0,0));
    source.setColorAt(i,new THREE.Color(i===0?1:0,i===1?1:0,i===2?1:0));
  });
  source.setMatrixAt(3,m.makeScale(0,0,0)); // omitted under a building
  const group = new THREE.Group();
  group.add(source);
  return {source,group};
}
function positions(mesh) {
  return Array.from({length:mesh.count},(_,i)=>mesh.instanceMatrix.array[i*16+12]);
}

test('the mirror, camera and two sun views can all see different trees in the same frame',()=>{
  const {source,group} = trees();
  const shadows = [-72,80].map(x=>({camera:eye(x),getFrustum:()=>view(x)}));
  const select = instanceViews(source,shadows);
  const [main,a,b] = group.children;
  const cast = (mesh,camera)=>{
    mesh.onBeforeShadow(null,mesh,null,camera);
    const result = positions(mesh);
    mesh.onAfterShadow(null,mesh,null,camera);
    assert.equal(mesh.count,0);
    return result;
  };
  select(view(80),false);
  assert.deepEqual(positions(main),[80]);
  assert.equal(a.visible || b.visible,false);
  select(view(0),true);
  assert.deepEqual(positions(main),[0]);
  assert.deepEqual([...main.instanceColor.array.slice(0,3)],[0,1,0]);
  assert.equal(main.castShadow,false);
  assert.equal(a.customDepthMaterial,source.customDepthMaterial);
  assert.deepEqual(cast(a,shadows[0].camera),[-72]);
  assert.deepEqual(cast(b,shadows[0].camera),[]);
  assert.deepEqual(cast(b,shadows[1].camera),[80]);
  const far = eye(0,400);
  for (const mesh of [a,b]) assert.deepEqual(cast(mesh,far),[]);
  assert.deepEqual(positions(source),[-72,0,80,0]);
});

test('changes of colour, season, visibility and trunk distance refresh exactly the surviving rows',()=>{
  const {source,group} = trees();
  const select = instanceViews(source,[]);
  const [main] = group.children;
  select(view(0,160),false);
  assert.deepEqual(positions(main),[-72,0,80]);
  const version = main.instanceMatrix.version;
  select(view(0,160),false);
  assert.equal(main.instanceMatrix.version,version);
  source.visible = false;
  select(view(0),false);
  assert.ok(!main.visible);
  source.setMatrixAt(1,new THREE.Matrix4().makeTranslation(1,0,0));
  source.instanceMatrix.needsUpdate = true;
  source.visible = true;
  select(view(0),false);
  assert.ok(main.visible);
  assert.deepEqual(positions(main),[1]);
  source.setColorAt(1,new THREE.Color(1,0,1));
  source.instanceColor.needsUpdate = true;
  select(view(0),false);
  assert.deepEqual([...main.instanceColor.array.slice(0,3)],[1,0,1]);
  source.count = 1;
  select(view(0),false);
  assert.equal(main.visible,false);
  select(view(-72),false);
  assert.deepEqual(positions(main),[-72]);
});

test('an animated leaf corner may enter the frame before its centre',()=>{
  const {source,group} = trees();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3));
  g.setAttribute('corner',new THREE.Float32BufferAttribute([.5,.5],2));
  source.geometry = g;
  const select = instanceViews(source,[]);
  select(view(4.728),false);
  assert.deepEqual(positions(group.children[0]),[0]);
  select(view(4.8),false);
  assert.equal(group.children[0].visible,false);
});

test('a return from a sealed room or the reflection camera recomputes the real sun frustum',()=>{
  const {source,group} = trees();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.position.set(80,0,10);
  sun.target.position.set(80,0,0);
  const scene = new THREE.Scene();
  scene.add(sun,sun.target,group);
  const world = {group,groundLayers:[],localDetails:[source]};
  campusVisibility(scene,world,{sun});
  const shadowMap = {enabled:true,autoUpdate:false,needsUpdate:false};
  const render = x=>{scene.updateMatrixWorld();scene.onBeforeRender({shadowMap},scene,eye(x));};
  const [main,shadow] = group.children;
  render(-72);
  assert.deepEqual(positions(main),[-72]);
  assert.ok(!shadow.visible);
  group.visible = false;
  render(0);
  group.visible = shadowMap.autoUpdate = true;
  render(0);
  assert.deepEqual(positions(main),[0]);
  shadow.onBeforeShadow(null,shadow,null,sun.shadow.camera);
  assert.deepEqual(positions(shadow),[80]);
  shadow.onAfterShadow();
});

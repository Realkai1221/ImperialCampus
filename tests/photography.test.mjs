import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); }});
const THREE = await import('three');
const { campusRenderer } = await import('../web/src/photography.js');
const { sashGlass,roomPane } = await import('../web/src/glazing.js');
const { buildingUniforms } = await import('../web/src/geom.js');

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62,1.6,.3,3000);
function recorder({hdr=true,complete=true,samples=[4]}={}) {
  const gl = {
    getInternalformatParameter:()=>samples, FRAMEBUFFER_COMPLETE:1,
    checkFramebufferStatus:()=>Number(complete),
  };
  const calls=[];
  let target=null;
  return {
    extensions:{has:()=>hdr},getContext:()=>gl,calls,
    info:{reset(){},autoReset:true}, size:[800,500],
    getDrawingBufferSize(out){ return out.set(...this.size); },
    setRenderTarget(t){target=t;},
    render(object,camera){ calls.push({object,camera,target,material:object.material}); },
  };
}

test('direct rendering for lower settings, unsupported HDR, missing MSAA and incomplete targets',()=>{
  for (const [quality,config] of [
    ['low',{}],['medium',{}],['high',{hdr:false}],['high',{samples:[]}],['high',{complete:false}],
  ]) {
    const r=recorder(config);
    const draw=campusRenderer(r,scene,camera,quality);
    draw(); draw();
    assert.equal(r.calls.length,2);
    for (const call of r.calls) {
      assert.equal(call.object,scene);
      assert.equal(call.target,null);
    }
  }
});

test('one geometry pass, ambient mask and final display, including after resize',()=>{
  const r=recorder();
  const draw=campusRenderer(r,scene,camera,'high');
  for (const size of [[800,500],[912,712],[4000,3000],[640,400]]) {
    r.calls.length=0;
    r.size=size;
    draw();
    assert.equal(r.calls.filter(c=>c.object===scene).length,1);
    assert.equal(r.calls.at(-1).target,null);
    if (size[0]===4000) { assert.equal(r.calls.length,1);continue; }
    const [geometry,shade,finish]=r.calls;
    assert.equal(geometry.target.width,size[0]);
    assert.equal(geometry.target.height,size[1]);
    assert.equal(geometry.target.depthTexture,shade.material.uniforms.depthTex.value);
    assert.equal(shade.target.texture.format,THREE.RedFormat);
    assert.equal(shade.target.texture,finish.material.uniforms.shadeTex.value);
    assert.equal(geometry.target.texture,finish.material.uniforms.imageTex.value);
    assert.deepEqual(finish.material.uniforms.pixel.value.toArray(),size.map(x=>1/x));
  }
});

test('sashes keep their occupancy flag and follow the same moving sun as the building windows',()=>{
  assert.equal(roomPane('#516779',false),'#006779');
  assert.equal(roomPane('#516779',true),'#516779');
  for (const low of [true,false]) {
    const mat=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true}),low);
    const shader={...THREE.ShaderLib.lambert,uniforms:{}};
    mat.onBeforeCompile(shader);
    assert.equal(shader.uniforms.uSunDir,buildingUniforms.uSunDir);
    assert.equal(shader.uniforms.uNight,buildingUniforms.uNight);
    assert.match(shader.vertexShader,/vPane = /);
    assert.match(shader.fragmentShader,/totalEmissiveRadiance \*= occupied/);
    assert.equal(shader.fragmentShader.includes('#define SIMPLE_PANE'),low);
  }
});

const {elevation,mirrorCamera,reflectWindows,windowPass}=await import('../web/src/reflections.js');
test('the mirror sees the court through the glass plane and clips the room behind it',()=>{
  const real=new THREE.PerspectiveCamera(62,1.6,.3,3000), virtual=real.clone();
  const face=elevation([-20,0],[20,0],0,20);
  real.position.set(3,6,11);
  real.lookAt(1,5,0);
  real.updateMatrixWorld();
  assert.ok(mirrorCamera(real,virtual,face.plane));
  assert.deepEqual(virtual.position.toArray(),[3,6,-11]);
  const projected=z=>new THREE.Vector3(0,6,z).project(virtual);
  assert.ok(projected(7).z>-1 && projected(7).z<1);
  assert.ok(projected(-3).z< -1);
  assert.ok(new THREE.Vector3(2,5,2).project(virtual).unproject(virtual).distanceTo(new THREE.Vector3(2,5,2))<.0001);
});

test('the nearest bank of glass shares one reflection and never reads its active render target',()=>{
  const view=new THREE.PerspectiveCamera(62,1.6,.3,3000);
  view.position.set(0,4,11);
  view.lookAt(0,4,0);
  const size=new THREE.Vector2(1200,700), scene=new THREE.Scene();
  const face=elevation([-20,0],[20,0],0,20);
  const glasses=[1,2].map(()=>{
    const material=reflectWindows(new THREE.MeshLambertMaterial(),[face]);
    const shader={...THREE.ShaderLib.lambert,uniforms:{}};
    material.onBeforeCompile(shader);
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(4,2),material));
    return shader.uniforms;
  });
  let target='main',renders=0;
  const renderer={
    getRenderTarget:()=>target,setRenderTarget(t){target=t;},
    shadowMap:{autoUpdate:true,needsUpdate:false},
    render(){
      for(const g of glasses)assert.equal(g.uViewPhoto.value,null);
      assert.ok(target.isWebGLRenderTarget);
      assert.ok(!this.shadowMap.autoUpdate);
      renders++;
    },
  };
  const update=windowPass(renderer,scene,view);
  update(size);
  assert.equal(renders,1);
  assert.equal(target,'main');
  assert.equal(renderer.shadowMap.autoUpdate,true);
  assert.ok(glasses[0].uViewBlend.value>.7);
  assert.ok(glasses[0].uViewPhoto.value.isTexture);
  assert.equal(glasses[0].uViewPhoto.value,glasses[1].uViewPhoto.value);
  update(size);
  assert.equal(renders,1);
  view.position.x+=1;
  update(size);
  assert.equal(renders,2);
  view.lookAt(0,4,20);
  update(size);
  assert.equal(renders,2);
  for(const g of glasses)assert.equal(g.uViewBlend.value,0);
  view.position.z=-8;
  update(size);
  assert.equal(renders,2);
  view.position.z=6;
  view.lookAt(0,4,0);
  update(size);
  const texture=glasses[0].uViewPhoto.value;
  update(null);
  for(const g of glasses)assert.equal(g.uViewPhoto.value,null);
  update(size);
  assert.notEqual(glasses[0].uViewPhoto.value,texture);
});

test('polished floors share a single indoor view, clear it between levels and restore the sky',async()=>{
  const {polishedFloors}=await import('../web/src/reflections.js');
  const camera=new THREE.PerspectiveCamera(62,1.63,.08,1000);
  const size=new THREE.Vector2(1060,650),scene=new THREE.Scene();
  const kit=new THREE.MeshBasicMaterial(),group=new THREE.Group(),hall=new THREE.Group();
  group.add(hall);scene.add(group);
  hall.add(new THREE.Mesh(new THREE.BoxGeometry(),kit));
  const at=(u,v)=>[u,v];
  polishedFloors({group,kit,at,local:at},[0,4].map(y=>({
    y,bounds:[-6,6,-8,3],includes:(u,v,h)=>h>y&&h<y+3.66,
  })),hall);
  const shader={...THREE.ShaderLib.basic,uniforms:{}};
  kit.onBeforeCompile(shader);
  const {uViewPhoto,uViewBlend,uViewPlane}=shader.uniforms;
  let target='screen',colour=0x114477,alpha=.35,calls=0;
  const renderer={
    getRenderTarget:()=>target,setRenderTarget:t=>{target=t;},
    getClearColor:c=>c.setHex(colour),getClearAlpha:()=>alpha,
    setClearColor(c,a){colour=c.isColor?c.getHex():c;alpha=a;},
    shadowMap:{autoUpdate:true,needsUpdate:true},
    render(group,mirror){
      assert.equal(group,hall);
      assert.ok(target.texture.generateMipmaps);
      assert.equal(uViewPhoto.value,null);
      assert.equal(alpha,1);
      assert.equal(this.shadowMap.needsUpdate,false);
      assert.ok(Math.abs(mirror.position.y-camera.position.y+3.4)<.001);
      calls++;
    },
  };
  const pass=windowPass(renderer,scene,camera,true);
  for(const y of [0,4]){
    camera.position.set(0,y+1.7,1);
    camera.lookAt(0,y,-4);
    pass(size);pass(size);
    assert.equal(target,'screen');
    assert.equal(colour,0x114477);
    assert.equal(alpha,.35);
    assert.equal(renderer.shadowMap.needsUpdate,true);
    assert.ok(uViewPhoto.value?.isTexture);
    assert.ok(uViewBlend.value>0);
    assert.equal(uViewPlane.value.w,-y);
  }
  assert.equal(calls,2);
  group.visible=false;
  pass(size);
  assert.equal(uViewPhoto.value,null);
  assert.equal(uViewBlend.value,0);
  group.visible=true;
  camera.position.x=6.7;
  pass(size);
  assert.equal(calls,2);
  pass(null);
});

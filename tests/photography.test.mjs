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

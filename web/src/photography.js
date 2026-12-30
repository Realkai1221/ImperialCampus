// Ambient shading for reveals, steps, cornices and objects touching the ground.
// The ambient mask uses the existing perspective depth buffer. A separate
// reflection pass supplies nearby glass when a modelled elevation is visible.
import * as THREE from 'three';
import { windowPass } from './reflections.js';

const depthFunctions = `
  uniform sampler2D depthTex;
  uniform vec2 pixel, clipRange, lens;
  varying vec2 uv0;

  vec3 positionAt(vec2 uv) {
    float d = texture2D(depthTex, uv).x;
    float z = clipRange.x * clipRange.y / mix(clipRange.y, clipRange.x, d);
    return vec3((2.0 * uv - 1.0) * lens, -1.) * z;
  }

`;

const ambientShader = `${depthFunctions}
  // Use the neighbour on the same surface at the silhouettes of thin frames.
  vec3 tangentAt(vec3 p, vec2 delta) {
    vec3 a = p - positionAt(uv0 - delta);
    vec3 b = positionAt(uv0 + delta) - p;
    return abs(a.z) < abs(b.z) ? a : b;
  }

  float contact(vec3 p) {
    float depth = -p.z;
    if (depth > 105.) return 1.;
    vec3 n = cross(tangentAt(p, vec2(pixel.x, 0.)), tangentAt(p, vec2(0., pixel.y)));
    n *= inversesqrt(max(1e-18, dot(n,n)));
    float span = 2. * pixel.y * lens.y * depth;
    float radius = clamp(1.55 / span, 3., 58.);
    float seed = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
    float theta = 6.283185 * seed;
    vec2 dir = vec2(cos(theta), sin(theta));
    float shade = 0.;
    for (int i = 0; i < 14; ++i) {
      // A spiral weighted toward the centre preserves thin shadow lines.
      float t = (float(i) + 0.6 + 0.35 * seed) / 14.;
      vec2 offset = floor(dir * (1.45 + t*t*radius) + .5);
      vec3 v = positionAt(uv0 + pixel * offset) - p;
      float d2 = dot(v,v);
      float edge = max(0., dot(n,v) * inversesqrt(d2 + .000002) - .085);
      shade += edge * max(0., 1. - d2 * .38);
      dir = mat2(-.73737,.67549,-.67549,-.73737) * dir;
    }
    return 1. - min(.54, shade * (1.95/14.)) * (1.-smoothstep(48.,105.,depth));
  }
  void main() {
    gl_FragColor = vec4(contact(positionAt(uv0)),0.,0.,1.);
  }
`;

// Filter the spiral pattern only between surfaces close in depth. A background
// sky pixel must never borrow a shadow from the foreground silhouette.
const compositeShader = `${depthFunctions}
  uniform sampler2D imageTex, shadeTex;
  void main() {
    vec3 colour = texture2D(imageTex,uv0).rgb;
    float depth = -positionAt(uv0).z;
    float ao = 1.;
    if (depth < 105.) {
      vec2 sum = vec2(texture2D(shadeTex,uv0).r,1.);
      for(int i=0;i<4;i++) {
        vec2 dir = vec2((i < 2) ? 1. : -1., (i == 0 || i == 3) ? 1. : -1.);
        vec2 p = uv0 + .72 * pixel * dir;
        float w = 1. - smoothstep(.0015,.008,abs(positionAt(p).z+depth)/depth);
        sum += vec2(texture2D(shadeTex,p).r,1.) * w;
      }
      ao = sum.x / sum.y;
    }
    // Retain light in the sky and in bright reflections and illuminated signs.
    float bright = dot(colour, vec3(.2126,.7152,.0722));
    colour *= mix(ao,1.,.68*smoothstep(.55,1.75,bright));
    vec2 r = uv0 - .5;
    colour *= 1. - .16*dot(r,r);
    gl_FragColor = vec4(colour, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function campusRenderer(renderer, scene, camera, quality) {
  const direct = () => renderer.render(scene, camera);
  if(quality==='medium'&&renderer.extensions.has('EXT_color_buffer_float')){
    const rooms=windowPass(renderer,scene,camera,true),size=new THREE.Vector2();
    return ()=>{
      renderer.getDrawingBufferSize(size);
      rooms(size);
      direct();
    };
  }
  if (quality !== 'high' || !renderer.extensions.has('EXT_color_buffer_float')) return direct;
  const gl = renderer.getContext();
  const counts = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES);
  const samples = Array.from(counts ?? []).findLast(n => n >= 2 && n <= 4);
  if (!samples) return direct;
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(1,1), samples,
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
  });
  const shade = new THREE.WebGLRenderTarget(1,1, { format: THREE.RedFormat, depthBuffer:false });
  const size = new THREE.Vector2();
  const uniforms = {
    imageTex: { value: target.texture }, depthTex: { value: target.depthTexture },
    shadeTex: {value: shade.texture},
    pixel: { value: new THREE.Vector2() }, lens: { value: new THREE.Vector2() },
    clipRange: { value: new THREE.Vector2() },
  };
  const pass = fragmentShader => new THREE.ShaderMaterial({
    uniforms, depthWrite:false, depthTest:false, fragmentShader,
    vertexShader:'varying vec2 uv0; void main(){ uv0 = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  });
  const ambient = pass(ambientShader), composite = pass(compositeShader);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2,2),ambient);
  screen.frustumCulled = false;
  const ortho = new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  renderer.info.autoReset = false;
  const reflect=windowPass(renderer,scene,camera);
  let enabled = true;
  return () => {
    renderer.info.reset();
    renderer.getDrawingBufferSize(size);
    // Cap offscreen allocation on large displays. Keep the native-resolution
    // antialiased renderer for those displays and unsupported combinations.
    if (!enabled || size.x*size.y > 4500000 || size.x < 2 || size.y < 2) {
      reflect(null);
      if (target.width !== 1) { target.setSize(1,1); shade.setSize(1,1); }
      return direct();
    }
    const changed = size.x !== target.width || size.y !== target.height;
    target.setSize(size.x, size.y);
    shade.setSize(size.x,size.y);
    renderer.setRenderTarget(target);
    if (changed && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      renderer.setRenderTarget(null);
      target.dispose();
      reflect(null);
      enabled = false;
      return direct();
    }
    uniforms.pixel.value.set(1/size.x, 1/size.y);
    uniforms.lens.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
    uniforms.clipRange.value.set(camera.near, camera.far);
    reflect(size);
    renderer.render(scene,camera);
    renderer.setRenderTarget(shade);
    screen.material = ambient;
    renderer.render(screen,ortho);
    renderer.setRenderTarget(null);
    screen.material = composite;
    renderer.render(screen,ortho);
  };
}

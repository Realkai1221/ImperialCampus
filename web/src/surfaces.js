import * as THREE from 'three';

// One 256 KiB linear texture for the entire campus. Red holds mineral grain, green blades of grass,
// blue and alpha progressively softer clumps. Treat opposite edges as neighbours even when drawing
// individual blades, so the texture and all its mip levels tile seamlessly.
function makeGroundTexture() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 12794;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const index = (x, z) => ((x & 255) + (z & 255) * size) * 4;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = random() * 256;
    data[i + 1] = 128;
  }
  // Interpolate a periodic lattice at two different spacings. Each clump influences the lean of
  // several nearby blades as well as the darker or lighter patch visible from further away.
  for (const [step, channel] of [[4, 2], [16, 3]]) {
    for (let z = 0; z < size; z++) {
      for (let x = 0; x < size; x++) {
        const x0 = x - x % step, z0 = z - z % step, u = (x - x0) / step, v = (z - z0) / step;
        const a = data[index(x0, z0)] * (1 - u) + data[index(x0 + step, z0)] * u;
        const b = data[index(x0, z0 + step)] * (1 - u) + data[index(x0 + step, z0 + step)] * u;
        data[index(x, z) + channel] = Math.round(a * (1 - v) + b * v);
      }
    }
  }
  for (let i = 0; i < size * size / 2; i++) {
    const x = Math.floor(random() * size), z = Math.floor(random() * size);
    const lean = data[index(x, z) + 3] / 160 - 0.8 + random() - 0.5;
    const length = 3 + Math.floor(random() * 6), tone = random() * 192;
    for (let j = 0; j < length; j++) {
      data[index(x + Math.round(lean * j), z + j) + 1] = tone + 64 * j / (length - 1);
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export const groundTexture = { value: makeGroundTexture() };

const NOISE = `
uniform sampler2D uGround;
float gHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float gNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), u.x), mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// From millimetre grit through to metre-scale staining. Rotate each octave independently so
// that the paving and grass have no common repeat. Mip filtering handles foreshortening.
void gSamples(vec2 w, out vec4 fine, out vec4 broad) {
  fine = texture2D(uGround, w / 1.63) - 0.5;
  broad = texture2D(uGround, mat2(0.8, 0.6, -0.6, 0.8) * w / 37.1) - 0.5;
  #ifndef GROUND_LOW
    vec4 mid = texture2D(uGround, mat2(0.6, -0.8, 0.8, 0.6) * w / 6.7) - 0.5;
    fine += mid * vec4(0.36, 0.47, 0.43, 0.39);
  #endif
}
`;

// Wet ground after rain: darker, with the sky reflected more strongly the lower you look across it (Fresnel).
// uWet goes from 0 (dry) to 1 (soaked); the sky colours are copied from the sky every frame (see World.setSky).
const WET = `
uniform float uWet;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
vec3 wetLight(vec3 light, vec3 nrm, vec3 toEye, float amount) {
  float c = clamp(dot(normalize(nrm), normalize(toEye)), 0.0, 1.0);
  float f = 0.03 + 0.97 * pow(1.0 - c, 5.0);
  vec3 sky = mix(uSkyHorizon, uSkyTop, sqrt(c));
  return mix(light, sky * 0.7, clamp(f * amount, 0.0, 0.5));
}
`;

// At night the nearest street lamps glint on wet roads and pavements, the glints stretching towards you the lower
// you look across the ground, as lamp reflections do on a wet street. Not on Low quality.
export const LAMP_GLINTS = 12;
const GLINTS = `
uniform vec3 uLamps[${LAMP_GLINTS}];
uniform float uLampOn;
uniform vec3 uLampCol;
vec3 lampGlints(vec3 p, float amount, float rough) {
  vec3 v = normalize(cameraPosition - p);
  // half-vector glints: on a flat wet surface they stretch out towards the viewer, like lamp reflections on a road
  float sharp = mix(24000.0, 2600.0, rough); // a small image of the lamp in a puddle, a long streak on rough asphalt
  float g = 0.0;
  for (int i = 0; i < ${LAMP_GLINTS}; i++) {
    vec3 h = normalize(normalize(uLamps[i] - p) + v);
    g += pow(max(h.y, 0.0), sharp);
  }
  return uLampCol * g * amount * uLampOn;
}
`;

/** The shared uniforms the wet ground needs; World keeps them up to date. */
export const wetUniforms = {
  uWet: { value: 0 },
  uSkyTop: { value: null },
  uSkyHorizon: { value: null },
  uLamps: { value: Array.from({ length: LAMP_GLINTS }, () => new THREE.Vector3(0, -1e4, 0)) },
  uLampOn: { value: 0 },
  uLampCol: { value: new THREE.Color('#ffc47a') },
};

const DRAPE_DETAIL = `
float puddleAt(float id, vec2 w) {
  int sid = int(id + 0.5);
  return (sid == 1 || sid == 2) ? smoothstep(0.7, 0.76, gNoise(w * 0.21 + 3.7)) : 0.0;
}
// Approximate pixel coverage for a joint in each axis separately. A distant horizontal
// joint can disappear while the sides of the same slab still occupy several pixels.
float gLine(vec2 d, vec2 pixel, float halfWidth) {
  vec2 reach = vec2(halfWidth) + pixel * 0.5;
  vec2 coverage = clamp((reach - d) / pixel, vec2(0.0), min(vec2(1.0), 2.0 * halfWidth / pixel));
  return max(coverage.x, coverage.y);
}
vec3 gPavers(vec3 base, vec2 p, vec2 pixel, vec2 size, float offset, float contrast, float joint) {
  vec2 q = p / size;
  q.x += fract(floor(q.y) * offset);
  vec2 f = fract(q);
  vec2 d = min(f, 1.0 - f) * size;
  vec2 span = pixel / size;
  float visible = 1.0 - smoothstep(0.18, 0.95, max(span.x, span.y));
  float tone = gHash(floor(q)) - 0.5;
  vec3 colour = vec3(1.0) + tone * vec3(1.31, 1.0, 0.68) * contrast;
  float grout = gLine(d, pixel, joint);
  float rim = gLine(d, pixel, joint + 0.005) - grout;
  float bevel = d.x < d.y ? f.x - 0.5 : f.y - 0.5;
  float edge = 1.0 - 0.46 * grout + rim * (bevel * 0.42 - 0.05);
  // Preserve the mean darkening from subpixel joints as the individual stones blend together.
  float mean = 1.0 - joint * (1.0 / size.x + 1.0 / size.y);
  return base * mix(vec3(mean), colour * edge, visible);
}
vec3 groundDetail(vec3 base, float id, vec2 uv, vec2 w) {
  vec4 fine, broad;
  gSamples(w, fine, broad);
  vec2 pixel = max(fwidth(uv), vec2(0.0001));
  // OSM has two overlapping carriageways here, digitised in opposite directions. A shared
  // grid rotated 45 degrees from the street axis keeps all the bands and joints continuous.
  vec2 dg = mat2(0.78935, -0.61394, 0.61394, 0.78935) * (w - vec2(178.6, -83.3));
  vec2 dgPixel = max(fwidth(dg), vec2(0.0001));
  float mottling = 0.08 * fine.b + 0.09 * fine.a + 0.11 * broad.b + 0.12 * broad.a;
  float aggregate = fine.r * 0.31 + 0.08 * broad.r;
  if (id < 0.5) return base;
  if (id > 7.5) {
    // Offset flags on the terrace, small blocks on the diagonal and square granite elsewhere.
    vec3 rock = base * (1.0 + aggregate * .88 + mottling);
    if (id > 9.5) return gPavers(rock, uv, pixel, vec2(1.08, .54), .5, .225, .005);
    if (id > 8.5) return gPavers(rock, uv, pixel, vec2(.36, .24), .5, .75, .003);
    return gPavers(rock, uv, pixel, vec2(.72), 0., .13, .0045);
  }
  if (id > 6.5) {
    // Exhibition Road: pale diagonal granite strips crossing the charcoal setts.
    vec2 d = abs(fract(dg / 9.0 + 0.5) - 0.5) * 9.0;
    float band = gLine(d, dgPixel, 0.525);
    band = mix(band, 0.22, smoothstep(2.0, 8.0, max(dgPixel.x, dgPixel.y)));
    vec3 granite = base * mix(vec3(0.266, 0.279, 0.308), vec3(0.98, 0.99, 1.05), band);
    granite *= 1.0 + mottling * 1.3 + aggregate;
    return gPavers(granite, dg, dgPixel, vec2(0.30, 0.15), 0.5, 0.32, 0.005);
  }
  if (id < 1.5) {
    // Asphalt: coarse aggregate, dark resurfaced patches and two worn wheel paths per lane.
    float repair = smoothstep(0.17, 0.23, broad.a + broad.b * 0.18 + fine.b * 0.05);
    float wheel = abs(abs(uv.y) - 1.72 + 0.15 * broad.b);
    float wear = 1.0 - smoothstep(0.05, 0.46, abs(wheel - 0.77));
    return base * vec3(1.08, 1.025, 0.95) * (1.0 + aggregate * 1.55 + mottling - 0.17 * repair - 0.085 * wear);
  }
  if (id < 3.5) {
    vec3 stone = base * vec3(0.845, 0.854, 0.88) * (1.0 + aggregate * 0.56 + mottling);
    if (id < 2.5) return gPavers(stone, uv, pixel, vec2(0.9, 0.6), 0.5, 0.19, 0.005);
    return gPavers(stone, uv, pixel, vec2(1.2, 0.8), 1.0 / 3.0, 0.22, 0.005);
  }
  if (id < 4.5) return base * (0.93 + aggregate * 1.4 + mottling + fine.b * 0.32); // gravel
  if (id < 5.5) { // Speckled chips in painted lines.
    float chip = smoothstep(0.35, 0.65, fine.r + fine.a * 0.55 + broad.b * 0.32);
    return base * (0.95 - chip * 0.48 + mottling * 0.5);
  }
  return gPavers(base * (1.0 + aggregate + mottling), uv, pixel, vec2(0.22, 0.15), 0.5, 0.33, 0.006);
}
`;

/** Roads, pavements, paths and markings: each triangle carries its surface (attribute `surf`) and coordinates along
 *  and across its street (`ruv`). Call from the material's onBeforeCompile. */
export function drapeSurfaces(shader, low) {
  if (low) shader.defines = { ...(shader.defines || {}), GROUND_LOW: '' };
  Object.assign(shader.uniforms, wetUniforms, { uGround: groundTexture });
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float surf;\nattribute vec2 ruv;\nvarying float vSurf;\nvarying vec2 vRuv;\nvarying vec2 vWxz;\nvarying float vWy;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSurf = surf;\n  vRuv = ruv;\n  vec4 wpos = modelMatrix * vec4(transformed, 1.0);\n  vWxz = wpos.xz;\n  vWy = wpos.y;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying float vSurf;\nvarying vec2 vRuv;\nvarying vec2 vWxz;\nvarying float vWy;\n${NOISE}\n${DRAPE_DETAIL}\n${WET}\n${GLINTS}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb = groundDetail(diffuseColor.rgb, vSurf, vRuv, vWxz);
  // wet: each surface darkens by its own amount; shallow puddles collect on asphalt and paving
  float wetRefl = 0.0, wetRough = 1.0;
  if (uWet > 0.001) {
    int sid = int(vSurf + 0.5);
    float dark = sid == 1 ? 0.52 : sid == 2 ? 0.62 : sid == 3 ? 0.6 : sid == 4 ? 0.78 : sid == 5 ? 0.85 : sid >= 6 ? 0.58 : 0.7;
    wetRefl = sid == 1 ? 0.5 : sid == 2 ? 0.32 : sid == 3 ? 0.38 : sid == 4 ? 0.08 : sid == 5 ? 0.28 : sid >= 6 ? 0.32 : 0.22;
    float puddle = puddleAt(vSurf, vWxz) * smoothstep(0.4, 0.9, uWet);
    diffuseColor.rgb *= mix(1.0, mix(dark, 0.42, puddle), uWet);
    wetRefl = mix(wetRefl, 0.9, puddle) * uWet;
    wetRough -= puddle;
  }`)
    .replace('#include <opaque_fragment>', `if (wetRefl > 0.0) outgoingLight = wetLight(outgoingLight, normal, vViewPosition, wetRefl);
  #ifndef GROUND_LOW
    if (wetRefl > 0.02 && uLampOn > 0.01) {
      float streak = 0.6 + 0.8 * gNoise(vWxz * 1.7);  // rough, uneven road breaks the glints up
      outgoingLight += lampGlints(vec3(vWxz.x, vWy, vWxz.y), wetRefl * 2.4 * streak, wetRough);
    }
  #endif
  #include <opaque_fragment>`);
}

/** The ground itself: grass gets patches and blades, everything else a little weathering. */
export function terrainSurfaces(shader, low) {
  if (low) shader.defines = { ...(shader.defines || {}), GROUND_LOW: '' };
  Object.assign(shader.uniforms, wetUniforms, { uGround: groundTexture });
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vWxz;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWxz = (modelMatrix * vec4(transformed, 1.0)).xz;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec2 vWxz;\n${NOISE}\n${WET}`)
    .replace('#include <opaque_fragment>', `if (wetRefl > 0.0) outgoingLight = wetLight(outgoingLight, normal, vViewPosition, wetRefl);
  #include <opaque_fragment>`)
    .replace('#include <map_fragment>', `#include <map_fragment>
  float wetRefl = 0.0;
  {
    vec3 c = diffuseColor.rgb;
    vec4 fine, broad;
    gSamples(vWxz, fine, broad);
    float green = smoothstep(0.012, 0.05, c.g - max(c.r, c.b));
    float stain = broad.b * 0.13 + broad.a * 0.12 + fine.a * 0.09 + fine.b * 0.08;
    vec3 hard = c * (0.965 + stain + fine.r * 0.19 + broad.r * 0.08);
    // Keep the mowing stripes and tree shade painted by World. The grass tips catch light,
    // blades gather in darker tufts, and larger worn areas pick up a straw colour.
    float tufts = 0.89 * fine.g + 0.28 * fine.b + 0.24 * fine.a + 0.21 * broad.r;
    float dry = smoothstep(-0.12, 0.39, broad.a + broad.b * 0.64 + fine.a * 0.36);
    vec3 grass = c * mix(vec3(0.77, 0.89, 0.79), vec3(1.24, 1.02, 0.78), dry);
    grass *= max(0.21, 1.0 + tufts + stain);
    diffuseColor.rgb = mix(hard, grass, green);
    if (uWet > 0.001) {
      diffuseColor.rgb *= mix(1.0, mix(0.66, 0.88, green), uWet);
      wetRefl = 0.25 * (1.0 - green) * uWet;
    }
  }`);
}

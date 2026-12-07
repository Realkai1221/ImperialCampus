import * as THREE from 'three';

// Ground surfaces drawn in the shader, so they cost no downloads: asphalt, paving flags, York stone, setts, gravel,
// worn paint and grass. Detail is in world metres and fades out where a pixel covers more than a few centimetres,
// so it never shimmers in the distance. On Low quality only the broad colour variation is kept.

const NOISE = `
float gHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float gNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), u.x), mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// how much fine detail to show: 1 up close, 0 once a pixel covers more than about 12 cm
float gFade(vec2 w) {
  #ifdef GROUND_LOW
    return 0.0;
  #else
    return 1.0 - smoothstep(0.03, 0.12, max(length(fwidth(w)), 1e-4));
  #endif
}
// dark joints between slabs: f is the position inside a slab (0-1), size its size in metres
float gJoint(vec2 f, vec2 size, float w, float fade) {
  vec2 d = min(f, 1.0 - f) * size;
  float e = min(d.x, d.y);
  float fw = fwidth(e) + 1e-4;
  return (1.0 - smoothstep(w - fw, w + fw, e)) * fade;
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
vec3 groundDetail(vec3 base, float id, vec2 uv, vec2 w) {
  float fade = gFade(w);
  if (id < 0.5) return base;
  if (id > 6.5) {
    // Exhibition Road (Street View): dark granite bands about a metre wide crossing on the diagonal every 9 m, pale
    // granite setts laid along the diagonals between them
    vec2 dg = vec2(uv.x + uv.y, uv.x - uv.y) * 0.70711;
    vec2 cell = fract(dg / 9.0);
    vec2 dd = min(cell, 1.0 - cell) * 9.0;
    float aa = max(fwidth(dg.x), 1e-3);
    float band = 1.0 - smoothstep(0.5 - aa, 0.5 + aa, min(dd.x, dd.y));
    vec2 sq = dg / vec2(0.3, 0.15);
    sq.x += 0.5 * mod(floor(sq.y), 2.0);
    vec2 sc = floor(sq), sf = fract(sq);
    float stint = 0.9 + 0.16 * gHash(sc + band * 17.0);
    vec3 field = base * 1.04 * mix(0.97, stint, max(fade, 0.3)) * (1.0 - 0.35 * gJoint(sf, vec2(0.3, 0.15), 0.012, fade));
    vec3 dark = base * vec3(0.5, 0.5, 0.52) * mix(0.98, stint, max(fade, 0.3)) * (1.0 - 0.25 * gJoint(sf, vec2(0.3, 0.15), 0.012, fade));
    return mix(field, dark, band);
  }
  if (fade < 0.01) return base * (0.93 + 0.12 * gNoise(w * 0.3)); // far away: broad variation only
  if (id < 1.5) { // asphalt: grain, darker repairs
    float n = gNoise(w * 0.3) * 0.55 + gNoise(w * 1.9) * 0.45;
    float grain = gHash(floor(w * 22.0)) - 0.5;
    float repair = smoothstep(0.68, 0.72, gNoise(w * 0.07 + 13.0));
    return base * (0.9 + 0.17 * n + grain * 0.16 * fade) * (1.0 - repair * 0.13);
  }
  if (id < 2.5) { // paving flags, 900 x 600 mm, rows along the street
    vec2 q = uv / vec2(0.9, 0.6);
    q.x += 0.5 * mod(floor(q.y), 2.0);
    vec2 c = floor(q), f = fract(q);
    float tint = 0.93 + 0.1 * gHash(c) + 0.05 * (gNoise(w * 2.5) - 0.5) * fade;
    return base * tint * (1.0 - 0.32 * gJoint(f, vec2(0.9, 0.6), 0.012, fade));
  }
  if (id < 3.5) { // big York stone and granite slabs
    vec2 q = uv / vec2(1.2, 0.8);
    q.x += 0.33 * mod(floor(q.y), 3.0);
    vec2 c = floor(q), f = fract(q);
    float tint = 0.9 + 0.16 * gHash(c) + 0.06 * (gNoise(w * 3.0) - 0.5) * fade;
    return base * tint * (1.0 - 0.26 * gJoint(f, vec2(1.2, 0.8), 0.01, fade));
  }
  if (id < 4.5) { // gravel
    float n = gNoise(w * 0.5) * 0.5 + gNoise(w * 4.0) * 0.5;
    float speck = gHash(floor(w * 30.0)) - 0.5;
    return base * (0.88 + 0.16 * n + speck * 0.24 * fade);
  }
  if (id < 5.5) { // painted lines, a little worn
    return base * (1.0 - 0.28 * smoothstep(0.55, 0.85, gNoise(w * 1.6)));
  }
  // setts: small granite blocks of the old mews
  vec2 q = uv / vec2(0.22, 0.15);
  q.x += 0.5 * mod(floor(q.y), 2.0);
  vec2 c = floor(q), f = fract(q);
  float tint = 0.82 + 0.28 * gHash(c);
  return base * mix(0.95, tint, max(fade, 0.35)) * (1.0 - 0.5 * gJoint(f, vec2(0.22, 0.15), 0.014, fade));
}
`;

/** Roads, pavements, paths and markings: each triangle carries its surface (attribute `surf`) and coordinates along
 *  and across its street (`ruv`). Call from the material's onBeforeCompile. */
export function drapeSurfaces(shader, low) {
  if (low) shader.defines = { ...(shader.defines || {}), GROUND_LOW: '' };
  Object.assign(shader.uniforms, wetUniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float surf;\nattribute vec2 ruv;\nvarying float vSurf;\nvarying vec2 vRuv;\nvarying vec2 vWxz;\nvarying float vWy;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSurf = surf;\n  vRuv = ruv;\n  vec4 wpos = modelMatrix * vec4(transformed, 1.0);\n  vWxz = wpos.xz;\n  vWy = wpos.y;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying float vSurf;\nvarying vec2 vRuv;\nvarying vec2 vWxz;\nvarying float vWy;\n${NOISE}\n${DRAPE_DETAIL}\n${WET}\n${GLINTS}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb = groundDetail(diffuseColor.rgb, vSurf, vRuv, vWxz);
  // wet: each surface darkens by its own amount; shallow puddles collect on asphalt and paving
  float wetRefl = 0.0;
  if (uWet > 0.001) {
    int sid = int(vSurf + 0.5);
    float dark = sid == 1 ? 0.52 : sid == 2 ? 0.62 : sid == 3 ? 0.6 : sid == 4 ? 0.78 : sid == 5 ? 0.85 : sid >= 6 ? 0.58 : 0.7;
    wetRefl = sid == 1 ? 0.5 : sid == 2 ? 0.32 : sid == 3 ? 0.38 : sid == 4 ? 0.08 : sid == 5 ? 0.28 : sid >= 6 ? 0.32 : 0.22;
    float puddle = puddleAt(vSurf, vWxz) * smoothstep(0.4, 0.9, uWet);
    diffuseColor.rgb *= mix(1.0, mix(dark, 0.42, puddle), uWet);
    wetRefl = mix(wetRefl, 0.9, puddle) * uWet;
  }
  float wetRough = 1.0 - puddleAt(vSurf, vWxz);`)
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
  Object.assign(shader.uniforms, wetUniforms);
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
    vec2 w = vWxz;
    float fade = gFade(w);
    float green = smoothstep(0.012, 0.05, c.g - max(c.r, c.b));
    if (fade < 0.01) { diffuseColor.rgb = c * (0.9 + 0.2 * gNoise(w * 0.16 + green * 3.0)); } else {
    float n = gNoise(w * 0.16) * 0.5 + gNoise(w * 0.85) * 0.32 + gNoise(w * 5.0) * 0.18 * fade;
    // blades: thin streaks about 1.5 cm wide and 7 cm long, leaning a different way in each clump, shown only where a
    // blade still covers a few pixels (so they never shimmer); further off, the clumps themselves
    vec2 cl = floor(w * 3.0 + gNoise(w * 1.3) * 0.8);
    float ba = gHash(cl) * 6.2832;
    vec2 rw = mat2(cos(ba), sin(ba), -sin(ba), cos(ba)) * w;
    float pxw = max(length(fwidth(w)), 1e-4);
    float near = 1.0 - smoothstep(0.006, 0.02, pxw);
    float blade = gHash(floor(rw * vec2(66.0, 14.0)) + cl * 7.0) - 0.5;
    float clump = gNoise(w * 2.4 + 31.0) - 0.5;
    float blades = (blade * 1.6 * near + clump * 0.8) * fade;
    vec3 grass = c * (0.8 + 0.36 * n + blades * 0.14);
    // clover and darker, lusher patches
    grass *= mix(vec3(1.0), vec3(0.86, 0.95, 0.82), smoothstep(0.62, 0.8, gNoise(w * 0.55 + 11.0)) * fade);
    grass *= mix(vec3(1.0), vec3(1.06, 1.02, 0.86), smoothstep(0.6, 0.85, gNoise(w * 0.045 + 5.0)) * 0.7); // drier patches
    vec3 hard = c * (0.94 + 0.1 * gNoise(w * 0.7) + (gHash(floor(w * 20.0)) - 0.5) * 0.07 * fade);
    diffuseColor.rgb = mix(hard, grass, green);
    }
    if (uWet > 0.001) {
      diffuseColor.rgb *= mix(1.0, mix(0.66, 0.88, green), uWet);
      wetRefl = 0.25 * (1.0 - green) * uWet;
    }
  }`);
}

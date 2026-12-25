// Shared by the instanced trunks and branches. See docs/trees.md.
import * as THREE from 'three';

// A seamless bark tile. The boundary between two ages of exposed bark follows a
// different contour at every scale, from broad grey plates down to millimetre flakes.
function planeBark() {
  const size = 256, mask = size - 1;
  const noise = new Float32Array(size * size);
  let seed = 84726;
  for (let i = 0; i < noise.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise[i] = seed / 4294967296 - 0.5;
  }
  const at = (x, y) => (x & mask) + (y & mask) * size;
  const field = new Float32Array(noise.length);
  for (const [step, strength] of [[64, 0.32], [32, 0.64], [16, 0.55], [8, 0.33], [4, 0.19], [2, 0.11]]) {
    for (let y = 0; y < size; y++) {
      const y0 = y - y % step, v = (y - y0) / step, sy = v * v * (3 - 2 * v);
      for (let x = 0; x < size; x++) {
        const x0 = x - x % step, u = (x - x0) / step, sx = u * u * (3 - 2 * u);
        const a = noise[at(x0, y0)] * (1 - sx) + noise[at(x0 + step, y0)] * sx;
        const b = noise[at(x0, y0 + step)] * (1 - sx) + noise[at(x0 + step, y0 + step)] * sx;
        field[at(x, y)] += (a * (1 - sy) + b * sy) * strength;
      }
    }
  }
  // Keep a dark lip along lifted flakes and a narrow highlight on the opposite edge.
  // Bake both into the tile so distant trees filter down to the average colour.
  const age = f => f < -0.25 ? 0 : f < -0.085 ? 1 : f < 0.085 ? 2 : f < 0.245 ? 3 : 4;
  const palette = [[97, 91, 80], [114, 106, 94], [133, 129, 112], [153, 148, 131], [175, 167, 149]];
  const data = new Uint8ClampedArray(noise.length * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = at(x, y), k = age(field[i]);
      const lip = age(field[at(x - 1, y + 1)]) - k;
      const grain = noise[i] * 33 + noise[at(x, y + 1)] * 13 + field[at(x + 71, y + 39)] * 40;
      const relief = grain * 0.74 + (lip > 0 ? -16 : lip < 0 ? 9 : 0);
      for (let c = 0; c < 3; c++) data[4 * i + c] = palette[k][c] + relief;
      data[4 * i + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(new Uint8Array(data.buffer), size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = true;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

export function planeMaterial(low) {
  const mat = new THREE.MeshLambertMaterial({ map: planeBark() });
  mat.customProgramCacheKey = () => low ? 'imperial-bark-low' : 'imperial-bark-full';
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vBarkHeight;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
  // Keep the vertical scale in metres. A slight spiral and a different origin
  // per tree break up repetition without opening a seam round the cylinder.
  vBarkHeight = uv.y * length(instanceMatrix[1].xyz);
  vMapUv = vec2(uv.x + vBarkHeight * 0.055, vBarkHeight / 2.45)
         + fract(instanceMatrix[3].xz * vec2(0.271, 0.183));`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBarkHeight;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  ${low ? '' : 'diffuseColor.rgb *= 0.86 + 0.60 * texture2D(map, vMapUv * vec2(2.0, 1.73) + 0.31).rgb;'}
  diffuseColor.rgb *= mix(vec3(0.51, 0.46, 0.40), vec3(1.0), smoothstep(0.05, 1.15, vBarkHeight));`);
  };
  return mat;
}

// Three rings give an uneven foot, a narrower waist and a slight bend below
// the first fork. The tree's random rotation turns each bend a different way.
export function planeTrunk(low) {
  const geo = new THREE.CylinderGeometry(1, 1, 1, low ? 6 : 8, 2, true);
  const { position, normal, uv } = geo.attributes;
  for (let i = 0; i < position.count; i++) {
    const a = uv.getX(i) * Math.PI * 2;
    const ring = Math.round(uv.getY(i) * 2);
    const y = [0, 0.11, 1][ring];
    const radius = [0.295, 0.216, 0.14][ring] + [0.035, 0.019, 0.013][ring] * Math.sin(3 * a + y * 2 + 0.38);
    const x = Math.sin(a), z = Math.cos(a);
    position.setXYZ(i, x * radius + [0, 0.036, -0.018][ring], y, z * radius + [0, -0.024, 0.02][ring]);
    normal.setXYZ(i, x, [1, 0.27, 0.09][ring], z);
    uv.setY(i, y);
  }
  geo.normalizeNormals();
  return geo;
}

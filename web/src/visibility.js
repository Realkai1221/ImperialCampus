// The tree, furniture and paving batches span the whole map. Bound their
// individual parts in world metres before submitting them to the GPU.
import * as THREE from 'three';

// The Level 3 link has no exterior opening, but the view through the
// held-open doors crosses from one interior model into the next.
export function prepareInteriors(rooms,camera){
  const p=camera.position;
  const link=rooms.some(room=>room.inLink?.(p));
  const active=link?null:rooms.find(room=>room.enclosed(p,camera));
  for(const room of rooms){
    room.group.visible=link?!!room.inLink:!active||active===room;
    if(room.group.visible)room.prepare?.(p,camera);
  }
  return !link&&!active;
}

// Conservative bounds around the windows and exterior doors of one hall.
// Never drop the exterior just because the *player* is past the doorway:
// the third-person camera can still be on the street looking through it.
export function exteriorInView(at,openings){
  const boxes=openings.map(([u0,v0,u1,v1,bottom,top,reachable])=>{
    const [x,z]=at(u0,v0),[a,b]=at(u1,v1);
    const box=new THREE.Box3().setFromPoints([
      new THREE.Vector3(x,bottom,z),new THREE.Vector3(a,top,b)
    ]).expandByScalar(.36);
    return {box,reachable};
  });
  const frustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
  return (camera,u,v)=>{
    if(!camera)return true;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    return boxes.some(b=>(!b.reachable||b.reachable(u,v,camera.position.y))&&frustum.intersectsBox(b.box));
  };
}

function upload(attribute, start, end) {
  if (start >= end) return;
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(start * attribute.itemSize, (end - start) * attribute.itemSize);
  attribute.needsUpdate = true;
}

// Terrain and road strips are static, with one opaque material per mesh.
// Preserve the original triangle order at kerb joins and where paint overlaps.
// Only the index buffer changes. The terrain height sampler and the cuts
// beneath the buildings continue to use their original data.
export function groundStrips(geometry) {
  const position = geometry.attributes.position;
  const source = geometry.index?.array;
  const length = source ? source.length : position.count;
  const index = new THREE.BufferAttribute(new Uint32Array(length), 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setIndex(index);
  const strips = [], p = new THREE.Vector3();
  for (let i = 0; i < length;) {
    const start = i, box = new THREE.Box3();
    // Stop at a change of row or a jump to a different street.
    while (i < length && i - start < 384) {
      p.fromBufferAttribute(position, source ? source[i] : i);
      if (i !== start && (p.x < box.max.x - 120 || p.x > box.min.x + 120 ||
                         p.z < box.max.z - 120 || p.z > box.min.z + 120)) break;
      for (let j = 0; j < 3; j++, i++) {
        box.expandByPoint(p.fromBufferAttribute(position, source ? source[i] : i));
      }
    }
    strips.push({ start, end: i, box, drawn: false });
  }
  geometry.setDrawRange(0, 0);
  return frustum => {
    let changed = false, offset = 0, first = length;
    for (const strip of strips) {
      const draw = frustum.intersectsBox(strip.box);
      if (draw !== strip.drawn) {
        changed = true;
        first = Math.min(first, offset);
        strip.drawn = draw;
      }
      if (!draw) continue;
      if (changed) {
        for (let i = strip.start; i < strip.end; i++) index.array[offset++] = source ? source[i] : i;
      } else offset += strip.end - strip.start;
    }
    geometry.setDrawRange(0, offset);
    upload(index, first, offset);
  };
}

// Preserve a complete source for changes of season, colour and level of
// detail. A separate buffer for sunlight keeps trees behind the camera
// casting their shadows. The reflected view needs no shadow pass of its own.
function drawList(source, shadow) {
  const mesh = new THREE.InstancedMesh(source.geometry, source.material, source.instanceMatrix.count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (!shadow && source.instanceColor) mesh.instanceColor = source.instanceColor.clone().setUsage(THREE.DynamicDrawUsage);
  mesh.receiveShadow = source.receiveShadow;
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  let count = 0;
  if (shadow) {
    mesh.castShadow = true;
    mesh.customDepthMaterial = source.customDepthMaterial;
    // A zero-instance draw is skipped by WebGLRenderer. In particular these
    // details never reach the farthest, low resolution shadow cascade.
    mesh.onBeforeShadow = (r, obj, cam, sun) => { mesh.count = sun === shadow.camera ? count : 0; };
    mesh.onAfterShadow = () => { mesh.count = 0; };
  }
  source.parent.add(mesh);
  const ids = new Int32Array(source.instanceMatrix.count);
  const matrix = mesh.instanceMatrix.array, colour = mesh.instanceColor?.array;
  return (frustum, bounds, refresh) => {
    if (!frustum || !source.visible) {
      mesh.visible = false;
      // A mirror pass skips the sun. Keep its packed rows for the main
      // pass unless a change of season or detail made them obsolete.
      if (refresh || !source.visible) count = 0;
      return;
    }
    const transforms = source.instanceMatrix.array, colours = source.instanceColor?.array;
    const old = refresh ? 0 : count;
    count = 0;
    let first = ids.length, end = 0;
    for (let i = 0; i < source.count; i++) {
      if (bounds[i].radius <= 0 || !frustum.intersectsSphere(bounds[i])) continue;
      const slot = count++;
      if (slot < old && ids[slot] === i) continue;
      first = Math.min(first, slot);
      end = slot + 1;
      ids[slot] = i;
      for (let k = 0; k < 16; k++) matrix[slot * 16 + k] = transforms[i * 16 + k];
      if (colour) for (let k = 0; k < 3; k++) colour[slot * 3 + k] = colours[i * 3 + k];
    }
    mesh.visible = count > 0;
    if (!shadow) mesh.count = count;
    upload(mesh.instanceMatrix, first, end);
    if (colour) upload(mesh.instanceColor, first, end);
  };
}

export function instanceViews(source, shadows) {
  const view = drawList(source);
  const sun = source.castShadow ? shadows.map(shadow => drawList(source, shadow)) : [];
  source.removeFromParent();
  const g = source.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const local = g.boundingSphere.clone();
  // The leaf shader expands points into rotated cards. Include the largest
  // corner and the full diagonal sway even when the wind blows into view.
  const corner = g.attributes.corner;
  if (corner) {
    const p = new THREE.Vector3();
    for (let i = 0; i < corner.count; i++) {
      const r = p.fromBufferAttribute(g.attributes.position, i).distanceTo(local.center);
      local.radius = Math.max(local.radius, r + Math.hypot(corner.getX(i), corner.getY(i)) + .035);
    }
  }
  const m = new THREE.Matrix4(), bounds = [];
  let version = -1, colour = -1, size = -1;
  return (frustum, shade) => {
    const refresh = version !== source.instanceMatrix.version || colour !== source.instanceColor?.version || size !== source.count;
    if (refresh && source.visible) {
      version = source.instanceMatrix.version;
      colour = source.instanceColor?.version;
      size = source.count;
      for (let i = 0; i < size; i++) {
        source.getMatrixAt(i, m);
        (bounds[i] ??= new THREE.Sphere()).copy(local).applyMatrix4(m);
      }
    }
    view(frustum, bounds, refresh);
    for (let i = 0; i < sun.length; i++) sun[i](shade && shadows[i].getFrustum(), bounds, refresh);
  };
}

export function campusVisibility(scene, world, env) {
  const lights = env.csm ? env.csm.lights.slice(0, 2) : env.sun.castShadow ? [env.sun] : [];
  const shadows = lights.map(light => light.shadow);
  const surfaces = world.groundLayers.map(mesh => groundStrips(mesh.geometry));
  const batches = world.localDetails.map(mesh => instanceViews(mesh, shadows));
  const view = new THREE.Matrix4(), frustum = new THREE.Frustum();
  // Three updates the camera, lights and targets before the scene callback,
  // then uploads the instance attributes and draws the shadow maps.
  scene.onBeforeRender = (renderer, scene, camera) => {
    for(const room of world.interiors??[])if(room.group.visible)room.cull?.(camera);
    if (!world.group.visible) return;
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const map = renderer.shadowMap;
    const shade = map.enabled && (map.autoUpdate || map.needsUpdate);
    if (shade) for (const light of lights) light.shadow.updateMatrices(light);
    for (const select of surfaces) select(frustum);
    for (const select of batches) select(frustum, shade);
  };
}

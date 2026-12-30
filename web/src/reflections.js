// One camera for the nearest visible bank of windows. Other elevations
// keep their cheaper room and sky shaders. All coordinates are world metres.
import * as THREE from 'three';

const reflectors=new WeakMap();
export function elevation([ax,az],[bx,bz],base,top,range=48) {
  const d=Math.hypot(bx-ax,bz-az);
  // Point the normal to the left, walking from a to b on the map.
  const normal=new THREE.Vector3((az-bz)/d,0,(bx-ax)/d);
  const point=new THREE.Vector3(ax,base,az);
  const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,point);
  const box=new THREE.Box3().setFromPoints([point,new THREE.Vector3(bx,top,bz)]).expandByScalar(.3);
  return {plane,box,range};
}

export function reflectWindows(material,elevations) {
  const link={
    uViewPhoto:{value:null},uViewMatrix:{value:new THREE.Matrix4()},
    uViewPlane:{value:new THREE.Vector4()},uViewBlend:{value:0},
  };
  reflectors.set(material,{link,elevations});
  const before=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer) {
    before.call(this,shader,renderer);
    Object.assign(shader.uniforms,link);
    shader.fragmentShader=`
      uniform sampler2D uViewPhoto;
      uniform mat4 uViewMatrix;
      uniform vec4 uViewPlane;
      uniform float uViewBlend;
      vec3 throughWindow(vec3 point, vec3 outside, vec2 offset) {
        if(uViewBlend<=0.)return outside;
        float d=dot(vec4(point,1.),uViewPlane);
        // Recessed entrance glass sees the view through the opening.
        float nearWall=1.-smoothstep(2.95,3.34,abs(d));
        vec4 p=uViewMatrix*vec4(point,1.);
        if(p.w<=0. || nearWall<=0.)return outside;
        vec2 st=.5+.5*p.xy/p.w+offset;
        vec2 f=min(st,1.-st);
        float edge=smoothstep(.004,.06,min(f.x,f.y));
        vec3 photo=texture2D(uViewPhoto,clamp(st,.002,.998)).rgb;
        return mix(outside,photo,edge*nearWall*uViewBlend);
      }
      vec3 throughWindowOn(vec3 point, vec3 n, vec3 outside, vec2 offset) {
        if(dot(n,uViewPlane.xyz)<.99)return outside;
        return throughWindow(point,outside,offset);
      }
    `+shader.fragmentShader;
  };
  return material;
}

// Share the adjoining façade reflection with clear entrance glass. There
// is still just one mirror render. Once a leaf turns on its hinge the
// reflected view in that plane no longer applies, so it fades away.
export function entranceGlass(material,faces) {
  if(!faces?.length)return material;
  const baseKey=material.customProgramCacheKey();
  const before=material.onBeforeCompile;
  material.customProgramCacheKey=()=>baseKey+'-clear-reflection-v1';
  material.onBeforeCompile=function(s,renderer){
    before.call(this,s,renderer);
    s.vertexShader='varying vec3 vPortalPoint,vPortalN;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vPortalPoint=(modelMatrix*vec4(transformed,1.)).xyz;
      vPortalN=normalize(mat3(modelMatrix)*normal);
      #include <project_vertex>`);
    s.fragmentShader='varying vec3 vPortalPoint,vPortalN;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(uViewBlend>.0){
        float fit=smoothstep(.945,.999,dot(normalize(vPortalN),uViewPlane.xyz));
        fit*=1.-smoothstep(.14,.29,abs(dot(vec4(vPortalPoint,1.),uViewPlane)));
        if(fit>.001){
          vec3 eyePortal=normalize(cameraPosition-vPortalPoint);
          float graze=1.-clamp(dot(eyePortal,vPortalN),.0,1.);
          vec3 scenePortal=throughWindow(vPortalPoint,vec3(0.),vec2(0.));
          float addition=(.216+.38*graze*graze)*fit;
          outgoingLight=mix(outgoingLight,scenePortal*vec3(.74,.91,1.),.84*fit*uViewBlend);
          diffuseColor.a=clamp(diffuseColor.a+addition*uViewBlend,.0,.935);
        }
      }
      #include <opaque_fragment>`);
  };
  return reflectWindows(material,faces);
}

// Use the same camera budget for polished interior surfaces. The mirror
// sees just the rooms in this group. Soft sky through the entrance can be
// approximated by the clear colour without drawing the campus twice.
export function polishedFloors(f,levels,rooms=f.group) {
  if(f.low)return;
  const faces=levels.map(({y,bounds:[a,b,c,d],includes})=>{
    const box=new THREE.Box3();
    for(const u of [a,b])for(const v of [c,d]){
      const [x,z]=f.at(u,v);
      box.expandByPoint(new THREE.Vector3(x,y,z));
    }
    return {
      box,range:5.75,plane:new THREE.Plane(new THREE.Vector3(0,1,0),-y),rooms,
      includes(p){
        if(!f.group.visible)return false;
        const [u,v]=f.local(p.x,p.z);
        return u>=a-.21&&u<=b+.21&&v>=c-.21&&v<=d+.21&&includes(u,v,p.y);
      }
    };
  });
  const mat=f.kit,before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-polished';
  mat.onBeforeCompile=function(s,renderer){
    before.call(this,s,renderer);
    s.vertexShader='varying vec3 vWalkFloor;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vWalkFloor=(modelMatrix*vec4(transformed,1.)).xyz;
      #include <project_vertex>`);
    s.fragmentShader='varying vec3 vWalkFloor;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(uViewBlend>0. && vKind<1.5 && vN.y>.98 && abs(vWalkFloor.y+uViewPlane.w)<.019) {
        vec4 clipFloor=uViewMatrix*vec4(vWalkFloor,1.);
        vec2 reflectionUV=.5+.5*clipFloor.xy/max(.001,clipFloor.w);
        vec2 edgeFloor=min(reflectionUV,1.-reflectionUV);
        float fade=smoothstep(.001,.061,min(edgeFloor.x,edgeFloor.y));
        vec2 grainFloor=texture2D(uHallGrain,vWalkFloor.xz*.461).rb-.5;
        vec2 jitterUV=reflectionUV+grainFloor*vec2(.004,.009);
        vec3 mirrorColour=textureLod(uViewPhoto,jitterUV,.584).rgb;
        mirrorColour+=textureLod(uViewPhoto,jitterUV+vec2(.001,.009),1.36).rgb;
        mirrorColour+=textureLod(uViewPhoto,jitterUV-vec2(.001,.009),1.36).rgb;
        float cosine=clamp(normalize(vEye).y,.0,1.);
        float specular=(.064+.331*pow(1.-cosine,2.8))*(vKind<.5?1.:.775);
        outgoingLight=mix(outgoingLight,mirrorColour/3.,fade*uViewBlend*specular);
      }
      #include <opaque_fragment>`);
  };
  reflectWindows(mat,faces);
}

// Reflect a perspective camera across a plane. Replace its near
// plane with the glass itself, so the interior of the building cannot
// obscure the sky, tree canopy or the buildings across the court.
export function mirrorCamera(camera,mirror,surface,offset=.075) {
  const plane=surface.clone();
  const normal=plane.normal;
  mirror.position.copy(camera.position).addScaledVector(normal,-2*plane.distanceToPoint(camera.position));
  const look=camera.getWorldDirection(new THREE.Vector3()).reflect(normal);
  mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(normal);
  mirror.lookAt(look.add(mirror.position));
  mirror.updateMatrixWorld();
  mirror.near=camera.near;
  mirror.far=camera.far;
  mirror.projectionMatrix.copy(camera.projectionMatrix);
  const p=mirror.projectionMatrix.elements;
  p[0]*=.86;
  p[5]*=.86;
  plane.constant-=offset;
  plane.applyMatrix4(mirror.matrixWorldInverse);
  const clip=new THREE.Vector4(...plane.normal.toArray(),plane.constant);
  const q=new THREE.Vector4((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
  if(clip.dot(q)<.001)return false;
  clip.multiplyScalar(2/clip.dot(q));
  p[2]=clip.x;
  p[6]=clip.y;
  p[10]=clip.z+1;
  p[14]=clip.w;
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  return true;
}

export function windowPass(renderer,scene,camera,roomsOnly=false) {
  const views=new Map();
  scene.traverse(mesh=>{
    const entry=reflectors.get(mesh.material);
    if(!entry)return;
    for(const face of entry.elevations) {
      if(roomsOnly&&!face.rooms)continue;
      if(!views.has(face))views.set(face,new Set());
      views.get(face).add(entry.link);
    }
  });
  if(!views.size)return ()=>{};
  const mirror=new THREE.PerspectiveCamera();
  const project=new THREE.Matrix4(),view=new THREE.Matrix4(),frustum=new THREE.Frustum();
  const direction=new THREE.Vector3(),lastLook=new THREE.Vector3(),lastPos=new THREE.Vector3();
  let current=null,target=null,frames=0;
  function clear() {
    if(!current)return;
    for(const slot of views.get(current)) {
      slot.uViewBlend.value=0;
      slot.uViewPhoto.value=null;
    }
  }
  return (size)=>{
    if(!size) {
      clear();
      current=null;
      target?.dispose();
      target=null;
      return;
    }
    camera.updateMatrixWorld();
    camera.getWorldDirection(direction);
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let active=null,best=0;
    for(const face of views.keys()) {
      const side=face.plane.distanceToPoint(camera.position);
      if(side<.34||side>face.range || !frustum.intersectsBox(face.box))continue;
      if(face.includes&&!face.includes(camera.position))continue;
      const distance=face.box.distanceToPoint(camera.position);
      const facing=Math.min(1,-direction.dot(face.plane.normal)+.13);
      const score=face.rooms?1.36:facing*(1-distance/face.range)*(face===current?1.15:1);
      if(distance<face.range && (face.rooms||facing>0) && score>best){best=score;active=face;}
    }
    if(!active) {
      clear();
      current=null;
      return;
    }
    // A small overscan lets the same projective image follow head turns.
    // Refresh on translation, a large turn or a time/lighting change.
    const k=active.rooms?Math.min(.48,416/Math.max(size.x,size.y)):Math.min(.64,704/Math.max(size.x,size.y));
    const w=Math.max(4,Math.round(size.x*k)),h=Math.max(4,Math.round(size.y*k));
    const moved=lastPos.distanceToSquared(camera.position)>.038 || direction.dot(lastLook)<.991;
    if(active!==current || moved || frames++>12 || target?.width!==w || target?.height!==h) {
      clear();
      current=null;
      if(!mirrorCamera(camera,mirror,active.plane))return;
      if(target&&target.texture.generateMipmaps!==!!active.rooms){target.dispose();target=null;}
      if(!target)target=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,
        generateMipmaps:!!active.rooms,minFilter:active.rooms?THREE.LinearMipmapLinearFilter:THREE.LinearFilter});
      target.setSize(w,h);
      project.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      const previous=renderer.getRenderTarget();
      const shadows=renderer.shadowMap;
      const {autoUpdate,needsUpdate}=shadows;
      const sky=active.rooms&&renderer.getClearColor(new THREE.Color()),alpha=sky&&renderer.getClearAlpha();
      // Avoid feedback and an extra three cascade renders per reflection.
      shadows.autoUpdate=shadows.needsUpdate=false;
      try {
        renderer.setRenderTarget(target);
        if(sky)renderer.setClearColor(0xb7c5ce,1);
        renderer.render(active.rooms||scene,mirror);
      } finally {
        if(sky)renderer.setClearColor(sky,alpha);
        shadows.autoUpdate=autoUpdate;
        shadows.needsUpdate=needsUpdate;
        renderer.setRenderTarget(previous);
      }
      current=active;
      frames=0;
      lastLook.copy(direction);
      lastPos.copy(camera.position);
    }
    for(const u of views.get(current)) {
      const plane=active.plane;
      u.uViewMatrix.value.copy(project);
      u.uViewPlane.value.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
      u.uViewBlend.value=THREE.MathUtils.smoothstep(best,.025,.32)*.905;
      u.uViewPhoto.value=target.texture;
    }
  };
}

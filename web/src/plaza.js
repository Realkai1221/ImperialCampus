// The 2021 lawn terrace. Local coordinates follow the two edges of the grass
// and the diagonal between Sherfield and Imperial College Road. See docs/walk.md.
import * as THREE from 'three';
import {BOX, CYL, FlatBuilder, SURF, mergeParts, part, rgb} from './geom.js';
import {masonryMaterial} from './queenstower.js';

export function preparePlaza(data) {
  const plaza=data.areas?.find(a=>a.r[0][0]===12.9 && a.r[0][1]===-13.4);
  if (data.plaza || !plaza) return;
  data.plaza = true;
  // The original setts would otherwise be drawn beneath the new flags.
  delete plaza.u;
  const diagonal=data.roads.find(r=>r.p[0]===-69.7 && r.p[1]===-15.7);
  if (diagonal) diagonal.w=3.72;
  // This mapped retaining wall was interpreted as a head-high boundary,
  // cutting across the library steps. Model the retaining courses below.
  data.barriers=data.barriers.filter(b=>!(b.k===0 && b.p[0]===-58.7 && b.p[1]===9.6));
  // The bench row belongs on top of the stone steps. Replace the rough instances.
  const f=data.furniture;
  for(let i=f.length-4;i>=0;i-=4) {
    const x=f[i+1],z=f[i+2];
    if(data.furnitureKinds[f[i]]==='bench' && x<-18 && x>-56 && z<-8 && z>-15) f.splice(i,4);
  }
}

function frame(x,z,a) {
  const c=Math.cos(a),s=Math.sin(a);
  return (u,v)=>[x+c*u-s*v,z+s*u+c*v];
}
const angle=-Math.atan2(4.6,38.6);
const north=frame(-57.75,-12.15,angle), west=frame(-62.75,-5.35,angle+Math.PI/2);
const pathAngle=Math.atan2(51.1,69), path=frame(-61,-9.2,pathAngle);
const westStart=west(26.7,0);
const westSteps=frame(...westStart,angle-Math.PI/2);
const top=-.185;
const wood=['#876348','#76533c','#694830','#8a654e','#745137'];

export function buildPlaza(world) {
  const group=new THREE.Group(), stone=[], metal=[];
  group.name='Dangoor Plaza · lawn terraces';
  const paving=new FlatBuilder((x,z)=>world.heightAt(x,z),1.3);
  function flags(at,u,v,l,w,col,surf=SURF.granite,y=.092) {
    paving.surface=surf;
    paving.quad(at(u,v),at(u+l,v),at(u+l,v+w),at(u,v+w),y,rgb(col),
      [u,v,u+l,v,u+l,v+w,u,v+w]);
  }
  // The flags meet the light granite at the eastern end of the covered way.
  flags(north,-13.6,-9.25,84.8,12.1,'#b2ada3');
  flags(north,-13.6,-9.25,84.8,1.55,'#a59f97');
  flags(north,-13.6,-1.17,84.8,.36,'#918f8b');
  flags(north,-13.6,-1.01,84.8,.045,'#524f49',SURF.plain);
  for (let i=-2;i<=11;i++) {
    const u=i*6.48;
    flags(north,u,-8.64,.31,7.49,'#a09a93');
    // Access covers aligned with the joints. The two slots are lifting keys.
    if(i%3===1) {
      flags(north,u+.69,-3.62,.78,.78,'#686763');
      flags(north,u+.725,-3.585,.71,.71,'#aaa79d');
      for(const v of [-3.52,-3.02]) flags(north,u+1.025,v,.11,.032,'#605f5d',SURF.plain);
    }
  }
  // The path widens into a level forecourt outside the library. Its banding
  // changes direction at the ramp. White edges run all the way to the road.
  flags(west,-3,-1.8,32.4,4.6,'#b0aaa1');
  flags(west,-3,-.87,32.4,.26,'#928e87');
  flags(path,-5,-1.84,72.5,3.68,'#c8c5bc');
  flags(path,-5,-1.39,72.5,2.78,'#929295',SURF.mosaic);
  for(const sign of [-1,1]) flags(path,-4,sign*1.39-.025,71.5,.05,'#686968',SURF.plain);
  const surface=paving.mesh(world.drapeMat,-77);
  surface.name='Sherfield flags and the diagonal granite path';
  group.add(surface);

  function slab(arr,at,a,col,u,y,v,sx,sy,sz,rotation={}) {
    const [x,z]=at(u,v);
    arr.push(part(BOX,col,{x,y,z,ry:-a,sx,sy,sz,...rotation}));
  }
  function terrace(at,a,length) {
    const slabAt=(...args)=>slab(stone,at,a,...args);
    // Recessed risers with projecting pale treads. The invisible platforms
    // share the edges of the visible caps, including the wide bench landing.
    for(let i=0;i<3;i++) {
      const y=top-(2-i)*.14, depth=i===2?1.84:.415, v=i*.415+depth/2;
      const [x,z]=at(length/2,v);
      slabAt('#aca597',length/2,y-.36,v+.018,length,.635,depth-.02);
      slabAt('#827e76',length/2,y-.062,v,length,.034,depth-.009);
      slabAt('#d1cabf',length/2,y-.023,v,length,.046,depth+.006);
      world.addPlatform({x,z,a,hu:length/2,hv:depth/2+.002,y});
    }
    slabAt('#8e897f',length/2,top+.001,1.03,length,.003,.042);
    for(let u=.54;u<length;u+=1.44)
      slabAt('#a7a297',u,top+.002,1.74,.008,.004,1.81);
  }
  terrace(north,angle,43.8);
  terrace(westSteps,angle-Math.PI/2,26.7);
  // On the library side the ramp crosses a natural change in level. Low
  // limestone kerbs sink into the ground as it rises. Recess the marker lamps.
  for(const sign of [-1,1]) {
    const v=sign*1.615;
    for(let i=0;i<6;i++) {
      const u=i-2.15, [x,z]=path(u,v), y=Math.max(top,world.heightAt(x,z)+.095);
      slab(stone,path,pathAngle,'#d4cfc4',u,y-.32,v,1,.64,.448);
      world.addPlatform({x,z,a:pathAngle,hu:.5,hv:.225,y});
      if(i%2===0) {
        for(const [r,col,d] of [[.074,'#625f59',.224],[.051,'#ffefc2',.232]]) {
          const [lx,lz]=path(u,v-sign*d);
          metal.push(part(CYL(r,r,.017,12),col,{x:lx,y:y-.147,z:lz,rx:Math.PI/2,ry:-pathAngle}));
        }
      }
    }
  }

  // Feathered contact under the benches and the feet. This remains visible in
  // the low-power renderer, where real-time sun shadows are switched off.
  const shade=new THREE.PlaneGeometry(1,1,12,6).toNonIndexed();
  const shadows=[];
  function contact(at,u,v,a,w,d) {
    const [x,z]=at(u,v);
    shadows.push(part(shade,'#221806',{x,y:top+.006,z,rx:-Math.PI/2,rz:-a,sx:w,sy:d}));
  }
  function bench(at,a,u,side) {
    contact(at,u,1.69,a,2.8,1.06);
    for(const du of [-1.08,1.08]) for(const dv of [-.242,.242]) contact(at,u+du,1.69+dv,a,.36,.28);
    const plank=(col,t,y,d,w,h,l,rotation)=>slab(metal,at,a,col,u+t,top+y,1.69+d*side,w,h,l,rotation);
    for(const end of [-1,1]) {
      for(const v of [-.242,.242]) {
        const back=v<0, h=back?.92:.66;
        plank(wood[1],end*1.08,h/2,v,.078,h,.075);
        plank('#43382e',end*1.08,.02,v,.09,.038,.083);
      }
      plank(wood[0],end*1.08,.682,0,.094,.053,.62);
      plank(wood[3],end*1.08,.39,0,.074,.086,.61);
    }
    for(let i=0;i<6;i++) plank(wood[i%5],0,.455,i*.085-.212,2.2,.043,.077);
    for(const h of [.365,.91]) plank(wood[2],0,h,-.24,2.22,.085,.075);
    for(let i=-12;i<=12;i++) plank(wood[(i+12)%5],i*.081,.694,-.243,.059,.389,.035);
    const [x,z]=at(u,1.69);
    world.addPlatform({x,z,a,hu:1.12,hv:.3,y:top+.477});
  }
  for(let i=0;i<12;i++) bench(north,angle,1.85+3.38*i,i<5?-1:1);
  bench(westSteps,angle-Math.PI/2,20.5,-1);
  bench(westSteps,angle-Math.PI/2,6.9,-1);

  // An engraved limestone seat at the crook of the steps, facing the diagonal.
  const sign=frame(...path(2.81,3.26),pathAngle+Math.PI/2);
  const [x,z]=sign(0,0);
  const y=top;
  slab(stone,sign,pathAngle+Math.PI/2,'#c0b8ad',0,y-.36,0,2.81,.72,1.03);
  world.addPlatform({x,z,a:pathAngle+Math.PI/2,hu:1.41,hv:.52,y});
  slab(metal,sign,pathAngle+Math.PI/2,'#cfc3ab',0,y+.281,0,2.34,.542,.56);
  slab(metal,sign,pathAngle+Math.PI/2,'#6e665c',0,y+.029,0,2.26,.058,.52);
  world.addPlatform({x,z,a:pathAngle+Math.PI/2,hu:1.17,hv:.28,y:y+.552});
  const canvas=document.createElement('canvas');
  canvas.width=768; canvas.height=128;
  const g=canvas.getContext('2d');
  g.font='67px Arial';
  g.fillStyle='#f5e9d6'; g.fillText('Dangoor Plaza',183,87);
  g.fillStyle='#796f60'; g.fillText('Dangoor Plaza',181,84);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(2.23,.37),
    new THREE.MeshLambertMaterial({map,transparent:true,depthWrite:false}));
  const [fx,fz]=sign(0,.283);
  face.position.set(fx,y+.315,fz);
  face.rotation.y=-(pathAngle+Math.PI/2);
  face.name='Dangoor Plaza inscription';
  group.add(face);
  for(const [parts,mat,name] of [[stone,masonryMaterial(false,'queens-tower-stone-v2'),'Three granite steps'],
    [metal,world.propMat,'Timber seats and path lights']]) {
    const mesh=new THREE.Mesh(mergeParts(parts),mat);
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  const shadowGeo=mergeParts(shadows);
  const uv=shade.getAttribute('uv');
  const strength=new Float32Array(shadowGeo.attributes.position.count);
  for(let i=0;i<strength.length;i++) {
    const j=i%uv.count;
    strength[i]=Math.max(0,1-(2*uv.getX(j)-1)**4-(2*uv.getY(j)-1)**2)**2;
  }
  shadowGeo.setAttribute('strength',new THREE.BufferAttribute(strength,1));
  const shadeMat=new THREE.MeshBasicMaterial({color:'#1d160e', transparent:true, opacity:.34, depthWrite:false});
  shadeMat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float strength; varying float shade;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshade=strength;');
    shader.fragmentShader='varying float shade;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=shade;');
  };
  const contactMesh=new THREE.Mesh(shadowGeo,shadeMat);
  contactMesh.name='Bench contact shadows';
  group.add(contactMesh);
  return group;
}

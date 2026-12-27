// The 2021 lawn terrace. Local coordinates follow the two edges of the grass
// and the diagonal between Sherfield and Imperial College Road. See docs/walk.md.
import * as THREE from 'three';
import {BOX, CYL, FlatBuilder, SURF, mergeParts, part, rgb} from './geom.js';
import {masonryMaterial} from './queenstower.js';
import {librarySteps,paveLibrary,shadeLibrarySeats} from './libraryPaths.js';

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
const north=frame(-57.75,-12.15,angle);
const pathAngle=Math.atan2(51.1,69), path=frame(-61,-9.2,pathAngle);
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
  flags(north,-13.6,-9.25,84.8,12.1,'#b5b1aa',SURF.terrace);
  // The colonnade cuts daylight along the inside edge of the walk.
  for(let i=0;i<paving.p.length;i+=3) {
    const v=paving.uv[i/3*2+1];
    const k=1-.37*Math.max(0,Math.min(1,(-v-5.2)/3.3));
    for(let j=0;j<3;j++) paving.c[i+j]*=k;
  }
  flags(north,-13.6,-9.25,84.8,1.55,'#a59f97');
  flags(north,-13.6,-1.17,84.8,.36,'#918f8b');
  flags(north,-13.6,-1.01,84.8,.045,'#494844',SURF.plain);
  for(const v of [-1.033,-.956]) flags(north,-10,v,66,.014,'#bbb8ad',SURF.plain);
  for(let i=0;i<12;i++) {
    const u=i*4.32-.3;
    flags(north,u,-1.114,.425,.244,'#454748',SURF.plain);
    for(let k=0;k<9;k++) flags(north,u+.014+k*.047,-1.104,.022,.224,'#91918a',SURF.plain);
  }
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
  paveLibrary(world,paving);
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
  function terrace(at,a,length,landing=1.84) {
    const slabAt=(...args)=>slab(stone,at,a,...args);
    // Recessed risers with projecting pale treads. The invisible platforms
    // share the edges of the visible caps, including the wide bench landing.
    for(let i=0;i<3;i++) {
      const y=top-(2-i)*.14, depth=i===2?landing:.415, v=i*.415+depth/2;
      const [x,z]=at(length/2,v);
      slabAt('#aca597',length/2,y-.36,v+.018,length,.635,depth-.02);
      slabAt('#827e76',length/2,y-.062,v,length,.034,depth-.009);
      slabAt('#d1cabf',length/2,y-.023,v,length,.046,depth+.006);
      // Return the joints over the nose into the riser. Stagger the
      // joints between courses so the treads read as separate stones.
      for(let u=.47+(i%2)*.72;u<length;u+=1.44) {
        slabAt('#928d84',u,y+.001,v,.009,.003,depth);
        slabAt('#8d897e',u,y-.026,v-depth/2-.005,.009,.05,.005);
      }
      world.addPlatform({x,z,a,hu:length/2,hv:depth/2+.002,y});
    }
    slabAt('#8e897f',length/2,top+.001,1.03,length,.003,.042);
  }
  terrace(north,angle,43.8);
  terrace(librarySteps.at,librarySteps.angle,librarySteps.length,librarySteps.landing);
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
  function contact(at,u,v,a,w,d,draped=false) {
    const [x,z]=at(u,v);
    const patch=part(shade,'#221806',{x,y:top+.006,z,rx:-Math.PI/2,rz:-a,sx:w,sy:d});
    if(draped) {
      const p=patch.attributes.position;
      for(let i=0;i<p.count;i++)p.setY(i,world.heightAt(p.getX(i),p.getZ(i))+.097);
    }
    shadows.push(patch);
  }
  shadeLibrarySeats(contact);

  // Cast posts at the ends of the two stone bands framing the crossing.
  const road=frame(0,42.75,-.117);
  for(const u of [-62.77,-59.63]) {
    const [x,z]=road(u,-9.75), ground=world.heightAt(x,z)+.091;
    const post=(r1,r2,h,y,col)=>metal.push(part(CYL(r1,r2,h,12),col,{x,y:ground+y,z}));
    post(.102,.117,.085,.025,'#343438');
    post(.074,.09,.86,.5,'#26272a');
    post(.081,.081,.09,.777,'#efd35a');
    post(.093,.093,.033,.918,'#47474a');
    post(.042,.087,.052,.959,'#242428');
    contact(road,u,-9.75,0,.56,.56,true);
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+.084*i,z+.084*j]),ground,ground+.985);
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

  // Timber-clad litter bins in gaps between seats. Both faces have a
  // pressed metal ring round the aperture. Keep the three treads clear.
  for(const u of [6.92,23.82,37.34]) {
    const put=(col,dx,y,dz,w,h,d)=>slab(metal,north,angle,col,u+dx,top+y,1.69+dz,w,h,d);
    contact(north,u,1.69,angle,.98,.94);
    put('#4b4840',0,.465,0,.535,.92,.51);
    put('#abaead',0,.98,0,.585,.119,.558);
    put('#d5d5cd',0,1.046,0,.611,.03,.594);
    for(const side of [-1,1]) {
      for(let i=-3;i<=3;i++){
        put(wood[(i+3)%5],i*.072,.386,side*.262,.065,.64,.029);
        put(wood[3-i%2],side*.27,.5,i*.072,.024,.866,.067);
      }
      for(const end of [-1,1]) put('#b2b1ac',end*.274,.5,side*.261,.038,.903,.047);
      put('#979998',0,.838,side*.266,.5,.263,.021);
      for(const [r,col,d] of [[.117,'#eeece4',.28],[.092,'#222426',.285]]) {
        const [x,z]=north(u,1.69+side*d);
        metal.push(part(CYL(r,r,.009,20),col,{x,y:top+.835,z,rx:Math.PI/2,rz:angle}));
      }
    }
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>north(u+i*.29,1.69+j*.28)),top,top+1.06);
  }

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

// Prince's Gardens. The mapped lamps in the grass are low path lights.
// Leave street lights, seats and bins outside the garden in the town batch.
import * as THREE from 'three';
import { BOX, CYL, mergeParts, part, pointInRing, ringOf } from './geom.js';

// Preserve the survey angles. Several centre points fall on the path itself.
// The two benches at the north-east fork sit beside the walks, clear of the
// trunks and the bin at the junction.
const setbacks = new Map([
  ['239.1,-49.4', [239.3,-47.9]],
  ['232.7,-64.3', [231.5,-64.46]],
  ['226.8,-105.6', [226.4,-105.67]],
  ['308.7,-127.6', [308.9,-129.15]],
  ['310.3,-116.1', [308.8,-119]],
  ['311.8,-127.4', [311.48,-127.4]],
]);
const binFacing = new Map([[311.8,1.37],[283,3],[302.7,1.08],[289.7,.87],[228.1,2.67],[248.6,2.74]]);

export function preparePrincesFurniture(data) {
  if (data.princesFurniture || !data.furniture?.length) return;
  const lawn = data.areas?.find(a=>a.r[0][0]===216.8 && a.r[0][1]===-160);
  if (!lawn) return;
  const ring=ringOf(lawn.r[0]), items=[], f=data.furniture;
  for (let i=f.length-4;i>=0;i-=4) {
    const kind=data.furnitureKinds[f[i]], x=f[i+1], z=f[i+2];
    if ((kind!=='lamp' && kind!=='bench' && kind!=='bin') || !pointInRing(x,z,ring)) continue;
    const a=kind==='bin' ? binFacing.get(x) ?? f[i+3] : f[i+3];
    items.push([kind,...(setbacks.get([x,z].join()) ?? [x,z]),a]);
    f.splice(i,4);
  }
  // Additional illuminated posts visible against the trees where the
  // garden walks meet the lane in front of Eastside.
  if (items.length) items.push(['lamp',317.16,-134.3,1.53],
    ['lamp',317.38,-127.2,1.53],['lamp',319.73,-62.48,1.53]);
  data.princesFurniture=items;
}

function frame(batch,x,z,a) {
  const c=Math.cos(a), s=Math.sin(a), base=batch.world.heightAt(x,z);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const grade=(u,v)=>batch.world.heightAt(...at(u,v))-base;
  function box(tint,u,y,v,sx,sy,sz,tilt=0,roll=0,dest=batch.solid) {
    // Rake each slat about its long axis before turning the entire seat.
    dest.push(part(BOX,tint,{x:u,y:base+y,z:v,rx:tilt,rz:roll,sx,sy,sz})
      .rotateY(a).translate(x,0,z));
  }
  function cylinder(tint,y,rTop,rBase,h,open=false,gap=0) {
    const n=batch.low ? 12 : 24;
    const g=gap ? new THREE.CylinderGeometry(rTop,rBase,h,n,1,true,gap,2*Math.PI-2*gap)
                : CYL(rTop,rBase,h,n,open);
    batch.solid.push(part(g,tint,{x,z,y:base+y,ry:a}));
    g.dispose();
  }
  function solid(w,d,h) {
    batch.world.addCollider([at(-w,-d),at(w,-d),at(w,d),at(-w,d)],base-.3,base+h);
  }
  // Feather each shadow into the grass. Sample the actual terrain at every
  // vertex rather than flattening the bench feet onto a common level.
  function shade(u,v,w,d,strength) {
    const g=new THREE.PlaneGeometry(w,d,w>1 ? 8 : 4,4);
    const {position:p,uv}=g.attributes, colours=[];
    for(let i=0;i<p.count;i++) {
      const [px,pz]=at(u+p.getX(i),v-p.getY(i));
      p.setXYZ(i,px,batch.world.heightAt(px,pz)+.015,pz);
      const factor=Math.max(0,1-(uv.getX(i)*2-1)**4-(uv.getY(i)*2-1)**2);
      colours.push(.013,.012,.008,strength*factor*factor);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colours,4));
    batch.shadows.push(g);
  }
  return {box,grade,cylinder,solid,shade,low:batch.low};
}

// Bleached timber, with darker end posts and a back raked away from the path.
function seat({box,grade,solid,shade,low},index) {
  const timber=['#998777','#9f917c','#8c8174','#968972','#afa18a'];
  const slat=i=>timber[(index+i*3)%timber.length];
  const oak='#766651', shadow='#5e5142';
  shade(0,0,2.18,.96,.35);
  solid(.902,.317,.898);
  for(const side of [-1,1]) {
    const u=.871*side;
    box(oak,u,.356,0,.071,.089,.571);
    box(slat(4),u,.651,-.006,.086,.05,.617);
    box(oak,u,.715,-.288,.067,.493,.067,-.156);
    if(!low) box(shadow,u,.175,0,.047,.049,.48);
    for(const v of [-.231,.231]) {
      const foot=grade(u,v)-.028, top=v<0 ? .537 : .633;
      box(oak,u,(top+foot)/2,v,.068,top-foot,.068);
      if (!low) {
        shade(u,v,.325,.306,.55);
        box('#c3b9a6',u+side*.035,.353,v,.004,.014,.014);
      }
    }
  }
  for(const v of [-.222,.222]) box(shadow,0,.356,v,1.685,.081,.044);
  const planks=low ? 4 : 7;
  for(let k=0;k<planks;k++){
    const v=(k/(planks-1)-.5)*.425;
    box(slat(k),0,.426+.285*v*v,v,1.681,.034,.425/(planks-1)-.009,-.54*v);
  }
  if (!low) box(oak,0,.371,0,.058,.062,.434);
  for(let k=0;k<5;k++) box(slat(k+1),0,.543+k*.092,-.261-k*.0145,1.693,.078,.038,-.156);
  box(slat(3),0,.944,-.325,1.803,.046,.062,-.156);
}

function litterBin({box,cylinder,solid,shade,low}) {
  const steel='#a5a7a0',trim='#747a77';
  solid(.226,.226,1.12);
  shade(0,0,.83,.79,.44);
  cylinder('#484a48',.058,.212,.212,.16);
  cylinder(steel,.415,.23,.226,.586);
  // The opening interrupts the steel jacket only on the side facing the path.
  cylinder('#222624',.763,.204,.204,.119,true);
  cylinder(steel,.764,.23,.23,.114,true,.721);
  cylinder(steel,.862,.232,.23,.084);
  cylinder('#c6c9bf',.911,.221,.232,.017,true);
  for (const d of [-1,1]) {
    box(trim,d*.229,.783,0,.025,.619,.047);
    box('#bcc3c2',d*.121,1.112,0,.249,.022,.303,0,-d*.211);
    if (!low) box(trim,d*.143,.764,.16,.017,.112,.056);
  }
  box('#c8cdc7',0,1.137,0,.038,.022,.309);
  if(!low) {
    cylinder(trim,.136,.234,.234,.027,true);
    cylinder('#ced0c8',.703,.233,.233,.01,true);
    cylinder(trim,.817,.233,.233,.009,true);
  }
}

function pathLight({box,shade,solid,low},lit) {
  solid(.095,.072,1.105);
  shade(0,0,.58,.46,.4);
  box('#363537',0,.039,0,.211,.118,.173);
  box('#24252a',0,.586,0,.16,1.014,.104);
  for(const u of [-.074,.074]) box('#3b3c40',u,.603,0,.018,.999,.144);
  box('#282830',0,1.085,0,.17,.043,.146);
  for(const d of [-1,1]) {
    box('#d6d5be',0,.598,d*.055,.094,.571,.009,0,0,lit);
    if(!low) {
      box('#1e2025',0,.905,d*.059,.143,.061,.021);
      box('#505156',0,.308,d*.059,.126,.015,.019);
    }
  }
}

export function buildPrincesFurniture(world,data) {
  const group=new THREE.Group(), items=data.princesFurniture;
  if (!items?.length) return group;
  const batch={solid:[],shadows:[],lit:[],low:world.quality==='low',world};
  items.forEach(([kind,x,z,a],i)=>{
    const f=frame(batch,x,z,a);
    if(kind==='lamp') pathLight(f,batch.lit);
    else if(kind==='bench') seat(f,i);
    else litterBin(f);
  });
  function add(name,g,material,cast=false) {
    const m=new THREE.Mesh(g,material);
    m.name='Prince’s Gardens · '+name;
    m.castShadow=cast && !batch.low;
    m.receiveShadow=cast;
    group.add(m);
  }
  add('seating, bins and lamps',mergeParts(batch.solid),world.propMat,true);
  if(batch.lit.length) {
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffe0a8',emissiveIntensity:.05});
    world.nightHooks.push(n=>{mat.emissiveIntensity=.05+1.82*n;});
    add('lamp diffusers',mergeParts(batch.lit),mat);
  }
  add('contact shadows',mergeParts(batch.shadows),new THREE.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,
  }));
  return group;
}

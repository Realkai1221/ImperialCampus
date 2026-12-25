// Imperial College Road, from the library to Queen's Gate.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, buildingUniforms } from './geom.js';
import { masonryMaterial } from './queenstower.js';
import { roomPane, sashGlass } from './glazing.js';

export function prepareWestRoad(data) {
  for (const b of data.buildings) {
    const [x,z]=b.r[0];
    if(x===-122.5 && z===95.6) Object.assign(b,{w:0,c:'#a74c39',rc:'#525663'});
    if(x===-143.2 && z===46) Object.assign(b,{w:0,c:'#89402f',rc:'#49505c'});
  }
  // The boundary polyline connects both sides of an opening at the old gate.
  for(const b of data.barriers||[]) {
    if(b.p[0]===-117 && b.p[1]===96.3 && b.p[2]===-121.4) b.p.splice(0,8);
  }
  if(data.barriers) data.barriers=data.barriers.filter(b=>!(b.p[0]===-121.9 && b.p[1]===54.8 && b.p[2]===-142));
}

const ivory='#ede7d8', red='#a4513a', green='#214738', lead='#434b52';
const blue='#14436c', steel='#303639', white='#f9f4ec';
const arch=new THREE.TorusGeometry(1,.094,6,20,Math.PI);
const roundel=new THREE.TorusGeometry(1,.15,4,10);
const spear=CYL(.001,.051,.14,5);

// A +u axis to the right when facing the elevation, +v towards the viewer.
// The same frame positions the wall, ironwork and collision outlines.
function frame(ctx,cx,cz,a) {
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>[cx+c*u+s*v,cz-s*u+c*v];
  function shape(batch,col,u,y,v,w,h,d,geometry=BOX,rz=0) {
    const [x,z]=at(u,v);
    if(!batch) {
      const t=ctx.transform;
      t.position.set(x,y,z);
      t.rotation.set(0,a,rz);
      t.scale.set(w,h,d);
      t.updateMatrix();
      ctx.bars.push([col,t.matrix.clone()]);
    } else batch.push(part(geometry,col,{x,y,z,ry:a,rz,sx:w,sy:h,sz:d}));
  }
  function solid(u,v,w,d,top) {
    ctx.world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+i*w/2,v+j*d/2)),-2,top);
  }
  const trim=(...args)=>shape(null,...args);
  const brick=(...args)=>shape(ctx.brick,...args);
  const stone=(...args)=>shape(ctx.stone,...args);
  const pane=(...args)=>shape(ctx.glass,...args);
  const detail=(...args)=>shape(ctx.detail,...args);
  function bed(mid,v,width,h,r,colour) {
    const [x,z]=at(mid,v);
    const base=ctx.world.heightAt(x,z)+h;
    if(colour) brick(colour,mid,base-.48,v,width,.9,1.21);
    stone('#d6cfc3',mid,base-.09,v,width+.05,colour ? .15 : .54,1.26);
    trim('#463d32',mid,base,v,width-.22,.07,1.06);
    solid(mid,v,width,1.22,base+.36);
    for(let j=0;j<width-.4;j+=.43) {
      const [px,pz]=at(mid-width/2+.3+j,v+.22*Math.sin(j*8));
      ctx.bushes.push([px,base+.16,pz,r+.1*Math.cos(16*j),Math.sin(j*.85)>.73?'#673333':Math.sin(j*8)>0?'#496426':'#344925']);
    }
  }
  return {at,solid,trim,brick,stone,pane,detail,bed};
}

function residence(ctx) {
  // No. 170. The street elevation has an entrance in place of the middle
  // pair of ground floor windows. Timber shutters sit clear of the sashes.
  const front=frame(ctx,-155.95,47.5,Math.atan2(3,25.5));
  function elevation(f,width,bays,main) {
    const {brick,trim,stone,pane,detail}=f;
    brick('#984a35',0,8,0,width,17,.2);
    stone('#c4b7a0',0,.36,.09,width,1.85,.27);
    for(const [y,depth,h] of [[1.23,.37,.14],[5.96,.27,.17],[11.22,.27,.13],[15.64,.41,.16],[15.99,.66,.29],[16.26,.83,.24]])
      trim(ivory,0,y,.08,width+depth,h,depth);
    for(let u=.25;u<width;u+=.38) trim('#dcd2bd',u-width/2,15.8,.29,.14,.24,.24);
    for(const sign of [-1,1]) for(let i=0;i<31;i++) {
      const w=i%2 ? .56 : .9;
      trim(i%3?ivory:'#dfd6c7',sign*(width-w)/2,1.52+i*.46,.14,w,.44,.19);
    }
    for(let i=0;i<bays;i++) {
      const u=(i-(bays-1)/2)*(main?3.04:3.03);
      for(const [j,y,h] of [[0,3.57,3.23],[1,8.69,3.34],[2,13.33,2.6]]) {
        if(!j && main && Math.abs(u)<2) continue;
        trim('#572e24',u,y,.118,1.73,h+.18,.08);
        trim(ivory,u,y,.16,1.55,h,.08);
        pane(roomPane(i%3?'#405460':'#617380',(i+3*j)%5===1),u,y,.206,1.36,h-.17,.033);
        for(let k=-2;k<=2;k++) trim(white,u,y+k*h/6,.24,1.4,k ? .031 : .084,.046);
        for(const side of [-1,1]){
          trim(white,u+side*.224,y,.24,.036,h-.18,.054);
          const l=u+side*1.1;
          trim(green,l,y,.19,.612,h,.11);
          trim('#19392d',l,y,.252,.488,h-.14,.02);
          for(let k=-4;k<=4;k++) trim('#315140',l,y+k*(h-.27)/9,.27,.49,k ? .047 : .108,.034);
        }
        trim(ivory,u,y-h/2-.04,.22,1.92,.16,.44);
        brick('#b36148',u,y+h/2+.24,.134,1.92,.288,.1);
        trim('#763929',u,y+h/2+.084,.153,1.83,.036,.14);
        if(!j){
          trim(lead,u,.56,.237,1.46,.6,.054);
          detail(ivory,u,.78,.26,.734,.24,.61,arch);
          for(let k=-2;k<=2;k++) trim(steel,u+.27*k,.58,.28,.043,.62,.044);
        }
      }
    }
  }
  elevation(front,25.68,8,true);
  elevation(frame(ctx,-169.55,42.15,Math.atan2(-13.7,1.7)),13.81,4,false);
  elevation(frame(ctx,-144,39.3,Math.atan2(13.4,-1.6)),13.5,4,false);
  const {trim,brick,stone,detail,pane,bed,solid}=front;
  for(const side of [-1,1]){
    for(const u of [5.25,9.28]) {
      trim(lead,side*u,17.36,-.97,2.2,2.14,1.76);
      trim(ivory,side*u,17.42,-.04,1.94,2.24,.26);
      pane('#475961',side*u,17.45,.11,1.56,1.89,.08);
      trim(white,side*u,17.45,.17,.062,1.9,.08);
      trim(white,side*u,17.46,.17,1.58,.071,.08);
      trim(lead,side*u,18.66,-.87,2.28,.2,2.31);
    }
    for(const v of [-3.2,-10]) {
      brick(red,side*11.5,19.35,v,1.61,4.75,1.14);
      brick('#85402d',side*11.5,21.72,v,1.77,.19,1.33);
      for(let j=-1;j<=1;j++) detail('#bb6847',side*11.5+j*.49,22.12,v,1,1,1,CYL(.131,.2,.7));
    }
    // Raised garden flanks the short stone stair.
    bed(side*7.86,6.6,10.36,.64,.54,red);
    solid(side*1.54,.52,.52,.93,5);
    for(const u of [1.31,1.83]) {
      const x=side*u;
      stone(ivory,x,3.12,.53,.429,3.68,.83);
      for(let k=-1;k<=1;k++) trim('#c9baa5',x+k*.096,3.2,.954,.041,3.19,.033);
      for(const y of [1.43,1.73,4.76,4.96]) stone(ivory,x,y,.57,.557,.176,1.05);
    }
  }
  for(let j=0;j<7;j++) {
    const v=1.04+j*.38, y=1.243-.164*j;
    stone('#cec5b5',0,y-.143,v,4.25,.286,.44);
    const [x,z]=front.at(0,v);
    ctx.world.addPlatform({x,z,a:-Math.atan2(3,25.5),hu:2.125,hv:.22,y});
  }
  stone('#c7bfb1',0,.58,.43,4.25,1.326,.86);
  solid(0,.26,2.24,.52,4);
  // Arched transom and fanlight, moulded broken arch above the entablature.
  trim('#36251f',0,2.88,.33,2.21,3.47,.37);
  for(const side of [-1,1]) for(const y of [1.95,3.28]) {
    trim('#6b4231',side*.517,y,.527,.899,1.17,.05);
    trim('#482f26',side*.517,y,.553,.73,1,.05);
    detail('#ad9255',side*.13,2.58,.64,.06,.06,.06,new THREE.IcosahedronGeometry(1,1));
  }
  detail('#263844',0,4.04,.577,1.085,1,.09,new THREE.CircleGeometry(1,20,0,Math.PI));
  for(let i=-3;i<=3;i++) {
    const a=i*.406;
    trim(ivory,-Math.sin(a)*.49,4.04+Math.cos(a)*.49,.61,.036,1,.04,BOX,a);
  }
  detail(ivory,0,4.05,.6,1.12,1.04,1,arch);
  stone(ivory,0,5.19,.55,4.77,.31,1.14);
  detail(ivory,0,5.29,.7,2.01,1.21,1.62,arch);
  detail('#c3b9a7',0,5.29,.7,1.81,1.026,1.23,arch);
  detail(ivory,0,5.97,.87,.428,.566,.26,new THREE.IcosahedronGeometry(1,1));
  brick(red,0,17.86,-.83,5.8,3.2,2.06);
  for(let j=0;j<5;j++){
    const width=5.72-j*.7;
    brick(red,0,19.33+j*.39,-.78,width,.41,1.96);
    trim(ivory,0,19.51+j*.39,.18,width+.16,.114,.32);
  }
  detail(ivory,0,19.35,.32,1.45,1.24,1.43,arch);
  pane('#425662',0,18.24,.249,2.4,2.24,.07);
  for(let i=-1;i<=1;i++) trim(white,i*1.18,18.3,.348,.088,2.43,.16);
  trim(ivory,0,17.09,.35,2.9,.2,.42);
}
// The two opposing elevations are read almost parallel to the glass for
// most of the walk. Model the actual depth of the mullions and reveals.
function library(ctx) {
  const {trim,pane,stone,bed}=frame(ctx,-88.2,43.95,Math.atan2(5.9,47.6));
  trim('#414442',0,9.4,.067,47.97,20.6,.13);
  const bay=47.96/28;
  for(let i=0;i<28;i++){
    const u=(i-13.5)*bay;
    for(const [y,h] of [[1.54,4.28],[17.74,3.49]]) {
      pane(roomPane(i%3?'#496273':'#384e5c',i%5===2),u,y,.18,bay-.04,h,.076);
      trim('#b4b7b4',u+bay/2,y,.26,.066,h,.24);
      trim('#a8a8a4',u,y+h*.24,.23,bay,.054,.073);
    }
    pane(roomPane('#303e47',i%7===0),u,10.23,.143,bay,10.81,.046);
    stone(['#cac5bc','#d2ccbd','#d1ccbf','#c9c4b8'][i%4],u,10.21,.367,bay-.408,11.02,.502);
    for(const y of [8.39,12.01]) trim('#6b6661',u,y,.358,bay,.103,.487);
  }
  for(const [y,h] of [[3.97,.55],[4.52,.48],[15.81,.41],[19.58,.32]]) stone('#d8d0be',0,y,.32,48.08,h,.67);
  for(const u of [-16.1,-6.6,2.9,12.4]) bed(u,2.66,8.96,.26,.442);
}

function wolfson(ctx) {
  const face=frame({...ctx,glass:ctx.mirror},-85.3,63.25,Math.atan2(5.5,44.8)-Math.PI);
  const {trim,stone,pane}=face;
  const bay=45.14/25;
  trim('#333a3d',0,13,.09,45.14,26,.155);
  for(let i=0;i<25;i++){
    const u=(i-12)*bay;
    if(i>2) {
      stone(i%3?'#c5b7ab':'#cdbeb5',u,.751,.213,bay-.018,2.13,.31);
      trim('#555150',u,-.28,.223,bay,.44,.345);
    }
    for(let k=0;k<6;k++){
      const y=1.79+k*4;
      pane(roomPane(['#638083','#557781','#5e737a','#49636f'][(i+3*k)%4],(i+2*k)%7===1),u,y+1.57,.231,bay-.02,3.12,.097);
      pane(roomPane('#8b9fa4',false),u,y+3.53,.235,bay-.02,.806,.103);
      trim('#1c282c',u,y+3.128,.32,bay,.058,.104);
    }
    trim('#20272a',u+bay/2,13.88,.34,.078,24.28,.31);
    trim('#768285',u+bay/2,13.88,.50,.029,24.28,.018);
  }
  for(let j=0;j<=6;j++) trim('#2c3236',0,1.79+4*j,.34,45.19,.113,.19);
  trim('#9ba7aa',0,25.96,.21,45.26,.156,.61);
  // Glazed returns beside the canopy.
  for(let i=0;i<3;i++) {
    const x=(i-12)*bay;
    pane('#334451',x,.91,.29,bay-.05,3.62,.18);
    trim(lead,x+bay*.5,.91,.4,.082,3.62,.17);
  }
  const u=-20.31;
  const y=ctx.world.heightAt(...face.at(u,1.27));
  for(const side of [-1,1]) {
    const leaf=u+side*.541;
    trim('#172329',leaf,y+1.32,.523,1.082,2.644,.067);
    pane('#3d4b50',leaf,y+1.32,.569,1,2.5,.038);
    trim('#cad3d3',u+side*.133,y+1.18,.684,.034,.564,.054);
    for(const h of [.89,1.46]) trim('#b9c3c2',u+side*.133,y+h,.633,.041,.042,.118);
    trim('#bdc7c9',leaf,y+1.04,.604,1,.045,.021);
  }
  trim(lead,u,y+2.65,.485,4.13,.134,.41);
  trim('#dfe2df',u,y+2.855,1.156,4.27,.217,1.93);
  trim('#626869',u,y+2.766,2.117,4.29,.044,.078);
  trim(blue,u,y+3.381,.541,4.21,.828,.085);
  plaque(ctx,face,u,y+3.381,.594,4.15,.737,['Sir Ernst Chain Building','Wolfson Laboratories']);
  stone('#b2b1aa',u,y-.038,.832,3.85,.235,1.56);
}

function plaque(ctx,f,u,y,v,w,h,lines,light=false) {
  const canvas=document.createElement('canvas');
  canvas.width=512; canvas.height=Math.ceil(512*h/w);
  const g=canvas.getContext('2d'), color=light?'#182433':'#f7f7f7';
  g.fillStyle=light?'#f5f2e8':'#03447b';
  g.fillRect(0,0,512,canvas.height);
  g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=color;
  const line=canvas.height/(lines.length+.24);
  g.font='bold '+Math.round(line*.81)+'px Arial';
  lines.forEach((l,i)=>g.fillText(l,256,(i+.62)*line,476));
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const [x,z]=f.at(u,v), [px,pz]=f.at(u,v+1);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map}));
  sign.position.set(x,y,z); sign.lookAt(px,y,pz); ctx.group.add(sign);
}

function gates(ctx) {
  const a=.118-Math.PI/2;
  const gate=frame(ctx,-121.4,57.5,a);
  const base=ctx.world.heightAt(-121.4,57.5);
  const mouth=frame(ctx,-173.15,63.85,a);
  function pier(f,u,width,h) {
    f.brick(red,u,base+h/2-.22,0,width,h+.44,width);
    f.solid(u,0,width,width,base+h+.3);
    for(const [y,k,d] of [[-.2,1.04,.12],[.02,1.22,.17],[.2,1.12,.2],[.33,1.28,.124],[.427,1,.08]])
      f.stone(ivory,u,base+h+y,0,width*k,d,width*k);
  }
  function rails(f,u,w,bottom,top,colour,leaf=false) {
    const step=w/Math.ceil(w/.172);
    for(let x=u-w/2;x<=u+w/2+.001;x+=step) {
      f.trim(colour,x,base+(top+bottom)/2,0,.033,top-bottom,.045);
      f.detail(colour,x,base+top+.059,0,1,1,1,spear);
    }
    for(const y of [bottom+.07,bottom+.31,top-.34,top-.15])
      f.trim(colour,u,base+y,0,w+.076,.064,.084);
    if(leaf){
      for(let j=-3;j<=3;j++) {
        const x=u+j*.35;
        f.detail(colour,x,base+bottom+.19,0,.103,.103,.14,roundel);
        f.detail(colour,x,base+top-.245,0,.084,.084,.137,roundel);
        // Paired scrolls rise over the spear heads.
        const y=base+top+.38-.092*Math.abs(j);
        f.detail(colour,x,y,0,.163,.13,.121,roundel);
        f.trim(colour,x,y-.21,0,.033,.36,.047);
      }
      for(const side of [-1,1]) f.trim(colour,u+side*w*.5,base+top/2+.15,0,.087,top+.22,.103);
    }
    f.solid(u,0,w,.096,base+top);
  }
  for(const side of [-1,1]) {
    pier(gate,side*3.035,.832,2.96);
    pier(gate,side*5.34,.634,2.47);
    // Leave the small pedestrian openings and swing both leaves inwards.
    const hinge=gate.at(side*2.583,0);
    const leaf=frame(ctx,...hinge,a-side*.981);
    rails(leaf,-side*1.274,2.548,.17,2.47,blue,true);
    for(const y of [.48,1.96]) gate.trim(steel,side*2.675,base+y,0,.38,.115,.144);
    const end=side<0?27.1:38.96, width=end-5.68;
    rails(gate,side*(end-width/2),width,.46,2.21,blue);
    gate.brick(red,side*(end-width/2),base-.1,0,width,1.09,.458);
    gate.stone('#d6c7b0',side*(end-width/2),base+.477,0,width,.12,.53);
    for(let x=10.9;x<end;x+=5.36) pier(gate,side*x,.604,2.32);
    for(const u of [5.23,12.54]) pier(mouth,side*u,.65,2.14);
    mouth.brick(red,8.88*side,base+.386,0,7,.99,.59);
    mouth.stone('#cfc3b4',8.88*side,base+.93,0,7,.147,.756);
    rails(mouth,8.88*side,7,.98,2.11,'#1b2526');
  }
  plaque(ctx,mouth,7.71,base+1.39,.108,3.24,.456,['IMPERIAL COLLEGE ROAD'],true);
  // Recessed wall along the garden side, just inside the north pavement.
  const wall=frame(ctx,-131.89,55.95,.114);
  wall.brick('#8a4230',0,.61,0,20.38,2.58,.36);
  wall.stone('#cfc3ae',0,1.94,0,20.55,.164,.58);
  wall.solid(0,0,20.38,.38,2.02);
  for(let i=-3;i<=3;i++) wall.brick('#a5543c',i*3.35,.77,.12,.404,2.22,.417);
  plaque(ctx,wall,5,1.15,.206,2.19,.79,['Imperial College','London']);
  const ret=frame(ctx,-142.59,51.55,a);
  ret.brick(red,0,.6,0,11.14,2.58,.342);
  ret.stone('#cfc3ae',0,1.94,0,11.21,.164,.57);
  ret.solid(0,0,11.14,.342,2.02);
}

export function buildWestRoad(world) {
  const group=new THREE.Group(), low=world.quality==='low';
  group.name='Imperial College Road · west';
  const ctx={world,group,brick:[],stone:[],glass:[],mirror:[],detail:[],bars:[],transform:new THREE.Object3D(),bushes:[]};
  residence(ctx);
  library(ctx);
  wolfson(ctx);
  gates(ctx);
  world.addShrubs(ctx.bushes);
  const mat=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffce89',emissiveIntensity:0}),low);
  world.nightHooks.push(n=>{mat.emissiveIntensity=.44*n;});
  const bars=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),ctx.bars.length);
  ctx.bars.forEach(([hex,m],i)=>{bars.setMatrixAt(i,m); bars.setColorAt(i,new THREE.Color(hex));});
  bars.name='Timber, mullions and railings';
  group.add(bars);
  for(const [batch,material] of [[ctx.brick,masonryMaterial(true,'queens-tower-brick-v2')],
    [ctx.stone,masonryMaterial(false,'queens-tower-stone-v2')],[ctx.detail,world.propMat],[ctx.glass,mat]]) {
    group.add(new THREE.Mesh(mergeParts(batch),material));
  }
  for(const mesh of group.children){mesh.castShadow=!low && mesh.material!==mat; mesh.receiveShadow=true;}
  const reflection=new THREE.Mesh(mergeParts(ctx.mirror),laboratoryGlass());
  reflection.name='Wolfson · library reflection';
  reflection.receiveShadow=true;
  group.add(reflection);
  return group;
}

// Project a reflected ray onto the library elevation across the carriageway.
// The slit windows shift behind Wolfson's transoms as the viewer moves.
// This stays in the original colour pass, including on mobile.
function laboratoryGlass() {
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>'wolfson-library-1';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,buildingUniforms);
    const decl='varying vec3 labPoint;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlabPoint=position;');
    shader.fragmentShader=decl+`uniform vec3 uSkyHorizon,uSkyTop,uSunDir,uSunCol;
      uniform float uNight,uSunAmt;
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 axis=vec2(.99241,-.12297), south=vec2(-axis.y,axis.x);
      vec2 delta=labPoint.xz-vec2(-88.2,43.95);
      float cosine=max(.035,-dot(ray.xz,south));
      float path=(dot(delta,south)-.53)/cosine;
      vec2 hit=vec2(dot(axis,delta+ray.xz*path),labPoint.y+ray.y*path);
      // Slight bow and tint variations between sealed units.
      float wave=sin(dot(labPoint.xz,axis)*3.47+labPoint.y*.8);
      hit+=vec2(wave,cos(labPoint.y*1.57))*.028;
      float pixel=clamp(max(fwidth(hit.x),fwidth(hit.y)),.016,.7);
      float window=abs(fract(hit.x/1.713)-.5);
      float panel=smoothstep(.116-pixel*.32,.123+pixel*.32,window);
      float transom=step(4.7,hit.y)*step(hit.y,15.74);
      float lintel=step(3.7,hit.y)*step(hit.y,4.7)+step(15.74,hit.y)*step(hit.y,16.);
      vec3 wall=mix(vec3(.117,.164,.186),vec3(.79,.722,.616),
        clamp(mix(.24*step(window,.027),panel,transom)+lintel,0.,1.));
      float mask=(1.-smoothstep(23.84-pixel,23.99+pixel,abs(hit.x)))*
        (1.-smoothstep(19.7-pixel,19.8+pixel,hit.y));
      vec3 sky=mix(uSkyHorizon,uSkyTop,sqrt(max(ray.y,0.)));
      vec3 exterior=mix(sky*mix(.19,1.,smoothstep(1.,12.,hit.y)),wall*uSkyHorizon,mask);
      exterior*=mix(.32,1.,smoothstep(-1.,12.,hit.y));
      float lit=step(.001,diffuseColor.r);
      float blind=smoothstep(.171,.227,diffuseColor.g);
      float spandrel=step(.31,diffuseColor.g);
      float edge=pow(clamp(1.-cosine,0.,1.),3.);
      diffuseColor.r=max(diffuseColor.r,.74*diffuseColor.g);
      diffuseColor.rgb*=.24+.26*spandrel;
      totalEmissiveRadiance+=exterior*vec3(.83,.942,1.)*(.40+.34*edge+.017*wave)
        + uSkyHorizon*blind*.054 + vec3(1.,.65,.32)*uNight*lit*.43
        + uSunCol*uSunAmt*pow(max(dot(ray,uSunDir),0.),320.);
    `);
  };
  return mat;
}

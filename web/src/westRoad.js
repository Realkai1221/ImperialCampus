// Imperial College Road, from the library to Queen's Gate.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, FlatBuilder, rgb, SURF } from './geom.js';
import { concrete } from './lawn.js';
import { addWolfson, laboratoryGlass, prepareWolfson } from './wolfson.js';
import { masonryMaterial } from './queenstower.js';
import { addAlexandra, prepareAlexandra } from './alexandra.js';
import { roomPane, sashGlass } from './glazing.js';
import { readingGlass, windowSheet } from './libraryWings.js';

export function prepareWestRoad(data) {
  prepareWolfson(data);
  prepareAlexandra(data);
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
// The road and library axes differ by about a third of a degree. Keep
// paving joints on the road axis and wall panels on the mapped footprint.
function libraryPaving(world) {
  const c=Math.cos(.117),s=Math.sin(.117);
  const at=(u,v)=>[c*u+s*v,42.75-s*u+c*v];
  const paving=new FlatBuilder((x,z)=>world.heightAt(x,z),1.27);
  const patch=(a,b,u,v,colour,mat=SURF.paving)=>{
    paving.surface=mat;
    paving.quad(at(a,b),at(u,b),at(u,v),at(a,v),.094,rgb(colour),
      [a,b,u,b,u,v,a,v]);
  };
  // Return around the corner, stopping at the zebra and the tactile pad.
  patch(-112.4,-9.25,-67,-4.08,'#b0aba2');
  patch(-67,-9.25,-64.3,-8,'#b0aba2');
  patch(-112.4,-4.08,-69.42,-3.19,'#aea9a1');
  patch(-69.42,-4.08,-66.38,-3.90,'#b8b1a7',SURF.granite);
  patch(-112.4,-8.71,-67,-8.36,'#8c8982',SURF.stone);
  for(const v of [-8.57,-8.515]) patch(-112.4,v,-67,v+.029,'#444444',SURF.plain);
  patch(plantingWest,-6.81,plantingEast,-3.148,'#584330',SURF.gravel);
  for(const v of [-2.632,-2.464])patch(-112.457,v,-70.472,v+.077,'#d9a53a',SURF.paint);
  for(const u of [-112.457,-70.516])patch(u,-2.69,u+.071,-2.344,'#d9a53a',SURF.paint);
  for(const u of [-108.65,-98.75,-88.85,-78.95,-71.75]){
    patch(u,-7.876,u+.644,-7.245,'#534f4a',SURF.plain);
    patch(u+.024,-7.852,u+.62,-7.269,'#98958d');
    for(const du of [.084,.557])patch(u+du-.022,-7.614,u+du+.022,-7.508,'#514d4a',SURF.plain);
    if(world.quality!=='low'){
      patch(u,-8.66,u+.464,-8.405,'#353635',SURF.plain);
      for(let j=0;j<10;j++) patch(u+.047*j,-8.648,u+.047*j+.025,-8.418,'#8d8982',SURF.plain);
    }
  }
  // Soft contact where diffuse sky light is occluded by the glazing sill.
  for(let i=0;i<paving.uv.length/2;i++) {
    const v=paving.uv[2*i+1];
    const shade=1.-.35*THREE.MathUtils.smoothstep(-v,7.78,9.06);
    for(let j=0;j<3;j++) paving.c[i*3+j]*=shade;
  }
  const mesh=paving.mesh(world.drapeMat,-76);
  mesh.name='Library · Imperial College Road pavement';
  mesh.frustumCulled=true;
  return mesh;
}

// Across Imperial College Road the laboratory rises six storeys then
// drops one level at the Chemistry link. Intersect a reflected sightline
// with that glass wall and its 32 bays in the frame used by wolfson.js.
const libraryReflection=interior=>/* glsl */ `
  vec2 libD=vPane.xz-vec2(-88.2,43.95);
  vec2 libN=vec2(.12299,.99241);
  float wallDepth=dot(libD,libN);
  if(wallDepth>0. && wallDepth<.47 && abs(dot(libD,vec2(libN.y,-libN.x)))<24.08) {
    vec2 axis=vec2(.993164,-.116733), south=vec2(-axis.y,axis.x);
    vec2 delta=vPane.xz-vec2(0.,58.5);
    float travel=(-5.34-dot(delta,south))/max(.06,dot(R.xz,south));
    float u=dot(axis,delta+travel*R.xz);
    float h=vPane.y+travel*R.y;
    float eastEnd=step(-69.753,u);
    vec2 rayHit=vec2(u+107.84,h-1.965)/vec2(1.410625,3.998);
    vec2 grid=floor(rayHit), section=fract(rayHit);
    float noise=paneHash(grid);
    float band=1.-smoothstep(.197,.224,section.y);
    float strip=1.-smoothstep(.012,.032+pixel*.17,min(section.x,1.-section.x));
    float seam=1.-smoothstep(.004,.011+pixel*.12,min(section.y,1.-section.y));
    vec3 sheet=vec3(.21,.31,.355)+.11*noise+band*vec3(.09,.125,.104);
    sheet*=1.-.67*max(strip,seam);
    sheet=mix(vec3(.39,.373,.32),sheet,smoothstep(1.87,2.01,h));
    vec3 opposite=sheet*uSkyHorizon*(.46+.54*smoothstep(-1.,14.,h));
    opposite+=vec3(.18,.124,.061)*uNight*step(.68,noise)*(1.-band);
    float mask=smoothstep(-108.,-107.76,u)*(1.-smoothstep(-62.8,-62.61,u))
               *(1.-smoothstep(25.84,26.1,h+3.998*eastEnd));
    light=mix(light,opposite,mask);
    opacity=clamp(opacity+.12,0.,1.);
    if(!${interior} && vPane.y<2.64){
      // Parallax of the study lights behind the lower windows.
      vec2 inward=vec2(dot(R.xz,vec2(libN.y,-libN.x)),R.y)/facing;
      float depth=(2.38-vPane.y)/max(.001,inward.y);
      float row=1.-smoothstep(.071,.124,abs(mod(depth,2.9)-1.45));
      float tube=1.-smoothstep(.32,.38,abs(fract((pos.x+depth*inward.x)*.364)-.5));
      float lamp=row*tube*step(.01,inward.y)*smoothstep(.3,1.,depth)*(1.-smoothstep(8.,11.,depth));
      float tableY=vPane.y+inward.y*1.3;
      float tableX=pos.x+inward.x*1.3;
      float desk=1.-smoothstep(.031,.048,abs(tableY-.369));
      float screenEdge=abs(fract(tableX*.738)-.5);
      float monitor=(1.-smoothstep(.188,.202,screenEdge))*(1.-smoothstep(.173,.207,abs(tableY-.67)));
      light=mix(light,vec3(.036,.044,.049),monitor*.72);
      light=mix(light,vec3(.49,.429,.318),desk*.64);
      totalEmissiveRadiance+=vec3(.76,.77,.724)*lamp*(.56+.44*uNight);
    }
  }
`;

// Separate, closed side door on Imperial College Road. The public way
// into the library is on the other face, through the rounded projection.
function libraryGround(ctx,f,half,bottom) {
  const {at,trim,pane,solid}=f;
  const left=half-6.1, count=21,step=(half+left)/count, low=ctx.world.quality==='low';
  const open=ctx.world.data?.libraryRooms;
  const head=bottom-.653;
  trim('#382e2b',0,bottom-.346,.097,half*2,.637,.132);
  trim('#191b1b',0,bottom-.642,.166,half*2,.077,.119);
  trim('#766e65',0,bottom-.084,.207,half*2,.066,.194);
  for(let i=0;i<count;i++) {
    const x=step*(i+.5)-half;
    const g=ctx.world.heightAt(...at(x,.23)), sill=g+.64;
    const tint=['#354b52','#415962','#405056','#364b4f','#42545c'][i%5];
    pane(roomPane(tint,i%4!==2),x,(head+sill)/2,.117,step-.019,head-sill,.037);
    trim('#433632',x,g+.287,.128,step-.011,.718,.13);
    trim('#b3ada0',x,sill,.166,step,.058,.19);
    trim('#2b3032',x+step/2,(head+sill)/2,.135,.021,head-sill,.039);
    if(low) {
      trim('#c9ccb9',x,head-.43,.143,1.15,.029,.012);
      trim('#8f9089',x,sill+.245,.143,step-.013,.022,.012);
    }
  }
  // Thin joints on the glass in front of the pale structural columns.
  const post=CYL(1,1,1,low?7:12);
  for(let i=0;i<=8;i++){
    const u=left-i*step*2.5,g=ctx.world.heightAt(...at(u,.23));
    f.detail('#d6d1c2',u,(head+g)/2,.094,.144,head-g,.144,post);
    trim('#f4efdf',u-.041,(head+g)/2,.231,.029,head-g,.019);
    for(const d of [-1,1])trim('#aeb4b3',u+d*.132,(head+g)/2,.171,.047,head-g,.099);
    trim('#777468',u,g+.148,.176,.349,.325,.208);
  }
  const door=half-3.97,level=ctx.world.heightAt(...at(door,.42))+.11;
  if(open) {
    // Leave only the jambs and head of the timber surround behind the
    // door lights. The street door itself stays closed.
    for(const [a,b] of [[left,door-1.04],[door+1.04,half-2.55],[half-1.09,half]])
      trim('#413230',(a+b)/2,level+1.9,.139,b-a,4.082,.116);
    trim('#312724',half-3.058,level+3.41,.139,3.95,1.025,.116);
  } else for(let i=0;i<6;i++){
    const u=left+(i+.5)*6.1/6;
    trim(['#413230','#312724','#443535'][i%3],u,level+1.9,.139,6.1/6-.015,4.082,.116);
    if(!low)for(let k=0;k<4;k++)trim('#493b36',u+.23*Math.cos(i+k),level+.41+k*.735,
      .199,.274,.009,.005,BOX,.3*Math.cos(i*k+.4));
  }
  const oak='#ab7847', graphite='#212627';
  for(const [u,w] of [[door,2.09],[half-1.819,1.474]]){
    if(open) {
      trim(graphite,u,level+.12,.217,w,.248,.05);
      trim(graphite,u,level+2.35,.217,w,.187,.05);
      trim(graphite,u,level+2.875,.217,w,.057,.05);
    } else trim(graphite,u,level+1.447,.217,w,2.904,.05);
    pane(roomPane('#35424a',false),u,level+2.645,.252,w-.141,.417,.028);
    for(const s of [-1,1]){
      trim('#574741',u+s*(w/2-.013),level+1.451,.26,.116,2.908,.148);
      trim(oak,u+s*(w/2-.029),level+1.451,.34,.039,2.916,.047);
    }
    for(const h of [2.398,2.904]) trim(oak,u,level+h,.285,w,.063,.159);
  }
  for(const s of [-1,1]) {
    const u=door+s*.485;
    pane(roomPane('#26353d',false),u,level+1.264,.25,.879,2.106,.038);
    for(const d of [-1,1])trim(graphite,u+d*.452,level+1.198,.274,.061,2.369,.068);
    trim('#393533',u,level+.112,.289,.974,.221,.073);
    trim('#929c9a',u,level+1.034,.307,.908,.036,.022);
    trim('#c6c2b5',door+s*.133,level+1.167,.37,.036,.587,.059);
    for(const h of [.913,1.417])trim('#8c928f',door+s*.133,level+h,.32,.031,.038,.102);
  }
  pane(roomPane('#31444a',true),half-1.819,level+1.29,.257,1.32,2.106,.036);
  trim(oak,half-1.819,level+.232,.296,1.495,.073,.163);
  trim('#a89f90',door,level-.02,.338,2.22,.073,.408);
  solid(0,.099,half*2,.339,bottom);
}

const plantingWest=-110.73, plantingEast=-70.49;
function libraryGarden(ctx) {
  const f=frame(ctx,0,42.75,.117);
  const {at,detail,stone,trim,solid}=f,low=ctx.world.quality==='low';
  const grade=(u,v)=>ctx.world.heightAt(...at(u,v));
  const middle=(plantingWest+plantingEast)*.5, span=plantingEast-plantingWest;
  // The existing street builder supplies the outside kerb. Close the bed
  // against it with three additional runs following the pavement grade.
  for(let i=0;i<37;i++){
    const u=plantingWest+(i+.5)*span/37, v=-6.792;
    const a=grade(u-span/74,v),b=grade(u+span/74,v);
    stone('#928f83',u,(a+b)/2+.074,v,span/37-.007,.218,.16,BOX,Math.atan2(b-a,span/37));
  }
  for(const u of [plantingWest,plantingEast]){
    for(let i=0;i<4;i++){
      const v=-6.356+.921*i;
      stone('#aba694',u,grade(u,v)+.046,v,.234,.286,.915);
    }
  }
  solid(middle,-4.983,span,3.637,.53);
  const leaves=['#426529','#4a652e','#739343','#365422','#51682d','#598041'];
  for(let i=0;i<66;i++){
    const u=plantingWest+.422+i*.607;
    for(const v of [-3.72,-6.11]) {
      const p=v+.169*Math.sin(i*5+v);
      const [x,z]=at(u,p);
      ctx.bushes.push([x,grade(u,p)+.231,z,.31+.098*Math.sin(i*2+v),leaves[(i*5+1)%6]]);
    }
    if(i%2===0) {
      const [x,z]=at(u,-4.486);
      ctx.bushes.push([x,grade(u,-4.486)+.341,z,.515,leaves[(i*7+2)%6]]);
    }
  }
  // Red, upright foliage interleaved with the lower green ground cover.
  const blade=CYL(.022,.161,1,4);
  for(let j=0;j<14;j++) {
    const u=plantingWest+1.113+j*2.91, v=-4.832+.611*Math.sin(j*3);
    const g=grade(u,v)+.123;
    for(let k=-3;k<=3;k++)detail(k%2?'#6d323e':'#522c34',u+.107*k,g+.364,v+.098*Math.cos(j+k),
      .749,.759+.14*Math.cos(j*k),.511,blade,-.284*k);
  }
  // Several fine pale stems form each crown. Bark scars and the lighter
  // secondary twigs share the street furniture geometry batch.
  const stem=CYL(.026,.088,1,low?6:9);
  const twig=CYL(.011,.039,1,5);
  for(const [i,u] of [-104.731,-91.512,-77.822].entries()) {
    const v=-5.29+.176*i, g=grade(u,v);
    for(const j of [-1,0,1]) {
      const x=u+.168*j, h=4.72+.491*Math.sin(i+j*5);
      const lean=.189*j+.047*Math.sin(i+j), p=v+.155*Math.cos(i+j);
      detail(j?'#c8c1aa':'#dfdacd',x+lean*h/2,g+h/2,p,1,h*Math.hypot(1,lean),1,stem,-Math.atan(lean));
      if(!low)for(let k=0;k<11;k++){
        const y=.581+k*.311+.067*Math.sin(k+j);
        trim('#685d52',x+lean*y,g+y,p+.079-.013*y,.062,.018+.012*Math.sin(k),.021,BOX,.2*Math.sin(k*i));
      }
      for(const d of [-1,1]) detail('#928773',x+lean*3.27+d*.397,g+3.811,p,1,1.476,1,twig,d*-.591);
      for(const d of [-1,1]){
        const [tx,tz]=at(x+lean*h+.394*d,p+.577*d);
        ctx.bushes.push([tx,g+h+.157+.239*d,tz,1.42+.252*Math.cos(i+j-d),leaves[(i+j+3+d)%6]]);
      }
    }
    const [x,z]=at(u,v);
    ctx.bushes.push([x,g+6.189,z,1.64,leaves[i+1]]);
  }
  const u=plantingEast-.511, v=-4.21, g=grade(u,v);
  detail('#3c3935',u,g+1.948,v,1,1,1,CYL(.051,.086,3.707,10));
  detail('#2a2e2f',u,g+.411,v,1,1,1,CYL(.119,.158,.741,10));
  detail('#393836',u,g+3.788,v,1,1,1,CYL(.18,.08,.201,10));
  f.pane('#efe8d1',u,g+4.068,v,.286,.286,.286,new THREE.SphereGeometry(1,12,8));
  trim('#292d2c',u,g+2.266,v+.109,.502,.435,.032);
  trim('#f5f2e8',u,g+2.266,v+.129,.478,.411,.019);
  plaque(ctx,f,u,g+2.183,v+.143,.47,.206,['No parking','at any time'],true);
  const disc=CYL(.082,.082,.012,18).rotateX(Math.PI/2);
  detail('#b63531',u,g+2.368,v+.143,1,1,1,disc);
  detail('#25406b',u,g+2.368,v+.151,.78,.78,1,disc);
  trim('#b63531',u,g+2.368,v+.165,.133,.022,.009,BOX,-.81);
}

// The two precast storeys and two glazed storeys continue round from
// Queen's Lawn. Use that wing's datum, even as the road climbs to the west.
function library(ctx) {
  const panels=[], low=ctx.world.quality==='low';
  const angle=Math.atan2(5.9,47.6);
  const f=frame({...ctx,stone:panels},-88.2,43.95,angle);
  const sheets=ctx.world.data?.libraryRooms ? [] : null;
  if(sheets) f.pane=(tint,u,y,v,sx,sy,d)=>{
    const [x,z]=f.at(u,v+d/2);
    sheets.push(part(windowSheet,tint,{x,y,z,ry:angle,sx,sy}));
  };
  const {trim,pane,stone}=f;
  const y0=ctx.world.surfaceAt(-64.45,1.8);
  const roof=19.75, bottom=y0+3.95, middle=y0+8.95, glass=y0+14;
  const dark='#382e2b', seal='#31363a', dull='#897d6e', aluminium='#aaaead';
  const length=Math.hypot(47.6,5.9), half=length/2;
  const count=28,bay=length/count;
  const tones=['#d5cbbb','#e1d8c6','#dcd4c9','#ded7c9','#dbd3c5'];
  if(!sheets)trim('#343638',0,9.31,.045,length,20.71,.083);
  // Return the exposed edges over the corner joints in the two wall frames.
  for(const d of [-1,1]) {
    trim(dark,d*(half+.073),bottom-2.125,.11,.31,4.25,.302);
    trim('#645e57',d*(half+.212),bottom-2.125,.234,.056,4.25,.073);
    trim('#696560',d*(half+.175),(glass+bottom)/2,.103,.355,glass-bottom,.274);
    trim(seal,d*(half+.084),(glass+roof)/2,.137,.269,roof-glass,.234);
    trim(aluminium,d*(half+.186),(glass+roof)/2,.212,.089,roof-glass,.116);
  }
  for(let i=0;i<count;i++){
    const u=(i+.5)*bay-half;
    const end=i===0?-1:i===count-1?1:0;
    const x=u+end*.271, width=bay-.359+Math.abs(end)*.542;
    for(const [j,h] of [middle-1.995,middle+1.995].entries()){
      stone(tones[(i*3+j+Math.floor(i/4))%5],x,h,.217,width,3.974,.296);
      if (!low) trim('#b8afa3',x,h-1.964,.362,width,.033,.017);
    }
    if(i<count-1) {
      const line=u+bay/2;
      pane(roomPane('#253841',i%6===3),line,middle,.105,.38,7.986,.031);
      for(const side of [-1,1])trim(dark,line+side*.158,middle,.133,.048,7.989,.066);
      trim(seal,line,middle,.169,.37,.148,.081);
      if(!low)for(const d of [-1,1])trim(dull,line,middle+d*1.57,.154,.355,.048,.044);
    }
    for(const h of [bottom+.498,glass-.525]){
      stone(tones[(i*3+1)%5],u+end*.184,h,.219,bay-.018+Math.abs(end)*.368,1.006,.294);
    }
  }
  trim('#f4f0e6',0,bottom+.982,.342,length+.723,.058,.071);
  trim('#a1978c',0,bottom+.986,.247,length+.6,.052,.208);
  trim('#877c6d',0,glass-1.031,.225,length+.6,.047,.232);
  trim('#a69e90',0,glass-.024,.206,length+.626,.067,.35);
  trim('#878077',0,bottom-.02,.136,length+.712,.062,.448);

  // The added upper floors have a different mullion rhythm. The silver
  // transom and the dark recess beneath it span the entire elevation.
  const bays=20, step=length/bays, joint=y0+16.68, parapet=roof-.48;
  for(let i=0;i<bays;i++) {
    const u=(i+.5)*step-half;
    for(const [j,[b,t]] of [[glass,joint],[joint,parapet]].entries()) {
      const tint=['#455e6a','#3a5261','#466574','#3f565e'][(i+3*j)%4];
      pane(roomPane(tint,(i*7+2*j)%11<4),u,(b+t)/2,.104,step-.024,t-b-.031,.03);
      if(!low && (i+2*j)%3===1) trim('#818d90',u,(b+t)/2,.157,.042,t-b,.069);
    }
    const x=u+step/2;
    trim('#515b5e',x,(glass+parapet)/2,.155,.079,parapet-glass,.127);
    trim('#bdc1bd',x,(glass+parapet)/2,.229,.049,parapet-glass,.045);
  }
  for(const h of [joint,parapet]){
    trim(seal,0,h-.141,.169,length+.34,.102,.141);
    trim('#aeb6b6',0,h,.21,length+.479,.212,.178);
    trim('#d4d5ce',0,h+.093,.272,length+.5,.052,.086);
  }
  trim('#a8ada9',0,glass,.177,length+.759,.123,.452);
  trim('#585d5b',0,glass+.087,.188,length+.53,.054,.128);
  trim('#c9c9c6',0,parapet+.237,.142,length+.653,.447,.403);
  trim('#e5e6dc',0,roof-.024,.162,length+.546,.094,.405);
  libraryGround(ctx,f,half,bottom);
  libraryGarden(ctx);
  const mesh=new THREE.Mesh(mergeParts(panels),concrete());
  mesh.name='Library · Imperial College Road precast panels';
  ctx.group.add(mesh);
  if(sheets) {
    const glass=new THREE.Mesh(mergeParts(sheets),readingGlass(low,libraryReflection(true)));
    glass.name='Library · Imperial College Road windows';
    ctx.group.add(glass);
  }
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
  const mouth=frame(ctx,-168.84,63.29,a);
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
    // The garden hedge takes over where the street starts to drop.
    const end=side<0?27.1:13.465, width=end-5.68;
    rails(gate,side*(end-width/2),width,.46,2.21,blue);
    gate.brick(red,side*(end-width/2),base-.1,0,width,1.09,.458);
    gate.stone('#d6c7b0',side*(end-width/2),base+.477,0,width,.12,.53);
    for(let x=10.9;x<end;x+=5.36) pier(gate,side*x,.604,2.32);
    // North of the junction the solid wall returns along the garden of
    // No. 170. Keep the short run of railings on the No. 169 side only.
    if(side<0) continue;
    for(const u of [5.23,12.54]) pier(mouth,u,.65,2.14);
    mouth.brick(red,8.88,base+.386,0,7,.99,.59);
    mouth.stone('#cfc3b4',8.88,base+.93,0,7,.147,.756);
    rails(mouth,8.88,7,.98,2.11,'#1b2526');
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
  addWolfson(ctx,frame);
  gates(ctx);
  addAlexandra(ctx,frame,plaque);
  world.addShrubs(ctx.bushes);
  const mat=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffce89',emissiveIntensity:0}),low,
    world.data?.libraryRooms ? '' : libraryReflection(false));
  world.nightHooks.push(n=>{mat.emissiveIntensity=.44*n;});
  const bars=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),ctx.bars.length);
  ctx.bars.forEach(([hex,m],i)=>{bars.setMatrixAt(i,m); bars.setColorAt(i,new THREE.Color(hex));});
  bars.name='Timber, mullions and railings';
  group.add(bars);
  for(const [batch,material] of [[ctx.brick,masonryMaterial(true,'queens-tower-brick-v2')],
    [ctx.stone,masonryMaterial(false,'queens-tower-stone-v2')],[ctx.detail,world.propMat],[ctx.glass,mat]]) {
    group.add(new THREE.Mesh(mergeParts(batch),material));
  }
  for(const mesh of group.children){mesh.castShadow=!low && mesh.material!==mat && !mesh.material.transparent; mesh.receiveShadow=true;}
  const reflection=new THREE.Mesh(mergeParts(ctx.mirror),laboratoryGlass(low));
  reflection.name='Wolfson · library reflection';
  reflection.receiveShadow=true;
  group.add(reflection);
  group.add(libraryPaving(world));
  return group;
}

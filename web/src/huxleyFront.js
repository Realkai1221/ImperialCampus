// 180 Queen's Gate. The steps and side landing are separate, with a
// return ramp hidden behind the open, six by nine concrete screen.
import * as THREE from 'three';
import {BOX,CYL,part,mergeParts} from './geom.js';
import {STREET_DOOR as Z,RISE,SOFFIT,DRUMS,END_RAMP,START_RAMP} from './huxleyPlan.js';

const BLUE='#2464aa',EDGE='#266bad',METAL='#aeb7ba',STONE='#aaa89d',TILE='#272b32';
const sides=[-1,1];

function tiles(low) {
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>'huxley-reveal-'+low;
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vTile,vNorm;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvTile=position; vNorm=normal;');
    shader.fragmentShader='varying vec3 vTile,vNorm;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        vec2 st=vec2(abs(vNorm.x)>.7?vTile.z:vTile.x,vTile.y);
        float dark=1.-smoothstep(.045,.067,max(diffuseColor.r,diffuseColor.b));
        float ao=.76+.24*smoothstep(-2.6,0.,vTile.z);
        ao*=1.-.35*smoothstep(3.7,4.03,st.y);
        vec2 p=st*24.;
        float grain=fract(52.982*fract(dot(floor(p),vec2(18.689,7.43))))-.5;
        vec2 w=max(fwidth(p),vec2(.001));
        vec2 seam=(1.-smoothstep(vec2(.021),.03+w,abs(fract(p)-.5)))*(1.-smoothstep(.21,1.,w));
        diffuseColor.rgb*=ao*(1.+dark*(.4*grain+.52*max(seam.x,seam.y))*(1.-smoothstep(.35,.92,w.y)));
        ${low?'':`float grit=fract(52.982*fract(dot(floor(st*345.),vec2(18.689,7.43))))-.5;
        diffuseColor.rgb*=1.+grit*.14*(1.-smoothstep(.25,1.2,w.x));`}
      }`);
  };
  return mat;
}

export function revolvingDoor(f,glazing,u,z0,lobby,name,radius=.862,edge=EDGE,colour=BLUE) {
  const {world,local,hall,block}=f;
  const rotor=new THREE.Group(),struts=[],glass=[];
  rotor.name=name+' · revolving door';
  rotor.position.set(u,lobby,z0);
  rotor.scale.set(radius/.862,1,radius/.862);
  struts.push(part(CYL(.048,.048,2.28,12),METAL,{y:1.14}));
  for(const d of sides) {
    for(const y of [.052,2.24])struts.push(part(BOX,edge,{x:d*.432,y,sx:.859,sy:.083,sz:.067}));
    struts.push(part(BOX,colour,{x:d*.838,y:1.144,sx:.05,sy:2.28,sz:.061}));
    struts.push(part(BOX,METAL,{x:d*.438,y:1.044,sx:.788,sy:.035,sz:.044}));
    glass.push(part(new THREE.PlaneGeometry(.805,2.199),'#799aa4',{x:d*.438,y:1.133}));
    for(let k=1;k<=5;k++)struts.push(part(BOX,'#e5e5da',{x:d*k*.141,y:1.414,sx:.028,sy:.028,sz:.008}));
  }
  rotor.add(new THREE.Mesh(mergeParts(struts),world.propMat),new THREE.Mesh(mergeParts(glass),glazing));
  hall.add(rotor);
  block(u,z0,.094,.094,lobby-.5,lobby+2.29);
  rotor.rotation.y=.48;
  (world.nearbyDoors??=[]).push(({x,y,z},dt)=>{
    const [px,pz]=local(x,z),du=px-u,dv=pz-z0;
    const d=Math.hypot(du,dv);
    if(d>2.9 || Math.abs(y-lobby-1)>2.18)return;
    const to=Math.atan2(du,dv);
    const diff=to-rotor.rotation.y;
    const amount=Math.atan2(Math.sin(2*diff),Math.cos(2*diff))*.5;
    rotor.rotation.y+=amount*(1-Math.exp(-dt*(d<.94?46:6.7)));
  });
}

// Both glass leaves turn around the centre spindle. The tangent at the
// visitor's position keeps the same side of the blade clear on both passes.
// The accessible outer leaf has its own hinge and swings out, towards QG.
function movingDoors(f,glazing) {
  const {world,local,lobby,hall,block}=f;
  for(const u of DRUMS) {
    revolvingDoor(f,glazing,u,Z,lobby,'Huxley');
  }
  const pivot=new THREE.Group(),sections=[];
  pivot.name='Huxley · side door';
  pivot.position.set(1.673,lobby,Z);
  const partOf=(hex,x,y,z,sx,sy,sz)=>sections.push(part(BOX,hex,{x,y,z,sx,sy,sz}));
  for(const x of [-1.009,-.024])partOf(BLUE,x,1.174,0,.062,2.348,.078);
  for(const y of [.053,2.284])partOf(BLUE,-.524,y,0,1.044,.104,.081);
  partOf('#b9c0bb',-.52,.18,0,.933,.181,.036);
  partOf(METAL,-.518,1.039,0,.916,.044,.041);
  for(const d of sides) {
    partOf(METAL,-.14,1.136,.074*d,.033,.535,.041);
    for(const y of [.884,1.389])partOf(METAL,-.14,y,.043*d,.029,.034,.072);
  }
  partOf('#1f5192',-.48,1.441,0,.141,.224,.022);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(.937,1.962),glazing);
  pane.position.set(-.51,1.25,0);
  pivot.add(new THREE.Mesh(mergeParts(sections),world.propMat),pane);
  hall.add(pivot);
  let open=0;
  (world.nearbyDoors??=[]).push(({x,y,z},dt,force=false)=>{
    const [u,v]=local(x,z),d=Math.hypot(u-1.145,v-Z);
    const close=Math.abs(y-lobby-1)>2.18 || d>2.525;
    if(!open&&close&&!force)return;
    open=THREE.MathUtils.clamp(!force&&close?open-dt*.85:Math.max(open+dt*1.58,(2.5-d)/1.36),0,1);
    pivot.rotation.y=THREE.MathUtils.smoothstep(open,0,1)*Math.PI*.5;
  });
}

export function streetFront(f) {
  const {world,lobby,hall,block,slopeStart,sign,low}=f;
  const base=lobby-RISE,hi=SOFFIT+.84;
  const p=[],g=[],light=[];
  const box=(color,x,y,z,sx,sy,sz,extra={},batch=p)=>batch.push(part(BOX,color,{x,y:base+y,z,sx,sy,sz,...extra}));
  const cylinder=(col,r,h,x,y,z,batch=p)=>batch.push(part(CYL(r,r,h,low?10:20),col,{x,y:base+y,z}));
  const pane=(u,y,v,w,h,angle=0)=>g.push(part(new THREE.PlaneGeometry(w,h),'#97acae',{x:u,y:y+base,z:v,ry:angle}));
  const pier=(a,b,d)=>{
    const u=(a+b)/2,w=b-a;
    box(TILE,u,(hi-.35)*.5,-d/2,w,hi+.35,d);
    box('#222326',u,.105,.006,w,.21,.023);
    for(let i=0;i<4;i++)box('#181c21',u,.971*(i+1),.008,w,.017,.021);
    block(u,-d/2,w,d,base-2,lobby+3.54);
  };
  pier(-11.34,-10.49,1.853);
  pier(1.781,4.958,3.363);
  box('#e1ddce',-3.252,hi-.21,-.03,16.29,.81,.24);
  box('#bbb9af',-3.245,4.232,-.031,16.323,.125,.243);
  box('#d9d8cf',-4.79,SOFFIT+.094,-1.586,13.213,.191,3.439);
  box('#78786e',-4.83,SOFFIT-.014,-.043,13.191,.031,.075);
  for(const u of [-10.34,-8.47,-5.514,-3.433,-1.498,.39,1.781]){
    box('#aca99b',u,SOFFIT-.004,-1.601,.019,.011,3.228);
  }
  for(const u of [-9.34,-6.827,...DRUMS,1.026])for(const z of (u<-4?[-.86]:[-.79,-2.253])) {
    cylinder('#423e39',.179,.04,u,SOFFIT-.021,z);
    cylinder('#bcbdb9',.165,.032,u,SOFFIT-.038,z);
    cylinder('#fff9dd',.144,.033,u,SOFFIT-.041,z,light);
  }

  // The left recess and its blue-framed reception window. A solid nib at
  // the front protects the rising slope. The grille itself is perforated.
  const diff=slopeStart-base,rise=RISE-diff,len=END_RAMP-START_RAMP;
  const angle=Math.atan2(rise,len),mid=(END_RAMP+START_RAMP)/2;
  box(STONE,-9.5,diff-.14,-.785,1.98,.28,1.771);
  box('#b5b5ae',mid,(RISE+diff)/2-.13,-.85,Math.hypot(len,rise),.26,1.64,{rz:angle});
  for(let i=1;i<9;i++)box('#706c65',START_RAMP+len*i/9,diff+rise*i/9+.002,-.85,.012,.003,1.63);
  box('#96958c',mid,.147,-.042,len,.48,.209);
  box('#b3afa4',mid,.402,-.042,len+.017,.061,.222);
  block(mid,-.037,len,.233,base-.52,base+1.46);
  for(const u of [-8.411,-6.994,-5.621]) {
    const h=diff+rise*(u-START_RAMP)/len;
    cylinder('#868b86',.026,h+.576,u,h*.5+.689,-.07);
  }
  box(METAL,-6.94,diff+.975+rise*.306,-.067,3.21,.046,.051,{rz:angle});
  sign('♿   →',-7.516,base+1.14,.021,.612,.314,0,'#154888');
  box(TILE,-7.033,2.187,-1.841,7.07,4.732,.248);
  block(-7,-1.85,7.061,.254,base-1,lobby+3.45);
  box('#1e3446',-7.009,2.134,-1.702,6.82,3.336,.081);
  for(let i=0;i<5;i++) {
    const x=-10.391+1.687*i;
    box(EDGE,x,2.141,-1.602,.085,3.36,.107);
    if(i===4)continue;
    for(let j=0;j<(low?4:19);j++)box(i%2?'#737c80':'#899194',x+.825,1.006+j*.091,-1.645,1.574,.073,.018,{rx:.12});
    pane(x+.818,2.137,-1.604,1.621,3.237);
  }
  for(const y of [.52,2.596,3.808])box(BLUE,-7.014,y,-1.604,6.771,.129,.109);
  box(TILE,-3.484,2.127,-2.591,.163,4.364,1.991);
  block(-3.484,-2.614,.16,2.021,base-.5,lobby+3.496);
  const left=-5.436,right=END_RAMP-.032,centre=.5*(left+right);
  for(const u of [left-.123,right+.047])box(TILE,u,2.2,-.059,.188,3.911,.251);
  box(TILE,centre,3.655,-.045,2.22,.718,.196);
  const gap=(right-left)/6,edge=.077;
  for(let i=0;i<=6;i++)box('#c6c5ba',left+i*gap,1.916,.022,edge,2.969,.213);
  for(let i=0;i<=9;i++)box('#d2d0c5',centre,.473+2.886*i/9,.026,right-left+.035,.079,.212);
  block(centre,.004,2.136,.249,base-.21,lobby+3.481);
  box('#a29b8e',centre,.115,.384,2.242,.596,.682);
  box('#bfb8a9',centre,.425,.381,2.256,.049,.705);
  block(centre,.421,2.254,.662,base-.331,lobby+.06);

  // Rise of 390 mm divided over four shallow nosings, the lowest of
  // which continues past the foot of the balustrade on the right.
  for(const [i,h] of [.09,.19,.29,RISE].entries()){
    const z=.55-.344*i, end=i===0?1.781:.393;
    const w=end-END_RAMP,m=(end+END_RAMP)/2;
    box('#79776f',m,h-.224,z-.172,w,.379,.343);
    box(STONE,m,h-.019,z-.172,w,.038,.344);
    box('#69675e',m,h-.054,z-.003,w,.015,.011);
    for(let k=1;k<5;k++)box('#726c66',END_RAMP+(i%2?.537:1.05)+(k-1)*1.05,h+.001,z-.168,.009,.002,.322);
  }
  box(STONE,-.814,RISE-.145,-2.089,5.21,.29,2.541);
  box('#9c9d96',1.084,RISE-.251,-.331,1.396,.502,.985);
  for(let j=0;j<=4;j++)box('#777872',-.81,RISE+.002,-.836-j*.596,5.183,.004,.011);
  for(let i=0;i<4;i++)box('#63645e',-2.689+i*1.196,RISE+.001,-2.062,.011,.004,2.44);
  for(const u of [.441,1.09,1.724]){
    box('#c2c6c3',u,RISE+.49,.045,.052,.979,.048);
    box('#7e8180',u,RISE+.038,.045,.114,.065,.111);
  }
  for(const h of [.137,.551,.951])box('#b7bdbc',1.084,RISE+h,.045,1.338,.049,.053);
  box('#bcbbbb',.439,RISE+.95,-.226,.048,.053,.591);
  box('#aeb7b3',.439,RISE+.476,-.51,.053,.943,.052);
  block(1.097,.048,1.38,.074,base-1,lobby+1.33);
  block(.435,-.251,.055,.586,base-1,lobby+1.33);
  box('#ddb431',1.771,1.453,-1.16,.063,.321,.227);
  box('#2d3032',1.735,1.485,-1.16,.022,.029,.138);
  box('#323c41',1.736,1.384,-1.16,.023,.095,.092);
  sign('180',2.53,base+2.654,.075,.725,.438,0,TILE);
  sign('Huxley Building',2.595,base+1.793,.077,1.429,.379,0,'#114781');
  sign('180   Queen’s Gate',2.595,base+1.499,.077,1.429,.202,0,'#164279');

  // The upper windows and small wing next to each rotating cylinder.
  box('#253940',-.846,3.503,Z,5.31,1.304,.094);
  for(const u of [-3.346,-1.483,.368,.619,1.735]) {
    box(BLUE,u,(SOFFIT+RISE)/2,Z,.09,SOFFIT-RISE,.098);
    block(u,Z,.097,.132,base-.3,lobby+3);
  }
  for(const h of [RISE+.044,2.775,3.88])box(BLUE,-.786,h,Z,5.093,.092,.099);
  pane(.471,RISE+1.187,Z,.17,2.291);
  block(.485,Z,.23,.11,base-.3,lobby+2.419);
  box('#434951',1.723,RISE+1.171,Z+.117,.108,.311,.122);
  box('#67cd8b',1.723,RISE+1.27,Z+.181,.061,.018,.011);
  for(const u of DRUMS){
    cylinder('#174b8b',.935,.209,u,RISE+2.394,Z);
    cylinder('#113965',.921,.034,u,RISE+2.282,Z);
    for(const hand of sides) {
      const arc=.797, theta=hand*Math.PI/2-arc;
      const curve=(r,h)=>new THREE.CylinderGeometry(r,r,h,low?8:18,1,true,theta,arc*2);
      g.push(part(curve(.909,2.252),'#80a5ac',{x:u,y:lobby+1.143,z:Z}));
      for(const y of [.048,1.035,2.239])p.push(part(curve(.917,y===1.035?.033:.066),y===1.035?METAL:BLUE,{x:u,y:lobby+y,z:Z}));
      for(const d of sides) {
        const x=u+hand*.909*Math.cos(arc),z=Z+d*.909*Math.sin(arc);
        box(BLUE,x,RISE+1.132,z,.047,2.254,.041,{ry:-hand*d*arc});
        const far=u+hand*.913;
        const dx=far-x,dz=Z-z,len=Math.hypot(dx,dz);
        world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>f.at((x+far+dx*a)*.5+dz*b*.012/len,(z+Z+dz*a)*.5-dx*b*.012/len)),base-.4,lobby+2.501);
      }
    }
  }
  const glass=new THREE.MeshPhongMaterial({color:'#a6c8d0',specular:'#dae2e3',shininess:68,opacity:.277,transparent:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true});
  glass.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 vGlazeN,vGlazeW;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvGlazeN=(modelMatrix*vec4(normal,0.)).xyz; vGlazeW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vGlazeN,vGlazeW;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float gloss=1.-abs(dot(normalize(vGlazeN),normalize(vGlazeW-cameraPosition)));
      diffuseColor.a+=.29*gloss*gloss;
      diffuseColor.rgb+=vec3(.22,.21,.19)*pow(gloss,4.);`);
  };
  movingDoors(f,glass);
  const skin=new THREE.Mesh(mergeParts(p),tiles(low));
  skin.name='180 Queen’s Gate · ramp, landing and screen';
  skin.castShadow=!low;skin.receiveShadow=true;
  hall.add(skin,new THREE.Mesh(mergeParts(g),glass),
    new THREE.Mesh(mergeParts(light),new THREE.MeshBasicMaterial({color:'#fff5d7'})));
}

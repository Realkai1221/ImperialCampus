// Glazed entrance on the north side of Dalby Court. See docs/faculty.md.
// The lower lift gate is on the south and the top gate faces the doors.
import * as THREE from 'three';
import {BOX,CYL,part,mergeParts} from './geom.js';
import {automaticDoor} from './doors.js';

export const origin=[89.84,-105.68],angle=-.1232;
const c=Math.cos(angle),s=Math.sin(angle);
export const rise=2.24, top=4.83, tread=.326, half=1.509;
const shaft=2.217, car=top+.95, steel='#a6afb0', plum='#913952', graphite='#35393b';
export const local=(x,z)=>[(x-origin[0])*c+(z-origin[1])*s,(z-origin[1])*c-(x-origin[0])*s];

// A short, through-car platform. Approach either gate and press E. There
// is no level trigger across the adjacent stairs or automatic camera turn.
function platform(ctx,face) {
  const {group,world,Y}=ctx, {at,put,solid}=face;
  const carBody=[], lower=[], upper=[], grooves=[];
  const paint='#87344a';
  const deck=(col,x,h,v,w,t,d,arr=carBody)=>arr.push(part(BOX,col,{x,y:h,z:v,sx:w,sy:t,sz:d}));
  deck('#913247',0,-.051,0,1.112,.098,1.899);
  for(let i=0;i<12;i++)deck('#a4465b',0,-.002,-.851+.153*i,1.022,.006,.026);
  deck('#33353b',0,-.525,0,.975,1,.914,grooves);
  // Folded dark bellows beneath the platform expand with the car.
  for(let j=0;j<20;j++)deck('#4d4c50',0,-.032-j*.05,0,1.021,.018,1.752,grooves);
  for(const side of [-1,1]) {
    put(steel,shaft+.575*side,Y+rise*.5,car,.064,rise,1.879);
    for(const end of [-1,1]) {
      put(paint,shaft+.554*side,Y+(rise+1.08)*.5,car+end*.964,.072,rise+1.08,.075);
      deck(paint,side*.524,.538,end*.902,.045,1.076,.079);
    }
    deck(plum,.525*side,1.054,0,.062,.081,1.891);
    deck(steel,.457*side,.875,0,.039,.04,1.508);
    deck('#48494b',side*.523,.746,.113,.053,.358,.21);
    for(const h of [.712,.827])deck('#d4d1b2',side*.484,h,.113,.027,.051,.046);
  }
  // Each gate slides aside at its own landing. The moving platform is
  // independent of the fixed skirt around the upper landing.
  for(const gate of [lower,upper]) {
    for(const side of [-1,1]) {
      deck(plum,0,.546+side*.49,0,1.024,.079,.046,gate);
      deck(plum,side*.49,.55,0,.046,1.074,.063,gate);
    }
    deck('#4d6267',0,.538,0,.93,.851,.014,gate);
    deck(steel,.316,.86,-.017,.051,.287,.072,gate);
    deck('#bbc5c2',0,.578,0,.935,.019,.03,gate);
  }
  const [x,z]=at(shaft,car);
  const batch=(items,h,v,name)=>{
    const obj=new THREE.Mesh(mergeParts(items),world.propMat);
    const [a,b]=at(shaft,v);
    obj.name='Bessemer · '+name;
    obj.position.set(a,h,b);
    obj.rotation.y=-angle;
    obj.receiveShadow=true;
    group.add(obj);
    return obj;
  };
  const platform=batch(carBody,Y+rise,car,'platform lift');
  const boot=batch(grooves,Y+rise,car,'lift bellows');
  const outside=batch(lower,Y,car+1.01,'lower gate');
  const inside=batch(upper,Y+rise,car-1.009,'upper gate');
  solid(shaft,car,1.156,1.943,Y-.1,Y+rise+.93);
  // Exit points are beyond the gate, all the way onto each fixed surface.
  const upperStop=3.994, lowerStop=car+1.924;
  let trip=null;
  const endAt=(pos)=>{
    const [u,v]=local(pos.x,pos.z);
    if(Math.abs(u-shaft)>.846)return null;
    if(Math.abs(pos.y-Y)<.295&&v>=car+.96&&v<lowerStop+1.16)return 'lower';
    if(Math.abs(pos.y-Y-rise)<.295&&v<top&&v>=3.21)return 'upper';
    return null;
  };
  function move(t,lo,hi) {
    platform.position.y=boot.position.y=Y+t*rise;
    boot.scale.y=Math.max(.003,rise*t);
    for(const [obj,d] of [[outside,lo],[inside,hi]]) {
      obj.position.x=x+c*d*1.035-s*(obj===outside?1.01:-1.009);
      obj.position.z=z+s*d*1.035+c*(obj===outside?1.01:-1.009);
    }
  }
  function pose(player,u,v,h) {
    const [px,pz]=at(u,v);
    player.place(px,pz,Y+h*rise);
    player.onGround=true;
    if(trip)trip.last.copy(player.pos);
  }
  const ease=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
  world.bessemerLift={
    prompt(pos) {
      if(trip)return 'Bessemer platform lift';
      const end=endAt(pos);
      return end==='lower'?'<kbd>E</kbd> Lift to Bessemer':end==='upper'?'<kbd>E</kbd> Lift to Dalby Court':'';
    },
    start(player,instant) {
      if(trip)return true;
      const end=endAt(player.pos);
      if(!end)return false;
      player.setRiding(false);
      const up=end==='lower';
      if(instant) {
        move(up?1:0,0,0);
        pose(player,shaft,up?upperStop:lowerStop,up?1:0);
      } else {
        const [u,v]=local(player.pos.x,player.pos.z);
        trip={up,u,v,t:0,last:player.pos.clone(),from:(platform.position.y-Y)/rise};
      }
      return true;
    },
    update(player,dt) {
      if(!trip)return false;
      // A map jump, respawn or guide handover supersedes this lift ride.
      if(player.pos.distanceToSquared(trip.last)>.0025) {
        move(trip.up?1:0,0,0);trip=null;return false;
      }
      const {up,u,v,from}=trip,t=trip.t+=dt;
      const call=ease(t,0,1.16), enter=ease(t,1.48,2.63), lift=ease(t,2.98,5.74), exit=ease(t,6.12,7.19);
      const open=ease(t,1.09,1.475)-ease(t,2.61,2.973), leave=ease(t,5.74,6.11)-ease(t,7.19,7.58);
      move(from+(up?-from:1-from)*call+(up?lift:-lift),up?open:leave,up?leave:open);
      pose(player,u+(shaft-u)*enter,v+(car-v)*enter+((up?upperStop:lowerStop)-car)*exit,up?lift:1-lift);
      if(t>=7.58)trip=null;
      return true;
    },
  };
  move(1,0,0);
}

function steps(ctx,face,screen) {
  const {Y,low}=ctx,{put,floor,solid}=face;
  const base=Y+rise, h=rise/14, bottom=top+tread*14;
  const lip='#b2b8b4';
  put('#494840',.597,Y+rise-.153,3.135,4.269,.304,3.425);
  floor(.597,3.127,4.269,3.443,base);
  solid(.597,3.139,4.244,3.413,Y-.193,base-.613);
  for(let j=0;j<14;j++) {
    const v=top+(j+.5)*tread,y=base-(j+1)*h;
    put('#797a77',0,y-.093,v,2*half,.174,tread+.004);
    put('#a19f98',0,y-.014,v,2*half,.029,tread);
    put('#3e4141',0,y-.012,v+.126,2*half+.006,.036,.059);
    put(lip,0,y-.022,v+.154,2*half+.01,.038,.023);
    floor(0,v,2*half,tread+.011,y);
  }
  // A single continuous flight leaves room for the lift on its right.
  const L=bottom-top;
  const slope=Math.atan2(rise,L);
  const run=(u,col,w,h,level,depth=L)=>{
    const geom=part(BOX,col,{rx:slope,sx:w,sy:h,sz:depth/Math.cos(slope)});
    const [x,z]=face.at(u,(bottom+top)*.5);
    geom.rotateY(-angle);geom.translate(x,base-rise*.5+level,z);
    ctx.parts.push(geom);
  };
  run(0,graphite,half*2-.1,.213,-.264);
  for(const s of [-1,1]) {
    const u=half*s;
    solid(u,(bottom+top)/2,.07,L,Y-.071,base+1);
    screen(u,top,base-.11,1.169,bottom,Y-.11,1.169);
    run(u,steel,.029,.039,.989);
    run(u-s*.083,plum,.045,.051,.879);
    run(u,graphite,.047,.119,-.107);
    for(let j=0;j<8;j++) {
      const v=top+L*j/7, y=base-rise*j/7;
      put('#646968',u,y+.434,v,.021,1.103,.021);
      put(steel,u-s*.043,y+.855,v,.129,.024,.033);
      if(!low)for(const dy of [.116,.878])put(lip,u,y+dy,v,.062,.038,.044);
    }
    put(plum,u-s*.083,Y+.876,bottom+.217,.054,.051,.431);
    put(plum,u-s*.083,base+.876,top-.196,.054,.051,.401);
  }
  screen(-half,1.759,base-.12,1.179,top,base-.12,1.179);
  solid(-half,3.32,.08,3.11,base-.147,base+1.04);
  put(plum,-half,base+.92,3.324,.057,.062,3.05);
  put(steel,2.756,base+.92,3.311,.057,.062,3.052);
  solid(2.756,3.328,.082,3.065,base-.147,base+1.04);
  screen(2.756,1.741,base-.117,1.178,top,base-.117,1.178);
  for(const [v,y] of [[bottom+.363,Y],[top-.404,base]]) {
    put('#adaca3',0,y+.015,v,2.98,.028,.634);
    for(let i=-5;i<=5;i++)put('#bbb8ac',0,y+.034,v+i*.055,2.941,.011,.03);
  }
}

function canopy(ctx,face) {
  const {at,put,solid}=face,{Y,low,parts,glow}=ctx;
  const rose='#b2214c', deep='#821535', mid='#aa1942';
  const edge=3.415, start=1.3, end=8.58, pitch=(end-start)/5;
  const underside=Y+2.186, height=3.493, roof=underside+height;
  // Thin magenta panels on steel trusses. Bolt groups sit at panel seams.
  for(let i=0;i<5;i++) {
    const v=start+(i+.5)*pitch;
    for(let j=0;j<3;j++) {
      const u=(j-1)*2*edge/3;
      put((i+j)%2?rose:'#bd224a',u,roof,v,2*edge/3-.015,.064,pitch-.012);
      put(i%2?'#dc5a7b':'#d34d71',u,roof-.038,v,2*edge/3-.017,.017,pitch-.015);
    }
    for(const side of [-1,1]) {
      const u=edge*side;
      for(let j=0;j<2;j++) {
        put(j===0?mid:rose,u,underside+height*(j+.5)/2,v,.068,height/2-.012,pitch-.013);
        put(j===0?'#ac3d5c':'#bb3f62',u*.982,underside+height*(j+.5)/2,v,.053,height/2-.026,pitch-.023);
      }
      const x=u-side*.283;
      put('#a29b99',x,roof-height*.5,v-pitch/2,.084,height-.446,.087);
      put('#91878a',x,underside+.21,v,.105,.107,pitch);
      if(!low)for(const h of [underside+.213,underside+height*.5,roof-.22]) {
        put('#898382',u-side*.159,h,v-.678,.269,.04,.053);
        for(const sg of [-1,1]) {
          put('#756e74',u-side*.076,h+.071*sg,v-.668,.034,.044,.225,parts,sg*.421);
          for(const t of [-1,1])put('#777171',u,h+.098*sg,v-pitch*.5+.112*t,.213,.044,.047);
        }
      }
    }
  }
  put('#8a7079',0,roof-.248,(end+start)*.5,.083,.078,end-start-.196);
  for(let i=0;i<=5;i++) {
    const v=start+i*pitch-.083;
    put('#94868a',0,roof-.284,v,6.414,.092,.092);
    for(const side of [-1,1]) {
      put(steel,side*1.59,roof-.472,v,3.177,.046,.048,parts,-side*.119);
      if(!low)for(const d of [-1,1]) {
        const u=side*(edge/3+.131*d);
        put('#716569',u,roof-.182,v,.032,.293,.034,parts,d*.433);
        put('#73676c',u+.053*d,roof-.051,v,.053,.048,.074);
      }
    }
  }
  for(const side of [-1,1]) {
    const u=side*3.107;
    put(steel,u,underside+height*.5,end-.084,.113,height-.39,.112);
    put(steel,u,roof-.213,4.917,.084,.096,7.139);
    put('#ded6ce',u,roof-.304,4.94,.046,.038,6.82,glow);
    for(const v of [2.118,7.284]) {
      const [x,z]=at(u,v);
      parts.push(part(CYL(.127,.132,2.417,low?9:18),steel,{x,y:Y+1.205,z}));
      parts.push(part(CYL(.177,.189,.091,12),'#868684',{x,y:Y+.048,z}));
      solid(u,v,.267,.27,Y,Y+2.43);
      ctx.contacts.push({at,u,v,w:.373,d:.373});
    }
    put(deep,side*3.334,underside+1.709,1.483,.201,3.512,.347);
  }
}

function entrance(ctx,face,screen) {
  const {Y,group,world}=ctx,{at,put,solid}=face;
  const frame='#979994', dark='#262a30', blue='#345577';
  const base=Y+rise;
  put('#20282a',0,base+1.6,1.292,6.501,3.265,.12);
  put('#89766b',0,base+1.431,1.384,2.89,2.827,.045);
  for(let j=-3;j<=3;j++)put('#665656',j*.458,base+1.433,1.412,.017,2.716,.035);
  put('#373b3d',0,base+1.08,1.465,1.81,2.17,.095);
  put('#323338',0,base+.014,2.622,2.91,.027,1.842);
  for(const s of [-1,1]) {
    put('#516167',s*.433,base+1.07,1.54,.792,2.096,.083);
    put('#c4c3bc',s*.084,base+1.042,1.591,.031,.723,.07);
    const u=s*1.911;
    put('#63494d',u,base+1.403,1.503,2.07,2.798,.043);
    for(let j=0;j<7;j++)put(j%2?'#364957':'#405160',s*(1.292+j*.261),base+1.151,1.527,.243,2.294,.053);
    put(frame,s*.692,base+1.135,2.492,.065,2.267,.085);
    put(frame,s*1.482,base+1.329,2.522,.092,2.657,.117);
    put(dark,s*2.874,base+1.372,2.461,.069,2.782,.062);
    screen(s*1.536,1.395,base,2.612,2.49,base,2.612);
    solid(s*1.926,2.463,2.492,.123,base-.27,base+2.827);
    put(blue,s*2.043,base+1.346,2.542,.43,.208,.053);
    for(let j=0;j<3;j++)put('#deded8',s*2.043,base+1.39-j*.046,2.573,.339,.012,.008);
  }
  put(dark,0,base+2.31,2.429,5.87,.169,.138);
  put('#a7a79e',0,base+2.369,2.541,2.997,.139,.161);
  put('#26252a',0,base+2.291,2.646,.192,.053,.067);
  put('#7e273f',0,base+2.894,2.214,6.372,.312,1.688);
  put('#faf3dd',0,base+2.704,2.323,2.433,.031,.108,ctx.glow);
  put('#373231',.904,base+1.013,2.553,.123,.167,.063);
  put('#5fbbbb',.904,base+1.071,2.587,.076,.01,.023);
  automaticDoor(world,group,{centre:at(0,2.57),sill:base,width:1.36,height:2.261,name:'Bessemer · entrance',axis:[c,s],frame});
  // The interior ends at the first inner door.
  solid(0,1.519,2.967,.153,base-.071,base+2.635);
}

function curtain(ctx,face) {
  const {put,solid,at}=face,{Y,glass}=ctx;
  const w=1.5,top=Y+17.5;
  put('#3c4645',-7.5,Y+8.754,.921,78,17.61,.47);
  solid(-7.5,.695,78,.97,Y-.1,top);
  for(let i=0;i<52;i++) {
    const u=-46.5+(i+.5)*w;
    put('#435051',u-.751,Y+8.758,1.246,.023,17.525,.029);
    for(let j=0;j<5;j++) {
      const y=Y+3.5*j, tone=['#849993','#5c7171','#718688','#7c938c'][(i*3+Math.floor(i/4)+j)%4];
      put(tone,u,y+1.746,1.18,w-.01,3.483,.095,glass);
      glass.at(-1).userData.treatment=7;
    }
  }
  for(let j=0;j<5;j++)for(const h of [.013,1.295])
    put('#374443',-7.5,Y+j*3.5+h,1.252,78,.023,.028);
  put('#acb2ab',-7.5,top,1.118,78,.104,.35);
  put('#838886',-7.5,top+.353,.891,78,.046,.068);
  for(let i=0;i<=26;i++)put('#696e6b',-46.5+i*3,top+.184,.918,.053,.374,.086);
  // Separate pink roof screen with an open steel support frame below.
  put('#9f253f',-1.1,25.388,-5.6,18.94,5.362,7.92);
  put('#d94864',-1.1,25.388,-1.598,19.04,5.362,.16);
  put('#84243c',-1.1,28.112,-5.6,19.23,.16,8.29);
  for(let i=0;i<=12;i++) {
    const u=-10.57+i*1.578;
    put('#a12646',u,25.388,-1.49,.036,5.362,.066);
    put('#646568',u,22.074,-1.89,.093,1.473,.109);
    put('#45464a',u,22.101,-1.891,1.932,.067,.072,ctx.parts,.631);
  }
  // Low continuous louvres, three broad steps and raised beds of agaves.
  for(const [a,b] of [[-45.7,-5.36],[5.35,30.85]]) {
    const u=(a+b)/2,w=b-a;
    put(graphite,u,Y+.581,1.382,w,1.141,.169);
    for(let j=0;j<6;j++)put(steel,u,Y+.541+j*.092,1.512,w,.052,.086);
    for(let j=0;j<3;j++) {
      const v=6.856-.386*j;
      put('#bbb8ae',u,Y+.071+j*.143,(v+1.203)/2,w,.14,v-1.203);
      put('#d1cec6',u,Y+.137+j*.143,v-.047,w,.018,.102);
      face.floor(u,(v+1.203)/2,w,v-1.203,Y+.143*(1+j));
    }
    solid(u,1.417,w,.171,Y,Y+1.19);
    for(let i=0;i<Math.floor(w/.148);i++)
      put('#aca79e',a+(i+.5)*.148,Y+.429,3.698,.007,.006,4.728);
  }
  const geo=new THREE.ConeGeometry(.17,1.078,5);
  for(const u of [-36.24,-18.04,-9.1,10.513,22.975]) {
    put('#a6a296',u,Y+.498,4.625,6.003,.159,2.516);
    put('#594939',u,Y+.583,4.625,5.839,.053,2.389);
    solid(u,4.625,6.003,2.511,Y+.386,Y+1.105);
    for(let j=0;j<7;j++) {
      const [x,z]=at(u+(j-3)*.771,4.614+Math.sin(j*9)*.47);
      for(let k=0;k<(ctx.low?9:18);k++) {
        const a=k*2.4,tilt=.27+(k%6)*.186, r=.51*Math.sin(tilt);
        ctx.parts.push(part(geo,['#566759','#657771','#465953','#79837a'][(j*7+k)%4],
          {x:x-Math.cos(a)*r,y:Y+.565+.514*Math.cos(tilt),z:z+Math.sin(a)*r,ry:a,rz:tilt}));
      }
    }
  }
  geo.dispose();
}

export function bessemer(ctx,frame) {
  const {world,Y,group}=ctx,face=frame(ctx,origin,angle);
  const pos=[],idx=[];
  function screen(u,v1,h1,d1,v2,h2,d2) {
    const i=pos.length/3;
    for(const [v,y] of [[v1,h1],[v2,h2],[v2,h2+d2],[v1,h1+d1]]) {
      const [x,z]=face.at(u,v);
      pos.push(x,y,z);
    }
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  curtain(ctx,face);
  steps(ctx,face,screen);
  platform(ctx,face);
  entrance(ctx,face,screen);
  canopy(ctx,face);
  const pane=new THREE.BufferGeometry();
  pane.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  pane.setIndex(idx);pane.computeVertexNormals();
  const model=new THREE.Mesh(pane,new THREE.MeshPhongMaterial({
    color:'#a5c7c7',specular:'#aec6dc',shininess:77,transparent:true,opacity:.172,
    depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
  }));
  model.name='Bessemer · glass stair guards';
  group.add(model);
  world.inBessemer=(x,z)=>{
    const [u,v]=local(x,z);
    return Math.abs(u)<3.395 && v>1.231 && v<8.58;
  };
  world.bessemerHeight=(x,z)=>{
    const [u,v]=local(x,z);
    if(u>=-half && u<=2.729 && v>=1.411 && v<=top)return Y+rise;
    if(Math.abs(u)<=half&&v>top&&v<top+tread*14)
      return Y+rise*(13-Math.floor((v-top)/tread))/14;
    if((u>-45.7&&u< -5.36||u>5.35&&u<30.85)&&v>=1.203&&v<6.856)
      return Y+.143*Math.min(3,1+Math.floor((6.856-v)/.386));
    return null;
  };
}

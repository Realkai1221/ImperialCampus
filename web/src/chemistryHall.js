// Chemistry, the Sir Ernst Chain link and the Royal College of Science.
// These doors have three independent entrance levels on the same road.
import * as THREE from 'three';
import {cutRooms,openingFrame} from './openings.js';
import {elevation} from './reflections.js';
import {hallKit} from './rooms.js';
import {swingDoors} from './doors.js';
import {platformRide} from './platformRide.js';
import {bins,monitor,notices,fixedDoor,RIGHT} from './huxleyFit.js';

const PI=Math.PI,chrome='#b5b8b8',white='#eeeae3',navy='#1e375e',dark='#31373a',wood='#b38254';
const frame=openingFrame(0,58.5,.117,[
  [-62.655,-.671,-56.117,4.421,1.312,4.79],
  [-66.723,4.246,-52.443,14.669,1.339,8.113],
  [2.153,-.429,6.959,13.842,-.136,3.093],
  [2.154,2.049,6.959,13.842,2.862,6.701],
  [-12.473,-4.571,2.216,13.842,2.89,6.637],
  [81.318,7.314,86.82,21.45,.244,4.963],
  [73.279,15.883,86.821,25.82,.872,7.885],
]);
const {at,local}=frame;
const link='Chemistry Building',royal='Chemistry RCS1',landing=3.222;

export function prepareChemistryHalls(data){
  cutRooms(data,frame);
}

function kit(world,label,profile,low,high,glass,light) {
  return hallKit(world,frame,{label,profile,lobby:low,Y:high-.224,glassSoffit:'vCase.y<2.74?2.99:6.46',
    views:world.quality==='high'?glass.map(([l,r,v,b,t])=>elevation(at(r,v),at(l,v),b,t,22)):null,
    lighting:`
      float day=(1.-lum)*(${light});
      float curb=abs(n.y)<.64?smoothstep(-.13,.58,h):1.;
      light=warm*(.426+.263*pool+.091*max(0.,n.y))+day*vec3(.278,.351,.469);
      ao=.631+.369*curb;
      if(abs(n.y)<.44){
        float upper=highRoom?3.284:2.98;
        float stripe=smoothstep(.12,.712,h)*smoothstep(.004,.763,upper-h);
        light*=.78+.162*stripe;
      }
      if(vKind>3.56&&vKind<4.479){
        light*=.698+.222*max(n.y,0.);
        spec*=.88;
      }
      if(vKind<.2&&n.y>.929){
        vec2 ray=eye.xz/max(.117,eye.y);
        vec2 g=lampCell(q.xz-start-2.917*ray,cell);
        spec+=vec3(.065,.061,.057)*exp(-dot(g,g)*3.21);
        spec+=day*vec3(.12,.15,.19)*(.17+fres)*smoothstep(.13,.75,-eye.z);
        diffuseColor.rgb*=.954+.324*vein;
      }`
  });
}

function platform(f,grade,upper){
  // Clear deck 1.06 × 1.62 m. Both landings meet fixed paving outside
  // the gates. No platform surface projects below the tread on its left.
  const {box,block,world,sign,flush,hall}=f;
  const shaft=-61.828,car=-2.951,rise=upper-grade;
  const length=1.62,width=1.06;
  const platform=new THREE.Group(),pleats=new THREE.Group(),gates=[];
  platform.name='Chemistry · platform lift';
  hall.add(platform,pleats);
  box('#a9aaa4',-62.354,grade+.808,-1.187,.487,1.604,1.832,'stone');
  box('#a6a59c',-62.345,upper-.024,-1.184,.508,.048,1.834);
  // Map jumps and the guided camera need the same landing that the
  // walking body finds through the stair platforms in chemistry.js.
  f.surface(-62.48,-56.48,-2.103,-.261,upper,null);
  for(const d of [-1,1]){
    const u=shaft+d*.579;
    box('#7a8284',u,grade+1.37,car,.07,2.74,1.638,'steel');
    for(const k of [-1,1])box('#b9bcb5',u,grade+1.416,car+k*.799,.111,2.835,.124,'steel');
    box('#4f5858',u,grade+1.16,car,.092,.373,.36,'paint');
  }
  box('#a64938',-62.551,grade+1.937,car,.117,3.988,3.233,'paint');
  block(shaft,car,1.202,1.689,grade-.217,upper+1.13);
  box(white,-62.46,grade+1.384,-4.618,.104,1.39,.76,'paint');
  sign('Lift',-62.391,grade+1.676,-4.608,.558,.164,RIGHT,white,navy);
  box('#39434a',-62.385,grade+1.097,-4.609,.09,.257,.134,'steel');
  box('#64be96',-62.327,grade+1.139,-4.609,.046,.056,.064,'gloss');
  flush('Chemistry · lift enclosure');
  box('#737f82',0,-.051,0,width,.103,length,'steel');
  for(let i=0;i<17;i++)box('#999fa0',0,.003,i*.091-.728,1.003,.006,.032,'steel');
  for(const d of [-1,1]){
    box(chrome,d*.491,1.086,0,.07,.078,1.58,'steel');
    box('#474b4e',d*.508,.863,.164,.062,.314,.211,'gloss');
    box('#a5c6a5',d*.474,.964,.164,.021,.037,.131,'gloss');
    for(const k of [-1,1])box(chrome,d*.498,.549,k*.761,.069,1.091,.068,'steel');
  }
  flush(platform.name,platform);
  box('#353b3e',0,-.491,0,.969,.986,1.469,'paint');
  for(let j=0;j<13;j++)box('#464b4e',0,-.062-j*.074,0,1.023,.041,1.556,'paint');
  flush('Chemistry · folded lift skirt',pleats);
  for(const d of [-1,1]){
    const gate=new THREE.Group();
    gate.position.set(shaft,d<0?grade:upper,car+d*.838);
    for(const k of [-1,1]){
      box(chrome,k*.475,.538,0,.054,1.076,.054,'steel');
      box(chrome,0,.53+.495*k,0,1.012,.082,.044,'steel');
    }
    for(let i=0;i<7;i++)box('#979f9f',0,.169+.121*i,0,.934,.019,.032,'steel');
    box('#747e81',.386,.832,d*.025,.048,.278,.047,'steel');
    flush('Chemistry · landing gate',gate);
    gates.push(gate);hall.add(gate);
  }
  const move=(t,lo,hi)=>{
    platform.position.set(shaft,grade+t*rise,car);
    pleats.position.copy(platform.position);
    pleats.scale.y=Math.max(.006,t*rise);
    gates[0].position.x=shaft+lo*1.031;
    gates[1].position.x=shaft+hi*1.031;
  };
  const endAt=pos=>{
    const [u,v]=local(pos.x,pos.z);
    if(Math.abs(u-shaft)>.656)return null;
    if(v< -3.791&&v> -5.664&&Math.abs(pos.y-grade)<.29)return 'lower';
    if(v> -2.094&&v< -.484&&Math.abs(pos.y-upper)<.31)return 'upper';
    return null;
  };
  move(1,0,0);
  world.chemistryLift=platformRide({at,local,shaft,car,Y:grade,rise,platform,move,endAt,upperStop:-1.279,
    lowerStop:-4.695,label:'Chemistry',street:'Imperial College Road'});
}

function liftDoors(f,x,y,v,a,colour='#b9bab6'){
  const {box,sign,shade}=f;
  const tile=(col,dx,h,d,w,t,b,kind)=>box(col,x+dx*Math.cos(a)+d*Math.sin(a),y+h,
    v-dx*Math.sin(a)+d*Math.cos(a),w,t,b,kind,{ry:a});
  tile('#a4a6a0',0,1.156,.042,1.587,2.312,.139,'steel');
  tile('#353e44',0,1.11,.126,1.327,2.226,.039,'paint');
  for(const k of [-1,1])tile(colour,.316*k,1.089,.151,.619,2.184,.016,'steel');
  sign('Lift',x+.169*Math.sin(a),y+2.437,v+.169*Math.cos(a),.416,.143,a,navy);
  tile(chrome,1.051,1.08,.072,.162,.392,.084,'steel');
  for(const h of [1.018,1.154])tile('#536459',1.051,h,.121,.043,.052,.018,'gloss');
  shade(x,y+.006,v,a===PI?1.969:.838,a===PI?.838:1.969,.472);
}

function linkReception(world){
  const grade=world.heightAt(...at(-59.36,-5.65)),y=grade+1.65;
  world.wolfsonLevels={G:y,1:y+3.384};
  const f=kit(world,link,'chain-link',y,y+3.832,[[-62.62,-56.091,-.39,y,y+2.811]],
    '1.-smoothstep(-.386,9.294,v)');
  const {room,box,wall,shade,sign,partition,block,screen,directory,round}=f;
  const h=3.047,z=4.31;
  room(-62.607,-56.143,-.361,z,y,link,'#c6bcac','stone',h);
  room(-66.648,-52.507,z,14.509,y,'Chemistry · Link reception','#c7bfad','stone',6.223,false);
  for(const k of [-1,1]) {
    const u=-59.36+k*1.071;
    screen({u,v:-.379,y,a:PI,width:2.142,w:.96,h:2.369,high:3.032,title:k<0?'Sir Ernst Chain':'Chemistry',frame:chrome});
    const x=-59.36+k*2.681;
    wall(x,-.37,1.079,.035,y,y+3.046,'#a3bfc3','glass');
    for(const d of [1,-1])box(chrome,x+d*.511,y+1.526,-.378,.071,3.056,.135,'steel');
    partition(-59.36+k*3.163,1.975,.167,4.783,y,h,'#f6f4f1');
  }
  box('#464c51',-59.36,y+.006,.574,4.594,.012,1.836,'carpet');
  for(const [x,w] of [[-64.588,4.147],[-54.37,3.795]])partition(x,z,w,.176,y,6.223);
  partition(-59.467,z,6.396,.162,y+h,6.223-h);
  partition(-66.537,9.427,.153,10.28,y,6.223,'#a63529');
  partition(-52.597,9.427,.169,10.28,y,6.223,white);
  partition(-59.562,14.434,14.146,.142,y,6.223,'#a5392c');
  f.ceiling(-66.558,-52.568,4.333,9.34,y+3.096);
  for(const x of [-62.385,-56.466]){
    round('#e8e5df',x,y+1.553,5.332,.211,3.106,'stone');
    block(x,5.332,.406,.411,y-.218,y+3.154);
    shade(x,y+.013,5.332,1.379,1.294,.438);
    for(const dx of [-.915,.918]){
      const u=x+dx;
      // Brushed-steel posts and a waist-high swinging glass gate.
      round('#9c9d9a',u,y+.534,6.961,.158,1.067,'steel');
      round(dark,u,y+1.068,6.961,.153,.031,'paint');
      box('#54a978',u,y+1.093,6.961,.083,.012,.069,'gloss');
      block(u,6.961,.319,.353,y-.247,y+1.443);
      box(chrome,u,y+.474,7.484,.051,.048,1.09,'steel');
    }
    swingDoors(world,f.group,{centre:at(x,6.961),axis:[-frame.c,frame.s],sill:y,width:1.498,
      height:.974,frame:chrome,name:'Link · reception gate',bothWays:true});
  }
  wall(-59.418,7.021,4.014,2.04,y,y+.913,'#44546b','paint');
  box('#bf945e',-59.418,y+.94,7.021,4.177,.104,2.157,'oak');
  box('#ae8758',-59.418,y+1.48,7.518,3.773,1.059,.081,'oak');
  for(const u of [-60.268,-58.58])monitor(f,u,y+1.005,6.698,0,false);
  shade(-59.418,y+.014,7.021,5.506,3.432,.54);
  box('#e8e9df',-59.418,y+1.537,6.044,4.191,1.043,.033,'glass');
  for(const u of [-61.458,-59.424,-57.393])box(chrome,u,y+1.558,6.037,.054,1.122,.077,'steel');
  box(chrome,-59.41,y+2.109,6.037,4.194,.083,.077,'steel');
  sign('Reception',-59.402,y+2.593,6.034,1.896,.269,PI);
  for(const u of [-60.119,-58.671])round('#747676',u,y+2.916,6.034,.011,.408,'steel');
  for(const u of [-61.147,-57.671]){
    box('#928678',u,y+1.054,6.019,.391,.075,.191,'paint');
    sign('Visitors',u,y+1.116,5.931,.352,.111,PI,white,navy);
  }
  directory(-62.394,2.785,y+1.511,RIGHT,['Chemistry','Sir Ernst Chain    →','Chemistry    ←','Lifts    ↑'],1.536);
  notices(f,-56.289,y+1.628,2.796,-RIGHT,'Chemistry',2.338,1.279);
  for(const v of [7.141,10.985])liftDoors(f,-66.431,y,v,RIGHT);
  directory(-66.374,9.062,y+1.386,RIGHT,['Sir Ernst Chain','Wolfson Laboratories','Chemistry','Lifts'],1.374);
  for(const v of [6.133,8.113,12.407])fixedDoor(f,-52.708,y,v,-RIGHT,'',v>10?'#195591':'#6d7779');
  fixedDoor(f,-64.611,y,14.345,PI,'','#dfdfd8');
  notices(f,-59.609,y+1.534,14.347,PI,'Life Sciences',1.864,1.261,3);
  // The street falls slightly across the width of the stair.
  platform(f,world.heightAt(...at(-61.828,-4.695)),y);
  linkStair(f,y);
  return f.install();
}

// A flight shares one starting edge, direction and going with its
// walking surface. Return flights run back towards the road.
function flight(f,u,w,v,d,n,y,rise,label,style='glass'){
  const {box,floor,beam,shade,block,surface}=f;
  const r=rise/n,a=Math.min(v,v+n*d),b=Math.max(v,v+n*d),end=v+n*d;
  const h=t=>y+rise*t;
  for(let i=0;i<n;i++){
    const z=v+i*d,level=h((i+1)/n);
    floor(u-w/2,u+w/2,Math.min(z,z+d),Math.max(z,z+d),level,style==='iron'?'#677b92':'#bcbab2','stone',level-y+.058);
    box(style==='iron'?white:'#5d6161',u,level+.002,z+d*.137,w-.014,.006,.059,'steel');
    box('#777976',u,level-.028,z-.008*Math.sign(d),w-.013,.05,.022,'steel');
    if(!f.low)shade(u,level-r+.006,z-d*.1,w,.277,.378);
  }
  surface(u-w/2,u+w/2,a,b,(_,z)=>y+Math.min(n,1+Math.floor((z-v)/d))*r,label);
  const slant=Math.atan(rise/(d*n));
  for(const s of [-1,1]){
    const x=u+s*w/2;
    block(x,(a+b)/2,.11,b-a+.219,y-.279,y+rise+1.096);
    beam(wood,[x,y+.957,v],[x,y+rise+.957,end],.043);
    for(const [h,z,t] of [[y,v,-1],[y+rise,end,1]])beam(wood,[x,h+.957,z],[x,h+.957,z+t*d*.757],.042);
    if(style==='glass'){
      const count=Math.ceil(n/3);
      for(let j=0;j<=count;j++){
        const t=j/count;
        beam(chrome,[x,h(t)+.017,v+(end-v)*t],[x,h(t)+.943,v+(end-v)*t],.019);
      }
      box('#a7c3c2',x,y+rise/2+.556,(a+b)/2,.017,.736,Math.hypot(b-a,rise)-.275,'glass',{rx:-slant});
    }else for(let j=0;j<n;j++){
      const z=v+d*(j+.498),t=h((j+1)/n);
      const col=style==='iron'?'#282c2e':chrome;
      if(style==='iron'&&!f.low){
        beam(col,[x,t,z],[x+s*.086,t+.158,z],.015);
        beam(col,[x+s*.086,t+.158,z],[x,t+.639,z],.014);
        beam(col,[x,t+.639,z],[x,t+.885,z],.016);
      }else beam(col,[x,t,z],[x,t+.915,z],.014);
    }
  }
}

function linkStair(f,y){
  const {surface,block,floor,box,beam,sign}=f;
  const top=y+3.384;
  flight(f,-55.531,1.675,9.341,.31,10,y,1.692,'Link · Stair');
  flight(f,-57.259,1.696,12.441,-.31,10,y+1.692,1.692,'Link · Stair');
  block(-56.34,12.42,3.451,.135,y-.25,y+1.359);
  block(-57.249,10.916,1.659,3.186,y-.222,y+1.537);
  block(-56.354,13.455,3.448,1.933,y-.088,y+1.398);
  for(const [l,r,a,b,h]of [[-58.11,-54.68,12.441,14.388,y+1.692],[-66.595,-52.564,4.356,9.341,top]]){
    floor(l,r,a,b,h,'#c1c1b7','stone',h===top?.203:1.763);
    surface(l,r,a,b,h,'Link · Landing');
    block((l+r)/2,(a+b)/2,r-l,b-a,h-.291,h-.215);
  }
  box('#d3d1c6',-57.247,y+.843,10.901,1.671,1.713,3.16,'paint');
  for(const x of [-58.116,-54.674]){
    block(x,13.386,.113,1.976,y+1.55,top);
    box('#a2b6be',x,y+2.18,13.37,.026,.884,1.907,'glass');
    beam(wood,[x,y+2.65,12.437],[x,y+2.65,14.368],.044);
  }
  for(const [l,r]of [[-66.439,-58.113],[-56.397,-52.672]]){
    block((l+r)/2,9.318,r-l,.112,top-.126,top+1.07);
    box('#9fb8b9',(l+r)/2,top+.509,9.313,r-l,.997,.029,'glass');
    beam(wood,[l,top+1.038,9.313],[r,top+1.038,9.313],.046);
  }
  for(const x of [-64.273,-59.824,-54.327]){
    fixedDoor(f,x,top,4.458,0,'','#234c7c');
    f.lamp(x,y+6.174,7.316,.179);
  }
  for(const x of [-64.273,-59.824,-54.327])f.lamp(x,y+6.19,12.147,.167);
  sign('Chemistry',-54.332,top+2.372,4.491,1.436,.257);
  sign('Sir Ernst Chain Building',-64.27,top+2.372,4.487,2.193,.249);
}

function sideEntrance(world){
  const y=world.heightAt(...at(5,-3.43))+.113;
  world.crossLevels={G:y,1:landing};
  const f=kit(world,link,'chemistry-cafe',y,landing,[[3.36,6.59,-.166,y,y+2.388],[-12.54,2.024,-4.361,3.788,6.519]],
    '1.-smoothstep(-3.29,7.344,v)');
  const {room,box,screen,partition,block,sign,directory,shade}=f;
  const h=landing-y-.204;
  room(2.217,6.886,-.167,5.764,y,link,'#bab8b2','stone',h);
  room(2.217,4.804,5.764,13.781,y,link,'#bdbdb5','stone',h);
  room(4.804,6.886,5.764,11.344,y,link,'#c2beb8','stone',6.519-y);
  room(4.804,6.886,11.344,13.781,y,link,'#bbb9b2','stone',h);
  partition(5.783,11.38,2.024,.21,y,h);
  screen({u:5,v:-.156,y,a:PI,width:3.209,w:1.51,h:2.311,high:2.585,title:'Chemistry · Side entrance',frame:'#dfdfd9'});
  box('#3b4858',5,y+.006,1.018,3.162,.012,2.357,'carpet');
  box('#808889',3.51,y+1.036,-.216,.223,.243,.171,'steel');
  partition(2.301,6.773,.15,13.93,y,h);
  partition(6.832,6.773,.134,13.93,y,h);
  partition(2.83,.028,1.182,.312,y,h);
  partition(4.525,13.676,4.591,.159,y,h);
  liftDoors(f,2.393,y,8.665,RIGHT);
  fixedDoor(f,3.614,y,13.567,PI,'','#1e518f');
  notices(f,6.747,y+1.475,2.494,-RIGHT,'Department of Chemistry',2.82,1.157,2);
  directory(2.438,3.841,y+1.417,RIGHT,['Chemistry','Lifts    →','First floor    ↗','Chemistry Café    ↗'],1.347);
  flight(f,5.79,1.896,5.764,.31,18,y,landing-y,'Chemistry · East stair','metal');
  block(5.781,11.269,1.972,.156,y-.26,landing-.364);
  sign('First floor   ↑',5.776,2.79,5.618,1.737,.214,PI);
  // Landing and corridor turn west above the public entrance.
  room(4.804,6.886,11.344,13.781,landing,'Chemistry · First floor','#bdbeb8','stone',3.297);
  room(2.027,4.804,2.107,13.781,landing,'Chemistry · First floor','#bdbeb8','stone',3.297);
  room(4.804,6.886,2.107,5.764,landing,'Chemistry · First floor','#bababa','stone',3.297);
  partition(6.827,7.914,.136,11.638,landing,3.298);
  partition(-2.783,13.679,19.216,.156,landing,3.298);
  partition(4.463,2.167,4.947,.137,landing,3.298);
  partition(4.835,6.728,.061,9.219,landing,3.297,'#f2f1ed');
  box('#c4c3bb',5.768,landing+.467,5.761,1.99,.943,.156,'steel');
  block(5.768,5.743,1.979,.168,landing-.24,landing+1.197);
  fixedDoor(f,5.841,landing,2.254,0,'','#1a4c8a');
  shade(3.761,landing+.014,11.46,1.664,.753,.34);
  corridor(f);
  crossCommon(f);
  return f.install();
}

function corridor(f){
  const {box,room,partition,screen,sign}=f;
  room(-12.421,2.027,5.454,13.781,landing,'Chemistry · First floor','#b6b6b4','stone',3.297);
  partition(-12.344,9.551,.15,8.38,landing,3.288);
  partition(-6.611,9.279,11.418,.167,landing,3.31);
  partition(2.103,5.71,.166,7.304,landing,3.297);
  for(let i=0;i<4;i++){
    const x=.64-3.542*i;
    for(const s of i?[-1,1]:[-1])fixedDoor(f,x,landing,s>0?9.391:13.583,s>0?0:PI,'','#184889');
    for(const s of [1,-1]) {
      if(!i)continue;
      const z=s>0?9.562:13.321;
      box('#dfdfd8',x-1.621,landing+1.105,z,1.676,2.21,.487,'steel');
      f.block(x-1.621,z,1.612,.456,landing-.216,landing+2.21);
      for(let j=0;j<3;j++){
        box('#8d9696',x-2.339+.549*j,landing+1.118,z+s*.251,.014,2.146,.023,'steel');
        box('#393e43',x-2.236+.549*j,landing+1.094,z+s*.257,.05,.131,.034,'steel');
      }
    }
  }
  fixedDoor(f,-12.25,landing,11.471,RIGHT,'','#1d4c88');
  screen({u:.569,v:9.273,y:landing,a:0,width:2.886,w:1.356,h:2.25,high:3.254,title:'Chemistry · Common room',frame:chrome,swing:true,bothWays:true});
  sign('Alexander D. Cross Common Room',.611,landing+2.611,9.448,2.799,.248);
}

function crossCommon(f){
  const {room,box,block,wall,sign,round,shade,beam,partition}=f;
  const y=landing,bay=58/36;
  room(-12.419,2.027,-4.336,5.454,y,'Alexander D. Cross Common Room','#bebeb5','stone',3.297);
  partition(-12.338,.58,.153,9.877,y,3.301);
  partition(1.975,-1.099,.139,6.487,y,3.301);
  // Real openings inside the existing spandrels, fins and vent lights.
  wall(-5.196,-4.254,14.46,.144,y,3.834,'#b4b9b7','paint');
  box('#dedfdb',-5.196,3.842,-4.18,14.469,.061,.337,'paint');
  for(let i=0;i<9;i++){
    const x=-12.5+bay*(i+.5);
    box('#9eb5bc',x,5.158,-4.359,bay-.231,2.677,.022,'glass');
    for(const k of [-1,1])box('#777f81',x+k*(bay/2-.072),5.134,-4.295,.161,2.788,.163,'steel');
    for(const h of [4.81,5.686,6.485])box(chrome,x,h,-4.298,bay-.216,.066,.133,'steel');
    if(i===0||i===7||i===6){
      const height=i===0?.763:i===6?.471:.951;
      box('#d9d4c5',x,6.519-height/2,-4.052,bay-.025,height,.026,'cloth');
      box(chrome,x,6.518-height,-4.052,bay-.01,.034,.044,'steel');
    }
  }
  // Round, brushed-metal pedestal tables and bent-tube chairs.
  for(const x of [-10.36,-7.14,-3.862,-.684]){
    for(const z of [-2.121,1.179]){
      round('#aaacaa',x,y+.678,z,.507,.048,'steel');
      round(chrome,x,y+.355,z,.046,.683,'steel');
      round('#858786',x,y+.031,z,.335,.074,'steel');
      shade(x,y+.023,z,2.338,2.272,.393);
      block(x,z,1.872,1.879,y-.161,y+1.056);
      for(const a of [0,RIGHT,PI,-RIGHT]){
        const at=(i,j,h)=>[x+Math.cos(a)*i+Math.sin(a)*j,y+h,z+Math.cos(a)*j-Math.sin(a)*i];
        box(chrome,...at(0,.784,.436),.438,.04,.428,'steel',{ry:a});
        for(const k of [-1,1]){
          beam(chrome,at(k*.197,.962,.021),at(k*.197,.995,.842),.018);
          beam(chrome,at(k*.197,.586,.021),at(k*.197,.59,.653),.014);
          beam(chrome,at(k*.197,.582,.644),at(k*.197,.994,.638),.014);
        }
        for(let i=0;i<3;i++)box(chrome,...at(0,.99,.608+i*.101),.412,.068,.027,'steel',{ry:a});
      }
    }
  }
  for(const x of [-10.866,-8.237,-5.608]) {
    box('#d2d75b',x,y+.557,6.284,2.623,1.029,1.018,'gloss');
    box('#777e73',x,y+.129,6.284,2.625,.227,1.078,'steel');
    box('#f2f2df',x,y+1.097,6.284,2.632,.079,1.144,'stone');
    box(chrome,x,y+.828,5.758,2.292,.055,.089,'steel');
    shade(x,y+.004,6.284,3.4,1.951,.477);
  }
  block(-8.417,7.402,7.858,3.114,y-.218,y+2.684);
  box('#353b3e',-7.826,y+2.568,8.987,7.489,.691,.132,'gloss');
  sign('CHEMISTRY CAFÉ',-7.826,y+2.575,8.899,3.378,.389,PI,dark,'#eeeeb7');
  monitor(f,-5.447,y+1.141,6.117,0,false);
  for(const x of [-10.824,-8.79]){
    box('#b3c5c4',x,y+1.524,6.227,1.876,.715,.726,'glass');
    for(let k=0;k<2;k++){
      box('#828785',x,y+1.202+k*.34,6.227,1.853,.031,.707,'steel');
      for(let i=0;i<6;i++)round((i+k)%3?'#ce9152':'#af6c3a',x+(i-2.5)*.28,y+1.267+k*.34,6.074,.112,.098,'oak');
    }
  }
  // The counter and chilled case sit back from the walking line.
  box(dark,-11.787,y+1.239,7.811,.862,2.465,1.704,'steel');
  for(let j=0;j<5;j++){
    box(chrome,-11.209,y+.398+j*.389,7.814,.366,.036,1.572,'steel');
    for(let i=0;i<6;i++){
      const col=['#b34127','#d9952f','#69846a','#eee2be'][(j+Math.floor(i/3))%4];
      round(col,-11.189,y+.561+j*.389,7.191+i*.239,.082,.28,'gloss');
    }
  }
  box('#63848a',-11.027,y+1.342,7.814,.017,1.943,1.558,'glass');
  for(let i=0;i<3;i++) {
    const x=-9.722+1.717*i;
    box('#344247',x,y+1.728,9.096,1.567,.733,.048,'gloss');
    sign(['SANDWICHES','COFFEE','SNACKS'][i],x,y+1.927,9.039,1.305,.174,PI,dark,'#edf9af');
    for(let j=0;j<4;j++)box('#aab5b7',x,y+1.721-j*.08,9.052,1.196-j*.094,.016,.011,'paint');
  }
  for(const [u,v] of [[-7.14,1.179],[-.684,-2.121],[-10.36,-2.121]]){
    round('#9c653a',u+.263,y+.788,v,.054,.172,'paint');
    round(white,u+.263,y+.882,v,.059,.021,'paint');
    box('#254261',u-.172,y+.718,v,.23,.028,.341,'cloth',{ry:.488});
    box('#f7f2e7',u-.177,y+.736,v,.21,.015,.308,'paint',{ry:.488});
  }
  bins(f,-11.799,y+.015,3.607,4,0);
  notices(f,-12.257,y+1.483,.423,RIGHT,'Common Room',2.884,1.087);
  sign('Chemistry Café    →',.325,y+2.511,4.994,1.868,.224,0);
  for(const x of [-.363,1.014])round(chrome,x,y+2.961,4.994,.011,.716,'steel');
}

function chemistrySide(world) {
  const x=84.05,grade=world.heightAt(...at(x,5.4)),y=grade+.9;
  const up=y+.612,high=up+2.974;
  const f=kit(world,royal,'rcs-chemistry',y,up+3.102,[[83.49,84.61,7.589,y,y+2.119]],
    '1.-smoothstep(7.17,13.77,v)');
  const {box,block,room,partition,beam,shade,sign,surface,floor,directory}=f;
  room(81.381,86.768,8.771,14.864,y,royal,'#c3bda8','stone',high-y);
  room(83.48,84.62,7.577,8.771,y,royal,'#baac9a','stone',2.111,false);
  partition(84.056,8.794,5.256,.141,y+2.146,high-y-2.147,white);
  room(81.381,86.768,14.864,16.062,up,royal,'#beb9a8','stone',high-up);
  partition(81.471,11.945,.146,8.37,y,high-y);
  partition(86.674,11.945,.144,8.37,y,high-y);
  for(const side of [-1,1]){
    const u=x+1.576*side;
    partition(u,8.798,2.099,.144,y,high-y);
    box('#a3693e',x+.583*side,y+1.052,7.818,.092,2.104,.586,'timber');
    box(white,x+side*.553,y+1.156,8.424,.133,2.311,.781,'paint');
    block(x+side*.607,8.18,.155,1.28,y-.188,y+2.265);
    box('#887960',x+side*.549,y+1.083,7.492,.043,2.165,.152,'oak');
  }
  box('#ece2c9',x,(y+2.11+high)/2,8.366,1.176,high-y-2.11,1.063,'paint');
  box('#b18a61',x,y+2.158,7.621,1.285,.231,.237,'oak');
  box('#795d3d',x,y+2.073,7.505,1.289,.064,.049,'timber');
  block(x,8.18,1.229,1.284,y+2.044,high);
  swingDoors(world,f.group,{centre:at(x,7.598),axis:[-frame.c,frame.s],sill:y,width:1.06,height:2.045,
    name:'Chemistry Side',frame:'#bb8146',timber:true,views:f.views});
  box('#504b49',x,y+.009,9.587,2.291,.015,1.447,'carpet');
  directory(81.631,10.976,y+1.612,RIGHT,['RCS1','Chemistry','Biochemistry','Physics'],1.629);
  notices(f,86.573,y+1.536,10.925,-RIGHT,'Royal College of Science',2.121,1.148,4);

  // Four short stone steps and a continuous 1.09 m ramp beside them.
  const start=11.416,end=14.864,l=81.557,split=85.014,r=split+1.09;
  for(let j=0;j<4;j++){
    const h=y+(j+1)*.153,z=end-(4-j)*.327;
    floor(l,split,z,z+.327,h,'#bdb6a4','stone',h-y+.03);
    box('#5b534d',(l+split)/2,h-.067,z-.005,split-l,.128,.011,'paint');
    box('#dcd6bb',(l+split)/2,h-.014,z-.029,split-l,.035,.061,'stone');
    surface(l,split,z,z+.329,h,royal);
  }
  const rot=-Math.atan2(up-y,end-start),width=Math.hypot(end-start,up-y),h=v=>y+(up-y)*(v-start)/(end-start);
  const mid=(r+split)*.5;
  // Offset along the slab normal so that the top face meets both sills.
  box('#bcb6a6',mid,(up+y)/2-.048*Math.cos(rot),(start+end)/2-.048*Math.sin(rot),
    1.09,.096,width+.004,'stone',{rx:rot});
  surface(split,r,start,end,(_,v)=>h(v),royal);
  block(split,(start+end)/2,.083,end-start+.225,y-.236,up+1.031);
  beam('#383936',[split,y+1.023,start],[split,up+1.023,end],.031);
  for(let i=0;i<=12;i++){
    const v=start+i*(end-start)/12;
    beam('#393936',[split,h(v),v],[split,h(v)+1.028,v],i%4?.011:.027);
    if(i<12)box('#87806b',mid,h(v)+.018,v+.112,.979,.016,.036,'steel',{rx:rot,ry:.366*(i%2?1:-1)});
  }
  partition(86.349,13.66,.511,4.927,y,high-y);
  shade(mid,y+.014,start,1.425,.517,.335);
  sign('Chemistry',86.071,2.566,13.476,1.071,.344,-RIGHT,'#765544',white);

  room(73.355,86.768,16.062,25.749,up,'RCS1 · Stair hall','#c6c3b7','stone',7.447-up,false);
  partition(77.429,16.145,8.174,.164,up,7.446-up);
  partition(84.071,16.148,5.271,.145,high,7.446-high);
  partition(86.669,20.876,.161,9.637,up,7.446-up);
  partition(73.466,20.886,.153,9.632,up,7.446-up);
  partition(80.064,25.631,13.378,.166,up,7.446-up);
  for(const v of [17.992,21.221,24.301])for(const u of [75.386,79.178,83.031,85.369])f.lamp(u,7.435,v,.194);
  for(const z of [16.295,25.529]){
    for(let i=0;i<2;i++){
      const u=i?84.127:75.737;
      box('#d2c9b9',u,up+3.58,z,4.33,.286,.259,'paint');
      for(let j=0;j<3;j++){
        const x=u+1.293*(j-1);
        box('#aaa394',x,up+4.687,z,1.244,1.755,.176,'stone');
        box('#bac5c6',x,up+4.689,z,1.156,1.656,.198,'gloss');
        box('#e9e5d9',x,up+4.689,z,.041,1.681,.213,'paint');
        for(const d of [-.341,.341])box('#e9e5d9',x,up+4.689+d,z,1.167,.042,.219,'paint');
      }
    }
  }
  notices(f,84.242,up+1.559,25.518,PI,'Royal College of Science',2.615,1.326);
  directory(78.246,25.486,up+1.641,PI,['RCS1','Lift','Stairs'],.742);
  for(const u of [75.167,77.832,80.497])fixedDoor(f,u,up,16.254,0,'','#686c70');
  notices(f,86.551,up+1.49,18.653,-RIGHT,'Teaching laboratories',1.968,1.249,5);
  liftDoors(f,76.891,up,25.521,PI);
  // Blue tread inserts, black swan-neck ironwork and polished handrails.
  const stop=up+2.336;
  flight(f,80.124,2.176,18.839,.301,14,up,stop-up,'RCS1 · Stairs','iron');
  const finish=18.839+.301*14;
  block(80.124,finish-.085,2.219,.177,up-.2,stop-.392);
  block(80.124,24.296,2.194,2.474,up-.144,stop-.326);
  floor(78.991,81.265,finish,25.566,stop,'#868e98','stone',stop-up+.038);
  surface(78.991,81.265,finish,25.566,stop,'RCS1 · Stair landing');
  for(const u of [79.029,81.219]){
    block(u,24.361,.094,2.572,up-.18,stop+1.128);
    beam(wood,[u,stop+.956,finish],[u,stop+.956,25.577],.044);
    for(let j=0;j<13;j++)beam('#292b2b',[u,stop,finish+j*.189],[u,stop+.969,finish+j*.189],.015);
  }
  fixedDoor(f,80.124,stop,25.518,PI,'','#765045');
  for(let i=0;i<3;i++)fixedDoor(f,73.567,up,18.033+2.744*i,RIGHT,'','#913f57');
  return f.install();
}

export function buildChemistryHalls(world){
  return [linkReception(world),sideEntrance(world),chemistrySide(world)];
}

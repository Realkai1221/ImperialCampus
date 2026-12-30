// The two heights of the reception counter and the working lift bank
// between the entrance floor and the concourse.
import * as THREE from 'three';
import {BOX,CYL,mergeParts,part} from './geom.js';
import {UPPER} from './huxleyPlan.js';
import {RIGHT,localWall,monitor,fixedDoor,notices,bins} from './huxleyFit.js';
import {labLobby} from './huxleyLabLobby.js';

const PI=Math.PI, WHITE='#f4f2ed', METAL='#a8aead';
const positions=[-14.313,-17.328];
const X=-.624;
function curved(f,x,y,z,r,depth,h,start,end,col,kind) {
  const curve=new THREE.Shape();
  const p=(a,rad)=>[rad*Math.sin(a),-rad*Math.cos(a)];
  curve.moveTo(...p(start,r));
  for(let i=1;i<=20;i++)curve.lineTo(...p(start+(end-start)*i/20,r));
  if(depth<r)for(let i=20;i>=0;i--)curve.lineTo(...p(start+(end-start)*i/20,r-depth));
  else curve.lineTo(0,0);
  curve.closePath();
  const profile=new THREE.ExtrudeGeometry(curve,{depth:h,bevelEnabled:false});
  f.put(profile,col,{x,y,z,rx:-RIGHT},kind);
}

function reception(f) {
  const {box,lobby:y,block,shade,hall,sign,low,round}=f;
  const u=-3.319,v=-8.918,r=1.64;
  const a=-.163,b=1.415;
  curved(f,u,y,v,r-.055,.133,.092,a,b,METAL,'steel');
  curved(f,u,y+.09,v,r,.136,1.025,a,b,WHITE,'gloss');
  curved(f,u,y+1.111,v,r+.033,.343,.073,a,b,'#ebeae7','gloss');
  curved(f,u,y+.728,v,r-.092,.704,.053,a,b,'#ddc6a4','timber');
  // Brush-finished metal letters follow the changing tangent of the counter.
  const cv=document.createElement('canvas');
  cv.width=1024;cv.height=154;
  const ink=cv.getContext('2d');
  ink.textAlign='center';ink.textBaseline='middle';ink.font='109px Arial, sans-serif';
  ink.fillStyle='#74797a';ink.fillText('R e c e p t i o n',514,79);
  ink.fillStyle='#969b9a';ink.fillText('R e c e p t i o n',511,76);
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const silver=new THREE.Mesh(new THREE.CylinderGeometry(r+.007,r+.007,.359,32,1,true,-.125,1.451),
    new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  silver.position.set(u,y+.744,v);
  silver.name='Huxley · reception lettering';
  hall.add(silver);
  for(let i=0;i<10;i++) {
    const angle=a+(i+.5)*(b-a)/10;
    const x=u+(r-.053)*Math.sin(angle),z=v+(r-.053)*Math.cos(angle);
    block(x,z,.347,.344,y-.23,y+1.53);
    if(i%2===0)shade(x,y,z,.91,1.13);
  }
  // The straight counter finishes against the east jamb of the lab lobby.
  box('#b9bcbd',-4.609,y+.049,-7.399,2.192,.099,.204,'steel');
  box(WHITE,-4.635,y+.606,-7.369,2.162,1.046,.183,'gloss');
  box('#eff0ee',-4.64,y+1.144,-7.424,2.184,.081,.337,'gloss');
  for(let j=0;j<2;j++)box('#e2e2db',-5.175+1.076*j,y+.603,-7.263,1.066,1.01,.028,'gloss');
  box('#d1b78d',-4.317,y+.745,-7.853,2.794,.069,.874,'timber');
  block(-4.631,-7.729,2.176,1.041,y-.23,y+1.512);
  shade(-4.625,y,-7.441,2.885,1.597);
  // The lowered top wraps towards the visitor, with a 760 mm work surface
  // and two separate cheeks so there is a real space underneath.
  const p=-2.398,q=-9.713;
  curved(f,p,y+.697,q,1.511,1.55,.064,.583,2.654,'#e2cda8','timber');
  curved(f,p,y+.079,q,.917,.157,.624,.414,2.753,'#e8e7e4','gloss');
  curved(f,p,y,q,.876,.176,.099,.41,2.76,METAL,'steel');
  for(const d of [-1,1])box('#f5f3f0',-1.851,y+.357,q+d*1.166,.922,.717,.092,'gloss');
  block(-2.186,-9.523,2.476,2.8,y-.22,y+1.15);
  shade(-1.538,y,q,1.946,3.591,.38);
  monitor(f,-2.717,y+.773,-8.126,PI+.417,false);
  monitor(f,-4.815,y+.781,-7.906,PI,false);
  box('#2e3439',-1.647,y+.913,-9.227,.167,.291,.21,'gloss');
  box('#1b2330',-1.562,y+.976,-9.242,.029,.15,.141,'glass');
  for(const [x,z]of [[-3.676,-9.048],[-4.916,-8.736]]){
    round('#353a3e',x,y+.317,z,.043,.529,'steel');
    round('#2a3035',x,y+.513,z,.271,.088,'cloth');
    box('#242b30',x,y+.832,z-.249,.455,.506,.091,'cloth',{rx:-.12});
    block(x,z,.581,.584,y-.25,y+1.491);
    shade(x,y,z,.889,.943);
    if(!low)for(let i=0;i<5;i++)box('#35383b',x,y+.087,z,.584,.03,.033,'steel',{ry:i*PI/5});
  }
  for(let j=0;j<3;j++){
    const x=-5.088+1.193*j;
    box('#e3e3db',x,y+.532,-12.557,1.187,1.035,.612,'paint');
    for(const d of [-1,1]) {
      box('#f7f6ed',x+.293*d,y+.53,-12.237,.579,.991,.064,'gloss');
      box('#a2a5a5',x+.063*d,y+.781,-12.181,.019,.169,.033,'steel');
    }
  }
  box('#d4cbbc',-3.895,y+1.083,-12.507,3.623,.076,.705,'timber');
  block(-3.895,-12.559,3.623,.847,y-.47,y+1.51);
  sign('Huxley Building',-4.174,y+2.188,-12.925,2.868,.353,0,'#f4f3ee','#39434b');
  for(let i=0;i<8;i++)box(['#17305d','#f3f0ec','#9a413d','#4f6061'][i%4],-5.17+.087*i,y+1.263,-12.409,.083,.281,.263,'cloth');
  notices(f,-1.905,y+1.737,-12.946,0,'Information',1.448,.986);
  fixedDoor(f,-5.72,y,-10.473,RIGHT,'', '#174375');
  notices(f,-4.518,y+1.63,-3.302,PI,'Imperial College London',1.978,1.374,3);
  for(let j=0;j<6;j++) {
    const x=-4.038-.191*j;
    box('#dcdad4',x,y+.428,-3.413,.176,.564,.257,'paint');
    box('#b3b5b0',x,y+.726,-3.514,.154,.038,.093);
  }
  labLobby(f);
  // Blue single door next to the main lift bank, then the Clore returns.
  fixedDoor(f,-.662,y,-19.791,RIGHT,'', '#194374');
  bins(f,4.174,y,-3.743,3);
  notices(f,3.953,y+1.779,-3.302,PI,'Information',2.056,1.197,0);
  fixedDoor(f,5.881,y,-5.642,-RIGHT,'', '#c49e76');
  sign('↑    Clore Theatre      ·       213',5.853,y+2.507,-5.328,2.96,.287,-RIGHT);
}

// Centre-opening landing doors and a shared lift car per shaft. The
// mirrored panel, navy floor, rail heights and 1.20 m opening follow the
// public access survey. A transfer is interruptible by a map or guide jump.
function liftCar(f,z,index,X,label,finish,stops) {
  const {box,block,sign,hall,flush,lobby,Y,shade}=f;
  const doors=[],car=new THREE.Group();
  car.name=label+' · lift '+(index+1);
  car.position.set(X-.816,lobby,z);
  hall.add(car);
  // A separate batch moves with the floor, lighting, walls and controls.
  box('#253349',0,-.044,0,1.436,.088,2.106,'carpet');
  box('#b9b9b3',0,2.279,0,1.47,.093,2.112,'steel');
  for(const d of [-1,1]){
    box('#afb1ac',0,1.12,d*1.048,1.486,2.242,.062,'steel');
    box('#c5c7c1',.704,1.116,d*.831,.06,2.242,.44,'steel');
    box('#c3c8c7',0,.934,d*.944,1.314,.05,.047,'steel');
    box('#757a80',0,.049,d*.992,1.392,.099,.056,'steel');
    for(let k=-2;k<=2;k++)box('#868c91',.293*k,1.103,d*1.014,.011,2.157,.008,'steel');
  }
  box('#b8bcb9',-.723,1.101,0,.077,2.202,2.086,'steel');
  box('#84989d',-.669,1.577,0,.029,1.163,1.874,'steel');
  box('#c5cfcc',-.612,.939,0,.046,.044,1.951,'steel');
  for(const k of [-1,1]){
    box('#e4e9e4',.005,2.211,k*.48,1.19,.04,.537,'whiteboard');
    box('#757779',-.395,1.291,k*1.014,.232,1.836,.006,'steel');
    for(let i=0;i<9;i++)box(i%3?'#b7bfc3':'#46c99c',-.44+.097*(i%2),.891+.059*i,k*.976,.041,.044,.013,'gloss');
  }
  flush(car.name+' · cabin',car);
  for(const stop of stops){
    const {level,y}=stop;
    // Keep the wall corners clear. Three narrow returns close the seam
    // between the landing and the brushed stainless doors.
    for(const d of [-1,1]){
      box(METAL,X,y+1.138,z+d*.653,.141,2.276,.106,'steel');
      box('#9fa29f',X-.048,y+1.108,z+d*.604,.18,2.216,.019,'steel');
    }
    box('#acaeac',X,y+2.239,z,.144,.092,1.414,'steel');
    box('#b2b6b0',X,y+.006,z,.244,.013,1.352,'steel');
    box('#969991',X+.025,y+2.446,z,.047,.134,.422,'steel');
    sign(level,X+.062,y+2.446,z,.159,.097,RIGHT,'#142220','#83dda6');
    shade(X+.173,y,z,1.079,1.922,.276);
    flush(car.name+' · landing frame '+level);
    const leaves=[];
    for(const d of [-1,1]) {
      const leaf=new THREE.Group();
      leaf.position.set(X-.093,y,z+d*.311);
      // Meet exactly at the centre line without a see-through seam.
      box(finish,0,1.103,0,.067,2.191,.622,'steel');
      box('#85847d',.031,1.101,d*.302,.014,2.196,.014,'steel');
      flush(car.name+' · door '+level,leaf);
      hall.add(leaf);leaves.push({leaf,d});
    }
    doors.push({stop,leaves});
  }
  block(X-.873,z,1.613,2.43,stops[0].y-.34,Y+2.85);
  return {z,position:car.position,move(y,origin,dest,arrive,leave){
    car.position.y=y;
    for(const {stop,leaves}of doors){
      const open=stop===origin?arrive:stop===dest?leave:0;
      for(const {leaf,d}of leaves)leaf.position.z=z+d*(.311+.654*open);
    }
  }};
}
export function welcome(f){
  const {world,lobby,Y,local,at,box,block,sign,flush,lo,hi}=f;
  reception(f);
  const upper=Y+UPPER;
  for (const [index,y]of [lobby,upper].entries()){
    const ceiling=index?hi:lo;
    const end=index?-18.396:-20.793;
    for(const [a,b]of [[end,positions[1]-.696],[positions[1]+.696,positions[0]-.696],[positions[0]+.696,-12.899]]) {
      const v=(a+b)/2;
      box(WHITE,X-.123,(y+ceiling)/2,v,.176,ceiling-y,b-a,'paint');
      box('#2f3536',X-.034,y+.066,v,.059,.132,b-a);
      block(X-.116,v,.225,b-a,y-.276,ceiling);
    }
    for(const z of positions){
      const dy=ceiling-y-2.268;
      box(WHITE,X-.118,ceiling-dy*.5,z,.171,dy,1.393,'paint');
      block(X-.104,z,.276,1.407,y+2.206,ceiling);
    }
    const m=-15.86;
    sign(index?'3':'2',X+.043,y+2.493,m,.5,.526,RIGHT,'#f2f1ec','#223a62');
    notices(f,X-.023,y+1.706,m,RIGHT,'Huxley Building',1.126,.862,index+1);
    box('#7f898d',X+.056,y+1.058,m,.07,.283,.14,'steel');
    for(const j of [-1,1])box(j===1?'#6ccb95':'#485159',X+.106,y+1.053+.059*j,m,.033,.055,.054,'gloss');
    for(const z of [-13.25,-18.106]){
      sign('Lift',X+.027,y+1.621,z,.319,.127,RIGHT,'#1d4078');
      box('#bec2c2',X+.027,y+1.424,z,.012,.151,.272,'gloss');
    }
  }
  flush('Huxley · entrance hall, stair and reception');
  world.huxleyLift=liftBank(f,X,positions,'Huxley','Walkway','Queen’s Gate');
}

// An optional lower landing gives the second car a down call at the
// lobby. Either car returns to the lobby from either outer landing.
export function liftBank(f,X,positions,label,upName,downName,finish='#b2b2ab',levels=['2','3'],{bottom}={}){
  const {lobby,Y,local,at,flush}=f;
  const entry={y:lobby,level:levels[0],name:downName};
  const upper={y:Y+UPPER,level:levels[1],name:upName};
  const stops=bottom?[bottom,entry,upper]:[entry,upper];
  const CAR=X-.816,landing=X+1.355;
  const cars=positions.map((v,i)=>liftCar(f,v,i,X,label,finish,stops));
  flush(label+' · lift signs and reveals');
  cars[1]?.move((bottom??upper).y);
  let travel=null;
  const route=pos=>{
    const [u,v]=local(pos.x,pos.z);
    if(u<X+.018||u>X+2.147)return null;
    const car=cars.find(k=>Math.abs(k.z-v)<1.039);
    if(!car)return null;
    const origin=stops.find(stop=>Math.abs(pos.y-stop.y)<.287);
    if(!origin)return null;
    const outer=bottom&&car===cars[1]?bottom:upper;
    return {u,v,origin,dest:origin===entry?outer:entry,car};
  };
  const locate=(player,u,v,y)=>{
    const [x,z]=at(u,v);
    player.place(x,z,y);
    player.onGround=true;
    if(travel)travel.last.copy(player.pos);
  };
  const s=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
  return {
    get inside(){return travel!==null&&travel.t>1.413&&travel.t<7.43;},
    prompt(pos){
      if(travel)return label+'  ·  Level '+travel.dest.level;
      const dest=route(pos)?.dest;
      return dest?'<kbd>E</kbd> Lift to Level '+dest.level+' · '+dest.name:'';
    },
    start(player,instant){
      if(travel)return true;
      const info=route(player.pos);
      if(!info)return false;
      player.setRiding(false);
      const {dest,car}=info;
      if(instant){
        car.move(dest.y);
        locate(player,landing,car.z,dest.y);
      } else {
        travel={...info,t:0,last:player.pos.clone(),from:car.position.y};
      }
      return true;
    },
    update(player,dt){
      if(!travel)return false;
      const {u,v,origin,dest,from,car,last}=travel;
      if(player.pos.distanceToSquared(last)>.0025){
        car.move(dest.y);travel=null;return false;
      }
      const t=travel.t+=dt;
      const call=s(t,0,.972),align=s(t,.23,1.201),enter=s(t,1.475,2.652);
      const slide=s(t,3.237,5.761),exit=s(t,6.306,7.49);
      const arrive=s(t,.98,1.48)-s(t,2.676,3.206);
      const leave=s(t,5.773,6.304)-s(t,7.492,7.99);
      // A call brings an empty car to the landing. Keep the visitor
      // on that landing until the doors have closed behind them.
      const passenger=THREE.MathUtils.lerp(origin.y,dest.y,slide);
      car.move(THREE.MathUtils.lerp(from,passenger,call),origin,dest,arrive,leave);
      locate(player,u+(CAR-u)*enter+(landing-CAR)*exit,v+(car.z-v)*align,passenger);
      if(t>=7.99)travel=null;
      return true;
    },
  };
}

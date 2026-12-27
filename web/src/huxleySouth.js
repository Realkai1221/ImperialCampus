// Around the west side of the stairs. The high room above 213 has a
// tiered rear section, two aisles and level access at the speaker's end.
// 341 has a clear centre and movable furniture.
import {UPPER} from './huxleyPlan.js';
import {panelDoor,RIGHT,notices,sideTable,localWall} from './huxleyFit.js';
import {chairs,projection,projector,lectern,speakers} from './huxleySeating.js';

const BACK=3.768,NOTCH=6.115,FRONT=18.126,WEST=-15.935,EAST=-27.344,MID=(WEST+EAST)/2;
const REAR=5.092,ENTRY=16.531,FIRST=15.362,TREAD=.851,LIFT=.154;
const WOOD='#c39970',ASH='#cd9a67',STEEL='#989e99',WHITE='#ecece6',CARPET='#4f5b64',PI=Math.PI;

function bank(u,y){
  return y+LIFT*Math.max(0,Math.min(6,Math.ceil((FIRST-4*TREAD-u)/(.5*TREAD))));
}
function steps(v,y){
  return y+LIFT*Math.max(0,Math.min(6,Math.ceil((WEST+1.693-v)/(1.693/6))));
}

function rearEntrance(f) {
  const {Y,hi,box,floor,block,sign}=f,y=Y+UPPER;
  for(let i=0;i<6;i++) {
    const v=WEST+i*1.693/6,h=y+(6-i)*LIFT;
    floor(REAR-.953,REAR+.953,v,v+1.693/6,h,WOOD,'oak',.183+i*.008);
    box('#494746',REAR,h+.003,v+1.693/6-.029,1.909,.006,.049);
  }
  for(const d of [-1,1]){
    const x=REAR+d*.962;
    for(let i=0;i<6;i++){
      const depth=1.693/6,h=(6-i)*LIFT;
      box('#797065',x,y+h*.5,WEST+depth*(i+.5),.067,h,depth,'timber');
    }
    block(x,WEST+.821,.081,1.734,y-.259,hi);
  }
  sign('Level entrance   →',6.964,y+1.388,WEST+.151,1.498,.266);
}

function wall340(f) {
  const {Y,box,block,wall,ceiling,sign}=f,y=Y+UPPER,roof=y+4.066,w=1.607;
  let start=BACK;
  for(const [x,rise]of [[REAR,.924],[ENTRY,0]]) {
    const end=x-w/2;
    wall((start+end)/2,WEST,end-start,.181,y,roof);
    box(WHITE,x,(roof+y+rise+2.25)*.5,WEST,w,roof-y-rise-2.25,.18,'paint');
    block(x,WEST,w,.17,y+rise+2.24,roof);
    if(rise)box('#ad815c',x,y+rise/2,WEST,w,rise,.18,'timber');
    panelDoor(f,{x,z:WEST,a:0,y:y+rise,w,colour:'#183c68'});
    sign('340',x+w*.5+.311,y+rise+1.587,WEST+.124,.423,.216);
    sign('340',x,y+rise+2.39,WEST-.146,.684,.237,PI);
    start=x+w/2;
  }
  wall((FRONT+start)/2,WEST,FRONT-start,.182,y,roof);
  // Leave the stair opening out of the rear corner. The short western
  // return at the high end is the landing of the stepped side entrance.
  const edge=-20.614;
  wall(BACK-.085,(WEST+edge)/2,.17,WEST-edge,y,roof);
  wall((NOTCH+BACK)/2,edge-.07,NOTCH-BACK,.147,y,roof);
  wall(NOTCH-.057,(edge+EAST)/2,.116,edge-EAST,y,roof);
  box('#e7e6dc',NOTCH-.06,(y+roof)/2,(edge+EAST)/2,.125,roof-y,edge-EAST,'paint');
  wall(FRONT+.08,MID,.16,WEST-EAST,y,roof);
  wall((NOTCH+FRONT)/2,EAST-.063,FRONT-NOTCH,.134,y,roof);
  f.floor(5.294,18.487,-21.126,-11.149,roof+.201,'#9d9e95','stone',.092);
  ceiling(BACK,NOTCH,edge,WEST,roof,false);
  ceiling(NOTCH,FRONT,EAST,WEST,roof,false);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++) {
    const x=6.886+i*2.543,z=-25.401+3.807*j;
    box('#abaea8',x,roof-.012,z,1.18,.028,.477,'steel');
    box('#fffae8',x,roof-.035,z,1.091,.038,.396,'lamp');
  }
  for(const x of [6.577,9.273,11.875,14.502,17.307]){
    f.lamp(x,roof,EAST+.681,.087);
    f.lamp(x,roof,WEST-.68,.087);
  }
  notices(f,8.934,y+1.543,WEST+.096,0,'Teaching spaces',1.984,1.19);
  notices(f,13.719,y+1.567,WEST+.096,0,'Computing',1.572,1.181);
  return roof;
}


function room340(f) {
  const {box,floor,block,shade,Y,sign}=f, y=Y+UPPER;
  rearEntrance(f);
  const roof=wall340(f);
  const pitch=.505;
  const chairs340=chairs(f,'340 · fixed seating','#233968');
  // Set out the two aisles from the three blocks on the room plan.
  for(let i=0;i<9;i++){
    const near=FIRST-i*TREAD,remote=near-TREAD;
    for(let j=0;j<2;j++) {
      const x=remote+j*TREAD/2,y0=bank(x+.13,y);
      floor(x,x+TREAD/2,EAST,WEST,y0,CARPET,'carpet',.247);
      if(i>=4&&i<7)box('#c2c1b8',x+TREAD/2-.033,y0+.003,MID,.056,.006,WEST-EAST,'steel');
    }
    for(const [v,n]of [[MID-4.377,4],[MID,9],[MID+4.377,4]]){
      const w=n*pitch,level=bank(remote+.16,y);
      const edge=near-.035;
      for(let k=0;k<n;k++)chairs340.seat(remote+.271,level,v+pitch*(k+.5-n/2),RIGHT,1.037);
      box(ASH,edge-.16,level+.716,v,.329,.049,w,'timber');
      box('#a57d53',edge-.021,level+.349,v,.043,.688,w-.027,'timber');
      box('#656a6f',edge+.008,level+.066,v,.043,.065,w-.035,'steel');
      for(let k=-1;k<=1;k++) {
        box('#996e43',edge-.157,level+.351,v+(w*.5-.033)*k,.287,.702,.035,'timber');
      }
      block(remote+.422,v,.843,w,level-.291,level+1.19);
      shade(remote+.467,level,v,.939,w+.311,.472);
    }
  }
  floor(BACK,NOTCH,-20.614,WEST,bank(BACK,y),CARPET,'carpet');
  floor(NOTCH,FIRST-9*TREAD,EAST,WEST,bank(BACK,y),CARPET,'carpet');
  floor(FIRST,FRONT,EAST,WEST,y,CARPET,'carpet');
  for(const z of [MID-3.573,MID+3.573]){
    const h=roof-y-.924;
    const support=z<MID?6.432:4.129;
    box(WHITE,support,y+.924+h*.5,z,.48,h,.413,'paint');
    block(support,z,.485,.414,y,roof);
    speakers(f,FRONT-.014,y+2.391,z,-RIGHT);
  }
  projection(f,FRONT-.084,y+1.689,MID,-RIGHT,5.83,2.287);
  for(const d of [-1,1])projection(f,FRONT-.065,y+1.492,MID+d*4.457,-RIGHT,1.751,1.378);
  lectern(f,FRONT-1.462,y,MID-2.883,-RIGHT);
  sign('IMPERIAL',FRONT-1.894,y+.528,MID-2.883,1.103,.231,-RIGHT,'#39434d');
  projector(f,10.05,roof,MID,RIGHT);
  const mesh=chairs340.finish();
  f.world.nearbyDoors.push(({x,z,y})=>{
    const [u,v]=f.local(x,z);
    mesh.visible=y>3.251&&u> -4.78&&u<24.52&&v> -32.1&&v< -5.7;
  });
  f.flush('340 · tiered teaching room');
}

function conferenceTable(f,u,y,v,w,d){
  const {box,block,shade}=f;
  box('#eeeae0',u,y+.724,v,w,.055,d,'gloss');
  box('#424950',u,y+.661,v,w-.113,.083,d-.112,'steel');
  const axis=w>d;
  for(const j of [-1,1]){
    const x=u+(axis?j*(w*.5-.171):0),z=v+(axis?0:j*(d*.5-.172));
    box('#444b51',x,y+.341,z,.085,.629,.085,'steel');
    box('#71777b',x,y+.059,z,axis?.069:w-.067,.036,axis?d-.073:.067,'steel');
    for(const i of [-1,1])f.round('#1c2631',x+(axis?0:i*(w/2-.096)),y+.027,z+(axis?i*(d/2-.097):0),.035,.054);
  }
  shade(u,y,v,w+.556,d+.543);
  block(u,v,w,d,y-.42,y+1.03);
}

function room341(f) {
  const {Y,hi,box,wall,block,floor,ceiling,sign,shade}=f,y=Y+UPPER;
  const end=24.978,w=-13.927,a=18.206,centre=(a+end)/2;
  const z=-14.972;
  wall(a,-15.881,.162,.15,y,hi);
  wall(a,-14.043,.162,.224,y,hi);
  box(WHITE,a,(hi+y+2.26)*.5,z,.161,hi-y-2.26,1.704,'paint');
  panelDoor(f,{x:a,z,y,a:-RIGHT,w:1.664,title:'341   Seminar room'});
  sign('Exit',a+.121,y+2.462,z,.593,.213,RIGHT,'#226050');
  wall(centre,EAST-.048,end-a,.137,y,hi);
  wall(end+.08,(w+EAST)/2,.16,w-EAST,y,hi);
  wall(centre,w+.05,end-a,.152,y,hi);
  floor(a,end,EAST,w,y,'#384b63','carpet');
  ceiling(a,end,EAST,w,hi,false);
  for(const x of [18.897,21.343,23.707])for(let j=0;j<5;j++) {
    box('#babdb8',x,hi-.012,-15.03-2.561*j,.641,.024,.636,'steel');
    box('#fffdf6',x,hi-.032,-15.03-2.561*j,.548,.02,.547,'lamp');
  }
  for(const v of [-16.464,-19.021,-21.578,-24.135,-26.286]){
    const bay=localWall(f,end-.018,v,-RIGHT);
    bay.box('#d7d8d1',0,y+1.581,.016,1.88,1.771,.143,'paint');
    bay.box('#435979',0,y+1.569,.092,1.656,1.606,.02,'gloss');
    for(let j=0;j<12;j++)bay.box('#8f9ea9',0,y+1.282+j*.09,.137,1.664,.045,.037,'steel');
    for(const d of [-1,1])bay.box(WHITE,d*.406,y+1.613,.191,.033,1.607,.074);
    bay.box('#eeeede',0,y+.758,.114,1.972,.073,.351,'paint');
    bay.box('#e7e4dd',0,y+.39,.136,1.771,.564,.221,'paint');
  }
  for(const v of [-20.11,-24.381])projection(f,a+.083,y+1.541,v,RIGHT,3.78,1.271);
  projection(f,centre,y+1.584,w-.036,PI,4.03,1.343);
  box('#353f49',centre,y+2.36,w-.163,4.388,.119,.152,'steel');
  projector(f,centre,hi,-19.14,0);
  const seats=chairs(f,'341 · seminar chairs','#233e66','loose');
  function seat(u,v,angle){
    seats.seat(u,y,v,angle);
    shade(u,y,v,.688,.669,.53);
    block(u,v,.481,.467,y-.21,y+1.032);
  }
  for(const d of [-1,1]) {
    for(let k=0;k<5;k++){
      const u=centre+d*1.881,z=-16.89-k*1.81;
      conferenceTable(f,u,y,z,.746,1.784);
      for(const t of [-1,0,1])seat(u+d*.69,z+t*.583,-d*RIGHT);
    }
  }
  for(const i of [-1,1]){
    conferenceTable(f,centre+i*.754,y,-24.649,1.493,.748);
    for(const t of [-1,0,1])seat(centre+i*.754+.482*t,-25.337,0);
  }
  // Additional chairs are parked in three small stacks along the back wall.
  for(const u of [18.831,19.511,20.191]) {
    for(let i=0;i<6;i++)seats.seat(u,y+i*.081,-26.821+i*.042,0);
    block(u,-26.701,.523,.697,y-.331,y+1.467);
    shade(u,y,-26.681,.901,1.066);
  }
  f.flush('341 · seminar room');
  seats.finish();
}

export function southRooms(f) {
  const y=f.Y+UPPER;
  f.southFloor=(u,v)=>{
    if(u>REAR-.96&&u<REAR+.96&&v>WEST&&v<=WEST+1.694)return steps(v,y);
    if(u>=BACK&&u<=FRONT&&v>=EAST&&v<=WEST&&(u>=NOTCH||v>= -20.614))return bank(u,y);
    if(u>=17.536&&u<18.363&&v>=WEST&&v< -11.817)return y;
    return null;
  };
  room340(f);
  room341(f);
}

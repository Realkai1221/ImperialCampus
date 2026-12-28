// Northbound route in the east wing. A gentle curve in the lobby leads
// to the last turning. In both theatres the presentation end is level
// with the corridor, and the rows sweep back in two banks.
import * as THREE from 'three';
import {UPPER,UPPER_TURN,ramp} from './huxleyPlan.js';
import {RIGHT,panelDoor,fixedDoor,notices,localWall,bins} from './huxleyFit.js';
import {chairs,projection,projector,lectern,speakers} from './huxleySeating.js';

const PI=Math.PI, CLOTH='#485768', DARK='#2a333d',NAVY='#193558',METAL='#9fa6a9',WHITE='#f2f0ea';
const WEST=-35.361, TURN=-37.851, NORTH=-29.961;
const rooms=[
  {n:311,front:-18.218,back:-3.51,west:-45.971,east:-55.982,door:-16.418,seats:7,pitch:.53,depth:1.027,count:10,rise:.114},
  {n:308,front:-34.055,back:-18.441,west:-45.524,east:-56.007,door:-32.388,seats:8,pitch:.505,depth:1.048,count:10,rise:.126},
];
const bend=t=>.017*t*t;
const axis=r=>(r.east+r.west)/2;
function rakeAt(r,u,y){
  const foot=r.front+3.486;
  return y+Math.max(0,Math.min(r.count*2,Math.ceil((u-foot)/(r.depth/2))))*r.rise;
}

function doorWall(f,r,y,roof) {
  const {box,wall,block,sign}=f;
  const {front,back,west,east,door,n}=r,z=axis(r),w=1.585;
  const start=door+w/2,end=door-w/2;
  wall((end+front)/2,west,end-front,.164,y,roof);
  wall((start+back)/2,west,back-start,.164,y,roof);
  wall((front+back)/2,east-.074,back-front,.149,y,roof);
  wall(front-.084,z,.169,west-east,y,roof);
  wall(back+.067,z,.132,west-east,y,roof);
  box(WHITE,door,(y+roof+2.236)/2,west,w,roof-y-2.236,.156,'paint');
  block(door,west,w,.188,y+2.22,roof);
  // The teaching doors are navy blue with long, narrow vision panels.
  panelDoor(f,{x:door,y,z:west,a:0,w,title:String(n),colour:'#143967'});
  sign('Exit',door,y+2.452,west-.13,.658,.198,PI,'#24594b');
  sign(String(n),door-1.009,y+1.553,west+.103,.277,.164);
  for (const s of [-1,1]){
    box('#363b3d',door+s*1.005,y+1.15,west+.151,.13,.197,.094);
    box('#70ae7c',door+s*1.005,y+1.213,west+.202,.041,.016,.012);
  }
  // Recessed lights over the rear acoustic panels.
  const h=rakeAt(r,back,y);
  for(const v of [-3.944,-2.63,-1.315,0,1.315,2.63,3.944]){
    f.lamp(back-.326,roof,z+v,.096);
    box('#e5e1d8',back-.023,(roof+h)/2,z+v-.65,.019,roof-h,.019,'paint');
  }
  box('#504f50',back-.022,h+.088,z,.043,.177,west-east,'steel');
}

// Two rows of windows in the left wall when looking up from the front.
// Make every slat of the lower blinds visible from the gangway.
function blinds(f,r,roof,y) {
  const {box,low}=f,{west,east,back,front,n}=r;
  for(const hand of [-1,1]) {
    const edge=hand>0?west-.086:east;
    const d=hand>0?-1:1;
    const length=back-front-3.088,bays=6;
    const bright=hand>0&&n===311;
    for(let i=0;i<bays;i++){
      const u=back-.313-(i+.5)*length/bays,w=length/bays;
      for (let j=0;j<2;j++){
        const raised=j===1,h=raised?.987:1.753;
        const dy=raised?roof-1.012:y+1.789;
        const shade=bright?'#b6cbd5':raised?'#363f54':'#525b68';
        box('#686969',u,dy,edge+d*.021,w-.056,h+.111,.06,'steel');
        box(shade,u,dy,edge+d*.071,w-.161,h,.04,bright?'whiteboard':'gloss');
        for(const s of [-1,1])box('#c2c0b7',u+(w*.5-.04)*s,dy,edge+d*.127,.047,h+.132,.087,'steel');
        box('#a9a79d',u,dy-h*.5,edge+d*.113,w,.091,.178,'steel');
        if(!low) {
          const count=raised?16:25;
          for(let k=0;k<count;k++)box(bright?'#c4cac7':'#465060',u+(k+.5-count*.5)*(w-.129)/count,
            dy,edge+d*(.149+.012*(k%2)),(w-.18)/count*.687,h-.028,.014,'cloth',{ry:.534});
        }
        box('#b6b7af',u,dy+h/2,edge+d*.144,w,.083,.135,'steel');
      }
    }
    for (let j=0;j<5;j++)f.lamp(back-1-j*2.81,roof,edge+d*.471,.091);
  }
}

function sweptRows(f,r,y) {
  const {block,box,shade,floor}=f;
  const {back,front,east,west,pitch,seats,depth,rise,count,n}=r,mid=axis(r),gap=1.203;
  const chairsHere=chairs(f,n+' · curved banks',n===308?'#303448':'#475263');
  const foot=front+3.486;
  floor(front,foot,east,west,y,CLOTH,'carpet');
  for(let i=0;i<count;i++){
    const start=foot+i*depth,end=start+depth,level=y+(i+1)*2*rise;
    // The clear central stair has the same elevation as the landings at
    // every other nosing. Row plinths and desk tops extend around it.
    for(const j of [0,1]){
      const u=start+j*depth*.5,base=level-(1-j)*rise;
      floor(u,u+depth*.5,east,west,base,'#3d4859','carpet',rise+.064);
      box('#b5b4ab',u+.041,base+.003,mid,.047,.006,west-east,'steel');
      box('#777d7c',u+.024,base-.022,mid,.032,.047,west-east,'steel');
    }
    for(const d of [-1,1]){
      const total=seats-(i===count-1&&d<0?1:0),width=total*pitch;
      const centre=mid+d*(gap*.5+width*.5);
      const bendEdge=bend(gap/2+width);
      // Each short chord shares the tangent of its chair. This keeps
      // the top continuous without stretching the end spaces.
      for(let j=0;j<total;j++){
        const offset=gap*.5+(j+.5)*pitch,delta=d*offset;
        const du=-bend(delta),a=Math.atan2(-.034*delta,1);
        const w=pitch/Math.cos(a)+.004;
        const desk=start+.448+du,z=mid+delta;
        const transform={ry:a};
        box('#cdb283',desk,level+.714,z,.334,.042,w,'timber',transform);
        box('#b39973',desk-.073,level+.684,z,.179,.031,w,'timber',transform);
        box(DARK,desk-.133,level+.445,z,.043,.458,w,'cloth',transform);
        box('#151d28',desk,level+.127,z,.256,.253,w,'paint',transform);
        box('#384454',desk+.262,level-.05,z,.886,.105,w,'carpet',transform);
        if(j%2===0||j===total-1)box('#20252c',desk+.02,level+.324,z-d*pitch*.377,.058,.616,.039,'steel');
        chairsHere.seat(desk+.378,level,z,-RIGHT+a,pitch/.498);
      }
      block((start+end)*.5+.037-bendEdge*.35,centre,depth+.059,width,level-.361,level+1.319);
      if(!f.low)shade((start+end)/2,level,centre,1.013,width+.22,.42);
    }
  }
  const top=foot+depth*count;
  floor(top,back,east,west,rakeAt(r,back,y),'#444d5c','carpet');
  const bank=chairsHere.finish();
  f.world.nearbyDoors.push(({x,z,y})=>{
    const [u,v]=f.local(x,z);
    bank.visible=u<back+7.31&&u>front-5.25&&v< -32.871&&v> -59.413&&y>2.784&&y<13.487;
  });
}


function theatre(f,r) {
  const {Y,box,ceiling}=f,y=Y+UPPER,roof=y+5.004;
  const {front,back,east,west,n}=r,z=axis(r);
  doorWall(f,r,y,roof);
  ceiling(front,back,east,west,roof);
  blinds(f,r,roof,y);
  sweptRows(f,r,y);
  for(const s of [-1,1]){
    projection(f,front+.018,y+2.334,z+s*1.836,RIGHT,3.412,2.397,true);
    speakers(f,front+.011,y+2.708,z+s*4.151,RIGHT);
    projector(f,front+6.057,roof,z+s*1.316,-RIGHT);
  }
  for(const t of [0,1,2]){
    const x=front+3.775+t*4.223;
    for(const v of [-3.106,3.106]){
      box('#bab9ad',x,roof-.016,z+v,.503,.037,.501,'steel');
      for(let k=0;k<7;k++)box('#777773',x,roof-.034,z+v-.177+k*.056,.452,.026,.027);
    }
  }
  lectern(f,front+1.639,y,z-2.461,RIGHT,'#e0dfda');
  f.sign('IMPERIAL',front+2.069,y+.557,z-2.461,1.031,.224,RIGHT,'#545f68');
  const staff=chairs(f,n+' · lectern chair','#364555','loose');
  staff.seat(front+.645,y,z-2.447,RIGHT);
  staff.finish();
  f.block(front+.645,z-2.447,.538,.571,y-.327,y+1.047);
  f.shade(front+.645,y,z-2.447,.875,.893);
  f.flush(n+' · lecture theatre');
}

function spur(f,r,start,end){
  const {wall,hi,box,floor,ceiling,Y}=f, y=Y+UPPER;
  const [a,b]=[r.west,TURN];
  const mid=(start+end)/2,d=b-a;
  floor(start,end,a,b,y,'#405972','carpet');
  ceiling(start,end,a,b,hi);
  for(const [u,s]of [[start,-1],[end,1]]){
    wall(u+s*.074,(a+b)/2,.149,d,y,hi);
    box('#e7e8df',u-s*.032,y+.052,(a+b)/2,.051,.11,d);
  }
  fixedDoor(f,end-.023,y,-40.482,-RIGHT,'310');
  fixedDoor(f,end-.023,y,-43.428,-RIGHT,'309');
  notices(f,start+.013,y+1.548,-41.181,RIGHT,'Engineering',1.627,1.184);
  f.sign('311     ↑',mid,y+2.543,-39.721,1.83,.267);
  f.sign('←     Walkway',mid,y+2.543,-39.769,1.837,.267,PI);
  for(const u of [mid-.782,mid+.782])box(METAL,u,hi-.092,-39.74,.019,.224,.017);
  bins(f,end-.347,y,a+.444,2,0);
}


function lastTurn(f) {
  const {Y,hi,box,floor,ceiling,wall,sign}=f,y=Y+UPPER;
  const north=NORTH,south=-27.011,z=rooms[1].west;
  floor(north,south,z,TURN,y,CLOTH,'carpet');
  floor(-34.068,north,z,-43.661,y,CLOTH,'carpet');
  ceiling(north,south,z,TURN,hi);
  ceiling(-34.068,north,z,-43.661,hi);
  wall(-34.126,-44.584,.153,1.934,y,hi);
  wall(-32.012,-43.588,4.134,.148,y,hi);
  for(const [a,b]of [[-43.65,-39.509],[-37.939,-35.36]])wall(-30.044,(a+b)/2,.166,b-a,y,hi);
  wall(-30.044,-38.724,.166,1.57,y+2.347,hi);
  // The two timber leaves are held against the jambs on the Blackett
  // side. Keep 1.57 m free through both frames.
  for(const s of [-1,1]){
    const end=-38.724+s*.818;
    box('#693b2b',-30.036,y+1.146,end,.212,2.292,.066,'timber');
    box('#985d43',-30.516,y+1.126,end,.778,2.252,.065,'timber');
    box('#b4ad9f',-30.823,y+1.054,end-s*.043,.084,.378,.04,'steel');
    box('#476069',-30.616,y+1.49,end-s*.035,.176,.894,.013,'gloss');
    f.block(-30.516,end,.778,.066,y,y+2.258);
  }
  box('#9c9b92',-30.044,y+.008,-38.724,.28,.016,1.57,'steel');
  wall(south+.081,-42.107,.162,6.832,y,hi);
  sign('Blackett Laboratory',NORTH+.121,y+2.462,-38.724,2.19,.259,RIGHT);
  sign('Huxley   308   →',NORTH+.054,y+1.659,-36.431,1.802,.268,RIGHT);
  sign('308   →',-34.016,y+1.542,-44.571,1.354,.252,RIGHT);
  sign('←   Room 308',-28.472,y+1.675,z+.15,1.615,.314);
  notices(f,NORTH+.01,y+1.529,-41.758,RIGHT,'Department of Computing',2.271,1.135);
  for(const d of [-1,1])box(METAL,-28.551+d*.826,hi-.085,-40.121,.019,.174,.019,'steel');
  sign('308    ↑',-28.551,y+2.551,-40.085,1.916,.273);
  sign('↑   Walkway',-28.551,y+2.551,-40.152,1.917,.273,PI);
}

function curvedLobby(f) {
  const {box,Y,floor,ceiling,hi}=f,y=Y+UPPER;
  const a=-27.014,b=-17.717,n=19;
  const v=t=>TURN-.107-.917*(2*t-1)**2;
  floor(a,b,TURN-1.087,TURN,y,CLOTH,'carpet');
  ceiling(a,b,TURN-1.087,TURN,hi,false);
  for(let j=0;j<n;j++) {
    const start=v(j/n),end=v((j+1)/n),x=a+(j+.5)*(b-a)/n;
    const turn=Math.atan2(start-end,(b-a)/n),w=Math.hypot(end-start,(b-a)/n);
    const p=localWall(f,x,(start+end)*.5,turn);
    p.box('#e6e4dd',0,(y+hi)/2,0,w+.023,hi-y,.134,'paint');
    p.box('#cccac2',-w*.5,y+1.423,.071,.009,2.835,.008);
    p.box('#e6e8de',0,y+.069,.095,w+.041,.134,.057,'steel');
    p.block(0,0,w+.014,.143,y-.331,hi);
  }
  f.sign('←    311           308    →',(a+b)/2,y+1.673,TURN+.009,2.178,.308);
  box('#b0afab',(a+b)/2,y+1.673,TURN-.067,2.27,.348,.106,'steel');
}

// The first stretch slopes to the same datum as the upper lift hall.
// The screen opposite the side entrance and the gallery walls control
// sight lines to the narrower, carpeted section.
function gallery(f) {
  const {wall,Y,hi,box,block,sign,floor,ceiling}=f,y=Y+UPPER;
  const run=2.46+2.11;
  for(const [a,b]of [[TURN,-35],[-35,UPPER_TURN]]){
    const d=b-a;
    floor(-4.899,-2.11,a,b,y,CLOTH,'carpet');
    box(CLOTH,.175,Y+UPPER*.5-.071,(a+b)/2,Math.hypot(run,UPPER),.142,d,'carpet',{rz:-Math.atan2(UPPER,run)});
    if(a===TURN)floor(2.46,5.784,a,b,Y,CLOTH,'carpet');
    ceiling(-4.899,a===TURN?5.784:2.46,a,b,hi);
  }
  wall(-4.925,-33.686,.155,3.567,Y,hi);
  wall(5.843,-36.433,.155,2.997,Y,hi);
  wall(6.023,-34.948,.439,.155,Y,hi);
  wall(-4.736,TURN-.08,20.967,.157,Y,hi);
  // The continuous corridor wall returns at the two doors.
  const begin=NORTH,end=-4.899,width=end-begin;
  wall((begin+end)/2,WEST+.084,width,.169,y,hi);
  floor(begin,end,TURN,WEST,y,CLOTH,'carpet');
  ceiling(begin,end,TURN,WEST,hi);
  for(const x of [3.248,1.157,-1.642,-4.189]){
    const h=ramp(x,Y);
    fixedDoor(f,x,h,TURN+.017,0,'',x>0?'#204373':'#b99769');
  }
  notices(f,5.746,Y+1.565,-36.464,-RIGHT,'Computing',1.615,1.126);
  sign('308   ·   311   ←',4.376,Y+2.465,TURN+.028,2.004,.269);
  fixedDoor(f,-4.832,y,-33.827,RIGHT,'339');
  for(const [u,title]of [[-8.884,'386'],[-13.847,'385'],[-16.755,'384'],[-20.079,'383'],[-25.959,'382'],[-28.679,'']]){
    fixedDoor(f,u,y,WEST-.017,PI,title,'#b78d63',1.064);
  }
  for(const [x,num]of [[-7.927,'314'],[-11.813,'313']])fixedDoor(f,x,y,TURN+.022,0,num);
  for(const u of [-9.09,-21.46]){
    for(const z of [-35.686,-37.428])box(METAL,u,hi-.126,z,.021,.249,.02);
    sign(u< -19?'308     ↑':'308     ↑         311     →',u,y+2.506,-36.575,1.936,.246,RIGHT);
    sign(u< -19?'←    311       Walkway    ↑':'Sherfield Walkway    ↑',u-.044,y+2.506,-36.575,1.936,.246,-RIGHT);
    block(u,-36.575,.117,1.94,y+2.328,hi);
  }
  for(const [u,z,a]of [[-6.743,WEST-.012,PI],[-11.656,WEST-.012,PI],[-23.16,WEST-.012,PI],[-13.947,TURN+.009,0]]){
    notices(f,u,y+1.627,z,a,'Huxley Building',1.704,1.048,Math.abs(Math.floor(u)));
  }
  box('#dadbd6',(begin+end)*.5,y+.057,WEST-.032,width,.114,.06);
  box('#d9d8d2',-8.67,y+.064,TURN+.031,13.065,.124,.047);
  sign('311   →',-16.401,y+2.321,WEST-.173,1.275,.271,PI);
  // The landing is accessible along the entire north run. Recess the
  // wall returns so no freestanding frame clips the walking line.
  curvedLobby(f);
  spur(f,rooms[0],-17.717,-15.221);
  lastTurn(f);
  f.flush('Huxley · corridor to 308 and 311');
}

export function computingWing(f) {
  const y=f.Y+UPPER;
  const inRoom=(u,v)=>rooms.find(r=>u>=r.front&&u<=r.back&&v<=r.west&&v>=r.east);
  f.eastFloor=(u,v)=>{
    const r=inRoom(u,v);
    if(r)return rakeAt(r,u,y);
    if(u>= -34.066&&u<NORTH&&v>=rooms[1].west&&v< -43.655)return y;
    return null;
  };
  f.eastRoom=(u,v)=>{
    const r=inRoom(u,v);
    return r?'Huxley · Room '+r.n:'Huxley Building';
  };
  gallery(f);
  for(const room of rooms)theatre(f,room);
}

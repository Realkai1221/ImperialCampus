// Blackett's rear core is independent of the red stair in the entrance.
// Follow the numbered landings past the pair of lift doors to reach the
// enclosed stairs. Both halves share the same run on every level.
import {B1,B2,B3,C1,C2,C3,LIFT,SHAFTS,WEST,wallEnd,core,LAB1,LAB2,LAB3} from './blackettPlan.js';
import {physicsRail} from './blackettRails.js';
import {liftBank} from './huxleyReception.js';
import {RIGHT,fixedDoor,notices,bins} from './huxleyFit.js';

const stone='#434446',nickel='#9c9d96',sand='#ede5d7',dark='#282c2d',PI=Math.PI;
const {east,west,front,back,go,count}=core;
const mid=(east+west)/2,turn=front+go*count,wall=-14.374;
const specs=[[B1,C1,LAB1],[B2,C2,LAB2],[B3,C3,LAB3]];

function stair(f,y,top,index){
  const {floor,box,shade,block,surface,sign}=f;
  const half=(top+y)/2,r=(top-y)/(count*2);
  const label='Blackett · Main stair',w=west-east;
  floor(east,west,turn,back,half,stone,'stone',.24);
  block(mid,(back+turn)/2,w,back-turn,half-.289,half-.207);
  surface(east,west,turn,back,half,'Blackett · Half landing');
  sign(index+'   ↑   '+(index+1),mid,half+1.59,back-.11,1.03,.612,PI,'#362e51');
  f.lamp(mid,half+3.36,back-.91,.201);
  box('#494748',mid,half+3.382,back-.84,.073,.065,1.68,'steel');
  for(const side of [-1,1]){
    const x=mid+side*w*.25;
    const a=x-w*.25,b=x+w*.25;
    const level=i=>side<0?top-i*r:y+(i+1)*r;
    for(let j=0;j<count;j++){
      const d=front+j*go,h=level(j);
      floor(a,b,d,d+go,h,stone,'stone',.22);
      const nose=side>0?d+.045:d+go-.045;
      box('#d4cdbf',x,h+.003,nose,w/2,.008,.047,'steel');
      block(x,d+go/2,w/2,go,h-.291,h-.204);
      shade(x,h+.006,d+(side>0?.243:.038),w/2-.031,.156,.36);
    }
    surface(a,b,front,turn,(_,z)=>level(Math.min(count-1,Math.floor((z-front)/go))),label);
    for(const e of [-1,1]){
      const u=x+e*(w*.25-.098);
      const pts=[[u,level(0),front-.069],[u,level(0),front+go/2],
        [u,level(count-1),turn-go/2],[u,half,turn+.195]];
      physicsRail(f,pts,{style:'back',wall:side===e?-e:false,width:.04});
    }
  }
  // Leave the turn walkable, with a narrow central string on both runs.
  f.wall(mid,(turn+front)/2,.103,turn-front+.035,y-.024,top+.024,'#eae5dd');
  f.beam('#764331',[mid-.093,half+.93,turn+.201],[mid+.093,half+.93,turn+.201],.04,'timber');
}

function landing(f,i){
  const [y,cap,label]=specs[i],height=cap-y;
  const {room,box,wall:panel,partition,sign,block,shade}=f;
  const m=(LIFT+WEST)/2,n=(wall+front)/2;
  room(LIFT,WEST,front,wall,y,'Blackett · Lifts',stone,'stone',height);
  room(east,WEST,wallEnd,front,y,label,stone,'stone',height);
  partition(east-.047,(wallEnd+front)/2,.144,front-wallEnd,y,height);
  partition(WEST+.046,(wall+wallEnd)/2,.136,wall-wallEnd,y,height);
  partition((LIFT+west)/2,front+.043,LIFT-west,.156,y,height);
  // The rear stairs have a double door on every landing. The level
  // passage to the south and the clear approach to both cars stay open.
  const door=(front+wallEnd)/2;
  f.divider(LIFT-.116,door,y,RIGHT,front-wallEnd,1.948,'Stairs   ·   Level '+(i+1),'#845135',height);
  sign(i===2?'Lifts    ·    Huxley':'Lifts    ·    Foyer',LIFT-.261,y+2.371,door,1.892,.244,-RIGHT);
  // Black stone, veined slabs, stainless frames and the indicator against
  // the centre pier. Keep a full 1.2 m reveal clear at every shaft.
  const [a,b]=SHAFTS,t=(a+b)*.5;
  for(const [l,h]of [[front,b-.696],[b+.696,a-.696],[a+.696,wall]]){
    panel(LIFT-.128,(h+l)/2,.209,h-l,y,cap,sand,'marble');
    box(dark,LIFT-.019,y+.068,(h+l)/2,.037,.136,h-l,'steel');
  }
  for(const z of SHAFTS){
    box(sand,LIFT-.105,(cap+y+2.265)/2,z,.184,cap-y-2.265,1.394,'marble');
    block(LIFT-.09,z,.165,1.394,y+2.232,cap);
  }
  sign(String(i+1),LIFT+.006,y+2.065,t,.541,.535,RIGHT,'#29354e');
  for(const d of [-1,1]){
    box(nickel,LIFT+.027,y+1.105,t+.516*d,.061,.332,.137,'steel');
    box('#343536',LIFT+.067,y+1.153,t+.516*d,.021,.169,.083,'paint');
    box('#9be4c1',LIFT+.078,y+1.16,t+.516*d,.017,.035,.035,'lamp');
  }
  const doors=i===1?['3    LT1   ↑','1    LT2, LT3   ↓']:['2    Entrance','2    Entrance'];
  for(const [k,z] of SHAFTS.entries())sign(doors[k],LIFT+.024,y+2.77,z,1.134,.173,RIGHT);
  // The digital sign is opposite the lifts. Its screen and directions
  // are drawn in the lettering atlas rather than sampled from a photo.
  box('#21262a',WEST-.075,y+1.667,n,.143,1.044,1.862,'steel');
  f.directory(WEST-.193,n,y+1.665,-RIGHT,['Department of Physics',
    '3    LT1    ·    Huxley','2    Prince Consort Road','1    LT2    ·    LT3'],1.768);
  shade(WEST-.011,y+.005,n,1.372,5.25,.39);
  notices(f,WEST-.051,y+1.51,-21.234,-RIGHT,'Physics',2.027,1.194,i+5);
  sign('←    Staircase',m,y+2.69,-22.971,1.64,.257);
  for(const d of [-1,1])box(nickel,m+d*.65,(cap+y+2.81)*.5,-22.971,.015,height-2.81,.024,'steel');
  sign(['1    Lecture theatres','2    Main entrance','3    LT1   ·   Huxley'][i],east+.082,y+1.653,-21.719,2.179,.356,RIGHT);
  for(const [s,u]of [[-1,(east+mid)*.5],[1,(mid+west)*.5]]){
    const up=s===1;
    const closed=(i===0&&!up)||(i===2&&up);
    if(closed)partition(u,front+.036,(west-east)*.5,.163,y,height);
    const title=closed?'':up?'↑   Level '+(i+2):'↓   Level '+i;
    if(title){
      sign(title,u,y+2.429,front-.083,1.642,.228,PI);
      for(const k of [-1,1])box(nickel,u+k*.603,y+(height+2.54)*.5,front-.085,.019,height-2.54,.021,'steel');
    }
  }
  if(i===0){
    partition((east+WEST)/2,wallEnd-.064,WEST-east,.126,y,height);
    fixedDoor(f,-4.386,y,wallEnd+.016,0,'','#815943');
    partition((LIFT-2.055)/2,wall+.005,-2.055-LIFT,.149,y,height);
    f.directory(-1.735,wallEnd+.034,y+1.654,0,['1    Lecture theatres','LT2    ·    LT3    →']);
  }
  if(i===2){
    partition((east-1.35)/2,wallEnd-.026,-1.35-east,.116,y,height);
    f.directory(-3.47,wallEnd+.082,y+1.556,0,['3    South corridor','Huxley Building    →']);
    bins(f,-8.674,y,-22.731,2);
  }
}
export function serviceCore(f){
  for(let i=0;i<3;i++){
    landing(f,i);
    if(i<2)stair(f,specs[i][0],specs[i+1][0],i+1);
  }
  f.wall(east-.045,(back+front)/2,.133,back-front,B1-.25,C3);
  f.wall(west+.054,(back+front)/2,.128,back-front,B1-.25,C3);
  f.wall(mid,back+.06,west-east+.16,.148,B1-.25,C3);
  f.ceiling(east,west,front,back,C3);
  // Above the lowest level the first half is occupied by steps. Keep
  // the underside and the closed end bounded for the follow camera.
  f.flush('Blackett · rear stair and lifts');
  f.world.blackettLift=liftBank(f,LIFT,SHAFTS,'Blackett','Huxley','Prince Consort Road',
    '#303235',['2','3'],{bottom:{level:'1',y:B1,name:'LT2 & LT3'}});
}

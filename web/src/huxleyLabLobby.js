// The two sets of doors to the left of reception lead into a short
// northbound passage. The inner lab door is on the splayed end of the
// glazed screen, facing back across the foot of the curved desk rows.
import {swingDoors} from './doors.js';
import {RIGHT,fixedDoor,localWall,notices} from './huxleyFit.js';
import {NORTH as BACK,STREET_DOOR,labU as U,labV as V} from './huxleyPlan.js';

const WHITE='#efefeb', SKIRT='#545c63', FRAME='#294456', ALLOY='#b1bbbc';
const FRONT=U(449), CENTRE=-6.27, WEST=-4.86, EAST=-8.26;
const NORTH=U(317), END=[-9.51,-11.17], RETURN=[BACK,-9.35];

function span(f,[u,v],[x,z]){
  const a=Math.atan2(v-z,x-u),w=Math.hypot(x-u,z-v);
  return {...localWall(f,(u+x)/2,(v+z)/2,a),w,a};
}

function partition(f,p,q,depth=.15) {
  const {w,box,block}=span(f,p,q),{lobby:y,lo}=f;
  box(WHITE,0,(lo+y)/2,0,w,lo-y,depth,'paint');
  box(SKIRT,0,y+.062,0,w,.124,depth+.026,'steel');
  block(0,0,w,depth,y-.24,lo);
}

// The office fronts on the Queen's Gate side have blinds behind the
// glass. Across the passage, the same joints leave a view into 219.
function screen(f,points,blinds=false) {
  const {lobby:y,lo,low}=f,h=lo-y;
  for(let j=1;j<points.length;j++){
    const {box,block,w}=span(f,points[j-1],points[j]);
    box('#95bdc5',0,y+h/2,0,w,h,.018,'glass');
    for(const [dy,sy] of [[.061,.122],[h-.048,.096]]){
      box(FRAME,0,y+dy,0,w+.009,sy,.089,'steel');
      box(ALLOY,0,y+dy,0,w,.024,.094,'steel');
    }
    if(blinds){
      box('#657681',0,y+h/2,-.138,w+.15,h,.055,'paint');
      box('#d0d3ca',0,y+.499,-.057,w+.052,.993,.068,'paint');
      for(let k=0;k<16;k++){
        box(k%2?'#bdc6c7':'#bac1c2',0,y+1.031+.106*k,-.082,w+.049,.083,.022,'paint');
      }
    }else{
      // Double rows of manifestations mark the full-height panes.
      const n=low?5:8;
      for(const dy of [.918,1.481])for(let k=0;k<n;k++)
        box('#d5ddd9',w*((k+.5)/n-.5),y+dy,0,.041,.041,.022,'gloss');
    }
    block(0,0,w,.09,y-.23,lo);
  }
  for(const [i,[x,z]] of points.entries()){
    const jamb=i===0||i===points.length-1;
    f.round(jamb?FRAME:ALLOY,x,y+h/2,z,jamb?.045:.021,h,'steel');
  }
}

function doors(f,p,q,w,front,back,name) {
  const {box,block,sign,loc,a,w:length}=span(f,p,q);
  const {lobby:y,lo,at,world,group}=f,h=2.231;
  const [u,v]=loc(0,0),[x,z]=at(u,v),[tx,tz]=at(...loc(1,0));
  for(const d of [-1,1]){
    box(FRAME,d*(w/2+.049),y+h/2,0,.098,h,.206,'steel');
    box(ALLOY,d*(w/2+.015),y+h/2,0,.023,h,.217,'steel');
    block(d*(w/2+.049),0,.098,.206,y-.22,y+h);
  }
  box(WHITE,0,(lo+y+h)/2,0,length,lo-y-h,.156,'paint');
  box(FRAME,0,y+h+.048,0,w+.196,.096,.211,'steel');
  box(ALLOY,0,y+.004,0,w,.008,.189,'steel');
  block(0,0,length,.209,y+h,lo);
  sign(front,0,y+2.573,.103,Math.min(2.183,length-.06),.294);
  f.sign(back,u-.103*Math.sin(a),y+2.573,v-.103*Math.cos(a),
    Math.min(1.834,length-.06),.253,a+Math.PI);
  swingDoors(world,group,{centre:[x,z],axis:[tx-x,tz-z],sill:y,width:w,height:h,
    name:'Huxley · '+name,frame:FRAME,bothWays:true});
}

function vestibule(f){
  const {lobby:y,box,sign,shade}=f;
  const w=1.7,left=CENTRE+w/2,right=CENTRE-w/2;
  partition(f,[FRONT,STREET_DOOR],[FRONT,left]);
  partition(f,[FRONT,right],[FRONT,V(179)]);
  partition(f,[BACK,STREET_DOOR],[BACK,left]);
  partition(f,[BACK,right],RETURN);
  for(const v of [WEST,EAST,RETURN[1]])partition(f,[BACK,v],[FRONT,v]);
  // The carpet meets the reception oak under the outer door sill.
  f.floor(BACK,FRONT,-12.96,STREET_DOOR,y,'#505968','carpet');
  for(const x of [FRONT,BACK]){
    const outer=x===FRONT;
    doors(f,[x,left+.1],[x,right-.1],w,outer?'Computing   ·   Teaching labs':'Department of Computing',
      outer?'Reception':'Queen’s Gate',outer?'Teaching labs entrance':'Computing lobby');
    shade(x,y,CENTRE,1.011,2.174,.23);
  }
  // The access readers are visual details. Like the other simulator
  // doorways, the paired leaves swing away on approach from either side.
  for(const x of [FRONT,BACK]){
    const v=-5.109;
    box('#858f92',x+.084,y+1.166,v,.038,.292,.175,'steel');
    box('#242f34',x+.118,y+1.166,v,.054,.207,.119,'gloss');
    box('#69ceb0',x+.148,y+1.241,v,.008,.011,.083,'lamp');
    box('#d5deda',x+.147,y+1.153,v,.009,.051,.075,'paint');
  }
  sign('College ID',FRONT+.099,y+1.486,-5.117,.353,.119,RIGHT);
  fixedDoor(f,FRONT+.073,y,-4.091,RIGHT,'','#c8aa84',.945);
  notices(f,-7.053,y+1.597,EAST+.078,0,'Lab information',1.397,.949,2);
}

// Three printed timetables in the case beside the angled door. The
// coloured bands suggest sessions without publishing a dated schedule.
function timetables(f) {
  const {box,sign}=localWall(f,BACK-.074,-8.246,-RIGHT);
  const y=f.lobby+1.559;
  box(ALLOY,0,y,.026,1.372,.986,.062,'steel');
  box('#214d62',0,y,.063,1.321,.936,.023,'cloth');
  sign('Teaching timetables',0,y+.346,.082,1.253,.149);
  for(const [i,room] of ['219','202','206'].entries()) {
    const t=(i-1)*.408;
    box('#eceee9',t,y-.062,.083,.367,.608,.015,'paint');
    sign(room,t,y+.179,.105,.319,.071);
    for(let k=0;k<=5;k++)
      box('#a9b9bc',t+(k-2.5)*.063,y-.104,.093,.003,.424,.004);
    for(let k=0;k<=8;k++)
      box('#a9b9bc',t,y-.104+(k-4)*.053,.093,.315,.003,.004);
    for(let k=0;k<5;k++){
      const row=(i*3+k*k+2*k)%7;
      box(['#6b9aac','#ae8792','#95a78d'][(k+i)%3],t+(k-2)*.063,
        y-.104+(row-3)*.053,.096,.058,.099,.005);
    }
    box('#e5dba0',t,y+.223,.101,.016,.016,.014,'steel');
  }
  box('#82abb9',0,y,.136,1.323,.937,.01,'glass');
}

function officeFronts(f){
  const {lobby:y,lo,round,shade}=f;
  const arc=[];
  for(let i=0;i<=5;i++){
    const a=RIGHT*i/5;
    arc.push([BACK-2.07*Math.sin(a),-6.97+2.11*Math.cos(a)]);
  }
  screen(f,arc,true);
  span(f,arc[2],arc[3]).sign('219   →',0,y+1.564,.034,.56,.189);
  partition(f,[-10.43,-6.97],[-10.91,-6.97]);
  // Opposed doors flank the circular column in the curved recess.
  for(const [x,d] of [[-10.91,-1],[-14.982,1]]){
    partition(f,[x,-6.97],[x,-5.678]);
    fixedDoor(f,x+d*.074,y,-6.328,d*RIGHT,'','#c49e76',1.004);
  }
  const point=t=>[-10.91-4.072*t,-5.678+1.4*t*(1-t)];
  for(let i=0;i<8;i++)partition(f,point(i/8),point((i+1)/8));
  const x=-12.99,z=-6.798;
  round(WHITE,x,(y+lo)/2,z,.437,lo-y,'paint');
  round(SKIRT,x,y+.063,z,.449,.126,'steel');
  f.world.addCollider(Array.from({length:12},(_,i)=>f.at(x+.45*Math.cos(i*Math.PI/6),
    z+.45*Math.sin(i*Math.PI/6))),y-.24,lo);
  shade(x,y,z,1.956,1.931,.42);
  screen(f,[[-14.982,-6.97],[-16.09,-6.97],[NORTH,-6.97]],true);
  partition(f,[NORTH,V(126)],[NORTH,V(134)]);
  f.sign('↑    225',NORTH+.091,y+2.373,-7.925,1.117,.217,RIGHT);
}

export function labLobby(f){
  vestibule(f);
  officeFronts(f);
  timetables(f);
  notices(f,FRONT-.077,f.lobby+1.574,-11.497,-RIGHT,'Computing support',2.109,1.195,3);
  // Tangent to the north partition at the first panel. Solve the radius
  // from the splayed doorway so the last post lands on its outside jamb.
  const start=V(134),du=END[0]-NORTH,dv=start-END[1];
  const r=(du*du+dv*dv)/(2*dv),sweep=Math.atan2(du,r-dv);
  const points=Array.from({length:10},(_,i)=>{
    const a=sweep*i/9;
    return [NORTH+r*Math.sin(a),start-r*(1-Math.cos(a))];
  });
  screen(f,points);
  const {w,box,block}=span(f,END,RETURN);
  const opening=1.783,trim=(w-opening)/2;
  for(const d of [-1,1]){
    box(WHITE,d*(w-trim)/2,(f.lo+f.lobby)/2,0,trim,f.lo-f.lobby,.128,'paint');
    block(d*(w-trim)/2,0,trim,.128,f.lobby-.23,f.lo);
  }
  doors(f,END,RETURN,opening,'219    Computing lab','Reception','219 entrance');
}

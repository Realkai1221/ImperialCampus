// Rear teaching labs and project room on Level 2. U and V register the
// south and east ordinates of the same plan used for the main lab.
import * as THREE from 'three';
import {RIGHT,localWall,panelDoor,notices} from './huxleyFit.js';
import {projection,projector} from './huxleySeating.js';
import {computerRow,taskChair,workstation} from './huxleyDesks.js';

const PI=Math.PI,FRAME='#aeb6b9',WALL='#efefeb',BASE='#545c63';
const EDGE='#18395d',ASH='#e8be88',TOP=.742,DEPTH=.74,RADIUS=DEPTH+.018;

// Narrow panel joints and two heights of alternating safety dots. A pair
// of flat disks reads from both sides without a row of solid cylinders.
const markings=[0,Math.PI].map(a=>new THREE.CircleGeometry(.0185,8).rotateY(a));
export function glassPartition(f,x,z,a,width) {
  const {lobby:y,lo}=f,{block,box,loc}=localWall(f,x,z,a);
  const head=lo-.124,bottom=y+.133,h=head-bottom-.056;
  block(0,0,width,.119,y-.24,lo);
  if(width<.28){
    box(WALL,0,(lo+y)/2,0,width,lo-y,.137,'paint');
    return;
  }
  box(WALL,0,(head+lo)/2,0,width,lo-head,.139,'paint');
  box(FRAME,0,head-.034,0,width,.068,.129,'steel');
  box(BASE,0,y+.049,0,width,.098,.104,'steel');
  box(FRAME,0,y+.114,0,width,.039,.102,'steel');
  box('#8494ac',0,bottom+h/2,0,width-.023,h,.012,'glass');
  const n=Math.ceil(width/1.485),bay=(width-.058)/n;
  for(let i=0;i<=n;i++){
    const t=(i-n/2)*bay;
    const end=i===0||i===n;
    box('#59656d',t,bottom+h/2,0,end?.058:.011,h,end?.064:.016);
    box(FRAME,t,bottom+h/2,0,end?.046:.007,h,end?.112:.019,'steel');
    if(i===n)break;
    const count=Math.max(2,2*Math.floor(bay/.248));
    for(let j=0;j<count;j++)for(const height of [.938,1.496]){
      const tx=t+bay*(j+.5)/count,ink=j%2?'#243576':'#fcfcf8';
      if(f.low)box(ink,tx,y+height,0,.035,.035,.018,'whiteboard');
      else for(const k of [0,1]){
        const [x,z]=loc(tx,k?-.007:.007);
        f.put(markings[k],ink,{x,y:y+height,z,ry:a},'whiteboard');
      }
    }
  }
}

function portal(f,x,z,a,w,title,reverse='Exit') {
  const {lobby:y,lo}=f,{box,block}=localWall(f,x,z,a);
  const head=y+2.29;
  box(WALL,0,(lo+head)/2,0,w+.17,lo-head,.143,'paint');
  block(0,0,w+.17,.143,head,lo);
  panelDoor(f,{x,y,z,a,w,title,pair:w>1.1,colour:'#164476'});
  f.sign(reverse,x-.121*Math.sin(a),y+2.45,z-.121*Math.cos(a),.682,.195,
    a+PI,reverse==='Exit'?'#24594b':EDGE);
}

function partitions(f,U,V) {
  const {lobby:y,lo,wall,box}=f,z=V(447);
  const north=U(159),south=U(428);
  for(const [a,b] of [[U(149),north-.755],[north+.755,south-.825],[south+.825,U(491)]]){
    glassPartition(f,(a+b)/2,z,0,b-a);
  }
  portal(f,north,z,0,1.34,'202');
  portal(f,south,z,0,1.48,'206');

  // The cross-wall has a folding section. Leave a pass door on the
  // line of the aisle, clear of both projecting ends of the benches.
  const split=U(289),end=V(521),door=V(456);
  const cross=(u,left,right)=>wall(u,(left+right)/2,.143,left-right,y,lo,WALL);
  cross(split,z,door+.565);
  cross(split,door-.565,end);
  portal(f,split,door,-RIGHT,.96,'206','202');
  const width=door-.565-end;
  for(let i=1;i<6;i++)box('#afb3b3',split,(y+lo)/2,end+i*width/6,.149,lo-y,.019,'steel');
  for(const h of [y+.049,lo-.049])box(BASE,split,h,end+width/2,.155,.098,width,'steel');

  const rear=U(491),access=V(438);
  cross(rear,V(429),access+.728);
  cross(rear,access-.728,end);
  portal(f,rear,access,-RIGHT,1.286,'210');
  for(const [a,b] of [[U(49),split-.08],[split+.08,rear-.08]]){
    // Trunking runs behind the end computers and connects the cable trays.
    box('#c9ccca',(a+b)/2,y+.834,end+.126,b-a,.136,.095,'paint');
    box('#747c81',(a+b)/2,y+.797,end+.176,b-a,.013,.009);
  }
  for(const [u,v,w] of [[U(48),V(491),3.064],[split,V(490),2.929]]){
    projection(f,u+.085,y+1.594,v,RIGHT,w,1.57,true);
    projector(f,u+3.057,lo,v,-RIGHT);
  }
}

// Anchor the paired tops by the end facing the aisle. In 210 a half
// circle finishes the shared top and takes a seventh workstation.
function bench(f,x,z,a,n,pitch,seed,rounded=false) {
  const {lobby:y}=f,{loc,box,block}=localWall(f,x,z,a);
  const length=n*pitch;
  for(const side of [-1,1]){
    const [u,v]=loc(side*(RADIUS-DEPTH/2),-length/2);
    computerRow(f,{u,v,y,a:a+side*RIGHT,n,pitch,depth:DEPTH,seed:seed+(side>0?n:0)});
  }
  box(EDGE,0,y+.685,-length/2,.045,.105,length,'paint');
  if(!rounded)return;
  const count=f.low?9:21,r=RADIUS;
  const rim=new THREE.CylinderGeometry(r,r,.043,count,1,false,-RIGHT,PI);
  const top=new THREE.CircleGeometry(r,count,PI,PI).rotateX(-RIGHT);
  f.put(rim,EDGE,{x,y:y+TOP-.0225,z,ry:a},'paint');
  f.put(top,ASH,{x,y:y+TOP,z,ry:a},'timber');
  for(const side of [-1,1]){
    const [u,v]=loc(side*.423,.376);
    f.round(FRAME,u,y+.349,v,.037,.698,'steel');
    f.round(BASE,u,y+.019,v,.046,.038);
  }
  block(0,.217,1.423,.434,y-.24,y+1.234);
  block(0,.593,.943,.326,y-.24,y+1.234);
  const [u,v]=loc(0,r/2),[cx,cz]=loc(0,r+.198);
  workstation(f,u,y+TOP,v,a,seed+2*n,r);
  taskChair(f,cx,y,cz,a,seed+2*n);
  f.shade(u,y,v,1.93,1.72,.38);
}

function projects(f,U,V) {
  const {lobby:y,box,block,shade}=f;
  const side=U(537),pitch=1.015;
  bench(f,side,V(364)-.203-3*pitch,PI,3,pitch,2100,true);
  bench(f,side,V(521)+.203+3*pitch,0,3,pitch,2110,true);
  const rear=U(581)-.581,z=V(443);
  bench(f,rear-.406-3*pitch,z,-RIGHT,3,pitch,2120,true);
  // Return of the centre peninsula. Two computers leave the eastern
  // end free for a shared printer and a paper tray.
  const west=z+RADIUS,east=V(503),mid=(west+east)/2,width=west-east;
  box(EDGE,rear,y+TOP-.023,mid,.801,.042,width,'paint');
  box(ASH,rear,y+TOP-.005,mid,.802,.01,width,'timber');
  block(rear,mid,.802,width,y-.24,y+1.234);
  shade(rear,y,mid,1.438,width+.572,.41);
  for(const v of [west-.087,V(456),V(472),east+.087])for(const d of [-.296,.296]){
    f.round(FRAME,rear+d,y+.349,v,.035,.698,'steel');
  }
  for(const [i,v] of [V(465),V(479)].entries()){
    workstation(f,rear,y+TOP,v,-RIGHT,2130+i);
    taskChair(f,rear-.591,y,v,-RIGHT,2130+i);
  }
  const printer=V(496);
  box('#b9bfbd',rear,y+.918,printer,.515,.352,.679,'paint');
  box('#31404b',rear-.186,y+1.017,printer,.169,.103,.551);
  box('#f1f0ea',rear-.209,y+.977,printer,.166,.015,.293);
  box('#465562',rear,y+1.114,printer,.483,.046,.647);
  box('#d4d7d2',rear+.047,y+1.164,printer,.35,.056,.582);
  projection(f,U(510)+.087,y+1.572,V(395),RIGHT,2.87,1.29);
  notices(f,U(491)+.084,y+1.533,V(477),RIGHT,'Project lab',1.984,1.119,4);
}

export function computingEast(f,{U,V}) {
  partitions(f,U,V);
  const end=V(521)+.231,pitch=.95;
  const rows=[[104,3],[146,4],[187,5],[228,5],[268,5],[317,5],[361,5],[405,5],[448,4]];
  for(const [i,[row,n]] of rows.entries()){
    bench(f,U(row),end+n*pitch,0,n,pitch,2000+i*10);
  }
  computerRow(f,{u:U(491)-.513,v:end+3*pitch,y:f.lobby,a:-RIGHT,n:6,pitch,depth:DEPTH,seed:2090});
  projects(f,U,V);
}

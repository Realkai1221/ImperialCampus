// Teaching lab workstations. All the furniture goes into the room's existing
// finishes batch. Only the active pixels of the monitors use the screen atlas.
import * as THREE from 'three';
import {CYL} from './geom.js';
import {localWall,RIGHT} from './huxleyFit.js';
import {pcDisplay} from './huxleyScreens.js';

const LIP='#b59b7a',FRAME='#9a9da1',INK='#292b31',TOP=.742;
const flat=new THREE.PlaneGeometry().rotateX(-RIGHT),label=new THREE.PlaneGeometry();
const mice=[6,4].map(n=>new THREE.SphereGeometry(1,n,2,0,Math.PI*2,0,RIGHT));
const wheel=new THREE.SphereGeometry(1,6,2).rotateZ(RIGHT);
const tilt=new THREE.BoxGeometry(.072,.149,.019).rotateX(-.668);
const post=CYL(.027,.036,.346,5,true);

// Split the laminate or upholstery from the edge and underside without
// stacking two solids. A bevel gives the cushion its slightly rolled edge.
function panel(w,h,d,r,steps,bevel=0,mitre=0){
  const front=[],back=[],face=[],shell=[];
  for(let corner=0;corner<4;corner++)for(let j=0;j<=steps;j++){
    const a=(corner+j/(steps||1))*RIGHT;
    const x=(corner===0||corner===3?1:-1)*(w/2-r)+r*Math.cos(a);
    const y=(corner<2?1:-1)*(h/2-r)+r*Math.sin(a);
    const u=x*(1+2*y*mitre/w);
    front.push([u*(1-2*bevel/w),y*(1-2*bevel/h),0]);
    back.push([u,y,-d]);
  }
  for(let i=0;i<front.length;i++){
    const j=(i+1)%front.length;
    shell.push(...front[i],...back[i],...back[j],...front[i],...back[j],...front[j]);
    if(i>0&&j){
      face.push(...front[0],...front[i],...front[j]);
      shell.push(...back[0],...back[j],...back[i]);
    }
  }
  return [face,shell].map(p=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    return g;
  });
}

function chairParts(low){
  const seat=panel(.466,.443,.077,low?0:.076,low?0:2,.014);
  const back=panel(.438,.391,.066,low?0:.139,low?0:3,.017);
  for(const g of seat)g.rotateX(-RIGHT);
  for(const g of back)g.rotateX(-.132).rotateY(Math.PI);
  const spoke=CYL(.021,.033,low?.268:.247,low?3:4,true).rotateX(low?1.91:1.78);
  return {seat,back,spoke};
}

const padded=chairParts(false),simple=chairParts(true);
function chair(f,x,y,z,a,seed){
  const parts=f.low?simple:padded;
  const {loc,box}=localWall(f,x,z,a);
  const cloth=seed%3?'#354fa3':'#2f4796';
  const [u,v]=loc(0,.189);
  for(const i of [0,1]){
    f.put(parts.seat[i],i?'#233372':cloth,{x,y:y+.487,z,ry:a},'cloth');
    f.put(parts.back[i],i?INK:cloth,{x:u,y:y+.767,z:v,ry:a},i?'paint':'cloth');
  }
  box(INK,0,y+.526,.216,.076,.306,.053);
  f.put(post,INK,{x,y:y+.252,z});
  for(let i=0;i<5;i++){
    const b=i*Math.PI*.4;
    const [sx,sz]=loc(.121*Math.sin(b),.121*Math.cos(b));
    f.put(parts.spoke,INK,{x:sx,y:y+(f.low?.0644:.071),z:sz,ry:a+b});
    if(f.low)continue;
    const [cx,cz]=loc(.24*Math.sin(b),.24*Math.cos(b));
    f.put(wheel,'#171c21',{x:cx,y:y+.032,z:cz,ry:a+b,sx:.039,sy:.032,sz:.032});
  }
}

// The semicircular ends in the project space use the same loose equipment.
// The chair takes floor height and the monitor takes the finished desk height.
export function taskChair(f,u,y,v,a=0,seed=0){
  chair(f,u,y,v,a,seed);
  localWall(f,u,v,a).block(0,0,.566,.558,y-.24,y+.984);
  f.shade(u,y,v,.943,.963,.47);
}

export function workstation(f,cx,y,cz,a=0,seed=0,depth=.79){
  const {box,loc}=localWall(f,cx,cz,a);
  const v=-depth*.226,keyboard=depth*.224;
  const mx=.277+.019*Math.cos(seed*5),mz=keyboard+.028*Math.sin(seed*3.31);
  box('#36393e',0,y+.009,v-.031,.234,.018,.186);
  box('#373b40',0,y+.173,v-.074,.072,.31,.036);
  const [postX,postZ]=loc(0,v-.03);
  f.put(tilt,'#434549',{x:postX,y:y+.073,z:postZ,ry:a},'paint');
  box(INK,0,y+.331,v,.522,.314,.042,'paint');
  const [x,z]=loc(0,v+.023);
  pcDisplay(f,x,y+.336,z,a,seed);
  box(INK,-.024,y+.011,keyboard,.421,.022,.145);
  const [u,w]=loc(mx,mz);
  f.put(mice[f.low?1:0],INK,{x:u,y,z:w,sx:.034,sy:.037,sz:.057,ry:a},'paint');
  const strip=(col,t,h,d,sx,sz,rotation=0)=>{
    const [x,z]=loc(t,d);
    f.put(flat,col,{x,y:y+h,z,sx,sz,ry:a+rotation});
  };
  if(f.low){
    for(let i=-1;i<=1;i++)strip('#4a5159',-.024,.024,keyboard+i*.039,.394,.029);
    return;
  }
  box('#35383d',0,y+.319,v-.039,.304,.159,.044);
  const [lx,lz]=loc(.232,v+.023),[bx,bz]=loc(0,v-.063);
  f.put(label,'#94bdb9',{x:lx,y:y+.184,z:lz,sx:.01,sy:.004,ry:a});
  f.put(label,'#99a2a7',{x:bx,y:y+.363,z:bz,sx:.048,sy:.013,ry:a+Math.PI});
  for(const t of [.27,.281]){
    const [x,z]=loc(-.088,v-.063);
    f.put(label,'#161c24',{x,y:y+t,z,sx:.097,sy:.006,ry:a+Math.PI});
  }
  for(let i=-2;i<=2;i++)strip('#4a5159',-.073,.024,keyboard+i*.024,.301,.017);
  for(let i=-7;i<=7;i++)strip('#282d34',-.073+.019*i,.0245,keyboard,.0025,.116);
  strip('#63666e',-.075,.025,keyboard+.048,.107,.016);
  strip('#414750',.141,.024,keyboard,.071,.111);
  strip('#686e71',mx,.037,mz-.006,.009,.022);
  // The rectangular inventory label sits on the worktop behind the keyboard.
  strip('#595d64',-.245,.002,-.035,.079,.054);
  strip('#d0d0cc',-.254,.0025,-.041,.042,.016);
  strip('#dddcd4',-.261,.0025,-.02,.027,.007);
  // Leads lie on the worktop and disappear beneath the stand.
  const cord=(x0,z0,x1,z1)=>strip('#252931',(x0+x1)/2,.002,(z0+z1)/2,.005,
    Math.hypot(x1-x0,z1-z0),Math.atan2(x1-x0,z1-z0));
  cord(-.082,keyboard-.067,-.124,.02);
  cord(-.124,.02,-.125,-.048);
  cord(-.125,-.048,-.06,v);
  cord(mx,mz-.05,mx-.012,-.056);
  cord(mx-.012,-.056,mx-.066,v+.012);
  cord(mx-.066,v+.012,.102,v-.064);
  const returnX=.141+.047*Math.sin(seed);
  cord(.06,v,returnX,v-.096);
  cord(returnX,v-.096,returnX-.036,-depth/2);
  const [a0,b0]=loc(returnX-.036,-depth/2);
  f.box('#34353b',a0,y-.053,b0,.006,.112,.006,'paint',{ry:a});
}

// The desktop centres trace the incircle of a regular polygon. Each top
// spans exactly pitch on its centreline, narrowing by 2*v*tan(curve/2)
// towards the inside of a bend. The two neighbouring mitres then coincide.
export function computerRow(f,{u,v,y,a=0,n,pitch=1.14,depth=.79,seed=0,curve=0}){
  if(!n)return;
  const {low}=f,row=localWall(f,u,v,a);
  const mitre=Math.tan(curve/2),radius=curve?pitch/(2*mitre):0;
  const closed=Math.abs(n*Math.abs(curve)-2*Math.PI)<1e-6;
  const [top,edge]=panel(pitch-.004,depth,.044,low?0:.045,low?0:2,0,mitre);
  top.rotateX(-RIGHT);edge.rotateX(-RIGHT);
  if(!curve){
    row.block(0,0,pitch*n,depth,y-.24,y+1.234);
    row.block(0,depth/2+.25,pitch*(n-1)+.618,.516,y-.24,y+.984);
  }
  for(let i=0;i<n;i++){
    const k=i-(n-1)/2,t=k*curve,angle=a-t,id=seed+i;
    const [x,z]=row.loc(curve?radius*Math.sin(t):pitch*k,radius*(1-Math.cos(t)));
    const station=localWall(f,x,z,angle);
    const slab={x,y:y+TOP,z,ry:angle};
    f.put(top,'#e5c698',slab,'timber');
    f.put(edge,LIP,slab,'paint');
    // Follow the mitres on a bend so there is no wedge of walkable floor
    // between adjacent tops. Straight runs need just two blocks in total.
    if(curve)f.world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,d])=>
      f.at(...station.loc(s*(pitch-d*depth*mitre)/2,d*depth/2))),y-.24,y+1.234);
    // Shared cantilever frames sit directly beneath the desk joints.
    for(const side of i||closed?[1]:[-1,1]){
      const end=!closed&&(side<0||i===n-1);
      const [sx,sz]=station.loc(side*(pitch/2-(end?.055:0)),0);
      const {box}=localWall(f,sx,sz,angle-side*curve/2);
      box(FRAME,0,y+.36,-depth*.22,.064,.677,.106,'steel');
      box('#59636c',0,y+.021,0,.069,.042,depth*.817,'steel');
    }
    // A small form factor PC hangs under the worktop beside the cable tray.
    const pc=pitch/2-.163-.196*Math.max(0,-mitre);
    const mini=id>=2090&&id<2096;
    if(mini){
      station.box('#3d4042',.254,y+TOP+.004,-.152,.149,.008,.148);
      station.box('#b6babd',.254,y+TOP+.023,-.152,.196,.036,.196,'steel');
      station.box('#e9fff2',.327,y+TOP+.022,-.053,.004,.004,.002,'lamp');
    }else station.box('#282e34',pc,y+.503,-.02,.12,.393,.352);
    if(!low){
      station.box('#4e5964',0,y+.651,-depth*.321,pitch+.642*depth*mitre-.015,.099,.078);
      const [px,pz]=station.loc(pc,.158);
      if(!mini)for(const [h,width,height,col]of [[.625,.092,.014,'#14181e'],[.552,.07,.032,'#a4b4be'],[.368,.085,.077,'#191e24']]){
        f.put(label,col,{x:px,y:y+h,z:pz,sx:width,sy:height,ry:angle});
      }
    }
    workstation(f,x,y+TOP,z,angle+.036*Math.sin(1.148*id),id,depth);
    const shift=.041*Math.sin(1.76*id),pull=depth/2+.161+.059*Math.cos(2.48*id);
    const [cx,cz]=station.loc(shift,pull);
    chair(f,cx,y,cz,angle+.213*Math.sin(id*2.027),id);
    if(curve)station.block(shift,pull,.566,.558,y-.24,y+.984);
    const [px,pz]=station.loc(0,pull*.6);
    f.shade(px,y,pz,1.42,1.67,.45);
  }
}

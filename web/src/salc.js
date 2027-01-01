// Seminar and Learning Centre. The double-height route is in the raised
// central roof over the library. The side stair reaches a partial office
// mezzanine, rather than a sixth reading floor or a full Sherfield floor.
import {mezzanine,atrium} from './studyPlan.js';
import {deck,lid} from './studyFloors.js';
import {board,display,lectern,meeting} from './seminar.js';
import {blythMusic} from './blyth.js';

const pi=Math.PI,half=pi/2,metal='#868d91',oak='#ba9265',cream='#ebeae2',blue='#234672';
const red='#833445',sage='#65837a',ink='#212a32';
const turn=.136,foot=6.421,stair=-33.476,width=1.436;
const high='SALC · Mezzanine';

function handrail(f,u,v,x,z,b){
  const {beam,block,box}=f,mx=(u+x)/2,mz=(v+z)/2,w=Math.abs(u-x),d=Math.abs(v-z);
  if(w+d<.031)return;
  const n=Math.ceil((w+d)/1.34);
  for(let k=0;k<=n;k++){
    const p=u+(x-u)*k/n,q=v+(z-v)*k/n;
    box(metal,p,b+.492,q,.047,1.068,.048,'steel');
    box(ink,p,b+.034,q,.086,.078,.081,'steel');
  }
  beam(oak,[u,b+1.055,v],[x,b+1.055,z],.046,'timber');
  box('#9fbbbf',mx,b+.517,mz,w||.021,.871,d||.021,'glass');
  block(mx,mz,w||.081,d||.081,b-.149,b+1.096);
}

function stairs(f){
  const {y,levels,box,floor,surface,beam,block}=f,top=levels[6];
  const n=22,go=(foot-turn)/n,rise=(top-y)/n;
  for(let i=0;i<n;i++){
    const x=foot-i*go,b=y+(i+1)*rise;
    floor(x-go,x,stair-width/2,stair+width/2,b,'#a99e8f','stone',.203);
    box(ink,x-.03,b+.003,stair,.042,.007,width-.031);
    box(cream,x-.002,b-.039,stair,.005,.049,width-.067);
    block(x-go*.5,stair,go,width,b-.235,b-.19);
  }
  surface(turn,foot,stair-width/2,stair+width/2,u=>Math.min(top,
    y+rise*(1+Math.floor((foot-u)/go))),'SALC · Mezzanine stair');
  const len=Math.hypot(foot-turn,top-y),angle=-Math.atan2(top-y,foot-turn);
  const mid=(y+top)/2;
  box(cream,(foot+turn)/2,mid-.239,stair,len,.179,width-.071,'paint',{rz:angle});
  for(const s of [-1,1]){
    const z=stair+s*(width/2-.041);
    box('#4c5358',(foot+turn)/2,mid-.069,z,len,.207,.068,'steel',{rz:angle});
    for(let j=0;j<6;j++){
      const u=turn+(foot-turn)*j/5;
      f.round(metal,u,top+.486-(top-y)*j/5,z,.026,1.114);
    }
    for(const b of [.441,.687,1.041])beam(b>1?oak:metal,[turn,top+b,z],[foot,y+b,z],b>1?.041:.021);
    // Wall the sides of the run against cutting across a tread.
    block((foot+turn)/2,z,foot-turn,.081,y-.103,top+1.026);
  }
  box('#5e6060',turn-.038,mid-.067,stair,.074,top-y,width);
  block(turn,stair,.079,width,y-.163,top-.191);
  f.sign('SALC   ·   Mezzanine',turn+.072,y+1.441,stair,1.37,.184,half);
}

function doorLine(f,l,r,v,lead,n,side,glazed=false){
  const left=lead-.766,right=lead+.766;
  for(const [a,b]of [[l,left],[right,r]]){
    if(glazed&&b-a>2.8){
      f.glaze((a+b)/2,v,side,b-a);
    }else f.partition((a+b)/2,v,b-a,.121);
  }
  f.door(lead,v,side,1.532,'SALC   '+n,oak);
  const pos=lead<(l+r)/2?lead+1.131:lead-1.131;
  f.sign(String(n),pos,f.y+1.591,v+Math.cos(side)*.093,.361,.397,side,blue);
}

function west(f){
  const {partition,y,desk}=f;
  const edges=[1.936,8.402,14.813,21.48];
  // Three 36-place seminar rooms, then the pair of small rooms reached
  // through the return at the far end. Preserve the outer aisle in each.
  for(const x of edges.slice(0,-1))partition(x,-41.808,.137,12.883);
  for(let i=0;i<3;i++){
    const l=edges[i],r=edges[i+1],u=(l+r)/2,code=5+i;
    doorLine(f,l,r,-35.376,l+1.062,code,0);
    f.label(l+.067,r-.073,-48.17,-35.441,'SALC '+code);
    f.floor(l+.071,r-.071,-48.14,-35.443,y+.002,i===1?'#696670':'#667077','carpet',.008);
    display(f,u,-48.117,0,2.69,true);
    lectern(f,u+1.762,-46.738,0,'SALC   '+code);
    board(f,r-.172,-42.317,-half,3.787,true);
    for(let j=0;j<6;j++){
      desk(u+.306,-45.419+j*1.51,0,6,{pitch:.764,ink:i===1?red:blue,wood:true,seed:302+31*i+j});
    }
    f.box(cream,u,y+3.124,-42.917,.471,.194,.369);
    f.box(ink,u,y+3.102,-43.106,.148,.118,.066);
    f.round(metal,u,y+3.315,-42.917,.033,.204);
  }
  partition(-.374,-35.376,4.624,.129);
  partition(-.374,-41.898,4.624,.129);
  for(const [i,z]of [-45.071,-38.635].entries()){
    const num=i+8;
    f.door(-2.682,z+1.883,-half,1.394,'SALC   '+num);
    const a=i?-41.898:-48.241,b=i?-35.376:-41.898;
    partition(-2.682,(a+z+1.186)/2,.121,z+1.186-a);
    partition(-2.682,(b+z+2.58)/2,.121,b-z-2.58);
    f.label(-2.611,1.868,a+.067,b-.067,'SALC '+num);
    display(f,-.318,a+.141,0,1.981);
    for(let j=0;j<3;j++)desk(.024,z-1.31+j*1.36,0,num===8&&j===2?4:5,
      {ink:i?blue:sage,pitch:.654,seed:795+7*j,wood:true});
  }
}
function east(f){
  const {y,partition,desk}=f;
  const edges=[-4.5,-.22,3.921,9.172,14.412,21.48];
  for(const x of edges.slice(1,-1))partition(x,-27.53,.131,7.984);
  partition(8.49,-23.539,25.98,.145);
  for(let i=0;i<5;i++){
    const num=[3,4,1,2,10][i],l=edges[i],r=edges[i+1],x=(l+r)/2;
    const entrance=i===1?l+1.013:r-1.12;
    doorLine(f,l,r,-31.522,entrance,num,pi,i===2||i===3);
    f.label(l+.05,r-.05,-31.478,-23.602,'SALC '+num);
    f.floor(l+.076,r-.076,-31.449,-23.606,y+.002,i<2?'#777778':'#706d67','carpet',.008);
    display(f,x,-23.712,pi,i===4?2.782:1.864,i===4);
    if(i<2){
      meeting(f,x,-27.435,half,14,i===1?blue:sage,1.144);
    }else if(i===4){
      for(let j=0;j<5;j++)desk(x-.445,-25.087-j*1.192,pi,j===4?7:8,{ink:blue,pitch:.656,seed:612+j});
    }else{
      for(let j=0;j<3;j++)desk(x-.377,-25.416-j*1.766,pi,6,{ink:i===2?red:blue,wood:true,pitch:.609,seed:777+j});
      board(f,l+.131,-27.51,half,2.317);
    }
  }
}

export function salc(f){
  const {y,box,sign}=f;
  f.label(-4.399,21.434,-35.338,-31.518,'SALC · Atrium');
  f.floor(-4.454,21.449,-35.338,-31.556,y+.004,'#c1a377','oak',.011);
  west(f);east(f);stairs(f);
  sign('Seminar and Learning Centre',20.77,y+2.641,-33.369,3.616,.313,half,blue);
  sign('SALC',20.727,y+2.626,-33.369,2.174,.289,-half,blue);
  for(const v of [-34.76,-31.954])box(metal,20.768,y+3.016,v,.024,.529,.036,'steel');
  for(let j=0;j<4;j++){
    const x=8.438+j*2.336;
    for(const dx of [-.329,.329])f.round(metal,x+dx,y+4.316,-33.398,.012,3.351);
    box('#f4f0e5',x,y+2.666,-33.398,1.352,.117,.367);
    box('#fff3d9',x,y+2.601,-33.398,1.309,.02,.313,'lamp');
  }
  blythMusic(f);
}

export function upperLanding(f){
  const {y,h,box,sign,partition}=f;
  const [a,b,c,d]=mezzanine,[u,x,v,z]=atrium;
  deck(f,[mezzanine],[atrium],'#777873','carpet',y,high);
  lid(f,[mezzanine]);
  for(const e of [a,b])partition(e,(c+d)/2,.151,d-c);
  for(const e of [c,d])partition((a+b)/2,e,b-a,.157);
  const ledge=[u,turn,stair-width/2,stair+width/2];
  deck(f,[ledge],[],'#8b8984','stone',y,high);
  for(const p of [v,z])handrail(f,u,p,x,p,y);
  handrail(f,x,v,x,z,y);
  for(const s of [-1,1]){
    const t=stair+s*width/2;
    handrail(f,u,t,turn,t,y);
    handrail(f,u,t,u,s>0?z:v,y);
  }
  // The directory identifies this partial mezzanine, but there is no
  // public measured drawing for the offices beyond the landing.
  partition((a+b)/2,-29.057,b-a,.158,y,h,'#ecebe5');
  for(let j=0;j<5;j++){
    const x=a+2.16+4.95*j;
    f.door(x,-29.193,pi,1.2,'Office',oak,false);
    if(j<4)box('#93abb1',x+1.69,y+1.532,-29.161,1.87,1.327,.041,'gloss');
  }
  sign('SALC   ·   Mezzanine',-3.95,y+1.696,-33.481,2.483,.304,half);
  f.sofa(8.131,-29.647,pi,3,sage);
  f.sofa(12.033,-29.647,pi,3,'#774747');
  f.label(a,b,c,d,high);
}

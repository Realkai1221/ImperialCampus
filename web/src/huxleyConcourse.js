// Huxley 386, the third floor concourse. A short inclined strip beside
// the stair reaches the rounded seats by the light well. Behind the stair
// the path bends left to the double doors for the lift landing and 340.
import * as THREE from 'three';
import {UPPER,TOP,TURN,UPPER_TURN,ramp} from './huxleyPlan.js';
import {RIGHT,localWall,panelDoor,notices,fixedDoor,bins,sideTable} from './huxleyFit.js';

const WHITE='#efede7',NAVY='#162c56',BLACK='#222a30',CHROME='#b9bdbd';
const PI=Math.PI;

function seating(f) {
  const {Y,put,round,box,shade,block,beam}=f;
  const y=Y+UPPER;
  // Round-ended islands with separate curved upholstered backs.
  function capsule(u,z,w,d,height,base,colour,edge='both'){
    const radius=d/2;
    const a=edge==='both'||edge==='left'?radius:.019;
    const b=edge==='both'||edge==='right'?radius:.019;
    const arc=new THREE.Shape();
    arc.moveTo(-w/2+a,-radius);arc.lineTo(w/2-b,-radius);
    if(b===radius)arc.absarc(w/2-b,0,b,-PI*.5,PI*.5,false);
    else arc.lineTo(w/2-b,radius);
    arc.lineTo(-w/2+a,radius);
    if(a===radius)arc.absarc(-w/2+a,0,a,PI*.5,PI*1.5,false);
    else arc.lineTo(-w/2+a,-radius);
    arc.closePath();
    const geo=new THREE.ExtrudeGeometry(arc,{depth:height-.039,bevelEnabled:true,bevelThickness:.0195,
      bevelSize:.018,bevelSegments:f.low?1:3,curveSegments:f.low?4:9});
    put(geo,colour,{x:u,y:y+base+.019,z,rx:-PI*.5},'cloth');
  }
  for(const [u,z] of [[-3.171,-26.116],[-3.183,-22.083]]) {
    const s=z< -24?-1:1;
    capsule(u,z,3.041,1.104,.254,.099,'#719899');
    for(const i of [-1,1]){
      capsule(u+1.196*i,z,.667,1.119,.264,.133,'#93babc',i<0?'left':'right');
      capsule(u+.428*i,z,.849,1.122,.268,.135,i<0?'#95bfc0':'#94bdbd','inner');
      capsule(u+.426*i,z+.127*s,.846,.274,.451,.417,'#89b3b6','inner');
      // The chrome legs sit on each side of the joint, as separate units.
      for(const j of [-1,1])for(const offset of [.8,.906]){
        round(CHROME,u+i*offset,y+.067,z+.47*j,.018,.128,'steel');
        round(BLACK,u+i*offset,y+.011,z+.47*j,.025,.018);
      }
    }
    for(const i of [-1,0,1])for(const j of [-1,1]){
      round(CHROME,u+i*1.202,y+.088,z+.328*j,.031,.164,'steel');
      round('#323638',u+i*1.202,y+.014,z+.328*j,.044,.024);
    }
    shade(u,y,z,3.582,2.017);
    block(u,z,2.754,1.136,y-.351,y+1.432);
    for(const t of [-1,1])block(u+t*1.426,z,.239,.751,y-.25,y+1.32);
  }
  function coffee(u,z,w,d){
    for(const i of [-1,1]){
      const x=u+i*(w/2-.069);
      for(const j of [-1,1])round(CHROME,x,y+.211,z+j*(d/2-.085),.014,.373,'steel');
      beam(CHROME,[x,y+.031,z-d/2+.089],[x,y+.031,z+d/2-.089],.014);
    }
    box('#f6f7ee',u,y+.42,z,w,.044,d,'gloss');
    shade(u,y,z,w+.432,d+.483,.33);
    block(u,z,w,d,y-.237,y+1.002);
  }
  coffee(-3.876,-24.246,.773,1.851);
  coffee(-2.738,-23.711,1.502,.781);
}

function lightwell(f){
  const {Y,hi,box,block,sign}=f;
  const y=Y+UPPER,start=-31.91,end=-18.287,span=end-start,n=9;
  const x=-5.149,mid=(start+end)/2;
  block(x,mid,.196,span,y-.35,hi);
  box('#e6e4db',x,y+.277,mid,.234,.553,span,'paint');
  box('#a3a69d',x+.043,y+.574,mid,.311,.054,span,'steel');
  box('#e7e5df',x,(y+2.747+hi)*.5,mid,.252,hi-y-2.747,span,'paint');
  box('#828b8f',x,hi-.239,mid,.147,.147,span,'steel');
  for(let j=0;j<=n;j++){
    const v=start+span*j/n;
    box('#66777e',x,y+1.678,v,.142,2.231,.081,'steel');
    box('#c2c7bf',x+.071,y+1.643,v,.041,2.241,.075,'steel');
    if(j===n)continue;
    const z=v+.5*span/n;
    box('#94bccb',x,y+1.62,z,.014,2.067,span/n-.067,'glass');
    box('#b5b7b2',x,y+2.227,z,.152,.064,span/n,'steel');
    box('#deded2',x+.088,y+2.61,z,.162,.097,span/n-.04);
    const drop=j%4===2?.78:.219;
    box('#c7c6ba',x+.098,y+2.602-drop/2,z,.051,drop,span/n-.072,'cloth');
    box('#8f918c',x+.101,y+2.597-drop,z,.081,.028,span/n-.067);
    if(j===2||j===5)box('#dfdfda',x+.168,y+1.424,z,.063,1.684,.159);
  }
  sign('386',x+.147,y+1.348,start+.216,.317,.164,RIGHT);
  // Put the cills in the real courtyard void. The shell at its far end
  // is offset from the site grid by just under 20 cm across the elevation.
  f.floor(-30.83,-5.31,-33.019,-16.79,Y+.048,'#90928c','stone',.136);
  for(const h of [y+.691,y+3.768]){
    for(let j=0;j<10;j++){
      const z=-31.938+j*1.538;
      const u=-30.405+.012*(z+17.1);
      box('#737877',u+.116,h,z,.383,.093,1.548,'steel');
      box('#e3ddd0',u+.069,h-.109,z,.246,.151,1.548,'paint');
      box('#a0a3a0',u+.029,h+1.112,z-.767,.154,2.248,.063,'steel');
    }
  }
  for(let i=0;i<17;i++){
    const v=start+.411+i*.817;
    box('#dadad2',x+.138,y+.255,v,.058,.365,.788,'paint');
    box('#a7aaa8',x+.151,y+.449,v,.07,.025,.774,'steel');
    if(!f.low)for(let j=-4;j<=4;j++)box('#959a9c',x+.168,y+.253,v+j*.081,.013,.299,.012);
  }
}

function rampRail(f,v,start,end) {
  const {box,Y,beam,block}=f;
  const h=u=>ramp(u,Y);
  const count=Math.ceil((end-start)/1.262);
  for(let i=0;i<=count;i++){
    const x=start+(end-start)*i/count;
    box(BLACK,x,h(x)+.531,v,.053,1.062,.056,'steel');
    box('#535a5c',x,h(x)+.034,v,.088,.067,.091,'steel');
  }
  for(const dy of [.637,.959]){
    beam(CHROME,[start,h(start)+dy,v],[end,h(end)+dy,v],.027);
    for(const x of [start,end])beam(CHROME,[x,h(x)+dy,v-.094],[x,h(x)+dy,v+.094],.024);
  }
  block((start+end)/2,v,end-start+.078,.072,Y-.27,Y+1.637);
}

function plateau(f) {
  const {floor,ceiling,hi,Y,wall,box,block,sign}=f,y=Y+UPPER;
  const left=UPPER_TURN,right=TOP,start=-2.11,end=2.46;
  // The ramp is alongside the stairs, so neither surface runs under the
  // adjacent walking line. The clear strip continues behind the balusters.
  floor(-5.146,start,left,right,y);
  const span=end-start, angle=-Math.atan2(UPPER,span);
  box('#cfa67c',(start+end)/2,Y+UPPER/2-.072,(left+right)/2,Math.hypot(span,UPPER),.144,right-left,'oak',{rz:angle});
  for(const u of [start,end])box('#b0a998',u,ramp(u,Y)+.004,(left+right)/2,.059,.008,right-left,'steel');
  floor(-5.146,2.46,right,-18.305,y);
  ceiling(-5.146,2.46,left,-18.305,hi);
  rampRail(f,right-.093,start,end);
  rampRail(f,left+.143,start,end);
  wall(-1.484,left-.079,7.331,.156,Y,hi);
  wall(6.508,-27.451,1.231,.157,Y,hi);
  box('#465057',-1.474,Y+.169,left+.021,7.27,.338,.043);
  wall(6.998,-28.013,.155,.65,Y,hi);
  // Partial return at the fork into the teaching corridors.
  wall(6.182,-33.396,.129,3.089,Y,hi);
  wall(6.529,-31.819,.844,.159,Y,hi);
  floor(2.46,6.899,-35,TOP,Y);
  ceiling(2.46,6.899,-35,TOP,hi);
  for(const u of [2.74,5.591])box('#626464',u,hi-.264,-31.694,.023,.527,.023,'steel');
  sign('308    311   →',4.151,hi-.641,-31.704,3.248,.367);
  sign('←   340    341      ·      386',4.166,hi-.317,-31.704,3.253,.296);
  sign('Walkway    ←',4.152,hi-.537,-31.762,3.257,.397,PI);
  block(4.169,-31.737,3.248,.149,hi-.83,hi);
  // Wayfinding at the landing above No. 180.
  for(const t of [-31.338,-28.925])box('#4c5055',.056,hi-.235,t,.018,.471,.018);
  sign('↑   Sherfield Walkway',.032,hi-.432,-30.149,3.026,.286,-RIGHT);
  sign('←   308    311           Queen’s Gate   →',.032,hi-.713,-30.149,3.026,.291,-RIGHT);
  sign('←   340   341   ·   Lifts',.078,hi-.432,-30.149,3.027,.286,RIGHT);
  sign('386    Third floor concourse    ↑',.078,hi-.713,-30.149,3.027,.291,RIGHT);
  block(.055,-30.149,.073,3.04,hi-.883,hi);
  bins(f,-4.199,y,-31.516,4);
  sign('Huxley Building    ·    3',-.792,y+1.667,left+.063,3.463,.449,0,'#f3f2ee','#243950');
  lightwell(f);
  seating(f);
}


function liftLanding(f) {
  const {floor,ceiling,hi,Y,wall,box,block,sign}=f,y=Y+UPPER;
  const edge=-18.305,pivot=1.098,w=1.663;
  // Two timber leaves separate the social space from the main lifts.
  for(const [a,b]of [[-5.149,pivot-w/2],[pivot+w/2,2.506]])wall((a+b)/2,edge,b-a,.159,y,hi);
  box(WHITE,pivot,(hi+y+2.262)/2,edge,w,hi-y-2.262,.165,'paint');
  panelDoor(f,{x:pivot,z:edge,y,a:PI,w,title:'Lifts     ·     340    341',colour:'#b18361'});
  sign('386     ·     Walkway',pivot,y+2.445,edge+.127,2.148,.264);
  notices(f,-2.781,y+1.632,edge-.091,PI,'Department of Computing',2.416,1.196,2);
  fixedDoor(f,-.838,y,edge-.09,PI,'','#a28160');
  wall(2.542,-18.564,.158,4.582,y,hi);
  wall(4.189,-20.669,3.472,.18,y-.387,hi);
  floor(-.74,2.462,edge,-12.752,y);
  floor(2.46,3.765,-16.277,-12.752,y);
  ceiling(-.74,2.462,edge,-12.752,hi);
  ceiling(2.465,3.762,-16.271,-12.752,hi);
  box(WHITE,3.094,(hi+y)/2,-16.277,1.123,hi-y,.137,'paint');
  block(3.094,-16.277,1.127,.13,y-.33,hi);
  wall(-1.994,-12.793,2.705,.193,y,hi);
  wall(-3.185,-10.298,.193,5.122,y,hi);
  floor(-3.159,1.762,-12.758,-7.718,y);
  floor(1.761,5.253,-12.756,-8.617,y);
  ceiling(-3.159,1.762,-12.757,-7.717,hi);
  ceiling(1.762,5.271,-12.757,-8.617,hi);
  wall(-.741,-7.674,5.116,.171,y,hi);
  wall(1.767,-8.071,.17,.968,y,hi);
  wall(3.557,-8.652,3.812,.16,y,hi);
  wall(5.299,-10.144,.158,3.374,y,hi);
  fixedDoor(f,-2.147,y,-7.763,PI,'','#b88d62');
  fixedDoor(f,3.696,y,-8.74,PI,'344A','#af8761');
  sign('3',2.427,y+1.645,-17.227,.721,1.017,-RIGHT,'#edece5','#1a3761');
  sign('←   340   ·   341',.69,y+2.389,-7.812,1.907,.247,PI);
  sign('387',-3.066,y+1.57,-11.07,.349,.189,RIGHT);
  notices(f,-3.076,y+1.692,-9.222,RIGHT,'Computing',1.839,1.112,2);
  sideTable(f,-2.521,y,-9.181,.61,1.557);
  floor(5.249,18.208,-15.935,-11.819,y);
  floor(3.763,5.25,-15.935,-12.747,y);
  ceiling(6.24,18.21,-15.936,-11.815,hi);
  ceiling(5.253,6.24,-14.064,-11.815,hi);
  ceiling(3.763,5.254,-14.064,-12.754,hi);
  ceiling(3.763,6.24,-15.935,-14.065,hi+.753,false);
  for(const u of [3.771,6.238])box(WHITE,u,hi+.374,-15.001,.079,.76,1.909);
  box(WHITE,5.002,hi+.374,-14.068,2.513,.757,.074);
  f.lamp(5.088,hi+.753,-14.985);
  wall(11.776,-11.743,13.005,.158,y,hi);
  wall(18.277,-12.927,.158,2.297,y,hi);
  for(const x of [6.614,10.712,14.811])notices(f,x,y+1.614,-11.84,PI,'Mathematics',2.215,1.144,Math.floor(x));
  for(const x of [8.654,12.726])box('#d2cfbf',x,y+.567,-11.99,1.321,.879,.213,'paint');
  fixedDoor(f,16.951,y,-11.834,PI,'','#b08964');
  bins(f,5.655,y,-12.263,2);
  for(const x of [8.035,13.56]){
    for(const v of [-15.181,-12.82])box(CHROME,x,hi-.113,v,.017,.226,.017,'steel');
    sign('340      ·      341    ↑',x,y+2.592,-14.001,2.741,.306,-RIGHT);
    sign('Lifts    ↑       ·       Walkway',x+.042,y+2.592,-14.001,2.741,.306,RIGHT);
    block(x,-14.001,.127,2.748,y+2.387,hi);
  }
  for(const [a,b,z]of [[-3.16,1.673,-7.786],[1.93,5.158,-8.772],[5.37,18.209,-11.837]]){
    box('#3b4248',(a+b)/2,y+.057,z,b-a,.117,.048,'steel');
  }
}

export function concourse(f) {
  plateau(f);
  liftLanding(f);
  f.flush('386 · third floor concourse');
}

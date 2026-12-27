// 213 faces south from the main lobby. Enter across the high rear aisle
// and descend to the teaching wall. The two outer aisles and the central
// stair share the same profile. Room 212 wraps behind the stair on the east.
import * as THREE from 'three';
import {CLORE,MATHS,SOUTH,theatreFloor} from './huxleyPlan.js';
import {panelDoor,RIGHT,notices,monitor,sideTable,bins,localWall} from './huxleyFit.js';
import {chairs,lectern,projection,projector,speakers} from './huxleySeating.js';
const WHITE='#f2f1ee',STEEL='#979b9b',BLACK='#252e35',NAVY='#183e69',FLOOR='#525656';
const {west,east,front,back,run,rows,drop}=CLORE;
const middle=(west+east)*.5;

// One pair with portholes flanked by single doors. The last doorway at
// the foot of the stairs is the turn to the student computing room.
function entry(f){
  const {lobby:y,lo,wall,box,block,sign}=f;
  const x=SOUTH+.094;
  let end=west;
  for(const [z,w,t]of [[-9.463,.998,''],[middle,1.63,'213   Clore Lecture Theatre'],[-17.564,.987,''],[-19.982,1.215,'212   Maths Common Room']]){
    const a=z+w/2;
    wall(x,(a+end)/2,.182,end-a,y,lo);
    box('#454a4e',x-.096,y+.063,(a+end)/2,.038,.127,end-a,'steel');
    box(WHITE,x,y+(lo-y+2.236)*.5,z,.182,lo-y-2.236,w,'paint');
    block(x,z,.18,w,y+2.22,lo);
    panelDoor(f,{x,z,y,a:-RIGHT,title:t,w,pair:w>1.341,round:w>1.34});
    end=z-w/2;
  }
  wall(x,(end-20.774)/2,.182,end+20.774,y,lo);
  for(const [i,z]of [-11.46,-16.098].entries()) {
    notices(f,SOUTH,y+1.654,z,-RIGHT,i?'Department of Computing':'Department of Mathematics',1.721,1.176,3+i);
    sideTable(f,5.552,y,z,.542,1.675);
    for(const [j,col]of ['#375777','#a4c8c9','#b87540','#39587c'].entries()){
      box(col,5.49,y+.751,z+(j-1.5)*.378,.282,.034,.223);
    }
  }
  sign('Clore Lecture Theatre',SOUTH-.024,y+1.64,-8.46,1.037,.188,-RIGHT);
  sign('213',SOUTH-.027,y+1.395,-8.46,.427,.261,-RIGHT);
  sign('↑    Queen’s Gate',6.13,y+2.492,middle,1.957,.268,RIGHT,'#215847');
  box('#365451',x,y+2.192,middle,.337,.058,1.743);
}

function tiers(f,y) {
  const {box,floor,block,shade,hall}=f;
  const seats=chairs(f,'Clore · seats','#233a65','clore');
  const pitch=.48,gap=1.25;
  const length=run*.5;
  floor(CLORE.u,back,east,west,y,FLOOR,'carpet');
  for(let row=0;row<rows;row++) {
    const u=back+row*run, deck=y-(row+1)*drop;
    for(const j of [0,1]) {
      const x=u+j*length,h=deck+(1-j)*drop/2;
      floor(x,x+length,east,west,h,FLOOR,'carpet',.158);
      box('#dddaca',x+length-.031,h+.003,middle,.05,.006,west-east,'paint');
      box('#232931',x+length-.011,h-.04,middle,.018,.069,west-east,'steel');
    }
    for(const side of [-1,1]){
      const offset=row===0?(side<0?2:3):0;
      const count=10-offset,w=count*pitch;
      const z=middle+side*(gap*.5+pitch*offset+w*.5);
      // Per-row bases sit 114 mm above the lower stair tread.
      floor(u,u+run,z-w/2,z+w/2,deck+.121,'#3d4142','carpet',.121);
      const level=deck+.121;
      box('#f0eeea',u+.817,level+.731,z,.298,.042,w-.013,'gloss');
      box('#a4a49e',u+.816,level+.701,z,.288,.031,w-.029,'steel');
      box('#202532',u+.817,level+.659,z,.109,.078,w-.031,'paint');
      for(let j=0;j<=count;j++){
        const a=z+(j-count/2)*pitch;
        if(j<count)seats.seat(u+.347,level,a+pitch*.5,RIGHT);
        if(j%3===0||j===count){
          const b=j===0?a+.044:j===count?a-.048:a;
          box(BLACK,u+.811,level+.351,b,.051,.699,.037,'steel');
          if(!f.low)box(BLACK,u+.842,level+.091,b,.177,.115,.042,'steel');
        }
        if(j&&j<count&&!f.low)box('#aaa8a4',u+.813,level+.753,a,.284,.003,.008,'steel');
      }
      block(u+.481,z,.939,w,deck-.185,level+1.334);
      if(!f.low)shade(u+.43,level,z,.953,w+.071,.61);
    }
  }
  const end=back+rows*run;
  const stage=theatreFloor(front,y);
  floor(end,front,east,west,stage,'#4a5055','carpet');
  box('#d9d8cd',end+.026,stage+.004,middle,.047,.007,west-east,'paint');
  const bank=seats.finish();
  // Clore is enclosed on all four sides. Skip the seating outside this
  // wing, but keep it on the other side of the lobby doors as they open.
  f.world.nearbyDoors.push(({x,z,y})=>{
    const [u,v]=f.local(x,z);
    bank.visible=y<5.6&&u> -4.4&&u<26.4&&v> -27.7&&v< -2.6;
  });
}

function stageWall(f,level){
  const {box,wall,sign,lo}=f;
  // Two splayed acoustic panels at the narrow presentation end.
  const z0=middle,along=2.934;
  wall(front+.107,z0,.214,west-east,level,lo,WHITE);
  for(const side of [-1,1]){
    const a=side*.316,z=side<0?east+.458:west-.458;
    const splay=localWall(f,front-1.365,z,a+Math.PI*(side>0?1:0));
    splay.box('#e5e2d8',0,(level+lo)*.5,0,along,lo-level,.131,'paint');
    splay.block(0,0,along,.132,level-.322,lo);
    splay.box('#484849',0,level+.082,.079,along,.154,.058,'steel');
    speakers(f,front-.04,level+3.082,z0+side*4.34,-RIGHT);
    projection(f,front-.027,level+1.676,z0+side*3.75,-RIGHT,2.592,1.704);
  }
  const screen=localWall(f,front-.03,z0,-RIGHT);
  screen.box('#343b40',0,level+2.63,.122,4.72,3.241,.105,'paint');
  screen.box('#f5f3ee',0,level+2.654,.181,4.595,3.046,.02,'whiteboard');
  screen.box('#f3f2eb',0,level+4.267,.211,4.927,.169,.191,'steel');
  screen.box('#1f272e',0,level+1.055,.191,4.793,.069,.081,'steel');
  for(const x of [-2.594,2.594])screen.box('#8f9698',x,level+1.599,.102,.083,3.198,.102,'steel');
  box('#6a7371',front-.126,level+.369,z0,.207,.576,5.321,'steel');
  for(let i=0;i<14;i++)box('#babcba',front-.228,level+.133+.033*i,z0,.046,.014,5.271,'steel');
  lectern(f,front-1.841,level,z0-2.735,-RIGHT);
  const stool=chairs(f,'Clore · lecturer’s chair','#284361','loose');
  stool.seat(front-.853,level,z0-2.819,-RIGHT);
  stool.finish();
  f.block(front-.853,z0-2.819,.53,.521,level-.36,level+1.122);
  f.shade(front-.853,level,z0-2.819,.937,.881);
  sign('IMPERIAL',front-2.269,level+.571,z0-2.743,1.088,.229,-RIGHT,'#535d67');
  projector(f,13.337,lo,middle,RIGHT);
}

function clore(f){
  const {lobby:y,lo,box,block,wall,ceiling}=f;
  const level=theatreFloor(front,y);
  entry(f);
  wall((front+CLORE.u)/2,west+.092,front-CLORE.u,.183,level,lo);
  wall((front+7.954)/2,east-.091,front-7.954,.182,level,lo);
  wall(7.026,-19.287,1.897,.151,y,lo);
  wall(7.878,-19.746,.156,.999,y,lo);
  // White perimeter, deep grey kickboards and vertical acoustic joints.
  for(const side of [-1,1]){
    const z=side>0?west-.026:east+.026;
    for(let i=0;i<=rows;i++){
      const u=back+run*i,h=i===rows?level:y-i*drop;
      const length=i===rows?front-u:run;
      box('#454749',u+length*.5,h+.044,z,length,.192,.046,'steel');
      if(i%2===0)box('#dfdeda',u,(lo+h)*.5,z,.023,lo-h,.027,'paint');
    }
    for(let i=0;i<5;i++){
      const x=9.967+i*2.842;
      box('#d8d8d2',x,lo-.43,z,1.191,.184,.079,'gloss');
      box('#fffbea',x,lo-.436,z-.046*side,1.144,.107,.034,'lamp');
    }
  }
  ceiling(CLORE.u,front,east,west,lo);
  block((front+CLORE.u)/2,middle,front-CLORE.u,west-east,lo,lo+.151);
  for(const z of [-9.212,-18.186])for(let k=0;k<3;k++){
    const x=10.873+5.092*k;
    box('#ababaa',x,lo-.018,z,1.136,.038,.491);
    for(let j=0;j<7;j++)box('#63686a',x,lo-.039,z+(j-3)*.053,1.079,.018,.03,'steel');
  }
  tiers(f,y);
  stageWall(f,level);
  f.flush('213 · Clore Lecture Theatre');
}


function maths(f) {
  const {lobby:y,lo,box,block,wall,ceiling,floor,shade,sign,low}=f;
  const {east:e,west:w,end}=MATHS,u0=5.962;
  floor(u0,end,e,w,y,'#485d70','carpet');
  floor(u0,7.944,w,-19.311,y,'#485d70','carpet');
  ceiling(u0,end,e,w,lo);
  ceiling(u0,7.94,w,-19.308,lo,false);
  // The shared wall is the side of the stair and the room at its foot.
  box('#565f68',6.074,y+.058,-23.77,.038,.119,5.932);
  wall((u0+end)*.5,e-.083,end-u0,.166,y,lo,WHITE);
  wall(end+.084,(e+w)*.5,.167,w-e,y,lo,WHITE);
  block((u0+end)/2,(e+w)/2,end-u0,w-e,lo,lo+.151);
  for(const z of [e+.036,w-.017]){
    const a=z< -23?u0:7.946;
    box('#303e42',(a+end)*.5,y+.068,z,end-a,.136,.063);
  }
  // A shallow pigeonhole unit beside the entrance. Leave enough free
  // floor to turn past the near corner of the first desk.
  const rack=localWall(f,u0+.03,-23.166,RIGHT);
  rack.box('#a87e54',0,y+1.11,.026,2.45,1.632,.143,'timber');
  rack.box('#503d2b',0,y+1.11,.098,2.382,1.57,.03,'timber');
  for(let i=0;i<9;i++)rack.box('#b68c61',(i-4)*.3,y+1.119,.218,.018,1.609,.285,'timber');
  for(let j=0;j<11;j++){
    rack.box('#d2a67a',0,y+.32+j*.158,.221,2.43,.018,.285,'timber');
    if(!low&&j%3)for(let k=0;k<3;k++)
      rack.box('#e4e0d3',((k*3+j)%8-3.5)*.3,y+.344+j*.158,.258,.239,.036,.262,'paint');
  }
  rack.block(0,.168,2.451,.382,y-.246,lo);
  rack.sign('Student post',0,y+2.127,.034,1.582,.238);
  sign('212   ·   Maths Common Room',6.123,y+2.476,-19.851,1.454,.216,RIGHT);
  const seating=chairs(f,'212 · desk chairs','#24557b','loose');
  for(const [side,begin,n]of [[1,9.064,7],[-1,9.336,7]]) {
    const z=(side>0?e:w)+side*.483;
    const length=n*1.156,mid=begin+length*.5;
    sideTable(f,mid,y,z,length,.893);
    for(let i=0;i<n;i++){
      const x=begin+(i+.5)*1.156;
      if(i)box('#bdb2a0',x-.574,y+.732,z,.014,.012,.877);
      if(i%2===1)box('#8a9195',x-.568,y+.34,z,.06,.677,.65,'steel');
      if(i%5!==3){
        monitor(f,x,y+.731,z-side*.182,side>0?0:Math.PI);
        box(BLACK,x+.387,y+.192,z,.192,.384,.455,'gloss');
        box('#77838a',x+.387,y+.295,z+side*.231,.128,.028,.017);
      }
      const seatZ=z+side*(.849+.074*Math.sin(61*i));
      seating.seat(x,y,seatZ,(side>0?Math.PI:0)+Math.sin(6.7*i)*.14);
      shade(x,y,seatZ,.921,.911,.46);
      block(x,seatZ,.579,.546,y-.271,y+1.129);
    }
    if(side<0)projection(f,12.853,y+1.861,w,Math.PI,3.623,1.061);
  }
  // Small, full-height windows on the east wall of 212.
  for(const x of [9.94,12.78,15.6]){
    box('#889ca7',x,y+1.488,e+.017,2.406,1.987,.044,'gloss');
    box('#a8bec8',x,y+1.468,e+.064,2.299,1.826,.037,'whiteboard');
    for(let j=-1;j<=1;j++)box(WHITE,x+1.155*j,y+1.487,e+.09,.082,1.973,.097);
    for(const h of [.527,1.904,2.434])box(WHITE,x,y+h,e+.096,2.351,.081,.085);
    for(let j=0;j<7;j++)box('#d2d2c5',x,y+2.397-.06*j,e+.142,2.348,.037,.028);
    box('#e2e1ce',x,y+.507,e+.137,2.503,.073,.264);
  }
  notices(f,end-.04,y+1.622,-23.511,-RIGHT,'Mathematics',2.048,1.133);
  bins(f,6.521,y,e+.403,3);
  seating.finish();
  f.flush('212 · Maths Common Room');
}

export function teachingLobby(f){
  clore(f);
  maths(f);
}

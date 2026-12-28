// Public routes south of Imperial College Road. Coordinates follow the
// façade in chemistry.js. Facing in, larger u is to the visitor's left.
import * as THREE from 'three';
import {openingFrame,cutRooms} from './openings.js';
import {streetKit} from './streetKit.js';
import {park} from './parking.js';
import {SURF} from './geom.js';
import {hallKit,surfaces} from './rooms.js';
import {elevation} from './reflections.js';
import {prepareChemistryHalls,buildChemistryHalls} from './chemistryHall.js';
import {liftBank} from './huxleyReception.js';
import {bins,notices,monitor,fixedDoor,sideTable,RIGHT} from './huxleyFit.js';

const saf='Sir Alexander Fleming Building',y=.111,Y=4.096,top=7.726;
const frame=openingFrame(0,58.5,.117,[
  [10.911,-1.63,36.888,34.821,-.13,7.935],
  [-6.138,30.662,14.292,34.821,-.13,3.595],
]);
const {at}=frame;
const white='#eeeae1',silver='#c5c6c1',chrome='#929c9e',dark='#303438',wood='#c38d5e',navy='#19365a';
const PI=Math.PI;

export function prepareScience(data){
  if(!data.buildings.some(b=>data.facades?.[b.fs]?.name===saf))return;
  for(let i=data.furniture.length-4;i>=0;i-=4){
    const [u,v]=frame.local(data.furniture[i+1],data.furniture[i+2]);
    if(v> -7.81&&v< -5&&u>12&&u<20)data.furniture.splice(i,4);
  }
  if(!data.flemingSeats){
    data.trees.push(...at(12.58,-6.4),14.998,3.738);
    data.flemingSeats=true;
  }
  cutRooms(data,frame);
  prepareChemistryHalls(data);
}

// Two independent lanes, each passing through outer and inner sliding
// leaves. The only lintel below the high strip is above the wind lobby.
function doors(f){
  const {box,sign,shade,round,wall,screen,block}=f;
  const grade=surfaces(f.world,frame,null);
  const v0=-4.13,v1=-1.37;
  grade.surface(10.9,36.9,v0,v1,(_,v)=>.019+(y-.019)*(v-v0)/(v1-v0));
  grade.install();
  for(let i=0;i<20;i++){
    const u=11.55+1.3*i;
    box('#819aa7',u,5.88,-1.376,1.29,3.936,.027,'glass');
    if(i>=8&&i<=11)box('#f8faf4',u,3.104,-1.472,.823,.169,.046,'paint');
    if(i>=8 && i<12)continue;
    box('#83979f',u,1.45,-1.374,1.298,2.81,.021,'glass');
    box(silver,u-.65,1.42,-1.417,.063,2.84,.122,'steel');
    for(let j=0;j<6;j++)box('#e7e5db',u+(j-2.5)*.207,1.332,-1.399,.051,.049,.035,'paint');
    box(silver,u,y+.036,-1.414,1.303,.083,.157,'steel');
    block(u,-1.375,1.304,.132,-.21,2.927);
  }
  for(const side of [-1,1]){
    const u=23.9+side*1.3;
    for(const v of [-1.417,1.829]){
      screen({u,v,y,a:PI,width:2.6,w:1.27,h:2.438,high:2.77,title:'Fleming · '+(side<0?'west':'east')+(v<0?' outer':' inner'),frame:silver});
      box('#272d30',u,y+2.526,v-.106,.196,.084,.063,'gloss');
    }
    const x=23.9+side*2.6;
    wall(x,.197,.034,3.235,y,y+2.706,'#89afb6','glass');
    for(let i=0;i<=3;i++)box(silver,x,y+1.378,-1.409+1.078*i,.091,2.766,.071,'steel');
    for(const h of [.053,1.14,2.671])box(silver,x,y+h,.191,.116,.082,3.284,'steel');
    box('#f0eee8',u,2.749,-1.537,.482,.192,.089,'paint');
    box('#41474e',u,y+.009,.224,2.589,.015,3.645,'carpet');
    f.lamp(u,2.757,.21,.115);
  }
  box('#e6e7e1',23.9,2.744,-1.536,.43,.192,.09,'paint');
  box('#ddded7',23.9,2.824,.192,5.29,.143,3.383,'paint');
  box('#464948',23.9,y+.011,2.35,5.19,.018,.973,'carpet');
  shade(23.9,y+.014,2.06,6.78,1.2,.41);
  sign('Exit   ↑',23.9,2.687,1.946,.658,.213,0,'#216156');
  for(const x of [30.654]){
    const h=.074;
    round('#747c7e',x,h+.46,-2.462,.327,.974,'steel');
    round('#282f31',x,h+.74,-2.462,.339,.224,'paint');
    box('#878f90',x,h+.915,-2.462,.679,.153,.691,'steel',{rx:.187});
    box('#353c40',x,h+.419,-2.789,.217,.257,.019,'paint');
    block(x,-2.462,.619,.641,h-.24,h+1.04);
  }
}

function foyer(f){
  const {room,box,wall,shade,block,partition,beam,sign,directory}=f;
  const z=15.786;
  room(10.947,36.853,-1.347,z,y,saf,'#c7c5bd','stone',top-y,false);
  // Leave the shafts completely open between the floors. The lift
  // cabin has its own floor, ceiling and doors while in motion.
  for(const h of [y,Y]){
    const high=h===Y;
    const fields=[[10.947,36.853,z,23.332],[14.241,36.853,23.332,31.596],[10.947,36.853,31.596,34.771]];
    for(const [l,r,a,b] of fields)room(l,r,a,b,h,high?'Fleming · First floor':saf,high?'#cbc8bf':'#c7c5bd','stone',
      high?top-Y:Y-y-.378,!high);
    if(!high)f.surface(17.59,33.143,16.839,26.316,y,'The Loud Bird');
  }
  room(-6.097,10.947,30.727,34.771,y,'Fleming · G29 corridor','#b5b3ad','stone',3.145);
  // A deep perimeter beam and coffer returns around the central well.
  for(let i=0;i<=10;i++){
    const x=10.9+i*2.6;
    box('#d9d9d1',x,top-.19,16.698,.242,.39,36.12,'paint');
    if(i<1||i===10)continue;
    for(let j=0;j<13;j++){
      const v=.019+2.74*j;
      box('#9b9e99',x,top-.374,v,.179,.058,2.071,'steel');
      box('#fffbeb',x,top-.408,v,.113,.021,1.97,'lamp');
    }
  }
  for(let j=0;j<14;j++)box('#dedfd7',23.9,top-.154,-1.327+j*2.742,25.925,.317,.256,'paint');
  for(const x of [16.104,21.302,26.508,31.707]){
    for(const v of [5.64,15.974,x<17?21.29:26.36]){
      if(x>24&&x<30&&v>12&&v<20)continue;
      wall(x,v,.533,.533,y,top,'#c4c0b6','stone');
      for(const dy of v>15?[y,Y]:[y]){
        shade(x,dy+.008,v,1.63,1.631,.52);
        box('#777771',x,dy+.07,v,.542,.133,.542,'steel');
      }
      for(let h=1.27;h<7.45;h+=1.25){
        box('#a5a297',x,h,v,.538,.015,.538,'paint');
        if(!f.low)for(const dx of [-.151,.151])f.round('#928e84',x+dx,h+.29,v-.268,.018,.016,'stone',{rx:RIGHT});
      }
    }
  }
  partition(36.775,16.706,.146,36.124,y,top-y,white);
  partition(11.027,14.714,.155,32.2,y,top-y,white);
  partition(11.028,32.784,.157,4.017,Y,top-Y,white);
  partition(23.86,34.691,25.902,.158,y,top-y,white);
  // Timber lining west of the central avenue and shopfront returns.
  for(const [x,s] of [[11.153,1],[36.636,-1]]){
    for(let i=0;i<13;i++){
      const v=-.14+2.432*i;
      box(i%3?'#d9a975':'#dbab79',x,2.06,v,.111,3.87,2.42,'oak');
      if(v<15.644)box('#d9a873',x,5.69,v,.108,3.358,2.42,'oak');
      box('#7b7e76',x+.061*s,.197,v,.044,.136,2.426,'steel');
    }
  }
  // First floor edge, interrupted where the stair arrives.
  box('#eeebe5',23.91,Y-.165,z,25.833,.324,.127,'paint');
  box('#929591',23.91,Y-.307,z-.072,25.831,.064,.052,'steel');
  for(const [l,r]of [[11.103,25.088],[28.84,36.62]]){
    const w=r-l,n=Math.ceil(w/1.32),x=(l+r)*.5;
    beam(silver,[l,Y+1.119,z],[r,Y+1.119,z],.036);
    block(x,z,w,.143,Y-.061,Y+1.17);
    for(let i=0;i<=n;i++){
      box(chrome,l+w*i/n,Y+.58,z,.043,1.065,.05,'steel');
      if(i<n)box('#97b2b7',l+w*(i+.5)/n,Y+.557,z,w/n-.023,1.006,.022,'glass');
    }
  }
  directory(36.51,10.681,1.691,-RIGHT,['Sir Alexander Fleming','Reception','Lecture theatres   ↗','Lifts   →'],1.727);
  sign('Lecture theatres    ↖',26.96,3.768,15.628,2.335,.238,PI);
  sign('Lifts    →        G29    →',22.714,3.773,15.628,2.586,.241,PI);
  doors(f);
}

function reception(f){
  const {box,block,round,shade,sign}=f;
  const x=29.773,v=3.578;
  block(32.72,v,5.91,4.214,-.15,3.096);
  box('#36393b',32.72,y+.007,v,5.936,.014,4.231,'carpet');
  for(const [u,z,w,d] of [[x,v,.168,4.209],[32.72,5.643,5.897,.18],[32.72,1.513,5.897,.18],[35.629,v,.156,4.23]]){
    box(wood,u,y+.49,z,w,.962,d,'oak');
    box('#3c4346',u,y+.067,z,w+.022,.124,d+.026,'steel');
    box('#dcb483',u,y+2.57,z,w+.024,.699,d+.026,'oak');
    box('#5d6464',u,y+2.192,z,w+.03,.069,d+.032,'steel');
    if(d>w)box('#a3b9bf',u,y+1.526,z,.021,1.203,d,'glass');
    shade(u,y+.022,z,w+.946,d+.79,.382);
  }
  box('#393e44',32.681,y+2.924,v,6.053,.081,4.36,'steel');
  box('#414342',x,y+.952,v,.847,.087,4.274,'gloss');
  box('#b78051',32.705,y+1.553,5.635,5.923,1.531,.203,'oak');
  box('#516270',32.705,y+1.531,1.509,5.87,1.283,.024,'glass');
  for(let i=0;i<5;i++)box('#333735',x-.044,y+1.545,v+(i-2)*1.015,.046,1.211,.042,'steel');
  for(let i=0;i<6;i++)box('#444546',30.038+i*1.085,y+1.545,1.505,.059,1.216,.052,'steel');
  for(const z of [2.257,4.748])monitor(f,30.087,y+.992,z,RIGHT,false);
  box('#bebcb3',31.22,y+.747,v,2.73,.116,3.758,'paint');
  for(let i=0;i<2;i++){
    const z=2.637+1.934*i;
    round(dark,31.431,y+.411,z,.268,.113,'cloth');
    round(chrome,31.431,y+.211,z,.053,.422,'steel');
    box('#222a2d',31.743,y+.703,z,.091,.534,.538,'cloth');
    f.lamp(30.956,y+2.877,z,.187);
  }
  sign('R E C E P T I O N',29.659,y+2.549,v,2.71,.433,-RIGHT,'#d2a476','#262426');
  sign('R E C E P T I O N',31.908,y+2.549,1.384,2.634,.432,PI,'#d2a476','#262426');
  sign('Visitors',29.297,1.163,3.587,.416,.152,-RIGHT,white,navy);
  box('#a8a49f',29.462,1.078,3.587,.342,.037,.454,'steel');
  notices(f,36.525,1.573,8.157,-RIGHT,'Medicine',2.182,1.297,5);
  for(let i=0;i<3;i++){
    const z=6.607+i*2.47;
    box('#3c4346',11.47,1.191,z,.496,2.156,1.816,'gloss');
    block(11.493,z,.587,1.794,-.221,2.372);
    box('#27426b',11.731,1.599,z,.05,.947,1.413,'gloss');
    sign(['Faculty of Medicine','What’s on','Life Sciences'][i],11.776,1.824,z,1.189,.163,RIGHT);
    for(let j=0;j<3;j++)box(['#879e9a','#9eb7bd','#99aabd'][j],11.772,1.429,z+.428*(j-1),.022,.384,.357,'paint');
    box('#b0aca2',11.872,1.03,z,.315,.067,1.688,'steel');
    shade(11.295,y+.008,z,1.674,2.714,.367);
  }
  bins(f,11.584,y+.018,14.151,4,0);
  notices(f,11.274,1.648,3.028,RIGHT,'Student notices',3.201,1.47,1);
}

function steps(f) {
  const {box,block,floor,shade,surface,beam}=f;
  const count=24,z=8.106,end=15.786,run=end-z,d=run/count,rise=(Y-y)/count;
  const left=25.088,right=28.84,centre=(left+right)/2,span=right-left;
  const slant=Math.atan2(Y-y,run),length=Math.hypot(run,Y-y);
  const pitch=v=>y+rise*(v-z)/d;
  for(let i=0;i<count;i++){
    const v=z+d*i,h=y+(i+1)*rise;
    floor(left,right,v,v+d+.01,h,'#b5b5ad','stone',.121);
    box('#4d5356',centre,h+.002,v+.038,span-.068,.005,.042,'steel');
    box('#81888b',centre,h-.021,v-.008,span-.038,.046,.023,'steel');
    if(!f.low)shade(centre,h-rise+.008,v-.039,span-.061,.287,.431);
  }
  // The centre rail remains solid on both approaches. A separate base
  // stops walkers slipping under a tread from the side or back.
  for(const u of [left,centre,right]){
    block(u,(z+end)*.5,.094,run+.335,y-.2,Y+1.013);
    const rail=[[z-.279,y+.993],[z,y+.993],[end,Y+.993],[end+.344,Y+.993]];
    for(let i=1;i<rail.length;i++)beam(silver,[u,rail[i-1][1],rail[i-1][0]],[u,rail[i][1],rail[i][0]],.039);
    for(let i=0;i<=count;i+=3){
      const v=z+d*i;
      beam(chrome,[u,pitch(v)-.019,v],[u,pitch(v)+.991,v],.023);
      box('#9ca3a1',u,pitch(v)+.182,v+.049,.103,.114,.097,'steel');
    }
    if(u!==centre){
      box('#a7c0c6',u,(Y+y)/2+.537,(z+end)/2,.023,.826,length-.371,'glass',{rx:-slant});
      box('#b9b9af',u,(Y+y)/2-.061,(z+end)/2,.179,.233,length,'steel',{rx:-slant});
      box(silver,u,(Y+y)/2+.241,(z+end)/2,.048,.054,length,'steel',{rx:-slant});
    } else box('#a1a098',u,(Y+y)/2-.087,(z+end)/2,.161,.294,length,'steel',{rx:-slant});
  }
  block(centre,end-.067,span,.142,y-.27,Y-.51);
  shade(centre,y+.009,z+2.17,span+1.54,8.637,.636);
  surface(left,right,z,end,(_,v)=>y+rise*Math.min(count,1+Math.floor((v-z)/d)),'Fleming · Main stair');
}

function cafe(f){
  const {box,block,sign,round,shade,beam}=f;
  const x=33.458;
  // Copper pendant cages over the dark serving hatch and oak counter.
  box('#343839',36.497,1.899,21.674,.219,3.523,10.834,'paint');
  block(34.919,21.692,3.543,10.768,-.211,3.596);
  box('#bc8754',x,.617,21.883,.523,1.029,10.329,'oak');
  box('#2b2c2b',x,1.126,21.883,.944,.086,10.344,'gloss');
  box('#45473f',x,.169,21.883,.561,.145,10.355,'steel');
  box('#2f2f2f',x,3.219,21.716,.711,.944,10.785,'paint');
  sign('THE LOUD BIRD',33.081,3.143,21.75,3.92,.491,-RIGHT,'#292a2a','#f8d48f');
  for(let i=0;i<4;i++){
    const z=18.082+i*2.47;
    box('#262726',35.799,.664,z,1.03,1.133,2.278,'steel');
    box(silver,35.799,1.232,z,1.197,.065,2.344,'steel');
    box('#2b3238',36.313,2.264,z,.082,.872,1.998,'paint');
    sign(['COFFEE','BREAKFAST','LUNCH','COLD DRINKS'][i],36.233,2.528,z,1.782,.183,-RIGHT,dark,'#e6b176');
    for(let j=0;j<6;j++)box('#bbb9aa',36.248,2.339-j*.078,z+.198,.024,.022,1.096-.136*(j%3),'paint');
    round(dark,x-.584,2.898,z,.012,1.345,'steel');
    round('#ffe4a9',x-.584,2.284,z,.108,.208,'lamp');
    if(!f.low)for(let j=0;j<12;j++){
      const c=Math.cos(j*PI/6),s=Math.sin(j*PI/6);
      beam('#bc7640',[x-.584+c*.249,2.169,z+s*.249],[x-.584+c*.078,2.573,z+s*.078],.012);
      beam('#bc7640',[x-.584+c*.249,2.169,z+s*.249],[x-.584+c*.21,2.086,z+s*.21],.012);
    }
    else round('#b5794b',x-.584,2.451,z,.193,.182,'steel');
  }
  monitor(f,33.538,1.18,21.784,RIGHT);
  for(const v of [17.707,25.818]){
    box('#34373b',x+.39,1.925,v,.066,1.53,1.829,'gloss');
    for(const d of [-1,1]){
      box('#373c42',x,1.925,v+d*.87,.847,1.53,.084,'gloss');
      box('#36393c',x,1.925+d*.733,v,.847,.069,1.829,'gloss');
    }
    box('#62747c',33.021,1.897,v,.022,1.328,1.716,'glass');
    for(let j=0;j<3;j++){
      const h=1.251+.425*j;
      box('#e9e9e8',33.26,h,v,.561,.034,1.715,'steel');
      for(let i=0;i<9;i++){
        const u=v+i*.177-.704;
        round(['#d49328','#bb4c3c','#55775c','#d7e1dd'][Math.floor(i/3+j)%4],33.224,h+.146,u,.068,.258,'gloss');
        round('#eceae3',33.224,h+.297,u,.039,.053,'paint');
      }
    }
  }
  shade(33.459,y+.023,21.813,2.461,11.34,.478);
  const seat=(u,v,k)=>{
    box(k>0?'#475560':'#c48946',u,y+.456,v,.437,.068,.443,'cloth');
    box(k>0?'#50616b':'#ce9250',u,y+.667,v+k*.23,.431,.409,.051,'cloth',{rx:k*.113});
    if(!f.low)for(const du of [-1,1])for(const dv of [-1,1])
      box(dark,u+du*.18,y+.239,v+dv*.179,.032,.446,.032,'steel');
    else round(chrome,u,y+.235,v,.056,.436,'steel');
    shade(u,y+.008,v,.848,.866,.366);
  };
  for(const x of [19.063,26.617,30.353])for(const v of [18.143,21.226,24.32]){
    sideTable(f,x,y+.007,v,1.476,.862);
    for(const d of [-1,1])for(const k of [-1,1])seat(x+d*.357,v+k*.674,k);
    block(x,v,1.396,1.816,y-.25,y+1.207);

  }
}

function rear(f) {
  const {box,sign,wall,block,partition,directory,divider}=f;
  const X=14.316,lifts=[24.817,27.532,30.247],sill=23.332,rear=31.596;
  wall(12.689,sill,3.36,.177,y,top);
  wall(12.689,rear,3.36,.177,y,top);
  for(const [i,level] of [y,Y].entries()){
    let start=sill;
    const high=(i?top:Y-.391)-level;
    for(const v of lifts){
      const end=v-.71;
      partition(X-.173,(start+end)/2,.258,end-start,level,high);
      partition(X-.174,v,.269,1.419,level+2.253,high-2.253);
      start=v+.71;
    }
    partition(X-.172,(start+rear)/2,.261,rear-start,level,high);
    for(const v of [26.16,28.89]){
      sign(i?'1':'G',X+.017,level+1.895,v,.494,.427,RIGHT,white,dark);
      box(chrome,X,level+1.18,v,.127,.524,.196,'steel');
      for(const d of [-1,1])box(d===1?'#d4a66c':'#555960',X+.079,level+1.204+d*.088,v,.026,.069,.058,'gloss');
    }
    partition(18.665,28.401,.153,4.753,level,high);
    fixedDoor(f,18.574,level,27.345,-RIGHT,'','#c5ad90');
    notices(f,18.589,level+1.498,29.413,-RIGHT,'Sir Alexander Fleming',1.792,1.163,i);
    for(const z of [25.571,28.767,31.973]){
      fixedDoor(f,36.641,level,z,-RIGHT,'','#cb925d');
    }
    for(const u of [21.43,27.29,32.839])fixedDoor(f,u,level,34.591,PI,'','#d5aa79');
  }
  directory(16.334,34.531,y+1.65,PI,['Ground floor','←    Lifts','G29    →','Exit    ↙'],1.575);
  directory(16.334,34.531,Y+1.65,PI,['First floor','←    Lifts','Lecture theatres    ↙'],1.62);
  // Teaching doors at the top of the stairs. The room interiors are
  // outside the area established by the foyer and landing photographs.
  for(let i=0;i<2;i++){
    const x=22.352+i*7.292;
    partition(x,22.37,7.281,.231,Y,top-Y);
    for(const d of [-1,1])fixedDoor(f,x+.573*d,Y,22.224,PI,'','#ba925f',1.049);
    sign('Lecture theatre',x,Y+2.541,22.228,2.317,.24,PI);
    notices(f,x-2.327,Y+1.468,22.237,PI,'Teaching',1.614,1.131,i);
  }
  for(const x of [20,30.652]){
    sideTable(f,x,Y,19.064,2.133,.733);
    for(let j=-1;j<=1;j++){
      const u=x+j*.639;
      f.round('#be8a45',u,Y+.452,18.473,.201,.064,'oak');
      f.round(chrome,u,Y+.234,18.473,.041,.436,'steel');
      f.round(chrome,u,Y+.033,18.473,.221,.067,'steel');
    }
    block(x,18.488,1.721,.411,Y-.31,Y+.61);
  }
  partition(2.439,30.797,17.077,.139,y,3.156,'#e58a49');
  partition(2.428,34.704,17.086,.139,y,3.156,'#eb954f');
  partition(-6.011,32.741,.155,3.887,y,3.156);
  for(const z of [30.879,34.618]){
    for(let i=0;i<14;i++)box('#b97345',-5.478+i*1.184,y+1.556,z,.014,3.043,.02,'paint');
    box('#b36736',2.404,y+1.121,z,16.982,.041,.025,'paint');
    box('#aeb1a8',2.404,y+2.512,z,16.982,.096,.025,'steel');
  }
  bins(f,11.683,y+.022,34.211);
  divider(9.74,32.75,y,RIGHT,3.864,1.811,'G29   ↑','#cb995c',3.152);
  for(const s of [-1,1])fixedDoor(f,-5.924,y,32.747+s*.547,RIGHT,'','#ae8860');
  sign('G29',-5.914,y+2.525,32.746,1.39,.304,RIGHT);
  // A bank of notices and a clock break up the long west wall.
  notices(f,11.239,y+1.516,18.337,RIGHT,'School of Medicine',3.211,1.263,3);
  notices(f,11.239,y+1.517,21.615,RIGHT,'Life Sciences',2.683,1.262,1);
  notices(f,24.101,y+1.496,34.581,PI,'Student opportunities',3.191,1.276,2);
  notices(f,30.115,y+1.528,34.581,PI,'Events',2.669,1.174,3);
  for(let j=0;j<7;j++){
    const x=22.21+j*.532;
    box('#a4774c',x,y+.555,34.012,.067,1.106,.065,'oak');
  }
  box('#d1a674',23.811,y+.508,33.855,3.487,.081,.481,'oak');
  box('#c6935f',23.811,y+.931,34.012,3.488,.276,.051,'oak');
  for(const u of [22.331,25.333])box('#747679',u,y+.233,33.684,.071,.471,.071,'steel');
  block(23.811,33.855,3.514,.538,y-.269,y+1.31);
  f.flush('Fleming · reception, landings and café');
  f.world.flemingLift=liftBank(f,X,lifts,'Fleming','Lecture theatres','Reception','#b8bab6',['G','1']);
  f.world.flemingLevels={G:y,1:Y};
}

function fleming(world) {
  const f=hallKit(world,frame,{
    label:saf,profile:'fleming',lobby:y,Y:Y-.224,
    views:world.quality==='high'?[elevation(at(36.86,-1.4),at(10.93,-1.4),0,7.91,26)]:null,
    glassSoffit:'vCase.z>15.67 && vCase.y<4.?3.71:7.34',
    lighting:`
      float day=(1.-smoothstep(-1.64,16.86,v))*(1.-lum);
      float floorH=q.y-(highRoom?4.096:.111);
      float wallGap=min(u-11.16,36.66-u);
      float lower=(1.-smoothstep(3.7,4.11,q.y))*smoothstep(15.,16.7,v);
      float warmWall=1.-smoothstep(.06,2.7,wallGap);
      float raking=dot(n,vec3(.04,.7,-.47));
      float beams=smoothstep(7.209,7.44,q.y);
      light=warm*(.443+.177*pool+.091*max(0.,raking)+.071*lower-.129*beams)
            +vec3(.287,.359,.455)*day*(1.13+.61*raking)+vec3(.101,.032,.006)*warmWall;
      float exterior=1.-smoothstep(-3.92,-1.49,v+vEye.z);
      float depth=smoothstep(-1.79,-1.343,v);
      light*=1.-depth*exterior*(.568-.51*lum);
      float edgeH=abs(n.y)<.42?floorH:wallGap;
      ao=.646+.354*smoothstep(.019,.93,edgeH);
      if(v< -1.36 && q.y<.14)light=vec3(.42,.415,.409)*(.99-lum*.67);
      if(n.y>.88 && vKind<.48 && v> -1.35){
        vec2 projection=eye.xz/max(.12,eye.y);
        float vista=abs(u-(v+1.392)*eye.x/max(.082,-eye.z)-23.9);
        vec2 strips=lampCell(q.xz-(highRoom?3.21:7.15)*projection-vec2(10.9,.019),vec2(2.6,2.74));
        float lamps=exp(-54.*strips.x*strips.x)*smoothstep(.23,.7,fres+.28);
        spec+=vec3(.112,.147,.185)*day*(1.-smoothstep(7.,14.,vista))*smoothstep(.18,.71,-eye.z);
        spec+=vec3(.057,.052,.048)*lamps*(1.-lower);
        spec*=1.-.79*exterior;
        diffuseColor.rgb*=.992+.373*vein;
      }`
  });
  foyer(f);reception(f);steps(f);cafe(f);rear(f);
  return f.install();
}

export function buildScience(world,data) {
  const group=new THREE.Group();
  if(data.buildings.some(b=>data.facades?.[b.fs]?.name===saf))group.add(fleming(world),...buildChemistryHalls(world),street(world));
  return group;
}

// The three forecourts have different edges. The western ramp and
// planting project past the kerb, the middle forecourt is flush and
// the eastern vehicle crossing has two stone piers either side.
function street(world){
  const f=streetKit(world,frame,'Imperial College Road · science forecourts');
  const {box,round,block,shade,grade,rect,stripe,beam,stone,sign}=f;
  rect(10.868,-7.645,36.834,-4.09,'#b3afa6',SURF.paving,.097);
  for(let j=0;j<5;j++){
    const v=-7.234+j*.082;
    stripe(10.86,v,16.628,v,.045,'#c2bbab',.109);
    stripe(19.388,v,36.712,v,.045,'#c2bbab',.109);
    const u=19.654+j*.081;
    stripe(u,-6.895,u,-4.114,.042,'#bab6a8',.111);
  }
  for(const x of [12.58,18]){
    rect(x-.829,-7.211,x+.829,-5.604,'#63533f',SURF.gravel,.103);
    shade(x,-6.4,4.213,3.672,.754,.114);
  }
  for(const x of [10.976,13.812,16.674,29.619,32.448,35.276]){
    const h=grade(x,-8.034);
    box('#8e8b80',x,h+.263,-8.034,.316,.461,.39,stone);
    box('#dbd9d2',x,h+.498,-8.034,.321,.023,.394);
    block(x,-8.034,.319,.391,h-.119,h+.502);
    shade(x,-8.034,.931,1.043,.584);
  }
  const x=15.288,v=-5.911,g=grade(x,v);
  box('#475052',x,g+.5,v,1.064,.886,.471);
  for(const side of [-1,1]){
    const u=x+side*.266,colour=side>0?'#789428':'#333941';
    box('#454d54',u,g+.98,v,.526,.231,.476);
    box(colour,u,g+.965,v-.24,.472,.174,.026);
    box('#1e2224',u,g+.972,v-.261,.336,.088,.029);
    round('#242829',u,g+.972,v-.263,.046,.085);
    sign(side>0?'Recycling':'General waste',u,g+.566,v-.271,.422,.302,PI,colour);
    box(colour,u,g+.688,v+.245,.422,.319,.024);
  }
  block(x,v,1.073,.51,g-.28,g+1.123);
  shade(x,v,1.721,1.071,.516,.11);
  for(const k of [0,1]){
    const u=8.421+k*1.067;
    box('#989c9a',u,1.538,-1.336,1.056,2.755,.031);
    box('#575f62',u-.482,1.19,-1.374,.024,.342,.053);
    for(let j=0;j<6;j++)box('#747b7e',u,.38+j*.034,-1.357,.801,.015,.021);
  }
  for(const u of [10.94,16.101,21.301,26.501,31.707,36.902])shade(u,-3.64,1.74,1.47,.603,.163);

  // The planted strip separates the crossing from the cycle stands.
  const centre=-56.36;
  for(const k of [-1,1]){
    const u=centre+k*.577;
    box('#aba694',u,.281,-9.405,.114,.687,5.213,stone);
    box('#d2cabb',u,.611,-9.405,.133,.071,5.224,stone);
    box('#b5ad97',centre,.284,-9.407+k*2.561,1.177,.674,.119,stone);
  }
  box('#55483a',centre,.532,-9.405,1.094,.056,5.099);
  for(let j=0;j<4;j++){
    const z=-11.282+j*1.327;
    round('#6a5d47',centre,1.111,z,.034,1.221);
    for(const d of [-1,1]){
      beam('#6b5e4a',[centre,1.216,z],[centre+d*.203,1.796,z+d*.318],.016);
      round(j%2?'#9c5566':'#dbcfad',centre+d*.203,1.796,z+d*.318,.071,.114);
    }
  }
  block(centre,-9.403,1.265,5.226,-.238,.639);
  shade(centre,-9.405,2.337,6.289,.541);
  // Central stainless rails separate the two paths below the stairs.
  for(let i=0;i<4;i++){
    const z=-11.796+i*1.606,h=grade(-59.36,z);
    round(chrome,-59.36,h+.559,z,.036,1.031);
    round('#6b706e',-59.36,h+.113,z,.063,.144);
  }
  for(const h of [.589,1.017])beam(chrome,[-59.36,h,-11.825],[-59.36,h+.047,-6.829],.039);
  block(-59.36,-9.343,.083,4.984,-.177,1.098);
  for(const u of [-53.019,-51.981,-51.042,-49.98,-49.013,-48.045,69.553,70.56,71.567,72.574,73.581]){
    const v=u<0?-6.22:-2.329;
    const h=grade(u,v);
    for(const k of [-1,1])round('#3b4145',u,h+.479,v+k*.539,.034,.881);
    beam('#383f41',[u,h+.912,v-.54],[u,h+.912,v+.54],.034);
    block(u,v,.085,1.13,h-.212,h+.947);
    shade(u,v,.57,1.622,.417);
  }
  rect(82.658,-5.39,88.682,-1.041,'#858380',SURF.asphalt,.096);
  for(const u of [84.744,85.936,87.128])stripe(u,-5.168,u,-3.221,.601,'#e6e2d6',.107);
  f.bollard(81.148,-5.876,1.047,.162,'#252a2d');
  f.bollard(89.326,-4.587,1.047,.151,'#272b2e');

  // These are the painted 2.5 m bays of imperialRoad.js. Omit the
  // tree pits, both crossings, the side street and the keep-clear box.
  const colours=['#e2e3e4','#282c30','#acb3b6','#243750','#546b63','#943b3a'];
  for(const [i,u] of [-45.412,-37.912,-32.912,-25.412,-22.912,-10.412,-7.912,10.088,15.088,34.088,54.088,56.588,61.588,71.588,76.588,92.588,97.588].entries()){
    if(f.low&&i%2===1)continue;
    const van=i===6||i===9||i===16;
    park(f,u,-10.157+.156*Math.cos(i),i%3?PI-.023:.017,
      i===6?'#bda23e':i===5?'#4f7667':van?'#e2e2dd':colours[i%6],van,van?.905:.946);
  }
  return f.finish();
}

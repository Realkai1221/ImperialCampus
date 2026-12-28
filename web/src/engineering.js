// Surface locations are metres from the east end of the Walkway.
// u runs west along Sherfield, v north towards Prince Consort Road.
import * as THREE from 'three';
import {openingFrame,cutRooms} from './openings.js';
import {hallKit} from './rooms.js';
import {fixedDoor,notices,RIGHT} from './huxleyFit.js';

const PI=Math.PI, ACE='ACE Extension', BONE='Bone Building', ROD='Roderic Hill Building';
const metal='#b4b8b6', ink='#223659',blue='#233d83',dark='#272932',white='#f1f0ea';
const upper=5.41, level=3.573,street=2.925,front=104.27,steps=107.07;
const tread=.288,flight=47.61,end=flight+9*tread,drop=(upper-level)/9;
const station=openingFrame(43.5,-57.7,Math.atan2(-18.95,-165.55),[
  // The return around the stair. A glazed screen overlooks the plant.
  [80.776,12.896,90.3,16.326,5.299,8.282],
  [86.59,16.12,90.31,26.3,5.299,8.282],
  [84.17,20.69,95.57,36.16,5.299,8.282],
  [90,30.1,96.33,47.7,5.299,8.282],
  [94.8,27.37,126.23,33.337,5.299,8.282],
  [102.98,25.9,124.988,27.73,6.118,8.091],
  // Cut the connecting stair through all three overlapping export shells.
  [91.359,46.58,94.89,51.83,3.441,8.282],
  [91.354,51.13,94.96,94.55,3.441,6.412],
  [91.709,91.34,118.9,94.586,3.441,6.412],
  [110.4,90.02,120.66,104.83,3.441,6.833],
  [106.739,103.1,121.12,105.24,2.843,6.965],
]);
const {at}=station;
const both=[-1,1],mid=93.112;
const clamp=t=>Math.max(0,Math.min(1,t));

export function prepareEngineering(data) {
  if(data.engineering||!data.entrances?.some(e=>e.n===BONE))return;
  const spot=(n,u,v,t,r)=>{
    const [x,z]=at(u,v);
    const door=data.entrances.find(e=>e.n===n);
    if(door)Object.assign(door,{x,z,a:station.a});
    const beacon=data.dash.find(e=>e.n===n);
    if(beacon)[beacon.x,beacon.z]=at(t,r);
  };
  // Bone only has internal access. Keep the race reachable by bicycle on
  // the street, just outside the shared Roderic Hill porch.
  spot(BONE,mid,46.94,112.58,109.35);
  spot(ROD,114.55,front,115.45,109.34);
  cutRooms(data,station);
  data.engineering=true;
}

function porch(f) {
  const {surface,box,block,wall,partition,floor,shade,beam,round,screen,sign}=f;
  const y=level,step=(y-street)/4,go=.349;
  const start=108.44,stop=112.63;
  const v0=105.674;
  const curb=3.103;
  const slope=(y-curb)/(stop-start);
  const rise=u=>curb+clamp((u-start)/(stop-start))*(y-curb);
  // The ramp on the left turns right under the three framed notices.
  const tile='#8a6357';
  floor(107.051,start,104.255,steps,curb,tile,'stone',.38);
  surface(107.051,start,104.255,steps,curb,ROD);
  const angle=Math.atan(slope);
  box(tile,(start+stop)*.5,(y+curb)*.5-.08/Math.cos(angle),104.965,
    Math.hypot(stop-start,y-curb),.16,1.42,'stone',{rz:angle});
  surface(start,stop,104.255,v0,rise,ROD);
  block((start+stop)*.5,v0+.017,stop-start+.12,.142,street-.15,y+.959);
  wall((start+stop)*.5,v0+.027,stop-start+.075,.125,street-.175,y,'#b8b0a5');
  wall(start+.058,(v0+steps)*.5,.125,steps-v0,street-.121,y,'#bbb5a7');
  for(const v of [104.39,v0-.077]) {
    beam(metal,[v<105?107.19:108.376,curb+.919,v],[start,curb+.919,v],.026);
    beam(metal,[start,curb+.919,v],[stop,y+.919,v],.026);
    for(const u of [start,start+2,stop-.057]) {
      round(metal,u,rise(u)+.46,v,.022,.92,'steel');
      round(dark,u,rise(u)+.02,v,.067,.03,'steel');
    }
  }
  for(const u of [107.19,108.376]) {
    const vs=u<108?104.39:105.594;
    beam(metal,[u,curb+.919,vs],[u,curb+.919,steps-.042],.026);
    for(const v of [vs+.07,steps-.105])round(metal,u,curb+.456,v,.025,.912,'steel');
  }

  for(let j=0;j<4;j++) {
    const v=steps-(j+.5)*go,top=street+step*(j+1);
    floor(108.556,120.891,v-go/2,v+go/2,top,'#aeaa9c','stone',.294+j*step);
    box('#857f72',114.722,top-.079,v+go/2+.001,12.332,.077,.008,'stone');
    box('#bab7ab',114.722,top-.019,v+go/2+.005,12.328,.039,.016,'stone');
    shade(114.718,top+.003,v-go/2+.015,12.319,.168,.36);
  }
  surface(108.54,120.89,v0,steps,(_,v)=>street+step*Math.min(4,1+Math.floor((steps-v)/go)),ROD);
  floor(stop,120.9,front-.079,v0,y,'#b5afa1','stone',.717);
  surface(stop,120.9,front-.076,v0,y,ROD);
  block(120.881,105.706,.136,2.895,street-.176,y+.05);
  for(const u of [107.101,120.936]) {
    wall(u,105.009,.217,1.754,street-.297,y+3.297,'#c3b6a1','stone');
    beam('#615e53',[u,6.858,104.22],[u,6.858,106.16],.064);
  }
  for(const [u,w] of [[110.009,5.812],[119.739,2.315]])wall(u,front-.065,w,.179,street-.316,6.97,'#d4c6ab','stone');
  for(const x of [108.394,110.174,111.952]) {
    box('#393835',x,5.151,front+.051,1.037,1.269,.091,'paint');
    box('#b3a597',x,5.151,front+.11,.956,1.182,.041,'steel');
    box('#dbd5c8',x,5.151,front+.143,.854,1.079,.015,'paint');
    for(let i=0;i<13;i++)box(i===0?'#384d74':'#a9a598',x,5.546-i*.058,front+.153,.48+.171*Math.cos(i*1.14),i?.012:.043,.004,'paint');
    box('#9ab0ae',x,5.151,front+.171,.894,1.151,.009,'glass');
    box(dark,x,6.466,front+.069,.142,.204,.182,'steel');
  }
  // Twin doors sit to the right of the recess. The landing continues
  // through the inner screen, behind the stone posts.
  for(const u of [114.548,117.366]) {
    screen({u,v:front,y,width:2.818,w:1.8,h:2.276,high:3.199,swing:true,title:ROD+' · outer '+u});
    screen({u,v:101.81,y,width:2.818,w:1.8,h:2.199,high:3.036,swing:true,title:ROD+' · inner '+u});
  }
  for(const x of [113.033,118.661]){
    partition(x,103.032,.219,2.616,y,3.226,'#ece5d7');
    box(dark,x,y+.867,front+.124,.138,.207,.108,'steel');
    box('#87d8b8',x,y+.921,front+.179,.093,.028,.016,'lamp');
  }
  for(const x of [112.839,119.379,114.265,117.671]) {
    box('#263035',x,6.749,105.61,.373,.088,.373,'steel');
    box('#fff6dc',x,6.697,105.61,.278,.026,.278,'lamp');
  }
  box('#d5c8ad',116,6.828,104.225,5.906,.128,.291,'stone');
  sign('Roderic Hill Building',115.965,6.294,front+.124,3.11,.242);
  sign('2',112.872,5.792,front+.163,.219,.225,0,'#454440');
  for(const u of [111.684,116.427]){
    box('#807868',u,4.997,106.139,.444,3.887,.577,'stone');
    for(const h of [3.594,6.746])box('#655c50',u,h,106.14,.474,.089,.603,'stone');
  }
  wall(111.971,103.923,2.38,.17,level-.22,6.755,'#e6d8c3');
  f.room(112.928,118.71,101.73,front,y,ROD,'#a4a298','stone',3.109,false);
  floor(113.18,118.713,101.961,104.158,y+.009,'#555251','carpet',.012);
  for(const x of [114.53,117.372])f.lamp(x,y+3.107,102.932);
}

function roderic(f){
  const {room,box,wall,partition,sign,divider,directory,shade}=f;
  const y=level;
  room(110.607,120.48,90.218,101.762,y,ROD,'#d6ccb8','stone',2.991);
  partition(120.418,95.992,.167,11.748,y,2.995);
  partition(115.49,90.277,9.99,.146,y,2.995);
  partition(119.495,101.762,1.864,.174,y,3.044);
  partition(111.836,101.762,2.546,.174,y,3.044);
  for(const [v,d] of [[91.002,1.702],[98.151,7.308]])partition(110.628,v,.173,d,y,3);
  // Stainless steel turnstiles and the wider glazed side gate.
  for(const u of [113.579,114.154,115.002,115.842,116.679,117.836,118.469]) {
    box('#44484e',u,y+.076,98.775,.257,.152,1.172,'steel');
    box(metal,u,y+.573,98.775,.22,.968,1.174,'steel');
    box('#383e41',u,y+1.082,98.775,.216,.063,1.166,'gloss');
    box('#81d9bc',u,y+1.113,99.155,.091,.011,.12,'lamp');
    box('#1d3c63',u,y+1.110,98.327,.141,.012,.195,'paint');
    f.block(u,98.776,.215,1.188,y-.031,y+1.131);
    shade(u,y+.005,98.775,.609,1.592,.45);
  }
  for(const [u,w] of [[112.175,2.794],[119.428,1.716]]){
    wall(u,98.772,w,.098,y,y+1.015,'#97abb4','glass');
    box(metal,u,y+1.042,98.772,w,.046,.079,'steel');
  }
  // Both lift cars share a jamb and a brushed steel return.
  for(const v of [93.046,95.451]) {
    box('#3a4048',120.274,y+1.174,v,.19,2.348,2.15,'steel');
    for(const s of both) {
      box('#adb3b8',120.138,y+1.083,v+s*.453,.126,2.167,.891,'steel');
      box('#55595e',120.069,y+1.09,v+s*.937,.045,2.18,.078,'steel');
    }
    sign('2',120.117,y+2.28,v,.332,.14,-RIGHT,dark);
    box('#abb6bb',120.182,y+1.173,v+1.084,.13,.524,.163,'steel');
  }
  directory(113.297,90.356,y+1.579,0,['Roderic Hill Building','←  Bone Building','←  ACE Extension','Lifts  →'],1.854);
  notices(f,120.318,y+1.471,97.431,-RIGHT,'Engineering',1.5,1.084,3);
  notices(f,110.727,y+1.53,96.239,RIGHT,'Imperial',2.913,1.18,2);
  for(const v of [99.788,100.864])fixedDoor(f,110.718,y,v,RIGHT,'',ink,.929);
  box('#9c7454',116.609,y+.219,90.76,3.024,.423,.692,'timber');
  box('#496076',116.609,y+.477,90.76,3.05,.127,.733,'cloth');
  f.block(116.609,90.76,3.05,.739,y-.234,y+.551);
  sign('Prince Consort Road  ↑',116.005,y+2.412,101.64,2.696,.287,PI);
  // Cross corridor along the road to the north end of Bone.
  room(91.614,110.731,91.772,94.471,y,ROD,'#d5cab1','oak');
  partition(101.119,94.431,19.08,.124,y);
  partition(91.643,93.057,.17,2.772,y);
  partition(102.552,91.742,16.327,.133,y);
  divider(107.915,93.099,y,RIGHT,2.64,1.565,'Bone Building',blue);
  for(const u of [95.54,99.2,103.53,109.252])fixedDoor(f,u,y,94.361,PI,'',ink);
  for(const u of [96.7,101.23,105.276])fixedDoor(f,u,y,91.81,0,'',ink);
  sign('Bone Building   →',93.064,y+1.703,94.328,1.75,.255,PI);
  notices(f,97.32,y+1.544,94.348,PI,'Chemical Engineering',1.804,1.14);
}

function bridge(f){
  const {room,partition,box,divider,sign,wall,shade,beam,surface,block,round}=f;
  const y=level;
  room(91.573,94.656,end,91.774,y,BONE,'#d2d1cb','stone');
  for(const d of both)partition(mid+d*1.5,(91.811+end)/2,.166,91.927-end,y);
  divider(mid,88.545,y,0,2.988,1.478,'Bone Building',blue);
  divider(mid,67.233,y,0,2.982,1.441,'Bone Building  ·  2',blue);
  // The level-two passage has a light floor and solid blue leaves, with
  // small lift-out panels under the high services trunk.
  for(const d of both){
    const u=mid+1.408*d;
    for(let i=0;i<9;i++){
      const v=53.214+i*3.97+.872*d;
      if(Math.abs(v-67.233)<1.324)continue;
      if(i%3===1&&d>0)notices(f,u,y+1.493,v,-RIGHT,'Imperial',1.86,1.012,i);
      else fixedDoor(f,u,y,v,-d*RIGHT,'',d<0?'#334c86':'#2b4284',1.013);
    }
    box('#ededeb',mid+1.193*d,y+2.647,69.106,.413,.249,36.712,'paint');
    for(let i=0;i<7;i++) {
      const v=53.54+5.431*i;
      box('#a1a4a5',mid+1.193*d,y+2.513,v,.3,.024,.587,'steel');
      for(let j=-3;j<=3;j++)box('#626867',mid+1.193*d,y+2.498,v+j*.062,.231,.018,.025,'steel');
    }
  }
  for(let i=0;i<12;i++){
    const v=52.355+i*3.469;
    if(Math.abs(v-67.233)<.683)continue;
    box('#858997',mid,y+2.751,v,.673,.061,.682,'steel');
    box('#fcfcf9',mid,y+2.711,v,.61,.021,.626,'lamp');
  }
  for(let j=0;j<4;j++){
    const v=54.35+8.81*j;
    box('#909693',mid,y+.003,v,.612,.006,.529,'steel');
    box('#c2c4c0',mid,y+.008,v,.563,.006,.473,'stone');
  }
  sign('ACEX   ↑',mid,y+2.404,67.341,1.017,.233);
  sign('Roderic Hill   ↑',mid,y+2.404,88.437,1.537,.233,PI);

  // The ACEX end sits higher. Nine treads, dark coving, twin handrails
  // and the stowed inclined stair platform follow the photographed flight.
  const centre=(flight+end)*.5;
  const stepAt=(_,v)=>upper-drop*Math.min(9,Math.max(0,1+Math.floor((v-flight)/tread)));
  surface(91.64,94.594,flight,end,stepAt,BONE);
  for(let i=0;i<9;i++){
    const v=flight+(i+.5)*tread,top=stepAt(0,v);
    box('#c3c4c1',mid,top-.144,v,2.913,.288,tread,'stone');
    box('#7d8586',mid,top-.02,v+tread*.5+.003,2.903,.043,.01,'steel');
    box('#d9d9d4',mid,top+.003,v+tread*.5-.025,2.905,.006,.048,'paint');
    shade(mid,top+.009,v-tread*.5,2.966,.138,.31);
    for(const s of both)box('#353341',mid+1.412*s,top+.059,v,.056,.139,tread,'paint');
  }
  for(const d of both) {
    const u=mid+d*1.169;
    wall(mid+d*1.499,centre,.174,end-flight+.11,y-.4,upper+2.781);
    for(const offset of [.56,.959]){
      beam(ink,[u,upper+offset,flight-.224],[u,upper+offset,flight],.03);
      beam(ink,[u,upper+offset,flight],[u,y+offset,end],.03);
      beam(ink,[u,y+offset,end],[u,y+offset,end+.254],.03);
    }
    for(let i=0;i<4;i++)round(ink,u,upper-3*i*drop+.381,flight+3*i*tread,.036,1.16,'paint');
    block(u,centre,.113,end-flight+.48,y-.26,upper+1.059);
  }
  box('#d5d6d6',94.063,y+.708,end+.559,.197,1.396,.937,'steel');
  box('#f2f3eb',93.931,y+.694,end+.559,.081,.802,.785,'paint');
  block(94.013,end+.559,.37,.98,y-.14,y+1.396);
  for(const h of [.326,.519])beam(metal,[94.094,upper+h,flight],[94.094,y+h,end],.029);
  f.ceiling(91.63,94.616,flight,end+.103,upper+2.78);
  box('#dfdddd',mid,y+2.78+(upper-y)/2,end,3.049,upper-y+.023,.09,'paint');
}

function chemical(f) {
  const {room,partition,box,sign,divider,directory,block,shade}=f;
  const y=upper;
  // Dogleg directly above the upper sliding doors. Overlap the landing
  // by a few millimetres so there is no hole between the two frames.
  room(80.845,90.117,13.049,16.174,y,ACE);
  partition(80.861,14.617,.124,3.289,y);
  partition(83.775,16.16,5.969,.119,y);
  partition(87.527,13.046,5.296,.123,y);
  partition(90.094,16.978,.13,7.906,y);
  room(86.716,90.111,16.174,20.898,y,ACE);
  partition(86.747,18.447,.128,4.765,y);
  divider(88.472,19.734,y,PI,3.326,1.64,'Chemical Engineering',ink);
  box(white,82.85,y+2.964,13.12,4.096,.435,.164,'paint');
  sign('←   Chemical Engineering',83.27,y+1.534,16.073,2.421,.264,PI);
  directory(90.013,14.748,y+1.577,-RIGHT,['ACE Extension','↑  Chemical Engineering','↑  Bone Building','←  Sherfield Walkway'],1.598);
  notices(f,87.558,y+1.533,13.112,0,'Imperial',2.796,1.019,7);

  room(84.301,95.412,20.898,30.227,y,ACE,'#d4c7af','stone');
  partition(85.531,20.916,2.479,.165,y);
  partition(92.753,20.916,5.306,.165,y);
  partition(84.331,25.573,.143,9.461,y);
  partition(95.385,24.282,.158,6.865,y);
  partition(84.97,30.227,1.336,.149,y);
  box('#59666b',92.473,y+1.337,29.896,.189,2.761,.156,'steel');
  notices(f,84.432,y+1.514,24.253,RIGHT,'Chemical Engineering',2.331,1.373,5);
  notices(f,95.28,y+1.41,23.503,-RIGHT,'Engineering',2.447,1.354,9);
  // A glazed overlook with instrument desks behind it. The plant beyond
  // is scenery only. Visitors stay in the shared foyer.
  const origin=89.115;
  for(let i=-1;i<2;i++){
    const u=origin+i*2.267;
    box('#6e8f9c',u,y+1.554,29.893,2.221,2.147,.024,'glass');
    box('#636c73',u-1.121,y+1.525,29.894,.054,2.24,.099,'steel');
    box('#7f8889',u,y+.87,29.908,2.21,.082,.129,'steel');
    box('#d4d1c0',u,y+.751,30.831,1.934,.074,.715,'timber');
    for(const k of both){
      box(dark,u+k*.438,y+1.179,30.934,.702,.458,.067,'paint');
      box('#527487',u+k*.438,y+1.18,30.888,.653,.399,.013,'gloss');
      for(let j=0;j<3;j++)box('#8fafb7',u+k*.438,y+1.244-.076*j,30.877,.497,.023,.013,'lamp');
      box(dark,u+k*.438,y+.858,30.942,.063,.24,.054,'steel');
      box(metal,u+k*.824,y+.366,30.827,.041,.746,.614,'steel');
      f.round(k<0?'#a3a5a0':'#728a91',u+k*.563,y+1.391,33.69,k<0?.457:.145,2.877,'steel');
      for(let h=0;h<4;h++)f.round('#696c70',u+k*.563,y+.251+.66*h,33.69,k<0?.483:.181,.05,'steel');
    }
    f.beam('#ae8338',[u-.762,y+.46,32.463],[u-.762,y+2.76,32.463],.065);
  }
  box('#d4d5ce',origin,y+.258,29.889,6.894,.496,.161,'paint');
  box('#656c73',origin,y+.497,29.823,6.883,.049,.244,'steel');
  box('#d3d1c7',origin,y+2.608,29.893,6.811,.397,.141,'steel');
  sign('Chemical Engineering',origin,y+2.547,29.791,2.86,.266,PI);
  block(origin,29.896,6.932,.19,y-.174,y+2.791);
  box('#3c4645',origin,y+1.409,35.44,7.466,2.898,.13,'paint');
  box('#6e7375',origin,y-.085,32.624,7.347,.167,5.92,'stone');
  f.ceiling(85.444,92.418,29.985,35.433,y+2.78);
  for(const u of [85.544,92.546])box('#748188',u,y+1.387,32.684,.146,2.792,5.924,'paint');
  // Corridor towards Bone, beside the western student seating.
  room(92.621,96.138,30.227,33.194,y,ACE);
  partition(92.659,31.564,.135,3.149,y);
  room(91.616,94.641,33.194,flight,y,ACE,'#c4bdac','stone');
  for(const u of [91.652,94.607])partition(u,(33.194+flight)*.5,.124,flight-33.146,y);
  partition(92.158,33.206,1.059,.121,y);
  for(const u of [91.658,94.601])for(const v of [35.621,38.504,41.573,44.03]) {
    const s=u<mid?1:-1;
    fixedDoor(f,u+.079*s,y,v+.534*s,s*RIGHT,'',ink,.971);
  }
  divider(mid,46.683,y,PI,2.956,1.2,'Bone Building',blue);
  sign('ACE Extension',mid,y+2.341,46.776,1.73,.283);
  directory(92.74,31.669,y+1.637,RIGHT,['Level 2','←  Bone Building','↑  Student space','→  Walkway'],1.412);
  for(const j of [1,2,3]) {
    const x=85.57+j*.661;
    box(ink,x,y+1.48,29.727,.581,.271,.015,'paint');
    box('#748390',x,y+1.491,29.702,.079,.144,.026,'steel');
  }
  // The enclosed stair has a bank of seats on the long, glazed side.
  room(95.412,125.998,27.635,30.227,y,ACE,'#b4a693','stone');
  room(96.138,125.998,30.227,33.194,y,ACE,'#b4a693','stone');
  block(110.669,27.654,30.763,.146,y-.23,y+2.78);
  box('#dad9d4',110.669,y+.347,27.622,30.756,.696,.347,'paint');
  box('#e9e6de',110.669,y+2.687,27.622,30.756,.204,.393,'paint');
  box('#d2d1cb',95.642,y+1.587,27.63,.368,2.244,.313,'paint');
  box('#d2d1cb',125.365,y+1.587,27.63,1.335,2.244,.313,'paint');
  for(const i of [0,1]) {
    const x=97.543+i*3.486;
    box('#70808b',x,y+1.568,26.468,3.542,2.427,.142,'paint');
    for(const d of both)box('#576471',x+d*1.679,y+1.561,27.044,.13,2.547,1.267,'steel');
    for(let j=0;j<20;j++)box('#999c92',x,y+.712+.098*j,26.692,3.278,.088,.094,'steel',{rx:.547});
  }
  partition(110.286,33.147,31.474,.136,y);
  partition(125.939,30.412,.14,5.529,y);
  for(let j=0;j<8;j++) {
    const u=97.543+j*3.486;
    box('#82a0b4',u,y+1.693,27.754,3.412,1.906,.019,'glass');
    box('#465764',u,y+1.34,27.799,3.399,.077,.094,'steel');
    box('#839daa',u,y+1.34,27.699,3.389,.737,.023,'glass');
    box('#3a464e',u+1.748,y+1.698,27.619,.283,1.983,.537,'steel');
    if(j===3||j===4||j===7)for(let i=0;i<14;i++)box('#b7b1a4',u,y+2.54-i*.053,27.849,3.308,.047,.046,'paint',{rx:.24});
    for(const m of [-1,0,1])box('#47474c',u+m*1.641,y+1.707,27.839,.06,1.968,.164,'steel');
    box('#f0efde',u,y+.764,27.843,3.558,.086,.272,'paint');
    box('#b3a683',u,y+.57,28.056,3.267,.456,.339,'timber');
    for(const s of both) {
      const x=u+s*.591;
      for(const k of both)box('#424247',x+k*.501,y+.194,28.57,.057,.357,.573,'steel');
      box(j%3?'#356179':'#8d4554',x,y+.414,28.542,1.136,.239,.731,'cloth');
      box(j%3?'#284b62':'#713044',x,y+.791,28.195,1.142,.642,.193,'cloth',{rx:-.108});
    }
    block(u,28.433,2.405,1.138,y-.078,y+.978);
    shade(u,y+.003,28.536,3.219,1.438,.628);
    if(j%2)notices(f,u,y+1.489,33.071,PI,'Imperial',2.44,1.158,j);
    else fixedDoor(f,u,y,33.071,PI,'','#52687a');
    f.round('#ded8c4',u,y+.626,29.415,.444,.057,'timber');
    f.round('#636264',u,y+.316,29.415,.05,.619,'steel');
    f.round('#545354',u,y+.027,29.415,.307,.054,'steel');
    block(u,29.415,.746,.732,y-.099,y+.66);
    shade(u,y+.006,29.415,1.092,1.02,.51);
  }
  for(const s of both)fixedDoor(f,125.862,y,30.418+s*.521,-RIGHT,'',ink,.974);
  sign('Aeronautics',125.819,y+2.418,30.414,1.639,.253,-RIGHT);
}

export function buildEngineering(world,data) {
  if(!data.engineering)return new THREE.Group();
  const f=hallKit(world,station,{
    label:'Chemical Engineering',profile:'engineering',Y:upper-.224,lobby:level,
    glassSoffit:'vCase.z<51.?8.19:6.52',
    lighting:`
      float floorY=v<47.6?5.41:mix(5.41,3.573,clamp((v-47.6)/2.592,0.,1.));
      float height=q.y-floorY;
      float margin=v>50.21 && v<91.72 ? 1.46-abs(u-93.112) : 2.;
      float windowLight=(1.-smoothstep(.1,4.4,abs(v-27.64)))*smoothstep(95.,98.,u);
      float daylight=smoothstep(97.,106.,v)+windowLight;
      light=warm*(.483+.225*pool+.087*max(0.,n.y))+
        vec3(.353,.405,.488)*daylight*(1.-lum);
      ao=.674+.326*smoothstep(.0,.641,abs(n.y)<.63?min(height,2.93-height):margin);
      float porch=smoothstep(103.7,104.5,v)*(1.-smoothstep(105.,107.3,v));
      light*=1.-.47*porch;
      float pier=min(abs(u-111.684),abs(u-116.427));
      ao*=1.-.253*exp(-.8*pier*pier-.6*(v-106.)*(v-106.))*step(.9,n.y);
      if(n.y>.9 && vKind<1.5){
        vec2 refSpot=lampCell(q.xz-(2.79-height)*eye.xz/max(.156,abs(eye.y))-start,cell);
        spec+=warm*.045*exp(-4.9*dot(refSpot,refSpot));
      }`
  });
  chemical(f);
  bridge(f);
  roderic(f);
  porch(f);
  return f.install();
}

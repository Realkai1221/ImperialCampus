// The north gate, courtyard, and service street under the west end of
// the Walkway. Positive u is west and v points to Prince Consort Road.
import * as THREE from 'three';
import {SURF,CYL} from './geom.js';
import {openingFrame} from './openings.js';
import {rearCourt,wells} from './wells.js';
import {park} from './parking.js';
import {streetKit} from './streetKit.js';

const frame=openingFrame(-118.64,-143.2,.115-Math.PI,[]);
// At the Western Gallery the 4 m DEM averages the garden into the kerb,
// resulting in a 27% crossfall. The fine ground model gives a clear run
// for the east wheel track from −1.30 to −0.74 m. Carry its grade only
// as far as the grid vertices supporting the opposite carriageway edge.
export function levelWells(t){
  if(!t)return;
  for(let j=0;j<t.nz;j++){
    const z=t.z0+j*t.step;
    if(z< -32||z>23)continue;
    for(let i=0;i<t.nx;i++){
      const [u,v]=frame.local(t.x0+i*t.step,z);
      if(u<16||u>25||v> -120||v< -155)continue;
      const y=-1.30+(-v-121)*.0172;
      const k=j*t.nx+i;
      t.h[k]=Math.min(t.h[k],y+.012*Math.max(0,u-18));
    }
  }
}
const white='#e0e0d9',grey='#999895',plate='#c5bfb0',paving='#b6b1a8',dark='#262b2c',blue='#1b467a';
const red='#ab3a31',gold='#d3a044',iron='#202326',asphalt='#686568',side=[-1,1],right=Math.PI/2;

function gate(f){
  const {box,round,pane,rect,quad,sign,grade,shade,block,kerb,beam,bollard,stripe,bush,drain}=f;
  const y=grade(1.01,.17);
  // Separate the foot gate at Roderic Hill from the two traffic lanes.
  const grille=(x,z,w,d)=>{
    const n=Math.ceil(Math.hypot(w,d)/.179);
    for(let i=0;i<=n;i++){
      const u=x+w*i/n,v=z+d*i/n;
      const post=!i||i===n,r=post?.117:.027;
      box(iron,u,y+1.577,v,r,post?3.445:3.312,r);
      if(post)box(iron,u,y+3.318,v,.157,.077,.157);
    }
    for(const h of [.172,2.69,3.1])box(iron,x+w/2,y+h,z+d/2,Math.abs(w)+.062,.05,Math.abs(d)+.062);
    block(x+w/2,z+d/2,Math.abs(w)+.094,Math.abs(d)+.094,y-.692,y+3.221);
  };
  grille(-7.48,0,.538,0);grille(-5.109,0,5.27,0);grille(5.377,0,3.953,0);
  for(const x of [-5.096,.201,1.262,5.348])grille(x,-.097,0,-1.944);
  sign('Imperial College London',-3.599,y+2.127,.11,2.119,.212);
  sign('Private road',-3.599,y+1.846,.11,2.119,.341,0,white,dark);
  sign('←   Pedestrians',-3.599,y+1.546,.11,2.119,.255,0,white,blue);
  sign('Parking',-1.271,y+1.886,.115,1.127,.298,0,white,blue);
  sign('Permit holders',-1.271,y+1.601,.115,1.127,.242,0,white,dark);
  sign('Callendar Gate',6.91,y+1.397,.106,1.64,.284);
  // Split around the narrow raised island and kiosk. Avoid overlaying
  // tall kerbs on the entrance crossings.
  rect(-5.224,-22.089,5.624,4.957,asphalt);
  rect(-7.628,-18.556,-5.218,4.348,paving,SURF.paving,.09);
  rect(5.507,-18.88,9.282,4.123,paving,SURF.paving,.092);
  quad([[.119,1.26],[1.343,1.26],[1.916,-16.472],[-.428,-16.472]],'#b7b0a0',SURF.paving,.174);
  for(const k of side)kerb(.741+k*.562,1.217,.741+k*1.076,-16.482,.157,.19);
  kerb(.18,1.224,1.305,1.224,.179,.189);
  kerb(-.331,-16.487,1.813,-16.487,.183,.179);
  for(const x of [5.498,-5.196]){
    kerb(x,.034,x,-18.623,.172,.173);
    drain(x-Math.sign(x)*.342,-5.482);
    stripe(x-Math.sign(x)*.31,-.244,x-Math.sign(x)*.31,-14.728,.082);
  }
  stripe(5.183,-6.694,3.811,-10.667,.103);
  stripe(3.811,-10.667,3.811,-16.567,.103);
  for(let i=0;i<4;i++)stripe(-2.763,-2.66-i*3,-2.739,-3.91-i*3,.093);
  for(const x of [9.466,10.751,12.046,13.366])bollard(x,4.658,.941,.077);
  for(const v of [-6.376,-13.438,-16.28]){
    f.piece(CYL(.131,.182,.786,9),'#a4a399',5.861,grade(5.861,v)+.427,v);
    block(5.861,v,.275,.275,grade(5.86,v),grade(5.86,v)+.821);
    shade(5.861,v,.729,.739);
  }
  for(let i=0;i<12;i++){
    const v=-.911-i*1.23;
    bush(8.279,v,.677+.235*Math.cos(i),.094,i%3?'#4a6836':'#364f2e');
    if(i>1&&i<11)bush(8.616,v,.823,.77+.27*Math.sin(i),'#39572d');
    if(i<9)bush(-7.165,v,.655,.081,i%3?'#445e34':'#344d2d');
  }
  for(const x of [-5.445,-5.523]){
    const a=x< -5.5?-14.69:-3.579;
    for(let j=0;j<5;j++){
      const v=a-1.445*j,b=grade(x,v);
      round(white,x,b+.551,v,.032,1.066);
      if(j===4)break;
      for(const h of [.523,1.061])beam(white,[x,b+h,v],[x,grade(x,v-1.445)+h,v-1.445],.028);
    }
    block(x,a-2.891,.073,5.783,grade(x,a)-.741,grade(x,a)+1.094);
  }
  const x=.752,z=-14.19,b=grade(x,z)+.209;
  box('#686d70',x,b-.149,z,2.182,.381,3.878);
  box(blue,x,b+.526,z,1.976,1.066,3.594);
  box(blue,x,b+2.717,z,2.243,.318,3.873);
  box(white,x,b+2.899,z,2.288,.061,3.925);
  box(white,x,b+2.507,z,2.015,.181,3.648);
  pane(x,b+1.749,z,1.956,1.443,3.527,0,'#587484');
  block(x,z,2.097,3.788,b-.41,b+2.919);
  shade(x,z,4.482,5.331,.58);
  for(const d of side){
    for(let i=-2;i<=2;i++)box(white,x+d*.968,b+1.776,z+.875*i,.102,1.549,.077);
    for(const h of [1.091,2.413])box(white,x+1.019*d,b+h,z,.092,.092,3.585);
    for(let i=-1;i<=1;i++)box(white,x+i*.921,b+1.747,z+1.768*d,.085,1.533,.12);
    for(const h of [1.048,2.411])box(white,x,b+h,z+1.797*d,2.149,.095,.137);
    const v=z+d*2.346,u=x+d*.774,bottom=grade(u,v);
    box('#173157',u,bottom+.592,v,.411,1.11,.413);
    box(white,u,bottom+1.119,v,.445,.071,.425);
    box('#b1b9b4',x,bottom+.603,v,.377,1.096,.354);
    box('#193d7e',x,bottom+1.194,v,.424,.108,.405);
    box(dark,x,bottom+.832,v+.189*d,.245,.166,.047);
    block(x,v,2.039,.424,bottom,bottom+1.238);
    // The barrier covers the vehicle lane only. Both footways run past it.
    const reach=d>0?3.65:4.71;
    box(white,u+d*reach/2,bottom+.947,v,reach,.137,.074);
    for(let j=0;j<5;j++)box(red,u+d*reach*(j+.5)/5,bottom+.947,v,reach*.145,.139,.081);
    block(u+d*reach/2,v,reach,.101,bottom,bottom+1.028);
  }
  sign('Imperial',x,b+2.71,z+1.946,1.615,.216);
  sign('Callendar Gate',x,b+.674,z+1.814,1.65,.239);
  for(const v of [-4.778,-9.688]){
    const h=grade(.743,v);
    box(white,.743,h+1.027,v,.753,1.914,.152);
    sign('P',.743,h+1.585,v+.105,.457,.382);
    sign('Visitors',.743,h+1.213,v+.105,.714,.192,0,white,dark);
    block(.743,v,.76,.177,h-.31,h+2.02);
  }
}

function parking(f) {
  const {stripe,rect,kerb,drain}=f;
  park(f,10.847,-31.464,.008,'#434d57');
  park(f,13.766,-31.541,Math.PI,'#782e33',false,.93);
  park(f,19.765,-31.192,.028,'#c2bfb7');
  park(f,5.243,-43.798,-.01,'#234369');
  park(f,5.244,-56.693,Math.PI,'#d2d5d2');
  park(f,5.218,-62.922,Math.PI-.01,'#555355',false,1.058);
  park(f,-5.631,-58.583,right-.025,'#dadcd8',true);
  park(f,-5.712,-61.442,-right,'#ebebe6',true,.94);
  park(f,-5.842,-72.806,right-.018,'#752e31',false,1.06);
  park(f,-5.762,-81.528,right+.012,'#cecfc9',true);
  rect(-7.851,-96.101,7.188,-21.649,'#797878',SURF.asphalt,.076);
  rect(6.883,-33.857,30.18,-18.869,'#7a7975',SURF.asphalt,.075);
  // The crossing from the kerb to the ramp follows the loading apron.
  for(const [u,v,a,b,n]of [[-4.544,-20.251,5.626,-20.334,10],[6.511,-21.463,15.16,-22.775,9]]) {
    const dx=(a-u)/n,dz=(b-v)/n;
    for(let j=0;j<n;j++){
      const x=u+(j+.5)*dx,z=v+(j+.5)*dz;
      stripe(x-.08,z-.812,x+.08,z+.813,.49);
    }
  }
  for(const x of [9.277,12.279,15.281,18.283,21.285])stripe(x,-29.276,x,-33.579);
  for(const z of [-29.276,-33.579])stripe(9.277,z,21.285,z);
  stripe(4.092,-34.764,4.092,-72.668);
  for(let i=0;i<7;i++)stripe(4.077,-34.811-i*6.24,6.443,-34.811-i*6.24);
  stripe(-3.241,-54.11,-3.241,-88.371);
  for(let j=0;j<=12;j++)stripe(-3.241,-54.11-j*2.855,-8.513,-54.481-j*2.855);
  for(const u of [6.557,-8.09]){
    const a=u>0?-34.18:-55.851,b=u>0?-75.81:-92.473;
    kerb(u,a,u,b,.196,.183);
    for(const v of [a-2,b+3])drain(u-Math.sign(u)*.442,v);
  }
  for(const u of [2.597,2.873])stripe(u,-27.785,u,-34.417,.07,gold);
  for(const u of [-3.062,-2.843])stripe(u,-54.257,u,-88.473,.071,gold);
  rect(6.674,-74.59,9.258,-50.562,'#778153',SURF.gravel,.084);
  rect(6.685,-50.492,8.721,-34.514,paving,SURF.paving,.083);
  rect(-10.385,-53.73,-7.853,-38.273,paving,SURF.paving,.082);
  rect(-9.273,-101.019,14.967,-94.985,asphalt,SURF.asphalt,.084);
  for(const h of [8.419,8.191]) {
    stripe(h,-76.697,h,-93.694,.072,gold);
    stripe(h,-93.694,h+.326,-95.816,.072,gold);
    stripe(h+.326,-95.816,13.938,-96.282,.072,gold);
  }
  for(let i=0;i<6;i++)stripe(-5.819+i*2.685,-97.021,-5.819+i*2.685,-100.66,.075);
}

function loadingCourt(f){
  const {brick,stone,box,pane,block,sign,round,grade,shade,bush,beam,stripe}=f;
  // Brick return to the north wing and a horizontal louvred screen in
  // front of the small service building. Behind it is the side ramp.
  box('#946b4c',22.965,2.096,-21.071,9.426,5.168,.209,brick);
  box('#896247',18.146,2.108,-18.043,.202,5.243,6.126,brick);
  box('#71695e',22.913,4.68,-21.119,9.721,.158,.278,stone);
  // The west end meets the outside of Blackett's rear stair. Carrying
  // the old blind return another metre exposed brick across both flights.
  const end=f.world.data?.blackett?30.846:32.011;
  box('#846143',(9.395+end)/2,9.233,-13.434,end-9.395,19.67,.232,brick);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const u=11.831+i*3.48,y=3.872+j*3.993;
    box('#665e50',u,y,-13.582,1.944,1.683,.117);
    pane(u,y,-13.653,1.81,1.537,.031,0,'#465863',(i+j)%4!==2);
    box(plate,u,y-.828,-13.717,2.096,.091,.238,stone);
    box(grey,u,y,-13.69,.043,1.571,.043);
  }
  for(const u of [14.419,16.092,17.764]){
    const z=-17.96;
    box('#454c50',u,1.527,z,.213,2.86,1.291);
    for(const d of side)box(grey,u,1.564,z+d*.653,.33,2.914,.087);
    for(let k=0;k<16;k++)box('#888e8d',u, .263+k*.175,z,.318,.108,1.227,stone,0,{rz:-.19});
  }
  for(let i=0;i<4;i++)box('#6d7476',17.876,1.512,-14.782-i*1.677,.138,3.763,.118);
  for(let j=0;j<17;j++)box('#889296',17.711,.502+j*.15,-17.267,.158,.129,5.024,stone,0,{rz:-.127});
  block(16.052,-17.471,3.921,4.856,-.12,3.12);
  for(let i=0;i<7;i++){
    const x=15.014+i*1.688;
    stripe(x,-24.899,x+1.014,-24.12,.067,gold);
  }
  for(const u of [13.841,16.418])f.bollard(u,-24.326,.907,.091,gold);
  // Short armoured pipe runs and a weathering line under the canopy.
  const pipe=f.world.data?.blackett?30.608:30.88;
  beam('#a6aba9',[pipe,5.902,-21.11],[pipe,5.902,-37.76],.104);
  beam('#a6aba9',[pipe,5.902,-37.76],[pipe,11.155,-37.76],.109);
  for(let k=0;k<6;k++){
    const z=-27.313-k*1.247;
    box('#8f6e50',30.105,1.844,z,.223,4.675,1.24,brick);
    if(k<4)box('#454d50',29.931,1.87,z,.163,3.594,1.188);
    if(k<4)for(let j=0;j<9;j++)box('#5f6666',29.821,.247+j*.38,z,.087,.028,1.176);
  }
  box('#4d5150',29.457,3.941,-30.487,1.873,.268,8.052);
  box('#adae9f',28.531,4.012,-30.487,.091,.221,8.098);
  block(30.012,-30.487,.384,7.986,-.622,4.174);
  sign('Blackett Laboratory',28.447,3.974,-30.487,3.136,.199,-right);
  for(const v of [-27.153,-33.718])box('#bfbbab',28.513,1.914,v,.151,3.965,.15);
  // Low brick planters around the utility enclosure. The round planter
  // at the south bend replaces a hedge drawn directly onto the road.
  const edge=grade(8.297,-41.29);
  box('#c1ac90',8.529,edge+1.936,-42.038,.47,4.09,14.832,brick);
  box('#4a5151',8.185,edge+2.047,-42.038,.222,3.837,14.307);
  for(let j=0;j<27;j++)box('#858888',8.01,edge+.335+.139*j,-42.038,.167,.084,14.467);
  for(let j=0;j<=6;j++)box('#777e7e',7.994,edge+2.04,-34.807-2.41*j,.119,3.941,.054);
  for(let j=0;j<14;j++){
    const v=-34.548-j*1.16;
    const b=grade(7.251,v);
    box('#ad977d',7.141,b+.328,v,.273,.779,1.162,brick);
    box('#b4a695',7.141,b+.732,v,.321,.091,1.157,stone);
    bush(7.67,v,.621,.48,j%4?'#486232':'#4b6b48');
  }
  block(7.651,-42.016,1.128,16.412,edge-.54,edge+1.439);
  box('#ae9c82',11.456,1.866,-34.614,5.92,4.073,.292,brick);
  box('#b9ae9c',11.471,3.931,-34.614,6.217,.122,.365,stone);
  shade(7.154,-42.505,2.527,19.37,.53);
  for(const v of [-34.01,-31.147])f.bollard(6.614,v,1.052,.068,gold);
  for(let j=0;j<4;j++){
    const v=-36.371-j*4.581;
    for(let i=0;i<4;i++)bush(7.747+.369*Math.sin(i),v+.402*Math.cos(i),.551,.946,'#374b27');
  }
  // Wall and painted handrail beside the rising east pavement.
  for(const [z,n,u]of [[-20.782,10,-6.343],[-38.251,10,-5.972]]){
    for(let k=0;k<n;k++){
      const v=z-k*1.403,h=grade(u,v);
      box('#988063',u,h+.61,v-.7,.341,1.347,1.413,brick);
      box('#b0a694',u,h+1.312,v-.7,.353,.084,1.41,stone);
      const a=u+.631;
      round(white,a,h+.526,v,.031,.997);
      for(const r of [.501,1.01])beam(white,[a,h+r,v],[a,grade(u,v-1.403)+r,v-1.403],.027);
    }
    block(u+.331,z-.702*n,.803,1.403*n,grade(u,z)-.984,grade(u,z)+1.303);
  }
}

function bend(f){
  const {brick,stone,pane,box,round,block,sign,grade,shade,bush,kerb,stripe}=f;
  const x=8.931,v=-93.613,y=grade(x,v);
  round('#6f5a4c',x,y+.623,v,1.658,1.23,brick);
  round('#92816c',x,y+1.215,v,1.713,.142,stone);
  for(let i=0;i<13;i++)bush(x+1.048*Math.cos(i*.483),v+1.048*Math.sin(i*.483),.649,1.121);
  round('#645545',x,y+2.485,v,.104,4.971);
  for(let i=0;i<8;i++)bush(x+.462*Math.cos(i*.845),v+.461*Math.sin(i*.845),1.231,3.211+.461*Math.cos(i*2));
  block(x,v,2.71,2.71,y-.141,y+1.671);
  shade(x,v,5.2,5.264,.429);
  // Galvanised mesh screens behind the corner planter.
  const t=-95.182;
  box('#73716a',12.421,y+.234,-91.747,4.857,.468,6.931,stone);
  box('#4c5c63',12.704,y+1.081,-93.625,4.141,1.272,2.169);
  for(const u of [11.031,12.53,13.817]){
    box('#606767',u,y+1.221,-92.727,1.201,1.616,1.741);
    for(let i=-2;i<=2;i++)box('#364449',u+i*.208,y+1.326,-93.62,.17,1.102,.211);
  }
  for(const u of [10.03,12.43,14.83])box(grey,u,y+1.922,t,.105,3.151,.118);
  for(let j=0;j<=41;j++)box('#adb0ab',10.085+.115*j,y+1.938,t,.014,2.924,.018);
  for(let j=0;j<=16;j++)box('#888b86',12.43,y+.489+.183*j,t,4.815,.017,.024);
  for(let j=0;j<=42;j++)box('#9ca09e',10.06,y+1.941,t+.158*j,.029,3.034,.018);
  for(let j=0;j<=12;j++)box('#909394',10.062,y+.465+.245*j,-91.865,.029,.017,6.674);
  block(12.432,-91.778,4.884,6.967,y-.311,y+3.486);
  // Glazing and concrete fins along the low Huxley return.
  for(let j=0;j<12;j++){
    const z=-53.023-j*1.847;
    const x=9.24+(z+74.27)*.006;
    box('#d9d6cb',x,2.632,z,.247,2.884,1.863,stone);
    pane(x-.157,.617,z,.097,1.128,1.781,0,'#4d606b',j%5!==1);
    pane(x-.157,5.37,z,.109,2.307,1.781,0,'#3b515c',j%5===2);
    for(const h of [1.221,4.059,6.59])box('#838683',x-.153,h,z,.184,.148,1.873);
    box('#353d42',x-.215,5.331,z+.893,.111,2.492,.072);
  }
  // The north wall of Sherfield sits behind the line of blue railings.
  for(let j=0;j<9;j++){
    const x=12.558-j*2.89,z=-100.581+(x-15)*.023;
    box('#816851',x,1.066,z,2.896,4.671,.172,brick);
    pane(x,2.612,z+.137,2.677,.814,.106,0,'#5e707c',false);
    for(let k=-1;k<=1;k++)box('#d2cab8',x+k*.864,2.604,z+.228,.069,.936,.116);
    box('#bfb7a9',x,2.123,z+.196,2.892,.169,.199);
    if(j%3){
      box('#b0ab9e',x,1.382,z+.283,.854,.627,.41);
      for(let i=-3;i<=3;i++)box('#6a6960',x,1.393+i*.055,z+.501,.642,.027,.022);
    }
    block(x,z,2.896,.233,-1.857,3.41);
  }
  // The north face above the open gallery has a dark upper screen.
  // The glazed returns of the staircase are visible at the western end.
  const face=u=>-100.309+(u-15)*.014;
  for(let j=0;j<25;j++){
    const u=14.284-1.445*j,z=face(u),edge=j<3;
    box('#393f44',u,11.433,z,1.48,8.708,.174);
    for(let k=0;k<3;k++){
      const y=8.461+k*2.87;
      pane(u,y,z+.124,1.39,edge?2.854:1.586,.064,0,k===1?'#3e505a':'#354752',k!==2);
      box('#525b5e',u,y+.417,z+.173,1.451,.049,.077);
      box('#252f38',u,y+1.392,z+.18,1.445,.096,.113);
    }
    box('#7d827f',u+.71,11.444,z+.19,.073,8.711,.111);
  }
  f.mirror(-21.12,face(-21.12)+.163,14.942,face(14.942)+.163,7.071,15.798,43);
  sign('Sherfield Building',1.364,3.518,-100.193,4.351,.358);
  sign('AYRTON ROAD',2.891,1.49,-100.611,1.31,.179,0,white,dark);
  // A concrete soffit now spans the bend instead of the recessed base
  // blocking the carriageway right next to the Sherfield supports.
  box('#a29c8f',20.699,3.479,-98.219,11.646,.459,5.592,stone);
  box('#65564d',20.711,.992,-95.451,11.688,4.741,.263,brick);
  block(20.711,-95.451,11.652,.251,-1.873,3.486);
  box('#8e8a80',25.111,.939,-98.391,.26,5.113,5.904,brick);
  block(25.111,-98.391,.281,5.904,-1.81,3.524);
  for(const u of [15.211,23.973]){
    box('#b7b3a8',u,.884,-96.076,.464,5.04,.424,stone);
    block(u,-96.076,.464,.424,-1.558,3.466);
  }
  for(let j=0;j<4;j++){
    box('#7b7971',16.183+j*2.608,3.137,-98.5,.302,.444,5.723,stone);
    box('#474f4e',16.183+j*2.608,2.884,-98.5,.262,.109,1.536);
    box('#dbd8bd',16.183+j*2.608,2.819,-98.5,.191,.033,1.26);
    pane(16.441+j*2.26,1.033,-95.649,1.994,1.512,.058,0,'#43535c');
  }
  kerb(8.561,-95.996,23.686,-96.02);
  for(const z of [-96.462,-96.697])stripe(14.087,z,23.677,z,.076,gold);
}

export function prepareCallendar(data){
  // Replace the two generic crossing symbols with paint across the
  // actual split lanes and the ramp approach. The upper Walkway keeps
  // its own geometry and clearance.
  const c=data.crossings;
  for(let j=c.length-5;j>=0;j-=5)if((c[j]===-118.8&&c[j+1]===-121.5)||
    (c[j]===-134.6&&c[j+1]===-115.5))c.splice(j,5);
  // The high canopy covering the lane here was the top of the old
  // wall and its climbing plants, visible in both survey directions.
  for(let i=data.trees.length-4;i>=0;i-=4){
    const [x,z]=frame.local(data.trees[i],data.trees[i+1]);
    if(x>21.5&&x<24.256&&z< -118.92&&z> -155.15)data.trees.splice(i,4);
  }
  data.barriers=data.barriers.filter(r=>!(r.p[0]===-115.8&&r.p[1]===-48));
}

export function buildCallendar(world){
  const group=new THREE.Group();
  group.name='Callendar Road and Wells Way';
  for(const [name,build]of [
    ['Callendar Gate',gate],['Blackett court',loadingCourt],
    ['Callendar Road',parking],['Ayrton Road',bend],['Wells Way',wells],
    ['Alexandra Court · rear',rearCourt],
  ]){
    const f=streetKit(world,frame,name);
    build(f);group.add(f.finish());
  }
  return group;
}

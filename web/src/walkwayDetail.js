// The two outdoor stretches use different castings. The white-brick stretch
// faces north. On the ramp past the end of Sherfield the rail faces south.
// See docs/sherfield.md for the photographic and survey references.
import * as THREE from 'three';
import { BOX, CYL, part } from './geom.js';
export { walkPrints } from './walkwayArt.js';

const NAVY='#203d70', BLUE='#164b8b', PLUM='#85304d', ZINC='#989d9d';
export const GALLERY_DROP=.22, EEE_LIP=14.47, EEE_BASE=15.91;
export const NARROWS=132.2;
const RAMP=167.45, LEVEL=184.64, END=188.94;
const clamp=t=>Math.max(0,Math.min(1,t));

// u axis follows the Walkway. Work in its basis to keep the rendered slopes
// and the analytical walking surfaces coincident at every frame rate.
export function galleryLevels(f,paths,labLevel) {
  const {x,z}=f.at(0,0,0);
  const dx=Math.cos(f.a), dz=-Math.sin(f.a);
  return (px,pz)=>{
    if(px>50 || px< -146 || pz> -29 || pz< -65) return null;
    if(!paths.some(on=>on(px,pz)))return null;
    const u=(px-x)*dx+(pz-z)*dz;
    const v=-(px-x)*dz+(pz-z)*dx;
    return f.Y+labLevel(u,v)+GALLERY_DROP*(clamp((EEE_BASE-u)/(EEE_BASE-EEE_LIP))+clamp((u-RAMP)/(LEVEL-RAMP)));
  };
}

// The specified heights are the upper corners of the tread, not its centre.
export function tilted(f,colour,u0,u1,h0,h1,v,d,t) {
  const rz=Math.atan2(h1-h0,u1-u0);
  const centre=f.at((u0+u1)/2+t*.5*Math.sin(rz),(h0+h1)/2-t*.5*Math.cos(rz),v);
  f.walls.push(part(BOX,colour,{...centre,ry:f.a,rz,sx:Math.hypot(u1-u0,h1-h0),sy:t,sz:d}));
}

function brace(f,u,y,v,angle,width=.07) {
  // Apply the cross-slope in deck coordinates first (not a world X rotation).
  const g=BOX.clone().scale(width,.055,.38).rotateX(angle);
  f.walls.push(part(g,'#656c70',{...f.at(u,y,v),ry:f.a}));
  g.dispose();
}

function steel(f,start,end,v,{rise=()=>0,side=1,pitch=1.48,braceFeet=false}={}) {
  const {box,low}=f;
  const n=Math.round((end-start)/pitch), bay=(end-start)/n;
  const bar=(colour,y,h,w)=>tilted(f,colour,start,end,y+rise(start),y+rise(end),v,w,h);
  bar('#163962',.151,.081,.105);
  bar(BLUE,1.103,.084,.097);
  bar('#496b96',1.116,.012,.081);
  for(let i=0;i<=n;i++) {
    const u=start+bay*i;
    box(BLUE,u,rise(u)+.559,v,.06,1.11,.092);
    box('#7d8080',u,rise(u)+.036,v,.115,.068,.14);
    if(braceFeet&&i%2===0)brace(f,u,rise(u)+.16,v-side*.13,-side*.82);
    if(i===n)continue;
    const k=Math.max(1,Math.round(bay/(low?.196:.123)));
    for(let j=0;j<k;j++){
      const pos=u+(j+.5)*bay/k;
      box(j%4?'#235593':'#285895',pos,rise(pos)+.58,v,bay/k*(low?.75:.787),.91,.025);
    }
  }
}

function bin(f,u,v,sort) {
  const {box,print}=f;
  const ink=sort?'#28465c':'#282d32';
  box('#24292b',u,.432,v,.513,.767,.513);
  box('#14181b',u,.085,v,.556,.15,.553);
  box(ZINC,u,.139,v,.55,.018,.548);
  box('#11161a',u,.891,v,.446,.19,.45);
  box(ink,u,.806,v,.538,.034,.538);
  box(ink,u,1.007,v,.56,.088,.55);
  box(ink,u,1.088,v,.412,.089,.418);
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2;
    box(ink,u+.239*Math.cos(a)+.221*Math.sin(a),.912,v-.239*Math.sin(a)+.221*Math.cos(a),.065,.216,.084);
    box(sort?'#3474a9':'#545e65',u+.249*Math.sin(a),.886,v+.249*Math.cos(a),.414,.068,.019,f.walls,a);
    print(sort?'recycling':'waste',u+.261*Math.sin(a),.572,v+.261*Math.cos(a),.218,.283,a,.93);
  }
}

function board(f,u,i) {
  const {box,print,glow}=f;
  box('#485052',u,1.486,-.438,1.552,1.433,.056);
  box('#9d9d96',u,1.486,-.404,1.503,1.381,.021);
  print('board'+(i%3),u,1.487,-.386,1.456,1.338,0,.94);
  box('#bfc0bc',u,2.386,-.403,1.261,.145,.127);
  box('#777b7b',u,2.352,-.342,1.19,.081,.084);
  box('#fff6dc',u,2.312,-.345,1.159,.04,.095,glow);
}

export function westGallery(f) {
  const {box,L,sign,path,print}=f, start=NARROWS;
  // On the approach the shop wall ends. Lead a player following its edge
  // into the narrower, offset aisle before the first white brick pier.
  for(let i=0;i<15;i++) {
    const k=(i+1)/15, u=start-.75+.05*i;
    path(u-.001,u+.05,1.893-.753*k,true,.84*k);
  }
  path(start,L+.011,1.159,true,.85);
  const w=L-start;
  box('#ebeae3',start+w/2,1.413,-1.56,w,2.826,2.189);
  box('#47433c',start+w/2,.046,-.447,w,.092,.056);
  box('#535759',start,1.48,-1.638,.098,2.957,2.26);
  print('route',start-.055,1.578,-1.533,1.36,1.7,-Math.PI/2);
  box('#464948',start+w/2,.002,2.419,w,.02,.237);
  for(const v of [2.297,2.54])box('#878b86',start+w/2,.011,v,w,.018,.021);
  steel(f,start,L,2.715,{braceFeet:true,pitch:1.33});
  // Galvanised corrugated metal on narrow painted steel frames.
  box('#b7b6ae',start+w/2,2.838,1.14,w+.144,.116,3.603);
  box('#c5c4bd',start+w/2,2.848,2.939,w+.144,.271,.077);
  for(const v of [-.31,2.574]) {
    box('#5c4034',start+w/2,2.721,v,w,.127,.136);
    box('#80503c',start+w/2,2.681,v,w,.062,.166);
  }
  const bays=13, pitch=w/bays;
  for(let i=0;i<=bays;i++) {
    const u=start+pitch*i;
    box('#e4e2d9',u,2.572,1.156,.103,.192,3.287);
    for(const h of [2.478,2.667])box('#d6d5c9',u,h,1.15,.165,.021,3.281);
    box(BLUE,u,1.285,2.726,.118,2.57,.139);
    box('#2b5689',u,2.409,2.688,.159,.213,.215);
    if(!f.low && i<bays) {
      for(let k=0;k<12;k++)box('#a4a299',u+(k+.5)*pitch/12,2.766,1.128,.078,.047,3.006);
    }
    if(i%2===0&&i<bays) {
      box(PLUM,u+.144,1.261,-.424,.198,2.522,.082);
      print('walkway',u+.144,1.8,-.376,.191,1.284);
      board(f,u+2.15,i/2);
    }
    if(i===2||i===8)print('smoke',u+.675,1.654,-.449,.149,.225);
  }
  for(const u of [start+8.56,start+16.37,start+28.97])bin(f,u,2.176,u<150);
  const direction=(u,forward)=>sign(forward?'↑   Huxley Building':'↑   Sherfield Walkway',u+(forward?-.06:.06),2.347,1.097,2.564,.246,'#282e33',forward?-Math.PI/2:Math.PI/2);
  box('#252c32',start+.21,2.35,1.1,.109,.277,2.58);
  direction(start+.21,true);
  direction(start+.21,false);
  // The end of the brick return is visible from Wells Way below.
  box('#ababad',L-.096,-.491,.211,.247,.143,5.554);
  box('#b4b3ab',L-.009,1.387,-1.648,.094,2.786,2.291);
}

export function lowBridge(f) {
  const {box,L,glow,print,world,at,Y,path}=f;
  const floor=u=>GALLERY_DROP*clamp((u-RAMP)/(LEVEL-RAMP));
  // Last part is open to Wells Way on the left. The raised shelf on the
  // right ends just before the turn to the pair of automatic doors.
  for (const [a,b] of [[L,RAMP],[RAMP,LEVEL],[LEVEL,END]]) {
    const w=b-a;
    path(a-.008,b+.016,1.086,true,1.142,true);
    tilted(f,'#acaba2',a,b,floor(a),floor(b),1.18,2.988,.42);
    tilted(f,'#a5a49e',a,b,floor(a)+.012,floor(b)+.012,.104,.167,.036);
    steel(f,a,b,.004,{rise:floor,side:-1,pitch:1.31});
    tilted(f,'#d2d1cb',a,b,floor(a)-.057,floor(b)-.057,-.245,.122,.371);
    box('#c3c2be',(a+b)/2,3.065,1.878,w+.003,.39,4.341);
    box('#92928c',(a+b)/2,3.272,-.296,w,.048,.066);
  }
  const shelf=END-1.182, mid=(L+shelf)/2;
  box('#dddcd7',mid,.028,3.15,shelf-L,.836,1.772);
  box('#837b6d',mid,.449,3.15,shelf-L,.02,1.81);
  box('#d6d4ca',mid,1.488,2.83,shelf-L,2.999,.223);
  steel(f,L,shelf,2.314,{rise:()=>.463,pitch:1.31});
  for(let i=0;i<2;i++) {
    const x=L+4.09+i*8.971;
    box('#7a563d',x,1.625,2.667,5.817,2.23,.08);
    for(let j=0;j<6;j++){
      box('#c9773c',x+.948*(j-2.5),1.619,2.616,.939,2.189,.054);
      box('#976239',x+.948*(j-2.5),1.586,2.534,.055,.489,.093);
    }
    print('plant',x-.591,2.188,2.578,.471,.307);
  }
  const count=9, d=(END-L)/count;
  for(let i=0;i<=count;i++){
    const u=L+i*d;
    box('#1c4480',u,1.428+.5*floor(u),.036,.111,2.856-floor(u),.131);
    box('#d7d8ce',u,2.835,1.768,.138,.091,4.031);
    if(i<count) {
      const x=u+.5*d;
      box('#a29e8e',x,2.816,1.255,.94,.099,.193);
      box('#f8efc9',x,2.765,1.255,.892,.052,.143,glow);
    }
    if(i===3||i===7) {
      const {x,z}=at(u,0,1.38),h=Y-.418+floor(u)-world.heightAt(x,z);
      box('#b4b4ab',u,floor(u)-h/2-.394,1.38,.527,h+.14,.582);
      box('#9e9e93',u,floor(u)-.486,1.39,.65,.207,3.118);
    }
  }
  for(const u of [RAMP,LEVEL])box('#989689',u,floor(u)+.003,1.212,.072,.007,2.142);
  // A railing across the open edge of the return connects to the deck.
  box(BLUE,L,.548,-.076,.069,1.082,.771);
}


export function walkwayFittings(f,from,to) {
  const {box,print,walls,at,low,glow}=f;
  steel(f,from,38.6,2.683);
  steel(f,72.6,79.81,2.683);
  steel(f,106.56,to,2.683);
  const lamp=new THREE.SphereGeometry(.188,low?8:18,low?6:12);
  const lid=CYL(.088,.11,.06,12);
  for(let u=20;u<to-1;u+=6.2){
    walls.push(part(CYL(.031,.03,.108,8),'#656357',at(u,3.116,0)));
    walls.push(part(lid,'#dadbce',at(u,3.039,0)));
    walls.push(part(lamp,'#998f71',at(u,2.851,0)));
    // A small diffusing lens below the smoked globe.
    glow.push(part(CYL(.09,.059,.028,12),'#eadfc3',at(u,2.679,0)));
  }
  for(let i=0;i<16;i++){
    if((i>=4&&i<=6)||i===9)continue; // entrances to Penney and ACEX, clear glass at DSI
    const u=17.05+i*7.45, v=2.2;
    box(PLUM,u,1.575,v,.477,3.151,.472);
    box('#252526',u,.038,v,.493,.076,.493);
    box('#706565',u,.078,v,.494,.006,.492);
    print('walkway',u+.032,2.186,v-.24,.231,1.566,0,.74);
    if(i%3===1||i%3===2){
      const front=i%3===1?-1:1;
      box('#a6a9a5',u+front*.253,1.52,v,.034,.562,.416);
      box('#31343b',u+front*.269,1.52,v,.016,.513,.372);
      if(i%3===2)print('ball',u+front*.281,1.52,v,.35,.479,front*Math.PI/2,.97);
      else f.sign((i+2)%6,u+front*.281,1.52,v,.339,.48,NAVY,front*Math.PI/2);
    }
    if(!low) {
      const pos=u+1.87;
      box('#32312f',pos,3.131,1.65,.113,.071,.097);
      box('#211f1b',pos,3.054,1.65,.028,.093,.031);
      walls.push(part(CYL(.043,.053,.183,11),'#292927',{...at(pos-.046,2.948,1.65),ry:f.a,rz:-.77}));
      glow.push(part(CYL(.05,.05,.006,11),'#b4ad96',{...at(pos-.109,2.883,1.65),ry:f.a,rz:-.77}));
    }
  }
  const w=to-from,m=(to+from)/2;
  box('#c0c0b7',m,3.063,2.209,w,.222,.589);
  box('#adac9e',m,3.083,-1.078,w,.148,.077);
  box('#edefe5',m,3.052,-1.114,w,.078,.099);
  box('#c4c4bf',m,3.106,-2.14,w,.133,1.971);
  for(const u of [16.51,34.3,109.1,126.74])bin(f,u,2.201,u<19||u>116);
}

// The south windows turn away from the aisle round the ends of the cafés.
// Each return has individual aluminium glazing bars, a recessed cornice and
// a soffit, so the downlights sit outside the door rather than in the glass.
export function curvedFront(f,a,b,sign,door,colour,shop=false) {
  const {box,print,glow,glass}=f;
  const w=b-a, m=(a+b)/2, frame=shop?'#9ea09c':'#7f8380';
  box('#776b5b',m,1.49,-5.742,w,3.01,.078);
  box('#b7afa2',m,-.051,-4.179,w,.102,3.371);
  box('#e3dfd1',m,2.819,-4.035,w,.121,3.502);
  box('#c9c8c1',m,2.896,-2.573,w,.572,1.059);
  for(const x of [a,b])box('#898987',x,1.461,-4.329,.085,2.922,2.84);
  const begin=door-1.063,end=door+1.063;
  const reach=u=>2.583+.637*(1-clamp(Math.min(u-a,b-u)/3.4))**2;
  function bay(x0,x1,entry=false){
    const d0=entry?2.603:reach(x0),d1=entry?2.603:reach(x1);
    const x=(x0+x1)/2,v=(d0+d1)/2,span=Math.hypot(x1-x0,d1-d0);
    const rot=Math.atan2(d1-d0,x1-x0);
    const slat=(colour,h,depth,t,r,batch)=>box(colour,x+depth*Math.sin(rot),h,-v+depth*Math.cos(rot),span+.007,t,r,batch,rot);
    slat('#dddace',2.877,.119,.561,.281);
    slat('#403e35',2.608,.114,.061,.689);
    slat('#b0aca3',2.642,.424,.034,.056);
    slat('#676763',2.523,0,.13,.162);
    slat('#afb1a9',.061,0,.122,.122);
    slat('#79959c',1.264,0,2.396,.019,glass);
    if(!entry) {
      box(frame,x0,1.273,-d0,.074,2.546,.145,f.walls,rot);
      box('#c1c3bc',x0,1.318,-d0+.08,.04,2.45,.019,f.walls,rot);
      slat('#545854',.146,-.008,.042,.094);
      if(!shop) {
        slat('#b7b7ae',1.087,.018,.022,.012);
        slat('#b7b7ae',1.157,.018,.022,.012);
      }
    }
    if(Math.abs(x-door)>1.57 && Math.floor(x)%3===1){
      const pos=f.at(x,2.587,-v+.255);
      glow.push(part(CYL(.068,.07,.027,12),'#fff0ce',pos));
      for(let k=0;k<6;k++)box('#636762',x,2.815+k*.035,-v+.266,.221,.021,.015,f.walls,rot);
    }
  }
  for(const [lo,hi]of [[a,begin],[end,b]]) {
    const n=Math.ceil((hi-lo)/1.218);
    for(let i=0;i<n;i++)bay(lo+(hi-lo)*i/n,lo+(hi-lo)*(i+1)/n);
  }
  bay(begin,end,true);
  box('#323735',door,.008,-2.358,2.207,.016,.788);
  for(const o of [-1,0,1])box('#505958',door+o*1.058,1.222,-2.573,.087,2.445,.148);
  for(const o of [-1,1]) {
    const x=door+o*.524;
    for(const h of [.124,1.06,2.375])box('#939996',x,h,-2.558,1.015,h<.2?.244:.078,.097);
    box('#dbdad5',door+o*.146,1.013,-2.429,.041,.698,.049);
    for(const y of [.726,1.311])box('#7e807c',door+o*.146,y,-2.489,.043,.041,.115);
  }
  box(colour,door,2.833,-2.045,3.476,.424,.088);
  if(shop)print('extra',door,2.833,-1.992,2.349,.424);
  else f.sign(sign,door,2.828,-1.998,2.902,.344,colour);
  for(let u=a+1.14;u<b-.743;u+=2.041){
    box('#fff0d1',u,2.715,-4.272,1.22,.055,.159,glow);
    if(Math.abs(u-door)<1.897) {
      box('#534b43',u,1.165,-5.679,1.811,2.328,.058);
      box('#8d7962',u,2.067,-5.621,1.775,.217,.049);
      if(!shop)print('coffee',u,1.309,-5.639,1.206,1.105);
      continue;
    }
    if(shop)merchandise(f,u,-1,Math.floor(u),3.593,1.993);
    else {
      box('#5f4432',u,.432,-4.131,2.031,.863,.726);
      box('#a79076',u,.911,-4.119,2.039,.098,.852);
      box('#323532',u-.36,1.267,-4.06,.427,.568,.463);
      box('#b5b4a9',u-.36,1.299,-3.804,.341,.207,.061);
      box('#c79b54',u+.448,1.096,-3.788,.805,.207,.216);
      for(let k=0;k<6;k++)box(k%3?'#ac7848':'#d1ccc0',u+.13+k*.131,1.307,-3.788,.094,.223+.089*Math.sin(u+k),.092);
      print('coffee',u,1.804,-5.682,1.264,1.161);
    }
  }
  if(shop) {
    box('#dad5c9',door+1.619,1.646,-2.542,.488,.712,.023);
    print('hours',door+1.619,1.646,-2.525,.478,.697);
  }
}

export function merchandise(f,x,s,index,d=3.54,w=2.155) {
  const {box,print,glow}=f, food=s<0, cap=s*.203;
  const count=5;
  box('#3e403e',x,1.072,s*(d+.247),w,2.144,.093);
  for(let j=0;j<count;j++) {
    const h=.245+j*.387;
    box('#bcb8ac',x,h,s*d,w,.053,.447);
    box('#52504c',x,h,s*d-cap,w,.035,.05);
    print((food?'food':'stationery')+(index+j)%3,x,h+.209,s*(d-.126),w-.032,.363,undefined,.855);
    if(!f.low) {
      for(const k of [-1,0,1])box('#f8e7bc',x+k*.655,h,s*(d-.231),.154,.022,.009);
      box('#dac38b',x,h-.023,s*(d-.161),w-.138,.011,.06,glow);
    }
  }
  for(const z of [-1,1])box('#8e8c84',x+z*(w-.045)/2,1.099,s*d,.052,2.198,.46);
}

// The eastern face of the Electrical and Electronic Engineering Building.
// Origin is the mapped entrance. u increases northwards, v into Dalby Court.
// The Walkway passes through the recessed ground storey. See docs/faculty.md.
import * as THREE from 'three';
import {CYL, part} from './geom.js';

export const origin=[45.3,-73.99], angle=-1.6911;
const grey='#a4a7a6', black='#24292b', white='#deded9', blue='#143366';
const axis=-14.08, head=3.27, bay=6.16, pitch=3.9;

function upper(ctx,{put,solid}) {
  const {Y,glass,low}=ctx;
  const left=-39.3, width=65, mid=left+width/2, cap=46.44;
  const y0=Y+head, last=y0+pitch*9;
  put('#3a4246',mid,(y0+cap)/2,.59,width,cap-y0,1.69);
  solid(mid,.7,width,1.42,y0,cap);
  put('#c5c3bf',mid,y0-.05,.628,width,.092,1.892);
  // Nine ranks of windows over charcoal spandrels. Narrow opening lights
  // and the red seals belong immediately above the vision glass.
  const start=axis-3.5*bay;
  const tones=['#7693a2','#678394','#98a4a7','#5f737e','#97a9ab'];
  for(let k=0;k<9;k++) {
    const y=y0+k*pitch;
    put('#a8aaa8',mid,y+.016,1.523,width,.085,.188);
    put('#636a70',mid,y+.993,1.469,width,1.903,.132);
    put('#96776e',mid,y+1.974,1.512,width,.076,.103);
    put('#2b343a',mid,y+3.713,1.493,width,.353,.104);
    put('#914537',mid,y+3.558,1.536,width,.069,.087);
    put('#924534',mid,y+3.828,1.54,width,.058,.081);
    for(let i=0;i<40;i++) {
      const u=start+(i+.5)*bay/4, dark=(i*11+k*3)%14<2;
      const open=dark&&k>0&&k<7;
      const band=(i+Math.floor(i/4)+k*3)%5;
      const colour=open?'#36434b':k===0?'#4d636b':tones[band];
      put(colour,u,y+2.768,1.486,bay/4-.064,1.53,.093,glass);
      glass.at(-1).userData.treatment=5;
      if(!low) {
        put(open?'#101d25':tones[(band+1)%5],u,y+3.696,1.54,bay/4-.079,.2,.028,glass);
        glass.at(-1).userData.treatment=5;
        if(open)put('#93999b',u,y+3.488,1.682,bay/4-.062,.058,.342);
        if((i+3*k)%7===3)put('#60656a',u,y+.999,1.535,bay/4-.103,1.81,.009);
      }
    }
  }
  for(let i=0;i<=40;i++) {
    const u=start+i*bay/4, pier=i%4===0;
    put(pier?'#b5b2ad':grey,u,(y0+last)/2,1.535,pier?.586:.083,last-y0,pier?.344:.156);
    if(!pier || low)continue;
    for(const s of [-1,1])put('#a6a29d',u+s*.27,(y0+last)/2,1.691,.049,last-y0,.07);
    for(let k=0;k<9;k++)put('#8e8e89',u,y0+1.917+pitch*k,1.711,.57,.019,.012);
  }
  put('#aeaca6',(left+start)/2,(y0+last)/2,1.519,start-left,last-y0,.23);
  // One projecting two-bay enclosure, not a balcony on each storey.
  const box=axis+3*bay, ly=y0+3*pitch+.287;
  put('#44484c',box,ly,1.99,bay*2.22,1.65,1.09);
  put('#c4c1bb',box,ly,2.584,bay*2.22,1.69,.166);
  put('#787e7e',box,ly+.88,2.457,bay*2.23,.063,.62);
  for(let i=-9;i<=9;i++)put('#8d8d88',box+i*bay*.118,ly,2.678,.022,1.69,.042);
  for(const s of [-1,1])put('#b8b5ad',box+s*bay*1.111,ly,2.087,.135,1.689,1.15);
  // The set-back top floor has a blind section over the south core.
  const crest=cap-.748;
  put('#c0bfb7',mid,crest,1.34,width+.17,1.566,.932);
  put('#aaa9a4',mid,last+.52,1.384,width,1.044,.46);
  put('#c7c4bd',start+bay,last+1.924,1.465,bay*2,3.96,.583);
  put('#262e31',mid,last+2.014,1.44,width,1.985,.119);
  for(let i=0;i<40;i++) {
    const u=start+(i+.5)*bay/4;
    if(i>=8) {
      put('#51616b',u,last+1.613,1.517,bay/4-.05,1.034,.067,glass);
      put(grey,u-bay/8,last+1.731,1.58,.062,1.46,.149);
    }
    put('#81837e',u,crest,1.813,.024,1.476,.028);
  }
}

function colonnade(ctx,front,doors) {
  const {Y,parts,glass,low,glow}=ctx;
  const {at,put,solid,label}=front;
  const column=(u,v)=>{
    const [x,z]=at(u,v);
    const n=low?10:19;
    parts.push(part(CYL(.322,.322,head,n),'#e2e2db',{x,y:Y+head*.5,z}));
    parts.push(part(CYL(.333,.338,.138,n),'#8c9495',{x,y:Y+.069,z}));
    parts.push(part(CYL(.346,.331,.086,n),'#b9b7b1',{x,y:Y+head-.048,z}));
    solid(u,v,.609,.61,Y,Y+head);
    ctx.contacts.push({at,u,v,w:.66,d:.66});
  };
  for(const u of [-10.79,-3.11,3.28,9.41,15.57,21.73])column(u,1.011);
  // Horizontal laboratory windows on the recessed floor, with a kick plate,
  // a frosted band, rust-red fascia and two distinct dark door sets.
  for(const [a,b] of [[-11.32,-8.13],[-4.47,-2.06],[2.04,25.675],[-36.5,-17.02]]) {
    const n=Math.ceil((b-a)/1.551),w=(b-a)/n;
    put('#222b2e',(a+b)/2,Y+1.477,.108,b-a,2.957,.102);
    for(let j=0;j<n;j++) {
      const u=a+w*(j+.5);
      put(j%2?'#34444a':'#303b40',u,Y+1.463,.175,w-.046,2.712,.041,glass);
      glass.at(-1).userData.treatment=6;
      put(black,u-w*.5,Y+1.464,.209,.059,2.938,.102);
      put('#667374',u,Y+.828,.203,w-.054,.728,.018);
      if(!low)for(const h of [.948,1.473])for(let k=0;k<9;k++)
        put('#bfc5c0',u+(k-4)*w/9,Y+h,.216,.031,.031,.012);
    }
    for(const h of [.133,2.268,2.941])put(black,(a+b)/2,Y+h,.204,b-a,.077,.093);
    solid((a+b)/2,.055,b-a,.268,Y-.37,Y+head);
  }
  for(const [u,w] of [[-6.3,3.66],[0,4.11]]) {
    doors(ctx,front,u,Y,.143,w);
    solid(u,.093,w,.24,Y-.27,Y+2.8);
    put('#172327',u,Y+2.656,.211,w,.268,.183);
    put('#43494b',u,Y+.012,.739,w-.133,.024,1.116);
    put('#2e3334',u,Y+2.51,.318,.219,.052,.04);
    for(const s of [-1,1]) {
      put('#e0dfd9',u+w*.482*s,Y+1.411,.316,.133,2.82,.438);
      put('#a2a4a1',u+w*.405*s,Y+1.381,.251,.278,.373,.016);
      put('#455663',u+w*.405*s,Y+1.419,.265,.232,.197,.014);
      if(low)continue;
      for(let j=0;j<=10;j++)
        put('#252c2f',u+w*.208*s,Y+.022,.231+j*.101,w*.405,.012,.027);
    }
  }
  put('#bdbcb3',6.851,Y+2.841,1.05,36.897,.164,2.55);
  put('#c65344',6.851,Y+3.137,2.279,36.897,.628,.275);
  put('#823a29',6.851,Y+3.437,2.306,36.951,.056,.361);
  put('#7e382e',6.851,Y+2.826,2.351,36.951,.041,.209);
  label(2,.093,Y+3.135,2.428,6.941,.367);
  label(5,-6.335,Y+3.135,2.428,3.355,.327);
  for(let i=0;i<9;i++) {
    const u=-9.54+i*4.06;
    put('#746e5e',u,Y+2.749,1.52,.952,.068,.153);
    put('#fff1da',u,Y+2.711,1.52,.869,.013,.101,glow);
    if(!low)put('#93342b',u-1.83,Y+3.14,2.417,.013,.522,.014);
  }
  // The green return is behind the stair. There is a row of windows
  // between the lime canopy and the white passage marker.
  put('#bfbeb6',-27.03,Y+2.87,1.2,8.98,.177,2.862);
  put('#80ab3d',-27.03,Y+3.127,2.57,9.06,.541,.292);
  put('#597d28',-27.03,Y+3.425,2.51,9.114,.075,.422);
  label(4,-26.471,Y+3.121,2.729,4.751,.351);
  for(const u of [-29.922,-24.483])column(u,1.259);
  for(const u of [-29.463,-24.957]) {
    const [x,z]=at(u,1.713);
    parts.push(part(CYL(.324,.251,.853,10),'#204781',{x,y:Y+.427,z}));
    parts.push(part(CYL(.042,.063,.843,8),'#625143',{x,y:Y+1.247,z}));
    for(let j=0;j<3;j++)ctx.shrubs.push([x,Y+1.315+j*.283,z,.294-j*.042,j?'#4e6b2a':'#374d22']);
  }
}

const landingCentre=-27.21, landingSpan=6.044, landingEdge=4.82;
export function onGrantham(x,z) {
  const dx=x-origin[0],dz=z-origin[1];
  const r=dx*Math.cos(angle)+dz*Math.sin(angle),v=-dx*Math.sin(angle)+dz*Math.cos(angle);
  return Math.abs(r-landingCentre)<=landingSpan*.5 && v>=0 && v<=landingEdge;
}

// The Grantham entrance sits across the second flight. Set a second floor
// at +4.07, leaving the stair collision and the low passage intact below.
function grantham(ctx,front,doors) {
  const {Y,world}=ctx,{at,put,solid,floor}=front;
  const u=landingCentre,span=landingSpan;
  put('#abaab0',u,Y-.142,2.42,span,.264,4.873);
  put('#74736c',u,Y-.268,2.42,span-.063,.033,4.634);
  solid(u,2.415,span,4.876,Y-.274,Y-.036);
  floor(u,2.416,span,4.878,Y);
  world.granthamHeight=(x,z)=>onGrantham(x,z)?Y:null;
  for(let j=0;j<7;j++)put('#888a87',u,Y-.008,.38+j*.62,span,.019,.01);
  doors(ctx,front,u,Y,.314,2.386);
  put('#525555',u,Y+.01,.91,2.51,.02,1.212);
  for(const s of [-1,1]) {
    const end=u+s*(span/2-.046);
    put(black,end,Y+.107,2.129,.084,.093,3.92);
    put(black,end,Y+.997,2.129,.071,.089,3.92);
    for(let i=0;i<30;i++)put(black,end,Y+.519,.242+i*.131,.031,.912,.028);
    solid(end,2.115,.119,3.95,Y-.05,Y+1.034);
    solid(u+s*2.253,1.715,.628,.661,Y,Y+1.58);
  }
  ctx.contacts.push({at,u,v:.27,w:6,d:2.2});
  for(const s of [-1,1])for(const v of [2.26,3.15]){
    put('#ebefec',u+1.761*s,Y-.312,v,.103,.045,.648,ctx.glow);
  }
}

// Two independent painted signs. Draw the plan from the same footprints as
// the simulation. The two sheets share one texture and one draw call.
function directions(ctx,front) {
  const {Y,world,group}=ctx,{at,put,solid}=front;
  const sheet=document.createElement('canvas');
  sheet.width=1024;sheet.height=1024;
  const g=sheet.getContext('2d');
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const line=(str,x,y,size,col=blue,w=950,weight=600)=>{
    g.fillStyle=col;
    g.font=weight+' '+size+'px "Helvetica Neue", Arial, sans-serif';
    g.fillText(str,x,y,w);
  };
  // The access guide shows this later sign and right-hand pier directory.
  // The older panorama has a white panel and a freestanding map at the stair.
  const paper='#f5f6f1';
  fill(0,0,1024,1024,'#273344');
  fill(0,76,1024,85,'#933952');
  fill(0,76,1024,3,'#ac4b63');
  line('Sherfield Walkway',197,137,55,paper,845,500);
  line('↑',192,222,51,paper);
  line('Food and drink',253,214,25,paper,250,400);
  line('Shops',480,214,25,paper,192,400);
  line('Great Hall',659,214,25,paper,184,400);
  line('Dalby Court',27,326,27,paper);
  line('↑   Sherfield Building',27,366,15,paper);
  line('↑   Huxley Building',27,388,15,paper);
  fill(28,405,317,276,'#d2d7c0');
  g.save();g.beginPath();g.rect(28,405,317,276);g.clip();
  g.translate(166,570);g.scale(.537,.537);
  for(const b of world.data.buildings) {
    if((b.m && world.data.facades?.[b.fs]?.name!=='Electrical & Electronic Engineering Building') ||
      Math.abs(b.r[0][0])>375 || Math.abs(b.r[0][1])>350)continue;
    g.beginPath();
    for(const r of b.r) {
      g.moveTo(r[0],r[1]);
      for(let i=2;i<r.length;i+=2)g.lineTo(r[i],r[i+1]);
      g.closePath();
    }
    g.fillStyle=world.data.facades?.[b.fs]?.name?'#4d6788':'#afb2a7';
    g.fill('evenodd');
  }
  g.fillStyle='#ef4d34';g.beginPath();g.arc(...at(axis+2.88,1.69),9,0,2*Math.PI);g.fill();
  g.restore();
  fill(28,696,9,9,'#ef4d34');
  line('You are here',46,705,12,paper);
  const names=['Abdus Salam Library','Beit Hall','Bessemer Building','Blackett Laboratory',
    'Chemistry','City and Guilds','Dalby Court','Dangoor Plaza','Electrical Engineering','Faculty Building',
    'Grantham Institute','Huxley Building','Main Entrance','Prince’s Gardens','Queen’s Lawn','Queen’s Tower',
    'Royal School of Mines','Sherfield Building','Skempton Building','Union'];
  for(let i=0;i<names.length;i++) {
    const x=i<10?28:193,y=742+(i%10)*20;
    line(String(i+1).padStart(2,'0'),x,y,10,'#9bc9e6');
    line(names[i],x+20,y,11,paper,133,400);
  }
  line('© OpenStreetMap contributors',27,985,10,paper,317,400);
  const pos=[],uv=[],idx=[];
  const board=(u,v,y,w,h,xp,yp,pw,ph)=>{
    const base=pos.length/3;
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]) {
      const [x,z]=at(u+(s-.5)*w,v);
      pos.push(x,y+(t-.5)*h,z);
      uv.push((xp+s*pw)/1024,1-(yp+ph*(1-t))/1024);
    }
    idx.push(base,base+1,base+2,base,base+2,base+3);
  };
  // Full-bay direction panel with shadow reveal and two nested lintels.
  put('#93958f',axis,Y+4.168,1.717,5.703,1.546,.161);
  put('#283344',axis,Y+4.291,1.885,5.689,1.419,.184);
  board(axis,1.986,Y+4.291,5.676,1.412,2,2,1020,255);
  put('#b3b5b5',axis,Y+3.454,1.438,5.65,.231,.636);
  put('#e6e6de',axis,Y+3.255,1.001,5.55,.257,1.211);
  put('#d8dad7',axis,Y+2.953,1.01,5.144,.542,.793);
  put('#292d2d',axis-1.867,Y+2.89,1.413,.241,.209,.041);
  put('#575956',axis-1.851,Y+2.877,1.441,.112,.099,.028);
  put('#101719',axis-1.851,Y+2.877,1.467,.071,.064,.033);
  for(const s of [-1,1]) {
    const u=axis+2.709*s;
    put(white,u,Y+1.68,.813,.531,3.364,1.561);
    put('#b3b8b3',u+.173*s,Y+1.671,1.602,.012,3.307,.031);
    put('#323938',u,Y+.061,.822,.548,.122,1.561);
    solid(u,.784,.549,1.51,Y-.069,Y+3.34);
  }
  const u=axis+2.963,v=1.656;
  put('#222c36',u,Y+1.289,v,.996,2.578,.108);
  put('#899096',u,Y+.031,v,.998,.062,.151);
  for(const s of [-1,1])put('#b3b9b4',u+.488*s,Y+1.28,v,.021,2.56,.128);
  board(u,v+.058,Y+1.329,.954,2.516,2,275,370,743);
  solid(u,v,1.0,.117,Y,Y+2.58);
  ctx.contacts.push({at,u,v,w:.96,d:.168});
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  const mesh=new THREE.BufferGeometry();
  mesh.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  mesh.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  mesh.setIndex(idx);mesh.computeVertexNormals();
  const signs=new THREE.Mesh(mesh,new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:'#585858'}));
  signs.name='Dalby Court · Walkway directions and directory';
  group.add(signs);
}

export function electrical(ctx,frame,doors) {
  const {Y}=ctx,front=frame(ctx,origin,angle);
  const {put}=front;
  // The through-passage has its own wearing surface. Leave room in the
  // podium for the short fall to the Sherfield gallery at the west exit.
  const subfloor=Y-.27;
  put('#a8aba9',-6.8,(subfloor-1.82)/2,-9.76,65.44,subfloor+1.82,19.52);
  for(const [a,b] of [[-39.52,-18.283],[-13.449,25.92]]) {
    put('#a8aba9',(a+b)/2,Y-.135,-9.76,b-a,.27,19.52);
  }
  put('#a8aba9',-15.866,Y-.137,-8.935,4.834,.266,17.87);
  put('#b9bcb6',-6.8,Y+2.788,-9.76,65.44,.157,19.52);
  for (const [lo,hi] of [[-39.46,-19.28],[-10.84,25.86]]) {
    put('#8b918f',(hi+lo)/2,Y+1.36,-9.76,hi-lo,2.72,19.48);
  }
  upper(ctx,front);
  colonnade(ctx,front,doors);
  directions(ctx,front);
  grantham(ctx,front,doors);
}

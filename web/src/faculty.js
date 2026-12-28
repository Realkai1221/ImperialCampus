// Faculty Building, Dalby Court. Local u follows the north wall eastwards,
// v points towards Skempton. Coordinates and visual estimates in docs/dalby.md.
import * as THREE from 'three';
import {CYL,part,mergeParts,rgb} from './geom.js';
import {entranceGlass,elevation} from './reflections.js';
import {automaticDoor} from './doors.js';

export const TILT=-.1195, NW=[61.45,-57.3], WIDTH=36.4, DEPTH=27.3;
const c=Math.cos(TILT),s=Math.sin(TILT);
export const faculty=(u,v)=>[NW[0]+c*u-s*v,NW[1]+s*u+c*v];
export const footprint=[NW,faculty(WIDTH,0),faculty(WIDTH,DEPTH),faculty(0,DEPTH)];
export const facultyViews=footprint.map((p,i)=>elevation(footprint[(i+1)%4],p,4.07,18.68,65));
export const bay=WIDTH/27, row=.91, entrance=bay*3.5, lintel=4.07+3*row;
const steel='#818885',ink='#222831',aluminium='#b9c1c2';
const coords=(x,z)=>[(x-NW[0])*c+(z-NW[1])*s,(z-NW[1])*c-(x-NW[0])*s];

// The court continues around the NW corner, above the service level.
// Follow the diagonal without paving over the ramp. The two short edges
// under the glazing meet the side of the stair along the EEE building.
export const westTerrace=[
  ...faculty(20.22,.21),...faculty(17.44,.16),
  ...faculty(16.83,1.06),...faculty(.91,11.23),
  ...faculty(-.08,11.83),...faculty(-9.49,15.38),
  // Ends of the open crossing for Grantham, perpendicular to EEE.
  53.33355,-44.50905,52.45930,-50.49137,51.4,-57.74,
];
export function atFacultyWall(x,z) {
  const [u,v]=coords(x,z);
  return u>-.12&&v>-.64&&u<21.32&&v<12.2;
}

// The blue pattern runs across the north elevation in horizontal courses.
// Read from the court, from the parapet down to the paving, east to west.
// '.' is vision glass, 'i' is the darker clear glass at the west corner.
// The blue enamel has three values. The supplementary faces use the same
// palette with a greater extent of shade on the southern elevation.
export const courses=[
  '111111111111111111111111111',
  '0022..2.001..01.2..01....ii',
  '22..0..2.01..00...02i11..ii',
  '2..00..111..2..2110ii.1iii0',
  '1101..10011.1001.00.0..110i',
  '....11111.12.001.1..i11iiii',
  '.12..00.22..0..1...i.10ii.0',
  '1..01..1.00...11..11i..110i',
  '...11.1.11..1..1..1i..0ii.0',
  '.11.11.0.1..111.11..i..1i.0',
  '1101.1111111111111111100000',
  '1...1....11..1.....0...iiii',
  '.1..1.1...1.....1i..0...iii',
  '111111111111110000000000000',
  '...00..1..1...ii.00i..i...0',
  '...0.11.i..1.ii00ii..i....i',
];
const colours=['#0c1d58','#103eb6','#1749a5','#1b3039','#142530','#233840'];
function panelAt(face,i,j) {
  if(face===0)return courses[15-j][26-i];
  const span=face%2===1?20:27;
  const offset=(i+face*5)%span;
  const code=courses[15-j][offset];
  if(j===15||j===3||j===7||j===11)return (face===3?'0':'1');
  if(face===2&&(offset+2*j)%7===1)return '2';
  return code;
}

// Single-sided panes with a narrow silicone joint in the fragment shader.
// The indexed rows on the north elevation continue through the blind zone
// above the offices. At the ramp mouth the bottom three rows stop entirely.
function skin(ctx) {
  const {Y}=ctx;
  const pos=[],colour=[],normals=[],treatment=[];
  function pane(k,a,b,lo,hi,code) {
    const start=footprint[k],theta=TILT+k*Math.PI/2;
    const x=Math.cos(theta),z=Math.sin(theta);
    const clear=code==='.'||code==='i';
    const tint=clear?(code==='i'?4:(Math.floor(a*8+lo*3)%3===0?5:3)):Number(code);
    const col=rgb(colours[tint]);
    for(const [u,y] of [[a,lo],[a,hi],[b,lo],[a,hi],[b,hi],[b,lo]]) {
      pos.push(start[0]+x*u+z*.043,y,start[1]+z*u-x*.043);
      colour.push(...col);
      normals.push(z,0,-x);
      treatment.push(clear?(tint===4?4:3):1);
    }
  }
  for(let k=0;k<4;k++) {
    const n=k%2?20:27,w=k%2?DEPTH/n:bay;
    for(let j=0;j<16;j++)for(let i=0;i<n;i++) {
      if(j<3) {
        if(k===0&&((i>=2&&i<5)||(i>=15&&i<22)))continue;
        if(k===3&&i>=6&&i<11)continue;
      }
      pane(k,w*i,w*(i+1),Y+j*row,Y+(j+1)*row,panelAt(k,i,j));
    }
  }
  const g=new THREE.BufferGeometry();
  for(const [name,values] of [['position',pos],['normal',normals],['color',colour]])
    g.setAttribute(name,new THREE.Float32BufferAttribute(values,3));
  g.setAttribute('treatment',new THREE.Uint8BufferAttribute(treatment,1));
  ctx.glass.push(g);
}

// The main entrance is set into the glazing, close to the NW corner.
// There is a double automatic outer door and a closed inner leaf.
function vestibule(ctx,frame) {
  const {world,group,parts,glow,Y,low}=ctx;
  const front=frame(ctx,faculty(entrance,0),TILT+Math.PI);
  const {put,solid,label}=front;
  const aside=bay*1.5, clear=1.05, inner=.9, depth=2.62;
  const side=(aside-clear/2)/2;
  const film=[];
  const glass=(u,y,v,w,h,depth=.017)=>put('#50757c',u,y,v,w,h,depth,film);
  const frameCol='#263039';
  put('#3a4245',0,Y+.024,.004,2*aside,.046,.25);
  put('#5c5d5a',0,Y+.012,-depth/2,aside*2,.025,depth);
  for(const sign of [-1,1]) {
    const u=(side+clear/2)*sign;
    glass(u,Y+1.325,.064,2*side,2.61);
    solid(u,.024,2*side,.125,Y-.22,lintel);
    for(const p of [clear/2+.018,1.278,aside-.027])
      put(frameCol,p*sign,Y+1.325,.066,.046,2.66,.085);
    for(const v of [-.831,-2.07]) {
      const h=v< -1?1.13:1.47;
      put('#6b6961',sign*aside,Y+1.34,v,.064,2.67,h);
    }
    solid(sign*aside,-depth/2,.106,depth,Y-.41,lintel);
    put('#81959d',u,Y+1.238,.082,.173,.23,.012);
    for(const h of [.861,1.421])for(let j=0;j<9;j++)
      put('#adbcb9',sign*(.612+j*.162),Y+h,.078,.031,.033,.009);
    // Sidelights of the inner screen. The solid below it closes access
    // into the administrative offices while preserving the view in.
    glass(sign*(aside+inner*.5)*.5,Y+1.258,-depth,aside-inner*.5,2.51);
    for(const a of [inner/2,1.3,aside-.039])
      put(frameCol,a*sign,Y+1.283,-depth,.059,2.566,.09);
    for(const h of [.07,2.51])put(steel,u,Y+h,.06,side*2,.051,.08);
    put('#cccac0',sign*(aside+.018),Y+1.31,-4.32,.13,2.62,3.55);
    if(!low)for(let k=0;k<5;k++)put('#a2a39d',sign*(aside-.033),Y+1.317,-.331-k*.515,.019,2.63,.037);
  }
  glass(0,Y+1.252,-depth+.042,inner,2.43);
  put(steel,.33,Y+1.23,-depth+.114,.038,1.26,.045);
  for(const h of [.05,2.513])put(ink,0,Y+h,-depth,2*aside,.097,.094);
  solid(0,-depth-.27,2*aside,.58,Y-.42,lintel);
  put('#343b41',0,Y+2.626,.056,2*aside,.203,.192);
  put('#15191f',0,Y+2.56,.173,.216,.066,.068);
  put(ink,-.693,Y+.838,-depth+.103,.142,.181,.049);
  put('#67b9ab',-.693,Y+.881,-depth+.13,.086,.012,.013);
  put('#31383b',0,Y+.032,-1.41,2.055,.021,2.34);
  if(!low)for(let j=0;j<39;j++)put('#212527',0,Y+.045,-.275-j*.058,2.037,.006,.019);
  put('#a5a298',0,lintel-.067,-3.21,4.26,.119,6.29);
  put('#716964',0,Y+.017,-4.221,4.23,.034,3.24);
  put('#ab906f',0,Y+1.348,-5.919,4.17,2.71,.12);
  for(let i=0;i<8;i++)put('#775f4b',-1.95+i*.527,Y+1.344,-5.851,.015,2.684,.017);
  put('#5e3624',-.943,Y+1.123,-5.817,1.15,2.25,.078);
  put('#4b4140',1.382,Y+.569,-4.314,1.43,1.138,.841);
  put('#c1b799',1.38,Y+1.165,-4.326,1.53,.082,.961);
  for(const v of [-.69,-1.97,-3.41,-5.11])
    put('#fff3d5',0,lintel-.147,v,1.719,.039,.107,glow);
  const views=world.quality==='high'?[facultyViews[0]]:null;
  const panes=new THREE.Mesh(mergeParts(film),entranceGlass(new THREE.MeshPhongMaterial({
    color:'#57858c',shininess:89,specular:'#d7e2ec',transparent:true,opacity:.34,depthWrite:false,
  }),views));
  panes.name='Faculty Building · entrance sidelights';
  group.add(panes);
  // A dark, flush name panel over the glazing. No projecting canopy.
  put('#3a3c59',0,Y+3.164,.054,2*aside,.858,.035);
  label(0,0,Y+3.168,.076,2.375,.246);
  automaticDoor(world,group,{centre:front.at(0,.038),axis:[-c,-s],sill:Y,
    width:clear,height:2.524,views,name:'Faculty Building · outer doors'});
  front.floor(0,-1.2,aside*2,3.53,Y);
  world.inFacultyLobby=(x,z)=>{
    if(x<61||x>71||z< -61||z> -54)return false;
    const [u,v]=coords(x,z);
    return Math.abs(u-entrance)<=aside&&v>0&&v<depth;
  };
  // Square zinc planters, lavender and shaped trees, one on either side.
  for(const sign of [-1,1]) {
    const u=(aside+.52)*sign;
    solid(u,.541,.878,.869,Y,Y+.843);
    put('#302f30',u,Y+.049,.541,.818,.092,.811);
    put('#514e4d',u,Y+.451,.541,.879,.802,.871);
    put('#2b2624',u,Y+.855,.541,.819,.016,.811);
    const [x,z]=front.at(u,.539);
    parts.push(part(CYL(.026,.047,1.002,9),'#69513b',{x,y:Y+1.356,z}));
    for(let i=0;i<10;i++) {
      const a=i*2.4;
      ctx.shrubs.push([x+.18*Math.cos(a),Y+1.816+.147*Math.sin(i*1.7),z+.195*Math.sin(a),.319,'#406229']);
    }
    if(!low)for(let j=0;j<46;j++) {
      const v=.539+.328*Math.sin(j*2.39),a=u+.345*Math.cos(j*2.41);
      const h=.11+.092*Math.sin(j*3.54)**2;
      put('#485d2a',a,Y+.86+h/2,v,.017,h,.018,parts,.42*Math.sin(j));
      put(j%2?'#897398':'#746292',a,Y+.86+h,v,.023,.066,.026);
    }
  }
}

// Blue and lime stool groups turn the corner, leaving a continuous route
// parallel to the west glazing and the head of the Grantham stairs.
function seats(ctx,frame) {
  const {Y,low,parts}=ctx;
  const {solid}=frame(ctx,NW,TILT);
  const shell=new THREE.LatheGeometry([
    new THREE.Vector2(.001,.028),new THREE.Vector2(.381,.028),
    new THREE.Vector2(.424,.061),new THREE.Vector2(.441,.362),
    new THREE.Vector2(.429,.441),new THREE.Vector2(.36,.472),new THREE.Vector2(.001,.474)
  ],low?9:18);
  for(const [u,v,lime] of [
    [-.934,.811],[-1.83,.923],[-1.014,1.706],[-2.226,1.735],[-.94,2.67],
    [-1.132,5.23],[-2.046,5.721,1],[-1.106,6.159,1],[-2.19,6.763,1],
    [-.975,7.301,1],[-1.808,7.796],[-3.311,9.498,1],[-4.248,9.694,1],
    [-5.179,10.484,1],[-4.283,10.682,1],[-3.311,10.613,1],
  ]) {
    const [x,z]=faculty(u,v),angle=u+v*1.73;
    const col=lime?'#98b942':'#123980';
    parts.push(part(shell,col,{x,y:Y-.027,z,ry:angle,sx:1.133,sz:.892}));
    solid(u,v,.796,.775,Y,Y+.463);
  }
  shell.dispose();
}

export function buildFaculty(ctx,frame) {
  const {Y,low}=ctx;
  const {put,solid}=frame(ctx,NW,TILT);
  const top=Y+row*16;
  // The floor above the public passage is continuous. Close only the two
  // flanking cores below it, so both ends of the sloping path stay open.
  put('#172335',WIDTH/2,(top+lintel)/2,DEPTH/2,WIDTH,top-lintel,DEPTH);
  solid(WIDTH/2,DEPTH/2,WIDTH,DEPTH,lintel,top+.107);
  put('#666966',WIDTH/2,top+.014,DEPTH/2,WIDTH+.075,.082,DEPTH+.075);
  put('#989d9b',WIDTH/2,top+.071,DEPTH/2,WIDTH-.17,.022,DEPTH-.169);
  put('#aaa9a1',WIDTH/2,lintel-.016,DEPTH/2,WIDTH+.084,.027,DEPTH+.084);
  put('#858682',11.948,top+.738,7.672,4.38,1.334,2.519);
  if(!low)for(let i=0;i<10;i++)
    put('#53565a',11.948,top+.19+.113*i,6.38,4.29,.054,.076);
  for(let j=0;j<18;j++)put('#797a75',.981+j*2.03,lintel-.036,DEPTH/2,.023,.017,DEPTH);
  for(const [u,v,w,d] of [[28.3,20.6,14.2,12.6],[34.943,11.86,2.74,12.76]]) {
    put('#556570',u,(lintel-2)/2,v,w,lintel+2,d);
    solid(u,v,w,d,-2,lintel);
  }
  // Short glazed returns enclose both lower floors. Keep a 4.05 m
  // opening in the court face for the actual draught lobby.
  for(const [from,to] of [[0,bay*2],[bay*5,bay*15],[bay*22,WIDTH]]) {
    const u=(from+to)/2;
    const lo=from>20?-1:Y-.33;
    solid(u,.052,to-from,.15,lo,lintel);
    put('#152638',u,(lintel+lo)/2,.064,to-from,lintel-lo,.087);
    if(from>20) {
      put('#59636e',u,(Y+lo)/2,-.042,to-from,Y-lo,.061);
      for(let j=0;j<5;j++)put('#353c42',from+1.36*j+.43,Y-2.58,-.094,.918,3.829,.063);
    }
  }
  solid(.035,5.503,.159,11.06,-1.22,lintel);
  put('#1e2a34',.049,5.314,5.45,.092,2.97,10.93);
  // The other two faces sit above a strip of metal soffit and a screened
  // service storey. Leave the concrete piers clear to see between them.
  for(const [corner,length] of [[1,DEPTH],[2,WIDTH]]) {
    const flank=frame(ctx,footprint[corner],TILT+corner*Math.PI/2);
    flank.put('#bdc5c2',length/2,Y-.106,.012,length+.08,.216,.326);
    flank.put('#3e484e',length/2,2.778,.835,length,2.238,1.26);
    const bars=low?12:23;
    for(let i=0;i<bars;i++)
      flank.put(i%2?'#666e72':'#727c7b',length/2,1.725+2.108*i/bars,.148,length,.974/bars,.152);
    for(let u=1.01;u<length;u+=5.3926) {
      flank.put('#797b78',u,.354,.83,.351,3.229,.39);
      flank.solid(u,.83,.357,.414,-1.47,1.89);
    }
    flank.solid(length/2,.65,length,.881,1.639,lintel);
    flank.put('#243039',length/2,5.414,.19,length,2.742,.098);
  }
  // Angled jambs where the north cladding stops over the timber ramp.
  for(const u of [bay*15,bay*22])put('#5e6264',u,4.197,.038,.127,5.203,.195);
  skin(ctx);
  vestibule(ctx,frame);
  seats(ctx,frame);
}

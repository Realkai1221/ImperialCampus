// The College and the mansion block opposite have independent axes and
// a 1.2 m fall along the street. Local +z points out towards the pavement.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts } from './geom.js';
import { masonryMaterial } from './queenstower.js';
import { sashGlass, roomPane } from './glazing.js';

const MUSIC=[-18.3,-155.1,Math.atan2(1.2,10.4)-Math.PI];
const COURT=[44,-187.7,Math.atan2(8.6,79.6)];
const RED='#9c4838', DEEP='#823c34', CLAY='#c05f47', IVORY='#eee5d2', PORTLAND='#d5c8b6',
  SHADOW='#ab9987', SLATE='#46505d', LEAD='#666c71', WHITE='#f7f1e8', IRON='#1d2427';
const PANE=['#38515e','#354752','#536471','#566878','#384556','#536477'];
const ARCH=new THREE.TorusGeometry(1,.092,4,16,Math.PI);
const SIMPLE_ARCH=new THREE.TorusGeometry(1,.092,3,9,Math.PI);
const LIGHT=new THREE.CircleGeometry(1,16,0,Math.PI);
const DISC=new THREE.CircleGeometry(1,20);
const RING=new THREE.TorusGeometry(1,.14,4,12);
const GLOBE=new THREE.IcosahedronGeometry(1,1);
const SIMPLE_GLOBE=new THREE.IcosahedronGeometry(1,0);
const PYRAMID=CYL(.001,Math.SQRT1_2,1,4).rotateY(Math.PI/4);
const DRUM=CYL(1,1,1,10);
const CONE=CYL(.018,1,1,10);

// Retain the original footprints for collision, shadows and the map. Recess
// only the generated front wall behind the new openings and pitched roof.
export function prepareRoyalMusic(data) {
  for(const b of data.buildings) {
    const p=b.r[0];
    const music=(p[0]===-38 && p[1]===-153.5) || (p[0]===-45.4 && p[1]===-144.7)
      || (p[0]===-32.2 && p[1]===-152.3);
    const court=(p[0]===-2.8 && p[1]===-237.1) || (p[0]===1.2 && p[1]===-250.6);
    if (!music && !court) continue;
    const [x,z,a]=music ? MUSIC : COURT, c=Math.cos(a),s=Math.sin(a);
    b.c=music ? '#a64d39' : '#a6503e';
    b.rc=SLATE;
    if(music && b.m>=22) {
      // The last scan volume approximated a slate ridge as an entire storey.
      b.walkwayShell=[];
      continue;
    }
    const r=p.slice();
    const setback=music ? -4.25 : -2.55;
    for(let i=0;i<r.length;i+=2) {
      const v=(r[i]-x)*s+(r[i+1]-z)*c;
      if(v>setback) {
        // A small residual depth keeps the original contour simple.
        r[i]+=(setback-v)*s*.98;
        r[i+1]+=(setback-v)*c*.98;
      }
    }
    b.walkwayShell=[{...b, r:[r,...b.r.slice(1)]}];
  }
  // The crowns at the college doorway and right-hand entrance are the old
  // canopy and lamps. The large trees on the pavement opposite stay in place.
  for(let j=data.trees.length-4;j>=0;j-=4) {
    const x=data.trees[j],z=data.trees[j+1];
    if((x===-18.6 && z===-158.5)||(x===-26.7 && z===-155.7)) data.trees.splice(j,4);
  }
}

function elevation(world,frame,name) {
  const [x,z,a]=frame,c=Math.cos(a),s=Math.sin(a),low=world.quality==='low';
  const group=new THREE.Group();
  group.rotation.y=a;
  group.position.set(x,0,z);
  group.name=name;
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  function block(u,v,w,d,top) {
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+i*w/2,v+j*d/2)), -4,top);
  }
  const brick=[],stone=[],glass=[],details=[],frames=[],t=new THREE.Object3D();
  const shape=(batch,geometry,col,x,y,z,sx,sy,sz,rz=0,ry=0,rx=0)=>
    batch.push(part(geometry,col,{x,y,z,sx,sy,sz,rz,ry,rx}));
  const wall=(col,x,y,z,w,h,d)=>shape(brick,BOX,col,x,y,z,w,h,d);
  const ashlar=(col,x,y,z,w,h,d)=>shape(stone,BOX,col,x,y,z,w,h,d);
  const trim=(col,x,y,z,w,h,d,rz=0,ry=0,rx=0)=>{
    t.position.set(x,y,z);
    t.scale.set(w,h,d);
    t.rotation.set(rx,ry,rz,'YXZ');
    t.updateMatrix();
    frames.push([col,t.matrix.clone()]);
  };
  const deco=(geo,...args)=>{
    if(low && geo===ARCH) geo=SIMPLE_ARCH;
    if(low && geo===GLOBE) geo=SIMPLE_GLOBE;
    shape(details,geo,...args);
  };
  function window(x,y,v,w,h,id,lights,curve=0,frame=WHITE,stoneTrim=false) {
    const col=roomPane(PANE[Math.abs(id)%PANE.length],(id+Math.round(y))%4===0);
    const bottom=y-h/2, head=y+h/2-curve;
    trim('#413737',x,(head+bottom)/2,v+.035,w+.17,h-curve+.14,.11);
    shape(glass,BOX,col,x,(head+bottom)/2,v+.108,w,h-curve,.05);
    if(curve) {
      shape(glass,LIGHT,col,x,head,v+.128,w*.51,curve,1);
      deco(ARCH,stoneTrim?IVORY:CLAY,x,head,v+.147,w*.555,curve*1.05,1.1);
    }
    for(let j=0;j<=lights;j++){
      const edge=j===0 || j===lights;
      const dx=j/lights-.5;
      const ext=curve*Math.sqrt(Math.max(0,1-dx*dx*4));
      trim(edge && !stoneTrim ? WHITE : frame,x+dx*w,(head+bottom+ext)/2,v+.16,
        stoneTrim ? .095 : .057,head-bottom+ext,.085);
      if(edge && stoneTrim) trim(PORTLAND,x+dx*(w+.26),(head+bottom)/2,v+.128,.173,head-bottom+.18,.24);
    }
    const cross=head-Math.max(0,h*.285-curve);
    trim(frame,x,cross,v+.172,w,stoneTrim ? .103 : .068,.088);
    if(!low) for(let j=0;j<lights;j++) {
      const u=(j+.5)/lights-.5;
      const h1=head-cross+curve*Math.sqrt(1-4*u*u);
      trim(frame,x+u*w,cross+h1*.5,v+.159,.026,h1,.041);
    }
    trim(IVORY,x,bottom-.065,v+.152,w+.49,.142,.39);
    if(!curve) trim(stoneTrim?PORTLAND:CLAY,x,head+.077,v+.093,w+.39,.167,.19);
  }
  // Return windows face along the street. Keeping them in the same batches
  // makes the projecting towers readable from the two ends of the walk.
  function sideWindow(x,y,z,w,h,i) {
    const d=distance=>x+Math.sign(x)*distance;
    trim('#372929',d(.041),y,z,.1,h+.166,w+.151);
    shape(glass,BOX,roomPane(PANE[i%6],i%4===0),d(.095),y,z,.048,h,w);
    for(const s of [-1,1]){
      trim(IVORY,d(.111),y,z+s*(w*.5+.059),.225,h+.352,.145);
      trim(PORTLAND,d(.144),y+s*(h*.5+.092),z,.307,.184,w+.393);
    }
    trim(WHITE,d(.137),y+h*.237,z,.087,.074,w);
    trim(WHITE,d(.137),y,z,.088,h,.069);
  }
  function railing(left,right,v,y) {
    const w=right-left,m=(right+left)/2;
    ashlar(SHADOW,m,y-.58,v,w,1.31,.32);
    trim(PORTLAND,m,y+.099,v,w,.15,.4);
    for(const h of [.31,1.08]) trim(IRON,m,y+h,v,w,.06,.075);
    const n=Math.ceil(w/(low ? .182 : .151));
    for(let i=0;i<=n;i++) {
      const post=i%13===0 || i===n, u=left+w*i/n;
      trim(IRON,u,y+.676,v,post ? .079 : .029,post?1.203:1.066,post ? .079 : .029);
      if(post) deco(GLOBE,IRON,u,y+1.29,v,.077,.095,.077);
    }
    block(m,v,w,.32,y+1.19);
  }
  function finish() {
    const panes=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffc689',emissiveIntensity:0});
    sashGlass(panes,low);
    world.nightHooks.push(n=>{panes.emissiveIntensity=.53*n;});
    for(const [arr,material,label] of [[brick,masonryMaterial(true,'queens-tower-brick-v2'),'Red brick'],
      [stone,masonryMaterial(false,'queens-tower-stone-v2'),'Stonework'],
      [glass,panes,'Glazing'],[details,world.propMat,'Carved details']]) {
      const m=new THREE.Mesh(mergeParts(arr),material);
      m.name=label;
      m.receiveShadow=true;
      m.castShadow=arr!==glass && (arr===brick || !low);
      group.add(m);
    }
    const bars=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),frames.length);
    bars.name='Mullions, dressings and railings';
    frames.forEach(([col,m],i)=>{bars.setMatrixAt(i,m);bars.setColorAt(i,new THREE.Color(col));});
    bars.receiveShadow=true;
    bars.castShadow=!low;
    group.add(bars);
    return group;
  }
  return {at,block,wall,ashlar,trim,deco,window,sideWindow,railing,finish,group,low};
}

function college(world) {
  const f=elevation(world,MUSIC,'Royal College of Music · Prince Consort Road');
  const {at,block,wall,ashlar,trim,deco,window,railing,group,low}=f;
  const base=world.heightAt(...at(0,4.63));
  const doorY=base+1.49;
  const sideWidth=12.5;
  // Ten inner bays under one continuous slate ridge, with taller towers
  // aligned to the two returns beyond the main roof.
  wall(RED,0,10.48,-3.21,35.6,24,5.68);
  trim(SLATE,0,24.967,-2.397,35.94,.274,7.24,0,0,.906);
  trim(SLATE,0,24.67,-6.72,35.94,.23,8.056,0,0,-.94);
  trim(LEAD,0,27.87,-4.63,36.26,.211,.34);
  block(0,-1.015,35.6,1.34,22.52);

  function finial(u,y,z,r=.15) {
    deco(DRUM,PORTLAND,u,y+.49,z,r,.84,r);
    deco(GLOBE,IVORY,u,y+.9,z,r*1.29,r*1.29,r*1.29);
    deco(CONE,IVORY,u,y+1.298,z,r,.62,r);
  }
  function pediment(u,y,v,w,h) {
    const a=Math.atan2(h,w/2);
    trim(IVORY,u,y,v,w,.15,.29);
    for(const s of [-1,1]) trim(IVORY,u+s*w*.25,y+h*.5,v,Math.hypot(w*.5,h)+.116,.13,.29,-s*a);
  }
  function tower(side) {
    const u=side*20.42;
    wall('#a74a32',u,11.16,-3.501,5.56,25.55,8.15);
    block(u,-.08,5.56,1.4,23.9);
    for(const y of [4.85,9.46,14.02,18.48,23.16,23.63]) {
      trim(PORTLAND,u,y,-3.58,5.88,.252,8.52);
      trim(IVORY,u,y+.17,-3.58,6,.104,8.65);
    }
    for(let j=0;j<4;j++) {
      const y=7.27+j*4.444;
      window(u,y,.6,3.27,3.19,j+5*side,3,j===3?1.616:0,IVORY,true);
      f.sideWindow(side*23.2,y,-1.705,1.866,2.984,j);
      if(side>0) f.sideWindow(side*23.2,y,-5.439,1.866,2.984,j+3);
      for(const sign of [-1,1]) trim(PORTLAND,u+sign*2.273,y,.69,.27,4.157,.42);
    }
    deco(PYRAMID,SLATE,u,29.36,-3.49,5.896,10.86,8.55);
    trim(PORTLAND,side*23.201,13.639,.367,.287,18.217,.335);
    trim(IRON,side*23.313,13.344,-3.176,.089,18.704,.11);
    trim(LEAD,u,34.8,-3.49,.232,.72,.241);
    finial(u,35.04,-3.49,.188);
    // Shallow front corner turrets, pierced belfry and lead spires.
    for(const s of [-1,1]) {
      const x=u+2.33*s;
      deco(DRUM,PORTLAND,x,24.487,.447,.467,2.93,.467);
      deco(DRUM,IVORY,x,25.842,.447,.552,.223,.552);
      deco(CONE,SLATE,x,27.991,.447,.604,4.11,.604);
      deco(GLOBE,IVORY,x,30.069,.447,.119,.144,.119);
      trim(IRON,x,24.892,.918,.22,.93,.036);
    }
    deco(PYRAMID,SLATE,u,25.78,.766,2.59,3.89,2.22);
    window(u,24.54,1.07,1.126,1.376,5,2,.44,IVORY,true);
  }
  for(const side of [-1,1]) {
    tower(side);
    const mid=side*(5.24+sideWidth*.5);
    for(const [y,h,d] of [[4.8,.39,.34],[9.54,.38,.37],[14.05,.19,.31],[18.47,.19,.31],[21.97,.321,.41],[22.32,.241,.701]])
      trim(IVORY,mid,y,-.251,sideWidth,h,d);
    for(let j=0;j<6;j++) trim(IVORY,mid,5.47+j*.664,-.31,sideWidth,.13,.158);
    for(let bay=0;bay<4;bay++) {
      const u=side*(5.24+sideWidth*(bay+.5)/4);
      for(let j=0;j<4;j++) {
        const y=[7.27,11.65,16.08,20.22][j];
        window(u,y,-.341,1.994,j===3?2.27:2.857,bay*3+j+side,2,j===3&&bay%2===1 ? .46 : 0,IVORY,true);
        if(j===2) pediment(u,y+1.56,-.084,2.72,.508);
      }
      trim(IVORY,u,5.04,-.101,2.55,.166,.531);
      if(bay%2===0) {
        wall(RED,u,23.688,-.979,2.46,2.72,1.578);
        window(u,23.53,-.18,1.67,1.921,bay,2,0,WHITE,true);
        pediment(u,25.03,.017,2.86,.893);
        finial(u,25.849,.017,.108);
      }
      if(!low) for(let i=-3;i<=3;i++) trim(PORTLAND,u+i*.39,21.73,-.12,.164,.24,.413);
    }
    for(const u of [5.23,11.46,17.64]) {
      wall(DEEP,side*u,13.46,-.247,.51,17.689,.341);
      for(let k=0;k<12;k++) trim(IVORY,side*u,5.37+k*1.419,-.071,.548,.204,.231);
    }
    // Rainwater pipes and stone dwarf walls to the basement lightwells.
    trim('#343939',side*16.95,13.11,.008,.094,18.29,.132);
    const left=side>0?5.415:-23.8,right=side>0?23.8:-5.415;
    railing(left,right,4.039,base-.03);
    for(const x of [7.6,13.4,17.54]) window(side*x,3.37,-.345,1.85,1.49,Math.round(x*10),2,.47);
    for(const x of [7.6,16.22]) {
      trim('#402a26',side*x,27.91,-4.665,.796,1.185,1.161);
      wall(RED,side*x,28.43,-4.665,.868,2.19,1.19);
      trim(PORTLAND,side*x,29.497,-4.665,1.016,.188,1.291);
    }
  }
  // The projecting twin bays sit on a tripartite entrance. The two stone
  // turrets carry small balconies above the broad landing.
  wall(RED,0,11.278,-1.546,10.48,24.56,4.066);
  block(0,.209,10.48,.53,23.558);
  for(const y of [9.59,10.02,14.02,18.47,22.48,23.052]) {
    ashlar(IVORY,0,y,.679,10.65,.22,.557);
    trim(PORTLAND,0,y+.217,.594,10.671,.15,.434);
  }
  for(const side of [-1,1]){
    const u=side*2.319;
    for(const [i,y] of [12.06,16.407,20.624].entries()){
      window(u,y,.573,3.153,i===2?3.48:3.713,3*i+1,3,i===2?1.57:0,IVORY,true);
      for(const dx of [-1.919,1.919]) {
        trim(IVORY,u+dx,y,.755,.239,3.9,.546);
        for(const s of [-1,1]) trim(PORTLAND,u+dx,y+1.85*s,.743,.46,.255,.609);
      }
    }
    const x=side*4.837;
    deco(DRUM,PORTLAND,x,8.223,.718,.707,3.38,.707);
    deco(DRUM,IVORY,x,9.717,.718,.861,.457,.861);
    deco(DRUM,DEEP,x,10.289,.718,.725,.842,.725);
    for(let k=0;k<=8;k++) deco(DRUM,IVORY,x+.71*Math.cos(k*Math.PI/8),10.303,
      .718+.71*Math.sin(k*Math.PI/8),.067,.835,.067);
    deco(DRUM,IVORY,x,10.756,.718,.851,.157,.851);
    deco(DRUM,PORTLAND,x,6.415,.718,.507,.278,.507);
    deco(GLOBE,IVORY,x,6.446,.718,.65,.847,.65);
    for(const dx of [3.275,4.796]) finial(side*dx,23.199,1.05,.167);
  }
  for(const u of [-3.231,0,3.231]) {
    const r=u ? .979 : 1.514;
    const y=doorY+2.62;
    trim('#251e20',u,doorY+1.301,.536,r*2,2.619,.201);
    deco(LIGHT,'#202b34',u,y,.651,r,r,1);
    for(const d of [0,.173,.342]) deco(ARCH,d===.173 ? PORTLAND : IVORY,u,y,.707,r+d,r+d,1.469);
    for(let k=-3;k<=3;k++) {
      const a=k*Math.PI/8;
      trim('#d0b78b',u-Math.sin(a)*r*.49,y+Math.cos(a)*r*.49,.672,.031,r,.036,a);
    }
    for(const s of [-1,1]){
      trim('#654434',u+r*.481*s,doorY+1.27,.67,.935*r,2.56,.08);
      trim('#2c3740',u+r*.481*s,doorY+1.556,.721,.764*r,1.828,.038);
      trim('#b59153',u+.17*s,doorY+1.08,.773,.035,.57,.049);
      const x=u+(r+.166)*s;
      ashlar(IVORY,x,doorY+1.27,.773,.343,2.717,.563);
      trim(PORTLAND,x,y-.111,.816,.511,.216,.64);
    }
  }
  // Short red pennant above the turrets.
  trim('#41474c',0,30.328,.683,.06,3.441,.06);
  for(let j=0;j<7;j++) {
    const v=.677+.098*Math.sin(j*.946);
    trim(j<3 ? '#a7132d' : '#c11835',-.16-j*.308,31.404-.012*j,v,.337,1.123-.051*j,.042,0,.29*Math.cos(j*.946));
  }
  // The canopy has a thin fascia bearing the college name. The canopy
  // panels carry the arched ribs out over the top landing.
  const cy=doorY+3.021;
  trim('#26364e',0,cy,1.526,9.86,.171,1.998);
  trim('#3c5667',0,cy+.098,1.568,9.694,.062,1.678);
  for(let i=-5;i<=5;i++) trim('#282e33',i*.947,cy+.15,1.564,.074,.078,1.924);
  trim('#12213b',0,cy+.292,2.538,9.928,.654,.144);
  for(const side of [-1,1]) {
    trim('#daa653',0,cy+.291+side*.283,2.615,9.914,.028,.018);
    trim('#12213b',side*4.897,cy+.292,1.613,.157,.649,1.905);
    trim('#18222c',side*4.553,cy-.392,1.532,.064,.077,1.998,0,0,-.455);
  }
  const canvas=document.createElement('canvas');
  canvas.width=2048; canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#12213b'; ctx.fillRect(0,0,2048,128);
  ctx.fillStyle='#fbe0a3'; ctx.font='bold 100px Georgia';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText('R O Y A L   C O L L E G E   O F   M U S I C',1024,69,1880);
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  const plaque=new THREE.Mesh(new THREE.PlaneGeometry(9.706,.495),
    new THREE.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:'#ffffff',emissiveIntensity:.13}));
  plaque.name='Royal College of Music canopy';
  plaque.position.set(0,cy+.292,2.622);
  group.add(plaque);

  // Slate ridge, stone clock gable and small pinnacles.
  trim(IVORY,0,24.187,.296,6.648,2.468,1.194);
  for(let j=0;j<8;j++) trim(PORTLAND,0,25.434+j*.319,.242,6.739-j*.82,.348,1.111);
  pediment(0,25.268,.969,7.12,2.997);
  for(const x of [-3.354,3.354]) finial(x,25.12,1.014,.168);
  finial(0,28.127,1.006,.163);
  deco(RING,IVORY,0,25.151,1.016,1.242,1.242,1.042);
  deco(DISC,'#293135',0,25.151,1.028,1.081,1.081,1);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    trim('#e3c080',-.926*Math.sin(a),25.151+.926*Math.cos(a),1.062,.066,.163,.038,a);
  }
  const hands=[0,1].map(i=>{
    const pivot=new THREE.Group();
    pivot.position.set(0,25.151,1.12+i*.077);
    const hand=new THREE.Mesh(BOX,new THREE.MeshLambertMaterial({color:'#f3d691'}));
    hand.scale.set(i ? .041 : .064,i ? .827 : .548,.063);
    hand.position.y=hand.scale.y*.5;
    pivot.add(hand);
    group.add(pivot);
    return pivot;
  });
  world.musicClock=minutes=>{
    hands[0].rotation.z=-minutes*Math.PI/360;
    hands[1].rotation.z=-minutes*Math.PI/30;
  };
  world.musicClock(750);

  // Match the footpath in the street data, including its slope. Never rely
  // on the low basement elevation for the treads or their collision planes.
  const platform=(v,h,depth)=>{
    const [x,z]=at(0,v);
    world.addPlatform({x,z,y:h,a:-MUSIC[2],hu:4.914,hv:depth*.5+.001});
  };
  ashlar('#bcb5aa',0,doorY-1.721,.974,9.827,3.442,1.151);
  platform(.974,doorY,1.151);
  for(let i=0;i<9;i++){
    const y=doorY-(i+1)*.149, v=1.549+(i+.5)*.343;
    ashlar('#beb8ab',0,y-1,v,9.826,2,.343);
    trim('#e2dccc',0,y-.024,v+.17,9.838,.044,.037);
    platform(v,y,.343);
  }
  for(const s of [-1,1]){
    const u=5.189*s;
    ashlar(PORTLAND,u,base-.23,2.586,.552,2.457,4.379);
    ashlar(IVORY,u,base+1.032,2.586,.641,.173,4.408);
    for(const v of [1.015,4.443]) {
      ashlar(PORTLAND,u,base+.98,v,.784,1.62,.768);
      trim(IVORY,u,base+1.794,v,.847,.177,.891);
      deco(GLOBE,PORTLAND,u,base+2.063,v,.211,.238,.211);
    }
    block(u,2.51,.595,4.37,base+2.137);
    for(const u of [1.784*s,4.548*s]) {
      for(const i of [0,4,8]) trim(IRON,u,doorY-.149*i+.301,1.671+.343*i,.054,.918,.054);
      trim(IRON,u,doorY+.168,3.044,.068,.068,3.395,0,0,.41);
    }
  }
  gatehouses(f,world);
  return f.finish();
}

// Prince Consort Road rises to the east. Take a separate datum beneath
// each iron gate and beneath the three modest garage shutters at the west.
function gatehouses(f,world) {
  const {wall,trim,deco,ashlar,window,at,block}=f;
  for(const side of [-1,1]) {
    const u=26.17*side,v=2.83;
    const base=world.heightAt(...at(u,v));
    const h=base+2.872;
    for(const d of [-1,1]) {
      const x=u+d*2.351;
      wall(RED,x,base+.883,v,.849,4.361,1.145);
      for(const k of [.32,.84,1.36,1.88,2.4,2.92])
        trim(IVORY,x,base+k,v,.866,.103,1.161);
      ashlar(IVORY,x,h+.034,v,1.024,.26,1.29);
      trim(PORTLAND,x,h+.255,v,1.161,.182,1.352);
      deco(GLOBE,IVORY,x,h+.617,v,.219,.293,.219);
      wall(DEEP,x,base+.579,v-1.284,.292,3.452,2.469);
    }
    for(let k=-11;k<=11;k++) {
      const dx=k*.165;
      const height=2.467+.311*(1-(dx*dx/3.36));
      trim(IRON,u+dx,base+height*.5,v,.033,height,.049);
      deco(CONE,IRON,u+dx,base+height+.068,v,.044,.15,.044);
    }
    for(const k of [.269,.579,1.111,2.143,2.352]) trim(IRON,u,base+k,v,3.946,.068,.068);
    for(const k of [-1.874,-.056,.056,1.874]) trim(IRON,u+k,base+1.421,v,.067,2.782,.104);
    block(u,v,5.58,.61,base+3.355);
    if(side<0) {
      // Projecting semicircular stone dressings over the eastern gate.
      deco(ARCH,IVORY,u,h,v,2.277,1.74,2.276);
      deco(ARCH,CLAY,u,h,v,2.635,2.106,2.031);
      trim(PORTLAND,u,h+1.928,v,.408,.711,.659);
      wall(RED,-30.944,base+.937,v,4.37,3.94,.533);
      for(let i=0;i<6;i++) trim(IVORY,-30.944,base+.32+i*.52,v,4.392,.103,.576);
      trim(PORTLAND,-30.944,base+2.91,v,4.413,.182,.705);
      block(-30.944,v,4.38,.537,h+.054);
      // Recessed end range glimpsed above the boundary wall.
      wall('#a84f37',-26.178,11.969,-5.235,6.169,24.145,3.117);
      for(let k=0;k<4;k++) {
        trim(PORTLAND,-26.152,5.438+4.343*k,-3.598,6.23,.217,.32);
        for(const x of [-27.45,-24.701])window(x,7.421+4.34*k,-3.647,1.713,2.646,k,2,.249,IVORY);
      }
      deco(PYRAMID,SLATE,-26.27,26.331,-5.943,6.441,4.788,5.108);
    }
  }
  const base=world.heightAt(...at(36.413,2.718));
  wall('#934a39',30.541,5.254,-1.522,3.287,8.797,7.334);
  trim(PORTLAND,30.54,9.676,-1.522,3.608,.249,7.694);
  window(30.602,7.911,2.17,1.669,1.906,1,2,.342);
  block(30.54,1.861,3.33,.722,9.69);
  ashlar('#d4c7b0',36.882,base+.978,-2.057,9.437,3.697,8.467);
  trim('#968874',36.882,base+2.993,-2.054,9.72,.363,8.761);
  trim('#e3d6c3',36.882,base+3.177,-2.054,9.73,.151,8.832);
  for(const x of [33.777,36.881,39.985]) {
    trim('#45352d',x,base+1.152,2.191,2.807,2.497,.077);
    trim('#784e38',x,base+1.183,2.238,2.631,2.359,.052);
    for(let k=0;k<14;k++)trim('#542f25',x,base+.158+k*.151,2.271,2.637,.024,.022);
    trim(PORTLAND,x,base+2.502,2.227,3.061,.217,.351);
    trim(IRON,x,base+.973,2.306,.246,.067,.044);
  }
  block(36.882,1.968,9.451,.72,base+3.26);
}

export function buildRoyalMusic(world,data) {
  const group=new THREE.Group();
  group.name='Prince Consort Road · music and mansion blocks';
  if(data.buildings.some(b=>b.r[0][0]===-38 && b.r[0][1]===-153.5)) group.add(college(world));
  if(data.buildings.some(b=>b.r[0][0]===-2.8 && b.r[0][1]===-237.1)) group.add(albertCourt(world));
  return group;
}

// The residential block shows its long, straight side to the college. The
// paired four-storey balconies here differ from the west entrance portico.
function albertCourt(world) {
  const f=elevation(world,COURT,'Albert Court · south elevation');
  const {at,wall,block,ashlar,trim,deco,window,railing,low}=f;
  wall('#984937',0,16.852,-2.235,79.46,32.188,3.632);
  ashlar('#ad9481',0,3.385,-.244,79.619,3.031,.659);
  block(0,-.189,79.53,.768,34);
  trim(SLATE,0,34.241,-1.925,79.458,.234,5.141,0,0,.68);
  for(const y of [4.919,9.36,13.66,17.62,21.65,25.66,29.47,32.44]) {
    trim('#e7d3ba',0,y,-.329,79.54,.148,.459);
    trim(IVORY,0,y+.126,-.377,79.54,.084,.487);
  }
  trim(IVORY,0,32.776,-.258,79.548,.263,.929);
  for(let i=0;i<6;i++) trim('#e3c7a9',0,5.621+i*.605,-.417,79.43,.105,.097);
  const balcony=(u,y,v,w,depth)=>{
    const end=v+depth;
    trim(SHADOW,u,y-.168,v+depth*.5,w,.257,depth);
    trim(IVORY,u,y-.031,v+depth*.5,w+.133,.105,depth+.188);
    trim(IVORY,u,y+.94,end-.124,w,.173,.266);
    trim(PORTLAND,u,y+.161,end-.12,w,.153,.213);
    const n=Math.round(w/(low ? .35 : .259));
    for(let i=0;i<n;i++){
      const x=u-w/2+w*(i+.5)/n;
      trim('#e0cdb4',x,y+.537,end-.123,.092,.696,.124);
      if(!low) trim(IVORY,x,y+.466,end-.121,.135,.257,.145);
    }
    for(const s of [-1,1]) {
      trim(IVORY,u+s*(w*.5-.109),y+.529,end-.121,.288,.878,.282);
      trim(IVORY,u+s*(w*.5-.109),y+.933,v+depth*.5,.193,.141,depth);
    }
  };

  // Continuous stone gallery ties the projecting ends to the central porches.
  balcony(0,9.549,-.314,76.78,1.549);
  for(const side of [-1,1]) {
    const windows=[2.284,5.67,8.57,11.57,14.57,17.57,20.57,23.47,26.43,29.59,32.75,35.67];
    for(const [bay,m] of windows.entries()) {
      const x=side*m;
      for(let j=0;j<7;j++) {
        if(!j && bay===0) continue;
        const y=[7.286,11.661,15.719,19.741,23.729,27.646,31.037][j];
        const w=bay>=8 ? 1.865 : 1.626;
        window(x,y,-.398,w,j===6?2.099:j<=1?2.921:2.651,bay*3+side*j+5,2,j<2 ? .297 : 0,WHITE,j===2);
        if(j===2 || j===4) {
          trim('#c96249',x,y+1.591,-.254,w+.471,.225,.178);
          trim(PORTLAND,x,y+1.738,-.215,w+.663,.117,.284);
        }
      }
      if([1,4,6,9,11].includes(bay)) {
        const x1=side*m;
        wall('#a04a34',x1,33.921,-1.19,1.933,2.387,1.451);
        window(x1,33.924,-.445,1.195,1.673,bay,2,.21);
        trim(LEAD,x1,35.172,-1.127,2.228,.211,1.921);
      }
      if([1,5,8,11].includes(bay)) {
        wall('#9d4433',x,36.301,-4.185,1.472,3.044,1.476);
        trim(IVORY,x,37.319,-4.185,1.512,.186,1.702);
        trim(IVORY,x,37.874,-4.185,1.667,.156,1.692);
        for(const d of [-.456,0,.456]) deco(DRUM,'#b46c50',x+d,38.182,-4.185,.14,.69,.14);
      }
    }
    for(const u of [4.084,10.046,16.046,22.03,34.236]) {
      trim('#373636',side*u,18.84,-.125,.084,27.272,.111);
      for(const y of [8.4,12.619,16.519,20.636,24.4,28.471]) trim('#493b38',side*u,y,-.128,.193,.077,.142);
    }
    // The outer three-bay loggias are deep enough to see their side walls
    // in profile. Four stone columns sit ahead of each row of windows.
    const mid=side*29.592;
    for(let j=0;j<4;j++) {
      const y=9.549+j*4.031;
      if(j) balcony(mid,y,-.374,9.965,2.139);
      for(const off of [-4.762,-1.581,1.581,4.762]) {
        const x=mid+off;
        deco(DRUM,IVORY,x,y+1.995,1.432,.185,3.597,.185);
        for(const k of [.364,.83,3.576]) trim(PORTLAND,x,y+k,1.432,.511,.197,.536);
        trim(IVORY,x,y+3.689,1.432,.633,.156,.652);
        trim(IVORY,x,y+.519,1.432,.456,.811,.456);
      }
      if(j===3) for(const dx of [-3.17,0,3.17]) deco(ARCH,IVORY,mid+dx,y+2.977,1.473,1.539,.826,1.389);
    }
    balcony(mid,25.672,-.312,10.26,2.286);
    for(let j=0;j<2;j++){
      const y=9.574+j*4.072;
      balcony(side*4.592,y,-.296,8.486,2.157);
      for(let i=0;i<=3;i++) {
        const x=side*(.437+i*2.752);
        trim(PORTLAND,x,y+1.984,1.595,.223,3.965,.374);
        trim(IVORY,x,y+2.789,1.595,.431,.19,.515);
        if(i<3) deco(ARCH,IVORY,x+side*1.376,y+2.853,1.59,1.357,.917,1.501);
      }
    }
    trim(PORTLAND,side*4.541,17.648,.597,8.911,.243,2.197);

    const turret=(u,r,cy,h)=>{
      const v=-.376;
      deco(DRUM,'#aa4936',u,cy-h/2,v,r,h,r);
      for(const y of [5,9.36,13.66,17.62,21.65,25.66,29.47,32.44]) {
        if(y>cy || y<cy-h) continue;
        deco(DRUM,IVORY,u,y,v,r+.099,.237,r+.099);
        for(const j of [-1,0,1]) {
          const a=j*.629;
          const w=r*.288,t=(r+.01);
          const hh=y<28?2.357:1.758;
          const x=u+Math.sin(a)*t,z=v+Math.cos(a)*t;
          trim(WHITE,x,y+hh*.5+.796,z,w+.145,hh+.112,.107,0,a);
          trim('#3d4f5a',x+Math.sin(a)*.055,y+hh*.5+.796,z+Math.cos(a)*.055,w,hh,.046,0,a);
        }
      }
      deco(DRUM,PORTLAND,u,cy,v,r+.212,.397,r+.212);
      deco(CONE,SLATE,u,cy+2.608,v,r+.251,5.074,r+.251);
      deco(DRUM,IRON,u,cy+5.63,v,.044,1.142,.044);
      deco(GLOBE,'#bd9e68',u,cy+5.648,v,.13,.134,.136);
      block(u,v,1.79*r,1.799*r,cy);
    };
    turret(38.16*side,1.823,32.681,30.44);
    turret(9.054*side,.935,29.979,24.879);
    const x=2.212*side;
    const base=world.heightAt(...at(x,3.51));
    trim('#48382d',x,6.547,-.199,2.435,3.2,.207);
    for(const dx of [-.515,.515]){
      trim('#624334',x+dx,6.044,-.072,.997,2.317,.135);
      trim('#303d45',x+dx,6.314,.014,.809,1.388,.048);
      trim('#bb9356',x+dx*.31,6.023,.088,.047,.525,.049);
    }
    deco(ARCH,IVORY,x,7.213,-.031,1.271,1.029,1.611);
    deco(LIGHT,'#345161',x,7.202,-.032,1.168,.927,1);
    trim(IVORY,x,8.561,.21,3.295,.311,1.251);
    for(const sign of [-1,1]) {
      ashlar(IVORY,x+1.334*sign,6.788,.071,.333,3.647,.776);
      trim(PORTLAND,x+1.334*sign,7.081,.238,.565,.204,.881);
    }
    // Numbered fanlights and brass pulls on the two mirrored entrances.
    const plate=document.createElement('canvas');
    plate.width=128; plate.height=96;
    const paint=plate.getContext('2d');
    paint.fillStyle='#345161'; paint.fillRect(0,0,128,96);
    paint.fillStyle='#f1e6cc'; paint.font='bold 83px Georgia';
    paint.textAlign='center'; paint.textBaseline='middle';
    paint.fillText(side<0?'58':'57',64,50);
    const map=new THREE.CanvasTexture(plate);
    map.colorSpace=THREE.SRGBColorSpace;
    const number=new THREE.Mesh(new THREE.PlaneGeometry(.594,.455),new THREE.MeshLambertMaterial({map}));
    number.position.set(x,7.613,-.023);
    f.group.add(number);
    for(let j=0;j<4;j++) ashlar('#a9a098',x,base+.221-j*.131,.371+j*.456,3.156,.914,.461);
    block(x,.953,3.144,2.029,base+.655);
    const left=side>0 ? 4.12 : -39.9,right=side>0 ? 39.9 : -4.12;
    for(let j=0;j<4;j++) {
      const start=left+(right-left)*j*.25,end=left+(right-left)*(j+1)*.25;
      railing(start,end,3.329,world.heightAt(...at((start+end)*.5,3.329)));
    }
  }
  return f.finish();
}

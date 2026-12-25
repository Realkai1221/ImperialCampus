// Ground level between the Faculty boardwalk and Dangoor Plaza. Coordinates
// are metres from Queen's Tower. The passage cuts through the Skempton wing.
import * as THREE from 'three';
import { BOX, CYL, FlatBuilder, SURF, mergeParts, part, rgb } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';
import { masonryMaterial } from './queenstower.js';

const west=34.62, east=50.28, centre=-29;
export const tunnelN=-31.3, tunnelS=-21.35;
const midZ=(tunnelS+tunnelN)/2;
const steel='#909599', zinc='#c2c6c5', iron='#394147', dark='#252a30';
const granite='#666761', pale='#e5e1d8', cream='#cbc5b8', stone='#b2ada3';
const level=(world,x,z)=>world.heightAt(x,z);
const join = .123; // Sherfield's south elevation

// Keep the three mapped picnic tables, replacing the generic solid slabs
// with individual timber slats, rails and frame feet at the same points.
export function prepareLawnApproach(data) {
  if (data.skemptonSeats) return;
  data.skemptonSeats=[];
  const f=data.furniture;
  for (let i=f.length-4;i>=0;i-=4) {
    if (data.furnitureKinds[f[i]]==='bikerack' && Math.hypot(f[i+1]-50.9,f[i+2]+23.4)<.2) {
      f.splice(i,4);
      continue;
    }
    if (data.furnitureKinds[f[i]]!=='picnic' || f[i+1]<20 || f[i+1]>27 || Math.abs(f[i+2]+28)>.5) continue;
    data.skemptonSeats.push(f.slice(i+1,i+4));
    f.splice(i,4);
  }
  // A crown inferred from the canopy edge falls across the open cycle bays.
  for(let i=data.trees.length-4;i>=0;i-=4) {
    if(Math.hypot(data.trees[i]-32.9,data.trees[i+1]+23.1)<.25) data.trees.splice(i,4);
  }
}

// Footway and joints are draped over the same sloping grid the player uses.
// Shade the passage towards its centre, with a pool under each light panel.
function paving(world,low) {
  const p=new FlatBuilder((x,z)=>level(world,x,z),low?1.3:.72);
  function surface(a,b,c,d,col,mat=SURF.granite,y=.082) {
    p.surface=mat;
    p.quad(a,b,c,d,y,rgb(col));
  }
  const strip=(l,r,a,b,...args)=>surface([l,a],[r,a],[r,b],[l,b],...args);
  const pitch=4.6/38.6, cosine=1/Math.hypot(1,pitch);
  const slope=(x,v)=>[x,v-(x-12)*pitch];
  const course=(l,r,a,b,...args)=>surface(slope(l,a),slope(r,a),slope(r,b),slope(l,b),...args);
  course(12,west,-32.45,-15.95,stone);
  // Continue the two granite bands and common joint grid in plaza.js.
  course(12,west,-29.78,-28.22,'#a59f97');
  course(12,west,-16.26,-15.95,granite);
  course(12,west,-21.64,-21.28,'#918f8b');
  course(12,west,-21.48,-21.435,'#524f49',SURF.plain);
  for(let i=11;i<=14;i++) {
    const edge=(du,v)=>[-57.75+cosine*(i*6.48+du+pitch*v),-12.15+cosine*(v-pitch*(i*6.48+du))];
    surface(edge(0,-8.64),edge(.31,-8.64),edge(.31,-1.15),edge(0,-1.15),'#a09a93');
  }
  for(let i=0;i<p.uv.length;i+=2) {
    const x=p.uv[i]+57.75,z=p.uv[i+1]+12.15;
    p.uv[i]=cosine*(x-pitch*z);
    p.uv[i+1]=cosine*(pitch*x+z);
  }
  // North side lane between Sherfield and Electrical Engineering.
  surface([24.84,-39.1],[29.7,-39.6],[30.66,-32.3],[25.35,-31.65],'#8c8e89',SURF.paving);
  // Level dogleg from the end of the ramp. Keep the planks exposed.
  strip(east,56,-31.72,-24.7,'#aca79f',SURF.stone,.035);
  surface([50.08,-34.57],[51.2,-34.67],[52.1,-31.6],[east,-31.6],'#aaa79d',SURF.stone,.035);
  strip(east,55,-31.64,-31.47,granite,SURF.stone,.038);
  strip(east,55,-26.65,-26.49,granite,SURF.stone,.038);
  const v0=tunnelN, v1=tunnelS;
  strip(west,east+1.18,v0,v1,'#c4bfb3',SURF.stone);
  for(const z of [v0,v1-1.76]) strip(west,east+.9,z,z+1.76,'#95918b',SURF.paving);
  for(const z of [v0+.15,v1-.15]) strip(west,east,z-.15,z+.15,'#7a7974');
  for(const x of [west-.14,east+.14]) {
    strip(x-.11,x+.11,v0,v1,'#565754',SURF.plain);
    for(const s of [-1,1]) strip(x+s*.10-.013,x+s*.10+.013,v0,v1,'#a0a3a0',SURF.plain);
    if(!low) for(let i=0;i<46;i++) strip(x-.087,x+.087,v0+i*.1,v0+i*.1+.034,dark,SURF.plain);
  }
  for(let i=0;i<p.p.length;i+=3) {
    const x=p.p[i], z=p.p[i+2];
    const d=Math.min(x-west,east-x);
    if(d<-.6 || z<tunnelN-.1 || z>tunnelS+.1) continue;
    const outer=Math.min(1,Math.max(0,(d+.6)/3));
    const wall=Math.max(0,Math.abs(z-midZ)-4.05);
    const spot=Math.cos((x-west-2)*Math.PI*2/3.5)*.055;
    const k=(1-outer*.52+outer*spot)*(1-.38*wall*wall);
    for(let j=0;j<3;j++) p.c[i+j]*=k;
  }
  const mesh=p.mesh(world.drapeMat,-78);
  mesh.frustumCulled=true;
  mesh.name='Stone path from Faculty ramp to Dangoor Plaza';
  return mesh;
}

// A frame looking straight at an elevation. U runs to the viewer's right,
// V out from the wall. Consistent directions also keep all lettering readable.
function frame(ctx,x,z,a=0) {
  const c=Math.cos(a), s=Math.sin(a);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  function box(col,u,y,v,w,h,d,list=ctx.parts,rz=0) {
    const [X,Z]=at(u,v);
    list.push(part(BOX,col,{x:X,y,z:Z,ry:a,rz,sx:w,sy:h,sz:d}));
  }
  function post(col,u,y,v,r,h) {
    const [X,Z]=at(u,v);
    ctx.parts.push(part(CYL(r,r,h,ctx.low?6:12),col,{x:X,y,z:Z}));
  }
  function solid(u,v,w,d,top) {
    ctx.world.addCollider([at(u-w/2,v-d/2),at(u+w/2,v-d/2),at(u+w/2,v+d/2),at(u-w/2,v+d/2)],-2,top);
  }
  function sign(id,u,y,v,w,h) {
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      const [X,Z]=at(u+(i-.5)*w,v);
      ctx.points.push(X,y+(j-.5)*h,Z);
      const [left,top,width,height]=labels[id];
      ctx.uv.push((left+2+i*(width-4))/2048,1-(top+2+(1-j)*(height-4))/1024);
    }
  }
  return {at,box,post,solid,sign};
}

// Behind the square supports the Sherfield ground floor is set back 2.2 m.
// Finish the last part of the colonnade and turn into the gap beside EEE.
function sherfield(ctx) {
  const g=-.87, h=3.40, a=Math.atan(join);
  for (const [x,z,yaw,w,n] of [[12,-32.26,a,11.04,8],[22.94,-33.61,a+Math.PI/2,7.37,5]]) {
    const {box}=frame(ctx,x,z,yaw), bay=w/n;
    box(iron,w/2,(g+h)/2,.024,w,h-g,.082);
    box(granite,w/2,g+.18,.107,w,.42,.135,ctx.ashlar);
    const infill=n===8?n-1:0;
    for (let i=0;i<n;i++) {
      if(i===infill) continue;
      const u=(i+.5)*bay;
      box(roomPane(i%3===0?'#456675':'#334958',i%4<2),u,g+1.72,.083,bay-.056,2.74,.045,ctx.lit);
      box(roomPane('#465969',i%4<2),u,3.05,.084,bay-.065,.52,.04,ctx.lit);
      box(steel,i*bay,g+2.31,.162,.077,3.78,.14);
      if (!ctx.low) box(zinc,i*bay,g+2.31,.238,.026,3.78,.025);
      for (const y of [g+1.02,g+1.52]) box('#c5cec8',u,y,.121,bay-.087,.042,.017);
    }
    for(const y of [g+.36,2.76,3.35]) box(steel,w/2,y,.139,w,.105,.17);
    box('#614d43',(infill+.5)*bay,g+2,.135,bay+.01,4.63,.251,ctx.brick);
    box('#c2bfb7',w/2,h-.045,1.12,w,.1,2.27);
    for(let j=0;j<4;j++) box('#95948e',w/2,h-.105,.33+j*.53,w,.024,.024);
    for (let i=1;i<n;i+=3) {
      box(iron,i*bay,h-.124,1.12,.89,.062,.31);
      box('#fff3d4',i*bay,h-.161,1.12,.82,.049,.25,ctx.lit);
    }
  }
  // Base caps on the two existing colonnade piers at the eastern end.
  const {box,at}=frame(ctx,25.4,-31.7,a);
  // Fold the end plate over the cut ends of the projecting strips in lawn.js.
  const datum=ctx.world.heightAt(-46,-21);
  box('#606462',.088,datum+6.10,.52,.139,4.10,1.22);
  for(const y of [4.03,5.32,8.18]) box('#d4d3ce',.17,datum+y,.52,.042,y===5.32?.76:.34,1.25);
  for(const y of [4.25,5.77,7.91]) box(steel,.17,datum+y,.47,.038,.034,1.15);
  for (const u of [0,-Math.hypot(141.3,17.4)/19]) {
    box(granite,u,g+.17,-.45,.56,.38,.56,ctx.ashlar);
    box(steel,u,g+.38,-.45,.555,.05,.555);
    box(cream,u,h-.19,-.45,.64,.39,.64,ctx.ashlar);
  }
  // The granite bed and its low flowers continue from campus.js.
  for(let i=0;i<16;i++) {
    const [x,z]=at(-3.75-i*.605,.85+.13*Math.cos(i*4));
    ctx.shrubs.push([x,level(ctx.world,x,z)+.93,z,.47+.15*Math.sin(i*3.43),i%3?'#476a3c':'#657b4a']);
  }
}

function furniture(ctx,seats) {
  for (const [x,z,a] of seats) {
    const g=level(ctx.world,x,z)+.07;
    const {box,solid}=frame(ctx,x,z,a);
    const timber=['#957454','#a78057','#936e4d','#825d42'];
    for(let i=0;i<7;i++) box(timber[i%4],0,g+.76,(i-3)*.109,1.82,.065,.097);
    for(const s of [-1,1]) {
      for (let j=-1;j<=1;j++) box(timber[(j+2)%4],0,g+.45,s*.62+j*.101,1.82,.06,.09);
      const u=s*.64;
      box(iron,u,g+.682,0,.078,.093,.77);
      box(iron,u,g+.35,0,.078,.11,1.49);
      for(const end of [-1,1]) {
        box(iron,u,g+.35,end*.37,.078,.85,.077);
        box('#6e7271',u,g+.037,end*.37,.15,.065,.21);
      }
    }
    box(iron,0,g+.36,0,1.37,.09,.09);
    solid(0,0,1.8,1.49,g+.78);
  }
}

function planter(ctx,x,z,a,w,d) {
  const g=level(ctx.world,x,z), {box,at,solid}=frame(ctx,x,z,a);
  box('#89857b',0,g+.24,0,w,.61,d,ctx.ashlar);
  box('#54483a',0,g+.55,0,w-.23,.04,d-.20);
  for(const i of [-1,1]) {
    box('#b8b3a9',0,g+.55,i*(d/2-.055),w+.04,.08,.15,ctx.ashlar);
    box('#b8b3a9',i*(w/2-.055),g+.55,0,.15,.08,d-.26,ctx.ashlar);
  }
  const leaves=['#607744','#536d3d','#386039','#839456','#697b44'];
  for(let i=0;i<Math.floor(w/.41);i++) {
    for(const s of [-1,1]) {
      const [px,pz]=at(i*.41+.31-w/2+s*.05,.17*s*d);
      ctx.shrubs.push([px,g+.64+.06*Math.sin(i),pz,.38+.04*Math.cos(i),leaves[(2*i+1+s)%leaves.length]]);
      if(!ctx.low && i%3===1) ctx.shrubs.push([px+.08,g+.88,pz,.13,s===1?'#beab8a':'#948eac']);
    }
  }
  solid(0,0,w,d,g+.56);
}

// The blue map totem and wall signs share a texture. Draw the diagram from
// the simulator's footprint data so the printed site plan follows this build.
const labels={
  map:[0,0,424,1024], reverse:[424,0,424,1024],
  plaza:[848,0,1200,152], court:[848,152,1200,152],
  tower:[848,304,1200,152], main:[848,456,1200,152],
  civil:[848,608,400,416], electric:[1248,608,400,416], faculty:[1648,608,400,416],
};
function signs(ctx,data) {
  const canvas=document.createElement('canvas');
  canvas.width=2048;
  canvas.height=1024;
  const g=canvas.getContext('2d');
  function rect(x,y,w,h,col) {
    g.fillStyle=col;
    g.fillRect(x,y,w,h);
  }
  function write(text,x,y,size,col='#ffffff',align='left',limit=2048) {
    g.fillStyle=col;
    g.font='600 '+size+'px "Helvetica Neue", Arial, sans-serif';
    g.textAlign=align;
    g.fillText(text,x,y,limit);
  }
  for (const x0 of [0,424]) {
    const blue='#0048a2', back=x0!==0;
    rect(x0,0,424,1024,blue);
    write('Queen’s Lawn',x0+22,59,37);
    const rows=back ? ['Dangoor Plaza','Queen’s Tower','Abdus Salam Library','Imperial College Road']
      : ['Dalby Court','College Main Entrance','Sherfield Walkway','Steps'];
    for(let j=0;j<4;j++) {
      const y=95+47*j;
      if(j===0 || j===3) rect(x0+20,y,384,2,'#75a2cf');
      write(j===3?(back?'↗':'↖'):'↑',x0+43,y+35,38,'#fff','center');
      write(rows[j],x0+80,y+33,25,'#fff','left',325);
    }
    rect(x0+17,349,390,456,'#f2f3ee');
    write('South Kensington',x0+33,383,23,'#163f68');
    const xy=(x,z)=>[x0+179+x*1.06,642+z*1.06];
    if(g.beginPath) {
      for(const b of data.buildings) {
        if (b.m) continue;
        const outline=b.r[0];
        if(outline.some((v,i)=>i%2?(v< -200 || v>100):(v< -148 || v>204))) continue;
        g.fillStyle=data.facades[b.fs]?.name?'#235f97':'#c1c7ca';
        g.beginPath();
        for(let i=0;i<outline.length;i+=2) {
          const [x,y]=xy(outline[i],outline[i+1]);
          if (i) g.lineTo(x,y);
          else g.moveTo(x,y);
        }
        g.closePath();
        g.fill();
      }
    }
    rect(x0+94,638,68,41,'#7aa87a');
    rect(x0+203,584,29,25,'#42abb0');
    rect(x0+227,602,12,12,'#ce523d');
    write('Dalby Court',x0+246,587,14,'#153351');
    write('Queen’s Lawn',x0+132,694,14,'#153351','center');
    write('Exhibition Road',x0+385,776,13,'#24475f','right');
    rect(x0,876,424,148,'#123f74');
    for(let i=0;i<3;i++) write(['Imperial','College','London'][i],x0+28,928+28*i,31);
  }
  for(const [id,str] of Object.entries({
    plaza:'↑   Dangoor Plaza', court:'↑   Dalby Court', tower:'←  Queen’s Lawn', main:'College Main Entrance  →',
  })) {
    const [x,y,w,h]=labels[id];
    rect(x,y,w,h,'#07428b');
    write(str,x+w*.5,y+108,90,'#ffffff','center',w-78);
  }
  // Schematic displays, illustrated locally. Flows, sections and connections.
  for(const [k,id] of ['civil','electric','faculty'].entries()) {
    const [x,y,w,h]=labels[id];
    rect(x,y,w,h,['#286573','#103e71','#694653'][k]);
    write(['Civil Engineering','Electrical Engineering','Imperial College London'][k],x+23,y+44,25,'#fff','left',352);
    rect(x+23,y+62,349,2,'#dddddc');
    for(let i=0;i<52;i++) {
      const height=35+82*(1+Math.sin(.16*i+k*1.8))*.5;
      rect(x+24+6.78*i,y+201-height*.5,4.5,height,['#94d6cb','#74a2cb','#e4b678'][k]);
      if(k===1) rect(x+25+6.78*i,y+193+53*Math.cos(.24*i),4,6,'#fff');
    }
    for(let i=0;i<4;i++) rect(x+24,y+319+i*13,i===3?180:335,4,'#c2d1cf');
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const mat=new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.14});
  ctx.world.nightHooks.push(n=>{mat.emissiveIntensity=.14+.57*n;});
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(ctx.points,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(ctx.uv,2));
  geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,mat);
  mesh.name='Queen’s Lawn wayfinding';
  mesh.receiveShadow=true;
  return mesh;
}

function underpass(ctx) {
  const g=Math.min(level(ctx.world,west,centre),level(ctx.world,east,centre))-.05;
  const c=g+3.2, w=east-west, mid=(east+west)/2;
  const depth=tunnelS-tunnelN;
  // Keep the follow camera out of the floor above the passage.
  const edge=(x,z)=>[x+(z-centre)*.12,z];
  ctx.world.addCollider([edge(west,tunnelN),edge(east,tunnelN),edge(east,tunnelS),edge(west,tunnelS)],c-.04,9.03);
  // Square suspended ceiling extending over the cycle parking. Centre each
  // row between the oblique piers, keeping the lay-in grid square to the path.
  const {box}=frame(ctx,mid,0);
  for(let k=0;k<8;k++) {
    const z=tunnelN+(k+.5)*depth/8, shift=(z-centre)*.12;
    box('#ded6c5',shift,c+.008,z,w+.14,.064,depth/8);
    box('#938c80',shift,c-.032,z-depth/16,w+.14,.022,.026);
  }
  for(let k=0;k<13;k++) box('#8d877e',(k-6)*w/13+.34,c-.031,midZ,.026,.016,depth);
  for(const z of [tunnelN+.18,tunnelS-.18]) {
    const shift=(z-centre)*.12;
    box(iron,shift,c-.065,z,w,.115,.18);
    box(steel,shift,c-.128,z,w,.018,.12);
  }
  for(let k=0;k<4;k++) for(const z of [tunnelN+1.5*depth/8,tunnelN+6.5*depth/8]) {
    const u=(3*k-4.5)*w/13+.34;
    box('#9a968d',u,c-.048,z,1.11,.034,.69);
    box(iron,u,c-.072,z,1.028,.021,.61);
    box('#fff6dc',u,c-.089,z,.93,.018,.56,ctx.lit);
    if(!ctx.low) for(const dz of [-.195,0,.195]) box('#fffbea',u,c-.103,z+dz,.89,.01,.025,ctx.lit);
  }
  const wall=frame(ctx,mid-.27,tunnelN);
  wall.box('#8b857b',0,g+1.5,.021,w-.09,3.33,.068);
  for(let i=0;i<13;i++) {
    const u=w*((i+.5)/13-.5), k=Math.min(i,12-i);
    const tint=['#d6d1c8','#c8c4bb','#bfbcb3','#b8b5ad'][Math.min(3,k)];
    wall.box(tint,u,g+1.64,.058,w/13-.015,2.98,.031,ctx.ashlar);
  }
  wall.box('#625e57',0,g+.19,.069,w-.11,.34,.045);
  wall.box(zinc,0,g+.372,.079,w-.14,.033,.055);
  wall.box(steel,0,c-.114,.082,w-.15,.14,.076);
  wall.box(iron,0,g+1.25,.094,1.86,2.39,.056);
  for(const side of [-1,1]) {
    wall.box('#7d8586',side*.435,g+1.22,.131,.845,2.26,.043);
    wall.box(zinc,side*.10,g+1.25,.174,.036,.56,.045);
    wall.box(dark,side*.438,g+2.03,.161,.62,.28,.021);
    for(let j=0;j<5;j++) wall.box(steel,side*.438,g+1.94+j*.045,.187,.61,.021,.026);
    const u=side*4.92;
    wall.box(dark,u,g+2.19,.104,2.92,.474,.064);
    wall.sign(side<0?'tower':'main',u,g+2.19,.145,2.84,.398);
  }
  // The glass faces north across the passage and the cycle racks.
  const south=frame(ctx,mid+.92,tunnelS,Math.PI);
  south.box(dark,0,g+1.58,.03,w,3.25,.14);
  south.box('#555652',0,g+.25,.13,w,.57,.13,ctx.ashlar);
  for(let i=0;i<12;i++) {
    const u=(i-5.5)*w/12;
    south.box(roomPane(i%3?'#3f5662':'#667a82',i%5===0),u,g+1.82,.118,w/12-.058,2.63,.03,ctx.lit);
    south.box(iron,u-w/24,g+1.76,.156,.084,2.79,.137);
    if(i%4===1) south.sign(['civil','electric','faculty'][(i-1)/4],u,g+1.72,.168,.76,.82);
  }
  for(const y of [.48,2.5,3.06]) south.box(iron,0,g+y,.149,w,.088,.16);
  for(const [x,heading,id] of [[west,-1.451,'court'],[east,1.691,'plaza']]) {
    const f=frame(ctx,x+.12*(midZ-centre),midZ,heading);
    const s=x===west?1:-1;
    for(const j of [-1,1]) {
      const u=j*5.21;
      f.box('#383b3e',u,g+1.64,.05,.74,3.39,.59);
      f.box('#504f4c',u,g+.2,.116,.78,.63,.57,ctx.ashlar);
      f.box('#212628',u,g+.56,.12,.76,.08,.56);
      f.box('#a6a59f',u-j*.34,g+1.8,.35,.031,2.77,.038);
      f.box(iron,u,c-.51,.381,.22,.48,.099);
      f.box('#f8efd8',u,c-.51,.454,.16,.355,.081,ctx.lit);
      f.solid(u,.05,.74,.59,c);
    }
    f.box('#99968b',0,c+.3,.12,11.22,.63,.48,ctx.ashlar);
    f.box('#595a58',0,c+.59,.19,11.25,.07,.54);
    f.box('#384858',-s*2.4,c+.28,.397,3.35,.46,.12);
    f.sign(id,-s*2.4,c+.28,.463,3.29,.413);
  }
  cycleParking(ctx);
}

function rampEnd(ctx) {
  const {box}=frame(ctx,50.1,-34.7,1.6911);
  // Silver vertical cladding on the east wall of Electrical Engineering.
  box('#707678',4.8,1.46,.072,9.6,5.06,.15);
  const count=ctx.low?48:96;
  for(let i=0;i<count;i++) {
    const u=(i+.5)*9.6/count;
    box(i%4===0?'#bbc0be':'#c2c5c2',u,1.57,.165,9.6/count-.028,4.91,.077);
  }
  box('#747570',4.8,-.47,.21,9.6,.63,.067,ctx.ashlar);
  box(iron,4.8,3.96,.17,9.6,.18,.18);
  const x=50.45,z=-34.15;
  const y=level(ctx.world,x,z);
  const front=frame(ctx,x,z,.26);
  front.box('#083761',0,y+1.26,0,.967,2.62,.147);
  front.box('#174573',0,y+.14,0,1.01,.26,.21);
  front.sign('map',0,y+1.338,.08,.95,2.438);
  frame(ctx,x,z,.26+Math.PI).sign('reverse',0,y+1.338,.08,.95,2.438);
  front.solid(0,0,1,.18,y+2.56);
  // Ribbed return and pipework join the laboratory wing behind the ramp.
  const wall=frame(ctx,51.334,-19.986,1.6906);
  wall.box('#727675',.65,1.11,.082,1.30,4.37,.16);
  wall.box('#bbb5a9',.65,1.22,.17,1.27,4.12,.084,ctx.ashlar);
  wall.box(iron,.65,-.414,.197,1.30,.74,.097);
  for(const u of [.32,.66]) {
    wall.post(steel,u,1.28,.276,.059,4.37);
    for(const y of [.1,2.55]) wall.box(iron,u,y,.263,.159,.056,.16);
  }
}

export function buildLawnApproach(world,data) {
  const group=new THREE.Group();
  group.name='Skempton covered way and plaza approach';
  const low=world.quality==='low';
  const ctx={world,low,parts:[],ashlar:[],brick:[],lit:[],points:[],uv:[],shrubs:[]};
  sherfield(ctx);
  underpass(ctx);
  rampEnd(ctx);
  furniture(ctx,data.skemptonSeats || []);
  planter(ctx,33.74,-18.67,1.691,3.59,1.38);
  world.addShrubs(ctx.shrubs);
  const lit=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffdaa8',emissiveIntensity:.12}),low);
  world.nightHooks.push(n=>{lit.emissiveIntensity=.12+.72*n;});
  for (const [parts,name,mat,cast] of [
    [ctx.parts,'Covered way trim and timber tables',world.propMat,!low],
    [ctx.ashlar,'Stonework and tunnel lining',masonryMaterial(false,'lawn-approach'),true],
    [ctx.brick,'Sherfield brick infill',masonryMaterial(true,'sherfield-brick'),false],
    [ctx.lit,'Underpass lights and Sherfield glazing',lit,false],
  ]) {
    const mesh=new THREE.Mesh(mergeParts(parts),mat);
    mesh.name=name;
    mesh.receiveShadow=true;
    mesh.castShadow=cast;
    group.add(mesh);
  }
  group.add(paving(world,low));
  if(typeof document!=='undefined') group.add(signs(ctx,data));
  return group;
}

// Sheffield stands and parkable spaces on both sides of the covered route.
function cycleParking(ctx) {
  const rail='#292d2b';
  const tyre=new THREE.TorusGeometry(.325,.023,5,ctx.low?14:24);
  const rim=new THREE.TorusGeometry(.293,.011,4,ctx.low?14:24);
  const bend=new THREE.TorusGeometry(.105,.027,6,6,Math.PI/2);
  function bicycle(x,z,y,col) {
    const {box}=frame(ctx,x,z,Math.PI/2);
    function tube(col,a,b,d=.038) {
      const dx=b[0]-a[0], dy=b[1]-a[1];
      box(col,(a[0]+b[0])/2,y+(a[1]+b[1])/2,0,Math.hypot(dx,dy),d,d,ctx.parts,Math.atan2(dy,dx));
    }
    const rear=[-.54,.35], front=[.54,.35], seat=[-.19,.83], fork=[.38,.82], crank=[.02,.29];
    for(const [a,b] of [[rear,crank],[crank,seat],[seat,rear],[seat,fork],[fork,crank],[fork,front]]) tube(col,a,b);
    tube(steel,seat,[-.234,.98]);
    tube(steel,fork,[.425,1.04]);
    tube(dark,rear,crank,.014);
    box(rail,-.25,y+.98,0,.24,.069,.132);
    box(rail,.425,y+1.04,0,.058,.055,.49);
    box(steel,.02,y+.29,0,.067,.067,.155);
    for(const s of [-1,1]) {
      box(steel,.02+s*.067,y+.29,s*.079,.155,.027,.023);
      box(dark,.02+s*.124,y+.29,s*.137,.075,.034,.129);
    }
    for(const [u,h] of [rear,front]) {
      for(const geo of [tyre,rim]) ctx.parts.push(part(geo,geo===tyre?dark:steel,{x,y:y+h,z:z-u,ry:Math.PI/2}));
      if(!ctx.low) for(let j=0;j<6;j++) box('#9b9b99',u,y+h,0,.59,.006,.006,ctx.parts,j*Math.PI/6);
    }
  }
  for(const [i,z] of [-30.53,-22.4].entries()) {
    for(const start of [36.78,44.9]) {
      const left=start+i*.8;
      for(let j=0;j<4;j++) {
        const x=left+j*1.13, y=level(ctx.world,x,z)+.067;
        const {post,box}=frame(ctx,x,z);
        for(const s of [-1,1]) {
          post(steel,0,y+.35,s*.39,.028,.71);
          post(iron,0,y+.034,s*.39,.063,.084);
          ctx.parts.push(part(bend,steel,{x,y:y+.705,z:z+s*.285,ry:-s*Math.PI/2}));
        }
        box(steel,0,y+.81,0,.053,.053,.57);
        if(j===1 || (j===3 && i)) bicycle(x+.13,z+(i?.10:.14),y,['#234955','#9e4935','#584b60'][i+j%2]);
      }
      // Stand feet and parked wheels end short of the central pedestrian lane.
      frame(ctx,left+1.68,z).solid(0,0,3.8,1.26,.46);
    }
  }
  tyre.dispose();
  rim.dispose();
  for(const x of [34.57,44.23]) {
    const {box,post,solid}=frame(ctx,x,-25.57);
    const y=level(ctx.world,x,-25.57);
    for(let j=0;j<5;j++) post(rail,j*1.57,y+.47+j*.025,0,.036,.89+j*.05);
    for(const dy of [.51,.96]) box(rail,3.14,y+dy,0,6.32,.058,.063,ctx.parts,.0318);
    solid(3.14,0,6.34,.096,y+1.1);
  }
  const f=frame(ctx,34.52,-25.29,-Math.PI/2);
  const g=level(ctx.world,34.52,-25.29);
  f.box(iron,0,g+.78,0,.4,1.61,.14);
  f.box(pale,0,g+.83,.031,.367,1.57,.136);
  f.box('#16457e',0,g+1.4,.111,.28,.28,.025);
  f.post(pale,0,g+1.45,.136,.021,.065);
  f.box(pale,0,g+1.379,.137,.051,.10,.016);
  for(const s of [-1,1]) {
    f.box(pale,.036*s,g+1.329,.137,.026,.09,.015,ctx.parts,s*.5);
    f.box(pale,.049*s,g+1.402,.137,.023,.084,.016,ctx.parts,s*.8);
  }
  f.solid(0,.05,.40,.22,g+1.58);
}

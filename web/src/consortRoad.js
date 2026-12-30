// Prince Consort Road. U follows the eastings of the mapped road centre,
// V is the signed offset in metres, positive towards the School of Mines.
import * as THREE from 'three';
import {fitApproach} from './entrancePaving.js';
import {physicsFrame} from './blackettPlan.js';
import { FlatBuilder, SURF, part, mergeParts, BOX, CYL, rgb } from './geom.js';

const roadZ=u=>u<-.9 ? -167.6-(u+.9)*24.5/202.7
  : u<114.1 ? -167.6-(u+.9)*14.1/115
  : u<148.9 ? -181.7-(u-114.1)*6.1/34.8 : -187.8-(u-148.9)*2.8/20.8;
const heading=u=>u<114.1 ? .121 : u<148.9 ? .174 : .134;
const at=(u,v)=>[u+.121*v,roadZ(u)+.99265*v];
const north=-6.53,south=4.24,park=5.58;
const forecourts=[[39.96,72.18],[95.86,125.64]];
const edges=[
  [north,-198,155],
  [south,-198,39.96],[park,39.96,72.18],[south,72.18,95.86],[park,95.86,125.64],[south,125.64,155]
];
const crossings=[-195.3,-102.4,-13.4,148.9];
const iron='#252b2e',stone='#b2aea4',white='#e7e4d8',yellow='#e0ba49',red='#bd302a';
// Two young trees on the Roderic Hill and Blackett frontages. Convert
// surveyed eastings to road stations for the square tree pits.
const saplings=[[-94.6-.121*5.24,5.24,7,2.4],[-141-.121*5.24,5.24,8,2.3]];
const pits=[[28.3,5.24],[44.5,9.76],[-152,-11.85],[-170,-11.73],[40,-11.02],[44,-11.15]];

// The smoothed LiDAR grid descends into the lower ground floors, starting
// on the public pavement in front of the college of music. Extend the
// surveyed road grade across that narrow strip before walking and meshing.
export function levelConsortRoad(t){
  if(!t)return;
  const {x0,z0,step,nx,nz,h}=t;
  for(let i=0;i<nx;i++){
    const x=x0+i*step;
    if(x< -110||x>40)continue;
    const j=Math.round((roadZ(x)-2.2-z0)/step);
    if(j<0||j>=nz)continue;
    const base=h[j*nx+i];
    for(let k=j+1;k<Math.min(nz,j+6);k++){
      const v=z0+k*step-roadZ(x);
      if(v>(x>=8 ? 15.2 : 11.65))break;
      const offset=k*nx+i;
      h[offset]=Math.max(h[offset],base-.06-.009*Math.max(v,0));
    }
  }
}

export function prepareConsortRoad(data){
  const roads=data.roads.filter(r=>data.names[r.n]==='Prince Consort Road'&&r.s);
  if(!roads.length)return;
  for(const r of roads) {
    // Retain the survey and route names. The new pavement has asymmetric
    // kerbs, tactile drops at the crossings and different widths on each side.
    delete r.s;
    r.w=10.75;
  }
  // Keep the shared flashing beacons, but mount them at the edge of the
  // dropped kerb rather than in the mapped centre of the pedestrian path.
  const c=data.crossings;
  for(let i=0;i<c.length;i+=5){
    if((c[i]===-102.4||c[i]===-13.4)&&Math.abs(c[i+1]-roadZ(c[i]))<.3) {
      [c[i],c[i+1]]=at(c[i]+1.66,(north+south)/2);
      c[i+3]=south-north;
    }
  }
  const f=data.furniture, kinds=data.furnitureKinds;
  if(!kinds.includes('lampR'))kinds.push('lampR');
  for(let i=f.length-4;i>=0;i-=4){
    const x=f[i+1], z=f[i+2], v=z-roadZ(x);
    if(x< -194||x>154||Math.abs(v)>11.5)continue;
    const kind=kinds[f[i]];
    // The Mines lamp and far east mast already have surveyed positions.
    if(kind==='lamp' && x!==77.9){
      if(x===-12.7||x===-83.5){ f.splice(i,4);continue; }
      f[i]=kinds.indexOf('lampR');
      [f[i+1],f[i+2]]=at(x===-88?-69-.121*4.8:x,v<0?north-.5:south+.56);
    }
    if(kind==='busstop'||kind==='bikerack'||kind==='phonebox'||kind==='postbox')f.splice(i,4);
  }
  for(const u of [-85.2,-72.9,72.2])f.push(kinds.indexOf('lampR'),...at(u,north-.6),.12);
  f.push(kinds.indexOf('postbox'),...at(-72.2,5.14),-3.02);
  const t=data.trees;
  for(let i=t.length-4;i>=0;i-=4){
    const x=t[i], z=t[i+1], v=z-roadZ(x);
    if(x< -191||x>151)continue;
    // The crown detector also picked up windows and building edges.
    if((x< -60&&v>4&&v<7.5)||(x<0&&v>5&&v<10)){
      t.splice(i,4);
      continue;
    }
    const p=pits.find(([u])=>Math.abs(u-x)<1.6 && Math.abs(v)<12.6);
    if(p){
      [t[i],t[i+1]]=at(...p);
      t[i+3]=Math.min(t[i+3],(t[i+2]-3.1)/1.66);
    }
  }
  for(const [u,v,h,r] of saplings)t.push(...at(u,v),h,r);
  // The planted bank to the east of the South Steps rises towards Albert Court.
  t.push(...at(-7.13,-18.81),9.38,3.32,...at(-29.03,-18.52),7.62,2.717);

}

function roadLayer(world){
  const low=world.quality==='low';
  const p=new FlatBuilder((u,v)=>world.heightAt(...at(u,v)),low?2.55:1.58);
  function rect(x,v,u,b,surf,col,h=.079){
    p.surface=surf;
    p.quad([x,v],[u,v],[u,b],[x,b],h,rgb(col));
  }
  function stroke(x,v,u,b,width,col=white){
    const r=.5*width/Math.hypot(x-u,v-b), dx=(b-v)*r,dz=(x-u)*r;
    p.surface=SURF.paint;
    p.quad([x+dx,v+dz],[u+dx,b+dz],[u-dx,b-dz],[x-dx,v-dz],.097,rgb(col));
  }
  // Use short sections at the slight changes in bearing before Exhibition Road.
  const x=[-199,-165,-121,-59,-44,-31,14.6,39.96,72.18,95.86,114.1,125.64,148.9,156];
  for(let i=1;i<x.length;i++){
    const a=x[i-1],b=x[i];
    const kerb=forecourts.some(([l,r])=>a>=l&&a<r)?park:south;
    rect(a,north,b,kerb,SURF.asphalt,'#626267');
    rect(a,north,b,a< -165?-13.41:-14.52,SURF.paving,a< -121?'#a9a7a2':'#c2c0b9',.138);
    rect(a,kerb,b,a>=14.6?15.1:a< -121?8.92:10.32,SURF.paving,a< -121?'#a9a7a2':'#c1bdb4',.138);
  }
  rect(156,north,162,south,SURF.asphalt,'#626267');
  // Flared mouths leave the diamond paving of Exhibition Road visible.
  rect(156,north,160,-12.4,SURF.paving,'#b9b6ad',.137);
  rect(156,south,159,7.4,SURF.paving,'#c1bdb4',.137);
  // Pair of iron channels at the gutters with slotted drains and covers.
  for(const [v,a,b] of edges){
    const dir=Math.sign(v),inner=v-dir*.14;
    rect(a,v,b,inner,SURF.stone,'#807c76',.085);
    rect(a,inner,b,inner-dir*.024,SURF.plain,'#454546',.087);
    for(let u=a+8.48;u<b-1.62;u+=19.6){
      if(crossings.some(x=>Math.abs(x-u)<2))continue;
      const c=v-dir*.34;
      rect(u-.32,c-.174,u+.32,c+.174,SURF.plain,'#373937',.09);
      for(let i=-5;i<=5;i++){
        const x=u+i*.053;
        rect(x-.011,c-.16,x+.011,c+.16,SURF.plain,'#747475',.092);
      }
      if(!low){
        p.surface=SURF.plain;
        p.disc(u+1.9,c+dir*1.13,.228,.146,rgb('#5c5c58'),12);
        p.disc(u+1.9,c+dir*1.13,.197,.147,rgb('#8d8a84'),12);
      }
    }
  }
  for(const [u,v] of [...pits,...saplings]){
    rect(u-.66,v-.66,u+.66,v+.66,SURF.plain,'#514d49',.149);
    rect(u-.61,v-.61,u+.61,v+.61,SURF.gravel,'#706353',.15);
  }
  for(const u of crossings){
    const zebra=u<0&&u> -180;
    if(u!==-195.3)for(const side of [1,-1]){
      const v=side<0?north:south, t=side*.83;
      rect(u-1.37,v,u+1.37,v+t,SURF.stone,'#bb976d',.151);
      if(!low) for(let i=-13;i<=13;i++)for(let j=1;j<=7;j++){
        const x=u+i*.1,c=v+side*j*.104;
        rect(x-.019,c-.019,x+.019,c+.019,SURF.plain,'#937755',.154);
      }
    }
    if(!zebra)continue;
    for(let v=north+.18;v<south-.21;v+=1){
      rect(u-1.37,v,u+1.37,v+.49,SURF.paint,white,.095);
    }
    for(const dir of [-1,1]){
      for(const v of [north+.47,south-.47,-1.14]){
        for(let j=0;j<8;j++){
          const x=u+dir*(2.69+j*1.52);
          const bend=Math.sign(v)*.42;
          stroke(x,v-(j%2?bend:0),x+dir*1.52,v-(j%2?0:bend),.117);
        }
      }
      for(let i=0;i<6;i++){
        const v=-1.14+dir*(.82+.68*i);
        stroke(u-dir*2.39,v,u-dir*2.39,v+.36*dir,.203);
      }
    }
  }
  // Broken outlines around the parking areas. The long yellow line is
  // interrupted at each zebra, bus stand and access.
  function parking(a,b,v){
    const dir=Math.sign(v),edge=v-dir*2.19;
    stroke(a,v-.1*dir,a,edge,.09);
    stroke(b,v-.1*dir,b,edge,.09);
    for(let x=a;x<b-.49;x+=1.27) stroke(x,edge,x+.54,edge,.081);
    for(let x=a+5.96;x<b-1;x+=5.96) {
      stroke(x,edge,x,edge+.45*dir,.079);
      stroke(x,v-dir*.06,x,v-dir*.55,.079);
    }
  }
  for(const [a,b] of [[-182,-150],[-74,-32],[6,98],[103,140]])parking(a,b,north);
  for(const [a,b] of [[-187,-123],[-82,-72],[9,34],[129,137]])parking(a,b,south);
  for(const [a,b] of forecourts){
    const n=Math.round((b-a)/2.48);
    for(let i=0;i<=n;i++){
      const x=a+.29+i*(b-a-.58)/n;
      stroke(x,.88,x,park-.24,.074);
      if(i<n)stroke(x,.88,x+2.26,.88,.064);
    }
    stroke(a,park-.41,b,park-.41,.067,'#bda055');
    for(const x of [a,b])rect(x-.12,south,x+.12,park,SURF.stone,stone,.148);
  }
  // The solo motorcycle bay has many short divisions, opposite the hall.
  for(let x=-70.7;x<=-52.68;x+=.9)stroke(x,2.14,x,3.98,.072);
  for(let x=-70.7;x< -52.78;x+=1.21)stroke(x,2.14,x+.72,2.14,.076);
  // White twenty roundel on the west approach, with an elongated outline.
  const roundel=(u,v)=>{
    const lines=[
      [-.7,-.4,-.63,-.61,-.27,-.63,-.15,-.46,-.15,-.22,-.7,.41,-.7,.63,-.11,.63],
      [.16,-.41,.27,-.63,.59,-.63,.7,-.41,.7,.41,.59,.63,.27,.63,.16,.41,.16,-.41],
    ];
    for(const l of lines)for(let i=2;i<l.length;i+=2){
      stroke(u-1.61*l[i-1],v+l[i-2],u-1.61*l[i+1],v+l[i],.11);
    }
    const corners=[[-1.29,.52],[-1.23,.78],[-1,.913],[1,.913],[1.23,.78],[1.29,.52]];
    for(const s of [-1,1]){
      for(let i=1;i<corners.length;i++){
        const [x,z]=corners[i-1],[a,b]=corners[i];
        stroke(u+x,v+s*z,u+a,v+s*b,.106);
      }
      stroke(u+1.29*s,v-.52,u+1.29*s,v+.52,.106);
    }
  };
  roundel(-171,-2.68);
  for(const [lo,hi,v] of [
    [-197,-190,south],[-195,-182,north],[-150,-145,north],[-123,-117,south],
    [-87,-82,south],[-52.3,-29,south],[-32,-28,north],[1,6,north],[1,9,south],
    [34,39.9,south],[72.2,95.83,south],[125.7,129,south],[98,103,north],[140,147,north],[137,147,south],[150.45,155,north],[150.45,155,south]
  ])for(const d of [.27,.45]){
    const z=v-d*Math.sign(v);
    stroke(lo,z,hi,z,.077,yellow);
  }
  for(const [a,b] of [[-190,-118],[-84,-29],[3,144]]){
    for(let x=a;x<b-1.96;x+=6.8){
      const v=x>38&&x<126 ? -1.71 : -1.14;
      stroke(x,v,x+1.94,v,.105);
    }
  }
  for(const [a,b] of [[-145,-120],[-86,-74.7]]){
    stroke(a,north+.29,b,north+.29,.22,yellow);
    for(const x of [a,b])stroke(x,north+.29,x,north+2.9,.108,yellow);
    for(let x=a;x<b-.87;x+=1.69)stroke(x,north+2.9,x+.81,north+2.9,.103,yellow);
    const letters={
      B:[0,0,.8,0,1,.25,1,.77,.71,1,0,1,.71,1,1,1.21,1,1.78,.8,2,0,2,0,0],
      U:[0,0,0,1.82,.2,2,.8,2,1,1.82,1,0],
      S:[1,0,.19,0,0,.22,0,.8,.19,1,.8,1,1,1.22,1,1.79,.8,2,0,2],
      T:[0,0,1,0,.5,0,.5,2],
      O:[.2,0,.8,0,1,.2,1,1.8,.8,2,.2,2,0,1.8,0,.2,.2,0],
      P:[0,2,0,0,.8,0,1,.22,1,.81,.8,1,0,1],
    };
    for(const [u,word] of [[(a+b)/2+1.6,'BUS'],[(a+b)/2-.42,'STOP']]){
      for(const [j,letter] of [...word].entries()){
        const q=letters[letter],v=north+1.6+(j-.5*word.length)*.47;
        for(let k=2;k<q.length;k+=2){
          stroke(u-.72*q[k-1],v+.311*q[k-2],u-.72*q[k+1],v+.311*q[k],.082,yellow);
        }
      }
    }
  }
  // Give way at each junction without painting over the other road.
  for(const [x,v] of [[-197.85,1.48],[158.91,-3.72]]){
    for(const dx of [-.165,.165]) for(let i=-3;i<=3;i++)
      stroke(x+dx,v+i*.69-.205,x+dx,v+i*.69+.205,.132);
  }
  const m=p.mesh(world.drapeMat,-80);
  const pos=m.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i++){
    const [x,z]=at(pos.getX(i),pos.getZ(i));
    pos.setXYZ(i,x,pos.getY(i),z);
  }
  if(world.data?.blackett)fitApproach(world,m.geometry,physicsFrame,{
    left:.85,right:7.49,edge:1.216,offset:.138,extent:7.31,lip:()=>.012
  });
  m.geometry.computeVertexNormals();
  m.geometry.computeBoundingSphere();
  m.name='Prince Consort Road · paving, crossings and bays';
  m.frustumCulled=true;
  return m;
}

export function buildConsortRoad(world,data){
  const group=new THREE.Group();
  group.name='Prince Consort Road';
  group.add(roadLayer(world));
  furniture(world,group,data);
  return group;
}

// One atlas for street plates, parking notices and the two local bus stops.
const rows=[
  ['PRINCE CONSORT ROAD',white,iron],['CITY OF WESTMINSTER    SW7',white,red],
  ['20',white,iron],['ZONE',white,iron],['↙','#205fa4',white],
  ['P','#265994',white],['Pay by phone',white,iron],
  ['RZ',red,white],['RW',red,white],['BUS STOP',red,white],
  ['360',white,iron],['Prince Consort Road',iron,white],
  ['Telephone',white,iron],['Coins & Cards',red,white],['LITTER',iron,white],
  ['TELEPHONE','#f7ecd2','#2f2b23'],
  ['LOOK RIGHT →',null,white],['← LOOK LEFT',null,white],
  ['ROYAL ALBERT HALL','#9e2738','#ffefda'],
];
function artwork(){
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=2048;
  const g=canvas.getContext('2d'), dy=canvas.height/rows.length;
  g.textAlign='center';g.textBaseline='middle';
  for(const [i,[text,bg,colour]] of rows.entries()){
    g.fillStyle=i===4?white:bg;
    if(bg)g.fillRect(0,i*dy,1024,dy);
    if(i===2||i===4){
      const disc=(r,c)=>{
        g.fillStyle=c;
        g.beginPath();g.arc(512,(i+.5)*dy,r,0,2*Math.PI);g.fill();
      };
      disc(54,i===2?red:bg);
      if(i===2)disc(42,white);
    }
    g.font='bold '+(i===4?94:i===2?57:94)+'px Arial, sans-serif';
    g.fillStyle=colour;
    g.fillText(text,512,(i+.55)*dy,i===2?68:970);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=4;
  return new THREE.MeshLambertMaterial({map,alphaTest:.34,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.09});
}

function furniture(world,group,d){
  const low=world.quality==='low', opaque=[],glass=[],lamps=[],planes=[],uv=[],edges=[];
  const grade=(u,v)=>world.heightAt(...at(u,v));
  const pipe=CYL(1,1,1,low?7:10),cap=CYL(.27,1,1,9);
  function put(shape,col,u,y,v,sx,sy,sz,delta=0,batch=opaque,rz=0){
    const [x,z]=at(u,v);
    batch.push(part(shape,col,{x,y,z,sx,sy,sz,ry:heading(u)+delta,rz}));
  }
  const box=(...a)=>put(BOX,...a);
  const post=(col,u,y,v,r,h)=>put(pipe,col,u,y,v,r,h,r);
  function solid(u,v,w,d,y,h){
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at(u+a*w/2,v+b*d/2)),y-.26,y+h);
  }
  function sign(row,u,y,v,w,h,direction=0,crop=.985){
    const a=heading(u)+direction, [x,z]=at(u,v);
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const d=(i-.5)*w;
      planes.push(x+Math.cos(a)*d,y+(j-.5)*h,z-Math.sin(a)*d);
      uv.push(.5+crop*(i-.5),1-(row+(j ? .03 : .97))/rows.length);
    }
  }
  // One direction per half of the crossing. Fit the lettering between
  // the white bands and follow the road grade at all four corners.
  for(const [row,v,dir] of [[16,3.395,1],[16,-5.605,-1],[17,-1.605,1],[17,-.605,-1]]){
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const a=-13.4+dir*(i-.5)*2.51,b=v-dir*(j-.5)*.393;
      const [x,z]=at(a,b);
      planes.push(x,grade(a,b)+.112,z);
      uv.push(.01+.98*i,1-(row+(j?.03:.97))/rows.length);
    }
  }
  // Balustrades turn outwards at the bottom of the South Steps.
  // The approach between the piers remains open to the transverse footpath.
  const planting=[];
  for(const [start,end] of [[-31.02,-25.58],[-14.38,-2.17]]) {
    const v=-14.64, y=4.29, mid=(start+end)/2,w=end-start;
    box('#bcb19c',mid,y-.17,v,w,.84,.439);
    box('#e1d9c9',mid,y+.287,v,w,.112,.477);
    box('#bdb4a3',mid,y+.985,v,w,.077,.434);
    box('#e1dacc',mid,y+1.086,v,w,.142,.483);
    const n=Math.round(w/.39);
    for(let j=1;j<n;j++) {
      const u=start+w*j/n;
      if(Math.abs(u-mid)<.32)continue;
      post('#cfc8b8',u,y+.619,v,.077,.657);
      put(cap,'#ded6c8',u,y+.529,v,.131,.272,.131);
      post('#dbd4c5',u,y+.888,v,.11,.088);
    }
    for(const u of [start,mid,end]){
      box('#d3c9b6',u,y+.28,v,.525,1.79,.513);
      box('#e7dfd2',u,y+1.19,v,.612,.12,.566);
    }
    solid(mid,v,w,.45,y-.64,1.925);
    for(let j=0;j<Math.round(w);j++)for(let k=0;k<5;k++){
      const a=start+.58+j*.97,b=v-1.077-k*1.36;
      const [x,z]=at(a,b);
      planting.push([x,Math.max(4.861,grade(a,b)+.913)+.111*Math.sin(j*k+.36),z,1.145+.101*Math.cos(2*j+k),
        ['#435e30','#40582b','#5b703f','#405e38'][(j+2*k)%4]]);
    }
  }
  world.addShrubs(planting);
  for(const [u,side] of [[-26.273,1],[-13.71,-1]]){
    const v=-15.176, y=4.26;
    post(iron,u,y+3.256,v,.076,6.741);
    for(const h of [3.062,6.432])box(iron,u+side*.591,y+h,v,1.325,.047,.05);
    const x=u+side*.676;
    box('#9e2738',x,y+4.748,v,1.062,3.324,.039);
    const a=heading(u);
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const [px,pz]=at(x,v+.031);
      planes.push(px+(i-.5)*.383*Math.cos(a),y+4.746+(j-.5)*2.897,pz-(i-.5)*.383*Math.sin(a));
      uv.push(.011+.978*j,1-(18+.03+.94*i)/rows.length);
    }
  }
  // Separate stones follow the slope. Each row of edging drops to meet
  // the tactile paving at a little over the level of the road beside it.
  const colours=['#aea99f','#a7a49e','#bdb8ae','#aba89f','#b8b6ae'];
  for(const [v,left,right] of edges){
    const spans=[[-198,-196.8],[-193.8,-103.9],[-100.9,-14.9],[-11.9,147.4],[150.4,156]];
    for(const [c,d] of spans){
      const a=Math.max(left,c),b=Math.min(right,d);
      if(b<=a)continue;
      const n=Math.ceil((b-a)/(low?1.88:1.02)),step=(b-a)/n;
      for(let j=0;j<n;j++){
        const u=a+step*j,rise=j===0 ? .078 : .168,fall=j===n-1 ? .078 : .168;
        const y0=grade(u,v)+rise, y1=grade(u+step,v)+fall;
        put(BOX,colours[(j+n)%5],u+step/2,(y0+y1)/2-.081,v+Math.sign(v)*.095,
          step*1.007-.012,.164,.224,0,edges,Math.atan2(y1-y0,step));
      }
    }
  }
  for(const span of forecourts)for(const u of span){
    const v=(south+park)/2;
    put(BOX,stone,u,grade(u,v)+.078,v,.232,.168,park-south,0,edges);
  }
  function bollard(u,v){
    const y=grade(u,v)+.13;
    post(iron,u,y+.42,v,.066,.86);
    post(iron,u,y+.123,v,.091,.25);
    post('#c5b886',u,y+.694,v,.068,.041);
    put(cap,iron,u,y+.892,v,.078,.091,.078);
    solid(u,v,.13,.13,y,.91);
  }
  // Refuge islands. A short opening between the two ends leaves the
  // mapped crossing line clear, including the unmarked corner refuges.
  for(const x of crossings){
    for(const side of [-1,1]){
      const u=x+side*2.39,v=-1.14,y=grade(u,v)+.078;
      box(stone,u,y+.027,v,1.63,.21,1.16);
      box('#84817d',u,y+.137,v,1.44,.024,.946);
      put(pipe,stone,u+side*.798,y+.024,v,.578,.21,.578);
      put(pipe,'#84817d',u+side*.799,y+.137,v,.493,.027,.478);
      if(x===-13.4){
        box(iron,u,y+.217,v,.38,.142,.35);
        box(iron,u,y+.664,v,.226,.85,.226);
        for(const k of [-1,1])box(white,u+k*.117,y+.696,v,.013,.603,.089);
        solid(u,v,.32,.32,y,1.09);
        continue;
      }
      box(iron,u,y+.175,v,.523,.112,.513);
      box(x< -190?iron:'#d8b339',u,y+.67,v,.42,.954,.318);
      box(x< -190?iron:'#fbf5e7',u+side*.222,y+.72,v,.05,.868,.321);
      const angle=Math.PI/2*side;
      box('#f1efe4',u+side*.248,y+.896,v,.059,.358,.375);
      sign(4,u+side*.282,y+.896,v,.31,.31,angle,.115);
      solid(u,v,.49,.39,y,1.12);
    }
  }
  // Street nameplates at the corner and roundels on both approaches.
  for(const [u,v] of [[154.5,5.31],[-191.1,-7.33]]){
    const y=grade(u,v);
    post(iron,u,y+1.56,v,.057,3.18);
    box(iron,u,y+2.91,v,.097,.54,3.07);
    for(const side of [-1,1]){
      const a=Math.PI/2*side;
      sign(0,u+side*.059,y+2.84,v,2.99,.342,a);
      sign(1,u+side*.059,y+3.062,v,2.99,.122,a);
    }
    solid(u,v,.12,.12,y,3.17);
  }
  for(const v of [-7.1,5.06]){
    const u=151.88,y=grade(u,v);
    post(iron,u,y+1.836,v,.054,3.71);
    box(iron,u,y+3.064,v,.091,1.22,.81);
    box(white,u+.055,y+3.064,v,.029,1.16,.76);
    const a=Math.PI/2;
    sign(2,u+.082,y+3.252,v,.671,.67,a,.114);
    sign(3,u+.084,y+2.68,v,.642,.237,a,.28);
    solid(u,v,.12,.12,y,3.71);
  }
  for(const [u,v] of [[-178,-7.12],[-154,-7.17],[-76.5,5.09],[-54,-7.14],[34.2,-7.21],[90.4,-7.18],[112.4,4.87],[132.5,-7.19]]){
    const y=grade(u,v), side=v<0?1:-1;
    post(iron,u,y+1.3,v,.034,2.73);
    box(iron,u,y+2.386,v,.552,.511,.069);
    box(white,u,y+2.386,v+side*.04,.526,.492,.024);
    sign(5,u,y+2.47,v+side*.057,.22,.235,side<0?Math.PI:0,.102);
    sign(6,u,y+2.24,v+side*.057,.493,.106,side<0?Math.PI:0,.613);
  }
  // Retain the lamp model and shared night lighting. The brass collars
  // and tapered finial follow the very same transform as the lamp heads.
  const lampsAt=[];
  for(let i=0;i<d.furniture.length;i+=4){
    const k=d.furniture[i];
    if(d.furnitureKinds[k]==='lampR')lampsAt.push([d.furniture[i+1],d.furniture[i+2]]);
  }
  const m=d.landmarks.rsmEntrance;
  if(m)lampsAt.push([m.x-4.86*Math.cos(m.a)+10.93*Math.sin(m.a),m.z+4.86*Math.sin(m.a)+10.93*Math.cos(m.a)]);
  for(const [x,z] of lampsAt){
    const y=world.heightAt(x,z);
    for(const [dy,r] of [[1.573,.187],[1.694,.183],[4.147,.132],[9.606,.134],[10.547,.311]]){
      opaque.push(part(pipe,'#c8a05d',{x,z,y:y+dy,sx:r,sy:.052,sz:r}));
    }
    opaque.push(part(cap,'#c89f4e',{x,z,y:y+10.916,sx:.078,sy:.255,sz:.078}));
  }
  function bin(u,v){
    const base=grade(u,v)+.128;
    post(iron,u,base+.46,v,.311,.92);
    post('#c0a35d',u,base+.69,v,.32,.028);
    post('#111313',u,base+.818,v,.32,.176);
    put(cap,iron,u,base+.967,v,.354,.154,.354);
    sign(14,u,base+.525,v+.32,.338,.089,0,.369);
    solid(u,v,.5,.5,base,.99);
  }
  // NaPTAN records two eastbound stops. Only RZ has a seat and shelter.
  for(const [u,v,code] of [[-86.78,-7.42,7],[-133,-7.44,8]]){
    const y=grade(u,v)+.125;
    post(iron,u,y+1.7,v,.049,3.44);
    post('#bbb8ae',u,y+.83,v,.058,.77);
    box(iron,u,y+2.857,v,.076,.836,.565);
    box(iron,u,y+1.56,v,.078,.76,.42);
    for(const s of [-1,1]){
      const a=Math.PI/2*s;
      sign(code,u+.045*s,y+3.09,v,.515,.321,a,.179);
      sign(9,u+.045*s,y+2.816,v,.515,.178,a,.603);
      sign(10,u+.045*s,y+2.584,v,.515,.239,a,.193);
      box(white,u+.044*s,y+1.549,v,.014,.736,.4);
      for(let k=-3;k<=3;k++)box(k===3?red:'#747e88',u+.055*s,y+1.553+k*.087,v,.014,k===3 ? .083 : .025,.342);
    }
    bin(u+(code===7 ? -5.73 : 1.13),v);
    solid(u,v,.123,.123,y,3.29);
  }
  const u=-89.8,v=-7.59,y=grade(u,v)+.144;
  box(iron,u,y+2.403,v,4.13,.207,1.484);
  box(red,u,y+2.328,v,4.15,.073,1.507);
  box('#eae9dc',u,y+2.274,v,3.878,.027,1.241,0,lamps);
  for(const j of [-1,0,1]){
    box('#81959d',u+j*1.253,y+1.22,v-.603,1.203,1.971,.039,0,glass);
    for(const h of [1.05,1.14])box('#d1d6d7',u+j*1.253,y+h,v-.572,1.203,.021,.017);
    box(red,u+j*.88,y+.475,v-.305,.844,.107,.41);
    box(iron,u+j*.88,y+.253,v-.31,.071,.48,.075);
  }
  for(const j of [-1.5,-.5,.5,1.5])box(iron,u+j*1.253,y+1.13,v-.603,.071,2.37,.093);
  for(const j of [-1,1]){
    box(iron,u+j*1.881,y+1.13,v+.514,.073,2.37,.073);
    box('#81959d',u+j*1.881,y+1.22,v,.042,1.985,1.154,0,glass);
  }
  sign(11,u,y+2.444,v+.749,2.2,.131);
  solid(u,v,3.82,1.21,y,2.4);
  for(const [cx,cz,num] of [[-178.3,5.37,5],[-65.1,5.12,8],[-64.3,-7.47,5],[150.3,-10.42,2]]){
    for(let i=0;i<num;i++){
      const x=cx+(i-(num-1)/2)*.86,base=grade(x,cz)+.137;
      for(const d of [-1,1])post(iron,x,base+.384,cz+d*.398,.022,.785);
      box(iron,x,base+.766,cz,.045,.047,.826);
      box(iron,x,base+.655,cz,.034,.035,.815);
    }
  }
  // The red K6 beside the Royal College of Music. Three lights per row
  // distinguish the solid cast-iron door from the steel booths farther west.
  {
    const x=15.4,v=10.69,y=grade(x,v)+.129,frame='#a0201d';
    box(iron,x,y+.08,v,.945,.184,.958);
    box(frame,x,y+1.299,v,.899,2.419,.909);
    box(red,x,y+2.494,v,1.022,.112,1.024);
    box(frame,x,y+2.569,v,.937,.053,.941);
    put(cap,red,x,y+2.619,v,.465,.114,.466);
    for(const side of [-1,1]){
      box('#384650',x,y+1.268,v+side*.462,.723,1.736,.026);
      box('#384650',x+side*.454,y+1.268,v,.026,1.736,.723);
      sign(15,x,y+2.309,v+side*.459,.724,.147,side>0?0:Math.PI,.666);
      sign(15,x+side*.455,y+2.309,v,.724,.147,side*Math.PI/2,.666);
      for(let j=0;j<=8;j++){
        const h=y+.4+j*.217;
        box(red,x,h,v+side*.481,.734,.026,.023);
        box(red,x+side*.475,h,v,.023,.026,.734);
      }
      for(const j of [-1,1]){
        box(red,x+j*.197,y+1.268,v+side*.481,.029,1.732,.023);
        box(red,x+side*.475,y+1.268,v+j*.197,.023,1.732,.029);
      }
    }
    box('#af9a73',x+.289,y+1.12,v-.514,.037,.228,.052);
    solid(x,v,.915,.915,y,2.65);
  }
  for(const x of [-188.2,-184.65]){
    const v=5.34, y=grade(x,v)+.126;
    box('#4c5358',x,y+2.165,v,.976,.22,1.04);
    box(red,x,y+2.26,v,.991,.067,1.049);
    box(iron,x,y+.096,v,.961,.19,.947);
    for(const side of [-1,1]){
      for(const j of [-1,1])box('#70787b',x+side*.437,y+1.124,v+j*.431,.066,2.022,.06);
      box('#88a1b1',x+side*.437,y+1.131,v,.024,1.899,.8,0,glass);
    }
    box('#a2a5a4',x,y+1.113,v+.402,.827,1.87,.067);
    box(iron,x,y+1.279,v+.27,.393,.531,.187);
    box('#989d9e',x,y+1.272,v+.169,.223,.302,.022);
    sign(12,x,y+2.154,v-.534,.942,.19,Math.PI,.635);
    sign(13,x,y+1.946,v-.456,.814,.142,Math.PI,.768);
    solid(x,v,.905,.91,y,2.31);
  }
  for(const x of [21.5,31.75,38.3,73.45,92.9,94.5,126.8,132.25,145.7])bollard(x,4.862);
  for(const [u,v] of [[-16.4,5.24],[60.8,4.98],[141.33,-7.35]])bin(u,v);

  function batch(name,parts,mat,shadow=false){
    const m=new THREE.Mesh(mergeParts(parts),mat);
    m.name='Prince Consort Road · '+name;
    m.castShadow=shadow&&!low;
    m.receiveShadow=true;
    group.add(m);
    return m;
  }
  batch('granite kerbs',edges,world.propMat);
  batch('shelter, poles and refuges',opaque,world.propMat,true);
  const windows=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.31,depthWrite:false});
  batch('shelter glass',glass,windows);
  const lit=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffdf9d',emissiveIntensity:0});
  batch('shelter light',lamps,lit);
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(planes,3));
  geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geom.computeVertexNormals();
  const signs=new THREE.Mesh(geom,artwork());
  signs.name='Prince Consort Road · notices';
  group.add(signs);
  world.nightHooks.push(n=>{lit.emissiveIntensity=1.45*n;signs.material.emissiveIntensity=.09+.19*n;});
}

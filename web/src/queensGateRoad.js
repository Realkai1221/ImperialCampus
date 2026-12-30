// Queen's Gate. U points east across the two carriageways. V increases
// south, starting level with the campus origin. The median fans out below
// Queen's Gate Terrace. Paving and hardware share this inclined frame.
import * as THREE from 'three';
import { courtGate } from './alexandra.js';
import {fitApproach} from './entrancePaving.js';
import {openingFrame} from './openings.js';
import { FlatBuilder, SURF, BOX, CYL, rgb, mergeParts, part } from './geom.js';

const angle=.128, c=Math.cos(angle), s=Math.sin(angle), startX=-183.72;
const at=(u,v)=>[startX+c*u+s*v,c*v-s*u];
const uv=(x,z)=>[(x-startX)*c-z*s,(x-startX)*s+z*c];
const kerb=3.265, west=-17.22, zebra=53.89;
const [,drive]=uv(...courtGate);
const eastMedian=v=>-5.67+Math.min(1.47,Math.max(0,(v+48)*.016));
const westMedian=v=>-8.36-Math.min(.33,Math.max(0,(v+48)*.004));
const grey='#b7b3ac', asphalt='#606064', white='#deded7', yellow='#e3b536', black='#27292c';
const islands=[[-136.5,-59.91],[-51.55,39.92],[47.74,60.15]];
const trees=[
  // [offset, station, height, crown radius] in metres
  [4.13,-92.63,15.3,4.09],[4.01,-82.91,13.12,3.94],[4.03,-69.44,15.29,4.21],
  [4.06,-58.71,18.54,4.81],[4.07,-50.8,17.46,4.71],[4.1,-34.68,18.13,4.67],
  [4.09,-23.21,15.72,4.15],[4.03,-13.91,16.94,4.04],[4.025,16.49,13.99,3.86],
  [4.08,25.84,13.42,3.78],[4.03,43.59,15.43,4.82],
  [-17.97,-132.34,11.37,3.09],[-18.028,-115.91,13.28,3.41],[-18.05,-95.1,9.57,2.98],
  [-18.01,-74.3,11.53,4.07],[-18.13,-43.42,8.61,2.43],[-18.07,1.04,10.08,3.01],
  [-18.07,34.33,12.22,3.55],
];

// The 4 m DEM averages the basement beside Alexandra Court into the
// footpath. Extend the adjacent lane grade to the fence, without raising
// the lower courtyard or levelling the longitudinal fall towards the south.
export function levelQueensGateRoad(t){
  if(!t)return;
  for(let j=0;j<t.nz;j++){
    const z=t.z0+j*t.step;
    if(z< -12 || z>48)continue;
    const centre=Math.round((startX+z*s/c-t.x0)/t.step);
    const k=j*t.nx+centre;
    if(centre<0||centre+2>=t.nx)continue;
    for(let i=1;i<=2;i++){
      const [u]=uv(t.x0+(centre+i)*t.step,z);
      if(u<=9.4)t.h[k+i]=Math.max(t.h[k+i],t.h[k]-.075);
    }
  }
}

export function prepareQueensGateRoad(data){
  const id=data.names.indexOf("Queen's Gate");
  const east=data.roads.find(r=>r.n===id && r.p[0]===-203.6);
  if(!east?.s)return;
  // Split the northbound line at the two cross streets, maintaining the
  // original road index and pavement flags outside this modelled strip.
  delete east.s;
  for(const r of [...data.roads]){
    // Disable only the short link across the median. The shared kerb
    // generator would otherwise put a strip of concrete through each gap.
    if((r.p[0]===-201.7 && r.p[1]===-55.1)||(r.p[0]===-189.6 && r.p[1]===44.9 && r.n!==id)){
      delete r.s;
    }
    if(r.p[0]===-187.4 && r.p[1]===65.7 && r.p[6]===-169.7){
      data.roads.push({...r,p:r.p.slice(0,8),s:0});
      r.p=r.p.slice(6);
    }
    if(r.n!==id)continue;
    const p=r.p,i=p.indexOf(-187.4);
    if(i>=0 && p[i+1]===65.7){
      data.roads.push({...r,p:p.slice(i),s:0});
      r.p=p.slice(0,i+2);
    }
    if(p[0]===-189.6 && p[1]===44.9){
      const j=p.indexOf(-215.4);
      if(j>0){data.roads.push({...r,p:p.slice(0,j+2),s:0});r.p=p.slice(j);}
    }
  }
  // Keep the shared animated amber globes, just off the crossing line.
  const a=data.crossings;
  for(let i=0;i<a.length;i+=5){
    if(a[i+1]!==54.9 && a[i+1]!==53.1)continue;
    if(a[i]!==-188.3 && a[i]!==-175)continue;
    const [l,r]=a[i]===-175?[eastMedian(zebra),kerb]:[west,westMedian(zebra)];
    [a[i],a[i+1]]=at((l+r)/2,zebra-1.76);
    a[i+2]=Math.PI/2-angle;
    a[i+3]=r-l-.45;
  }
  const f=data.furniture;
  for(let i=f.length-4;i>=0;i-=4){
    const [u,v]=uv(f[i+1],f[i+2]);
    // The old light at Alexandra Court sits just inside the new railings.
    if(u< -20 || u>7.2 || v< -137 || v>61)continue;
    const k=data.furnitureKinds[f[i]];
    if(['lamp','bikerack','bikedock','busstop'].includes(k))f.splice(i,4);
  }
  const t=data.trees;
  for(let i=t.length-4;i>=0;i-=4){
    const [u,v]=uv(t[i],t[i+1]);
    // Some LiDAR crowns are centred over the carriageway. Anchor their
    // stems in the paving cut-outs on the nearest side of the street.
    if(v> -137 && v<59 && u> -20.45 && u<7.17)t.splice(i,4);
  }
  for(const [u,v,h,r] of trees)t.push(...at(u,v),h,r);
}

function paving(world,group,parts){
  const low=world.quality==='low',h=(u,v)=>world.heightAt(...at(u,v));
  const p=new FlatBuilder(h,low?2.26:1.55);
  function quad(a,b,d,e,material,col,y){
    p.surface=material;
    p.quad(a,b,d,e,y,rgb(col));
  }
  const rect=(a,b,d,e,...args)=>quad([a,b],[d,b],[d,e],[a,e],...args);
  function line(a,b,d,e,w=.078,col=white){
    const t=w*.5/Math.hypot(e-b,d-a),x=(e-b)*t,z=(a-d)*t;
    quad([a-x,b-z],[a+x,b+z],[d+x,e+z],[d-x,e-z],SURF.paint,col,.103);
  }
  // Lay the two through lanes first, keeping the cross-street mouths open.
  rect(west,-143.88,kerb,64.08,SURF.asphalt,asphalt,.079);
  for(const [a,b] of [[-137.29,drive-3.65],[drive+3.65,60.79]])
    rect(kerb,a,9.62,b,SURF.paving,'#bcbab5',.145);
  rect(kerb,drive-3.65,9.62,drive+3.65,SURF.paving,'#bcbab5',.142);
  rect(kerb,drive-1.861,6.97,drive+1.861,SURF.granite,'#817e79',.154);
  for(const [a,b] of [[-143.5,-59.45],[-51.32,39.88],[47.85,64.2]])
    rect(west,a,-22.5,b,SURF.paving,grey,.147);
  for(const [a,b] of islands){
    const split=[a,...[-48,43.87].filter(v=>v>a && v<b),b];
    for(let i=1;i<split.length;i++){
      const v=split[i-1],z=split[i];
      quad([westMedian(v),v],[eastMedian(v),v],[eastMedian(z),z],[westMedian(z),z],SURF.paving,'#aba69d',.146);
    }
    for(const v of [a,b]){
      const l=westMedian(v), r=eastMedian(v);
      p.surface=SURF.stone;
      p.disc((l+r)/2,v,(r-l)/2,.149,rgb('#a9a69e'),20);
      const dir=v===a?-1:1,m=(l+r)/2,radius=(r-l-.24)/2;
      for(let j=0;j<12;j++){
        const theta=(j+.5)*Math.PI/12,x=m+Math.cos(theta)*radius,z=v+dir*Math.sin(theta)*radius;
        const [px,pz]=at(x,z);
        parts.push(part(BOX,grey,{x:px,y:h(x,z)+.098,z:pz,ry:angle-dir*theta,
          sx:.244,sy:.179,sz:radius*.257}));
      }
    }
  }
  // Kerb stones and iron drains. Follow the actual grade at the ends of
  // each stone and lower them across the dropped footway and zebra.
  function edging(u,a,b,side){
    const n=Math.ceil((b-a)/(low?1.87:1.17));
    line(u(a)-.145*side,a,u(b)-.145*side,b,.25,'#7c7a77');
    for(let i=0;i<n;i++){
      const v=a+i*(b-a)/n,z=a+(i+1)*(b-a)/n,x=u(v),y=u(z);
      if(Math.abs((v+z)*.5-zebra)<1.58 || (x===kerb && Math.abs((v+z)*.5-drive)<3.24))continue;
      const g=h(x,v),q=h(y,z);
      const [px,pz]=at((x+y)*.5+side*.108,(v+z)*.5);
      parts.push(part(BOX,i%4?'#b9b4aa':'#c0bdb8',{x:px,z:pz,y:(g+q)*.5+.097,sx:.235,sy:.171,sz:z-v-.013,
        ry:angle+Math.atan2(y-x,z-v),rx:-Math.atan2(q-g,z-v)}));
    }
    for(let v=a+7.14;v<b-.48;v+=18.85){
      const x=u(v)-.36*side;
      rect(x-.176,v-.287,x+.176,v+.287,SURF.plain,'#3c3b3b',.117);
      for(let j=-4;j<=4;j++){
        const z=v+j*.059;
        rect(x-.154,z-.011,x+.154,z+.011,SURF.plain,'#82817c',.119);
      }
      if(!low && Math.abs(v-zebra)>2){
        p.disc(x+1.52*side,v-.46,.242,.154,rgb('#5d5d5a'),12);
        p.disc(x+1.52*side,v-.46,.207,.156,rgb('#93938e'),12);
      }
    }
  }
  edging(()=>kerb,-137.29,60.79,1);
  for(const [a,b] of islands){
    edging(()=>west,a,b,-1);
    edging(eastMedian,a,b,-1);
    edging(westMedian,a,b,1);
  }
  // Follow both painted edges of the dropped kerb to the brick
  // gateposts. Use the gate centre even where the two street axes differ.
  for(const dir of [-1,1]){
    const arc=t=>[kerb+1.47*(1-Math.cos(t)),drive+dir*(3.33-1.47*Math.sin(t))];
    for(let i=0;i<9;i++){
      const a=arc(Math.PI*i/18),b=arc(Math.PI*(i+1)/18);
      quad([a[0],drive+dir*1.84],a,b,[b[0],drive+dir*1.84],SURF.granite,'#817e79',.153);
      quad(a,b,[b[0],b[1]+dir*.188],[a[0],a[1]+dir*.188],SURF.stone,grey,.164);
      quad(a,b,[b[0]-.052,b[1]-dir*.071],[a[0]-.052,a[1]-dir*.071],SURF.paint,yellow,.167);
    }
    const v=drive+dir*1.86;
    rect(kerb+1.47,v,6.97,v+dir*.19,SURF.stone,grey,.163);
    rect(kerb+1.47,v,6.97,v-dir*.076,SURF.paint,yellow,.169);
  }
  // Parallel bays on both sides of each carriageway. Break the single
  // yellow line at the shelter and the service access.
  function bays(edge,a,b,dir){
    const inside=2.021*dir;
    for(const z of [a,b])line(edge(z)+dir*.15,z,edge(z)+inside,z);
    for(let v=a;v<b-.5;v+=1.21)line(edge(v)+inside,v,edge(v+.51)+inside,v+.51);
    for(let v=a+5.66;v<b-.7;v+=5.66){
      line(edge(v)+inside,v,edge(v)+inside-.39*dir,v);
      line(edge(v)+dir*.1,v,edge(v)+dir*.56,v);
    }
  }
  for(const [a,b] of [[-99.21,-94.8],[-91.6,-48.37],[-37.16,drive-3.8],[drive+3.8,35.07]])
    bays(()=>kerb,a,b,-1);
  for(const [a,b] of [[-133,-62.4],[-48.2,35.43]]){
    bays(eastMedian,a,b,1); bays(westMedian,a,b,-1); bays(()=>west,a,b,1);
  }
  for(const [a,b] of [[-121,drive-3.72],[drive+3.72,36.18]])line(kerb-.319,a,kerb-.319,b,.074,yellow);
  for(const [a,b] of [[-137.3,-60.37],[-50.21,36.07]])line(west+.31,a,west+.31,b,.072,yellow);
  // Stop RT. Paint the box around the waiting area.
  line(kerb-.24,-136,kerb-.24,-121.11,.215,yellow);
  for(const z of [-136,-121.11])line(kerb-.24,z,kerb-2.89,z,.112,yellow);
  for(let v=-136;v<-121.98;v+=1.41)line(kerb-2.89,v,kerb-2.89,v+.73,.1,yellow);
  // Two marked crossings with buff tactile returns and lead-in zigzags.
  for(const [l,r] of [[west,westMedian(zebra)],[eastMedian(zebra),kerb]]){
    for(let x=l+.25;x<r-.49;x+=1.021)rect(x,zebra-1.34,x+.51,zebra+1.34,SURF.paint,white,.105);
    for(const dir of [-1,1]){
      const x=dir===1?r:l;
      rect(x,zebra-1.31,x+dir*.91,zebra+1.31,SURF.stone,'#c2a579',.152);
      if(!low)for(let i=-12;i<=12;i++)for(let j=1;j<=8;j++){
        const a=x+j*.104*dir,b=zebra+i*.1;
        rect(a-.019,b-.019,a+.019,b+.019,SURF.plain,'#927c62',.157);
      }
      for(const side of [-1,1]){
        for(let j=0;j<(side<0?9:4);j++){
          const v=zebra+side*(1.93+j*1.46);
          line(x-dir*(j%2?.712:.302),v,x-dir*(j%2?.302:.712),v+side*1.46,.119);
        }
      }
    }
  }
  // Short rows of give-way dashes at each side road.
  for(const [u,v,side] of [[kerb,64.03,1],[west,-55.29,-1],[west,43.84,-1]])
    for(const k of [.55,.89])for(let j=-4;j<=4;j++)line(u+k*side,v+j*.74-.211,u+k*side,v+j*.74+.211,.126);
  for(const [u,v] of trees){
    rect(u-.59,v-.61,u+.59,v+.61,SURF.plain,'#5b5145',.153);
    rect(u-.523,v-.543,u+.523,v+.543,SURF.gravel,'#80715e',.155);
  }
  const mesh=p.mesh(world.drapeMat,-79);
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const [x,z]=at(pos.getX(i),pos.getZ(i));
    pos.setXYZ(i,x,pos.getY(i),z);
  }
  const door=world.data?.entrances?.find(e=>e.n==='Huxley Building');
  if(door)fitApproach(world,mesh.geometry,openingFrame(door.x,door.z,door.a,[]),{
    left:-10.49,right:1.79,edge:.55,offset:.145,extent:6.71,
    lip:u=>.014+.017*THREE.MathUtils.smoothstep(-u,3.42,8.51)
  });
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.computeVertexNormals();
  mesh.name='Queen’s Gate · divided carriageway and paving';
  group.add(mesh);
}

// A single locally painted sheet supplies both the enamel signs and the
// yellow bus stop lettering. The labels intentionally omit times and fees.
const red='#c62836', blue='#244984';
const rows=[
  ['RT',red,white,.143],['BUS STOP',white,black,.545],
  ['Imperial College / Queens Gate Terrace',black,white,.971],
  ['IMPERIAL COLLEGE',red,white,.887],['392',black,white,.204],
  ['P',blue,white,.124],['Pay by phone',white,black,.784],
  ['QUEEN’S GATE  SW7',white,black,.948],['Controlled',white,black,.69],
  ['ZONE',white,black,.412],['↙',blue,white,.123],
  ['BUS',null,yellow,.35],['STOP',null,yellow,.44],
  ['Santander Cycles',red,white,.957],['LITTER',black,white,.481],['Telephone',white,black,.722],
  ['70',black,white,.145],
];
function atlas(){
  const cv=document.createElement('canvas');
  cv.width=1024;cv.height=rows.length*128;
  const g=cv.getContext('2d');
  g.textAlign='center';g.textBaseline='middle';
  for(const [i,[txt,bg,col,crop]] of rows.entries()){
    const y=i*128;
    if(bg){
      g.fillStyle=bg;
      if(i===0 || i===10){
        g.beginPath();g.arc(512,y+64,60,0,2*Math.PI);g.fill();
      }else g.fillRect(0,y,1024,128);
    }
    g.fillStyle=col;
    g.font='bold '+(i===10?110:i===0?69:95)+'px Arial';
    g.fillText(txt,512,y+69,crop*945);
  }
  const map=new THREE.CanvasTexture(cv);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.1,alphaTest:.29});
}

export function buildQueensGateRoad(world,data){
  const group=new THREE.Group();
  group.name='Queen’s Gate';
  const low=world.quality==='low',solid=[],glass=[],lit=[],xyz=[],tex=[],kerbs=[];
  paving(world,group,kerbs);
  const pipe=CYL(1,1,1,low?6:9),shade=CYL(.11,.29,.134,10),lamp=new THREE.SphereGeometry(1,10,6);
  const grade=(u,v)=>world.heightAt(...at(u,v))+.136;
  function add(geo,col,u,v,y,sx,sy,sz,rz=0,batch=solid,ry=0){
    const [x,z]=at(u,v);
    batch.push(part(geo,col,{x,z,y,sx,sy,sz,ry:angle+ry,rz}));
  }
  const box=(...args)=>add(BOX,...args);
  const rod=(col,u,v,y,r,h)=>add(pipe,col,u,v,y,r,h,r);
  function line(col,x,y,a,b,v,w){
    box(col,(x+a)/2,v,(y+b)/2,Math.hypot(x-a,y-b)+.009,w,w,Math.atan2(b-y,a-x));
  }
  function block(u,v,w,d,y,h){
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+i*w/2,v+j*d/2)),y-.28,y+h);
  }
  const corners=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
  function uvFor(row,i,j){
    tex.push(.5+(i-.5)*rows[row][3],1-(row+.032+.936*(1-j))/rows.length);
  }
  function sign(row,u,v,y,w,h,a=0){
    for(const [i,j] of corners){
      const [x,z]=at(u+w*(i-.5)*Math.cos(a),v-w*(i-.5)*Math.sin(a));
      xyz.push(x,y+h*(j-.5),z);uvFor(row,i,j);
    }
  }
  // Swan necks are formed from tapered poles, circular scrolls and short
  // inclined sections. The double lanterns on the island face both lanes.
  const loop=new THREE.TorusGeometry(1,.124,4,low?9:15);
  function light(u,v,directions){
    const y=grade(u,v),height=directions.length===2?9.83:8.38;
    rod(black,u,v,y+height/2,.079,height);
    add(CYL(.118,.192,1,9),black,u,v,y+.872,1,1.744,1);
    for(const [h,r,w] of [[.125,.248,.243],[.32,.209,.107],[1.605,.16,.083],[1.847,.134,.097],
        [height-1.13,.126,.052],[height-.69,.119,.072],[height,.131,.083]]){
      rod('#363938',u,v,y+h,r,w);
    }
    add(lamp,black,u,v,y+height+.137,.086,.129,.086);
    for(const side of directions){
      let x=u,top=y+height-.39;
      for(let j=1;j<=9;j++){
        const t=j*Math.PI/9,xx=u+side*.771*(1-Math.cos(t)),yy=y+height-.39+.598*Math.sin(t);
        line(black,x,top,xx,yy,v,.06);
        x=xx;top=yy;
      }
      line(black,u,y+height-1.11,u+.825*side,y+height-.05,v,.041);
      add(loop,black,u+.312*side,v,y+height-.261,.244,.244,.244);
      if(!low)add(loop,black,u+.755*side,v,y+height-.035,.118,.118,.118);
      add(shade,black,x,v,top-.113,1,1,1);
      rod(black,x,v,top-.193,.34,.042);
      add(lamp,'#fff1d1',x,v,top-.24,.225,.171,.225,0,lit);
    }
    block(u,v,.275,.275,y,height);
  }
  for(const v of [-129.1,-71.15,-10.12,32.13,57.18])light(kerb+.47,v,[-1]);
  for(const v of [-117.91,-89.28,-33.41,-2.83,28.51])light(west-.538,v,[1]);
  for(const v of [-119.1,-94.53,-67.72,-39.94,-11.87,16.94,37.96,49.37])
    light((eastMedian(v)+westMedian(v))/2,v,[-1,1]);
  for(const [u,v] of [[kerb+.52,-97.24],[kerb+.61,-37.227],[kerb+.47,14.17],
       [west-.47,-100.71],[west-.56,11.12],[-6.81,-89.51],[-6.61,19.12]]){
    const y=grade(u,v);
    rod(black,u,v,y+1.287,.042,2.583);
    for(const side of [-1,1]){
      box('#757572',u,v,y+2.29,.592,.475,.062);
      const a=side<0?Math.PI:0;
      sign(5,u,v+side*.034,y+2.374,.225,.23,a);
      sign(6,u,v+side*.037,y+2.168,.565,.162,a);
    }
  }
  // The centre strip is interrupted by the two western side streets.
  for(const v of [-135.68,-60.94,-50.83,39.08,48.59,59.48]){
    const u=(eastMedian(v)+westMedian(v))/2,y=grade(u,v);
    box(black,u,v,y+.13,.541,.254,.58);
    box('#e0b337',u,v,y+.601,.437,.967,.414);
    for(const side of [-1,1]){
      box('#f1ede1',u,v+side*.221,y+.677,.414,.752,.049);
      sign(10,u,v+side*.25,y+.801,.374,.38,side<0?Math.PI:0);
    }
    block(u,v,.486,.451,y,1.14);
  }
  for(const [u,v] of [[-6.84,-62.24],[-6.51,-49.63]]){
    const y=grade(u,v);
    rod(black,u,v,y+1.5,.043,3.14);
    box(black,u,v,y+2.71,.09,.912,.806);
    for(const side of [-1,1]){
      const a=side*Math.PI/2;
      box(white,u+side*.049,v,y+2.71,.014,.864,.764);
      sign(8,u+side*.06,v,y+3.007,.724,.153,a);
      sign(9,u+side*.06,v,y+2.851,.522,.135,a);
      add(lamp,red,u+side*.062,v,y+2.551,.02,.203,.203);
      add(lamp,blue,u+side*.072,v,y+2.551,.018,.163,.163);
    }
  }
  for(const v of [-136.36,59.23]){
    const u=kerb+.564,y=grade(u,v);
    rod(black,u,v,y+1.492,.058,3.046);
    box(black,u,v,y+2.832,2.214,.452,.132);
    for(const d of [-1,1])sign(7,u,v+d*.076,y+2.832,2.124,.374,d>0?0:Math.PI);
    block(u,v,.125,.13,y,2.41);
  }
  // RT shelter, narrow seat, rear glass screen and red enamel fascia.
  const u=kerb+.98,v=-132.01,y=grade(u,v);
  for(const d of [-1,1]){
    box(black,u+.548,v+d*1.989,y+1.154,.081,2.333,.081);
    box(black,u-.52,v+d*1.989,y+1.154,.079,2.333,.079);
    box('#aac2c7',u,v+d*1.988,y+1.203,1.029,2.093,.029,0,glass);
    block(u,v+d*1.989,1.09,.078,y,2.36);
    box(black,u+d*.71,v,y+2.327,.086,.214,4.424);
    box(red,u+d*.711,v,y+2.441,.102,.057,4.446);
    sign(2,u+d*.767,v,y+2.334,3.931,.187,d*Math.PI/2);
    box(black,u,v+d*2.181,y+2.327,1.418,.214,.091);
    box(red,u,v+d*2.181,y+2.44,1.484,.047,.106);
  }
  box('#b3c9d2',u+.556,v,y+1.191,.026,2.081,3.918,0,glass);
  box(black,u+.566,v,y+1.137,.052,.037,3.968);
  box(black,u+.561,v,y+1.16,.063,2.323,.051);
  box('#4d5154',u,v,y+2.321,1.389,.111,4.389);
  box('#fff1cf',u,v,y+2.254,.604,.028,3.31,0,lit);
  box(red,u+.281,v,y+.487,.289,.072,2.583);
  for(const d of [-1,1])box(black,u+.281,v+d*.962,y+.25,.072,.496,.072);
  block(u+.51,v,.099,3.982,y,2.35);
  const stop=kerb+.643,spot=-126.08,base=grade(stop,spot);
  rod(black,stop,spot,base+1.648,.062,3.29);
  for(const d of [-1,1]){
    sign(0,stop,spot+d*.076,base+3.322,.556,.549,d===1?0:Math.PI);
    sign(1,stop,spot+d*.071,base+2.903,.556,.202,d===1?0:Math.PI);
    sign(16,stop,spot+d*.071,base+2.679,.246,.218,d===1?0:Math.PI);
    if(d===1)box(white,stop,spot,base+1.625,.249,.678,.165);
    for(let i=0;i<8;i++)box('#797c7d',stop,spot+d*.091,base+1.843-.062*i,.202,.016,.021);
  }
  block(stop,spot,.166,.174,base,3.21);
  const bin=kerb+.684,binV=-135.361,by=grade(bin,binV);
  rod(black,bin,binV,by+.498,.296,1.016);
  for(const i of [.173,.82,.954])rod('#acab91',bin,binV,by+i,.302,.029);
  add(shade,black,bin,binV,by+1.047,1,1,1);
  sign(14,bin,binV-.303,by+.531,.274,.078,Math.PI);
  block(bin,binV,.491,.491,by,1.1);
  for(const [row,z] of [[11,-127.657],[12,-129.532]])for(const [i,j] of corners){
    const a=kerb-1.57-(i-.5)*1.694,b=z+(j-.5)*1.571;
    const [x,z0]=at(a,b);
    xyz.push(x,grade(a,b)-.017,z0);uvFor(row,i,j);
  }

  // Steel telephone kiosk on the northern approach to the Huxley doors.
  {
    const x=kerb+.794,z=-45.479,g=grade(x,z);
    const steel='#6c7478';
    box(black,x,z,g+.132,.986,.224,1.014);
    box(steel,x,z,g+2.19,.997,.251,1.028);
    box(red,x,z,g+2.326,1.011,.083,1.049);
    for(const d of [-1,1]){
      for(const j of [-1,1])box(steel,x+d*.433,z+j*.454,g+1.113,.081,2.028,.079);
      box('#8ea3ad',x,z+.46*d,g+1.134,.842,1.883,.033,0,glass);
      box(steel,x,z+.463*d,g+.569,.885,.055,.042);
      sign(15,x,z+.526*d,g+2.178,.897,.179,d>0?0:Math.PI);
      sign(15,x+.512*d,z,g+2.178,.897,.179,d*Math.PI/2);
    }
    box(steel,x-.442,z,g+1.144,.044,2.017,.894);
    box(black,x-.303,z,g+1.413,.216,.546,.672);
    box('#a7abac',x-.181,z,g+1.338,.061,.291,.29);
    box(black,x-.127,z+.212,g+1.375,.081,.356,.083);
    block(x,z,.921,.956,g,2.371);
  }
  // The hire station has 21 docks. Keep some slots empty so
  // the red hire panels and black locking heads remain individually visible.
  const tyre=new THREE.TorusGeometry(.328,.029,4,low?12:18);
  const hub=CYL(.051,.051,.117,6).rotateX(Math.PI/2);
  const dock=kerb+.534;
  for(let i=0;i<21;i++){
    const z=-120.327+i*.929,g=grade(dock,z),a=dock+.398;
    box('#393d40',dock,z,g+.393,.181,.811,.281);
    box(black,dock,z,g+.875,.263,.241,.382);
    box('#d42e3a',dock,z,g+.718,.194,.111,.292);
    if(i%5===1 || i%7===3)continue;
    for(const x of [a,a+1.017]){
      add(tyre,black,x,z,g+.34,1,1,1);
      add(hub,'#898b8d',x,z,g+.34,1,1,1);
      if(!low)for(let j=0;j<5;j++)box('#a4a6a7',x,z,g+.34,.641,.009,.009,j*Math.PI/5);
    }
    add(lamp,red,a+1.023,z,g+.468,.333,.192,.057);
    box(black,a+.708,z,g+.894,.213,.079,.16);
    line(black,a+.737,g+.919,a+.629,g+.369,z,.051);
    line(black,a,g+.343,a+.252,g+1.072,z,.054);
    line(red,a+.176,g+.829,a+.626,g+.376,z,.102);
    line(red,a+.628,g+.37,a+1.024,g+.363,z,.059);
    line(black,a+.722,g+.764,a+1.024,g+.358,z,.047);
    box(black,a+.268,z,g+1.057,.048,.046,.546);
    box('#595c60',a+.113,z,g+.889,.253,.191,.362);
    box('#2b3036',a+.113,z,g+.997,.24,.025,.346);
  }
  block(dock+.685,-111.036,1.77,19.193,grade(dock,-111),1.183);
  const machine=dock+.16,z=-121.77,m=grade(machine,z);
  box(black,machine,z,m+1.018,.35,2.053,.814);
  box(red,machine,z,m+2.008,.371,.381,.833);
  for(const d of [-1,1]){
    const x=machine+d*.192;
    box('#b9c6c3',x,z,m+1.47,.046,.569,.635);
    box('#383f4b',x+d*.037,z,m+1.451,.041,.346,.45);
    sign(4,x+d*.053,z,m+.754,.393,.19,d*Math.PI/2);
    sign(13,x+d*.039,z,m+2.015,.799,.228,d*Math.PI/2);
    sign(3,x+d*.041,z,m+1.866,.746,.071,d*Math.PI/2);
  }
  block(machine,z,.41,.879,m,2.21);
  // Sheffield stands straddle the island, leaving a break for the zebra.
  const elbow=new THREE.TorusGeometry(.131,.028,4,5,Math.PI/2);
  for(const [a,b,n] of [[-6.966,-65.8,5],[-6.76,56.033,7],[-6.45,26.741,9]]){
    for(let k=0;k<n;k++){
      const v=b+k*.831,y=grade(a,v);
      for(const sign of [-1,1]){
        rod('#474b4f',a+sign*.399,v,y+.339,.028,.686);
        add(elbow,'#474b4f',a+sign*.268,v,y+.68,1,1,1,sign<0?Math.PI*.5:0);
      }
      box('#474b4f',a,v,y+.811,.543,.051,.053);
    }
  }
  function batch(name,parts,material,cast){
    const m=new THREE.Mesh(mergeParts(parts),material);
    m.name='Queen’s Gate · '+name;
    m.castShadow=cast&&!low;
    m.receiveShadow=true;
    group.add(m);
  }
  batch('kerbs',kerbs,world.propMat,false);
  batch('lamps, stop RT and hire station',solid,world.propMat,true);
  batch('shelter glass',glass,new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.31,depthWrite:false}),false);
  const lamps=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffdfb2',emissiveIntensity:.086});
  batch('lanterns',lit,lamps,false);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
  geometry.computeVertexNormals();
  const labels=atlas(),signs=new THREE.Mesh(geometry,labels);
  signs.name='Queen’s Gate · lettering';
  group.add(signs);
  world.nightHooks.push(n=>{lamps.emissiveIntensity=.105+1.88*n;labels.emissiveIntensity=.096+1.02*n;});
  return group;
}

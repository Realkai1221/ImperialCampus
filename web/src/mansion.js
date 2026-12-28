// No. 169 Queen’s Gate, on the south side of Imperial College Road.
// The OSM outline supplies the three street elevations. The octagonal bay
// occupies the short chamfered edges at the north-west corner.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, ringOf } from './geom.js';
import { masonryMaterial } from './queenstower.js';
import { roomPane, sashGlass } from './glazing.js';

const BRICK='#ae5039', SHADE='#8a382b', CLAY='#bd654d', STUCCO='#efe9dc', EDGE='#d9cebd';
const WHITE='#f5f1e8', SLATE='#474e5a', LEAD='#59606b', IRON='#22272b';
const LITES=['#324651','#293842','#405165','#414956','#54677b','#3d5059'];
const LEVELS=[2.12,5.94,9.55,13.05,16.48];
const SCROLL=new THREE.TorusGeometry(1,.16,4,12);
const HALF=new THREE.TorusGeometry(1,.092,6,18,Math.PI);
const KNOB=new THREE.IcosahedronGeometry(1,1);

export function buildMansion(world,data) {
  const group=new THREE.Group();
  group.name='169 Queen’s Gate · corner of Imperial College Road';
  const b=data.buildings.find(b=>b.r[0][0]===-122.5&&b.r[0][1]===95.6);
  if (!b) return group;
  const pts=ringOf(b.r[0]), low=world.quality==='low';
  const brick=[], glass=[], ornaments=[], frames=[], lamps=[];
  const post = (batch,color,x,y,z,r,h,seg=10,rt=r) =>
    batch.push(part(CYL(rt,r,h,seg),color,{x,y,z}));
  // Repeated narrow sash bars, stucco dressings and railings use one
  // instance buffer, with independent colours and transforms.
  const transform=new THREE.Object3D();
  function trim(color,x,y,z,w,h,d,ry=0,rz=0,rx=0) {
    transform.rotation.set(rx,ry,rz,'YXZ');
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.updateMatrix();
    frames.push([color,transform.matrix.clone()]);
  }
  function facade([ax,az],[bx,bz]) {
    const L=Math.hypot(bx-ax,bz-az), ux=(bx-ax)/L, uz=(bz-az)/L;
    const angle=Math.atan2(uz,-ux);
    const at=(u,v)=>[ax+u*ux+v*uz,az+u*uz-v*ux];
    function box(color,u,y,v,w,h,d,rz=0,rx=0) {
      const [x,z]=at(u,v);
      trim(color,x,y,z,w,h,d,angle,rz,rx);
    }
    function form(batch,geo,color,u,y,v,sx,sy,sz,rz=0) {
      const [x,z]=at(u,v);
      batch.push(part(geo,color,{x,y,z,ry:angle,rz,sx,sy,sz}));
    }
    const wall=(u,y,v,w,h,d,color=BRICK)=>form(brick,BOX,color,u,y,v,w,h,d);
    function sash(u,y,v,w,h,id,head=true) {
      box('#563c35',u,y,v+.019,w+.23,h+.19,.095);
      form(glass,BOX,roomPane(LITES[id%6],id%4===1),u,y,v+.082,w,h,.052);
      for (const j of [-1,1]) {
        box(WHITE,u+j*(w/2-.018),y,v+.126,.064,h+.038,.093);
        box(WHITE,u,y+j*h/2,v+.142,w+.052,.074,.097);
        // Six small panes in the upper sash above a single sheet of glass.
        box(WHITE,u+j*w/6,y+h*.241,v+.131,.029,h*.46,.041);
      }
      box(WHITE,u,y+.03,v+.137,w,.077,.099);
      box(WHITE,u,y+h*.264,v+.135,w,.026,.05);
      box(EDGE,u,y-h/2-.088,v+.126,w+.44,.145,.38);
      box(STUCCO,u,y-h/2-.016,v+.156,w+.49,.052,.42);
      if (head) {
        box(STUCCO,u,y+h/2+.123,v+.133,w+.41,.21,.276);
        box(EDGE,u,y+h/2+.223,v+.189,w+.5,.054,.38);
        box(WHITE,u,y+h/2+.16,v+.248,.224,.352,.131);
      }
    }
    function panel(u,y,v,w) {
      box(SHADE,u,y,v+.016,w,.52,.071);
      for(const j of [-1,1]) box(CLAY,u,y+j*.236,v+.059,w,.059,.08);
      for (let i=-1;i<=1;i++) box(CLAY,u+i*w*.297,y,v+.073,.242,.242,.095,Math.PI/4);
      if (!low) form(ornaments,SCROLL,'#d27958',u,y,v+.133,.176,.176,.162);
    }
    function pediment(u,y,v,w) {
      for (const j of [-1,1]) box(STUCCO,u+j*w*.25,y+w*.082,v,w*.536,.11,.36,j*.314);
      box(EDGE,u,y-.034,v,w,.136,.34);
    }
    function gable(u,y,v,w) {
      wall(u,y+.49,v,w,1.06,.41);
      wall(u,y+1.31,v,w*.64,.82,.38);
      for (const j of [-1,1]) {
        form(ornaments,SCROLL,STUCCO,u+j*w*.38,y+1.11,v+.186,.35,.35,.53);
        box(EDGE,u+j*w*.274,y+.931,v+.242,.24,1.76,.31);
        box(WHITE,u+j*w*.274,y+1.81,v+.246,.39,.18,.373);
        box(STUCCO,u+j*w*.41,y+.51,v+.2,w*.196,.167,.284);
      }
      sash(u,y+.83,v+.24,.83,1.04,5,false);
      pediment(u,y+1.91,v+.279,w*.79);
      form(ornaments,KNOB,STUCCO,u,y+2.49,v+.33,.144,.177,.144);
    }
    function bay(u,width,triple,id,portico=false) {
      const depth=triple ? .48 : .166;
      if(triple) wall(u,8.92,.224,width-.108,18.65,.46,id%2 ? '#a24533':BRICK);
      // Basement lights appear above the sloping footway, behind the ironwork.
      if (!portico && world.heightAt(...at(u,.8))<-.48) {
        const w=triple ? 2.15 : 1.34;
        const v=triple ? .48 : .27;
        box('#373a3b',u,-.476,v,w,.92,.097);
        for(const j of [-1,1]) box('#b1a694',u,-.47+j*.487,v+.037,w+.21,.082,.13);
        for (let i=-3;i<=3;i++) box(IRON,u+i*w/8,-.482,v+.11,.024,.951,.028);
      }
      for (let j=0;j<5;j++) {
        const y=LEVELS[j], h=[2.36,2.49,2.29,2.27,2.05][j];
        if(j===0&&portico) continue;
        if(j===0||j===2) {
          for(const q of [-1,-.44,.26,.83]) {
            box(STUCCO,u,y+q,depth-.047,width,.166,.115);
          }
        }
        if (triple) {
          const gap=width*.267;
          for(const k of [-1,0,1]) sash(u+k*gap,y,depth,gap-.208,h,id+3*j+k+1,false);
          for(const k of [-1.52,-.5,.5,1.52]) box(STUCCO,u+k*gap,y,depth+.09,.129,h+.37,.204);
          box(EDGE,u,y+h/2+.12,depth+.135,width-.29,.156,.38);
          box(STUCCO,u,y+h/2+.221,depth+.157,width-.21,.075,.439);
          if(j>0) panel(u,y-h/2-.55,depth,width-.47);
        } else {
          sash(u,y,depth,Math.min(width*.53,1.42),h,id+2*j);
          if(j>0 && j!==1) panel(u,y-h/2-.58,depth,width*.69);
        }
      }
      if (triple) {
        for(const y of [3.93,11.28,18.04]) box(STUCCO,u,y,depth+.04,width+.017,.157,.397);
        box(EDGE,u,18.41,.578,width+.096,.31,.67);
      }
    }
    function eaves(plain=false) {
      const w=L+.067;
      wall(L/2,7.89,.027,w,20.89,.196,plain?'#9b5641':BRICK);
      box('#8f8275',L/2,-.87,.095,w,2.4,.283);
      for (const y of plain?[18.04]:[.24,3.91,7.74,11.29,14.79,18.04]) {
        box(EDGE,L/2,y,.152,w,.18,.319);
        box(STUCCO,L/2,y+.103,.209,w,.068,.354);
      }
      for(const offset of plain?[0]:[0,L]) for(let i=0;i<31;i++) {
        box(STUCCO,offset+(offset===0 ? .27 : -.27),.55+i*.57,.177,i%2 ? .8 : .57,.468,.285);
      }
      box(EDGE,L/2,18.29,.37,L+.48,.28,.78);
      box(STUCCO,L/2,18.48,.477,L+.72,.152,1.016);
      box('#514b48',L/2,18.585,.512,L+.63,.072,1.038);
      // Street-facing slope of the slated attic, with lead ridges and dormers.
      box(SLATE,L/2,20.25,.479,L+.28,3.596,.119,0,-.246);
      box(LEAD,L/2,21.996,.062,L+.28,.18,.282);
      for(let u=.25;u<L;u+=.92) box(LEAD,u,20.25,.55,.032,3.51,.04,0,-.246);
      for(let u=.37;u<L;u+=.59) box('#d9cebd',u,18.14,.508,.177,.251,.334);
    }
    function dormer(u,id) {
      box('#51545c',u,19.72,.64,1.53,2.25,.68);
      sash(u,19.79,.96,1.09,1.54,id,false);
      pediment(u,20.77,1.015,1.91);
    }
    function downpipe(u) {
      box(IRON,u,9.33,.367,.124,17.76,.127);
      for(let j=0;j<=8;j++) box('#363736',u,.62+j*2.13,.371,.163,.071,.173);
      box(IRON,u,17.99,.369,.32,.316,.237);
    }
    function fence(a,b,v,lanterns) {
      const n=Math.max(1,Math.round((b-a)/.148)),count=Math.max(1,Math.round((b-a)/2.38));
      const height=u=>world.heightAt(...at(u,v));
      const y0=height(a),y1=height(b);
      const middle=(a+b)/2;
      for (let i=0;i<=n;i++) {
        const u=a+(b-a)*i/n,y=height(u);
        box(IRON,u,y+.775,v,.024,1.272,.029);
        if (!low) box(IRON,u,y+1.402,v,.059,.059,.046,.785);
      }
      for(let j=0;j<count;j++) {
        const u=a+(b-a)*j/count, u1=a+(b-a)*(j+1)/count;
        const y=height(u), yn=height(u1);
        for (const [h,w,d] of [[.028,.26,.35],[.243,.046,.077],[.56,.037,.06],[1.23,.066,.067]]) {
          box(h<.2?'#9f9486':IRON,(u+u1)/2,h+(y+yn)/2,v,u1-u+.015,w,d,Math.atan2(y-yn,u1-u));
        }
        box(IRON,u,y+.813,v,.094,1.482,.107);
        box(IRON,u,y+1.482,v,.164,.087,.148);
        if (j%3===1&&!low) form(ornaments,SCROLL,IRON,u+.164,y+1.02,v,.114,.149,.125);
        if (!lanterns||j%5!==1) continue;
        const [x,z]=at(u,v);
        post(ornaments,IRON,x,y+1.16,z,.061,2.3,8);
        post(ornaments,IRON,x,y+2.22,z,.19,.175,6,.071);
        post(lamps,'#fff0bc',x,y+2.518,z,.145,.43,6,.223);
        post(ornaments,IRON,x,y+2.824,z,.279,.188,6,.059);
        post(ornaments,IRON,x,y+2.98,z,.043,.136,6,.018);
        for (const k of [-1,1]) box(IRON,u+k*.163,y+2.518,v,.025,.478,.039,k*.17);
      }
      // The lower lightwell is behind the rail, with continuous collision.
      world.addCollider([at(a,-.05),at(b,-.05),at(b,v+.048),at(a,v+.048)],Math.min(y0,y1)-2,Math.max(y0,y1)+1.5);
      box('#363535',middle,(y0+y1)/2-.19,v/2,b-a,.097,v,Math.atan2(y0-y1,b-a));
    }
    return {L,at,box,form,wall,sash,panel,pediment,gable,bay,eaves,dormer,downpipe,fence};
  }

  const front=facade(pts[13],pts[14]), west=facade(pts[7],pts[8]), east=facade(pts[14],pts[0]);
  function elevation(f,arr,main) {
    f.eaves();
    const scale=f.L/arr.reduce((a,b)=>a+b,0);
    let left=0;
    for (const [j,s] of arr.entries()) {
      const w=s*scale,u=left+w*.5;
      f.bay(u,w,s>3.8,j,main&&j===3);
      if (s>3.8 && (!main||j!==3)) f.gable(u,18.5,.954,w-.12);
      else f.dormer(u,j);
      if (j>0 && (j%4===0||j===1)) f.downpipe(left-.14);
      left+=w;
    }
  }
  elevation(front,[2.88,4.72,2.55,2.73,2.73,4.72,2.73,2.73,2.73,4.72,2.99],false);
  elevation(west,[2.61,4.46,2.31,4.08,2.31,4.46,2.61],true);
  // Armstrong Road looks across the garden at the much plainer brick
  // return. Keep the stucco bands and pediments on the street frontages.
  east.eaves(true);
  for(let i=0;i<8;i++){
    const u=east.L*(i+.5)/8;
    for(const [j,h] of LEVELS.entries())east.sash(u,h,.133,1.262,2.237-j*.078,2*i+j,false);
    if(i%2===0)east.downpipe(u+1.182);
    east.dormer(u,i);
  }
  front.fence(.42,front.L,1.26,true);
  east.fence(0,east.L,.91,false);
  west.fence(0,west.L/2-2.13,1.19,false);
  west.fence(west.L/2+2.13,west.L-.67,1.19,false);

  // Ionic portico and round arch facing Queen’s Gate.
  const centre=west.L/2;
  west.wall(centre,2.14,.681,4.09,4.37,1.34);
  west.box('#28201f',centre,1.326,1.394,2.2,3.04,.107);
  west.box('#774638',centre,1.256,1.476,1.96,2.67,.102);
  west.form(ornaments,HALF,STUCCO,centre,2.527,1.593,1.09,1.09,1.67);
  west.box(STUCCO,centre,3.64,1.73,.29,.371,.22);
  for (const j of [-1,1]) {
    const u=centre+j*1.518;
    west.box(STUCCO,u,1.86,1.52,.47,3.77,.574);
    for (const h of [.171,3.54,3.73]) west.box(EDGE,u,h,1.505,.68,.154,.728);
    for(const k of [-1,1]) west.form(ornaments,SCROLL,WHITE,u+.211*k,3.454,1.84,.123,.123,.333);
    west.box('#cfb16e',centre+.098*j,1.277,1.586,.033,.394,.041);
    west.box('#435461',centre+.532*j,1.603,1.548,.629,1.427,.048);
    west.form(ornaments,KNOB,STUCCO,u,4.769,1.324,.193,.252,.193);
  }
  for(const [y,w,h,d] of [[3.94,4.45,.298,.598],[4.137,4.58,.113,.681],[4.391,3.86,.353,.381],[4.616,4.17,.127,.566]]) {
    west.box(STUCCO,centre,y,1.406,w,h,d);
  }
  for(let j=-3;j<=3;j++) west.box(CLAY,centre+j*.488,4.391,1.617,.35,.211,.048);
  for(let j=0;j<8;j++) west.box(EDGE,centre,-.18-j*.157,1.631+j*.189,3.81,.224,.214);
  world.addCollider([west.at(centre-2.06,.06),west.at(centre+2.06,.06),west.at(centre+2.06,3.061),
    west.at(centre-2.06,3.061)],-4,4.7);

  // Octagonal corner tower. Follow the exposed facets around the return,
  // then set the upper lantern back above the balustrade.
  const cx=-163.775, cz=77.51;
  const oct=(j,r)=>[cx+Math.cos(j*Math.PI/4+.127)*r,cz+Math.sin(j*Math.PI/4+.127)*r];
  post(brick,BRICK,cx,8.09,cz,2.408,21.12,8);
  for(let j=2;j<8;j++) {
    const face=facade(oct(j,2.437),oct(j+1,2.437)), u=face.L/2;
    face.wall(u,9.02,.024,face.L,19.51,.29);
    for(const [i,y] of LEVELS.entries()) {
      face.sash(u,y,.19,.97,i>2?2.01:2.22,2*i+j);
      if(i>0) face.panel(u,y-1.63,.18,1.19);
      for(const dh of [-1.39,-.65,.37,1.136]) face.box(STUCCO,.024,y+dh,.19,.341,.297,.293);
    }
    for(const y of [.32,3.92,7.74,11.27,14.79,18.06,18.48]) face.box(STUCCO,u,y,.193,face.L+.213,.175,.42);
    face.wall(u,19.71,.041,face.L,2.21,.32);
    face.sash(u,19.741,.214,.936,1.398,j);
    if (j===4||j===5) face.pediment(u,20.96,.296,1.83);
    if(j>2&&j<7) face.fence(0,face.L,.84,false);
  }
  for(const [y,r,h,color] of [[20.87,2.5,.2,EDGE],[21.18,2.57,.331,STUCCO],
    [21.48,2.73,.18,WHITE],[21.71,2.41,.341,LEAD],[22.07,1.84,.457,EDGE],[24.57,1.91,.34,STUCCO]]) {
    post(ornaments,color,cx,y,cz,r,h,8);
  }
  for (let j=0;j<8;j++) {
    const [x,z]=oct(j,1.54);
    post(ornaments,STUCCO,x,23.284,z,.162,2.32,10,.126);
    for (const y of [22.27,24.31]) post(ornaments,EDGE,x,y,z,.235,.171,8);
  }
  post(ornaments,LEAD,cx,25.023,cz,2.024,.578,8,1.38);
  post(ornaments,SLATE,cx,26.41,cz,1.39,2.242,8,.076);
  post(ornaments,IRON,cx,27.67,cz,.061,.822,8,.021);
  ornaments.push(part(KNOB,'#ab8a52',{x:cx,y:27.56,z:cz,sx:.118,sy:.146,sz:.118}));
  // Chimneys stand just behind the dormers.
  for (const d of [4.3,16.7,28.21,34.16]) {
    front.wall(d,22.94,-2.05,1.462,2.15,.919);
    front.box('#b6826c',d,24,-2.05,1.618,.182,1.084);
    for(const j of [-1,0,1]) {
      const [x,z]=front.at(d+.451*j,-2.05);
      post(ornaments,CLAY,x,24.437,z,.162,.72,8,.119);
    }
  }
  const bars=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),frames.length);
  frames.forEach(([color,m],i)=>{bars.setMatrixAt(i,m);bars.setColorAt(i,new THREE.Color(color));});
  bars.name='169 Queen’s Gate · stucco, sashes and railings';
  const piers=new THREE.Mesh(mergeParts(brick),masonryMaterial(true,'mansion-brick-v1'));
  const relief=new THREE.Mesh(mergeParts(ornaments),world.propMat);
  for (const m of [bars,piers,relief]) { m.receiveShadow=true; m.castShadow=!low; }
  const panes=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffca83',emissiveIntensity:0});
  sashGlass(panes,low);
  const lanterns=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffbe64',emissiveIntensity:0});
  world.nightHooks.push(n=>{panes.emissiveIntensity=.47*n;lanterns.emissiveIntensity=1.38*n;});
  group.add(piers,bars,relief,new THREE.Mesh(mergeParts(glass),panes),new THREE.Mesh(mergeParts(lamps),lanterns));
  return group;
}

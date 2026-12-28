// The south side of Imperial College Road, looking from the Queen's Lawn.
// u runs towards Exhibition Road. v increases into the buildings. See docs/chemistry.md.
import * as THREE from 'three';
import { rgb } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';
import { elevation, reflectWindows } from './reflections.js';
import { masonryMaterial } from './queenstower.js';

const CHEM = 'Chemistry Building', SAF = 'Sir Alexander Fleming Building', RCS = 'Chemistry RCS1';
const yaw = .117, C = Math.cos(yaw), S = Math.sin(yaw);
const at = (u,v) => [C*u+S*v,58.5-S*u+C*v];
const local = (x,z) => [C*x-S*(z-58.5),S*x+C*(z-58.5)];
const doors = [
  // name, door u, front plane, dash approach, map label u,v
  [CHEM,-58.29,-.36,-7.23,-27,7],
  [SAF,25.2,-1.4,-4,24,9],
  [RCS,84.05,7.6,4.2,75.2,16],
];

export function prepareChemistry(data) {
  const name = b => data.facades?.[b.fs]?.name;
  const base = data.buildings.find(b=>!b.m && name(b)===CHEM);
  if (!base) return;
  // Replace a boundary on the map and in the collision index together.
  function updateFootprint(record, ring) {
    const p = record.r[0];
    const collider = data.colliders.find(c=>c.p.length===p.length && c.p.every((x,i)=>x===p[i]));
    if (collider) {
      collider.p = [...ring];
      // The generated colliders for elevated scan tiers extend to ground
      // level, which otherwise pushes walkers sideways at the east door.
      if (record.m) {
        collider.b=record.b+record.m;
        collider.h=record.h-record.m;
      }
    }
    record.r[0]=ring;
  }
  const f = data.facades[base.fs];
  f.stacks = 0; // The model has its own risers and glazed stair.
  const west = -56, east = 2;
  if (base.r[0].every((x,i,p)=>i%2 || local(x,p[i+1])[1]>-1)) {
    updateFootprint(base,[...base.r[0],...at(west,0),...at(west,-4.22),...at(east,-4.22),...at(east,0)]);
  }
  // The upper LiDAR outline has one-metre raster steps. Align its street
  // edge with the recessed window plane while retaining the rear courts.
  for (const b of data.buildings) {
    if (name(b)!==CHEM || !b.m) continue;
    const r=b.r[0].slice(), limit=b.m<20 ? .25 : 1.45;
    for (let i=0;i<r.length;i+=2) {
      const [u,v]=local(r[i],r[i+1]);
      if (v<limit) [r[i],r[i+1]]=at(u,limit);
    }
    updateFootprint(b,r);
  }
  // The scanner sees the overhang here. Recess the lobby wall so a walker
  // can actually enter the colonnade. Its canopy and piers are built below.
  const saf = data.buildings.find(b=>!b.m && name(b)===SAF);
  if (saf) {
    const p=saf.r[0].slice();
    for(let i=0;i<p.length;i+=2) {
      const [u,v]=local(p[i],p[i+1]);
      if (u>10 && u<38 && v>-4.5 && v<-3) [p[i],p[i+1]]=at(u,-1.25);
    }
    updateFootprint(saf,p);
  }
  for (const [n,u,v,approach,x,z] of doors) {
    for(const e of data.entrances || []) if(e.n===n) {
      [e.x,e.z]=at(u,v);
      e.a=yaw-Math.PI;
    }
    for(const e of data.dash || []) if(e.n===n) [e.x,e.z]=at(u,approach);
    for(const e of data.labels || []) if(e.n===n) [e.x,e.z]=at(x,z);
  }
  // Remove vegetation detections on the projecting roof. The tree with
  // the timber seat outside Fleming is missing in the original point cloud.
  let seatedTree=false;
  for (let i=data.trees.length-4;i>=0;i-=4) {
    const [u,v]=local(data.trees[i],data.trees[i+1]);
    if (u>west && u<east && v>-4.4 && v<0) data.trees.splice(i,4);
    if (Math.hypot(u+57.8,v+11.6)<.3) [data.trees[i],data.trees[i+1]]=at(-54.8,v);
    if (Math.hypot(u-18,v+6.4)<1) seatedTree=true;
  }
  if (!seatedTree) data.trees.push(...at(18,-6.4),16,4.25);
}

// All three elevations share one indexed geometry per surface finish.
class Batch {
  p=[]; c=[]; i=[]; uv=[];
  face(color,points,uv) {
    const n=this.p.length/3, col=rgb(color);
    for (const p of points) { this.p.push(...p); this.c.push(...col); }
    for(let k=2;k<points.length;k++) this.i.push(n,n+k-1,n+k);
    if(uv) this.uv.push(...uv);
  }
  add(group,name,mat,cast=false) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(this.uv.length) g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.i);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=name;
    mesh.castShadow=cast;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
}

const white='#ecebe3', sill='#d7d4ca', grey='#8c8d87', steel='#b7b8b3', black='#292e31';
const stone='#dcd1bb', lime='#eee5d2', shadow='#958977', brick='#b0543e';
const sides=[[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[4,0,3,7],[1,5,6,2]];

export function buildChemistry(world,data) {
  const group = new THREE.Group();
  group.name='Chemistry, Fleming and RCS1 · Imperial College Road';
  if (!data.buildings.some(b=>data.facades?.[b.fs]?.name===CHEM)) return group;
  group.position.z=58.5;
  group.rotation.y=yaw;
  const low=world.quality==='low';
  const solid=new Batch(), ashlar=new Batch(), red=new Batch(), glass=new Batch(), signs=new Batch(), cast=new Batch();
  function panel(col,x,y,z,w,h,batch=solid,uv) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
    batch.face(col,[[r,b,z],[l,b,z],[l,t,z],[r,t,z]],uv);
  }
  function box(col,x,y,z,w,h,d,batch=solid) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z-d/2,k=z+d/2;
    const q=[[r,b,f],[l,b,f],[l,t,f],[r,t,f],[r,b,k],[l,b,k],[l,t,k],[r,t,k]];
    for (const face of sides) batch.face(col,face.map(i=>q[i]));
  }
  function block(u,v,w,d,lo=-2,hi=36) {
    world.addCollider([[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]].map(([x,z])=>at(x,z)),lo,hi);
  }
  function tread(col,u,v,w,d,y) {
    box(col,u,y-.12,v,w,.24,d);
    const [x,z]=at(u,v);
    world.addPlatform({x,z,hu:w/2,hv:d/2,a:-yaw,y});
  }
  function sign(i,x,y,z,w,h) {
    const s=(i+.004)/4,t=(i+.996)/4;
    panel('#ffffff',x,y,z,w,h,signs,[s,0,t,0,t,1,s,1]);
  }
  function arc(col,x,y,z,rx,ry,t,batch=solid) {
    const n=low ? 10 : 20;
    const point=(i,d)=>[x-(rx+d)*Math.cos(i*Math.PI/n),y+(ry+d)*Math.sin(i*Math.PI/n),z];
    for(let i=0;i<n;i++) batch.face(col,t ?
      [point(i,0),point(i,t),point(i+1,t),point(i+1,0)] :
      [[x,y,z],point(i,0),point(i+1,0)]);
  }
  function turned(col,x,y,z,profile,batch=solid,n=low?6:10) {
    const point=([h,r],i)=>[x+r*Math.cos(i*2*Math.PI/n),y+h,z+r*Math.sin(i*2*Math.PI/n)];
    for(let j=1;j<profile.length;j++) for(let i=0;i<n;i++) {
      const a=profile[j-1],b=profile[j];
      batch.face(col,[point(a,i),point(b,i),point(b,i+1),point(a,i+1)]);
    }
  }

  // Chemistry 32. Three storeys project out to the footway. The upper
  // laboratory windows start again four metres behind the parapet.
  function laboratories() {
    const x0=-56, dx=58/36, mid=-27;
    // The nine eastern bays open into the first-floor common room.
    box('#827f78',-34.28,5.68,-2.13,43.56,13.18,4.38,cast);
    box('#827f78',-5.22,1.065,-2.13,14.56,3.95,4.38,cast);
    box('#827f78',-5.22,9.477,-2.13,14.56,5.766,4.38,cast);
    box('#595a56',mid,.26,-4.34,58.16,1.56,.13,cast);
    box('#757674',-29.4,19.27,.29,63.3,14.38,.96,cast);
    box('#73736e',-25,27.83,1.55,57.7,3.38,1,cast);
    for(const [a,b,z] of [[-.2,2.3,-4.32],[3.1,6.52,-4.32],[7.53,10.7,-4.32],
      [12.55,15.55,-.19],[16,19,-.19],[19.45,22.45,-.19],[22.9,25.9,-.19],[26.66,29.03,1.05]]) {
      const lowStrip=a<0, bottom=lowStrip?1.28:a;
      const h=b-bottom,y=(bottom+b)/2, first=z<0 && z>-1 ? -3 : 0;
      const width=dx*(36-first),center=mid+dx*first/2;
      box('#51534f',center,b+.04,z-.024,width,.126,.18);
      box(steel,center,bottom-.03,z-.067,width,.102,.235);
      for(let i=first;i<36;i++) {
        const x=x0+(i+.5)*dx;
        const louvre=i===13 || i===26 || i===-2;
        const opaque=(i===14 || i===21 || i===24) && z<-1;
        const occupied=(i+2*Math.floor(a))%5===1;
        const tint=(i+Math.floor(b))%7===2?'#627681':'#536874';
        const common=b===6.52 && i>=27;
        if(!common)panel('#363b3a',x,y,z-.02,dx-.025,h);
        if(louvre) {
          for(let j=1;j<(low?11:25);j++) panel(steel,x,bottom+h*j/(low?11:25),z-.06,dx-.25,.048);
        } else {
          const spandrel=b>12 || b===6.52 ? .69 : 0;
          const visible=h-.105-spandrel;
          if(!common)panel(opaque?'#96aaab':roomPane(tint,occupied),x,y+spandrel/2,z-.045,dx-.26,visible,opaque?solid:glass);
          if (spandrel) panel(z<-1?'#3d666c':'#687d83',x,bottom+spandrel/2,z-.052,dx-.26,spandrel-.08);
          for (const s of [-1,1]) panel(sill,x+s*(dx/2-.13),y,z-.067,.062,h);
          if (!lowStrip && !opaque) {
            panel(steel,x,b-.83,z-.072,dx-.25,.065);
            if (!low && b<=11) panel(sill,x,b-1.72,z-.072,dx-.25,.055);
          }
          if (spandrel) panel(white,x,bottom+spandrel,z-.07,dx-.24,.072);
        }
      }
    }
    for(let i=-3;i<=36;i++) {
      const x=x0+i*dx;
      if (i>=0) {
        box('#79766e',x,6.48,-4.435,.126,8.92,.34,cast);
        panel('#514e48',x,1.64,-4.405,.051,1.98);
        if (!low) {
          panel('#484946',x,11.63,-4.33,.026,1.26);
          panel('#514f4a',x,2.62,-4.33,.043,.69);
        }
      }
      box('#898983',x,19.39,-.29,.151,14.19,.41,cast);
      if(i>=2) box(grey,x,27.96,.97,.138,3.18,.29,cast);
    }
    for(const [y,z,w,x] of [[12.2,-4.4,58.35,mid],[26.35,-.29,63.7,-29.38],[29.53,1.04,58,-25]]) {
      box('#494c4b',x,y-.127,z,w,.087,.31);
      box(steel,x,y,z,w,.14,.39);
    }
    for(let i=0;i<=18;i++) box(grey,x0+2*i*dx,12.58,-4.1,.044,.77,.041);
    for(const y of [12.61,12.96]) box(steel,mid,y,-4.1,58,.044,.045);

    // These shafts stand in front of the upper windows rather than being
    // equally spaced all the way across the roof.
    for(const [x,w,h] of [[-55.75,1.03,29.5],[-35.2,1.71,32.5],[-8.35,1.69,32.45]]) {
      const y=(12.22+h)/2;
      box('#99978c',x,y,-.62,w,h-12.22,2.3,cast);
      box('#5d6260',x+w*.26,y,-1.79,.28,h-12.22,.135);
      for(const sign of [-1,1]) box('#84827c',x+sign*w*.51,y,-1.59,.14,h-12.22,.54,cast);
      box('#424948',x,h,-.62,w+.09,.22,2.35);
      box(sill,x,h+.14,-.62,w+.11,.08,2.36);
    }
    // Rounded glass staircase and brick service spine in the gap to SAF.
    box('#bb6540',8.92,17.17,.61,3.84,35.6,3.85,red);
    block(8.92,-.66,3.84,1.31);
    box('#898b88',8.92,34.99,.61,4.08,.24,4.01);
    box('#4b504d',4.94,3.707,.11,5.78,2.286,.44);
    box('#6d7576',4.94,17.42,.65,5.74,26.99,1.49);
    for(let i=0;i<9;i++) {
      const point=(n,y,r)=>{
        const a=.25+(Math.PI-.5)*n/9;
        return [4.97-r*Math.cos(a),y,.62-r*Math.sin(a)];
      };
      for(let k=0;k<8;k++) {
        const a=4.08+k*3.36,b=a+3.36;
        glass.face(roomPane('#456872',k%3===1),[point(i+1,a,2.84),point(i,a,2.84),point(i,b,2.84),point(i+1,b,2.84)]);
        for (const y of [a,a+1.71]) solid.face(steel,[point(i+1,y,2.88),point(i,y,2.88),point(i,y+.058,2.88),point(i+1,y+.058,2.88)]);
      }
      const [u,,v]=point(i,0,2.86);
      box('#b8c1bd',u,17.51,v,.048,26.91,.058);
    }
    for(const h of [4.02,30.99]) turned('#4d5352',4.97,h,.62,[[0,2.9],[.17,2.9],[.17,0]],solid,24);
    // A separate, slightly sloping side entrance under the glazed stair.
    const y=world.heightAt(...at(5,-3.43))+.113;
    for(let j=0;j<9;j++) tread('#9c9e97',5,-3.25+j*.35,2.79,.353,y-(8-j)*.012);
    for(const s of [-1,1]) {
      box('#5d605e',5+s*2.22,y+1.42,-.15,1.28,3.48,.164);
      block(5+s*2.26,-.146,1.36,.173);
      turned('#777e83',5+s*1.323,y,-.67,[[0,.149],[3.804,.149]],solid,12);
      block(5+s*1.323,-.67,.296,.296,-.194,4.037);
    }
    box(black,5,y+2.73,-.245,2.88,.46,.25);
    box(black,5.952,y+1.05,-.21,.107,.17,.087);
    panel('#92c78e',5.952,y+1.093,-.263,.069,.021);
    block(5,-.05,5.89,.3,y+2.471);
  }

  function chemistryLink() {
    // The main entrance is set into the gap between Wolfson (u=-62.7)
    // and the projecting laboratory podium (u=-56).
    const u=-59.36, rise=.15, run=.322, width=5.76;
    const stairWidth=4.708,mid=u+(width-stairWidth)/2;
    const floor=world.heightAt(...at(u,-5.65));
    const landing=floor+11*rise;
    for(let i=0;i<11;i++) {
      const z=-5.64+run*(i+.5), y=floor+(i+1)*rise;
      tread('#858783',mid,z,stairWidth,run+.001,y);
      box('#b9bab4',mid,y-.028,z-run/2,stairWidth,.052,.016);
    }
    tread('#b3b3aa',u,-1.182,width,1.842,landing);
    box('#626867',u,landing/2-.14,-1.182,width,landing+.18,1.838);
    for(const [v,y] of [[-5.988,floor+.092],[-1.763,landing]]) {
      box('#aa9f88',mid,y-.034,v,stairWidth,.07,.574);
      if(!low) for(let j=0;j<6;j++) box('#c7bfad',mid,y+.005,v+(j-2.5)*.089,stairWidth,.009,.045);
    }
    function slopingRail(x) {
      const pt=(t,a,b)=>[x+a,floor+1.044+rise*10*t+b,-5.514+run*10*t];
      const pairs=[[-.037,-.04],[-.037,.04],[.037,.04],[.037,-.04]];
      for(let i=0;i<4;i++) {
        const a=pairs[i],b=pairs[(i+1)%4];
        solid.face(steel,[pt(0,...b),pt(0,...a),pt(1,...a),pt(1,...b)]);
      }
      for (const i of [0,3,7,10]) box('#525959',x,floor+.582+rise*i,-5.514+run*i,.061,.959,.061);
      for (const [v,y] of [[-5.708,1.044],[-2.1,2.544]]) box(steel,x,floor+y,v,.075,.081,.409);
      block(x,-3.904,.092,4.04,-2,landing+.904);
    }
    slopingRail(u);
    for(const s of [-1,1]) {
      const outer=u+s*2.839,x=s<0?-61.106:outer;
      slopingRail(x);
      for(let i=0;i<11;i++) {
        const h=(i+1)*rise+.146;
        box('#878881',x,floor+h/2-.09,-5.64+run*(i+.5),.252,h+.18,run);
      }
      const edge=s<0?-62.566:outer;
      box('#797e79',edge,floor+.856,-1.169,.25,1.894,1.871);
      block(edge,-1.187,.262,1.84,-2,landing+.16);
      const lamp=s<0?-62.644:u+s*3.026;
      turned(black,lamp,floor,-5.774,[[-.216,.192],[.186,.183],[.24,.123],[.51,.11],[.678,.061],[2.708,.043],[2.809,.144],[2.932,.098],[3.056,.225]]);
      turned('#ffebbf',lamp,floor+3.023,-5.774,[[0,.139],[.094,.243],[.267,.286],[.478,.223],[.583,.12]],glass);
      turned(black,lamp,floor+3.301,-5.774,[[0,.294],[.031,.294]]);
      turned(black,lamp,floor+3.584,-5.774,[[0,.158],[.074,.105],[.141,.024],[.204,0]]);
      block(lamp,-5.774,.29,.29,-2,3.754);
    }
    box('#424945',u,8.323,-.131,6.664,7.266,.281);
    box('#424945',u,.214,-.131,6.664,2.548,.281);
    for(let i=0;i<6;i++) {
      const x=u+(i-2.5)*1.085;
      for(let j=1;j<3;j++) {
        const y=landing+1.712+j*3.417;
        panel(roomPane('#415563',(i+2*j)%3===2),x,y,-.291,1.078,3.397,glass);
        box('#687676',x,y+1.666,-.354,1.084,.122,.151);
        box(steel,x-.543,y,-.347,.053,3.411,.092);
      }
    }
    // Two sliding doors share the raised landing and reception hall.
    // One recessed entrance serves Chemistry and Sir Ernst Chain. The
    // projecting glazed link bears on a round post east of the steps.
    box('#355061',u,landing+2.818,-.491,5.721,.527,.052);
    sign(0,u,landing+2.818,-.538,5.581,.466);
    const pier=-56.231;
    turned('#b9c0bf',pier,floor,-4.138,[[0,.222],[.16,.222],[.28,.16],[4.93,.16]],solid,16);
    block(pier,-4.138,.352,.352,-2,landing+3.22);
    box('#9c9f9c',u,landing+3.217,-2.312,6.619,.19,4.422);
    box('#565f60',u,landing+3.168,-4.537,6.637,.115,.051);
    for(let j=0;j<=5;j++) box('#787e7e',u+(j-2.5)*1.226,landing+3.11,-2.39,.021,.023,4.184);
    // Side planes against the projecting concrete and the glass return.
    for(const x of [u-3.239,u+3.239]){
      box('#728383',x,8.51,-2.31,.111,7.041,4.35);
      for(const v of [-4.444,-3.023,-1.602]) {
        box(steel,x,8.529,v,.174,7.053,.056);
      }
    }
    for(let j=0;j<6;j++) {
      const x=u+(j-2.5)*1.082;
      for(let k=0;k<2;k++) {
        const y=landing+5.077+k*3.492;
        panel(roomPane(k?'#699094':'#607f85',j===2||j===3),x,y,-4.463,1.071,3.481,glass);
        box('#535d5f',x,y+1.737,-4.51,1.086,.067,.143);
      }
      box('#5c6b6c',x-.538,8.472,-4.499,.054,7.038,.121);
    }
    box('#b8b6ad',u,12.04,-2.32,6.611,.211,4.45);
    block(u,-.241,6.66,.312,landing+2.46);
    block(u,-2.323,6.64,4.453,landing+3.11,12.149);
  }

  function fleming() {
    const u=23.9, base=world.heightAt(...at(u,-3));
    const pier=5.2, glassPlane=-1.37, soffit=8.02;
    // Five bays of glazing suspended over the double-height colonnade.
    box('#676966',u,17.77,-2.4,26.08,19.5,2.86);
    block(u,-2.4,26,2.86,soffit,27.52);
    box('#c8c7bf',u,soffit,-2.63,26.43,.16,2.68);
    for(let j=0;j<=2;j++) box('#878984',u,soffit-.083,-1.37-1.2*j,26,.014,.017);
    for(let i=0;i<=20;i++) {
      const x=10.9+i*pier/4;
      if (i%4===0) {
        // Square plinth, corner joints and the shadow at each panel break.
        box('#999a94',x,base+.16,-3.64,.487,.593,.496,ashlar);
        box('#797972',x,4.221,-3.64,.548,7.591,.581);
        for(let j=0;j<4;j++) {
          const y=1.386+j*1.889;
          box('#e2e1d8',x,y,-3.64,.563,1.868,.577,ashlar);
          box('#eeebe3',x,y,-3.64,.541,1.868,.592,ashlar);
        }
        box(sill,x,17.81,-3.939,.375,19.7,.222);
        block(x,-3.64,.56,.58,-2,8.1);
      } else {
        box('#7b8382',x,17.7,-3.89,.047,19.21,.113);

      }
      box('#777b78',x,soffit-.082,-2.63,.014,.009,2.64);
      if(i===20) continue;
      const tx=x+pier/8;
      for(let floor=0;floor<5;floor++) {
        const y=8.34+floor*3.81;
        const occupied=(Math.floor(i/2)+floor)%4===1;
        const shade=(i+3*floor)%9;
        panel(roomPane(shade<2?'#728790':'#5b6e7b',occupied),tx,y+1.74,-3.855,pier/4,3.48,glass);
        if(shade===1 || shade===5) {
          const blind=shade===1 ? .43 : 1.24;
          panel('#90958e',tx,y+3.48-blind/2,-3.874,pier/4-.043,blind);
          panel('#6f756e',tx,y+3.48-blind,-3.88,pier/4-.043,.048);
        }
      }
      box('#a6aba7',x,5.41,glassPlane-.07,i%4?.065:.102,5.18,.136);
      panel('#acb4ae',tx,3.39,glassPlane,pier/4-.015,1.07);
      panel('#7b827d',tx,3.03,glassPlane-.012,pier/4-.015,.16);
    }
    for(let floor=0;floor<=5;floor++) {
      const y=8.14+floor*3.81;
      box(sill,u,y,-3.914,26.31,.379,.143);
      box('#a7a79f',u,y+.112,-3.98,26.34,.052,.07);
      box(white,u,y-.113,-4.008,26.34,.058,.079);
    }
    for (const y of [2.82,3.15,3.91,7.85]) box('#c5c9c2',u,y,glassPlane-.046,26,.093,.116);
    // The lower screens, doors and mat well are part of the foyer.
    block(u,-1.333,26,.232,2.82,soffit);
    box('#b2b1a8',u,base-.16,-2.65,26,.31,2.76,ashlar);
    // The flagstones rise continuously to the sill. They span the whole
    // width so the edges of the central bay disappear under the columns.
    for(let i=0;i<34;i++)for(let j=0;j<4;j++) {
      const x=u-13+i*26/34;
      const flag=(dx,dz)=>[x+dx*26/34,.019+(j+dz)*.023,-4.13+(j+dz)*.69];
      ashlar.face((i+j)%3?'#ada99f':'#a7a69e',[flag(0,0),flag(0,.996),flag(.995,.996),flag(.995,0)]);
    }
    // The stair return steps further into the street than the colonnade.
    // Wrap the clear corner in continuous horizontal rails and stone returns.
    box('#dee0da',45,14.04,-6.29,16.46,29.89,4.33);
    box('#dee0da',51.75,14.04,1.21,.222,29.89,11.21);
    box('#c4c6c1',45.98,31.43,-2.69,14.44,6.07,9.38);
    box('#b3b5af',45.98,34.52,-2.69,14.61,.2,9.53);
    for(let i=0;i<4;i++) {
      const x=37.68+i*1.79;
      box('#314347',x-.895,14.31,-8.531,.079,28.61,.178);
      for(let j=0;j<8;j++) panel(roomPane('#426271',(j+i)%5===0),x,1.79+j*3.565,-8.485,1.78,3.5,glass);
    }
    for(let j=0;j<9;j++) {
      const y=j*3.565;
      box('#647072',40.34,y,-8.552,7.29,.098,.172);
      box('#9b9f99',48.64,y,-8.456,9.06,.024,.028);
      for (const [x,z,d] of [[53.246,-6.31,4.32],[51.88,1.21,11.12]]) box('#afb2ab',x,y,z,.044,.03,d);
      if(!j) continue;
      // Glazing also faces west across the forecourt.
      for(let k=0;k<3;k++) {
        const z=-7.65+1.51*k;
        const q=(dy,dz)=>[36.731,y+dy,z+dz];
        glass.face(roomPane('#435f6c',j%3===0),[q(-3.52,-.728),q(-3.52,.728),q(-.045,.728),q(-.045,-.728)]);
      }
    }
    block(45,-6.36,16.55,4.48);
    // Original wayfinding board and the timber seat around the lone plane.
    const floor=world.heightAt(...at(18,-6.4));
    box(white,35.15,base+1.02,-4.8,1.22,2.24,.13);
    sign(1,35.15,base+1.04,-4.878,1.16,2.07);
    block(35.15,-4.8,1.22,.13,-2,base+2.14);
    for(const x of [12.58,18]){
      const h=x===18?floor:world.heightAt(...at(x,-6.4));
      for(const s of [-1,1]) {
        for(let i=0;i<5;i++) {
          const offset=s*(.81+.092*i);
          box(i%3?'#92775a':'#826545',x+offset,h+.478,-6.4,.082,.075,2.46);
          box(i%2?'#9d805c':'#846b4d',x,h+.478,-6.4+offset,1.53,.075,.082);
        }
        for(const t of [-1,1])box('#6d7067',x+s,h+.175,-6.4+t,.135,.53,.092);
      }
      block(x,-6.4,2.44,2.44,-2,h+.53);
    }
  }

  function collegeOfScience() {
    const centre=75.2, door=84.05, base=world.heightAt(...at(door,5.4));
    // Stone jambs, painted metal sashes and semicircular fanlights. Their
    // vertical bars finish on the arch instead of crossing the voussoirs.
    function windowBay(x,y,z,w,h,cols,rows,arched=false) {
      const tint=roomPane('#435260',Math.round(x*2+y)%4===1);
      const r=w/2,top=y+h;
      panel('#605851',x,y+h/2,z,w+.18,h+.1);
      panel(tint,x,y+h/2,z-.016,w,h,glass);
      for(const s of [-1,1]) box(stone,x+s*(r+.117),y+h/2,z-.03,.17,h+.12,.18);
      box(lime,x,y-.088,z-.079,w+.59,.165,.291);
      if(arched) {
        arc(shadow,x,top,z-.024,r,r,.347);
        arc(stone,x,top,z-.055,r,r,.303);
        arc(lime,x,top,z-.079,r,r,.094);
        arc(tint,x,top,z-.069,r,r,0,glass);
        box(lime,x,top+r+.138,z-.133,.333,.462,.24);
      } else box(stone,x,top+.1,z-.069,w+.43,.198,.242);
      for(let k=0;k<=cols;k++) {
        const dx=w*k/cols-r;
        const ext=arched ? Math.sqrt(Math.max(0,r*r-dx*dx)):0;
        panel(white,x+dx,y+(h+ext)/2,z-.105,(k===0 || k===cols) ? .06 : .04,h+ext);
      }
      for(let k=0;k<=rows;k++) panel(sill,x,y+h*k/rows,z-.108,w,.046);
      if(arched) for(const t of [.36,.72]) panel(sill,x,top+r*t,z-.11,w*Math.sqrt(1-t*t),.044);
    }
    function entablature(x,y,z,w) {
      for(const [offset,t,d,c] of [[-.66,.16,.26,shadow],[-.43,.24,.38,stone],[-.21,.18,.65,shadow],
        [0,.25,.91,lime],[.214,.167,.79,stone]]) box(c,x,y+offset,z,w+d,t,d);
      if(!low) for(let dx=.277;dx<w;dx+=.425) box(lime,x-w/2+dx,y-.31,z-.31,.18,.236,.227);
    }
    function stripes(x,z,w,y0,count) {
      for(let i=0;i<count;i++) box(stone,x,y0+.88*i,z,w,.367,.141,ashlar);
    }
    // Red and white wing to Fleming, set behind the Portland stone pavilion.
    box(brick,62.03,9.17,5.53,14.67,20.15,1.3,red);
    box(stone,62.03,1.29,5.1,14.84,4.2,.74,ashlar);
    stripes(62.03,4.796,14.67,3.89,6);
    for(const y of [3.33,9.25,15.42]) entablature(62.03,y,4.78,14.71);
    for(let i=0;i<5;i++) {
      const x=56.19+i*2.91;
      windowBay(x,.61,4.677,1.928,1.42,3,2);
      windowBay(x,3.594,4.694,1.87,4.81,3,6);
      windowBay(x,9.79,4.78,1.91,4.72,3,6);
      arc(stone,x,8.41,4.49,1.144,.39,.17);
      box(lime,x,8.52,4.463,.213,.554,.177);
      if(i<4) {
        const u=x+1.455;
        turned(stone,u,9.48,4.61,[[0,.292],[.32,.18],[4.92,.157],[5.14,.272],[5.33,.315]]);
        box(lime,u,14.8,4.574,.607,.244,.577);
      }
    }
    entablature(62.03,17.86,4.69,14.79);
    for(const y of [18.35,19.109]) box(lime,62.03,y,4.81,14.84,.212,.472);
    for(let i=0;i<34;i++) box(stone,55+i*.431,18.72,4.78,.185,.764,.213);

    // Tall central arch. Both springers project in front of the recessed
    // glazing and the gable rises above the cornice of the adjacent bays.
    box(stone,centre,9.09,4.903,11.997,19.99,5.76,ashlar);
    box('#d1c3aa',centre,1.28,2.057,12.094,4.156,.523,ashlar);
    entablature(centre,3.325,1.834,12.054);
    entablature(centre,9.31,2.022,11.977);
    for(const dx of [-3.28,0,3.28]) {
      const x=centre+dx;
      windowBay(x,.62,1.763,dx?1.33:1.96,1.37,3,2);
      windowBay(x,3.608,1.95,dx?1.68:2.73,4.818,dx?2:4,6);
      arc(lime,x,8.49,1.714,dx?1.073:1.608,.33,.168);
      box(stone,x,8.539,1.714,.215,.568,.253);
      if(!low) for(const s of [-1,1]) for(let i=0;i<7;i++) {
        box(lime,x+s*(dx?1.005:1.532),3.914+i*.659,1.778,.265,.397,.181);
      }
    }
    for(const s of [-1,1]) {
      const x=centre+s*4.988;
      box(stone,x,13.5,1.951,2.007,8.114,1.236,ashlar);
      entablature(x,17.745,1.456,2.035);
      for(let i=0;i<7;i++) {
        const u=x-.812+i*.269;
        box(lime,u,16.731,1.227,.138,.652,.187);
        box(stone,u,16.958,1.132,.217,.216,.265);
      }
      box(shadow,x,7.536,1.938,.974,1.245,.272);
      arc(lime,x,7.605,1.781,.456,.424,.158);
      arc(stone,x,7.609,1.766,.422,.422,0);
    }
    for(const dx of [-1.7,0,1.7]) windowBay(centre+dx,9.795,1.958,1.432,4.215,2,5);
    windowBay(centre,14.732,1.959,3.813,2.202,6,3);
    entablature(centre,14.493,1.874,6.29);
    for(const [v,r,t,col] of [[1.811,3.51,.72,shadow],[1.539,3.7,.553,stone],[1.278,3.96,.366,lime]]) {
      arc(col,centre,14.88,v,r,r,t);
    }
    for(let i=0;i<19;i++) {
      const a=Math.PI*(i+.5)/19;
      box(stone,centre+3.827*Math.cos(a),14.88+3.827*Math.sin(a),1.454,.211,.224,.41);
    }
    // Fill the gable only above the curve so the arch remains open. The
    // inner reveals connect the forward moulding to the recessed wall.
    const spring=14.88, radius=4.24;
    function edge(i,top) {
      const x=6.36*(i/14-1);
      const y=top ? 21.77-.603*Math.abs(x) :
        Math.max(17.934,spring+Math.sqrt(Math.max(0,radius*radius-x*x)));
      return [centre+x,y,1.176];
    }
    for(let i=0;i<28;i++) solid.face(stone,[edge(i+1,false),edge(i,false),edge(i,true),edge(i+1,true)]);
    const reveal=(i,z)=>[centre-3.512*Math.cos(i*Math.PI/20),spring+3.512*Math.sin(i*Math.PI/20),z];
    for(let i=0;i<20;i++) solid.face(shadow,[reveal(i,1.81),reveal(i+1,1.81),reveal(i+1,2.04),reveal(i,2.04)]);
    arc(shadow,centre,14.88,1.14,4.24,4.24,.34);
    arc(lime,centre,14.88,1.063,4.37,4.37,.193);
    for(const s of [-1,1]) {
      const z=1.026;
      const edge=(u,y)=>[centre+s*u,y,z];
      function rake(y,h,col) {
        const pts=[edge(0,y),edge(6.64,y-3.981),edge(6.64,y-3.981+h),edge(0,y+h)];
        solid.face(col,s>0?pts.reverse():pts);
      }
      rake(21.01,.414,shadow);
      rake(21.39,.306,lime);
      rake(21.684,.139,stone);
      for(let i=0;i<17;i++) box(lime,centre+s*(.209+.392*i),21.056-i*.235,1.021,.188,.273,.273);
    }
    block(centre,2.377,12.15,1.19);
    block(62,5.172,14.78,.856);

    // The stone return is visible from the Chemistry Side approach.
    for (const [y,h] of [[1.319,1.381],[5.976,4.724],[12.073,4.645]]) {
      const x=81.216, z=5.367;
      const face=(dy,dz)=>[x,y+dy,z+dz];
      glass.face(roomPane('#3b515f',y>10),[face(-h/2,1.139),face(-h/2,-1.139),face(h/2,-1.139),face(h/2,1.139)]);
      for (const s of [-1,1]) box(stone,x,y,z+s*1.26,.297,h+.201,.217);
      for (let i=-2;i<=2;i++) box(white,x+.03,y,z+i*.569,.048,h,.055);
      const rows=Math.round(h/.74);
      for (let i=0;i<=rows;i++) box(sill,x+.03,y+h*(i/rows-.5),z,.043,.047,2.29);
      box(lime,x,y-h/2-.123,z,.409,.194,2.989);
    }
    for (const y of [3.32,9.312,17.867]) box(stone,81.256,y,5.109,.571,.267,5.049);

    // Low, banded gallery running east towards Exhibition Road.
    const gallery=102.675;
    box(brick,gallery,4.528,8.696,31.528,11,.991,red);
    box(stone,gallery,1.128,8.452,31.603,4.272,.746,ashlar);
    stripes(gallery,8.126,31.528,3.83,6);
    for(const y of [3.214,9.274]) entablature(gallery,y,8.145,31.58);
    for(let i=0;i<8;i++) {
      const x=gallery+(i-3.5)*3.93;
      windowBay(x,.56,8.041,2.524,.879,5,2,true);
      windowBay(x,5.677,8.025,2.551,1.107,5,2,true);
      if (i>0) {
        const u=x-1.963;
        box(stone,u,6.779,7.763,.624,4.003,.882,ashlar);
        box(lime,u,4.758,7.679,.813,.367,.889);
        box(shadow,u,4.45,7.84,.592,.296,.753);
        arc(lime,u,7.897,7.295,.286,.269,.097);
      }
    }
    box('#777c80',gallery,10.081,12.867,31.71,.156,8.608);
    box('#777c80',gallery,11.408,12.883,31.61,.156,.249);
    solid.face('#73797b',[[118.531,10.164,8.158],[86.812,10.164,8.158],[86.812,11.467,12.873],[118.531,11.467,12.873]]);
    solid.face('#6d7376',[[118.531,11.467,12.873],[86.812,11.467,12.873],[86.812,10.164,17.601],[118.531,10.164,17.601]]);
    block(gallery,8.5,31.64,.96);

    // East of the pavilion, the original Chemistry Side doorway sits at the
    // back of a short, balustraded approach, not in the gap against Fleming.
    box(brick,door,11.106,8.305,5.96,15.518,1.028,red);
    box(stone,door,.024,7.94,5.982,1.562,.538,ashlar);
    for(const s of [-1,1]){
      box(stone,door+s*1.779,2.105,8.201,2.42,2.611,1.06,ashlar);
      block(door+s*1.779,8.201,2.42,1.061);
    }
    stripes(door,7.728,5.96,3.855,6);
    stripes(door,7.728,5.96,10.11,6);
    for (const y of [9.282,15.477,17.981]) entablature(door,y,7.695,5.895);
    for(const k of [-1,1])entablature(door+k*2.037,3.57,7.695,1.823);
    box(lime,door,3.587,7.697,3.077,.229,.913);
    windowBay(door,9.711,7.605,2.42,4.838,4,6);
    windowBay(door,6.055,7.557,3.019,.757,6,1,true);
    for(const s of [-1,1]) {
      const u=door+s*2.095;
      box(stone,u,8.115,7.532,.784,1.22,.301);
      arc(lime,u,8.226,7.334,.309,.348,.125);
      arc(shadow,u,8.214,7.332,.29,.329,0);
      for(const t of [-1,1]) box(lime,u+t*.329,7.998,7.297,.079,.439,.158);
    }
    box(stone,door,5.655,7.594,3.272,.792,.304);
    sign(3,door,5.684,7.421,3.037,.516);
    for(let i=0;i<4;i++) windowBay(door+(i-1.5)*.769,3.975,7.594,.54,1.125,1,2);
    for(const s of [-1,1]) {
      windowBay(door+s*1.167,base+1.902,7.582,.493,1.603,1,3);
    }
    windowBay(door,base+3.324,7.54,1.435,.328,3,1);
    box(white,door+2.143,base+2.609,7.612,1.017,1.125,.15);
    sign(2,door+2.143,base+2.609,7.516,1.003,1.114);
    block(door,7.819,6.023,.593,base+3.024);
    for(let i=0;i<6;i++) tread('#6e6d62',door,5.629+i*.3,3.02,.301,base+.15*(i+1));
    tread('#858479',door,7.435,3.02,.319,base+.9);

    // Balusters, paired pylons and globe lamps along the light well.
    function rail(a,b,v,side=false) {
      const n=Math.ceil((b-a)/.357);
      const q=t=>side?[v,t]:[t,v];
      const [x,z]=q((a+b)/2);
      for(const [y,h,w,col] of [[.283,1.212,.372,stone],[.886,.177,.474,shadow],[1.578,.16,.52,grey]]) {
        box(col,x,base+y,z,side?w:b-a,h,side?b-a:w,ashlar);
      }
      for(let k=0;k<n;k++) {
        const [u,v]=q(a+(k+.5)*(b-a)/n);
        if(low) box(stone,u,base+1.25,v,.187,.597,.187);
        else turned(stone,u,base+.959,v,[[0,.133],[.096,.098],[.283,.056],[.435,.136],[.576,.105]],solid,6);
      }
      block(x,z,side?.475:b-a,side?b-a:.475,-2,base+1.68);
    }
    rail(55.1,82.38,-.81);
    rail(88.418,114.28,-.81);
    rail(85.823,88.418,3.871);
    rail(-.81,3.871,88.418,true);
    for (const s of [-1,1]) {
      rail(s<0?-.81:3.871,7.514,door+s*1.754,true);
      // The obelisks flank the carriage opening. The door is set
      // towards the west side, beside the stone pavilion.
      const x=s<0?81.898:88.418;
      for(const [dy,w,h,col] of [[.816,1.32,2.193,stone],[1.897,1.5,.211,shadow],[2.066,1.268,.184,grey],
        [2.559,.925,.887,stone],[3.067,1.112,.279,shadow],[3.252,.966,.161,grey]]) {
        box(col,x,base+dy,-.81,w,h,w,ashlar);
      }
      const finial=(a,h)=>[x+a,base+h,-.81-Math.abs(a)];
      solid.face(stone,[finial(.413,3.313),finial(-.413,3.313),finial(-.19,6.784),finial(.19,6.784)]);
      for(const t of [-1,1]) {
        const dx=x+t*.866;
        const pts=[finial(.413*t,3.313),finial(.19*t,6.784),[x+.19*t,base+6.784,-.62],[x+.413*t,base+3.313,-.397]];
        solid.face(lime,t>0?pts:pts.reverse());
        box(black,x+t*.538,base+2.774,-.81,.685,.131,.122);
        turned(black,dx,base+2.777,-.81,[[0,.083],[.221,.072],[.328,.165]]);
        turned('#ffe4a9',dx,base+3.086,-.81,[[0,.125],[.087,.221],[.272,.276],[.439,.22],[.542,.115]],glass);
        turned(black,dx,base+3.326,-.81,[[0,.284],[.044,.284]]);
        turned(black,dx,base+3.611,-.81,[[0,.153],[.11,.069],[.175,0]]);
      }
      block(x,-.81,1.52,1.52,-2,base+6.79);
    }
  }

  laboratories();
  chemistryLink();
  fleming();
  collegeOfScience();
  const faces=world.quality==='high'?[
    [36.85,10.91,-3.855,8,27.57], [44,36.9,-8.48,.1,28.41],
    [-56.09,-62.65,-4.46,4.8,12.07],[2,-56,-4.32,1.22,10.81],[2,-61,-.19,12.5,25.96],
    [81.22,69.19,1.92,.58,16.96],[118.4,87.1,8.02,.6,7.89],
  ].map(([r,l,v,b,t])=>elevation(at(r,v),at(l,v),b,t,29)):[];
  const panes=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffce8d',emissiveIntensity:0}),low,
    faces.length?'light=throughWindowOn(vPane,N,light,vec2(0.));':'');
  if(faces.length)reflectWindows(panes,faces);
  world.nightHooks.push(n=>{panes.emissiveIntensity=.48*n;});
  solid.add(group,'Sashes, portico, seats and lantern fittings',world.propMat,!low);
  red.add(group,'Red brick and stair tower',masonryMaterial(true,'chemistry-brick-v1'),true);
  ashlar.add(group,'Limestone and plinths',masonryMaterial(false,'chemistry-stone-v1'),true);
  cast.add(group,'Weathered laboratory concrete',concrete(low),true);
  glass.add(group,'Chemistry windows and lamps',panes);
  if (typeof document!=='undefined') {
    const cv=document.createElement('canvas');
    cv.width=2048; cv.height=512;
    const g=cv.getContext('2d');
    g.fillStyle='#355061'; g.fillRect(0,0,512,512);
    g.fillStyle='#fff'; g.textAlign='center'; g.font='bold 256px Arial';
    g.fillText('Chemistry  /  Sir Ernst Chain Building',256,351,495);
    for(let i=1;i<=2;i++) {
      const x=i*512;
      g.fillStyle='#f8f8f4';g.fillRect(x,0,512,512);
      g.fillStyle='#143c80';g.fillRect(x,481,512,31);
      g.textAlign='left';g.font='bold 58px Arial';
      g.fillText('Imperial College',x+31,76,453);
      g.fillText('London',x+31,136);
      g.fillStyle='#343a42';g.font='51px Arial';
      g.fillText(i===1?'Sir Alexander':'RCS1',x+31,284);
      g.fillText(i===1?'Fleming Building':'Chemistry',x+31,352,446);
    }
    g.textAlign='center'; g.font='327px Georgia, serif';
    g.fillStyle='#716657';g.fillText('CHEMISTRY SIDE',1791,373,490);
    g.fillStyle='#f6eedc';g.fillText('CHEMISTRY SIDE',1793,351,490);
    const map=new THREE.CanvasTexture(cv);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=8;
    signs.add(group,'Chemistry Side and wayfinding',new THREE.MeshLambertMaterial({map,alphaTest:.32}));
  }
  return group;
}

function concrete(low) {
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  if (low) return mat;
  mat.customProgramCacheKey=()=>'chemistry-cast-concrete-v1';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vConcrete;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvConcrete = position;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vConcrete;
      float fleck(vec2 p) {
        vec3 f=fract(p.xyx*vec3(.1031,.103,.0973));
        f+=dot(f,f.yzx+33.33);
        return fract((f.x+f.y)*f.z);
      }
      float rain(vec2 p) {
        vec2 i=floor(p),f=smoothstep(vec2(0.),vec2(1.),fract(p));
        return mix(mix(fleck(i),fleck(i+vec2(1.,0.)),f.x),
          mix(fleck(i+vec2(0.,1.)),fleck(i+vec2(1.)),f.x),f.y);
      }`).replace('#include <color_fragment>',`#include <color_fragment>
      {
        vec2 p=vec2(vConcrete.x+vConcrete.z,vConcrete.y);
        float px=length(fwidth(p));
        float wash=rain(p*vec2(2.8,.34))*.53+rain(p*vec2(17.,.58))*.47;
        float grain=(fleck(floor(p*100.))-.5)*(1.-smoothstep(.008,.03,px));
        diffuseColor.rgb*=.64+.58*wash+.31*grain;
      }`);
  };
  return mat;
}

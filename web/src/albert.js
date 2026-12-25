// Royal Albert Hall, looking north up the South Steps. Local +Z is Door 12.
// Building heights are relative to the simulator datum. See docs/albert.md.
import * as THREE from 'three';
import { rgb } from './geom.js';

const BRICK = '#a34e3c', DARK = '#743b34', BUFF = '#d9b789', STONE = '#f0d6ac';
const RECESS = '#392c2a', GLASS = '#435669', METAL = '#4b5359', GOLD = '#e6c485';
const TAU = Math.PI * 2, X = 38.7, Z = 43.9;

// One indexed batch of opaque faces and one for the windows.
class Batch {
  p = []; c = []; idx = [];
  face(colour, points) {
    const start = this.p.length / 3, col = rgb(colour);
    for (const p of points) { this.p.push(...p); this.c.push(...col); }
    for (let i = 2; i < points.length; i++) this.idx.push(start, start+i-1, start+i);
  }
  mesh(name, shadow) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    geo.setIndex(this.idx);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({vertexColors:true}));
    mesh.name = name;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    return mesh;
  }
}

// A tangential frame with x along the facade and d out towards the pavement.
function facade(wall, glass, ox, oz, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const at = (x,y,d) => [ox+c*x+s*d, y, oz-s*x+c*d];
  const face = (col, ...pts) => wall.face(col, pts.map(p => at(...p)));
  function panel(col, x, w, a, b, d, lit=false) {
    const l=x-w/2, r=x+w/2;
    (lit ? glass : wall).face(col, [at(l,a,d), at(r,a,d), at(r,b,d), at(l,b,d)]);
  }
  function block(col, x, w, a, b, z, d) {
    const l=x-w/2, r=x+w/2;
    panel(col,x,w,a,b,d);
    face(col,[l,a,z],[l,a,d],[l,b,d],[l,b,z]);
    face(col,[r,a,d],[r,a,z],[r,b,z],[r,b,d]);
    face(col,[l,b,d],[r,b,d],[r,b,z],[l,b,z]);
    face(col,[l,a,z],[r,a,z],[r,a,d],[l,a,d]);
  }
  function arch(x, sill, spring, radius, trim, d, n=10, round=false) {
    const point = (i,r,z) => at(x+r*Math.cos(i*Math.PI/n),spring+r*Math.sin(i*Math.PI/n),z);
    if (!round) {
      panel(GLASS,x,2*radius,sill,spring,d,true);
      for (const sign of [-1,1]) block(BUFF,x+sign*(radius+trim/2),trim,sill,spring,d-.05,d+.12);
    }
    for(let i=0; i<(round ? 2*n : n); i++) {
      const r=radius, t=radius+trim, f=d+.12;
      glass.face(GLASS,[at(x,spring,d),point(i,r,d),point(i+1,r,d)]);
      wall.face(i%2 ? BUFF : STONE,[point(i,r,f),point(i,t,f),point(i+1,t,f),point(i+1,r,f)]);
      wall.face(RECESS,[point(i,r,d),point(i,r,f),point(i+1,r,f),point(i+1,r,d)]);
      wall.face(BUFF,[point(i,t,f),point(i,t,d-.05),point(i+1,t,d-.05),point(i+1,t,f)]);
    }
    if (!round) panel(STONE,x,trim*1.2,spring+radius-.13,spring+radius+trim+.12,d+.14);
  }
  return {at,face,panel,block,arch};
}

function porch(wall,glass,angle,reach) {
  const s=Math.sin(angle), c=Math.cos(angle);
  const {face,panel,arch,block}=facade(wall,glass,s*reach,c*reach,angle);
  block(BRICK,0,15.4,1,24.4,-10,0);
  block(BUFF,0,15.9,18.15,18.58,-10,.22);
  block(STONE,0,16.2,18.58,18.84,-10,.43);
  block(BUFF,0,16,23.94,24.48,-10,.36);
  block(STONE,0,16.4,24.48,24.73,-10,.58);
  arch(0,8,13.8,3.62,.4,.05,20);
  panel(METAL,0,7.3,12.25,12.4,.1);
  for(let i=-2;i<=2;i++) {
    panel(METAL,i*1.45,.085,8.4,13.8+Math.sqrt(3.62**2-(i*1.45)**2),.11);
    if(i<2) {
      panel('#212632',i*1.45+.725,1.36,8.43,11.34,.13);
      panel(GOLD,i*1.45+1.21,.065,9.36,10.17,.16);
    }
  }
  for(const sign of [-1,1]) {
    const u=sign*5.95;
    block(BUFF,u,4.05,5,11.82,-9,.33);
    block(STONE,u,4.22,11.82,12.06,-9,.54);
    block(STONE,u,4.26,8.32,8.9,-9,.59);
    for(const offset of [-1.25,0,1.25]) {
      panel('#b18d67',u+offset,1.06,9.2,11.47,.35);
      panel(STONE,u+offset,.9,9.31,11.36,.38);
    }
    // Recessed aedicules either side of the large glazed opening.
    block(BUFF,u,1.94,12.72,17.22,-.1,.24);
    panel('#a27952',u,1.49,13.01,16.94,.25);
    panel(BUFF,u,1.07,13.12,16.58,.26);
    block(STONE,u,2.1,12.62,12.84,.18,.36);
    face(STONE,[u-1.15,17.22,.3],[u+1.15,17.22,.3],[u,17.67,.3]);
    const side=facade(wall,glass,s*(reach-3.27)+7.7*sign*c,c*(reach-3.27)-7.7*sign*s,angle+sign*Math.PI/2);
    side.arch(0,8,14.9,1.84,.26,.35);
    side.panel(BUFF,0,1.93,18.85,22.05,.06);
    side.panel(GLASS,0,1.55,18.86,21.92,.08,true);
    side.arch(0,0,22.93,.6,.2,.1,10,true);
    for(const i of [-2.66,-2.18,2.18,2.66]) side.block(STONE,i,.29,18.8,24,-.02,.21);
  }
  for(const i of [-1,0,1]) {
    panel(GLASS,i*2.43,2.18,18.84,23.89,.05,true);
    panel(METAL,i*2.43,2.2,21.75,21.83,.1);
  }
  for(const x of [-7.38,-6.86,-4.4,-3.75,-1.23,1.23,3.75,4.4,6.86,7.38]) {
    block(STONE,x,.39,18.84,23.84,-.04,.27);
    block(BUFF,x,.58,23.41,23.94,-.04,.39);
    block(BUFF,x,.51,18.84,19.08,-.04,.39);
  }
  // Pitched roof, gilded tympanum and oculus over the glazed gallery.
  face(BRICK,[-8,24.73,0],[8,24.73,0],[0,27.77,0]);
  face('#425580',[-3.6,24.73,.04],[3.6,24.73,.04],[3.6,26.32,.04], [0,27.67,.04],[-3.6,26.32,.04]);
  for(const sign of [-1,1]) {
    const a=sign<0 ? -8.27:0, b=sign<0 ? 0:8.27;
    const ya=a ? 24.56:27.77, yb=b ? 24.56:27.77;
    face(STONE,[a,ya-.21,.68],[b,yb-.21,.68],[b,yb+.1,.68],[a,ya+.1,.68]);
    face(BUFF,[a,ya-.21,0],[b,yb-.21,0],[b,yb-.21,.68],[a,ya-.21,.68]);
    face('#a99f93',[a,ya+.1,.68],[b,yb+.1,.68],[b,yb+.1,-10],[a,ya+.1,-10]);
    for(let i=0;i<9;i++) {
      const x=sign*(1.05+i*.28), y=25.47+.34*Math.sin(i*1.4);
      face(GOLD,[x-.14,y,.11],[x,y-.24,.11],[x+.14,y,.11],[x,y+.24,.11]);
    }
  }
  arch(0,0,26.02,.79,.18,.14,14,true);
}

// The data has five survey centrelines across four flights. Keep them on the
// pedestrian map, but leave the tread geometry to the full-width stair below.
export function prepareAlbert(data) {
  if (!data.landmarks?.albertHall) return;
  const starts=[[-23.4,-193.3],[-19.6,-223.4],[-34.3,-222.8],[-22.6,-186.8],[-21.9,-181]];
  for(const r of data.roads) {
    if(r.k===5 && starts.some(([x,z])=>Math.hypot(x-r.p[0],z-r.p[1])<.2)) r.k=4;
  }
}

function southSteps(world,group,wall,glass,low) {
  const limestone='#ddd7ca', coping='#f1ebdf', shade='#aaa398', iron='#31383a';
  const {block:front,face}=facade(wall,glass,0,0,0);
  function block(col,x,w,a,b,z,d) {
    front(col,x,w,a,b,z,d);
    face(col,[x+w/2,a,z],[x-w/2,a,z],[x-w/2,b,z],[x+w/2,b,z]);
  }
  const angle=group.rotation.y, s=Math.sin(angle), c=Math.cos(angle);
  const map=(u,d)=>[group.position.x+c*u+s*d,group.position.z-s*u+c*d];
  const barrier=(u,w,a,b,top)=>world.addCollider([
    map(u-w/2,a),map(u+w/2,a),map(u+w/2,b),map(u-w/2,b)
  ],2,top);

  // Sections go downhill towards Prince Consort Road. Tread heights allow for
  // the 4 m terrain grid, which smooths out the landings and the retaining wall.
  function approach(u,w,start,y,segments) {
    let d=start;
    const profile=[[d,y]];
    for(const [end,level,count] of segments) {
      const run=(end-d)/count, rise=(y-level)/count;
      for(let i=0;i<count;i++) {
        const a=d+i*run, b=a+run, h=y-i*rise;
        const l=u-w/2,r=u+w/2;
        face(limestone,[l,h,b],[r,h,b],[r,h,a],[l,h,a]);
        if(run>1.2) {
          // Fine joints on the broad, flat landings.
          const y=h+.005;
          for(let x=l+1.6;x<r-.35;x+=1.6) face('#bcb6ab',[x,y,b],[x+.022,y,b],[x+.022,y,a],[x,y,a]);
          for(let t=a+.95;t<b-.12;t+=.95) face('#bcb6ab',[l,y,t],[r,y,t],[r,y,t-.022],[l,y,t-.022]);
        }
        if(rise>0) face(shade,[l,h-rise,b],[r,h-rise,b],[r,h,b],[l,h,b]);
        if(rise>0) face(coping,[l,h-.036,b+.01],[r,h-.036,b+.01],[r,h,b+.01],[l,h,b+.01]);
        // The retaining walls continue down to the steep verges on either side.
        face(shade,[l,2,a],[l,2,b],[l,h,b],[l,h,a]);
        face(shade,[r,2,b],[r,2,a],[r,h,a],[r,h,b]);
        const [x,z]=map(u,(a+b)/2);
        world.addPlatform({x,z,a:-angle,hu:w/2,hv:run/2+.001,y:h});
      }
      d=end;
      y=level;
      profile.push([d,y]);
    }
    const l=u-w/2,r=u+w/2;
    face(shade,[r,2,start],[l,2,start],[l,profile[0][1],start],[r,profile[0][1],start]);
    face(shade,[l,2,d],[r,2,d],[r,y,d],[l,y,d]);

    for(const sign of [-1,1]) {
      const x=u+sign*(w/2-.1);
      barrier(x,.55,start,d,profile[0][1]+1.3);
      for(let i=0;i<profile.length-1;i++) {
        const [a,ya]=profile[i], [b,yb]=profile[i+1];
        // Raking plinth and handrail. Intermediate balusters stand upright.
        function beam(col,w,h,t) {
          const l=x-w/2,r=x+w/2,p=ya+h,q=yb+h;
          face(col,[l,p,a],[l,q,b],[l,q+t,b],[l,p+t,a]);
          face(col,[r,q,b],[r,p,a],[r,p+t,a],[r,q+t,b]);
          face(col,[l,q+t,b],[r,q+t,b],[r,p+t,a],[l,p+t,a]);
          face(col,[l,p,a],[r,p,a],[r,q,b],[l,q,b]);
        }
        beam(limestone,.43,-.08,.38);
        beam(coping,.5,1.02,.16);
        const n=Math.round((b-a)/(low ? .49 : .42));
        for(let j=1;j<n;j++) {
          const z=a+(b-a)*j/n, y=ya+(yb-ya)*j/n;
          const square=(h,r)=>[[x-r,y+h,z+r],[x+r,y+h,z+r],[x+r,y+h,z-r],[x-r,y+h,z-r]];
          let bottom=square(.25,.103);
          for(const [h,r] of low ? [[1.07,.082]] : [[.49,.115],[.92,.055],[1.07,.116]]) {
            const top=square(h,r);
            for(let k=0;k<4;k++) face(limestone,bottom[k],bottom[(k+1)%4],top[(k+1)%4],top[k]);
            bottom=top;
          }
        }
      }
      for(const [i,[z,y]] of profile.entries()) {
        block(limestone,x,.62,y-.15,y+1.18,z-.3,z+.3);
        block(coping,x,.73,y+1.18,y+1.3,z-.36,z+.36);
        if(i!==1 && i!==profile.length-2) continue;
        block(iron,x,.21,y+1.3,y+1.62,z-.105,z+.105);
        block(iron,x,.085,y+1.62,y+3.12,z-.043,z+.043);
        block(iron,x,.32,y+3.11,y+3.2,z-.16,z+.16);
        block(iron,x,.51,y+3.71,y+3.77,z-.255,z+.255);
        const square=(i,r,h)=>[x+(i%4===1||i%4===2?r:-r),y+h,z+(i%4<2?r:-r)];
        for(let k=0;k<4;k++) {
          const a=square(k,.135,3.2), b=square(k+1,.135,3.2);
          const c=square(k+1,.218,3.71), d=square(k,.218,3.71);
          glass.face('#c8c2ab',[a,b,c,d]);
          face(iron,a,square(k,.156,3.2),square(k,.241,3.71),d);
          face(iron,square(k,.255,3.77),square(k+1,.255,3.77),[x,y+3.98,z]);
        }
        block(iron,x,.07,y+3.93,y+4.07,z-.035,z+.035);
      }
    }
  }
  // Each segment ends at [distance from Hall centre, lower elevation, risers].
  // The gap at 79–89 m keeps both transverse pedestrian approaches clear.
  approach(-.42,22.2,58,8.6,[[69.5,8.6,1],[73.7,7.76,6],[75.6,7.59,1],[77.5,7.43,1],[79.4,7.27,2]]);
  approach(-.48,11.46,89.2,7.12,[[99.7,7.12,1],[103.4,6.22,6],[107,6.09,1],
    [110,5.39,5],[113.58,5.22,1],[115.75,4.52,5],[117.1,4.32,2]]);

  // A stepped stone surround and inset bronze panels frame the existing statue.
  for(let i=0;i<4;i++) {
    const r=3.66-i*.31;
    block(limestone,0,2*r,7.3+i*.33,8.73+i*.16,69.49-r,69.49+r);
    block(coping,0,2*r+.06,8.73+i*.16,8.78+i*.16,69.46-r,69.52+r);
  }
  block('#b99882',0,3.84,9.25,9.55,67.57,71.41);
  block(coping,0,4.06,9.55,9.65,67.46,71.52);
  block(shade,0,1.74,9.65,9.81,68.62,70.36);
  block(iron,0,.96,9.29,9.51,71.4,71.43);
  barrier(0,7.32,65.83,73.15,9.81);
}

export function buildAlbert(world,L) {
  const group = new THREE.Group(), wall = new Batch(), glass = new Batch();
  group.name='Royal Albert Hall';
  group.position.set(L.x,0,L.z);
  group.rotation.y=.119;
  const low=world.quality==='low', n=96;
  const pt=(a,x,z,y)=>[Math.sin(a)*x,y,Math.cos(a)*z];
  // Sweep a section from the ground up, then in towards the apex.
  function strip(col,x,z,h,xx,zz,hh) {
    for(let i=0;i<n;i++) {
      const a=i*TAU/n, b=(i+1)*TAU/n;
      wall.face(col,[pt(a,x,z,h),pt(b,x,z,h),pt(b,xx,zz,hh),pt(a,xx,zz,hh)]);
    }
  }
  let previous=[X,Z,-3];
  function to(col,x,z,h) {
    strip(col,...previous,x,z,h);
    previous=[x,z,h];
  }
  for(const [col,k,h] of [
    [BUFF,0,13.3],[STONE,.45,13.42],[BUFF,.45,13.71],[DARK,0,13.76],
    [BRICK,0,18.61],[BUFF,.24,18.67],[STONE,.24,18.99],[DARK,0,19],
    [DARK,0,24.37],[BUFF,.91,24.51],[STONE,.91,24.88],[BUFF,0,24.92],
    [BRICK,0,28.08],[BUFF,.15,28.12],[BUFF,.15,28.31],['#613b42',.15,30.54],
    [BUFF,.15,30.77],[DARK,.15,31.15],[BUFF,.7,31.46],[STONE,.7,31.98],
    ['#77746e',-5.9,31.98],[BRICK,-5.9,33.09],[BUFF,-6.3,33.24]
  ]) to(col,X+k,Z+k,h);
  to('#7f7772',29.3,34.4,33.24);
  to(BRICK,29.3,34.4,36.94);
  to(BUFF,29.75,34.85,37.1);
  to(STONE,29.75,34.85,37.62);
  to(METAL,29,34,37.93);

  for(let i=0;i<64;i++) {
    const a=TAU*i/64;
    const normal=Math.atan2(Math.sin(a)/X,Math.cos(a)/Z);
    const {arch,panel,block,face}=facade(wall,glass,X*Math.sin(a),Z*Math.cos(a),normal);
    if(i%16>2 && i%16<14) {
      panel(BUFF,0,2.03,13.88,17.64,.04);
      panel(GLASS,0,1.63,14.02,17.41,.06,true);
      panel(RECESS,0,1.66,16.37,16.49,.08);
      panel(RECESS,0,1.83,8.36,12.44,.04);
      panel(GLASS,0,1.49,8.6,12.24,.07,true);
      arch(0,19,22.5,1.15,.23,.08,low?6:10);
      panel(BUFF,0,.095,19,23.61,.13);
      panel(BUFF,0,2.32,22.44,22.55,.14);
      const b=a+TAU/128;
      const pier=facade(wall,glass,X*Math.sin(b),Z*Math.cos(b),normal+TAU/128);
      pier.block(BUFF,0,.56,18.96,24.44,-.08,.58);
      pier.block(STONE,0,.87,23.92,24.4,-.08,.76);
      if(!low) {
        block(STONE,0,2.28,17.5,17.7,0,.29);
        panel(METAL,0,.085,14,17.45,.1);
        pier.block(STONE,0,.79,19,19.4,-.08,.67);
      }
    }
    if(i%4===0) {
      panel(BUFF,0,1.34,24.95,26.83,.05);
      panel(RECESS,0,1.05,24.96,26.68,.08);
    }
    // Pale processional figures alternating with the vertical scene divisions.
    if(i%4===2) panel(GOLD,0,.21,28.33,30.52,.2);
    for(const sign of [-1,1]) {
      const x=sign*.93, y=29.89+.21*Math.sin(i*7+sign);
      const col=(i+sign)%3 ? GOLD : STONE;
      face(col,[x-.53,28.42,.21],[x+.34,28.42,.21],[x+.21,y-.16,.21],[x-.19,y-.12,.21]);
      face(col,[x-.16,y,.21],[x,y-.23,.21],[x+.16,y,.21],[x,y+.22,.21]);
      const hand=y-.18+.33*Math.sin(i*3);
      face(col,[x+.14,y-.47,.21],[x+.69,hand,.21],[x+.64,hand+.14,.21],[x+.1,y-.14,.21]);
    }
    if(i%2===0) {
      const mullion=facade(wall,glass,29.3*Math.sin(a),34.4*Math.cos(a),normal);
      mullion.block(METAL,0,.17,33.21,37.08,-.04,.17);
    }
    if(!low) for(let j=-3;j<=3;j++) panel(BUFF,.51*j,.19,30.79,31.22,.21);
  }
  for(let i=0;i<4;i++) porch(wall,glass,i*Math.PI/2,[50,44.9,50,45.6][i]);

  const profile=[[1,37.93],[.92,40.4],[.8,43.48],[.67,46.3],[.53,48.54],[.37,50.42],[.2,51.58],[.102,51.98]];
  for(let k=1;k<profile.length;k++) {
    const [r,h]=profile[k], [p,prev]=profile[k-1];
    to(k===1 ? '#808885':'#9ba6b0',29*r,34*r,h);
    for(let i=0;i<n;i++) {
      const a=i*TAU/n, w=i%3===0 ? .0048:.0019;
      if(low && i%3) continue;
      const rib=(b,s,y)=>pt(b,29*s,34*s,y+.07);
      wall.face(i%3===0 ? '#e9e4d9':'#536575',[rib(a-w,p,prev),rib(a+w,p,prev),rib(a+w,r,h),rib(a-w,r,h)]);
      if(i%3===0 && k===2) {
        const left=pt(a,29*r,34*r,h+.1), right=pt(a+TAU/32,29*r,34*r,h+.1);
        const tip=pt(a+TAU/64,29*r,34*r,h+1.1), back=pt(a+TAU/64,29*.74,34*.74,h+1.45);
        wall.face('#ddd8ca',[left,right,tip]);
        wall.face('#a4acac',[left,tip,back]);
        wall.face('#a4acac',[tip,right,back]);
      }
    }
  }
  to(METAL,3,3.48,53.3);
  to('#bfc6c7',1.1,1.22,54.1);
  to(METAL,.14,.14,54.32);
  to(METAL,.1,.1,55.82);
  if(world.terrain) southSteps(world,group,wall,glass,low);
  const windows=glass.mesh('Gallery and porches',false);
  windows.material.emissive.set('#ffc886');
  windows.material.emissiveIntensity=0;
  world.nightHooks.push(night=>{ windows.material.emissiveIntensity=.48*night; });
  group.add(wall.mesh('Terracotta, mosaic and iron roof',!low),windows);
  return group;
}

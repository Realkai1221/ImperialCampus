// The former South Kensington Post Office. Origin at the pavement corner,
// X west along Imperial College Road, Z north. See docs/dyson.md for sources.
import * as THREE from 'three';
import { roomPane, sashGlass } from './glazing.js';
import { rgb } from './geom.js';
import { masonryMaterial } from './queenstower.js';

const NAME = 'Dyson School of Design Engineering';
const angle = -Math.atan2(4.5,-37.2), C = Math.cos(angle), S = Math.sin(angle);
const at = (u,v) => [179.9+C*u+S*v,32.7-S*u+C*v];
const width = Math.hypot(37.2,4.5), mid = width/2, entry = width-3.2;
const stone = '#e1d8c5', trim = '#f1eada', shade = '#a79c8d', brick = '#ae543f';
const sash = '#f3f0ea', metal = '#292a2e', granite = '#96958b', slate = '#52535a';

// Pull only the street edges of the stepped scan inside the modelled walls.
// Preserve the rear court, roof plant and the original collision outline.
export function prepareDyson(data) {
  for (const b of data.buildings) {
    if (data.facades[b.fs]?.name !== NAME) continue;
    for (const r of b.r) for (let i=0;i<r.length;i+=2) {
      const x = r[i]-179.9, z = r[i+1]-32.7;
      const u = C*x-S*z, v = S*x+C*z;
      if (u<.5 || v>-.5) {
        [r[i],r[i+1]] = at(Math.max(u,.5),Math.min(v,-.5));
      }
    }
  }
  for (const target of data.dash || []) if (target.n===NAME) [target.x,target.z]=at(entry,3);
}

// Flat faces share vertices within each quad. Repeated glazing bars, cornice
// brackets and the railings all use the same batch, even around the corner.
class Surface {
  p = []; c = []; i = []; uv = [];
  face(color, points, uv) {
    const k=this.p.length/3, col=rgb(color);
    for (const p of points) { this.p.push(...p); this.c.push(...col); }
    for (let j=2;j<points.length;j++) this.i.push(k,k+j-1,k+j);
    if (uv) this.uv.push(...uv);
  }
  add(group,name,material,cast=false) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    if(this.uv.length) g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.i);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,material);
    mesh.name=name;
    mesh.castShadow=cast;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
}

export function buildDyson(world,data) {
  const group=new THREE.Group();
  group.name=NAME;
  if (!data.buildings.some(b=>data.facades[b.fs]?.name===NAME)) return group;
  const base=world.heightAt(...at(entry,1));
  group.position.set(179.9,base,32.7);
  group.rotation.y=angle;
  const solid=new Surface(), ashlar=new Surface(), red=new Surface(), lit=new Surface(), signs=new Surface();
  let east=false;
  const p=(x,y,z)=>east ? [-z,y,x-25] : [x,y,z];
  function panel(color,x,y,z,w,h,batch=solid,uv) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
    batch.face(color,[p(l,b,z),p(r,b,z),p(r,t,z),p(l,t,z)],uv);
  }
  function box(color,x,y,z,w,h,d,batch=solid) {
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
    const q=[p(l,b,f),p(r,b,f),p(r,t,f),p(l,t,f),p(l,b,k),p(r,b,k),p(r,t,k),p(l,t,k)];
    for(const face of [[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[4,0,3,7],[1,5,6,2]]) {
      batch.face(color,face.map(i=>q[i]));
    }
  }
  function block(a,b,v,h) {
    world.addCollider([[a,-.6],[b,-.6],[b,v],[a,v]].map(([x,z])=>{
      const [u,,w]=p(x,0,z);
      return at(u,w);
    }),base-2,base+h);
  }
  // Elliptical fanlights, voussoirs and attic oculi.
  function arc(col,x,y,z,rx,ry,t,batch=solid,full=false) {
    const n=full?32:16;
    function q(i,d) {
      const a=i*Math.PI/16;
      return p(x+(rx+d)*Math.cos(a),y+(ry+d)*Math.sin(a),z);
    }
    for(let i=0;i<n;i++) batch.face(col,t
      ? [q(i,0),q(i,t),q(i+1,t),q(i+1,0)] : [p(x,y,z),q(i,0),q(i+1,0)]);
  }
  function sign(x,y,z,w,h,i) {
    const a=(i+.004)/3,b=(i+.996)/3;
    panel('#ffffff',x,y,z,w,h,signs,[a,0,b,0,b,1,a,1]);
  }
  function windowBay(x,b,h,w,arched=false,hood=false) {
    const y=b+h/2,z=.23;
    box(shade,x,y,.085,w+.32,h+.28,.29);
    box(stone,x,y,.145,w+.24,h+.21,.2);
    panel('#635e58',x,y,.252,w+.09,h+.09);
    const pane = Math.round(x+b)%3===0 ? '#647b88' : '#455864';
    panel(roomPane(pane,Math.round(x*2+b)%4===0),x,y,.26,w,h,lit);
    const cols=w<1?2:4,rows=Math.round(h/.39);
    if(arched) {
      arc(shade,x,b+h,.255,w/2,.34,.19);
      arc(stone,x,b+h,.264,w/2,.34,.14);
      arc(roomPane('#394e5b',false),x,b+h,.27,w/2,.34,0,lit);
      arc(sash,x,b+h,.283,w/2-.045,.295,.045);
      box(trim,x,b+h+.4,.265,.2,.32,.19);
    }
    for(let i=0;i<=cols;i++){
      const extra=arched?.29*Math.sqrt(1-(2*i/cols-1)**2):0;
      panel(sash,x+w*(i/cols-.5),y+extra/2,.29,i%2?.029:.07,h+extra);
    }
    for(let i=0;i<=rows;i++) panel(sash,x,b+h*i/rows,.295,w+.05,
      i===0||i===rows||i===rows-2||(h>3&&i===3)?.072:.027);
    box(trim,x,b-.075,z,w+.4,.13,.3);
    if(hood) {
      for(const side of [-1,1]) box(shade,x+side*w*.44,b+h+.22,.24,.23,.25,.35);
      box(stone,x,b+h+.37,.25,w+.78,.17,.56);
      box(trim,x,b+h+.49,.27,w+.87,.07,.62);
    }
  }
  function pilaster(x) {
    box(stone,x,10,.173,.66,8.72,.39,ashlar);
    box(trim,x,10.04,.36,.41,7.62,.09);
    for(const y of [5.98,14.18]) {
      box(stone,x,y,.28,.85,.53,.43);
      box(trim,x,y+.26,.33,.97,.105,.49);
    }
  }
  function crown(x,y) {
    arc(shade,x,y,.42,1.43,.71,.26);
    arc(stone,x,y,.44,1.43,.71,.18);
    arc(trim,x,y,.455,1.59,.87,.058);
    arc(shade,x,y+.22,.46,.31,.39,0,solid,true);
    arc(trim,x,y+.22,.47,.22,.3,.08,solid,true);
    for(const side of [-1,1]) arc(stone,x+side*.44,y+.18,.465,.14,.14,.06,solid,true);
  }
  // Turn the stone silhouette around the vertical axis. The same small
  // profile gives the pavement balusters their curved stem and foot.
  function turned(x,y,z,profile,color) {
    const q=(j,i)=>{
      const [h,r]=profile[j],a=i*Math.PI/4;
      return p(x+r*Math.sin(a),y+h,z+r*Math.cos(a));
    };
    for(let j=1;j<profile.length;j++) for(let i=0;i<8;i++){
      solid.face(color,[q(j-1,i),q(j-1,i+1),q(j,i+1),q(j,i)]);
    }
  }
  function door(x,glass=false) {
    const r=glass?1.68:1.04,y=glass?2.57:3.18;
    arc(shade,x,y,.21,r,r,.45);
    arc(stone,x,y,.225,r+.1,r+.1,.3);
    for(let i=1;i<16;i++) {
      const a=i*Math.PI/16;
      const radial=(u,t)=>p(x+u*Math.cos(a+t),y+u*Math.sin(a+t),.238);
      solid.face(shade,[radial(r+.06,.008),radial(r+.06,-.008),radial(r+.43,-.008),radial(r+.43,.008)]);
    }
    box(trim,x,y+r+.29,.265,.39,.55,.4);
    arc(metal,x,y,.246,r,r,0);
    arc(glass?'#30414a':'#452a23',x,y,.265,r-.1,r-.1,0,glass?lit:solid);
    box(metal,x,y/2-.2,.14,2*r,y+.4,.25);
    if(glass) {
      for(const side of [-1,1]) {
        panel('#41525b',x+side*.46,1.22,.28,.81,2.37,lit);
        box('#c7bda7',x+side*.1,1.17,.34,.032,.83,.08);
        panel('#435564',x+side*1.27,2.04,.28,.58,.77,lit);
        const u=x+side*1.42;
        box(granite,u,.52,1.04,.5,1.44,1.55,ashlar);
        box(stone,u,1.27,1.06,.59,.13,1.6);
        box(metal,u,1.94,1.47,.095,1.2,.095);
        for(const a of [-1,1]) box(metal,u+a*.115,1.9,1.47,.023,1.1,.027);
        box('#ffe09f',u,2.68,1.47,.29,.42,.29,lit);
        for(const y0 of [1.36,2.45,2.91]) box(metal,u,y0,1.47,.4,.07,.4);
        box(metal,u,3,1.47,.12,.18,.12);
        block(u-.25,u+.25,1.83,2.97);
      }
      sign(x,3.19,.303,2.16,.7,0);
      box(trim,x-2.32,2.19,.26,.78,.98,.15);
      sign(x-2.32,2.19,.34,.76,.96,1);
    } else {
      for(const s of [-1,1]) {
        const u=x+s*.455;
        panel('#7b4128',u,1.9,.288,.88,2.42);
        for(const h of [1.35,2.46]) {
          panel('#4d261a',u,h,.298,.65,.91);
          panel('#905535',u,h,.308,.53,.79);
        }
        box('#bf9448',x+s*.13,1.78,.338,.06,.17,.08);
        box(trim,x+s*1.12,1.95,.27,.23,2.73,.44);
      }
      for(let i=0;i<4;i++) {
        const front=2.05-i*.34,h=(i+1)*.175;
        box(granite,x,h/2-.2,front/2,2.37,h+.4,front,ashlar);
        const [u,,v]=p(x,0,front/2),[wx,wz]=at(u,v);
        world.addPlatform({x:wx,z:wz,a:-angle+(east?Math.PI/2:0),hu:1.185,hv:front/2,y:base+h});
      }
    }
  }
  function wall(w) {
    // Stone basement, channelled courses, red brick storeys and dentils.
    box(stone,w/2,2.35,-1.66,w,6.46,3.5,ashlar);
    box(brick,w/2,11.56,-1.72,w,12,3.5,red);
    block(0,w,.34,17.56);
    for(let i=0;i<11;i++) panel(shade,w/2,.46*i+.42,.1,w,.028);
    for(const [h,d,t,col] of [[.48,.21,.15,shade],[5.47,.34,.19,shade],[5.65,.56,.18,trim],
      [14.41,.33,.22,stone],[14.62,.47,.16,shade],[15,.67,.2,stone],[15.17,.77,.12,trim]]) {
      box(col,w/2,h,d/2-.03,w+.06,t,d);
    }
    const n=Math.floor(w/.54);
    for(let i=0;i<n;i++)box(stone,(i+.5)*w/n,14.81,.34,.21,.25,.47);
  }
  function attic(x,w,oculus=false) {
    box(brick,x,16.84,-1.83,w,3.36,3.75,red);
    for(const y of [15.44,16.24,17.07,17.94])box(stone,x,y,.07,w,.33,.16,ashlar);
    box(stone,x,18.33,.08,w+.14,.26,.55);
    box(slate,x,18.51,.04,w+.22,.09,.66);
    if(oculus){
      arc('#445a67',x,16.7,.19,.75,.75,0,solid,true);
      arc(trim,x,16.7,.2,.74,.74,.17,solid,true);
      for(let i=-2;i<=2;i++){
        const d=i*.27,l=2*Math.sqrt(.75**2-d*d);
        panel(sash,x+d,16.7,.214,.031,l);
        panel(sash,x,16.7+d,.224,l,.031);
      }
      for(const s of [-1,1])arc(stone,x+s*.94,17.41,.22,.15,.15,.07,solid,true);
    }
  }
  wall(width);
  for(const x of [3.2,entry]) {
    for(const side of [-1,1]) pilaster(x+side*2.59);
    for(const [b,h] of [[6.56,3.54],[11.68,2.17]]) {
      for(const side of [-1,1]) windowBay(x+side*1.58,b,h,.77);
      windowBay(x,b,h,1.53);
      box(stone,x,b+h+.19,.14,4.35,.28,.47);
    }
    crown(x,10.42);
    attic(x,6.4);
    for(const i of [-1,0,1])windowBay(x+i*1.51,15.48,1.92,1.01,i===0);
    crown(x,17.74);
  }
  windowBay(3.2,1.55,1.86,3.39);
  arc('#40505e',3.2,3.41,.283,1.7,1.12,0);
  arc(trim,3.2,3.41,.295,1.7,1.12,.18);
  for(let i=-4;i<=4;i++) {
    const h=1.12*Math.sqrt(1-(i*.2)**2);
    panel(sash,3.2+i*.34,3.41+h/2,.302,.043,h);
  }
  for(const x of [6.34,width-6.34]){
    box(metal,x,7.36,.36,.099,14.52,.105);
    for(let i=0;i<6;i++) box(metal,x,1.2+i*2.37,.38,.146,.074,.14);
  }
  door(entry,true);
  door(mid);
  const span=width-12.8;
  solid.face(slate,[p(6.4,15.19,.14),p(width-6.4,15.19,.14),p(width-6.4,18.66,-1.84),p(6.4,18.66,-1.84)]);
  box(slate,mid,18.59,-2.52,span,.18,1.56);
  for(let i=-4;i<=4;i++) {
    const x=mid+i*span/9;
    windowBay(x,6.53,3.7,1.43,false,true);
    windowBay(x,11.61,2.08,1.37);
    box(slate,x,16.49,-.58,1.69,2.35,1.35);
    windowBay(x,15.41,1.83,1.23);
    box(trim,x,17.42,.03,1.94,.15,.63);
  }
  for(const side of [-1,1]){
    for(const u of [3.65,5.69,9.05,11.09])windowBay(mid+side*u,1.81,2.54,1.4,true);
    const len=13.56,x=mid+side*(len/2+1.33);
    block(x-len/2,x+len/2,1.63,1.28);
    box(granite,x,.19,1.39,len,.57,.47,ashlar);
    box(granite,x,1.17,1.39,len,.16,.47);
    for(let i=0;i<=32;i++){
      const u=x+len*(i/32-.5);
      if(i%8===0) {
        box(granite,u,.53,1.39,.52,1.45,.56,ashlar);
        box(stone,u,1.25,1.39,.6,.1,.63);
      } else {
        turned(u,.47,1.39,[[0,.105],[.08,.07],[.21,.117],[.46,.052],[.56,.09],[.63,.09]],stone);
      }
    }
  }

  east=true;
  wall(25);
  for(const x of [1.14,3.05]) for(const h of [6.42,9.24,12.17])windowBay(x,h,1.86,1.02);
  door(6.64);
  // The timber door on Exhibition Road has a triangular pediment.
  solid.face(shade,[p(5.05,4.39,.39),p(8.23,4.39,.39),p(6.64,5.28,.39)]);
  solid.face(trim,[p(5.3,4.4,.4),p(7.98,4.4,.4),p(6.64,5.13,.4)]);
  solid.face(stone,[p(5.49,4.42,.41),p(7.79,4.42,.41),p(6.64,5,.41)]);
  box(trim,6.64,4.39,.3,3.28,.11,.43);
  for(const x of [9.15,20.13]){
    pilaster(x);
    box(stone,x,16.83,.15,.83,3.12,.4,ashlar);
    box(stone,x,18.72,.06,.81,.6,.75);
    box(trim,x,19.06,.06,.94,.14,.88);
    turned(x,19.13,.06,[[0,.2],[.13,.14],[.36,.29],[.57,.23],[.63,.31],[.76,.13],[.89,.04],[.96,0]],stone);
  }
  attic(6.67,4.98,true);
  attic(14.64,10.96);
  attic(22.57,4.9,true);
  for(const x of [6.64,11.28,14.64,18,22.56]){
    if(x!==6.64) windowBay(x,1.52,2.79,1.59,true);
    windowBay(x,6.53,3.7,1.53,false,true);
    windowBay(x,11.61,2.08,1.48);
    if(x>9 && x<20) windowBay(x,15.5,1.96,1.22,x===14.64);
  }
  crown(14.64,17.81);
  box(metal,14.64,5.55,.57,4.17,.51,.14);
  sign(14.64,5.55,.654,4.15,.48,2);

  const lamps=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffc97c',emissiveIntensity:0});
  sashGlass(lamps,world.quality==='low');
  world.nightHooks.push(n=>{lamps.emissiveIntensity=.66*n;});
  solid.add(group,'Casements, carved surrounds and balustrade',world.propMat,world.quality!=='low');
  red.add(group,'Red brick',masonryMaterial(true,'dyson-brick'),true);
  ashlar.add(group,'Portland stone',masonryMaterial(false,'dyson-stone'),true);
  lit.add(group,'Lit studios and lanterns',lamps);
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');
    canvas.width=1536; canvas.height=512;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.textAlign='center';
    ctx.font='bold 111px Arial';
    ctx.fillText('Dyson School of',256,209,432);
    ctx.fillText('Design Engineering',256,344,490);
    ctx.fillRect(512,0,512,512);
    ctx.fillStyle='#00378a';
    ctx.fillRect(512,468,512,44);
    ctx.fillStyle='#1b2731';ctx.textAlign='left';ctx.font='bold 50px Arial';
    ctx.fillText('Imperial College',550,84);
    ctx.fillText('London',550,140);
    ctx.font='40px Arial';
    ctx.fillText('Dyson Building',550,318);
    ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 301px Arial';
    ctx.fillText('Imperial College London',1280,361,446);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    signs.add(group,'Dyson Building lettering',new THREE.MeshBasicMaterial({map,alphaTest:.38}));
  }
  return group;
}

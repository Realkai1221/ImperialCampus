// Prince Consort Road. u runs west along the front, v points out into the street.
// The recess and external steps meet the glazed vestibule in minesHall.js.
import * as THREE from 'three';
import { roomPane, sashGlass } from './glazing.js';
import { BOX, part, mergeParts } from './geom.js';
import { surfaces } from './rooms.js';
import { masonryMaterial } from './queenstower.js';

const STONE = '#d8d6d0', LIGHT = '#e9e7df', EDGE = '#bdbab2', SHADE = '#938f88';
const METAL = '#313338', FRAME = '#e1ded6', SLATE = '#555965';
const arch = new THREE.TorusGeometry(1, .045, 5, 28, Math.PI);
const ring = new THREE.TorusGeometry(1, .19, 5, 12);
const ball = new THREE.SphereGeometry(1, 9, 7);
const dark = ['#405064', '#334659', '#44515a', '#4c5964', '#62707a'];

// North-facing Portland stone. Keep the tower's mineral grain and coursing, then
// shade the sheltered ledges in metres so the stains stay put when the sun moves.
function minesStone() {
  const mat = masonryMaterial(false, 'mines-portland-1');
  const courses = mat.onBeforeCompile;
  mat.onBeforeCompile = shader => {
    courses(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    {
      float x = abs(vLp.x), y = vLp.y, z = vLp.z;
      float u = abs(vLn.x) > .7 ? z : vLp.x;
      float px = max(.001,fwidth(y));
      float joint = abs(fract(y/.62 + .5) - .5) * .62;
      float seam = 1. - smoothstep(.006, .022 + .5*px, joint);
      float wash = mottling(vec2(u * 6., y * .31));
      float rain = mottling(vec2(u * 28., y * .69));
      float grit = clamp(wash*.86 + rain*.53 - .31, 0., 1.);
      float grime = .15 * grit + .32 * seam * min(1.,.026/px);
      // Splashback on the granite base and blackened mortar beneath the sill.
      grime += .28 * (1. - smoothstep(-.12,.44 + grit*.75,y));
      grime += .25 * (1. - smoothstep(0.,.38 + grit*.29,abs(y-1.82)));
      if (z > 5.49 && x < 7.8) {
        // The carved figures shed water down the two ends of the plinth.
        float run = smoothstep(.35,1.35,abs(x-5.53));
        grime += .1 + (.13 + .33 * grit) * run;
        grime += .36 * (1. - smoothstep(.0,.27+grit,abs(y-4.83)));
      } else if (x > 7.) {
        float bay = abs(mod(x - (x < 20.48 ? 8.47 : 22.58) + 2.16,4.32) - 2.16);
        float jamb = 1. - smoothstep(.12,.46,abs(bay-1.36));
        float sill = min(abs(y-8.52),abs(y-14.02));
        grime += .24 * jamb * (.36 + grit);
        grime += (.15 + grit*.21) * (1. - smoothstep(.02,.42,sill));
        grime += .17 * (1. - smoothstep(.12,1.5,abs(y-19.24)));
      } else if (z < 4.7) {
        grime += .34 * (1. - smoothstep(.85,4.7,z));
      }
      diffuseColor.rgb *= 1. - vec3(1.,.97,.92) * min(.68,grime) * (1.-abs(vLn.y));
    }`);
  };
  return mat;
}

// A turned cap and a pear-shaped opal glass, shared by the iron wall brackets.
const lathe = points => new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)), 8);
const shade = lathe([[0,0],[.18,0],[.17,.04],[.08,.10],[.04,.16],[0,.16]]);
const globe = lathe([[0,-.34],[.073,-.3],[.15,-.16],[.15,-.07],[.12,0],[0,0]]);
const bar = new THREE.PlaneGeometry(1,1);

export function buildMines(L, world) {
  const group = new THREE.Group();
  group.name = 'Royal School of Mines · Prince Consort Road';
  const c = Math.cos(L.a), s = Math.sin(L.a);
  const toWorld = (u, v) => [L.x + c * u + s * v, L.z - s * u + c * v];
  // The LiDAR crown detector followed the stone cornices. Preserve the
  // two much lower, real street trees further out on the western pavement.
  world.hideTrees((x,z) => {
    const dx=x-L.x, dz=z-L.z;
    const u=c*dx-s*dz, v=s*dx+c*dz;
    return Math.abs(u)<69.6 && v>0 && v<5.3;
  });
  const base = world.heightAt(...toWorld(0, 7.75)) + .015;
  group.position.set(L.x, base, L.z);
  group.rotation.y = L.a;
  const rect = (u0, u1, v0, v1) => world.addCollider(
    [[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v]) => toWorld(u,v)), base - 6, base + 24);
  const trim = [], stone = [], glazing = [];
  const box = (col, x, y, z, sx, sy, sz, rz = 0, ry = 0, rx = 0, list = trim) =>
    list.push(part(BOX, col, {x, y, z, sx, sy, sz, rx, ry, rz}));
  const block = (x,y,z,w,h,d,col=STONE) => box(col,x,y,z,w,h,d,0,0,0,stone);
  const ornament = (shape, col, x,y,z,sx,sy=sx,sz=sx,rz=0) =>
    trim.push(part(shape,col,{x,y,z,sx,sy,sz,rz}));
  const lite = (x,y,z,w,h,i) => box(roomPane(dark[i % dark.length], (i+Math.round(x))%3===0), x,y,z,w,h,.065,0,0,0,glazing);
  const low = world.quality === 'low';
  function windowBay(x, y, z, w, h, i) {
    // The dark reveal, light inner frame and projecting stone surround are separate planes.
    box('#746e65',x,y,z+.05,w+.24,h+.22,.17);
    lite(x,y,z+.155,w,h,i);
    for (const sign of [-1,1]) {
      box(EDGE,x+sign*(w/2+.135),y,z+.17,.19,h+.38,.34);
      box(FRAME,x+sign*w/2,y,z+.21,.075,h,.085);
      box(LIGHT,x,y+sign*(h/2+.07),z+.21,w+.5,.14,.48);
      box(FRAME,x+sign*w/6,y,z+.22,.077,h,.08);
    }
    box(FRAME,x,y+h*.2,z+.235,w,.085,.095);
    // Narrow putty bars on the outer glass. Flat strips keep the full grid
    // visible on mobile at two triangles each, behind the deeper timber sashes.
    if (!low || h>4) {
      for (const t of [-.33,-.16,.02,.35]) ornament(bar,'#c9c6bc',x,y+h*t,z+.204,w,.034,1);
      for (const t of [-1/3,0,1/3]) ornament(bar,'#d0cdc3',x+w*t,y,z+.207,.032,h,1);
    }
  }
  function wallLamp(x,z) {
    const iron = '#25282b';
    box(iron,x,4.07,z+.50,.17,.64,.10);
    box(iron,x,4.33,z+.93,.06,.065,.90);
    box(iron,x,4.05,z+.88,.042,.045,.91,0,0,-.64);
    box(iron,x,4.28,z+1.34,.068,.27,.068);
    ornament(shade,iron,x,4.04,z+1.34,1);
    glazing.push(part(globe,'#eadcc2',{x,y:4.04,z:z+1.34}));
  }
  function pediment(x,y,z,round) {
    box(EDGE,x,y,z,3,.24,.62);
    box(LIGHT,x,y+.15,z,3.23,.12,.71);
    if (round) {
      const curve = new THREE.TorusGeometry(2.16,.115,4,14,1.57);
      ornament(curve,LIGHT,x,y-1.24,z+.14,1,1,1,Math.PI/4);
    } else {
      for (const a of [-1,1]) box(LIGHT,x+a*.78,y+.52,z+.11,1.78,.19,.68,-a*.43);
    }
    ornament(ball,EDGE,x,y+.46,z+.12,.32,.35,.12);
  }
  function bay(x, z, high, i) {
    const top = high ? 16.96 : 16.15;
    windowBay(x,4.55,z,2.18,4.58,i);
    windowBay(x,11.01,z,2.18,4.64,i+2);
    windowBay(x,top,z,2.11,high ? 2.05 : 1.68,i+3);
    box(EDGE,x,7.75,z+.13,2.63,1.20,.24);
    box(STONE,x,7.75,z+.24,2.38,.97,.13);
    pediment(x,13.71,z+.29,!high && i%2===1);
    box(LIGHT,x,top-.56,z+.38,2.46,.15,.4);
    for(let k=-3;k<=3;k++) box(STONE,x+k*.32,top-.89,z+.42,.115,.58,.17);
    const pier = x+Math.sign(x)*2.16;
    block(pier,9.84,z+.21,1.1,15.88,.51);
    for(const [y,w,h] of [[2.14,1.42,.21],[2.36,1.29,.13],[17.41,1.28,.24],[17.75,1.55,.26]]) {
      box(LIGHT,pier,y,z+.41,w,h,.55);
    }
    if (high) for(const a of [-1,1]) ornament(ring,EDGE,pier+a*.57,17.53,z+.72,.205);
  }
  // Two long wings, each with a lower cornice and dormers in a slate slope.
  const face = 4.65, side = 2.18;
  for(const a of [-1,1]) {
    rect(...(a>0 ? [3.4,20.48] : [-20.48,-3.4]),-.15,face+.78);
    rect(...(a>0 ? [20.48,69.5] : [-69.5,-20.48]),-.15,side+.53);
    const mid = a*44.96;
    block(mid,8.53,side/2-.1,49.08,23.06,side+.2);
    block(a*11.94,9.05,face/2-.1,17.08,24.1,face+.2);
    for(const [centre,width,z] of [[mid,49.08,side],[a*11.94,17.08,face]]) {
      block(centre,.08,z+.21,width,3.65,.53,EDGE);
      for(const [y,d,h,col] of [[.52,.63,.14,EDGE],[1.71,.67,.18,SHADE],[1.94,.83,.24,LIGHT],[2.09,.71,.11,STONE]]) {
        box(col,centre,y,z+d/2,width,h,d);
      }
    }
    for(let k=0;k<3;k++) bay(a*(8.47+4.32*k),face,true,k);
    wallLamp(a*14.95,face);
    for(const k of [1,6,9]) wallLamp(a*(24.74+k*4.32),side);
    for(let k=0;k<11;k++) {
      const x=a*(22.58+k*4.32);
      bay(x,side,false,k);
      box(SLATE,x,21.75,1.4,3.01,2.4,1.63);
      lite(x,21.75,2.24,2.55,1.96,k);
      for (const u of [-1.31,0,1.31]) box('#a0a3a2',x+u,21.75,2.31,.11,2.09,.11);
      box('#848488',x,22.96,1.56,3.23,.2,1.96);
    }
    box(SLATE,mid,22.36,1.12,49.15,5.58,.42,0,0,-.49);
    for (let j=0;j<29;j++) {
      box(j%3===0?EDGE:STONE,a*19.53,.305+j*.612,face+.17,1.89,.549,.79);
    }
    for(let j=0;j<48;j++) box(EDGE,a*(20.85+j*1.02),19.32,side+.54,.44,.63,.95);
    for (const [y,d,h,col] of [[17.94,.79,.25,EDGE],[18.51,.72,.78,STONE],[19.01,.96,.23,LIGHT],[19.76,1.24,.25,LIGHT],[20.02,1.35,.19,EDGE],[20.25,1.47,.27,LIGHT]]) {
      box(col,mid,y,side+d/2-.1,49.09,h,d);
    }
    // A pair of projecting memorial plinths with a portrait bust over seated figures.
    const mx = a*5.53;
    rect(mx-1.96,mx+1.96,face,7.33);
    for(const [y,w,h,d,col] of [[.52,4.1,2.07,2.9,EDGE],[1.67,4.24,.34,3.04,LIGHT],
      [3.35,3.66,3.18,2.48,STONE],[4.79,3.89,.2,2.77,EDGE],[5.06,4.08,.33,2.94,LIGHT],
      [5.44,3.72,.43,2.63,EDGE],[6.45,2.21,2.45,1.66,STONE],[7.66,2.51,.22,1.94,LIGHT]]) {
      block(mx,y,face+d/2-.14,w,h,d,col);
    }
    block(mx,3.25,7.015,2.94,2.23,.21,SHADE);
    block(mx,3.25,7.135,2.63,1.91,.11,EDGE);
    // The recessed panels, fluted stone console and two narrow side pilasters.
    for (const q of [-1,1]) {
      for (const y of [2.19,4.27]) box(LIGHT,mx+q*1.32,y,7.20,.38,.16,.174);
      block(mx+q*1.31,3.23,7.19,.204,1.99,.17,STONE);
      box(EDGE,mx+q*1.31,3.23,7.29,.041,1.9,.03);
    }
    if (!low) {
      for (let j=-3;j<=3;j++) box(LIGHT,mx+j*.122,1.08,7.415,.071,.98,.122,j*.041);
      for (let j=-6;j<=6;j++) box(EDGE,mx+j*.28,4.58,7.174,.115,.182,.18);
    }
    // A short pedestal, lapels, collar and head in pale relief.
    block(mx,7.85,5.89,1.58,.27,1.21,LIGHT);
    ornament(ball,EDGE,mx,8.19,5.86,.91,.4,.48);
    ornament(ball,STONE,mx,8.51,5.94,.27,.41,.31);
    ornament(ball,STONE,mx,8.94,5.95,.365,.49,.39);
    ornament(ball,EDGE,mx,9.18,5.91,.379,.28,.374);
    // Folded lapels run down to the projecting waist of the portrait.
    ornament(ball,STONE,mx,8.03,6.06,.55,.39,.39);
    ornament(ball,SHADE,mx,8.33,6.35,.08,.14,.065);
    if (!low) for(const q of [-1,1]){
      ornament(ball,LIGHT,mx+q*.12,8.43,6.31,.095,.156,.082,-q*.58);
      ornament(ball,EDGE,mx+q*.26,8.14,6.4,.071,.344,.076,-q*.58);
      ornament(ball,LIGHT,mx+q*.13,9.08,6.29,.118,.039,.061,-q*.16);
    }
    ornament(ball,LIGHT,mx,8.88,6.32,.08,.13,.089);
    ornament(ball,EDGE,mx,8.74,6.29,.175,.044,.048);
    for(const q of [-1,1]) {
      ornament(ball,LIGHT,mx+q*.39,8.22,6.21,.15,.36,.099,-q*.64);
      ornament(ball,EDGE,mx+q*.135,8.98,6.298,.072,.033,.03);
      ornament(ball,STONE,mx+q*.36,8.91,5.93,.064,.1,.07);
    }
    for(const q of [-1,1]) {
      ornament(ball,EDGE,mx+q*1.02,5.93,6.44,.86,.47,.53,-q*.38);
      ornament(ball,LIGHT,mx+q*1.37,6.49,6.35,.46,.83,.49,q*.42);
      ornament(ball,STONE,mx+q*1.67,7.16,6.55,.31,.39,.32);
      ornament(ball,EDGE,mx+q*.88,6.34,6.93,.23,.76,.24,-q*.91);
      ornament(ball,LIGHT,mx+q*.56,5.87,6.95,.51,.27,.25,q*.48);
      ornament(ball,EDGE,mx+q*1.66,7.32,6.49,.331,.26,.34);
      ornament(ball,STONE,mx+q*1.22,6.07,6.89,.32,.35,.32);
      ornament(ball,STONE,mx+q*1.31,5.68,7.12,.19,.5,.166,q*.18);
      ornament(ball,LIGHT,mx+q*1.29,5.23,7.18,.185,.092,.244);
      ornament(ball,STONE,mx+q*1.71,6.32,6.69,.144,.49,.198,-q*.2);
      ornament(ball,STONE,mx+q*1.5,6.08,6.92,.13,.34,.168,-q*1.17);
      if (!low) {
        // Small swept ridges follow the drapery between the knees and feet.
        for(let k=-2;k<=2;k++){
          const r=k*.078;
          const path=new THREE.CatmullRomCurve3([
            new THREE.Vector3(mx+q*(1.49+r),6.83,6.68),
            new THREE.Vector3(mx+q*(1.24+r),6.39+r*.6,6.97),
            new THREE.Vector3(mx+q*(.93+r),6.11+r*.76,7.14),
            new THREE.Vector3(mx+q*(.64+r),5.88+r,7.19),
            new THREE.Vector3(mx+q*(.52+r),5.58,7.08),
          ]);
          trim.push(part(new THREE.TubeGeometry(path,9,.05,5,false),k%2 ? EDGE : STONE));
        }
        ornament(ball,STONE,mx+q*1.67,7.13,6.836,.16,.193,.095);
        ornament(ball,SHADE,mx+q*1.61,7.205,6.897,.096,.037,.028);
        ornament(ball,STONE,mx+q*1.61,7.105,6.914,.066,.098,.059);
        ornament(ball,LIGHT,mx+q*1.79,7.29,6.65,.205,.127,.206);
        for(let k=0;k<4;k++) ornament(ball,EDGE,mx+q*(1.55+k*.072),7.43-k*.025,6.71,.087,.092,.094);
      }
    }
    // Paired giant order framing the arch.
    for(const u of [4.19,6.24]) {
      const x=a*u;
      block(x,10.02,face+.34,1.54,14.98,.83,LIGHT);
      for(const [y,w,h] of [[2.42,1.98,.34],[16.91,1.72,.23],[17.44,2.02,.65],[17.88,2.22,.21]]) {
        box(LIGHT,x,y,face+.55,w,h,.87);
      }
      for(const q of [-1,1]) {
        ornament(ring,EDGE,x+q*.77,17.41,face+1.01,.26);
        ornament(ball,STONE,x+q*.77,17.41,face+1.04,.132,.126,.082);
      }
      if (!low) {
        for(let k=-4;k<=4;k++) box(EDGE,x+k*.164,17.42,face+1.008,.077,.28,.033);
        for(const y of [16.81,17.14,17.69,17.8]) box(y>17.5?LIGHT:EDGE,x,y,face+.82,1.97,.077,.48);
      }
    }
  }
  // Arched soffit and a concave seven-sided drum. Each return window is actually turned towards the centre.
  const radius=3.4, spring=13.72;
  const shell=new THREE.Shape();
  shell.moveTo(-radius,18.12);shell.lineTo(-radius,spring);
  shell.absarc(0,spring,radius,Math.PI,0,true);shell.lineTo(radius,18.12);shell.closePath();
  const surround=new THREE.ExtrudeGeometry(shell,{depth:face+.12,bevelEnabled:false,curveSegments:24});
  stone.push(part(surround,STONE,{z:-.12}));
  ornament(arch,LIGHT,0,spring,face+.035,radius);
  box(EDGE,0,17.19,face+.09,.53,.71,.43);
  const centre=3.98;
  const vault = new THREE.SphereGeometry(radius,32,10,0,Math.PI,0,Math.PI/2);
  vault.scale(1,1,-1);
  // Inward-facing half dome above the curved window wall.
  const dome = new THREE.Mesh(vault,new THREE.MeshLambertMaterial({color:'#8b8273',side:THREE.DoubleSide}));
  dome.position.set(0,spring,centre); dome.receiveShadow=true; group.add(dome);
  const soffit=new THREE.CylinderGeometry(radius,radius,face-centre,32,1,true,Math.PI/2,Math.PI);
  const lip=new THREE.Mesh(soffit,dome.material);
  lip.rotation.x=Math.PI/2; lip.position.set(0,spring,(centre+face)/2); lip.receiveShadow=true;group.add(lip);
  // From the pavement you see the underside of a half-dome. Model the ribs
  // along its actual curvature so they shorten in perspective from the stairs.
  const vaultPoint = (a,t,r) => new THREE.Vector3(
    r*Math.sin(a)*Math.cos(t), spring+r*Math.sin(t), centre-r*Math.cos(a)*Math.cos(t));
  function rib(a0,a1,t0,t1,round,d,col) {
    const points = [];
    const n = round ? 28 : 12;
    for(let i=0;i<=n;i++) points.push(vaultPoint(
      a0+(a1-a0)*i/n,t0+(t1-t0)*i/n,radius-.036));
    const shape = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),n,d,5,false);
    trim.push(part(shape,col));
  }
  if (!low) {
    for(let k=0;k<=9;k++) {
      const a = Math.PI*(k/9-.5);
      rib(a,a,.02,1.39,false,.038,'#b4a58e');
    }
    for(const t of [.055,.45,.94,1.36]) {
      rib(-Math.PI/2,Math.PI/2,t,t,true,.048,'#b7a993');
      rib(-Math.PI/2,Math.PI/2,t+.032,t+.032,true,.027,STONE);
    }
    // Wedge joints and keystone margins following the face of the archivolt.
    for(let i=1;i<24;i++){
      const a=i*Math.PI/24;
      box(SHADE,3.44*Math.cos(a),spring+3.44*Math.sin(a),face+.132,.36,.027,.083,a);
    }
  }
  const fan = new THREE.CircleGeometry(.58,16,0,Math.PI);
  const hood = new THREE.TorusGeometry(.625,.065,5,16,Math.PI);
  const segment=Math.PI/7;
  for(let i=-3;i<=3;i++) {
    const a=-i*segment, co=Math.cos(a), si=Math.sin(a);
    const panel=(col,u,y,out,w,h,d,list=trim) =>
      box(col,u*co+si*(out-3.32),y,centre-u*si+co*(out-3.32),w,h,d,0,a,0,list);
    if(i)panel(EDGE,0,7.36,-.12,1.59,12.95,.28,stone);
    else panel(EDGE,0,9.192,-.12,1.59,9.282,.28,stone);
    for(const [y,h] of [[3.534,1.807],[8.42,3.57],[11.93,1.67]]) {
      if(i===0&&y<4)continue;
      if(y<4)panel(LIGHT,0,2.583,.147,1.38,.092,.228);
      panel(dark[(i+3)%dark.length],0,y,.045,1.16,h,.085,glazing);
      for(const offset of [-.575,0,.575]) panel(FRAME,offset,y,.12,.062,h,.08);
      for(let k=0;k<=4;k++)if(y>4||k===0||k===3||k===4)
        panel(FRAME,0,y+h*(k/4-.5),.13,1.21,.047,.07);
    }
    const archY=12.765;
    glazing.push(part(fan,dark[(i+3)%dark.length],{
      x:si*(.087-3.32),y:archY,z:centre+co*(.087-3.32),ry:a,
    }));
    trim.push(part(hood,LIGHT,{
      x:si*(.114-3.32),y:archY,z:centre+co*(.114-3.32),ry:a,
    }));
    panel(FRAME,0,13.05,.123,.052,.58,.073);
    panel(FRAME,0,13.05,.127,1.03,.046,.074);
    for (const y of [4.56,5.84,10.42,13.63]) panel(LIGHT,0,y,.13,1.55,.19,.26);
    if (!low) {
      for(const y of [4.33,4.8,5.66,6.1,10.2,10.69,13.47])
        panel(y<5?EDGE:STONE,0,y,.125,1.55,.066,.199);
      for (let j=0;j<7;j++) panel('#999589',0,9.55+j*.084,.138,1.14,.038,.073);
      if(i===0)panel(SHADE,.63,9.152,.02,.048,9.386,.086);
      else panel(SHADE,.63,7.66,.02,.048,12.37,.086);
    }
    if(!i||i===-1)panel(LIGHT,.747,9.13,.11,.122,9.43,.25);
    else panel(LIGHT,.747,7.66,.11,.122,12.37,.25);
  }
  for (const a of [-1,1]) {
    for(const [dx,w,d] of [[.927,.189,.389],[1.064,.135,.306],[1.163,.072,.426]]){
      block(a*dx,3.061,.934,w,3.123,d,STONE);
      box(LIGHT,a*dx,4.431,.944,w+.048,.112,d+.141);
    }
    box(METAL,a*2.49,4.47,2.13,.08,1.24,.1);
    box(METAL,a*2.49,4.73,2.31,.31,.62,.32);
    box('#efd290',a*2.49,4.73,2.33,.23,.49,.34,0,0,0,glazing);
  }
  block(0,4.69,1.01,2.74,.23,.58,LIGHT);
  box('#433e38',0,5.19,1.04,1.74,.63,.11);
  box('#756451',0,5.21,1.107,1.57,.45,.041);
  ornament(ring,EDGE,0,5.97,1.07,.49);
  ornament(ball,STONE,0,5.97,1.08,.387,.41,.095);
  for(const side of [-1,1]) {
    box(EDGE,side*.99,5.16,1.05,.14,.86,.22);
    box(LIGHT,side*.78,5.66,1.08,.95,.14,.22,-side*.19);
    for(const y of [4.06,5.09]) box(METAL,side*2.49,y,2.28,.1,.082,.58);
    box(METAL,side*2.49,5.11,2.33,.44,.098,.46);
    ornament(ball,METAL,side*2.49,5.22,2.34,.092,.134,.095);
  }
  // The door and its jambs are part of the playable hall.
  for (const a of [-1,1]) {
    rect(...(a>0?[1.18,2.47]:[-2.47,-1.18]),0,1.64);
    rect(...(a>0?[2.47,3.4]:[-3.4,-2.47]),0,2.54);
  }
  // The balustrade and deeply undercut cornice above the inscription.
  block(0,20.04,2.22,41.1,4.16,4.88);
  for(const [y,d,h,col] of [[18.06,.67,.28,EDGE],[18.38,.49,.22,LIGHT],[19.99,.69,.16,EDGE],
    [20.23,.92,.24,LIGHT],[21.24,1.56,.32,LIGHT],[21.53,1.75,.24,EDGE],[21.82,1.94,.35,LIGHT],
    [22.19,.93,.34,EDGE],[23.32,1.01,.25,LIGHT]]) box(col,0,y,face+d/2-.11,41.55,h,d);
  for(let j=-22;j<=22;j++) box(EDGE,j*.91,20.76,face+.63,.4,.66,1.25);
  for(let j=-48;j<=48;j++) {
    const x=j*.42;
    box(STONE,x,22.72,face+.37,.135,.91,.24);
    if(!low) {
      for(const y of [22.41,23.04]) box(LIGHT,x,y,face+.37,.227,.122,.31);
      box(STONE,x,22.63,face+.37,.20,.178,.264);
    }
  }
  if(!low) {
    for(let j=-62;j<=62;j++) box(STONE,j*.33,20.41,face+.94,.162,.195,.32);
    for(let j=-22;j<=22;j++) {
      const x=j*.91;
      box(LIGHT,x,20.59,face+1.07,.35,.114,.48);
      box(LIGHT,x,21.03,face+1.18,.48,.125,.54);
      box('#877966',x,20.77,face+1.267,.245,.236,.029);
    }
  }
  for(let j=-2;j<=2;j++) {
    box(STONE,j*9.82,22.72,face+.41,1.42,1.56,.95);
    box(LIGHT,j*9.82,23.49,face+.41,1.7,.22,1.27);
  }
  for(const x of [-15,-10,10,15]) ornament(ring,EDGE,x,19.24,face+.08,.49);
  const canvas=document.createElement('canvas');
  // Shared lettering atlas. The central six names read from east to west.
  canvas.width=2048;canvas.height=512;
  const ink=canvas.getContext('2d');
  const positions=[],uv=[],indices=[];
  function plaque(text,x,y,z,w,h,u,v,px,py) {
    ink.fillStyle='#e0d7c7';ink.fillRect(u,v,px,py);
    ink.font='68px Georgia, serif';ink.textAlign='center';ink.textBaseline='middle';
    ink.fillStyle='#7c7164';ink.fillText(text,u+px/2,v+py/2+3,px-35);
    inlay(x,y,z,w,h,u,v,px,py);
  }
  function inlay(x,y,z,w,h,u,v,px,py) {
    const start=positions.length/3;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]) {
      positions.push(x+(a-.5)*w,y+(b-.5)*h,z);
      uv.push((u+2+a*(px-4))/canvas.width,1-(v+2+(1-b)*(py-4))/canvas.height);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  plaque('IMPERIAL COLLEGE OF SCIENCE AND TECHNOLOGY',0,19.24,face+.056,15.25,.96,0,0,2048,128);
  for (const q of [-1,1]) plaque(q<0?'WERNHER':'BEIT',q*5.53,6.86,6.36,1.66,.386,q<0?0:512,128,512,128);
  for (const [i,name] of ['COODE','WHEATSTONE','KELVIN','SIEMENS','PERCY','MURCHISON'].entries()) {
    const x = (i<3?-1:1)*(8.47+4.32*(i<3?2-i:i-3));
    plaque(name,x,14.96,face+.04,2.62,.55,(i%3)*504,256+128*Math.floor(i/3),504,128);
  }
  // The 1909 foundation slab below Wernher is a single stone. Engrave an
  // abbreviated dedication after londonremembers.com/memorials/imperial-college-foundation-stone.
  inlay(-5.53,3.25,7.197,2.55,1.87,1520,128,528,384);
  ink.fillStyle='#aca79d';
  ink.fillRect(1520,128,528,384);
  for(let i=0;i<528;i++) {
    const edge=Math.abs(i-264)/264;
    const rain=.5+.26*Math.sin(i*.17)+.24*Math.sin(i*1.73);
    ink.fillStyle=`rgba(53,51,46,${.15*rain+.32*edge**4})`;
    ink.fillRect(1520+i,128,1,384);
    ink.fillRect(1520+i,128,1,18+rain*55);
  }
  for(const [text,y,size] of [
    ['THIS STONE WAS LAID BY',205,23],['HIS MAJESTY',244,27],['EDWARD VII',293,42],
    ['ON THE 8TH DAY OF JULY 1909',354,23],['ROYAL SCHOOL OF MINES',420,28]
  ]) {
    ink.font=`${size}px Georgia, serif`;
    ink.fillStyle='#c3bdae';ink.fillText(text,1784,y+1.6,445);
    ink.fillStyle='#706c65';ink.fillText(text,1784,y,445);
  }
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const lettering=new THREE.BufferGeometry();
  lettering.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  lettering.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  lettering.setIndex(indices);lettering.computeVertexNormals();
  const inscription=new THREE.Mesh(lettering,new THREE.MeshLambertMaterial({map:tex}));
  inscription.receiveShadow=true;group.add(inscription);

  // Four risers from the pavement, a broad landing, then five more.
  // Expose these levels to the map and guide as well as the walking model.
  const outside=surfaces(world,{at:toWorld,local:(x,z)=>[c*(x-L.x)-s*(z-L.z),s*(x-L.x)+c*(z-L.z)]},null);
  const start=7.715,run=.356,rise=1.5/9;
  let edge=start;
  for(let j=1;j<=9;j++) {
    const inner=j===9?.915:edge-(j===4?1.382:run);
    const depth=edge-inner,z=(edge+inner)*.5,y=rise*j;
    block(0,y-1.551,z,7.02,3.102,depth,j===4?'#afa698':'#a59d92');
    // Jointing, the pale worn edge, and a shadow under each nosing.
    if(!low)for(let k=-1;k<=1;k++){
      const u=k*1.897+(j%2?.448:-.474);
      if(j!==9)box('#746c60',u,y+.001,z,.013,.003,depth-.007);
      box('#675e56',u,y-.078,edge+.002,.012,.142,.004);
    }
    box('#766f64',0,y-.041,edge,6.972,.031,.013);
    box('#b6ac9d',0,y-.009,edge,6.981,.021,.034);
    outside.surface(-3.51,3.51,inner-.0002,edge+.0002,base+y);
    world.addPlatform({x:toWorld(0,z)[0],z:toWorld(0,z)[1],a:-L.a,hu:3.51,hv:depth/2+.0002,y:base+y});
    edge=inner;
  }
  outside.install();
  world.minesGround=base+1.5;
  const rails=[[7.659,1],[6.594,4],[5.531,4],[3.76,9],[3.393,9]];
  for(const a of [-1,1]) {
    const x=a*3.067;
    for(const [j,[v,n]]of rails.entries()) {
      const y=rise*n;
      if(j!==2) {
        box('#563e2b',x,y+.455,v,.047,.91,.046);
        box('#75634e',x,y+.054,v,.093,.108,.091);
      }
      if(!j)continue;
      const [prev,b]=rails[j-1],d=prev-v,h=rise*(n-b);
      box('#745335',x,y+.92-h*.5,v+d/2,.056,.064,Math.hypot(h,d)+.048,0,0,Math.atan2(h,d));
    }
    rect(x-.034,x+.034,3.37,7.673);
  }
  const lit = new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffd6a3',emissiveIntensity:0});
  // This north-facing facade reflects Albert Court even without a shadow map.
  sashGlass(lit);
  world.nightHooks.push(n=>{lit.emissiveIntensity=.235*n;});
  for(const [parts,mat] of [[stone,minesStone()],[trim,world.propMat],[glazing,lit]]) {
    const mesh=new THREE.Mesh(mergeParts(parts),mat);
    mesh.receiveShadow=true; mesh.castShadow=!low && mat!==lit;
    group.add(mesh);
  }
  return group;
}

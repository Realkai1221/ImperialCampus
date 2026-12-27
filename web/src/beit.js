// Beit Hall and the Union Building. +X runs along the south wall, +Z faces
// Prince Consort Road. The footpath node, not the midpoint of a wall segment,
// fixes the centre of the passage. See docs/beit.md for photographs and scale.
import * as THREE from 'three';
import { roomPane, sashGlass } from './glazing.js';
import { BuildingBuilder, FlatBuilder, SURF, ringOf, rgb } from './geom.js';

const PORTLAND = '#dfd7c6', LIGHT = '#f2ecdc', SHADOW = '#978d81', IRON = '#25282b';
const RED = '#ac5138', BROWN = '#974931', WHITE = '#eeeae1', OAK = '#9e6338';
const OX = -81.9, OZ = -171.4, A = Math.atan2(4, 39.8);
const C = Math.cos(A), S = Math.sin(A), DEPTH = 10.53, R = 1.72;
const at = (x, z) => [OX + x * C + z * S, OZ - x * S + z * C];

// The 4 m terrain samples blend the basement along the east wing into
// the ground-level pavement and lawn. Continue the neighbouring court
// grade to the wall, leaving the road and the ground beyond it alone.
export function levelBeitCourt(t) {
  if (!t) return;
  for (let j=0; j<t.nz; j++) {
    const dz=t.z0+j*t.step-OZ;
    if (dz < -51 || dz > -9) continue;
    for (let i=0; i<t.nx; i++) {
      const dx=t.x0+i*t.step-OX, x=dx*C-dz*S, z=dx*S+dz*C;
      if (x<12 || x>25 || z < -47 || z > -8) continue;
      const k=j*t.nx+i;
      t.h[k]=Math.max(t.h[k],3.4-.008*(x-12));
    }
  }
}

// Indexed flat faces keep the hundreds of leaded lights and individual stone
// blocks in a handful of draw calls. Coordinates are relative to a wall frame.
class Faces {
  constructor() {
    this.p = []; this.col = []; this.index = []; this.uv = [];
  }
  face(colour, points, uv) {
    const k = this.p.length / 3, c = rgb(colour);
    for (const p of points) { this.p.push(...p); this.col.push(...c); }
    for (let i = 2; i < points.length; i++) this.index.push(k, k + i - 1, k + i);
    if (uv) this.uv.push(...uv);
  }
  addTo(group, material, name, cast = true) {
    if (!this.index.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    if (this.uv.length) geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.index);
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
}

// Sixteen staggered courses with iron-rich and pale fired faces. The
// mortar has its own colour and recessed edges. Mipmaps integrate the
// subpixel joints in distant views without thin, flickering horizontal lines.
function brickMaterial() {
  const n=512, pixels=new Uint8Array(n*n*4);
  let seed=3817;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  const fired=Array.from({length:128},()=>[noise()*30,noise()*22,noise()*3]);
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const row=y>>5, u=x+32*(row%2);
    const [tone,clay,jog]=fired[row*8+((u>>6)%8)];
    const a=(u%64)+jog, b=y%32, grit=22*noise();
    const d=Math.min(a,64-a,b,32-b)+noise()*1.62;
    const k=(y*n+x)*4;
    if(d<1.63) {
      pixels[k]=170+grit;
      pixels[k+1]=145+grit;
      pixels[k+2]=121+grit;
    } else {
      const worn=(d<2.67 ? (b<4 ? -39 : -14) : d<4.5 && b>26 ? 13 : 0);
      const tint=tone+grit+worn+6*Math.sin(a*.26+b*.69)+4*noise();
      pixels[k]=155+tint;
      pixels[k+1]=70+tint*.64+clay;
      pixels[k+2]=47+tint*.51+clay*.84;
    }
    pixels[k+3]=255;
  }
  const map=new THREE.DataTexture(pixels,n,n);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const material=new THREE.MeshLambertMaterial({map,vertexColors:true});
  // The map contains colour at the RED wall's exposure. Other elevations
  // keep their own brick tint. Vary weathering over several tile repeats.
  // Cascaded shadows wrap all compile hooks in the same function. Give
  // the firing shader its own cache key so it cannot tint adjacent masonry.
  material.customProgramCacheKey=()=> 'beit-fired-brick-v1';
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 masonry=vMapUv*vec2(1.84,1.24);
      float h=masonry.y;
      float wash=sin(3.7*masonry.x+.17*h)+.7*sin(10.1*masonry.x+.36*h);
      float grime=(1.-smoothstep(.28,1.82+.22*wash,h))*.27;
      float patina=.036*wash+.047*sin(1.17*masonry.x+.72*h);
      diffuseColor.rgb*=vec3(${rgb(RED).map(v=>(1/v).toFixed(5)).join(',')})*(1.-grime+patina);
    `);
  };
  return material;
}

export function buildBeit(world, data) {
  const group = new THREE.Group();
  group.name = 'Beit Quadrangle';
  const hall = data.buildings.find(b => !b.m && data.facades?.[b.fs]?.name === 'Beit Hall');
  if (!hall) return group;
  const base = world.heightAt(OX, OZ);
  const roof = (hall.b || 0) + hall.h - base;
  group.position.set(OX, base, OZ);
  group.rotation.y = A;

  const signs = new Faces();
  const solid = new Faces(), bricks = new Faces(), lit = new Faces(), trim = new Faces();
  let point;
  const frame = (x, z, a = 0, h = 0) => {
    const c = Math.cos(a), s = Math.sin(a);
    point = (u, y, v) => [x + u * c + v * s, h + y, z - u * s + v * c];
  };
  // Original graphic treatments for the building plaque and Union posters.
  // One texture shared by all the signs, also used for the banner lamps.
  function sign(index,x,y,z,w,h) {
    const a = x-w/2, b = x+w/2, d = y-h/2, e = y+h/2;
    const l = (index+0.003)/6, r = (index+(index===4 ? 1.997 : 0.997))/6;
    signs.face('#ffffff',[point(a,d,z),point(b,d,z),point(b,e,z),point(a,e,z)],[l,0,r,0,r,1,l,1]);
  }
  function panel(col, x, y, z, w, h, batch = solid) {
    const a = x - w / 2, b = x + w / 2, d = y - h / 2, e = y + h / 2;
    batch.face(col, [point(a,d,z), point(b,d,z), point(b,e,z), point(a,e,z)],
      batch === bricks ? [a/1.84,d/1.24,b/1.84,d/1.24,b/1.84,e/1.24,a/1.84,e/1.24] : null);
  }
  function box(col, x, y, z, w, h, depth, batch = solid) {
    const a = x - w / 2, b = x + w / 2, d = y - h / 2, e = y + h / 2, f = z - depth / 2, g = z + depth / 2;
    const q = [point(a,d,g),point(b,d,g),point(b,e,g),point(a,e,g),
      point(a,d,f),point(b,d,f),point(b,e,f),point(a,e,f)];
    for (const face of [[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,5,1,0],[4,0,3,7],[1,5,6,2]]) {
      batch.face(col, face.map(i => q[i]));
    }
  }
  function stroke(col,x1,y1,x2,y2,z,w) {
    const a = Math.atan2(y2-y1,x2-x1), dx = Math.sin(a)*w/2, dy = Math.cos(a)*w/2;
    trim.face(col,[point(x1+dx,y1-dy,z),point(x2+dx,y2-dy,z),point(x2-dx,y2+dy,z),point(x1-dx,y1+dy,z)]);
  }
  function disc(col,x,y,z,r,full = true, batch = trim) {
    const n = full ? 24 : 12;
    batch.face(col, Array.from({length:n + (full ? 0 : 1)}, (_,i) =>
      point(x + r*Math.cos(i*Math.PI/12), y + r*Math.sin(i*Math.PI/12), z)));
  }
  function arch(col,x,y,z,r,width,n = 15,joints = false) {
    for (let i=0; i<n; i++) {
      const a = i*Math.PI/n, b = (i+1)*Math.PI/n;
      const p = (t,l) => point(x+l*Math.cos(t), y+l*Math.sin(t), z);
      const t = r + width * (joints && i === (n-1)/2 ? 1.5 : 1);
      solid.face(joints && i % 2 ? PORTLAND : col,[p(a,r),p(a,t),p(b,t),p(b,r)]);
      if (joints) stroke(SHADOW,x+r*Math.cos(a),y+r*Math.sin(a),x+t*Math.cos(a),y+t*Math.sin(a),z+0.01,0.018);
    }
  }
  function keystone(x,y,depth) {
    const wedge=(d,w,h)=>[point(x-w*.71,y,d),point(x+w*.71,y,d),
      point(x+w,y+h,d),point(x-w,y+h,d)];
    const front=wedge(depth,.281,.746),rear=wedge(.139,.306,.79);
    for(let i=0;i<4;i++)solid.face(i===2 ? LIGHT : SHADOW,[rear[i],rear[(i+1)%4],front[(i+1)%4],front[i]]);
    solid.face('#d0c9bd',front);
    box('#c2b9ac',x,y+.64,depth,.563,.108,.141);
    box('#aba399',x,y+.529,depth,.492,.074,.064);
    disc('#aea597',x,y+.263,depth+.011,.133);
    disc(PORTLAND,x,y+.27,depth+.022,.096);
  }
  // White joinery with projecting sills and a mix of lit and unlit rooms.
  function sash(x,y,z,w,h,cols = 3,rows = 4,frameCol = WHITE,head = false) {
    const mid = y+h/2, seed = Math.sin(x*7.7+y*19.6);
    const pane = y>12 ? (seed<-0.2 ? '#617380' : '#728697') : (seed<-0.3 ? '#34404a' : '#495965');
    panel('#473931',x,mid,z,w+0.11,h+0.12);
    panel(frameCol,x,mid,z+0.02,w,h);
    panel(roomPane(pane,seed>0.24),x,mid,z+0.04,w-0.12,h-0.12,lit);
    if (y>4 && seed< -0.74 && !head) {
      // A minority of residences have blinds drawn or curtains at the sides.
      const drop = h*(0.22 + (1+seed)*1.2);
      panel('#aaa798',x,y+h-drop/2-0.056,z+0.047,w-0.12,drop,trim);
    }
    if (cols>=4 && w>=1.5) {
      // Protruding stone mullions separate groups of smaller leaded lights.
      const panels = w>2.7 ? 4 : 2;
      for (let k=1;k<panels;k++) box(frameCol,x+w*(k/panels-0.5),mid,z+0.063,0.082,h,0.073);
      box(frameCol,x,y+h*0.66,z+0.071,w,0.08,0.081);
    }
    for (let j=1; j<cols; j++) panel(frameCol,x+w*(j/cols-0.5),mid,z+0.052,j%2===0 ? 0.053 : 0.027,h,trim);
    for (let j=1; j<rows; j++) panel(frameCol,x,y+h*j/rows,z+0.058,w,j===Math.floor(rows/2) ? 0.068 : 0.028,trim);
    if (head) {
      disc(roomPane(pane,seed>0.24),x,y+h,z+0.04,w/2,false,lit);
      arch(frameCol,x,y+h,z+0.065,w/2-0.06,0.065);
      panel(frameCol,x,y+h,z+0.07,w,0.06,trim);
      for (let k=1;k<=Math.floor(w/1.22);k++) {
        const dy = k*0.43, span = 2*Math.sqrt((w/2)**2-dy*dy);
        panel(frameCol,x,y+h+dy,z+0.069,span,0.028,trim);
      }
      for (let j=1;j<cols;j++) {
        const dx = w*(j/cols-0.5), dh = Math.sqrt(w*w/4-dx*dx);
        panel(frameCol,x+dx,y+h+dh/2,z+0.07,0.036,dh,trim);
      }
    }
    box(PORTLAND,x,y-0.04,z,w+0.16,0.09,0.23);
  }

  // Retain the survey outline on the outer and service walls. The five
  // elevations below replace the automatic windows on the public faces.
  const ring = ringOf(hall.r[0]);
  // Snap the corners by location so a rotated OSM ring, or another vertex
  // introduced along the frontage, cannot put a wall across the arch again.
  function corner(u,v) {
    const [x,z] = at(u,v);
    const dist = i => Math.hypot(ring[i][0]-x,ring[i][1]-z);
    const k = ring.reduce((best,_,i) => dist(i)<dist(best) ? i : best,0);
    ring[k] = [x,z];
    return k;
  }
  const west = corner(-39.13,0), east = corner(37.37,0);
  const westWing = corner(-18.74,-DEPTH-35.98), eastWing = corner(21.26,-DEPTH-29.25);
  const left = corner(-18.74,-DEPTH), right = corner(21.26,-DEPTH);
  const shell = new BuildingBuilder();
  shell.useSpec(data.facades[hall.fs]);
  for (const [first,last] of [[west,westWing],[eastWing,east]]) {
    for (let i=first; i!==last; i=(i+1)%ring.length) {
      shell.walls([ring[i],ring[(i+1)%ring.length]],(hall.b || 0)-0.2,base+roof,rgb(RED),7,3.8,base);
    }
  }
  const surface = ring.slice();
  // Trim the rear roof edge back from the slate slope over the dormers.
  surface[left] = at(-18.74,-7.95);
  surface[right] = at(21.26,-7.95);
  shell.flat([surface],base+roof,rgb('#8b8582'));
  world.addBuilt(shell);

  // Stone openings at either end of the vault, cut through the actual walls.
  const spring = 3.36, simpleFront = world.quality === 'low';
  // A radial cut through a hood or reveal. The moulding has a real
  // intrados, so the sides of the blocks stay visible from the pavement.
  function hood(x,y,r,w,back,front,col,count,closed=false,joints=false) {
    const step=(closed?2:1)*Math.PI/count;
    const polar=(a,d,z)=>point(x+Math.cos(a)*d,y+Math.sin(a)*d,z);
    for(let i=0;i<count;i++){
      const a=i*step, b=(i+1)*step;
      const z=front+(joints && i%2 ? .018 : 0);
      const l=polar(a,r,z),m=polar(a,r+w,z),n=polar(b,r+w,z),q=polar(b,r,z);
      solid.face(joints && i%2 ? '#d3cabc' : col,[l,m,n,q]);
      solid.face('#a29788',[polar(a,r,back),l,q,polar(b,r,back)]);
      if(!simpleFront || joints)solid.face(col,[polar(a,r+w,back),polar(b,r+w,back),n,m]);
      if(joints){
        const c=polar(a,r,z+.002), d=polar(a,r+w,z+.002);
        trim.face(SHADOW,[c,d,polar(a+.006,r+w,z+.002),polar(a+.006,r,z+.002)]);
        if(i%2){
          solid.face(SHADOW,[polar(a,r,front),polar(a,r+w,front),m,l]);
          solid.face(SHADOW,[polar(b,r+w,front),polar(b,r,front),q,n]);
        }
      }
    }
  }

  // The stone masks project forward of the wedge. Model the brow,
  // muzzle and mane in low relief, with a dark recess under each eye.
  function mask(x,y,z) {
    const relief=(col,u,v,d,w,h,rise,n=8)=>{
      const rim=(i,r,l)=>point(x+u+w*r*Math.cos(i*2*Math.PI/n),y+v+h*r*Math.sin(i*2*Math.PI/n),z+d+l);
      const front=Array.from({length:n},(_,i)=>rim(i,.53,rise));
      solid.face(col,front);
      for(let i=0;i<n;i++)solid.face(col,[rim(i,1,0),rim(i+1,1,0),front[(i+1)%n],front[i]]);
    };
    keystone(x,y-.285,z);
    relief('#a8a094',0,.015,.02,.257,.301,.052);
    relief('#d4caba',0,.027,.06,.181,.208,.101);
    for(const side of [-1,1]){
      if(!simpleFront){
        for(let k=0;k<4;k++)
          relief(k%2 ? '#b7ac9d' : '#c5baad',side*(.165+.031*Math.sin(k)),.181-k*.102,.065,.085,.104,.076,6);
        relief('#baa997',side*.12,-.18,.046,.07,.092,.07,6);
      }
      relief('#e0d8c9',side*.084,.075,.146,.091,.047,.052);
      disc('#695c51',x+side*.076,y+.014,z+.171,.024);
      relief('#d7cdbc',side*.065,-.079,.129,.078,.077,.083);
    }
    relief('#b3a795',0,-.046,.169,.067,.059,.074,6);
    relief('#b7ad9e',0,-.17,.068,.103,.082,.064,6);
    stroke('#6d6255',x-.063,y-.141,x+.063,y-.141,z+.17,.018);
  }

  function fanlight(){
    // The spokes stop at the turned boss. Two concentric rails hold
    // a band of narrow iron loops. Draw both sides for the view out.
    const divisions=18;
    box(IRON,0,spring,.011,2*R,.101,.127);
    for(const dir of [0,Math.PI]){
      frame(0,0,dir);
      arch(IRON,0,spring,.044,R-.089,.076,36);
      for(const r of [.31,.397,1.333,1.479])arch(IRON,0,spring,.039,r,.031,36);
      for(let j=1;j<divisions;j++){
        const t=j*Math.PI/divisions,c=Math.cos(t),s=Math.sin(t);
        stroke(IRON,.27*c,spring+.27*s,(R-.052)*c,spring+(R-.052)*s,.035,.037);
        if(!simpleFront)stroke('#52514c',.45*c,spring+.45*s,1.331*c,spring+1.331*s,.036,.008);
      }
      for(let j=0;j<divisions;j++){
        const t=(j+.5)*Math.PI/divisions,c=Math.cos(t),s=Math.sin(t);
        const x=1.421*c,y=spring+1.421*s;
        if(simpleFront)disc(IRON,x,y,.054,.058);
        else {
          for(let k=0;k<8;k++){
            const p=a=>[x+.075*Math.cos(a)*c-.118*Math.sin(a)*s,y+.075*Math.cos(a)*s+.118*Math.sin(a)*c];
            stroke(IRON,...p(k*Math.PI/4),...p((k+1)*Math.PI/4),.056,.018);
          }
        }
        disc('#948269',x,y,.059,.022);
      }
      disc(IRON,0,spring,.064,.279,false);
      arch('#635d54',0,spring,.069,.198,.015,18);
    }
    frame(0,0);
  }

  function gate(inside) {
    const top = inside ? 6 : 6.8, colour = inside ? RED : PORTLAND;
    const skin = inside ? bricks : solid;
    const left = inside ? 21.26 : 39.13, right = inside ? 18.74 : 37.37;
    for (const s of [-1,1]) {
      const width = s<0 ? left : right;
      panel(colour,s*(width+R)/2,(top-2)/2,0,width-R,top+2,skin);
      for (let k=0; k<9; k++) {
        const y = (k+0.5)*spring/9;
        if (inside || k%2===0) box(inside ? LIGHT : '#cec4b0',s*(R+0.28),y,0.07,k%2 ? 0.5 : 0.6,spring/9-0.021,0.2);
      }
    }
    for (let k=0; k<24; k++) {
      const p = t => point(R*Math.cos(t),spring+R*Math.sin(t),0);
      const a = k*Math.PI/24, b = (k+1)*Math.PI/24;
      solid.face(colour,[p(b),p(a),point(R*Math.cos(a),top,0),point(R*Math.cos(b),top,0)]);
    }
    if (inside) {
      arch(LIGHT,0,spring,.13,R,.46,15,true);
    } else {
      hood(0,spring,R,.565,.001,.192,'#beb5a6',17,false,true);
      hood(0,spring,R,.086,.161,.233,PORTLAND,34);
      mask(0,spring+R+.252,.353);
      // Round west plaque, smaller red disc, matched regulatory notices
      // and the pale wayfinding board east of the opening.
      const px=-3.021;
      disc('#80776c',px,2.043,.046,.392);
      disc('#25272a',px,2.043,.067,.367);
      disc('#a13b37',px,2.66,.059,.155);
      disc('#dfc9b4',px,2.66,.061,.119);
      disc('#932925',px,2.66,.063,.102);
      for(let k=0;k<5;k++)panel(k===0?'#bf4747':'#c9c6c1',px,2.184-k*.066,.081,
        [.454,.355,.422,.377,.235][k],k===0 ? .047 : .015,trim);
      for(const s of [-1,1]){
        box('#aaa397',s*2.012,.289,.144,.667,.581,.359);
        box('#b6b0a5',s*2.012,.612,.146,.735,.116,.399);
        box(SHADOW,s*2.013,spring-.136,.134,.661,.07,.255);
        box('#d0ccc3',s*2.014,spring-.052,.16,.773,.131,.391);
        box('#b3aa9c',s*2.014,spring+.042,.143,.804,.05,.436);
        box('#d8d2c8',s*2.013,1.57,.204,.231,.289,.067);
        panel('#125481',s*2.013,1.57,.242,.209,.267,trim);
        disc(WHITE,s*2.013,1.608,.247,.071);
        disc('#b03433',s*2.013,1.608,.249,.061);
        disc(WHITE,s*2.013,1.608,.251,.047);
        stroke('#a62d2c',s*2.013-.04,1.649,s*2.013+.04,1.567,.253,.012);
        for(const h of [1.5,1.478])panel(WHITE,s*2.013,h,.249,.142,.009,trim);
      }
      box(SHADOW,3.018,2.011,.071,1.02,1.175,.102);
      sign(0,3.018,2.011,.134,.992,1.141);
      fanlight();
    }
  }

  // Prince Consort Road. A low row of roundels alternates with arched lights,
  // beneath red brick and three stone orders crowned with triangular pediments.
  frame(0,0);
  gate(false);
  // The 1 m last-return survey shows two raised end blocks.
  // Their lower rear ledges are inferred from the photograph looking west.
  for (const [x,z,w,d,level] of [[-37.06,-5.19,3.9,6.3,25.3],[33.15,-6.27,3.96,7.4,26.1]]) {
    const height = level - (hall.b ? base+roof : 22.65);
    box('#984633',x,roof+height/2-0.04,z,w,height+0.08,d);
    panel(RED,x,roof+height/2,z+d/2+0.01,w,height,bricks);
    box(SHADOW,x,roof+height-0.17,z,w+0.15,0.18,d+0.15);
    box('#565553',x,roof+height-0.03,z,w+0.27,0.12,d+0.29);
  }
  for (const x of [-26.4,28.3]) {
    box('#746f6a',x,roof+0.085,-23.95,0.19,0.19,28.5);
    for (const side of [-1,1]) box('#77746d',x+side*5.76,roof+0.11,-23.95,0.17,0.24,28.5);
  }
  // Ashlar joints, with small tonal differences from block to block.
  for (let i=0;i<16;i++) {
    const y = -0.49 + i*0.458;
    for (const side of [-1,1]) {
      const len = side===1 ? 37.37 : 39.13;
      for (let k=0; k<32; k++) {
        const x = R+0.59 + k*1.18 + (i%2)*0.59;
        if (x+0.59>len) continue;
        const col = ['#cfcbc3','#c7c3ba','#d4d0c8','#cdc8c0'][(k*7+i*13+Math.floor(k*i/3))%4];
        panel(col,x*side,y,0.013,1.167,0.444,trim);
      }
    }
  }
  panel('#a95841',-0.88,(6.8+roof)/2,0,76.5,roof-6.8,bricks);
  for (const [y,h,d] of [[6.8,0.19,0.36],[8.21,0.24,0.22],[15.58,0.3,0.24],[roof-1.02,0.4,0.4],[roof,0.14,0.31]]) {
    box(y===roof ? IRON : PORTLAND,-0.88,y,0.05,76.5,h,d);
  }
  // Smooth shafts with turned bases, foliated capitals and projecting
  // imposts. Use half as many facets per section on Low.
  function turned(x,z,profile,colour,steps) {
    const count=simpleFront ? Math.ceil(steps/2) : steps;
    for(let i=1;i<profile.length;i++){
      const [y0,r0]=profile[i-1], [y1,r1]=profile[i];
      const p=(j,h,r)=>point(x+r*Math.cos(j*2*Math.PI/count),h,z+r*Math.sin(j*2*Math.PI/count));
      for(let j=0;j<count;j++)solid.face(colour,[p(j,y0,r0),p(j,y1,r1),p(j+1,y1,r1),p(j+1,y0,r0)]);
    }
  }
  function pediment(x) {
    const pale='#d8d1c4';
    box('#bcb4a6',x,12.29,.202,5.39,7.89,.404);
    for(let i=0;i<14;i++)panel(i%3 ? '#d2c9ba' : '#cbc3b7',x,9.44+i*.438,.411,5.332,.416,trim);
    sash(x,9.205,.425,1.33,2.209,3,5);
    sash(x,12.243,.425,1.33,1.636,3,3,WHITE,true);
    hood(x,13.879,.708,.193,.433,.608,LIGHT,13,false,true);
    box(SHADOW,x,11.797,.484,2.55,.13,.221);
    box(pale,x,11.922,.541,2.6,.211,.312);
    for(const side of [-1,1]){
      box(LIGHT,x+side*.802,13.028,.488,.191,1.72,.207);
      const centre=x+side*1.86;
      box(pale,centre,8.716,.756,1.67,.74,.998);
      box('#b7aa95',centre,15.724,.809,1.791,.806,1.063);
      for(const y of [15.624,15.787,16.16])box(y===15.787 ? pale : LIGHT,centre,y,.85,1.868,.154,1.14);
      for(const u of [x+side*1.433,x+side*2.279]){
        box(pale,u,9.24,.824,.741,.175,.809);
        turned(u,.918,simpleFront
            ? [[9.28,.317],[9.476,.284],[14.73,.241],[15.109,.373]]
            : [[9.269,.321],[9.329,.352],[9.402,.356],[9.453,.279],[9.481,.309],
               [9.57,.287],[14.594,.24],[14.64,.273],[14.694,.256],[14.791,.263],[15.119,.36]],
          PORTLAND,16);
        box(pale,u,15.213,.879,.775,.123,.851);
        box(LIGHT,u,15.306,.891,.831,.086,.942);
        for(const t of [-1,1]){
          disc(SHADOW,u+t*.247,15.108,1.296,.122);
          disc(PORTLAND,u+t*.237,15.127,1.311,.092);
          if(!simpleFront)disc('#a39887',u+t*.235,15.13,1.326,.049);
        }
        if(!simpleFront)for(let i=-2;i<=2;i++){
          const a=u+.111*i,v=1.226-.022*i*i;
          solid.face(LIGHT,[point(a-.065,14.942,v),point(a,14.737,v-.091),point(a+.065,14.942,v),
            point(a+i*.017,15.065,v+.101)]);
        }
      }
    }
    for(const [y,h,d] of [[8.28,.131,1.047],[8.39,.179,1.336],[9.079,.118,1.271],[9.172,.087,1.414]])
      box(PORTLAND,x,y,d/2,5.804,h,d);
    for(let i=-4;i<=4;i++){
      const u=x+i*.215;
      if(simpleFront)box(PORTLAND,u,8.746,1.136,.113,.584,.186);
      else turned(u,1.135,[[8.468,.088],[8.544,.093],[8.581,.058],[8.712,.096],
        [8.816,.056],[8.927,.052],[8.979,.083],[9.024,.081]],LIGHT,8);
    }
    const apex=17.638;
    solid.face(pale,[point(x-2.927,16.094,.693),point(x+2.927,16.094,.693),point(x,apex,.693)]);
    for(const s of [-1,1]){
      // The sloping ledges expose a soffit and lead cap at oblique angles.
      for(const [dh,depth,w,col] of [[-.166,1.066,.073,SHADOW],[0,1.357,.224,PORTLAND],[.143,1.433,.095,LIGHT],[.225,1.462,.055,'#737574']]){
        const a=point(x,apex+dh-w*.5,depth),b=point(x+s*2.965,16.125+dh-w*.5,depth);
        const c=point(x+s*2.965,16.125+dh+w*.5,depth),d=point(x,apex+dh+w*.5,depth);
        const ordered=pts=>s<0 ? pts.reverse() : pts;
        solid.face(col,ordered([a,b,c,d]));
        solid.face(pale,ordered([point(x,apex+dh-w*.5,.15),point(x+s*2.965,16.125+dh-w*.5,.15),b,a]));
        solid.face(col,ordered([d,c,point(x+s*2.965,16.125+dh+w*.5,.15),point(x,apex+dh+w*.5,.15)]));
      }
    }
    // Relief of the stone cartouche. Model the major divisions,
    // two side scrolls and crown at the scale visible from the street.
    disc('#938675',x,15.962,.714,.789);
    disc('#baab95',x,15.962,.758,.698);
    for(const side of [-1,1]){
      for(const [j,r] of [[0,.285],[1,.202],[2,.16]]){
        const u=x+side*(.565-.102*j),y=16.227-.475*j;
        disc('#aa9d87',u,y,.823,r);
        disc(LIGHT,u,y+.012,.871,r*.778);
        disc('#b3a58e',u,y,.898,r*.363);
      }
      stroke(pale,x+side*.687,16.243,x+side*.41,15.235,.907,.129);
    }
    const shield=(w,v,col)=>solid.face(col,[point(x,15.271,v),point(x+w,15.641,v),
      point(x+w,16.318,v),point(x-w,16.318,v),point(x-w,15.641,v)]);
    shield(.432,.933,LIGHT);
    shield(.369,.951,'#a49a8b');
    for(const y of [15.648,15.882,16.116])panel(pale,x,y,.969,.606,.081,trim);
    panel(LIGHT,x,15.949,.98,.081,.793,trim);
    for(let i=-2;i<=2;i++)disc(pale,x+i*.145,16.493+.068*Math.abs(i),.941,.103);
    box(LIGHT,x,16.401,.837,.775,.087,.313);
  }

  // Full-depth stone dressings on the long elevation. The amber, grey
  // and chalk tones pick out different stone repairs around the impost.
  function hallLight(x){
    const b=1.701,h=3.429,r=1.581;
    const pane=roomPane(x>0?'#465663':'#394756',x< -9 || x>9);
    panel('#796e61',x,(b+h)/2,.042,3.367,h-b+.062);
    panel(pane,x,(b+h)/2,.059,2*r,h-b,lit);
    disc(pane,x,h,.059,r,false,lit);
    for(let j=-3;j<=3;j++){
      const d=(r-.026)*j/3,head=h+Math.sqrt(r*r-d*d);
      const broad=Math.abs(j)===1 || Math.abs(j)===3;
      if(broad)box(WHITE,x+d,(b+head)/2,.097,.072,head-b,.063);
      else panel(WHITE,x+d,(b+head)/2,.094,.027,head-b,trim);
    }
    for(const y of [b+.446,b+.892,b+1.331,h,h+.432,h+.864,h+1.296]){
      const w=2*Math.sqrt(r*r-Math.max(0,y-h)**2);
      if(y===h || y===b+.892)box(WHITE,x,y,.115,w,.089,.078);
      else panel(WHITE,x,y,.109,w,.028,trim);
    }
    hood(x,h,r-.058,.085,.051,.132,WHITE,20);
    hood(x,h,r+.022,.516,.016,.238,'#c5bcaf',17,false,true);
    if(!simpleFront)hood(x,h,r+.026,.093,.205,.275,PORTLAND,34);
    mask(x,h+r+.266,.318);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const w=j%2 ? .471 : .637;
        box(j%2 ? '#c1baae' : '#cdc7bb',x+side*(r+.036+w/2),b+.17+j*.339,.117,w,.328,.21);
      }
      box('#b3aa9a',x+side*1.908,h-.057,.128,.659,.121,.319);
      box(PORTLAND,x+side*1.912,h+.017,.154,.693,.054,.334);
    }
    box('#877f75',x,b-.175,.124,3.697,.097,.304);
    box('#d3cec5',x,b-.069,.148,3.796,.126,.377);
  }
  function roundel(x,narrow){
    const y=4.474, r=.711;
    disc(roomPane('#34424e',false),x,y,.044,r,true,lit);
    hood(x,y,r-.04,.059,.036,.112,WHITE,24,true);
    hood(x,y,r+.019,.147,.012,.194,'#c9c3b8',24,true);
    if(!simpleFront)hood(x,y,r+.021,.036,.184,.215,PORTLAND,32,true);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      stroke(WHITE,x+.171*Math.cos(a),y+.171*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),.089,.031);
    }
    for(const [d,w] of [[.147,.043],[.549,.027]]){
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
        stroke(WHITE,x+d*Math.cos(a),y+d*Math.sin(a),x+d*Math.cos(b),y+d*Math.sin(b),.097,w);
      }
    }
    if(!narrow)return;
    sash(x,1.063,.049,.758,1.84,2,3);
    for(const d of [-1,1])box('#b5ad9f',x+d*.438,1.991,.089,.084,1.932,.194);
    box('#dbd4c7',x,2.975,.082,1.041,.139,.181);
    box('#bdb2a3',x,.945,.107,1.076,.147,.257);
  }

  function secondaryDoor(x){
    const bronze='#916b40';
    box('#6a6258',x,1.716,.053,2.092,3.815,.096);
    for(const side of [-1,1]){
      const u=x+side*.437;
      box('#523023',u,1.451,.117,.872,3.014,.095);
      for(const [y,h] of [[.544,.728],[1.409,.576],[2.299,.928]]){
        panel('#804d33',u,y,.169,.632,h);
        panel('#603720',u,y,.175,.561,h-.086);
      }
      box(bronze,x+side*.113,1.407,.207,.063,.292,.081);
      box('#c6bdad',x+side*1.173,1.723,.126,.413,3.94,.313);
      box(LIGHT,x+side*1.17,3.489,.167,.485,.182,.405);
    }
    panel(roomPane('#34434d',true),x,3.219,.122,1.734,.412,lit);
    for(let i=-2;i<=2;i++)panel('#71452a',x+i*.287,3.211,.141,.037,.453,trim);
    box(SHADOW,x,3.594,.144,2.564,.164,.34);
    box(PORTLAND,x,3.741,.21,2.782,.145,.596);
  }
  function upperLight(x,y,h){
    const w=1.246;
    sash(x,y,.037,w,h,3,h>2?5:4);
    panel('#672e22',x,y+h+.09,.014,w+.247,.116,trim);
    box('#aca498',x,y-.126,.054,w+.203,.083,.221);
    // Splayed rubbed-brick lintels and small reveals. At distance the
    // straight shadow of the lintel is enough to separate the sash.
    if(simpleFront)return;
    for(let i=0;i<11;i++){
      const p=(j,t)=>point(x+(.5-j/11)*(w+.213+t*.28),y+h+.081+t*.26,.028);
      solid.face(i%2 ? '#a75843' : '#a04b33',[p(i+.954,0),p(i,0),p(i,1),p(i+.954,1)]);
    }
    for(const d of [-1,1])box('#914632',x+d*(w/2+.084),y+h/2,.057,.113,h+.103,.129);
  }

  // Narrow shadow lines at plinth, belt courses and parapet. The bands
  // flanking the opening stop on the return of the ashlar, clear of it.
  for(const side of [-1,1]){
    const len=(side<0?39.13:37.37)-R;
    box('#ada79e',side*(R+len/2),-.106,.027,len,.942,.114);
    box('#b9b3a8',side*(R+len/2),.393,.052,len,.067,.153);
  }
  for(const [y,d] of [[6.612,.234],[8.028,.188],[15.353,.217],[roof-1.326,.245]]){
    box('#8f8577',-.88,y,.063,76.5,.08,d);
    box('#c9c3b5',-.88,y+.076,.071,76.5,.077,d+.102);
  }
  for(const side of [-1,1]){
    for(let k=1;k<=2;k++)hallLight(side*k*8.4);
    for(let k=0;k<3;k++)roundel(side*(k+.5)*8.4,k===0);
    for(let j=0;j<5;j++){
      const x=side*(23.85+j*2.92);
      if(j===2)secondaryDoor(x);
      else{
        sash(x,1.584,.042,1.378,3.048,3,6);
        for(const d of [-1,1])box('#c6bfb3',x+d*.791,3.079,.113,.162,3.151,.201);
        box('#bdb4a4',x,4.752,.117,1.852,.164,.242);
        box(PORTLAND,x,1.454,.147,1.834,.169,.311);
      }
    }
    for(let j=1;j<=12;j++){
      const x=side*(j+.5)*2.92;
      sash(x,6.974,.043,1.146,.791,2,2);
      if(Math.abs(Math.abs(x)-29.2)<2.8)continue;
      for(const y of [9.18,12.75,15.83])upperLight(x,y,y>15?1.77:2.22);
    }
  }
  sash(0,6.99,.04,1.14,.77,2,2);
  for(const x of [-29.2,0,29.2])pediment(x);

  // Vault soffit. The barrel parallel to the passage intersects three
  // transverse barrels. Split the surface at their diagonal intersections
  // so that even on low settings the groins have an exact, sharp edge.
  world.addPassage(at(0,1.05),at(0,-DEPTH-1.05),R-0.19,base+spring+0.35);
  world.beitPassageContains = (x,y,z) => {
    const u = (x-OX)*C-(z-OZ)*S, v = (x-OX)*S+(z-OZ)*C;
    return Math.abs(u)<R && v<=0 && v>=-DEPTH && y<base+spring+R;
  };
  const halfBay = DEPTH/6, segments = simpleFront ? 16 : 32;
  for (let bay=0;bay<3;bay++) {
    const centre = -halfBay*(1+2*bay);
    for (const side of [-1,1]) for (const cross of [false,true]) {
      const p = (i,edge) => {
        const t = Math.PI*(i/segments-.5);
        const u = Math.sin(t), v = side*(edge ? 1 : Math.abs(u));
        return [R*(cross ? v : u),spring+R*Math.cos(t),centre+halfBay*(cross ? u : v)];
      };
      for (let i=0;i<segments;i++) {
        const strip = [p(i,true),p(i+1,true),p(i+1,false),p(i,false)];
        if (i===0) strip.pop();
        if (i===segments-1) strip.splice(2,1);
        if ((side>0)!==cross) strip.reverse();
        solid.face(cross ? '#e3d9c5' : '#f1e8d8',strip);
        if (cross) {
          const a=p(i,true), b=p(i+1,true);
          const end=[a,b,[b[0],spring,b[2]],[a[0],spring,a[2]]];
          solid.face('#cdc1ae',side>0 ? end.reverse() : end);
        }
      }
    }
  }
  // A thin stone lip on each cross arch creates a real reveal above
  // the paired imposts. Keep the heads of the gates below the fanlight.
  for (let j=0;j<4;j++) {
    const z = -2*halfBay*j;
    const p = (i,r,d) => [r*Math.cos(i*Math.PI/segments),spring+r*Math.sin(i*Math.PI/segments),z+d];
    for (let i=0;i<segments;i++) {
      const r=R-.064, a=j===3 ? 0 : -.089, b=j===0 ? 0 : .089;
      solid.face('#d4c8b5',[p(i,r,b),p(i+1,r,b),p(i+1,r,a),p(i,r,a)]);
      for (const d of [a,b]) {
        const band=[p(i,r,d),p(i,R,d),p(i+1,R,d),p(i+1,r,d)];
        solid.face(LIGHT,d===a ? band.reverse() : band);
      }
    }
  }

  function foldedGate(x,dir) {
    const bar = '#202324';
    for (let j=-5;j<=5;j++) {
      const u=x+.165*j;
      box(bar,u,1.62,.128,.031,2.82,.034);
      box('#464640',u,2.93,.128,.063,.067,.058,trim);
      trim.face(IRON,[point(u-.049,3.016,.15),point(u+.049,3.016,.15),point(u,3.174,.15)]);
      if (j===5 || simpleFront) continue;
      for (const y of [.539,2.733]) {
        const ring = (i,r) => point(u+.0825+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),.142);
        for (let i=0;i<12;i++) trim.face(bar,[ring(i,.061),ring(i,.08),ring(i+1,.08),ring(i+1,.061)]);
      }
    }
    for (const y of [.23,.442,.635,2.636,2.83,3.015]) box(bar,x,y,.134,1.728,.049,.055);
    for (const end of [-1,1]) box(IRON,x+end*.859,1.62,.125,.062,2.846,.065);
    for (const y of [.377,1.457,2.891]) {
      box(IRON,x+dir*.851,y,.094,.092,.188,.161);
      box('#373936',x+dir*.604,y,.153,.483,.077,.037);
      for (const j of [.42,.6,.8]) disc('#8e7959',x+dir*j,y,.175,.017);
    }
    box(IRON,x-dir*.799,1.072,.145,.175,.226,.063);
    disc('#a0885d',x-dir*.836,1.095,.179,.031);
  }

  for (const s of [-1,1]) {
    frame(s*R,-DEPTH/2,-s*Math.PI/2);
    panel('#908272',0,1.38,0,DEPTH,spring+.6);
    const stoneTones = ['#d4c8b6','#cdbfa9','#d7ccb9','#e1d5bf','#d9cdba'];
    for (let j=0;j<8;j++) {
      for (let k=0;k<11;k++) {
        const l = -DEPTH/2, u=l+DEPTH*(k-(j%2)*.5)/10;
        const a=Math.max(l,u), b=Math.min(-l,u+DEPTH/10);
        if (b-a<.015) continue;
        const tone=stoneTones[(j*7+k*3+Math.abs(j-k))%stoneTones.length];
        box(tone,(a+b)/2,.21+j*.42,.012,b-a-.012,.409,.049);
      }
    }
    box('#938878',0,.141,.041,DEPTH,.27,.072);
    box('#b6aa98',0,.304,.039,DEPTH,.061,.099);
    for (const j of [-1,0,1]) {
      const x=j*halfBay*2;
      arch('#b6a894',x,spring,.033,R-.234,.232,24);
      arch('#d1c5b1',x,spring,.051,R-.202,.167,24);
      arch('#eee5d6',x,spring,.066,R-.235,.043,24);
      box(SHADOW,x,spring-.135,.048,halfBay*2,.053,.087);
      box(PORTLAND,x,spring-.06,.065,halfBay*2,.102,.134);
    }
    for (const side of [-1,1]) {
      const x=side*halfBay;
      box(PORTLAND,x,1.75,.067,.327,3.031,.079);
      box('#aa9e89',x,.268,.09,.396,.351,.135);
      for (const [y,w,h,d] of [[3.077,.371,.067,.121],[3.182,.439,.156,.142],[3.31,.546,.105,.195]])
        box(LIGHT,x,y,d/2,w,h,d);
      foldedGate(side*(DEPTH/2-1.008),side);
      const u = side*2.527;
      box(IRON,u,2.86,.091,.342,.356,.148);
      box('#fae2bb',u,2.858,.174,.297,.262,.073,lit);
      for (const j of [-1,0,1]) box(IRON,u+j*.143,2.858,.212,.012,.282,.026,trim);
      for (const y of [2.701,3.017]) box(IRON,u,y,.128,.388,.055,.232,trim);
    }
    // Timber-lined middle bay and the bronze memorial on the east wall.
    box('#574334',0,1.609,.046,2.34,2.977,.041);
    for (let k=-2;k<=2;k++) for (const [y,h] of [[.681,.77],[1.992,1.682]]) {
      const x=k*.447;
      panel('#a37a52',x,y,.07,.409,h);
      panel('#634732',x,y,.074,.379,h-.037);
      panel(k%2 ? '#816046' : '#77563c',x,y,.078,.341,h-.078);
    }
    for (const y of [.232,1.106,2.89]) box('#97704a',0,y,.079,2.298,.041,.047);
    for (const j of [-1,1]) box('#7e5c43',j*1.132,1.586,.077,.102,2.894,.078);
    box('#624731',0,3.009,.085,2.394,.092,.104);
    box(PORTLAND,0,3.104,.084,2.531,.102,.165);
    if (s>0) {
      box('#3e382e',0,1.949,.104,1.031,1.321,.05);
      panel('#b49968',0,1.949,.131,.971,1.261);
      panel('#544435',0,1.949,.134,.946,1.236);
      disc('#bf9d67',0,2.162,.139,.279);
      disc('#725739',0,2.162,.144,.249);
      for (let j=0;j<9;j++) {
        const a=j*Math.PI*2/9;
        stroke('#c9ab77',.072*Math.cos(a),2.162+.072*Math.sin(a),
          .213*Math.cos(a),2.162+.213*Math.sin(a),.149,.025);
      }
      disc('#c8a971',0,2.162,.155,.086);
      for (const [j,w] of [.717,.798,.659,.694,.398].entries())
        panel('#cfb581',0,1.776-j*.073,.14,w,j ? .018 : .032,trim);
    }
  }
  // Granite thresholds sit just proud of the terrain-following paved path.
  for (const z of [-.151,-DEPTH+.151]) {
    const q=(x,v)=>[x,world.heightAt(...at(x,v))-base+.093,v];
    for(let i=-2;i<2;i++) {
      const x=i*.8;
      solid.face(i%2 ? '#9e978a' : '#aba394',[q(x,z+.135),q(x+.792,z+.135),q(x+.792,z-.135),q(x,z-.135)]);
    }
  }

  // Looking south from the court. The attic sits in the roof on this side,
  // but the two residential wings have continuous upper-storey glazing.
  const innerFine = world.quality !== 'low';
  const edge = '#77685c', chalk = '#e1dcce', soot = '#393c3e';
  const autumn = '#9a4936', bronze = '#9a704d';
  const both = [-1,1];

  // The face of each bay is a few inches proud of the glass. A narrow band
  // on either side of the reveal stays dark even with shadows switched off.
  function courtLight(x,y,z,w,height,n,m,stone=false,arched=false) {
    sash(x,y,z,w,height,n,m);
    const mid=y+height/2;
    for(const s of both){
      const u=x+s*(w+.103)/2;
      panel('#614435',u,mid,z+.013,.102,height+.034,trim);
      if(stone || innerFine)box(stone ? chalk : '#87402f',u+s*.057,mid,z+.043,
        stone ? .148 : .106,height+.112,.204);
    }
    if(!arched)panel('#633f32',x,y+height+.042,z+.021,w+.13,.085,trim);
    if(stone){
      box('#b4aa99',x,y+height+.158,z+.081,w+.42,.212,.239);
      box(chalk,x,y+height+.261,z+.115,w+.54,.069,.33);
    } else if(innerFine && !arched){
      const count=2*Math.round(w/.337)+1;
      for(let i=0;i<count;i++){
        const a=i/count,b=(i+.97)/count;
        const p=(q,h,k)=>point(x+(q-.5)*(w+k),y+height+h,z+.026);
        trim.face(i%3 ? '#9a4833' : '#88402d',[p(a,.079,.174),p(b,.079,.174),p(b,.356,.423),p(a,.356,.423)]);
      }
    }
    if(innerFine){
      panel('#673c32',x,y-.171,z+.017,w+.155,.127,trim);
      box('#cac2b1',x,y-.098,z+.082,w+.318,.117,.285);
    }
  }

  // A stone intrados with real depth behind the radiating brick voussoirs.
  function courtArch(x,y,z,r,w,count) {
    for(let j=0;j<count;j++){
      const a=j*Math.PI/count,b=(j+1)*Math.PI/count;
      const p=(t,k,v)=>point(x+k*Math.cos(t),y+k*Math.sin(t),v);
      const outer=r+w+(j===(count-1)/2 ? .117 : 0);
      const front=z+.164+(j%4===2 ? .028 : 0);
      const colour=j===(count-1)/2 ? chalk : j%4===2 ? '#c5b8a4' : j%2 ? '#8e412e' : '#a84d39';
      solid.face(colour,[p(a,r,front),p(a,outer,front),p(b,outer,front),p(b,r,front)]);
      solid.face(edge,[p(a,r,z),p(a,r,front),p(b,r,front),p(b,r,z)]);
      if(innerFine || r>2)solid.face('#bb8a66',[p(a,outer,front),p(a,outer,z),p(b,outer,z),p(b,outer,front)]);
      if(innerFine)stroke('#d3ac88',x+r*Math.cos(a),y+r*Math.sin(a),
        x+outer*Math.cos(a),y+outer*Math.sin(a),front+.006,.015);
    }
  }

  function oakLeaves(x,y,z,w,height) {
    const half=w/2;
    box('#402e28',x,y+height/2,z,w,height,.092);
    for(const s of both){
      const u=x+s*half/2;
      box('#8d532f',u,y+height/2,z+.051,half-.021,height,.078);
      panel('#57331f',u,y+.396,z+.098,half-.188,.562,trim);
      panel('#9f693e',u,y+.402,z+.107,half-.236,.506,trim);
      panel(roomPane('#263c4d',true),u,y+(height+.807)/2,z+.096,half-.163,height-.854,lit);
      panel(bronze,u,y+(height+.799)/2,z+.107,.04,height-.8,trim);
      for(let k=0;k<3;k++)panel('#b88b60',u,y+.776+(height-.776)*k/3,z+.113,half-.097,.035,trim);
      box('#593824',x+s*.113,y+1.041,z+.121,.081,.302,.033);
      box('#d3b279',x+s*.113,y+1.041,z+.153,.038,.254,.043);
      panel('#836448',u,y+.068,z+.112,half-.028,.09,trim);
    }
  }

  // The ashlar plinth returns under the projecting window bays. Keep an
  // opening at the foot of the gate, including when viewed from either side.
  function plinth(l,r,z,y) {
    const len=r-l,mid=(l+r)/2;
    box('#aca496',mid,y-.959,z,len,1.829,.156);
    box('#ccc2b0',mid,y,z+.052,len,.123,.247);
    if(!innerFine)return;
    for(let j=0;j<3;j++){
      panel('#847a6a',mid,y-.092-j*.39,z+.089,len,.013,trim);
      for(let p=l+.477*(1+j%2);p<r;p+=.96)
        panel('#897e70',p,y-.287-j*.39,z+.089,.012,.371,trim);
    }
  }

  function ironPipe(x,z,height){
    box('#3b3430',x,height/2,z,.134,height,.13);
    if(innerFine){
      box(soot,x,height-.491,z+.043,.366,.307,.252);
      box('#4e5051',x,height-.324,z+.076,.438,.065,.298);
      box('#313436',x,.539,z,.179,1.127,.192);
      panel('#696662',x-.036,height/2,z+.071,.024,height-.723,trim);
      for(let y=.99;y<height-.73;y+=1.921)box('#24282a',x,y,z,.206,.077,.176);
    }
  }

  frame(0,-DEPTH,Math.PI);
  gate(true);
  const eaves = roof-3.38;
  panel(RED,-1.26,(6+eaves)/2,0,40,eaves-6,bricks);
  solid.face('#545b61',[point(-21.26,eaves,0),point(18.74,eaves,0),point(18.74,roof,-2.58),point(-21.26,roof,-2.58)]);
  for(let j=0;j<16;j++){
    const y=j/16;
    box(j%3 ? '#667079' : '#5e656a',-1.26,eaves+y*3.38,-y*2.58+.021,40,.032,.061);
    if(innerFine)for(let i=0;i<50;i++){
      const x=-21.21+i*.795+(j%2)*.4;
      trim.face('#44464b',[point(x,eaves+y*3.38,-y*2.58+.024),point(x+.014,eaves+y*3.38,-y*2.58+.024),
        point(x+.014,eaves+y*3.38+.214,-y*2.58-.137),point(x,eaves+y*3.38+.214,-y*2.58-.137)]);
    }
  }
  box('#745446',-1.26,eaves-.141,.106,40,.194,.269);
  box('#414345',-1.26,eaves-.02,.151,40,.112,.393);
  plinth(-21.26,-2.318,.008,.816);
  plinth(2.318,18.74,.008,.816);
  // Wide central lights over the arch, flanked by single sashes. Two tall
  // gables stand just forward of the seven lead-cheeked dormers.
  for(let j=-4;j<=4;j++){
    const x=j*4.04, peak=Math.abs(j)===3;
    const w=j===0 ? 3.13 : peak ? 2.51 : 1.63, n=j===0 ? 8 : peak ? 6 : 4;
    const z=peak ? .269 : .075;
    if(peak){
      box('#793928',x,eaves/2,.106,4.951,eaves,.198);
      panel(autumn,x,(eaves+.768)/2,.212,4.951,eaves+.768,bricks);
      plinth(x-2.473,x+2.473,.224,.822);
      const apex=roof+.382;
      solid.face('#913f31',[point(x-2.477,eaves+.762,.213),point(x+2.477,eaves+.762,.213),point(x,apex,.213)]);
      for(const s of both){
        const a=x+2.479*s;
        const end=point(a,eaves+.762,.214),back=point(a,eaves+.762,-.636);
        const high=point(x,apex,.214),rear=point(x,apex,-2.82);
        solid.face('#454950',s>0 ? [end,back,rear,high] : [high,rear,back,end]);
        stroke('#b1a390',x,apex+.031,x+s*2.604,eaves+.623,.247,.188);
        stroke(chalk,x,apex+.097,x+s*2.598,eaves+.69,.289,.092);
        box('#ae9b89',a,eaves+.607,.219,.251,.225,.366);
        box(chalk,a,eaves+.743,.228,.353,.097,.473);
      }
      courtLight(x,eaves+.257,.268,1.57,1.817,4,4);
      disc('#613f31',x,roof-.449,.249,.148);
      arch('#aa7a5a',x,roof-.449,.264,.147,.083,8);
    } else {
      box('#4c4c4e',x,eaves+.956,-.743,2.066,1.861,1.706);
      box('#706d68',x,eaves+1.837,-.747,2.188,.133,1.885);
      box('#353c45',x,eaves+1.961,-.771,2.361,.161,2.006);
      sash(x,eaves+.163,.117,1.735,1.588,4,3);
      for(const s of both)box('#736b61',x+s*.965,eaves+.916,.124,.122,1.793,.132);
    }
    if(j!==0)courtLight(x,1.084,z,w,2.936,n,5);
    for(const y of [5.587,8.97,12.81])courtLight(x,y,z,w,y<6 ? 1.96 : 2.48,n,5,j===0);
  }
  for(const s of both){
    ironPipe(6.33*s,.136,eaves);
    ironPipe(14.784*s,.161,eaves);
    // Paired brackets and rain hoods over the security cameras.
    box('#4d5154',s*2.604,3.764,.127,.194,.272,.256);
    box('#e0dcd1',s*2.617,3.769,.363,.264,.191,.417);
    disc('#39393a',s*2.617,3.775,.578,.071);
    disc('#708294',s*2.617,3.775,.58,.039);
  }

  // The street-end bays share a centreline on both sides, despite the
  // different lengths of the two wings. U increases north on the west row.
  for(const side of both){
    const extent=side===-1 ? 35.98 : 29.25;
    const east=side===1, wall=east ? 21.26 : -18.74;
    frame(wall,-DEPTH-extent/2,-side*Math.PI/2);
    panel(RED,0,(roof-3)/2,0,extent,roof+3,bricks);
    plinth(-extent/2,extent/2,.012,.831);
    const bays=east ? 7 : 9;
    const upper=12.98;
    for(const y of [4.72,9.016,upper-.1]){
      box('#6b4839',0,y-.153,.049,extent,.148,.182);
      box(chalk,0,y,.082,extent,.191,.38);
    }
    // Two successive bands of bronze-framed rooftop glazing.
    box('#414647',0,(upper+roof)/2,.055,extent,roof-upper,.184);
    box('#494b4b',0,roof-.024,.113,extent,.208,.741);
    const pitch=extent/bays;
    for(const y of [upper+.047,upper+3.149]){
      box('#282e32',0,y+.344,.151,extent,.643,.106);
      box('#655f5b',0,y+.041,.231,extent,.112,.158);
      for(let k=0;k<bays;k++){
        const u=(k+.5-bays/2)*pitch;
        panel(roomPane(k%3 ? '#647789' : '#525f69',k%4===2),u,y+1.849,.17,pitch-.061,2.294,lit);
        for(let j=0;j<4;j++){
          const jamb=u+pitch*(j/4-.5);
          if(innerFine || !j)box(soot,jamb,y+1.803,.203,j%2 ? .045 : .092,2.404,.089);
          else panel(soot,jamb,y+1.803,.247,j%2 ? .045 : .092,2.404,trim);
        }
        panel('#393937',u,y+2.358,.251,pitch,.068,trim);
        if(innerFine)panel('#8e9291',u,y+2.419,.253,pitch,.018,trim);
      }
    }
    let start=0;
    for(let j=0;j<bays;j++){
      const pitch=j<2 ? 4.38 : (extent-8.76)/(bays-2);
      const x=side*(extent/2-start-pitch/2),narrow=j%2===1;
      start+=pitch;
      const w=narrow ? 1.68 : 2.716;
      const z=narrow ? .367 : .066;
      if(narrow){
        box('#854334',x,6.19,.14,3.364,13.37,.288);
        panel(autumn,x,6.371,.303,3.362,13.46,bricks);
        solid.face('#8b422e',[point(x-1.69,upper,.311),point(x+1.69,upper,.311),point(x,upper+1.059,.311)]);
        for(const s of both){
          stroke(chalk,x,upper+1.08,x+1.822*s,upper,.411,.157);
          ironPipe(x+1.753*s,.181,upper);
        }
        for(const y of [4.72,9.016,upper-.1])box(chalk,x,y,.319,3.458,.194,.371);
        if(j!==1)plinth(x-1.681,x+1.681,.304,.824);
      }
      if(j===1){
        const doorZ=point(x,0,0)[2];
        const ground=world.heightAt(...at(wall-side*1.58,doorZ))-base;
        const floor=ground+.44;
        const y=floor+2.084;
        for(const s of both){
          box('#c4b597',x+s*1.156,(floor+y)/2,.393,.284,2.151,.343);
          box('#ac9c89',x+s*1.156,floor+.246,.465,.435,.529,.457);
          box(chalk,x+s*1.156,y-.072,.461,.443,.182,.449);
        }
        courtArch(x,y,.433,1.039,.38,17);
        disc(roomPane('#263744',true),x,y,.443,1.019,false,lit);
        for(let k=1;k<8;k++)stroke(bronze,x,y,x+Math.cos(k*Math.PI/8),y+Math.sin(k*Math.PI/8),.461,.042);
        oakLeaves(x,floor,.366,1.976,2.084);
        box('#795334',x,y+.019,.482,2.077,.122,.124);
        // Each tread reaches the jamb, so the stone has closed ends even
        // on the sloping west pavement. The first step is wider at the foot.
        for(let k=0;k<3;k++){
          const run=1.234-.285*k, v=.425+run/2;
          const y=ground+.171+k*.134;
          const riser=k===0 ? .317 : .086;
          box('#928676',x,y-.048-riser/2,v,2.61,riser,run);
          box('#c6bda9',x,y-.024,v+.013,2.65,.048,run+.026);
          if(world.platforms){
            const [px,pz]=at(wall-side*(v+.013),doorZ);
            world.addPlatform({x:px,z:pz,a:-A,hu:run/2+.013,hv:1.325,y:y+base});
          }
        }
        obstacle(x,.277,1.297,.283,3.1);
      } else {
        const bottom=1.042, span=w*.5;
        courtLight(x,bottom,z,w,1.96,narrow ? 4 : 6,4,false,true);
        disc(roomPane('#364652',j%3===1),x,3,z+.047,span-.036,false,lit);
        arch(WHITE,x,3,z+.063,span-.078,.089);
        courtArch(x,3,z+.061,span+.056,.229,15);
        for(let k=1;k<8;k++)stroke(WHITE,x,3,x+span*Math.cos(k*Math.PI/8),3+span*Math.sin(k*Math.PI/8),z+.092,.046);
      }
      for(const y of [5.49,9.641])courtLight(x,y,z,w,2.493,narrow ? 4 : 6,5);
    }
  }

  // Union Building, centred on its mapped entrance at the end of the path.
  // The existing raised blocks and irregular returns remain in the survey.
  const ux=-87.6, uz=-225.51;
  const dx=ux-OX, dz=uz-OZ;
  const h=world.surfaceAt(ux,uz+.7)-base;
  const union=()=>frame(dx*C-dz*S,dx*S+dz*C,0.0966-A,h);
  union();
  const north=data.buildings.find(b=>!b.m && data.facades?.[b.fs]?.name==='Imperial College Union');
  const top=north ? (north.b||0)+north.h-base-h : roof;
  panel(BROWN,-5.25,(top-2.2)/2,.075,59.18,top+2.2,bricks);
  box('#79402e',0,top/2,.14,7.86,top+.62,.25);
  panel(BROWN,0,top/2,.28,7.76,top+.62,bricks);
  const bay=3.89;
  for(let i=-8;i<=5;i++){
    if(!i)continue;
    const x=Math.sign(i)*(Math.abs(i)*bay+1.74);
    const wide=i%2!==0;
    const z=wide ? .15 : .39;
    if(!wide){
      box('#813d2b',x,top/2,.17,3.44,top-.05,.25);
      panel(BROWN,x,top/2,.31,3.4,top-.06,bricks);
      for(const s of both)ironPipe(x+s*1.77,.23,top-.241);
      plinth(x-1.718,x+1.718,.307,.708);
    }
    if(wide){
      // The glazed timber doors opening onto the covered terraces have
      // semicircular fanlights and a darker ring of radial bricks.
      courtArch(x,2.072,.146,1.166,.296,17);
      disc(roomPane('#354451',true),x,2.072,.163,1.147,false,lit);
      arch('#946139',x,2.072,.201,1.016,.105,18);
      for(let k=1;k<8;k++)stroke('#b78459',x,2.072,x+1.082*Math.cos(k*Math.PI/8),
        2.072+1.082*Math.sin(k*Math.PI/8),.229,.049);
      oakLeaves(x,-.08,.161,2.102,2.17);
      box('#9c6639',x,2.068,.269,2.257,.134,.092);
      for(const s of both){
        box('#794c2d',x+1.098*s,1,.211,.103,2.211,.223);
        box('#baafa1',x+1.383*s,.294,.18,.386,1.052,.269);
      }
    } else courtLight(x,.977,z,1.85,3.09,4,6);
    courtLight(x,wide ? 6.48 : 5.51,z,wide ? 3.15 : 1.91,wide ? 1.84 : 2.81,wide ? 10 : 6,5);
    courtLight(x,10.16,z,1.63,3.79,6,8);
    courtLight(x,16.2,z,1.53,1.58,4,4);
    // Visible lintel and ledge at each projecting pier, with a stepped
    // return around the two pale bands below the dark parapet.
    for(const y of [15.67,18.08]){
      box('#7b5141',x,y-.181,z,bay,.151,.202);
      box(PORTLAND,x,y,z,bay,.226,.335);
      box(chalk,x,y+.143,z+.038,bay,.074,.406);
    }
  }
  box('#55443c',-5.25,top-.077,.213,59.27,.211,.529);
  box('#372f2c',0,top+.319,.245,8.013,.16,.591);
  for(const y of [15.67,18.08])box(LIGHT,0,y,.42,7.99,.29,.28);
  courtLight(0,10.17,.331,1.91,3.88,6,8,true);
  courtLight(0,16.2,.331,1.54,1.58,4,4);

  // Full-width arched glazing. The central opening in the stone grid
  // clears both oak leaves. The smaller arch sits under the blue canopy.
  const rise=1.864;
  panel(roomPane('#253649',true),0,.893,.333,5,1.96,lit);
  disc(roomPane('#253649',true),0,rise,.333,2.5,false,lit);
  courtArch(0,rise,.378,2.537,.487,25);
  arch('#cabeb0',0,rise,.413,2.419,.125,24);
  for(let j=-6;j<=6;j++){
    const x=.356*j, end=rise+Math.sqrt(2.475**2-x*x);
    const start=Math.abs(x)<1.011 ? 1.984+Math.sqrt(1.023**2-x*x) : .227;
    box(j%2 ? '#b3a89a' : chalk,x,(start+end)/2,.391,j%2 ? .047 : .109,end-start,.109);
  }
  for(let i=0;i<=8;i++){
    const y=.138+.461*i;
    const span=y<rise ? 2.5 : Math.sqrt(2.48**2-(y-rise)**2);
    const gap=y<2.911 ? 1.051 : 0;
    for(const s of both)box(i%2 ? '#bdb29e' : chalk,s*(gap+span)/2,y,.411,span-gap,i%2 ? .054 : .098,.095);
  }
  for(const s of both){
    plinth(s<0 ? -3.92 : 2.46,s<0 ? -2.46 : 3.92,.309,.773);
    for(let k=0;k<3;k++)box(PORTLAND,s*3.055,.91+k*.48,.381,1.349,.138,.163);
    box(PORTLAND,1.02*s,.98,.52,.136,2.12,.24);
    box('#dfdbcc',3.521*s,1.92,.398,.816,1.637,.198);
    sign(s>0 ? 1 : 2,3.521*s,1.92,.505,.751,1.531);
    // Bronze lanterns with serif hangers on the jambs of the arch.
    const x=s*3.295;
    box('#363534',x,3.12,.481,.142,.329,.251);
    box(IRON,x,3.238,.637,.073,.052,.468);
    box('#ffe0aa',x,2.94,.785,.169,.397,.163,lit);
    for(const y of [2.732,3.146])box(IRON,x,y,.785,.241,.062,.23);
    for(const u of both)box(IRON,x+u*.089,2.94,.868,.023,.434,.021);
  }
  disc(roomPane('#303c48',true),0,2,.489,.969,false,lit);
  arch(chalk,0,2,.531,.953,.143,17);
  for(let j=1;j<8;j++)stroke(OAK,0,2,.957*Math.cos(j*Math.PI/8),
    2+.957*Math.sin(j*Math.PI/8),.561,.043);
  oakLeaves(0,-.051,.482,1.924,2.066);
  obstacle(0,.296,2.511,.318,2.472);
  box(OAK,0,2.016,.602,1.931,.128,.103);
  // A shallow fabric hood projects clear of the handles and threshold.
  const awningColour='#144577';
  const p=[point(-1.612,2.942,1.726),point(1.612,2.942,1.726),
    point(1.612,3.224,.476),point(-1.612,3.224,.476)];
  solid.face('#225483',p);
  solid.face('#142f51',[...p].reverse());
  for(const s of both){
    const x=s*1.612;
    const end=[point(x,2.514,1.726),point(x,2.514,.476),point(x,3.224,.476),point(x,2.942,1.726)];
    solid.face(awningColour,s===1 ? end : end.reverse());
    box(IRON,s*1.536,2.924,1.068,.041,.052,1.282);
  }
  box(awningColour,0,2.73,1.707,3.222,.436,.038);
  sign(4,0,2.73,1.731,3.2,.43);

  // Projecting stone oriel. The clock and narrow lights sit on the face,
  // with open side lights in each return and a small pediment above.
  box('#bfb6a4',0,7.55,.79,2.86,4.31,1.09);
  for(const [y,w,d] of [[5.362,2.79,1.107],[5.489,3.196,1.286],[5.672,3.043,1.218],
    [6.881,2.982,1.194],[9.524,3.014,1.267],[9.711,3.22,1.364],[9.896,3.324,1.466]])
    box(y===5.362 ? '#b4a893' : chalk,0,y,.83,w,.147,d);
  for(let i=-2;i<=2;i++){
    const x=.521*i;
    box('#ae9c80',x,5.157,.652,.168,.418,.742);
    box('#c4b99f',x,5.257,.779,.21,.211,.983);
  }
  for(const s of both){
    box('#b8b1a2',s*1.374,7.56,1.269,.198,3.854,.281);
    box(chalk,s*1.374,7.945,1.394,.138,2.933,.121);
    const wall=(v,y)=>point(s*1.436,y,v);
    const a=[wall(1.201,6.998),wall(.419,6.998),wall(.419,9.342),wall(1.201,9.342)];
    lit.face(roomPane('#506071',true),s===1 ? a : a.reverse());
    box(chalk,s*1.441,8.171,.809,.043,2.349,.054);
    for(let j=0;j<6;j++)box(chalk,s*1.449,7.016+j*.464,.815,.043,.044,.841);
  }
  for(const x of [-.99,-.33,.33,.99])sash(x,6.99,1.35,.47,2.17,2,6,WHITE,true);
  for(let j=-1;j<2;j++)box(chalk,j*.671,8.209,1.384,.117,2.533,.138);
  for(const s of both){
    stroke('#9d937d',0,10.745,1.09*s,9.938,1.351,.173);
    stroke(chalk,0,10.789,1.09*s,9.979,1.365,.093);
    box(chalk,1.452*s,10.053,1.041,.134,.243,.139);
  }
  solid.face('#c8b99d',[point(-1.043,9.935,1.333),point(1.043,9.935,1.333),point(0,10.735,1.333)]);
  disc('#917f63',0,10.234,1.352,.233);
  disc(chalk,0,10.234,1.356,.17);
  box(LIGHT,0,13.502,.692,.05,5.859,.05);
  // Keep the working dial in its original plane, in front of the stone.
  for(const [r,c,z] of [[.523,'#817766',1.342],[.491,'#ccba91',1.352],[.459,'#1a2533',1.362]])
    disc(c,0,6.32,z,r);
  for(let i=0;i<60;i++){
    if(!innerFine && i%5)continue;
    const t=i*Math.PI/30,c=Math.cos(t),s=Math.sin(t);
    const d=i%5 ? .407 : .343;
    stroke('#e1c792',d*c,6.32+d*s,.432*c,6.32+.432*s,1.379,i%5 ? .009 : .033);
  }
  const handStart=trim.p.length/3, handPoint=point;
  stroke('#ffdea2',0,6.32,0,6.61,1.4,.041);
  stroke('#ffdea2',0,6.32,0,6.69,1.41,.028);
  disc('#edce89',0,6.32,1.425,.033);

  function obstacle(x,z,halfWidth,halfDepth,height) {
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b]) => {
      const [u,,v] = point(x+a*halfWidth,0,z+b*halfDepth);
      return at(u,v);
    });
    const g = world.heightAt(...corners[0]);
    world.addCollider(corners,g-0.6,g+height);
  }

  // The flagstone joints run across the walk, independently of the street
  // grid. Extend the same courses to the doors on both sides of the court.
  const paths = new FlatBuilder((x,z) => world.heightAt(x,z),1.5);
  const pave = (x,z,u,v,y,colour,surface=SURF.paving) => {
    paths.surface=surface;
    paths.quad(at(x,z),at(u,z),at(u,v),at(x,v),y,rgb(colour),[x,z,u,z,u,v,x,v]);
  };
  pave(-18.74,-DEPTH,21.26,-23.65,.059,'#b9b7af');
  pave(-18.74,-23.65,-15.91,-38.8,.059,'#b2afa7');
  pave(15.35,-23.65,21.26,-38.8,.059,'#b2afa7');
  pave(-18.74,-38.8,19.8,-54.35,.059,'#bebcb4');
  pave(-3.21,-DEPTH,2.39,-54.35,.104,'#c5c2ba');
  for (const x of [-3.21,2.18]) pave(x,-23.12,x+.21,-38.77,.112,'#979187',SURF.stone);
  for (const z of [-23.1,-38.8]) pave(-3.21,z-.15,2.39,z+.15,.119,'#a55540',SURF.setts);
  // Reuse the mapped lawn corners and their small skew relative to the
  // entrance. Grain in the turf breaks up the alternating mower passes.
  const interp = ([x,z],[u,v],t) => [x+(u-x)*t,z+(v-z)*t];
  paths.surface=SURF.gravel;
  for (const patch of data.areas) {
    if (patch.k!==1) continue;
    const [x,z]=patch.r[0];
    if (x < -104 || x > -66 || z < -213 || z > -192) continue;
    const [a,b,c,d]=ringOf(patch.r[0]);
    // The eastern ring starts on the opposite corner and runs south.
    const [l,r,p,q]=Math.abs(a[0]-b[0])>5 ? [a,b,c,d] : [d,a,b,c];
    for (let j=0;j<10;j++) {
      paths.quad(interp(l,r,j/10),interp(l,r,(j+1)/10),interp(q,p,(j+1)/10),interp(q,p,j/10),
        .082,rgb(j%2 ? '#7da452' : '#759b4b'));
    }
  }

  const detailed=world.quality!=='low';
  const grade=(x,z)=>world.heightAt(...at(x,z))-base+.058;
  // Turned metal collars, waste bins, post bases and lanterns.
  function round(col,y,r,top,rTop,batch=solid,n=detailed ? 12 : 8) {
    const p=(i,h,w)=>point(w*Math.sin(2*Math.PI*i/n),h,w*Math.cos(2*Math.PI*i/n));
    for (let i=0;i<n;i++) {
      const face=[p(i,y,r),p(i+1,y,r),p(i+1,top,rTop)];
      if (rTop) face.push(p(i,top,rTop));
      batch.face(col,face);
    }
  }
  for (const z of [-21.08,-41.06]) for (const side of [-1,1]) {
    const north=z<-30, x=side*(north ? 2.30 : 2.16);
    const g=grade(x,z);
    frame(x,z,0,g);
    obstacle(0,0,.097,.097,3.45);
    round(IRON,0,.145,.13,.14);
    round('#323738',.13,.114,.78,.102);
    round(IRON,.78,.125,.87,.056);
    round('#303637',.87,.056,2.87,.046);
    round(IRON,2.82,.06,2.94,.18);
    if (north) {
      round('#e0cc9d',2.94,.14,3.39,.236,lit,6);
      for (let i=0;i<6;i++) {
        frame(x,z,i*Math.PI/3,g);
        strut(IRON,0,2.93,.14,3.40,.236,.024);
      }
      frame(x,z,0,g);
      round(IRON,3.39,.298,3.59,.064,solid,6);
      round(IRON,3.59,.064,3.78,.003);
    } else {
      round('#e6dabc',2.94,.167,3.29,.215,lit);
      round(IRON,3.29,.215,3.31,.461);
      round(IRON,3.31,.461,3.34,.461);
      round('#444e4d',3.34,.461,3.455,.121);
      round(IRON,3.455,.121,3.47,0);
    }
    for (const y of [1.03,2.32]) box(IRON,side*.38,y,0,.83,.04,.047);
    sign(north ? 2 : 3,side*.42,1.67,.032,.65,1.27);
    frame(x,z,Math.PI,g);
    sign(north ? 3 : 2,-side*.42,1.67,.032,.65,1.27);
  }

  // Low curving beds between the fanlight arch and the two cycle stores.
  const shrubs=[];
  function foliage(x,z,y,r,colour) {
    const [u,v]=at(x,z);
    shrubs.push([u,world.heightAt(u,v)+y,v,r,colour]);
  }
  for (const side of [-1,1]) {
    const edge=i=>[side*(3.2+12.28*i/12),-12.8-1.56*Math.sin(Math.PI*i/12)**.4];
    for (let i=0;i<12;i++) {
      const [x,z]=edge(i), [u,v]=edge(i+1);
      paths.quad(at(x,-11),at(u,-11),at(u,v),at(x,z),.088,rgb('#524631'));
      const l=Math.hypot(u-x,v-z), cx=(x+u)/2, cz=(z+v)/2;
      frame(cx,cz,Math.atan2(z-v,u-x),grade(cx,cz));
      box('#aca492',0,.065,0,l-.009,.17,.127);
      if (detailed) box('#cdc6b5',0,.15,0,l-.009,.031,.135,trim);
      foliage(cx,cz+.55,.73,.75+.09*Math.sin(i*5),'#465e2d');
      foliage(cx,-11.86,.94,.93+.12*Math.cos(i*3),'#324e2e');
      if (detailed) for (let j=0;j<3;j++) {
        const a=.36*Math.cos(i*9+j), h=.97+.28*Math.sin(i*2+j);
        const bud=point(a,h,-.17+.1*Math.sin(i+j));
        trim.face('#c46c82',[bud,[bud[0]-.055,bud[1]+.04,bud[2]],[bud[0]+.01,bud[1]+.102,bud[2]]]);
      }
    }
    frame(side*9.3,-12.42);
    obstacle(0,0,6.05,1.22,1.12);
    // The public notice cases face into the court beside the inner arch.
    frame(side*2.72,-11.88,Math.PI+side*.29,grade(side*2.72,-11.88));
    obstacle(0,0,.51,.095,1.95);
    for (const u of [-.455,.455]) box(IRON,u,.96,0,.053,1.93,.076);
    box('#757b76',0,1.47,0,1.08,.95,.102);
    panel(WHITE,0,1.47,.054,1.024,.89);
    for (let i=0;i<3;i++) {
      const x=(i-1)*.317;
      panel(['#345a75','#893f4c','#b29d60'][i],x,1.79,.059,.283,.106,trim);
      for (let j=0;j<6;j++) panel('#88837d',x,1.66-.072*j,.059,j%3===2 ? .15 : .237,.017,trim);
    }
    frame(side*2.81,-13.72,0,grade(side*2.81,-13.72));
    obstacle(0,0,.245,.245,1.01);
    round('#252926',0,.284,.76,.298);
    round('#a38b52',.76,.302,.787,.302);
    round('#101616',.787,.238,.966,.238);
    round(IRON,.966,.33,1.014,.312);
    round('#3a4141',1.014,.312,1.089,0);
  }
  const covers=new Faces();
  // A rectangular strut in a plane normal to the long roof beams.
  function strut(col,x,y,z,h,v,w) {
    const angle=Math.atan2(h-y,v-z), a=Math.cos(angle)*w/2, b=-Math.sin(angle)*w/2;
    const strip=s=>[point(x+s*w/2,y-a,z-b),point(x+s*w/2,y+a,z+b),
      point(x+s*w/2,h+a,v+b),point(x+s*w/2,h-a,v-b)];
    const l=strip(-1), r=strip(1);
    trim.face(col,[...l].reverse());
    trim.face(col,r);
    for (const i of [1,3]) {
      const j=(i+1)%4;
      trim.face(col,[l[i],l[j],r[j],r[i]]);
    }
  }
  function cycle(col) {
    obstacle(0,0,.87,.16,1.02);
    function bar(a,b,c,d,paint=col,w=.045) {
      stroke(paint,a,b,c,d,.016,w);
      stroke(paint,c,d,a,b,-.016,w);
    }
    const count=detailed ? 16 : 12;
    for (const axle of [-.54,.54]) {
      // A continuous tread remains visible when looking straight down
      // the two rows. The radial spokes share the plane of each hub.
      const rim=(i,r=.351)=>[axle+r*Math.cos(2*Math.PI*i/count),.35+r*Math.sin(2*Math.PI*i/count)];
      for (let j=0;j<count;j++) {
        const a=rim(j), b=rim(j+1), c=rim(j+1,.31), d=rim(j,.31);
        trim.face(IRON,[a,b,c,d].map(p=>point(...p,.019)));
        trim.face(IRON,[d,c,b,a].map(p=>point(...p,-.019)));
        trim.face('#333435',[point(...a,-.019),point(...b,-.019),point(...b,.019),point(...a,.019)]);
        if (j<count/2 && (detailed || j%2===0)) bar(...a,...rim(j+count/2),'#919791',.009);
      }
    }
    bar(-.54,.35,-.18,.81); bar(-.54,.35,0,.31);
    bar(-.18,.81,0,.31); bar(0,.31,.35,.79);
    bar(-.18,.81,.35,.79); bar(.54,.35,.29,1.05);
    box(IRON,.29,1.05,0,.052,.055,.47);
    box(IRON,-.18,.85,0,.24,.07,.15);
    if (detailed) {
      bar(-.06,.22,.06,.4,'#505650');
      for (const s of [-1,1]) box(IRON,.247,1.05,s*.238,.14,.058,.052,trim);
      box('#858f8e',-.06,.22,0,.065,.034,.28,trim);
      box('#bf513d',-.37,.695,0,.071,.056,.068,trim);
    }
  }
  const cycleX=8.65,cycleZ=-18.86,span=5.65;
  const unionCos=Math.cos(.0966),unionSin=Math.sin(.0966);
  world.beitShelterContains=(x,y,z)=>{
    const v=(x-OX)*S+(z-OZ)*C-cycleZ;
    if (Math.abs(v)<1.98) {
      const u=(x-OX)*C-(z-OZ)*S;
      return Math.abs(Math.abs(u)-cycleX)<span &&
        y < base+grade(Math.sign(u)*cycleX,cycleZ)+2.51-.42*(v/1.98)**2;
    }
    const d=(x-ux)*unionSin+(z-uz)*unionCos;
    if (d<.42 || d>4.01) return false;
    const w=Math.abs((x-ux)*unionCos-(z-uz)*unionSin);
    if (w<=1.612) return d>=.476 && d<=1.726 && y<base+h+3.224-.282*(d-.476)/1.25;
    return w>=4.99 && w<=17.47 && y<base+h+3.28-.27*(d-.42)/3.59;
  };
  for (const side of [-1,1]) {
    const x=side*cycleX,z=cycleZ;
    frame(x,z,0,grade(x,z));
    const steel='#265447';
    // Shallow barrel vaults over back-to-back rows. The Y brackets
    // support every third rib, keeping the outer aisles clear of posts.
    const arc=i=>[2.09+.42*(1-((i-4)/4)**2),.495*(i-4)];
    const p=(u,i)=>point(u,...arc(i));
    for (let j=0;j<8;j++) {
      covers.face('#b8cdcf',[p(-span,j),p(-span,j+1),p(span,j+1),p(span,j)]);
      for (let i=-3;i<=3;i++) {
        if (i%3 && !detailed) continue;
        strut(steel,1.87*i,...arc(j),...arc(j+1),i%3 ? .04 : .079);
      }
    }
    for (const i of [0,4,8]) {
      const [y,v]=arc(i);
      box(steel,0,y-.03,v,span*2,.088,.072);
    }
    for (const u of [-5.59,0,5.59]) {
      box(steel,u,.895,0,.112,1.87,.113);
      obstacle(u,0,.08,.08,2.4);
      for (const s of [-1,1]) strut(steel,u,1.39,0,2.26,s*1.42,.1);
    }
    for (const s of [-1,1]) {
      const colour=['#35383f','#465d75','#90392b','#47756a','#868781'];
      for (let i=0;i<8;i++) {
        const u=x-4.98+i*1.4, v=z+s*.961;
        frame(u,v,0,grade(u,v));
        for (const k of [-.33,.33]) box('#7c8684',0,.39,k,.048,.78,.048,trim);
        box('#939c98',0,.78,0,.048,.05,.712,trim);
        obstacle(0,0,.035,.36,.84);
        if ((i+side+s)%3===0 || (!detailed && i%2)) continue;
        frame(u+.21,v,-s*Math.PI/2+.137*Math.sin(i*4),grade(u,v));
        cycle(colour[(i+side+s+5)%5]);
      }
    }

    // Projecting, lean-to shelters over the Union terrace. The gutter
    // and ridge carry the rainwater posts clear of the entry paths.
    union();
    const inner=side*4.99, outer=side*17.47;
    covers.face('#d9d8c7',[point(inner,3.28,.42),point(outer,3.28,.42),
      point(outer,3.01,4.01),point(inner,3.01,4.01)]);
    for (const [y,v] of [[3.26,.42],[2.98,4.01]]) box('#73766b',side*11.23,y,v,12.48,.11,.128);
    for (let i=0;i<=8;i++) {
      const u=side*(5.13+1.525*i);
      strut('#767d75',u,3.26,.42,2.98,4.01,i%4 ? .059 : .104);
      if (i%4) continue;
      box('#626b65',u,1.43,3.87,.092,3.24,.092);
      obstacle(u,3.87,.055,.055,3.11);
      strut('#646f68',u,2.39,3.87,2.99,3.12,.07);
    }
    // Fill out the outdoor seating between the four mapped tables.
    // Leave a through path immediately in front of the bar doors.
    for (const [xx,v] of [[5.41,-42.5],[5.48,-47.35],[12.45,-42],[12.48,-47.65],
      [15.72,-45.1],[8.02,-51.74],[11.2,-51.74]]) {
      const u=side*xx;
      frame(u,v,.058*Math.cos(u+v),grade(u,v));
      obstacle(0,0,.94,.769,.84);
      for (let j=-2;j<=2;j++) box(j%2 ? '#98734f' : '#a57f58',0,.772,j*.152,1.86,.052,.142);
      for (const k of [-1,1]) {
        box('#896342',0,.456,k*.63,1.86,.059,.286);
        box('#634832',k*.686,.389,0,.06,.091,1.5);
        for (const s of [-1,1]) strut('#7b573c',k*.686,.016,s*.57,.748,s*.192,.091);
      }
    }
    for (const v of [-44.43,-49.55]) {
      const u=side*3.59;
      frame(u,v,0,grade(u,v));
      obstacle(0,0,.59,.59,.794);
      box('#857965',0,.38,0,1.09,.721,1.09);
      for (let i=0;i<5;i++) box('#dfddd2',0,.109+i*.134,0,1.16,.118,1.16);
      box('#544634',0,.71,0,1.07,.05,1.07);
      box('#736048',0,1.59,0,.102,1.97,.102);
      for (const s of [-1,1]) strut('#60503f',0,1.58,0,2.41,s*.36,.054);
      foliage(u,v,1,.582,'#517638');
      foliage(u,v,2.79,.99,'#4b6d36');
      foliage(u-.417,v+.127,2.521,.73,'#3e592c');
      foliage(u+.288,v-.239,3.21,.738,'#648440');
    }
  }
  covers.addTo(group,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,opacity:.62,
    transparent:true,depthWrite:false,shininess:28}),'Beit shelter glazing',false);
  // The shared foliage atlas uses a browser canvas.
  if (typeof document!=='undefined') world.addShrubs(shrubs);
  paths.surface=SURF.paving;
  paths.ribbon([at(0,0),at(0,-DEPTH)],3.42,.075,rgb('#9d988e'),false);
  const pathMesh=paths.mesh(world.drapeMat,-79);
  pathMesh.name='Beit lawns and path';
  pathMesh.frustumCulled=true;
  world.group.add(pathMesh);
  const glass = new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffcd89',emissiveIntensity:0.015});
  sashGlass(glass, world.quality==='low');
  world.nightHooks.push(n => { glass.emissiveIntensity = 0.015+0.59*n; });
  // Positions are local to the hall. Shade the passage independently of
  // the exposed street elevation. Open ends admit more daylight.
  const stone=new THREE.MeshLambertMaterial({vertexColors:true});
  stone.customProgramCacheKey=()=> 'beit-vault-stone-v1';
  stone.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vHall;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vHall=position;');
    shader.fragmentShader='varying vec3 vHall;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(abs(vHall.x)<1.78 && vHall.z<-.01 && vHall.z>-10.53){
        float h=vHall.y, z=vHall.z;
        float depth=smoothstep(0.,3.6,min(-z,10.53+z));
        float grain=sin(dot(vHall,vec3(53.8,81.6,29.2)))*sin(z*24.+sin(32.*h));
        float ceiling=1.-smoothstep(.015,.46,abs(1.72-abs(vHall.x)));
        float cornerY=smoothstep(3.2,3.52,h);
        float grime=(1.-smoothstep(.16,.83+.073*grain,h))*(.24+.049*sin(z*8.));
        float corner=exp(-5.*abs(h-3.18))*smoothstep(.82,1.55,abs(vHall.x));
        diffuseColor.rgb*=1.-.196*depth-grime-.19*corner+.019*grain-.14*ceiling*cornerY;
      }
      if(vHall.z>=-.01 && vHall.y<6.8 && diffuseColor.r>.3){
        float u=vHall.x, h=vHall.y;
        float streak=.5+.21*sin(u*23.+.3*h)+.18*sin(u*4.2)+.11*sin(u*11.-.8*h);
        float key=abs(mod(u+4.2,8.4)-4.2);
        float runoff=exp(-.84*key*key)*smoothstep(4.8,6.75,h);
        float baseDamp=1.-smoothstep(.1,.94+.28*streak,h);
        float joints=1.-smoothstep(0.,.065,abs(fract((h+.49)/.458)-.5));
        diffuseColor.rgb*=1.-(.11+.34*streak)*runoff-(.34+.23*streak)*baseDamp-.068*joints-.049*streak;
      }`);
  };
  solid.addTo(group,stone,'Stonework, vault and shelters');
  bricks.addTo(group,brickMaterial(),'Brick elevations');
  const details = trim.addTo(group,stone,'Leaded lights and ironwork',false);
  // Update eight vertices only when the selected London minute changes.
  let lastMinute;
  world.beitClock = minutes => {
    if (minutes === lastMinute) return;
    lastMinute = minutes;
    const pos = details.geometry.attributes.position;
    for (let k=0;k<2;k++) {
      const a = minutes*2*Math.PI/(k ? 60 : 720);
      const c = Math.cos(a), s = Math.sin(a);
      for (let j=0;j<4;j++) {
        const l = j===1 || j===2 ? (k ? 0.36 : 0.28) : 0;
        const d = (j<2 ? 1 : -1)*(k ? 0.015 : 0.022);
        pos.setXYZ(handStart+4*k+j,...handPoint(l*s+d*c,6.32+l*c-d*s,1.4+0.01*k));
      }
    }
    pos.clearUpdateRanges();
    pos.addUpdateRange(handStart*3,24);
    pos.needsUpdate = true;
  };
  world.beitClock(610);
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 1536; canvas.height = 384;
    const ctx = canvas.getContext('2d');
    const copy = [['Imperial College','London','Beit Quadrangle'],['Imperial','College','Union'],
      ['Five','Six','Eight'],['Beit','Quad','Union']];
    for (let i=0;i<4;i++) {
      const x = i*256;
      ctx.fillStyle = ['#faf9f2','#064a6b','#8e354e','#0c756f'][i];
      ctx.fillRect(x,0,256,384);
      ctx.fillStyle = i ? '#ffffff' : '#14253b';
      ctx.font = i ? 'bold 52px Arial' : 'bold 25px Arial';
      copy[i].forEach((line,j) => ctx.fillText(line,x+18,61+(i ? j*53 : [0,31,159][j]),218));
      ctx.fillRect(x+18,305,175,8);
      if (i) {
        ctx.font = 'bold 17px Arial';
        ctx.fillText('IMPERIAL COLLEGE UNION',x+18,354,214);
      }
    }
    // Reserve the last two columns for the wide fascia over the Union doors.
    ctx.fillStyle = '#064678';
    ctx.fillRect(1024,0,512,384);
    ctx.translate(1280,192);
    ctx.scale(1,5.58);
    ctx.fillStyle = '#fefefe';
    ctx.font = 'bold 41px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('imperial college union',0,0,462);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    signs.addTo(group,new THREE.MeshLambertMaterial({map}),'Beit entrance plaques and Union banners',false);
  }
  lit.addTo(group,glass,'Occupied rooms',false);
  return group;
}

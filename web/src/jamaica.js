// 1–2 Prince Consort Road. The building outline includes the much lower
// conservatory. Local +Z faces the street and +X runs to Exhibition Road.
import * as THREE from 'three';
import { BOX, CYL, mergeParts, part, rgb } from './geom.js';
import { masonryMaterial } from './queenstower.js';
import { roomPane, sashGlass } from './glazing.js';

const angle=.13, X=143.4, Z=-198.58;
const red='#994434', dark='#733225', clay='#ad553e', tile='#753e33';
const white='#faf7eb', stone='#e0dace', black='#262828', lead='#4d5357';
const frontage=data=>data.buildings.find(b=>b.r[0][0]===122.9&&b.r[0][1]===-195.9);

export function prepareJamaica(data) {
  const b=frontage(data);
  if (b) b.walkwayShell=[];
}

// An inclined pole and loose folds. Subdivide along the diagonal seams so
// the saltire stays continuous even when seen from below or from the east.
function ensign() {
  const positions=[], colors=[];
  const green='#00a853', yellow='#ffce32', ink='#101717';
  function vertex(u,v,color) {
    positions.push(.35-.26*v+2.48*u,10.92-1.21*v-.34*u+.09*Math.sin(8*u),
      3.48-.75*v+.25*u+.15*Math.sin(11*u+v)*u);
    colors.push(...rgb(color));
  }
  const cuts=[0,.045,.11,.18,.25,.32,.39,.455,.5,.545,.61,.68,.75,.82,.89,.955,1];
  function seams(x) {
    const d=Math.min(x,1-x), a=Math.max(0,d-.091), b=Math.min(.5,d+.091);
    return [0,a,b,1-b,1-a,1];
  }
  for(let i=1;i<cuts.length;i++) {
    const l=cuts[i-1], r=cuts[i], a=seams(l), b=seams(r);
    [green,yellow,ink,yellow,green].forEach((col,j)=>{
      if(a[j]!==a[j+1]){vertex(l,a[j],col);vertex(l,a[j+1],col);vertex(r,b[j],col);}
      if(b[j]!==b[j+1]){vertex(l,a[j+1],col);vertex(r,b[j+1],col);vertex(r,b[j],col);}
    });
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
}

export function buildJamaica(world,data) {
  const group=new THREE.Group();
  if (!frontage(data)) return group;
  group.name='Jamaican High Commission · Prince Consort Road';
  const c=Math.cos(angle),s=Math.sin(angle), at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
  const base=world.heightAt(...at(0,2))+.13, low=world.quality==='low';
  group.position.set(X,base,Z);
  group.rotation.y=angle;
  const walls=[],glass=[],trim=[],detail=[];
  const t=new THREE.Object3D();
  const brick=(col,x,y,z,sx,sy,sz)=>walls.push(part(BOX,col,{x,y,z,sx,sy,sz}));
  function bar(color,x,y,z,w,h,d,ry=0,rz=0,rx=0) {
    t.rotation.set(rx,ry,rz,'YXZ'); t.position.set(x,y,z); t.scale.set(w,h,d); t.updateMatrix();
    trim.push([color,t.matrix.clone()]);
  }
  function block(u,v,w,d,h) {
    world.addCollider([at(u-w/2,v-d/2),at(u+w/2,v-d/2),at(u+w/2,v+d/2),at(u-w/2,v+d/2)],base-.8,base+h);
  }
  function polygon(batch,col,points,z,depth) {
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    batch.push(part(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),col,{z}));
  }
  function arc(x,y,z,r,rise,thickness,depth,col) {
    const pts=[];
    for(let j=-10;j<=10;j++) pts.push([x+r*j/10,y+rise*(1-(j/10)**2)]);
    for(let j=10;j>=-10;j--) pts.push([x+(r+thickness)*j/10,y+(rise+thickness)*(1-(j/10)**2)]);
    polygon(detail,col,pts,z,depth);
  }
  const tints=['#354658','#485963','#41505b','#2e3f4d','#505968'];
  let pane=0;
  // Use the same deep sill, meeting rail and small panes on the canted bay.
  function sash(x,y,z,w,h,a=0,arch=false) {
    const ca=Math.cos(a),sa=Math.sin(a);
    const strip=(col,u,v,d,width,height,depth)=>
      bar(col,x+ca*u+sa*d,y+v,z-sa*u+ca*d,width,height,depth,a);
    strip('#452b23',0,0,.022,w+.22,h+.18,.07);
    const col=roomPane(tints[(pane*3)%tints.length],pane%3!==2);
    pane++;
    glass.push(part(BOX,col,{x:x+sa*.073,y,z:z+ca*.073,sx:w,sy:h,sz:.04,ry:a}));
    for(const sign of [-1,1]) {
      strip(white,w*.5*sign,0,.135,.09,h+.11,.09);
      strip(white,0,h*.5*sign,.135,w,.09,.09);
      strip(white,w*sign/6,0,.12,.029,h,.04);
      if(h>1.35)strip(white,0,h*sign/4,.12,w,.034,.04);
      strip(dark,(w*.5+.147)*sign,0,.062,.115,h+.19,.18);
    }
    strip(white,0,0,.147,w,.075,.085);
    strip(stone,0,-h*.5-.1,.13,w+.45,.14,.37);
    if(arch) arc(x,y+h*.5+.07,z+.01,w/2+.07,.18,.2,.21,clay);
    else strip(clay,0,h*.5+.17,.1,w+.43,.2,.21);
    if(y===12.46) {
      for(const sign of [-1,1]){
        const d=(w+.39)/4;
        bar(dark,x+ca*sign*d+sa*.16,y+h*.5+.35,z-sa*sign*d+ca*.16,
          d*1.78,.124,.21,a,-sign*.27);
      }
    }
  }

  // The paired houses share one steep ridge behind the two street gables.
  brick(red,0,6.93,-5.73,21.86,15.38,11.46);
  brick(dark,6.29,6.93,-12.11,9.3,15.37,1.39);
  const pitch=new THREE.Shape([[-12.8,14.53],[-7.68,18.96],[0,14.53]].map(p=>new THREE.Vector2(...p)));
  walls.push(part(new THREE.ExtrudeGeometry(pitch,{depth:21.85,bevelEnabled:false}),tile,{x:10.925,ry:-Math.PI/2}));
  bar(lead,0,19,-7.68,22,.17,.2);
  for(const side of [-1,1]) {
    const u=side*7.26;
    brick(red,u,6.86,.3,7.34,15.2,.62);
    block(u,.31,7.34,.62,14.6);
    for(const [y,h,d,color] of [[1.63,.3,.24,dark],[1.85,.14,.34,clay],[6.57,.25,.26,dark],[6.81,.13,.33,clay],
      [10.76,.14,.18,clay],[14.1,.13,.18,dark],[14.41,.26,.37,clay]]) bar(color,u,y,.6,7.39,h,d);
    for(const dx of [-1.43,1.43]) {
      sash(u+dx,.73,.61,1.48,1.18,0,true);
      sash(u+dx,8.64,.61,1.83,2.89);
      sash(u+dx,12.46,.61,1.66,2.34);
    }
    sash(u,4.03,.61,2.15,3.27,0,true);
    // Cut-brick relief panels on either side of the tall ground-floor sash.
    for(const dx of [-2.29,2.29]) {
      const x=u+dx;
      bar(dark,x,4.09,.636,1.12,3.38,.105);
      for(const sign of [-1,1]) {
        bar(clay,x+.61*sign,4.09,.709,.15,3.48,.18);
        bar(clay,x,4.09+1.64*sign,.71,1.22,.15,.18);
      }
      for(const y of [3.12,4.09,5.06]) {
        bar(red,x,y,.72,.68,.68,.12,0,Math.PI/4);
        detail.push(part(CYL(.23,.17,.11,8),clay,{x,y,z:.82,rx:Math.PI/2}));
      }
    }
    const gable=[[u-3.67,14.51],[u+3.67,14.51],[u+.56,18.2],[u-.56,18.2]];
    polygon(walls,red,gable,-7.7,8.3);
    sash(u,15.94,.6,1.38,1.77,0,true);
    for(const sign of [-1,1]) {
      const slope=-sign*Math.atan2(3.69,3.11);
      bar(dark,u+sign*2.115,16.39,-3.55,4.92,.17,8.58,0,slope);
      bar(clay,u+sign*2.115,16.41,.72,4.96,.19,.3,0,slope);
      bar(red,u+sign*.78,18.09,.58,.33,.54,.61);
      bar(clay,u+sign*.78,18.41,.6,.55,.15,.7);
    }
    bar(dark,u,18.24,-3.55,1.22,.14,8.49);
    // Stacks stand on the inner shoulders of the gables.
    const x=side*4.8;
    brick(red,x,18.27,-5.32,1.22,6.42,2.05);
    for(const y of [18.14,20.96,21.42])bar(clay,x,y,-5.32,1.48,.23,2.31);
    for(const dz of [-.69,0,.69]) {
      detail.push(part(CYL(.195,.23,.75,9),clay,{x,y:21.88,z:-5.32+dz}));
      detail.push(part(CYL(.212,.212,.09,9),dark,{x,y:22.22,z:-5.32+dz}));
    }
    sash(side*1.78,8.64,0,2.07,2.89);
    sash(side*1.78,12.46,0,1.88,2.34);
    brick(red,side*1.78,15.37,-1.81,1.94,2.48,2.97);
    sash(side*1.78,15.62,-.325,1.28,1.47);
    bar(lead,side*1.78,16.68,-1.81,2.22,.19,3.24);
  }
  bar(clay,0,14.39,.04,7.3,.29,.31);
  // Sunbursts alternating with fluted brackets under the cornice.
  for(const x of [-7.26,0,7.26]){
    const z=x ? .61 : 0;
    bar(dark,x,10.57,z+.05,7.24,.32,.15);
    bar(clay,x,10.83,z+.14,7.31,.12,.25);
    for(let i=-6;i<=6;i++){
      const u=x+i*.55;
      if(i%2) {
        detail.push(part(CYL(.135,.16,.11,10),clay,{x:u,y:10.56,z:z+.146,rx:Math.PI/2}));
      } else {
        for(const d of [-.084,0,.084])bar(clay,u+d,10.57,z+.155,.048,.31,.125);
      }
    }
  }

  // The left opening contains the front door, the right a glazed sash.
  // The soffits are cut back to the actual depth of the entrance loggia.
  for(const x of [-1.78,1.78]) {
    const soffit=[[x-1.78,6.58],[x+1.78,6.58],[x+1.78,5.02]];
    for(let j=12;j>=-12;j--) soffit.push([x+1.43*j/12,5.02+1.01*(1-(j/12)**2)]);
    soffit.push([x-1.78,5.02]);
    polygon(walls,red,soffit,.01,.88);
    arc(x,5.02,.86,1.43,1.01,.24,.15,clay);
    arc(x,5.02,.88,1.7,1.28,.065,.16,dark);
    bar(dark,x,3.59,.012,3.18,4.99,.022);
  }
  for(const x of [-3.4,0,3.4]) {
    brick(red,x,2.24,.45,.73,5.6,.88);
    for(const y of [1.89,4.81,5])bar(clay,x,y,.48,.83,.12,1.05);
  }
  sash(1.78,3.81,.024,1.82,3.1);
  bar('#36221e',-1.78,3.05,.109,1.84,2.76,.16);
  for(const x of [-2.17,-1.39])for(const y of [2.46,3.66]) {
    bar('#5b392b',x,y,.204,.69,1.05,.074);
    bar('#37231e',x,y,.25,.52,.88,.048);
  }
  bar('#ba9249',-1.42,3.06,.281,.41,.085,.05);
  bar('#c3a05e',-.53,3,.085,.46,.59,.15);
  sash(-1.78,4.97,.026,1.76,.7);
  bar(stone,0,6.58,.6,7.33,.25,1.31);
  function balustrade(x,y,z,width,drop=0) {
    const count=Math.round(width/.29), tilt=-Math.atan2(drop,width);
    for(const h of [.095,.94])bar(stone,x,y+h,z,Math.hypot(width,drop)+.15,.16,.31,0,tilt);
    for(let i=0;i<=count;i++) {
      const u=i/count-.5, bx=x+u*width, by=y-u*drop;
      if(i===0||i===count||(!drop&&i===count/2)) {
        bar(stone,bx,by+.52,z,.33,1.01,.34);
        bar(white,bx,by+1.07,z,.41,.12,.43);
      } else {
        detail.push(part(CYL(.117,.061,.34,6),stone,{x:bx,y:by+.32,z}));
        detail.push(part(CYL(.067,.117,.42,6),white,{x:bx,y:by+.69,z}));
      }
    }
  }
  balustrade(0,6.69,1.11,6.82);
  // Rake a painted timber pole out over the path.
  const a=new THREE.Vector3(-.53,6.82,.94), b=new THREE.Vector3(.38,11.07,3.57);
  const delta=b.clone().sub(a);
  const pole=CYL(.038,.059,delta.length(),8);
  pole.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));
  const mid=a.lerp(b,.5);
  detail.push(part(pole,white,{x:mid.x,y:mid.y,z:mid.z}));
  detail.push(part(new THREE.IcosahedronGeometry(.095,1),'#d2a24f',{x:b.x,y:b.y,z:b.z}));
  group.add(ensign());

  // The staircase is parallel to the pavement and ascends from the east.
  function step(u,v,w,d,y) {
    bar('#b2aba0',u,(y-.72)*.5,v,w,y+.71,d);
    bar(stone,u,y-.068,v,w,.137,d+.04);
    const [x,z]=at(u,v);
    world.addPlatform({x,z,a:-angle,hu:w/2+.001,hv:d/2,y:base+y});
  }
  step(-1.99,1.23,2.36,2.46,1.71);
  for(let j=0;j<9;j++)step(2.08-.34*j,1.62,.34,1.68,.19*(j+1));
  balustrade(.72,.855,2.34,3.06,1.71);
  balustrade(-1.99,1.71,2.34,2.36);
  block(-.46,2.34,5.52,.26,2.77);
  block(-3.28,1.23,.25,2.4,2.6);
  block(0,.51,.75,1.01,5.13);

  // The sloping outer string covers the ends of the treads.
  polygon(walls,dark,[[-3.17,-.44],[2.28,-.44],[2.28,.1],[-.81,1.7],[-3.17,1.7]],2.45,.08);
  bar(stone,.72,.844,2.54,3.58,.166,.151,0,-Math.atan2(1.71,3.06));
  bar(stone,-1.99,1.694,2.54,2.42,.166,.151);
  for(const x of [-2.72,-2.02,-1.32]){
    bar(red,x,.89,2.55,.52,1.02,.086);
    bar(dark,x,.89,2.601,.364,.83,.036);
  }
  // Exhibition Road. Three facets carry the sashes around a projecting bay.
  const east=Math.PI/2;
  for(const v of [-1.86,-10.38]) {
    for(const [y,h] of [[.75,1.24],[4.04,3.28],[8.64,2.89],[12.46,2.34]])
      sash(10.93,y,v,1.94,h,east);
  }
  const center=-6.11;
  for(const y of [1.8,6.74,10.78,14.38])bar(clay,10.96,y,center,13.45,.24,.27,east);
  for(const [x,v,width,r] of [[12.04,center,2.06,east],[11.47,center-1.69,1.77,east+.68],[11.47,center+1.69,1.77,east-.68]]) {
    walls.push(part(BOX,red,{x:x-.41*Math.sin(r),y:6.99,z:v-.41*Math.cos(r),sx:width,sy:15.08,sz:.82,ry:r}));
    for(const [y,h] of [[.72,1.18],[4.04,3.2],[8.64,2.89],[12.46,2.34]])sash(x,y,v,width-.46,h,r);
    for(const y of [1.8,6.74,10.78,14.38])bar(clay,x,y,v,width+.12,.24,.28,r);
  }
  brick(red,11.07,6.99,center,1.19,14.91,3.18);
  bar(lead,11.37,14.58,center,1.78,.15,4.83);
  for(const side of [-1,1]){
    brick(red,11.91,7,center+side*1.05,.31,14.95,.22);
    brick(dark,10.99,7,center+side*2.36,.21,14.93,.22);
  }
  block(11.45,center,1.32,4.28,14.58);
  sash(10.93,16.04,-7.24,1.32,1.67,east);

  // Return the upper window rows on the west wall above the extension.
  for(const z of [-1.83,-5.14,-8.45]){
    sash(-10.93,8.64,z,1.89,2.89,-east);
    sash(-10.93,12.46,z,1.77,2.34,-east);
  }
  for(const y of [6.74,10.78,14.38])bar(clay,-10.96,y,-5.4,11.96,.24,.27,-east);
  // The west extension stands on a low podium under a pitched glass roof.
  brick(red,-15.78,.66,-4.24,9.7,2.72,8.47);
  bar(stone,-15.78,2.05,-4.24,9.84,.19,8.59);
  glass.push(part(BOX,'#637785',{x:-15.78,y:3.33,z:-4.24,sx:9.56,sy:2.48,sz:8.33}));
  bar(white,-15.78,4.55,-4.24,9.83,.2,8.62);
  for(const sign of [-1,1]) {
    const z=-4.24+sign*2.11;
    glass.push(part(BOX,'#738c99',{x:-15.78,y:5.22,z,sx:9.56,sy:.12,sz:4.47,rx:sign*.297}));
    for(let i=0;i<=12;i++) {
      const x=-20.56+i*9.56/12;
      bar(white,x,3.34,-4.24+sign*4.21,.091,2.41,.12);
      bar(white,x,5.28,z,.092,.12,4.47,0,0,sign*.297);
    }
  }
  for(const y of [2.86,4.01])bar(white,-15.78,y,-.019,9.68,.073,.12);
  for(let i=0;i<=10;i++)bar(white,-20.61,3.36,-8.43+i*.84,.12,2.42,.092);
  bar(white,-15.78,5.93,-4.24,9.8,.15,.22);
  const end=new THREE.Shape([[-8.43,4.55],[-4.24,5.88],[-.05,4.55]].map(p=>new THREE.Vector2(...p)));
  glass.push(part(new THREE.ExtrudeGeometry(end,{depth:.08,bevelEnabled:false}),'#71848d',{x:-20.5,ry:-east}));
  for(let i=-4;i<=4;i++) {
    const h=1.29-.24*Math.abs(i);
    bar(white,-20.63,4.6+h*.5,-4.24+i*.84,.122,h,.064);
  }

  function railing(x,z,len,rot=0) {
    const n=Math.ceil(len/.185);
    for(let i=0;i<=n;i++) {
      const u=len*(i/n-.5), w=i%8===0 ? .075 : .037;
      bar(black,x+Math.cos(rot)*u,.7,z-Math.sin(rot)*u,w,1.23,w,rot);
    }
    bar('#80766b',x,-.15,z,len,.69,.23,rot);
    for(const y of [.25,1.12,1.24])bar(black,x,y,z,len,.048,.059,rot);
    block(x,z,rot ? .18 : len,rot ? len : .18,1.27);
  }
  railing(-11.87,1.6,16.94);
  railing(7.95,1.6,9.65);
  railing(12.77,-5.51,14.28,east);

  const bars=new THREE.InstancedMesh(BOX,new THREE.MeshLambertMaterial(),trim.length);
  trim.forEach(([col,m],i)=>{bars.setMatrixAt(i,m);bars.setColorAt(i,new THREE.Color(col));});
  const masonry=new THREE.Mesh(mergeParts(walls),masonryMaterial(true,'jamaica-brick-v1'));
  const ornament=new THREE.Mesh(mergeParts(detail),world.propMat);
  const panes=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffca83',emissiveIntensity:0}),low);
  world.nightHooks.push(n=>panes.emissiveIntensity=.43*n);
  for(const mesh of [masonry,bars,ornament]){mesh.receiveShadow=true;mesh.castShadow=!low;}
  group.add(masonry,bars,ornament,new THREE.Mesh(mergeParts(glass),panes));
  return group;
}

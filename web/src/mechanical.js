// City & Guilds laboratories at the junction of Imperial College Road and
// Exhibition Road. Leave the roof, tall wings, footprint and colliders intact.
import * as THREE from 'three';
import { BOX, part, mergeParts } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';
import { masonryMaterial } from './queenstower.js';

const west=[123.5,12.7], corner=[177.5,6], north=[171,-48.7];
const black='#22282a', iron='#343b3f', cream='#dfd9c9', white='#eeeee8', slate='#8b9293';

// Lettering and original diagrams for the low window displays.
function graphics() {
  const c=document.createElement('canvas');
  c.width=2048;
  c.height=1024;
  const g=c.getContext('2d');
  g.textAlign='center';
  g.fillStyle='#2a3335';
  g.font='bold 144px Arial, sans-serif';
  g.fillText('Imperial College London',1024,181);
  g.fillStyle='#123a54';
  g.fillRect(0,256,2048,256);
  g.fillStyle='#ffffff';
  g.fillText('Mechanical Engineering',1024,435);
  for (let i=0;i<4;i++) {
    const x=i*512;
    g.fillStyle=['#005080','#078997','#115992','#108071'][i];
    g.fillRect(x,512,512,512);
    g.fillStyle='#fff';
    g.font='bold 40px Arial, sans-serif';
    g.fillText(['Materials','Flow','Dynamics','Energy'][i],x+256,589);
    g.strokeStyle='#bdebea';
    g.lineWidth=2.5;
    for (let j=-6;j<=6;j++) {
      g.beginPath();
      for (let k=0;k<=60;k++) {
        const t=k/60, u=2*t-1;
        const wave=[Math.sin(4*Math.PI*t+j*.45),1/(1+16*u*u),Math.cos(t*13+j*.24),Math.sin(Math.PI*t)*j/5][i];
        const y=799+j*17+47*wave;
        if (k) g.lineTo(x+35+t*442,y);
        else g.moveTo(x+35,y);
      }
      g.stroke();
    }
    g.fillRect(x+36,975,300+i*24,5);
  }
  const tx=new THREE.CanvasTexture(c);
  tx.colorSpace=THREE.SRGBColorSpace;
  tx.anisotropy=4;
  return new THREE.MeshLambertMaterial({map:tx,alphaTest:.35});
}

export function buildMechanical(world,data) {
  const group=new THREE.Group();
  group.name='City & Guilds · Mechanical Engineering laboratories';
  if (!data.buildings.some(b=>!b.m && data.facades[b.fs]?.name==='City & Guilds Building')) return group;
  const metal=[], ashlar=[], glass=[], points=[], uv=[];
  const low=world.quality==='low';

  function elevation([x,z],[endX,endZ]) {
    const w=Math.hypot(endX-x,endZ-z), c=(endX-x)/w, s=(z-endZ)/w, ry=Math.atan2(s,c);
    const pos=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    function box(col,u,a,b,width,face,depth,parts=metal) {
      const [X,Z]=pos(u,face-depth/2);
      parts.push(part(BOX,col,{x:X,y:(a+b)/2,z:Z,ry,sx:width,sy:b-a,sz:depth}));
    }
    function sign(u,a,b,width,d,l,t,r,f) {
      for (const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
        const [X,Z]=pos(u+(i-.5)*width,d);
        points.push(X,j?b:a,Z);
        uv.push((i?r-2:l+2)/2048,1-(j?t+2:f-2)/1024);
      }
    }
    function casements(left,right,a,b,cols,rows,id,slim=false) {
      const step=(right-left)/cols, h=(b-a)/rows, tint=['#345365','#334957','#405768','#436274'];
      for (let i=0;i<cols;i++) {
        const u=left+step*(i+.5);
        box(roomPane(tint[(id+i*i)%4],(id+Math.floor(i/3))%5===1),u,a,b,step-.015,.087,.028,glass);
        if (!low && (id+i)%5===0) box('#909fa1',u,b-.28,b-.06,step-.065,.104,.015);
      }
      for (let i=0;i<=cols;i++) box(slim?slate:black,left+i*step,a,b,slim?.046:.073,.164,.115);
      for (let i=0;i<=rows;i++) box(iron,(left+right)/2,a+h*i-.038,a+h*i+.038,right-left,.158,.105);
    }
    // A dark shadow gap behind the steelwork masks the old procedural windows.
    box(black,w/2,-1.22,9.76,w,.05,.09);
    box('#292c2e',w/2,-1.22,.81,w,.206,.25);
    box(slate,w/2,9.62,9.76,w,.33,.38);
    return {w,box,sign,casements};
  }

  const {w,box,sign,casements}=elevation(west,corner);
  // Dark west laboratory, followed by four white-framed glazed bays.
  casements(.10,18.6,.81,9.26,23,4,2,true);
  box(iron,9.34,9.26,9.62,18.68,.218,.25);
  box(black,9.34,4.83,5.17,18.68,.187,.21);
  for (let i=0;i<4;i++) {
    const u=18.7+i*4;
    casements(u+.16,u+3.84,.81,9.35,4,6,i+3);
    for (let k=0;k<4;k++) {
      box((k+i)%2?'#abcad1':'#c3d9df',u+.62+k*.92,4.55,5.72,.86,.129,.033);
    }
    box(white,u,.56,9.62,.315,.36,.40);
  }
  box(white,26.70,9.34,9.62,16.26,.32,.36);
  box(white,34.7,.56,9.62,.315,.36,.40);
  sign(20.7,3.67,4.10,3.51,.177,0,256,2048,512);

  // Ashlar corner pavilion with black steel grids and low displays.
  const left=34.86, size=w-left, centre=left+size/2, width=(size-1.1)/3;
  box(cream,centre,.81,1.28,size,.27,.31,ashlar);
  box(cream,centre,7.14,9.62,size,.318,.37,ashlar);
  sign(centre,7.76,8.92,9.85,.332,0,0,2048,256);
  for(let i=0;i<3;i++) {
    const u=left+.55+i*width;
    casements(u,u+width,1.28,7.14,4,4,7+i);
    box(cream,u,1.28,7.14,i===0?1.1:.38,.32,.36,ashlar);
    for (let j=0;j<4;j++) {
      if ((i+j)%3===1) continue;
      const col=(j+i)%4;
      sign(u+(j+.5)*width/4,1.42,2.61,1.04,.111,col*512,512,col*512+512,1024);
    }
  }
  box(cream,w-.245,.81,9.62,1.13,.321,.37,ashlar);
  box(iron,centre,1.21,1.3,size,.353,.41);
  // The long Exhibition Road return meets the main entrance colonnade.
  const east=elevation(corner,north);
  for (const [a,b] of [[.81,1.46],[4.36,5.84],[8.46,9.62]]) {
    east.box(cream,east.w/2,a,b,east.w,.32,.36,ashlar);
    east.box(slate,east.w/2,b-.065,b,east.w,.356,.39);
  }
  for (let j=0;j<2;j++) {
    const a=j?5.84:1.46, b=j?8.46:4.36;
    east.casements(.88,east.w-.82,a,b,44,2,13+j);
    for (const u of [.44,east.w-.41]) east.box(cream,u,a,b,.90,.32,.36,ashlar);
    for (let i=1;i<11;i++) east.box(black,.88+(east.w-1.7)*i/11,a,b,.14,.228,.20);
  }

  const panes=sashGlass(new THREE.MeshLambertMaterial({
    vertexColors:true,emissive:'#ffdaa4',emissiveIntensity:0,
  }),low);
  world.nightHooks.push(n=>{panes.emissiveIntensity=n*.5;});
  for (const [parts,mat,name] of [[metal,world.propMat,'Steelwork'],[ashlar,masonryMaterial(false,'mechanical-stone'),'Corner stonework'],[glass,panes,'Laboratory glazing']]) {
    const mesh=new THREE.Mesh(mergeParts(parts),mat);
    mesh.name=name;
    mesh.receiveShadow=true;
    mesh.castShadow=parts===ashlar;
    group.add(mesh);
  }
  if (typeof document !== 'undefined') {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const signs=new THREE.Mesh(g,graphics());
    signs.name='Imperial lettering and lab displays';
    signs.receiveShadow=true;
    group.add(signs);
  }
  return group;
}

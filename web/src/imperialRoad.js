// Imperial College Road. Local U follows the road east, V points south.
// The paving, kerbs, lines and stencils all follow the terrain together.
import { FlatBuilder, SURF, rgb } from './geom.js';

const angle = .117, c = Math.cos(angle), s = Math.sin(angle);
const point = (u,v) => [c*u+s*v,42.75-s*u+c*v];
const local = (x,z) => [c*x-s*(z-42.75),s*x+c*(z-42.75)];
const white = '#e0dfd4', yellow = '#dfa832';

export function prepareImperialRoad(data) {
  // The old manually added patch ran due east, across the road at an angle.
  const patch = data.areas.find(a => a.c==='#8f7d73' && a.r[0][0]===-55 && a.r[0][1]===39.6);
  if (patch) patch.r[0]=[...point(-67,-8),...point(30,-8),...point(30,8),...point(-67,8)];
  // The two low crowns beside Skempton otherwise reach almost to the
  // pavement. Keep their measured tops but lift the underside above the sign.
  const t=data.trees;
  for(let i=0;i<t.length;i+=4) {
    if(Math.hypot(t[i]-52.6,t[i+1]-28.5)<.25 || Math.hypot(t[i]-48.7,t[i+1]-26.4)<.25) {
      t[i+3]=Math.min(t[i+3],(t[i+2]-4.3)/2);
    }
  }
  const f=data.furniture;
  for (let i=0;i<f.length;i+=4) {
    const [u,v]=local(f[i+1],f[i+2]);
    const type=data.furnitureKinds[f[i]];
    // Keep stems and bins on the pedestrian side of the bays.
    if (type==='lamp' && u>-62 && u<24 && v>-7.8 && v<-1) {
      [f[i+1],f[i+2]]=point(u,-8.55);
    }
    if (type==='bin' && u>111 && u<139 && Math.abs(v)<6) {
      [f[i+1],f[i+2]]=point(u,Math.sign(v)*8.4);
    }
  }
}

// Paint the old-style two-digit bay numbers as strokes. The numbering is
// illustrative. East of Fleming, the road also carries a pair of yellow lines.
function stencil(stroke,u,v,number) {
  const glyphs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const ends=[[0,0,1,0],[1,0,1,1],[1,1,1,2],[1,2,0,2],[0,2,0,1],[0,1,0,0],[0,1,1,1]];
  for (const [j,digit] of [...String(number)].entries()) {
    const x=u-.29+j*.35;
    for (const letter of glyphs[digit]) {
      const [a,b,d,e]=ends[letter.charCodeAt(0)-97];
      stroke(x+a*.235,v+b*.235,x+d*.235,v+e*.235,.048,white);
    }
  }
}

export function buildImperialRoad(world,data) {
  const p=new FlatBuilder((u,v)=>world.heightAt(...point(u,v)),1.5);
  const rect=(u,v,x,z,material,colour,h=.076)=>{
    p.surface=material;
    p.quad([u,v],[x,v],[x,z],[u,z],h,rgb(colour));
  };
  const stroke=(x,z,a,b,width,colour)=>{
    const r=width/(2*Math.hypot(a-x,b-z)), dx=(b-z)*r,dz=(x-a)*r;
    p.surface=SURF.paint;
    p.quad([x+dx,z+dz],[a+dx,b+dz],[a-dx,b-dz],[x-dx,z-dz],.094,rgb(colour));
  };
  // The north pavement and bays from U=36 to 116 belong to Skempton.
  rect(-67,-8,30,8,SURF.setts,'#8e837b');
  rect(30,-3.05,185,3.05,SURF.asphalt,'#686769');
  rect(30,3.05,135,8,SURF.asphalt,'#747374');
  rect(30,-8,36,-3.05,SURF.asphalt,'#747374');
  rect(116,-8,135,-3.05,SURF.asphalt,'#747374');
  rect(-67,-10.4,36,-8,SURF.paving,'#c3bbb0');
  rect(-67,8,135,11,SURF.paving,'#b8b2a9');
  for(const [a,b,v] of [[-67,36,-8],[-67,135,8],[116,135,-8],[135,184,-3.06],[135,184,3.06]]) {
    rect(a,v-.09,b,v+.09,SURF.stone,'#cac6b9');
    rect(a,v-.016,b,v+.016,SURF.plain,'#79746b');
    for(let u=a+1;u<b;u++)rect(u,v-.09,u+.018,v+.09,SURF.plain,'#66635e');
  }
  const pits=[];
  for(let i=0;i<data.trees.length;i+=4){
    const [u,v]=local(data.trees[i],data.trees[i+1]);
    if(u<-67||u>135||Math.abs(v)>10.8||(u>36&&u<116&&v<0))continue;
    pits.push([u,v]);
  }
  function bays(start,count,side,first) {
    let prev=false;
    for(let j=0;j<count;j++){
      const x=start+j*2.5;
      if(pits.some(([u,v])=>u>x-.35&&u<x+2.85&&v*side<8.32&&v*side>2.6)){
        prev=false;
        continue;
      }
      if(!prev)stroke(x,side*3.25,x,side*7.76,.09,white);
      stroke(x+2.5,side*3.25,x+2.5,side*7.76,.09,white);
      stroke(x,side*7.76,x+2.5,side*7.76,.09,white);
      stroke(x,side*3.25,x+2.5,side*3.25,.078,white);
      if(side===1)stencil(stroke,x+1.25,2.59,first+j);
      prev=true;
    }
  }
  bays(-56,21,-1,0);
  bays(4,9,-1,0);
  bays(-56,21,1,41);
  bays(7,4,1,63);
  bays(31,19,1,10);
  bays(87,7,1,30);
  bays(110,9,1,70);
  for (const [a,b] of [[31,78.5],[87,104.5],[110,132.5]]) {
    for (const v of [3.48,3.65]) stroke(a,v,b,v,.075,yellow);
  }
  // Crossings by the west entrance and on the axis of Queen's Tower, then
  // the short crossing over the access road to the RCS1 pavilion.
  for(const x of [-61.2,0]) for(let j=-6;j<=6;j++)stroke(x-1.55,j*.96,x+1.55,j*.96,.48,white);
  for(let j=0;j<6;j++)stroke(79.35+j*1.1,8.45,79.35+j*1.1,10.35,.48,white);
  // A yellow keep-clear box outside the Fleming colonnade, clipped on all four edges.
  const left=17.8,right=27.95,near=.4,far=7.8;
  for (const v of [near,far]) stroke(left,v,right,v,.13,yellow);
  for (const u of [left,right]) stroke(u,near,u,far,.13,yellow);
  for(let i=1;i<=8;i++) {
    const c=left+i*2;
    const a=Math.max(left,c-far+near), b=Math.min(right,c);
    stroke(a,near+c-a,b,near+c-b,.10,yellow);
    stroke(a,far-c+a,b,far-c+b,.10,yellow);
  }
  for (const [u,v] of pits) {
    rect(u-.68,v-.68,u+.68,v+.68,SURF.plain,'#524d47');
    rect(u-.62,v-.62,u+.62,v+.62,SURF.gravel,'#6c5f4d');
  }
  const mesh=p.mesh(world.drapeMat,-80);
  mesh.name='Imperial College Road · courts and crossings';
  mesh.position.z=42.75;
  mesh.rotation.y=angle;
  return mesh;
}

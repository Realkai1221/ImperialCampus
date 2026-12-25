// Imperial College Road. Local U follows the road east, V points south.
// The paving, kerbs, lines and stencils all follow the terrain together.
import { FlatBuilder, SURF, rgb } from './geom.js';
import { buildRoadDetail } from './roadDetail.js';

const angle = .117, c = Math.cos(angle), s = Math.sin(angle);
const point = (u,v) => [c*u+s*v,42.75-s*u+c*v];
const local = (x,z) => [c*x-s*(z-42.75),s*x+c*(z-42.75)];
// Gaps in the kerbs correspond to the mapped side streets and pedestrian crossings.
// The public road beyond Falmouth Gate already has raised kerbs in streets.js.
const kerbs=[
  [-112.5,-70,-3.05],[-115.4,-70,8],
  [-66,-63.1,-8],[-59.2,-49.1,-8],[-45.3,-1.9,-8],[1.9,9,-8],[12.8,26,-8],[32.7,36.4,-8],[36.4,48,-7.53],[62.4,117.4,-7.66],
  [-66,-63.1,8],[-59.2,-49.1,8],[-45.3,-1.9,8],[1.9,9,8],[12.8,17.8,8],
  [28,34.8,8],[51.4,78.5,8],[87,134,8],
  [117.4,118.1,-8],[123.5,135,-8],[135,184,-3.15],[142.6,184,3.15],
];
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
  // The private road meets the public street at Falmouth Gate. Leave the
  // yellow lines on the public section visible, including the junction.
  const footway='#b8b2a9', road='#676568', apron='#787778';
  rect(-173,-6.75,-122.3,-3.21,SURF.paving,footway);
  rect(-173,4.38,-127.9,7.05,SURF.paving,footway);
  rect(-173,-2.4,-122.3,3.45,SURF.asphalt,road);
  const bricks='#967e73';
  rect(-122.3,-3.05,-67,8,SURF.setts,bricks);
  rect(-122.3,-9.2,-67,-3.05,SURF.paving,footway);
  rect(-122.3,8,-67,10.5,SURF.paving,footway);
  rect(-117.85,-10,-113.35,-3.05,SURF.asphalt,apron,.081); // Wells Way
  rect(-121.3,3.45,-116.8,11,SURF.asphalt,apron,.081); // Armstrong Road

  // The north pavement and bays from U=36 to 116 belong to Skempton.
  rect(-67,-8,30,8,SURF.setts,bricks);
  rect(30,-3.05,185,3.05,SURF.asphalt,road);
  rect(30,3.05,135,8,SURF.asphalt,apron);
  rect(30,-8,36.5,-3.05,SURF.asphalt,apron);
  rect(116,-8,135,-3.05,SURF.asphalt,apron);
  rect(-67,-10.4,36.5,-8,SURF.paving,'#c3bbb0');
  rect(-67,8,135,11,SURF.paving,footway);
  // Paving in front of the City & Guilds laboratories and the Dyson School.
  rect(116,-15.7,135,-8,SURF.paving,footway);
  rect(135,-15.7,185,-3.05,SURF.paving,footway);
  rect(135,3.05,185,11.1,SURF.paving,footway);
  rect(135,3.05,142.55,8,SURF.asphalt,apron,.081);
  for(const [u,a,b] of [[120.7,-15.7,-8],[84.4,8,11],[140.2,8,11.1],[29.5,-10.4,-8]]) {
    rect(u-2.25,a,u+2.25,b,SURF.asphalt,apron,.082);
  }
  // Granite channels and iron grates. The separately modelled kerb blocks
  // end at the same gaps, so the crosswalks are flush all the way through.
  for(const [a,b,v] of kerbs) {
    const inner=v-Math.sign(v)*.2;
    rect(a,inner-.12,b,inner+.12,SURF.stone,'#87817a',.083);
    rect(a,inner-.018,b,inner+.018,SURF.plain,'#534e49',.088);
  }
  function grate(u,v) {
    rect(u-.31,v-.21,u+.31,v+.21,SURF.plain,'#393938',.089);
    for(let j=-5;j<=5;j++){
      const x=u+j*.05;
      rect(x-.013,v-.19,x+.013,v+.19,SURF.plain,'#77736c',.093);
    }
  }
  for(const [a,b,v] of [...kerbs,[-173,-128,4.35],[-173,-123,-3.2]]) {
    for(let u=a+3.3;u<b-1;u+=14.7)grate(u,v-Math.sign(v)*.35);
  }
  // Change of texture at surveyed raised tables. The painted zebras to
  // the east use a separate pass so their white bars stay legible.
  for(const [u,a,b] of [[-67.9,-3.05,8],[-47.2,-8,8],[10.9,-8,8]]) {
    rect(u-1.55,a,u+1.55,b,SURF.granite,'#a29c92',.082);
    for(const x of [u-1.55,u+1.55])rect(x-.06,a,x+.06,b,SURF.stone,'#706e67',.086);
    if(u!==10.9)for(const v of [a-.42,b+.42]) {
      rect(u-1.3,v-.4,u+1.3,v+.4,SURF.stone,'#c2a381',.086);
      if(world.quality!=='low')for(let i=-14;i<=14;i++)for(let j=-3;j<=3;j++){
        const x=u+i*.09,z=v+j*.105;
        rect(x-.019,z-.019,x+.019,z+.019,SURF.plain,'#997957',.094);
      }
    }
  }
  for(let i=0;i<5;i++)stroke(-117.8+i*1.05,-3.65,-117.8+i*1.05,-1.25,.49,white);
  const pits=[];
  for(let i=0;i<data.trees.length;i+=4){
    const [u,v]=local(data.trees[i],data.trees[i+1]);
    if(u<-173||u>184||v< -15.2||v>10.8||(u>36&&u<116&&v<0))continue;
    if((u< -122.3&&Math.abs(v)>6.75)||(u<116&&v< -10.4))continue;
    pits.push([u,v]);
  }
  function bays(start,count,side,first) {
    let prev=false;
    for(let j=0;j<count;j++){
      const x=start+j*2.5;
      if([-47.2,10.9].some(u=>x<u+1.6&&x+2.5>u-1.6)||
          (side===1&&x<51.4&&x+2.5>34.8)||
          pits.some(([u,v])=>u>x-.35&&u<x+2.85&&v*side<8.32&&v*side>2.6)){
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
  bays(-109.5,15,1,81);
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
  // The coach stop faces west, with a short double-yellow return at
  // each end. Each letter is a continuous stroke in the road plane.
  for(const [a,b] of [[142.7,148.1],[173.85,183.9]])for(const z of [2.53,2.73]){
    stroke(a,z,b,z,.084,yellow);
    for(const x of [a,b])stroke(x,2.4,x,2.85,.083,yellow);
  }
  for(let u=148.45;u<173.7;u+=2.1)stroke(u,.25,u+1.04,.25,.093,white);
  for(const u of [148.4,173.45])stroke(u,.24,u,2.77,.105,white);
  const glyphs={
    B:[0,0,.75,0,1,.2,1,.76,.75,1,0,1,.75,1,1,1.22,1,1.8,.75,2,0,2,0,0],
    U:[0,0,0,1.78,.2,2,.8,2,1,1.78,1,0],
    S:[1,.08,.8,0,.2,0,0,.2,0,.8,.2,1,.8,1,1,1.2,1,1.8,.8,2,.2,2,0,1.92],
    T:[0,0,1,0,.5,0,.5,2],
    O:[.2,0,.8,0,1,.22,1,1.78,.8,2,.2,2,0,1.78,0,.22,.2,0],
    P:[0,2,0,0,.8,0,1,.2,1,.8,.8,1,0,1],
  };
  for(const [u,word] of [[161.75,'BUS'],[159.68,'STOP']]){
    for(const [i,letter] of [...word].entries()){
      const pts=glyphs[letter], v=1.39+(.5*word.length-i)*.465;
      for(let k=2;k<pts.length;k+=2){
        stroke(u+.68*pts[k-1],v-.317*pts[k-2],u+.68*pts[k+1],v-.317*pts[k],.083,white);
      }
    }
  }
  // Crossings by the west entrance and on the axis of Queen's Tower, then
  // the short crossing over the access road to the RCS1 pavilion.
  for(const x of [-61.2,0]) for(let j=-6;j<=6;j++)stroke(x-1.55,j*.96,x+1.55,j*.96,.48,white);
  for(let j=0;j<5;j++)stroke(82.15+j*1.1,8.45,82.15+j*1.1,10.35,.48,white);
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
    rect(u-.68,v-.68,u+.68,v+.68,SURF.plain,'#524d47',.089);
    rect(u-.62,v-.62,u+.62,v+.62,SURF.gravel,'#6c5f4d',.092);
  }
  const mesh=p.mesh(world.drapeMat,-80);
  mesh.name='Imperial College Road · courts and crossings';
  mesh.position.z=42.75;
  mesh.rotation.y=angle;
  mesh.add(buildRoadDetail(world,point,kerbs,pits));
  return mesh;
}

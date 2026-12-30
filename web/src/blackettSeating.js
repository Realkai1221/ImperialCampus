// Fixed writing benches. The front of a row faces -v. All the fittings
// join the hall's existing batch and use its light, grain and cloth shader.
import * as THREE from 'three';
import {localWall} from './huxleyFit.js';

const navy=['#253443','#253442','#2d3a44','#283849'];
const blue=['#34394f','#363a4f','#313449','#36394a'];
const iron='#242729';
const hinge=new THREE.CircleGeometry(.023,8);

// A rolled edge around two flat faces. Pitch each cushion before turning
// the row so the folded seat and back lean in opposite directions.
function pad(w,h,d,r,tilt,low) {
  if(low){
    const x=w/2,y=h/2,cut=.72*r;
    const profile=new THREE.Shape([[-x,-y],[x,-y],[x,y-cut],[x-cut,y],[cut-x,y],[-x,y-cut]]
      .map(([u,v])=>new THREE.Vector2(u,v)));
    return new THREE.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false}).translate(0,0,-d/2).rotateX(tilt);
  }
  const p=[],normal=[],index=[];
  const x=w/2-r,y=h/2-r;
  // Round the exposed top corners. The lower corners tuck into the beam.
  const rim=[[x,y,0],[x,y,1],[x,y,2],[-x,y,2],[-x,y,3],[-x,y,4],
    [-x,-y,4],[-x,-y,6],[x,-y,6],[x,-y,8]];
  const n=rim.length;
  for(const side of [-1,0,1]){
    const radius=side?r-.018:r;
    for(const [i,[u,v,k]] of rim.entries()){
      const c=Math.cos(k*Math.PI/4),s=Math.sin(k*Math.PI/4);
      p.push(u+radius*c,v+radius*s,side*d/2);
      if(side)normal.push(0,0,side);
      else normal.push(c,s,0);
      if(side<1){
        const a=(side+1)*n+i,b=(side+1)*n+(i+1)%n;
        index.push(a,b,b+n,a,b+n,a+n);
      }
    }
  }
  for(let i=1;i<n-1;i++)index.push(0,i+1,i,2*n,2*n+i,2*n+i+1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
  g.setIndex(index);
  return g.rotateX(tilt);
}

export function physicsRow(f,{u,y,v,a=0,n,pitch=.55,depth=.89,room=1,seed=0,style='fixed'}) {
  const {low}=f,{box,loc,block}=localWall(f,u,v,a);
  const w=n*pitch,large=room===1,cloth=large?navy:blue,desk=style!=='front';
  const wood=large?'#c89458':'#ddba85',edge=large?'#855432':'#ab794f';
  const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),across=c>=s;
  const front=-depth/2+.019,rear=depth/2-.021,leaf=Math.min(.307,depth*.344);

  if(desk){
    box(wood,0,y+.749,front+leaf/2,w,.038,leaf,'timber');
    box(large?'#845330':'#bd8654',0,y+.402,front+.068,w-.029,.656,.04,'timber');
    if(!low){
      box(edge,0,y+.741,front+leaf-.004,w-.006,.036,.019,'timber');
      box(edge,0,y+.767,front+.015,w-.006,.026,.023,'timber');
      box('#563c2e',0,y+.086,front+.071,w-.015,.058,.065,'timber');
      for(let i=0;i<n;i+=2){
        const x=(i+1-n/2)*pitch;
        if(i+1<n)box(large?'#aba078':'#858584',x,y+.769,front+.147,.085,.003,.078,'steel');
      }
    }
  }else if(room===2) {
    // Shallow cantilever tables in front of the folding seats.
    for(const x of n===3?[0]:[-pitch*1.89,pitch*1.66]){
      box('#e7c694',x,y+.739,front+.111,.781,.04,.365,'timber');
      box('#debd8f',x,y+.544,front-.064,.63,.364,.058,'timber');
      box('#302d29',x,y+.212,front-.035,.478,.361,.037,'paint');
      box('#302d29',x,y+.031,front+.119,.632,.052,.382,'paint');
    }
  }

  const radius=large?.025:.052;
  const back=pad(pitch-(large?.054:.041),.468,.078,radius,.11,low);
  const seat=pad(pitch-(large?.087:.064),.362,.082,radius,-.294,low);
  box(iron,0,y+.482,rear-.125,w-.049,.065,.137,'paint');
  for(let i=0;i<=n;i++){
    const t=(i-n/2)*pitch,x=t+(i===0?.028:i===n?-.028:0);
    if(desk&&(i%3===0||i===n)){
      box(iron,x,y+.361,front+.118,.037,.722,.062,'paint');
      if(!low&&i>0&&i<n)box('#5d3929',t,y+.769,front+leaf/2,.005,.002,leaf-.037,'paint');
    }
    // Each pair shares the standard under its wooden armrest.
    box(iron,x,y+.316,rear-.161,.037,.632,.095,'paint');
    if(large)box(desk?edge:iron,x,y+.646,rear-.194,.044,.038,.288,'timber');
    if(desk)box(edge,x,y+.564,rear-.046,.036,.965,.056,'timber');
    if(desk&&(i===0||i===n))box(edge,x,y+.437,rear-.166,.044,.779,.347,'timber');
    if(!low){
      box(iron,x,y+.016,rear-.178,.054,.032,.276,'paint');
      if(i===0||i===n){
        const side=i===0?-1:1,[px,pz]=loc(x+.02*side,rear-.161);
        f.put(hinge,'#84827c',{x:px,y:y+.482,z:pz,ry:a+side*Math.PI/2},'steel');
      }
    }
    if(i===n)continue;
    const colour=cloth[Math.floor(2+1.99*Math.sin(seed*13.43+i*2.61))];
    const [bx,bz]=loc(t+pitch/2,rear-.066),[sx,sz]=loc(t+pitch/2,rear-.211);
    f.put(back,colour,{x:bx,y:y+.802,z:bz,ry:a},'cloth');
    f.put(seat,colour,{x:sx,y:y+.622,z:sz,ry:a},'cloth');
  }
  if(desk)box(edge,0,y+1.052,rear-.051,w,.039,.063,'timber');
  block(0,0,w,depth-.036,y-.24,y+1.17);

  // Hall shadows follow the building axes. Split oblique rows into short
  // patches and keep the projected corners on the tread. Straight benches
  // use one patch. Even at 45 degrees a patch spans about three seats.
  const skew=Math.min(c,s),count=Math.max(1,Math.min(Math.round(n/3),Math.ceil(skew*w/depth)));
  const span=w/count,scale=1/(Math.max(c,s)+skew*Math.max(span/depth,depth/span));
  for(let i=0;i<count;i++){
    const [x,z]=loc((i+.5)*span-w/2,0);
    f.shade(x,y,z,(across?span:depth)*scale,(across?depth:span)*scale,.57);
  }
}

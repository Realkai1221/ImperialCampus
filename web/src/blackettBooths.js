// LT2. The long edge of the bench runs along u, with the lecturer at -v.
import * as THREE from 'three';
import {localWall,RIGHT} from './huxleyFit.js';

const ink='#20232b',nap=['#293350','#2b3551','#29344f','#2b344f'];

// Paired points describe the two edges of a strip. Share normals along a
// bend, but keep the cut edges of the ply independent of the broad faces.
function strips(...rows){
  const positions=[],indices=[];
  for(const row of rows)for(const [j,[p,q]] of row.entries()){
    const n=positions.length/3;
    positions.push(...p,...q);
    if(j)indices.push(n-2,n-1,n,n-1,n+1,n);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// A single bent sheet rolls down into a narrower modesty panel. Offset
// the inner radius by the sheet thickness all the way round the nose.
function table(put,box,half,front,back,low){
  const top=.754,r=.084,t=.031,steps=low?3:6;
  const outer=[],inner=[],left=[],right=[];
  function section(h,z,b,angle){
    const y1=h-t*Math.cos(angle),z1=z+t*Math.sin(angle);
    const l=[-b,h,z],m=[-b,y1,z1],p=[b,h,z],q=[b,y1,z1];
    outer.push([l,p]);inner.push([q,m]);
    left.push([m,l]);right.push([p,q]);
  }
  // The slightly tapered writing surface leaves room at both corners.
  section(top,back,half*.88-.026,0);
  section(top,back-.009,half*.88-.008,0);
  section(top,back-.03,half*.88,0);
  for(let j=0;j<=steps;j++){
    const a=RIGHT*j/steps;
    section(top-r+r*Math.cos(a),front+r-r*Math.sin(a),half,a);
  }
  for(const [h,k] of [[.628,1],[.604,.983],[.565,.731],[.544,.707],[.503,.69],[.036,.69]])
    section(h,front,half*k,RIGHT);
  put(strips(outer,inner),'#f3d6b3','timber');
  const rearEdge=[left[0].slice().reverse(),right[0]];
  const footEdge=[left.at(-1),right.at(-1).slice().reverse()];
  put(strips(left,right,rearEdge,footEdge),'#c89f79','timber');
  box(ink,0,.032,front+.049,half*1.406,.064,.089,'paint');
  box('#3b3430',0,.691,back-.089,half*1.73,.064,.044,'paint');
  // Two raised lids on the recessed power strip.
  for(const side of [-1,1]){
    const x=side*.15,z=front+.223;
    box(ink,x,top+(low?.006:.002),z,.264,low?.016:.008,.103,'paint');
    box('#c4c6c3',x,top+.018,z,.249,.009,.083,'steel');
    if(!low)for(const s of [-1,1])box('#a4a5a5',x+s*.116,top+.01,z,.009,.012,.077,'steel');
  }
}

// Clipped corners and a rolled edge on the foam. Keep the same seat
// outlines on mobile, with just a narrow gap between the cushions.
function panel(points,depth,r=0){
  const corners=points.map(p=>new THREE.Vector2(...p));
  const rim=r?corners.flatMap((p,i)=>[-1,1].map(s=>{
    const q=corners[(i+s+corners.length)%corners.length];
    return p.clone().lerp(q,Math.min(.1,.017/p.distanceTo(q)));
  })):corners;
  return new THREE.ExtrudeGeometry(new THREE.Shape(rim),{depth:depth-2*r,
    bevelEnabled:!!r,bevelThickness:r,bevelSize:r,bevelSegments:1}).translate(0,0,r);
}

export function physicsBooth(f,{u,v,a=0,y,w=2.58,d=1.57,seatCount=5}){
  const {low}=f,{loc,box:place,block}=localWall(f,u,v,a);
  const along=Math.abs(Math.sin(a))>.707;
  const box=(col,x,h,z,sx,sy,sz,kind)=>place(col,x,y+h,z,sx,sy,sz,kind);
  const put=(geo,col,kind,x=0,z=0,turn=0)=>{
    const [px,pz]=loc(x,z);
    f.put(geo,col,{x:px,y,z:pz,ry:a+turn},kind);
  };
  const shade=(x,z,sx,sz,opacity)=>{
    const [px,pz]=loc(x,z);
    f.shade(px,y,pz,along?sz:sx,along?sx:sz,opacity);
  };
  const seed=Math.floor(Math.abs(37*u+53*v));
  const cloth=i=>nap[(seed+i)%nap.length];
  const X=w/2,Z=d/2,depth=Math.min(.574,.205+.128*w,.36*d);
  const edge=X-depth,rear=Z-depth,front=-Z+.04,n=seatCount-2;
  const r=low?0:.011,gap=r+.004;
  const pad=(points,col)=>put(panel(points,.103,r).rotateX(-RIGHT).translate(0,.352,0),col,'cloth');

  // The rear bank and both returns meet on mitred seams. The outer
  // seat pads widen at the back so that there are no empty corners.
  box(ink,0,.309,Z-depth/2,w-.055,.101,depth-.026,'paint');
  box('#cba37e',0,.592,Z-.013,w-.052,.754,.026,'timber');
  // Divide the width at the middle of the seat, halfway across each
  // mitre. This keeps the two centre places usable on a six-seat bench.
  const width=X-.116,pitch=(width+edge)/n;
  for(let i=0;i<n;i++){
    const l=pitch*(i-n/2),h=l+pitch;
    pad([[(i?l:-width)+gap,-Z+.116+gap],[(i<n-1?h:width)-gap,-Z+.116+gap],
      [(i<n-1?h:edge)-gap,-rear-gap],[(i?l:-edge)+gap,-rear-gap]],cloth(i));
  }
  const back=panel([[-width+gap,.422],[width-gap,.422],[width-gap,.971-r],[-width+gap,.971-r]],.099,r);
  back.translate(0,-.971,0).rotateX(-.076).translate(0,.964,0);
  put(back,cloth(2),'cloth',0,Z-.026,Math.PI);
  if(!low){
    put(panel([[-width+.012,.44],[width-.012,.44],[width-.012,.592],[-width+.012,.592]],.048,r),
      '#242e48','cloth',0,Z-.142,Math.PI);
    box('#1b233b',0,.935,Z-.129,2*width-.045,.005,.005,'cloth');
  }

  for(const side of [-1,1]){
    const x=side*X,turn=-side*RIGHT;
    const cheek=(z0,z1,h0,h1,rake,t,rad=0)=>panel([
      [side*z0,h0],[side*z1,h0],[side*z1,h1],[side*(z0+rake),h1]],t,rad);
    put(cheek(front,Z,.215,.966,.221,.026),'#d8b48a','timber',x,0,turn);
    put(cheek(front+gap,Z-.029-gap,.389,.971-r,.189,.112,r),cloth(side+3),'cloth',x-side*.026,0,turn);
    if(!low)put(cheek(front+.034,Z-.205,.44,.592,.054,.047,r),'#232d48','cloth',x-side*.125,0,turn);
    pad([[side*(edge+gap),-front-gap],[side*(width-gap),-front-gap],
      [side*(width-gap),-Z+.116+gap],[side*(edge+gap),-rear+gap]],cloth(side+4));
    box(ink,side*(X-depth/2),.305,(front+rear)/2+.029,depth-.042,.105,rear-front-.018,'paint');
    const leg=side*(X-depth*.45);
    for(const z of [front+.133,Z-.157]){
      box(ink,leg,.132,z,.068,.264,.068,'paint');
      if(!low)box('#25272a',leg,.012,z,.15,.024,.153,'steel');
    }
    if(!low){
      box('#1b233b',side*(X-.139),.935,.113,.005,.005,d-.326,'cloth');
      box('#1c2641',side*(width+edge)/2,.394,front+.004,width-edge-.042,.006,.006,'cloth');
      shade(leg,front+.133,.478,.386,.63);
    }
  }
  table(put,box,edge+.051,-Z+.015,rear-.019,low);
  shade(0,0,w,d,.58);
  if(!low)shade(0,-Z+.088,1.66*(edge+.051),.239,.55);
  block(0,.0075,w,d-.015,y-.156,y+.972);
}

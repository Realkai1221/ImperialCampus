// Original, unbranded vehicles for the marked bays. Each successive
// cross-section sets the rake of the glass and curvature of the panels.
// Parts join the existing street batches, including the dark window glass.
import * as THREE from 'three';
import {BOX,CYL,part,mergeParts,rgb} from './geom.js';
const iron='#212328',tyre='#1c1b1a',rim='#b1b2b1',lip='#393a3a',light='#e1e1d9';
const sides=[-1,1];
function skin(rows,out,windows) {
  const body=[],glass=[],colours=[];
  for(let j=0;j<rows.length-1;j++){
    const [lo]=rows[j],[hi,tint,glazing]=rows[j+1];
    for(let k=0;k<lo.length;k++){
      if(k===1&&lo.length===2)break;
      const i=(k+1)%lo.length;
      const pane=glazing?.includes(k);
      const points=pane?glass:body;
      points.push(...lo[k],...lo[i],...hi[k],...hi[k],...lo[i],...hi[i]);
      if(!pane){
        const col=rgb(tint);
        for(let m=0;m<6;m++)colours.push(...col);
      }
    }
  }
  for(const [v,g]of [[body,out],[glass,windows]]){
    if(!v.length)continue;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geometry.computeVertexNormals();
    const c=g===out?colours:Array.from({length:v.length},(_,i)=>[0,.033,.051][i%3]);
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    g.push(geometry);
  }
}

export function park(f,u,v,a,col,van=false,size=1){
  const {block,grade,shade,low}=f,parts=[],glass=[];
  const w=van?.988:.893,nose=van?2.45:2.064,axle=van?1.557:1.285;
  const s=Math.sin(a),c=Math.cos(a);
  const g=(x,z)=>grade(u+(x*c+z*s)*size,v+(z*c-x*s)*size);
  // The four tyre contact heights define a local best-fit road plane.
  const corners=sides.map(x=>sides.map(z=>g(.809*x,axle*z)));
  const [[bl,fl],[br,fr]]=corners,h=(bl+fl+br+fr)/4+.063;
  const pitch=Math.atan2(bl+br-fl-fr,4*axle*size),bank=Math.atan2(fr+br-fl-bl,4*.809*size);
  const box=(colour,x,y,z,sx,sy,sz,rx=0,rz=0)=>parts.push(part(BOX,colour,{x,y,z,sx,sy,sz,rx,rz}));
  const ring=(y,width,start,end,r,tint,glazing)=>{
    const p=width-r;
    return [[[-p,y,end],[p,y,end],[width,y,end-r],[width,y,start+r],
      [p,y,start],[-p,y,start],[-width,y,start+r],[-width,y,end-r]],tint,glazing];
  };
  const mid=van?1.072:.905;
  skin([
    ring(.15,w-.142,-nose+.148,nose-.137,.231,tyre),
    ring(.206,w-.047,-nose+.077,nose-.081,.209,iron),
    ring(.328,w-.029,-nose+.039,nose-.017,.212,lip),
    ring(.406,w-.003,-nose,nose,.236,col),
    ring(.635,w,-nose+.028,nose-.017,.237,col),
    ring(.774,w-.008,-nose+.051,nose-.093,.237,col),
    ring(mid,w-.062,-nose+.079,nose-.429,.21,col),
    ring(mid+.031,w-.071,-nose+.082,nose-.493,.186,iron),
    ring(van?1.872:1.363,w-.195,-nose+(van?.159:.573),van?1.327:.711,.155,col,van?[0,1,7]:[0,2,4,6]),
    ring(van?1.968:1.426,w-.218,-nose+(van?.169:.684),van?1.276:.618,.171,col),
    ring(van?2.014:1.473,w-.339,-nose+(van?.317:.935),van?1.137:.392,.143,col),
    ring(van?2.028:1.481,.001,-.002,.002,.0001,col)
  ],parts,glass);
  box(tyre,0,.17,0,w*1.85,.088,nose*2-.257);
  const wheel=CYL(1,1,1,low?9:16);
  const disk=(t,x,y,z,r,d)=>parts.push(part(wheel,t,{x,y,z,sx:r,sy:d,sz:r,rz:Math.PI/2}));
  const lamp=van?.683:.654;
  for(const d of sides){
    const x=d*w;
    for(const z of [-axle,axle]){
      const r=van?.349:.312;
      disk(tyre,x*.918,r,z,r,.219);
      disk(iron,x+d*.035,r,z,r*.735,.021);
      disk(rim,x+d*.048,r,z,r*.47,.021);
      if(!low)for(let i=0;i<4;i++)box('#a9acad',x+d*.056,r,z,.027,.057,r*1.422,i*Math.PI/4);
      disk(lip,x+d*.064,r,z,r*.189,.018);
      shade(u+((x*c+z*s)*size),v+((z*c-x*s)*size),.739,.739,.763,.107);
    }
    const h=mid+.053;
    box(iron,x,h,1.112,.372,.068,.093);
    box(col,x+d*.163,h+.051,1.13,.204,.131,.163);
    box(iron,x+d*.163,h+.054,1.045,.19,.109,.013);
    for(const z of [-.907,.094]){
      box(lip,x*.987,.745,z,.035,.056,.218);
      box(rim,x,.754,z,.018,.035,.198);
    }
    box('#303030',x*.996,.499,.038,.019,.471,.012);
    if(van){
      // The side windows stop at the bulkhead of the panel van.
      const p=(y,w,z)=>[d*w,y,z];
      const lo=p(1.118,w-.051,.161),hi=p(1.856,w-.183,.161);
      const top=p(1.856,w-.183,1.15),end=p(1.118,w-.051,1.734);
      skin(d>0?[[[end,lo]],[[top,hi],iron,[0,1]]]:[[[lo,end]],[[hi,top],iron,[0,1]]],parts,glass);
      box(lip,x,.459,-.042,.024,.157,4.279);
      box('#555454',d*.847,1.427,-.21,.03,.815,.038,0,d*.153);
      box('#90332c',d*.768,.954,-nose+.046,.192,.806,.106,.056);
    }else{
      box(iron,d*(w-.12),1.145,-.134,.063,.475,.093,-.11,d*.272);
      box(rim,d*(w-.054),.916,-.212,.027,.025,2.996);
      box('#963032',d*.546,lamp,-nose+.01,.277,.208,.07);
      box('#f0a495',d*.548,lamp-.042,-nose-.034,.25,.032,.014);
    }
    box(lip,d*.526,lamp,nose-.043,.31,.199,.058,.241);
    box(light,d*.528,lamp+.006,nose-.009,.285,.145,.043,.241);
    box('#dfae54',d*.656,lamp-.033,nose+.011,.038,.091,.029);
    box('#e4e6e6',d*.568,.347,nose+.002,.128,.054,.027);
  }
  box(iron,0,.625,nose-.036,.74,.258,.073);
  for(let i=0;i<3;i++)box('#87878b',0,.548+i*.071,nose+.009,.714,.016,.027);
  box(tyre,0,.351,nose-.006,.929,.123,.046);
  if(van){
    box(iron,0,1.241,-nose+.097,.021,1.362,.034,.091);
    box(lip,0,.841,-nose+.008,.219,.069,.037);
  }
  // Blank retroreflective plates, white at the front and yellow behind.
  for(const d of sides)box(d>0?light:'#dca338',0,.457,d*(nose+.029),.503,.114,.038);
  for(const [src,out]of [[parts,f.metal],[glass,f.glass]]){
    const geo=mergeParts(src);
    geo.scale(size,size,size).rotateZ(bank).rotateX(pitch).rotateY(a).translate(u,h,v);
    out.push(geo);
  }
  const wide=Math.abs(c)*2*w+Math.abs(s)*2*nose,long=Math.abs(c)*2*nose+Math.abs(s)*2*w;
  shade(u,v,wide*1.46*size,long*1.51*size,.74,.113);
  shade(u,v,wide*1.16*size,long*1.1*size,.76,.123);
  block(u,v,(2*w+.032)*size,(2*nose-.114)*size,h-.347,h+(van?2:1.468)*size,a);
}

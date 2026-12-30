// Handrails follow the tread line in hall coordinates. Round the turn onto
// the landing without bowing the long, straight runs on either side.
import * as THREE from 'three';
import {localWall} from './huxleyFit.js';

function railPath(points) {
  const path=points.map(p=>new THREE.Vector3(...p)).filter((p,i,a)=>
    !i || Math.hypot(p.x-a[i-1].x,p.z-a[i-1].z)>.0001);
  if(path.length<2)return [];
  const frame=(p,t)=>{
    const side=new THREE.Vector3(-t.z,0,t.x).normalize();
    return {p,t,side,up:new THREE.Vector3().crossVectors(side,t)};
  };
  return path.flatMap((p,i)=>{
    if(!i)return [frame(p,path[1].clone().sub(p).normalize())];
    if(i===path.length-1)return [frame(p,p.clone().sub(path[i-1]).normalize())];
    const a=path[i-1].clone().sub(p),b=path[i+1].clone().sub(p);
    const trim=Math.min(.135,a.length()*.48,b.length()*.48);
    a.normalize();b.normalize();
    if(a.dot(b)<-.94)return [frame(p,b.sub(a).normalize())];
    // A circular fillet keeps the inside edge open on a tight half-turn.
    const c=Math.sqrt((1-a.dot(b))*.5),k=4*c/(3*(1+c));
    a.multiplyScalar(trim).add(p);b.multiplyScalar(trim).add(p);
    const arc=new THREE.CubicBezierCurve3(a,a.clone().lerp(p,k),b.clone().lerp(p,k),b);
    return arc.getPoints(4).map((q,j)=>frame(q,arc.getTangent(j/4)));
  });
}

// Bend the rings of a capped cylinder along the centreline. Keeping the
// broad axis horizontal prevents the oval grip rolling over on the return.
function sweep(f,path,h,width,depth,colour,finish,sides) {
  const tube=new THREE.CylinderGeometry(1,1,1,sides,path.length-1);
  const {position,normal}=tube.attributes,q=new THREE.Vector3();
  for(let i=0;i<position.count;i++){
    const {p,t,side,up}=path[Math.round((position.getY(i)+.5)*(path.length-1))];
    q.copy(p).addScaledVector(side,width*position.getX(i)).addScaledVector(up,depth*position.getZ(i));
    position.setXYZ(i,q.x,q.y+h,q.z);
    q.copy(t).multiplyScalar(normal.getY(i)).addScaledVector(side,normal.getX(i)/width)
      .addScaledVector(up,normal.getZ(i)/depth).normalize();
    normal.setXYZ(i,q.x,q.y,q.z);
  }
  f.put(tube,colour,{},finish);
  tube.dispose();
}

// Width is the half-width of the grip, as for f.beam. For a rail running
// along +u, wall:true mounts on the +v side and wall:-1 on the -v side.
export function physicsRail(f,points,{width=.052,style='foyer',wall=false,block=!wall}={}) {
  const path=railPath(points);
  if(path.length<2)return;
  const back=style==='back',glass=style==='glass';
  const enamel=glass?'#373b3b':back?'#f2f1eb':'#eee3c9',height=.93;
  sweep(f,path,height,width,width*.63,back?'#71382a':'#c68044','timber',f.low?8:16);
  if(!wall&&!f.low)sweep(f,path,height-width*.64,width*.58,width*.19,enamel,'paint',8);

  // Space uprights by distance around the whole bend, independent of how
  // finely its arc was sampled. Only the horizontal run counts here.
  const runs=[];
  let length=0;
  for(let i=1;i<path.length;i++){
    const a=path[i-1].p,b=path[i].p,dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
    const span=Math.hypot(dx,dz),g=localWall(f,a.x,a.z,-Math.atan2(dz,dx));
    runs.push({g,span,start:length,y:a.y,dy});
    length+=span;
    if(glass){
      const yaw=-Math.atan2(dz,dx),slope=Math.atan2(dy,span);
      const x=(a.x+b.x)/2,y=(a.y+b.y)/2,z=(a.z+b.z)/2;
      f.box('#8aa9b0',x,y+.448,z,Math.hypot(span,dy),.736,.018,'glass',{ry:yaw,rz:slope});
      for(const h of [.073,.817])f.beam('#666962',[a.x,a.y+h,a.z],[b.x,b.y+h,b.z],.014);
    }
    if(!block)continue;
    // A single tall collider would close the passage under the upper steps.
    const n=Math.max(1,Math.ceil(Math.abs(dy)/.18));
    for(let j=0;j<n;j++){
      const y=a.y+dy*j/n;
      g.block(span*(j+.5)/n,0,span/n+.008,width*2,
        y+Math.min(0,dy/n)-.20,y+Math.max(0,dy/n)+1.01);
    }
  }
  const inset=wall ? .145 : .034;
  const pitch=wall ? 1.14 : glass ? 1.07 : f.low ? .247 : back ? .147 : .131;
  const count=length<3*inset?0:Math.ceil((length-2*inset)/pitch);
  let k=0;
  for(let j=0;j<=count;j++){
    const s=count?inset+(length-2*inset)*j/count:length/2;
    while(k+1<runs.length&&s>runs[k+1].start)k++;
    const {g,span,start,y,dy}=runs[k],u=s-start,h=y+dy*u/span;
    if(wall){
      const d=wall===-1?-1:1;
      g.box(enamel,u,h+.852,0,.021,.135,.021,'paint');
      g.box(enamel,u,h+.796,d*.05,.021,.022,.112,'paint');
      if(!f.low)g.box('#a9a69b',u,h+.796,d*.103,.058,.074,.018,'steel');
      continue;
    }
    const main=glass||!j||j===count||j%(f.low?4:8)===0;
    const w=main ? .032 : back ? .015 : .019,foot=Math.abs(dy)>.001?-.104:-.012;
    g.box(enamel,u,h+(.92+foot)/2,0,w,.92-foot,w,'paint');
    if(!f.low&&main){
      g.box('#b5ac97',u,h+.878,0,.064,.031,.043,'steel');
      if(!dy)g.box('#aaa394',u,h+.014,0,.061,.03,.054,'steel');
    }
  }
}

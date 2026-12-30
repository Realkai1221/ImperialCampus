// The street mesh sits above the coarse terrain. Drop the flags gently
// towards a surveyed sill and use those exact triangles for footsteps.
// Work on the two approaches only, leaving the rest of each road intact.
import {SURF} from './geom.js';
import {MathUtils} from 'three';

export function fitApproach(world,geometry,frame,{left,right,edge,lip,offset,extent}){
  const {position:p,surf}=geometry.attributes,faces=[];
  const {x:cx,z:cz,local}=frame;
  const fade=(u,v)=>1-MathUtils.smoothstep(Math.max(left-u,u-right,v-extent),0,2.6);
  for(let i=0;i<p.count;i+=3){
    const kind=surf.getX(i);
    if(kind!==SURF.paving&&kind!==SURF.asphalt)continue;
    if(Math.abs(p.getX(i)-cx)>21||Math.abs(p.getZ(i)-cz)>21)continue;
    const points=[];
    for(let j=i;j<i+3;j++){
      const x=p.getX(j),z=p.getZ(j),[u,v]=local(x,z);
      if(kind===SURF.paving){
        // Keep a flat apron at the nosing even with the coarser mesh on
        // mobile. Both triangles at a seam get exactly the same height.
        const d=Math.max(left-u,u-right,v-edge);
        const k=1-MathUtils.smoothstep(d,1.04,3.975);
        p.setY(j,p.getY(j)-(offset-lip(u))*k);
      }
      points.push([x,p.getY(j),z]);
    }
    const [[x,y,z],[a,h,b],[c,k,d]]=points;
    const det=(a-x)*(d-z)-(b-z)*(c-x);
    if(Math.abs(det)<1e-8)continue;
    faces.push([x,z,y,(d-z)/det,(x-c)/det,(z-b)/det,(a-x)/det,h-y,k-y]);
  }
  const prev=world.approachHeight;
  world.approachHeight=(x,z,base)=>{
    if(Math.abs(x-cx)>17||Math.abs(z-cz)>17)return prev?.(x,z,base)??base;
    const [u,v]=local(x,z),blend=fade(u,v);
    if(!blend||v<.13)return prev?.(x,z,base)??base;
    let height=base;
    for(const [a,b,y,ax,az,bx,bz,dh,dk]of faces){
      const m=ax*(x-a)+az*(z-b),n=bx*(x-a)+bz*(z-b);
      if(m>=-1e-6&&n>=-1e-6&&m+n<=1.000001)height=Math.max(height,y+m*dh+n*dk);
    }
    return base+(height-base)*blend;
  };
}

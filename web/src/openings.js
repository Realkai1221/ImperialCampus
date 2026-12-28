// Subtract rooms in the coordinates of a surveyed façade. The same six
// planes trim the exterior mesh and the solid LiDAR/OSM footprints. This
// keeps both the storeys above and the routes underneath a room intact.
import * as THREE from 'three';
import { ringOf, ringArea } from './geom.js';

// Clip a convex polygon. Coordinates can carry material attributes after
// xyz. A new vertex inherits every interpolated attribute, including the
// original metric window position and the original façade ground level.
function subtract(poly, planes) {
  if (planes.some(test=>poly.every(p=>test(p)<0))) return [poly];
  const pieces=[];
  for(const distance of planes) {
    const inside=[],outside=[];
    let prev=poly.at(-1), d=distance(prev);
    for(const p of poly) {
      const e=distance(p);
      if((d<0)!==(e<0)) {
        const f=d/(d-e);
        const cross=p.map((x,j)=>prev[j]+(x-prev[j])*f);
        inside.push(cross);
        outside.push(cross);
      }
      (e<0?outside:inside).push(p);
      prev=p; d=e;
    }
    if(outside.length>2)pieces.push(outside);
    poly=inside;
    if(poly.length<3)break;
  }
  return pieces;
}

export function openingFrame(x,z,a,rooms) {
  const c=Math.cos(a),s=Math.sin(a);
  const u=p=>(p[0]-x)*c-(p[2]-z)*s;
  const v=p=>(p[0]-x)*s+(p[2]-z)*c;
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const local=(x,z)=>[u([x,0,z]),v([x,0,z])];
  const cuts=rooms.map(([u0,v0,u1,v1,base,top])=>{
    const corners=[at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1)];
    const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
    const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    const sides=[p=>u(p)-u0,p=>u1-u(p),p=>v(p)-v0,p=>v1-v(p)];
    return {base,top,bounds,sides,planes:[p=>p[1]-base,p=>top-p[1],...sides]};
  });
  return {x,z,a,c,s,local,at,cuts};
}

function nearby(outline,base,top,cuts) {
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(let i=0;i<outline.length;i+=2) {
    l=Math.min(l,outline[i]); t=Math.min(t,outline[i+1]);
    r=Math.max(r,outline[i]); b=Math.max(b,outline[i+1]);
  }
  return cuts.filter(q=>q.base<top && q.top>base &&
    q.bounds[0]<r && q.bounds[2]>l && q.bounds[1]<b && q.bounds[3]>t);
}

export function cutRooms(data,frame,customCollider=()=>false) {
  for(const b of data.buildings)for(const rec of b.walkwayShell || [b]) {
    const base=rec.b||0, cuts=nearby(rec.r[0],base+(rec.m||0),base+rec.h,frame.cuts);
    if(cuts.length)(rec.openings??=[]).push(...cuts);
  }
  for(const rec of data.colliders) {
    if(customCollider(rec))continue;
    const base=rec.b||0,cuts=nearby(rec.p,base,base+rec.h,frame.cuts);
    if(cuts.length)(rec.openings??=[]).push(...cuts);
  }
}

const attributes={p:3,n:3,c:3,w:4,t:1,fa:4,fb:4,c2:3,c3:3,gnd:1};
export function trimWalls(builder,start,cuts) {
  const count=builder.vertexCount-start;
  if(!count)return;
  const channels=Object.entries(attributes).map(([name,len])=>[builder[name],len,builder[name].splice(start*len)]);
  const vertex=i=>channels.flatMap(([,len,data])=>data.slice(i*len,(i+1)*len));
  function emit(p) {
    let j=0;
    for(const [out,len] of channels)for(let k=0;k<len;k++)out.push(p[j++]);
  }
  for(let i=0;i<count;i+=3) {
    let pieces=[[vertex(i),vertex(i+1),vertex(i+2)]];
    for(const q of cuts)pieces=pieces.flatMap(p=>subtract(p,q.planes));
    for(const p of pieces)for(let j=2;j<p.length;j++) {
      emit(p[0]);emit(p[j-1]);emit(p[j]);
    }
  }
}

// Split only intersected height bands. The original outline can be concave,
// so clip its triangles, discarding zero-area fragments at shared edges.
export function trimSolid(record,add) {
  const ring=ringOf(record.p);
  const base=record.b||0,top=base+record.h;
  const heights=new Set([base,top]);
  for(const cut of record.openings) {
    heights.add(Math.max(base,cut.base));
    heights.add(Math.min(top,cut.top));
  }
  const levels=[...heights].sort((a,b)=>a-b);
  const tris=THREE.ShapeUtils.triangulateShape(ring.map(([x,z])=>new THREE.Vector2(x,z)),[])
    .map(t=>t.map(i=>[ring[i][0],0,ring[i][1]]));
  for(let i=1;i<levels.length;i++){
    const bottom=levels[i-1],ceiling=levels[i];
    const cuts=record.openings.filter(q=>q.base<ceiling&&q.top>bottom);
    if(!cuts.length){add(ring,bottom,ceiling);continue;}
    let polys=tris;
    for(const q of cuts)polys=polys.flatMap(p=>subtract(p,q.sides));
    for(const p of polys) {
      const outline=p.map(([x,,z])=>[x,z]);
      if(Math.abs(ringArea(outline))>1e-6)add(outline,bottom,ceiling);
    }
  }
}

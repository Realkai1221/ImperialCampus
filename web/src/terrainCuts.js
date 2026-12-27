// Cut a small number of convex (XZ) openings in the regular LiDAR mesh.
// Interpolate the original triangles, including their UVs. The ground away
// from the affected cells keeps its original topology and terrain normals.
import * as THREE from 'three';

export function cutLightwells(geometry,grid,holes) {
  if(!holes?.length)return;
  const {step,x0,z0,nx,nz}=grid;
  const changed=new Map();
  for(const ring of holes) {
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const west=Math.max(0,Math.floor((Math.min(...xs)-x0)/step));
    const east=Math.min(nx-2,Math.floor((Math.max(...xs)-x0)/step));
    const north=Math.max(0,Math.floor((Math.min(...zs)-z0)/step));
    const south=Math.min(nz-2,Math.floor((Math.max(...zs)-z0)/step));
    const planes=ring.map(([x,z],k)=>{
      const [tx,tz]=ring[(k+1)%ring.length];
      const [px,pz]=ring[(k+2)%ring.length];
      const side=([a,,b])=>(tz-z)*(a-x)-(tx-x)*(b-z);
      const s=Math.sign(side([px,0,pz]));
      return p=>s*side(p);
    });
    for(let z=north;z<=south;z++)for(let x=west;x<=east;x++) {
      const index=6*(x+z*(nx-1));
      if(!changed.has(index))changed.set(index,[]);
      changed.get(index).push(planes);
    }
  }
  if(!changed.size)return;
  const positions=geometry.attributes.position,uv=geometry.attributes.uv;
  const indices=geometry.index.array;
  const p=[],t=[],faces=[];
  function subtract(poly,planes) {
    // If the entire polygon is outside one half-space there is no cut.
    if(planes.some(test=>poly.every(v=>test(v)<=0))) return [poly];
    const parts=[];
    for(const test of planes) {
      const outside=[],inside=[];
      for(let i=0;i<poly.length;i++) {
        const a=poly[i],b=poly[(i+1)%poly.length],da=test(a),db=test(b);
        if(da<=0)outside.push(a);
        if(da>=0)inside.push(a);
        if(da*db<0) {
          const v=a.map((x,j)=>x+(b[j]-x)*da/(da-db));
          v[5]=-1;
          outside.push(v);
          inside.push(v);
        }
      }
      if(outside.length>=3)parts.push(outside);
      poly=inside;
      if(poly.length<3)break;
    }
    return parts;
  }
  const index=v=>{
    if(v[5]===-1) {
      v[5]=positions.count+p.length/3;
      p.push(v[0],v[1],v[2]);
      t.push(v[3],v[4]);
    }
    return v[5];
  };
  const offsets=[...changed.keys()].sort((a,b)=>a-b);
  for(const start of offsets)for(let k=start;k<start+6;k+=3) {
    const tri=[0,1,2].map(j=>{
      const i=indices[k+j];
      return [positions.getX(i),positions.getY(i),positions.getZ(i),uv.getX(i),uv.getY(i),i];
    });
    let polys=[tri];
    for(const planes of changed.get(start))polys=polys.flatMap(poly=>subtract(poly,planes));
    for(const poly of polys)for(let i=2;i<poly.length;i++)faces.push(index(poly[0]),index(poly[i-1]),index(poly[i]));
  }
  for(const [name,attr,values] of [['position',positions,p],['uv',uv,t]]) {
    const a=new Float32Array(attr.array.length+values.length);
    a.set(attr.array);
    a.set(values,attr.array.length);
    geometry.setAttribute(name,new THREE.BufferAttribute(a,attr.itemSize));
  }
  const out=new Uint32Array(indices.length-6*offsets.length+faces.length);
  let from=0,to=0;
  for(const end of offsets) {
    out.set(indices.subarray(from,end),to);
    to+=end-from;
    from=end+6;
  }
  out.set(indices.subarray(from),to);
  out.set(faces,out.length-faces.length);
  geometry.setIndex(new THREE.BufferAttribute(out,1));
}

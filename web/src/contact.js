// Soft contact under furniture, balusters and planters, including in the
// shade where a directional light cannot cast a shadow. One batch per area.
import * as THREE from 'three';

export function contacts() {
  const positions=[],colours=[],index=[];
  function shade(at,level,x,z,w,d,strength=.42,steps=6) {
    const base=positions.length/3;
    for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++) {
      const s=i*2/steps-1,t=j*2/steps-1;
      const u=x+s*w/2,v=z+t*d/2;
      const [wx,wz]=at(u,v);
      const h=typeof level==='function'?level(u,v):level;
      positions.push(wx,h+.004,wz);
      const falloff=Math.max(0,1-s**4-t*t);
      colours.push(.012,.011,.009,strength*falloff*falloff);
      if(i<steps&&j<steps) {
        const a=base+j*(steps+1)+i,b=a+steps+1;
        index.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  function mesh(name) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,4));
    geo.setIndex(index);
    const material=new THREE.MeshBasicMaterial({
      vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,
      forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    });
    const m=new THREE.Mesh(geo,material);
    m.name=name;
    m.renderOrder=-2;
    return m;
  }
  return {shade,mesh};
}

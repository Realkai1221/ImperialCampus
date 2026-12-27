// Three storeys of vertical glass louvres over the projecting library entrance.
// The thin edges face Queen’s Lawn. Both returns follow the quarter circles
// of the door glazing below. Dimensions and counts are visual estimates.
import * as THREE from 'three';
import { buildingUniforms, rgb } from './geom.js';

const levels=[3.924,7.608,11.31,15.006];
const half=3.55, radius=.66;
const bronze='#484548', shadow='#343b3b', alloy='#84979a';

function finMaterial() {
  // Separate geometry for each blade gives real parallax and open gaps.
  // Vary the edge reflection and the transmission of light through the
  // frosted face without needing to sort intersecting transparent panes.
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=> 'library-screen-v1';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,buildingUniforms);
    const header='varying vec2 vBlade;\n';
    shader.vertexShader=header+'attribute vec2 blade;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nvBlade=blade;');
    shader.fragmentShader=header+`
      uniform vec3 uSkyTop, uSkyHorizon;
      uniform float uNight;
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float dist=min(vBlade.y,1.-vBlade.y);
      float fade=max(fwidth(vBlade.y),.0002);
      float clip=1.-smoothstep(.008-fade,.009+fade,dist);
      float seat=1.-smoothstep(.012,.062,dist);
      float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
      float shine=.085+.37*grazing*grazing;
      float light=smoothstep(.02,.98,vBlade.y);
      vec3 sky=mix(uSkyHorizon,uSkyTop,.18+.42*light);
      diffuseColor.rgb*= (.78+.2*light+.11*vBlade.x)*(1.-.37*seat);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.157,.139),clip);
      totalEmissiveRadiance+= (sky*shine*vec3(.66,.8,.82)+vec3(.063,.075,.078)*uNight)
          *(.2+.69*vBlade.x)*(1.-.71*seat);
    `);
  };
  return mat;
}

export function buildLibraryScreen(group,batch,f,frame,low) {
  const {box,at}=f;
  // Recess the dark curtain wall to reveal the backs of the fins from
  // oblique views. The highest screen stands clear of the lower return.
  box('#27343a',0,9.326,-2.738,7.41,10.874,4.36);
  box('#2b3437',0,3.894,-2.56,7.95,.065,4.945);
  box('#6f7978',0,14.956,-2.57,7.993,.106,4.902);
  const sides=[{face:f,width:7.1,panes:5}];
  for(const sign of [-1,1]) {
    const p=at(sign*4.21,0,-2.619);
    sides.push({face:frame(batch,p.x,p.y,p.z,f.a+sign*Math.PI/2),width:3.918,panes:3});
  }
  const pos=[],col=[],blade=[],idx=[];
  const face=(a,b,c,d,tint,x1,x2)=>{
    const i=pos.length/3, tone=rgb(tint);
    for(const p of [a,b,c,d]) {
      pos.push(p.x,p.y,p.z);
      col.push(...tone);
    }
    blade.push(x1,0,x2,0,x2,1,x1,1);
    idx.push(i,i+1,i+2,i,i+2,i+3);
  };
  function louvre(u,v,turn) {
    const c=Math.cos(turn),s=Math.sin(turn);
    const pt=(x,y,z)=>at(u+x*c+z*s,y,v-x*s+z*c);
    for(let i=0;i<3;i++) {
      const y=levels[i]+.028, top=levels[i+1]-.039;
      const tint=i===0 ? '#8ba9ac' : i===1 ? '#96b5b9' : '#a1bdc1';
      const edge=(a,z,b,w,tone,t1,t2)=>face(pt(a,y,z),pt(b,y,w),pt(b,top,w),pt(a,top,z),tone,t1,t2);
      edge(-.047,-.238,-.047,.075,tint,.05,.9);
      if(low) {
        edge(-.047,.075,.047,.075,'#b4ced1',.91,.89);
      } else {
        edge(-.047,.075,-.032,.092,'#c8dbdc',.93,1);
        edge(-.032,.092,.032,.092,'#abc6c8',1,.97);
        edge(.032,.092,.047,.075,'#83a1aa',.95,.83);
      }
      edge(.047,.075,.047,-.238,tint,.84,.05);
    }
  }
  for(const {face:wall,width,panes} of sides) {
    const w=width/2;
    for(let i=0;i<3;i++) {
      const start=levels[i], end=levels[i+1];
      wall.glass(-w,w,start+.073,end-.222,-.412,panes,'#263d45');
      wall.box(shadow,0,end-.178,-.375,width,.26,.1);
      if(!low) {
        for(let j=0;j<=panes;j++)
          wall.box(bronze,-w+width*j/panes,(start+end)/2,-.362,.043,end-start,.077);
        wall.box('#bac5be',0,end-.34,-.367,width,.033,.054);
      }
    }
    for(const y of levels) {
      wall.box(shadow,0,y,-.183,width,.073,.502);
      wall.box(alloy,0,y+.023,.068,width,.037,.023);
    }
  }
  for(let i=0;i<32;i++) louvre(-half+(i+.5)*2*half/32,0,0);
  for(const sign of [-1,1]) {
    for(let i=0;i<18;i++) louvre(sign*4.21,-.66-(i+.5)*3.918/18,sign*Math.PI/2);
    const n=5;
    for(let i=0;i<n;i++) {
      const t=(i+.5)*Math.PI/(2*n);
      const x=sign*(half+radius*Math.sin(t)),z=radius*(Math.cos(t)-1);
      louvre(x,z,sign*t);
      const arc=(r,y,w,h,d,tone)=>box(tone,sign*(half+r*Math.sin(t)),y,r*Math.cos(t)-radius,w,h,d,sign*t);
      // Tangential dark glazing behind each of the five radial blades.
      arc(.329,9.441,.169,11.07,.141,'#2e414a');
      for(const y of levels) arc(.485,y,.241,.079,.497,bronze);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  geometry.setAttribute('blade',new THREE.Float32BufferAttribute(blade,2));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const fins=new THREE.Mesh(geometry,finMaterial());
  fins.name='Abdus Salam Library · glass fins';
  fins.receiveShadow=true;
  fins.castShadow=!low;
  group.add(fins);
}

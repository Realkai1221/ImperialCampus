// Square edge grating at Dalby Court, with the vertical blades deeper
// than the cross strips. Filter each of the strips in screen space. A
// real grid of rods at this spacing would sparkle or disappear on phones.
import * as THREE from 'three';

export function grating() {
  const pos=[],uv=[],index=[];
  function panel(a,b,y0,y1) {
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]),i=pos.length/3;
    for(const [p,y,k] of [[a,y0,0],[b,y0,len],[b,y1,len],[a,y1,0]]) {
      pos.push(p[0],y,p[1]);
      uv.push(k,y);
    }
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  function mesh() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(index);
    g.computeVertexNormals();
    const m=new THREE.MeshLambertMaterial({
      color:'#b1b8b8',side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    });
    m.customProgramCacheKey=()=>'galvanised-square-mesh-1';
    m.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec2 vGrid;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvGrid=uv;');
      shader.fragmentShader='varying vec2 vGrid;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 size=vec2(.045,.094);
        vec2 g=vGrid/size;
        vec2 px=max(fwidth(g),vec2(.001));
        vec2 x=abs(fract(g+.5)-.5);
        vec2 line=clamp((.059-x)/px+.5,vec2(0.),min(vec2(1.),.118/px));
        line=mix(line,vec2(.118),smoothstep(.56,1.,px));
        float angle=clamp(abs(dot(normalize(vViewPosition),normalize(vNormal))),0.,1.);
        float face=max(line.x,line.y);
        float depth=.177+.594*sqrt(max(0.,1.-angle*angle));
        diffuseColor.a=mix(depth,1.,face);
        diffuseColor.rgb*=mix(.36+.225*angle,1.18,face);
      `);
    };
    const grid=new THREE.Mesh(g,m);
    grid.name='Dalby Court · galvanised grating';
    grid.receiveShadow=true;
    return grid;
  }
  return {panel,mesh};
}

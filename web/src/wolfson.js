// Sir Ernst Chain Building, north elevation and Falmouth Gate return.
// Use the same street axes as chemistry.js so the two sides of the shared
// entrance meet. U runs east along the road and V increases into the block.
import * as THREE from 'three';
import { buildingUniforms } from './geom.js';
import { roomPane } from './glazing.js';

const NAME='Sir Ernst Chain Building - Wolfson Laboratories';
const yaw=.117, c=Math.cos(yaw), s=Math.sin(yaw);
const at=(u,v)=>[c*u+s*v,58.5-s*u+c*v];
const west=-107.84, east=-62.70, front=-5.34;
const count=32, bay=(east-west)/count, stepAt=27, recess=.193;
const ledge=1.965, storey=3.998;
const frameColour='#232a2b', charcoal='#434b4b';

export function prepareWolfson(data) {
  const block=data.buildings.find(b=>!b.m && data.facades?.[b.fs]?.name===NAME);
  if(!block || block.walkwayShell) return;
  // Keep the footprint on the map and the physics outline. The stepped
  // front 5.5 m of the block is drawn separately, including its roof.
  const back=block.r[0].slice();
  const i=back.findIndex((x,n)=>n%2===0 && x===-107.7 && back[n+1]===66);
  if(i<0) return;
  back.splice(i,4,...at(west,.04),...at(east,.04));
  block.walkwayShell=[{...block,r:[back],c:'#888781',rc:'#918f87',w:0}];
  // The map's nearest point lay on the blind plinth. The west pair of
  // automatic doors shares the stair with Chemistry to its east.
  for(const e of data.entrances || []) if(e.n===NAME) {
    [e.x,e.z]=at(-60.43,-.36);
    e.a=yaw-Math.PI;
  }
  // Thin planted stem beside the lamp. The small crown uses the same
  // seasonal shading and winter branches as the rest of the campus.
  data.trees?.push(...at(-63.65,-7.239),5.91,.912);
  for(const target of data.dash || []) if(target.n===NAME) [target.x,target.z]=at(-60.43,-7.23);
}

export function addWolfson(ctx,frame) {
  const f=frame({...ctx,glass:ctx.mirror},0,58.5,yaw);
  const sideGlass=frame(ctx,0,58.5,yaw);
  const {trim,pane,solid}=f;
  const split=west+bay*stepAt, low=ctx.world.quality==='low';
  for(const [lo,hi,levels] of [[west,split,6],[split,east,5]]) {
    const mid=(lo+hi)*.5, w=hi-lo, roof=ledge+storey*levels;
    const offset=levels===5 ? recess : 0;
    const face=front+offset;
    trim('#656a68',mid,roof/2-.36,-2.51+offset/2,w,roof+.72,5.16-offset);
    trim('#273032',mid,(ledge+roof)/2,face+.137,w,roof-ledge,.261);
    trim('#cecfc7',mid,roof+.035,face+.105,w+.04,.142,.56);
    trim('#dadbd4',mid,roof+.124,face+.105,w+.072,.044,.616);
    for(let floor=0;floor<=levels;floor++) {
      // One slim joint per floor. The milky band below each sill is
      // part of the glass and has no second rail around it.
      trim(frameColour,mid,ledge+storey*floor,face-.056,w,.059,.167);
    }
  }
  // The last floor steps back at the Chemistry end. A solid cheek returns
  // from the higher bank to the recessed laboratory behind the low roof.
  const yStep=ledge+storey*5, strip=east-split;
  trim('#282f30',split+.019,11.85,front+.044,.092,20.205,.352);
  trim('#888a84',split+.022,yStep+1.994,-2.616,.119,3.986,5.49);
  trim('#c9ccc6',split+.027,yStep+4.089,-2.616,.222,.099,5.592);
  trim('#ebece5',split+strip/2,yStep+.116,-.053,strip,.186,.223);
  for(let i=0;i<count-stepAt;i++) {
    const x=split+(i+.5)*bay;
    trim(charcoal,x,yStep+1.636,-.021,bay-.013,3.12,.239);
    pane('#53716c',x,yStep+1.66,-.149,bay-.082,2.918,.04);
  }
  // Cladding below the curtain wall continues right up to the steps.
  // Tall vertical joints separate the pink-grey stone panels.
  trim('#807875',(east+west)/2,.79,front+.063,east-west,2.28,.252);
  trim('#565451',(east+west)/2,.024,front-.06,east-west,.332,.148);
  for(let i=0;i<count;i++) {
    const x=west+bay*(i+.5), levels=i<stepAt?6:5;
    const face=front+(i<stepAt?0:recess);
    trim(['#c9bdb5','#d0c3b9','#d2c6bd','#cec2bb'][i%4],x,1.042,front-.061,bay-.014,1.745,.112);
    for(let j=0;j<levels;j++) {
      const k=(i*13+j*11+Math.floor(i/3))%17;
      const tint=['#769692','#839a99','#839891','#809494','#779191'][k%5];
      pane(roomPane(tint,k<5),x,ledge+(j+.5)*storey,face-.019,bay-.022,storey-.025,.038);
    }
  }
  for(let i=0;i<=count;i++) {
    const x=west+bay*i, h=storey*(i<=stepAt?6:5);
    const face=front+(i<=stepAt?0:recess);
    trim(frameColour,x,ledge+h*.5,face-.077,.053,h,.136);
    if(!low) trim('#48504f',x+.016,ledge+h*.5,face-.146,.012,h,.008);
  }
  trim('#aaa9a1',split+strip*.5,1.94,front+.063,strip,.043,.341);
  // Black street rail, bolted into the plinth through short brackets.
  const rail=front-.243;
  for(const y of [.364,.945]) trim('#202423',(west+east)*.5,y,rail,east-west,.046,.053);
  for(let i=0;i<=16;i++) {
    const u=west+i*2*bay;
    trim(frameColour,u,.65,rail,.049,.674,.049);
    for(const y of [.355,.935]) trim('#2a2e2b',u,y,rail+.08,.047,.047,.158);
  }
  // Raised spring bed on the west cheek of the stairs.
  const cx=-63.65, cz=-6.533;
  trim('#a6a49e',cx,.229,cz,1.013,.556,2.126);
  trim('#d1ccc1',cx,.497,cz,1.041,.078,2.145);
  trim('#3c372b',cx,.54,cz,.873,.024,1.953);
  solid(cx,cz,1.013,2.13,.545);
  const flower=new THREE.IcosahedronGeometry(1,0);
  for(let i=0;i<7;i++) {
    const z=cz-.819+i*.27;
    const [xw,zw]=at(cx+.08*Math.cos(2*i),z);
    ctx.bushes.push([xw,.59,zw,.255,i%3?'#597232':'#797d38']);
    for(let j=0;j<5;j++){
      const x=cx+(j-2)*.144, v=z+.079*Math.sin(i+j*4), h=.78+.065*Math.sin(i*5+j);
      trim('#446126',x,.61,v,.013,(h-.61)*2,.013);
      f.detail((j+i)%3?'#db4038':'#fffde2',x,h,v,.045,.065,.042,flower);
    }
  }
  // Mesh and collision line meet the pavement even where the mapped
  // front edge drifts a few centimetres behind the glazing.
  solid((west+east)/2,front+.062,east-west,.356,ledge+storey*5);
  solid(west-.17,-2.091,.364,4.409,1.98);
  // Return alongside the raised landing. Allow a clear view of the two
  // door pairs across the whole width of the steps.
  for(let i=0;i<4;i++) {
    const v=front+.826+i*1.302;
    trim('#cdc2b8',east+.045,.875,v,.11,2.103,1.293);
    for(let j=0;j<5;j++) sideGlass.pane('#688787',east+.039,ledge+(j+.5)*storey,v,.064,storey-.045,1.276);
    trim(frameColour,east+.075,ledge+2.5*storey,v-.651,.166,5*storey,.054);
  }
  for(let j=0;j<=5;j++) trim(frameColour,east+.079,ledge+j*storey,-2.56,.151,.058,5.246);
  trim('#e0e2df',east+.064,yStep+.083,-2.663,.223,.131,5.512);

  // West return on Armstrong Road. Narrow horizontal glass strips reveal
  // the stairwell between the tall bronze-grey cladding panels.
  trim('#e7e6df',west-.074,13.944,front+.075,.279,24.27,.236);
  trim('#d4d5ce',west-.077,26.033,-2.164,.248,.172,6.425);
  trim('#595853',west-.034,13.978,-2.082,.111,24.048,6.255);
  for(let i=0;i<4;i++){
    const v=-4.63+i*1.102;
    trim(['#827e74','#8c877b','#817b72','#868379'][i],west-.123,13.98,v,.128,24.044,1.072);
    trim('#b1ada4',west-.192,13.98,v-.524,.017,24.044,.024);
    trim('#504e4a',west-.192,13.98,v+.492,.017,24.044,.061);
  }
  for(let floor=0;floor<6;floor++){
    for(let k=0;k<4;k++){
      const y=ledge+storey*(floor+(k+.5)/4);
      sideGlass.pane(roomPane(k===0?'#637377':'#668183',k!==0 && floor%2===0),west-.123,y,.139,.099,storey/4-.044,1.744);
      trim('#4c5151',west-.153,y-storey/8,.139,.138,.047,1.776);
    }
  }
  for(const v of [-.754,1.02]) trim('#c7cbc9',west-.157,13.95,v,.147,24.028,.075);
  trim('#b3aca4',west-.09,.83,-2.11,.196,2.198,6.42);
  trim('#333b3a',west-.207,1,-2.091,.109,1.889,4.33);
  for(let j=0;j<18;j++) trim('#e1dfd4',west-.281,.176+j*.096,-2.091,.133,.054,4.327);
  for(let j=-2;j<=2;j++) trim('#d1d1c9',west-.311,1,-2.091+j*1.082,.147,1.897,.055);
  for(const y of [.068,1.929]) trim('#f3f4e8',west-.318,y,-2.091,.126,.091,4.416);
}

// Project reflected rays onto the opposite library wall. Vary the angle
// slightly across sealed panes so the image breaks at the slim joints.
// Reconstruct the backing bands, blinds and ceiling lights in this pass.
export function laboratoryGlass(low) {
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>'wolfson-library-3-'+low;
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,buildingUniforms);
    const decl='varying vec3 labPoint;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlabPoint=position;');
    shader.fragmentShader=decl+`uniform vec3 uSkyHorizon,uSkyTop,uSunDir,uSunCol;
      uniform float uNight,uSunAmt;
      ${low?'#define SIMPLE_LABS':''}
      float labNoise(vec2 p) {
        vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
        h+=dot(h,h.yzx+19.19);
        return fract((h.x+h.y)*h.z);
      }
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 axis=vec2(.99241,-.12297), south=vec2(-axis.y,axis.x);
      vec2 delta=labPoint.xz-vec2(-88.2,43.95);
      float cosine=max(.04,-dot(ray.xz,south));
      float path=(dot(delta,south)-.365)/cosine;
      vec2 hit=vec2(dot(axis,delta+ray.xz*path),labPoint.y+ray.y*path);
      vec2 paneLocation=vec2(dot(labPoint.xz-vec2(0.,58.5),vec2(.993164,-.116733))+107.84,
                       labPoint.y-1.965)/vec2(1.410625,3.998);
      vec2 grid=floor(paneLocation), panel=fract(paneLocation);
      float variation=labNoise(grid), room=labNoise(vec2(floor(grid.x/3.),grid.y));
      vec2 bend=sin(panel*6.283185)*(.015+.11*variation);
      hit+=bend+vec2(variation-.5,room-.5)*.12;
      float pixel=clamp(max(fwidth(hit.x),fwidth(hit.y)),.024,.58);
      float slot=abs(fract(hit.x/1.713)-.5);
      float solid=smoothstep(.101-pixel*.42,.109+pixel*.42,slot);
      // Two storeys of precast fins. Two silver-framed glazed floors
      // turn the corner at the same level as the Queen's Lawn elevation.
      float fins=step(4.26,hit.y)*step(hit.y,12.24);
      float lintel=step(3.25,hit.y)*step(hit.y,4.26)+step(12.24,hit.y)*step(hit.y,13.30);
      float upperPost=abs(fract(hit.x/2.398+.5)-.5);
      float bar=step(13.30,hit.y)*max(1.-smoothstep(.009,.024+pixel*.1,upperPost),
        1.-smoothstep(.11,.163+pixel*.2,abs(hit.y-15.98)));
      vec3 wall=mix(vec3(.194,.252,.254),vec3(.82,.79,.69),
        clamp(mix(.21*step(slot,.03),solid,fins)+lintel+.53*bar,0.,1.));
      wall*=.38+.62*smoothstep(.4,13.,hit.y);
      float mask=(1.-smoothstep(23.84-pixel,23.99+pixel,abs(hit.x)))*
        (1.-smoothstep(19.7-pixel,19.8+pixel,hit.y));
      vec3 sky=mix(uSkyHorizon,uSkyTop,sqrt(max(ray.y,0.)));
      vec3 exterior=mix(sky*mix(.19,1.,smoothstep(1.,12.,hit.y)),wall*uSkyHorizon,mask);
      // Pale spandrels align with the floors. The frosted base of the
      // street level is deeper. Unbroken glass continues over them.
      float height=panel.y*3.998;
      float backing=1.-smoothstep(.83,.88,height);
      float lower=1.-step(1.,grid.y);
      float frit=lower*(1.-smoothstep(1.21,1.24,height));
      float blind=step(.76,room)*smoothstep(1.1+variation,1.14+variation,height);
      float light=step(.001,diffuseColor.r);
      float edge=pow(clamp(1.-cosine,0.,1.),3.);
      float inside=panel.y+ray.y/max(.14,cosine)*.4;
      float lamp=(1.-smoothstep(.012,.026,abs(inside-.869)))*step(.14,panel.x)*step(panel.x,.88);
      #ifndef SIMPLE_LABS
        float nearPane=1.-smoothstep(.004,.018,fwidth(panel.y));
        frit*=.82+.18*nearPane*sin(panel.x*527.)*sin(height*364.);
        blind*=.86+.14*nearPane*cos(height*97.);
        // A darker interior gap below the ceilings.
        exterior*=1.-.09*step(.78,inside)*step(inside,.844);
      #endif
      float lit=light*(1.-.9*backing)*(1.-.36*blind);
      diffuseColor.r=max(diffuseColor.r,.78*diffuseColor.g);
      diffuseColor.rgb*=.18+.1*backing;
      totalEmissiveRadiance+=exterior*vec3(.70,.95,.875)*(.39+.34*edge+.047*variation)
        + uSkyHorizon*vec3(.78,.92,.91)*(.027+.063*backing+.089*blind+.098*frit)
        + vec3(1.,.782,.494)*uNight*lit*(.31+lamp*.73+.19*room)
        + uSunCol*uSunAmt*pow(max(dot(ray,uSunDir),0.),320.);
    `);
  };
  return mat;
}

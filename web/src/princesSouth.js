// North elevation of Southside, looking over the south walk of Prince’s Gardens.
// u follows the frontage east from Falmouth, v projects towards the square.
// See docs/princes-south.md for survey positions and approximate dimensions.
import * as THREE from 'three';
import {elevation,reflectWindows} from './reflections.js';
import {BOX, CYL, buildingUniforms} from './geom.js';

const length=Math.hypot(99.7,13.8), c=99.7/length, s=13.8/length;
const angle=Math.atan2(s,c), roof=21.5;
const at=(u,v)=>[254.4+c*u-s*v,-30.3-s*u-c*v];
const halls=['Falmouth Hall','Tizard Hall','Selkirk Hall'];
const frame='#302d2b', charcoal='#272728', silver='#b2b6b4';
const sides=[-1,1];

export function preparePrincesSouth(data) {
  // The laser returns along the garden edge run flat all the way to the
  // parapet. The three higher returns are individual roof enclosures.
  for(const b of data.buildings) {
    const f=data.facades?.[b.fs];
    if(!halls.includes(f?.name))continue;
    b.rs=0;
    b.h=roof-b.b;
    f.recess=0;
  }
}

// Split joints in large sawn panels. A slight darkening below each sill
// makes the depth of the stone piers legible in shade and on low detail.
function limestone(low) {
  const m=new THREE.MeshLambertMaterial();
  if(low)return m;
  m.customProgramCacheKey=()=>'princes-south-limestone-v1';
  m.onBeforeCompile=shader=>{
    const v='varying vec3 vStone;\n';
    shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvStone=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader=v+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=vec2(dot(vStone.xz-vec2(254.4,-30.3),vec2(.99056,-.1371)),vStone.y);
      float dp=max(.0001,length(fwidth(p)));
      float j=abs(fract((p.y-4.55)/.94+.5)-.5)*.94;
      float joint=1.-smoothstep(.003,.006+.62*dp,j);
      vec2 st=floor(p*83.);
      float speck=fract(52.982*fract(dot(st,vec2(.06711,.01761))))-.5;
      float shade=sin(21.*p.x+.31*p.y)*cos(3.1*p.x+.17*p.y);
      diffuseColor.rgb*=.989+.025*shade+.14*speck*(1.-smoothstep(.006,.035,dp))
                           -.39*joint*min(1.,.013/dp);
    `);
  };
  return m;
}

// Two planes of trees, split at the lawn edge. Each plane stores a silhouette
// and a brightness channel. Mipmaps keep the small branches from scintillating
// when the reflection moves rapidly across the ground-floor panes.
function treeLine(trees,low,origin,tangent,inward) {
  const w=low?512:1024, h=w/4, scale=w/160;
  const pixels=new Uint8Array(w*h*4);
  let seed=619;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<trees.length;i+=4) {
    const x=trees[i]-origin.x, z=trees[i+1]-origin.y;
    const u=tangent.x*x+tangent.y*z, v=-inward.x*x-inward.y*z;
    if(u< -28 || u>122 || v<9 || v>87)continue;
    const top=trees[i+2], r=trees[i+3], channel=v<33?0:2;
    // A plane tree has a lighter trunk, high forks and a broken canopy.
    function disc(cx,cy,radius,colour) {
      const a=(cx+30)*scale,b=(cy+2)*scale,d=Math.max(.725,radius*scale);
      for(let j=Math.max(0,Math.ceil(b-d));j<=Math.min(h-1,b+d);j++) {
        const dx=Math.sqrt(Math.max(0,d*d-(j-b)*(j-b)));
        for(let k=Math.max(0,Math.ceil(a-dx));k<=Math.min(w-1,a+dx);k++) {
          const offset=(j*w+k)*4+channel;
          pixels[offset]=255;
          // Fine crown variation remains fixed to the reflected tree.
          const grain=Math.sin(14.721*k+31.973*j)*15842.71;
          const speck=grain-Math.floor(grain);
          pixels[offset+1]=Math.min(255,colour*(.63+.67*speck));
        }
      }
    }
    for(let y=0;y<top*.56;y+=.13)
      disc(u+.025*y,y,.075*r*(1.-y/top),74);
    for(let j=0;j<20;j++) {
      const t=random()*Math.PI*2, l=Math.sqrt(random());
      const dx=.88*r*l*Math.cos(t);
      const cy=top*.685+top*.236*l*Math.sin(t);
      if(j<9)for(let k=0;k<70;k++)
        disc(u+.01*top+dx*k/70,top*.36+(cy-top*.36)*k/70,.21-.146*k/70,42);
      const shade=69+random()*81+cy*2;
      disc(u+dx,cy,.385*r,shade);
      for(let k=0;k<48;k++) {
        const a=random()*Math.PI*2, d=r*.54*random();
        disc(u+dx+d*Math.sin(a),cy+d*Math.cos(a),.08+.44*random(),shade*.47+random()*112);
      }
    }
  }
  const tex=new THREE.DataTexture(pixels,w,h);
  tex.generateMipmaps=true;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// Project a tree line onto the moving reflection ray. The blinds sit on
// the room side so their slats shift relative to the exterior mullions.
// Shared by the two garden-facing wings. Both use uv.x across each pane,
// plus a blind attribute with its tint and bottom edge in world metres.
const eastWall=elevation([323.79,-173.6],[330.58,-57.4],1.86,24.61);
const southWall=elevation([354.12,-44.26],[254.4,-30.46],1.32,21.5);
const treeTextures=new WeakMap();
export function glazing(low,trees,east=false) {
  const origin=east?new THREE.Vector2(323.9,-173.6):new THREE.Vector2(254.4,-30.3);
  const tangent=east?new THREE.Vector2(.05842,.99829):new THREE.Vector2(c,-s);
  const inward=east?new THREE.Vector2(.99829,-.05842):new THREE.Vector2(s,c);
  const m=new THREE.MeshLambertMaterial();
  const key=(east?'east':'south')+(low?'512':'1024');
  const cache=treeTextures.get(trees)??{};
  const park=cache[key]??=treeLine(trees||[],low,origin,tangent,inward);
  if(trees)treeTextures.set(trees,cache);
  m.customProgramCacheKey=()=>'princes-gardens-windows-v4-'+low;
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,buildingUniforms,{
      uGarden:{value:park},uGardenOrigin:{value:origin},
      uGardenTangent:{value:tangent},uGardenInward:{value:inward}
    });
    const v='varying vec4 vPane;\nvarying vec2 vBlind;\n';
    shader.vertexShader=v+'attribute vec2 blind;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvPane=vec4(position,uv.x);vBlind=blind;');
    shader.fragmentShader=v+`
      uniform sampler2D uGarden;
      uniform vec2 uGardenOrigin, uGardenTangent, uGardenInward;
      uniform float uNight;
      uniform vec3 uSkyTop, uSkyHorizon;
    `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 ray=normalize(vPane.xyz-cameraPosition);
      float facing=max(.09,dot(ray.xz,uGardenInward));
      float tilt=ray.y/facing;
      float slope=dot(ray.xz,uGardenTangent)/facing;
      vec2 wall=vec2(dot(vPane.xz-uGardenOrigin,uGardenTangent),vPane.y);
      vec2 direction=vec2(slope,tilt);
      vec2 projected=wall+direction*67.;
      vec3 sky=mix(uSkyHorizon,uSkyTop,sqrt(max(ray.y,.0)));
      // Hazy distant windows between trunks, with the grass and terrace below.
      vec2 cell=abs(fract(projected/vec2(3.06,3.57))-.5);
      float mullion=smoothstep(.24,.36,max(cell.x,cell.y));
      vec3 back=mix(vec3(.063,.092,.121),vec3(.25,.247,.245),mullion);
      vec3 scene=mix(back,sky,smoothstep(12.,17.,projected.y));
      scene=mix(scene,vec3(.131,.207,.084),1.-smoothstep(.4,2.,projected.y));
      vec2 farTree=texture2D(uGarden,(wall+direction*51.+vec2(30.,2.))/vec2(160.,40.)).ba;
      vec2 nearTree=texture2D(uGarden,(wall+direction*21.+vec2(30.,2.))/vec2(160.,40.)).rg;
      scene=scene*(1.-farTree.x)+vec3(.079,.147,.059)*farTree.y;
      scene=scene*(1.-nearTree.x)+vec3(.088,.167,.061)*nearTree.y;
      scene=mix(scene,vec3(.174,.177,.17),1.-smoothstep(.6,.91,wall.y+tilt*12.));
      ${low?'':`
      vec2 bow=.0017*sin(vec2(vPane.w*6.283,vPane.y*1.94));
      scene=throughWindow(vPane.xyz,scene,bow);
      `}
      float h=vPane.y+clamp(tilt,-1.6,1.6)*.18;
      float r=vBlind.x;
      float slat=.0;
      ${low ? '' : `
        slat=.14*cos(h*145.)*(1.-smoothstep(.008,.05,fwidth(h)));
      `}
      float blind=smoothstep(vBlind.y-.024,vBlind.y+.024,h);
      vec3 shade=mix(vec3(.22,.24,.222),vec3(.60,.543,.34),r)*(.85+slat);
      vec3 interior=mix(vec3(.047,.061,.064),shade,blind);
      float nightLamp=step(.68,r)*uNight;
      float edge=smoothstep(.0,.06,min(vPane.w,1.-vPane.w));
      diffuseColor.rgb=interior*(.38+.42*edge);
      totalEmissiveRadiance+=scene*(.225+.307*pow(1.-min(1.,facing),2.))*(1.-.88*uNight)
        +vec3(1.,.745,.416)*nightLamp*(.15+.25*blind);
    `);
  };
  return low ? m : reflectWindows(m,[east?eastWall:southWall]);
}

// Atlas in a single batch for the freestanding entrance boards and lintels.
function signs(batch) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const vertex=[],uv=[];
  ctx.fillStyle='#333f51';ctx.fillRect(0,0,1024,512);
  ctx.textAlign='left';
  const label=(word,x,y,size,w)=>{
    ctx.fillStyle='#ffffff';
    ctx.font='500 '+size+'px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(word,x,y,w);
  };
  for(const [i,name] of ['Falmouth','Tizard','Selkirk'].entries()) {
    label(name,i*256+16,72,61,225);
    label('Hall',i*256+16,141,61,225);
    label('Imperial College',i*256+16,277,24,225);
    label('London',i*256+16,306,24,225);
  }
  ctx.fillStyle='#29292a';ctx.fillRect(0,353,1024,157);
  ctx.textAlign='center';
  label('Imperial College Health Centre',512,426,62,960);
  label('Imperial College Dental Centre',512,497,58,930);
  function face(u,y,v,w,h,x0,y0,sx,sy) {
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      const [x,z]=at(u+(.5-i)*w,v);
      vertex.push(x,y+h*(j-.5),z);
      uv.push((x0+i*sx)/1024,1-(y0+(1-j)*sy)/512);
    }
  }
  return {face,finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertex,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    batch.add(g,new THREE.MeshLambertMaterial({map,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.25}),'Entrance boards');
  }};
}

function batches(world,group,trees) {
  const low=world.quality==='low', walls=[], steel=[], lamps=[];
  const transform=new THREE.Object3D();
  const position=[],uv=[],blind=[];
  function shape(list,col,u,y,v,w,h,d,tilt=0) {
    const [x,z]=at(u,v);
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    transform.rotation.set(0,angle,tilt);
    transform.updateMatrix();
    list.push([transform.matrix.clone(),col]);
  }
  function glass(u,v,b,t,w,drop,tint) {
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      const [x,z]=at(u+(.5-i)*w,v);
      position.push(x,j?t:b,z);
      uv.push(i,j);
      blind.push(tint,t-drop);
    }
  }
  function add(geo,material,name,cast=false,list=null) {
    const mesh=list?new THREE.InstancedMesh(geo,material,list.length):new THREE.Mesh(geo,material);
    if(list)list.forEach(([m,col],i)=>{
      mesh.setMatrixAt(i,m);
      mesh.setColorAt(i,new THREE.Color(col));
    });
    mesh.receiveShadow=true;
    mesh.castShadow=cast&&!low;
    mesh.name='Southside · '+name;
    group.add(mesh);
    return mesh;
  }
  function finish() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('blind',new THREE.Float32BufferAttribute(blind,2));
    g.computeVertexNormals();
    add(g,glazing(low,trees),'Garden reflections');
    add(BOX,limestone(low),'Limestone grid',true,walls);
    add(BOX,new THREE.MeshLambertMaterial(),'Reveals and railings',false,steel);
    const light=new THREE.MeshLambertMaterial({emissive:'#ffefce',emissiveIntensity:.25});
    add(CYL(1,1,1,12),light,'Recessed canopy lights',false,lamps);
    world.nightHooks.push(n=>{light.emissiveIntensity=.25+1.1*n;});
  }
  const solid=(u,v,w,d,b,t)=>world.addCollider(
    [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+i*w/2,v+j*d/2)),b,t);
  return {world,low,add,finish,glass,solid,stone:(...a)=>shape(walls,...a),
    bar:(...a)=>shape(steel,...a),lamp:(...a)=>shape(lamps,...a)};
}

const width=length/24, soffit=4.55, rise=(roof-soffit)/6;
function rooms(ctx) {
  const {bar,stone,glass,low}=ctx;
  // Six rows of bedrooms. The red returns sit inside the plane of the
  // limestone. Space between each guard and the glazing reads in profile.
  bar('#352f2d',length/2,13,.004,length,17,.18);
  for(let i=0;i<24;i++) {
    const u=(i+.5)*width;
    stone(i%3===0?'#d7d1c3':'#e4ded1',u-width*.5+.16,13,.67,.32,16.96,1.31);
    const w=width-.32, x=u+.16;
    const jamb=i%8===1 ? '#553930' : '#7c4335';
    for(const sign of sides)bar(jamb,x+sign*(w/2-.061),13,.476,.127,16.85,.701);
    bar('#59534f',x-.36,13,.204,.086,16.8,.19);
    // The lower two levels share one tall projecting panel.
    const offset=(i%8<4?1:-1)*.944;
    stone('#ebe7db',x+offset,soffit+rise-.084,1.146,1.52,rise*2-.231,.49);
    for(let j=0;j<6;j++) {
      const y=soffit+j*rise;
      const r=(i*13+j*17)%31/31;
      const drop=r<.21?.038:r<.61?.28+r*1.31:2.38;
      glass(x,.138,y+.2,y+rise-.093,w-.22,drop,r);
      stone('#e1dbca',x,y+.044,.588,w+.02,.304,1.08);
      bar('#645450',x,y+.228,.556,w-.21,.058,.886);
      bar('#5a382e',x,y+rise-.146,.409,w-.224,.117,.526);
      if(j===1) {
        const mid=x-offset*.934;
        bar(charcoal,mid,y+.328,1.172,1.905,.177,.626);
        bar(charcoal,mid,y+1.484,1.427,1.905,.071,.072);
        bar(frame,mid,y+.451,1.427,1.905,.058,.042);
        const count=low?9:19;
        for(let k=0;k<=count;k++)
          bar(frame,mid+1.866*(k/count-.5),y+.978,1.427,low?.033:.021,1.065,.039);
        for(const side of sides)
          bar(frame,mid+side*.939,y+1.481,1.083,.045,.064,.706);
      } else if(j>1) {
        stone('#ebe8de',x+offset,y+rise*.5-.111,1.16,1.521,rise-.263,.499);
        bar('#64635c',x+offset,y+rise-.138,.956,1.48,.19,.077);
      }
      if(!low) {
        bar(frame,x+.993,y+1.434,.182,.037,2.405,.102);
        bar(frame,x,y+1.032,.214,w-.22,.043,.082);
      }
    }
  }
  stone('#dfd9ca',length-.07,13,.67,.14,16.96,1.31);
  stone('#ddd7ca',length/2,soffit-.117,.723,length,.287,1.466);
  stone('#e9e3d7',length/2,roof-.059,.66,length,.289,1.386);
  bar('#393c40',length/2,roof+.096,.681,length,.141,1.538);
  for(const u of [6.6,39.97,73.43]) {
    bar('#777976',u,roof+.56,-7.94,4.12,1.22,3.65);
    bar('#555d60',u,roof+1.19,-7.94,4.26,.1,3.82);
    bar('#959490',u+4.67,roof+.399,-5.77,9.64,.8,2.146);
    if(!low)for(let i=0;i<7;i++)bar('#454948',u,roof+.23+i*.126,-6.102,3.6,.053,.059);
  }
}

// Horizontal rails stop short of the entrance bridges. Follow the terrain
// at both ends of each span, including the steeper slope by the mews.
function rail(ctx,a,b) {
  const {bar,world,solid,low}=ctx;
  const v=2.11, n=Math.ceil((b-a)/1.69);
  const y=u=>world.heightAt(...at(u,v))+.094;
  for(let i=0;i<=n;i++) {
    const u=a+(b-a)*i/n, h=y(u);
    bar(charcoal,u,h+.45,v,.052,1.32,.061);
    bar(silver,u,h+.037,v,.126,.054,.139);
  }
  for(let i=0;i<n;i++) {
    const l=a+(b-a)*i/n, r=a+(b-a)*(i+1)/n, x=(l+r)*.5;
    const h=(y(l)+y(r))*.5,w=Math.hypot(r-l,y(r)-y(l)),alpha=Math.atan2(y(r)-y(l),r-l);
    const count=low?5:9;
    for(let j=0;j<count;j++)bar('#515658',x,h+.14+.82*j/(count-1),v,w+.021,low?.024:.016,.025,alpha);
    bar(silver,x,h+1.082,v,w+.023,.049,.058,alpha);
    bar('#686969',x,h-.033,v,w+.031,.235,.216,alpha);
    // Block the narrow lightwell as well as the thin rail at its edge.
    solid(x,1.04,r-l+.008,2.36,h-1.6,h+1.108);
  }
}

function lobby(ctx,i,u,sign) {
  const {world,bar,stone,glass,solid,lamp,low}=ctx;
  const landing=world.heightAt(...at(u,2.895))+.119;
  const cap=Math.min(soffit-.39,landing+2.774);
  const span=cap-landing, mid=landing+span/2;
  // An almost flush bridge across the lightwell, with slender granite edges.
  stone('#afa99e',u,landing-.335,1.512,4.02,.67,2.895);
  const [x,z]=at(u,1.512);
  world.addPlatform({x,z,a:-angle,hu:2.01,hv:1.4475,y:landing});
  bar('#514e48',u,landing+.006,.935,2.205,.012,1.336);
  for(const side of sides) {
    const a=u+1.57*side;
    stone('#d2cabc',a,mid-.035,.599,.835,span-.058,.9);
    bar(frame,u+side*1.08,mid-.077,.335,.094,span-.152,.092);
    glass(u+side*.54,.289,landing+.03,cap-.118,.994,-.21,.13);
    bar(silver,u+side*.155,landing+1.128,.406,.03,.688,.039);
    for(const h of [.819,1.451])bar(silver,u+side*.155,landing+h,.343,.027,.024,.139);
    bar('#957e66',u+side*.564,landing+.1,.334,1.07,.151,.092);
    if(!low)for(const y of [.968,1.558])for(let k=0;k<11;k++)
      bar('#dbdacc',u+side*(.086+k*.09),landing+y,.306,.041,.039,.012);
  }
  bar(frame,u,mid-.08,.34,.072,span-.156,.084);
  bar(frame,u,cap-.144,.385,2.233,.159,.23);
  bar('#151b1c',u,cap-.217,.457,.35,.078,.097);
  // Deep return and underside, the dark lintel and two rows of downlights.
  bar('#222223',u,cap,1.565,4.25,.195,2.987);
  bar('#131516',u,cap+.092,3.025,4.326,.347,.104);
  bar('#62645e',u,cap+.267,1.551,4.336,.039,3.109);
  for(const v of [.914,2.382])for(const offset of [-1.27,0,1.27])lamp('#fff9ec',u+offset,cap-.1,v,.096,.015,.096);
  for(const side of sides)bar('#343537',u+side*2.02,mid-.035,1.533,.067,span-.06,2.81);
  bar('#303d52',u-1.572,mid-.034,1.949,.847,span-.061,1.908);
  if(i<3)sign.face(u-1.572,cap-.75,2.912,.844,1.14,i*256+2,2,252,348);
  else sign.face(u,cap+.096,3.081,4.18,.314,3,i===3?359:434,1018,75);
  bar('#444645',u+1.378,landing+1.263,1.068,.175,.342,.058);
  bar('#94bbbc',u+1.378,landing+1.351,1.102,.137,.107,.015);
  for(let j=0;j<4;j++)bar('#1d2426',u+1.378,landing+1.251-.038*j,1.102,.124,.017,.015);
  solid(u-1.585,1.534,.993,2.799,landing-.36,cap);
  solid(u+1.585,.657,.994,.978,landing-.36,cap);
  solid(u+2.023,1.911,.095,2.13,landing-.36,cap);
  solid(u,.106,2.39,.483,landing-.36,cap);
  solid(u,1.545,4.22,3.028,cap-.1,cap+.279);
}

function frontage(ctx,sign) {
  const {stone,bar,glass,world,low}=ctx;
  // Three residence entrances, with separate doors for the dental practice
  // and the health centre. One bay is left clear over each access bridge.
  const entrances=new Map([[2,0],[10,1],[18,2],[8,4],[16,3]]);
  bar('#292826',length/2,1.891,.057,length,5,.12);
  let start=.05;
  for(let i=0;i<24;i++) {
    const u=(i+.5)*width, g=world.heightAt(...at(u,0));
    const l=u-width*.5;
    stone('#ded8cc',l+.075,1.966,.453,.188,4.961,.85);
    if(entrances.has(i)) {
      rail(ctx,start,l+.041);
      start=l+width-.041;
      lobby(ctx,entrances.get(i),u,sign);
      continue;
    }
    // View down to the lower edge of the panes, between the pavement
    // handrail and the long row of full-height ground-floor windows.
    const t=4.196;
    stone('#635e56',u,g-.184,.463,width,.665,.772);
    for(const d of sides) {
      const r=((i*13+d+5)%11)/11;
      glass(u+d*width*.242,.693,g+.121,t,width*.48,1.324+2.867*r,r*.77+.136);
    }
    for(const j of [-1,0,1])bar(frame,u+j*(width/2-.093),(g+t)/2,.741,.074,t-g,.142);
    for(const h of [g+.162,3.398,t])bar(frame,u,h,.762,width,.079,.136);
    bar('#363737',u,3.65,.702,width-.232,.408,.088);
    const n=low?3:8;
    for(let j=0;j<n;j++)bar('#939593',u,3.488+.324*j/(n-1),.78,width-.236,.023,.047);
    bar('#423c37',u,4.259,.744,width,.122,.186);
  }
  rail(ctx,start,length-.06);
  stone('#ccc6b8',length-.062,1.974,.423,.157,4.962,.865);
}

export function buildPrincesSouth(world,data) {
  const group=new THREE.Group();
  group.name='Prince’s Gardens · Southside halls';
  if(!data.buildings.some(b=>data.facades?.[b.fs]?.name==='Tizard Hall'))return group;
  const ctx=batches(world,group,data.trees);
  const sign=signs(ctx);
  rooms(ctx);
  frontage(ctx,sign);
  sign.finish();
  ctx.finish();
  return group;
}

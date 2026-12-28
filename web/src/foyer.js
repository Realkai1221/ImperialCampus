// Main Entrance, reception and the City & Guilds passage to Dalby Court.
// Metres in the Exhibition Road frame. +u points north and -v points into campus.
import {entranceGlass, elevation, reflectWindows} from './reflections.js';
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, buildingUniforms } from './geom.js';

const EXIT = 7.52, END = -41.06, DECK = 4.07;
const STAIR = -34, RAMP = -25.8, LANDING = -37.6, DIVIDER = 3.96;
const ICE = '#ebebe7', SILVER = '#aeb8bb', DARK = '#273338', BLUE = '#004681';
const PLANE = new THREE.PlaneGeometry(1,1);

export function prepareFoyer(data, e) {
  const c = Math.cos(e.a), s = Math.sin(e.a);
  const at = (u,v) => [e.x + u*c + v*s, e.z - u*s + v*c];
  const name = b => data.facades?.[b.fs]?.name;
  const collider = b => data.colliders.find(r => r.p.length === b.r[0].length && r.p.every((x,i) => x===b.r[0][i]));
  const city = data.buildings.filter(b => name(b)==='City & Guilds Building');
  const lower = city.find(b => !b.m);
  if (!lower) return;
  const ring = lower.r[0], solid = collider(lower);
  // Split the footprint at the surveyed Dalby portal and the back of the
  // reception hall. Preserve the surrounding walls and the closed rooms.
  const corner = (x,z) => ring.findIndex((v,i) => !(i%2) && v===x && ring[i+1]===z);
  const west = corner(126.1,-81.9), hall = corner(141.4,-86.3);
  if (west<0 || hall<=west || !solid) return;
  const south = [...ring.slice(0,west+2), ...at(5.18,-40.6), ...at(2,-40.6), ...at(2,-25.38), ...ring.slice(hall+2)];
  const north = [...ring.slice(west+2,hall+2), ...at(11.6,-25.38), ...at(11.6,-40.6), ...at(9.84,-40.6)];
  lower.r = [south];
  solid.p = south;
  data.buildings.push({...lower,r:[north]});
  data.colliders.push({...solid,p:north});
  // The upper storey colliders in the survey start at street level. Move
  // their undersides up to match the corresponding elevated building meshes.
  for (const b of [...city, ...data.buildings.filter(b => name(b)==='Imperial College Main Entrance')]) {
    if (b===lower) continue;
    const col = collider(b);
    if (!col) continue;
    const rise = b.m || 7.8;
    col.b = b.b + rise;
    col.h = b.h - rise;
  }
}

function entranceDoors({world,group,box,block,pane,base,floor,north,south,views}, local, upper) {
  const doorGlass = new THREE.MeshLambertMaterial({
    vertexColors:true, transparent:true, opacity:0.21, side:THREE.DoubleSide, depthWrite:false,
  });
  doorGlass.forceSinglePass = true;
  entranceGlass(doorGlass,views);
  const motors = [];
  // Both pairs of doors on Exhibition Road operate together. The smaller
  // western pair retracts into pockets behind the two concrete jambs.
  function doors(x, thresholds, half, y) {
    const sets = [];
    for (const sign of [-1,1]) {
      const panels=[], frames=[];
      for (const v of thresholds) {
        const u=x+sign*half/2;
        panels.push(part(PLANE,'#80a7a8',{x:u,y:y+1.38,z:v,sx:half,sy:2.76,ry:v< -40?Math.PI:0}));
        for (const h of [0.065,2.73]) box(DARK,u,y+h,v,half,0.105,0.073,{},frames);
        for (const j of [-1,1]) box(DARK,u+j*(half/2-0.022),y+1.39,v,0.045,2.74,0.071,{},frames);
        for (const h of [1.02,1.51]) for (let j=0;j<15;j++) {
          box('#f8f7ea',u+half*((j+0.5)/15-0.5),y+h,v,0.055,0.055,0.012,{},frames);
        }
        box(BLUE,u,y+1.25,v,0.18,0.18,0.022,{},frames);
        box(ICE,u,y+1.25,v,0.11,0.022,0.025,{},frames);
      }
      const metal = new THREE.Mesh(mergeParts(frames),world.propMat);
      const glass = new THREE.Mesh(mergeParts(panels),doorGlass);
      metal.name = (thresholds.length===2 ? 'Exhibition Road' : 'Dalby Court') + (sign===1 ? ' · north leaf' : ' · south leaf');
      group.add(metal,glass);
      sets.push({metal,glass,sign});
    }
    for (const v of thresholds) {
      box('#535d61',x,y+2.905,v,half*2+0.33,0.25,0.34);
      box('#10171b',x,y+2.89,v,0.27,0.09,0.42);
      box(SILVER,x,y-0.021,v,half*2,0.05,0.34);
      for (const j of [-1,1]) box(DARK,x+j*(half+0.055),y+1.4,v,0.11,2.8,0.17);
    }
    motors.push({sets,x,half,thresholds,y,open:0});
  }
  doors(-1.2,[0,-2.86],2,floor);
  doors(EXIT,[-40.29],1.9,upper);
  world.updateEntrance = (pos,dt,guide) => {
    for(const update of world.nearbyDoors??[])update(pos,dt,guide);
    const [u,v]=local(pos.x,pos.z);
    for (const m of motors) {
      const d=Math.max(Math.abs(m.x-u)-m.half, m.thresholds.at(-1)-v, v-m.thresholds[0]);
      const active=guide || (Math.abs(pos.y-base-m.y)<3 && d<5);
      // A fast rider or a teleport must never arrive before the glass clears.
      const amount=active ? Math.max(m.open+dt*1.8, (4.7-d)/3.2) : m.open-dt*0.78;
      m.open=THREE.MathUtils.clamp(amount,0,1);
      for (const {metal,glass,sign} of m.sets) {
        metal.position.x=glass.position.x=sign*(m.half+0.055)*m.open;
      }
    }
  };
  // Slim transoms, side lights and a three-metre glazed draught lobby.
  for (const [left,right] of [[south,-3.2],[0.8,north]]) {
    const u=(left+right)/2, w=right-left;
    pane(u,3.32,0.075,w,4.94);
    block(u,0.075,w,0.18,5.9);
    for (let j=0;j<6;j++) box(DARK,left+j*w/5,3.32,0.076,0.065,5.02,0.13);
    for (const y of [0.94,3.77,4.79,5.73]) box(DARK,u,y,0.06,w,0.084,0.17);
  }
  pane(-1.2,4.84,0.075,4,1.94);
  box(DARK,-1.2,4.79,0.075,4,0.084,0.17);
  for (const j of [-1,1]) {
    const u=-1.2+j*4.24;
    pane(u,floor+1.41,-1.43,2.85,2.83,Math.PI/2);
    block(u,-1.43,0.1,2.86,3.9);
    pane(u-j*1.12,floor+1.41,-2.965,2.24,2.83);
    block(u-j*1.12,-2.965,2.24,0.1,3.9);
    box(DARK,u,floor+1.41,-2.96,0.105,2.82,0.15);
    box(DARK,u-j*1.12,floor+2.83,-2.97,2.26,0.1,0.14);
    for (const h of [0.05,1.05,2.8]) box(SILVER,u,floor+h,-1.43,0.075,0.067,2.95);
  }
  box('#a3b0b3',-1.2,floor+2.97,-1.43,8.66,0.18,3.03);
  box('#424b50',-1.2,floor+0.006,-1.43,8.45,0.012,2.85);
  for (let j=1;j<36;j++) box('#59646b',-1.2,floor+0.014,-j*0.08,8.45,0.004,0.015);
}

// A single batch for the floor, wall finishes, fixtures, step edges and
// suspended ceiling. Use the local sightline for soft reflections in the stone.
function interiorMaterial(group) {
  const mat = new THREE.MeshBasicMaterial({vertexColors:true});
  const eye = new THREE.Vector3();
  mat.onBeforeRender = (renderer,scene,camera) => group.worldToLocal(camera.getWorldPosition(eye));
  mat.customProgramCacheKey = ()=>'foyer-stone-v1';
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,{uEye:{value:eye},uNight:buildingUniforms.uNight});
    shader.vertexShader = shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vFoyer, vFace;').replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvFoyer=position; vFace=normal;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>',`#include <common>
      uniform float uNight;
      uniform vec3 uEye;
      varying vec3 vFoyer, vFace;
      float joint(vec2 uv,float width) {
        vec2 d=abs(fract(uv+0.5)-0.5);
        vec2 aa=max(fwidth(uv),vec2(0.0001));
        vec2 gap=clamp((width-d)/aa+0.5,0.,1.) * min(vec2(1.),0.7*width/aa+0.2);
        return max(gap.x,gap.y);
      }
      float randomStone(vec2 p) {
        return fract(sin(dot(p,vec2(41.73,21.371)))*18639.);
      }`).replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=vFoyer, n=normalize(vFace);
      vec2 q=p.xz; vec3 c=diffuseColor.rgb;
      float daylight=(1.-uNight)*smoothstep(-11.,0.,q.y);
      float edge=p.z > -12.5 ? min(14.8-p.x,p.x+10.38) : min(p.x-2.3,(p.z < -25.4 ? 11.3:7.6)-p.x);
      float spot=length(fract((q-vec2(0.,-0.3))/vec2(3.,2.5))-0.5);
      float light=0.52+0.4*exp(-10.*spot*spot)+0.24*daylight;
      float west=exp(-0.20*abs(q.y+40.3)-0.73*abs(q.x-7.52));
      light+=west*(0.63-0.46*uNight);
      light*=0.65+0.35*smoothstep(-0.2,1.15,edge);
      if (n.y>0.99 && p.y<(p.z < -25.38 ? 2.25 : 0.89) && c.r>0.56) {
        vec2 tile=q/vec2(1.18,0.72);
        float speck=randomStone(floor(q*310.0));
        float shade=1.-0.54*joint(tile,0.007)+0.103*(randomStone(floor(tile))-0.5)+0.087*(speck-0.5);
        vec3 ray=normalize(p-uEye);
        vec2 ref=q+ray.xz*(5.65-p.y)/max(-ray.y,0.07);
        vec2 strip=abs(fract((ref-vec2(0.,-0.3))/vec2(3.,2.5))-0.5);
        float streak=exp(-85.*strip.x*strip.x-8.*strip.y*strip.y);
        float fall=1.-smoothstep(0.,18.,length(ref-q));
        vec2 desk=max(abs(q-vec2(-2.77,-10.15))-vec2(3.79,0.66),vec2(0.));
        float glow=exp(-2.*length(desk));
        light*=shade*(1.-0.54*glow);
        c+=vec3(0.59,0.55,0.49)*streak*fall;
        c*=1.-0.53*exp(-3.*max(0.,edge));
        c+=vec3(0.25,0.14,0.04)*glow;
        c+=vec3(0.,0.097,0.32)*exp(-0.19*dot(desk,desk));
        c*=1.-0.15*exp(-2.1*abs(p.z+34.));
      } else if (n.y < -0.99 && p.y>5.4 && c.r<0.3) {
        c += vec3(0.11)*joint(q/0.155,0.046);
      } else {
        light*=0.9+dot(n,vec3(-0.095,0.12,0.085));
        if (p.z < -12.55) {
          if (n.y < -0.87) light *= 1.-0.35*joint(q/vec2(1.2,1.2),0.005);
          if (abs(n.x)>0.9 && c.r>0.56) {
            float wallSpot=abs(fract((p.z+0.14)/2.44)-0.5);
            light+=0.34*exp(-0.8*abs(p.y-4.8)-30.*wallSpot*wallSpot);
            light*=1.-0.36*joint(p.zy/vec2(1.22,2.7),0.004);
            light*=1.-0.26*exp(-6.*abs(p.y-5.3));
          }
        }
        light*=0.79+0.21*smoothstep(0.85,1.28,p.y);
      }
      diffuseColor.rgb = c*light*vec3(1.0,0.981,0.955);`);
  };
  return mat;
}

// Draw an original bilateral heat map and a set of signs on one canvas.
// The raster pattern is generated once, without fetching any photographs.
function displays(group,mirror) {
  const cv=document.createElement('canvas');
  cv.width=2048; cv.height=1024;
  const ctx=cv.getContext('2d');
  const w=960,h=704;
  const img=ctx.createImageData?.(w,h);
  if (img) {
    const palette=[[8,38,89],[0,87,183],[22,184,212],[203,30,98],[233,58,29],[241,97,22],[255,148,32],[255,215,67]];
    for (let j=0;j<h;j++) for (let i=0;i<w;i++) {
      const x=i/w*2-1, y=j/h*2-1, u=Math.abs(x), k=4*(j*w+i);
      const lobe=(u-.065)/(.393+.009*y), v=(y+.018)*1.165;
      const r=Math.hypot(lobe,v);
      const ripples=0.068*Math.sin(13*y+5*x)*Math.sin(24*u-6*y)+0.028*Math.cos(24*y+42*x);
      const field=.995-r+ripples*.543-.13*Math.exp(-u*u*247)*Math.max(.0,y);
      const folds=Math.sin(29*u+4*y+2*Math.sin(7*y))*Math.cos(13*y-0.7*Math.sin(11*x));
      const ridges=1.98*folds+Math.sin(21*y-19*x)+0.73*Math.sin(31*x+14*y);
      const heat=Math.min(7,Math.max(0,Math.floor(Math.min(4.487,field*10+0.17)+ridges*1.173)));
      const colour=field>0 ? palette[heat] : palette[0];
      const grain=0.97+0.03*Math.cos(i*8.3+j*9.1);
      const glare=9*Math.pow(Math.abs(Math.sin(4*x-0.2*y)),20) + 5*Math.sin(4*y+2*x);
      for (let a=0;a<3;a++) img.data[k+a]=colour[a]*grain+glare;
      img.data[k+3]=255;
    }
    ctx.putImageData(img,0,0);
    ctx.fillStyle='#061e43';
    for (let x=0;x<=w;x+=120) ctx.fillRect(x,0,2,h);
    for (let y=0;y<=h;y+=176) ctx.fillRect(0,y,w,2);
    ctx.fillStyle='#cce8ff32';
    for (let x=0;x<w;x+=120) ctx.fillRect(x+2,0,2,h);
    for (let y=0;y<h;y+=176) ctx.fillRect(0,y+2,w,1);
    // Faint rectangular reflections in the dark backing glass.
    for (const x of [29,813]) {
      ctx.fillRect(x,53,108,178);
      ctx.fillRect(x,250,108,9);
      ctx.fillRect(x,266,108,86);
    }
    ctx.textAlign='center';
    // Four original scientific displays alongside the lifts.
    for (let j=0;j<4;j++) {
      const x=1536+j%2*256,y=Math.floor(j/2)*512;
      ctx.fillStyle=['#142645','#063f49','#383265','#103663'][j];
      ctx.fillRect(x,y,256,512);
      ctx.fillStyle='#ffffff';
      ctx.font='bold 28px Arial, sans-serif';
      ctx.fillText(['Matter','Climate','Waves','Motion'][j],x+128,y+62,234);
      for (let i=0;i<=56;i++) {
        const a=i/56;
        ctx.fillStyle=['#e59155','#67dab8','#cc8bd2','#51c2f6'][j];
        const h=[0.8+0.11*Math.cos(8*Math.PI*a),0.5*a+0.14*Math.sin(7*a),0.37*Math.sin(4*Math.PI*a),2*(a-0.5)**2][j];
        ctx.fillRect(x+15+i*4,y+241+91*h,2.45,54*Math.cos(Math.PI*a)-81);
        ctx.fillStyle='#e6f3f8';
        ctx.fillRect(x+15+i*4,y+234+81*h-71*Math.sin(6.283*a),3.4,3.4);
      }
      ctx.fillStyle='#d9e4ea';
      for(let k=0;k<6;k++) ctx.fillRect(x+26,y+371+k*11,136+(k*29)%67,3);
      ctx.font='bold 23px Arial, sans-serif';
      ctx.fillText('Imperial',x+128,y+489);
    }
    ctx.fillStyle='#243951';
    ctx.font='bold 76px Arial, sans-serif';
    ctx.fillText('Imperial College London',474,808,928);
    ctx.font='74px Arial, sans-serif';
    ctx.fillStyle='#596570';
    ctx.fillText('W E L C O M E',472,931,860);
    const arrows=['↑   Dalby Court     ·     Queen’s Lawn','↑   Main Entrance     ·     Exhibition Road','↑   Dalby Court','→   Lifts','↑   Exhibition Road'];
    ctx.font='bold 32px Arial, sans-serif';
    arrows.forEach((s,i)=>{
      ctx.fillStyle='#112341';
      ctx.fillRect(973,80*i,556,77);
      ctx.fillStyle='#ffffff';
      ctx.fillText(s,1251,80*i+49,511);
    });
    ctx.fillStyle='#f4f6f7';
    ctx.fillRect(976,413,281,598);
    ctx.fillStyle='#022559';
    ctx.font='bold 29px Arial, sans-serif';
    for (const [i,line] of ['WELCOME TO','SOUTH KENSINGTON','CAMPUS'].entries()) ctx.fillText(line,1116,475+i*34,244);
    ctx.fillStyle='#dae1e0';
    ctx.fillRect(991,573,251,217);
    for (let i=0;i<26;i++) {
      ctx.fillStyle=i===18 ? '#ff7a27' : i%4===0 ? '#7a9478' : '#71849a';
      ctx.fillRect(1001+(i%6)*39,583+Math.floor(i/6)*39,15+(i*5)%22,32-(i*11)%17);
    }
    ctx.fillStyle='#043262';
    ctx.font='bold 21px Arial, sans-serif';
    ctx.fillText('↑   Dalby Court',1116,843);
    ctx.fillText('↑   Queen’s Lawn',1116,880);
    ctx.fillText('↑   Library',1116,917);
    ctx.fillStyle='#054aaa';
    ctx.fillRect(1270,413,258,462);
    ctx.fillStyle='#ffffff';
    ctx.font='bold 42px Arial, sans-serif';
    ctx.fillText('Imperial',1399,489);
    ctx.fillText('Welcome',1399,552,228);
    for (let j=0; j<65; j++) {
      ctx.fillStyle=['#80d4f3','#a7c7ff','#ff9765'][j%3];
      ctx.fillRect(1271+j*3.94,690+Math.sin(0.17*j)*57,3,68);
    }
  }
  const points=[],uv=[];
  function print(x,y,z,sx,sy,bounds,ry=0) {
    const [l,t,r,b]=bounds;
    for (const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      points.push(x+(i-0.5)*sx*Math.cos(ry),y+(j-0.5)*sy,z-(i-0.5)*sx*Math.sin(ry));
      uv.push((i?r:l)/cv.width,1-(j?t:b)/cv.height);
    }
  }
  function finish() {
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const tex=new THREE.CanvasTexture(cv);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.anisotropy=8;
    const material=new THREE.MeshBasicMaterial({map:tex,alphaTest:0.3});
    if(mirror){
      material.customProgramCacheKey=()=>'reception-mirror-v1';
      material.onBeforeCompile=s=>{
        s.vertexShader='varying vec3 vPanel;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vPanel=(modelMatrix*vec4(position,1.)).xyz;`);
        s.fragmentShader='varying vec3 vPanel;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          if(vMapUv.y>.656&&vMapUv.x<.469) {
            vec3 back=throughWindow(vPanel,vec3(0.),vec2(0.));
            float blue=1.-smoothstep(.04,.31,outgoingLight.r);
            outgoingLight+=back*vec3(.257,.322,.371)*(.29+.71*blue);
          }
          #include <opaque_fragment>`);
      };
      reflectWindows(material,[mirror]);
    }
    const mesh=new THREE.Mesh(geom,material);
    mesh.name='Main Entrance · information and mural';
    group.add(mesh);
  }
  return {print,finish};
}

export function buildFoyer(args) {
  const {world,group,e,at,base,floor,south,north,box,block,pane,lit}=args;
  const c=Math.cos(e.a),s=Math.sin(e.a), upper=DECK-base, rise=upper-floor;
  const local=(x,z)=>[(x-e.x)*c-(z-e.z)*s,(x-e.x)*s+(z-e.z)*c];
  const parts=[];
  const slab=(color,x,y,z,sx,sy,sz,rot={})=>box(color,x,y,z,sx,sy,sz,rot,parts);
  const round=(color,x,y,z,r,h)=>parts.push(part(CYL(r,r,h,12),color,{x,y,z}));
  const mirror=world.quality==='high'?elevation(at(-10.47,-12.319),at(2.27,-12.319),base+floor,base+5.8,12.486):null;
  const {print,finish}=displays(group,mirror);
  world.foyerHeight=(x,z)=>{
    // Only the occupied footprint. Stay clear of the adjoining bridge and
    // the two building wings. Stair nosings also define the collision steps.
    if (x<125 || x>174 || z < -100 || z > -69) return null;
    const [u,v]=local(x,z);
    if (v>0) {
      const y=args.apronHeight(u,v);
      return y==null ? null : Math.max(y,world.heightAt(x,z));
    }
    if (v<END-0.19 || u<south || u>11.6) return null;
    if (v>=-25.4) return u<north && (v>=-12.6 || u>=2) ? base+floor : null;
    if (u<2 || (v < -40.6 && Math.abs(u-EXIT)>2.32)) return null;
    if (v<=LANDING) return DECK;
    const t = u<DIVIDER ? (v-RAMP)/(LANDING-RAMP) : Math.ceil(10*(v-STAIR)/(LANDING-STAIR))/10;
    return base+floor+Math.max(t,0)*rise;
  };
  entranceDoors(args,local,upper);
  // The third-person camera should draw in beneath the lintels instead of
  // travelling through the vestibule lid, suspended signs or lower soffit.
  function overhead(x,z,w,d,h) {
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    world.addCollider(corners.map(([i,j])=>at(x+i*w/2,z+j*d/2)),base+h,base+6.2);
  }
  overhead(-1.2,-1.43,8.64,3.20,floor+2.75);
  overhead(4.94,-18.99,5.72,12.92,5.04);
  overhead(6.84,-32.94,9.8,15.67,5.36);
  overhead(EXIT,-40.68,4.2,1.22,upper+2.75);
  // Reception hall and the turn into the lower, narrower passage beside it.
  const mid=(south+north)/2;
  slab('#d8d4cb',mid,floor-0.21,-12.69,north-south,0.42,25.38);
  slab('#545b61',mid,5.78,-6.32,north-south,0.15,12.72);
  slab(ICE,5,5.43,-19,5.65,0.78,12.86);
  slab('#d6d5ca',7.66,3.22,-18.98,0.28,5.49,12.76);
  block(7.66,-18.98,0.28,12.76,5.96);
  block(south,-6.42,0.17,12.84,6);
  // The desk hides the closed south wing. Leave the right-hand route open.
  slab('#d1d1ce',-4.03,3.04,-18.96,12.77,5.94,12.78);
  block(-4.03,-18.96,12.77,12.78,6);
  slab('#d8d9d7',2.29,3.18,-25.28,0.3,5.6,25.42);
  slab('#465052',2.46,floor+0.088,-25.25,0.062,0.17,25.37);
  for (const x of [-8.1,-5.1,-2.1,0.9,3.9,6.9]) {
    slab('#9da3a6',x,5.65,-6.2,0.215,0.13,12.36);
    for (const z of [-1.54,-4.03,-6.53,-9.03,-11.53]) {
      box('#fffbed',x,5.577,z,0.16,0.021,1.89,{},lit);
    }
  }
  for (const z of [-1.05,-1.93]) for (const x of [-4.1,-1.2,1.7]) {
    box('#fff8e4',x,floor+2.873,z,0.43,0.02,0.16,{},lit);
  }
  // Royal blue glass surround and bright cellular artwork behind reception.
  slab('#12386e',-4.1,3.31,-12.43,12.8,5.02,0.2);
  print(-2.94,3.298,-12.319,9.62,4.89,[1,1,959,703]);
  for (const x of [-9.24,-8.04]) slab('#061b32',x,3.33,-12.322,0.021,4.93,0.032);
  for (let i=0;i<4;i++) slab('#061b32',-9.04,floor+i*1.22,-12.321,2.88,0.032,0.024);
  block(-4.1,-12.43,12.8,0.22,5.8);
  for (const [x,w,h] of [[-3.43,6.27,1.09],[0.42,1.43,0.77]]) {
    slab('#625f58',x,floor+0.09,-10.15,w-0.08,0.18,1.11);
    slab('#f3f1e6',x,floor+h/2+0.049,-10.15,w,h-0.122,1.22);
    slab('#fffdf6',x,floor+h-0.031,-10.15,w+0.04,0.06,1.31);
    box('#ffe6ab',x,floor+0.104,-9.561,w-0.11,0.021,0.053,{},lit);
  }
  print(-4.82,floor+0.63,-9.534,2.93,0.36,[3,719,949,830]);
  print(-1.68,floor+0.63,-9.534,1.79,0.27,[3,842,949,967]);
  block(-2.72,-10.15,7.77,1.34,floor+1.17);
  for (const x of [-5.8,-3.5,-1.45]) {
    slab('#52565b',x,floor+1.18,-10.35,0.078,0.29,0.08);
    slab('#242c32',x,floor+1.37,-10.36,0.55,0.34,0.065,{rx:-0.14});
    slab('#151a1d',x,floor+1.1,-10.58,0.51,0.032,0.18);
  }
  round('#9dabab',-0.64,floor+1.24,-9.94,0.113,0.31);
  const ball=new THREE.IcosahedronGeometry(1,1);
  for (let j=0;j<13;j++) {
    const a=j*2.4, dx=Math.cos(a)*0.18, dz=Math.sin(a)*0.18;
    const y=floor+1.58+0.055*(j%5);
    slab('#497045',-0.64+dx/2,y-0.28,-9.94+dz/2,0.012,0.57,0.012,{rx:dz*1.8,rz:-dx*1.8});
    parts.push(part(ball,j%3 ? '#ff8122':'#ffc441',{x:-0.64+dx,y,z:-9.94+dz,sx:0.083,sy:0.058,sz:0.079}));
  }
  // Square display column, welcome totem, and padded benches along the glass.
  for (const [x,z] of [[2.08,-10.73],[-7.83,-5.89]]) {
    slab(ICE,x,3.28,z,0.91,4.91,0.87);
    slab(DARK,x,3.02,z+0.46,0.79,1.4,0.08);
    print(x,3.02,z+0.506,0.738,1.343,[1272,415,1525,872]);
    block(x,z,0.94,1.02,5.7);
  }
  slab('#dfe3e4',5.97,floor+1.14,-5.08,1.04,2.28,0.19);
  print(5.97,floor+1.14,-4.98,1.018,2.25,[979,417,1254,1005]);
  block(5.97,-5.08,1.04,0.22,floor+2.31);
  print(5.97,floor+1.14,-5.181,1.018,2.25,[979,417,1254,1005],Math.PI);
  for (const z of [-2.1,-6.12,-10.18]) {
    slab('#424e5c',-9.31,floor+0.19,z,0.62,0.38,2.72);
    slab('#355775',-9.31,floor+0.41,z,0.85,0.18,2.97);
    slab('#375570',-9.69,floor+0.68,z,0.19,0.72,2.97,{rz:0.12});
    block(-9.31,z,0.85,3,floor+1);
  }
  // The space behind the columns opens into the Business School.
  // A carved pale figure and plinth. Use simple volumes for the distant head
  // and shoulders and a fluted stone base.
  const stone='#f5f2eb';
  const oval=(x,y,z,sx,sy,sz)=>parts.push(part(ball,stone,{x,y,z,sx,sy,sz}));
  slab('#9a9991',6.45,1.15,-8.54,0.68,0.58,0.74);
  slab(stone,6.45,1.49,-8.54,0.79,0.11,0.8);
  parts.push(part(CYL(0.19,0.29,0.88,12),stone,{x:6.45,y:1.97,z:-8.54}));
  oval(6.44,2.53,-8.54,0.181,0.405,0.275);
  oval(6.42,3.031,-8.54,0.136,0.183,0.139);
  for (const j of [-1,1]) oval(6.35,2.52,-8.54+j*0.212,0.11,0.32,0.096);

  block(6.442,-8.54,.762,.829,floor+2.4);

  // The lift doors and their brushed surrounds are set back from the passage.
  for (const z of [-16.31,-19.26]) {
    slab('#495055',7.45,2.21,z,0.21,2.79,2.61);
    for (const j of [-1,1]) {
      slab('#bec3c2',7.322,2.17,z+j*0.493,0.062,2.56,0.968);
      slab('#929b9f',7.286,2.2,z+j*1.116,0.16,2.68,0.193);
    }
    slab(SILVER,7.29,3.57,z,0.17,0.186,2.44);
    slab(DARK,7.166,3.57,z,0.096,0.155,0.42);
    slab('#a9e8ae',7.11,3.57,z,0.03,0.046,0.083);
  }
  slab(DARK,7.3,2.07,-17.8,0.31,0.47,0.18);
  for (const y of [1.98,2.16]) slab(SILVER,7.14,y,-17.8,0.052,0.084,0.094);
  block(7.34,-17.78,0.36,5.52,3.66);
  slab('#475567',7.43,2.18,-22.89,0.24,2.67,2.62);
  for (const j of [-1,1]) {
    slab('#7e5846',7.28,2.14,-22.89+j*0.612,0.11,2.48,1.209);
    slab('#617c84',7.21,2.39,-22.89+j*0.433,0.052,1.71,0.39);
    slab(SILVER,7.164,2.09,-22.89+j*0.146,0.064,0.53,0.044);
  }
  block(7.32,-22.89,0.36,2.62,3.55);
  // Warm timber slats divide the poster bays opposite the lifts.
  for (let j=0;j<4;j++) {
    const z=-14.6-j*2.78;
    slab('#404f5c',2.494,2.91,z,0.1,1.74,1.036);
    const l=1536+j%2*256,t=Math.floor(j/2)*512;
    print(2.552,2.91,z,0.965,1.67,[l+2,t+2,l+254,t+510],Math.PI/2);
    for (let k=0;k<7;k++) slab(k%2 ? '#c8a686':'#b18b6d',2.502,3.01,z-0.76-k*0.158,0.13,4.16,0.13);
  }
  // Ceiling and wall returns line the exposed edges of the split footprint.
  slab(ICE,6.85,5.67,-32.95,9.84,0.6,15.72);
  box('#9b9b96',6.85,(9.76-base+5.92)/2,-33.04,9.72,9.76-base-5.92,15.34);
  slab('#dddeda',11.31,3.52,-32.99,0.28,5.21,15.64);
  slab('#d3d4cf',9.57,3.28,-25.52,3.86,5.33,0.32);
  block(9.57,-25.52,3.86,0.32,6);
  slab('#656863',11.136,2.41,-32.99,0.089,0.13,15.64);
  for (const u of [2.49,11.09]) {
    slab('#747e82',u,5.22,-33.04,0.14,0.048,14.97);
    box('#fff2cf',u,5.204,-33.04,0.111,0.018,14.97,{},lit);
  }
  for (const z of [-27.91,-31.64]) {
    slab('#5c6361',11.08,3.12,z,0.161,1.73,3.06);
    slab('#9eaaa8',10.991,3.12,z,0.031,1.62,2.97);
    for (let j=0;j<3;j++) {
      const k=(j+(z<-30?1:0))%4, l=1536+k%2*256,t=Math.floor(k/2)*512;
      print(10.968,3.12,z+(j-1)*0.94,0.82,1.44,[l+2,t+2,l+254,t+510],-Math.PI/2);
    }
  }
  slab(ICE,2.29,3.44,-39.24,0.3,5.14,2.71);
  block(2.32,-32.96,0.36,15.58,6);
  block(11.31,-32.96,0.28,15.58,6);
  // Downlights, trims, and two-sided wayfinding blades.
  for (let j=0;j<11;j++) {
    const z=-13.56-j*2.44, y=j<5 ? 5.02 : 5.35;
    for (const x of j<5 ? [3.51,6.51] : [3.51,6.51,9.51]) {
      round('#7d8689',x,y,z,0.153,0.052);
      lit.push(part(CYL(0.12,0.12,0.023,12),'#fff8d9',{x,y:y-0.035,z}));
    }
  }
  for (const [x,y,z,w] of [[4.41,4.17,-12.06,3.72],[5.06,4.14,-23.95,3.97],[7.52,4.8,-33.55,3.92]]) {
    overhead(x,z,w,0.34,y-0.29);
    slab(DARK,x,y,z,w,0.576,0.108);
    for (const j of [-1,1]) slab(SILVER,x+j*w*0.36,y+0.82,z,0.025,1.18,0.026);
    print(x,y,z+0.059,w-0.025,0.548,[977,2,1526,74]);
    print(x,y,z-0.059,w-0.025,0.548,[977,82,1526,154],Math.PI);
  }
  // Ten treads rise beside the ramp. Each nosing matches foyerHeight above.
  const run=(STAIR-LANDING)/10;
  slab('#d2cfc7',6.86,floor-0.26,(STAIR-25.38)/2,9.65,0.52,-25.38-STAIR);
  for (let j=0;j<10;j++) {
    const z=STAIR-run*(j+0.5), y=floor+rise*(j+1)/10;
    slab('#cfcfc9',7.64,y-0.51,z,7.36,1.02,run);
    slab('#616769',7.64,y+0.003,z+run/2-0.049,7.36,0.009,0.066);
    slab('#efede1',7.64,y-0.032,z+run/2,7.36,0.054,0.013);
  }
  const length=RAMP-LANDING, tilt=Math.atan2(rise,length);
  slab('#c6c2b8',3.18,(floor+upper)/2-0.095,(RAMP+LANDING)/2,1.56,0.19,Math.hypot(length,rise),{rx:tilt});
  // A low retaining wall closes the triangular gap between the two runs.
  for (let j=0;j<18;j++) {
    const t=(j+0.5)/18;
    slab('#b7b6b0',DIVIDER,floor+rise*t/2,RAMP-t*length,0.14,rise*t+0.12,length/18);
  }
  for (const [u,start] of [[2.66,RAMP],[DIVIDER,RAMP],[4.137,STAIR],[10.84,STAIR]]) {
    const len=start-LANDING, rot={rx:Math.atan2(rise,len)};
    for (const h of [0.65,0.96]) slab(SILVER,u,(floor+upper)/2+h,(start+LANDING)/2,0.052,0.057,Math.hypot(len,rise),rot);
    const count=Math.ceil(len/1.38);
    for (let j=0;j<=count;j++) round(SILVER,u,floor+0.48+rise*j/count,start-len*j/count,0.027,0.98);
    block(u,(start+LANDING)/2,0.073,len+0.07,upper+1);
  }
  slab('#d8d4cb',6.86,upper-0.43,-39.12,9.65,0.86,3.04);
  slab('#3c434a',EXIT,upper+0.004,-39.62,4.38,0.008,3.19);
  // The portal is recessed between the pale piers of the west elevation.
  const crown=9.76-base;
  box('#5e686c',EXIT,(upper-base-1.04)/2,-40.86,4.67,upper+base+1.04,0.63);
  box('#233139',EXIT,(crown+5.36)/2,-40.79,4.76,crown-5.36,0.72);
  for (const j of [-1,1]) {
    const u=EXIT+j*2.31;
    box('#deded7',u,(crown-base-1.04)/2,END,0.43,10.8,0.64);
    block(u,END,0.43,0.65,crown);
    const edge=j>0 ? 11.56 : 2.05, end=EXIT+j*1.9;
    const x=(edge+end)/2, w=Math.abs(edge-end);
    slab('#485761',x,3.17,-40.53,w,5.12,0.11);
    for (let i=1;i<=3;i++) slab('#2b3e47',x+w*(i/4-0.5),3.16,-40.47,0.027,5.12,0.032);
    for (const h of [upper+0.94,upper+2.7]) slab(SILVER,x,h,-40.461,w,0.023,0.035);
    if (j===-1) {
      slab(DARK,x,upper+1.52,-40.416,0.74,1.55,0.079);
      print(x,upper+1.52,-40.37,0.7,1.49,[979,417,1254,1005]);
    }
    block(x,-40.53,w,0.23,5.72);
    box(DARK,EXIT+j*2.047,upper+1.445,-40.68,0.277,2.91,0.73);
  }
  for (const u of [-1.94,-0.973,0,0.973,1.94]) box(DARK,EXIT+u,6.31,END-0.11,0.072,2.44,0.14);
  for (const y of [5.08,6.37,7.5]) box(DARK,EXIT,y,END-0.11,4.2,0.086,0.14);
  for (const j of [-1,1]) for (const u of [0.487,1.46]) {
    box('#456271',EXIT+j*u,6.33,END-0.09,0.93,2.36,0.046);
  }
  box('#deded7',EXIT,crown-0.156,END,4.61,0.31,0.64);
  box('#131e25',EXIT,5.19,-40.72,4.18,0.41,0.93);
  print(EXIT,upper+3.072,-41.2,3.35,0.401,[977,322,1526,394],Math.PI);
  finish();
  const mesh=new THREE.Mesh(mergeParts(parts),interiorMaterial(group));
  mesh.name='Main Entrance · foyer and Dalby stairs';
  group.add(mesh);
}

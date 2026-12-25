// South Kensington, relative to the Queen's Tower origin. See docs/dalby.md for
// survey control, dated photographs and which face dimensions are estimates.
import * as THREE from 'three';
import { prepareSherfield } from './sherfield.js';
import { eastApproach, timberRamp } from './dalbyEast.js';
import { BOX, CYL, part, mergeParts, ringOf, pointInRing, buildingUniforms } from './geom.js';

const FACULTY = 'Faculty Building';
const BLUE = '#003e74', STEEL = '#adb4b6', INOX = '#d7dcdb', GRAPHITE = '#2c353a';
const TILT = -.1195;
const NW = [61.45, -57.3], WIDTH = 36.4, DEPTH = 27.3;
const TOP = [103.36, -74.13], FOOT = [51.9, -31.75];
const distance = (a, b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
const heading = (a, b) => Math.atan2(b[1]-a[1], b[0]-a[0]);
const plan = ([x,z], a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return (u,v) => [x+c*u-s*v, z+s*u+c*v];
};
const faculty = plan(NW,TILT), ramp = plan(TOP,heading(TOP,FOOT));
const footprint = [NW, faculty(WIDTH,0), faculty(WIDTH,DEPTH), faculty(0,DEPTH)];

// Must run before World derives the deck platforms, tree batches and minimap.
export function prepareDalby(data) {
  const d = data.decks?.find(d => d.n === 'Dalby Court');
  if (!d) return;
  prepareSherfield(data,d.y);
  // Extend the paving to the Bessemer sill, cut the stair off at its actual
  // head, then return the south parapet parallel to the descending boardwalk.
  // Share the boardwalk coordinates with map rendering, location names and
  // map landings. Retain the service road underneath as a separate level.
  data.facultyRamp = { top: TOP, foot: FOOT, width: 4.48, y: d.y };
  if (data.labels && !data.labels.some(l=>l.n===d.n)) data.labels.push({n:d.n,x:72,z:-80,r:18});
  const left = ramp(0,2.3), right = ramp(0,-2.3);
  d.s[0] = [41.7,-100.7, 98.5,-107.6, 98.5,-73.45, 81.55,-59.5,
    ...NW, 51.4,-57.74, 46.95,-57.74];
  // Surveyed E-W crossing at +4.0 m. The mapped diagonal turns towards
  // Faculty at x115.3. Unwin Road at x109, z-78 is 5 m below the bridge.
  d.s.length=2;
  d.s[1] = [108.5,-108.1, 123,-109.8, 125.7,-86.5, 126.1,-81.9, 111.9,-80.3, 108.5,-80.3];
  d.b[0] = [98.5,-91.5, 108.5,-91.5, 108.5,-80.3, 111.9,-80.3, 107.2,-75.0, ...right, ...left, 98.5,-73.45];
  // Keep the generated tower above the corridor. The base is built around
  // the opening so its old wall never occludes the walkway when approaching.
  const tower = data.buildings.find(b => data.facades?.[b.fs]?.name === 'Electrical & Electronic Engineering Building');
  if (tower) tower.m = d.y+2.79-tower.b;
  const b = data.buildings.find(b => data.facades?.[b.fs]?.name === FACULTY);
  if (b) {
    const old = b.r[0];
    data.colliders = data.colliders.filter(c => c.p.length !== old.length || c.p.some((v,i) => v !== old[i]));
    b.r[0] = footprint.flat();
  }
  const targets = {
    [FACULTY]: faculty(8.8,-2.1),
    'Bessemer Building': [91.85,-95.5],
    'Electrical & Electronic Engineering Building': [48.1,-74.32],
  };
  for (const e of data.dash ?? []) if (Object.hasOwn(targets,e.n)) [e.x,e.z] = targets[e.n];
  // The mapped door on the east flank is a vehicle entrance to the car park.
  const e = data.entrances?.find(e => e.n === FACULTY);
  if (e) { [e.x,e.z] = faculty(8.8,0); e.a = Math.PI-TILT; }
  const rings = [...d.s,...d.b].map(ringOf);
  for (let i=data.trees.length-4; i>=0; i-=4) {
    const x=data.trees[i], z=data.trees[i+1];
    // Canopies inferred from raised planters, glass and pavilion roof edges.
    if (rings.some(r=>pointInRing(x,z,r)) || pointInRing(x,z,footprint) ||
        (x>48 && x<61 && z>-58 && z<-36)) data.trees.splice(i,4);
  }
  for (let i=data.furniture.length-4; i>=0; i-=4) {
    const [k,x,z] = data.furniture.slice(i,i+3), kind = data.furnitureKinds[k];
    if ((kind==='bench' && rings.some(r=>pointInRing(x,z,r))) ||
        (kind==='lamp' && Math.hypot(x-49.7,z+46.1)<.4) ||
        (kind==='bikerack' && x>56 && x<68 && z>-40 && z<-30)) data.furniture.splice(i,4);
  }
}

// A local horizontal frame. u follows the centreline of a path or frontage,
// v increases to its right. The same dimensions drive the solids and mesh.
function frame(ctx, origin, a) {
  const {parts,world} = ctx, at = plan(origin,a);
  function put(hex,u,y,v,sx,sy,sz,arr=parts,rz=0) {
    const [x,z] = at(u,v);
    arr.push(part(BOX,hex,{x,y,z,ry:-a,rz,sx,sy,sz}));
  }
  function solid(u,v,w,d,b,t) {
    if (b===ctx.Y && t<ctx.Y+2 && w<=8.6 && d<4 && w>.1 && d>.1) ctx.contacts.push({at,u,v,w,d});
    world.addCollider([[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]].map(p=>at(...p)),b,t);
  }
  function floor(u,v,w,d,y) {
    const [x,z] = at(u,v);
    world.addPlatform({x,z,a,hu:w/2,hv:d/2,y});
  }
  function rod(col,u0,u1,y0,y1,v,w,h=w) {
    put(col,(u0+u1)/2,(y0+y1)/2,v,Math.hypot(u1-u0,y1-y0),h,w,parts,Math.atan2(y1-y0,u1-u0));
  }
  function label(i,u,y,v,w,h) { ctx.labels.push([i,at(u,v),y,-a,w,h]); }
  return {at,put,solid,floor,rod,label};
}

// Steel rails follow both rakes, with returns over each flat landing.
function stair(ctx,top,bottom,width,high,low,steps,landing,centreRail) {
  const {put,solid,floor,rod} = frame(ctx,top,heading(top,bottom));
  const length = distance(top,bottom), tread = (length-landing)/steps, rise=(high-low)/steps;
  const base = low-.29, half = width/2;
  const run = (length-landing)/2, mid = (high+low)/2;
  function slab(u,w,y) {
    put('#adaea9',u,(base+y)/2,0,w,y-base,width);
    floor(u,0,w+.012,width,y);
  }
  for (let i=0; i<steps; i++) {
    const s = i*tread+(i>=steps/2?landing:0), y=high-(i+1)*rise;
    slab(s+tread/2,tread,y);
    put('#deded6',s+tread-.046,y-.012,0,.092,.033,width+.016);
    put('#585d5e',s+tread-.115,y+.003,0,.026,.007,width);
  }
  slab(length/2,landing,mid);
  floor(-.24,0,.5,width,high);
  const rails = [-half,half];
  if (centreRail) rails.push(0);
  for (const v of rails) {
    for (const [a,b,h0,h1] of [[0,run,high,mid],[run,run+landing,mid,mid],[run+landing,length,mid,low]]) {
      if (v) rod('#bfbeb9',a,b,h0+.035,h1+.035,v,.16,.34);
      for (const y of [.68,.93]) rod(INOX,a,b,h0+y,h1+y,v,.053);
      const n = Math.ceil((b-a)/1.5);
      for (let i=0; i<n; i++) {
        const t=(i+.11)/n;
        put(STEEL,a+(b-a)*t,h0+(h1-h0)*t+.37,v,.055,1.13,.055);
      }
    }
    put(STEEL,length-.05,low+.45,v,.055,.94,.055);
    solid(length/2,v,length,.08,base,high+.95);
  }
}

// Through the undercroft. The mapped line continues to the middle of the
// Skempton passage, but the structure ends at the level approach to its mouth.
function boardwalk(ctx) {
  const {world,Y,low,parts,glow} = ctx;
  const {rod,put,solid,floor} = frame(ctx,TOP,heading(TOP,FOOT));
  const L = distance(TOP,FOOT), end = world.heightAt(...FOOT)+.035;
  const y = u => Y+(end-Y)*u/L;
  const count = Math.ceil(L/.54);
  for (let i=0; i<count; i++) {
    const u = L*(i+.5)/count;
    floor(u,0,L/count+.014,4.48,y(u));
  }
  floor(-.18,0,.72,4.48,Y);
  rod('#4c5458',0,L,Y-.23,end-.23,0,4.52,.38);
  timberRamp(ctx,ramp,L,y);
  for (const v of [-2.19,2.19]) {
    // Enclosed parapets at both approaches and continuous inner handrails.
    const inner=v-Math.sign(v)*.147;
    rod('#596168',0,L,Y+.49,end+.49,v,.172,1.04);
    rod('#a4adb0',0,L,Y+1.035,end+1.035,v,.202,.052);
    rod('#434749',0,L,Y+.073,end+.073,v*.958,.036,.133);
    rod(STEEL,.17,L-.17,y(.17)+.899,y(L-.17)+.899,inner,.057);
    for (let u=.17; u<L; u+=1.79) {
      put('#6c7478',u,y(u)+.872,(inner+v)/2,.045,.053,.188);
      put('#373e43',u,y(u)+.527,v,.019,.955,.183);
      if (!low && u>5 && v>0) put('#383f3e',u,y(u)-.33,0,.046,.15,4.52);
    }
    for (const u of [.17,L-.17]) put(STEEL,u,y(u)+.83,inner,.062,.18,.066);
    if (!low) for (let i=0; i<9; i++) {
      const h=.165+i*.087;
      rod(i%2?'#656f76':'#737b82',0,L,Y+h,end+h,v,.18,.037);
    }
    // Keep the service road below the bridge walkable.
    for (let i=0; i<12; i++) {
      const start=L*i/12, finish=L*(i+1)/12;
      solid((start+finish)/2,v,finish-start,.1,y(finish)-.38,y(start)+1.12);
    }
  }
  for (let u=5; u<L-3; u+=5.2) {
    const h = y(u), ground = world.heightAt(...ramp(u,0));
    put('#726f66',u,(ground+h-.4)/2,0,.42,Math.max(.1,h-ground-.25),3.5);
  }
  // End sections of the bridge can be passed underneath at road level.
  for (let i=0; i<10; i++) {
    const start = i*L/10, finish = (i+1)*L/10;
    solid((start+finish)/2,0,L/10,4.4,y(finish)-.48,y(finish)-.15);
    if (y(finish)<1.5) solid((start+finish)/2,0,L/10,4.4,-2,y(finish)-.15);
  }
  // Tactile pad at the upper landing and a slim slotted drain at the foot.
  put('#cabca2',-.493,Y+.018,0,.76,.036,4.08);
  put('#606867',L-.17,end+.012,0,.194,.037,4.055);
  if (!low) {
    for (let i=0;i<4;i++) for (let j=0;j<22;j++) {
      put('#ab9f8b',-.778+.18*i,Y+.043,(j-10.5)*.178,.051,.017,.054);
    }
    for (let j=0;j<57;j++) put('#3a4045',L-.17,end+.032,(j-28)*.071,.14,.007,.033);
  }
  // Blue-tinted walls follow the two unequal cuts under the cantilever.
  // Layer the glazing behind the orange supports to keep both ends visible.
  for (const [a,b,v,n] of [[15.8,53.8,-4.16,20],[28.6,48.6,4.16,11]]) {
    const bay=(b-a)/n;
    put('#39485b',(a+b)/2,2.15,v,b-a,6.73,.21);
    solid((a+b)/2,v,b-a,.21,-1.25,5.52);
    for (let i=0;i<n;i++) {
      const u=a+(i+.5)*bay;
      put(i%3?'#344954':'#405660',u,2.4,v*.965,bay-.07,6.22,.066,ctx.glass);
      ctx.glass.at(-1).userData.treatment=2;
      put('#586267',u-bay/2,2.4,v*.96,.062,6.24,.121);
    }
    for (const h of [.19,3.43,5.38]) put(STEEL,(a+b)/2,h,v*.958,b-a,.09,.09);
  }
  for (const v of [-1.41,1.41]) {
    put('#687074',36.63,5.427,v,26,.14,.21);
    for (let i=0;i<6;i++) put('#fff5dc',25.48+4.32*i,5.326,v,2.6,.066,.127,glow);
  }
  for (let i=0;i<15;i++) put('#887f73',24.62+1.75*i,5.477,0,.026,.036,7.67);
  // Steel cover strips along the sides of the service core facing the ramp.
  const core=frame(ctx,faculty(26.8,14.28),TILT);
  for (let i=0;i<13;i++) {
    core.put('#697782',-5.04+i*1.09,2.04,-.076,1.073,6.87,.136);
    core.put('#b6bfbe',-5.58+i*1.09,2.04,-.156,.019,6.87,.045);
  }
  for (let j=0;j<15;j++) core.put('#49565d',.98,.41+j*.131,-.197,11.91,.084,.12);
  // Orange circular columns carry the cantilevered blue box.
  for (const u of [18.6,25,31.4,37.8,44.2,50.6]) for (const v of [-3.3,3.3]) {
    const [x,z] = ramp(u,v);
    if (!pointInRing(x,z,footprint)) continue;
    const base = world.heightAt(x,z)-.15;
    parts.push(part(CYL(.35,.35,5.7-base,14),'#d47948',{x,y:(5.7+base)/2,z}));
    parts.push(part(CYL(.396,.397,.155,14),'#b5b9b2',{x,y:5.391,z}));
    parts.push(part(CYL(.39,.43,.49,14),'#a49c8f',{x,y:base+.284,z}));
    solid(u,v,.66,.66,base,5.7);
  }
}

// A large facade fills the field of view on the ramp. Trace a reflected ray
// across the court to the level bands of the facing block, or to the sky above.
function curtainMaterial(low) {
  const mat = new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey = () => 'dalby-curtain-v3-'+low;
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, buildingUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float treatment; varying float vTreatment; varying vec3 vCourt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCourt=position; vTreatment=treatment;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCourt;
        varying float vTreatment;
        float courtHash(vec2 p) {
          p=fract(p*vec2(123.34,456.21));
          p+=dot(p,p+45.32);
          return fract(p.x*p.y);
        }
        float courtNoise(vec2 p) {
          vec2 i=floor(p), a=fract(p);
          a*=a*(3.-2.*a);
          return mix(mix(courtHash(i),courtHash(i+vec2(1.,0.)),a.x),
                     mix(courtHash(i+vec2(0.,1.)),courtHash(i+1.),a.x),a.y);
        }
        uniform vec3 uSkyTop,uSkyHorizon,uSunDir,uSunCol;
        uniform float uNight,uSunAmt;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec3 V = normalize(vViewPosition);
        vec3 R = inverseTransformDirection(reflect(-V,normal),viewMatrix);
        float f = clamp(abs(dot(V,normal)),.05,1.);
        vec3 sky = mix(uSkyHorizon,uSkyTop,sqrt(max(R.y,0.)));
        vec2 d = vec2(.1192,.9929);
        float north = dot(R.xz,d);
        float depth = dot(vCourt.xz,d);
        float dist = north<0. ? (-93.5-depth)/min(-.02,north) : (-49.5-depth)/max(.02,north);
        float roof = north<0. ? 21.4 : 18.6;
        if (abs(north)<.13 || dist<1. || dist>150.) dist=150.;
        bool faculty = vTreatment>.5;
        bool insideRamp = vTreatment>1.5;
        vec2 eastAxis=vec2(d.y,-d.x);
        float lateral=dot(R.xz,eastAxis);
        bool sideWall=false;
        if (faculty) {
          // Return the nearest of Bessemer, the brick wing and the tower.
          float eastPos=dot(vCourt.xz,eastAxis);
          float sideDist=lateral>.0?(122.-eastPos)/max(.02,lateral):(54.-eastPos)/min(-.02,lateral);
          sideWall=sideDist>1. && sideDist<dist && abs(lateral)>.06;
          if (sideWall) {
            dist=sideDist;
            roof=lateral>0.?17.1:45.7;
          }
          // Use the same compressed projection as the campus sky. Each sheet
          // slightly deflects the reflection without breaking the skyline.
          vec2 cloudUV=R.xz/(.34+.66*max(.0,R.y))*2.62+vec2(23.6,14.2);
          float bank=0.;
          float weight=.52;
          for (int i=0; i<${low?3:5}; i++) {
            bank+=weight*courtNoise(cloudUV);
            cloudUV=mat2(1.624,1.218,-1.218,1.624)*cloudUV+vec2(17.1,9.2);
            weight*=.51;
          }
          float cloud=smoothstep(.37,.63,bank)*smoothstep(.01,.21,R.y);
          sky=mix(sky,uSkyHorizon*(1.23-.34*smoothstep(.55,.81,bank)),cloud*.87);
        }
        vec3 hit = vCourt+R*dist;
        vec2 cell = vec2(dot(hit.xz,sideWall?d:eastAxis)/1.53,hit.y/3.7);
        if (faculty) {
          vec2 pane=floor(vec2(dot(vCourt.xz,vec2(.62,.78))/1.44,vCourt.y/3.3));
          cell+=.044*(vec2(courtHash(pane),courtHash(pane+19.))-.5);
        }
        float shift = fract(sin(dot(floor(cell),vec2(4.14,2.34)))*434.02);
        vec2 grid = abs(fract(cell)-.5);
        vec2 aa = clamp(fwidth(cell),vec2(.012),vec2(.13));
        float rail = smoothstep(.32-aa.y,.32+aa.y,grid.y)+.52*smoothstep(.47-aa.x,.47+aa.x,grid.x);
        float block = .16+.18*shift+.31*rail;
        vec3 opposite = mix(uSkyHorizon*block,sky,smoothstep(roof-.25,roof+.35,hit.y));
        if (faculty) {
          float blockId=courtHash(vec2(floor(cell.x/5.),.7));
          float cap=roof+blockId*1.7;
          float mullion=1.-smoothstep(.005,.022+aa.x,grid.x);
          float louvre=.5+.5*sin(hit.y*15.);
          vec3 metal=mix(vec3(.41,.48,.51),vec3(.69,.64,.53),blockId);
          if (sideWall && lateral>0.) metal=vec3(.46,.24,.16);
          vec3 office=metal*(.16+.39*shift+.16*louvre+.29*mullion);
          vec3 structure=mix(office,metal,clamp(rail,0.,1.));
          structure*=.36+.64*smoothstep(2.,14.,hit.y);
          opposite=mix(uSkyHorizon*structure,sky,smoothstep(cap-.33,cap+.33,hit.y));
          opposite=mix(uSkyHorizon*vec3(.27,.26,.23),opposite,smoothstep(3.7,4.4,hit.y));
        }
        if (insideRamp) {
          // Opposite side of the undercroft reflected in the diagonal walls.
          // Clamp the view to the soffit, with daylight through both portals.
          vec2 run=vec2(-.7719,.63572);
          vec2 p=vCourt.xz-vec2(103.36,-74.13);
          float along=dot(p,run);
          float reach=7.36/f;
          float station=along+reach*dot(R.xz,run);
          float h=vCourt.y+R.y*reach;
          float floorY=4.07-.072*station;
          float aperture=smoothstep(15.,22.,station)*(1.-smoothstep(47.,55.,station));
          float rib=1.-smoothstep(.014,.036,abs(fract(station/1.89)-.5));
          float post=1.-smoothstep(.26,.43,abs(mod(station-18.6+3.2,6.4)-3.2));
          vec3 wall=mix(vec3(.085,.135,.17),vec3(.22,.28,.31),rib);
          wall=mix(wall,vec3(.49,.16,.07),post*.78);
          wall=mix(wall,vec3(.09,.1,.1),1.-smoothstep(floorY+.92,floorY+1.08,h));
          wall=mix(wall,vec3(.17,.16,.14),smoothstep(5.24,5.55,h));
          float lamp=(1.-smoothstep(.065,.17,abs(h-5.27)))*step(.35,fract(station/4.3));
          wall+=vec3(.42,.39,.32)*lamp;
          float reveal=smoothstep(1.,4.,h)*(1.-smoothstep(5.2,7.4,h));
          vec3 passage=mix(vec3(.09,.11,.12),opposite*.86,reveal);
          opposite=mix(passage,uSkyHorizon*wall,aperture);
        }
        // Cobalt enamels retain their pigment behind the reflective skin.
        // Multiply the reflection by each pane's own colour so the sky
        // never washes a deep ink-blue panel into the neighbouring azure.
        float blue = smoothstep(2.62,3.51,diffuseColor.b/(.005+diffuseColor.g));
        vec3 tint = mix(vec3(.57,.71,.9),vec3(.04,.07,.12)+.71*diffuseColor.rgb,blue);
        float spec = pow(max(dot(uSunDir,R),0.),340.)*uSunAmt;
        float falloff = 1.-smoothstep(115.,150.,dist);
        float nightLamp = step(.75,fract(sin(dot(floor(vCourt.xy/vec2(2.,3.6)),vec2(7.8,2.69)))*329.));
        float mirror = mix(.18,.29,blue)+.31*pow(1.-f,3.);
        if (faculty) {
          tint=mix(vec3(.64,.74,.85),vec3(.31,.48,.72),blue);
          mirror=(insideRamp?.53:.39)+.28*pow(1.-f,3.);
          if (insideRamp) falloff=1.;
        }
        totalEmissiveRadiance += mirror*tint*mix(sky,opposite,falloff)
          + 1.6*uSunCol*spec + uNight*nightLamp*vec3(.35,.25,.16)*(1.-blue*.8);
        diffuseColor.rgb *= mix(.53,.82,blue);`);
  };
  return mat;
}

function blueBox(ctx) {
  const {glass,Y} = ctx;
  const {put,solid} = frame(ctx,NW,TILT);
  put('#192336',WIDTH/2,12.13,DEPTH/2,WIDTH,13.06,DEPTH);
  put('#bfc5c2',WIDTH/2,18.64,DEPTH/2,WIDTH+.14,.19,DEPTH+.14);
  put('#a39e93',WIDTH/2,5.59,DEPTH/2,WIDTH+.08,.13,DEPTH+.08);
  solid(WIDTH/2,DEPTH/2,WIDTH,DEPTH,5.54,18.76);
  // Two inset glazed service cores flank the crossing, leaving sight lines
  // between the freestanding supports under the other two corners.
  for (const [u,v,w,d] of [[8.1,.45,16.1,.9],[28.3,20.6,14.2,12.6]]) {
    put('#6b777d',u,2,v,w,7.2,d);
    solid(u,v,w,d,-2,5.65);
  }
  const tones = ['#15356a','#1e55ac','#3879c9','#172536','#142c41','#243f56'];
  // Courses run from left to right as seen from Dalby. Dark vision panes
  // break up the saturated panels before the clear strip at the west end.
  const courses = [
    '01043221120320110','10220140232101201','21023102400231012','12200120122140102',
  ];
  // Thin glass on flush backing. Reflective box edges would flash white at
  // oblique angles between adjacent panes as the camera moves.
  const sheet = new THREE.PlaneGeometry(1,1).rotateY(Math.PI);
  for (const [corner,a,size,n] of [[0,0,WIDTH,25],[1,1,DEPTH,19],[2,2,WIDTH,25],[3,3,DEPTH,19]]) {
    const wall = frame(ctx,footprint[corner],TILT+a*Math.PI/2), bay = size/n;
    for (let row=0; row<4; row++) for (let i=0; i<n; i++) {
      const j = Math.floor(Math.abs(Math.sin(2.71*i+47*row+corner)*893.2)%3);
      const panel = corner===0 && i>=8 ? Number(courses[row][24-i])
        : corner===0 || i%9===6 || (i+3*row)%13===1 ? 3+j : j;
      const bottom = row===0 && corner===0 && i<11 ? Y : 5.64;
      const y0 = row===0 ? bottom : 5.64+row*3.23;
      const height = 5.64+(row+1)*3.23-y0;
      const [x,z] = wall.at((i+.5)*bay,-.059);
      glass.push(part(sheet,tones[panel],{x,y:y0+height/2,z,ry:-TILT-a*Math.PI/2,sx:bay-.007,sy:height-.012}));
      glass.at(-1).userData.treatment=1;
    }
  }
  sheet.dispose();
  for (let j=0; j<10; j++) put('#a19d90',3+3.4*j,5.51,DEPTH/2,.08,.065,DEPTH);
  const front = frame(ctx,faculty(8.8,0),TILT+Math.PI);
  // Brushed-metal reveal and a pair of sliding leaves with sidelights.
  front.put('#51575a',0,Y+.016,.89,4.54,.032,1.56);
  front.put('#99a3a6',0,Y+3.33,.68,5.67,.17,1.44);
  front.put('#41484a',0,Y+3.41,.69,5.76,.075,1.46);
  front.put('#d7dad4',0,Y+3.21,.66,5.42,.09,1.31);
  front.put('#252e36',0,Y+1.54,.19,5.25,3.08,.27);
  doors(ctx,front,0,Y,.34,4.98);
  for (const s of [-1,1]) {
    front.put(INOX,2.58*s,Y+1.6,.4,.15,3.2,.76);
    front.put(STEEL,2.2*s,Y+1.52,.48,.07,3.04,.075);
    front.put('#fff3ce',1.66*s,Y+3.15,.92,.24,.034,.2,ctx.glow);
    front.put('#d8e0dc',1.26*s,Y+2.66,.47,2.5,.115,.105);
    front.put('#c0c8c8',1.2*s,Y+2.87,.49,.049,.31,.09);
    front.put('#a4a9a2',2.92*s,Y+1.26,.064,.25,.44,.064);
    front.put('#32383d',2.92*s,Y+1.28,.11,.14,.23,.035);
    front.put('#3faa7b',2.92*s,Y+1.36,.131,.071,.03,.021);
  }
  front.put(BLUE,0,Y+2.97,1.25,5.45,.52,.14);
  front.label(0,0,Y+2.97,1.33,3.7,.46);
  for (const v of [19.5,23]) {
    put('#b5bbbd',WIDTH-.78,1.92,v,.26,7.4,.24);
    for (let i=0; i<21; i++) put('#545f63',WIDTH-.68,.105*i-.41,v-1.56,.15,.079,3.18);
  }
}

function doors(ctx,frame,u,b,v,width) {
  const {put} = frame;
  put('#1b2834',u,b+1.35,v,width,2.7,.09);
  for (let i=0; i<4; i++) {
    const c = u+width*(i-1.5)/4;
    put(i===0||i===3?'#3f535c':'#293640',c,b+1.32,v+.058,width/4-.07,2.49,.04,ctx.glass);
    put('#dddcd8',c,b+1.22,v+.09,width/4-.07,.054,.03);
    put(STEEL,c,b+.086,v+.085,width/4-.07,.128,.035);
  }
  for (const s of [-1,1]) put(INOX,u+s*.15,b+1.13,v+.139,.038,.78,.054);
  for (let k=-2; k<=2; k++) put(STEEL,u+width*k/4,b+1.35,v+.082,.054,2.7,.056);
}

function bessemer(ctx) {
  const {Y,glass,glow,shrubs} = ctx;
  const entry = [89.84,-105.68], face = frame(ctx,entry,-.1232);
  const {put,solid,at,label} = face;
  // The different laser scan tiers form a saw-tooth. The curtain hangs in
  // front on one straight line from the corner with EEE to City & Guilds.
  const mullions = 52, pitch = 1.5;
  put('#384843',-7.5,12.76,.92,78,17.62,.48);
  for (let k=0; k<=mullions; k++) {
    const u = -46.5+k*pitch;
    put('#c2cfc8',u,12.76,1.21,.075,17.64,.2);
    if (k===mullions) continue;
    for (let level=0; level<5; level++) {
      const tint = ['#526f73','#485f62','#607c81','#46616b'][(k*7+Math.floor(k/4)+level*3)%4];
      put(tint,u+pitch/2,Y+1.76+level*3.5,1.18,1.45,3.36,.09,glass);
    }
  }
  solid(-7.5,.72,78,.98,Y-.1,21.49);
  for (let k=0; k<=5; k++) {
    const y = Y+3.5*k;
    put('#798984',-7.5,y,1.24,78,.42,.17);
    put(INOX,-7.5,y+.2,1.29,78,.068,.19);
    put(GRAPHITE,-7.5,y-.21,1.25,78,.084,.21);
    if (k<5) put('#bdc6bb',-7.5,y+2.61,1.23,78,.064,.13);
  }
  // The roof screen and entrance canopy are separate red volumes.
  put('#bb1f45',-1.1,24.75,-5.6,18.94,6.64,7.92);
  put('#e33f5d',-1.1,24.75,-1.6,19.04,6.64,.16);
  put('#8f2341',-1.1,28.12,-5.6,19.23,.16,8.29);
  for (let i=0; i<=12; i++) put('#b82146',-10.57+i*1.578,24.75,-1.49,.036,6.64,.066);
  for (const [u,len] of [[-26,39.4],[19.2,25.4]]) {
    put('#394343',u,Y+.82,1.48,len,1.64,.22);
    for (let j=0; j<12; j++) put('#75837e',u,Y+.16+j*.121,1.62,len,.046,.11);
    for (let k=0; k<3; k++) put('#bdbcb4',u,Y+.067+.134*k,2.06-.17*k,len,.134,1.44-.34*k);
    solid(u,1.98,len,1.56,Y,Y+1.64);
  }
  const leaf = new THREE.ConeGeometry(.067,.81,4);
  for (let i=0; i<11; i++) {
    const u=-39+2.33*i;
    put('#a6a6a0',u,Y+.26,3.39,2.32,.52,1.14);
    put('#4e4735',u,Y+.526,3.39,2.29,.05,1.01);
    solid(u,3.39,2.32,1.14,Y,Y+.6);
    for (let j=0; j<12; j++) {
      const a=2.4*j, tilt=.2+(j%6)*.187, r=.35*Math.sin(tilt);
      const [x,z]=at(u-.15*Math.sin(i)-r*Math.cos(a),3.39+r*Math.sin(a));
      ctx.parts.push(part(leaf,j%3?'#617951':'#99a576',{x,y:Y+.52+.37*Math.cos(tilt),z,ry:a,rz:tilt}));
    }
  }
  leaf.dispose();
  // Recess the entrance under a projecting pink-red portal. The lobby sits
  // above the deck on fourteen steps, with a landing at each set of doors.
  const landing = Y+2.24;
  stair(ctx,at(0,3.55),[90.77,-96.38],6.36,landing,Y,14,1.06,true);
  put('#b6b8b6',0,Y+1.12,2.4,6.68,2.24,2.36);
  face.floor(0,2.4,6.68,2.36,landing);
  doors(ctx,face,0,landing,1.55,5.9);
  put('#25444d',0,landing+3.12,1.57,6.8,.96,.15);
  label(1,0,landing+3.1,1.67,5.23,.61);
  for (const s of [-1,1]) {
    put('#46636a',s*3.54,Y+3.14,4.64,.088,6.27,6.7,glass);
    for (const v of [2.1,4.9,7.78]) {
      const [x,z]=at(s*3.54,v);
      ctx.parts.push(part(CYL(.151,.151,6.29,14),INOX,{x,y:Y+3.14,z}));
    }
    put('#ba143e',s*3.54,Y+5.84,4.64,.46,1.46,6.7);
    put('#ec2853',s*3.54,Y+5.84,8.015,.51,1.46,.12);
    solid(s*3.54,4.64,.5,6.7,Y,10.8);
    for (let i=0; i<3; i++) {
      const u=s*4.73, v=3.8+2.14*i;
      put('#7c7c76',u,Y+.45,v,1.76,.9,1.98);
      put('#514332',u,Y+.93,v,1.68,.09,1.89);
      solid(u,v,1.76,1.98,Y,Y+.95);
      for (let j=0; j<8; j++) {
        const [x,z] = at(u+.52*Math.cos(j*1.8),v+.66*Math.sin(j*1.8));
        shrubs.push([x,Y+1.06,z,.29,j%3?'#4e713a':'#789041']);
        put(j%3?'#a92c56':'#f485b4',u+.56*Math.cos(j*1.8),Y+1.29,v+.69*Math.sin(j*1.8),.15,.13,.18);
      }
    }
  }
  put('#ae113a',0,Y+6.43,4.78,7.58,.58,7.28);
  put('#e22a4d',0,Y+6.43,8.44,7.6,.62,.15);
  put('#d2c9bd',0,Y+6.12,4.83,6.6,.054,7.05);
  for (const u of [-2.4,0,2.4]) put('#fff3dc',u,Y+6.07,4.83,.086,.05,5.62,glow);
}

function electrical(ctx) {
  const {Y,glass,glow} = ctx;
  const front = frame(ctx,[45.3,-73.99],-1.6911);
  const {put,solid,label} = front;
  // North is to the right when looking at this facade. A recessed white
  // colonnade supports the projecting spandrels of the upper laboratories.
  const width = 65, centre = -6.8;
  put('#a8aba9',centre,(Y-1.82)/2,-9.76,65.44,Y+1.82,19.52);
  put('#c0c5c2',centre,Y+2.79,-9.76,65.44,.16,19.52);
  for (const [u,w] of [[6.45,38.91],[-29.16,20.65]]) {
    put('#aab3b2',u,Y+1.36,-9.76,w,2.72,19.48);
  }
  put('#484d50',centre,27.42,.72,width,37.85,1.51);
  solid(centre,.7,width,1.42,8.43,46.44);
  for (let k=0; k<10; k++) {
    const y = 8.52+3.755*k;
    put('#7c8081',centre,y+.56,1.5,width,1.07,.24);
    put('#c83e2b',centre,y+.52,1.66,width,.107,.127);
    put('#c7cecd',centre,y+1.13,1.61,width,.14,.4);
    put('#555c60',centre,y+3.33,1.56,width,.074,.12);
    if (k===4 || k===9) put('#c8c5b9',centre,y+3.7,1.02,width+.36,.38,3.25);
    for (let i=0; i<33; i++) {
      const u = centre-width/2+(i+.5)*width/33;
      const tone = ['#465c68','#30404c','#68818e','#3b505b','#364c57'][(i+Math.floor(i/4)+3*k)%5];
      put(tone,u,y+2.37,1.5,width/33-.086,2.4,.095,glass);
    }
  }
  for (let i=0; i<=33; i++) {
    const u = centre-width/2+i*width/33;
    put(i%3?'#a0aaac':'#d9d8d4',u,27.4,1.55,i%3?.074:.13,37.77,.16);
    if (u < -12 || u>24) continue;
    put('#34464f',u,Y+1.77,.137,width/33-.065,3.5,.13,glass);
    put(INOX,u-width/66,Y+1.76,.17,.07,3.54,.21);
  }
  for (let u=-8.56; u<25; u+=5.71) {
    put('#e6e2db',u,Y+1.94,1.66,.5,3.88,.56);
    put(INOX,u,Y+.14,1.66,.56,.28,.62);
    solid(u,1.66,.5,.56,Y,8);
    put('#fff6e5',u+2,Y+3.44,1.3,2,.04,.12,glow);
  }
  doors(ctx,front,0,Y,.31,3.79);
  put('#deddd7',6.46,Y+3.61,1.08,37.58,.24,2.46);
  put('#e74422',6.48,Y+4.02,2.24,37.38,1.09,.35);
  put('#b32815',6.48,Y+3.48,2.12,37.38,.1,.52);
  label(2,1.83,Y+4.02,2.45,16.7,.71);
  label(5,-9.51,Y+4.02,2.45,4.89,.51);
  // White tower at the link, followed by green fascia and the living wall.
  put('#eaece7',-14.65,Y+5.25,1.25,4.02,5.04,.48);
  put('#f3f4ef',-14.65,Y+5.98,1.51,4.21,3.58,.71);
  put('#ffffff',-14.65,Y+3.36,1.01,4.4,1.29,.59);
  for (const s of [-1,1]) put('#e9e9e4',-14.65+s*1.79,Y+1.9,.63,.34,3.8,1.22);
  for (const s of [-1,1]) {
    put(GRAPHITE,-14.65+s*1.58,Y+1.36,1.3,.084,2.74,.07);
    put(STEEL,-14.65+s*1.6,Y+.12,1.3,.21,.24,.23);
  }
  put(GRAPHITE,-14.65,Y+2.68,1.3,3.22,.09,.07);
  put('#17181c',-14.65,Y+3.18,1.508,3.62,.58,.095);
  label(3,-14.65,Y+3.18,1.57,3.31,.45);
  put('#69ac38',-23.1,Y+4.02,1.23,12.85,1.06,.47);
  label(4,-22.3,Y+4.03,1.49,8.5,.59);
  put('#344932',-22,Y+1.55,.37,9.3,3.86,.59);
  for (let i=0; i<13; i++) for (let j=0; j<5; j++) {
    const [x,z] = front.at(-17.9-i*.69,.59);
    ctx.shrubs.push([x,Y+.18+j*.68,z,.52, ['#516f31','#738b48','#415f30','#819650'][(j+i*3+Math.floor(i/5))%4]]);
  }
}

function signs(ctx) {
  const atlas = document.createElement('canvas');
  atlas.width=2048; atlas.height=2048;
  const g = atlas.getContext('2d');
  g.fillStyle = '#fff'; g.textAlign='center'; g.textBaseline='middle';
  const texts=['Faculty Building','Bessemer Building','Electrical and Electronic Engineering','Sherfield Walkway','Grantham Institute','Energy Futures Lab','Imperial','College','London',
    'City and Guilds Building','Dalby Court','William Ernest Dalby  ·  1862–1936','College Café','Alumni Visitor Centre',
    '← Down ramp','Queen’s Lawn','Central Library','Imperial College Road'];
  const pos=[], uv=[], idx=[];
  const drawn = new Set();
  for (const [i,[x,z],y,ry,w,h] of ctx.labels) {
    g.font='600 94px "Helvetica Neue", Arial, sans-serif';
    if (!drawn.has(i)) g.fillText(texts[i],1024,i*108+54,1996);
    drawn.add(i);
    const width = Math.min(2048,g.measureText(texts[i]).width+24), start=pos.length/3;
    for (const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      pos.push(x+s*w*.5*Math.cos(ry),y+t*h*.5,z-s*w*.5*Math.sin(ry));
      uv.push(.5+s*width/4096,1-(i*108+54-t*53)/2048);
    }
    idx.push(start,start+1,start+2,start,start+2,start+3);
  }
  const tex = new THREE.CanvasTexture(atlas);
  tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.15,alphaTest:.3});
  ctx.world.nightHooks.push(n=>{mat.emissiveIntensity=.15+n*.8;});
  ctx.group.add(new THREE.Mesh(geo,mat));
}

// Soft occlusion immediately under the benches, pots, posts and tables.
// A single batch of vertex alpha gradients also works without a shadow map.
function groundContacts(ctx) {
  const pos=[],colors=[],index=[];
  for (const {at,u,v,w,d} of ctx.contacts) {
    const i=pos.length/3;
    for (const [scale,spread,alpha] of [[.72,0,.37],[1,.04,.22],[1,.46,0]]) {
      const dx=w*.5*scale+spread, dz=d*.5*scale+spread;
      for (const [a,b] of [[-dx,-dz],[-dx,dz],[dx,dz],[dx,-dz]]) {
        const [x,z]=at(u+a,v+b);
        pos.push(x,ctx.Y+.015,z);
        colors.push(.025,.029,.036,alpha);
      }
    }
    index.push(i,i+1,i+2,i,i+2,i+3);
    for (let j=0;j<8;j++) {
      const a=i+j, b=j%4===3?a-3:a+1;
      index.push(a,a+4,b+4,a,b+4,b);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));
  geometry.setIndex(index);
  const obj=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  }));
  obj.name='Dalby Court · furniture shadows';
  ctx.group.add(obj);
}

function seating(ctx) {
  const {parts,Y,glow,low,shrubs} = ctx;
  // Four individually mapped benches mark the long axis of the court.
  for (const [x,z,a] of [[58,-74.42,TILT],[64.64,-75.19,TILT],[71.37,-75.97,TILT],[78.15,-76.76,TILT],
    [102.84,-87.9,1.45],[107.43,-88,1.45]]) {
    const {put,solid} = frame(ctx,[x,z],a);
    put('#5d5650',0,Y+.2,0,2.23,.4,.78);
    solid(0,0,2.4,.86,Y,Y+.46);
    for (const s of [-1,1]) {
      put('#aeafa9',1.14*s,Y+.23,0,.16,.46,.92);
      if (!low) for (let j=0; j<3; j++) put('#9f805c',0,Y+.18+j*.092,s*.414,2.13,.081,.043);
    }
    for (let i=0; i<9; i++) put(i%2?'#af916a':'#a88660',0,Y+.428,(i-4)*.1,2.13,.07,.089);
  }
  const chair = ([x,z],a) => {
    const {put} = frame(ctx,[x,z],a);
    put('#6a7171',0,Y+.45,0,.42,.05,.41);
    for (let j=0; j<3; j++) put('#61696b',0,Y+.62+j*.079,.18,.405,.062,.033);
    for (const s of [-1,1]) {
      put(STEEL,s*.19,Y+.4,.18,.031,.8,.03);
      put(STEEL,s*.19,Y+.22,-.18,.031,.44,.03);
    }
  };
  // Pale set-out line beneath the café tables across the front of Faculty.
  const stripe=frame(ctx,[70.4,-63.02],TILT);
  stripe.put('#edece4',0,Y+.011,0,19.1,.019,.19);
  for (const [x,z] of [[62.3,-62.05],[65.48,-62.43],[74.7,-63.54],[77.8,-63.9],[82.1,-67.29],[85.3,-69.64],[88.6,-72.46],[54.7,-82.4],[54.3,-86.1],[53.8,-89.8],[53.4,-93.5],[61.8,-92.6],[65.5,-93.1],[69.2,-93.5]]) {
    const {put,at,solid} = frame(ctx,[x,z],TILT);
    put('#a4a6a1',0,Y+.73,0,.92,.052,.92);
    put(GRAPHITE,0,Y+.37,0,.08,.72,.08);
    put(GRAPHITE,0,Y+.044,0,.54,.074,.54);
    solid(0,0,1.39,1.37,Y,Y+.76);
    for (let j=0; j<4; j++) {
      const a=j*Math.PI/2;
      chair(at(-Math.sin(a)*.68,Math.cos(a)*.68),TILT+a+.11*Math.sin(x+j));
    }
  }
  const planter = (x,z,hex,palms) => {
    const {put,solid,at} = frame(ctx,[x,z],TILT+Math.PI/2);
    const width = palms?2.45:1.34;
    put('#504b44',0,Y+.054,0,width-.12,.105,.85);
    put(hex,0,Y+.55,0,width,.93,1.04);
    put('#463a30',0,Y+1.022,0,width-.11,.023,.94);
    solid(0,0,width,1.04,Y,Y+1.05);
    for (let j=0; j<7; j++) {
      const [px,pz] = at((j-3)*width/8,.17*Math.cos(j*3));
      shrubs.push([px,Y+1.18,pz,.28,j%2?'#7c8c3b':'#a39841']);
    }
    if (!palms) return;
    for (const u of [-.61,.61]) {
      const [px,pz] = at(u,0), h = (u<0?1.63:1.06)+.19*Math.sin(x);
      parts.push(part(CYL(.079,.116,h,7),'#816343',{x:px,y:Y+1+h/2,z:pz}));
      // Folded lance-shaped leaves in two staggered rings.
      const geo = new THREE.ConeGeometry(1,1,3);
      for (let j=0; j<(low?10:20); j++) {
        const a = 2.4*j, tilt = .38+(j%7)*.193, span=.74+.15*Math.sin(j*2);
        const r = Math.sin(tilt)*span*.48;
        parts.push(part(geo,j%3?'#597642':'#84974a',{x:px-Math.cos(a)*r,y:Y+1+h+Math.cos(tilt)*span*.45,
          z:pz+Math.sin(a)*r,ry:a,rz:tilt,sx:.042,sy:span,sz:.097}));
      }
      geo.dispose();
    }
  };
  for (const [i,x] of [72.6,76.65,80.7,96.54].entries()) {
    planter(x,-90.94-.115*(x-72.6),i%2?'#78aa32':'#2174b7',true);
  }
  for (const [x,z] of [[50.2,-82.1],[49.8,-85.91],[49.4,-89.73],[49,-93.55]]) planter(x,z,'#bc2764',true);
  for (const [x,z] of [[49.4,-68.3],[47.86,-79.72],[49.85,-64.6]]) planter(x,z,'#195ead',false);
  for (const [x,z] of [[56.6,-79.1],[66,-80.2],[75.45,-81.3],[84.9,-82.4]]) {
    const {put,label} = frame(ctx,[x,z],TILT);
    parts.push(part(CYL(.054,.087,5.8,8),'#8e989c',{x,y:Y+2.9,z}));
    put(STEEL,0,Y+5.73,0,.51,.084,.51);
    put('#fffbea',0,Y+5.58,0,.31,.24,.31,glow);
    put('#124576',.51,Y+4.03,0,.84,2.15,.027);
    const back = frame(ctx,[x,z],TILT+Math.PI);
    for (const side of [-1,1]) {
      const text = side===1?label:back.label;
      text(6,side*.51,Y+4.87,.019,.72,.18);
      text(7,side*.48,Y+4.69,.019,.66,.18);
      text(8,side*.47,Y+4.51,.019,.64,.18);
      for (let j=0; j<4; j++) put(j%2?'#577dd8':'#2989c5',.51,Y+3.36+j*.14,side*.016,.82,.092,.006,parts,.43);
    }
    for (const side of [-1,1]) put(STEEL,.51,Y+4.03+side*1.08,0,1,.032,.045);
  }
}

export function buildCourtDetail(world,group,Y,parts,glow,brick) {
  const ctx = {world,group,Y,parts,glow,brick,contacts:[],low:world.quality==='low',labels:[],glass:[],shrubs:[]};
  // The landing overhangs the retaining wall enough for a player radius
  // to clear it on the last upward step.
  const landing = frame(ctx,[49.34,-57.74],heading([49.34,-57.74],[51.51,-40.83]));
  landing.put('#b5b3ad',0,Y-.18,0,1.34,.36,3.49);
  landing.floor(0,0,1.36,3.49,Y);
  stair(ctx,landing.at(.67,0),[51.51,-40.83],3.49,Y,world.heightAt(51.51,-40.83),32,2.55,false);
  boardwalk(ctx);
  blueBox(ctx);
  bessemer(ctx);
  electrical(ctx);
  seating(ctx);
  eastApproach(ctx,frame,doors);
  signs(ctx);
  groundContacts(ctx);
  world.addShrubs(ctx.shrubs);
  // One shared material and draw call for the three glazing treatments.
  for (const g of ctx.glass) {
    const values=new Uint8Array(g.attributes.position.count).fill(g.userData.treatment||0);
    g.setAttribute('treatment',new THREE.BufferAttribute(values,1));
  }
  const glass = new THREE.Mesh(mergeParts(ctx.glass),curtainMaterial(ctx.low));
  glass.receiveShadow = true;
  glass.name = 'Dalby Court · curtain walls';
  group.add(glass);
}

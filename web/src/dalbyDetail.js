// South Kensington, relative to the Queen's Tower origin. See docs/dalby.md for
// survey control, dated photographs and which face dimensions are estimates.
import * as THREE from 'three';
import { bessemer,origin as bsOrigin,angle as bsAngle } from './bessemer.js';
import { electrical, origin as eeOrigin, angle as eeAngle } from './electrical.js';
import { facultyGlass } from './facultyGlass.js';
import { TILT,NW,faculty,footprint,entrance,westTerrace,lintel,buildFaculty } from './faculty.js';
import { elevation,reflectWindows } from './reflections.js';
import { prepareSherfield } from './sherfield.js';
import { eastApproach, timberRamp } from './dalbyEast.js';
import { BOX, CYL, part, mergeParts, ringOf, pointInRing, buildingUniforms } from './geom.js';

const FACULTY = 'Faculty Building';
const STEEL = '#adb4b6', INOX = '#d7dcdb', GRAPHITE = '#2c353a';
const TOP = [103.36, -74.13], FOOT = [51.9, -31.75];
const distance = (a, b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
const heading = (a, b) => Math.atan2(b[1]-a[1], b[0]-a[0]);
const plan = ([x,z], a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return (u,v) => [x+c*u-s*v, z+s*u+c*v];
};
const ramp = plan(TOP,heading(TOP,FOOT));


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
  d.s[0] = [41.7,-100.7, 98.5,-107.6, 98.5,-73.45, ...westTerrace, 46.95,-57.74];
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
    [FACULTY]: faculty(entrance,-2.1),
    'Bessemer Building': [91.85,-95.5],
    'Electrical & Electronic Engineering Building': [48.1,-74.32],
  };
  for (const e of data.dash ?? []) if (Object.hasOwn(targets,e.n)) [e.x,e.z] = targets[e.n];
  // The mapped door on the east flank is a vehicle entrance to the car park.
  const e = data.entrances?.find(e => e.n === FACULTY);
  if (e) { [e.x,e.z] = faculty(entrance,0); e.a = Math.PI-TILT; }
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
      if (!centreRail) {
        // Black square pickets and a continuous handrail on the stairs
        // between the Court and the lower Skempton passage.
        rod('#30353a',a,b,h0+.092,h1+.092,v,.061,.051);
        rod('#282e30',a,b,h0+.961,h1+.961,v,.074,.078);
        const n=Math.ceil((b-a)/.139);
        for(let k=0;k<n;k++) {
          const f=k/n;
          put('#303234',a+f*(b-a),h0+f*(h1-h0)+.516,v,.026,.859,.028);
        }
      }
      if (v) rod('#bfbeb9',a,b,h0+.035,h1+.035,v,.16,.34);
      if(centreRail) for (const y of [.68,.93]) rod(INOX,a,b,h0+y,h1+y,v,.053);
      else rod('#3d4244',a,b,h0+.687,h1+.687,v*.938,.043);
      const n = Math.ceil((b-a)/1.5);
      for (let i=0; i<n; i++) {
        const t=(i+.11)/n;
        put(centreRail?STEEL:'#323637',a+(b-a)*t,h0+(h1-h0)*t+.37,v,.055,1.194,.055);
      }
    }
    put(STEEL,length-.05,low+.45,v,.055,.94,.055);
    if(centreRail)solid(length/2,v,length,.08,base,high+.95);
    else {
      solid(run/2,v,run,.08,base,high+.98);
      solid((run+length)/2,v,length-run,.08,base,mid+.98);
      for(const u of [-.71,0])put('#242828',u,high+.487,v,.078,.988,.072);
      for(const h of [.1,.954])put('#2c3132',-.349,high+h,v,.741,.05,.068);
      for(let k=1;k<6;k++)put('#313537',-.119*k,high+.5,v,.027,.883,.034);
    }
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
    rod('#414548',0,L,Y+.48,end+.48,v,.172,1.042);
    rod('#788183',0,L,Y+1.012,end+1.012,v,.226,.073);
    rod('#434749',0,L,Y+.073,end+.073,v*.958,.036,.133);
    rod(STEEL,.17,L-.17,y(.17)+.899,y(L-.17)+.899,inner,.057);
    for (let u=.17; u<L; u+=1.79) {
      put('#6c7478',u,y(u)+.872,(inner+v)/2,.045,.053,.188);
      put('#373e43',u,y(u)+.527,v,.019,.955,.183);
      if (!low && u>5 && v>0) put('#383f3e',u,y(u)-.33,0,.046,.15,4.52);
    }
    for (const u of [.17,L-.17]) put(STEEL,u,y(u)+.83,inner,.062,.18,.066);
    rod('#25292a',0,L,Y+.814,end+.814,v*.957,.023,.071);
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
    put('#39485b',(a+b)/2,2.79,v,b-a,8.01,.21);
    solid((a+b)/2,v,b-a,.21,-1.25,lintel);
    for (let i=0;i<n;i++) {
      const u=a+(i+.5)*bay;
      put(i%3?'#344954':'#405660',u,2.99,v*.965,bay-.07,7.57,.066,ctx.glass);
      ctx.glass.at(-1).userData.treatment=2;
      put('#586267',u-bay/2,2.99,v*.96,.062,7.61,.121);
    }
    for (const h of [.19,3.43,lintel-.062]) put(STEEL,(a+b)/2,h,v*.958,b-a,.09,.09);
  }
  // The soffit starts on a diagonal at the north face. Trim the ceiling
  // rails in the local frame rather than letting them cross the glass.
  for (const v of [-1.41,1.41]) {
    put('#424b4f',36.73,lintel-.067,v,24.5,.102,.122);
    for (let i=0;i<5;i++)put('#dbdacd',26.05+5.27*i,lintel-.128,v,1.92,.027,.061,glow);
  }
  for(let i=0;i<15;i++) {
    const u=24.62+1.75*i;
    const v=Math.min(3.84,(u-21.87)/1.563);
    put('#807f75',u,lintel-.05,(v-3.84)/2,.017,.019,v+3.84);
  }
  linkOverRamp(ctx,frame(ctx,TOP,heading(TOP,FOOT)));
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
    parts.push(part(CYL(.35,.35,lintel-base,16),'#d47948',{x,y:(lintel+base)/2,z}));
    parts.push(part(CYL(.396,.397,.155,14),'#b5b9b2',{x,y:lintel-.084,z}));
    parts.push(part(CYL(.39,.43,.49,14),'#a49c8f',{x,y:base+.284,z}));
    solid(u,v,.66,.66,base,lintel);
  }
}

// The glazed internal crossing is well down the slope. Its floor is near
// the datum of Dalby Court. The public ramp runs underneath it.
function linkOverRamp(ctx,f) {
  const {Y,group,glow,low}=ctx;
  const {put,solid}=f, centre=41.37, depth=2.896;
  const film=[], floor=Y-.058, h=lintel-floor-.127;
  put('#3e4344',centre,floor-.172,0,depth,.344,8.01);
  put('#93928c',centre,floor-.328,0,depth-.102,.048,7.941);
  solid(centre,0,depth,7.998,floor-.351,lintel);
  for(const side of [-1,1]) {
    const u=centre+side*(depth/2-.022);
    for(const y of [floor+.053,floor+h-.015])
      put('#222d33',u,y,0,.123,.107,7.974);
    put('#6e9491',u,floor+h*.5,0,.018,h-.086,7.94,film);
    for(let j=-3;j<=3;j++)put('#263337',u,floor+h*.5,j*1.314,.086,h,.051);
    put('#777e7d',u,floor+.939,0,.046,.038,7.93);
    put('#243137',centre,floor+h*.5,side*3.918,depth-.056,h-.032,.06);
    if(!low)for(let j=-24;j<=24;j++)
      put('#99aeaa',u,floor+1.318,j*.155,.029,.019,.048);
  }
  put('#777e7b',centre,lintel-.062,0,depth,.123,7.96);
  for(const v of [-2.59,0,2.59]) {
    put('#e8f3db',centre,lintel-.149,v,.11,.043,1.388,glow);
    put('#c2bfae',centre,floor-.369,v,.086,.024,1.164,glow);
  }
  const mat=new THREE.MeshPhongMaterial({transparent:true,opacity:.251,depthWrite:false,
    vertexColors:true,specular:'#bacac9',shininess:54});
  const screen=new THREE.Mesh(mergeParts(film),mat);
  screen.name='Faculty Building · glazed crossing';
  group.add(screen);
}

// A large facade fills the field of view on the ramp. Trace a reflected ray
// across the court to the level bands of the facing block, or to the sky above.
function curtainMaterial(low) {
  const mat = new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey = () => 'dalby-curtain-v4-'+low;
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
        uniform float uNight,uSunAmt;
        ${facultyGlass(low)}`)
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
        bool lab=vTreatment>4.5;
        bool tower=lab && vTreatment<5.5;
        bool faculty = vTreatment>.5 && !lab;
        bool insideRamp = vTreatment>1.5&&vTreatment<2.5;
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
          wall=mix(wall,vec3(.17,.16,.14),smoothstep(6.54,6.8,h));
          float lamp=(1.-smoothstep(.065,.17,abs(h-6.59)))*step(.35,fract(station/4.3));
          wall+=vec3(.42,.39,.32)*lamp;
          float reveal=smoothstep(1.,4.,h)*(1.-smoothstep(5.2,7.4,h));
          vec3 passage=mix(vec3(.09,.11,.12),opposite*.86,reveal);
          opposite=mix(passage,uSkyHorizon*wall,aperture);
        }
        float spec=pow(max(dot(uSunDir,R),0.),423.)*uSunAmt;
        vec3 n=inverseTransformDirection(normal,viewMatrix);
        float falloff=insideRamp?1.:1.-smoothstep(115.,150.,dist);
        vec3 scene=mix(sky,opposite,falloff);
        if(faculty && !insideRamp) {
          coatFaculty(diffuseColor.rgb,totalEmissiveRadiance,n,scene,f);
          totalEmissiveRadiance+=uSunCol*spec;
        } else {
          float nightLamp=step(.75,courtHash(floor(vCourt.xy/vec2(2.,3.6))));
          float mirror=(tower?.461:insideRamp?.397:.183)+.34*pow(1.-f,3.);
          ${low?'':'scene=throughWindowOn(vCourt,n,scene,vec2(.00094*sin(vCourt.y*2.42),.0006*cos(vCourt.x*4.)));'}
          totalEmissiveRadiance+=mirror*vec3(.743,.817,.89)*scene
            +1.6*uSunCol*spec + uNight*nightLamp*vec3(.31,.25,.166);
          if(lab) {
            vec3 look=normalize(vCourt-cameraPosition);
            vec2 axis=vTreatment>6.5?vec2(.9924,-.1229):vec2(-.12,-.99277);
            vec2 q=vec2(dot(vCourt.xz,axis),vCourt.y-4.07);
            vec2 slope=vec2(dot(look.xz,axis),look.y)/max(f,.055);
            float shine=pow(1.-f,2.);
            vec3 room=officeBay(q+vec2(2.57,0.),slope);
            float dim=tower?.137:vTreatment>6.5?.223:.158;
            totalEmissiveRadiance*=tower?1.026:vTreatment>6.5?.878:.436;
            totalEmissiveRadiance+=room*(dim+.135*uNight)*(1.-.754*shine);
            if(vTreatment>6.5) {
              // Shade spandrels and blinds on the same sheet. Separate
              // coplanar strips fight for depth in distant reflections.
              float h=mod(q.y,3.5);
              float bay=floor(dot(vCourt.xz-vec2(89.84,-105.68),axis)/1.5);
              float edge=max(.004,fwidth(h));
              float veil=1.-smoothstep(.508-edge,.514+edge,abs(h-.772));
              if(q.y<3.5 && mod(bay+31.,8.)!=3.) {
                float drop=.37+mod((bay+31.)*139.,17.)*.089;
                veil=max(veil,smoothstep(3.474-drop-edge,3.474-drop+edge,h));
              }
              float rib=.986+.014*cos(vCourt.y*157.)*(1.-smoothstep(.006,.035,fwidth(vCourt.y)));
              totalEmissiveRadiance*=1.-.128*veil;
              diffuseColor.rgb=mix(diffuseColor.rgb,rib*vec3(.149,.182,.163),veil*.694);
            }
          }
          if(tower) {
            vec2 w=vec2(dot(vCourt.xz,vec2(-.12,-.99277)),vCourt.y);
            float blind=courtHash(floor(w/vec2(1.54,3.9)));
            float slats=(.5+.5*cos(w.y*102.))*(1.-smoothstep(.015,.064,fwidth(w.y)));
            float visor=step(.751,blind)*step(.413,fract((w.y-1.45)/3.9));
            totalEmissiveRadiance+=visor*(.05+.048*slats)*vec3(.866,.831,.75);
          }
          diffuseColor.rgb*=lab?.284:.47;
        }`);
  };
  if(low)return mat;
  const bes=plan(bsOrigin,bsAngle);
  const eee=plan(eeOrigin,eeAngle);
  return reflectWindows(mat,[
    ...footprint.map((p,i)=>elevation(footprint[(i+1)%4],p,4.07,18.68,65)),
    elevation(bes(-46.5,1.21),bes(31.5,1.21),4.07,21.62,59),
    elevation(eee(-39.3,1.55),eee(25.7,1.55),4.07,46.44,57),
    elevation(ramp(15.8,-3.98),ramp(53.8,-3.98),-1,lintel,13),
    elevation(ramp(48.6,3.98),ramp(28.6,3.98),-1,lintel,13),
  ]);
}

function doors(ctx,frame,u,b,v,width) {
  const {put} = frame;
  put('#1b2834',u,b+1.35,v,width,2.7,.09);
  for (let i=0; i<4; i++) {
    const c = u+width*(i-1.5)/4;
    put(i===0||i===3?'#3f535c':'#293640',c,b+1.32,v+.058,width/4-.07,2.49,.04,ctx.glass);
    if(width<4.13)ctx.glass.at(-1).userData.treatment=6;
    put('#dddcd8',c,b+1.22,v+.09,width/4-.07,.054,.03);
    put(STEEL,c,b+.086,v+.085,width/4-.07,.128,.035);
  }
  for (const s of [-1,1]) put(INOX,u+s*.15,b+1.13,v+.139,.038,.78,.054);
  for (let k=-2; k<=2; k++) put(STEEL,u+width*k/4,b+1.35,v+.082,.054,2.7,.056);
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
    g.fillStyle=i===2||i===4||i===5?'#47433c':'#fff';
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
    const rib=frame(ctx,[x,z],a+Math.PI/2), w=x>100?2.39:2.85;
    const oak=['#80766b','#72695d','#72675d','#89796b','#80746a'];
    put('#4b433f',0,Y+.214,0,w-.072,.405,.871);
    solid(0,0,w,.944,Y,Y+.46);
    for (const s of [-1,1]) {
      put('#9e9e99',s*(w/2-.098),Y+.22,0,.147,.392,.838);
      put('#848583',s*(w/2-.098),Y+.039,0,.142,.078,.774);
      for(let j=0;j<5;j++)put(oak[(j*13+2)%5],0,Y+.075+j*.064,.452*s,w,.055,.042);
      for(let j=0;j<3;j++) {
        const r=(j+.5)*Math.PI/6;
        rib.put(oak[(j*2+1)%5],s*(.369+.083*Math.sin(r)),Y+.359+.083*Math.cos(r),0,.042,.043,w,parts,-s*r);
      }
      if(!low)for(const u of [-w*.41,w*.41])
        put('#805f50',u,Y+.216,s*.474,.014,.342,.006);
    }
    for(let i=0;i<13;i++) {
      const v=(i-6)*.057;
      put(oak[i*13%5],0,Y+.442,v,w,.043,.051);
      if(!low)for(let j=-1;j<=1;j++)
        put('#49433f',j*w*.413,Y+.464,v,.012,.003,.012);
    }
  }
  const chair = ([x,z],a) => {
    const {put} = frame(ctx,[x,z],a);
    const {rod}=frame(ctx,[x,z],a+Math.PI/2);
    const colour='#a0a6a7';
    if(low)put(colour,0,Y+.451,0,.415,.027,.396);
    else for(let j=0;j<7;j++)put(colour,0,Y+.45,-.19+j*.056,.401,.023,.047);
    for(let j=0;j<5;j++)put(j%2?'#9a9e9e':'#a0a6a6',0,Y+.59+j*.061,.171+j*.012,.405,.052,.021);
    for (const s of [-1,1]) {
      rod(STEEL,.216,.154,Y+.016,Y+.441,s*.194,.026);
      rod(STEEL,.154,.236,Y+.44,Y+.867,s*.194,.026);
      rod(STEEL,-.214,-.149,Y+.016,Y+.453,s*.194,.026);
      put(STEEL,s*.192,Y+.422,0,.03,.03,.427);
      if(!low) {
        put(STEEL,s*.218,Y+.63,.005,.034,.028,.39);
        rod(STEEL,-.16,-.185,Y+.438,Y+.631,s*.216,.022);
        for(const v of [-.213,.213])put('#454750',s*.194,Y+.017,v,.034,.032,.034);
      }
    }
  };
  // Pale set-out line beneath the café tables across the front of Faculty.
  const stripe=frame(ctx,[70.4,-63.02],TILT);
  stripe.put('#edece4',0,Y+.011,0,19.1,.019,.19);
  for (const [x,z] of [[73.5,-63.54],[77.8,-63.9],[82.1,-67.29],[85.3,-69.64],[88.6,-72.46],[54.7,-82.4],[54.3,-86.1],[53.8,-89.8],[53.4,-93.5],[61.8,-92.6],[65.5,-93.1],[69.2,-93.5]]) {
    const {put,at,solid} = frame(ctx,[x,z],TILT);
    put('#727c7e',0,Y+.718,0,.89,.042,.89);
    if(low)put(STEEL,0,Y+.742,0,.92,.024,.92);
    else for(let j=0;j<10;j++)
      put(j%2?'#b5b9b5':'#aeb4b1',0,Y+.748,(j-4.5)*.092,.92,.024,.088);
    put(GRAPHITE,0,Y+.37,0,.08,.72,.08);
    put(GRAPHITE,0,Y+.044,0,.54,.074,.54);
    solid(0,0,1.39,1.37,Y,Y+.76);
    for (let j=0; j<4; j++) {
      const a=j*Math.PI/2;
      const d=.67+.12*Math.sin(x+j*11);
      chair(at(-Math.sin(a)*d,Math.cos(a)*d),TILT+a+.21*Math.sin(x+j));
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
  for (const [x,z] of [[49.4,-68.3],[47.86,-79.72]]) planter(x,z,'#195ead',false);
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
  buildFaculty(ctx,frame);
  bessemer(ctx,frame);
  electrical(ctx,frame,doors);
  seating(ctx);
  eastApproach(ctx,frame,doors);
  signs(ctx);
  groundContacts(ctx);
  world.addShrubs(ctx.shrubs);
  // One shared material and draw call for the three glazing treatments.
  for (const g of ctx.glass) {
    if(g.attributes.treatment)continue;
    const values=new Uint8Array(g.attributes.position.count).fill(g.userData.treatment||0);
    g.setAttribute('treatment',new THREE.BufferAttribute(values,1));
  }
  const glass = new THREE.Mesh(mergeParts(ctx.glass),curtainMaterial(ctx.low));
  glass.receiveShadow = true;
  glass.name = 'Dalby Court · curtain walls';
  group.add(glass);
}

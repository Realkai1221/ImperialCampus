// Eastside. Each hall follows its own surveyed wall. Local u goes south
// along that wall and v goes west into Prince’s Gardens. See docs/princes-east.md.
import * as THREE from 'three';
import { BOX, CYL, FlatBuilder, SURF, rgb } from './geom.js';
import { glazing } from './princesSouth.js';
import { masonryMaterial } from './queenstower.js';

const halls = [
  {name:'Wilkinson Hall', door:-148.5, bays:13},
  {name:'Gabor Hall', door:-101.64, bays:13},
  {name:'Linstead Hall', door:-65, bays:12},
];
const charcoal='#353738', frame='#242729', graphite='#495158', steel='#bdc1c1';
const limestone='#ddd8cb', ivory='#e8e3d9', flint='#aaa79f';
const clamp = n => Math.max(0,Math.min(1,n));

// The interpolated LiDAR grid slopes sharply into the halls' basements.
// Keep the north-to-south fall of the path and take the crossfall out of
// the walkable strip, blending back to the grass and to the streets.
export function levelPrincesEast(t) {
  if(!t?.h || t.eastside) return;
  t.eastside=true;
  for(let j=0;j<t.nz;j++) {
    const z=t.z0+j*t.step;
    if(z<=-180 || z>=-52) continue;
    const wall=323.9+(z+173.6)*.0585;
    const y=1.79+(-z-56)*.0166;
    for(let i=0;i<t.nx;i++) {
      const x=t.x0+i*t.step;
      const f=clamp(Math.min((x-wall+16)/6,(wall+11-x)/6,(z+180)/5,(-52-z)/4));
      const k=j*t.nx+i;
      if(f>0) t.h[k]+=(y-t.h[k])*f;
    }
  }
}
const shell=(data,name)=>data.buildings.find(b=>data.facades?.[b.fs]?.name===name);

// A straight parapet on each block. Preserve the surveyed roofs' three
// heights, the mews on the back and the original collision polygons.
export function preparePrincesEast(data) {
  for(const {name} of halls) {
    const b=shell(data,name);
    if(b) Object.assign(b,{rs:0,rh:0,c:'#d7d2c7',rc:'#6a6f73',f:3.18});
  }
}

// Pack the numerous thin rail and window pieces directly into indexed
// buffers. The same batches cover all three halls, including the terrace.
function batch() {
  const p=[],index=[],color=[];
  function add(g,col,m) {
    const attr=g.attributes.position, start=p.length/3, tint=rgb(col), v=new THREE.Vector3();
    for(let i=0;i<attr.count;i++) {
      v.fromBufferAttribute(attr,i).applyMatrix4(m);
      p.push(v.x,v.y,v.z);
      color.push(...tint);
    }
    for(const k of g.index.array) index.push(start+k);
  }
  function geometry() {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    g.setIndex(index);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return {add,geometry};
}

const tube=CYL(.5,.5,1,8);
const quad=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
const Y=new THREE.Vector3(0,1,0);
function wall(ctx,b) {
  const flat=b.r[0], [x,z]=flat, dx=flat.at(-2)-x,dz=flat.at(-1)-z;
  const length=Math.hypot(dx,dz), c=dx/length,s=-dz/length,a=Math.atan2(s,c);
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const ground=(u,v)=>ctx.world.heightAt(...at(u,v));
  const point=(u,y,v)=>new THREE.Vector3(x+u*c+v*s,y,z-u*s+v*c);
  const orientation=new THREE.Quaternion().setFromAxisAngle(Y,a);
  const transform=new THREE.Matrix4(), scale=new THREE.Vector3();
  function box(target,col,u,y,v,w,h,d,slope=0) {
    const rot=slope ? orientation.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),slope)) : orientation;
    target.add(BOX,col,transform.compose(point(u,y,v),rot,scale.set(w,h,d)));
  }
  const metal=(...args)=>box(ctx.metal,...args);
  const stone=(...args)=>box(ctx.stone,...args);
  function rail(col,r,p,q) {
    const start=point(...p),end=point(...q);
    const dir=end.clone().sub(start),len=dir.length();
    const rot=new THREE.Quaternion().setFromUnitVectors(Y,dir.normalize());
    const m=transform.compose(start.lerp(end,.5),rot,scale.set(2*r,len,2*r));
    ctx.metal.add(tube,col,m);
  }
  function glass(u,v,w,y,h,room=false) {
    // Vary the drop of the bedroom blinds. The entrance glass stays
    // clear so the reflection of the garden crosses all three panes.
    const tone=.5+.495*Math.sin(4.5*u+19.52*y);
    const drop=room ? Math.max(.03,h*(.16+.47*Math.sin(2.27*u-4.13*y))) : -.35;
    for(const [i,j] of quad) {
      const [wx,wz]=at(u+(i-.5)*w,v);
      ctx.pane.push(wx,y+j*h,wz);
      ctx.paneUV.push(i,j);
      ctx.blind.push(tone,y+h-drop);
    }
  }
  function label(i,u,y,v,w,h) {
    for(const [du,dy] of quad) {
      const q=point(u+(du-.5)*w,y+(dy-.5)*h,v);
      ctx.labels.push(q.x,q.y,q.z);
      const halfUV=i>=6 ? .158 : i<3 || i===5 ? .153 : .492;
      const centre=i>=6 ? (i-5.5)/3 : .5;
      ctx.uv.push(centre+(du*2-1)*halfUV,1-(Math.min(i,6)*128+125-122*dy)/1024);
    }
  }
  function obstacle(u,v,w,d,y0,y1) {
    ctx.world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+i*w/2,v+j*d/2)),y0,y1);
  }
  function paving(u,v,w,d,colour,surface=SURF.granite,h=.088) {
    const p=ctx.flags;
    p.surface=surface;
    p.quad(at(u,v),at(w,v),at(w,d),at(u,d),h,rgb(colour),[u,v,w,v,w,d,u,d]);
  }
  return {length,at,metal,stone,rail,obstacle,glass,label,paving,ground,
    axis:{x,z,c,s},
    station:pz=>(z-pz)/s,low:ctx.low};
}

// Pale piers stand in front of the darker windows. Narrow secondary
// lights and long Juliet rails make these bays legible across the grass.
function bedrooms(f,b,count) {
  const {length,metal,stone,glass,low}=f;
  const top=b.b+b.h, spacing=length/count, centre=f.ground(length/2,2);
  const sill=centre+4.55, rise=(top-sill-.23)/5;
  metal(charcoal,length/2,(sill+top)/2,.045,length,top-sill,.09);
  for(let i=0;i<count;i++) {
    const width=spacing*.675, u=(i+.5)*spacing;
    for(let j=0;j<5;j++) {
      const y=sill+j*rise;
      glass(u,.107,width-.07,y+.131,rise-.562,true);
      metal(frame,u+.17*spacing,y+rise/2,.155,.069,rise,.086);
      metal('#54565a',u,y+rise-.193,.149,width,.41,.19);
      metal('#a5a4a0',u,y+.087,.207,width,.057,.256);
      metal('#34353a',u,y+1.094,.38,width,.057,.052);
      if(!low) {
        metal('#484947',u,y+.547,.38,width,.025,.034);
        for(const d of [-1,1])metal(charcoal,u+d*width*.455,y+.568,.38,.033,1.091,.043);
      }
    }
  }
  for(let i=0;i<=count;i++) {
    const w=spacing*.325*(i===0||i===count ? .5 : 1),u=i*spacing+(i===0?w/2:i===count?-w/2:0);
    stone(i%4===1?ivory:limestone,u,(sill+top)/2,.227,w,top-sill,.437);
    if(i>0&&i<count) {
      metal('#645e53',u,(sill+top)/2,.45,.078,top-sill,.017);
      if(!low) metal('#eeebde',u+.064,(sill+top)/2,.483,.051,top-sill,.078);
    }
  }
  stone(limestone,length/2,sill-.127,.255,length,.254,.445);
  metal('#9f9b94',length/2,sill-.28,.255,length,.052,.481);
  metal('#74777b',length/2,top+.033,-.045,length,.143,1.045);
  metal('#d0cdc4',length/2,top+.111,.405,length,.053,.213);
  return sill-.307;
}

const landingEdge=2.095, run=.35, riser=.145, half=2.18;
const bottom=landingEdge+3*run, ramp=9.1;

// Equal horizontal spacing for the six dark rails, with a round steel
// grip and an upstand below. y1 and y2 are the respective pavement levels.
function sideRails(f,x1,x2,y1,y2,v) {
  const {metal,rail,low,obstacle}=f;
  const w=x2-x1,h=y2-y1,len=Math.hypot(w,h),angle=Math.atan2(h,w);
  const n=Math.ceil(w/1.5);
  for(let j=0;j<=n;j++) metal(graphite,x1+j*w/n,y1+j*h/n+.49,v,.042,.985,.046);
  for(let j=0;j<6;j+=low?2:1)
    metal(graphite,x1+w/2,(y1+y2)/2+.18+j*.14,v,len,.022,.018,angle);
  rail(steel,.029,[x1-.061,y1+.985,v],[x2+.061,y2+.985,v]);
  obstacle(x1+w/2,v,w,.06,Math.min(y1,y2)-.55,Math.max(y1,y2)+.99);
}

function stair(ctx,f,u,name) {
  const {metal,stone,rail,paving,obstacle,ground,low}=f;
  const base=ground(u,bottom)+.09, top=base+4*riser, start=u-half-ramp;
  const foot=ground(start,1.18)+.093;
  // Thin metal nosings over pale precast treads. The fourth step is
  // the level landing extending back to the door.
  for(let i=0;i<4;i++) {
    const y=base+(i+1)*riser, edge=bottom-i*run, d=i<3?run:edge;
    stone(flint,u,y-.39,edge-d/2,2*half,.718,d);
    stone('#d1cfc9',u,y-.016,edge-d/2+.01,2*half,.032,d+.02);
    metal('#f5f1e7',u,y-.01,edge+.007,2*half,.024,.053);
    metal('#555653',u,y+.002,edge-.044,2*half,.006,.044);
  }
  // Corduroy warning surfaces on the upper and lower landings.
  paving(u-half,bottom+.18,u+half,bottom+.76,'#a49c90',SURF.plain,.096);
  metal('#bab5aa',u,top+.003,landingEdge-.49,2*half,.008,.53);
  if(!low) for(let i=0;i<10;i++) {
    metal('#807b74',u,top+.01,landingEdge-.73+.053*i,2*half,.011,.022);
    metal('#d1cabe',u,base+.009,bottom+.205+.055*i,2*half,.012,.023);
  }
  for(const sign of [-1,0,1]) {
    const x=u+sign*(half-.065);
    for(const [y,z] of [[top,landingEdge+.018],[base,bottom+.28]]) {
      rail(steel,.027,[x,y,z],[x,y+.923,z]);
      if(!low)rail(graphite,.064,[x,y-.014,z],[x,y+.022,z]);
    }
    for(const d of [0,.23]) {
      rail(steel,.027,[x,top+.926-d,landingEdge-.27],[x,top+.926-d,landingEdge]);
      rail(steel,.027,[x,top+.926-d,landingEdge],[x,base+.926-d,bottom+.27]);
      rail(steel,.027,[x,base+.926-d,bottom+.27],[x,base+.926-d,bottom+.57]);
    }
    // Turn the projecting ends back into the lower rail.
    rail(steel,.027,[x,base+.69,bottom+.57],[x,base+.926,bottom+.57]);
    rail(steel,.027,[x,top+.69,landingEdge-.27],[x,top+.926,landingEdge-.27]);
    obstacle(x,(landingEdge+bottom)/2+.13,.071,bottom-landingEdge+.72,base-.13,top+.96);
  }
  // Ramp on the left as seen from the path. Rotate the ramp about the
  // centre of its wearing surface to keep its ends flush with the landings.
  const dy=top-foot,a=Math.atan2(dy,ramp),mid=start+ramp/2;
  const slab=(y,d,w,h,col)=>stone(col,mid+h*Math.sin(a)/2,(foot+top)/2+y-h*Math.cos(a)/2,d,
    Math.hypot(ramp,dy),h,w,a);
  slab(0,1.217,1.756,.112,'#c9c5bd');
  slab(-.113,1.217,1.718,.62,'#928e87');
  for(const v of [.381,2.054]) {
    slab(.097,v,.114,.11,flint);
    sideRails(f,start,start+ramp,foot,top,v);
  }
  // The outer edge of the landing returns to the building.
  const x=u+half-.046;
  for(const v of [.46,1.16,1.87])metal(graphite,x,top+.47,v,.05,.95,.05);
  rail(steel,.029,[x,top+.955,.425],[x,top+.955,1.92]);
  for(let i=0;i<6;i+=low?2:1)metal(graphite,x,top+.19+.126*i,1.15,.025,.022,1.44);
  obstacle(x,1.15,.062,1.5,base-.1,top+.97);
  ctx.surfaces.push({...f.axis,u,base,top,foot,start,name});
  return top;
}

function walkingSurface(entries,x,z,place=false) {
  if(x<319 || x>332 || z<-166 || z>-59)return;
  for(const {x:x0,z:z0,c,s,u,base,top,foot,start,name} of entries) {
    const i=(x-x0)*c-(z-z0)*s,v=(x-x0)*s+(z-z0)*c;
    if(v<0 || v>bottom)continue;
    if(Math.abs(i-u)<=half)return place?name:v<=landingEdge?top:
      base+riser*(1+Math.floor((bottom-v)/run));
    if(i>=start && i<u-half && v>=.339 && v<=landingEdge)return place?name:foot+(top-foot)*(i-start)/ramp;
  }
}

// The convenience shop at the north end is at grade. All three hall
// entrances and the restaurant have four steps and matching left ramps.
function portal(ctx,f,u,index) {
  const {glass,metal,stone,label,ground,obstacle}=f;
  const bar=index===3, shop=index===4, entry=shop?ground(u,1)+.098:stair(ctx,f,u,bar?'Eastside Bar':halls[index].name);
  const w=shop ? 1.10 : bar ? 1.08 : 1.19;
  metal(frame,u,entry+1.58,.123,3.38,3.26,.235);
  glass(u,.251,2.98,entry+.033,2.8);
  for(const sign of [-1,1]) {
    metal(charcoal,u+sign*(w+.057)/2,entry+1.178,.295,.057,2.35,.106);
    metal(graphite,u+sign*1.531,entry+1.403,.292,.073,2.806,.114);
    metal(steel,u+sign*.94,entry+.928,.272,.73,.051,.022);
    if(!bar&&!shop) stone('#b6afa4',u+sign*1.754,entry+1.46,.379,.23,3.26,.679);
  }
  metal(charcoal,u,entry+2.348,.296,3.111,.068,.109);
  metal('#949692',u,entry+.048,.269,3.118,.092,.122);
  metal('#c1c7c5',u,entry+.9,.266,w,.048,.026);
  metal(steel,u-.485,entry+1.043,.388,.032,.658,.04);
  for(const dh of [.767,1.32])metal(steel,u-.485,entry+dh,.347,.034,.032,.089);
  metal('#191f24',u-.853,entry+1.079,.339,.145,.219,.058);
  metal('#99c6a2',u-.853,entry+1.13,.372,.081,.024,.016);
  if(!shop) {
    metal('#282b2e',u,entry+3.033,1.24,5.794,.22,2.555);
    metal('#51555a',u,entry+3.162,1.24,5.852,.042,2.61);
    metal('#3e4243',u,entry+2.919,1.184,5.738,.038,2.445);
    for(const du of [-2.035,-1.035,0,1.035,2.035]) for(const dv of [.825,1.85]) {
      const p=f.at(u+du,dv);
      ctx.lamps.add(tube,'#fff4da',new THREE.Matrix4().makeScale(.116,.026,.116).setPosition(p[0],entry+2.888,p[1]));
    }
    metal('#504f49',u,entry+.009,.851,2.3,.017,.952);
    if(!f.low) for(let j=0;j<19;j++)metal('#74746f',u,entry+.02,.423+j*.047,2.24,.008,.016);
  }
  if(index<3) {
    metal('#536474',u-1.055,entry+1.197,.311,.837,2.219,.044);
    label(index,u-1.055,entry+1.538,.342,.824,.648);
    metal('#153452',u+1.757,entry+1.376,.75,.305,.293,.056);
    label(6+index,u+1.757,entry+1.376,.784,.282,.228);
  } else {
    label(index,u,entry+2.607,.353,2.074,.426);
    if(bar)label(5,u,entry+1.545,.293,.57,.484);
  }
  obstacle(u,.153,3.37,.311,entry-1,entry+2.92);
}

function storefront(f,left,right,head,blinds=false) {
  const {metal,stone,ground,glass,low}=f;
  if(right-left<.05)return;
  const n=Math.max(1,Math.round((right-left)/3.15)), span=(right-left)/n;
  for(let j=0;j<n;j++) {
    const u=left+(j+.5)*span, floor=ground(u,1.35);
    const h=head-floor-.784;
    metal(frame,u,(head+floor)/2-.16,.076,span,head-floor+.321,.138);
    stone(flint,u,floor+.106,.185,span,.414,.149);
    glass(u,.153,span-.148,floor+.31,h);
    metal(charcoal,u,floor+.31+h*.752,.245,span,.077,.208);
    metal(graphite,u,floor+.31+h/2,.203,.065,h,.128);
    for(const sign of [-1,1])
      metal(charcoal,u+sign*(span/2-.038),floor+.31+h/2,.211,.079,h,.138);
    metal('#484c4c',u,head-.248,.205,span-.05,.453,.071);
    for(let k=0;k<8;k+=low?2:1)
      metal('#27292a',u,head-.436+k*.055,.257,span-.055,.036,.073);
    if(blinds) {
      const strips=low?10:32;
      for(let k=0;k<strips;k++) {
        const ht=(.77+.068*Math.sin(u*2.37))*h/strips;
        metal(k%3===1?'#a98261':'#94765b',u,floor+.31+h*.97-k*ht,.174,span-.17,ht*.423,.027);
      }
    }
  }
}

function terrace(f) {
  const {low,ground,metal,paving,obstacle}=f;
  // Low garden tables stand in the strip between the shopfront rails
  // and the through path. Two steel slat chairs face one another.
  for(const z of [-90.57,-87.98,-85.39,-74.74,-72.12,-69.50]) {
    const u=f.station(z),v=3.427, y=ground(u,v)+.091;
    metal('#aaaead',u,y+.736,v,.742,.064,.742);
    metal('#d5d4ce',u,y+.772,v,.733,.013,.733);
    metal(graphite,u,y+.38,v,.086,.713,.086);
    metal(graphite,u,y+.039,v,.422,.073,.422);
    paving(u-1.098,v-.317,u+1.098,v+.324,'#888580',SURF.granite,.094);
    for(const d of [-1,1]) {
      const x=u+d*.722;
      metal(graphite,x,y+.413,v,.476,.041,.476);
      for(const side of [-1,1]) {
        const q=v+side*.219;
        for(const j of [-1,1]) {
          const h=j===1 ? .831 : .442;
          metal(charcoal,x+j*d*.211,y+h/2,q,.029,h,.029);
        }
        metal(graphite,x,y+.647,q,.447,.03,.032);
        metal(graphite,x-d*.169,y+.522,q,.031,.236,.033);
      }
      for(let j=0;j<5;j++) {
        metal('#828885',x+d*.211,y+.516+.065*j,v,.037,.048,.425);
        if(!low)metal('#747979',x+(j-2)*.09,y+.445,v,.078,.027,.453);
      }
    }
    obstacle(u,v,1.953,.542,y-.09,y+.839);
  }
}

function front(ctx,b,hall,i) {
  const f=wall(ctx,b), {length,metal,paving,ground,station,stone,obstacle}=f;
  const head=bedrooms(f,b,hall.bays);
  const entry=station(hall.door),shop=station(-166.9),bar=station(-81);
  // The three mapped façade segments and service lane have different
  // bearings. Share corner points at both joins, keeping the kerb flush
  // with the edge of the 4.5 m lane all the way past Linstead.
  const kerb=(u,offset)=>{
    const z=f.at(u,0)[1]+.26;
    const lane=z< -131.5 ? 320+(z+131.5)*2.3/37.9 :
      z< -60.1 ? 320+(z+131.5)*3.1/71.4 : 323.1+(z+60.1)*1.1/11.7;
    return [lane+2.19+offset,z];
  };
  const p=ctx.flags;
  const cuts=[0,...[-131.5,-60.1].map(z=>station(z-.26)).filter(k=>k>0 && k<length),length];
  for(let j=1;j<cuts.length;j++) {
    const l=cuts[j-1],r=cuts[j];
    p.surface=SURF.granite;
    p.quad(f.at(l,0),f.at(r,0),kerb(r,0),kerb(l,0),.088,rgb('#bbb7ae'),
      [l,0,r,0,r,4.54,l,4.54]);
    p.surface=SURF.plain;
    for(const [a,b,col] of [[0,.18,'#dedbd1'],[.238,.286,'#59595a']])
      p.quad(kerb(l,a),kerb(r,a),kerb(r,b),kerb(l,b),.094,rgb(col));
  }
  paving(0,.052,length,.354,'#767776',SURF.plain,.095);
  const doors=[[entry,i]];
  if(i===0)doors.unshift([shop,4]);
  if(i===2)doors.unshift([bar,3]);
  let edge=0;
  for(const [u,index] of doors) {
    storefront(f,edge,u-1.783,head,i===2);
    portal(ctx,f,u,index);
    const soffit=head-(ground(u,1)+3.17);
    metal(frame,u,head-soffit/2,.068,3.564,soffit,.116);
    edge=u+1.783;
  }
  storefront(f,edge,length,head,i===1);
  if(i===2)terrace(f);
  if(i===1) {
    // An apron and rail return south of Gabor, facing the first tables.
    const x1=entry+half,x2=length-.083, y=ground(entry,bottom)+.09+4*riser;
    stone(flint,(x1+x2)/2,y-.41,1.217,x2-x1,.82,1.756);
    sideRails(f,x1,x2,y,y,2.054);
    obstacle((x1+x2)/2,1.217,x2-x1,1.756,y-.85,y+.058);
  }
}

function plates() {
  const c=document.createElement('canvas');
  c.width=512;c.height=1024;
  const g=c.getContext('2d');
  function panel(i,col) {
    g.fillStyle=col;
    g.fillRect(0,i*128,512,128);
    g.fillStyle='#f4f5f6';
    g.textAlign='center';
  }
  for(let i=0;i<halls.length;i++) {
    panel(i,'#536474');
    g.font='500 29px Helvetica, Arial, sans-serif';
    g.fillText(halls[i].name.split(' ')[0],256,128*i+54,145);
    g.fillText('Hall',256,128*i+91);
  }
  panel(3,'#404c3e');
  g.font='500 88px Helvetica, Arial, sans-serif';
  g.fillText('eastside',256,91+3*128);
  panel(4,'#184974');
  g.fillText('Essentials',256,91+4*128);
  panel(5,'#85ab37');
  g.font='600 115px Helvetica, Arial, sans-serif';
  g.fillText('e',256,102+5*128);
  panel(6,'#153452');
  g.font='500 23px Helvetica, Arial, sans-serif';
  halls.forEach(({name},i)=>g.fillText(name,(i+.5)*512/3,72+6*128,149));
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff});
}

export function buildPrincesEast(world,data) {
  const group=new THREE.Group();
  group.name='Eastside · Prince’s Gardens';
  const low=world.quality==='low';
  const ctx={world,low,metal:batch(),stone:batch(),lamps:batch(),pane:[],paneUV:[],blind:[],
    labels:[],uv:[],surfaces:[],flags:new FlatBuilder((x,z)=>world.heightAt(x,z),1.5)};
  for(const [i,hall] of halls.entries()) {
    const b=shell(data,hall.name);
    if(b)front(ctx,b,hall,i);
  }
  if(!ctx.surfaces.length) return group;
  const {surfaces}=ctx;
  world.princesEastHeight=(x,z)=>walkingSurface(surfaces,x,z);
  world.princesEastPlace=(x,z)=>walkingSurface(surfaces,x,z,true);
  function add(name,geometry,material,shadow=false) {
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    mesh.castShadow=shadow&&!low;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  add('Eastside limestone and steps',ctx.stone.geometry(),masonryMaterial(false,'queens-tower-stone-v2'),true);
  add('Eastside railings and terrace',ctx.metal.geometry(),world.propMat,true);
  const panes=new THREE.BufferGeometry();
  panes.setAttribute('position',new THREE.Float32BufferAttribute(ctx.pane,3));
  panes.setAttribute('uv',new THREE.Float32BufferAttribute(ctx.paneUV,2));
  panes.setAttribute('blind',new THREE.Float32BufferAttribute(ctx.blind,2));
  panes.computeVertexNormals();
  add('Eastside glazing',panes,glazing(low,data.trees,true));
  const signs=plates(),labels=new THREE.BufferGeometry();
  labels.setAttribute('position',new THREE.Float32BufferAttribute(ctx.labels,3));
  labels.setAttribute('uv',new THREE.Float32BufferAttribute(ctx.uv,2));
  labels.computeVertexNormals();
  add('Eastside hall and shop signs',labels,signs);
  const lights=new THREE.MeshLambertMaterial({emissive:'#ffdeb7',color:'#fffcf4'});
  add('Eastside canopy lights',ctx.lamps.geometry(),lights);
  world.nightHooks.push(n=>{
    lights.emissiveIntensity=.44+1.37*n;
    signs.emissiveIntensity=.09+.66*n;
  });
  const paving=ctx.flags.mesh(world.drapeMat,-76);
  paving.name='Eastside paving';
  group.add(paving);
  return group;
}

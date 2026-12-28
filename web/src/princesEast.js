// Eastside. Each hall follows its own surveyed wall. Local u goes south
// along that wall and v goes west into Prince’s Gardens. See docs/princes-east.md.
import * as THREE from 'three';
import { BOX, CYL, FlatBuilder, SURF, rgb } from './geom.js';
import { glazing } from './princesSouth.js';
import { masonryMaterial } from './queenstower.js';
import { contacts } from './contact.js';
import { GABOR, LINSTEAD, entranceOutline, eastsideRoom, planter } from './eastsideRooms.js';

const halls = [
  {name:'Wilkinson Hall', door:-141.9, bays:13},
  {name:'Gabor Hall', door:-101.64, bays:13},
  {name:'Linstead Hall', door:-63.9, bays:12},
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

// The 1 m return profiles have three wide shelves over the basement,
// centred around Z -142, -102 and -64. The bar uses the Linstead landing.
// From the hall outwards: narrow terrace, open lightwell, ramp, lane.
const half=3.68,turn=half+1.29,edge=4.02, run=.36, riser=.145, ramp=9.36;
const bottom=edge+3*run, inner=1.43, outer=3.26, rampEdge=5.09;
const door=-2.73, rear=-6.04, jamb=2.18, soffit=3.52;
function layout(b,hall) {
  const r=b.r[0],[x,z]=r,dx=r.at(-2)-x,dz=r.at(-1)-z;
  const length=Math.hypot(dx,dz),c=dx/length,s=-dz/length;
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  const station=pz=>(z-pz)/s, u=station(hall.door);
  const gaps=[[.115,u-turn],[u+half,length-.115]].filter(([a,b])=>b>a+.05);
  return {x,z,c,s,length,at,station,u,gaps};
}

// Cut the front of the ground storey away behind the glazing. Above this
// storey both the shell and its collision outline retain the mapped wall.
export function preparePrincesEast(data) {
  for(const hall of halls) {
    const b=shell(data,hall.name);
    if(!b || b.walkwayShell)continue;
    Object.assign(b,{rs:0,rh:0,c:'#d7d2c7',rc:'#6a6f73',f:3.18});
    const {u,at,length,gaps}=layout(b,hall), r=b.r[0];
    if(length<20||u<half||u>length-half)continue;
    const height=b.h-5*3.14;
    const back=hall.name===LINSTEAD?-8.592:rear-.28;
    const inset=[...r,...at(length-.065,0),...at(length-.065,back),...at(.065,back),...at(.065,0)];
    // Recess the solid volume only under the upper floors. The original
    // plan is still used for the map and the shadows along the pavement.
    b.walkwayShell=[{...b,h:height,r:[inset]},{...b,m:height}];
    const col=data.colliders.find(k=>k.p[0]===r[0]&&k.p[1]===r[1]&&k.p.length===r.length);
    if(col) {
      data.colliders.push({...col,b:b.b+height,h:b.h-height});
      col.p=r.concat(entranceOutline(hall.name,u,at,half,door));
      col.h=height;
    }
    for(const [a,b] of gaps) {
      (data.lightwells??=[]).push([at(a,inner-.03),at(b,inner-.03),at(b,outer+.025),at(a,outer+.025)]);
    }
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
function wall(ctx,plan) {
  const {x,z,length,c,s,at,station}=plan, a=Math.atan2(s,c);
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
  // Clear panes can be seen through as well as reflecting the trees.
  const clear=(u,v,w,y,h,angle=0)=>{
    for(const [i,j] of quad) {
      const [wx,wz]=at(u+(i-.5)*w*Math.cos(angle),v+(i-.5)*w*Math.sin(angle));
      ctx.clear.push(wx,y+j*h,wz);
      ctx.clearUV.push(i,j);
      ctx.clearBlind.push(.42,y+h+.46);
    }
  };
  function label(i,u,y,v,w,h,angle=0) {
    const box=platesLayout[i];
    for(const [du,dy] of quad) {
      const d=(du-.5)*w;
      const q=point(u+d*Math.cos(angle),y+(dy-.5)*h,v+d*Math.sin(angle));
      ctx.labels.push(q.x,q.y,q.z);
      const tx=i<3?1-dy:du,ty=i<3?1-du:1-dy;
      ctx.uv.push((box[0]+1+tx*(box[2]-2))/1024,1-(box[1]+1+ty*(box[3]-2))/1024);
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
  const shade=(...args)=>ctx.contact.shade(at,...args);
  return {length,at,metal,stone,rail,obstacle,glass,clear,label,paving,ground,point,shade,
    axis:{x,z,c,s},
    station,low:ctx.low};
}

// Staggered pale screens cover much of each bedroom. The continuous slot
// between adjacent windows is deeper than the projecting Juliet rails.
function bedrooms(f,b,count) {
  const {length,metal,stone,glass,low}=f;
  const top=b.b+b.h,sill=top-5*3.14,rise=(top-sill-.14)/5;
  const margin=.43,pitch=(length-2*margin)/count;
  metal('#383a3e',length/2,(sill+top)/2,.017,length,top-sill,.046);
  for(let i=0;i<count;i++) {
    const u=margin+(i+.5)*pitch;
    for(let j=0;j<5;j++) {
      const y=sill+j*rise;
      const offset=(i%2?1:-1)*pitch*.071;
      const w=pitch*(j<2?.395:.45), x=u+offset;
      const left=u-pitch/2,right=left+pitch;
      const lip=j<2?.525:.292;
      for(const [a,b] of [[left+.033,x-w/2],[x+w/2,right-.033]]) {
        stone((i+j*2)%5===1?ivory:limestone,(a+b)/2,y+rise/2,lip/2+.071,b-a,rise-.064,lip);
        metal('#635e57',(a+b)/2,y+.039,lip*.5,b-a,.037,lip-.045);
      }
      glass(x,.067,w-.014,y+.055,rise-.28,true);
      metal(frame,x,y+rise-.1,.126,w,.205,.133);
      metal('#4b5053',x,y+.062,.225,w,.12,.354);
      const v=(i%2===1 && j===1)?.672:.409;
      const railCount=low?2:(v>.5?8:5);
      for(let k=0;k<railCount;k++)metal(charcoal,x,y+.24+.82*k/(railCount-1),v,w,.026,.029);
      if(!low) {
        metal('#595558',x-w*.29,y+rise/2,.116,.034,rise,.064);
        for(const sign of [-1,1]) {
          metal(frame,x+sign*(w/2-.047),y+.566,v,.027,1.049,.032);
          if(v>.5)metal(charcoal,x+sign*(w/2-.054),y+1.061,(v+.21)/2,.036,.032,v-.19);
        }
        if((i*23+j*5)%7===1)metal('#763e43',x+w*.265,y+rise/2,.094,w*.34,rise-.33,.019);
      }
    }
    metal('#616160',u-pitch/2,(sill+top)/2,.115,.092,top-sill,.156);
  }
  for(const u of [margin/2,length-margin/2])stone(limestone,u,(sill+top)/2,.252,margin,top-sill,.488);
  for(let j=0;j<=5;j++)stone('#dedacf',length/2,sill+j*rise-.03,.323,length,.188,.57);
  metal('#6f716b',length/2,sill-.145,.19,length,.054,.39);
  metal('#68686a',length/2,top+.014,-.094,length,.142,1.187);
  metal('#cbc6bb',length/2,top+.113,.417,length,.054,.258);
  return sill-.17;
}

// A low wall and thin horizontal wires overlook each basement. The
// outside of a ramp has just two rails and a round stainless grip.
function guard(f,x1,x2,y1,y2,v,kind) {
  const {metal,rail,low,obstacle}=f;
  const w=x2-x1;
  if(w<.08)return;
  const dy=y2-y1,len=Math.hypot(w,dy),angle=Math.atan2(dy,w);
  const sparse=kind==='ramp', raised=kind==='balcony';
  const sign=raised?1:-1, height=raised?.94:1.015;
  const n=Math.ceil(w/1.88);
  for(let j=0;j<=n;j++) {
    const u=x1+w*j/n,y=y1+dy*j/n;
    metal(graphite,u,y+(height-.078)/2,v,.034,height-.078,.039);
    if(!low) {
      rail(graphite,.017,[u,y+height-.087,v],[u,y+height,v+sign*.101]);
      metal('#6f7170',u,y+.04,v,.075,.08,.074);
    }
  }
  const count=raised?2:sparse?2:low?6:13;
  for(let j=0;j<count;j++) {
    const h=raised?.33+j*.32:sparse?.119+j*.44:.064+.808*j/(count-1);
    metal(sparse?'#606770':'#454b4e',(x1+x2)/2,(y1+y2)/2+h,v,len,sparse?.024:.016,.021,angle);
  }
  rail(steel,.026,[x1,y1+height,v+sign*.101],[x2,y2+height,v+sign*.101]);
  obstacle((x1+x2)/2,v,w,.086,Math.min(y1,y2)-.67,Math.max(y1,y2)+height);
}

function flagstone(f,x1,x2,y1,y2,v1,v2,h,col) {
  const w=x2-x1, slope=Math.atan2(y2-y1,w);
  f.stone(col,(x1+x2+h*Math.sin(slope))/2,(y1+y2-h*Math.cos(slope))/2,
    (v1+v2)/2,Math.hypot(w,y2-y1),h,v2-v1,slope);
}

// A repeated, stepped profile with lit end posts and stainless upper
// and lower grips. All five handrail lines end before the turn to the ramp.
function steps(f,{u,base,top,start,foot}) {
  const {metal,stone,rail,paving,obstacle,low}=f;
  const width=2*half;
  stone('#b7b4ac',u,top-.449,(edge+rear)/2,width,.77,edge-rear);
  stone('#d8d5cb',u,top-.032,(edge+rear)/2,width,.064,edge-rear);
  for(let i=0;i<4;i++) {
    const y=base+(i+1)*riser, lip=bottom-i*run;
    if(i<3) {
      stone('#9f9e98',u,y-.232,lip-run/2,width,.398,run);
      stone('#d4d1ca',u,y-.016,lip-run/2+.005,width,.032,run+.01);
    }
    metal('#a29e92',u,y-.023,lip+.012,width,.046,.016);
    metal('#353535',u,y+.001,lip-.044,width,.003,.038);
    if(!low)for(let j=1;j<11;j++)metal('#605e5d',u-half+j*width/11,y+.002,lip-run*.5,.007,.004,run-.004);
  }
  // The lower stone extends into the asphalt, beyond the normal kerb.
  paving(u-half-.09,bottom,u+half+.09,bottom+1.15,'#cfccc4',SURF.granite,.107);
  for(let j=0;j<13;j+=low?2:1) {
    metal('#86857f',u,top+.004,edge-.948+.052*j,width,.009,.024);
    paving(u-half,bottom+.362+j*.051,u+half,bottom+.382+j*.051,'#aaa69d',SURF.plain,.112);
  }
  for(const sign of [-2,-1,0,1,2]) {
    const x=u+sign*(half-.069)/2;
    const post=sign%2===0?.057:.036;
    for(const [y,v] of [[top,edge-.017],[base,bottom+.08]]) {
      metal('#40464b',x,y+.463,v,post,.928,.069);
      metal('#66696b',x,y+.013,v,.122,.026,.151);
      f.shade(y,x,v,.39,.45,.62,4);
      if(sign!==0 && !low)metal('#d7ceae',x,y+.469,v+.036,.025,.588,.009);
    }
    for(const h of [.92,.664]) {
      rail(steel,.025,[x,top+h,edge-.341],[x,top+h,edge]);
      rail(steel,.025,[x,top+h,edge],[x,base+h,bottom+.187]);
      rail(steel,.025,[x,base+h,bottom+.187],[x,base+h,bottom+.445]);
    }
    for(const [y,v] of [[top,edge-.341],[base,bottom+.445]])
      rail(steel,.025,[x,y+.792,v],[x,y+.92,v]);
    obstacle(x,(edge+bottom)/2+.05,.081,bottom-edge+.81,base-.21,top+.95);
  }
  // A full-width side return closes the well at the south end.
  const south=u+half-.021;
  for(let j=0;j<(low?5:13);j++)
    metal(graphite,south,top+.082+.82*j/(low?4:12),2.77,.021,.016,2.52);
  for(const v of [1.51,2.69,3.889])metal(graphite,south,top+.49,v,.043,.991,.049);
  rail(steel,.028,[south,top+.99,1.458],[south,top+.99,edge-.05]);
  obstacle(south,2.705,.062,2.59,base-.36,top+1.03);
  flagstone(f,start,u-turn,foot,top,outer,rampEdge,.91,'#aba9a2');
  flagstone(f,start,u-turn,foot,top,outer-.02,rampEdge+.02,.115,'#cdcac1');
  for(const v of [outer+.032,rampEdge-.043]) {
    flagstone(f,start,u-turn,foot+.107,top+.107,v-.06,v+.06,.107,'#bbb9b1');
    guard(f,start,u-turn,foot,top,v,v===outer+.032?'well':'ramp');
  }
  // The rail ends overlap in elevation. This square return lets a person
  // turn behind the stair post before heading along the ramp.
  flagstone(f,u-turn,u-half,top,top,.023,rampEdge,.828,'#cecac1');
  guard(f,u-turn,u-half,top,top,rampEdge-.043,'ramp');
  // Keep the side of the ramp solid below the rails.
  obstacle(start+ramp/2,rampEdge,ramp,.103,foot-.6,top+.09);
}

function near(e,x,z) {
  const dx=x-e.x,dz=z-e.z;
  return [dx*e.c-dz*e.s,dx*e.s+dz*e.c];
}
function walkingSurface(entries,x,z,mode) {
  if(x<318 || x>336 || z<-175 || z>-56)return;
  for(const e of entries) {
    const {u,base,top,foot,start,name,length}=e;
    const [i,v]=near(e,x,z);
    if(i<0 || i>length || v<door-.1 || v>rampEdge+.1)continue;
    const du=i-u;
    if(mode==='roof')return Math.abs(du)<2.61&&v<=1.86?top:undefined;
    if(Math.abs(du)<=half && v<=bottom) {
      if(mode==='place')return e.bar && du< -1.47 && v<.52?'Eastside Bar':name;
      return v<=edge?top:base+riser*(1+Math.floor((bottom-v)/run));
    }
    if(du>=-turn && du< -half && v>=0 && v<=rampEdge)return mode==='place'?name:top;
    if(i>=start && du< -turn && v>=outer && v<=rampEdge)
      return mode==='place'?name:foot+(top-foot)*(i-start)/ramp;
    if(v>=0 && v<=inner) {
      if(mode==='place')return e.bar&&du<0?'Eastside Bar':e.shop&&du< -14?'Essentials':name;
      return e.deck(i);
    }
  }
}

function basement(f,e,a,b) {
  const {metal,stone,ground,obstacle,low}=f;
  const w=b-a,centre=(a+b)/2,mid=(inner+outer)/2;
  const y1=e.deck(a),y2=e.deck(b),out1=ground(a,outer)+.096,out2=ground(b,outer)+.096;
  const floor=Math.min(out1,out2)-2.51;
  metal('#494847',centre,floor,mid,w,.118,outer-inner+.24);
  stone('#999892',centre,(y1+y2)/2-1.934,inner-.037,w,3.88,.161);
  stone('#8a8984',centre,Math.max(out1,out2)-1.499,outer+.031,w,3.37,.145);
  for(const u of [a,b])stone('#8f8d86',u,Math.max(y1,y2)-1.963,mid,.086,3.92,outer-inner+.11);
  const slots=Math.ceil(w/2.93);
  for(let j=0;j<slots;j++) {
    const x=a+w*(j+.5)/slots;
    metal('#303134',x,floor+1.228,inner+.059,w/slots*.55,1.788,.053);
    metal('#202124',x,floor+1.228,inner+.093,.074,1.788,.06);
    if(!low)for(let k=0;k<4;k++)metal('#555458',x,floor+.544+k*.454,inner+.109,w/slots*.55,.03,.025);
  }
  flagstone(f,a,b,y1,y2,.019,inner+.039,.235,'#c3c0b9');
  guard(f,a,b,y1,y2,inner-.014,'balcony');
  // The well stays empty at its true depth, even looking down past a rail.
  obstacle(centre,mid,w,outer-inner-.082,floor,Math.max(y1,y2)+.86);
  const end=Math.min(b,e.start);
  if(end>a)guard(f,a,end,out1,ground(end,outer)+.096,outer+.046,'well');
  if(a>e.u)guard(f,a,b,out1,out2,outer+.046,'well');
}

// The deep entrance sits between blade walls, with the pale plaque wall
// slightly behind the blade on the right. At Gabor the outer door opens
// into reception. At Linstead a second route turns left under the canopy.
function porch(ctx,f,e,head,index) {
  const {metal,stone,clear,rail,obstacle,label,low}=f;
  const {top:y,u}=e;
  const roof=y+soffit;
  metal('#464246',u,roof+.12,-.71,5.39,.064,5.223);
  metal('#26272a',u,roof+.069,-.72,5.286,.087,5.122);
  metal('#343435',u,roof+.014,-.72,5.371,.029,5.204);
  for(let j=-4;j<=4;j++)metal('#141619',u+.586*j,roof-.009,-.72,.012,.019,5.086);
  for(const du of [-1.21,0,1.21])for(const v of [1.03,.006,-1.1,-2.15]) {
    const [x,z]=f.at(u+du,v);
    ctx.metal.add(tube,'#252529',new THREE.Matrix4().makeScale(.173,.022,.173).setPosition(x,roof-.015,z));
    ctx.lamps.add(tube,'#fff1d2',new THREE.Matrix4().makeScale(.123,.023,.123).setPosition(x,roof-.027,z));
  }
  // Individual blades continue into the shadow of the canopy.
  for(const side of [-1,1]) {
    const x=u+side*jamb;
    const panel=side<0&&e.bar;
    const width=half-jamb-.136;
    stone(limestone,x+side*(width*.5+.105),.5*(y+head),-.168,width,head-y,.534);
    stone('#d5cfc4',x+side*.116,y+soffit/2,.238,.232,soffit,.744);
    metal('#353333',x+side*.145,y+soffit/2,.624,.019,soffit,.029);
    if(!panel) {
      for(let j=0;j<4;j++)
        stone(['#c7c3b9','#aea9a1','#99978d','#777673'][j],x+side*.088,y+soffit*.5,-.43-.71*j,.177,soffit,.713);
    } else {
      // Turn left under Linstead's canopy into the restaurant. This
      // door is perpendicular to the hall door and shares its approach.
      const turn=-Math.PI/2;
      stone('#d1cbc0',x-.088,y+soffit/2,-.542,.177,soffit,.991);
      metal('#555450',x+.015,y+1.05,-.327,.039,.209,.327);
      for(const v of [-.406,-.253]) {
        metal('#272829',x+.036,y+1.05,v,.021,.162,.126);
        metal(v<-.33?'#aaaebb':'#d6d7cf',x+.049,y+1.05,v,.011,.101,.079);
      }
      metal('#36383a',x,y+2.944,-1.917,.13,1.147,1.804);
      for(const v of [-2.69,-2.194,-1.049])
        metal(frame,x,y+1.213,v,.12,2.426,.065);
      for(const h of [.045,2.342])metal(frame,x,y+h,-1.661,.128,.092,1.27);
      clear(x+.006,-2.439,.466,y+.045,2.298,turn);
      for(const v of [-2.56,-2.413,-2.266])
        metal('#c9cdcb',x+.036,y+.943,v,.014,.032,.031);
      obstacle(x-.769,-.218,1.524,1.278,y-.42,head);
      label(3,x-.346,y+1.424,.13,.49,.166);
    }
    if(!panel)obstacle(x+side*(half-jamb)*.5,-1.054,half-jamb,3.306,y-.42,head);
    // Narrow personnel panel and the shadow line at the back of each reveal.
    if(!panel)metal('#302f2b',x-side*.007,y+.095,-1.137,.018,.19,2.499);
  }
  metal('#172344',u+2.965,y+1.384,.116,.444,.414,.048);
  label(6+index,u+2.965,y+1.384,.142,.438,.405);
  metal('#4e5254',u+2.156,y+1.25,-2.18,.037,.283,.174);
  metal('#262529',u+2.128,y+1.25,-2.18,.02,.226,.143);
  metal('#d3d2c9',u+2.153,y+1.567,-2.18,.04,.17,.372);
  if(!low){
    for(let j=0;j<5;j++)metal('#747779',u+2.116,y+1.341-j*.009,-2.18,.007,.004,.061);
    metal('#41504b',u+2.115,y+1.27,-2.18,.012,.035,.069);
    metal('#b9bfbe',u+2.112,y+1.187,-2.18,.013,.044,.038);
    for(let j=0;j<3;j++)metal(j?'#89847b':'#475275',u+2.13,y+1.589-j*.025,-2.18,.009,j?.006:.017,.191+j*.027);
    metal('#304574',u+2.13,y+1.498,-2.18,.009,.014,.364);
  }
  // The moving leaf carries its own glass, handle and dots.
  const open=e.name===GABOR;
  const clearWidth=1.19,centre=.786;
  const jambs=[-jamb,-1.119,centre-clearWidth/2,centre+clearWidth/2,jamb];
  for(const x of jambs)metal('#282929',u+x,y+1.225,door,.049,2.45,.089);
  for(const h of [.024,2.47,3.425])metal('#29292b',u,y+h,door,2*jamb,.087,.145);
  if(open) {
    for(const [a,b]of [[-jamb,jambs[2]],[jambs[3],jamb]])
      clear(u+(a+b)/2,door+.052,b-a,y+.05,2.416);
    clear(u,door+.052,2*jamb,y+2.464,.95);
  }else clear(u,door+.052,2*jamb,y+.05,3.37);
  metal('#4a535e',u-.467,y+1.246,door-.018,1.289,2.401,.026);
  label(index,u-.467,y+1.498,door+.07,.86,1.56);
  for(const h of [.91,1.485])for(let j=-14;j<=14;j++) {
    if(j>-8 && j<2 || open && j>=2 && j<=9)continue;
    metal('#d6d7cf',u+j*.146,y+h,door+.069,.029,.029,.009);
  }
  const h=head-roof-.15;
  if(h>0)metal('#2b2a2a',u,head-h/2,.015,4.83,h,.095);
  if(open) {
    // A small orange cone stands beside the right blade in the July view.
    const [wx,wz]=f.at(u+2.505,.812);
    metal('#313231',u+2.505,y+.037,.812,.342,.074,.342);
    for(const [r1,r2,h,z,col]of [[.085,.132,.185,.158,'#c95d36'],[.06,.085,.113,.307,'#f4efe3'],[.026,.06,.133,.43,'#c05132']]){
      ctx.metal.add(CYL(r1,r2,h,10),col,new THREE.Matrix4().makeTranslation(wx,y+z,wz));
    }
    obstacle(u+2.505,.812,.283,.293,y-.127,y+.387);
    return;
  }
  rail(steel,.018,[u+.275,y+.33,door+.159],[u+.275,y+2.194,door+.159]);
  for(const h of [.437,2.05])rail(steel,.016,[u+.275,y+h,door+.036],[u+.275,y+h,door+.155]);
  metal('#2f434b',u+centre,y+1.26,door+.077,.15,.176,.008);
  metal('#cfdbdb',u+centre,y+1.278,door+.086,.108,.084,.011);
  obstacle(u,door-.021,jamb*2,.188,y-.61,head);
  // These two hall entrances are view-only. Linstead has a light back
  // wall and a planter visible in the right sidelight beside the bar.
  metal('#4a4540',u,y+.011,-2.65,2.64,.02,1.152);
  if(!low)for(let j=0;j<22;j++)metal('#353537',u,y+.022,-2.126-j*.049,2.61,.006,.015);
  metal('#bbb2a0',u,y+.006,-4.75,4.376,.023,2.382);
  metal(e.bar?'#c8baa1':'#784138',u,y+1.73,rear+.035,5.82,3.46,.254);
  metal('#928676',u,y+3.422,-4.44,5.48,.148,3.246);
  for(const side of [-1,1])metal('#a8a298',u+side*2.279,y+1.778,-4.432,.182,3.556,3.299);
  if(e.bar){
    const rotation=new THREE.Matrix4().makeRotationY(Math.atan2(e.s,e.c));
    planter((g,col,{x,y,z})=>ctx.metal.add(g,col,rotation.setPosition(f.point(x,y,z))),
      low,u+1.716,y,-3.889);
    metal('#e5d9c2',u+.773,y+1.699,-5.829,2.722,3.407,.112);
    metal('#a59a88',u+.773,y+.068,-5.768,2.723,.137,.032);
    metal('#5b605c',u-1.469,y+1.211,-5.084,1.217,2.421,.074);
    metal('#a99c84',u-1.469,y+1.18,-5.029,1.124,2.346,.052);
    metal(steel,u-1.033,y+1.102,-4.947,.034,.424,.067);
    return;
  }
  metal('#842f31',u+.86,y+1.709,-5.827,2.47,3.412,.139);
  metal('#423a39',u-.014,y+2.421,-5.334,4.39,.078,.117);
  for(const du of [-.119,1.071,1.872])metal('#383836',u+du,y+1.2,-5.334,.04,2.416,.074);
  metal('#7f302e',u-1.24,y+.473,-4.892,1.86,.946,.768);
  metal('#c69462',u-1.24,y+.976,-4.863,2.006,.069,.902);
  metal('#8d7664',u-1.24,y+.685,-4.384,1.98,.055,.18);
  for(const x of [-1.55,-.85])metal('#332d2c',u+x,y+1.182,-4.867,.387,.288,.067);
  for(const du of [-1.51,-.42,.53,1.43])
    metal('#ffdf9c',u+du,y+3.348,-4.55,.221,.032,.175);
}

function shop(f,e,y,head) {
  const {metal,stone,clear,label,low}=f;
  const x=3.61;
  // This is reached along the inner path from the street. On the garden
  // side there is an uninterrupted railing in front of the shop window.
  stone(limestone,1.392,.5*(head+y),.089,2.784,head-y+.088,.224);
  // The counter and display shelves are behind the reflective shopfront.
  clear(5.67,.142,5.62,y+.046,head-y-.111);
  metal('#675f50',5.67,(head+y)/2,-4.05,5.792,head-y,.14);
  for(const u of [2.82,8.52])metal('#7c7468',u,(head+y)/2,-1.96,.094,head-y,4.18);
  metal('#aca493',5.67,y-.033,-1.96,5.792,.062,4.18);
  metal('#aca38d',5.67,head-.033,-1.96,5.792,.089,4.18);
  metal('#443e36',6.51,y+.64,-2.64,3.5,1.28,.91);
  for(const u of [3.5,5.48,7.85])
    metal('#f4deaa',u,head-.097,-1.96,.24,.052,2.68);
  for(const du of [2.886,4.055,6.962,8.49])
    metal(charcoal,du,.5*(y+head),.178,.057,head-y,.137);
  for(const h of [2.33,3.33])
    metal(frame,5.684,y+h,.177,5.79,.094,.145);
  metal(frame,5.68,y+.065,.176,5.79,.13,.139);
  metal('#cabfae',x+.32,y+1.111,.289,.032,.768,.049);
  label(4,x-.115,y+1.393,.245,.46,.25);
  label(9,5.594,y+2.671,.261,2.468,.436);
  for(let j=0;j<(low?3:6);j++) {
    const y0=y+.131+j*.228;
    metal('#373737',5.523,y0,-.816,2.681,.044,.554);
    metal('#c5b98b',5.523,y0,-.539,2.681,.024,.018);
    if(!low)for(let k=0;k<13;k++) {
      const u=4.33+k*.197,h=.136+.051*Math.sin(k+j*.28)**2;
      metal(['#8e7060','#708b6a','#a84439','#be9d5f','#848dad'][(k+2*j)%5],u,y0+h*.5+.022,-.674,.172,h,.188);
      metal(k%3?'#f7edc4':'#8a473d',u,y0+h*.59+.022,-.578,.104,.047,.009);
    }
  }
  for(const u of [4.206,6.84])metal('#343436',u,y+.738,-.807,.046,1.432,.054);
}

function lounge(f,a,b,head,e,restaurant) {
  const {stone,metal,glass,clear,label,low}=f;
  if(b-a<.35)return;
  const n=Math.max(1,Math.round((b-a)/5.51)),span=(b-a)/n;
  for(let j=0;j<n;j++) {
    const u=a+(j+.5)*span,floor=e.deck(u),h=head-floor;
    const panel=span-.42,beam=floor+Math.min(3.35,h-.79);
    // Warm timber blinds are behind the front glass, below a row of
    // clear clerestories and a deep horizontal ventilation grille.
    const dining=restaurant&&e.bar;
    if(!dining)metal('#262628',u,(head+floor)/2,-.814,span,h+.24,.156);
    stone('#a39d96',u,floor-.109,.048,span,.297,.336);
    if(restaurant) {
      clear(u,.082,panel,floor+.062,h-.482);
      if(!dining)metal('#3c3731',u,floor+1.508,-.703,panel,3.01,.059);
      const count=low?14:39;
      const available=beam-floor-.158;
      for(let k=0;k<count;k++) {
        const step=available/count;
        metal(k%4===1?'#a99776':'#938263',u-.463,floor+.117+(k+.5)*step,
          -.166,panel-1.167,step*.598,.069);
      }
      const x=u+panel/2-.57;
      for(const d of [-.553,.553])metal(frame,x+d,floor+1.178,.131,.053,2.356,.112);
      metal(frame,x,floor+2.326,.131,1.117,.074,.112);
      metal(steel,x+.419,floor+1.094,.233,.031,.363,.036);
      if(j%2===0) {
        metal('#2c302f',x+.57,floor+1.177,.576,.082,2.354,1.093);
        metal('#5d6b67',x+.511,floor+1.178,.576,.045,2.199,.919);
        metal('#b5b2aa',x+.484,floor+1.225,.752,.035,.313,.217);
      }
      label(j%2===0?10:11,u-.607,floor+1.384,.096,.726,1.012);
      if(j%3===0)label(12,u+.21,floor+1.47,.098,.618,.837);
    } else {
      const byGabor=e.name===GABOR&&j===n-1;
      if((e.shop&&u<20)||byGabor) {
        clear(u,.079,panel,floor+.091,h-.517);
        for(let k=0;k<(low?11:29);k++) {
          const h=(beam-floor-.13)/(low?11:29);
          const col=byGabor?(k%3===1?'#87775e':'#9d8c6b'):(k%3===1?'#9f9083':'#a6988e');
          metal(col,u,floor+.035+(k+.5)*h,-.172,panel*(byGabor?.946:.77),h-.014,.057);
        }
      } else glass(u,.079,panel,floor+.091,h-.517);
    }
    for(const sign of [-1,1])metal('#34383b',u+sign*(panel/2-.012),(head+floor)/2,.118,.085,h,.159);
    metal('#383a3b',u,beam,.163,panel,.091,.19);
    metal('#3e4040',u,(beam+head)/2,.143,.051,head-beam,.158);
    metal('#343432',u,head-.235,.142,panel,.47,.143);
    for(let k=0;k<(low?3:8);k++)metal('#242526',u,head-.417+k*(low?.146:.054),.245,panel,.031,.087);
    for(const side of [-1,1]) {
      const x=u+side*(span/2-.109);
      stone(j%3===2?ivory:limestone,x,(floor+head)/2-.06,.164,.219,h+.135,.571);
    }
    if(!restaurant)metal('#3e4244',u+.28,.5*(floor+beam),.141,.064,beam-floor,.135);
    if(restaurant) {
      // A sill and small metal bistro set are on the building side of
      // the well, a different elevation from the square garden tables.
      const px=u-1.464,py=e.deck(px);
      f.obstacle(px,.735,1.531,.546,py-.17,py+.79);
      f.shade(e.deck,px,.735,1.823,.984,.53);
      if(low) {
        metal('#9c9e9b',px,py+.724,.735,.66,.052,.616);
        metal('#696d6f',px,py+.356,.735,.086,.708,.086);
        for(const dir of [-1,1]) {
          metal('#afb1af',px+dir*.582,py+.235,.735,.387,.47,.405);
          metal('#b8bbb9',px+dir*.754,py+.616,.735,.035,.371,.404);
        }
      } else {
        metal('#9c9e9b',px,py+.724,.735,.66,.052,.616);
        metal('#696d6f',px,py+.356,.735,.086,.708,.086);
        for(const dir of [-1,1]) {
          const a=px+dir*.582;
          metal('#afb1af',a,py+.432,.735,.387,.04,.405);
          for(const s of [-1,1]) {
            metal('#aaa9a5',a+dir*.172,py+.419,.735+s*.186,.023,.83,.024);
            metal('#aaa9a5',a-dir*.172,py+.22,.735+s*.186,.023,.439,.024);
          }
          metal('#b8bbb9',a+dir*.17,py+.725,.735,.035,.167,.404);
        }
      }
    }
  }
}

// Five rails divide each flight into four lanes. A visitor should be able
// to follow the inner path to the shop without crossing a basement void.
function approach(ctx,f,e) {
  const {length,metal,paving,at,station,obstacle,ground}=f;
  const p=ctx.flags;
  const kerb=(u,offset)=>{
    const z=at(u,0)[1]+.26;
    const lane=z< -131.5 ? 320+(z+131.5)*2.3/37.9 :
      z< -60.1 ? 320+(z+131.5)*3.1/71.4 : 323.1+(z+60.1)*1.1/11.7;
    return [lane+2.19+offset,z];
  };
  const cuts=[0,...[-131.5,-60.1].map(z=>station(z-.26)).filter(k=>k>0&&k<length),length];
  for(let j=1;j<cuts.length;j++) {
    const l=cuts[j-1],r=cuts[j];
    p.surface=SURF.granite;
    p.quad(at(l,outer),at(r,outer),kerb(r,0),kerb(l,0),.088,rgb('#bdbab5'),
      [l,0,r,0,r,1.56,l,1.56]);
    p.surface=SURF.plain;
    for(const [a,b,col] of [[0,.18,'#d3d1cb'],[.238,.286,'#696865']])
      p.quad(kerb(l,a),kerb(r,a),kerb(r,b),kerb(l,b),.094,rgb(col));
  }
  const foot=e.u-turn-ramp;
  for(const [l,r] of [[0,foot],[e.u+half,length]]) {
    if(r>l)paving(l,outer,r,rampEdge+.069,'#bbb9b3',SURF.granite,.09);
  }
  // Level link around the end of the shop lightwell from the north street.
  if(e.shop) {
    paving(-2.24,.002,.084,rampEdge+.17,'#b7b6b2',SURF.granite,.119);
    paving(-2.12,rampEdge,-.058,7.98,'#c2bfba',SURF.granite,.125);
    const y=ground(0,2.6)+.135;
    for(let j=0;j<12;j++)metal('#464849',.032,y+.066+.076*j,(outer+inner)/2,.018,.017,outer-inner);
    for(const v of [inner,outer])metal(graphite,.032,y+.484,v,.052,1.03,.052);
    f.rail(steel,.028,[0,y+1.016,inner],[0,y+1.016,outer]);
    obstacle(.032,(outer+inner)/2,.12,outer-inner,y-.65,y+1);
    // Four slim bollards protect the pedestrian lane. One is banded.
    for(let j=0;j<4;j++) {
      const v=5.19+j*1.413, u=-.51, y=ground(u,v)+.083;
      f.rail('#8b908e',.061,[u,y,v],[u,y+1.018,v]);
      f.rail('#b5b6b4',.073,[u,y+.977,v],[u,y+1.022,v]);
      if(j===2) for(let k=0;k<4;k++)
        f.rail(k%2?'#c3ab51':charcoal,.064,[u,y+.659+.072*k,v],[u,y+.731+.072*k,v]);
      obstacle(u,v,.127,.127,y-.4,y+1.02);
    }
  } else if(e.bar) {
    const y=f.ground(length,2.37);
    for(const v of [inner,outer])metal(graphite,length-.061,y+.47,v,.052,1.061,.052);
    f.rail(steel,.026,[length-.061,y+1.014,inner],[length-.061,y+1.014,outer]);
    for(let i=0;i<9;i++)metal(graphite,length-.061,y+.13+.089*i,(inner+outer)/2,.019,.019,outer-inner);
    obstacle(length-.061,(inner+outer)/2,.085,outer-inner,y-.65,y+1.04);
  }
  if(!e.bar) {
    const v=rampEdge+.44;
    for(const z of [-12.53,-19.53]) {
      const u=e.u+z;
      // White parking crosses painted along the edge of the through lane.
      for(const d of [-1,1]) {
        p.surface=SURF.paint;
        p.quad(at(u-.32,v-d*.32),at(u+.32,v+d*.32),at(u+.32,v+d*.32+.067),
          at(u-.32,v-d*.32+.067),.111,rgb('#b9b8ac'));
      }
    }
  }
}

function terrace(f) {
  const {ground,metal,rail,obstacle,low,station,paving,label}=f;
  const v=4.17;
  for(const z of [-96.22,-93.79,-91.32,-88.94,-86.15,-83.67,-81.12]) {
    const u=station(z),y=ground(u,v)+.106;
    paving(u-1.14,v-.49,u+1.14,v+.49,'#a3a19a',SURF.granite,.096);
    const level=(x,z)=>ground(x,z)+.099;
    f.shade(level,u,v,2.435,1.593,.437);
    f.shade(level,u,v,.814,.882,.49);
    metal(charcoal,u,y+.704,v,.856,.066,.836);
    metal('#b9b5ae',u,y+.743,v,.827,.027,.806);
    metal(graphite,u,y+.366,v,.086,.702,.086);
    metal(graphite,u,y+.024,v,.426,.049,.41);
    for(const d of [-1,1]) {
      const x=u+d*.729;
      for(const side of [-1,1]) {
        const q=v+side*.231;
        for(const j of [-1,1]) {
          const h=j===1?.847:.443;
          metal(charcoal,x+j*d*.207,y+h/2,q,.029,h,.033);
          if(!low)f.shade(level,x+j*d*.207,q,.231,.214,.54,4);
        }
        metal(graphite,x,y+.638,q,.474,.036,.036);
        metal(graphite,x-d*.184,y+.528,q,.03,.241,.036);
      }
      const n=low?2:5;
      for(let j=0;j<n;j++) {
        metal('#737675',x+d*(.191+j*.012),y+.504+.33*(j+.5)/n,v,.034,.293/n,.439);
        metal('#666969',x+(j+.5-n*.5)*.453/n,y+.439,v,.401/n,.026,.439);
      }
    }
    obstacle(u,v,1.958,.732,y-.36,y+.876);
  }
  // The plum fabric windbreak sits across the terrace, between sets.
  const u=station(-87.52),y=ground(u,v)+.102;
  for(const z of [v-.692,v+.692])rail(steel,.027,[u,y,z],[u,y+.979,z]);
  metal('#3f3342',u,y+.526,v,.024,.714,1.369);
  label(13,u+.017,y+.566,v,.826,.233,-Math.PI/2);
  label(13,u-.017,y+.566,v,.826,.233,Math.PI/2);
  obstacle(u,v,.079,1.394,y-.198,y+.95);
}

function front(ctx,b,hall,index) {
  const plan=layout(b,hall),f=wall(ctx,plan);
  const {length,u,gaps}=plan;
  const {metal,stone,ground}=f;
  const head=bedrooms(f,b,hall.bays);
  const base=ground(u,bottom)+.09,top=base+4*riser,start=u-turn-ramp;
  const foot=ground(start,3.98)+.103,bar=index===2;
  const deck=i=>{
    if(i<u-turn) {
      const t=i/(u-turn);
      return top+(1-t)*(ground(0,.79)+(index===0?.126:.676)-top);
    }
    if(i<=u+half)return top;
    const t=(i-u-half)/(length-u-half);
    return top+t*(ground(length,.79)+.676-top);
  };
  const e={...plan,name:hall.name,base,top,start,foot,bar,shop:index===0,deck};
  ctx.surfaces.push(e);
  for(const [a,b] of gaps)basement(f,e,a,b);
  approach(ctx,f,e);
  steps(f,e);
  porch(ctx,f,e,head,index);
  if(e.shop)shop(f,e,deck(3.68),head);
  lounge(f,e.shop?8.561:0,u-half,head,e,bar);
  lounge(f,u+half,length,head,e,index===1);
  // Line the two narrow edges of the storey that was cut back.
  for(const x of [.062,length-.062]) {
    stone(limestone,x,head-2.724,rear/2,.128,5.448,-rear);
    metal(frame,x,head-.133,.029,.139,.267,.088);
  }
  if(bar)terrace(f);
}

// Atlas rectangles. The entrance names read vertically down the smoked
// centre panels. Blue wall plaques face the lane beside each canopy.
const platesLayout=[
  [0,0,512,195],[0,196,512,195],[0,392,512,195],
  [512,0,328,128],[512,129,328,128],[512,258,328,128],
  [0,588,256,230],[256,588,256,230],[512,588,256,230],
  [0,819,512,101],[840,0,184,256],[840,256,184,256],[840,512,184,256],[512,820,512,144],
];
function plates() {
  const c=document.createElement('canvas');
  c.width=c.height=1024;
  const g=c.getContext('2d');
  function panel(i,col,text,size,align='center') {
    const [x,y,w,h]=platesLayout[i];
    if(col) {g.fillStyle=col;g.fillRect(x,y,w,h);}
    g.fillStyle='#e9eced';
    g.textAlign=align;
    g.font='400 '+size+'px Helvetica, Arial, sans-serif';
    g.fillText(text,align==='center'?x+w/2:x+13,y+h/2+size*.32,w*.932);
  }
  for(let i=0;i<halls.length;i++) {
    const [x,y]=platesLayout[i];
    g.fillStyle='#c7ccce';g.textAlign='left';g.font='300 87px Helvetica, Arial, sans-serif';
    g.fillText(halls[i].name.split(' ')[0],x+17,y+79,466);
    g.fillText('Hall',x+17,y+176);
    panel(6+i,'#0f3086',halls[i].name,24,'left');
    const [a,b]=platesLayout[6+i];
    g.fillStyle='#131c30';g.fillRect(a,b,256,48);
    g.fillStyle='#dfebf1';g.font='500 16px Arial';g.fillText('Imperial College London',a+12,b+31,226);
  }
  panel(3,'#152a62','Eastside Bar',34);
  panel(5,'#d9dfe0','',34);
  g.fillStyle='#15376c';
  g.font='bold 35px Arial';
  g.fillText('eastside',676,333,251);
  panel(4,'#d3c558','ENTRANCE',35);
  panel(9,'#663135','Essentials',69);
  for(const [i,col,title,subtitle] of [[10,'#334345','TRY OUR MENU','eastside'],[11,'#235382','LIVE HERE','SPORT'],[12,'#ae4839','LIVE HERE','SPORT']]) {
    panel(i,col,title,34);
    const [x,y]=platesLayout[i];
    g.font='bold 28px Arial';g.fillText(subtitle,x+92,y+85,164);
    g.fillStyle='#d6bc83';g.fillRect(x+19,y+177,146,5);
    g.fillStyle='#f2e0b5';g.fillRect(x+37,y+190,110,3);
  }
  panel(13,'#3f3342','eastside',98);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,alphaTest:.36});
}

// Attenuate diffuse skylight inside the deep openings. Work in each
// entrance's local frame so the falloff meets both jambs and the landing
// even on the middle section where the wall changes bearing.
function entranceStone(entries,night) {
  const mat=masonryMaterial(false,'eastside-stone-'+entries.length);
  const compile=mat.onBeforeCompile;
  mat.onBeforeCompile=shader=>{
    compile(shader);
    shader.uniforms.uPorchNight=night;
    shader.uniforms.uPorch={value:entries.map(e=>{
      const [x,z]=e.at(e.u,0);
      return new THREE.Vector4(x,z,e.top,Math.atan2(e.c,-e.s));
    })};
    shader.fragmentShader='uniform float uPorchNight;uniform vec4 uPorch['+entries.length+'];\n'+shader.fragmentShader
      .replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      for(int i=0;i<${entries.length};i++) {
        vec4 entry=uPorch[i];
        vec2 r=vLp.xz-entry.xy;
        float h=vLp.y-entry.z;
        if(dot(r,r)>53. || h>4.3)continue;
        vec2 t=vec2(sin(entry.w),cos(entry.w));
        float x=abs(dot(r,t)),v=dot(r,vec2(-t.y,t.x));
        float inside=(1.-smoothstep(1.8,3.1,x))*(1.-smoothstep(-1.88,2.57,v));
        float wall=abs(x-${jamb}), edge=max(0.,v-.39);
        float joint=abs(v+${-door});
        if(vLn.y>.7) {
          float d=min(length(vec2(wall,edge)),joint+max(0.,x-${jamb}));
          float skirt=length(vec2(max(0.,${jamb}-x),max(0.,v-.15)));
          float shade=exp(-5.*min(d,skirt));
          diffuseColor.rgb*=(1.-.515*inside)*(1.-.56*shade);
        } else {
          float d=min(abs(h),abs(h-${soffit}));
          diffuseColor.rgb*=(1.-.24*inside)*(1.-.58*exp(-6.*d)*(1.-smoothstep(.22,1.25,v)));
        }
        // The canopy contains three rows of recessed downlights. Use
        // their actual spacing for the scallops on each stone return.
        float entryHeight=smoothstep(-.81,-.04,h)*(1.-smoothstep(3.03,3.55,h));
        float field=(1.-smoothstep(1.36,3.41,x))*(1.-smoothstep(1.09,4.84,v));
        field*=smoothstep(-3.31,-2.57,v)*entryHeight;
        vec2 lamp=vec2(min(1.,floor(x/1.21+.5))*1.21,clamp(floor(v/1.06+.5),-2.,1.)*1.06);
        vec2 offset=vec2(x,v)-lamp;
        float bulb=exp(-dot(offset,offset)*(.63+.48*h));
        float glow=.219+.174*bulb+.095*smoothstep(1.,3.36,h)*bulb;
        totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.814,.641)*field*glow*(.127+.873*uPorchNight);
      }
      `);
  };
  return mat;
}

export function buildPrincesEast(world,data) {
  const group=new THREE.Group();
  group.name='Eastside · Prince’s Gardens';
  const low=world.quality==='low';
  const ctx={world,low,contact:contacts(),metal:batch(),stone:batch(),lamps:batch(),pane:[],paneUV:[],blind:[],
    labels:[],uv:[],clear:[],clearUV:[],clearBlind:[],surfaces:[],flags:new FlatBuilder((x,z)=>world.heightAt(x,z),1.5)};
  for(const [i,hall] of halls.entries()) {
    const b=shell(data,hall.name);
    if(b)front(ctx,b,hall,i);
  }
  if(!ctx.surfaces.length) return group;
  const {surfaces}=ctx;
  world.princesEastHeight=(x,z)=>walkingSurface(surfaces,x,z);
  world.princesEastPlace=(x,z)=>walkingSurface(surfaces,x,z,'place');
  world.eastsideShelter=(x,y,z)=>{
    const level=walkingSurface(surfaces,x,z,'roof');
    return level!=null && y>level-.3 && y<level+soffit;
  };
  function add(name,geometry,material,shadow=false) {
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    mesh.castShadow=shadow&&!low;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  const porchNight={value:0};
  add('Eastside limestone and steps',ctx.stone.geometry(),entranceStone(surfaces,porchNight),true);
  add('Eastside railings and terrace',ctx.metal.geometry(),world.propMat,true);
  const panes=new THREE.BufferGeometry();
  panes.setAttribute('position',new THREE.Float32BufferAttribute(ctx.pane,3));
  panes.setAttribute('uv',new THREE.Float32BufferAttribute(ctx.paneUV,2));
  panes.setAttribute('blind',new THREE.Float32BufferAttribute(ctx.blind,2));
  panes.computeVertexNormals();
  add('Eastside glazing',panes,glazing(low,data.trees,true));
  const windows=new THREE.BufferGeometry();
  windows.setAttribute('position',new THREE.Float32BufferAttribute(ctx.clear,3));
  windows.setAttribute('uv',new THREE.Float32BufferAttribute(ctx.clearUV,2));
  windows.setAttribute('blind',new THREE.Float32BufferAttribute(ctx.clearBlind,2));
  windows.computeVertexNormals();
  const film=glazing(low,data.trees,true);
  Object.assign(film,{transparent:true,depthWrite:false,opacity:.395});
  add('Eastside entrance glass',windows,film);
  const signs=plates(),labels=new THREE.BufferGeometry();
  labels.setAttribute('position',new THREE.Float32BufferAttribute(ctx.labels,3));
  labels.setAttribute('uv',new THREE.Float32BufferAttribute(ctx.uv,2));
  labels.computeVertexNormals();
  add('Eastside hall and shop signs',labels,signs);
  const lights=new THREE.MeshLambertMaterial({emissive:'#ffdeb7',color:'#fffcf4'});
  add('Eastside canopy lights',ctx.lamps.geometry(),lights);
  world.nightHooks.push(n=>{
    porchNight.value=n;
    lights.emissiveIntensity=.44+1.37*n;
    signs.emissiveIntensity=.09+.66*n;
  });
  const paving=ctx.flags.mesh(world.drapeMat,-76);
  paving.name='Eastside paving';
  group.add(paving);
  group.add(ctx.contact.mesh('Eastside contact shadows'));
  for(const e of surfaces)if(e.name===GABOR||e.bar)group.add(eastsideRoom(world,e));
  return group;
}

// Junior Common Room. The two arcs of doorways, counter returns and the
// four columns are based on the Union drawings in docs/sherfield.md.
// Work in longitudinal metres from EEE, with negative v inside Sherfield.
import * as THREE from 'three';
import { CYL, part } from './geom.js';
import { swingDoors } from './doors.js';
import { contacts } from './contact.js';
import {endWall} from './diningLink.js';

export const juniorBounds=[22.455,47.832,17.42];
const [E,W,D]=juniorBounds;
const EDGE=-2.679, A=31.4, B=38.88, MID=(A+B)*.5, HALF=.78;
const BLUE='#203856', PAPER='#e0ded5', DARK='#2f3539', INOX='#9e9e98';
const distance=u=>EDGE-1.705*Math.exp(-((u-MID)**2)/26.19);

// Pools follow the recessed luminaires. A clear coat reflects the grid
// at grazing angles on the varnished timber and on the table tops.
export const foodHall=`
  if (u>22.44 && u<47.845 && v< -2.66) {
    float d=-v, delta=u-35.14;
    float inside=d-(2.679+1.705*exp(-delta*delta/26.19));
    if(inside>.002 && (u>29.36 || d>5.819)) {
      vec2 cell=vec2(3.424,2.51);
      vec2 lamp=mod(vec2(u-24.954,d-5.213)+cell*.5,cell)-cell*.5;
      float pool=exp(-.63*dot(lamp,lamp));
      float daylight=(1.-uWalkNight)*smoothstep(12.,17.27,d);
      float edge=min(min(17.42-d,d-2.73),min(u-22.46,47.83-u));
      lightBounce=vec3(.341,.321,.294)+vec3(.426,.38,.347)*pool+daylight*vec3(.171,.192,.217);
      if(h>.037&&h<2.87)diffuseColor.rgb*=1.267*(.64+.36*smoothstep(.05,.61,h));
      if(abs(h)<.023&&face.y>.98){
        vec2 timber=vec2(u*.643,d/.128);
        timber.x+=.331*floor(timber.y);
        float plank=walkRand(floor(timber));
        float seam=walkLine(timber,vec2(.003,.015));
        float fleck=texture2D(uWalkGrain,vec2(u*.178,d*1.281)).r-.5;
        float fibre=texture2D(uWalkGrain,vec2(u*.333,d/.211)).r-.5;
        vec3 oak=mix(vec3(.383,.205,.106),vec3(.451,.286,.153),plank);
        vec2 view=vec2(dot(toEye.xz,along),-dot(toEye.xz,transverse));
        vec2 gleam=mod(lamp-2.85*view/max(abs(toEye.y),.07)+cell*.5,cell)-cell*.5;
        float windowShine=smoothstep(.25,.94,-view.y)*daylight;
        float sheen=exp(-dot(gleam,gleam*vec2(2.,6.)));
        diffuseColor.rgb=oak*(1.-seam*.42+.112*grain+.213*fleck+.153*fibre);
        if (u<25.02 || d<5.53 || (u>42.112&&d<10.661))
          diffuseColor.rgb=vec3(.376,.362,.326)*(.983+.096*grain-.473*walkLine(uv/.545,vec2(.004)));
        diffuseColor.rgb*=.47+.53*smoothstep(.0,.68,edge);
        float tables=abs(abs(delta)-3.01);
        if(d<11.92)tables=min(tables,abs(abs(delta)-7.11));
        float rowDist=min(abs(d-15.695),min(abs(d-8.417),abs(d-11.044)));
        float tableLight=smoothstep(.25,1.24,rowDist);
        if(u<41.||d>9.76)diffuseColor.rgb*=1.-.395*(1.-smoothstep(1.3,2.24,tables))*(1.-tableLight);
        float fresnel=pow(1.-abs(toEye.y),2.);
        totalEmissiveRadiance+=vec3(.123,.105,.086)*fresnel*(.84*sheen+.65*windowShine)*(.94+grain1.b*.386);
        baseDark=.965;
      }
      if(h>2.808)diffuseColor.rgb*=.887+.154*pool-.26*walkLine(uv/vec2(1.144,.592),vec2(.005));
      if(d>17.147&&d<17.27&&h>.78&&h<2.58)
        totalEmissiveRadiance+=vec3(.411,.496,.573)*daylight*(.64+.36*smoothstep(.67,2.36,h));
      if(abs(h-.752)<.008&&face.y>.96)
        totalEmissiveRadiance+=vec3(.104,.092,.073)*pool;
      float shaftDist=length(vec2(abs(delta)-2.659,abs(d-9.654)-3.639));
      if(shaftDist<.396&&h>.119&&h<2.771&&abs(face.y)<.08){
        vec3 r=reflect(-toEye,face);
        float strand=.5+.5*sin(h*351.);
        float band=.5+.5*cos(dot(r.xz,along)*5.7+2.2*r.z);
        vec3 zinc=vec3(.367,.351,.337)*(.81+band*.32+.043*strand+.128*grain1.b);
        diffuseColor.rgb=zinc;
        totalEmissiveRadiance+=vec3(.141,.141,.128)*(1.-smoothstep(.13,.71,abs(r.y)))*band;
      }
    }
  }
`;

export function junior(f,aisle){
  const {at,box,world,sign,print,glass,glow,low}=f;
  const pos=(u,v)=>{const p=at(u,0,v);return [p.x,p.z];};
  const block=(u,v,w,d,angle=0,base=-.23,top=3.12)=>{
    const c=Math.cos(angle),s=Math.sin(angle);
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      pos(u+.5*(a*c*w+b*s*d),v+.5*(b*c*d-a*s*w))),f.Y+base,f.Y+top);
  };
  const shadows=contacts();
  const shade=(u,v,w,d,strength=.46)=>shadows.shade(pos,f.Y,u,v,w,d,strength,low?3:6);
  const cylinder=(u,h,v,r,t,col,batch=f.walls)=>
    batch.push(part(CYL(r,r,t,low?10:24),col,at(u,h,v)));
  const depth=D+EDGE,midV=EDGE-depth*.5,mid=(W+E)*.5,w=W-E;
  const inside=f.path(E,W,depth*.5+.048,false,midV);
  const prior=world.walkwayRoom;
  world.walkwayRoom=(x,z)=>{
    if(inside(x,z)) {
      const base=at(0,0,0),dx=x-base.x,dz=z-base.z;
      const u=dx*Math.cos(f.a)-dz*Math.sin(f.a), v=dx*Math.sin(f.a)+dz*Math.cos(f.a);
      if(v<distance(u)&&(u>29.36||v< -5.85))return 'Junior Common Room';
    }
    return prior?.(x,z);
  };
  // Set the curved threshold into the building. The projection on either
  // side of the two doors is a counter, not the original opaque shell.
  box('#c7ac88',mid,-.079,midV,w,.158,depth+.05);
  box(PAPER,mid,2.965,midV,w,.161,depth+.22);
  for(const s of [-1,1]){
    if(s===1){
      endWall(f,W,midV,depth+.16,'#deddd4',2.91,-1);
      continue;
    }
    box('#deddd4',mid+s*w*.5,1.448,midV,.128,2.91,depth+.16);
    box(DARK,mid+s*(w*.5-.08),.072,midV,.058,.144,depth);
  }
  box('#d5d2c9',mid,1.489,-D,w,3.036,.144);
  box('#6e6b60',mid,.055,.08-D,w,.111,.054);
  block(25.908,-4.232,6.917,3.262);
  box('#e5e1dd',25.913,1.465,-5.84,6.919,2.94,.094);
  box('#4f4539',25.923,.066,-5.927,6.884,.127,.089);

  function span(a,b,opening=false) {
    const z0=distance(a),z1=distance(b),u=(a+b)/2,v=(z0+z1)/2;
    const angle=Math.atan2(z0-z1,b-a),len=Math.hypot(b-a,z1-z0);
    const atLine=(d,s=0)=>[u+s*Math.cos(angle)+d*Math.sin(angle),v-s*Math.sin(angle)+d*Math.cos(angle)];
    function panel(col,h,d,w,t,l,list,s=0) {
      const [x,z]=atLine(d,s);
      box(col,x,h,z,w,t,l,list,angle);
    }
    panel('#4c514f',2.468,0,len+.014,.092,.137);
    panel('#d8d6ce',2.831,.05,len+.016,.687,.318);
    panel('#272c2c',2.498,.206,len+.006,.105,.152);
    if(opening) {
      const right=u>MID, name=right?'west':'east';
      f.spur(u).path(aisle-.35+.0001,-v+.347,HALF);
      const r=f.a+angle;
      const width=len-.109;
      swingDoors(world,f.group,{centre:pos(u,v),axis:[Math.cos(r),-Math.sin(r)],sill:f.Y,
        width,height:2.194,frame:BLUE,bothWays:true,name:'Junior Common Room · '+name});
      for(const d of [-1,1])panel(BLUE,1.141,0,.068,2.282,.15,f.walls,d*(len-.046)/2);
      panel(BLUE,2.334,0,len+.02,.271,.146);
      panel('#97978c',.004,0,len,.009,.166);
      panel('#35373a',.009,-.871,len+.329,.022,1.54);
      block(u,v,len,.176,angle,2.193);
      const [x,z]=atLine(.235);
      panel(BLUE,2.69,.211,1.836,.287,.023);
      sign('Junior Common Room',x,2.689,z,1.797,.249,BLUE,angle);
      return;
    }
    panel('#829a9f',1.215,0,len-.015,2.423,.023,glass);
    panel('#606664',1.222,0,.068,2.444,.109,f.walls,-len/2);
    for(const h of [.067,2.172])panel('#69716f',h,0,len,.096,.1);
    for(const h of [.972,1.394]) {
      const n=Math.ceil(len/(low?.213:.116));
      for(let k=0;k<n;k++)panel('#c9cfce',h,.015,.032,.032,.008,f.walls,((k+.5)/n-.5)*len);
    }
    block(u,v,len,.132,angle);
  }
  for(const [a,b]of [[29.36,A-HALF],[A-HALF,A+HALF],[A+HALF,B-HALF],[B-HALF,B+HALF],[B+HALF,W]]){
    if(Math.abs(b-a-HALF*2)<.01)span(a,b,true);
    else {
      const n=Math.ceil((b-a)/1.182);
      for(let i=0;i<n;i++)span(a+(b-a)*i/n,a+(b-a)*(i+1)/n);
    }
  }
  // Block off the slot beside the catering bay and continue the paving
  // through the curved recess to meet the door leaves.
  const edge=distance(29.36);
  box('#e3e3dc',29.36,1.389,(edge+EDGE)/2,.122,2.818,EDGE-edge+.09);
  for(const u of [A,B]) {
    const v=(distance(u-HALF)+distance(u+HALF))*.5;
    box('#b9b2a2',u,-.031,-(aisle-v)/2,1.529,.062,-v-aisle+.16);
  }

  // Four silver columns, with two narrower rectangular piers on the outer
  // bays. Keep the central aisle and both approaches to the doors clear.
  for(const d of [-1,1])for(const row of [6.015,13.293]){
    const x=MID+d*2.659;
    cylinder(x,1.4,-row,.329,2.8,'#a1a19e');
    cylinder(x,.056,-row,.358,.111,'#575755');
    cylinder(x,2.693,-row,.357,.078,'#737572');
    block(x,-row,.659,.659);
    shade(x,-row,1.614,1.614,.58);
  }
  for(const row of [6.015,13.293]){
    box('#efeee5',mid,2.746,-row,w,.28,.665);
    for(let j=0;j<16;j++)cylinder(23.193+1.545*j,2.596,-row,.082,.027,'#ffefcb',glow);
    for(const x of [23.67,46.696]) {
      box('#e4e1d6',x,1.319,-row,.453,2.635,.483);
      block(x,-row,.478,.511);
    }
  }
  for(let i=0;i<14;i++){
    const x=24.135+1.702*i;
    box('#92928c',x,2.86,midV,.026,.059,depth);
    for(let j=0;j<5;j++){
      const z=-5.213-j*2.51;
      if(i%2===0||(j===0&&x>42.1))continue;
      box('#737776',x-.883,2.836,z,1.279,.063,.404);
      box('#fff3d7',x-.883,2.791,z,1.175,.034,.327,glow);
      if(!low)for(const s of [-1,1])box('#dddcd3',x-.883,2.78,z+s*.079,1.193,.033,.014);
    }
  }
  for(let i=0;i<15;i++) {
    const x=24.98+1.43*i;
    box('#5b6868',x,1.671,-17.30,1.426,1.978,.113);
    box(i%3?'#a6b7b8':'#94aeb3',x,1.651,-17.224,1.369,1.828,.069);
    box(INOX,x,.693,-17.182,1.432,.057,.277);
    const h=.277+.837*(.5+.5*Math.cos(3.57*i));
    box('#dedbcc',x,2.591-h*.5,-17.128,1.348,h,.018);
    box('#a6a59b',x,2.592-h,-17.111,1.365,.039,.05);
    if(!low)for(let j=0;j<6;j++)
      box('#94a6a1',x,1.106+j*.136,-17.18,1.359,.017,.012);
  }
  tables(f,block,shade);
  counters(f,block,shade);
  f.group.add(shadows.mesh('JCR · table and column shadows'));
}

// Rounded plywood back with a shallow bend over the seat. Reuse the mesh.
function chairBack(){
  const p=new THREE.Shape();
  p.moveTo(-.183,0);
  p.bezierCurveTo(-.193,.157,-.243,.346,-.178,.401);
  p.quadraticCurveTo(0,.425,.178,.401);
  p.bezierCurveTo(.243,.346,.193,.157,.183,0);
  p.lineTo(-.183,0);
  const shape=new THREE.ExtrudeGeometry(p,{depth:.023,bevelEnabled:false,curveSegments:5});
  const verts=shape.getAttribute('position');
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i), y=verts.getY(i);
    verts.setZ(i,verts.getZ(i)+.146*y-.519*x*x-.013);
  }
  shape.computeVertexNormals();
  return shape;
}

function tables(f,block,shade){
  const {box,low}=f;
  const back=chairBack();
  // Fitted-out for ordinary use. Events can clear the same floor for stands.
  const widths=[2.96,3.414,3.414,2.96];
  for (const [row,z] of [-8.417,-11.044,-15.695].entries()){
    for(const [bay,x] of [28.021,32.142,38.14,42.25].entries()) {
      if(row===0&&bay===3)continue;
      const w=widths[bay], side=bay<2?-1:1;
      const y=.752;
      box('#b38a69',x,y-.045,z,w,.068,.921);
      box('#e1c39e',x,y-.006,z,w+.012,.013,.937);
      box('#827c76',x,y-.102,z,w-.114,.067,.792);
      for(const i of [-1,1])for (const j of [-1,1]){
        box('#848880',x+i*(w*.5-.141),.343,z+j*.345,.048,.685,.048);
        if(!low)box('#393a39',x+i*(w*.5-.141),.018,z+j*.345,.058,.036,.058);
      }
      block(x,z,w+.015,1.784,0,-.13,.91);
      shade(x,z,w+1.163,2.825,.448);
      for(const dir of [-1,1])for(let i=0;i<4;i++){
        if(row===2&&dir===-1)continue;
        // The narrow sleds return under the seat, outside the table legs.
        const u=x+(.125+i*.25-.5)*w+.042*Math.sin(i*7+bay+dir);
        const v=z+dir*(.726+.073*Math.cos(bay+row*3+i*4));
        const tilt=.071*Math.sin(i*2+bay*4+dir*row);
        const col=(i+row*3+bay)%5?'#32383e':'#3d5382';
        box(col,u,.452,v,.438,.04,.421,f.walls,tilt);
        f.walls.push(part(back,col,{...f.at(u,.452,v+dir*.188),ry:f.a+tilt+(dir<0?Math.PI:0)}));
        if(!low) {
          for(const j of [-1,1]){
            const leg=u+j*.188;
            for(const s of [-1,1])box('#80807a',leg,.231,v+s*.158,.023,.44,.025);
            box('#777b7a',leg,.022,v,.025,.028,.345);
          }
          shade(u,v,.769,.809,.331);
        }else for(const j of [-1,1])box('#6e7171',u+j*.151,.217,v,.032,.434,.239);
      }
      // Stacked paper napkins, a tray and occasional abandoned mug.
      box('#917762',x+side*.793,.853,z,.245,.194,.125);
      box('#e5e2d9',x+side*.793,.972,z,.208,.101,.064);
      if(!low&&(bay+row)%2){
        const u=x-side*.575;
        box('#32404a',u,.763,z-.167,.395,.019,.298);
        f.walls.push(part(CYL(.047,.034,.112,11),'#e0d5c0',f.at(u+.119,.832,z-.121)));
        f.walls.push(part(CYL(.043,.044,.003,11),'#754b2e',f.at(u+.119,.889,z-.121)));
      }
    }
  }
  back.dispose();
}

function counters(f,block,shade){
  const {box,sign,glass,glow,low}=f;
  // Two outlets in the same corner and the serving bar on the opposite
  // side. The short returns face the seating area.
  function counter(u,v,w,rot,label,colour) {
    const c=Math.cos(rot),s=Math.sin(rot);
    const pos=(x,d)=>[u+x*c+d*s,v-x*s+d*c];
    const put=(hex,x,h,d,dx,dy,dz,batch)=>{
      const [i,j]=pos(x,d);
      box(hex,i,h,j,dx,dy,dz,batch,rot);
    };
    put('#d6d3c7',0,1.48,-1.75,w,2.965,.142);
    put('#aca293',0,2.61,-.774,w,.36,2.029);
    put(colour,0,2.407,.272,w,.409,.116);
    put(DARK,0,2.184,.268,w,.047,.115);
    let [x,z]=pos(0,.336);
    sign(label,x,2.404,z,w*.554,.345,colour,rot);
    put('#493929',0,.441,0,w,.882,.886);
    put('#b99d76',0,.481,.44,w,.709,.04);
    put('#d9cdb6',0,.932,0,w+.02,.126,1.013);
    put(INOX,0,.939,.481,w,.061,.079);
    put('#222725',0,1.891,-1.636,w-.47,.765,.104);
    if(!low)for(let i=0;i<w/.091;i++)
      put('#746655',-w*.5+i*.091,.48,.464,.011,.716,.012);
    for(let i=0;i<3;i++){
      const x=w*(i-1)/3.367;
      put('#e3c67e',x,2.109,-1.576,.862,.046,.026);
      if(!low)for(let k=0;k<6;k++) {
        put('#cfc6b3',x,2.033-k*.066,-1.576,.565+.17*Math.sin(i+k*4),.013,.026);
        put('#949285',x+.436,2.033-k*.066,-1.576,.102,.023,.025);
      }
      put('#fff0ce',x,2.208,.137,.266,.025,.152,glow);
    }
    put('#adc5c2',.364,1.242,.337,w*.627,.492,.024,glass);
    put('#959792',.364,1.494,.192,w*.631,.034,.328);
    for(const t of [-1,1])put('#777d7b',.364+t*w*.306,1.23,.311,.024,.485,.031);
    put('#262f34',-w*.323,1.247,.165,.453,.351,.117);
    put('#3e4952',-w*.323,1.158,.051,.095,.318,.146);
    put('#d2e0de',-w*.323,1.281,.233,.34,.124,.017);
    for(let k=0;k<4;k++){
      const tray=.364+(k-1.5)*w*.147;
      put('#868c89',tray,1.044,.037,w*.145,.101,.39);
      put(['#b58745','#a05835','#d3b881','#75954d'][k],tray,1.09,.037,w*.124,.069,.339);
      if(!low)for(let j=0;j<5;j++)
        put(k%2?'#bc8a57':'#689061',tray+(j-2)*.077,1.136,.087*Math.sin(j*1.83),.076,.04,.057);
    }
    [x,z]=pos(0,-.654);
    block(x,z,w,2.247,rot);
    shade(u,v,Math.abs(c)>.5?w+1.142:2.34,Math.abs(c)>.5?2.34:w+1.142,.546);
    for(const k of [-1,1])put('#a6a192',k*(w*.5-.037),1.242,-.91,.073,2.47,1.734);
  }
  counter(24.342,-9.533,4.727,Math.PI/2,'La Cantina','#17504a');
  counter(24.342,-14.272,4.737,Math.PI/2,'The Bakery','#865234');
  counter(45.956,-13.784,5.033,-Math.PI/2,'Kimiko','#222427');
  counter(44.573,-7.38,4.987,Math.PI,'Feast','#47532c');
  // The west return is the door into the lift lobby. Move the small
  // seating group to a recess at the back, out of the through route.
  if(f.world.data.libraryRooms){
    box('#74746b',40.667,.294,-16.816,2.387,.513,.894);
    box('#86897d',40.677,.598,-17.139,2.39,.674,.232);
    box('#e4cfb2',40.68,.421,-15.88,1.103,.072,.513);
    box('#848580',40.68,.204,-15.88,.153,.408,.153);
    block(40.681,-16.456,2.402,1.724);
    return;
  }
  // An upholstered corner and a cluster of low tables.
  box('#74746b',46.889,.294,-9.486,1.427,.513,1.801);
  box('#86897d',47.391,.598,-9.479,.322,.674,1.805);
  box('#e4cfb2',45.77,.421,-9.412,.633,.072,1.103);
  box('#848580',45.76,.204,-9.413,.153,.408,.153);
  block(46.498,-9.472,2.198,1.899);
  sign(2,47.74,1.622,-9.491,.794,1.19,BLUE,-Math.PI/2);
}

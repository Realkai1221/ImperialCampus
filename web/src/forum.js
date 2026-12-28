// The open space north of Main Reception. In this frame u increases
// towards Prince Consort Road, v towards Exhibition Road. See docs/forum.md.
import * as THREE from 'three';
import {openingFrame,cutRooms} from './openings.js';
import {hallKit} from './rooms.js';
import {RIGHT,notices,monitor,bins,fixedDoor} from './huxleyFit.js';
import {liftBank} from './huxleyReception.js';

const PI=Math.PI, A=1.6896;
const frame=openingFrame(167.54,-81.59,A,[
  [7.415,-24.132,45.984,1.42,-1.812,26.283],
]);
const {at,local}=frame;
const label='Imperial College Business School',forum='Business School · Lower Ground';
const white='#f0f0eb',salt='#d3d4cf',tint='#a1babc',dark='#2f3a3e',chrome='#adb5b5';
const red='#c13423',ash='#c6ab83',grey='#999c9a',blue='#1b385e';
const R=7.405,U=31.143,V=-8.79;
const ENTRY=27.591,DOOR=-18.577,REAR=-21.591,EDGE=-15.46,BRIDGE=15.492;
const POSTS=[34.128,36.733,39.338];
const DEPTH=3.792;

export function prepareForum(data){
  const e=data.entrances?.find(e=>e.n===label);
  if(!e||data.forumCut)return;
  data.forumCut=true;
  [e.x,e.z]=at(ENTRY,DOOR);
  e.a=A-RIGHT;
  const dash=data.dash?.find(t=>t.n===label);
  if(dash)[dash.x,dash.z]=at(24.741,DOOR);
  cutRooms(data,frame);
  // The Forum sits one storey below reception, right up to the window.
  (data.lightwells??=[]).push([at(7.84,-23.83),at(45.874,-23.83),at(45.874,1.29),at(7.84,1.29)]);
}

const finish={
  profile:'business-school',
  glassSoffit:'vCase.y>2.57?25.84:2.24',
  lighting:`
    float skylight=(1.-lum)*(.32+.68*smoothstep(-21.64,-8.12,v));
    float over=1.-smoothstep(14.64,19.89,u);
    if(q.y<2.43)skylight*=1.-.70*over;
    float indirect=.224+.081*max(n.y,0.)+.074*pool;
    float spread=.53+.28*max(dot(n,normalize(vec3(-.38,.94,.58))),0.);
    light=warm*indirect+skylight*vec3(.87,.925,1.)*spread;
    float drum=length(q.xz-vec2(31.143,-8.79))-7.405;
    float sides=min(min(45.83-u,v+21.58),drum);
    float localWall=highRoom?15.492-u:1.259-v;
    if(highRoom&&v< -15.40)localWall=-15.46-v;
    if(!highRoom)sides=min(sides,u-7.944);
    ao=.545+.455*smoothstep(-.032,1.53,min(sides,abs(localWall)));
    float deep=(1.-smoothstep(-18.247,-12.827,v));
    vec2 lowerLamp=lampCell(q.xz-vec2(16.289,-19.324),vec2(3.49,2.187));
    float halo=exp(-.841*dot(lowerLamp,lowerLamp));
    if(deep>.02&&h<3.48)light*=1.+.35*halo*deep;
    if(n.y>.811){
      vec3 ray=reflect(-eye,n);
      vec2 hit=q.xz+ray.xz*11./max(.094,ray.y);
      float strip=abs(mod(hit.x,3.79)-1.895);
      float sheen=.13*exp(-2.9*strip*strip)*smoothstep(.085,.72,ray.y);
      if(vKind<.42){
        float bright=abs(mod(q.z+.654,2.205)-1.102);
        float tile=randomPatch(floor(q.xz/vec2(1.18,.72)));
        diffuseColor.rgb*=.882+.074*tile+.081*vein-.328*groove(q.xz/vec2(1.18,.72),vec2(.005));
        if(u<15.51 && !highRoom){
          light+=exp(-15.*bright*bright)*.121;
          ao*=.54+.46*smoothstep(.48,2.05,abs(u-11.59));
        }
      }
      spec+=vec3(.86,.92,.96)*(.064*fres+sheen*skylight*.74);
    } else {
      ao=mix(.725,1.,smoothstep(-.01,.673,h));
      if(vKind>3.5&&vKind<4.5)spec+=vec3(.054,.062,.068)*(.61+.39*n.y);
      if(vKind>6.5&&vKind<7.5)light+=.073*pool+.057*vein;
      if(vKind<.48)diffuseColor.rgb*=.962+.091*vein-.255*groove(st/vec2(1.65,.814),vec2(.0035));
    }
    if(vKind>8.5)light=vec3(.854);
    if(u<0.){light=warm*(.67+.144*pool);ao=.94;}
  `,
};

export function buildForum(world,data){
  const empty=new THREE.Group();
  if(!data.forumCut||!world.foyerHeight)return empty;
  const G=world.foyerHeight(...at(4,-9)),LG=G-DEPTH;
  const f=hallKit(world,frame,{...finish,label,lobby:LG,Y:G-.224,G,LG});
  world.businessLevels={G,LG};
  base(f);
  overhead(f);
  cylinder(f);
  portal(f);
  stairs(f);
  counter(f);
  liftLobby(f);
  const group=f.install();
  const floor=world.roomSurface;
  world.forumFloor=(x,z,y)=>{
    if(x<137||x>168.25||z< -129||z> -85.45)return null;
    const [u,v]=local(x,z);
    return u>=7.81&&u<=45.894&&v>=-23.85&&v<=1.445 ? floor(x,z,y):null;
  };
  return group;
}

function balustrade(f,u0,v0,u1,v1,y){
  const {box,block,shade}=f;
  const w=Math.abs(u1-u0),d=Math.abs(v1-v0),x=(u0+u1)*.5,z=(v0+v1)*.5;
  const n=Math.ceil(Math.max(d,w)/1.413);
  box('#879493',x,y+.049,z,w+.064,.092,d+.064,'steel');
  box(chrome,x,y+1.088,z,w+.048,.043,d+.048,'steel');
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n,X=u0+(u1-u0)*t,Z=v0+(v1-v0)*t;
    box(tint,X,y+.575,Z,w?w/n-.011:.021,1.002,d?d/n-.011:.021,'glass');
    box('#95ada7',X+w*.5/n,y+.584,Z+d*.5/n,.012,.986,.012,'gloss');
  }
  block(x,z,w+.056,d+.056,y-.211,y+1.092);
  shade(x,y+.005,z,w+.376,d+.376,.434);
}

function base(f) {
  const {G,LG,box,block,wall,floor,surface,shade,sign}=f;
  floor(7.818,45.932,-23.895,1.442,LG,'#c2c0b9','stone',.22);
  surface(7.812,45.908,-23.854,1.441,LG,forum);
  block(26.871,-11.196,38.111,25.34,LG-.317,LG-.17);
  wall(7.856,-10.128,.153,23.023,LG-.052,G,'#abaea9');
  wall(26.895,1.286,38.094,.256,LG-.072,G-.123,'#b7b8b2');
  box('#626967',26.895,G-.117,1.301,38.098,.116,.319,'steel');
  wall(45.872,-10.141,.167,23.028,LG-.048,25.979,'#e3e0d5');
  wall(21.219,REAR,23.076,.171,LG-.057,26.12,white);
  wall(43.266,REAR,5.168,.171,LG-.057,26.12,white);
  wall(36.686,REAR,8.196,.171,G+3.222,26.133,white);
  wall(36.686,-23.81,8.09,.138,LG-.055,G+3.243,white);
  wall(9.176,-17.043,2.882,8.899,LG,26.165,'#f4f4f0');
  // The projecting deck and the narrower bridge share one level with
  // Main Reception. The floor continues under the approach overhead.
  const deck=(l,r,a,b,name)=>{
    floor(l,r,a,b,G,'#cecdc4','stone',.31);
    surface(l===7.839?7.805:l,r,a,b,G,name);
    block((l+r)/2,(a+b)/2,r-l,b-a,G-.421,G-.359);
    box('#e9e9e4',(l+r)/2,G-.317,(a+b)/2,r-l,.023,b-a,'ceiling');
  };
  deck(7.839,BRIDGE,-21.61,1.417,'Main Entrance · Atrium');
  // End the mezzanine at the threshold so the cars clear the slab.
  deck(BRIDGE,32.7,REAR,EDGE,label);
  deck(32.7,40.766,-21.284,EDGE,label);
  deck(40.766,45.878,REAR,EDGE,label);
  balustrade(f,BRIDGE,1.258,BRIDGE,EDGE,G);
  balustrade(f,BRIDGE,EDGE,20.45,EDGE,G);
  balustrade(f,23.357,EDGE,28.042,EDGE,G);
  balustrade(f,34.414,EDGE,40.064,EDGE,G);
  balustrade(f,43.6,EDGE,45.873,EDGE,G);
  wall(45.851,1.036,.15,.537,LG,26.064,grey);
  // Two suspended steel tracks pick up the outer columns of the
  // entrance hall and leave a clear view towards the big circular wall.
  box('#484e50',7.832,7.688,-6.189,.34,.233,12.617,'steel');
  for(const v of [-12.122,-4.019]){
    box(white,7.944,G+2.377,v,.933,4.893,.796,'paint');
    box(chrome,7.944,G+.078,v,.956,.156,.821,'steel');
    block(7.944,v,.933,.796,G-.37,7.841);
    shade(7.944,G+.005,v,2.127,1.883,.437);
    box('#252b31',7.415,G+2.519,v,.144,.718,1.186,'gloss');
    sign(v< -10?'Business School   ↑':'Imperial',7.323,G+2.539,v,1.087,.618,-RIGHT,blue,white);
  }
  for(let i=0;i<11;i++){
    const z=-11.234+i;
    box('#383d42',7.821,7.423,z,.186,.34,.101,'steel');
    box('#3b4243',7.888,7.237,z,.218,.247,.196,'steel',{rz:i%2?.426:-.586});
    box('#fffbde',7.888,7.141,z,.162,.056,.191,'lamp');
  }
  for(const v of [-2.385,-5.569,-8.76,-11.7]){
    box('#363d41',7.896,7.275,v,.139,.081,1.018,'steel');
  }
  // Roll the grey wall in the City & Guilds passage back to its jamb.
  box('#eeeeea',8.956,G+2.53,-12.547,2.984,5.124,.177,'paint');
  block(8.956,-12.549,2.977,.183,G-.131,8.001);
  for(let i=0;i<6;i++){
    box('#52677a',14.044-i*1.118,G+.292,.758,1.114,.485,.758,'cloth');
    box('#49617a',14.044-i*1.118,G+.589,1.073,1.114,.448,.161,'cloth');
  }
  block(11.310,.776,6.631,.788,G-.166,G+.863);
  shade(11.31,G+.007,.776,7.177,1.367,.633);
  for(const u of [12.263,14.446]){
    box('#40586e',u,G+.229,-20.853,2.087,.442,.658,'cloth');
    block(u,-20.853,2.087,.658,G-.145,G+.481);
    shade(u,G+.009,-20.853,2.434,1.021,.426);
  }
}

function overhead(f){
  const {box,G,LG,block,shade,low}=f;
  // The existing roof has an eight-bay shallow crown. Under each
  // cushion a pair of slim struts meets the inside of the next arch.
  for(let j=0;j<10;j++){
    const u=10.889+3.795*j;
    for(let i=0;i<8;i++){
      const v=-25+2.5*i,edge=t=>25.971+.46*(1-((t+15)/10)**2);
      box(white,u,(edge(v)+edge(v+2.5))*.5-.117,v+1.25,.096,.239,2.524,'paint',
        {rx:-Math.atan2(edge(v+2.5)-edge(v),2.5)});
    }
    box(white,u,25.851,-1.85,.134,.331,6.65,'paint');
  }
  for(let i=0;i<4;i++){
    const v=-4.843+i*1.602;
    box('#a4bdbe',26.728,26.038,v+.742,38.11,.116,1.614,'gloss');
    box(white,26.728,25.92,v,38.12,.21,.091,'paint');
  }
  box('#afb6b3',9.181,26.036,-13.295,3.748,.157,18.422,'paint');
  box('#c2cbca',45.368,26.027,-13.295,1.16,.157,18.422,'paint');
  block(26.652,-10.132,38.187,22.959,25.676,26.617);
  // Offices in the inner court, overlooking the rail on the bridge.
  for(const side of [true,false]){
    const n=side?6:9;
    for(let i=0;i<n;i++){
      const u=side?7.996:12.466+i*3.88,v=side?-1.846-3.454*i:REAR+.139;
      const a=side?RIGHT:0,W=side?3.454:3.88;
      const panel=(col,h,y,w,d,off,depth,kind='paint')=>
        box(col,u+(side?depth:off),y,v+(side?-off:depth),w,h,d,kind,{ry:a});
      for(let j=0;j<5;j++){
        const y=7.974+j*3.582;
        panel('#eeeeec',3.615,y+1.797,W,.278,0,0);
        const colour=['#8d8981','#85887f','#76665e','#a49782','#b5a791'][(i+j*3)%5];
        panel('#464e4c',2.241,y+1.916,W-.385,.183,0,.159);
        panel(colour,1.987,y+1.928,W-.498,.071,0,.264,'gloss');
        panel('#dfdfdc',.101,y+.754,W-.331,.364,0,.237);
        for(const x of [-1,0,1])panel('#c6c6c1',2.179,y+1.91,.078,.111,x*(W-.482)/2,.333,'steel');
        if(!low){
          panel('#d6d7ce',.064,y+2.626,W-.489,.112,0,.331);
          for(let k=0;k<5;k++)panel('#928571',.018,y+2.02+k*.113,W-.56,.012,0,.305,'timber');
        }
      }
    }
  }
  for(let j=0;j<5;j++){
    const u=12.441+j*3.777;
    box('#384b52',u,G+2.425,REAR+.159,3.34,3.38,.144,'gloss');
    box('#849196',u,G+2.48,REAR+.278,3.307,3.035,.114,'glass');
    for(let i=-2;i<=2;i++)box(chrome,u+i*.817,G+2.417,REAR+.351,.068,3.381,.082,'steel');
    for(let k=0;k<3;k++)box('#dce4e1',u,G+1.637+k*.812,REAR+.338,3.28,.036,.121,'steel');
    box(white,u-1.881,G+2.62,REAR+.261,.484,5.177,.421,'paint');
    shade(u-1.881,G+.008,REAR+.336,1.167,1.516,.616);
  }
  // Close the return to the side of the curtain where it meets the
  // louvred pavilion and the north flank against the older stonework.
  box('#dce6e0',7.85,16.703,-10.732,.131,17.855,21.722,'paint');
  for(let j=0;j<5;j++){
    const y=G+3.759+j*3.781;
    box(white,36.453,y-.152,-19.122,18.915,.301,4.918,'paint');
    if(j)box('#819b9e',36.361,y+.58,-16.738,18.465,1.156,.035,'glass');
    for(let i=0;i<7;i++){
      const u=27.539+i*3;
      box(chrome,u,y+1.851,-16.708,.087,3.79,.092,'steel');
      box('#fafde7',u,y-.317,-18.21,1.782,.027,.127,'lamp');
    }
    box(chrome,36.409,y+1.144,-16.731,18.431,.084,.081,'steel');
  }
  for(let i=0;i<6;i++)box('#dcd9ce',26.9,G+4.715+i*3.582,-21.044,38,.101,.268,'paint');
}

function cylinder(f) {
  const {put,world,G,LG,hall,low}=f;
  const n=low?56:112,H=25.752-LG;
  const body=new THREE.CylinderGeometry(R,R,H,n,1,true);
  const skin=new THREE.MeshBasicMaterial({color:'#c4bdb2',side:THREE.DoubleSide});
  const night={value:0};
  world.nightHooks.push(x=>{night.value=x;});
  skin.customProgramCacheKey=()=>'forum-stainless-v1';
  skin.onBeforeCompile=s=>{
    s.uniforms.uDarkness=night;
    s.vertexShader='varying vec3 vEyeC,vPointC,vFaceC;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vPointC=position;
      vFaceC=normal;
      vEyeC=(vec4(cameraPosition-(modelMatrix*vec4(position,1.)).xyz,0.)*modelMatrix).xyz;`);
    s.fragmentShader='varying vec3 vEyeC,vPointC,vFaceC;uniform float uDarkness;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 n=normalize(vFaceC),d=reflect(-normalize(vEyeC),n);
      float az=atan(d.x,d.z);
      float h=vPointC.y+13.36;
      float outside=smoothstep(-.21,.65,d.z);
      float streak=pow(max(.0,cos(az*3.25-.56)),23.);
      float band=pow(abs(cos(az*4.12+.44)),39.);
      float shutter=cos(az*26.+.52);
      float level=.285+.33*outside+.07*shutter*outside+.24*abs(d.y);
      float seam=abs(fract(atan(n.x,n.z)*5.729578+.5)-.5);
      level+=.059*cos(az-.3)-.093*(1.-smoothstep(.002,.01,seam));
      float unfiltered=h*31.4;
      float t=fract(unfiltered);
      float rib=(1.-smoothstep(.07,.83,fwidth(unfiltered)))*(.143*cos(6.283*t)+.062*sin(12.566*t));
      float glare=(streak+.39*band)*(.88+.143*cos(az*17.))*(1.-.595*uDarkness);
      vec3 metal=mix(vec3(1.093,.966,.873),vec3(.915,.977,1.056),outside);
      float foot=.39+.61*smoothstep(.04,1.42,h);
      diffuseColor.rgb=(metal*diffuseColor.rgb*(level+rib)+vec3(1.,1.,.93)*glare*.63)*foot;
      diffuseColor.rgb*=1.-.48*uDarkness;
    `);
  };
  const drum=new THREE.Mesh(body,skin);
  drum.name='Business School · circular lecture theatres';
  drum.position.set(U,LG+H/2,V);hall.add(drum);
  put(new THREE.CylinderGeometry(R+.028,R+.028,.127,n),'#6e7476',{x:U,y:LG+.044,z:V},'steel');
  put(new THREE.CylinderGeometry(R+.048,R+.048,.28,n),'#a6aeae',{x:U,y:25.744,z:V},'steel');
  world.addCollider(Array.from({length:n},(_,i)=>at(U+R*Math.sin(i*2*PI/n),V+R*Math.cos(i*2*PI/n))),LG-.25,26.01);
  if(!low){
    for(let j=0;j<5;j++)put(new THREE.CylinderGeometry(R+.012,R+.012,.01,n,1,true),'#7f8580',
      {x:U,y:G+j*3.972,z:V},'steel');
  }
}

function portal(f){
  const {G,LG,box,sign,screen,block,wall,directory,shade}=f;
  // The G doors face the visitor coming from reception. The opposite
  // flank is the silver cylinder, with the staircase beyond it.
  const rear=-19.879,front=-17.27;
  wall(ENTRY,-20.65,.351,1.911,G,25.96,'#a49784','stone');
  wall(ENTRY,-16.347,.231,1.875,G,6.597,'#9d9182','stone');
  wall(ENTRY,DOOR,.23,2.64,G+3.51,G+3.835,chrome,'steel');
  for(let j=0;j<5;j++){
    const y=G+3.781*(j+1);
    box('#949b98',ENTRY-.088,y+1.657,-18.523,.028,3.454,2.444,'glass');
    box('#394443',ENTRY-.092,y-.122,-18.241,.135,.319,3.875,'steel');
    for(let k=-1;k<=1;k++)box('#464e4a',ENTRY-.114,y+1.724,-18.467+1.291*k,.079,3.671,.063,'steel');
    box('#65716d',ENTRY-.121,y+1.066,-18.44,.054,.071,2.532,'steel');
  }
  // Short black benches beside the rail on the way to the G doors.
  for(const u of [16.508,18.343]){
    box('#31383b',u,G+.415,-15.891,1.753,.172,.566,'cloth');
    for(let d of [-1,1])box(chrome,u+d*.663,G+.181,-15.891,.071,.363,.434,'steel');
    shade(u,G+.003,-15.897,2.286,1.223,.609);
    block(u,-15.891,1.771,.572,G-.129,G+.498);
  }
  for(let i=0;i<6;i++){
    box('#6e695e',ENTRY-.182,4.114+i*3.76,-20.65,.024,.016,1.75,'paint');
    box('#69685f',ENTRY-.184,4.679+i*3.76,-19.735,.015,3.746,.014,'paint');
  }
  screen({u:ENTRY,v:DOOR,y:G,a:-RIGHT,width:front-rear,w:1.6,h:2.369,high:3.52,
    title:'Business School · G',swing:true,frame:'#424443'});
  sign('G',ENTRY-.092,G+2.887,DOOR,1.563,.965,-RIGHT,'#6f6c64',white);
  for(const [i,s]of ['Imperial','College','Business','School'].entries()){
    sign(s,ENTRY-.206,G+3.375-i*.296,-20.643,1.62,.288,-RIGHT,'#897d6e',white);
  }
  box('#252d34',ENTRY-.201,G+1.557,-20.614,.144,.669,1.129,'gloss');
  sign('Business School',ENTRY-.294,G+1.566,-20.614,.969,.542,-RIGHT,white,blue);
  box('#323a42',ENTRY-.164,G+1.18,-17.685,.126,.176,.094,'paint');
  box('#bad1a5',ENTRY-.231,G+1.226,-17.685,.024,.036,.072,'gloss');
  for(const y of [G,LG]) {
    const level=y===G?'G':'LG';
    box('#353634',43.628,y+1.087,-21.426,1.884,2.166,.234,'gloss');
    fixedDoor(f,43.629,y,-21.253,0,level+' · Study rooms','#bf966d',1.762);
    directory(41.6,-21.218,y+1.447,0,[level,'Lecture theatres','Group study','Lifts  ←'],1.381);
    box('#4c4640',32.472,y+1.499,-21.308,.218,3.061,.423,'paint');
    for(const x of [29.66,32.327,34.986,37.631,40.379,43.116]){
      f.lamp(x,y+3.448,-18.534,.156);
    }
    // Short door into the auditorium within the drum. The lecture
    // theatre beyond it is closed.
    box('#524640',31.114,y+1.161,-16.226,1.93,2.32,.359,'paint');
    fixedDoor(f,31.114,y,-16.417,PI,level+' · Lecture theatre','#ac8156',1.813);
    shade(31.112,y+.007,-16.526,3.032,.865,.65);
    block(31.114,-16.328,1.944,.224,y-.11,y+2.334);
  }
  block(ENTRY,-20.262,.387,1.469,G-.209,G+3.626);
  notices(f,9.18,G+1.569,-12.436,0,'What’s on',2.126,1.293,6);
}


// The wide Forum flight and the half-turn stair at the end of the
// bridge meet the same lower floor. Each tread registers its actual top.
function stairs(f){
  const {G,LG,box,block,beam,put,floor,surface,shade}=f;
  const rise=DEPTH/24,middle=G-12*rise,run=.306;
  const flight=(l,r,start,dir,h,n,kind)=>{
    const width=r-l,x=(l+r)*.5;
    for(let i=0;i<n;i++){
      const z=start+i*dir*run,y=h-(i+1)*rise;
      const a=Math.min(z,z+dir*run);
      // The last tread lands on the Forum slab.
      if(y>LG+.01)floor(l,r,a,a+run+.0005,y,kind?'#b1936e':'#adada8',kind?'oak':'stone',kind?.084:.162);
      box(kind?'#595550':'#8b8f8f',x,y-.022,z+dir*(run-.015),width,.028,.034,'paint');
      surface(l,r,a-.0001,a+run+.0001,y,'Business School · Forum stair');
      // Clearance for the 35 cm walking radius reaching two risers ahead.
      if(y>LG+.341)block(x,a+run*.5,width,run+.003,LG-.121,y-.346);
    }
    const dest=start+dir*n*run;
    for(const u of [l,r]){
      beam(chrome,[u,h+.934,start],[u,h-n*rise+.934,dest],.036);
      beam(white,[u,h-.171,start],[u,h-n*rise-.171,dest],.078);
      for(let k=0;k<n;k+=3) {
        const z=start+dir*(k+1.5)*run,y=h-(k+1.5)*rise;
        const t=Math.atan2(rise*dir,run);
        box(tint,u,y+.427,z,.024,1.147,3*run/Math.cos(t)-.009,'glass',{rx:t});
        box(chrome,u,y+.487,z,.029,1.067,.033,'steel');
        block(u,z,.068,run*3+.011,LG-.12,y+1.212);
      }
    }
  };
  flight(20.45,23.357,EDGE,1,G,24,false);
  shade(21.903,LG+.008,EDGE+24*run,3.448,.871,.567);
  // An open return landing above the lower stair. Keep the cylinder
  // stair clear underneath the bend where there is no headroom.
  const left=40.064,right=43.6,mid=(left+right)/2,t=EDGE+12*run,end=t+1.911;
  flight(left,mid,EDGE,1,G,12,true);
  flight(mid,right,t,-1,middle,12,true);
  floor(left,right,t,end,middle,'#babdba','stone',.153);
  surface(left,right,t-.0001,end,middle,'Business School · Stair landing');
  block(mid,(end+t)*.5,right-left,end-t,LG-.21,middle-.351);
  balustrade(f,left,t,left,end,middle);
  balustrade(f,right,t,right,end,middle);
  balustrade(f,left,end,right,end,middle);
  // The next stair rises towards the office galleries. These levels
  // are outside the playable area and a low rail bounds the top lane.
  balustrade(f,mid,EDGE,right,EDGE,G);
  const cx=41.832,radius=1.768;
  for(let k=0;k<5;k++){
    const y=G+k*3.781;
    for(const d of [1,-1]){
      const floorY=d>0?y:y+1.891;
      const x=cx+d*.885,v=d>0?EDGE:t;
      for(let i=0;i<12;i++) {
        const z=v+d*(i+.5)*run,h=floorY+(i+1)*3.781/24;
        box('#e4e6de',x,h-.046,z,1.756,.091,run+.021,'paint');
        if(!f.low)box('#949d9d',x,h-.029,z-d*run*.466,1.76,.057,.024,'steel');
      }
      for(let side of [-1,1]){
        const u=x+side*.858;
        const a=-Math.atan2(d*1.891,12*run);
        box(tint,u,floorY+1.457,(EDGE+t)*.5,.036,1.258,4.105,'glass',{rx:a});
        beam(chrome,[u,floorY+1.098,v],[u,floorY+2.989,v+d*run*12],.034);
        box(white,u,floorY+.916,(EDGE+t)*.5,.094,.197,4.198,'paint',{rx:a});
      }
    }
    // Round cantilever at the half landing, with a continuous clear guard.
    put(new THREE.CylinderGeometry(radius,radius,.171,24,1,false,-RIGHT,PI),
      white,{x:cx,y:y+1.804,z:t},'paint');
    for(let i=0;i<16;i++){
      const a=-RIGHT+PI*(i+.5)/16;
      for(const [c,h,H,d] of [[tint,.529,1.059,.017],[chrome,1.059,.059,.055]]){
        box(c,cx+radius*Math.sin(a),y+1.891+h,t+radius*Math.cos(a),.349,H,d,
          c===tint?'glass':'steel',{ry:a});
      }
    }
    box(white,cx,y+3.67,EDGE-.892,3.571,.222,1.803,'paint');
    f.lamp(cx,y+1.796,t+.816,.246);
  }
  block(cx,EDGE+2.314,3.539,4.77,G+3.592,G+3.739);
}

function liftLobby(f){
  const {G,LG,world,group,box,block,sign,shade}=f;
  const start=POSTS[0]-1.3025,z=-21.273;
  for(const [j,y] of [LG,G].entries()){
    for(let i=0;i<=3;i++){
      const x=start+i*2.605;
      const w=i===0||i===3?1.219:1.197;
      box(i%2?'#d6492a':'#efefec',x,y+1.769,z,w,3.526,.272,'paint');
      block(x,z,w,.278,y-.19,y+3.542);
      box(chrome,x,y+.078,z+.138,w,.157,.063,'steel');
      if(i<3){
        box(white,x+1.303,y+2.907,z,1.414,1.259,.219,'paint');
        box('#6e6b68',x+.282,y+1.144,z+.147,.149,.392,.072,'steel');
        box('#91ae8d',x+.282,y+1.189,z+.182,.055,.069,.021,'gloss');
      }
      if(i%2===0)sign(j?'G':'LG',x,y+1.692,z+.169,.669,.689,0,white,red);
    }
    for(const u of POSTS)sign(j?'G':'LG',u,y+2.441,z+.132,.412,.147,0,dark,white);
    shade(36.591,y+.007,z+.386,8.688,1.377,.443);
    box('#494e50',45.722,y+.087,-18.532,.121,.174,6.05,'paint');
    notices(f,45.756,y+1.614,-18.628,-RIGHT,'Business School',2.721,1.321,j+6);
  }
  // In the lift frame increasing X faces the street, and Z points south.
  const lf=hallKit(world,openingFrame(frame.x,frame.z,A-RIGHT,[]),
    {label:'Business School',profile:'forum-cars',lobby:LG,Y:G-.224,
    lighting:'ao=.93;light=warm*(.69+.165*pool);'});
  world.businessLift=liftBank(lf,z,POSTS.map(u=>-u),'Business School','Main Entrance','Forum','#afb3b0',['LG','G']);
  lf.finish();
  group.add(lf.group);
}


// Red shell chairs, black circular tables and a long brushed counter
// under the edge of the mezzanine.
function counter(f){
  const {LG:y,G,box,round,shade,sign,block,beam,low,put,wall}=f;
  const x=11.586;
  box('#a9aaa6',x,y+.526,-5.856,1.071,1.052,8.086,'steel');
  box('#494c47',x+.036,y+.986,-5.856,1.222,.121,8.172,'stone');
  box('#484c4a',x+.052,y+.062,-5.856,1.128,.124,8.044,'paint');
  shade(x,y+.006,-5.86,2.46,9.606,.726);
  block(x,-5.856,1.289,8.191,y-.175,y+1.059);
  block(9.609,-5.786,2.814,11.791,y-.205,y+2.634);
  wall(8.194,-6.201,.534,12.705,y,G-.296,'#a79f94');
  box('#494a47',8.759,y+.461,-6.21,.626,.922,10.669,'steel');
  box('#72716c',8.872,y+.946,-6.21,.831,.068,10.691,'steel');
  for(let i=0;i<10;i++) {
    const z=-10.117+i*.924;
    box('#939390',8.831,y+1.677,z,.376,1.384,.896,'steel');
    box('#6b6965',9.034,y+1.514,z,.207,.774,.93,'paint');
    if(i===1||i===6||i===4){
      box('#383c3a',9.274,y+1.324,z,.507,.543,.783,'gloss');
      box('#bdbeb9',9.494,y+1.124,z,.191,.109,.717,'steel');
      box('#555956',9.315,y+1.821,z,.29,.346,.336,'gloss');
    }
  }
  for(let j=0;j<5;j++){
    const z=-8.113+j*1.024;
    box('#494e49',11.616,y+1.243,z,.269,.381,1.013,'steel');
    box('#95b0ab',12.119,y+1.29,z,.115,.468,1.011,'glass',{rz:.182});
    for(let i=0;i<3;i++){
      box('#d4d6cf',11.907,y+1.109+i*.126,z,.734,.026,.981,'steel');
      if(!low)for(let a=-1;a<=1;a++)box(['#c2935a','#c3a147','#966b49'][(j+i)%3],
        11.991,y+1.167+i*.126,z+a*.313,.286,.083,.254,'oak');
    }
  }
  for(const z of [-9.364,-2.476])monitor(f,11.723,y+1.048,z,RIGHT);
  for(const z of [-8.947,-6.413,-3.94])sign(z===-6.413?'Business School Café':z< -7?'Lunch':'Coffee',9.546,y+2.486,z,2.436,.483,RIGHT,dark,white);
  sign('Coffee',12.183,y+.601,-3.346,1.574,.538,RIGHT,dark,white);
  sign('Business School Café',12.193,y+.576,-6.51,2.386,.736,RIGHT,dark,white);
  for(let j=0;j<6;j++){
    const v=-11.822+j*2.205;
    box('#b7b9b2',11.612,G-.431,v,6.839,.175,.141,'steel');
    box('#fffded',11.764,G-.532,v,5.416,.055,.1,'lamp');
  }
  // Low shelving and a refrigerated cabinet beside the counter.
  for(const [u,v] of [[12.067,-.626],[10.319,-11.702]]){
    box('#414344',u,y+1.063,v,1.533,2.113,.816,'paint');
    for(let j=0;j<5;j++){
      box('#d1c9bd',u,y+.299+j*.328,v-.127,1.379,.032,.684,'steel');
      if(!low)for(let k=0;k<8;k++){
        const col=['#aa4f31','#cec5b0','#297866','#788990','#c7a355'][(k+j*2)%5];
        round(col,u+(k-3.5)*.149,y+.417+j*.328,v-.43,.056,.205,'gloss');
        round('#e5e4dc',u+(k-3.5)*.149,y+.526+j*.328,v-.43,.028,.043,'steel');
      }
    }
    box('#939e9e',u,y+1.08,v-.502,1.468,1.744,.014,'glass');
    sign('Cold drinks',u,y+1.977,v-.531,1.398,.226,PI,dark,white);
    block(u,v,1.544,1.076,y-.155,y+2.131);
    shade(u,y+.003,v,2.773,1.914,.518);
  }
  // Low skirting against the concrete plinth below Exhibition Road.
  box('#575d5c',26.874,y+.097,1.117,37.739,.194,.091,'steel');
  for(let i=0;i<10;i++){
    const u=9.751+i*3.795;
    box('#8b8983',u,y+1.739,1.142,.013,3.312,.052,'paint');
    box('#d6dad5',u,y+1.211,1.083,.244,.124,.079,'paint');
    for(const d of [-1,1])box('#67696b',u+.062*d,y+1.213,1.038,.056,.053,.021,'gloss');
    if(u>13&&u<26){
      box('#7d807b',u,y+2.917,1.073,2.744,.359,.162,'steel');
      if(!low)for(let j=0;j<7;j++)box('#4b5556',u,y+2.772+j*.046,.99,2.658,.019,.027,'paint');
    }
  }
  // Large glazed openings on the back wall and LG100 opposite the
  // stairs, beyond the tables.
  for(let i=0;i<5;i++){
    const u=12.277+i*3.613;
    box('#555c60',u,y+1.61,-21.39,3.409,3.202,.285,'gloss');
    box('#9a9e9a',u,y+1.718,-21.231,3.356,2.768,.093,'glass');
    box('#dfdfd3',u-1.778,y+1.646,-21.238,.257,3.482,.393,'paint');
    for(let k=-1;k<=1;k++)box(chrome,u+k*1.141,y+1.67,-21.148,.053,3.298,.077,'steel');
  }
  wall(15.156,-18.079,.312,6.817,y,G-.303,'#a8a6a1');
  for(const d of [-1,1])fixedDoor(f,15.34,y,-16.887+d*.537,RIGHT,'','#b99368',1.043);
  sign('LG100',15.357,y+2.558,-16.887,2.37,.407,RIGHT,blue,white);
  wall(12.661,-14.711,4.731,.188,y,G-.27,white);
  notices(f,12.823,y+1.62,-14.559,0,'Business School');
  bins(f,13.755,y,-13.578,2);
  for(let i=0;i<=8;i++){
    const x=16.289+i*3.49;
    f.lamp(x,G-.347,-19.324,.171);
    f.lamp(x,G-.347,-17.137,.171);
  }
  const circle=new THREE.CylinderGeometry(.45,.45,.038,low?12:28);
  // A single curved plywood profile at each side of the narrow waist.
  const lobe=new THREE.SphereGeometry(1,low?8:14,low?5:8);
  const seats=[[17.941,-2.14],[21.069,-2.088],[24.272,-1.897],[26.766,-.479],
    [15.197,-4.883],[18.507,-5.126],[21.765,-5.083],
    [15.353,-8.072],[18.281,-8.364],[15.881,-11.286],[18.593,-11.454],[38.645,-1.37],
    [40.865,-5.226],[43.828,-5.519],[43.744,-2.537]];
  for(const [index,[u,v]]of seats.entries()) {
    shade(u,y+.003,v,2.786,2.691,.514);
    round('#565759',u,y+.032,v,.265,.061,'steel');
    round(chrome,u,y+.383,v,.036,.714,'steel');
    put(circle,'#393837',{x:u,y:y+.738,z:v},'gloss');
    block(u,v,1.607,1.611,y-.128,y+.981);
    for(let i=0;i<3;i++){
      const a=i*2*PI/3+.38+index*1.62;
      const c=Math.cos(a),s=Math.sin(a),t=.622+(i===1?.126:0);
      const C=(p,d)=>[u+p*c-(t-d)*s,v-p*s-(t-d)*c];
      const [x,z]=C(0,0),[b,d]=C(0,-.199);
      put(lobe,'#ca3928',{x,y:y+.469,z,sx:.222,sy:.034,sz:.231,ry:a},'gloss');
      put(lobe,'#dc432d',{x:b,y:y+.762,z:d,sx:.22,sy:.158,sz:.024,ry:a},'gloss');
      box('#ca3928',b,y+.578,d,.108,.239,.035,'paint',{ry:a});
      for(const l of [-1,1])for(const k of [-1,1]){
        const [X,Z]=C(l*.169,k*.172),[px,pz]=C(l*.129,k*.132);
        if(!low)beam('#898a85',[X,y+.011,Z],[px,y+.454,pz],.013);
        else box('#939792',X,y+.231,Z,.027,.456,.027,'steel');
      }
    }
  }
}

// Eastside. The local origin is on the outer wall, level with the centre
// rail of each stair. u runs south and v points west towards the garden.
import * as THREE from 'three';
import {BOX,CYL,part,mergeParts} from './geom.js';
import {hallKit} from './rooms.js';
import {openingFrame} from './openings.js';
import {entranceGlass,elevation} from './reflections.js';
import {RIGHT} from './huxleyFit.js';

export const GABOR='Gabor Hall', LINSTEAD='Linstead Hall';
const BAR='Eastside Restaurant and Bar',RECEPTION='Gabor Hall · Reception';
const SILL=-2.678,OUTER=-2.18,INNER=-4.284,ENTRY=-1.622;
const END=-30.24, BACK=-8.222, COUNTER=-5.203;
const coal='#282729',silver='#c2c5c1',cream='#ede9df',wine='#a02c32',oak='#d0a16d';

// Notch the ground storey only. The upper floors retain the original
// footprint. Permanent returns and the inner hall screen close the gaps.
export function entranceOutline(name,u,at,half,door) {
  const a=(x,v)=>at(x+u,v);
  if(name===GABOR)return [
    ...a(half,0),...a(half,door),...a(2.21,door),...a(2.21,-5.948),
    ...a(-2.21,-5.948),...a(-2.21,door),...a(-half,door),...a(-half,0),
  ];
  if(name===LINSTEAD)return [
    ...a(half,0),...a(half,door),...a(INNER+.07,door),...a(INNER+.07,BACK-.06),
    ...a(END-.06,BACK-.06),...a(END-.06,0),
  ];
  return [...a(half,0),...a(half,door),...a(-half,door),...a(-half,0)];
}

// Single right-hung leaves, including the tall pulls, two rows of
// manifestations and the blue automatic door symbol on the same pivot.
function leaf(f,x,z,a,width,height,name,views) {
  const {hall,world,lobby:y,local}=f;
  const root=new THREE.Group(),pivot=new THREE.Group();
  root.name=name;
  root.position.set(x,y,z);
  root.rotation.y=a;
  pivot.position.x=width/2;
  root.add(pivot);
  hall.add(root);
  const parts=[],w=width/2;
  const box=(col,u,h,d,sx,sy,sz)=>parts.push(part(BOX,col,{x:u-w,y:h,z:d,sx,sy,sz}));
  for(const d of [-1,1]){
    box(coal,d*(w-.018),height/2,0,.036,height,.062);
    box(coal,0,height/2+d*(height/2-.033),0,width,.066,.064);
    const p=.107-width;
    parts.push(part(CYL(.016,.016,1.692,10),silver,{x:p,y:1.212,z:d*.103}));
    for(const h of [.453,1.962])box(silver,.107-w,h,.065*d,.029,.029,.095);
  }
  for(const h of [.926,1.47])for(let i=0;i<8;i++){
    parts.push(part(CYL(.017,.017,.009,8),'#e0dfd7',{x:-width*(i+.5)/8,y:h,z:.014,rx:RIGHT}));
  }
  box('#e5edeb',0,1.195,.009,.215,.188,.017);
  parts.push(part(CYL(.084,.084,.009,20),'#22579b',{x:-w,y:1.195,z:.021,rx:RIGHT}));
  for(const dx of [-.038,-.018,.002,.022])box(cream,dx,1.215,.03,.013,.063-dx*dx*11,.012);
  box(cream,-.008,1.184,.03,.072,.052,.012);
  box(cream,.031,1.186,.03,.024,.021,.012);
  const body=new THREE.Mesh(mergeParts(parts),world.propMat);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(width-.036,height-.074),
    entranceGlass(new THREE.MeshPhongMaterial({color:'#476366',specular:'#9aacae',shininess:81,
      transparent:true,opacity:.285,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true}),views));
  pane.position.set(-w,height/2,0);
  pivot.add(body,pane);
  const c=Math.cos(a),s=Math.sin(a);
  let progress=0;
  (world.nearbyDoors??=[]).push(({x:px,y:py,z:pz},dt,force)=>{
    const [u,v]=local(px,pz);
    const across=(u-x)*c-(v-z)*s,normal=(u-x)*s+(v-z)*c;
    const distance=Math.abs(normal);
    const active=force||(Math.abs(py-y-1)<2.16 && Math.abs(across)<w+.48 && distance<2.32);
    if(!progress&&!active)return;
    // Start the outward swing early enough to clear the approach, even
    // after a direct jump to a point just in front of the moving handle.
    progress=THREE.MathUtils.clamp(active?Math.max(progress+dt*1.61,(2.32-distance)/1.07):progress-dt*.94,0,1);
    pivot.rotation.y=RIGHT*THREE.MathUtils.smoothstep(progress,0,1);
  });
}

const deskLight=`
  vec2 grid=lampCell(q.xz-vec2(.002,-4.022),vec2(1.539,1.828));
  float spill=(1.-lum)*smoothstep(-5.338,-2.632,v);
  float spotLight=exp(-1.76*dot(grid,grid));
  ao=.63+.37*smoothstep(.0,.617,min(2.196-abs(u),v+6.04));
  if(abs(n.y)<.71)ao*=.61+.39*smoothstep(.023,.633,min(h,3.46-h));
  light=warm*(.367+.249*spotLight+.104*max(.0,n.y))+.318*vec3(.76,.863,1.)*spill;
  float recess=smoothstep(-.06,.08,-u)*(1.-smoothstep(-4.63,-4.21,v));
  ao*=1.-.52*recess*(1.-smoothstep(.58,.8,h));
  light*=.72+.28*smoothstep(-5.984,-4.186,v);
  if(vKind>7.5) {
    vec3 r=reflect(-eye,n);
    spec+=vec3(.051,.056,.079)*pow(max(.0,r.z),3.2);
    light*=.774+.214*smoothstep(1.,3.2,h);
  }
  if(n.y>.8&&h<.11) {
    float ray=u+(v+2.725)*eye.x/max(.144,abs(eye.z));
    spec+=vec3(.028,.041,.057)*exp(-.238*ray*ray)*(1.-lum);
  }
`;

function reception(f) {
  const {lobby:y,at,box,block,sign,shade,world}=f;
  const views=world.quality==='high'?[elevation(at(-2.124,SILL),at(2.124,SILL),y,y+3.36,12)]:null;
  leaf(f,.786,SILL,0,1.19,2.429,'Gabor Hall · outer door',views);
  f.surface(-2.186,2.186,-5.48,SILL+.015,y,RECEPTION);
  // The same polished sill continues under the outer door and mat.
  f.floor(-2.207,2.207,-6.13,SILL,y+.013,'#ded6bd','stone',.012);
  box('#3b3b38',.788,y+.022,-3.159,1.597,.016,.938,'carpet');
  for(const d of [-1,1]){
    block(d<0?-1.006:1.782,SILL,d<0?2.396:.802,.091,y-.353,y+3.459);
    f.wall(d*2.188,-4.348,.091,3.392,y,y+3.414,cream);
    box('#a49e91',d*2.127,y+.069,-4.318,.033,.138,3.264,'steel');
  }
  f.ceiling(-2.242,2.242,-6.146,SILL,y+3.412,false);
  for(const u of [-1.537,.002,1.541])for(const v of [-3.095,-4.924])f.lamp(u,y+3.412,v,.102);
  // AccessAble records a high and a recessed low counter between the
  // two screens. Leave the red inner door and residential floors closed.
  const x=-1.099, v=-4.708;
  block(x,-5.248,2.157,1.69,y-.12,y+1.153);
  box(wine,-1.636,y+.526,v-.003,1.047,1.052,.64,'gloss');
  box('#751e23',-1.636,y+.616,v+.319,1.048,.028,.018,'paint');
  box('#4c3835',-1.636,y+.059,v+.321,1.048,.118,.018,'paint');
  box(oak,-1.604,y+1.105,v,1.131,.118,.986,'timber');
  box(oak,-1.069,y+.918,v,.084,.458,.966,'timber');
  box('#dcb17a',-.559,y+.712,v,1.074,.086,.986,'timber');
  box(wine,-.058,y+.372,v-.092,.092,.738,.708,'gloss');
  box('#7b3635',-.561,y+.323,v-.447,.965,.646,.068,'paint');
  box('#4c3835',-.561,y+.041,v-.402,.965,.082,.062,'paint');
  box(wine,x,y+1.696,-5.833,2.161,3.402,.145,'paint');
  for(const d of [-1,1])box(cream,x+d*1.034,y+1.698,v+.042,.126,3.369,.202,'paint');
  box(cream,x,y+2.85,v+.044,2.116,1.122,.197,'paint');
  box('#b1262c',-1.579,y+1.707,v-.094,1.014,1.079,.158,'gloss');
  box('#a7bfbe',-.577,y+1.514,v+.014,.897,1.564,.018,'glass');
  for(const u of [-.99,-.195]){
    box(silver,u,y+.804,v+.021,.067,.094,.038,'steel');
    box(silver,u,y+2.253,v+.021,.067,.086,.039,'steel');
  }
  box('#326454',-2.121,y+1.532,-4.088,.039,.164,.242,'paint');
  box('#5a4e4f',-1.463,y+1.754,v+.006,.524,.739,.044,'steel');
  box('#faf5e8',-1.463,y+1.76,v+.037,.342,.493,.021,'paint');
  for(let j=0;j<9;j++)box('#99958f',-1.472,y+1.894-j*.036,v+.053,j%3?.242:.206,.007,.007,'paint');
  for(let j=0;j<3;j++) {
    box(['#386695','#1f4056','#8c463b'][j],-1.974+.162*j,y+1.268,v+.155,.147,.209,.084,'paint');
    box('#e8e7e5',-1.974+.162*j,y+1.27,v+.201,.119,.069,.013,'paint');
  }
  box('#e1ddc7',-.57,y+1.551,-5.696,1.073,1.455,.139,'paint');
  for(const u of [-.742,-.314]){
    box('#c8c2b5',u,y+1.56,-5.614,.011,1.437,.055,'paint');
    box(coal,u+.046,y+1.3,-5.586,.026,.028,.023,'steel');
  }
  box('#d9d3c6',x,y+2.313,v+.116,2.114,.051,.063,'paint');
  shade(-1.187,y+.028,-4.251,2.672,.917,.56);
  // The second glazed screen overlooks a red return behind a glass
  // balustrade. The apparent stair is behind the inner door.
  box('#a9242c',1.051,y+1.729,-5.975,2.326,3.475,.121,'paint');
  box('#b73336',1.813,y+1.667,-5.386,.726,3.344,.14,'gloss');
  block(1.088,-5.386,2.181,.113,y-.136,y+3.314);
  for(const x of [.009,.191,1.381,1.488])box(coal,x,y+1.199,-5.386,.043,2.398,.069,'steel');
  for(const h of [.034,2.353,3.302])box(coal,.732,y+h,-5.385,1.475,.066,.066,'steel');
  box('#66868c',.777,y+1.702,-5.384,1.378,3.292,.021,'glass');
  for(const h of [.936,1.478])for(let j=0;j<10;j++)box('#e0e2da',.091+j*.147,y+h,-5.351,.033,.033,.012,'paint');
  box(silver,.278,y+1.192,-5.275,.031,1.689,.031,'steel');
  for(const h of [.418,1.974])box(silver,.278,y+h,-5.32,.027,.027,.115,'steel');
  box('#4a7d9a',.79,y+1.173,-5.329,.216,.171,.016,'paint');
  box('#719296',.506,y+.511,-5.645,.975,1.034,.037,'glass');
  f.beam(silver,[.021,y+1.05,-5.602],[.918,y+.992,-5.602],.03);
  f.beam(silver,[.911,y+.993,-5.602],[1.372,y+.497,-5.602],.03);
  // Burgundy panel above the second door picks up the light through
  // the transom in the street view.
  box('#982b26',.753,y+2.866,-5.805,1.387,.961,.148,'paint');
  for(let j=0;j<3;j++)box('#676567',2.119,y+1.235+j*.124,-3.394,.045,.081,.152,'steel');
}

// Glowing acrylic is pale blue by daylight and warmer towards the
// entrance at night. A muted wash follows it over the dark rubber strip.
const restaurantLight=`
  float west=smoothstep(-7.225,.73,v)*(1.-lum);
  vec2 grid=lampCell(q.xz-vec2(-6.,-2.657),vec2(2.418,40.));
  float globes=exp(-.693*dot(grid,grid));
  float up=smoothstep(2.,4.3,h);
  float over=(1.-smoothstep(-5.39,-5.06,v))*(1.-smoothstep(2.28,2.48,h));
  float walk=smoothstep(-22.4,-21.73,u)*(1.-smoothstep(-6.129,-5.92,u));
  vec3 pane=mix(vec3(.18,.271,2.68),vec3(2.62,.242,.425),smoothstep(-19.,-9.,u));
  pane=mix(vec3(.561,1.235,1.371),pane,.21+.79*lum);
  float panel=exp(-1.118*abs(v+5.203))*walk;
  vec3 ray=reflect(-eye,n);
  float strip=exp(-2.215*pow(abs(v+5.203),2.))*smoothstep(2.876,4.19,h);
  float rear=1.-smoothstep(-22.7,-22.24,u);
  vec2 lights=lampCell(q.xz-vec2(-22.641,-4.112),vec2(1.955,2.487));
  float pools=exp(-1.1*dot(lights,lights))*rear*(1.-smoothstep(-3.75,-2.65,v));
  float paneLight=.58+.42*smoothstep(.055,.76,abs(lampCell(vec2(u+4.973,0.),vec2(5.435,1.)).x));
  light=warm*(.365+.217*globes+.058*up+.21*pools);
  light+=mix(vec3(.83,.92,1.),vec3(1.56,.736,.571),lum)*walk*(.378*over+1.048*strip);
  // Grazing light under the continuous strip on top of the red fascia.
  float lineLight=exp(-4.833*abs(h-4.345)-3.2*abs(v+5.145))*walk;
  spec+=mix(vec3(.299,.317,.376),vec3(.609,.329,.128),lum)*lineLight;
  light+=vec3(.55,.158,.114)*lum*walk*exp(-.71*abs(v+4.436))*up;
  light+=vec3(.264,.314,.391)*west*paneLight;
  light+=.239*panel*pane*exp(-1.285*abs(h-.519));
  ao=.647+.353*smoothstep(.01,.725,min(min(abs(u+4.19),abs(u+30.29)),min(abs(v),abs(v+8.25))));
  if(abs(n.y)<.61)ao*=.56+.44*smoothstep(.0,.75,min(4.45-h,h));
  if(n.y<-.8&&h>4.29)light*=.659+.227*pools+.194*globes;
  if(n.y>.709){
    vec2 hit=q.xz+ray.xz*(2.659-h)/max(.109,ray.y)+vec2(6.,2.657);
    vec2 lamps=lampCell(hit,vec2(2.418,40.));
    spec+=warm*(.031+.117*fres)*exp(-3.86*dot(lamps,lamps));
    spec+=pane*(.047+.119*fres)*panel;
    spec+=vec3(.045,.055,.067)*pow(max(0.,ray.z),2.)*west*paneLight;
    if(h<.08) {
      // Soft stripes from the slatted garden windows on the timber.
      float spread=smoothstep(-2.26,-.12,v)*(1.-lum);
      float slats=.5+.5*cos(37.5*v+1.73*u);
      light+=vec3(.29,.253,.195)*spread*paneLight*(.3+.7*slats);
    }
  }
  if(vKind>8.5){
    float glow=.702+.235*smoothstep(.11,.94,h);
    light=pane*glow;
    spec=vec3(.068+.127*fres);
    ao=.99;
  }
  if(vKind>7.5&&vKind<8.5&&n.y>.914&&h<.129){
    spec+=pane*panel*.047;
    diffuseColor.rgb*=.916+.286*vein;
  }
  if(vKind>4.5&&vKind<5.5) {
    if(u< -22.7&&v> -3.62) {
      // Soft leather on the couches. The curved piping picks up the light.
      float pebble=texture2D(uHallGrain,st*3.59).g;
      spec+=vec3(.023,.022,.02)*(.83+.36*pebble)*smoothstep(.15,.98,ray.y);
      spec*=.49+.44*smoothstep(.05,.53,h);
    } else {
      float scale=abs(n.y)>.82?0.:1.-smoothstep(.014,.056,length(fwidth(st)));
      vec2 p=st/.056;
      float crossLine=mod(floor(p.x)+floor(p.y),2.);
      float weave=mix(fract(p.x),fract(p.y),crossLine);
      float edge=groove(p,vec2(.031));
      diffuseColor.rgb*=1.+scale*(.184*weave-.29*edge-.13*crossLine);
      spec+=vec3(.012)*pow(1.-abs(weave-.5),3.)*scale;
    }
  }
`;

function restaurantEntrance(f) {
  const {lobby:y,at,world,box,wall,block,shade,sign}=f;
  const views=world.quality==='high'?[elevation(at(OUTER,-.996),at(OUTER,-2.714),y,y+2.33,6.5)]:null;
  leaf(f,OUTER,ENTRY,RIGHT,1.08,2.297,'Eastside · restaurant door',views);
  leaf(f,INNER,ENTRY,RIGHT,1.30,2.317,'Eastside · inner door');
  f.surface(INNER-.04,OUTER+.017,-2.689,-.837,y,'Eastside · Entrance');
  f.floor(INNER,OUTER,-2.742,-.821,y+.024,'#353435','carpet');
  for(let j=0;j<24;j++)box('#1c1c1b',OUTER-.048-j*.086,y+.026,-1.759,.024,.005,1.631,'paint');
  for(const t of [OUTER,INNER])box(silver,t,y+.021,ENTRY,.114,.034,1.337,'steel');
  f.ceiling(INNER,OUTER,-2.816,-.84,y+2.686,false);
  f.lamp(-3.146,y+2.67,-1.643,.096);
  wall(-3.226,-.854,2.139,.113,y,y+2.737,cream);
  wall(-3.216,-2.682,2.191,.121,y,y+2.742,cream);
  // White service door at the side of the black entrance mat.
  box('#ddddda',-3.18,y+1.175,-2.609,1.04,2.35,.053,'paint');
  box('#eeeae2',-3.18,y+1.154,-2.57,.954,2.283,.037,'paint');
  box(silver,-3.543,y+1.02,-2.523,.164,.032,.049,'steel');
  box('#396397',-3.182,y+1.53,-2.54,.053,.053,.026,'paint');
  for(const [x,w] of [[OUTER,1.08],[INNER,1.3]]){
    const t=ENTRY-w/2;
    block(x,(t-2.747)*.5,.114,t+2.747,y-.33,y+2.684);
    block(x,ENTRY+w/2+.482,.115,.964,y-.33,y+2.684);
    box('#97adaa',x,y+1.18,(t-2.69)/2,.014,2.282,t+2.674,'glass');
    if(x===INNER){
      for(const v of [-2.69,t-.023,ENTRY+w*.5+.023])box(coal,x,y+1.174,v,.097,2.348,.046,'steel');
      box(coal,x,y+2.369,-1.799,.114,.118,1.87,'steel');
      box(cream,x,y+2.593,-1.817,.117,.342,1.84,'paint');
      sign('EXIT',x-.071,y+2.403,ENTRY,.402,.125,-RIGHT,'#19714e');
    }
  }
  shade(INNER-.067,y+.012,ENTRY,.924,1.731,.437);
}

function roomShell(f,e) {
  const {lobby:y,box,wall,block,shade}=f;
  const top=y+4.382;
  f.surface(END,INNER,-5.186,.018,y,BAR);
  f.surface(END,-22.241,BACK,-5.184,y,BAR);
  f.floor(-22.687,INNER+.021,BACK,-2.674,y,'#393637','gloss');
  f.floor(-22.687,INNER+.021,-2.674,.12,y,'#685545','oak');
  f.floor(END-.026,-22.687,BACK,.12,y,'#685545','oak');
  box(silver,(END+INNER)*.5,y+.001,-2.674,INNER-END,.004,.04,'steel');
  box(silver,-22.687,y+.001,-4.137,.04,.004,8.274,'steel');
  f.ceiling(END,INNER,BACK,.144,top,false);
  wall(END,-4.123,.128,8.306,y,top,cream);
  wall((END+INNER)*.5,BACK,INNER-END+.18,.124,y,top,'#dbceb1');
  wall(INNER,-5.456,.153,5.45,y,top,'#e6e2d7');
  wall(INNER,-.435,.192,.997,y,top,cream);
  wall(INNER,-1.774,.14,1.984,y+2.704,top,cream);
  // A full-height return ends the public aisle beside the first till.
  // Without it the short gap beyond the counter led off the floor slab.
  wall(-5.153,-5.229,1.907,.138,y,top,cream);
  box('#968f84',-5.141,y+.067,-5.145,1.706,.134,.034,'steel');
  box('#968f84',-26.221,y+.067,-8.144,8.124,.134,.047,'steel');
  // The second white service door and small framed notices face the
  // aisle on the restaurant side of the mat.
  box('#aba596',INNER-.086,y+1.191,-3.667,.081,2.382,1.236,'paint');
  box('#eeebe2',INNER-.136,y+1.156,-3.667,.037,2.312,1.174,'paint');
  box(silver,INNER-.182,y+1.028,-3.208,.076,.033,.173,'steel');
  box('#386390',INNER-.158,y+1.493,-3.655,.026,.057,.057,'paint');
  for(const h of [1.224,1.659,2.094]){
    box('#4b4542',INNER-.107,y+h,-4.614,.068,.388,.293,'paint');
    box('#e8dfcd',INNER-.15,y+h,-4.614,.025,.349,.25,'paint');
    for(let j=0;j<6;j++)box(j?'#8b796a':wine,INNER-.166,y+h+.096-j*.031,-4.614,.008,
      j?.009:.029,j%2?.131:.167,'paint');
  }
  shade(-26.251,y+.006,-8.118,8.234,.827,.556);
  shade(-5.141,y+.006,-5.148,2.086,.847,.52);
  box('#a1998c',END+.069,y+.072,-4.069,.047,.144,8.223,'steel');
  // A continuous low sill below the terrace. Its top follows the real
  // fall of the street, while the restaurant has one level floor.
  block((END+INNER)*.5,.027,INNER-END,.123,y-.29,top);
  box('#bcb9b2',(END+INNER)*.5,y+.079,.012,INNER-END,.248,.276,'paint');
  const span=(e.u-3.68)/Math.round((e.u-3.68)/5.51);
  for(let j=0;j<5;j++){
    const x=span*(j+.5)-e.u, sill=e.deck(x+e.u)-y;
    box('#cdc7bc',x,y+.039+sill/2,.004,span,sill+.093,.291,'paint');
    box(silver,x,y+.076+sill,-.042,span,.041,.289,'steel');
    box('#afc3c5',x,y+2.193,.02,span-.26,4.269,.013,'glass');
    box(coal,x,y+3.366+sill*.5,-.034,span,.104,.138,'steel');
    for(const d of [-1,1]){
      box('#e9e6da',x+d*(span/2-.111),y+2.198,-.087,.223,4.414,.63,'paint');
      box('#868076',x+d*(span/2-.111),y+.096,-.113,.234,.187,.648,'steel');
    }
    const right=x+(span-.42)/2-.57;
    for(const d of [-1,1])box(coal,right+d*.553,y+1.691+sill/2,-.072,.057,3.382+sill,.095,'steel');
    box(coal,right,y+2.326+sill,-.066,1.123,.072,.101,'steel');
    box(coal,x,y+3.931,-.061,.063,1.083,.131,'steel');
    box('#5a5352',x-.469,y+3.32+sill*.51,-.181,span-1.57,.092,.109,'paint');
    for(const dx of [-1.111,1.09])box('#635a4a',x-.464+dx,y+1.758+sill*.585,-.223,.008,3.215-sill,.012,'paint');
    for(let k=0;k<3;k++)box(coal,x,top-.018,-.476-k*.054,span,.032,.024,'paint');
  }
  shade(-17.752,y+.006,-.123,25.73,.929,.367);
  shade(END+.051,y+.005,-3.92,1.426,8.05,.435);
  // Pendant row at the transition between the two floor finishes.
  const dome=new THREE.SphereGeometry(.207,f.low?8:20,f.low?4:9,0,Math.PI*2,0,Math.PI/2);
  for(let j=0;j<10;j++){
    const x=-6-j*2.418;
    box('#535354',x,y+3.653,-2.657,.009,1.497,.009,'steel');
    f.round('#666465',x,top-.021,-2.657,.067,.032,'steel');
    f.round('#bcbbaf',x,y+2.983,-2.657,.062,.25,'steel');
    f.put(dome,'#fff9dc',{x,y:y+2.663,z:-2.657,sy:1.154},'lamp');
    f.round('#fff9e4',x,y+2.665,-2.657,.207,.026,'lamp');
  }
  for(let i=0;i<3;i++)box('#343434',-14.332,top-.019,-4.735-.073*i,18.296,.037,.033,'paint');
  for(let j=0;j<4;j++)for(const v of [-4.112,-6.599])f.lamp(-22.641-j*1.955,top,v,.079);
}


// Raised aluminium lettering on the burgundy wall. Use a cut-out
// silhouette so the wall illumination and seams continue between letters.
function wordmark({hall,lobby:y,low}){
  const cv=document.createElement('canvas');
  cv.width=low?768:1536;cv.height=cv.width/4;
  const ctx=cv.getContext('2d');
  ctx.scale(cv.width/1536,cv.width/1536);
  ctx.fillStyle='#efede0';
  ctx.font='344px Georgia, serif';ctx.textBaseline='middle';
  ctx.fillText('eastside',301,195,1214);
  ctx.strokeStyle='#eee9d8';
  const twig=(x,y,a,w,n)=>{
    const tx=x+Math.sin(a)*w,ty=y-Math.cos(a)*w;
    ctx.lineWidth=1+n*n*.786;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
    if(!n){ctx.beginPath();ctx.ellipse(tx,ty,4.3,9.9,a,0,Math.PI*2);ctx.fill();return;}
    for(const d of [-1,1])twig(tx,ty,a*.767+d*.644,w*.718,n-1);
  };
  twig(156,313,0,75,6);
  const map=new THREE.CanvasTexture(cv);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const g=new THREE.PlaneGeometry(3.961,.991);
  for(const d of [0,1]){
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map,alphaTest:.38,color:d?'#ddd9cb':'#4a2924'}));
    m.position.set(-13.368-.012*d,y+3.381+d*.016,-5.139+d*.032);
    m.name='Eastside · '+(d?'lettering':'letter shadows');
    hall.add(m);
  }
}

// Three separate banks of taps, open bottle racks and a light box
// under the work surface, as seen from the high tables.
function service(f) {
  const {lobby:y,low,box,round,block,sign,shade,put}=f;
  const a=-22.236,b=-6.076,x=(a+b)/2,w=b-a;
  block(x,(COUNTER+BACK)/2,w,BACK*-1+COUNTER,y-.223,y+2.461);
  box('#f4f1e9',x,y+1.412,-7.732,w,2.833,.926,'paint');
  for(const end of [a,b]){
    box('#eae6df',end,y+2.191,-6.731,.142,4.382,3.143,'paint');
    block(end,-6.731,.142,3.08,y-.157,y+3.012);
  }
  box('#232223',x,y+.511,-5.543,w,1.022,.608,'paint');
  box('#f0f1eb',x,y+.547,COUNTER,w-.14,.878,.092,'whiteboard');
  box('#222526',x,y+.066,COUNTER,w,.132,.124,'steel');
  box(silver,x,y+.991,-5.184,w,.042,.27,'steel');
  box('#ede9de',x,y+1.077,-5.531,w+.03,.139,.957,'gloss');
  box('#eee',x,y+1.125,-5.042,w+.026,.041,.04,'paint');
  for(const end of [a,b])box('#d7d0c2',end,y+.523,-5.419,.083,1.046,.727,'steel');
  for(let i=0;i<8;i++)box('#ccd9dd',a+i*2.02,y+.543,COUNTER+.047,.014,.824,.012,'steel');
  shade(x,y+.007,-5.004,w+.641,1.031,.615);
  box('#e9e4d8',x,y+2.49,-6.766,w+.193,.237,3.141,'ceiling');
  box('#964e4b',x,y+3.415,-5.246,w+.196,1.993,.185,'paint');
  box('#f1ebde',x,y+2.437,-5.136,w+.17,.027,.042,'steel');
  box('#39352f',x,y+4.364,-5.12,w+.113,.074,.106,'steel');
  box('#fff9dc',x,y+4.338,-5.047,w+.113,.055,.102,'lamp');
  for(const dx of [-20.016,-17.362,-15.883,-10.51,-7.768]){
    box('#ddd9cc',dx,y+2.798,-5.031,.164,.247,.258,'paint',{rx:-.164});
    box('#bdb9b2',dx,y+2.784,-4.899,.13,.189,.019,'paint',{rx:-.164});
    box('#434344',dx,y+2.792,-4.885,.026,.026,.009,'steel');
  }
  wordmark(f);
  for(const u of [-21.21,-18.546,-16.899,-14.327,-11.718,-8.92,-6.967])f.lamp(u,y+2.365,-5.572,.067);
  for(const u of [-18.793,-9.714]){
    box('#ece9e1',u,y+1.454,-6.861,.335,2.847,1.757,'paint');
    for(const h of [1.494,1.946]){
      box('#4f4135',u,y+h,-5.964,.279,.397,.053,'timber');
      box('#eadfca',u,y+h,-5.933,.239,.348,.026,'paint');
      for(let j=0;j<6;j++)box(j?'#a08b72':'#a43d3b',u,y+h+.107-j*.032,-5.916,j%2?.149:.186,j?.01:.029,.012,'paint');
    }
  }
  const bottle=new THREE.LatheGeometry([[0,0],[.038,0],[.04,.02],[.04,.178],[.017,.226],[.014,.288],[0,.289]]
    .map(q=>new THREE.Vector2(...q)),low?5:8);
  const colours=['#32271c','#3d362d','#4f5b38','#433127','#405545','#859688','#72322a','#a48045'];
  for(const [l,r]of [[-21.943,-19.052],[-18.416,-10.017],[-9.427,-6.311]]){
    const x=(l+r)/2,w=r-l;
    box('#767775',x,y+1.63,-7.204,w,1.376,.121,'steel');
    box('#f0e6c4',x,y+1.297,-7.108,w,.151,.034,'lamp');
    for(const h of [1.306,1.756,2.144])box('#313132',x,y+h,-7.021,w,.048,.319,'steel');
    for(let i=0;i<(r-l)/.142-1;i++){
      for(const j of [0,1]){
        if((i*11+j*3)%17<4||(low&&i%2))continue;
        const t=l+.088+i*.142,k=(i*23+j*5)%47;
        const h=y+1.334+j*.451,sy=.774+k*.008;
        const col=colours[k%8];
        if(low)box(col,t,h+.128,-6.982,.081,.256,.079,'gloss');
        else put(bottle,col,{x:t,y:h,z:-6.97,sy},'gloss');
        box(k%3?'#e3dbbd':'#4f2c27',t,h+.106*sy,-6.929,.067,.093*sy,.022,'paint');
        if(!low)box(k%2?'#211a18':'#bfae86',t,h+.287*sy,-6.97,.028,.056,.028,'steel');
      }
    }
  }
  for(const u of [-19.956,-14.63,-10.742]){
    box('#474848',u,y+1.155,-5.71,1.24,.032,.402,'steel');
    for(const d of [-1,1])round(silver,u+.421*d,y+1.307,-5.697,.048,.295,'steel');
    f.beam(silver,[u-.467,y+1.467,-5.697],[u+.467,y+1.467,-5.697],.051);
    for(let j=0;j<5;j++){
      const x=u-.38+.19*j;
      box(coal,x,y+1.522,-5.727,.035,.231,.033,'steel',{rx:-.19});
      round(silver,x,y+1.502,-5.632,.084,.037,'steel',{rx:RIGHT});
      round(['#973026','#b68c33','#336980','#eeddb9','#56835f'][j],x,y+1.502,-5.607,.067,.023,'gloss',{rx:RIGHT});
      box(cream,x,y+1.509,-5.592,.071,.025,.013,'paint');
    }
  }
  for(const u of [-8.061,-16.433]){
    box('#303231',u,y+1.204,-5.629,.422,.122,.419,'paint');
    box('#333335',u,y+1.382,-5.631,.467,.307,.103,'paint',{rx:-.272});
    box('#37302b',u-.686,y+1.338,-5.316,.286,.378,.038,'timber');
    box('#ebe0ca',u-.686,y+1.34,-5.291,.245,.336,.021,'paint');
    for(let i=0;i<9;i++)box('#896f5c',u-.687,y+1.447-i*.022,-5.277,i%4?.175:.128,.006,.006,'paint');
  }
  for(const t of [-21.244,-11.827,-7.182]){
    box('#f4e8ce',t,y+1.832,-5.976,.219,.346,.021,'paint');
    sign('18+',t,y+1.877,-5.944,.151,.083,0,'#9a2c34');
    box(silver,t,y+1.407,-5.986,.017,.528,.016,'steel');
    box('#8c8f8c',t,y+1.159,-5.979,.237,.031,.159,'steel');
  }
}

function chair(f,x,z,a,high=false,colour='#292827'){
  const {lobby:y,box,block,shade,low}=f;
  const rise=high?.724:.438;
  const c=Math.cos(a),s=Math.sin(a);
  const piece=(col,u,h,v,w,t,d,kind='steel',rx=0)=>box(col,x+u*c+v*s,y+h,z+v*c-u*s,w,t,d,kind,{ry:a,rx});
  piece(colour,0,rise,.0,.436,.049,.428,'cloth');
  piece(colour,0,rise+.227,-.207,.419,.391,.036,'cloth',-.118);
  for(const d of [-1,1]){
    piece(silver,d*.201,rise/2,.187,.019,rise,.021);
    piece(silver,d*.201,(rise+.418)/2,-.208,.019,rise+.418,.021);
    if(!low)piece(silver,d*.201,rise-.033,.001,.022,.023,.422);
  }
  piece(silver,0,rise+.419,-.228,.427,.018,.021);
  if(high)piece(silver,0,.239,.191,.429,.021,.021);
  block(x,z,.432,.427,y-.226,y+rise+.38);
  shade(x,y+.007,z,.711,.673,.448);
}

function table(f,x,z,h,colour='#c7ae94',width=.854,depth=.803) {
  const {lobby:y,box,block,shade}=f;
  box('#2d2822',x,y+h-.038,z,width,.048,depth,'paint');
  box(colour,x,y+h-.009,z,width-.005,.023,depth-.005,'timber');
  box(silver,x,y+h/2,z,.052,h-.06,.06,'steel');
  for(const a of [.773,-.773])box(silver,x,y+.037,z,.058,.041,.798,'steel',{ry:a});
  box('#ae6949',x+.106,y+h+.097,z,.183,.187,.045,'timber',{rx:-.079});
  box('#eadcbd',x+.106,y+h+.112,z+.027,.146,.136,.015,'paint');
  for(let j=0;j<2;j++){
    box(j?'#f2e8d4':'#873926',x-.104+j*.061,y+h+.063,z,.044,.117,.047,'gloss');
    box(silver,x-.104+j*.061,y+h+.13,z,.028,.031,.029,'steel');
  }
  block(x,z,width,depth,y-.169,y+h);
  shade(x,y+.007,z,width+.308,depth+.317,.394);
}

// Shape the cushions before batching. A narrow band around each face
// follows the rounded corner, with shared tangent normals across the seams.
function upholstery(f) {
  const cache=new Map();
  return (col,x,y,z,w,h,d,rx=0)=>{
    if(f.low)return f.box(col,x,y,z,w,h,d,'cloth',{rx});
    const key=[w,h,d].join('/');
    if(!cache.has(key)){
      const g=new THREE.BoxGeometry(2,2,2,3,3,3);
      const r=Math.min(.057,Math.min(w,h,d)*.38);
      const core=new THREE.Vector3(w/2-r,h/2-r,d/2-r);
      const {position,normal}=g.attributes;
      const pos=new THREE.Vector3(),axis=new THREE.Vector3(),dir=new THREE.Vector3();
      for(let i=0;i<position.count;i++){
        pos.fromBufferAttribute(position,i);
        for(const k of ['x','y','z']){
          axis[k]=Math.sign(pos[k])*core[k];
          dir[k]=Math.abs(pos[k])>.9?Math.sign(pos[k]):0;
        }
        dir.normalize();
        pos.copy(axis).addScaledVector(dir,r);
        position.setXYZ(i,pos.x,pos.y,pos.z);
        normal.setXYZ(i,dir.x,dir.y,dir.z);
      }
      cache.set(key,g);
    }
    f.put(cache.get(key),col,{x,y,z,rx},'cloth');
  };
}

// The hall planter and the bar window pots use the same tapered leaves.
// The facets turn down near the tips and fold along a central vein.
export function planter(put,low,x,y,z) {
  const edges=low?8:16;
  put(CYL(.228,.152,.582,edges),'#544c43',{x,y:y+.291,z},'timber');
  put(CYL(.233,.229,.041,edges),'#686256',{x,y:y+.569,z},'steel');
  put(CYL(.212,.212,.013,edges),'#292521',{x,y:y+.593,z},'paint');
  const steps=low?3:6;
  for(let j=0;j<(low?12:22);j++){
    const a=2.39996*j,c=Math.cos(a),s=Math.sin(a);
    const fan=(j*13%23)/23, length=.966-.232*fan+.066*Math.cos(8*j);
    const pos=[],idx=[];
    for(let i=0;i<=steps;i++){
      const t=i/steps,r=.12*fan+(.033+.285*fan)*t*t+.064*t;
      const h=t*length*(1.-fan*.47*t*t);
      const width=.005+(.031+.037*fan)*Math.sin(Math.PI*t);
      for(const k of [-1,0,1])pos.push(r*c-k*s*width,h-(k?.31:0)*width,r*s+k*c*width);
      if(!i)continue;
      for(let k=0;k<2;k++){
        const v=(i-1)*3+k;
        idx.push(v,v+3,v+1,v+1,v+3,v+4);
      }
    }
    const blade=new THREE.BufferGeometry();
    blade.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    blade.setIndex(idx);
    blade.computeVertexNormals();
    // The interior and the exterior batches are both single-sided.
    const twin=blade.attributes.normal.array,back=pos.length/3;
    blade.setAttribute('normal',new THREE.Float32BufferAttribute([...twin,...twin.map(k=>-k)],3));
    blade.setAttribute('position',new THREE.Float32BufferAttribute([...pos,...pos],3));
    blade.setIndex([...idx,...idx.reverse().map(k=>k+back)]);
    put(blade,['#446239','#506c3b','#314c2c','#68824b'][j%4],{x,y:y+.55,z},'paint');
  }
}

// One atlas for the two television pictures and the framed prints
// above the back tables. Illustrations only, with no streamed content.
function wallPictures(f) {
  const {hall,box,lobby:y,low}=f;
  const cv=document.createElement('canvas');
  cv.width=cv.height=low?512:1024;
  const g=cv.getContext('2d');
  g.scale(cv.width/1024,cv.height/1024);
  const pos=[],uv=[];
  function mount(x,h,z,a,w,d,left,top,sx,sy){
    const c=Math.cos(a),s=Math.sin(a);
    box('#242427',x,y+h,z,w+.072,d+.072,.076,'paint',{ry:a});
    for(const [i,j]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      pos.push(x+(i-.5)*w*c+.04*s,y+h+(j-.5)*d,z+.04*c-(i-.5)*w*s);
      uv.push((left+2+i*(sx-4))/1024,1-(top+2+(1-j)*(sy-4))/1024);
    }
  }
  // An original match graphic, including the two ends of the pitch,
  // tiny shirt colours and a soft band of spectators behind the rail.
  const rect=(colour,...q)=>{g.fillStyle=colour;g.fillRect(...q);};
  const disc=(col,x,y,r)=>{
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  rect('#263747',0,0,1024,576);
  for(let j=0;j<2650;j++)rect(['#58605e','#d2d6cf','#9a3945','#9b9a93','#576772'][j%5],
    j*1277%1024,Math.abs(Math.sin(j*5.47))*86,7,5);
  for(let i=0;i<16;i++)rect(i%2?'#54936a':'#5a996e',i*64,104,64,472);
  rect('#edf0ed',0,82,1024,16);
  rect('#f3f1e8',0,129,1024,4);
  rect('#f3f1e8',468,129,4,447);
  g.lineWidth=4;g.strokeStyle='#f3f1e8';
  g.beginPath();g.ellipse(470,382,104,79,0,0,Math.PI*2);g.stroke();
  g.strokeRect(-57,230,222,295);g.strokeRect(867,230,221,295);
  for(let i=0;i<21;i++){
    const x=39+(i*147)%969,h=156+Math.sin(i*4.23)**2*367;
    rect('#437652',x-4,h+18,24,4);
    rect(i%2?'#902438':'#fbf7dc',x-6,h-9,12,19);
    rect('#242c36',x-7,h+6,14,9);disc('#e7bd97',x,h-13,5);
  }
  disc('#f4f5e6',517,357,6);
  rect('#112538',40,29,268,47);rect('#b44151',42,29,14,47);
  g.fillStyle='#f3f2ee';g.font='bold 26px Arial';g.fillText('MATCH DAY',75,62);
  mount(END+.148,2.146,-2.334,RIGHT,1.456,.818,0,0,1024,576);
  rect('#f2efe4',0,576,784,448);
  rect('#ad335c',0,576,106,448);
  rect('#344966',145,881,586,86);
  g.fillStyle='#243c54';g.font='bold 92px Georgia';g.fillText('eastside',159,725);
  g.font='41px Arial';g.fillText('Restaurant and bar',164,804);
  g.fillStyle='#ebede8';g.font='bold 33px Arial';g.fillText('PRINCE’S GARDENS',194,934);
  for(let i=0;i<3;i++)disc('#e49eaa',53,665+93*i,17);
  mount(END+.148,2.146,-6.279,RIGHT,1.453,.816,0,576,784,448);
  // Two small architectural prints along the dining wall.
  for(let i=0;i<2;i++){
    const x=784+i*120;
    rect('#d5cdb3',x,576,120,168);
    rect(i?'#44586b':'#934e40',x+10,586,100,148);
    rect('#d5ba86',x+35,641,51,93);
    disc('#72847a',x+60,639,26);
    rect('#d8c399',x+30,637,60,11);
    for(let j=0;j<3;j++)rect('#44464b',x+41+j*15,652,8,22);
    disc('#ebe1c9',x+60,699,10);
    mount(i?-24.45:-28.062,1.89,BACK+.131,0,.574,.804,x,576,120,168);
  }
  const map=new THREE.CanvasTexture(cv);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const art=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map}));
  art.name='Eastside · wall pictures';
  hall.add(art);
}

function seating(f) {
  const {box,block,shade,lobby:y}=f;
  for(const x of [-7.219,-8.156,-9.097,-11.824,-12.786,-15.787,-16.729,-17.671,-20.781,-21.61]){
    chair(f,x,-4.632,Math.PI,true,x> -9.11?'#873b38':'#242425');
  }
  // Six metres from the entrance to the first table. Keep the aisle
  // between the woven seats and the counter clear to the rear lounge.
  for(const [j,x]of [-8.656,-12.094,-16.069,-19.845].entries()){
    const high=j===0||j===2;
    table(f,x,-1.476,high?1.01:.71,'#c3a688',.893,1.208);
    for(const side of [-1,1])for(const v of [-1.834,-1.144])
      chair(f,x+side*.657,v,-side*RIGHT,high,side===1&&high?'#923535':'#272729');
  }
  // Sofas, low tables and a separate bank of dining seats at the back.
  const pad=upholstery(f);
  const sofa=(x,z,w,d,a)=>{
    box('#211f20',x,y+.071,z,w-.141,.142,d-.084,'paint');
    pad('#2b2928',x,y+.233,z,w,.249,d);
    pad('#201f1f',x,y+.595,z+a*.335,w,.598,.191,.097*a);
    for(const side of [-1,1]) {
      const cx=x+side*(w-.36)*.249;
      pad('#302d2c',x+side*(w-.165)*.5,y+.493,z,.171,.337,d);
      pad('#36322f',cx,y+.401,z-a*.089,(w-.386)/2,.149,d-.204);
      pad('#30302f',cx,y+.647,z+a*.196,(w-.38)/2,.439,.152,.146*a);
    }
    block(x,z,w,d,y-.161,y+.92);
    shade(x,y+.005,z,w+.364,d+.337,.513);
  };
  for(const x of [-24.422,-27.292]){
    sofa(x,-.756,2.23,.881,1);
    table(f,x,-1.872,.38,'#b5a38a',1.467,.664);
    sofa(x,-2.922,2.23,.84,-1);
  }
  for(const x of [-24.316,-27.265,-29.078]) {
    table(f,x,-6.632,.71,'#ccb194',.72,1.224);
    for(const side of [-1,1])for(const v of [-6.252,-6.958])
      chair(f,x+side*.58,v,-side*RIGHT,false,x===-24.316&&side===1&&v> -6.3?'#904040':'#272729');
  }
  wallPictures(f);
  for(const u of [-6.645,-21.951,-29.201]){
    planter(f.put,f.low,u,y,-.734);
    shade(u,y+.009,-.734,.93,.887,.578);
    block(u,-.734,.473,.472,y-.14,y+.76);
  }
}

export function eastsideRoom(world,e){
  const [x,z]=e.at(e.u,0);
  const frame=openingFrame(x,z,Math.atan2(e.s,e.c),[]);
  const f=hallKit(world,frame,{label:e.bar?BAR:RECEPTION,lobby:e.top,Y:e.top+5.3,
    profile:e.bar?'eastside-bar':'eastside-reception',lighting:e.bar?restaurantLight:deskLight});
  if(e.bar){
    restaurantEntrance(f);
    roomShell(f,e);
    service(f);
    seating(f);
  }else reception(f);
  return f.install();
}

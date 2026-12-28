// Royal School of Mines and Bessemer. Use the centre of the stone arch
// as the origin. Increasing u points west and v towards Prince Consort Road.
// The measured separation of the entrances is 56.52 m with a 1.64 m offset.
import * as THREE from 'three';
import {openingFrame,cutRooms} from './openings.js';
import {hallKit} from './rooms.js';
import {RIGHT,fixedDoor,notices,monitor,bins} from './huxleyFit.js';
import {swingDoors} from './doors.js';
import {elevation,entranceGlass} from './reflections.js';
import {liftBank} from './huxleyReception.js';

const RSM='Royal School of Mines',BS='Bessemer Building';
const PI=Math.PI,stone='#e1d8c6',black='#27292c',cream='#f5f0e6',tile='#f2eee5';
const wood='#97633f',bronze='#795530',gold='#cca762',steel='#b7b9b6',glass='#87a9aa';
const blue='#192f55',terr='#424341',green='#90b942',pink='#b93559';
const DOOR=1.015,LAND=-7.455,STAIR=-9.321,WALL=-11.52;
const FLIGHT=1.02,UPPER=5.44;
const BES=1.637,LOBBY=-49.889,CROSSING=-43.321;
const BRIDGE=-10.508;

function layout({x,z,a}) {
  return openingFrame(x,z,a,[
    [-7.136,-11.71,7.136,-.235,5.46,15.928], // main hall and stair
    [-1.334,-1.048,1.334,1.145,5.49,9.047],
    [6.82,-7.112,16.349,-2.82,11.018,14.819],
    [-1.958,-17.473,1.958,-11.431,5.526,8.794],
    [-1.735,-45.481,4.013,-17.287,5.526,9.225],
    [-5.136,-56.449,7.278,-43.211,6.042,12.743],
    [.38,-58.429,2.936,-56.017,6.045,9.106],
    [-15.428,-51.476,-4.841,-47.408,9.554,12.736],
  ]);
}

export function prepareMinesHall(data){
  const origin=data.landmarks?.rsmEntrance;
  if(!origin||data.minesLink||!data.decks?.some(d=>d.n==='Dalby Court'))return;
  const frame=layout(origin);
  data.minesLink=true;
  for(const e of data.entrances||[]){
    if(e.n===RSM){
      [e.x,e.z]=frame.at(0,DOOR);
      e.a=origin.a;
    }
    if(e.n===BS)[e.x,e.z]=frame.at(BES,-59.085);
  }
  cutRooms(data,frame);
}

// Warm pendants over dark terrazzo, a cooler light from the street and
// reflected strips on the illuminated bridge. All detail is in metres.
const lighting=`
  float day=1.-lum;
  float portal=smoothstep(-9.26,.94,v)*day;
  float court=(1.-smoothstep(-59.8,-51.5,v))*day;
  vec3 ray=reflect(-eye,n);
  float upperLight=highRoom?.064:0.;
  if(v> -13.) {
    float border=min(6.96-abs(u),min(v+11.45,-v-.34));
    float shaft=abs(abs(u)-1.422);
    float column=min(shaft,abs(abs(u)-4.361));
    float post=length(vec2(column,v+7.47));
    vec2 grid=lampCell(q.xz-vec2(0.,-5.688),vec2(2.084,2.83));
    float globes=exp(-.592*dot(grid,grid));
    float entrance=exp(-.32*u*u)*portal;
    float bounce=.302+.12*max(0.,n.y)+.224*globes+upperLight;
    bounce*=.737+.263*smoothstep(.01,.953,abs(border));
    if(v> -2.583&&abs(u)<1.801)bounce*=.56;
    light=vec3(1.038,.979,.91)*bounce+vec3(.641,.766,.87)*entrance*.84;
    float ramp=1.-smoothstep(.91,2.44,abs(u));
    light+=vec3(.126,.234,.241)*ramp*exp(-.537*abs(v+8.768));
    float nextToWall=min(abs(6.91-abs(u)),abs(v+11.51));
    float ambient=.724+.276*smoothstep(.03,1.37,nextToWall);
    light*=ambient;
    if(n.y>.752) {
      ao=.49+.51*smoothstep(.005,1.31,min(post-.227,border));
      if(v>-.99)ao=.64;
      if(abs(v+10.4)<1.1&&q.y>6.38)ao=.845+.142*smoothstep(.001,.541,v+11.5);
      if(vKind<.5) {
        vec2 uv=q.xz*vec2(1.41,1.159);
        float flake=randomPatch(floor(uv*79.));
        float speck=smoothstep(.884,.996,flake);
        float close=1.-smoothstep(.014,.046,length(fwidth(uv)));
        diffuseColor.rgb*=.951+.49*vein;
        diffuseColor.rgb+=vec3(.413,.392,.364)*speck*close;
        vec2 hit=lampCell(q.xz+ray.xz*(3.601+uHallLevels.x-q.y)/max(.172,ray.y)-vec2(0.,-5.688),vec2(2.084,2.83));
        float lamp=exp(-4.75*dot(hit,hit))*smoothstep(.08,.58,ray.y);
        spec+=vec3(.111,.103,.089)*lamp;
        vec2 door=q.xy+ray.xy*(.94-v)/max(.092,ray.z);
        float window=(1.-smoothstep(.452,1.22,abs(door.x)))*smoothstep(.041,.47,ray.z);
        window*=1.-smoothstep(2.6,4.77,door.y-uHallLevels.x);
        spec+=vec3(.127,.158,.192)*window*day;
      }
    }else{
      float stairT=clamp((abs(u)-1.304)/3.333,0.,1.);
      float stairHeight=2.72+sign(u)*stairT*1.7;
      float stairShadow=exp(-2.49*abs(q.y-uHallLevels.x-stairHeight+.133));
      ao=.614+.386*smoothstep(.012,.821,abs(h));
      ao*=1.-.519*stairShadow*smoothstep(9.96,11.42,-v);
      ao*=.74+.26*smoothstep(.001,.697,abs(q.y-uHallLevels.x-5.21));
      if(vKind<.5) {
        vec2 uv=vec2(st.x/.522,(q.y-uHallLevels.x)/.281);
        uv.x+=.5*mod(floor(uv.y),2.);
        vec2 seam=vec2(.0055,.011);
        diffuseColor.rgb*=.96+.134*vein+.041*randomPatch(floor(uv))-.543*groove(uv,seam);
        spec+=vec3(.036,.032,.026)*(.476+fres);
      }
      if(vKind>6.5&&vKind<7.5)light+=.072*pool;
      if(vKind>6.5&&vKind<7.5&&abs(v+7.34)<.276&&min(shaft,abs(abs(u)-4.36))<.281){
        float level=q.y-uHallLevels.x;
        if(level>5.416)level-=5.44;
        vec2 seams=vec2(mod(atan(n.x,n.z)/1.5708+.5*mod(floor(level/.317),2.),1.),level/.317);
        diffuseColor.rgb*=.913+.093*vein-.556*groove(seams,vec2(.012,.019));
      }
      if(v>-.14&&vKind<.5)light+=vec3(.259,.227,.198)*(1.-lum);
    }
  }else{
    float skirting=abs(h);
    light=warm*(.497+.221*pool+.062*max(n.y,.0))+.144*court*vec3(.86,.94,1.);
    ao=.735+.265*smoothstep(.023,.608,skirting);
    if(n.y>.77){
      float edge=abs(u-1.637);
      if(v> -32.)edge=abs(u);
      ao=.608+.392*smoothstep(.005,.782,v> -43.4?1.53-edge:2.28);
      vec2 hit=lampCell(q.xz+(2.756-h)*ray.xz/max(.073,ray.y)-start,cell);
      spec+=vec3(.068)*exp(-2.1*dot(hit,hit))+.051*fres;
    }
    if(u>6.||u< -5.)ao=.946;
  }
  if(vKind>8.5){
    light=vec3(.897);ao=.98;
    if(v< -7.41&&v> -10.65&&abs(u)<.89){
      float strip=abs(mod((v+10.508),1.5265)-.76325);
      float bleed=smoothstep(.393,.765,max(strip,abs(u)));
      light=vec3(.87,1.08,1.02)*(1.104-.61*bleed);
      spec+=.132*vec3(.63,.77,.94)*fres;
    }
    if(v> -6.16&&v< -2.54&&q.y>8.58){
      float falloff=pow(1.-max(0.,dot(eye,n)),2.);
      light=vec3(1.167,1.113,1.079)*(1.-.306*falloff-.132*max(0.,n.y));
    }
  }
`;

export function buildMinesHall(world,data) {
  if(!data.minesLink||world.minesGround==null)return new THREE.Group();
  const frame=layout(data.landmarks.rsmEntrance),{at}=frame;
  const G=world.minesGround,M1=G+UPPER;
  const B3=world.bessemerHeight(...at(BES,-59.814)),B4=B3+3.5;
  world.minesLevels={G,M1,B3,B4};
  const f=hallKit(world,frame,{G,M1,B3,B4,frame,profile:'mines-link',label:RSM,
    lobby:G,Y:M1-.224,lighting,glassSoffit:'vCase.z< -17.?9.07:11.053',
    views:world.quality==='high'?[elevation(at(-1.063,DOOR),at(1.063,DOOR),G,G+3.08,22)]:null});
  foyer(f);
  columns(f);
  bridge(f);
  reception(f);
  corridor(f);
  // Register the landing last so a walker high enough to reach the
  // half landing stays on it when passing over the glass link.
  stairs(f);
  hall(f);
  cars(f);
  return f.install();
}

function foyer(f){
  const {G,M1,at,box,group,world,frame,screen,wall,block,views,room,shade}=f;
  // Front doors are 1.56 m wide, followed by a second pair at 1.50 m.
  const axis=[frame.c,-frame.s];
  swingDoors(world,group,{axis,centre:at(0,DOOR),sill:G,width:1.56,height:2.119,
    name:'Mines · Prince Consort Road',frame:'#674e37',views});
  const tint=entranceGlass(new THREE.MeshPhongMaterial({color:'#27383c',shininess:77,
    side:THREE.DoubleSide,transparent:true,opacity:.657,depthWrite:false,forceSinglePass:true}),views);
  const transom=new THREE.Mesh(new THREE.PlaneGeometry(1.688,.924),tint);
  transom.position.set(0,G+2.624,DOOR);
  f.hall.add(transom);
  block(0,DOOR,1.723,.17,G+2.122,G+3.17);
  for(const y of [2.152,3.012])box(bronze,0,G+y,DOOR,1.713,.089,.118,'steel');
  for(const d of [-1,1]){
    box(bronze,.832*d,G+2.599,DOOR,.068,.817,.109,'steel');
    box('#665448',d*.524,G+3.178,1.065,.985,.089,.38,'steel');
  }
  // The open lettering sits on clear glass, with the globe lamps behind.
  lettering(f,0,G+2.615,DOOR+.027);
  room(-1.914,1.914,-.369,DOOR,G,'Mines · Vestibule',terr,'stone',3.097,false);
  for(const d of [-1,1]){
    wall(d*.96,.278,.257,1.352,G,G+3.117,stone);
    box(bronze,.823*d,G+1.073,.951,.086,2.166,.126,'steel');
    block(.946*d,.985,.332,.297,G-.09,G+2.16);
    box('#b6aa92',d*.961,G+.212,1.184,.26,.424,.075,'stone');
    box('#413f40',d*1.056,G+1.124,1.201,.099,.161,.033,'steel');
    // A lined vestibule insulated from the taller hall.
    wall(1.774*d,-1.444,.147,2.274,G,G+3.132,stone,'stone');
    box('#544334',d*1.752,G+.13,-1.459,.282,.26,2.196,'timber');
    wall(4.142*d,-.395,5.806,.193,G,G+9.568,tile,'stone');
    box('#746958',d*4.22,G+.08,-.543,5.291,.161,.142,'stone');
  }
  wall(0,-.399,2.585,.185,G+3.028,G+9.562,tile,'stone');
  box('#383637',0,G+.007,-.701,1.737,.014,3.174,'carpet');
  for(const u of [-.79,.79])box(bronze,u,G+.01,-.701,.05,.012,3.19,'steel');
  box('#77583f',0,G+.015,.975,1.514,.031,.153,'steel');
  f.ceiling(-1.788,1.788,-2.613,-.338,G+3.064);
  screen({u:0,v:-2.563,y:G,width:3.571,w:1.5,h:2.146,high:3.087,
    title:'Mines · inner doors',swing:true,frame:'#744e35'});
  room(-7.038,7.038,LAND,-.369,G,RSM+' · Reception',terr,'stone',UPPER-.234,false);
  room(-7.038,7.038,LAND,-.369,M1,RSM+' · First floor',terr,'stone',4.042,false);
  f.floor(-7.038,7.038,WALL,LAND,M1+4.147,'#e6e3df','ceiling',.132);
  for(const d of [-1,1])for(const y of [G,M1]) {
    if(d===1&&y===M1)continue;
    wall(6.981*d,-3.948,.162,7.095,y,y===G?M1:y+4.063,tile,'stone');
    box('#978d80',6.863*d,y+.096,-3.942,.142,.191,7.091,'stone');
    fixedDoor(f,d*6.881,y,-4.519,-d*RIGHT,y===G?'Ground floor':'First floor','#866041',1.849);
    notices(f,d*6.843,y+1.491,-2.213,-d*RIGHT,'Earth Science and Engineering',1.66,.973,d+4);
  }
  // The main stair returns to the first-floor west corridor.
  room(7.038,16.235,-7.076,-2.877,M1,'Mines · West corridor','#b4b1a5','stone',3.386);
  for(const v of [-7.054,-2.925])f.partition(11.625,v,9.237,.125,M1,3.42,cream,stone);
  wall(6.991,-1.655,.172,2.686,M1,M1+4.065,tile,'stone');
  wall(7.021,-7.285,.149,.575,M1,M1+4.065,tile,'stone');
  wall(7.033,-4.937,.187,4.205,M1+3.348,M1+4.082,tile,'stone');
  wall(16.196,-4.998,.16,4.158,M1,M1+3.393,cream);
  fixedDoor(f,16.101,M1,-4.996,-RIGHT,'First floor',wood,1.86);
  for(const u of [9.095,13.288]){
    fixedDoor(f,u,M1,-6.976,0,'',wood);
    notices(f,u+1.563,M1+1.436,-6.967,0,'Materials',1.363,1.063,u>12?7:3);
  }
  fixedDoor(f,11.785,M1,-3.018,PI,'Lecture Theatre 1.31','#8f5e3a',1.756);
  f.directory(9.054,-3.022,M1+1.51,PI,['Level 1','Lecture theatres','Teaching rooms']);
  shade(11.782,M1+.005,-3.122,2.871,.863,.427);
}

// Cut-out transom letters. Use a transparent canvas so the viewer can
// still see the vestibule from the bottom of the steps.
function lettering({hall},x,y,z){
  const c=document.createElement('canvas');
  c.width=640;c.height=128;
  const ctx=c.getContext('2d');
  ctx.font='bold 83px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#f2eee5';ctx.fillText('I M P E R I A L',320,65,615);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.303,.265),
    new THREE.MeshBasicMaterial({map,alphaTest:.27}));
  mesh.position.set(x,y,z);hall.add(mesh);
}

const wing=4.637,core=1.304,outer=6.904;
const railing='#493729',iron='#342f2d';
function balusters(f,a,b,n){
  const {box,beam,round,low,block,put}=f;
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
  const t=low?null:new THREE.LatheGeometry([[.016,0],[.019,.063],[.031,.116],[.017,.139],[.019,.193],
    [.031,.239],[.018,.392],[.033,.405],[.023,.431],[.027,.453],[.021,.633],[.016,.685]]
    .map(p=>new THREE.Vector2(...p)),7);
  const count=Math.max(1,Math.ceil(n/(low?1.65:1)));
  const segment=(h,c,r)=>beam(c,[x,y+h,z],[b[0],b[1]+h,b[2]],r);
  segment(.966,'#b49562',.047);
  segment(.933,railing,.042);
  segment(.158,iron,.024);
  for(let i=0;i<=count;i++){
    const u=x+dx*i/count,v=z+dz*i/count,h=y+dy*i/count;
    const end=i===0||i===count;
    if(end){
      round(railing,u,h+.479,v,.071,1.021,'steel');
      for(const [dh,r,s] of [[.151,.09,.233],[.808,.079,.08],[.993,.085,.059]])round(bronze,u,h+dh,v,r,s,'steel');
    }else{
      box(i%2?iron:railing,u,h+.475,v,.024,.887,.024,'paint');
      if(t&&i%2===0)put(t,'#916038',{x:u,y:h+.206,z:v},'steel');
    }
    if(i<count)block(u+dx/(count*2),v+dz/(count*2),Math.abs(dx/count)+.061,Math.abs(dz/count)+.061,h-.221,h+1.01+Math.max(0,dy/count));
  }
  t?.dispose();
}

function stairs(f){
  const {G,M1,floor,box,wall,block,surface,shade}=f;
  const run=(LAND-STAIR)/6,width=(wing-core)/10,rise=FLIGHT/6,mid=G+UPPER/2;
  const stair=RSM+' · Grand staircase';
  // Two six-step flights run perpendicular to the façade. The other
  // pair spans the full width of the hall above the Bessemer bridge.
  const tread=(l,r,a,b,y,front)=>{
    floor(l,r,a,b,y,'#605e59','stone',.209);
    if(front)box('#949087',(l+r)/2,y-.018,front<0?b-.02:a+.02,r-l,.036,.04,'stone');
    else box('#98978c',l+.022,y-.017,(a+b)/2,.044,.034,b-a,'stone');
    surface(l,r,a-.0001,b+.0001,y,stair);
    if(y>G+.371)block((l+r)/2,(a+b)/2,r-l,b-a,Math.max(G-.101,y-.73),y-.355);
  };
  for(const d of [-1,1]){
    const [l,r]=d<0?[-outer,-wing]:[wing,outer];
    const at=d<0?G+FLIGHT:M1-FLIGHT;
    for(let j=0;j<6;j++){
      const b=LAND-j*run;
      tread(l,r,b-run,b,d<0?G+rise*(j+1):M1-rise*j,d);
    }
    tread(l,r,WALL,STAIR,at,0);
    wall(d*6.972,(WALL+LAND)/2,.152,LAND-WALL,G-.571,M1+4.064,tile,'stone');
    const x=(l+r)/2;
    // Solid marble carriage beneath each straight flight.
    box('#dbd7cc',x,(d<0?G:M1-FLIGHT)+.172,(LAND+STAIR)/2,r-l,.344,Math.hypot(FLIGHT,LAND-STAIR),
      'paint',{rx:-d*Math.atan(FLIGHT/(LAND-STAIR))});
    balusters(f,[d*wing,d<0?G:M1,LAND],[d*wing,at,STAIR],10);
    balusters(f,[d*wing,at,STAIR],[d*wing,at,STAIR-.11],1);
    for(let i=0;i<10;i++){
      const left=(d<0?-wing:core)+i*width,y=(d<0?G+FLIGHT:mid)+rise*(i+1);
      tread(left,left+width,WALL,STAIR,y,0);
      box('#d6d4cc',left+width/2,y-.226,(WALL+STAIR)/2,width,.136,STAIR-WALL,'paint');
    }
    const start=d<0?-wing:core,end=d<0?-core:wing,h=d<0?G+FLIGHT:mid;
    balusters(f,[start,h,STAIR],[end,h+1.7,STAIR],18);
    box(cream,(start+end)/2,h+.526,(WALL+STAIR)/2,Math.hypot(end-start,1.7),.338,STAIR-WALL,'paint',{rz:Math.atan2(1.7,end-start)});
    // Below the upper flight and above the lower return there is a
    // guarded stairwell. The bridge runs between the two voids.
    balusters(f,[d*.924,G,LAND],[d*wing,G,LAND],18);
    balusters(f,[d*wing,M1,LAND],[0,M1,LAND],22);
    wall(d*4.01,WALL,6.094,.162,G-1.219,M1+4.078,tile,'stone');
    floor(l,r,WALL,LAND,G-1.006,'#4c4740','stone');
  }
  floor(-core,core,WALL,STAIR,mid,'#55514e','stone',.216);
  surface(-core-.001,core+.001,WALL,STAIR,mid,stair);
  block(0,(WALL+STAIR)/2,2*core,STAIR-WALL,mid-.385,mid-.353);
  balusters(f,[-core,mid,STAIR],[core,mid,STAIR],13);
  wall(0,WALL,2.089,.16,G+2.314,M1+4.075,tile,'stone');
  // Enclose the two lower flights in the well beneath the illuminated crossing.
  for(const d of [-1,1]){
    box('#eee9e1',d*2.953,G-.459,-8.382,3.318,1.182,1.847,'paint');
    box(cream,d*5.746,(d<0?G+FLIGHT:M1-FLIGHT)-.415,-10.319,2.227,.452,2.215,'paint');
    box('#d7c8b6',d*5.744,M1-.172,LAND,2.324,.221,.168,'paint');
  }
  shade(-5.867,G+.007,LAND+.109,3.108,.77,.565);
  shade(5.731,M1+.006,LAND+.17,2.963,.851,.466);
  // Block the side of the well at both return landings.
  for(const d of [-1,1])wall(d*wing,(LAND+STAIR)/2,.12,LAND-STAIR,G-.531,G+.192,cream);
  // Close the exposed edge under the west return flight.
  box('#e2ddd5',wing+.046,G+4.647,(LAND+STAIR)*.5,.067,.419,Math.hypot(FLIGHT,LAND-STAIR),'paint',{rx:-Math.atan(FLIGHT/(LAND-STAIR))});
}

function columns(f){
  const {G,M1,round,shade,block,put,box,low}=f;
  const h=UPPER-.238;
  const drum=new THREE.CylinderGeometry(.252,.252,1,low?12:32);
  const crown=new THREE.LatheGeometry([[.381,0],[.369,.071],[.36,.172],[.341,.19],[.341,.233],
    [.392,.247],[.392,.284],[.294,.314],[.291,.354],[.259,.413],[.259,.452]].map(p=>new THREE.Vector2(...p)),low?12:24);
  for(const d of [-1,1])for(const u of [d*1.416,d*4.361]) {
    const v=LAND+.115;
    for(const b of [G,M1]){
      const height=b===G?h:4.056;
      put(drum,stone,{x:u,y:b+height/2,z:v,sy:height},'paint');
      block(u,v,.694,.71,b-.19,b+height);
      box('#beaf9d',u,b+.042,v,.774,.084,.774,'stone');
      put(crown,stone,{x:u,y:b+.081,z:v},'paint');
      put(crown,stone,{x:u,y:b+height,z:v,rx:PI},'paint');

      shade(u,b+.006,v+.169,1.91,1.566,.62);
    }
  }
  // The strip behind the pillars carries the two hanging bronze uprights.
  // Keep the stair open to the ceiling on both sides of the central beam.
  box('#d9d1c4',0,M1-.175,LAND,13.981,.327,.331,'paint');
  box('#9f968a',0,M1-.091,LAND-.188,13.933,.039,.055,'paint');
  box('#e0dcd4',0,M1-.252,LAND-.95,2.191,.252,1.862,'paint');
  box('#837f7b',0,M1-.353,LAND-1.911,2.191,.051,.098,'steel');
  block(0,LAND-.976,2.181,1.807,M1-.342,M1-.152);
  // Opal globes are suspended at varying depths in front of the columns.
  const globe=new THREE.SphereGeometry(1,low?10:24,low?7:18);
  for(const b of [G,M1]) for(const [v,step,count] of [[-5.688,2.084,2],[-3.228,2.666,2]]){
    const top=b===G?G+h:M1+4.042,level=top-(v< -5?2.023:1.821);
    for(let j=-count;j<=count;j++){
      const u=j*step,r=b===G?.304:.209;
      round('#dedcd5',u,(top+level)/2,v,.016,top-level,'paint');
      round(cream,u,level+.286,v,.063,.127,'paint');
      put(globe,'#fff9ee',{x:u,y:level,z:v,sx:r,sy:r,sz:r},'whiteboard');
      round('#b8b5ab',u,top-.016,v,.124,.039,'paint');
    }
  }
}

function bridge(f){
  const {G,box,block,floor,surface,wall,beam,round,put,low,shade}=f;
  // The floors in the well are intentionally below the glazed link.
  floor(-4.631,4.631,WALL,LAND,G-1.005,'#403b31','paint');
  const a=BRIDGE,b=LAND,L=b-a;
  surface(-.924,.924,a,b+.001,G,'Mines · Glass bridge');
  block(0,(a+b)/2,1.805,L,G-.272,G-.161);
  for(let j=0;j<2;j++){
    const z=a+L*(j+.5)/2;
    box('#b2e8eb',0,G-.086,z,1.702,.152,L/2-.034,'whiteboard');
    box('#b3d4dc',0,G-.013,z,1.754,.026,L/2-.021,'glass');
    for(const d of [-1,1])box('#6b8989',.779*d,G-.013,z,.065,.02,L/2-.018,'gloss');
  }
  for(const d of [-1,1]){
    const u=.891*d;
    box('#474e4f',u,G-.073,(a+b)/2,.115,.146,L,'steel');
    box(glass,u,G+.514,(a+b)/2,.02,1.011,L,'glass');
    block(u,(a+b)/2,.099,L,G-.735,G+1.055);
    beam(steel,[u,G+1.032,b],[u,G+1.032,a],.037);
    for(let k=0;k<=2;k++){
      const v=b-k*L/2;
      box('#515959',u,G+.51,v,.033,1.02,.05,'steel');
      for(const t of [.11,.912])round(steel,u,G+t,v,.048,.041,'steel');
    }
    // The outside pair of directories flank the illuminated link.
    const x=d*2.965;
    box(glass,x,G+1.097,LAND+.226,1.752,2.192,.028,'glass');
    block(x,LAND+.231,1.76,.037,G-.056,G+2.25);
    for(const h of [.117,2.182])box(steel,x,G+h,LAND+.232,1.833,.039,.067,'steel');
    for(const t of [-1,1])box('#797675',x+t*.83,G+1.109,LAND+.218,.031,2.128,.034,'steel');
    const dpt=d<0?'Department of Materials':'Earth Science and Engineering';
    f.sign('Imperial College London',x,G+1.909,LAND+.265,1.638,.347,0,'#e7e6df','#292824');
    f.sign(dpt,x,G+1.58,LAND+.266,1.638,.184,0,'#dedbd5','#33322f');
    if(!low)for(let i=0;i<6;i++){
      const y=G+1.334-.104*i;
      box('#e2e4e1',x,y,LAND+.252,1.638,.082,.028,'paint');
      for(const k of [-1,1]){
        box('#7d7970',x+k*.668,y,LAND+.271,.234,.038,.018,'paint');
        box('#777972',x+k*.666,y,LAND+.286,.096,.018,.023,'paint');
      }
      box('#84847d',x,y,LAND+.273,.527,.016,.018,'paint');
    }
    shade(x,G+.008,LAND+.365,2.232,.811,.632);
    wall(d*1.073,-11.024,.48,1.067,G-.281,G+2.332,stone);
    wall(d*.912,STAIR+.111,.147,.132,G-.164,G+5.213,'#8f7b66','steel');
    box('#998f79',d*.912,G+2.525,STAIR+.179,.157,4.965,.021,'steel');
  }
  for(const v of [a+.014,b-.014])box('#687570',0,G-.016,v,1.715,.032,.028,'steel');
  floor(-.97,.97,-11.526,BRIDGE,G,'#5a5a54','stone');
  surface(-.973,.973,-11.526,BRIDGE+.001,G,RSM);
  box(cream,0,G+2.272,STAIR-.096,1.919,.583,.185,'paint');
  box('#514d44',0,G+2.012,STAIR+.003,1.791,.033,.03,'steel');
  box('#e2d9cf',0,G+2.184,STAIR-.476,1.727,.175,.855,'paint');
  for(const d of [-1,1])box('#817667',d*.789,G+.01,-8.985,.022,.013,2.933,'steel');
  box('#485655',0,G+.003,(a+b)*.5,1.711,.008,.045,'steel');
  // Small station clock below the half landing.
  for(const [c,r,z]of [[steel,.217,STAIR+.012],['#f0ede5',.197,STAIR+.029]]){
    round(c,0,G+2.271,z,r,.024,'paint',{rx:RIGHT});
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    box('#5a5652',.164*Math.sin(a),G+2.271+.164*Math.cos(a),STAIR+.052,.007,.029,.009,'paint',{rz:-a});
  }
  beam(black,[0,G+2.27,STAIR+.055],[.06,G+2.328,STAIR+.055],.008);
  beam(black,[0,G+2.27,STAIR+.055],[-.132,G+2.32,STAIR+.055],.006);
  // Black roundel with crossed brass hammers over the landing.
  const cx=G+3.339,z=STAIR+.184;
  round('#282325',0,cx,z,.678,.074,'paint',{rx:RIGHT});
  for(const d of [-1,1]){
    beam(gold,[-.431*d,cx-.356,z+.054],[.371*d,cx+.312,z+.054],.022,'paint');
    box('#eac56e',.36*d,cx+.305,z+.055,.223,.084,.048,'paint',{rz:-.824*d});
  }
  for(const [ch,u,h]of [['R',-.398,-.041],['M',.396,-.041],['S',0,-.422]]){
    f.sign(ch,u,cx+h,z+.056,.127,.144,0,'#282325','#ecc375');
  }
  put(new THREE.SphereGeometry(.154,14,9),'#903132',{x:0,y:cx+.41,z:z+.059,sy:.597,sz:.096},'paint');
  box(gold,0,cx+.341,z+.095,.289,.033,.017,'paint');
  for(let j=-2;j<=2;j++)box(gold,j*.061,cx+.421,z+.095,.016,.141-.014*Math.abs(j),.025,'paint',{rz:-j*.161});
}

function reception(f){
  const {G,box,round,sign,shade,block}=f;
  // Dark timber end caps with a curved satin front, facing the link.
  const x=-3.184,z=-3.571;
  for(let j=0;j<17;j++){
    const theta=(j-8)*.053;
    const u=x+2.334*Math.cos(theta),v=z+2.334*Math.sin(theta);
    if(v> -2.36)continue;
    const front=x-1.017+(u-x)*.788;
    for(const [c,h,w,d] of [['#25242d',.067,.134,.442],['#9b9994',.599,1.002,.387],['#322e36',1.137,.106,.532]]) {
      box(c,front,G+h,v,d,w,.146,j%2?'paint':'gloss',{ry:-theta});
    }
    block(front,v,.475,.158,G-.19,G+1.177);
  }
  box('#292632',-3.058,G+.639,-2.614,1.953,1.278,.364,'gloss');
  box('#2f2d36',-2.924,G+.606,-4.571,1.676,1.211,.274,'gloss');
  block(-3.041,-3.626,1.807,2.173,G-.18,G+1.191);
  box('#787575',-2.936,G+.787,-3.536,1.387,.082,2.005,'stone');
  monitor(f,-2.926,G+.821,-3.726,-RIGHT);
  monitor(f,-2.946,G+.821,-3.117,-RIGHT);
  sign('Reception',-2.23,G+1.294,-4.648,.699,.168,PI,blue);
  shade(-2.62,G+.005,-3.578,2.867,3.403,.852);
  round('#b89a89',-3.391,G+1.392,-2.632,.083,.266,'paint');
  for(let k=0;k<7;k++){
    const a=k*2.398;
    f.beam('#668753',[-3.39,G+1.405,-2.635],[-3.389+.145*Math.cos(a),G+1.623+.078*Math.sin(k),-2.63+.149*Math.sin(a)],.013);
    round(k%2?'#ba5357':'#de9394',-3.39+.145*Math.cos(a),G+1.639+.078*Math.sin(k),-2.63+.149*Math.sin(a),.042,.101,'cloth');
  }
  // Built-in bench opposite reception.
  box('#c8bdb1',4.319,G+.291,-1.017,3.272,.582,.746,'stone');
  box('#453633',4.319,G+.433,-1.049,3.294,.155,.752,'cloth');
  box('#d9d1c4',4.319,G+1.168,-.592,3.352,1.306,.117,'paint');
  box('#83756a',4.319,G+1.878,-.669,3.455,.124,.318,'stone');
  block(4.319,-1.014,3.332,.758,G-.151,G+.56);
  shade(4.291,G+.007,-1.096,4.534,2.343,.741);
  bins(f,6.385,G,-1.442,2);
}

function corridor(f){
  const {G,B3,box,sign,wall,room,surface,block,ceiling,partition}=f;
  // Looking from Bessemer, the green corridor becomes a white passage
  // descending gently past the windows to the landing and open oak leaves.
  const width=1.417,level=-15.802,to=-27.047;
  room(-width,width,level,-11.51,G,'Mines · Link','#7a7b76','stone',2.573);
  const a=Math.atan2(B3-G,level-to),mid=(to+level)*.5;
  const slope=Math.hypot(B3-G,level-to);
  box('#8c928f',0,(G+B3)/2-.072/Math.cos(a),mid,width*2,.144,slope,'stone',{rx:a});
  surface(-width,width,to,level,(u,v)=>G+(B3-G)*(v-level)/(to-level),'Mines · Bessemer slope');
  block(0,mid,width*2,level-to,G-.291,G-.21);
  ceiling(-width,width,to,level,B3+2.586);
  for(const d of [-1,1]){
    wall(1.4*d,-19.287,.143,15.554,G-.081,B3+2.616,cream);
    box('#a7a9a6',1.305*d,(G+B3)/2+.057,mid,.068,.131,slope,'paint',{rx:a});
    box('#aaa9a5',1.316*d,G+.078,-13.656,.056,.156,4.217,'paint');
    // Recessed panels and borrowed light in the white link.
    for(let j=0;j<5;j++){
      const v=-13.459-2.757*j;
      const h=G+1.692;
      box('#e4e3df',1.272*d,h,v,.133,1.211,1.896,'paint');
      box('#b4c0c5',1.198*d,h,v,.026,.984,1.682,'gloss');
      box('#c9dcdb',1.176*d,h,v,.021,.984,1.683,'glass');
      box(cream,1.117*d,h-.526,v,.18,.079,1.921,'paint');
      box(cream,1.113*d,h,v-.356,.178,1.036,.061,'paint');
    }
    wall(d*.974,-11.506,.808,.189,G,G+2.622,cream);
    box('#ae8b67',d*.575,G+1.105,-11.477,.09,2.21,.26,'timber');
    block(d*.575,-11.477,.09,.26,G-.033,G+2.201);
    // Both leaves stand open against the jambs.
    box('#bb9369',d*.603,G+1.08,-11.052,.074,2.16,.783,'timber');
    box('#987452',d*.562,G+1.064,-11.072,.018,1.847,.665,'paint');
    box(steel,d*.542,G+1.074,-10.737,.047,.318,.038,'steel');
  }
  box('#b48e61',0,G+2.196,-11.469,1.311,.082,.251,'timber');
  wall(0,-11.555,1.196,.167,G+2.204,G+2.619,cream);
  // The centreline shifts 1.64 m where the corridor meets the Bessemer wing.
  room(-1.476,3.194,CROSSING,to,B3,'Bessemer · Link','#939492','stone',2.713);
  wall(-1.406,(CROSSING+to)/2,.139,to-CROSSING,B3,B3+2.767,cream);
  wall(3.128,(CROSSING+to)/2,.139,to-CROSSING,B3,B3+2.767,cream);
  wall(2.248,to,1.897,.116,B3,B3+2.767,cream);
  for(const d of [-1,1]){
    const u=d===1?3.031:-1.309;
    for(let j=0;j<6;j++){
      const v=-28.448-2.662*j;
      const colour=d===-1?pink:green;
      const paint=(j%3===1||j===5);
      box(paint?colour:cream,u,B3+1.314,v,.091,2.642,2.651,'paint');
      box('#444547',u-d*.044,B3+.078,v,.08,.156,2.644,'paint');
      if(paint)fixedDoor(f,u-d*.084,B3,v,-d*RIGHT,'',colour,1.132);
      else if(j===2)notices(f,u-d*.077,B3+1.381,v,-d*RIGHT,'Bioengineering',2.133,.953,d+5);
    }
  }
  for(const [x,z,a,w]of [[0,-27.373,PI,2.856],[BES,CROSSING,0,3.197]]){
    f.divider(x,z,B3,a,w,1.676,z===CROSSING?'Royal School of Mines':'Bessemer Building',green,2.7);
    sign(z===CROSSING?'↑   Dalby Court':'↑   Royal School of Mines',x,B3+2.416,z+(a===0?-.162:.162),2.094,.262,a+PI);
  }
  partition(2.321,-27.399,1.618,.132,B3,2.713,cream);
  partition(-.731,CROSSING,1.557,.154,B3,2.713,pink);
}

// Lifts on Bessemer 3 face the stairs. Turn left out of the cars on
// level 4 for meeting rooms 1 and 2.
const BANK=-50.528,POSITIONS=[-3.484,-.897];
function hall(f){
  const {B3,B4,box,sign,room,wall,partition,shade,block}=f;
  const first=-56.36,back=-43.25,low='#9c9b98',floorCol='#aaa7a2';
  room(.277,2.998,-58.085,first,B3,'Bessemer · Entrance','#52535a','carpet',2.593,false);
  // Narrow lining at the existing sliding outer leaves.
  for(const d of [-1,1]){
    wall(BES+d*1.314,-57.702,.118,2.735,B3,B3+2.673,'#6c5360');
    for(let j=0;j<3;j++){
      const z=-58.452+j*.838;
      box(j===1?'#395464':'#344952',BES+1.22*d,B3+1.195,z,.049,2.38,.816,'gloss');
      box('#89a8ad',BES+1.182*d,B3+1.174,z,.012,2.313,.803,'glass');
      box('#b5b6b1',BES+1.18*d,B3+1.194,z+.413,.052,2.39,.034,'steel');
    }
    box('#969999',BES+1.183*d,B3+1.443,-57.689,.064,.044,2.418,'steel');
    box('#94adb0',BES+d*1.037,B3+1.133,-59.009,.711,2.216,.018,'glass');
    if(d===1)box(glass,BES,B3+2.494,-59.019,2.953,.299,.025,'glass');
    wall(d<0? -2.356:5.098,first,d<0?5.359:4.14,.138,B3,B3+2.746,cream);
  }
  box('#6a535c',BES,B3+2.616,-58.567,2.691,.094,.994,'paint');
  room(-5.038,7.169,first,BANK-1.922,B3,BS,low,'stone',2.734);
  room(.485,7.169,BANK-1.922,BANK,B3,BS,low,'stone',2.734);
  room(-5.038,7.169,BANK,LOBBY,B3,BS,low,'stone',2.734);
  room(-5.038,3.514,LOBBY,back,B3,BS,low,'stone',2.734);
  // Lobby and L4 corridor share the same stairwell opening.
  room(-5.038,7.169,first,BANK-1.922,B4,'Bessemer · Level 4',floorCol,'stone',2.746);
  room(.485,7.169,BANK-1.922,BANK,B4,'Bessemer · Level 4',floorCol,'stone',2.746);
  room(-5.038,7.169,BANK,LOBBY,B4,'Bessemer · Level 4',floorCol,'stone',2.746);
  room(-5.038,3.514,LOBBY,back,B4,'Bessemer · Level 4',floorCol,'stone',2.746);
  f.ceiling(3.514,7.15,LOBBY,back,B4+2.746);
  // The ground-floor ceiling is interrupted by the stairwell.
  // Complete the walls along both open returns beside the upper slab.
  box('#c8c8bf',3.552,B3+3.09,-47.479,.102,.847,4.823,'paint');
  box('#dcdcd5',6.964,B3+3.09,-47.479,.124,.847,4.823,'paint');
  for(const [i,y] of [B3,B4].entries()){
    partition(7.11,(first+back)/2,.12,back-first,y,2.781,cream);
    partition(-2.273,BANK-1.895,5.511,.133,y,2.773,'#bb3656');
    partition(.431,BANK-.943,.173,1.854,y,2.78,cream);
    if(!i) {
      partition(-4.979,(first+back)*.5,.12,back-first,y,2.77,'#d35b43');
      partition(-2.474,back,5.012,.137,y,2.736,cream);
      partition(5.163,back,4.035,.134,y,2.74,cream);
      fixedDoor(f,-4.911,y,-48.553,RIGHT,'Bioengineering',pink,1.729);
      notices(f,-4.892,y+1.49,-45.581,RIGHT,'What’s on',2.273,1.061,7);
    }else{
      partition(1.067,first,12.236,.142,y,2.79,cream);
      partition(-4.973,-53.868,.12,4.935,y,2.77,cream);
      partition(-4.973,-45.365,.12,4.306,y,2.77,cream);
      partition(1.067,back,12.236,.134,y,2.77,cream);
      fixedDoor(f,1.278,y,back-.089,PI,'Level 4',green,1.628);
      f.directory(2.709,back-.106,y+1.524,PI,['Level 4','Meeting rooms 1 & 2','Lifts  →']);
    }
    // Coloured glass panels and dry-riser housings at the entrance lobby.
    for(let j=0;j<4;j++){
      box(i?'#ddd4c2':j===1?'#c1305d':'#b3526a',7.017,y+1.363,-55.481+1.424*j,.106,2.681,1.41,'gloss');
    }
    f.directory(6.932,-53.606,y+1.524,-RIGHT,['Bessemer',i?'4    Meeting rooms':'3    Royal School of Mines',
      '↑    Lifts','Dalby Court'],1.567);
    fixedDoor(f,6.946,y,-55.132,-RIGHT,'',green);
    if(i)fixedDoor(f,6.938,y,-51.235,-RIGHT,'',green);
    bins(f,-4.566,y,-46.389,3);
    notices(f,-2.061,y+1.538,BANK-1.981,PI,'Biomedical engineering',2.281,1.126,i+3);
    sign(i?'Level 4':'Royal School of Mines    ↑      ·      Lifts    ←',1.716,y+2.454,-51.864,i?1.273:2.44,.238,PI);
  }
  // Low black seats against the warm panel at the end of the lobby.
  for(let j=0;j<3;j++){
    const u=-3.4+j*.802;
    box('#342d31',u,B3+.312,-55.901,.798,.53,.748,'cloth');
    box('#251f22',u,B3+.749,-56.15,.798,.528,.249,'cloth');
    shade(u,B3+.004,-55.842,1.238,1.67,.61);
    block(u,-55.926,.795,.808,B3-.12,B3+.911);
  }
  f.divider(BES,-54.159,B3,PI,2.386,1.582,'Royal School of Mines',green,2.735);
  partition(-2.311,-54.159,5.511,.131,B3,2.74,cream);
  partition(4.961,-54.159,4.282,.131,B3,2.74,'#d3bcaf');
  sign('Dalby Court    ↑',BES,B3+2.437,-54.065,1.488,.266);
  room(-15.283,-5.038,-51.398,-47.498,B4,'Bessemer · Meeting rooms','#afada6','stone',2.737);
  partition(-15.24,-49.447,.131,3.928,B4,2.747,cream);
  for(const d of [-1,1]){
    const v=-49.448+d*1.889;
    const c=d===1?pink:green;
    partition(-10.117,v,10.304,.124,B4,2.768,c);
    for(let j=0;j<6;j++)box(j%2?c:d===1?'#c94966':'#aacc5f',-14.285+j*1.673,B4+1.388,v-d*.079,1.657,2.679,.093,'paint');
    for(let j=0;j<2;j++){
      const u=-8.416-3.474*j;
      fixedDoor(f,u,B4,v-d*.147,d<0?0:PI,'',d>0?'#c53a5e':'#91bf3d',1.025);
      if(d>0)sign('Meeting room '+(j+1),u+.954,B4+1.513,v-.182,.704,.239,PI,cream,blue);
    }
  }
  fixedDoor(f,-15.159,B4,-49.429,RIGHT,'',green,1.69);
  bessemerStair(f);
}

function bessemerStair(f){
  const {B3,B4,box,floor,surface,wall,beam,block}=f;
  const u0=3.514,u1=5.292,u2=7.051,middle=(B3+B4)*.5;
  const run=.307,t=LOBBY+run*10,end=-45.086;
  const name='Bessemer · Main stair';
  wall(u0,(LOBBY-43.32)/2,.118,-43.32-LOBBY,B3,B4+2.77,cream);
  wall((u0+u2)/2,end,u2-u0,.182,B3,B4+2.786,cream);
  wall(u2+.059,(LOBBY+end)/2,.118,end-LOBBY,B3+2.682,B4,cream);
  floor(u0,u2,t,end,middle,'#716861','stone');
  surface(u0,u2,t,end,middle,name);
  block((u0+u2)/2,(t+end)/2,u2-u0,end-t,B3-.24,middle-.384);
  for(const i of [0,1]){
    const [l,r]=i?[u1,u2]:[u0,u1];
    const start=i?B4:B3,d=i?-1:1;
    for(let j=0;j<10;j++){
      const y=start+d*(j+1-i)*.175,v=LOBBY+j*run;
      floor(l,r,v,v+run,y,'#494849','stone',.188);
      surface(l,r,v-.0001,v+run+.0001,y,name);
      box('#bcbebb',(l+r)*.5,y-.02,v+run*i,r-l,.04,.044,'steel');
      if(y>B3+.374)block((l+r)/2,v+run/2,r-l,run+.001,B3-.181,y-.365);
    }
    for(const x of [l+.056,r-.056]){
      beam(wood,[x,start+.941,LOBBY],[x,middle+.941,t],.038,'paint');
      for(let j=0;j<5;j++){
        const z=LOBBY+run*(j*2+.799),y=start+d*.175*(j*2+.799);
        box(steel,x,y+.447,z,.047,.991,.047,'steel');
        block(x,z,.053,.614,y-.157,y+.995);
      }
    }
  }
  block(u1,(LOBBY+t)/2,.092,t-LOBBY,B3-.173,B4+1.024);
  block(u1+(u2-u1)/2,LOBBY+.018,u2-u1,.038,B3-.14,B4-.365);
  box(cream,u1+(u2-u1)/2,B3+1.649,LOBBY+.142,u2-u1,3.282,.216,'paint');
  block((u0+u1)/2,LOBBY,u1-u0,.073,B4-.17,B4+1.04);
  box(wood,(u0+u1)/2,B4+1.01,LOBBY,u1-u0,.081,.082,'paint');
  for(let j=0;j<11;j++)box(steel,u0+.169*(j+.21),B4+.494,LOBBY,.023,1,.029,'steel');
  for(const h of [B3,B4])f.sign(h===B3?'3':'4',u1,h+1.474,end-.138,.586,.621,PI,green,cream);
  // The ascent begins behind the direction panel beside the car lobby.
  f.sign('4    ↑',u1+(u2-u1)/2,B3+1.367,LOBBY-.013,.677,.441,PI,green,cream);
}

function cars(f){
  const {B3,B4,frame,world,group,box,block,sign}=f;
  const lx=POSITIONS[0]-.678,rx=POSITIONS[1]+.678;
  // Complete the walls along both open returns beside the upper slab.
  box('#c8c8bf',3.552,B3+3.09,-47.479,.102,.847,4.823,'paint');
  box('#dcdcd5',6.964,B3+3.09,-47.479,.124,.847,4.823,'paint');
  for(const [i,y] of [B3,B4].entries()){
    for(const [a,b]of [[-5.038,lx],[POSITIONS[0]+.68,POSITIONS[1]-.68],[rx,.478]]){
      box('#eceae4',(a+b)/2,y+1.378,BANK,b-a,2.754,.135,'paint');
      block((a+b)/2,BANK,b-a,.135,y-.162,y+2.773);
      box('#444346',(a+b)/2,y+.069,BANK+.07,b-a,.138,.056,'paint');
    }
    for(const u of POSITIONS){
      box(cream,u,y+2.494,BANK,1.369,.473,.121,'paint');
      sign(i?'4':'3',u,y+2.448,BANK+.095,.263,.176,0,'#151d2c',cream);
    }
    const x=(lx+rx)*.5;
    box('#656665',x,y+1.132,BANK+.092,.133,.327,.052,'steel');
    for(const d of [-1,1])box(d>0?green:'#dedede',x,y+1.139+d*.064,BANK+.126,.054,.04,.032,'gloss');
    box('#2e2b2b',x,y+2.184,BANK+.173,1.13,.761,.124,'paint');
    sign('Bessemer Building',x,y+2.319,BANK+.253,1.011,.289,0,blue);
    sign(i?'4    Meeting rooms':'3    Dalby Court',x,y+2.024,BANK+.253,1.011,.288,0,cream,blue);
    f.shade(x,y+.006,BANK+.37,5.899,1.352,.413);
  }
  const lf=hallKit(world,openingFrame(frame.x,frame.z,frame.a-RIGHT,[]),
    {label:BS,profile:'bessemer-lift',lobby:B3,Y:B4-.224,lighting:'ao=.94;light=warm*(.697+.143*pool);'});
  world.bessemerPassengerLift=liftBank(lf,BANK,POSITIONS.map(u=>-u),'Bessemer','Meeting rooms','Dalby Court','#aaaba8',['3','4']);
  lf.finish();
  group.add(lf.group);
}

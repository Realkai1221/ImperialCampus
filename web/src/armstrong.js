// Imperial College Road to the turn behind Flowers. The axes are shared
// with chemistry.js. u increases eastwards and v down Armstrong Road.
import * as THREE from 'three';
import {buildFrankland} from './frankland.js';
import {SURF} from './geom.js';
import {openingFrame,cutRooms} from './openings.js';
import {hallKit,surfaces} from './rooms.js';
import {fixedDoor,notices,RIGHT} from './huxleyFit.js';
import {streetKit} from './streetKit.js';

const NAME='Flowers Building',front=-107.97,door=23.945,westEnd=-88.95;
const level=-1.024,upper=2.818,ceiling=6.37,stair=-101.74,count=22,going=.3,end=stair+going*count;
const corridor=openingFrame(0,58.5,.117,[
  [-109.41,21.541,-89.124,26.358,level-.23,6.54],
  [-89.37,21.552,-81.842,26.298,level-.23,2.453],
]);
const {at,local}=corridor;
const pale='#d5d5cb',metal='#bdc0bd',grey='#838686',dark='#343a3f',blue='#234877';
const pits=[29.785,33.697],tree=-112.648;

export function prepareArmstrong(data) {
  const blocks=data.buildings.filter(b=>!b.m && data.facades?.[b.fs]?.name===NAME);
  if(blocks.length!==2 || data.armstrong)return;
  const [wing,tower]=blocks.sort((a,b)=>a.h-b.h);
  const c=data.colliders.find(c=>c.p.length===tower.r[0].length && c.p.every((p,i)=>p===tower.r[0][i]));
  if(!c)return;
  // A two-storey scan tier and the labs originally shared the same walls.
  // End the tall building at the scan break, above the back of the foyer.
  const p=tower.r[0];
  const split=at(westEnd,36.747);
  tower.r[0]=[...p.slice(2,14),...split];
  wing.r[0]=[...p.slice(0,4),...split,...at(front,36.914),...at(front,21.48),...p.slice(-2)];
  wing.h=8.61;
  wing.walkwayShell=[{...wing,fs:null,w:0,c:'#a6a6a0'}];
  c.p=tower.r[0].slice();
  data.colliders.push({p:wing.r[0].slice(),h:wing.h,b:wing.b});
  const marker=data.entrances.find(e=>e.n===NAME);
  [marker.x,marker.z]=at(front,door);
  marker.a=corridor.a-RIGHT;
  const beacon=data.dash.find(e=>e.n===NAME);
  [beacon.x,beacon.z]=at(-111.641,door);
  const label=data.labels.find(e=>e.n===NAME);
  [label.x,label.z]=at(-80.798,29.274);
  for(const v of pits)data.trees.push(...at(tree,v),6.024,1.752);
  const t=data.furniture;
  for(let i=t.length-4;i>=0;i-=4)if(data.furnitureKinds[t[i]]==='bikerack'){
    const [u,v]=local(t[i+1],t[i+2]);
    if(u> -114 && u< -108 && v>27 && v<36)t.splice(i,4);
  }
  // Replace the opaque closing wall at the bend with the fenced cycle pen.
  const fence=data.barriers.findIndex(r=>Math.hypot(...local(...r.p).map((x,i)=>x+[120.42,-35.99][i]))<.12);
  if(fence!==-1) [data.armstrong]=data.barriers.splice(fence,1);
  for(let i=data.trees.length-4;i>=0;i-=4){
    const [u,v]=local(data.trees[i],data.trees[i+1]);
    if(u>68 && u<103 && v>57 && v<59.6)data.trees.splice(i,4);
  }
  cutRooms(data,corridor);
}

function lobby(f) {
  const {room,box,shade,round,wall,partition,sign,screen,directory}=f;
  const y=level,h=ceiling-y;
  room(front-.022,-89.224,21.62,26.268,y,NAME,'#cbc9c8','stone',h,false);
  room(-89.224,-81.854,21.62,26.268,y,NAME,'#babbb9','stone',3.286);
  partition(-94.835,21.647,26.357,.16,y,h,'#f1b638','#85837f');
  partition(-94.835,26.223,26.357,.16,y,h,'#f6f5eb');
  partition(-89.161,door,.173,4.653,2.228,4.165,'#aa4630');
  partition(-81.907,door,.195,4.719,y,3.338,'#4092c6');
  box('#ab6144',-98.631,ceiling-.039,door,18.68,.082,4.544,'paint');
  for(let i=0;i<10;i++){
    const u=-106.972+i*1.873;
    box('#8a402e',u,ceiling-.103,door,.171,.204,4.547,'paint');
    if(i%2===0)continue;
    for(const v of [22.736,25.589]){
      round(dark,u,ceiling-.518,v,.013,.886,'steel');
      round('#7a7c75',u,ceiling-1.034,v,.27,.21,'steel');
      round('#fff4ed',u,ceiling-1.152,v,.22,.032,'lamp');
    }
  }

  screen({u:front,v:door,y,a:-RIGHT,width:4.42,w:2.52,h:2.334,high:h-.041,title:NAME,frame:metal,swing:true,bothWays:true,
    discs:['#177cb4','#a3c254','#60ab67']});
  for(const v of [22.603,23.916,25.265]){
    box(metal,front,y+(2.337+h)*.5,v,.154,h-2.337,.061,'steel');
  }
  box('#aaa9a1',front,y+4.516,door,.161,.052,4.426,'steel');
  box('#232b36',front-.086,y+1.464,25.673,.036,1.325,.776,'steel');
  box('#edece4',front-.112,y+1.463,25.673,.031,1.263,.733,'paint');
  sign('Imperial College',front-.153,y+1.902,25.672,.667,.117,-RIGHT,'#edece4',blue);
  sign('Flowers Building',front-.153,y+1.615,25.672,.629,.101,-RIGHT,'#edece4',dark);
  sign('South Kensington',front-.153,y+1.216,25.672,.621,.117,-RIGHT,dark,pale);
  box('#444744',-106.807,y+.0046,door,2.049,.0092,2.862,'carpet');
  box('#5a5f65',front,y+.011,door,.135,.021,2.613,'steel');
  shade(front+.13,y+.019,door,.655,4.211,.38);
  directory(-106.075,21.801,y+1.481,0,['Flowers Building','Ground floor','Lifts   →','First floor   ↗'],1.72);
  notices(f,-103.847,y+1.42,26.135,Math.PI,'Life Sciences',2.346,1.277);
  for(let j=0;j<4;j++){
    const u=-103.912+j*3.453;
    box('#d7d6c8',u,y+4.233,26.08,.836,5.247,.147,'paint');
    box('#eeede4',u,y+1.368,26.043,.823,2.764,.208,'paint');
    shade(u,y+.012,26.082,1.537,.463,.53);
  }
  for(const [u,v,ang] of [[-91.21,26.142,Math.PI],[-92.744,21.73,0],[-84,26.14,Math.PI],[-86.04,21.749,0]]){
    fixedDoor(f,u,y,v,ang,'','#dfdfd9');
  }
  // A glazed cross screen under the bridge frames the metal lift doors.
  screen({u:-89.16,v:door,y,a:-RIGHT,width:4.451,w:1.762,h:2.156,high:3.235,title:'Flowers · lift lobby',
    frame:'#9e312e',swing:true,bothWays:true});
  box('#959796',-82.053,y+1.168,door,.182,2.336,1.573,'steel');
  box('#3b484d',-82.153,y+1.097,door,.055,2.194,1.332,'paint');
  for(const side of [-1,1])box('#ccc9bd',-82.182,y+1.09,door+side*.319,.024,2.182,.629,'steel');
  sign('G',-82.193,y+2.255,door,.268,.137,-RIGHT,dark,'#fb9451');
  box('#a69d8f',-82.048,y+1.142,25.032,.07,.411,.157,'steel');
  round(pale,-82.096,y+1.188,25.032,.044,.031,'steel',{rz:RIGHT});
  directory(-82.077,25.033,y+1.698,-RIGHT,['Main lift','Ground floor'],.634);
  sign('Flowers',-82.039,y+1.493,22.669,.704,.204,-RIGHT,'#e5e5de',dark);
  for(const v of [21.844,26.003])box('#737375',-85.567,y+.958,v,6.955,.152,.079,'paint');
}

// A straight stair against the yellow wall with laminated guards on
// the open side. End the explorable part at the first closed doors.
function stairHall(f){
  const {floor,box,block,beam,surface,sign,shade}=f;
  const n=21.724,b=23.554,rise=(upper-level)/count;
  const height=u=>level+(u-stair)*rise/going;
  for(let i=0;i<count;i++){
    const x=stair+i*going,y=level+(i+1)*rise;
    floor(x,x+going,n,b,y,'#babcc0','stone',y-level+.055);
    box('#848889',x+.046,y+.002,(n+b)/2,.061,.005,b-n-.016,'steel');
    box('#83878b',x-.006,y-.023,(n+b)/2,.016,.041,b-n-.014,'steel');
    if(!f.low)shade(x-.031,y-rise+.006,(n+b)/2,.286,b-n,.49);
  }
  // The guard and its solid base run all the way down to the ground
  // floor. The space under the bridge beyond this is open.
  block((stair+end)/2,b+.013,end-stair,.122,level-.19,upper+1.034);
  block(end-.025,(b+n)/2,.137,b-n,level-.22,upper-.42);
  surface(stair,end,n,b,(u)=>level+rise*Math.min(count,1+Math.floor((u-stair)/going)),NAME+' · stairs');
  const angle=Math.atan2(rise,going);
  const rail=[[stair-.32,level+.942],[stair,level+.942],[end,upper+.942],[end+.337,upper+.942]];
  for(const v of [n+.103,b-.018]){
    for(let i=1;i<rail.length;i++)beam(metal,[...rail[i-1],v],[...rail[i],v],.033);
    for(let i=0;i<=count;i+=2){
      const u=stair+i*going;
      if(v<n+.4)beam(metal,[u,height(u)+.922,v],[u,height(u)+.844,n-.043],.02);
      else beam(metal,[u,height(u)+.975,v+.029],[u,height(u)-.094,v+.029],.013);
    }
  }
  const run=Math.hypot(end-stair,upper-level),mid=(upper+level)*.5;
  box('#e6e4db',(stair+end)/2,mid-.126,b+.002,run+.062,.674,.117,'paint',{rz:angle});
  box(metal,(stair+end)/2,mid+.191,b-.012,run,.059,.13,'steel',{rz:angle});
  box('#bcd4d1',(stair+end)/2,mid+.542,b-.012,run,.921,.024,'glass',{rz:angle});
  const x=-89.231,z=26.123,width=x-end;
  floor(end,x,n,z,upper,'#d5d2cc','stone',.32);
  block((end+x)/2,(n+z)/2,width,z-n,upper-.297,upper-.182);
  surface(end,x,n,z,upper,NAME+' · first floor');
  box('#e5e5db',end,upper-.186,(z+n)/2,.098,.366,z-n,'paint');
  for(let i=0;i<2;i++){
    const v=b+1.025*i+.487;
    box('#aecace',end,upper+.538,v,.022,1.023,.979,'glass');
  }
  for(const v of [b,b+1.022,b+2.043,z]){
    beam(metal,[end,upper,v],[end,upper+1.134,v],.022);
  }
  box('#aecace',end,upper+.537,z-.25,.02,1.022,.482,'glass');
  beam(metal,[end,upper+1.102,b],[end,upper+1.102,z],.034);
  block(end,(b+z)/2,.105,z-b,upper-.09,upper+1.16);
  for(const side of [-1,1])fixedDoor(f,-89.249,upper,door+.587*side,-RIGHT,'','#dfd9cd',1.074);
  sign('1   /   Flowers Building',-89.422,upper+2.566,door,2.182,.293,-RIGHT);
  sign('Exit   ↘',-95.344,upper-.207,24.699,1.172,.197,-RIGHT,'#24715b');
  for(const u of [-94.121,-91.038])f.lamp(u,upper-.325,24.922,.147);
}

function westWing(f){
  const {box,pane,sign,stone,block,beam,mirror}=f;
  const length=15.706;
  // Projecting concrete portal. The narrow north fin starts one bay
  // before the ground floor window wall.
  box('#aca79c',-108.68,2.631,21.49,1.812,8.43,.32,stone);
  block(-108.68,21.49,1.812,.32,-1.65,6.98);
  box('#b6b2a9',-108.591,6.674,29.144,1.998,.419,length,stone);
  box('#d7d2c7',-109.596,6.903,29.144,.102,.078,length,stone);
  box('#e8e2d6',-108.719,6.441,29.144,1.559,.054,length-.124);
  for(let i=0;i<19;i++)box('#9a968a',-108.719,6.41,21.694+i*.831,1.581,.012,.021);
  for(const v of [26.235,30.596,34.677,36.706]){
    box('#a6a499',-108.015,2.637,v,.442,7.791,.277,stone);
    box('#8d897f',-108.239,2.737,v,.012,.037,.281,stone);
  }
  box('#9c9d98',-108.026,2.5,31.538,.201,1.068,10.26);
  box('#696b66',-108.145,1.899,31.523,.115,.143,10.41);
  box('#cfcfcd',-108.123,2.483,31.483,.092,.953,10.328);
  box('#b2b0a9',-108.066,-1.134,31.482,.261,.633,10.242,stone);
  for(const [start,stop,num] of [[26.33,30.466,4],[30.722,34.599,4],[34.818,36.561,2]]){
    const s=(stop-start)/num;
    for(let i=0;i<num;i++){
      const v=start+(i+.5)*s;
      pane(-108.037,.451,v,.031,2.614,s-.047,0,'#4a6380',false);
      pane(-108.037,4.732,v,.027,3.33,s-.044,0,i===1?'#506061':'#526771',i%2===0);
      box(grey,-108.092,2.775,v-s/2,.164,7.169,.049);
      if(!f.low){
        for(let y=-.79;y<1.79;y+=.093){
          box('#778899',-108.073,y,v,.038,.024,s-.084);
        }
      }
    }
  }
  for(const y of [-.797,1.818,3.093,3.173,6.289])box(metal,-108.172,y,31.5,.116,.079,10.476);
  for(let j=0;j<3;j++)box('#8e908d',-108.186,2.511,28.448+j*3.134,.019,.913,.02);
  box('#aaa8a0',-108.209,.541,36.073,.232,3.143,1.369,stone);
  sign('Flowers Building',-108.36,1.192,36.08,1.178,.168,-RIGHT,'#e5e1db',dark);
  for(const v of [21.674,26.284]){
    beam(grey,[-108.254,2.153,v],[-108.529,2.196,v],.039);
    box('#bbbcb3',-108.633,2.148,v,.314,.115,.12,f.metal,0,{rz:.37});
  }
  // Five tiers of white-framed glass above the low roof.
  for(let j=0;j<5;j++){
    const y=6.979+j*3.634;
    box('#e0dfd8',-89.041,y+.462,26.694,.271,.924,20.13);
    for(let k=0;k<13;k++){
      const v=16.733+(k+.5)*1.531;
      pane(-89.036,y+2.293,v,.048,2.712,1.491,0,(j+k)%3===2?'#586c70':'#597688');
      box('#e4e4df',-89.124,y+2.274,v-.758,.193,2.7,.072);
    }
    for(const dy of [.912,2.791])box('#d8dad4',-89.143,y+dy,26.677,.167,.067,20.122);
  }
  box('#ecede6',-89.088,25.217,26.685,.321,.282,20.267);
  return mirror(-108.042,21.66,-108.042,36.816,-.871,6.446);
}

// A shallow grid of square paviours rises flush to the silver sill.
// Behind the tree pits the racks follow the crossfall of the same slab.
const start=-114.729,side=-1.319,gradient=(level-side)/(front-start);
const slope=x=>side+gradient*(x-start);
function forecourt(f,places) {
  const {box,stone,grade,rect,stripe,shade,block}=f;
  const rake=Math.atan(gradient);
  const x=(start+front)/2,w=(front-start)/Math.cos(rake),finish=36.864;
  const band=(u,v,d,col,width=.013,h=.005,depth=.001)=>
    box(col,u,slope(u)+depth-h*.5,v,width,h,d,stone,0,{rz:rake});
  band(x,(21.492+finish)*.5,finish-21.492,'#bdbbb2',w,.37,0);
  places.surface(start,front,21.492,finish,u=>slope(u));
  const d=(finish-21.492)/49;
  for(let i=1;i<49;i++)band(x,21.492+i*d,.012,'#87877c',w,.012,.003);
  for(let i=0;i<=22;i++)band(front-i*(front-start)/22,(21.492+finish)*.5,finish-21.492,'#86847d',.012,.011,.003);
  band(start+.112,29.171,15.32,'#aaa796',.224,.248,.015);
  const centre=31.683;
  band(tree,centre,7.06,'#93816b',2.022,.037,.022);
  for(const v of pits){
    block(tree,v,.27,.27,side,4.29);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI*.25;
      const u=tree+.326*Math.cos(angle);
      box('#574733',u,slope(u)+.031,v+.326*Math.sin(angle),.606,.026,.027,stone,-angle);
    }
  }
  for(const u of [tree-1,tree+1])band(u,centre,7.106,'#ac9c86',.056,.059,.037);
  for(const v of [28.149,35.214])band(tree,v,2*.032,'#ae9b7f',2.071,.06,.036);
  for(const v of [20.247,37.854])f.drain(-114.716,v);
  rect(-114.746,18.36,-107.301,21.515,'#666562');
  stripe(-119.326,19.725,-109.1,19.725,.043,'#a7a39b');
  // Contact shadows are sampled at the local crossfall.
  for(let i=0;i<8;i++){
    const v=27.542+i*1.012;
    shade(-109.979,v,2.485,1.254,.444,slope(-109.98)-grade(-109.98,v)+.036);
    cycleBay(f,-109.964,v,slope(-109.964)+.016,i!==1,i);
  }
  for(let i=0;i<3;i++)cycleBay(f,-111.332,10.487+i*1.31,grade(-111.33,10.487+i*1.31)+.126,i!==1,i+4);
}

function cycleBay(f,x,z,y,parked,index){
  const {box,beam,block,piece,low}=f;
  const c='#747978';
  for(const i of [-1,1]){
    const u=x+i*.42;
    beam(c,[u,y-.117,z],[u,y+.709,z],.029);
    beam(c,[u,y+.709,z],[u-i*.099,y+.803,z],.029);
  }
  beam(c,[x-.324,y+.802,z],[x+.324,y+.802,z],.029);
  block(x,z,parked?1.69:.894,parked?.362:.072,y-.113,y+1.004);
  if(!parked)return;
  const frame=['#823b35','#325f6c','#414443','#9b9b94','#353637','#394f70'][index%6];
  const dark='#252728',v=z+(index%2?.167:-.167);
  const r=.319+(index%3)*.007,dir=index%2?1:-1;
  const tyre=new THREE.TorusGeometry(r,.024,4,low?12:19);
  const hoop=new THREE.TorusGeometry(r-.023,.012,3,18);
  const pos=(u,h,d=0)=>[x+dir*u,y+h+gradient*dir*u,v+d+(.92-h)*.084];
  const back=pos(-.545,r+.02),front=pos(.545,r+.02);
  for(const w of [back,front]){
    piece(tyre,dark,...w,1,1,1,f.metal,0,{rx:-.083});
    if(low)continue;
    piece(hoop,metal,...w,1,1,1,f.metal,0,{rx:-.083});
    for(let j=0;j<5;j++)box('#868887',...w,r*1.9,.006,.006,f.metal,0,{rx:-.083,rz:j*Math.PI/5});
  }
  const seat=pos(-.137,.788),fork=pos(.349,.846),crank=pos(.016,.304),handle=pos(.396,1.022);
  for(const [a,b] of [[back,seat],[back,crank],[crank,seat],[seat,fork],[crank,fork],[fork,front],[fork,handle],[seat,pos(-.191,.967)]])
    beam(frame,a,b,.022);
  box('#252928',...pos(-.208,.966),.247,.072,.135);
  box(dark,...handle,.053,.045,.489);
  box(grey,...crank,.082,.086,.181);
  if(!low){
    for(const i of [-1,1]){
      const pedal=pos(i*.137,.304-i*.042,i*.107);
      beam(metal,crank,pedal,.014);
      box(dark,...pedal,.08,.039,.119);
    }
  }
  tyre.dispose();hoop.dispose();
}

function descent(f,places) {
  const {box,block,beam,grade,rect,kerb,stone,brick,sign}=f;
  const y=(u,v)=>grade(u,v)+.144;
  rect(-119.958,-6.14,-114.995,38.112,'#666465');
  rect(-115.208,-5.185,-112.825,18.994,'#85837c',SURF.stone,.143);
  places.surface(-115.2,-112.825,-5.185,18.994,y);
  for(const u of [-115.12,-112.899,-120.033]){
    const from=-4.987,to=u< -119?14.71:18.927;
    const n=Math.ceil((to-from)/1.783);
    const clr=u< -119?'#616465':'#949894';
    kerb(u,from,u,to,.163,.208);
    block(u,(from+to)/2,.117,to-from,-1.69,1.16);
    for(let i=0;i<=n;i++){
      const v=from+(to-from)*i/n,next=v+(to-from)/n;
      beam(clr,[u,y(u,v)+.001,v],[u,y(u,v)+.996,v],.029);
      if(i===n)break;
      for(const h of [.198,.593,.983])beam(clr,[u,y(u,v)+h,v],[u,y(u,next)+h,next],.024);
    }
  }
  // The darker lift and service return on Wolfson projects into the lane.
  for(const [u,v,w] of [[-112.449,1.018,5.566],[-107.59,6.521,10.303]]){
    const n=Math.round(w/1.053);
    box('#817d75',u,12.076,v+w*.5,.238,27.561,w,stone);
    for(let j=0;j<=n;j++){
      box('#605f59',u-.122,12.068,v+w*j/n,.021,27.492,.032);
    }
    for(let k=0;k<=6;k++){
      const top=2.876+k*3.803;
      box('#5f5f57',u-.129,top,v+w*.5,.028,.068,w);
      if(k===6)continue;
      const x=u< -110?1:6;
      for(let j=0;j<x;j++){
        const z=v+w-(j+.5)*w/n-.045;
        f.pane(u-.153,top+1.914,z,.044,3.71,w/n-.08,0,'#455e62');
        for(let t=0;t<4;t++)box(dark,u-.197,top+.076+t*.928,z,.061,.059,w/n);
        box(dark,u-.191,top+1.819,z-w/n*.5,.068,3.702,.062);
      }
    }
    for(let j=0;j<2;j++){
      const v0=v+1.527+j*2.578,a=grade(u,v0)+.068;
      box('#45423e',u-.149,a+1.412,v0,.072,2.82,1.922);
      box(j?'#3d4445':'#777670',u-.199,a+1.225,v0,.043,2.438,1.818);
      if(!j)for(let i=0;i<25;i++)box('#55534c',u-.227,a+.065+i*.096,v0,.021,.029,1.806);
      if(j){
        box(dark,u-.237,a+1.135,v0,.025,2.296,.022);
        box(metal,u-.261,a+1.122,v0-.097,.038,.357,.021);
      }
      box('#4b4c47',u-.481,a+2.932,v0,.92,.128,.136);
    }
  }
  for(let i=0;i<4;i++){
    const v=13.281+i*.636;
    beam(metal,[-107.882,-1.389,v],[-107.882,.966,v],.082);
    beam(metal,[-107.882,.966,v],[-107.815,1.208,v+.319],.082);
    box('#53524c',-107.961,.306,v,.248,.168,.188);
  }
  // Short south and north returns, visible from the two ends of the ramp.
  for(const [v,side] of [[.858,-1],[6.714,1]]) {
    box('#8f8e86',-110.027,12.157,v,5.139,27.688,.185,stone);
    for(let i=0;i<6;i++){
      const y=2.9+3.808*i;
      box('#706f68',-110.018,y,v+side*.103,5.121,.08,.06);
      f.pane(-109.64,y+1.876,v+side*.113,2.285,3.57,.04);
      for(const k of [-1,0,1])box(dark,-109.64+k*1.129,y+1.876,v+side*.193,.058,3.646,.151);
      for(let j=0;j<4;j++)box(dark,-109.64,y+.123+j*.902,v+side*.151,2.317,.058,.096);
    }
    const ground=grade(-109.421,v)+.123;
    box('#aaa99f',-109.467,ground+1.33,v+side*.129,4,2.66,.11,stone);
    box('#3d4145',-109.47,ground+1.161,v+side*.208,1.86,2.322,.05);
    for(const dx of [-.41,.41])box('#545552',-109.47+dx,ground+1.114,v+side*.242,.799,2.228,.042);
    box('#baac8c',-109.471,ground+2.619,v+side*.287,.576,.201,.187);
  }
  // Ribbed, low white infill between the two buildings.
  box('#c6c6c0',-107.396,2.112,19.154,.39,7.378,4.835);
  for(let k=0;k<50;k++){
    box('#a6a7a3',-107.61,-1.293+k*.141,19.154,.043,.037,4.776);
  }
  box('#585b5b',-107.651,-.192,20.003,.053,2.447,2.143);
  for(const v of [19.481,20.534])box('#bfc1be',-107.684,-.217,v,.044,2.354,1.026);
  box('#9e4d48',-107.671,-.664,18.085,.096,.402,.699);
  box('#bdc1c4',-107.746,-.666,18.094,.072,.219,.393);

  // The garden wall steps up before the two banks of blue cycle lockers.
  box('#944e3a',-120.223,.142,19.44,.362,3.718,9.23,brick);
  box('#947958',-120.252,.147,30.079,.6,3.879,12.145,brick);
  box('#d7c3aa',-120.264,2.035,25.894,.597,.143,21.332,stone);
  block(-120.233,25.688,.499,21.295,-1.69,2.154);
  box('#765344',-120.405,-.277,6.506,.396,2.63,16.98,brick);
  block(-120.405,6.506,.412,16.98,-1.943,1.087);
  for(let j=0;j<12;j++)f.bush(-120.817,-1.029+j*1.373,.98+.081*Math.sin(j),.916,
    ['#40592d','#4c5b32','#364e2e'][j%3]);
  for(let k=0;k<2;k++){
    const z=16.3+k*4.094,u=-119.393;
    for(let i=0;i<5;i++){
      const v=z+i*.74,y=grade(u,v)+.063;
      box(metal,u,y+.991,v,1.139,1.944,.736);
      box('#19386a',u+.581,y+.993,v,.063,1.869,.689);
      box('#202d38',u+.639,y+.773,v-.265,.067,.173,.079);
      box('#e0dfd5',u+.631,y+.97,v-.123,.073,.091,.203);
      box('#b4c9d1',u+.639,y+1.559,v,.037,.028,.199);
    }
    block(u,z+1.486,1.178,3.763,-1.446,1.293);
  }
  sign('No parking',-119.942,1.343,22.036,.811,.369,RIGHT,'#e3e1de','#852e2c');
}

export function buildArmstrong(world,data) {
  if(!data.armstrong)return new THREE.Group();
  const f=streetKit(world,corridor,'Armstrong Road');
  const paving=surfaces(world,corridor,null);
  const frontGlass=westWing(f);
  forecourt(f,paving);
  descent(f,paving);
  paving.install();
  const hall=hallKit(world,corridor,{
    label:NAME,views:world.quality==='high'?[frontGlass]:null,profile:'flowers',lobby:level,Y:upper-.224,glassSoffit:'vCase.x< -89.24?6.28:2.24',
    lighting:`
      float day=(1.-smoothstep(-108.,-94.,u))*(1.-lum);
      float height=q.y+1.024;
      float stairLevel=clamp((u+101.74)/6.6,0.,1.)*3.842;
      if(v<23.59 || (u> -95.14 && u< -89.22 && q.y>2.76))height-=stairLevel;
      float margin=min(26.17-v,v-21.73);
      float gallery=smoothstep(-95.9,-94.5,u)*(1.-smoothstep(-89.9,-88.81,u))*(1.-smoothstep(2.6,2.82,q.y));
      light=warm*(.416+.223*pool+.116*max(0.,n.y)-.138*gallery)+day*vec3(.234,.327,.437);
      ao=.657+.343*smoothstep(.016,.846,abs(n.y)<.54?height:margin);
      if(n.y>.9 && vKind<.45){
        float doorWidth=abs(v-(u+107.97)*eye.z/max(.073,eye.x)-23.95);
        spec+=vec3(.061,.082,.108)*day*(1.-smoothstep(1.78,2.391,doorWidth))*smoothstep(.22,.77,eye.x);
        diffuseColor.rgb*=.959+.32*vein;
      }`
  });
  lobby(hall);
  stairHall(hall);
  const group=new THREE.Group();
  group.add(f.finish(),hall.install(),buildFrankland(world,corridor,data));
  return group;
}

// +u points west along Prince Consort Road. The side approach passes the
// south wall of the small building in the service court on the east.
import * as THREE from 'three';
import {openingFrame,cutRooms} from './openings.js';
import {hallKit} from './rooms.js';
import {RIGHT,bins,notices,fixedDoor,localWall} from './huxleyFit.js';
import {revolvingDoor} from './huxleyFront.js';
import {liftBank} from './huxleyReception.js';

const PI=Math.PI,LAB='Blackett Laboratory',sides=[-1,1];
const porch=1.776,low=1.196,high=4.294,roof=7.183,lo=3.994;
const stair=-12.825,back=-17.871,left=-6.038,right=-1.35,centre=(left+right)*.5;
const rampAxis=-24.442, west=2.976;
const steps=-8.228,foyer=-9.448,wallEnd=-23.287;
const nickel='#a5a9a7',dark='#2c3131',brass='#86725c',paper='#f4f0e9',wood='#a37256',slate='#505154';
const name2='Blackett · Level 2',name3='Blackett · Level 3',lifts='Blackett · Lifts';
const building=openingFrame(-159.05,-140,Math.atan2(-8,-61.9),[
  [-8.066,-9.558,8.066,.541,1.062,7.881],
  [-6.155,-17.971,6.948,-9.428,1.062,7.291],
  [-3.318,-23.394,3.05,-17.777,1.062,7.292],
  [-11.183,-25.71,3.068,-23.21,1.064,4.127],
  [-1.384,-50.23,1.446,-23.216,4.124,7.292],
  [-6.853,-50.516,1.457,-47.512,4.124,7.292],
  [-6.874,-64.158,-4.23,-49.89,4.124,7.292],
]);
export function prepareBlackett(data){
  if(data.blackett||!data.entrances?.some(e=>e.n===LAB))return;
  // The north wall of Huxley is rebuilt storey by storey in huxleyLink.
  // Keep its source outlines available until then.
  const records=data.buildings.filter(b=>data.facades[b.fs]?.name==='Huxley Building');
  cutRooms(data,building,c=>records.some(({r})=>r[0][0]===c.p[0]&&r[0][1]===c.p[1]));
  const e=data.entrances.find(e=>e.n===LAB);
  [e.x,e.z]=building.at(5.492,.305);
  e.a=building.a;
  data.blackett=true;
}

function entrance(f) {
  const {world,box,block,sign,round,beam,shade,floor,wall,ceiling,surface,screen}=f;
  const y=porch,d=2.702,v=-1.859,door=5.492,silver='#c7bda8';
  const fin=(Math.hypot(61.9,8)*5/19-.42)/23;
  const a=1.5*fin,b=10.5*fin;
  floor(a-.11,b+.136,.131,1.216,y,'#b0a997','stone',.334);
  surface(a-.105,b+.112,.131,1.216,y,LAB);
  box('#d0c7b9',(a+b)/2,y-.026,1.213,b-a+.225,.057,.038,'stone');
  for(const k of [-1,1])box('#484844',(a+b)/2,y+.003,1.124+k*.021,b-a+.13,.007,.024);
  for(let j=0;j<23;j++){
    const u=(j-11)*fin;
    const sill=j>12&&j<22?4.401:1.573,head=7.823;
    const frost=j<12;
    box(frost?'#a0b1a7':'#739497',u,(sill+head)/2,.117,fin,head-sill,.027,'glass');
    if(frost){
      box(j%3?'#869e95':'#92a79d',u,4.723,.079,fin,6.194,.036,'gloss');
      if(!f.low)for(let k=-3;k<=3;k++)box('#a4b0a4',u+.081*k,4.706,.109,.009,6.208,.013,'steel');
    }
    if(j<13||j>=22)box(brass,u,1.698,.185,fin,.185,.127,'steel');
    if(j>=12)box(silver,u,4.398,.141,fin,.094,.145,'steel');
  }
  // The hinges are on the outer line. The axis of the rotating door
  // is offset to the left and behind the front screen.
  screen({u:door,v:.296,y,width:2.95,w:1.98,h:2.238,high:2.652,frame:brass,swing:true,bothWays:true,title:LAB+' · push doors'});
  const pane=(u,v,w)=>{
    box('#6b8585',u,y+1.295,v,w,2.59,.02,'glass');
    block(u,v,w,.149,y-.34,y+2.637);
    for(const h of [.082,1.002,2.55])box(brass,u,y+h,v,w,.067,.113,'steel');
    for(const k of [-1,1])box(silver,u+w*.48*k,y+1.28,v,.055,2.561,.084,'steel');
  };
  pane((b+6.967)/2,.241,b-6.967);
  screen({u:d,v:.257,y,width:2.636,w:1.98,h:2.238,high:2.652,frame:brass,swing:true,bothWays:true,title:LAB+' · drum approach'});
  pane((a+1.384)/2,.257,1.384-a);
  box('#515253',4.009,y+1.293,v,.085,2.618,3.141,'steel');
  block(4.009,v,.101,3.141,y-.183,y+2.639);
  screen({u:door,v:-3.307,y,width:2.907,w:1.86,h:2.222,high:2.641,frame:brass,swing:true,bothWays:true,title:LAB+' · inner doors'});
  // A quartet of circular brushed bronze ribs encloses the two moving
  // leaves. Each clear arc is bounded by narrow vertical closing posts.
  const glass=new THREE.MeshPhongMaterial({color:'#88abae',transparent:true,opacity:.292,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true,specular:'#c3bfa9'});
  revolvingDoor(f,glass,d,v,y,LAB,1.189,brass,silver);
  round('#544e46',d,y+2.376,v,1.259,.179,'steel');
  round('#5d5c57',d,y+.009,v,1.25,.019,'carpet');
  for(const k of sides){
    const n=f.low?5:10;
    for(let j=0;j<n;j++){
      const a=-.548+(j+.5)*1.096/n;
      const g=localWall(f,d+1.228*k*Math.cos(a),v+1.228*Math.sin(a),RIGHT*k-a);
      g.box('#91b5b6',0,y+1.157,0,1.39/n,2.314,.022,'glass');
      g.block(0,0,1.39/n,.041,y-.13,y+2.327);
      for(const h of [.055,1.027,2.246])g.box(silver,0,y+h,0,1.39/n,.045,.066,'steel');
    }
    for(const t of [-1,1])round(brass,d+k*1.049,y+1.141,v+t*.64,.037,2.282,'steel');
  }
  sign('Automatic door',d,y+2.431,v+1.233,1.45,.182,0,'#46443e');
  floor(-8.004,8.005,steps,.304,y,'#68655f','stone',.47);
  surface(-8.005,8.006,steps,.305,y,LAB);
  floor(4.067,6.95,-3.853,.115,y+.009,'#444541','carpet',.011);
  shade(5.492,y+.025,-1.788,3.087,4.218,.176);
  ceiling(-8.005,8.005,steps-.013,.185,7.742);
  for(const k of sides)wall(k*7.979,-4.039,.16,8.413,y-.409,7.753,'#786153','timber');
  box('#c9bca8',4.213,4.384,-1.51,6.259,.157,3.834,'steel');
  for(let i=0;i<=6;i++)box('#95866d',1.168+i*1.007,4.32,-1.514,.049,.141,3.84,'steel');
  for(const u of [-6.24,-3.14,-.08,3.098,6.164]){
    beam(dark,[u,5.955,-5.625],[u,7.741,-5.625],.015);
    round('#555653',u,5.936,-5.625,.451,.098,'steel');
    round('#fff6dd',u,5.881,-5.625,.423,.021,'lamp');
  }
  // The inner lobby is lower than the street. The treads and rails
  // span the opening rather than cutting across the side approach.
  const rise=(y-low)/4,go=(steps-foyer)/4;
  for(let i=0;i<4;i++){
    const h=y-(i+1)*rise,z=steps-i*go;
    floor(-6.038,6.88,z-go,z,h,'#868482','stone',.21);
    box('#36342f',.421,h+.003,z-go+.041,12.878,.009,.051,'paint');
    shade(.42,h+.006,z-.035,12.815,.174,.29);
  }
  surface(left,6.88,foyer,steps,(_,z)=>y-rise*Math.min(4,1+Math.floor((steps-z)/go)),name2);
  for(const u of [-5.883,.023,6.715]){
    const front=[u,y+.915,steps+.26],next=[u,y+.915,steps+.131],last=[u,low+.915,foyer+.131];
    beam(nickel,front,next,.032);beam(nickel,next,last,.032);
    beam(nickel,last,[u,low+.915,foyer-.273],.032);
    for(const [z,h] of [[steps+.24,y],[foyer-.211,low]])round(nickel,u,h+.45,z,.029,.9,'steel');
    block(u,(steps+foyer)/2,.071,1.742,low-.083,y+.951);
  }
  for(const [x,w]of [[-7.045,2.012],[7.441,1.122]])wall(x,steps-.616,w,1.303,low-.3,7.798,paper);
  ceiling(left,6.883,foyer,steps,7.742,false);
  wall(.408,foyer-.063,12.98,.14,lo-.014,7.836,'#e3ddd4');
  box(nickel,.408,lo+.017,foyer+.034,12.98,.087,.086,'steel');
  sign('Department of Physics',.568,6.035,foyer+.025,6.969,.655,0,'#e0dbd2','#213755');
  sign('2    Lifts    ↑         3    Huxley    ↖',.44,4.51,foyer+.025,3.276,.283);
  // Thin wood ribs, vitrines and original diagrams along the side wall.
  for(let i=0;i<4;i++){
    const x=-6.701+1.827*i;
    wall(x,-3.263,1.579,.604,y,2.635,'#514a45','timber');
    box('#9cb2b1',x,3.135,-3.263,1.547,1.076,.566,'glass');
    for(const t of sides)for(const r of sides)box(nickel,x+t*.77,3.13,-3.263+r*.283,.023,1.108,.023,'steel');
    box('#5e5b52',x,3.691,-3.263,1.596,.058,.628,'steel');
    block(x,-3.263,1.564,.606,y,3.693);
    box('#f1ede0',x,3.656,-3.263,1.335,.023,.196,'lamp');
    for(let k=-1;k<=1;k++){
      const u=x+k*.413,h=.25+.41*Math.abs(Math.sin(i*5+k*3.8));
      round('#465768',u,2.681,-3.29,.136,.083,'paint');
      round(brass,u,2.705+h/2,-3.29,.048+.018*(i%3),h,'steel');
      for(const j of [-1,0,1])round(j===0?'#64959c':'#dbb066',u,2.701+h+j*.044,-3.29,.11,.031,'steel');
    }
    shade(x,y+.003,-3.263,2.307,1.217,.68);
  }
  notices(f,7.886,y+1.523,-5.221,-RIGHT,'Department of Physics',3.461,1.534,7);
  bins(f,-7.236,y,-6.129,3,0);
  f.directory(-7.851,-5.294,y+1.52,RIGHT,['Blackett Laboratory','2    Physics     ·     Lifts','3    Huxley     ·     Walkway']);
}

function sideAccess(f){
  const {world,wall,box,round,beam,surface,divider,block,sign,floor,room,partition}=f;
  const z=rampAxis,y=low,x=-10.577,base=-26.003,end=x-1.591;
  const start=world.heightAt(...building.at(base,z))+.051;
  const pitch=Math.atan2(y-start,end-base),mid=(base+end)/2;
  const ramp=u=>start+(y-start)*Math.min(1,Math.max(0,(u-base)/(end-base)));
  box('#93928c',mid,(y+start)/2-.079/Math.cos(pitch),z,Math.hypot(end-base,y-start),.158,1.394,'stone',{rz:pitch});
  floor(end,x,z-.747,z+.746,y,'#a09e99','stone',.221);
  surface(base,x,z-.697,z+.697,ramp,'Blackett · Side entrance');
  for(const side of sides){
    const v=z+side*.602;
    box('#838077',mid,(start+y)/2-.326,v+.038*side,Math.hypot(end-base,y-start),.748,.146,'stone',{rz:pitch});
    wall((end+x)/2,v+.038*side,x-end,.146,-.137,y+.05,'#87857a','stone');
    block((base+x)/2,v,x-base,.069,-.163,y+.918);
    for(const a of [.47,.93]){
      beam(nickel,[base,start+a,v],[end,y+a,v],.025);
      beam(nickel,[end,y+a,v],[x-.106,y+a,v],.025);
    }
    for(let i=0;i<=11;i++){
      const u=base+(x-base-.11)*i/11;
      round(nickel,u,ramp(u)+.482,v,.024,.896,'steel');
    }
    const v2=z+side*.958;
    wall(x,v2,.36,.513,-.112,4.176,'#8e7165','stone');
  }
  wall(x,z,.372,1.437,y+2.268,4.288,'#735b47','timber');
  // Canopy over the external push pad. The loading court remains at
  // the original ground height on either side of the raised ramp.
  box('#b6b0a0',x-.665,y+2.53,z,1.551,.154,2.437,'steel');
  box('#e9e3d9',x-.56,y+2.44,z,.423,.032,.769,'lamp');
  divider(x-.197,z,y,-RIGHT,2.236,1.4,'Blackett · Side entrance','#8c5a37');
  const plate=localWall(f,x-.25,z,-RIGHT);
  plate.box('#6b737d',.821,y+.97,0,.151,.213,.082,'steel');
  plate.box('#3b507e',.821,y+.97,.058,.109,.125,.047,'gloss');
  plate.box('#c4bba3',.821,y+1.33,0,.126,.174,.069,'steel');
  sign('Blackett Laboratory',x-.276,y+2.326,z,1.822,.185,-RIGHT);
  room(x-.211,west,-25.597,wallEnd,y,name2,slate,'stone',lo-y);
  for(const [v,u]of [[wallEnd,right],[-25.597,west]])partition((x+u)/2,v,u-x,.111,y,lo-y);
  fixedDoor(f,-1.158,y,-25.522,0,'',wood,1.183);
  notices(f,-5.734,y+1.548,-25.531,0,'Department of Physics',2.804,1.123,3);
  sign('Lifts    ↑',right-.762,y+2.367,wallEnd-.083,1.212,.208,PI);
  f.directory(-8.441,wallEnd-.108,y+1.425,PI,['Blackett','←    Lifts & main entrance','→    Side entrance']);
}

function stairs(f) {
  const {box,floor,wall,surface,block,round,beam,shade,ceiling,sign}=f;
  const count=9,step=(high-low)/18,go=.301,mid=(high+low)/2;
  const far=stair-go*count,y=low;
  floor(left,right,back,far,mid,slate,'stone',.192);
  surface(left,right,back,far,mid,'Blackett · Half landing');
  block(centre,(back+far)*.5,right-left,far-back,mid-.334,mid-.234);
  ceiling(left,right,back,stair,roof);
  wall(left-.031,(stair+back)/2,.116,stair-back,y-.07,roof);
  wall(centre,back-.03,right-left,.109,y-.032,roof);
  wall(right-.048,(stair+back)/2,.12,stair-back,y-.071,roof);
  // The first run ends on a landing. The second returns above the lobby.
  for(const s of sides){
    const width=(right-left)/2,u=centre+s*width*.5;
    const a=u-width/2,b=u+width/2;
    const top=i=>s===1?y+step*(i+1):high-step*i;
    for(let i=0;i<count;i++){
      const v=stair-go*(i+.5),h=top(i);
      floor(a,b,v-go/2,v+go/2,h,'#777777','stone',.199);
      const nose=v+s*(go*.5-.031);
      box('#e4e1d5',u,h+.002,nose,width,.008,.052,'steel');
      shade(u,h+.006,v-s*.118,width-.018,.137,.326);
    }
    surface(a,b,far,stair,(_,v)=>top(Math.min(count-1,Math.floor((stair-v)/go))),'Blackett · Main stair');
    for(const k of sides){
      const x=u+k*(width/2-.121);
      for(let i=0;i<count;i++){
        const h=top(i),v=stair-(i+.5)*go;
        round(nickel,x,h+.448,v,.017,.896,'steel');
      }
      beam(dark,[x,top(0)+.936,stair-go/2],[x,top(8)+.936,far+go/2],.039);
      beam(dark,[x,top(0)+.936,stair-go/2],[x,top(0)+.936,stair+.142],.039);
      beam(dark,[x,top(8)+.936,far+go/2],[x,mid+.936,far-.245],.039);
    }
  }
  wall(centre,(stair+far)/2,.126,stair-far+.046,y-.141,high+.167,'#e3dfd7');
  beam(dark,[centre,mid+.942,far-.23],[centre,mid+.942,far+.201],.096);
  // Glass guard above the lower run and below the returning flight.
  {
      const w=right-centre,u=(right+centre)/2,h=high;
      box('#90aaad',u,h+.543,stair+.025,w,1.087,.036,'glass');
      block(u,stair+.08,w,.075,h-.21,h+1.109);
      box(dark,u,h+1.084,stair+.025,w,.054,.079,'steel');
      for(let j=-1;j<=1;j++)box(nickel,u+j*(w/2-.064),h+.538,stair+.048,.04,1.076,.05,'steel');
  }
  sign('3    ↑',centre,mid+1.6,back+.05,1.324,.693,0,'#432d54');
  sign('3    Huxley    ↗',(centre+left)/2,high+2.339,stair+.029,1.782,.246,PI);
  sign('2    Main entrance    ↑',(right+centre)*.5,low+2.39,stair+.166,1.879,.208,PI);
  sign('3    Huxley    ↑',(right+centre)*.5,low+2.39,stair+.21,1.879,.208);
  for(const d of sides)box(nickel,(right+centre)*.5+d*.743,lo-.144,stair+.206,.017,.328,.016,'steel');
  sign('3    ↑',left+.062,mid+1.922,far-.922,.76,.67,RIGHT,'#463154');
}

function core(f){
  const {box,wall,block,room,partition,sign,shade}=f;
  room(left,6.88,stair,foyer,low,name2,slate,'stone',lo-low);
  room(right,6.88,back,stair,low,name2,slate,'stone',lo-low);
  room(left,west,stair,-10.218,high,name3,slate,'stone',roof-high);
  room(right,west,back,stair,high,name3,slate,'stone',roof-high);
  partition((left+west)/2,-10.177,west-left,.111,high,roof-high);
  partition((centre+left)/2,stair+.015,centre-left,.099,low,lo-low);
  partition(left-.04,(stair+foyer)*.5,.131,foyer-stair,low,roof-low);
  partition(6.912,(back+foyer)/2,.111,foyer-back,low,lo-low);
  partition((west+6.88)/2,back-.033,6.88-west,.116,low,lo-low);
  partition(west+.042,(back-10.218)/2,.116,-10.218-back,high,roof-high);
  for(const [u,h,v,a]of [[6.829,low,-11.336,-RIGHT],[6.836,low,-16.231,-RIGHT],
      [west-.052,high,-11.899,-RIGHT],[west-.045,high,-15.709,-RIGHT]]){
    fixedDoor(f,u,h,v,a,'',wood,1.096);
  }
  wall(2.253,stair,.362,.352,low,lo,'#bdb8b2','stone');
  shade(2.253,low+.004,stair,1.478,1.373,.566);
  for(let i=0;i<4;i++){
    const u=3.463+i*.974;
    box('#82553a',u,low+1.02,back+.034,.966,2.048,.087,'timber');
    box(nickel,u,low+.083,back+.087,.96,.126,.067,'steel');
  }
  notices(f,4.736,low+1.584,back+.102,0,'Department of Physics',3.262,1.44,7);
  notices(f,1.12,high+1.504,-10.28,PI,'Blackett Laboratory',2.226,1.208,9);
  f.directory(-3.256,-10.299,high+1.545,PI,['3   Blackett','←    Lifts   ·   Huxley','↓    Prince Consort Road'],2.064);
  sign('←    3    Stairs   ·   Huxley',.045,low+2.353,stair-.43,2.274,.27);
  sign('Lifts    ↑',.11,low+2.329,back+.038,1.561,.207);
  sign('↑    Huxley Building',.211,high+2.354,back+.066,2.118,.222);
  sign('Lifts    ↑',right+.006,high+1.519,-14.979,1.412,.179,RIGHT);
  for(const u of [-.45,.81])box(nickel,u,roof-.159,back+.066,.017,.321,.017,'steel');
  for(const v of [stair-.43,back+.044]){
    for(const u of [-.489,.538])box(nickel,u,lo-.143,v,.016,.312,.017,'steel');
  }
  // Fine-grained stone surrounds, dark landing doors and brushed metal
  // architraves on both levels. The car stops are shared with the stairs.
  const shafts=[-19.205,-21.977],mid=(shafts[0]+shafts[1])/2;
  for(const [y,ceiling]of [[low,lo],[high,roof]]){
    room(right,west,wallEnd,back,y,lifts,slate,'stone',ceiling-y);
    partition(west+.044,(wallEnd+back)/2,.125,back-wallEnd,y,ceiling-y,'#d4c8b7');
    const stone='#858789';
    for(const [a,b]of [[wallEnd,shafts[1]-.695],[shafts[1]+.695,shafts[0]-.695],[shafts[0]+.695,back]]){
      wall(right-.105,(a+b)/2,.176,b-a,y,ceiling,stone,'stone');
      for(const h of [.092,.71,1.39,2.07,2.76])box(h===.092?dark:'#666964',right-.011,y+h,(a+b)/2,.025,h===.092?.184:.014,b-a,'stone');
    }
    for(const z of shafts) {
      box(stone,right-.104,(ceiling+y+2.279)*.5,z,.182,ceiling-y-2.279,1.397,'stone');
      block(right,z,.192,1.395,y+2.244,ceiling);
    }
    for(const s of sides) {
      const v=mid+s*.543;
      box(nickel,right+.014,y+1.106,v,.071,.314,.139,'steel');
      for(let j=0;j<2;j++)box(!j?'#92d494':dark,right+.054,y+1.15-j*.097,v,.019,.038,.046,'lamp');
    }
    sign(y===low?'2':'3',right+.016,y+1.795,mid,.512,.571,RIGHT,'#2f3140');
    f.directory(west-.072,mid,y+1.518,-RIGHT,['Department of Physics',
      y===low?'←    Main entrance':'←    Stairs   ·   Level 2',y===low?'Side entrance    →':'Huxley Building    →']);
    shade(west,y+.003,mid,.771,5.177,.352);
  }
  bins(f,2.396,low,-24.461,3,0);
}

function link(f){
  const {wall,box,block,room,partition,divider,sign}=f;
  const y=high,a=-47.611,b=-50.293,x=1.379,p=-6.773,q=-4.33,v=-64.111;
  room(right,x,a,wallEnd,y,name3,'#787779','stone',roof-y);
  room(p,x,b,a,y,name3,'#787779','stone',roof-y);
  room(p,q,v,b,y,'Blackett · Huxley link','#555866','carpet',roof-y);
  partition((x+west)/2,wallEnd,west-x,.109,y,roof-y);
  partition(x+.045,(b+wallEnd)/2,.106,wallEnd-b,y,roof-y);
  partition(right-.045,(a+wallEnd)/2,.107,wallEnd-a,y,roof-y);
  partition((p+right)/2,a+.033,right-p,.108,y,roof-y);
  partition((q+x)/2,b-.039,x-q,.117,y,roof-y);
  partition(p-.037,(v+a)/2,.116,a-v,y,roof-y);
  partition(q+.041,(v+b)/2,.119,b-v,y,roof-y);
  for(const [coord,face]of [[right+.017,RIGHT],[x-.021,-RIGHT]]){
    for(let i=0;i<6;i++){
      const z=-24.671-3.713*i+(coord<0?-1.721:0);
      fixedDoor(f,coord,y,z,face,'',i===3?'#4c294f':wood,i===1?1.223:.991);
      if(i%2===1)notices(f,coord,y+1.463,z+1.388,face,'Physics',1.224,.906,i+Math.round(coord));
      else box(nickel,coord,y+.614,z-1.561,.064,.657,1.446,'steel');
    }
  }
  for(const [u,side]of [[p+.036,RIGHT],[q-.031,-RIGHT]]){
    for(let i=0;i<3;i++)fixedDoor(f,u,y,-52.646-i*3.843-(side>0?1.51:0),side,'',wood,.963);
  }
  divider(.014,-32.406,y,0,x-right,1.602,'Blackett · Connecting corridor','#603b55',roof-y);
  divider(-5.551,-56.312,y,0,q-p,1.715,'Blackett · South wing',wood,roof-y);
  sign('Huxley Building    ↑',0,y+2.498,-32.32,1.926,.226);
  sign('Blackett   ·   Lifts    ↑',0,y+2.498,-32.502,2.013,.226,PI);
  sign('←    Huxley Building',.031,y+1.541,b+.047,2.027,.274);
  sign('Lifts    →',-5.462,y+1.551,a-.042,1.667,.247,PI);
  sign('Huxley Building    ↑',-5.54,y+2.519,-56.238,1.918,.211);
  sign('3     Huxley Building',-5.53,y+2.42,-63.822,2.257,.246);
  const door=localWall(f,-5.5225,-64.11,-.007236);
  for(const d of sides){
    door.box(paper,d*1.026,y+1.413,.044,.468,2.826,.086,'paint');
    door.block(d*1.026,.044,.468,.086,y-.144,roof);
  }
  door.box(paper,0,y+2.575,.017,1.683,.627,.103,'paint');
  block(-5.522,-64.06,1.608,.152,y+2.283,roof);
}

export function buildBlackettLink(world,data){
  if(!data.blackett)return new THREE.Group();
  const f=hallKit(world,building,{
    label:LAB,profile:'blackett',lobby:low,Y:high-.224,glassSoffit:'vCase.z> -9.45?7.74:(vCase.y<4.1?3.99:7.18)',
    lighting:`
      float entry=smoothstep(-10.8,-8.1,v);
      float lower=mix(1.196,1.776,smoothstep(-9.45,-8.23,v));
      float datumB=mix(lower,4.294,step(4.186,q.y)*(1.-entry));
      float floorGap=q.y-datumB;
      float window=exp(-.15*abs(v))*(1.-lum);
      float court=smoothstep(7.6,11.1,-u)*(1.-lum);
      float edgeDist=v< -50.3 ? 1.218-abs(u+5.55):1.36-abs(u);
      float depth=v< -23.3&&q.y>4.18&&abs(v+49.)>1.46?edgeDist:2.;
      light=warm*(.488+.23*pool+.056*n.y)+vec3(.43,.493,.59)*window+vec3(.34,.36,.4)*court;
      ao=.621+.379*smoothstep(.01,.809,abs(n.y)>.75?depth:floorGap);
      if(vKind<.5){
        float speck=texture2D(uHallGrain,st*2.14).g-.5;
        diffuseColor.rgb*=1.+.591*speck+.095*randomPatch(floor(st/.571));
        if(n.y>.91){
          float top=mix(2.83,5.92,entry);
          vec2 reflection=eye.xz/max(.096,abs(eye.y));
          vec2 glint=lampCell(q.xz-top*reflection-start,cell);
          spec+=warm*.021*exp(-5.6*dot(glint,glint));
          diffuseColor.rgb*=1.-.18*groove(st/.571,vec2(.004));
          float sideWall=min(abs(u+6.038),abs(6.88-u));
          float liftWall=min(abs(u+1.35),abs(2.976-u));
          ao*=.63+.37*smoothstep(.02,.84,(v< -17.86&&v> -23.28)?liftWall:sideWall);
          float bands=abs(fract((u-v*reflection.x/min(-.068,reflection.y))/.69)-.5);
          spec+=vec3(.125,.17,.195)*window*(.166+fres)*smoothstep(.2,.51,-eye.z)*smoothstep(.02,.15,bands);
        }
      }`
  });
  entrance(f);
  stairs(f);
  core(f);
  sideAccess(f);
  link(f);
  f.flush(LAB+' · floors, stairs and halls');
  world.blackettLevels={2:low,3:high};
  world.blackettLift=liftBank(f,right,[-19.205,-21.977],'Blackett','Huxley','Prince Consort Road','#25262a');
  return f.install();
}

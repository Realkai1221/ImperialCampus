// The two stairs behind the Prince Consort Road doors are independent.
// The dark stone flight drops towards the lifts. The red stair returns
// above the cafe, to the inside edge of the curved Level 3 balcony.
import * as THREE from 'three';
import {RIGHT,bins,fixedDoor,localWall,notices} from './huxleyFit.js';
import {tutorialRoom} from './blackettTutorial.js';
import {revolvingDoor} from './huxleyFront.js';
import {B2,B3,PORCH as porch,C2,C3,MAIN as LAB,LAB2,LAB3,entranceSteps,upperSteps} from './blackettPlan.js';
import {physicsRail} from './blackettRails.js';
import {physReception} from './blackettDesk.js';
import {socialSet} from './blackettSocial.js';
import {memorial,plaques,dispensers,frostedWall,stairLighting} from './blackettDetails.js';
import {vitrine,physicsPosters} from './blackettDisplays.js';

const PI=Math.PI,sides=[-1,1],nickel='#a5a9a7',brass='#86725c',wood='#966246';
const ink='#292f34',stone='#484949',ivory='#e8e1d2',oak='#bb8d57',crimson='#aa403b';
const back=-14.374,side=-7.246;

function entrance(f) {
  const {box,block,sign,round,shade,floor,wall,surface,screen}=f;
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
  floor(a-.11,6.725,-4.028,.131,y,stone,'stone',.284);
  floor(1.484,6.725,-6.2,-4.028,y,stone,'stone',.284);
  surface(a-.11,6.725,-4.028,.131,y,LAB);
  surface(1.484,6.725,-6.2,-4.028,y,LAB);
  floor(4.067,6.67,-3.853,.115,y+.009,'#444541','carpet',.011);
  shade(5.492,y+.025,-1.788,3.087,4.218,.176);
  for(let i=0;i<36;i++)box('#575954',5.37,y+.015,-.023-i*.103,2.58,.007,.025,'steel');
  box('#c9bca8',3.986,4.379,-1.51,5.762,.107,3.834,'steel');
  for(let i=0;i<=6;i++)box('#95866d',1.168+i*.932,4.32,-1.514,.049,.141,3.84,'steel');
  for(const u of [2.666,5.49]){
    f.lamp(u,4.31,-.494,.113);
    f.lamp(u,4.31,-2.947,.113);
  }
  // Facing into the building, the porter’s window is on the right,
  // with a continuous marble plinth below the projecting desk.
  wall(6.761,-2.062,.128,4.375,B2,C2,ivory,'marble');
  wall(7.928,-3.073,2.393,6.182,B2,porch-.01,ivory,'marble');
  physReception(f,{u:7.974,v:-5.281,y,a:PI,w:2.52,d:1.75,h:C2-y});
  wall(6.765,-5.195,.134,2.095,y,y+1.028,'#704432','timber');
  box('#5f392b',6.687,y+1.047,-5.144,.258,.062,2.163,'timber');
  box('#6e9299',6.775,y+1.64,-5.106,.012,1.163,1.926,'glass');
  block(6.775,-5.106,.066,1.926,y+1.028,C2);
  for(let i=0;i<3;i++)box('#3e4345',6.775,y+1.657,-4.187-.919*i,.076,1.218,.047,'steel');
  box('#484543',6.774,C2-.076,-5.15,.103,.147,2.075,'steel');
  louvre(f,7.886,-6.159,porch+.06,.909,2.387,PI);
  wall(1.375,-1.951,.214,4.148,B2,4.421,ivory,'marble');
  wall(-.969,-3.975,4.887,.128,B2,C3,ivory,'marble');
  f.directory(1.489,-2.563,y+1.467,RIGHT,['Blackett Laboratory','3    LT1   ·   Walkway','2    Lifts   ·   Common room','1    LT2   ·   LT3'],.994);
  const extinguisher=(x,v)=>{
    round('#b23124',x,y+.423,v,.107,.602,'gloss');
    round('#a72f27',x,y+.738,v,.085,.061,'paint');
    round(ink,x,y+.799,v,.032,.117,'steel');
    box(ink,x+.052,y+.861,v,.202,.037,.048,'steel');
    box('#e7e3db',x,y+.462,v-.091,.109,.206,.021,'paint');
    box(ink,x-.109,y+.535,v,.032,.522,.031,'steel');
  };
  extinguisher(1.706,-3.775);
}

function descent(f){
  const {west:b,east:a,start:P,end:Q,count:n}=entranceSteps;
  const drop=(porch-B2)/n,go=(P-Q)/n,w=b-a,m=(a+b)/2;
  const h=i=>porch-(i+1)*drop;
  for(let i=0;i<n;i++){
    const y=h(i),v=P-go*i;
    f.floor(a,b,v-go,v,y,'#414347','stone',.227);
    f.box('#a1a195',m,y+.001,v-go+.015,w,.006,.021,'steel');
    f.box('#454342',m,y-.023,v-go-.012,w,.042,.026,'stone');
    f.shade(m,y+.006,v-.022,w-.012,.138,.396);
  }
  f.surface(a,b,Q,P,(_,v)=>h(Math.min(n-1,Math.floor((P-v)/go))),LAB2);
  f.box(nickel,m,porch+.003,P+.017,w,.009,.026,'steel');
  for(const k of sides){
    const u=m+k*(w*.5-.067);
    physicsRail(f,[[u,porch,P+.103],[u,porch,P],[u,B2,Q],[u,B2,Q-.279]],{style:'glass'});
    for(let i=0;i<n;i++){
      const v=P-go*(i+.5);
      f.box(ivory,m+k*(w/2-.008),(B2+h(i))*.5-.083,v,.074,h(i)-B2+.154,go,'marble');
    }
  }
  // Front face under the porch, visible from the cafe at either side.
  f.wall(m,(P+Q)/2,w-.07,P-Q,B2-.246, B2-.003,stone,'stone');
}

function redStair(f){
  const {start:x,end:t,landing:a,near:edge,far,count:n}=upperSteps;
  const half=(porch+B3)/2,rise=(B3-porch)/(2*n),go=(x-t)/n,cut=-7.01;
  const {box,block,surface,floor,wall,shade}=f;
  wall(a-.067,-6.657,.153,5.486,B2,C3,ivory,'marble');
  wall((a+x)/2,-6.132,x-a,.138,B2,porch-.021,ivory,'marble');
  floor(a,t,far,edge,half,crimson,'carpet',.016);
  floor(a,t,far,edge,half-.016,'#e5e1da','paint',.196);
  surface(a,t,far,edge,half,'Blackett · Red stair');
  block((a+t)/2,(far+edge)/2,t-a,edge-far,half-.271,half-.184);
  // Triangular infill below the first flight keeps its west end solid.
  for(const [i,b,e]of [[0,-6.2,edge],[1,far,cut]]){
    const mid=(b+e)*.5;
    const h=j=>i?half+rise*(n-j):porch+rise*(j+1);
    for(let j=0;j<n;j++){
      const u=x-j*go,y=h(j),nose=u-(i?go-.028:.028);
      floor(u-go,u,b,e,y,crimson,'carpet',.162);
      floor(u-go,u,b,e,y-.162,'#e5e1da','paint',.057);
      box('#65422c',nose,y-.016,mid,.055,.038,e-b+.044,'timber');
      box('#dedcd1',nose+(i?-.002:.002),y+.003,mid,.048,.012,e-b,'steel');
      box('#752f2b',nose+(i?-.026:.026),y-.076,mid,.008,.094,e-b,'paint');
      shade(u-(i?.046:go-.046),y+.007,mid,.159,e-b,.44);
      block(u-go/2,mid,go,e-b,y-.261,y-.221);
      if(!i)wall(u-go/2,-6.144,go,.108,porch-.028,y-.013,ivory,'marble');
    }
    const dy=(i?-1:1)*rise*n,angle=Math.atan2(-dy,x-t);
    const length=Math.hypot(dy,x-t),cy=(h(0)+h(n-1))*.5-.243;
    box('#dedbd6',(t+x)*.5,cy,mid,length,.235,e-b+.042,'paint',{rz:angle});
    if(i){
      for(const k of sides){
        const center=(t+x)*.5+.771*k;
        const u=center+.178*Math.sin(angle);
        const y=cy+.771*k*Math.tan(angle)-.163*Math.cos(angle);
        f.round('#868584',u,y,mid,.148,.075,'steel',{rz:angle});
        f.round('#fff7e9',u+.044*Math.sin(angle),y-.044*Math.cos(angle),mid,.111,.016,'lamp',{rz:angle});
      }
    }else{
      box('#ddd7d2',(t+x)*.5,cy-.053,b-.032,length,.329,.067,'paint',{rz:angle});
      for(let j=0;j<26;j++){
        const u=t+(j+.5)*(x-t)/26;
        box(j%2?'#e6bf3d':'#1d2121',u,cy-.193+Math.tan(angle)*(u-(t+x)/2),b-.073,length/26+.002,.051,.024,'paint',{rz:angle});
      }
    }
    surface(t,x,b,e,u=>h(Math.min(n-1,Math.floor((x-u)/go))),'Blackett · Red stair');
  }
  // Handrail follows the two outside strings, around the 180° turn,
  // and along the exposed landing overlooking the cafe tables.
  physicsRail(f,[[x,porch,-6.131],[t,half,-6.131],[t-.022,half,cut-.073],[x,B3,cut-.073]],{style:'glass'});
  physicsRail(f,[[x,porch,edge-.119],[t,half,edge-.119],[a+.116,half,edge-.119],
    [a+.116,half,far+.086],[t,half,far+.086],[x,B3,far+.086],[-.001+x,B3,far+.027]],{style:'glass'});
  physicsRail(f,[[a+.097,B3,far-.074],[x,B3,far-.074]],{style:'glass'});
  box('#f4f1ec',(a+t)/2,half-.257,(edge+far)/2,t-a,.125,edge-far,'paint');
  // Infill at the outside of the turn below waist height.
  wall((t+a)/2,-6.127,t-a,.148,porch-.028,half-.022,ivory,'marble');
  // The white string hides the stepped underside but leaves each red riser visible.
  box('#eeeae4',(x+t)/2,(half+B3)/2-.143,far-.003,Math.hypot(x-t,B3-half),.298,.039,'paint',{rz:Math.atan2(B3-half,x-t)});
  frostedWall(f,a+.014,-6.657,5.407,RIGHT,half,C3);
}

function deck(f,a,b,c,d,y,name){
  f.floor(a,b,c,d,y,y===B3?oak:stone,y===B3?'oak':'stone',.173);
  f.surface(a,b,c,d,y,name);
  f.block((a+b)/2,(c+d)/2,b-a,d-c,y-.301,y-.213);
  if(y===B3)f.ceiling(a,b,c,d,C2,false);
}

// Cut a genuine circular reveal through the gallery. The hidden strips
// for the camera and player approximate that edge to within a few cm.
function balcony(f){
  const {start:x,far:v}=upperSteps;
  const arc=[[x,-7.01]],span=f.low?12:26;
  for(let i=0;i<=span;i++){
    const t=i*RIGHT/span;
    arc.push([2.99+3.86*Math.sin(t),-3.15-3.86*Math.cos(t)]);
  }
  arc.push([6.85,-.596]);
  const path=[...arc,[9.318,-.596],[9.318,v],[x,v]];
  const profile=new THREE.Shape(path.map(([x,z])=>new THREE.Vector2(x,-z)));
  for(const [top,d,c,k] of [[B3,.055,oak,'oak'],[B3-.055,B3-C2-.055,'#edeae4','paint']]){
    const g=new THREE.ExtrudeGeometry(profile,{depth:d,bevelEnabled:false}).rotateX(-RIGHT);
    f.put(g,c,{y:top-d},k);
    g.dispose();
  }
  const bound=u=>u<=2.99?-7.01:-3.15-Math.sqrt(Math.max(0,3.86**2-(u-2.99)**2));
  for(let i=0;i<=48;i++){
    const a=x+(6.85-x)*i/48,b=i<48?x+(6.85-x)*(i+1)/48:9.318,c=i<48?bound((a+b)/2):-.596;
    f.surface(a,b,v,c,B3,LAB3);
    f.block((a+b)/2,(v+c)/2,b-a,c-v,C2-.006,B3-.207);
  }
  physicsRail(f,arc.map(([u,v])=>[u,B3,v]),{style:'glass',width:.059});
  for(let j=1;j<arc.length;j++){
    const [a,b]=arc[j-1],[c,d]=arc[j];
    const edge=localWall(f,(a+c)/2,(b+d)/2,Math.atan2(b-d,c-a));
    edge.box('#977853',0,B3-.031,.012,Math.hypot(a-c,b-d)+.009,.094,.059,'timber');
  }
  for(const [u,z]of [[2.366,-7.81],[4.11,-7.45],[5.803,-6.91],[6.996,-5.677]])f.lamp(u,C2,z,.092);
  for(const [u,z]of [[2.131,-8.871],[4.659,-8.494],[6.548,-7.961]]){
    f.round('#e8e6df',u,C2-.027,z,.149,.047,'paint');
    f.round('#696b66',u,C2-.049,z,.13,.021,'steel');
    f.round('#fff9ed',u,C2-.061,z,.113,.016,'lamp');
  }
  f.wall(8.046,-.552,2.532,.12,B2,C3,ivory,'marble');
  f.wall(6.912,-1.315,.118,1.531,B3, C3,ivory,'marble');
  fixedDoor(f,8.29,B3,-.631,PI,'',wood,1.03);
}

function louvre(f,u,v,y,h,length,angle){
  const {box}=localWall(f,u,v,angle);
  box('#38271f',0,y+h/2,0,length+.005,h,.037,'timber');
  const n=Math.max(1,Math.round(length/(f.low?.104:.058)));
  for(let i=0;i<n;i++){
    const x=((i+.5)/n-.5)*length;
    box(i%5?'#865038':'#916145',x,y+h/2,.029,.73*length/n,h,.045,'timber');
  }
  box('#786e5c',0,y+.046,.055,length+.004,.092,.044,'steel');
}

function serviceDoors(f){
  // A quarter circle of fluted timber cut into the undercroft. The
  // balustrade above and the theatre wall below have different radii.
  const u=9.011,v=-12.456,r=2.234,n=f.low?12:24,h=C2-B2;
  louvre(f,u,(v-6.151)/2,B2,h,-6.151-v,-RIGHT);
  for(let i=0;i<n;i++){
    const t=RIGHT*(i+.5)/n,a=-RIGHT-t;
    const x=u+r-r*Math.cos(t),z=v-r*Math.sin(t),d=2*r*Math.tan(RIGHT/(2*n));
    louvre(f,x,z,B2,h,d,a);
    localWall(f,x,z,a).block(0,-.033,d+.014,.104,B2-.238,C2);
  }
  const start=u+r;
  louvre(f,(start+14.446)/2,v-r,B2,h,14.446-start,PI);
  f.block(start+.109,v-r,.228,.108,B2-.218,C2);
  for(const [index,z] of [-7.127,-9.709,-11.624].entries()){
    const {box}=localWall(f,u-.062,z,-RIGHT),w=index===1?1.186:1.069;
    box('#31231a',0,B2+1.155,-.006,w+.097,2.31,.03,'paint');
    box('#67402c',0,B2+1.106,.024,w,2.212,.041,'timber');
    box('#87775b',0,B2+.119,.048,w-.03,.227,.012,'steel');
    box('#d2be99',-.363,B2+2.057,.051,.161,.049,.016,'steel');
    for(const t of [.267,1.211,2.091])box('#ac9770',w/2,B2+t,.063,.022,.085,.022,'steel');
    box('#998564',-.395,B2+1.05,.074,.046,.251,.069,'steel');
    box('#b09771',-.328,B2+1.09,.106,.161,.024,.033,'steel');
    if(index===1)for(let i=0;i<7;i++)box('#251f19',0,B2+.283+i*.039,.061,.652,.023,.027,'paint');
  }
  bins(f,8.711,B2,-8.643,2,0);
}

function dial(f,x,y,z){
  const disk=(colour,r,d,t,kind)=>f.round(colour,x,y,z+t,r,d,kind,{rx:RIGHT});
  disk('#3c4142',.264,.074,.041,'steel');
  disk('#fffbf0',.245,.018,.082,'paint');
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    f.box(ink,x-.214*Math.sin(a),y+.214*Math.cos(a),z+.092,.013,.043,.012,'paint',{rz:a});
  }
  for(const [a,w]of [[1.04,.152],[-.91,.196]]){
    f.box(ink,x-w*.5*Math.sin(a),y+w*.5*Math.cos(a),z+.104,.014,w,.014,'paint',{rz:a});
  }
  disk(ink,.019,.035,.104,'paint');
}

function concourse(f){
  const {box,wall,round,shade,sign}=f;
  deck(f,side,9.026,back,-8.9,B2,LAB2);
  deck(f,side,9.318,back,upperSteps.far,B3,LAB3);
  deck(f,-3.329,1.484,-8.9,-6.18,B2,LAB2);
  deck(f,6.696,9.026,-8.9,-6.176,B2,LAB2);
  wall((side-3.33)/2,-9.185,-3.33-side,.139,B2,C3,ivory,'marble');
  wall(-5.293,back-.019,side*-1-3.35,.144,B2,C3,ivory,'marble');
  wall(4.509,back-.026,5.79,.155,B2,C3,ivory,'marble');

  for(const [y,c] of [[B2,C2],[B3,C3]]){
    const high=y===B3;
    for(const [u,w]of [[4.51,5.79],[-5.295,3.915]]){
      box('#625e55',u,y+.074,back+.06,w,.148,.048,'steel');
      box('#ddd9cb',u,c-.029,back+.074,w,.057,.067,'paint');
      shade(u,y+.003,back+.043,w+.355,.639,.491);
    }
    // Mosaic cylinders, circular collars and a metal kick band.
    for(const u of [-5.69,.188,7.173]){
      const v=-10.165,r=.336;
      round('#f4ecdb',u,(y+c)*.5,v,r,c-y,'mosaic');
      round('#6c706d',u,y+.052,v,r+.015,.104,'steel');
      round('#d4d2bd',u,c-.041,v,r+.036,.084,'steel');
      shade(u,y+.005,v,1.946,1.946,.588);
      shade(u,y+.006,v,.88,.88,.654);
      f.block(u,v,.611,.611,y-.137,c);
    }
    if(high){
      socialSet(f,{u:4.45,v:-13.847,y,w:4.897,d:1.015,style:'bench'});
      dial(f,4.037,y+2.579,back+.049);
      plaques(f,back+.056);
      fixedDoor(f,-5.435,y,back+.067,0,'315',wood,1.144);
      sign('Student Administration',-5.435,y+2.398,back+.162,2.329,.232);
      f.directory(-6.641,back+.121,y+1.56,0,['3    Blackett','315    Physics','311    Tutorials'],.973);
    }else{
      memorial(f,back+.059);
      dispensers(f);
    }
    // One double-sided suspended board on each floor at the lift opening.
    const t=-.883;
    sign(high?'Huxley    ↑      Lifts    ↑':'Lifts    ↑      LT2   ·   LT3    ↙',t,y+2.564,back+.158,2.977,.304);
    sign(high?'Foyer 366       LT1    ←':'Prince Consort Road    ↑',t,y+2.564,back+.095,2.977,.304,PI);
    for(const k of sides)box(nickel,t+k*1.251,(c+y+2.686)/2,back+.123,.018,c-y-2.686,.017,'steel');
  }
  // Tall glazed strip beneath the flights. The curtains and doors are
  // behind the tables, leaving the long axis to the lifts unobstructed.
  frostedWall(f,-5.298,-9.257,3.88,PI,B2,C2);
  frostedWall(f,-5.298,-9.257,3.88,PI,B3,C3);
  socialSet(f,{u:-.981,v:-7.838,y:B2,w:3.967,d:2.166,style:'lounge'});
  socialSet(f,{u:-2.901,v:-10.681,y:B2,w:3.721,d:2.377,style:'table'});
  f.directory(-5.195,-9.302,B3+1.617,PI,['3    Blackett Laboratory',
    '←    Lecture Theatre 1','Physics   ·   Tutorials    →'],3.087);
  serviceDoors(f);
  // A small two-line sign on the gallery fascia, with the name plate
  // set back on the lower soffit instead of across the entrance glazing.
  const blade=localWall(f,4.34,-6.693,-.36);
  blade.box('#1d2f47',0,4.144,-.022,.95,.312,.046,'paint');
  for(const u of [-.361,.361])blade.box(nickel,u,4.144,-.073,.052,.182,.113,'steel');
  blade.sign('↖    Main Walkway   ',0,4.219,.01,.936,.15);
  blade.sign('    Reception    →',0,4.073,.01,.936,.141);
  box('#ece9e0',4.361,3.812,-9.139,5.827,.405,.225,'paint');
  box('#8a7557',4.361,3.812,-9.021,2.45,.329,.026,'steel');
  f.sign('B L A C K E T T   L A B O R A T O R Y',4.361,3.812,-8.998,2.404,.291,0,'#463d34','#d8c7ab');
  f.ceiling(side,9.318,back,.119,C3,false);
  // Clerestory and the marble return frame the opening to the street.
  wall(-.919,-1.947,4.865,3.89,4.358,4.464,ivory,'marble');
  wall(-3.438,-1.947,.207,4.095,4.406,C3,ivory,'marble');
  // Square luminaires belong to the acoustic grid, including over the
  // open well. Avoid a second ceiling across the stair void.
  for(let j=0;j<2;j++){
    const h=j?C3:C2;
    for(let i=-2;i<=3;i++)for(let k=0;k<=(j?4:1);k++){
      const x=(.5+4*i)*.601,v=(-21.5+4*k)*.601;
      if(x>8.731||(j===0&&k===1&&[0,1,2].includes(i)))continue;
      box('#b2b1a8',x,h-.011,v,.599,.032,.599,'paint');
      box('#fffaf2',x,h-.03,v,.543,.023,.543,'lamp');
    }
  }
}

function eastRooms(f){
  const {box,sign,room,partition,screen}=f;
  const east=-19.067,front=-.709,divide=-9.32,rear=-13.906;
  const width=side-east,m=(side+east)/2;
  for(const [y,cap]of [[B2,C2],[B3,C3]]){
    const h=cap-y,high=y===B3;
    const name=high?'Blackett · Tutorial rooms':'Blackett · Student common room';
    room(east,side,rear,divide,y,name,high?oak:stone,high?'oak':'stone',h);
    room(east,side,divide,front,y,name,high?'#465879':'#50565a','carpet',h,!high);
    partition(east-.044,(front+rear)/2,.148,front-rear,y,h);
    if(!high)partition(m,front+.052,width,.139,y,h);
    partition(m,rear-.033,width,.137,y,h);
    partition(side+.054,(divide+front)/2,.136,front-divide,y,h);
    partition(side+.054,(back+rear)/2,.136,rear-back,y,h);
    screen({u:side,v:(divide+rear)/2,y,a:RIGHT,width:divide-rear,w:2.114,high:h,
      frame:'#413d35',swing:true,bothWays:true,title:name});
    sign(high?'311    Tutorial rooms':'Student common room',side+.104,y+2.474,(divide+rear)/2,2.788,.252,RIGHT);
    sign('Lifts    ·    Main entrance    ↑',side-.104,y+2.479,(divide+rear)/2,2.624,.252,-RIGHT);
    if(high){
      tutorialRoom(f,east,side);
      for(const [i,x]of [m-2.942,m+2.942].entries())physicsPosters(f,{u:x,v:rear+.049,y,w:3.98,seed:1+i});
      vitrine(f,{u:east+.039,v:-11.728,y,a:RIGHT,w:3.031,seed:2});
    }else{
      signsAndLight(f,east,front,y,cap);
      notices(f,m,y+1.491,rear+.059,0,'Physics',1.675,1.197,4);
      for(const x of [east+.713,side-.713])partition(x,divide,1.428,.132,y,h);
      for(const [i,x]of [m-2.94,m+2.94].entries()){
        socialSet(f,{u:x,v:-3.568,y,w:4.316,d:2.691,style:'table'});
        socialSet(f,{u:x,v:-7.316,y,w:4.46,d:2.475,style:'lounge'});
        vitrine(f,{u:x,v:rear+.036,y,w:3.71,seed:2*i});
      }
      f.directory(m,front-.083,y+1.648,PI,['Physics','Undergraduate common room'],3.253);
      bins(f,east+.479,y,-12.527,3,0);
    }
  }
}
function signsAndLight(f,east,front,y,cap){
  const h=cap-y;
  for(let i=0;i<6;i++){
    const v=front-1.191-i*1.243;
    f.box('#819da9',east+.049,y+h*.57,v,.035,h*.696,1.218,'gloss');
    for(const k of [-1,1])f.box('#e1dece',east+.079,y+h*.57,v+.594*k,.095,h*.697,.043,'steel');
    if(!f.low)for(let j=0;j<15;j++)f.box('#c6c5b8',east+.087,cap-.352-j*.049,v,.063,.027,1.172,'paint',{rx:.314});
  }
  f.box('#ebeadf',east+.088,y+.704,front-4.304,.214,.087,7.564,'paint');
  physicsPosters(f,{u:side-.036,v:-4.821,y,a:-RIGHT,w:4.89,seed:y===B3?2:0});
}

export function foyer(f){
  concourse(f);
  stairLighting(f);
  entrance(f);
  descent(f);
  redStair(f);
  balcony(f);
  f.flush('Blackett · 260, red stair and gallery 366');
  eastRooms(f);
  f.flush('Blackett · east teaching bay');
}

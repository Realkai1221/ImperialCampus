// Lift sizes and stops follow the two AccessAble building surveys. The
// two west cars share a compact reveal on the existing Level 2 Walkway.
import * as THREE from 'three';
import {studyKit} from './studyKit.js';
import {libFrame,sherFrame,cores,libraryLevels,sherfieldLevels,LIBRARY} from './studyPlan.js';

const libraryRooms=['','Welcome, café & Wolfson Suite','Silent study & computers',
  'Silent study & collections','Group study & wellbeing','Reading room & bridge'];
const westRooms=['','Queen’s Lawn & Tower Rooms','Walkway & Great Hall','Lecture theatres & library wing',
  'Student Space & archives','Student services & Blyth Gallery'];
const eastRooms=['East basement','East lobby & Tower Rooms','Walkway & Junior Common Room',
  'Teaching rooms','Professional services','Careers & student support'];

export const banks=[
  {name:LIBRARY,frame:libFrame,stops:libraryRooms,levels:libraryLevels,
    u:-10.6,v:-28.19,a:-Math.PI/2,width:7.133,depth:6.1,doors:[-1.066,1.066],
    w:1.07,d:1.27,opening:.914},
  {name:'Sherfield West',frame:sherFrame,stops:westRooms,levels:sherfieldLevels,
    u:cores[0],v:-12.45,a:0,width:3.054,depth:3.38,doors:[-.757,.757],
    w:1.74,d:1.62,opening:.98},
  {name:'Sherfield East',frame:sherFrame,stops:eastRooms,levels:sherfieldLevels,
    u:cores[1],v:-12.45,a:0,width:3.054,depth:3.38,doors:[0],
    w:1.96,d:1.48,opening:1.18},
];
const sides=[-1,1],light='#d2d2cb',dark='#414549',silver='#b2b6b6';
function point(bank,x,z){
  const {u,v,a}=bank;
  return [u+Math.cos(a)*x+Math.sin(a)*z,v+Math.cos(a)*z-Math.sin(a)*x];
}
function leaves(f,put,a,width,x,z,inner=false){
  const gap=width/2,travel=gap+.038;
  const panels=sides.map(s=>f.moving(()=>{
    put(inner?'#d6d8d3':silver,x+s*gap/2,f.y+1.076,z,gap,2.146,.038,'steel');
    put(dark,x+s*.006,f.y+1.075,z+(inner?-.019:.019),.012,2.147,.006,'steel');
    put(light,x+s*(gap-.012),f.y+1.075,z,.014,2.148,.043,'steel');
  }));
  return t=>panels.forEach((move,i)=>{
    const dx=t*travel*sides[i];
    move(Math.cos(a)*dx,0,-Math.sin(a)*dx);
  });
}

// The back and sides conceal the riser, with a separate face which is
// open at the thresholds. The lift controller alone crosses this solid.
export function landingDoors(f){
  const {world,level:l,y,h,block,sign}=f;
  for(const bank of banks){
    if(bank.frame!==f.frame)continue;
    const {u,v,a,width:w,depth:d,doors,opening:g,stops}=bank;
    const put=f.span(u,v,a),back=point(bank,0,-d*.5);
    block(...back,w,d,y-.075,y+h,a);
    const face=(l,r,base=0)=>put('#edeae1',(l+r)/2,y+(h+base)/2,-.049,r-l,h-base+.017,.098);
    if(!stops[l]){face(-w*.5,w*.5); }
    else{
      let start=-w*.5;
      for(const x of doors){
        face(start,x-g/2);face(x-g/2,x+g/2,2.151);
        start=x+g/2;
        put(silver,x,y+.011,.032,g+.116,.022,.343,'steel');
        for(const s of sides){
          put(dark,x+s*(g*.5+.054),y+1.115,-.024,.108,2.231,.288,'steel');
          put(light,x+s*(g*.5+.056),y+1.096,.117,.114,2.192,.024,'steel');
          put('#808685',x+s*(g*.5+.005),y+1.096,.117,.017,2.192,.029,'steel');
        }
        put(light,x,y+2.196,-.026,g+.227,.116,.312,'steel');
        put(silver,x,y+2.375,.042,.402,.172,.052,'steel');
        const [sx,sz]=point(bank,x,.084);
        sign(String(l),sx,y+2.375,sz,.262,.143,a,'#102320','#86f6cd');
        const open=leaves(f,put,a,g,x,-.038);
        world.studyLift.register(bank,l,x,open);
      }
      face(start,w*.5);
      const p=doors.length===1?.938:0;
      put('#959c9a',p,y+1.094,.026,.155,.398,.052,'steel');
      for(const s of sides){
        put('#343f42',p,y+1.094+s*.073,.057,.085,.082,.012);
        const [x,z]=point(bank,p,.069);
        sign(s>0?'▲':'▼',x,y+1.095+s*.073,z,.068,.062,a,'#20262a','#d1f6e8');
      }
      if(f.library||doors.length===1){
        const x=f.library?-2.569:-1.033;
        const [sx,sz]=point(bank,x,.064);
        sign('Lifts',sx,y+1.904,sz,.673,.17,a);
        sign(String(l),sx,y+1.556,sz,.673,.509,a,'#fdfdf9','#214976');
        for(let j=0;j<5;j++)sign((j+1)+'    '+stops[j+1],sx,y+1.24-j*.081,sz,.673,.081,a,'#fafaf7','#16263b');
      }
    }
    put('#e7e5df',0,y+h*.5,-d+.068,w,h,.136);
    for(const s of sides)put('#edeae2',s*(w*.5-.046),y+h*.5,-d*.5,.092,h,d);
    put('#e4e4de',0,y+h-.013,-d*.5,w,.026,d);
  }
}

// Build each car once in its own metres. Even when the camera turns
// inside, the closed car provides a continuous wall through the slabs.
function cabin(world,bank){
  const node=new THREE.Group(),{w,d,opening:g}=bank;
  const f=studyKit({world,node,cabin:true,frame:bank.frame,level:0,library:true,
    y:0,h:2.282,night:{value:0},low:world.quality==='low'});
  const {box,sign,round,beam}=f;
  box('#434e59',0,-.031,-d/2,w+.092,.092,d+.102,'fleck');
  box('#dddcd6',0,2.313,-d/2,w+.112,.084,d+.104,'steel');
  for(const s of sides){
    const x=s*(w*.5+.024);
    box('#bec0bf',x,1.143,-d*.5,.048,2.286,d,'steel');
    box('#858988',x-s*.028,.071,-d*.5,.012,.141,d,'steel');
    for(let i=1;i<4;i++)box('#656869',x-s*.024,1.145,-d*i/4,.008,2.29,.006);
    box('#e7e5d9',s*w*.272,2.258,-d/2,.176,.04,d-.165,'steel');
    box('#fffdeb',s*w*.272,2.236,-d/2,.137,.009,d-.204,'lamp');
    box(silver,s*(w+g)*.25,1.133,-.053,(w-g)*.5,2.259,.059,'steel');
    const r=x-s*.088;
    beam('#c2c8c6',[r,.901,-.221],[r,.901,-d+.175],.024);
    for(const z of [-.224,-d+.173])beam(dark,[x,.901,z],[r,.901,z],.017);
  }
  const mirror=bank.stops[0]==='';
  if(mirror){
    for(const [bottom,top] of [[0,1.001],[2.117,2.284]]){
      box('#bcbdba',0,(bottom+top)*.5,-d-.031,w+.096,top-bottom,.063,'steel');
    }
    for(const s of sides)box(silver,s*(w*.5-.031),1.559,-d-.031,.063,1.116,.063,'steel');
    box('#739aa3',0,1.559,-d+.005,w-.125,1.116,.009,'glass');
  }else{
    box('#bcbdba',0,1.142,-d-.031,w+.096,2.284,.063,'steel');
    box('#193856',0,1.527,-d+.026,1.053,.872,.052);
    sign('Sherfield Building',0,1.824,-d+.069,.94,.134,0,'#14386a');
    for(let i=0;i<6;i++)sign(i+'     '+bank.stops[i],0,1.183+i*.094,-d+.068,.94,.093,0,
      i%2?'#e0e8ed':'#fcfbf8','#20364e');
  }
  beam(light,[-w*.484,.903,-d+.069],[w*.484,.903,-d+.069],.024);
  box('#c7c8c2',0,2.214,-.062,g+.016,.148,.123,'steel');
  box('#22272b',0,2.196,-.137,.456,.113,.03);
  // A small moving LED indicator faces the passenger.
  const digit='abcdef bc abdeg abcdg bcfg acdfg'.split(' ');
  const segments=['a','b','c','d','e','f','g'].map((id,i)=>{
    const z=-.16,hor=i===0||i===3||i===6,dx=[0,1,1,0,-1,-1,0][i],dy=[2,1,-1,-2,-1,1,0][i];
    return f.moving(()=>box('#87f8d0',dx*.018,2.196+dy*.018,z,hor?.029:.005,hor?.005:.029,.004,'lamp'));
  });
  const side=w*.5-.018;
  box('#6b7376',side,1.313,-.422,.032,.693,.23,'steel');
  for(let j=0;j<6;j++){
    if(!bank.stops[j])continue;
    const z=-.483+(j%2)*.122,y=1.113+.124*Math.floor(j/2);
    round('#ccd0cb',side-.023,y,z,.036,.026,'steel',{rz:Math.PI/2});
    sign(String(j),side-.041,y,z,.05,.048,-Math.PI/2,'#424b4e');
  }
  sign('Lift',side-.024,1.546,-.422,.178,.076,-Math.PI/2);
  const open=leaves(f,f.span(0,0,0),0,g,0,-.118,true);
  f.finish();node.name=bank.name+' · lift car';
  if(mirror){
    // The reflected half of the car shares its doors, handrails and
    // lights with the moving half. No second camera or render target.
    const reflection=node.clone();
    reflection.name='Reflection';
    node.children.forEach((mesh,i)=>{
      if(mesh.isInstancedMesh)reflection.children[i].instanceMatrix=mesh.instanceMatrix;
    });
    reflection.position.z=-2*d;reflection.scale.z=-1;
    const blind=new THREE.Mesh(new THREE.PlaneGeometry(w,2.29),
      new THREE.MeshBasicMaterial({color:'#899397',side:THREE.DoubleSide}));
    blind.position.set(0,1.14,-2*d);
    node.add(reflection,blind);
  }
  return {node,move(y,t){
    node.position.y=y;open(t);
    let l=0;
    for(let i=1;i<bank.levels.length;i++)if(y>=(bank.levels[i-1]+bank.levels[i])/2)l=i;
    segments.forEach((move,i)=>move(0,0,digit[l].includes('abcdefg'[i])?0:.042));
  }};
}

const ease=THREE.MathUtils.smoothstep;
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function passengerLifts(world){
  const group=new THREE.Group(),landings=[],cars=new Map();
  group.name='Passenger lifts';
  let ride;
  function byCar(p){
    if(!ride)return false;
    const q=ride.car.node.position;
    return Math.hypot(p.x-q.x,p.z-q.z)<2.7&&p.y>=q.y&&p.y<q.y+2.32;
  }
  (world.interiors??=[]).unshift({group,enclosed:p=>!!ride?.closed&&byCar(p),
    prepare(p){group.visible=!!ride&&byCar(p);}});
  function call(pos){
    if(ride)return;
    for(const bank of banks){
      const [u,v]=bank.frame.local(pos.x,pos.z);
      const x=(u-bank.u)*Math.cos(bank.a)-(v-bank.v)*Math.sin(bank.a);
      const z=(v-bank.v)*Math.cos(bank.a)+(u-bank.u)*Math.sin(bank.a);
      if(z<.11||z>2.118||Math.abs(x)>(bank.doors.length===2?1.469:1.2))continue;
      const l=bank.levels.findIndex((h,i)=>bank.stops[i]&&Math.abs(pos.y-h)<.235);
      if(l<0)continue;
      const axis=bank.doors.length===2&&x>0?bank.doors[1]:bank.doors[0];
      return {u,v,bank,l,axis};
    }
  }
  function place(player,bank,u,v,y){
    const [x,z]=bank.frame.at(u,v);
    player.place(x,z,y);
    player.onGround=true;
    if(ride)ride.last.copy(player.pos);
  }
  function finish(){
    ride.origin.open(0);ride.dest.open(0);ride.car.node.visible=false;ride=null;
  }
  return {
    register(bank,level,x,open){
      landings.push({bank,level,x,open});
      if(cars.has(bank))return;
      const car=cabin(world,bank);
      car.node.visible=false;group.add(car.node);cars.set(bank,car);
    },
    call,
    get inside(){return !!ride&&ride.t>.37&&ride.t<ride.end-.37;},
    prompt(pos){
      if(ride)return ride.bank.name+' · Level '+ride.dest.level;
      return call(pos)?'<kbd>E</kbd> Choose a floor':'';
    },
    start(){return !!ride;},
    go(player,level,instant=false,rig){
      const m=call(player.pos);
      if(!m||level===m.l||!Number.isInteger(level))return false;
      const {bank,axis,l}=m;
      const find=i=>landings.find(s=>s.bank===bank&&s.level===i&&s.x===axis);
      const origin=find(l),dest=find(level);
      if(!origin||!dest)return false;
      player.setRiding(false);
      const yaw=bank.frame.a+bank.a+Math.PI;
      const exit=point(bank,axis,1.376);
      const target=bank.levels[level];
      if(instant){
        place(player,bank,...exit,target);
        if(rig)rig.yaw=yaw;
        return true;
      }
      const car=cars.get(bank),at=point(bank,axis,0);
      const [x,z]=bank.frame.at(...at);
      const start=bank.levels[l];
      car.node.position.set(x,start,z);car.node.rotation.y=yaw-Math.PI;
      car.node.visible=true;car.move(start,0);
      const duration=.941+Math.abs(start-target)*.102;
      ride={...m,t:0,last:player.pos.clone(),origin,dest,start,target,car,
        board:point(bank,axis,.886),centre:point(bank,axis,-bank.d*.552),exit,
        end:4.231+duration,turn:rig?angle(yaw-rig.yaw):0,rotated:0};
      return true;
    },
    update(player,dt,rig){
      if(!ride)return false;
      const {u,v,bank,start,target,car,origin,dest,board,centre,exit,end,last}=ride;
      if(player.pos.distanceToSquared(last)>.0025){finish();return false;}
      const t=ride.t+=dt;
      const line=ease(t,0,.66),enter=ease(t,.693,1.542),out=ease(t,end-1.536,end-.672);
      const open=ease(t,.19,.678)-ease(t,1.596,2.067);
      const leave=ease(t,end-2.067,end-1.596)-ease(t,end-.669,end-.18);
      origin.open(open);dest.open(leave);
      const y=start+(target-start)*ease(t,2.098,end-2.098);
      ride.closed=t>=2.069&&t<end-2.069;
      car.move(y,open+leave);
      // Keep manual turns additive during the automatic turn to the exit.
      if(rig){
        const turn=ride.turn*ease(t,1.572,end-1.75);
        rig.yaw+=turn-ride.rotated;ride.rotated=turn;
      }
      const p=(n,i)=>n+(board[i]-n)*line+(centre[i]-board[i])*enter+(exit[i]-centre[i])*out;
      place(player,bank,p(u,0),p(v,1),y);
      if(t>=end)finish();
      return true;
    }
  };
}

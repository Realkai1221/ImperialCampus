// The Computing noticeboard places 225 in a daylit corner reached by
// corridor. Fit the unnumbered northwest room of the public L2 plan to
// the Queen’s Gate bays. Seat count is from CSG, row arrangement inferred.
import {labU as U,cornerLab as lab} from './huxleyPlan.js';
import {computerRow} from './huxleyDesks.js';
import {fixedDoor,panelDoor,notices,RIGHT} from './huxleyFit.js';
import {projection,projector} from './huxleySeating.js';

const sides=[-1,1],white='#e2e2db',blue='#184679',trim='#545961',steel='#c5cac8';
const {north,south,east,west,door,cross,other,passage}=lab;

function windowWall(f){
  const {lobby:y,lo,box,block,shade}=f;
  const cy=2.471,b=cy-.483,t=cy+.483;
  const panel=(x,w,a,b)=>box(white,x,(a+b)/2,-.063,w,b-a,.441,'paint');
  block((north+south)/2,west+.058,south-north,.121,y-.23,lo);
  for(let j=0;j<4;j++){
    const u=-43.01+(j+.5)*3.17;
    for(const k of sides){
      panel(u+1.034*k,1.101,y-.041,lo);
      box('#82857c',u+.484*k,cy,.144,.046,1.031,.138,'steel');
      box(steel,u,cy+.484*k,.144,1.01,.057,.139,'steel');
    }
    panel(u,.971,y-.041,b);
    panel(u,.971,t,lo);
    box('#98acbd',u,cy,.112,.936,.922,.021,'glass');
    box('#d7cfc3',u,b-.018,-.103,1.164,.053,.559,'stone');
    box('#5b6062',u,y+.07,-.291,3.17,.14,.037,'paint');
    // Panel radiators below the window recesses, with a projecting valve.
    box('#c3c5be',u,y+.457,-.365,1.269,.623,.118,'paint');
    for(let k=-8;k<=8;k++)box('#d8d6cd',u+k*.071,y+.455,-.419,.056,.563,.042,'paint');
    box(steel,u+.683,y+.638,-.371,.21,.043,.036,'steel');
    box('#efeee8',u+.763,y+.659,-.371,.075,.144,.074,'paint');
    shade(u,y+.004,-.38,2.017,.564,.481);
    box('#999d99',u,t+.064,-.284,1.11,.116,.124,'steel');
    const count=[5,1,3,7][j];
    for(let k=0;k<count;k++)box('#c5c7bf',u,t-k*.044,-.197,.941,.026,.067,'paint',{rx:-.22});
    if(!f.low)for(const k of sides)box('#837f72',u+k*.279,t-count*.022,-.224,.005,count*.044,.006,'steel');
  }
}

export function westLab(f){
  const {lobby:y,lo,wall,sign,block,box}=f;
  const at=(u,v,w,d)=>{
    wall(u,v,w,d,y,lo,white);
    box(trim,u,y+.064,v,w+.016,.128,d+.016,'paint');
  };
  const along=(a,b,v)=>at((a+b)/2,v,b-a,.141);
  const end=(u,v,w)=>at(u,(v+w)/2,.174,w-v);
  function entry(u,v,w,angle,title,back){
    const head=y+2.282;
    box(white,u,(lo+head)/2,v,w+.175,lo-head,.137,'paint');
    block(u,v,w+.173,.133,head,lo);
    panelDoor(f,{x:u,y,z:v,w,a:angle,title,colour:blue});
    sign(back,u,y+2.449,v-.125*Math.cos(angle),1.266,.219,angle+Math.PI);
  }
  along(north,door-.714,east);
  along(door+.714,U(317),east);
  along(U(111),cross-.764,other);
  along(cross+.764,U(317),other);
  end(U(111),other,east);
  end(south,east,west);
  end(north,east,west);
  entry(door,east,1.26,Math.PI,'225    Computing lab','Reception    →');
  entry(cross,other,1.36,0,'221','225    ←');
  windowWall(f);
  // Keep the sightline straight from the reception lobby to the last
  // cross-corridor. The door on the right returns to the social room.
  fixedDoor(f,U(111)+.089,y,passage,RIGHT,'','#ad8367',.974);
  fixedDoor(f,U(185),y,east-.078,Math.PI,'','#a68461',.986);
  fixedDoor(f,U(283),y,east-.078,Math.PI,'','#a68461',.986);
  notices(f,U(214),y+1.539,east-.083,Math.PI,'Department of Computing',2.571,1.107,3);
  notices(f,U(291),y+1.583,other+.084,0,'Teaching labs',1.88,1.054,4);
  sign('←   225',U(111)+.093,y+2.486,passage,1.204,.219,RIGHT);
  sign('Reception    ↑',U(302),y+2.426,passage,1.416,.181,-RIGHT);
  sign('225    ↑',U(302)+.018,y+2.426,passage,1.416,.181,RIGHT);
  for(const v of [passage-.551,passage+.551])box(steel,U(302),lo-.159,v,.012,.347,.014,'steel');
  // A continuous luminaire datum in the narrow passage.
  for(let j=0;j<7;j++){
    const x=U(127+29*j);
    box('#969d9e',x,lo-.011,passage,1.198,.034,.294,'steel');
    box('#fff8ef',x,lo-.031,passage,1.151,.014,.255,'lamp');
  }
  for(const v of [-1.835,-5.417]){
    for(const k of sides){
      const a=k>0?0:Math.PI,seed=22500+(v< -3?20:0)+(k<0?10:0);
      computerRow(f,{u:-38.3975,v:v+.374*k,y,a,n:7,depth:.716,pitch:.919,seed});
      computerRow(f,{u:-32.0825,v:v+.374*k,y,a,n:3,depth:.716,pitch:.887,seed:seed+7});
    }
  }
  projection(f,north+.099,y+1.575,-3.679,RIGHT,2.747,1.437,true,'slide-wave');
  projector(f,north+2.87,lo,-3.677,-RIGHT);
  notices(f,south-.105,y+1.653,-3.82,-RIGHT,'225    Department of Computing',2.615,1.04,7);
  f.flush('Huxley · West corridor and Lab 225');
}

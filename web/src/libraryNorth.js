// The room list and internal angles come from different public guides.
// Retain the oblique island and the splayed corridor on Level 3. The
// adjoining seminar-room numbers are estimates within that footprint.
import {board,display,lectern,meeting} from './seminar.js';
import {sectionsRot} from './studyWalls.js';
import {teachingBlock} from './studyPlan.js';
const half=Math.PI/2,pi=Math.PI,slate='#445c6c',blue='#274e84',ash='#c49f7a',teal='#386966';

export function libraryOffices(f){
  const {y,h,wall,box,partition,desk,sign,door}=f;
  // Level 2 is a staff office on the far side of the central stair and
  // the training room. Retain the perimeter and generic desks behind
  // the windows without opening a visitor route through this floor.
  wall(18.501,-28.697,5.917,12.413,y-.07,y+h,'#e1ded3');
  wall(-1.91,-24.53,5.098,15.983,y-.06,y+h,'#e4e2db');
  for(const x of [2.28,8.771,15.196])for(const v of [-43.673,-37.143,-30.512,-23.662,-16.969]){
    if(x>14&&v> -35&&v< -22.49)continue;
    box('#dfdfdb',x,y+h/2,v,.397,h,.406);
  }
  for(let j=0;j<7;j++){
    const x=-4.5+j*3.719;
    partition(x+1.854,-44.616,3.708,.114);
    partition(x+3.719,-46.433,.116,3.634);
    door(x+1.027,-44.533,0,1.131,'',ash,false);
    f.table(x+1.846,-47.631,0,2.544,.74);
    f.chair(x+2.054,-46.92,0,slate);
  }
  for(const x of [-1.09,5.641,12.077,18.355])for(const v of [-40.278,-34.564,-26.655,-20.379,-13.766]){
    if((x<0&&v> -34&&v< -16)||(x>15&&v> -36&&v< -21))continue;
    if(v===-13.766)desk(x,v,pi,4,{pitch:1.218,ink:slate,wood:true});
    else {
      f.table(x,v,0,4.674,1.444,'#e4dac5');
      for(const i of [-1,1])for(const s of [-1,1]){
        box('#32363a',x+i*1.143,y+1.086,v+s*.184,.581,.337,.068);
        box('#595a5a',x+i*1.143,y+.839,v+s*.184,.087,.237,.069);
        f.chair(x+i*1.143,v+s*.95,s>0?0:pi,'#4a565c','sled');
      }
    }
  }
  partition(-2.433,-15.463,4.116,.118);
  door(-4.399,-16.656,half,1.389,'Library staff','#667788',false);
  sign('Library Services',.765,y+1.582,-23.188,2,.367,half);
  f.label(-4.43,21.4,-48.16,-11.23,'Library · Staff offices');
}

function island(f){
  const {box,block,desk,y,h,door,sign}=f;
  // The two large rooms are divided by a retractable partition. They
  // can be advertised together as S303A/B. In the simulator they are
  // furnished separately, with a passage through one end of the divider.
  const {angle,centre,left,right,along,codes}=teachingBlock;
  const point=(x,z)=>teachingBlock.point(x,z);
  const put=f.span(...centre,angle);
  function part(x,z,w,d,ink='#eeeae4'){
    const [u,v]=point(x,z);
    put(ink,x,y+h*.5,z,w,h,d);
    put('#696a69',x,y+.071,z,w+.012,.142,d+.012,'steel');
    block(u,v,w,d,y-.076,y+h,angle);
  }
  part(.003,left,19.062,.143);
  for(const x of [along[0],along[1],along[3]])part(x,-.003,.139,right-left);
  part(along[2],-.924,.114,7.653,'#c3bbaa');
  for(let j=0;j<9;j++)put('#747a7a',along[2],y+h/2,-4.626+j*.931,.13,h,.021,'steel');
  for(let i=0;i<3;i++){
    const a=along[i],b=along[i+1],mid=(a+b)/2,w=b-a;
    const lead=i===2?a+1.054:b-1.07;
    const code=codes[i];
    for(const [x0,x1] of [[a,lead-.78],[lead+.78,b]])part((x0+x1)/2,right,x1-x0,.126);
    const [u,v]=point(lead,right);
    door(u,v,angle,1.56,code,ash);
    const [p,r]=point(mid,left+.093);
    display(f,p,r,angle,i===0?1.923:2.823,i!==0);
    const [x0,v0]=point(a,left),[x1,v1]=point(b,right);
    f.label(x0-.444,x1+.412,v0+.446,v1-.476,'ASL '+code);
    put(i===1?'#6c6971':'#60676b',mid,y-.001,0,w-.139,.009,9.36,'carpet');
    if(!i){
      const [x,z]=point(mid,0);
      meeting(f,x,z,angle+half,14,slate,1.281);
    }else{
      const [u,v]=point(mid+(i===1?-1:1)*2.01,-3.32);
      lectern(f,u,v,angle,code);
      for(let j=0;j<4;j++){
        const [x,z]=point(mid+(i===2?.481:-.413),-1.887+1.378*j);
        desk(x,z,angle,i===2?8:7,{pitch:.693,ink:i===2?slate:teal,seed:473+i+j,wood:true});
      }
    }
    const [x,z]=point(mid,right+.14);
    sign('ASL   ·   '+code,x,y+1.536,z,1.319,.361,angle,blue);
  }
}

function humanities(f){
  const {y,h,partition,door,desk,box,sign}=f;
  // The entrance is from Sherfield. The reading-room door at the other
  // end is closed, so the silent study floor never acts as a shortcut.
  f.wall(18.783,-26.574,5.479,9.006,y-.108,y+h,'#dedcd7');
  f.wall(19.19,-19.475,4.536,5.192,y-.087,y+h,'#dedcd7');
  door(15.942,-24.715,-half,1.127,'Staff',ash,false);
  for(const z of [-25.294,-22.78])box('#4a5154',15.981,y+.292,z,.121,.621,1.282,'steel');
  f.wall(-1.383,-23.72,6.153,12.47,y-.119,y+h,'#e4e1da');
  door(1.778,-21.512,half,1.188,'Toilets','#8d8d89',false);
  for(const z of [-23.608,-19.061])door(1.801,z,half,1.13,'',ash,false);
  for(const [i,code]of ['313','315'].entries()){
    const u=4.795+i*6.212,v=-20.604;
    partition(u-3.101,v,.121,7.776);
    if(i===1)partition(u+3.101,v,.124,7.776);
    // Doors off the bright outer passage and wall-mounted display.
    f.glaze(u-.929,-16.735,0,4.324);
    door(u+2.138,-16.735,0,1.813,code);
    partition(u,-24.481,6.231,.117);
    display(f,u,-24.385,0,2.444);
    f.label(u-3.058,u+3.085,-24.393,-16.767,'ASL '+code);
    for(let j=0;j<3;j++)desk(u-.433,-22.596+1.713*j,0,5,{pitch:.814,ink:i?teal:blue,seed:34+j});
    board(f,u-3.015,-20.515,half,3.707);
    sign(code,u-1.723,y+1.546,-16.636,.658,.344);
  }
  // Perimeter room doors and perimeter worktops. Only the teaching
  // spaces have public interiors. Side offices end at the door leaf.
  partition(8.488,-44.035,26.008,.135);
  for(let j=0;j<7;j++){
    const x=-4.5+3.707*j;
    partition(x+3.707,-46.143,.119,4.212);
    door(x+2.377,-43.94,0,1.152,'',ash,false);
    f.table(x+1.637,-47.51,0,2.015,.818);
  }
  for(const [code,x0,x1,z0,z1]of [['316',-4.48,-.251,-43.922,-36.98],['318',-4.48,-.251,-36.98,-29.932]]){
    const u=(x0+x1)/2,v=(z0+z1)/2;
    sectionsRot(f,x1,z0,z1,[[v+1.108,1.573]]);
    door(x1,v+1.108,half,1.573,code);
    partition(u,z1,x1-x0,.117);
    meeting(f,u,v,half,10,slate,1.158);
    display(f,x0+.123,v,half,1.62);
    f.label(x0+.09,x1-.09,z0+.066,z1-.066,'ASL '+code);
  }
  f.sofa(16.484,-19.868,-half,3,teal);
  f.sofa(3.904,-24.996,pi,3,slate);
  sign('S303A   ·   S303B   →',15.939,y+1.651,-27.65,2.988,.292,-half);
  sign('Sherfield    ↑',18.677,y+2.615,-13.676,2.104,.302,-half);
  for(const v of [-14.555,-12.786])f.round('#717378',18.677,y+2.973,v,.015,.435);
  door(-4.403,-13.5,half,2.024,'Library','#76859b',false);
  f.label(-4.403,21.49,-16.546,-11.284,'ASL · Sherfield Level 3 link');
}

export function libraryTeaching(f){
  island(f);humanities(f);
}

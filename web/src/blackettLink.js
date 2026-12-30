// +u points west along Prince Consort Road. The side approach passes the
// south wall of the small building in the service court on the east.
import * as THREE from 'three';
import {cutRooms} from './openings.js';
import {exteriorInView} from './visibility.js';
import {hallKit} from './rooms.js';
import {RIGHT,notices,fixedDoor,localWall} from './huxleyFit.js';
import {physicsFrame as building,lowerGround,MAIN as LAB,FLOORS,LAB2 as name2,LAB3 as name3,
  B2 as low,B3 as high,C2 as lo,WEST as west,rampAxis,wallEnd,tutorial} from './blackettPlan.js';
import {serviceCore} from './blackettCore.js';
import {foyer} from './blackettFoyer.js';
import {mainTheatre,lowerTheatres} from './blackettTheatres.js';
import {physicsLighting} from './blackettLight.js';
import {courtPassages} from './blackettCourt.js';
import {polishedFloors} from './reflections.js';

const PI=Math.PI,sides=[-1,1],roof=7.183;
const nickel='#a5a9a7',paper='#f4f0e9',wood='#a37256',slate='#505154';

export function prepareBlackett(data){
  if(data.blackett||!data.entrances?.some(e=>e.n===LAB))return;
  // The north wall of Huxley is rebuilt storey by storey in huxleyLink.
  // Keep its source outlines available until then.
  const records=data.buildings.filter(b=>data.facades[b.fs]?.name==='Huxley Building');
  cutRooms(data,building,c=>records.some(({r})=>r[0][0]===c.p[0]&&r[0][1]===c.p[1]));
  lowerGround(data);
  // An inferred crown in the doorway is absent from the foyer photographs.
  for(let i=data.trees.length-4;i>=0;i-=4){
    const [u,v]=building.local(data.trees[i],data.trees[i+1]);
    if(Math.hypot(u-11.33,v+22.534)<.26)data.trees.splice(i,4);
  }
  const e=data.entrances.find(e=>e.n===LAB);
  [e.x,e.z]=building.at(5.492,.305);
  e.a=building.a;
  data.blackett=true;
}

function sideAccess(f){
  const {world,wall,box,round,beam,surface,divider,block,sign,floor,room,partition}=f;
  const right=-9.38,z=rampAxis,y=low,x=-10.577,base=-26.003,end=x-1.591;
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
  partition(west+.049,(wallEnd-25.597)/2,.122,2.324,y,lo-y);
  fixedDoor(f,-1.158,y,-25.522,0,'',wood,1.183);
  notices(f,-5.734,y+1.548,-25.531,0,'Department of Physics',2.804,1.123,3);
  sign('←    Lifts',right-.587,y+2.367,wallEnd-.083,1.093,.208,PI);
  f.directory(.837,-25.514,y+1.425,0,['2    Blackett','←    Side entrance','Lifts and main entrance']);
}

function link(f){
  const {wall,box,block,room,partition,divider,sign}=f;
  const right=-1.35,y=high,a=-47.611,b=-50.293,x=1.379,p=-6.773,q=-4.33,v=-64.111;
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
  divider(.014,-32.406,y,0,x-right,1.602,'Huxley Building    ↑','#603b55',roof-y);
  divider(-5.551,-56.312,y,0,q-p,1.715,'Huxley Building    ↑',wood,roof-y);
  sign('Blackett   ·   Lifts    ↑',0,y+2.364,-32.502,2.013,.226,PI);
  sign('←    Huxley Building',.031,y+1.541,b+.047,2.027,.274);
  sign('←    Lifts',-5.462,y+1.551,a-.042,1.667,.247,PI);
  sign('Huxley Building    →',p+.064,y+1.541,-48.96,1.893,.244,RIGHT);
  sign('Lifts    →',x-.064,y+1.541,-48.96,1.231,.244,-RIGHT);
  sign('Blackett   ·   Lifts    ↑',-5.54,y+2.364,-56.418,2.013,.226,PI);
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
    label:LAB,profile:'blackett',lobby:low,Y:high-.224,
    glassSoffit:'vCase.y<.09?.094:(vCase.y<4.016?4.012:(vCase.z< -23.2?7.183:7.648))',
    lighting:physicsLighting
  });
  lowerTheatres(f);
  serviceCore(f);
  courtPassages(f);
  mainTheatre(f);
  foyer(f);
  sideAccess(f);
  link(f);
  world.blackettLevels=FLOORS;
  const group=f.install();
  const lobby=(u,v)=>u<9.32||v< -14.52;
  polishedFloors(f,[
    {y:FLOORS[1],bounds:[-3.79,3.79,-15.54,-.634],includes:(_,v,y)=>y<.104},
    {y:low,bounds:[-7.24,26.94,-18.94,-4],includes:(u,v,y)=>y<4.79&&lobby(u,v)},
    {y:high,bounds:[-7.24,20.08,-18.94,-.59],includes:(u,v,y)=>y>4.79&&y<7.66&&lobby(u,v)}
  ]);
  world.blackettFloor=f.floorAt;
  const inCourt=(u,v)=>v> -14.46||u>6.95;
  const outside=exteriorInView(f.at,[
    [.23,.184,8.12,.184,1.43,7.87,(u,v)=>v> -14.46||u> -3.51],
    [9.02,-18.94,20.27,-18.94,low,7.82,inCourt],
    [20.03,-18.68,27.48,-18.68,low,4.17,(u,v,y)=>y<4.4&&inCourt(u,v)],
    [-10.75,-25.64,-10.75,-23.21,low,2.86,(u,v,y)=>v< -19.76&&u<1.94&&y<4.4],
  ]);
  const tutorialWindows=exteriorInView(f.at,[
    [tutorial.left,0,tutorial.right,0,tutorial.sill,tutorial.head]
  ]);
  const lectureExit=exteriorInView(f.at,[
    [9.17,-13.57,9.17,-10.9,high,7.1],[9.17,-4.23,9.17,-1.57,high,7.1],[23,-14.57,25.7,-14.57,low,3.19,(_,v,y)=>v< -12.67||y<3.39]
  ]);
  // Keep the scene outside the front glazing. In the basement and
  // behind opaque returns the campus can be skipped in its entirety.
  (world.interiors??=[]).push({group,prepare({x,y,z}){
    const [u,v]=building.local(x,z);
    // From the rear stair there is a line of sight down past the
    // landing. Elsewhere the slab completely masks the lower theatres.
    const basement=y<.61||(y<3.98&&u> -10&&u< -5.08&&v< -14.1&&v> -22.8);
    for(const mesh of f.below)mesh.visible=basement;
    f.lectureRows.visible=y>.11&&y<8.94&&u> -3.1&&u<29&&v> -24&&v<3.55;
  },inLink({x,y,z}){
    if(y<=high||y>=roof||x< -159||x> -141||z< -100||z> -73)return false;
    const [u,v]=building.local(x,z);
    return v< -42&&v>=-64.11&&u> -6.773&&u<1.379&&f.floorAt(x,z,y)===high;
  },enclosed({x,y,z},camera){
    if(y>7.65||y< -5.84||x< -188||x> -133||z< -146||z> -90)return false;
    const [u,v]=building.local(x,z);
    if(v< -44||v>-.56||f.floorAt(x,z,y)==null)return false;
    if(y<.094)return true;
    if(u< -10.21&&v> -14.1&&y>high)return !tutorialWindows(camera,u,v);
    if(u>9.58&&v> -14.35&&!lectureExit(camera,u,v))return true;
    if(u>10.942&&v> -12.73||u< -8.19&&v> -13.89)return true;
    if(v< -28&&u> -1.35&&u<1.38&&y>high)return true;
    if(v< -18.65&&u>8.75||u< -10.11&&v<wallEnd)return false;
    return v> -26&&!outside(camera,u,v);
  }});
  return group;
}

import * as THREE from 'three';
import {studyKit} from './studyKit.js';
import {roomSight,wingCulling} from './studySight.js';
import {libFrame,sherFrame,libraryLevels,sherfieldLevels,libraryHeights,sherfieldHeights,LIBRARY,SHERFIELD,
  except,mainStair,backStair,bridge,cores,sherStair,entry,atrium,theatreVoids,lectureRooms} from './studyPlan.js';

export function floorSection(world,library,build){
  const frame=library?libFrame:sherFrame,{local,at}=frame;
  const levels=library?libraryLevels:sherfieldLevels;
  const heights=library?libraryHeights:sherfieldHeights;
  const name=library?LIBRARY:SHERFIELD;
  const group=new THREE.Group(),night={value:0},low=world.quality==='low';
  group.name=name+' · interior';
  group.position.set(frame.x,0,frame.z);group.rotation.y=frame.a;
  world.nightHooks.push(t=>{night.value=t;});
  // Choose floor by the feet, never by the highest roof or by the plan
  // currently on screen. A local index avoids walking all the steps on
  // every headroom trace or third-person camera update.
  const cells=new Map();
  const key=(u,v)=>Math.floor(u/6)*128+Math.floor(v/6);
  function register(record){
    const {a,b,c,d}=record;
    for(let u=Math.floor(a/6);u<=Math.floor(b/6);u++){
      for(let v=Math.floor(c/6);v<=Math.floor(d/6);v++){
        const k=u*128+v;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(record);
      }
    }
  }
  // The map takes its walls, door swings and desk blocks from the
  // actual model. Separate the records at build time so changing the
  // active storey never requires a ray test against the scene.
  const outlines=levels.map(()=>[]);
  if(library)world.libraryOutlines=outlines;
  else world.sherfieldOutlines=outlines;
  const list=levels.map((y,level)=>{
    const node=new THREE.Group(),h=heights[level];
    group.add(node);
    const surface=(a,b,c,d,walk,title,mapLevel)=>register({a,b,c,d,walk,title,level,mapLevel});
    const label=(a,b,c,d,title)=>register({a,b,c,d,title,level});
    const f=studyKit({node,world,at,local,frame,low,night,level,y,h,surface,label,library,levels,
      outline:outlines[level]});
    build(f);f.finish();
    return node;
  });
  function contains(u,v){
    return library?u>=-38.65&&u<24.96&&v>=-52.4&&v<-.01:
      u>23.36&&u<=164.68&&v>=-27&&(v< -1.91||u>=118.39&&u<=121.47&&v<3.28);
  }
  function find(u,v,feet,mode,reach=.41){
    if(!contains(u,v))return;
    const cell=cells.get(key(u,v));
    if(!cell)return;
    const ground=feet==null;
    let best=-Infinity,selected;
    for(let j=cell.length-1;j>=0;j--){
      const s=cell[j];
      if(u<s.a||u>s.b||v<s.c||v>s.d)continue;
      if(mode==='label'&&s.walk==null&&Math.abs(feet-levels[s.level])<1.95)return s.title;
      if(s.walk==null||ground&&s.level!==(library?1:2)&&s.level!==1)continue;
      const h=typeof s.walk==='number'?s.walk:s.walk(u,v);
      if(h>best&&(ground||h<=feet+reach)){best=h;selected=s;}
    }
    if(!selected||!ground&&feet-best>2.52)return;
    if(mode==='label')return Math.abs(feet-best)<2?selected.title||name:null;
    if(mode==='level'){
      if(Math.abs(feet-best)>2.06)return;
      if(selected.mapLevel!=null)return selected.mapLevel;
      return best>levels[selected.level]+(levels[selected.level+1]-levels[selected.level])*.5?
        selected.level+1:selected.level;
    }
    return best;
  }
  const previous=world.roomSurface,other=world.buildingRoom,below=world.studyFloor;
  const query=(x,z,y,mode,reach)=>{const [u,v]=local(x,z);return find(u,v,y,mode,reach);};
  world.roomSurface=(x,z,feet)=>{
    // No explicit level means an outdoor map click. Keep the approach
    // from the lawn and the public Walkway at their original elevations.
    if(!library&&feet==null){
      if(world.sherfieldEntranceContains?.(x,z))return levels[1];
      const g=world.sherfieldHeight?.(x,z);
      if(g!=null)return g;
    }
    return query(x,z,feet,null,.72)??previous?.(x,z,feet);
  };
  world.buildingRoom=(x,z,feet)=>query(x,z,feet,'label',1.18)??other?.(x,z,feet);
  world.studyFloor=(x,z,y)=>query(x,z,y,null,.36)??below?.(x,z,y);
  function current(pos){
    const [u,v]=local(pos.x,pos.z);
    if(library&&world.libraryEntranceContains?.(pos.x,pos.z)&&Math.abs(pos.y-entry)<1.68)return 1;
    if(!library){
      if(world.sherfieldEntranceContains?.(pos.x,pos.z)&&Math.abs(pos.y-levels[1])<1.46)return 1;
      if(v<1.93&&v> -17.65&&u>=22.38&&u<=164.65&&Math.abs(pos.y-levels[2])<1.34
          &&world.sherfieldHeight?.(pos.x,pos.z)!=null)return 2;
    }
    return find(u,v,pos.y,'level',.62);
  }
  if(library){
    world.libraryLevels=levels;
    world.libraryLevel=current;
  }else{
    world.sherfieldLevels=levels;
    world.sherfieldLevel=current;
  }
  // A closed auditorium can fill the view on its own. Elsewhere keep
  // the adjacent flights, bridge and views through the lawn glazing.
  const sealed=roomSight(library);
  let single;
  function prepare(pos){
    const [u,v]=local(pos.x,pos.z),y=pos.y;
    const near=library?u>=-39&&u<=23&&v>=-53&&v<-.02:
      u>=22.4&&u<165&&v>=-24.6&&v< -1.8;
    const distance=library?Math.max(-39-u,u-23,-53-v,v):Math.max(22-u,u-165,-25-v,v);
    for(let k=0;k<list.length;k++){
      if(single!=null){
        list[k].visible=single===k;
        continue;
      }
      const below=k===0?(library?-40:-30):levels[k-1]-.28;
      const above=k===list.length-1?levels[k]+heights[k]+1.79:levels[k+1]+2.65;
      const nearFloor=y>below&&y<above;
      list[k].visible=near?nearFloor:(k>0||library&&u> -8&&u<20&&v< -44)&&distance<(low?33:61)&&
        (distance>6||nearFloor||y>17);
    }
  }
  const cull=wingCulling(group,list,library,levels,heights);
  (world.interiors??=[]).push({group,prepare,cull,enclosed:(p,camera)=>{
    const [u,v]=local(p.x,p.z);
    single=sealed(u,v,p.y,camera);
    if(single!=null)return true;
    if(p.y>=-1.19||library&&u>=4&&u<=7.55&&v< -39)return false;
    if(find(u,v,p.y-1.65,'level',.56)!==0)return false;
    // Retain the underside of the stairs on the way up to the foyer.
    if(library?v> -38:(u<47||(u>56&&u<123)||u>132))single=0;
    return true;
  }});
  return group;
}

// Mechanical services, edge-lit ceiling tiles and linear lights use
// the same 2.7 × 3 m grid as the analytic pools in studyLight.
export function deck(f,rects,gaps,colour,kind='carpet',y=f.y,label){
  for(const [a,b,c,d] of except(rects,...gaps)){
    f.floor(a,b,c,d,y,colour,kind,.155);
    f.block((a+b)*.5,(c+d)*.5,b-a,d-c,y-.235,y-.19);
    f.surface(a,b,c,d,y,label);
  }
}
export function lid(f,rects,gaps=[],ceiling=f.y+f.h,omit=[]){
  const {box,block,level,library,low}=f;
  for(const [a,b,c,d] of except(rects,...gaps)){
    f.floor(a,b,c,d,ceiling+.139,'#f2f0e9','ceiling',.139);
    block((a+b)*.5,(c+d)*.5,b-a,d-c,ceiling,ceiling+.12);
  }
  const linear=library?level>=2:level===3||level===4;
  for(const [a,b,c,d] of except(rects,...gaps,...omit)){
    for(let u=2.7*Math.ceil((a+.22)/2.7);u<b-.22;u+=2.7){
      for(let v=3*Math.ceil((c+.21)/3);v<d-.21;v+=3){
        const len=linear?Math.min(2.44,2*(v-c)-.08,2*(d-v)-.08):.327;
        const w=linear?.123:.335;
        if(!low)box('#b0b2b2',u,ceiling-.02,v,w+.05,.047,len+.051,'steel');
        box('#fffbee',u,ceiling-.05,v,w,.022,len,'lamp');
        if(!low&&linear&&(Math.round(u*10)+v)%5===0&&u+.94<b){
          box('#a4a5a4',u+.6,ceiling-.011,v,.55,.026,.538,'paint');
          for(let j=0;j<5;j++)box('#565c61',u+.6,ceiling-.03,v+(j-2)*.084,.48,.015,.036,'paint');
        }
      }
    }
  }
}

export function libraryDeck(f){
  const {level:l}=f,plinth=[[-38.42,-4.5,-52,-4.91],[-4.5,21.48,-48.25,-11.18]];
  const stair=l>1?[mainStair,backStair]:[backStair];
  if(l===5)stair.push(bridge);
  deck(f,plinth,stair,['#827f77','','#686e71','#656663','#97958a','#96948c'][l]);
  const holes=l===5?[atrium]:[mainStair,backStair];
  if(l===4)holes.push(bridge);
  lid(f,plinth,holes,f.y+f.h,l===4?[[-4.5,21.48,-48.25,-30.684]]:[]);
}
export function upperDeck(f){
  const {level:l}=f;
  const rects=[[23.6,l===3?131.4:164.45,-22.45,-2.1]];
  const holes=cores.map(sherStair);
  const halls=l===3?[]:theatreVoids();
  deck(f,rects,l===5?[...holes,...halls]:holes,['','','','#66696b','#595d63','#666a73'][l]);
  const omit=l===3?[...lectureRooms.map(({l,r})=>[l,r,-16.2,-8.36]),
    [47.65,68.25,-5.88,-2.1],[76.45,86.8,-5.88,-2.1],[43,63.6,-22.45,-18.68]]:
    l===5?[[74,108,-16.2,-8.52],[40,67,-16.2,-8.52],[131.5,156.93,-18.27,-6.43]]:[];
  lid(f,rects,l===5?[]:[...holes,...halls],f.y+f.h,omit);
}

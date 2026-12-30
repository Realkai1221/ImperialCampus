// Interior assemblies in the local frame of the façade. Level is always
// absolute, including in rooms whose entrance is on a raised walkway.
import * as THREE from 'three';
import {interiorKit} from './huxleyLight.js';
import {localWall,panelDoor} from './huxleyFit.js';
import {automaticDoor,swingDoors} from './doors.js';

export function hallKit(world,frame,options) {
  const {a,x,z,local,at}=frame;
  const hall=new THREE.Group(),group=new THREE.Group();
  hall.name=options.label+' · rooms';
  group.name=options.label;
  hall.position.set(x,0,z);
  hall.rotation.y=a;
  group.add(hall);
  const f=interiorKit({world,hall,group,at,local,low:world.quality==='low',...options});
  const {box,block,sign,wall,ceiling,shade}=f;
  const {surface,install:register}=surfaces(world,frame,options.label);
  function room(u0,u1,v0,v1,y,name,col='#d4d1c8',kind='stone',h=2.78,lit=true) {
    surface(u0,u1,v0,v1,y,name);
    f.floor(u0,u1,v0,v1,y,col,kind);
    // The avatar's radius exceeds one going on the return stairs.
    // Keep the structural stop below the penultimate tread so that the
    // player can step onto the top tread from either side of the nosing.
    block((u0+u1)*.5,(v0+v1)*.5,u1-u0,v1-v0,y-.293,y-.219);
    ceiling(u0,u1,v0,v1,y+h,lit);
  }
  // Wall with coving, skirting and a fine shadow on the floor.
  function partition(x,z,w,d,y,h=2.78,col='#f3f1ea',trim='#545860') {
    wall(x,z,w,d,y-.036,y+h+.016,col);
    box(trim,x,y+.059,z,w+.017,.118,d+.017,'paint');
    box('#adada7',x,y+h-.026,z,w+.017,.052,d+.017,'steel');
    shade(x,y+.004,z,w+.34,d+.34,.38);
  }
  function screen({u,v,y,a:ang=0,width,w,h=2.17,high=2.78,title,frame:colour='#25313f',swing=false,bothWays=false,discs}) {
    const g=localWall(f,u,v,ang);
    const panel=(width-w)*.5;
    for(const side of [-1,1]) {
      const t=side*(w+panel)*.5;
      g.block(t,0,panel,.13,y-.24,y+high);
      g.box('#94aeb0',t,y+h*.5,0,panel,h,.014,'glass');
      for(const dx of [-1,1])g.box(colour,t+dx*(panel/2-.032),y+high*.5,0,.064,high,.113,'steel');
      for(const y1 of [.052,h-.037])g.box(colour,t,y+y1,0,panel,.082,.114,'steel');
      for(const y1 of [1.004,1.364])for(let i=0;i<panel/.132-.5;i++){
        g.box('#e1dfd6',t-panel*.5+.11+i*.132,y+y1,0,.032,.034,.022,'paint');
      }
    }
    g.block(0,0,width,.138,y+h,y+high);
    g.box(colour,0,y+h+.056,0,width,.112,.157,'steel');
    if(high>h+.17){
      g.box('#a7bcca',0,y+(h+high)*.5,0,width,high-h,.018,'glass');
      g.box(colour,0,y+high-.042,0,width,.091,.144,'steel');
    }
    for(const sign of [-1,1])g.box('#484d50',0,y+h+.048,sign*.091,.223,.068,.113,'steel');
    const axis=[Math.cos(a+ang),-Math.sin(a+ang)];
    (swing?swingDoors:automaticDoor)(world,group,{axis,centre:at(u,v),sill:y,width:w,height:h,frame:colour,name:title,bothWays,discs,views:f.views});
  }
  function divider(u,v,y,ang,width,w,title,col='#203b7c',h=2.78,vision) {
    const g=localWall(f,u,v,ang);
    const side=(width-w)*.5;
    for(const s of [-1,1]) {
      const t=s*(w+side)*.5;
      g.box('#e2e2dd',t,y+h*.5,0,side,h,.122,'paint');
      g.block(t,0,side,.143,y-.186,y+h);
      g.box('#4a4951',t,y+.055,0,side,.11,.139,'paint');
    }
    g.box('#efefeb',0,y+(h+2.196)*.5,0,w,h-2.196,.119,'paint');
    panelDoor(f,{x:u,z:v,a:ang,y,w,h:2.117,title,colour:col,vision});
  }
  function directory(u,v,y,a,lines,width=1.45) {
    const g=localWall(f,u,v,a);
    g.box('#41484e',0,y,0,width+.022,.155*lines.length+.078,.065,'steel');
    lines.forEach((text,i)=>g.sign(text,0,y+.155*((lines.length-1)*.5-i),.036,width,.152,
      i?'#ebeae3':'#153c69',i?'#182c45':'#ffffff'));
  }
  function install() {
    f.floorAt=register();
    f.finish();
    return group;
  }
  return Object.assign(f,{surface,room,partition,screen,divider,directory,install});
}

// Register level and sloping surfaces in the same frame as the visible
// floors. A street ramp can use this without building an interior.
export function surfaces(world,{local,at},label) {
  const slabs=[];
  // A slab can be on the far side of a bridge. Preserve the ability to
  // walk at street level underneath instead of snapping to the roof.
  function surface(u0,u1,v0,v1,y,name=label) {
    slabs.push({u0,u1,v0,v1,height:typeof y==='number'?()=>y:y,name});
  }
  function install(){
    const prev=world.roomSurface,other=world.buildingRoom;
    const corners=slabs.flatMap(d=>[at(d.u0,d.v0),at(d.u1,d.v0),at(d.u1,d.v1),at(d.u0,d.v1)]);
    const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
    const find=(x,z,feet,label=false,reach=1.84)=>{
      if(x<x0||x>x1||z<z0||z>z1)return null;
      const [u,v]=local(x,z);
      for(let j=slabs.length-1;j>=0;j--) {
        const s=slabs[j];
        if(u<s.u0||u>s.u1||v<s.v0||v>s.v1)continue;
        const height=s.height(u,v);
        if(label){
          if(Math.abs(feet-height)<2)return s.name;
        } else if(feet==null || height<=feet+reach)return height;
      }
      return null;
    };
    world.roomSurface=(x,z,y)=>find(x,z,y)??prev?.(x,z,y);
    world.buildingRoom=(x,z,y)=>find(x,z,y,true)??other?.(x,z,y);
    // Camera occlusion probes below the terrain must pick the slab directly
    // under the probe, even when a higher terrace is within jumping range.
    return (x,z,y,reach=.33)=>find(x,z,y,false,reach);
  }
  return {surface,install};
}

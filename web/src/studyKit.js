// The two connected buildings have about a dozen times as much floor
// space as a typical walk-in lobby. One instance per profile, sharing
// geometry and the floor light field, keeps the shelving affordable.
import * as THREE from 'three';
import {finishes,lightField,studyMaterial} from './studyLight.js';
import {studySeats} from './studySeats.js';

const cube=new THREE.BoxGeometry(1,1,1);
const pipes=[8,14].map(n=>new THREE.CylinderGeometry(1,1,1,n));
const tile=new THREE.CylinderGeometry(1,1,1,6,1,false,Math.PI/6);
const up=new THREE.Vector3(0,1,0);
const matrix=new THREE.Matrix4(),euler=new THREE.Euler(),rotation=new THREE.Quaternion();
const from=new THREE.Vector3(),to=new THREE.Vector3(),scale=new THREE.Vector3(),colour=new THREE.Color();

function batch(){
  // Append directly to contiguous instance data. Avoid creating a separate
  // geometry or scene node for every slat, leg, tread or binding.
  let matrices=new Float32Array(16*256),colours=new Float32Array(3*256),kinds=new Uint8Array(256),count=0;
  function insert(col,m,k){
    if(count===kinds.length) {
      const larger=source=>{
        const next=new source.constructor(source.length*2);
        next.set(source);
        return next;
      };
      matrices=larger(matrices);colours=larger(colours);kinds=larger(kinds);
    }
    m.toArray(matrices,count*16);
    colour.set(col).toArray(colours,count*3);
    kinds[count++]=k;
  }
  let mesh;
  // A moving part can include several materials. Only remember the
  // translation columns of the few instances that actually move.
  function range(start) {
    const end=count;
    if(end===start)return null;
    const origins=[];
    for(let i=start*16+12;i<end*16;i+=16)origins.push(matrices[i],matrices[i+1],matrices[i+2]);
    return (x,y,z)=>{
      const buf=mesh.instanceMatrix;
      for(let i=start*16+12,j=0;i<end*16;i+=16){
        buf.array[i]=x+origins[j++];buf.array[i+1]=y+origins[j++];buf.array[i+2]=z+origins[j++];
      }
      buf.addUpdateRange(start*16,(end-start)*16);
      buf.needsUpdate=true;
    };
  }
  function commit(group,base,mat,name,staticPart=false){
    if(!count)return;
    const shape=base.clone();
    shape.setAttribute('finish',new THREE.InstancedBufferAttribute(kinds.slice(0,count),1));
    mesh=new THREE.InstancedMesh(shape,mat,count);
    mesh.name=name;
    mesh.instanceMatrix.array.set(matrices.subarray(0,16*count));
    mesh.instanceColor=new THREE.InstancedBufferAttribute(colours.slice(0,3*count),3);
    if(staticPart){
      mesh.computeBoundingBox();
      mesh.boundingBox.expandByScalar(.04);
    }
    group.add(mesh);
    matrices=colours=kinds=null;
  }
  return {insert,commit,range,get count(){return count;}};
}

function panels(node,labels,low) {
  if(!labels.length||typeof document==='undefined')return;
  const pos=[],uv=[],size=low?1024:2048,slots=new Map();
  const canvas=document.createElement('canvas');
  canvas.width=size;
  const n=Math.max(8,Math.ceil(Math.sqrt(labels.length*8)));
  const columns=Math.max(2,Math.ceil(n/8)),rows=Math.ceil(labels.length/columns);
  const cell=size/columns,band=Math.min(Math.floor(2048/rows),Math.floor(cell*.225));
  canvas.height=rows*band;
  const g=canvas.getContext('2d');
  for(const [text,x,y,z,width,height,a,bg,ink] of labels){
    const ar=width/height;
    const key=text+'|'+ar+'|'+bg+'|'+ink;
    if(!slots.has(key)){
      const index=slots.size,col=index%columns*cell,row=Math.floor(index/columns)*band;
      slots.set(key,[col,row]);
      g.fillStyle=bg;g.fillRect(col,row,cell+1,band);
      g.save();
      g.font='600 100px -apple-system,BlinkMacSystemFont,Arial,sans-serif';
      const em=Math.min(.629,ar*.9*100/Math.max(1,g.measureText(text).width));
      g.translate(col+cell/2,row+band*.527);
      g.scale(cell*em/(100*ar),band*em/100);
      g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
      g.fillText(text,0,0);g.restore();
    }
    const [col,row]=slots.get(key);
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      pos.push(x+(s-.5)*width*Math.cos(a)+.019*Math.sin(a),
        y+(t-.5)*height,z-(s-.5)*width*Math.sin(a)+.019*Math.cos(a));
      uv.push((col+2+s*(cell-4))/size,1-(row+2+(1-t)*(band-4))/canvas.height);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map}));
  mesh.name='Room numbers and wayfinding';
  node.add(mesh);
}

export function studyKit(f) {
  const {node,world,y,h,low,at,level,library}=f;
  const light=lightField(f),boxes=batch(),rounds=batch(),panes=batch(),tiles=batch(),labels=[];
  // Split small static fittings into wings. Otherwise the bounding sphere
  // of a 140 m floor submits every chair, fitting and pipe in every view.
  // The shell, glazing and all moving parts keep stable instance indices.
  const zones=new Map();
  let movingPart=false;
  function region(u,v){
    const k=library?(u< -20?0:u< -4.5?1:2)+(v< -30?3:0):
      u<48?0:u<72?1:u<92?2:u<111?3:u<131.4?4:5;
    let area=zones.get(k);
    if(!area){
      area={boxes:batch(),rounds:batch()};
      zones.set(k,area);
    }
    return area;
  }
  function moving(build){
    const all=[boxes,rounds,panes,tiles],start=all.map(b=>b.count);
    movingPart=true;
    build();
    movingPart=false;
    const parts=all.map((b,i)=>b.range(start[i])).filter(Boolean);
    let x=0,b=0,z=0;
    return (u,alt,v)=>{
      if(x===u&&b===alt&&z===v)return;
      x=u;b=alt;z=v;
      for(const move of parts)move(u,alt,v);
    };
  }
  function part(batch,col,u,alt,v,w,b,d,kind,angle){
    const ix=finishes.indexOf(kind);
    if(angle?.isQuaternion)rotation.copy(angle);
    else if(angle)rotation.setFromEuler(euler.set(angle.rx||0,angle.ry||0,angle.rz||0));
    else rotation.identity();
    matrix.compose(from.set(u,alt,v),rotation,scale.set(w,b,d));
    batch.insert(col,matrix,Math.max(0,ix));
  }
  function box(col,u,alt,v,w,b,d,kind='paint',angle){
    const glazing=kind==='glass'||kind==='frost'||kind==='contact'||kind==='perforated'||kind==='ribbed';
    const grouped=movingPart||f.cabin||Math.max(w,b,d)>9;
    part(glazing?panes:grouped?boxes:region(u,v).boxes,col,u,alt,v,w,b,d,kind,angle);
  }
  function round(col,u,alt,v,r,b,kind='steel',angle){
    part(movingPart||f.cabin||b>9?rounds:region(u,v).rounds,col,u,alt,v,r,b,r,kind,angle);
  }
  function hex(col,u,alt,v,r,b,kind='paint',angle){
    part(tiles,col,u,alt,v,r,b,r,kind,angle);
  }
  function beam(col,start,end,r,kind='steel'){
    to.fromArray(end).sub(from.fromArray(start));
    const len=to.length();
    if(len<.00001)return;
    rotation.setFromUnitVectors(up,to.normalize());
    round(col,(start[0]+end[0])*.5,(start[1]+end[1])*.5,(start[2]+end[2])*.5,r,len,kind,rotation);
  }
  function block(u,v,w,d,lo,hi,a=0,glazed=false){
    if(f.outline&&hi>y+.392&&lo<y+1.32&&Math.max(w,d)>.283){
      f.outline.push([u,v,w,d,a,hi>y+1.967?'wall':'desk']);
    }
    const c=Math.cos(a),s=Math.sin(a);
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      at(u+(c*i*w+s*j*d)*.5,v+(c*j*d-s*i*w)*.5)),lo,hi);
    light.obstruction(u,v,w,d,lo,hi,a,glazed);
  }
  function wall(u,v,w,d,lo,hi,col='#f2f0e9',kind='paint'){
    box(col,u,(lo+hi)/2,v,w,hi-lo,d,kind);
    block(u,v,w,d,lo-.16,hi);
  }
  function partition(u,v,w,d,b=y,H=h,col='#f3f1ea',trim='#545860'){
    wall(u,v,w,d,b-.023,b+H+.04,col);
    box(trim,u,b+.053,v,w+.015,.105,d+.015,'paint');
    box('#b9b9b3',u,b+H-.024,v,w+.014,.048,d+.014,'steel');
  }
  function sign(text,u,b,v,w,d,a=0,bg='#203554',ink='#f4f4ee'){
    box(bg,u,b,v,w,d,.034,'paint',{ry:a});
    labels.push([text,u,b,v,w,d,a,bg,ink]);
  }
  function floor(x0,x1,z0,z1,base,col,kind='carpet',t=.12){
    box(col,(x0+x1)*.5,base-.5*t,(z0+z1)*.5,x1-x0,t,z1-z0,kind);
  }
  function shade(u,b,v,w,d,strength=.48,a=0){
    if(!light.shade(u,b,v,w,d,strength,a))
      box('#20222a',u,b-.001,v,w,.002,d,'contact',{ry:a});
  }
  function span(u,v,a){
    const c=Math.cos(a),s=Math.sin(a),angle={ry:a};
    return (col,x,b,z,w,height,depth,kind)=>box(col,u+c*x+s*z,b,v+c*z-s*x,w,height,depth,kind,angle);
  }
  function door(u,v,a,width,title,col='#235095',open=true){
    const put=span(u,v,a);
    if(open)f.outline?.push([u,v,width,.313,a,'door']);
    const top=2.14;
    block(u,v,width,.135,y+top,y+h,a);
    put('#ebe9e0',0,y+(h+top)*.5,0,width,h-top+.016,.116);
    for(const s of [-1,1])put('#495057',s*(width/2-.032),y+1.082,0,.064,2.174,.177,'steel');
    put('#434c50',0,y+top,0,width,.069,.177,'steel');
    put('#b9b7ad',0,y+.007,0,width,.014,.207,'steel');
    if(title){
      sign(title,u+.084*Math.sin(a),y+2.33,v+.084*Math.cos(a),Math.max(1.06,width-.045),.204,a);
    }
    if(open)return;
    const leaves=width>1.59?2:1;
    block(u,v,width,.089,y-.05,y+top,a);
    for(let j=0;j<leaves;j++){
      const w=(width-.124)/leaves,x=(j-(leaves-1)*.5)*w;
      const dir=j===0?1:-1;
      put(col,x,y+1.071,0,w-.009,2.135,.073,'timber');
      for(const s of [-1,1]){
        put('#c1bdb7',x,y+.145,s*.04,w-.02,.286,.012,'steel');
        put('#c5c3bb',x+dir*(w*.5-.234),y+1.498,s*.04,.198,.81,.014,'steel');
        put('#41545e',x+dir*(w*.5-.234),y+1.498,s*.049,.166,.762,.01,'gloss');
        put('#a3a4a0',x+dir*(w*.5-.105),y+1.002,s*.068,.06,.23,.067,'steel');
        put('#bab7b3',x+dir*(w*.5-.163),y+1.03,s*.113,.161,.021,.037,'steel');
      }
    }
  }
  function glaze(u,v,a,width,finish='glass'){
    const put=span(u,v,a);
    const n=Math.max(1,Math.ceil(width/1.53));
    block(u,v,width,.112,y-.078,y+h,a,true);
    put(finish==='ribbed'?'#aac1be':'#a6c1c7',0,y+h*.5,0,width,h,.018,finish);
    for(let j=0;j<=n;j++)put('#596167',width*(j/n-.5),y+h*.5,0,.049,h,.087,'steel');
    for(const b of [.052,h-.05])put('#525d60',0,y+b,0,width,.101,.098,'steel');
    if(finish==='glass')for(const b of [.962,1.043,1.495])put('#d8e2e2',0,y+b,0,width,.031,.022,'frost');
  }
  function finish(){
    const field=light.finish(),main=studyMaterial(f,field),glass=studyMaterial(f,field,true);
    const name=(library?'Abdus Salam Library':'Sherfield')+' · Level '+level;
    node.name=name;
    boxes.commit(node,cube,main,name+' fittings');
    rounds.commit(node,pipes[low?0:1],main,name+' metalwork');
    for(const area of zones.values()){
      area.boxes.commit(node,cube,main,name+' fittings',true);
      area.rounds.commit(node,pipes[low?0:1],main,name+' metalwork',true);
    }
    tiles.commit(node,tile,main,name+' acoustic rafts');
    panes.commit(node,cube,glass,name+' glass');
    panels(node,labels,low);
  }
  Object.assign(f,{box,round,hex,beam,block,wall,partition,sign,floor,shade,door,glaze,span,moving,finish});
  studySeats(f);
  return f;
}

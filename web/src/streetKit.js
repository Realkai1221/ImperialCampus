// A shared local frame for paving, road paint and adjoining frontages.
// Grade is sampled from the same terrain triangles used for walking.
import * as THREE from 'three';
import {BOX,CYL,FlatBuilder,mergeParts,part,rgb,SURF} from './geom.js';
import {contacts} from './contact.js';
import {masonryMaterial} from './queenstower.js';
import {sashGlass,roomPane} from './glazing.js';
import {elevation,reflectWindows} from './reflections.js';
import {lettering} from './huxleyLight.js';

const white='#dedcd1';
export function streetKit(world,frame,label) {
  const {x,z,a,at}=frame;
  const low=world.quality==='low',group=new THREE.Group();
  group.name=label;group.position.set(x,0,z);group.rotation.y=a;
  const grade=(u,v)=>world.heightAt(...at(u,v));
  const metal=[],stone=[],brick=[],glass=[],signs=[],shrubs=[],shadows=contacts();
  const road=new FlatBuilder(grade,.847),mirrors=[];
  const mirror=(u,v,end,last,b,t,limit=24)=>{
    const face=elevation(at(u,v),at(end,last),b,t,limit);
    mirrors.push(face);
    return face;
  };
  const pole=CYL(1,1,1,low?7:12);
  const piece=(g,col,x,y,z,sx,sy,sz,out=metal,ry=0,extra)=>out.push(part(g,col,{x,y,z,sx,sy,sz,ry,...extra}));
  const box=(...args)=>piece(BOX,...args);
  const round=(col,x,y,z,r,h,out)=>piece(pole,col,x,y,z,r,h,r,out);
  const block=(u,v,w,d,b,t,angle=0)=>{
    const c=Math.cos(angle),s=Math.sin(angle);
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      at(u+.5*(i*w*c+j*d*s),v+.5*(j*d*c-i*w*s))),b,t);
  };
  const beam=(col,from,to,r,out=metal)=>{
    const dir=new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
    const h=dir.length();
    if(h<.0001)return;
    const {x:rx,y:ry,z:rz}=new THREE.Euler().setFromQuaternion(new THREE.Quaternion()
      .setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
    const mid=from.map((x,i)=>(x+to[i])*.5);
    piece(pole,col,...mid,r,h,r,out,ry,{rx,rz});
  };
  function shade(x,z,w,d,alpha=.44,h=.099) {
    shadows.shade((u,v)=>[u,v],(u,v)=>grade(u,v)+h,x,z,w,d,alpha,low?4:7);
  }
  function bush(u,v,r,h=0,col='#527032'){
    const [x,z]=at(u,v);
    shrubs.push([x,grade(u,v)+h+r*.67,z,r,col]);
  }
  const pane=(u,y,v,w,h,d,a=0,col='#526672',lit=true)=>box(roomPane(col,lit),u,y,v,w,h,d,glass,a);
  const sign=(title,u,y,v,w,h,ang=0,bg='#1b436d',ink='#f3f1e9')=>{
    box(bg,u,y,v,w,h,.035,metal,ang);
    signs.push({title,x:u+.021*Math.sin(ang),y,z:v+.021*Math.cos(ang),w,h,a:ang,bg,ink});
  };
  const quad=(points,col,kind=SURF.asphalt,y=.077)=>{
    road.surface=kind; road.quad(...points,y,rgb(col));
  };
  const rect=(u,v,e,b,...args)=>quad([[u,v],[e,v],[e,b],[u,b]],...args);
  const stripe=(u,v,x,z,w=.076,col=white,y=.103,kind=SURF.paint)=>{
    road.surface=kind;
    road.ribbon([[u,v],[x,z]],w,y,rgb(col),false);
  };
  const kerb=(u,v,x,z,w=.18,h=.184,col='#999589',span=1.18)=>{
    const n=Math.ceil(Math.hypot(x-u,z-v)/span),du=(x-u)/n,dv=(z-v)/n,len=Math.hypot(du,dv);
    const angle=Math.atan2(-dv,du);
    for(let i=0;i<n;i++){
      const t=u+du*i,r=v+dv*i;
      const y0=grade(t,r)+h,y1=grade(t+du,r+dv)+h;
      const partGeo=part(BOX,col,{sx:Math.hypot(len,y1-y0)-.006,sy:.254,sz:w,rz:Math.atan2(y1-y0,len)});
      partGeo.rotateY(angle).translate(t+du/2,(y0+y1)*.5-.127,r+dv/2);
      stone.push(partGeo);
    }
  };
  const drain=(u,v)=>{
    rect(u-.212,v-.294,u+.212,v+.294,'#333739',SURF.plain,.101);
    for(let i=-4;i<=4;i++)stripe(u-.187,v+i*.061,u+.187,v+i*.061,.026,'#646260',.109,SURF.plain);
    stripe(u,v-.269,u,v+.269,.029,'#5c6063',.113,SURF.plain);
  };
  const bollard=(u,v,h=.873,r=.07,col='#26292c')=>{
    const y=grade(u,v);
    round(col,u,y+h*.5,v,r,h);
    round(white,u,y+h-.147,v,r+.002,.124);
    round(col,u,y+h-.022,v,r+.015,.054);
    block(u,v,r*1.62,r*1.62,y-.11,y+h);
    shade(u,v,r*6,r*6,.53);
  };
  function finish(){
    const build=(items,material,cast=true)=>{
      if(!items.length)return;
      const mesh=new THREE.Mesh(mergeParts(items),material);
      mesh.receiveShadow=true;mesh.castShadow=cast&&!low;
      group.add(mesh);
    };
    build(metal,world.propMat);
    if(stone.length)build(stone,masonryMaterial(false,'queens-tower-stone-v2'));
    if(brick.length)build(brick,masonryMaterial(true,'queens-tower-brick-v2'));
    if(glass.length){
      // Narrow service courts are mostly in shade. Keep their window
      // reveals visible inside the reflected buildings on the far side.
      const view=mirrors.length?'light=throughWindowOn(vPane,N,light,vec2(0.));':'';
      const mat=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#fecb8b',emissiveIntensity:0}),low,
        view+`light*=.49+.23*fres;
        // Pale laminated bands have a milky backing. Keep just a soft
        // reflected silhouette, increasing at grazing incidence.
        if(diffuseColor.g>.384){
          light=mix(uSkyHorizon*.24,light,.33+.26*fres);
          diffuseColor.rgb=vec3(.655,.834,.81);
        }`);
      if(mirrors.length)reflectWindows(mat,mirrors);
      world.nightHooks.push(n=>{mat.emissiveIntensity=.332*n;});
      build(glass,mat,false);
    }
    if(road.p.length){
      const path=road.mesh(world.drapeMat,-81);
      path.frustumCulled=true;group.add(path);
    }
    if(shrubs.length)world.addShrubs(shrubs);
    lettering({hall:group,label,low},signs);
    group.add(shadows.mesh(label+' · contact shadows'));
    return group;
  }
  return {world,at,group,frame,low,grade,metal,stone,brick,glass,box,piece,round,block,beam,shade,bush,pane,
    sign,mirror,quad,rect,stripe,kerb,drain,bollard,finish};
}

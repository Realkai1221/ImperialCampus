// A pair of sliding glass leaves. The jambs carry the collision limits.
// All positions are metres and the door axis runs along the opening.
import * as THREE from 'three';
import { part, mergeParts, BOX, CYL } from './geom.js';
import { entranceGlass } from './reflections.js';

export function automaticDoor(world,group,{centre,axis,sill,width,height,name,frame='#29353a',decals=true,views,decorate}) {
  const [x,z]=centre,[c,s]=axis;
  const root=new THREE.Group();
  root.name=name;
  root.position.set(x,sill,z);
  root.rotation.y=-Math.atan2(s,c);
  group.add(root);
  const half=width/2,bar=Math.min(.043,width*.025);
  const leaves=[], window=entranceGlass(new THREE.MeshPhongMaterial({
    color:'#638989',specular:'#b2c3d0',shininess:71,transparent:true,opacity:.34,
    side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true,
  }),views);
  for(const side of [-1,1]) {
    const items=[];
    const box=(col,u,y,v,w,h,d)=>items.push(part(BOX,col,{x:u,y,z:v,sx:w,sy:h,sz:d}));
    for(const edge of [-1,1]) {
      box(frame,edge*(half-bar)/2,height*.5,0,bar,height,.066);
      box(frame,0,height*.5+edge*(height-.075)*.5,0,half,.075,.066);
    }
    if(decals) {
      box('#546786',-side*half*.19,1.26,0,.128,.185,.022);
      box('#dce4e3',-side*half*.19,1.277,0,.091,.086,.024);
      for(const h of [.891,1.491]) {
        const n=Math.ceil(half/.136);
        for(let i=0;i<n;i++)box('#ccd1cc',half*((i+.5)/n-.5),h,0,.025,.025,.017);
      }
    }
    const leaf=new THREE.Mesh(mergeParts(items),world.propMat);
    leaf.name=name+(side===1?' · right':' · left');
    leaf.receiveShadow=true;
    leaf.position.x=side*half/2;
    const glass=new THREE.Mesh(new THREE.PlaneGeometry(half,height),window);
    glass.position.y=height/2;
    glass.renderOrder=1;
    leaf.add(glass);
    decorate?.(leaf,side,half);
    root.add(leaf);
    leaves.push({side,leaf});
  }
  let amount=0;
  const update=({x:px,y:py,z:pz},dt,force=false)=>{
    const u=Math.abs((px-x)*c+(pz-z)*s), v=Math.abs((pz-z)*c-(px-x)*s);
    const d=Math.max(u-half,v);
    const open=force || (Math.abs(sill+1-py)<2.48&&d<2.26);
    if(!open && amount===0)return;
    // A teleport or fast approach must never leave the visitor inside a leaf.
    amount=THREE.MathUtils.clamp(open?Math.max(amount+dt*1.9,(2.12-d)/1.45):amount-dt*.89,0,1);
    for(const {side,leaf} of leaves)leaf.position.x=side*(half*.5+(half+.043)*amount);
  };
  (world.nearbyDoors??=[]).push(update);
  return update;
}

// A manual double door swings around its two outer stiles. Model the action
// of pushing the doors when walking up to them. Keep the walking line clear
// while the visitor reverses, even if they are using a bicycle.
export function swingDoors(world,group,{centre,axis,sill,width,height,name,frame='#25323a',bothWays=false,views,discs,timber=false}) {
  const [x,z]=centre,[c,s]=axis;
  const root=new THREE.Group();
  root.name=name;
  root.position.set(x,sill,z);
  root.rotation.y=-Math.atan2(s,c);
  const half=width/2, arm=half+.037;
  const glass=entranceGlass(new THREE.MeshPhongMaterial({
    color:'#739aa2',specular:'#bdd9e0',shininess:75,side:THREE.DoubleSide,
    transparent:true,opacity:.247,depthWrite:false,forceSinglePass:true,
  }),views);
  const leaves=[];
  for(const side of [-1,1]) {
    const pivot=new THREE.Group();
    pivot.position.x=arm*side;
    const parts=[];
    const box=(colour,u,y,v,w,h,d)=>parts.push(part(BOX,colour,{x:-side*u,y,z:v,sx:w,sy:h,sz:d}));
    for(const u of [0,arm-.037])box(frame,u,height/2,0,.073,height,.071);
    for(const [h,d]of [[.06,.12],[height-.051,.102]])box(frame,arm/2,h,0,arm,d,.075);
    if(timber){
      box(frame,arm/2,.523,0,arm,1.046,.069);
      for(const hand of [-1,1])for(const [h,t] of [[.376,.541],[.852,.237]]){
        box('#835737',arm/2,h,hand*.038,arm-.093,t,.022);
        box('#cf9961',arm/2,h,hand*.054,arm-.128,t-.041,.017);
        box('#b8834e',arm/2,h,hand*.066,arm-.178,t-.085,.009);
      }
      for(const u of [.054,arm-.074])box('#be8d5b',u,(height+1.021)*.5,0,.032,height-.991,.085);
    }else if(height>1.37&&!discs)box(frame,arm/2,.986,0,arm,.113,.075);
    if(height>1.37)for(const hand of [-1,1]) {
      box('#a4a5a0',arm-.11,1.119,hand*.082,.027,.333,.029);
      for(const y of [.966,1.274])box('#8b8c87',arm-.11,y,hand*.059,.029,.031,.055);
    }
    if(discs){
      if(side===1)for(const [i,col] of discs.entries()){
        parts.push(part(CYL(.141,.141,.012,18),col,{x:-.218,y:.688+i*.303,z:.024,rx:Math.PI/2}));
      }
    }else if(height>1.37&&!timber)for(let i=0;i<5;i++)box('#3c4040',.113+.119*i,1.33,0,.029,.029,.026);
    const frameMesh=new THREE.Mesh(mergeParts(parts),world.propMat);
    frameMesh.name=name+' · '+(side<0?'left':'right');
    const bottom=timber?1.014:.046;
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(arm-.042,height-.059-bottom),glass);
    pane.position.set(-side*arm*.5,(height+bottom-.046)/2,0);
    pivot.add(frameMesh,pane);
    leaves.push({side,pivot});
    root.add(pivot);
  }
  group.add(root);
  let fraction=0,dir=1;
  const update=({x:px,y:py,z:pz},dt,force=false)=>{
    const u=(px-x)*c+(pz-z)*s,v=(pz-z)*c-(px-x)*s;
    const distance=Math.max(Math.abs(v),Math.abs(u)-half);
    const open=force||(Math.abs(py-sill-1)<2.37&&distance<1.963);
    if(!open&&fraction===0)return;
    if(fraction===0&&bothWays)dir=v>0?-1:1;
    fraction=THREE.MathUtils.clamp(open?Math.max(fraction+dt*1.734,(1.951-distance)/1.16):fraction-.81*dt,0,1);
    const amount=fraction*fraction*(3-2*fraction);
    for(const {side,pivot}of leaves)pivot.rotation.y=dir*side*amount*Math.PI/2;
  };
  (world.nearbyDoors??=[]).push(update);
  return update;
}

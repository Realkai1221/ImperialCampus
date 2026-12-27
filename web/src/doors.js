// A pair of sliding glass leaves. The jambs carry the collision limits.
// All positions are metres and the door axis runs along the opening.
import * as THREE from 'three';
import { part, mergeParts, BOX } from './geom.js';

export function automaticDoor(world,group,{centre,axis,sill,width,height,name,frame='#29353a',decals=true}) {
  const [x,z]=centre,[c,s]=axis;
  const root=new THREE.Group();
  root.name=name;
  root.position.set(x,sill,z);
  root.rotation.y=-Math.atan2(s,c);
  group.add(root);
  const half=width/2,bar=Math.min(.043,width*.025);
  const leaves=[], window=new THREE.MeshPhongMaterial({
    color:'#638989',specular:'#b2c3d0',shininess:71,transparent:true,opacity:.34,
    side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true,
  });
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

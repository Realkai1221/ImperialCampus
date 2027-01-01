// Test from the eye, not the player's feet. The camera can be outside
// the room during a turn, and the open doors can reveal other buildings.
// Return a single floor only when it can fill the entire frame by itself.
import * as THREE from 'three';
import {exteriorInView} from './visibility.js';
import {libFrame,sherFrame,teachingBlock,centreLine,theatres,apron,mainStair,
  backStair,labStair,bridge,atrium,foyerStair,cores,sherStair,rearStair,westPlatform} from './studyPlan.js';

function librarySight(){
  const {centre:[a,b],angle,left,right,along}=teachingBlock;
  const c=Math.cos(angle),s=Math.sin(angle);
  // Leave both halves of S303 in view. There is an opening in the
  // divider, and a second doorway out to the same corridor.
  const exit=exteriorInView((x,z)=>libFrame.at(...teachingBlock.point(x,z)),[
    [along[0],right,along[3],right,7.46,10.27]
  ]);
  return (u,v,y,camera)=>{
    if(y<7.82||y>10.48)return;
    const x=(u-a)*c-(v-b)*s,z=(u-a)*s+(v-b)*c;
    if(x>along[0]+.31&&x<along[3]-.31&&z>left+.31&&z<right-.33&&!exit(camera,u,v))return 3;
  };
}

function sherfieldSight(){
  const view=portals=>exteriorInView(sherFrame.at,portals);
  const hall=view([-12.793,-20.884].map(z=>[131.4,z-1.15,131.4,z+1.15,3.77,6.67]));
  const rooms=[[27.3,45.3],[73.3,90.3],[90.3,107.6]].map(([a,b])=>({
    a,b,exit:view([a+1.136,b-1.136].map(x=>[x-.78,-16.2,x+.78,-16.2,7.47,10.1]))
  }));
  const pair=theatres.map(t=>{
    const openings=[-1,1].map(d=>[t.back,centreLine+d*3.59,t.back,centreLine+d*5.89,15.24,17.8]);
    if(t.dir===1)openings.push([133.08,-7.91,134.6,-7.91,apron-.05,apron+2.51]);
    return {...t,exit:view(openings)};
  });
  return (u,v,y,camera)=>{
    // The double-height vault, including its gallery, belongs to L2.
    if(y>4.19&&y<10.51&&u>132.76&&u<164.12&&v> -22.071&&v< -3.51&&!hall(camera,u,v))return 2;
    if(y>7.83&&y<10.33&&v> -15.81&&v< -8.73){
      for(const {a,b,exit}of rooms)if(u>a+.32&&u<b-.32&&!exit(camera,u,v))return 3;
    }
    if(y>apron+.35&&y<18.28){
      for(const {front,back,exit}of pair){
        const t=(u-front)/(back-front);
        if(t>.04&&t<.965&&Math.abs(v-centreLine)<3.64+t*1.84&&!exit(camera,u,v))return 5;
      }
    }
  };
}
export const roomSight=library=>library?librarySight():sherfieldSight();

// A slab can only reveal the storey beyond it at one of these gaps.
// Include space on either side for projecting rails and stair nosings.
function gaps(library,upper,y){
  let openings;
  if(library){
    openings=upper===6?[atrium]:[backStair,upper===1?labStair:mainStair];
    if(upper===5)openings.push(bridge);
  }else{
    openings=cores.map(sherStair);
    if(upper===1)openings.push(westPlatform);
    if(upper===2)openings.push(foyerStair);
    if(upper===3)openings.push([131,165,-22.6,-3]);
    if(upper===5)openings.push(rearStair,[131.3,157.1,-18.5,-6.2]);
  }
  return openings.map(([a,b,c,d])=>new THREE.Box3(
    new THREE.Vector3(a-.64,y-1.07,c-.64),new THREE.Vector3(b+.64,y+.58,d+.64)));
}

// Tight bounds in building coordinates. A single sphere for a long floor
// intersects nearly every camera. Check the mirror and main view separately,
// leaving dynamic doors, lift components and structural linings untouched.
export function wingCulling(group,list,library,levels,heights){
  const frame=library?libFrame:sherFrame;
  const slabs=list.map((_,k)=>k?gaps(library,k,levels[k]):[]);
  const wings=list.map(node=>node.children.filter(mesh=>mesh.boundingBox));
  const clip=new THREE.Matrix4(),frustum=new THREE.Frustum();
  const visible=box=>frustum.intersectsBox(box);
  return camera=>{
    const {x,y,z}=camera.position,[u,v]=frame.local(x,z);
    const inside=library?u> -38&&u<21&&v> -48&&v<(u< -4.5?-5.4:-11.8):
      u>24&&u<164&&v> -21&&v< -5.8;
    const here=inside?levels.findIndex((h,i)=>y>h+.36&&y<h+heights[i]-.1):-1;
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(group.matrixWorld);
    frustum.setFromProjectionMatrix(clip);
    for(let k=0;k<wings.length;k++){
      if(!list[k].visible)continue;
      const slab=here>=0&&Math.abs(k-here)===1?slabs[Math.max(k,here)]:null;
      const open=!slab||slab.some(visible);
      for(const mesh of wings[k])mesh.visible=open&&visible(mesh.boundingBox);
    }
  };
}

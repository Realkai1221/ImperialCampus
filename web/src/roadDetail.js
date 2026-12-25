// Street furniture in the road frame. The parent is the draped road, so only
// terrain sampling and collision polygons need to go back to map coordinates.
import * as THREE from 'three';
import { BOX, CYL, mergeParts, part } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';
import { masonryMaterial } from './queenstower.js';

const white='#f1f0e7', blue='#10466e', red='#a32d26', iron='#24292b', aluminium='#a1a4a2';
const lettering=[
  ['Imperial College London',white,'#2c3740'],
  ['Vehicle entrance',white,blue],
  ['Car park closed',red,white],
  ['IMPERIAL COLLEGE ROAD',white,iron],
  ['Pay at meter',white,iron],
  ['UNWIN ROAD',white,iron],
  ['WELLS WAY',white,iron],
  ['ARMSTRONG ROAD',white,iron],
  ['10',white,iron],
  ['STOP',red,white],
  ['WELCOME TO',white,blue],
  ['Imperial College London',white,blue],
  ['LITTER',iron,white],
];

// One locally typeset atlas. Clipping each row slightly inside its padding
// keeps the lettering sharp as the road recedes.
function signMaterial(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  const dy=canvas.height/lettering.length;
  for(const [i,[text,bg,fg]] of lettering.entries()){
    ctx.fillStyle=bg;
    ctx.fillRect(0,dy*i,1024,dy);
    ctx.fillStyle=fg;
    ctx.font=(i===0||i===11?'bold 69px Georgia, serif':'bold 61px Arial, sans-serif');
    ctx.fillText(text,512,dy*(i+.54),962);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.1});
}

export function buildRoadDetail(world,point,kerbs,pits){
  const group=new THREE.Group();
  group.name='Imperial College Road · streetscape';
  const low=world.quality==='low', metal=[], glass=[], paving=[], brick=[], pos=[], uv=[];
  const grade=(u,v)=>world.heightAt(...point(u,v));
  function box(col,x,y,z,sx,sy,sz,out=metal,rz=0){
    out.push(part(BOX,col,{x,y,z,sx,sy,sz,rz}));
  }
  const cylinder=CYL(1,1,1,low?8:12);
  function post(col,x,y,z,r,sy){
    metal.push(part(cylinder,col,{x,y,z,sx:r,sy,sz:r}));
  }
  function solid(u,v,w,d,base,h){
    world.addCollider([[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]]
      .map(([x,z])=>point(x,z)),base-.2,base+h);
  }
  function sign(row,x,y,z,w,h,a=0,fraction=.99){
    const c=Math.cos(a),s=Math.sin(a);
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const d=(i-.5)*w;
      pos.push(x+c*d,y+(j-.5)*h,z-s*d);
      uv.push(.5+fraction*(i-.5),1-(row+(j ? .03 : .97))/lettering.length);
    }
  }
  // Use the local grade at both ends so the dressed granite doesn't float
  // above steep ground. A shallow drop closes each run at the crossing.
  const stones=['#b8b1a5','#ada99e','#beb9ae','#b4afa3','#a9a59e'];
  for(const [a,b,v] of kerbs){
    const n=Math.ceil((b-a)/(low?1.85:1.04)), step=(b-a)/n;
    for(let i=0;i<n;i++){
      const u=a+i*step, y0=grade(u,v)+(i===0?.02:.093);
      const y1=grade(u+step,v)+(i===n-1?.02:.093);
      box(stones[(3*i+n)%5],u+step*.5,(y0+y1)/2,v,step-.011,.16,.222,paving,Math.atan2(y1-y0,step));
    }
  }
  for(const [u,v] of pits){
    const y=grade(u,v)+.09;
    for(const j of [-1,1]){
      box('#545556',u+j*.652,y,v,.049,.064,1.34,paving);
      box('#545556',u,y,v+j*.652,1.25,.064,.049,paving);
    }
    if(low||u<135)continue;
    // Slotted cast iron tree surrounds beside Exhibition Road.
    for(let i=-6;i<=6;i++){
      const x=u+i*.094;
      const hole=Math.sqrt(Math.max(0,.37**2-(x-u)**2));
      for(const j of [-1,1])box('#494a48',x,y,v+j*(.624+hole)*.5,.047,.054,.624-hole,paving);
    }
  }

  // The last-return scan resolves a low roof at U129..135, north of the
  // running lane. Wrap the dark window band around all four sides.
  const u=131.95,v=-5.08,base=grade(u,v)+.08;
  const booth=(col,x,y,z,w,h,d,list)=>box(col,u+x,base+y,v+z,w,h,d,list);
  solid(u,v,5.44,2.74,base,2.86);
  booth('#aaa79d',.69,.01,0,7.84,.21,3.35);
  booth('#90908b',4.94,.01,.95,1.29,.21,1.41);
  booth('#515554',0,.14,0,5.64,.136,2.9);
  booth(iron,0,.57,0,5.42,1,2.69);
  booth('#664437',0,.62,0,5.44,.833,2.73,brick);
  booth(iron,0,2.51,0,5.79,.32,3.06);
  booth('#a9adae',0,2.65,0,6.08,.37,3.35);
  booth(white,0,2.833,0,6.12,.064,3.4);
  booth('#565b5b',0,2.879,0,6,.034,3.25);
  for(const j of [-1,1]){
    for(let i=-3;i<=3;i++){
      booth(iron,i*.9,1.36,j*1.35,.078,2.47,.12);
      if(i<3)booth(roomPane(i%2?'#405661':'#415157',i===1),i*.9+.45,1.725,j*1.33,.89,1.32,.045,glass);
    }
    const count=j<0?5:3, step=2.7/count;
    for(let i=0;i<count;i++){
      const z=i*step-1.35;
      booth(roomPane('#3e5862',i===1),j*2.74,j<0?1.29:1.725,z+step*.5,.03,j<0?2.19:1.32,step-.012,glass);
      booth(iron,j*2.72,1.34,z,.12,2.51,.076);
    }
    for(const y of [1.04,2.10,2.38]){
      booth(iron,0,y,j*1.35,5.54,.074,.107);
      booth(iron,j*2.7,y,0,.107,.074,2.72);
    }
    booth(aluminium,1.35,1.054,j*1.47,1.84,.078,.35);
    booth('#fff3d8',.85,2.37,j*1.47,1.14,.04,.076,glass);
    if(!low)for(let i=0;i<4;i++)booth('#959a9a',i*1.4-2.1,2.65,j*1.682,.024,.33,.012);
  }
  // White gantry and the separate blue vehicle entrance notice face east.
  for(const j of [-1,1]){
    booth('#c2c4c0',2.99,2.24,j*2.02,.164,4.53,.16);
    booth(iron,2.99,.25,j*2.02,.2,.48,.21);
    solid(u+2.99,v+j*2.02,.18,.18,base,4.48);
  }
  booth(white,3,4.14,0,.22,.85,5.7);
  sign(0,u+3.118,base+4.14,v,5.56,.69,Math.PI/2);
  booth(white,3,3.185,0,.18,.78,3.54);
  sign(1,u+3.101,base+3.19,v,3.48,.46,Math.PI/2,.53);
  booth(red,3,2.56,0,.18,.49,3.54);
  sign(2,u+3.101,base+2.55,v,3.48,.44,Math.PI/2,.53);

  // Model the barrier in the raised position, with its footing and terminal
  // outside both the roadway centre and the pedestrian approach.
  const arm=grade(135,-2.89)+.08;
  box('#0e5a92',135,arm+.57,-2.89,.41,1.14,.38);
  box(white,135,arm+1.09,-2.89,.44,.18,.43);
  solid(135,-2.89,.41,.38,arm,1.2);
  for(let i=0;i<11;i++)box(i%2?red:white,135,arm+1.23+i*.35,-2.62,.105,.351,.082);
  box(iron,135.005,arm+1.07,-2.62,.19,.24,.169);
  const terminal=grade(136.65,-2.97);
  post(iron,136.65,terminal+.67,-2.97,.076,1.34);
  box(white,136.65,terminal+1.29,-2.97,.25,.42,.25);
  box(iron,136.784,terminal+1.33,-2.97,.028,.218,.176);
  box('#fdf2d0',136.808,terminal+1.36,-2.97,.021,.067,.13,glass);
  solid(136.65,-2.97,.22,.22,terminal,1.5);

  // West face of the island. A split white terminal and small stop disc
  // are visible from Unwin Road. Two heads share the cantilever lamp.
  const west=grade(128.19,-3.36);
  box(white,128.19,west+.81,-3.36,.31,1.42,.35);
  box('#0a609a',128.19,west+.725,-3.36,.34,.134,.37);
  for(const h of [1.08,1.37]){
    box(iron,128.02,west+h,-3.36,.048,.203,.24);
    box('#fff6d4',127.99,west+h+.045,-3.36,.02,.053,.18,glass);
  }
  solid(128.19,-3.36,.3,.34,west,1.54);
  const roundel=CYL(1,1,1,32);
  function disc(x,y,z,r,d,col){
    metal.push(part(roundel,col,{x,y,z,rz:Math.PI/2,sx:r,sy:d,sz:r}));
  }
  post(aluminium,128.24,west+1.02,-4.13,.061,2.09);
  disc(128.18,west+1.955,-4.13,.23,.037,white);
  disc(128.153,west+1.955,-4.13,.208,.03,red);
  sign(9,128.131,west+1.955,-4.13,.324,.135,-Math.PI/2,.19);
  const lamp=grade(129.23,-6.91);
  post(iron,129.23,lamp+3.68,-6.91,.088,7.33);
  post(iron,129.23,lamp+.76,-6.91,.145,1.45);
  for(const j of [-1,1]){
    box(iron,129.23+j*.69,lamp+7.17,-6.91,1.54,.084,.077,metal,j*.235);
    box(iron,129.23+j*1.72,lamp+7.34,-6.91,.83,.153,.35);
    box('#fff3d2',129.23+j*1.72,lamp+7.26,-6.91,.717,.067,.29,glass);
  }
  solid(129.23,-6.91,.23,.23,lamp,7.3);

  // Ten-mile sign and litter bin on the south pavement. The welcome panel
  // parallels the kerb so that pedestrians can still reach the Dyson doors.
  const speed=grade(143.6,4.05);
  for(const [h,r,d] of [[1.32,.054,2.6],[.46,.098,.83],[.18,.132,.21],[.85,.117,.083],[.94,.083,.135],[1.06,.079,.05],[2.55,.079,.068]]){
    post(iron,143.6,speed+h,4.05,r,d);
  }
  disc(143.67,speed+2.35,4.05,.323,.054,red);
  disc(143.706,speed+2.35,4.05,.255,.029,white);
  sign(8,143.727,speed+2.35,4.05,.365,.268,Math.PI/2,.101);
  solid(143.6,4.05,.2,.2,speed,2.69);
  const bin=grade(143.6,4.83);
  post(iron,143.6,bin+.565,4.83,.317,1.04);
  post('#4b4e4a',143.6,bin+1.09,4.83,.339,.111);
  for(const h of [.21,.77,1.11])post('#b29b6b',143.6,bin+h,4.83,.343,.021);
  box('#141719',143.897,bin+.92,4.83,.044,.169,.289);
  sign(12,143.927,bin+.636,4.83,.274,.087,Math.PI/2,.248);
  solid(143.6,4.83,.56,.56,bin,1.15);
  const board=grade(145.95,3.88);
  for(const x of [144.43,147.47]){
    post(white,x,board+.627,3.88,.038,1.09);
    box(iron,x,board+.125,3.88,.134,.095,.68);
  }
  box(white,145.95,board+.731,3.88,3.03,.828,.065);
  sign(10,145.95,board+.953,3.838,1.34,.153,Math.PI,.477);
  sign(11,145.95,board+.615,3.838,2.94,.289,Math.PI,.91);
  solid(145.95,3.88,3.09,.09,board,1.17);

  // Tapered iron bollards with two collars and reflective bands.
  const stem=CYL(.068,.088,.67,low?8:12);
  function bollard(x,z){
    const y=grade(x,z)+.075;
    post(iron,x,y+.085,z,.109,.19);
    metal.push(part(stem,iron,{x,y:y+.49,z}));
    post(iron,x,y+.8,z,.083,.19);
    post('#d6d3bf',x,y+.777,z,.086,.061);
    post(iron,x,y+.89,z,.097,.042);
    post(iron,x,y+.925,z,.073,.043);
    solid(x,z,.16,.16,y,.955);
  }
  for(const [x,z] of [[127.88,-3.24],[127.88,-6.58],[135.54,-7.07],
    [138,-3.62],[141.6,-3.62],[123.7,-8.32],[117.9,-8.32],
    [142.96,3.64],[142.96,7.45],[87.2,8.48],[81.3,8.48]])bollard(x,z);

  function plate(row,x,z,h,w){
    const y=grade(x,z);
    post(iron,x,y+h*.5,z,.048,h);
    post(iron,x,y+.19,z,.096,.37);
    solid(x,z,.115,.115,y,h);
    box(iron,x,y+h,z,.087,.325,w+.05);
    for(const j of [-1,1]){
      sign(row,x+.052*j,y+h,z,w,.273,j*Math.PI/2,[.852,.463,.489,.49,.67][row-3]);
    }
  }
  plate(3,180.25,-4.61,2.46,2.34);
  plate(5,123.88,-9.72,2.16,1.38);
  plate(6,-112.17,-3.92,2.15,1.31);
  plate(7,-115.66,4.40,2.16,1.94);
  for(const x of [41.28,70.35,97.9])plate(4,x,-8.16,1.98,.98);

  function batch(name,parts,material,castShadow){
    const mesh=new THREE.Mesh(mergeParts(parts),material);
    mesh.name=name;
    mesh.castShadow=castShadow;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  batch('Granite kerbs and tree surrounds',paving,masonryMaterial(false,'road-stone'),false);
  batch('Vehicle entrance · brick base',brick,masonryMaterial(true,'road-brick'),true);
  batch('Vehicle entrance · gatehouse and street furniture',metal,world.propMat,true);
  const luminous=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffdcaa',emissiveIntensity:0}),low);
  world.nightHooks.push(n=>{luminous.emissiveIntensity=n*.66;});
  batch('Vehicle entrance · windows and lamps',glass,luminous,false);
  if(typeof document!=='undefined'){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geometry.computeVertexNormals();
    const signs=new THREE.Mesh(geometry,signMaterial());
    signs.name='Imperial College Road · signs';
    world.nightHooks.push(n=>{signs.material.emissiveIntensity=.10+.24*n;});
    group.add(signs);
  }
  return group;
}

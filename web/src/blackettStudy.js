// Blackett 168, looking north from the glazed doors between LT2 and LT3.
import * as THREE from 'three';
import {automaticDoor} from './doors.js';
import {physicsPosters} from './blackettDisplays.js';

const sides=[-1,1],ash='#c4905a',oak='#ad6d3d',steel='#b5bab9',ink='#303439';

// Moulded ply shell. Sweep the seat, curved knee and inclined back in one
// section so the little stools read properly in profile from either aisle.
function shell(high,low){
  const profile=new THREE.Shape(),back=high?.26:.383;
  profile.moveTo(-.204,.016);
  profile.lineTo(.119,.016);
  profile.quadraticCurveTo(.177,.016,.185,.081);
  profile.lineTo(.177+.115*back,back);
  profile.lineTo(.198+.115*back,back);
  profile.lineTo(.206,.079);
  profile.quadraticCurveTo(.198,-.01,.119,-.01);
  profile.lineTo(-.204,-.01);
  profile.closePath();
  const g=new THREE.ExtrudeGeometry(profile,{depth:.39,bevelEnabled:!low,
    bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:low?1:4}).translate(0,0,-.195);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*(1-.085*Math.max(0,p.getY(i))/back));
  g.computeVertexNormals();
  return g;
}

function divider(low){
  const s=new THREE.Shape();
  s.moveTo(-.519,0);
  s.lineTo(.519,0);
  s.lineTo(.519,1.571);
  s.quadraticCurveTo(.519,1.654,.436,1.654);
  s.lineTo(-.436,1.654);
  s.quadraticCurveTo(-.519,1.654,-.519,1.571);
  s.closePath();
  return new THREE.ExtrudeGeometry(s,{depth:.055,bevelEnabled:!low,bevelThickness:.004,
    bevelSize:.003,bevelSegments:1,curveSegments:low?2:5}).translate(0,0,-.0275).rotateY(Math.PI/2);
}

// One tapered square leg per size, turned to point towards each corner.
function leg(width,splay){
  const g=new THREE.BoxGeometry(width,1,width),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    if(p.getY(i)<0)p.setXYZ(i,p.getX(i)*.53,-.5,p.getZ(i)*.53+splay);
  }
  g.computeVertexNormals();
  return g;
}

function worktables(f,u,v,y,w,d){
  const {box,put,block,shade,low}=f;
  const legs=leg(.079,.119),feet=leg(.039,.047);
  const rail=new THREE.CylinderGeometry(.0095,.0095,1,low?4:6,1,true).rotateZ(Math.PI/2);
  const length=Math.min(1.84,w*.5-1.8);
  const chair=shell(false,low),stool=shell(true,low),panel=divider(low);
  const colours=['#292c41','#303b63','#bd305d','#242f50','#873c3c','#213454','#343642','#29304b'];
  function seat(x,z,side,tall,i){
    const rise=tall?.727:.454,angle=(side<0?Math.PI:0)+.073*Math.sin(17*i+z);
    const c=Math.cos(angle),s=Math.sin(angle);
    const at=(a,b)=>({x:x+a*c+b*s,z:z-a*s+b*c});
    put(tall?stool:chair,tall&&i===2?'#90364c':colours[i],{x,y:y+rise,z,ry:angle-Math.PI/2},'cloth');
    box('#604734',x,y+rise-.031,z,.337,.043,.299,'timber',{ry:angle});
    for(const a of sides){
      for(const b of sides){
        put(feet,ash,{...at(a*.148,b*.137),y:y+rise/2-.023,
          sy:rise-.046,ry:angle+Math.atan2(a,b)},'oak');
      }
      if(tall){
        put(rail,steel,{...at(0,a*.158),y:y+.253,sx:.34,ry:angle},'steel');
        if(!low)put(rail,steel,{...at(a*.169,0),y:y+.253,sx:.318,ry:angle+Math.PI/2},'steel');
      }
    }
    block(x,z+.018*side,.431,.488,y-.18,y+rise+(tall?.264:.387));
    shade(x,y,z,.719,.687,.46);
  }
  // Leave the last 1.15 m at the glass free to turn into either long
  // aisle. The clear aisle on the left serves both LT3 doors.
  const start=v-d/2+1.15,end=v+.18*d-.6;
  // Distribute any depth beyond the 8 m plan between the two outer
  // clearances and the space behind the two facing rows of stools.
  const offset=.875+Math.max(0,d-8)*.15;
  for(const row of sides){
    const z=row>0?end-offset:start+offset;
    // Pair of mobile acoustic screens on T feet, one for each table bank.
    const felt=row>0?'#748ca1':'#8cb4c5';
    put(panel,felt,{x:u,y:y+.186,z},row>0?'cloth':'gloss');
    for(const k of sides){
      box('#566c78',u,y+.943,z+k*.505,.042,1.518,.041,'steel');
      box(steel,u,y+.115,z+k*.426,.369,.029,.043,'steel');
      box(steel,u,y+.181,z+k*.426,.039,.122,.041,'steel');
      for(const a of sides){
        f.round(ink,u+.154*a,y+.044,z+k*.426,.044,.034,'paint',{rx:Math.PI/2});
        box(steel,u+.154*a,y+.084,z+k*.426,.025,.047,.036,'steel');
      }
    }
    block(u,z,.088,1.044,y-.18,y+1.844);
    shade(u,y,z,.54,1.433,.49);
    for(const bank of sides){
      const tall=row>0||bank<0,height=tall?1.054:.75;
      const x=u+bank*(.132+length/2);
      box('#b48254',x,y+height-.026,z,length,.018,.748,'timber');
      box('#fafbf9',x,y+height-.009,z,length+.006,.019,.754,'gloss');
      box('#5b4939',x,y+height-.066,z,length-.168,.073,.453,'timber');
      for(const a of sides)for(const b of sides){
        const px=x+a*(length/2-.131),pz=z+b*.244;
        put(legs,oak,{x:px,y:y+(height-.031)/2,z:pz,sy:height-.031,
          ry:Math.atan2(a,b)},'oak');
        if(!low)shade(px+a*.084,y,pz+b*.084,.184,.171,.66);
        const i=(a>0?1:0)+(b>0?2:0)+(bank<0?4:0);
        seat(x+a*length*.213,z+b*(.514+.038*Math.cos(i*4+row)),b,tall,(i+(row>0?4:0))%8);
      }
      block(x,z,length+.006,.754,y-.18,y+height);
      shade(x,y,z,length+.519,1.46,.39);
    }
  }
}

function lounges(f,u,north,y,w,h){
  const {box,block,shade,low,put}=f;
  // Closely spaced vertical oak fins stand proud of the dark acoustic felt.
  const span=w-.692,count=Math.round(span/(low?.078:.052)),pitch=span/count;
  box('#49372a',u,y+h/2,north-.065,span,h-.043,.067,'cloth');
  const finishes=['#bf9064','#c29972','#ae8158','#c49870','#b8895f'];
  for(let j=0;j<count;j++){
    box(finishes[(j*j+3*j+Math.floor(j/7))%5],u+(j+.5-count/2)*pitch,
      y+h/2+.038,north-.113,pitch*.72,h-.145,.046,'oak');
  }
  box(ink,u,y+.049,north-.116,span,.098,.048,'paint');
  box('#872e2e',u,y+h-.155,north-.168,.135,.142,.077,'paint');
  box('#c5493f',u,y+h-.145,north-.214,.11,.066,.027,'gloss');
  block(u,north-.074,span,.148,y-.18,y+h);
  shade(u,y,north-.135,span+.319,.634,.56);

  // Blue two-seaters with an open timber frame. Both rails and cushions
  // slope down towards the wall, leaving the floor visible underneath.
  function cushion(width,height,depth){
    const r=.045,g=new THREE.BoxGeometry(2,2,2,3,3,3);
    const {position:p,normal:n}=g.attributes;
    const v=new THREE.Vector3(),dir=new THREE.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      for(const k of ['x','y','z'])dir[k]=Math.abs(v[k])>.9?Math.sign(v[k]):0;
      dir.normalize();
      p.setXYZ(i,Math.sign(v.x)*(width/2-r)+r*dir.x,
        Math.sign(v.y)*(height/2-r)+r*dir.y,Math.sign(v.z)*(depth/2-r)+r*dir.z);
      n.setXYZ(i,dir.x,dir.y,dir.z);
    }
    return g;
  }
  const seat=!low&&cushion(.611,.143,.598),back=!low&&cushion(.61,.438,.15);
  const z=north-.595;
  for(const k of sides){
    const x=u+k*w*.191;
    for(const a of sides){
      const arm=x+a*.647;
      box(ash,arm,y+.604,z,.061,.039,.679,'timber',{rx:.044});
      box(ash,arm,y+.304,z-.274,.048,.627,.059,'oak',{rx:.362});
      box(ash,arm,y+.297,z+.224,.048,.641,.061,'oak',{rx:-.493});
      box(ash,arm,y+.451,z+.266,.047,.472,.044,'oak',{rx:.49});
      box('#976943',arm,y+.29,z,.054,.052,.618,'timber',{rx:.094});
      const px=x+a*.309;
      if(low){
        box('#26478f',px,y+.383,z-.042,.608,.143,.591,'cloth',{rx:.094});
        box('#3153a1',px,y+.572,z+.243,.608,.438,.149,'cloth',{rx:.253});
      }else{
        put(seat,'#26478f',{x:px,y:y+.383,z:z-.042,rx:.094},'cloth');
        put(back,'#3153a1',{x:px,y:y+.572,z:z+.243,rx:.253},'cloth');
        shade(arm,y,z-.388,.238,.235,.65);
        shade(arm,y,z+.381,.238,.235,.65);
      }
    }
    box('#8c603d',x,y+.294,z-.039,1.266,.049,.553,'timber',{rx:.094});
    box(ash,x,y+.581,z+.337,1.292,.048,.046,'timber',{rx:.253});
    block(x,z,1.355,.809,y-.18,y+.809);
    shade(x,y,z,1.861,1.243,.68);
  }
}

export function foyerStudy(f,{u,v,y,w=6.35,d=8.5,h=2.79}){
  const {box,block,shade,round}=f;
  lounges(f,u,v+d/2,y,w,h);
  worktables(f,u,v,y,w,d);

  // The shallow writing shelf and pedestal tables fit inside the 410 mm
  // between the east wall and the outer edge of the through aisle.
  const wall=u-w/2,start=v-.069*d+.612,end=v+d/2-1.086;
  const z=(start+end)/2,span=Math.min(3.662,end-start);
  box('#94a09c',wall+.093,y+1.563,z,.052,1.178,span,'steel');
  box('#37665b',wall+.122,y+1.563,z,.017,1.137,span-.036,'paint');
  box(steel,wall+.154,y+.984,z,.097,.03,span,'steel');
  block(wall+.102,z,.204,span,y+.969,y+2.152);
  for(const side of sides){
    const x=wall+.224,p=z+side*(span/2-.365);
    box(ink,x,y+.024,p,.282,.048,.396,'steel');
    round(ink,x,y+.544,p,.043,1.032,'steel');
    box('#faf9f6',wall+.26,y+1.062,p,.256,.032,.624,'gloss');
    block(x,p,.331,.624,y-.18,y+1.08);
    shade(x,y,p,.502,.728,.53);
  }
  for(const s of sides){
    const x=wall+.128;
    const vent=s>0?v+3.487:v-3.454;
    box('#777a75',x,y+h-.348,vent,.028,.368,1.038,'steel');
    if(!f.low)for(let k=0;k<9;k++){
      box('#babbb5',x+.021,y+h-.507+k*.039,vent,.032,.016,1.03,'paint');
    }
  }
  // Follow the hall kit's 601 mm ceiling grid.
  const grid=t=>(Math.floor(t/.601)+.5)*.601;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=grid(u)+i*2.404,p=grid(v)+j*2.404;
    box('#a1a39f',x,y+h-.012,p,.597,.023,.597,'steel');
    box('#fffef8',x,y+h-.026,p,.554,.012,.554,'lamp');
  }
  round('#cccac5',grid(u)+1.202,y+h-.023,grid(v),.106,.046,'paint');
  round('#565759',grid(u)+1.202,y+h-.054,grid(v),.084,.018,'paint');
  round('#eceae6',grid(u)+1.202,y+h-.076,grid(v),.079,.034,'paint');
}

// The glass in the refurbished foyer carries a band of physical diagrams.
// Draw them on the sliding leaves so neither band stays across the opening.
function studyFilm(low) {
  const cv=document.createElement('canvas');
  cv.width=low?512:1024;
  cv.height=low?128:256;
  const g=cv.getContext('2d');
  g.fillStyle='#698d95';g.fillRect?.(0,0,cv.width,cv.height);
  if(g.beginPath&&g.ellipse&&g.stroke&&g.scale){
    g.scale(cv.width/1024,cv.height/256);
    g.lineWidth=3.6;g.strokeStyle='#293e46';
    for(const x of [115,880]){
      for(let j=0;j<6;j++){
        g.beginPath();g.ellipse(x,128,104,38,j*Math.PI/6,0,2*Math.PI);g.stroke();
      }
    }
    for(let k=-2;k<=2;k++){
      g.beginPath();
      for(let j=0;j<=96;j++){
        const t=j/96,x=218+285*t,y=128+78*Math.sin(t*Math.PI*2)*Math.cos(t*3.142+k*.467);
        if(!j)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.stroke();
    }
    for(let i=0;i<3;i++)for(let k=i%2;k<5;k+=2){
      const x=548+k*44,y=49+76*i;
      g.beginPath();
      for(let j=0;j<=6;j++){
        const v=j*Math.PI/3;
        if(!j)g.moveTo(x+49,y);
        else g.lineTo(x+49*Math.cos(v),y+49*Math.sin(v));
      }
      g.stroke();
    }
  }
  const map=new THREE.CanvasTexture(cv);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return new THREE.MeshBasicMaterial({map,transparent:true,opacity:.84,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true});
}

export function studyEntrance(f,v,y,h){
  const {world,at,group,box,block}=f;
  const film=studyFilm(f.low),centre=0,w=2.254,head=2.381;
  for(const side of sides){
    const span=1.914-w/2,x=(w+span)*.5*side;
    box('#e5e6e4',x,y+h*.5,v,span,h,.163,'paint');
    box(ink,side*(w/2+.037),y+head*.5,v,.094,head,.185,'steel');
    box(ink,x,y+.052,v,span,.104,.172,'paint');
    block(x,v,span,.164,y-.226,y+h);
    const jamb=side*(w/2+.192);
    box('#212f36',jamb,y+1.249,v+.092,.078,.149,.037,'paint');
    box('#777d84',jamb,y+1.039,v+.105,.177,.133,.057,'steel');
    box('#345084',jamb,y+1.039,v+.138,.139,.112,.021,'gloss');
  }
  box('#edece5',centre,y+(h+head)/2,v,w+.12,h-head,.163,'paint');
  box(ink,centre,y+head+.022,v,w+.17,.123,.188,'steel');
  box('#7c7d78',centre,y+head-.082,v,w+.056,.088,.163,'steel');
  block(centre,v,w+.122,.167,y+head,y+h);
  const [x,z]=at(0,0),[x1,z1]=at(1,0);
  automaticDoor(world,group,{centre:at(centre,v-.141),axis:[x1-x,z1-z],sill:y,
    name:'Blackett · Study foyer',width:w,height:head-.027,decals:false,frame:'#20282a',
    decorate(leaf,side,width){
      const sheet=new THREE.Mesh(new THREE.PlaneGeometry(width-.069,.539),film);
      sheet.name='Foyer 168 · Physics etching';
      sheet.position.set(0,1.319,.006);
      sheet.renderOrder=2;
      if(side===1)sheet.rotation.y=Math.PI;
      leaf.add(sheet);
    }
  });
  physicsPosters(f,{u:-2.69,v:v+.071,y,a:0,w:1.522,seed:3});
  f.sign('Physics     ·     168',-1.665,y+1.563,v+.092,.461,.173);
}

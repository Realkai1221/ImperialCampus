// Interior details shared between the two Huxley teaching floors.
import * as THREE from 'three';
import {BOX,CYL,mergeParts,part} from './geom.js';

const NAVY='#183c66',DARK='#26323e',STEEL='#b7bdc2';
const PI=Math.PI;
const signs={glass:'#4a6a79',timber:'#b3865e'};
export const RIGHT=PI*.5;

// An angle of zero faces the street (+v). The wall tangent runs along u.
export function localWall(f,x,z,a=0) {
  const c=Math.cos(a),s=Math.sin(a);
  const loc=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
  const box=(col,t,y,d,w,h,dep,kind)=>{
    const [u,v]=loc(t,d);
    f.box(col,u,y,v,w,h,dep,kind,{ry:a});
  };
  const sign=(text,t,y,d,w,h,bg,ink)=>{
    const [u,v]=loc(t,d);
    f.sign(text,u,y,v,w,h,a,bg,ink);
  };
  const block=(t,d,w,dep,y0,y1)=>f.world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
    f.at(...loc(t+i*w/2,d+j*dep/2))),y0,y1);
  return {box,loc,sign,block};
}

// Blue door sets on both levels. A cut-out circular vision panel is used
// at 213, a long slot elsewhere. Opening width is shared with the jambs.
export function panelDoor(f,{x,z,y,a=0,w=1.62,h=2.206,colour=NAVY,title='',round=false,pair=true,active=true,vision='slot'}) {
  const {world,hall,low,local}=f;
  const {box,block,sign}=localWall(f,x,z,a);
  const pivotGroup=new THREE.Group();
  pivotGroup.position.set(x,y,z);
  pivotGroup.rotation.y=a;
  pivotGroup.name=(f.label||'Huxley')+' · '+title;
  hall.add(pivotGroup);
  box('#323c48',0,y+h+.042,0,w+.177,.084,.211);
  for(const d of [-1,1]){
    box('#303c49',d*(w/2+.042),y+h/2,0,.082,h,.207);
    block(d*(w/2+.042),0,.086,.173,y-.25,y+h+.072);
  }
  block(0,0,w,.168,y+h,y+h+.082);
  if(title)sign(title,0,y+h+.247,.142,Math.min(2.381,Math.max(w,title.length*.081)),.244);
  box('#757877',0,y+.003,0,w,.006,.192,'steel');
  const panels=[],width=pair?w*.5:w;
  const bodyMat=new THREE.MeshBasicMaterial({vertexColors:true});
  const glassMat=new THREE.MeshPhongMaterial({color:'#88a9b6',transparent:true,opacity:.36,side:THREE.DoubleSide,
    depthWrite:false,forceSinglePass:true,specular:'#b2ced1'});
  for(const d of pair?[-1,1]:[1]) {
    const hinge=new THREE.Group(),pieces=[],glass=[];
    hinge.position.x=d*(w*.5+.026);
    const u=-d*(width*.5+.024);
    const wood=(col,du,dy,dv,sx,sy,sz)=>pieces.push(part(BOX,col,{x:u+du,y:dy,z:dv,sx,sy,sz}));
    const middle=1.486;
    if(vision==='solid'){
      wood(colour,0,h/2,0,width+.044,h,.064);
      for(const side of [-1,1]){
        wood('#b9ad93',0,.144,.035*side,width+.04,.284,.013);
        wood('#a28261',0,h-.19,.034*side,.104,.041,.007);
      }
    }else if(vision==='diamond'){
      const shape=new THREE.Shape(),b=width*.5+.02;
      shape.moveTo(-b,0);shape.lineTo(b,0);shape.lineTo(b,h);shape.lineTo(-b,h);shape.closePath();
      for(const cy of [1.021,1.513]){
        const offset=-d*.113,r=.155;
        const hole=new THREE.Path();
        hole.moveTo(offset,cy+r);hole.lineTo(offset+r,cy);hole.lineTo(offset,cy-r);
        hole.lineTo(offset-r,cy);hole.closePath();shape.holes.push(hole);
        const centre=u+offset;
        glass.push(part(new THREE.PlaneGeometry(.222,.222),signs.glass,{x:centre,y:cy,rz:PI/4}));
        for(const i of [-1,1])for(const j of [-1,1]){
          pieces.push(part(BOX,'#a5773e',{x:centre+i*.083,y:cy+j*.083,rz:-i*j*PI/4,sx:.251,sy:.022,sz:.086}));
        }
      }
      pieces.push(part(new THREE.ExtrudeGeometry(shape,{depth:.063,bevelEnabled:false}),colour,{x:u,z:-.0315}));
    }else if(round){
      const shape=new THREE.Shape(),r=.179,b=width*.5+.02;
      shape.moveTo(-b,0);shape.lineTo(b,0);shape.lineTo(b,h);shape.lineTo(-b,h);shape.closePath();
      const hole=new THREE.Path();hole.absarc(0,middle,r,0,2*PI,true);shape.holes.push(hole);
      pieces.push(part(new THREE.ExtrudeGeometry(shape,{depth:.063,bevelEnabled:false,curveSegments:low?7:14}),colour,{x:u,z:-.0315}));
      const rim=new THREE.TorusGeometry(r,.016,low?4:6,low?16:32);
      for(const sd of [-1,1])pieces.push(part(rim,STEEL,{x:u,y:middle,z:sd*.036}));
      glass.push(part(new THREE.CircleGeometry(r,24),signs.glass,{x:u,y:middle}));
    } else {
      const clear=vision==='glass',slot=vision==='horizontal';
      const widthGlass=clear?width-.035:slot?width*.613:Math.min(.186,width*.27),hw=width/2+.021;
      const win=widthGlass*.5;
      const bottom=clear?.085:slot?1.365:.364,top=slot?1.558:h-(clear?.064:.172);
      if(clear)for(const height of [.952,1.421])wood('#bbc8c9',0,height,0,widthGlass,.034,.012);
      wood(colour,0,bottom/2,0,width+.044,bottom,.066);
      wood(colour,0,(h+top)/2,0,width+.044,h-top,.066);
      for(const j of [-1,1]){
        wood(colour,j*(hw+win)*.5,(top+bottom)*.5,0,hw-win,top-bottom,.066);
        wood('#17252e',j*win,(top+bottom)*.5,0,.018,top-bottom+.017,.081);
      }
      for(const dy of [bottom,top])wood('#17252e',0,dy,0,widthGlass,.022,.08);
      glass.push(part(new THREE.PlaneGeometry(widthGlass,top-bottom),signs.glass,{x:u,y:(top+bottom)/2}));
      if(slot&&!low)for(const sd of [-1,1])for(let j=-6;j<=6;j++){
        const t=j*width/14+.014*Math.sin(j*13);
        wood(j%2?'#986538':'#925e31',t,bottom/2,sd*.033,.005,bottom-.02,.002);
        wood('#925f34',t,(h+top)/2,sd*.033,.005,h-top-.02,.002);
      }
    }
    for(const sd of [-1,1]){
      wood('#999f9f',-d*(width*.5-.12),1.089,sd*.043,.066,.429,.024);
      wood('#d3d3c6',-d*(width*.5-.12),1.092,sd*.104,.025,.368,.024);
      for(const dy of [.918,1.267])wood('#c9c9b9',-d*(width*.5-.12),dy,sd*.079,.026,.021,.06);
      wood(vision==='horizontal'?'#bf9d68':'#a0a4a4',0,.076,sd*.035,width+.034,.149,.009);
    }
    wood('#76929e',d*(width*.5-.134),h-.082,.069,.228,.078,.077);
    const panel=new THREE.Mesh(mergeParts(pieces),bodyMat);
    panel.name=pivotGroup.name+' · leaf';
    hinge.add(panel);
    if(glass.length)hinge.add(new THREE.Mesh(mergeParts(glass),glassMat));
    pivotGroup.add(hinge);
    panels.push({d,hinge});
  }
  if(!active) { block(0,0,w,.138,y-.34,y+h);return; }
  let amount=0,dir=1;
  const c=Math.cos(a),s=Math.sin(a);
  (world.nearbyDoors??=[]).push(({x:px,y:py,z:pz},dt,force=false)=>{
    const [u,v]=local(px,pz);
    const side=(u-x)*s+(v-z)*c;
    const distance=Math.max(Math.abs((u-x)*c-(v-z)*s)-w*.5,Math.abs(side));
    const go=force||(Math.abs(py-y-1)<2.15&&distance<1.993);
    if(!go&&!amount)return;
    if(!amount)dir=side>0?-1:1;
    amount=THREE.MathUtils.clamp(go?Math.max(amount+dt*1.739,(1.964-distance)/1.19):amount-dt*.73,0,1);
    const angle=THREE.MathUtils.smoothstep(amount,0,1)*dir*RIGHT;
    for(const {d,hinge} of panels)hinge.rotation.y=d*angle;
  });
}

export function fixedDoor(f,x,y,z,a,caption,colour='#b18a62',w=1.027) {
  const {box,sign}=localWall(f,x,z,a);
  box(DARK,0,y+1.131,.026,w+.099,2.261,.089,'steel');
  box(colour,0,y+1.091,.085,w,2.18,.045,'timber');
  box('#717679',-.058,y+1.403,.116,.268,1.263,.018,'steel');
  box('#293e4a',-.058,y+1.403,.129,.218,1.211,.011,'gloss');
  box('#adb2b1',w*.5-.084,y+1.093,.121,.049,.29,.064,'steel');
  box('#aeb7b9',w*.5-.137,y+1.118,.178,.174,.028,.05,'steel');
  box('#a1a6a4',0,y+.096,.117,w-.037,.162,.017,'steel');
  if(caption)sign(caption,w*.5+.269,y+1.57,.078,.376,.149);
}

// Actual display cases, glazed over original paper notices, diagrams
// and racks. Their artwork is drawn locally, without any photo textures.
export function notices(f,x,y,z,a,title,w=1.64,h=1.169,seed=1){
  const {box,sign}=localWall(f,x,z,a);
  box('#8d8c81',0,y,.043,w,h,.096,'steel');
  box(seed%2?'#213b64':'#416471',0,y,.094,w-.048,h-.048,.014,'cloth');
  if(title)sign(title,0,y+h*.409,.114,w-.081,h*.124);
  const n=Math.max(2,Math.floor((w-.046)/.305)),space=(w-.078)/n;
  for(let j=0;j<2;j++)for(let i=0;i<n;i++) {
    const k=(3*i+7*j+seed*2)%8;
    if(k===5&&i>0)continue;
    const u=space*(i+.5-n/2),v=y+(j*.393-.255)*h;
    const paper=['#dddede','#eee8d7','#dce1dd','#718d9b','#a0c9c7','#c9bda6','#b0c7d5','#ece7e6'][k];
    const ink=['#6f2877','#154c75','#c0593e','#2b3c69','#287f78','#153451','#355572','#b27040'][k];
    const width=Math.min(space-.035,h*.264),height=Math.min(h*.351,width*1.428);
    box(paper,u,v,.111,width,height,.014,'paint');
    box(ink,u,v+.389*height,.122,width*.902,height*.121,.008,'paint');
    if(k%3!==0)box(ink,u-width*.186,v+height*.13,.123,width*.483,height*.226,.009,'paint');
    if(!f.low)for(let r=0;r<4;r++){
      const line=width*(.453+.357*Math.abs(Math.sin(k+3*r)));
      box('#79838b',u-width*.429+line*.5,v-height*(.106+.083*r),.123,line,.008,.008);
    }
    box('#e4d9bf',u,v+.473*height,.138,.016,.015,.011,'steel');
  }
  box('#80acbb',0,y,.164,w-.058,h-.063,.012,'glass');
  for(const side of [-1,1]) {
    box('#b5a68d',side*(w/2-.026),y,.12,.052,h,.097,'timber');
    box('#b5a68d',0,y+side*(h/2-.026),.12,w,.051,.096,'timber');
  }
}

export function bins(f,u,y,v,n=3,along=1) {
  const {round,box,shade,block}=f;
  for(let i=0;i<n;i++) {
    const x=u+(along?i*.432:0),z=v+(!along?i*.432:0);
    shade(x,y,z,.72,.639);
    round('#a8acac',x,y+.381,z,.187,.761,'steel');
    round(['#587c53','#205f9b','#b84429','#38393d'][i%4],x,y+.782,z,.203,.157,'gloss');
    round('#1c2023',x,y+.865,z,.119,.009,'paint');
    box('#d2d8cc',x,y+.584,z+.183,.118,.117,.024);
    block(x,z,.384,.389,y-.17,y+1.476);
  }
}

export function sideTable(f,u,y,v,w,d,h=.734){
  f.box('#e9e3d3',u,y+h-.027,v,w,.054,d,'gloss');
  for(const x of [u-w/2+.095,u+w/2-.095])for(const z of [v-d/2+.096,v+d/2-.096]){
    f.round('#8c9290',x,y+h/2-.014,z,.021,h-.061,'steel');
    f.round('#464a49',x,y+.021,z,.026,.035);
  }
  f.shade(u,y,v,w+.61,d+.621,.37);
  f.block(u,v,w,d,y-.34,y+1.34);
}

export function monitor(f,x,y,z,a=0,visible=true) {
  const {box}=localWall(f,x,z,a);
  box('#292a29',0,y+.011,0,.248,.021,.171);
  box('#292d2e',0,y+.162,-.005,.048,.322,.048);
  box('#202632',0,y+.327,-.014,.539,.334,.064,'gloss');
  box(visible?'#214b70':'#16252b',0,y+.334,.021,.499,.284,.011,'gloss');
  if(visible){
    box('#3d6784',-.184,y+.339,.03,.104,.243,.012);
    box('#d3e0de',.051,y+.333,.03,.301,.181,.009);
    for(let k=0;k<5;k++)box(k%2?'#277276':'#657e92',.041,y+.387-.028*k,.039,.173+.011*k,.009,.011);
  }
  box('#282e32',0,y+.016,.257,.39,.023,.127);
  box('#b2b1a5',0,y+.032,.249,.352,.007,.081);
  box('#2d3234',.269,y+.016,.261,.066,.032,.094);
}

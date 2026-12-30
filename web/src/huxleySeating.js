// Tier seating and teaching equipment. One instanced mesh for every
// chair in a room. Keep cut-outs, folded seats and a clear aisle in 3D.
import * as THREE from 'three';
import {BOX,CYL,part,mergeParts} from './geom.js';
import {localWall} from './huxleyFit.js';
import {groundTexture} from './surfaces.js';

const INK='#232d37',CHROME='#949999',ASH='#b39268';

function cushion(w,h,d,low=false){
  if(low)return new THREE.BoxGeometry(w,h,d);
  const a=w/2,b=h/2,r=Math.min(.056,w/5,h/5);
  const outline=new THREE.Shape();
  outline.moveTo(-a+r,-b);outline.lineTo(a-r,-b);
  outline.quadraticCurveTo(a,-b,a,-b+r);
  outline.lineTo(a,b-r);
  outline.quadraticCurveTo(a,b,a-r,b);
  outline.lineTo(-a+r,b);
  outline.quadraticCurveTo(-a,b,-a,b-r);
  outline.lineTo(-a,-b+r);
  outline.quadraticCurveTo(-a,-b,-a+r,-b);
  return new THREE.ExtrudeGeometry(outline,{depth:d-.018,bevelThickness:.009,bevelSize:.008,
    bevelEnabled:true,curveSegments:2,bevelSegments:1}).translate(0,0,-d/2+.009);
}

export function chairs(f,name,colour,kind='tier') {
  const {low,hall}=f;
  const parts=[],seats=[],tier=kind==='tier',tip=kind==='clore';
  const box=(col,x,y,z,sx,sy,sz,rx=0)=>parts.push(part(BOX,col,{x,y,z,sx,sy,sz,rx}));
  const w=tip?.449:.456;
  const shell=tip?'#323b40':tier?'#303338':'#1c303e';
  const pad=cushion(w,.419,.064,low),back=tip?.793:tier?.695:.657;
  const rake=-.112,slope=tip?-.321:-1.535;
  parts.push(part(pad,colour,{y:back,z:-.192,rx:rake}));
  parts.push(part(pad,colour,{y:tip?.627:.468,z:tip?-.014:.015,rx:slope}));
  if(tip){
    parts.push(part(cushion(w-.021,.403,.027,low),'#c9a579',{y:.613,z:.039,rx:slope}));
    box('#444645',0,.459,.075,.228,.021,.026,.19);
  }
  if(tier||tip){
    box('#252932',0,.245,-.061,.074,.458,.091);
    box('#282e35',0,.041,-.037,.152,.047,.279);
    box('#232933',0,.413,-.134,.398,.056,.134);
    if(!low)box(shell,0,back-.113,-.246,w-.039,.188,.048,rake);
    for(const s of [-1,1]) {
      box(shell,s*(w/2-.008),.507,-.058,.021,.216,.239);
      if(!low)box('#33363a',s*(w/2-.008),.632,-.022,.036,.032,.306);
    }
  }else{
    for(const d of [-1,1]){
      box(CHROME,d*.19,.21,-.169,.025,.411,.024,-.07);
      box(CHROME,d*.19,.219,.178,.026,.425,.026,.056);
      box(CHROME,d*.19,.421,.014,.029,.037,.429);
      box(CHROME,d*.19,.5,-.183,.022,.238,.022,-.131);
      box('#222b2d',d*.19,.014,.192,.036,.031,.037);
    }
  }
  if(!low){
    box(shell,0,back+.187,-.236,w-.056,.015,.026,rake);
    box('#1f242a',0,.415,.004,w-.06,.027,.172);
  }
  const material=new THREE.MeshBasicMaterial({vertexColors:true});
  material.customProgramCacheKey=()=>'huxley-upholstery';
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uLoom:groundTexture});
    s.vertexShader='varying vec3 vChair,vBack; varying vec2 vPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vChair=position;
      vBack=normal;
      vPosition=(instanceMatrix*vec4(position,1.)).xz;`);
    s.fragmentShader='varying vec3 vChair,vBack; varying vec2 vPosition; uniform sampler2D uLoom;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 t=mod(vPosition-vec2(1.059,-5.016)+vec2(1.3775,1.313),vec2(2.755,2.626))-vec2(1.3775,1.313);
      float pool=exp(-.846*dot(t,t));
      float nap=texture2D(uLoom,vec2(vChair.x+vChair.z,vChair.y)*2.04).r;
      diffuseColor.rgb*=vec3(1.01,.986,.944)*(.4+.37*pool+.216*nap)
        *(.917+dot(vBack,vec3(-.119,.179,.082)))*(.495+.581*smoothstep(.078,.85,vChair.y));`);
  };
  return {
    seat(x,y,z,a,scale=1){seats.push([x,y,z,a,scale]);},
    finish(){
      const mesh=new THREE.InstancedMesh(mergeParts(parts),material,seats.length);
      const m=new THREE.Matrix4(),scale=new THREE.Vector3();
      for(const [i,[x,y,z,a,w]] of seats.entries()){
        m.makeRotationY(a);m.scale(scale.set(w,1,1));m.setPosition(x,y,z);
        mesh.setMatrixAt(i,m);
        mesh.setColorAt(i,new THREE.Color().setScalar(.97+.075*Math.sin(i*6.36)));
      }
      mesh.name=name;
      hall.add(mesh);
      return mesh;
    },
  };
}

export function projection(f,x,y,z,a,w,h,blank=false,type) {
  if(type)(f.labBoards??=[]).push({x,y,z,a,w,h,type});
  const {box}=localWall(f,x,z,a);
  box('#434b50',0,y,.046,w+.11,h+.153,.092,'steel');
  box('#dfe0d7',0,y,.104,w+.048,h+.071,.055,'whiteboard');
  box('#f3f2ea',0,y,.138,w,h,.023,'whiteboard');
  for(const d of [-1,1])box('#7f8589',w*.5*d,y,.161,.024,h+.068,.022,'steel');
  const bottom=y-h/2;
  box('#a2a6a4',0,bottom,.173,w+.077,.045,.137,'steel');
  if(blank)return;
  for(let i=0;i<4;i++)box(['#243448','#295454','#465d8f','#a3484b'][i],w/2-.599+i*.168,bottom+.038,.203,.118,.023,.024);
  box('#363c40',-w*.271,bottom+.052,.183,.173,.055,.074);
}

export function projector(f,u,h,v,angle){
  const {box,round}=f;
  const {box:b,loc}=localWall(f,u,v,angle);
  box(CHROME,u,h-.011,v,.227,.022,.236,'steel');
  round('#646d72',u,h-.124,v,.027,.253,'steel');
  b('#2c333c',0,h-.323,0,.581,.171,.411,'paint');
  b('#474d51',0,h-.403,0,.523,.026,.362,'steel');
  for(let j=0;j<6;j++)b('#17181c',-.119,h-.369+.019*j,.213,.256,.011,.013);
  for(const [w,d,col,kind]of [[.072,.214,'#101a24','steel'],[.054,.238,'#65899a','gloss'],[.043,.246,'#dbe3d8','lamp']]){
    const [x,z]=loc(.157,d);
    f.put(CYL(w,w,.021,14),col,{x,y:h-.321,z,rx:Math.PI*.5,rz:-angle},kind);
  }
}

export function lectern(f,x,y,z,a,tint='#eae8e1') {
  const {box,loc,block}=localWall(f,x,z,a);
  box('#373d43',0,y+.041,0,1.927,.082,.756,'steel');
  box('#737c82',0,y+.458,0,1.864,.824,.674,'steel');
  box('#969b9a',-.436,y+.474,.362,.886,.722,.081,'steel');
  box('#767b7c',.476,y+.447,.355,.793,.699,.064,'steel');
  for(const t of [-.917,0,.91])box('#bfc4c1',t,y+.47,.379,.031,.743,.036,'steel');
  box(tint,0,y+.923,-.019,2.023,.071,.901,'gloss');
  for(const d of [-1,1]) {
    const [u,v]=loc(.973*d,-.019);
    f.round(tint,u,y+.922,v,.446,.069,'gloss');
    f.round('#747c80',u,y+.454,v,.311,.834,'steel');
  }
  box('#343c44',-.377,y+.966,.033,.536,.032,.223);
  box('#343c44',-.377,y+1.114,.042,.064,.313,.084);
  box('#151c26',-.377,y+1.32,.063,.59,.336,.059);
  box('#284665',-.377,y+1.321,.029,.537,.29,.026,'gloss');
  box('#293036',-.377,y+.986,-.246,.439,.031,.139);
  box('#888a8c',.297,y+1.024,-.016,.331,.128,.27,'steel');
  box('#1b2634',.297,y+1.101,-.016,.273,.051,.184,'gloss');
  const mic=(t,h,d)=>{const [u,v]=loc(t,d);return [u,y+h,v];};
  f.beam(INK,mic(.853,.948,.256),mic(.853,1.32,.233),.01);
  f.beam(INK,mic(.853,1.32,.233),mic(.834,1.443,-.073),.009);
  f.beam(INK,mic(.834,1.443,-.073),mic(.834,1.467,-.168),.018);
  block(0,0,2.744,.914,y-.34,y+1.279);
  f.shade(x,y,z,1.784,3.405,.49);
}

export function speakers(f,x,y,z,a) {
  const {box}=localWall(f,x,z,a);
  box('#2b3033',0,y,.133,.282,.586,.286);
  box('#141a1e',0,y,.286,.254,.564,.019,'cloth');
  if(!f.low)for(let j=-8;j<=8;j++)box('#424548',0,y+.029*j,.299,.236,.009,.008);
  box(ASH,0,y-.236,.304,.041,.016,.009);
}

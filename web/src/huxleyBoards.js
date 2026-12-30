// Original examples for the teaching boards. These are illustrative
// exercises, independent of the modules currently taught in each room.
import * as THREE from 'three';

const navy='#26334a',blue='#20569a',green='#1c716a',red='#aa413a';
const ink='"Chalkboard SE", "Segoe Print", "Comic Sans MS", cursive';
const sans='Arial, Helvetica, sans-serif';
const W=700,H=408;

function diagram(g,type,ratio){
  const projected=type.startsWith('slide');
  const height=W/ratio;
  g.scale(1,H/height);
  const font=projected?sans:ink;
  g.fillStyle=projected?'#183454':'#d9d9d4';
  g.fillRect(0,0,W,height);
  g.lineCap=g.lineJoin='round';
  function text(t,x,y,size,col=navy,align='left'){
    g.font=(projected?'600 ':'500 ')+size+'px '+font;
    g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y);
  }
  function line(col,width,...p){
    g.beginPath();g.moveTo(...p[0]);
    for(const [x,y] of p.slice(1))g.lineTo(x,y);
    g.strokeStyle=col;g.lineWidth=width;g.stroke();
  }
  function node([x,y],s,col=blue){
    g.fillStyle='#dcddd7';g.strokeStyle=col;g.lineWidth=3;
    g.beginPath();g.ellipse(x,y,29,30,.15,0,Math.PI*2);g.fill();g.stroke();
    text(s,x,y+2,31,col,'center');
  }
  if(type==='tree'){
    text('Binary search tree',44,62,37);
    line(blue,3,[45,93],[292,88],[351,92]);
    const pos=[[350,151],[190,266],[517,264],[111,371],[258,375],[489,364],[611,369]];
    for(let i=1;i<7;i++)line(blue,3,pos[i],pos[(i-1)>>1]);
    for(const [i,v]of [8,3,12,1,5,9,15].entries())node(pos[i],v,i%2?blue:navy);
    text('in-order',58,height-91,31,red);
    text('1,  3,  5,  8,  9,  12,  15',191,height-44,34,green);
  }else if(type==='graph'){
    text('Shortest path',33,41,32);
    const nodes=[[78,175],[222,106],[239,260],[388,149],[523,212],[644,131]];
    for(const [i,j,n,path]of [[0,1,2,1],[0,2,5],[1,2,1],[1,3,4,1],[2,3,6],[2,4,8],[3,4,2,1],[3,5,7],[4,5,1,1]]){
      const [a,b]=nodes[i],[x,y]=nodes[j];
      line(path?red:blue,path?4:2,nodes[i],nodes[j]);
      text(n,(a+x)/2+(j===2&&i===1?24:0),(b+y)/2-18,24,navy,'center');
    }
    nodes.forEach((p,i)=>node(p,'ABCDEF'[i]));
    text('A  →  B  →  D  →  E  →  F',302,303,27,red);
    text('2 + 4 + 2 + 1 = 9',358,43,27,green);
  }else if(type==='queue'){
    text('Queue',45,59,43);text('first in, first out',259,67,34,green);
    for(let i=0;i<5;i++){
      const x=125+i*90;
      line(blue,3,[x,208],[x+87,209],[x+88,298],[x-1,297],[x,208]);
      if(i<3)text(10*(i+1),x+44,256,38,blue,'center');
    }
    text('front',133,147,31,red);line(red,3,[173,172],[169,201],[160,184]);
    text('back',365,146,31,red);line(red,3,[378,170],[353,199],[354,181]);
    text('enqueue (40)',97,396,33,green);text('dequeue ( )   →   10',124,456,33,navy);
  }else if(type==='sort'){
    text('Merge',34,42,31);
    text('[ 1, 4, 7 ]',83,113,35,blue);text('[ 2, 3, 9 ]',444,114,35,green);
    line(blue,3,[198,146],[287,193],[264,191]);line(green,3,[519,149],[440,195],[460,192]);
    text('[ 1, 2, 3, 4, 7, 9 ]',206,236,36);
  }else{
    const wave=type==='slide-wave';
    text('COMPUTING     /     '+(wave?'SIGNALS':'CURVES'),33,32,15,'#96d5e5');
    text(wave?'Sampling a sine wave':'Quadratic Bézier curves',33,72,30,'#f4f7fd');
    const y=height*.584;
    if(wave){
      for(let i=-2;i<=2;i++)line('#3b597b',1,[47,y+41*i],[649,y+41*i]);
      line('#89a2ba',1.5,[47,y],[649,y]);
      const p=t=>[49+598*t,y-80*Math.sin(4*Math.PI*t)];
      line('#6fc8da',3,...Array.from({length:145},(_,i)=>p(i/144)));
      for(let i=0;i<=16;i++){
        const [x,z]=p(i/16);line('#f4c489',2,[x,y],[x,z]);
        g.beginPath();g.arc(x,z,5,0,Math.PI*2);g.fillStyle='#f9cd8b';g.fill();
      }
      text('8 samples per period',52,height-32,18,'#f2c48a');
    }else{
      const a=[91,y+73],b=[231,y-115],c=[597,y+21];
      line('#7394b9',2,a,b,c);
      const p=t=>[0,1].map(k=>a[k]*(1-t)**2+2*b[k]*t*(1-t)+c[k]*t*t);
      line('#82ddc9',4,...Array.from({length:93},(_,i)=>p(i/92)));
      const half=(x,z)=>x.map((d,i)=>(d+z[i])/2);
      line('#f2c686',2,half(a,b),half(b,c));
      for(const [i,[x,z]]of [a,b,c,p(.5)].entries()){
        g.fillStyle=i===3?'#f2c686':'#c7dbee';g.beginPath();g.arc(x,z,6,0,6.284);g.fill();
        text(['P₀','P₁','P₂','t = 0.5'][i],x+11,z-10,18,g.fillStyle);
      }
      text('B(t)  =  (1 − t)² P₀  +  2t (1 − t) P₁  +  t² P₂',94,height-29,21,'#fff0cd');
    }
  }
}

export function computingBoards(f){
  const entries=f.labBoards;
  if(!entries?.length)return;
  const s=f.low?.5:1,cv=document.createElement('canvas'),rows=Math.ceil(entries.length/2);
  cv.width=s*(W+12)*2;cv.height=s*(H+12)*rows;
  const g=cv.getContext('2d'),pos=[],uv=[],indices=[];
  if(!g?.scale||!g.clip||!g.ellipse)return;
  g.scale(s,s);
  for(const [k,{x,y,z,a,w,h,type}]of entries.entries()){
    const left=k%2*(W+12)+6,top=Math.floor(k/2)*(H+12)+6;
    g.save();g.translate(left,top);g.beginPath();g.rect(0,0,W,H);g.clip();
    diagram(g,type,w/h);
    g.restore();
    const c=Math.cos(a),sn=Math.sin(a);
    for(const [i,j]of [[0,0],[1,0],[1,1],[0,1]]){
      const t=(i-.5)*(w-.044);
      pos.push(x+t*c+.151*sn,y+(j-.5)*(h-.043),z-t*sn+.151*c);
      uv.push((left+1+i*(W-2))*s/cv.width,1-(top+1+(1-j)*(H-2))*s/cv.height);
    }
    indices.push(4*k,4*k+1,4*k+2,4*k,4*k+2,4*k+3);
  }
  const map=new THREE.CanvasTexture(cv);
  map.anisotropy=4;map.colorSpace=THREE.SRGBColorSpace;
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map}));
  mesh.name='Huxley · Computing examples';
  f.hall.add(mesh);
  delete f.labBoards;
  return mesh;
}

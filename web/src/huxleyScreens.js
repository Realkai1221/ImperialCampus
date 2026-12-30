// Eight original desktop images on one sheet. Leave a dark gutter around
// each picture so an adjacent bright window stays out of the smaller mipmaps.
import * as THREE from 'three';

const W=640,H=360,CW=672,CH=400;
const modes=['sleep','lock','desktop','terminal','editor','plot','waves','tower'];
const white='#f2f3f6',grey='#afb7c7',orange='#ff8956',mint='#7ee4c1',blue='#77c9ff';

function paint(g,mode,low){
  const rect=(col,x,y,w,h,r=0)=>{
    g.fillStyle=col;
    if(r&&g.roundRect){g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
    else g.fillRect(x,y,w,h);
  };
  const dot=(col,x,y,r)=>{
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  const ramp=(x,y,u,v,...cols)=>{
    const gradient=g.createLinearGradient?.(x,y,u,v);
    if(!gradient?.addColorStop)return cols[0];
    cols.forEach((col,i)=>gradient.addColorStop(i/(cols.length-1),col));
    return gradient;
  };
  const text=(str,x,y,size=13,col=white,align='left',font='Arial, sans-serif')=>{
    g.font=size+'px '+font;g.textAlign=align;g.fillStyle=col;g.fillText(str,x,y);
  };
  const mono=(str,x,y,col=white)=>text(str,x,y,14,col,'left','Menlo, Consolas, monospace');
  const line=(col,w,n,point)=>{
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();
    for(let i=0;i<=n;i++)g.lineTo(...point(i/n));
    g.stroke();
  };
  const grid=(x,y,w,h,dx,dy)=>{
    for(let i=0;i<=w;i+=dx)rect('#394355',x+i,y,1,h);
    for(let i=0;i<=h;i+=dy)rect('#394355',x,y+i,w,1);
  };
  // The copper dome, lantern, cupolas and paired belfry arches of Queen’s Tower.
  function tower(x,y,s,col,sky){
    g.save();g.translate(x,y);g.scale(s,s);
    rect(col,-12,-129,24,129);
    for(const h of [-119,-88,-11])rect(col,-16,h,32,4);
    for(const i of [-1,1]){
      rect(col,13*i-3,-134,6,45);
      dot(col,13*i,-134,3);
      dot(sky,4*i,-109,3);
      rect(sky,4*i-3,-109,6,12);
    }
    dot(col,0,-131,10);rect(col,-10,-131,20,8);
    rect(col,-2,-147,4,9);dot(col,0,-147,2.6);
    rect(col,-.7,-154,1.4,6);g.restore();
  }
  if(mode==='sleep'){
    rect(ramp(0,0,230,H,'#2a313a','#151d27','#11151c'),0,0,W,H);
    return;
  }
  if(mode==='lock'){
    rect(ramp(0,0,70,310,'#271942','#70295a','#dd575c','#ffb26c'),0,0,W,H);
    dot('#ffcf8a',523,211,55);
    for(let i=0;i<35;i++){
      const y=278+14*Math.cos(i*2.37);
      rect('#944257',19*i,y,22,90);
    }
    tower(499,317,1.38,'#41203e','#ffc987');
    for(let i=0;i<45;i++)dot('#41203e',15*i,317+12*Math.sin(i*3.74),23);
    rect('#41203e',0,314,W,46);
    text('14:32',320,147,78,white,'center');
    text('Huxley Building',320,178,20,white,'center');
    line(white,2,16,t=>[267-4*Math.cos(t*Math.PI),330-5*Math.sin(t*Math.PI)]);
    rect(white,261,330,12,9,2);
    text('Session locked',282,339,14);
    return;
  }
  // Shared top panel, desktop launcher and small window controls.
  rect(ramp(28,0,555,347,'#361846','#77214e','#d5445e','#f57a41'),0,0,W,H);
  if(mode==='desktop'||mode==='terminal'){
    for(let j=0;j<23;j++)line('#ffdeb64d',1.5,80,t=>
      [t*W,210+85*Math.cos(5*t+j*.046)+5*j-175*t*t]);
  }
  rect('#201c27',0,0,W,22);
  text('Activities',10,16);text('14:32',320,16,13,white,'center');
  for(let i=0;i<4;i++)rect(white,588+4*i,14-3*i,2,3+3*i);
  dot(mint,620,11,4);
  rect('#211927e8',0,22,36,338);
  for(const [i,col]of ['#ff884c','#59a7da','#534667','#896bb3','#329181'].entries()){
    const y=36+i*37;
    rect(col,6,y,24,24,5);
    if(i===1){
      dot(white,18,y+12,8);dot(col,18,y+12,6);
      rect(white,11,y+11,14,2);rect(white,17,y+5,2,14);
    }else if(i===4)line(white,2,20,t=>[10+16*t,y+12-5*Math.sin(t*2*Math.PI)]);
    else text(['≡','','›_','{ }'][i],18,y+17,16,white,'center');
  }
  for(let i=0;i<9;i++)dot(white,12+i%3*6,331+6*Math.floor(i/3),1.6);
  if(mode==='desktop'){
    for(const [i,name]of ['Home','Lab files'].entries()){
      const y=43+i*62;
      rect('#f5aa52',60,y,15,9,2);rect('#ffe2ae',60,y+5,31,21,3);
      text(name,76,y+42,12,white,'center');
    }
    return;
  }
  const shell=mode==='terminal',x=shell?94:36,y=shell?48:22,w=shell?491:604;
  const titles={terminal:'Terminal',editor:'Editor',plot:'Oscillations',waves:'Wave tank',tower:'Projectile motion'};
  rect('#1c2331',x,y,w,shell?273:338);
  rect('#393642',x,y,w,27);
  text(titles[mode],x+w/2,y+18,14,white,'center');
  text('−     □',x+w-74,y+18);
  dot('#68636d',x+w-15,y+13,8);text('×',x+w-15,y+18,15,white,'center');
  if(shell){
    rect('#301930',94,75,w,246);
    rect('#4a374b',94,75,w,25);rect(orange,94,98,163,2);
    text('~/practical',139,92);text('~/data',307,92,13,grey);
    const rows=['$ make run','Building wave solver …','Grid      512 × 256','Step      0.002 s',
      'Sources   2','Running simulation','[==========================]   100%','Saved field.csv','$ '];
    rows.forEach((s,i)=>mono(s,111,126+21*i,[0,6,8].includes(i)?mint:i===7?orange:white));
    rect(white,128,282,8,15);
  }else if(mode==='editor'){
    rect('#141925',36,49,136,311);rect('#373f52',36,104,136,23);
    for(const [i,file]of ['PRACTICAL','  data','  spring.py','  plot.py','  notes.txt'].entries())
      text(file,51,73+i*23,13,i===2?white:grey);
    rect('#292f40',172,49,468,27);rect(orange,172,49,115,2);
    text('spring.py   ×',187,67);text('plot.py',304,67,13,grey);
    const code=['# Damped spring','def step(x, v, dt):','    a = -k * x - drag * v',
      '    v = v + a * dt','    x = x + v * dt','    return x, v','',
      'for t in time:','    x, v = step(x, v, dt)','    trace.append((t, x))'];
    code.forEach((row,i)=>{
      const y=100+23*i;
      mono(String(i+1),185,y,'#8c97aa');
      let x=217;
      for(const token of row.split(/\b/)){
        const keyword=['def','return','for','in'].includes(token);
        mono(token,x,y,!i?mint:keyword?'#e594ff':token==='step'?blue:white);
        x+=g.measureText?.(token)?.width??token.length*8.4;
      }
    });
    rect('#316891',36,339,604,21);text('main',54,354);text('Ln 10      Spaces  4      UTF-8',450,354);
  }else if(mode==='plot'){
    text('Free decay',65,85,22);text('Displacement  (cm)',65,110,14,grey);
    grid(79,126,520,176,52,44);
    for(let i=0;i<=5;i++)text(i,79+i*104,321,13,grey,'center');
    text('Time  (s)',339,344,13,grey,'center');
    for(let j=-2;j<=2;j++)text(j,70,219-j*44,12,grey,'right');
    const sample=t=>[79+520*t,214-83*Math.cos(31.4*t)*Math.exp(-2.2*t)];
    for(const s of [-1,1])line(orange,1.8,80,t=>[79+520*t,214+s*83*Math.exp(-2.2*t)]);
    line(mint,3,260,sample);
    for(let i=0;i<=25;i++)dot(white,...sample(i/25),2.7);
    dot(mint,400,82,4);text('Signal',412,87);dot(orange,499,82,4);text('Envelope',511,87);
  }else if(mode==='waves'){
    text('Two point sources',61,84,21);text('Amplitude',500,87,13,grey);
    const ink=['#2b336b','#335194','#4272a9','#469dbb','#7ed0c7','#f0d491','#f89e65','#fc6852'];
    ink.forEach((c,i)=>rect(c,500+13*i,102,13,12));
    text('−',500,132);text('+',596,132);
    // Sum the two circular wave fields once, in the atlas, at startup.
    const step=low?6:3,wave=(x,y)=>Math.cos(.18*Math.hypot(x-102,y));
    for(let i=0;i<408;i+=step)for(let j=0;j<222;j+=step){
      const intensity=(2+wave(i,j-73)+wave(i,j-149))*.25;
      rect(ink[Math.floor((ink.length-.001)*intensity)],62+i,103+j,step,step);
    }
    for(const y of [176,252]){dot('#292236',164,y,6);dot(white,164,y,3);}
    text('Frequency',500,193,13,grey);text('4.0 Hz',500,220,22,mint);
    text('Phase',500,269,13,grey);text('0°',500,296,22,mint);
  }else{
    text('Queen’s Tower',63,82,21);text('Horizontal launch     •     no drag',608,81,14,grey,'right');
    grid(65,106,540,200,45,40);
    tower(115,306,175/154,'#bfccda','#2c3850');
    rect('#87aaa4',65,306,540,3);
    // 2 pixels per metre. Flight ends when the particle hits the lawn.
    const duration=Math.sqrt(2*87.5/9.81);
    for(const [speed,col]of [[24,blue],[40,orange],[56,mint]]){
      const point=t=>[115+2*speed*t*duration,131+175*t*t];
      line(col,2.5,64,point);
      for(let j=1;j<=5;j++)dot(col,...point(j/5),4);
      text(speed+' m/s',point(1)[0],333,14,col,'center');
    }
  }
}

function atlas(low){
  const cv=document.createElement('canvas'),scale=low?.5:1;
  cv.width=2*CW*scale;cv.height=4*CH*scale;
  const g=cv.getContext('2d');
  if(g?.beginPath&&g.clip){
    g.scale(scale,scale);
    g.fillStyle='#161b25';g.fillRect(0,0,CW*2,CH*4);
    for(const [i,mode]of modes.entries()){
      g.save();
      g.translate(i%2*CW+(CW-W)/2,Math.floor(i/2)*CH+(CH-H)/2);
      g.beginPath();g.rect(0,0,W,H);g.clip();
      paint(g,mode,low);
      g.restore();
    }
  }
  const map=new THREE.CanvasTexture(cv);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=low?1:4;
  return map;
}

// The desk supplies the centre of the visible panel, facing local +v.
// Consecutive workstations include a few idle machines in each row.
const cycle=[4,1,6,0,3,2,7,1,5,0,4,3,1,7,0,2,6,5,1,0,3,4,2];
export function pcDisplay(f,u,y,v,a,seed,width=.495){
  const {pos,uv,idx}=f.pcScreens??={pos:[],uv:[],idx:[]};
  const k=cycle[Math.abs(seed|0)%cycle.length],base=pos.length/3;
  const x=k%2*CW+(CW-W)/2,z=Math.floor(k/2)*CH+(CH-H)/2;
  const c=Math.cos(a),s=Math.sin(a);
  for(const [i,j]of [[0,0],[1,0],[1,1],[0,1]]){
    const du=(i-.5)*width;
    pos.push(u+du*c,y+(j-.5)*width*9/16,v-du*s);
    uv.push((x+i*W)/(2*CW),1-(z+(1-j)*H)/(4*CH));
  }
  idx.push(base,base+1,base+2,base,base+2,base+3);
}

export function finishScreens(f){
  if(!f.pcScreens)return;
  const {pos,uv,idx}=f.pcScreens;
  delete f.pcScreens;
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geom.setIndex(idx);
  const mesh=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({map:atlas(f.low)}));
  mesh.name='Huxley · workstation displays';
  f.hall.add(mesh);
  return mesh;
}

// Teaching surfaces in the local frame of Blackett. One static texture per
// subject, shared by all copies in this hall (including the corridor prints).
import * as THREE from 'three';

const TAU=2*Math.PI, boardGreen='#22473f', paper='#f7f1e0', sky='#121e3a';
const sans='Arial, Helvetica, sans-serif';
const hand='"Chalkboard SE", "Segoe Print", "Comic Sans MS", cursive';
const materials=new WeakMap();

function pens(g){
  g.lineCap=g.lineJoin='round';
  g.textBaseline='middle';
  function text(s,x,y,size,col,max,align='left',weight=600,font=sans){
    g.textAlign=align;
    g.fillStyle=col;
    g.font=weight+' '+size+'px '+font;
    g.fillText(s,x,y,max);
  }
  function rect(x,y,w,h,col){
    g.fillStyle=col;
    g.fillRect(x,y,w,h);
  }
  function dot(x,y,r,col){
    g.fillStyle=col;
    g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  }
  function path(points,col,width=3,fill=false){
    g.beginPath();
    g.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)g.lineTo(...points[i]);
    if(fill){g.fillStyle=col;g.fill();}
    else {g.lineWidth=width;g.strokeStyle=col;g.stroke();}
  }
  function arrow(x,y,x1,y1,col,w=4,head=13){
    const a=Math.atan2(y1-y,x1-x);
    const tip=b=>[x1-head*Math.cos(a+b),y1-head*Math.sin(a+b)];
    path([[x,y],[x1,y1]],col,w);
    path([tip(.48),[x1,y1],tip(-.48)],col,w);
  }
  // A repeatable fleck pattern keeps a change of quality or a reload from
  // rearranging the stars and the traces left by the board eraser.
  let seed=562;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return {g,text,rect,dot,path,arrow,rand};
}

// The screen strip and the trace use the same Fraunhofer intensity. The
// slit spans five wavelengths. The two dashed rays locate its first nulls.
function wave({g,text,rect,path,arrow},title){
  const cyan='#76e7f5',white='#f3fbfe',gold='#ffcf70',rule='#53718d';
  text(title,54,76,70,white,862);
  text('WAVE OPTICS',1222,79,29,cyan,290,'right');
  rect(56,136,1168,2,rule);
  const slit=290,screen=865,mid=377,half=172,lambda=27,a=5*lambda;
  const top=mid-half,span=screen-slit,angle=Math.asin(lambda/a);
  for(const [label,x] of [['Incident wave',155],['Diffracted wave',574],['Intensity',1069]])
    text(label,x,170,28,white,244,'center',500);
  for(let i=0;i<7;i++)rect(53+i*lambda,top,5,2*half,cyan);
  arrow(69,mid,206,mid,white,5,18);
  for(const sign of [-1,1]){
    rect(slit-8,mid+sign*a/2,16,sign*(half-a/2),'#b5c9dc');
    arrow(252,mid+sign*21,252,mid+sign*(a/2-2),gold,3,10);
  }
  text('a',252,mid,38,gold,38,'center','italic','Georgia, serif');
  g.save();
  g.beginPath();g.rect(slit+8,top,span-8,2*half);g.clip();
  for(let r=lambda;r<span+lambda;r+=lambda){
    g.beginPath();g.arc(slit,mid,r,-Math.PI/2,Math.PI/2);
    g.strokeStyle='#4799b4';g.lineWidth=4;g.stroke();
    g.beginPath();g.arc(slit,mid,r,-angle,angle);
    g.strokeStyle=cyan;g.lineWidth=6;g.stroke();
  }
  g.setLineDash([11,9]);
  for(const s of [-1,0,1])
    path([[slit,mid],[screen,mid+s*span*Math.tan(angle)]],s?gold:'#c4ebf6',3);
  g.restore();
  text('θ',492,mid-21,31,gold,26,'center','italic','Georgia, serif');
  const trace=[],strip=g.createLinearGradient?.(0,top,0,mid+half);
  for(let dy=-half;dy<=half;dy++){
    const beta=Math.PI*a/lambda*dy/Math.hypot(span,dy);
    const intensity=beta?(Math.sin(beta)/beta)**2:1;
    if(dy%4===0)strip?.addColorStop?.((dy+half)/(2*half),'rgba(119,238,255,'+Math.sqrt(intensity)+')');
    trace.push([933+268*intensity,mid+dy]);
  }
  rect(screen,top,31,2*half,strip||cyan);
  path([[933,top],[933,mid+half]],rule,3);
  path([[933,mid], [1210,mid]],rule,2);
  path(trace,cyan,6);
  rect(56,591,1168,2,rule);
  text('First minimum',55,650,34,white,248);
  text('a sin θ = λ',329,650,51,gold,293,'left','italic','Georgia, serif');
  text('Narrower slit → wider pattern',1222,650,40,white,578,'right');
}

function chalkPens({g,rect,rand,path,text}){
  for(let i=0;i<170;i++){
    const x=rand()*1250-150,y=rand()*560;
    path([[x,y],[x+145,y+rand()*24-12],[x+340,y+rand()*28-14]],
      i%2?'#e3f1d905':'#091d1906',3+rand()*33);
  }
  function write(s,x,y,size,col,max,align='left'){
    g.save();g.translate(x,y);g.rotate((rand()-.5)*.034);
    text(s,0,0,size,col,max,align,400,hand);
    g.restore();
  }
  function dust(){
    for(let i=0;i<4200;i++)rect(rand()*1200,rand()*560,1+rand()*3,2,i%3?'#132d282a':'#d7edda0c');
  }
  return {write,dust,white:'#eaf2dd',lemon:'#ffe395',blue:'#93e4ef',rose:'#ffb3a1'};
}

function chalk(p,title){
  const {path,arrow,dot,g}=p;
  const {write,dust,white,lemon,blue,rose}=chalkPens(p);
  write(title,48,64,62,white,625);
  path([[50,106],[235,102],[462,105],[636,99]],lemon,3);
  arrow(82,480,633,480,white,4);
  arrow(82,480,82,142,white,4);
  write('B',28,147,41,white,34);
  write('λ',55,162,25,white,18);
  write('λ',627,513,40,white,34);
  // Planck's law per unit wavelength, all three temperatures on one scale.
  // Wavelength is in nm. The common numerator cancels on normalisation.
  const radiance=(nm,T)=>1/(nm**5*Math.expm1(1.43878e7/(nm*T)));
  const peak=2.898e6/6000,scale=300/radiance(peak,6000);
  const x=nm=>82+nm*.302;
  g.setLineDash([8,10]);
  path([[x(peak),180],[x(peak),483]],'#e2edcf9e',3);
  g.setLineDash([]);
  write('λ',x(peak)-24,512,38,white,27);
  write('max',x(peak),525,24,white,49);
  for(const [T,col,y]of [[6000,blue,217],[5000,lemon,292],[4000,rose,367]]){
    const points=[];
    for(let nm=20;nm<=1750;nm+=10)points.push([x(nm),480-scale*radiance(nm,T)]);
    path(points,col,5);
    const nm=2.898e6/T;
    dot(x(nm),480-scale*radiance(nm,T),6,col);
    write(T+' K',451,y,34,col,151);
  }
  write('Wien’s law',734,97,58,lemon,387);
  write('λ',719,208,64,white,53);
  write('max',757,235,33,white,78);
  write('T  =  b',850,204,66,white,255);
  write('b ≈ 2.90 × 10',699,304,45,blue,289);
  write('−3',991,279,28,blue,46);
  write('m K',1049,304,45,blue,108);
  write('Hotter bodies peak at',705,418,40,white,447);
  write('shorter wavelengths.',705,483,42,lemon,452);
  dust();
}

function lens(p,title){
  const {path,arrow,dot,g}=p;
  const {write,dust,white,lemon,blue,rose}=chalkPens(p);
  write(title,51,61,57,white,555);
  path([[48,104],[211,100],[559,105]],blue,4);
  for(const [i,d]of ['f','u','v'].entries()){
    const x=689+174*i;
    write('1',x,39,40,white,52,'center');
    path([[x-32,64],[x+30,62]],white,3);
    write(d,x,92,44,white,52,'center');
    if(i<2)write(i?'+':'=',x+83,63,46,lemon,49,'center');
  }
  const cx=618,y=300,f=143,u=366,v=f*u/(u-f),h=120;
  const object=[cx-u,y-h],image=[cx+v,y+h*v/u];
  g.setLineDash([17,8]);
  path([[49,y],[1151,y]],'#d3e2d5ba',3);
  g.setLineDash([]);
  for(const s of [-1,1]){
    const edge=[];
    for(let i=-20;i<=20;i++)edge.push([cx+s*23*(1-(i/20)**2),y+i*8]);
    path(edge,blue,4);
    dot(cx+s*f,y,6,white);
    write('F',cx+s*f,y+30,33,white,35,'center');
  }
  arrow(cx-u,y,...object,lemon,7,21);
  arrow(cx+v,y,...image,lemon,7,21);
  path([object,[cx,y-h],image],rose,4);
  path([object,image],blue,4);
  arrow(cx-u,y-h,cx-142,y-h,rose,4);
  arrow(...object,cx-119,y-h*119/u,blue,4);
  write('object',85,182,41,lemon,143);
  write('image',891,375,41,lemon,166);
  for(const [x,d]of [[cx-u,'u'],[cx+v,'v']]){
    path([[x,450],[x,491]],white,3);
    arrow(cx,470,x,470,white,3);
    write(d,(cx+x)/2,512,41,white,52,'center');
  }
  path([[cx,450],[cx,491]],white,3);
  dust();
}

function spectra({text,rect,path},title){
  const ink='#162c40',teal='#087470';
  text('ATOMIC PHYSICS',45,54,25,teal,435);
  text('01',654,54,25,teal,55,'right');
  rect(45,86,610,3,teal);
  text(title,41,160,77,ink,619);
  text('The Balmer series',45,233,37,teal,610,'left',500);
  rect(0,287,700,295,sky);
  const x=nm=>49+(nm-400)*2;
  for(let nm=400;nm<=700;nm+=10){
    const major=nm%100===0;
    rect(x(nm),582,2,major?23:11,ink);
    if(major)text(''+nm,x(nm),632,27,ink,74,'center');
  }
  text('Wavelength (nm)',350,682,28,ink,450,'center',500);
  for(const [n,nm,col,ink2]of [[6,410,'#8979ff','#5141a6'],[5,434,'#718fff','#4153b8'],
      [4,486,'#61ddfc','#067793'],[3,656,'#ff5c4f','#b9352b']]){
    const px=x(nm);
    for(const [w,alpha] of [[35,'0f'],[22,'23'],[13,'5a'],[7,'ff']])
      rect(px-w/2,287,w,295,col+alpha);
    rect(px-1,287,2,295,'#fffce4c9');
    const cx=119+(6-n)*154;
    path([[cx-61,753],[cx+61,753]],ink2,6);
    text(n+' → 2',cx,799,33,ink2,126,'center');
    text(nm+' nm',cx,849,28,ink,130,'center',500);
  }
  text('Each line marks an electron dropping',350,916,30,ink,621,'center',500);
  text('to the second energy level.',350,955,30,ink,620,'center',500);
}

function orbits({g,text,rect,dot,path,rand},title){
  const gold='#ffc469',teal='#74e7d5';
  for(let i=0;i<205;i++)dot(rand()*700,248+rand()*500,rand()*1.8+.4,'#e1e6f5a1');
  text('ASTROPHYSICS',45,54,25,teal,435);
  text('02',654,54,25,teal,55,'right');
  rect(45,86,610,3,teal);
  text(title,41,160,75,paper,619);
  text('Kepler’s second law',45,233,37,teal,610,'left',500);
  // Equal steps in mean anomaly represent equal times. Solve Kepler's
  // equation for each marker and the boundaries of the coloured sectors.
  const a=274,e=.56,b=a*Math.sqrt(1-e*e),focus=[350-a*e,507];
  function position(M){
    let E=M;
    for(let i=0;i<6;i++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
    return [350-a*Math.cos(E),507+b*Math.sin(E)];
  }
  const step=TAU/32;
  for(const [M,col,label,x] of [[0,gold,'Faster',108],[Math.PI,teal,'Slower',592]]){
    const sector=[focus];
    for(let j=-16;j<=16;j++)sector.push(position(M+j*step/8));
    path(sector,col+'65',0,true);
    path([sector[1],focus,sector.at(-1)],col,3);
    dot(...position(M),12,col);
    text(label,x,312,27,col,129,'center');
  }
  g.beginPath();g.ellipse(350,507,a,b,0,0,TAU);
  g.strokeStyle='#e0ecff';g.lineWidth=3;g.stroke();
  for(let i=0;i<32;i++)dot(...position(i*step),4.6,paper);
  for(const [r,c]of [[65,'#ffbc401a'],[43,'#ffae343a'],[29,gold],[21,'#fff5bc']])dot(...focus,r,c);
  text('A planet moves faster near its star.',45,798,37,paper,610);
  text('The line joining them sweeps out',45,871,34,paper,610,'left',500);
  text('equal areas in equal times.',45,928,37,teal,608);
}

function thermal({text,rect,path,dot},title){
  const deep='#103455',azure='#1d6487',hot='#cd5425';
  rect(0,0,1280,125,deep);
  text(title,60,66,53,'#ffffff',860);
  text('THERMAL PHYSICS',1218,65,23,'#99ddd3',275,'right');
  text('Which wavelengths does the eye see?',64,189,36,deep,998);
  const x=nm=>66+.934*(nm-300),y=610;
  const radiance=nm=>1/(nm**5*Math.expm1(1.43878e7/(nm*5800)));
  const scale=310/radiance(2.898e6/5800);
  const colours=['#6d52ad','#3357ba','#2d8dbe','#39aa91','#67b854','#ced850','#f0cc51','#e9963d','#ce4e32'];
  for(let i=0;i<9;i++)rect(x(380+40*i),246,x(420)-x(380)+1,y-246,colours[i]+'78');
  for(let k=0;k<=4;k++)path([[66,y-90*k],[824,y-90*k]],'#9daeb8',1.7);
  path([[66,244],[66,y],[834,y]],deep,4);
  path(Array.from({length:161},(_,k)=>[x(300+5*k),y-scale*radiance(300+5*k)]),deep,7);
  dot(x(500),300,10,hot);
  for(let nm=300;nm<=1100;nm+=100)text(String(nm),x(nm),638,21,azure,66,'center');
  text('Wavelength  /  nm',441,687,24,deep,400,'center');
  text('5,800 K',906,343,46,hot,296);
  text('Peak near 500 nm',906,406,29,deep,337);
  text('Visible light spans',906,504,27,azure,333);
  text('about 380–740 nm.',906,547,27,azure,333);
}

// Original marker sketch of the two-source construction in Room 311.
function interference({text,path,arrow,dot}){
  const blue='#335586',red='#a34340',grey='#454e55';
  const note=(s,x,y,n,w,col=blue)=>text(s,x,y,n,col,w,'left',400,hand);
  note('Two coherent sources',67,64,40,522);
  path([[61,96],[204,94],[472,97]],blue,2);
  note('Δr = d sin θ',86,195,42,397);
  note('Δr = mλ    →    maxima',83,296,37,455,red);
  note('y ≃ mλL / d',82,392,43,398,grey);
  const x=646,z=263;
  for(const k of [-1,1]){
    path([[x,z+157*k],[x,z+77*k]],grey,5);
    dot(x,z+64*k,6,blue);
    path([[x,z+64*k],[1064,109]],blue,3);
  }
  path([[x,z-52],[x,z+52]],grey,4);
  path([[1064,41],[1064,422]],grey,5);
  path([[x,z],[1064,z]],grey,2);
  dot(1064,109,8,red);
  arrow(1106,z,1106,109,red);
  arrow(1106,109,1106,z,red);
  note('y',1124,179,32,40,red);
  note('d',591,261,36,40,grey);
  note('L',846,314,29,51,grey);
}

const subjects={
  interference:['Two coherent sources','#e3e8e6',1200,490,interference],
  thermal:['The visible spectrum','#f1f0e9',1280,720,thermal],
  wave:['Single-slit diffraction','#102840',1280,720,wave],
  chalk:['Black-body radiation',boardGreen,1200,560,chalk],
  lens:['Thin converging lens',boardGreen,1200,560,lens],
  spectra:['Hydrogen lines',paper,700,1000,spectra],
  orbits:['Planetary motion',sky,700,1000,orbits],
};

function print(subject,scale){
  const [title,bg,w,h,paint]=subject;
  const canvas=globalThis.document?.createElement?.('canvas');
  if(!canvas)return new THREE.MeshBasicMaterial({color:bg});
  canvas.width=w*scale;
  canvas.height=h*scale;
  const g=canvas.getContext?.('2d');
  if(!g)return new THREE.MeshBasicMaterial({color:bg});
  g.fillStyle=bg;
  g.fillRect?.(0,0,canvas.width,canvas.height);
  if(g.scale&&g.fillText&&g.ellipse&&g.clip&&g.setLineDash){
    g.save();
    g.scale(scale,scale);
    paint(pens(g),title);
    g.restore();
  }else{
    g.fillStyle=bg===paper?sky:paper;
    g.font='bold '+Math.round(54*scale)+'px '+sans;
    g.fillText?.(title,32*scale,78*scale,canvas.width-64*scale);
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=scale===1?8:scale===.75?4:2;
  return new THREE.MeshBasicMaterial({map});
}

export function physicsBoard(f,{u,y,v,a=0,w,h,kind='wave'}){
  const subject=subjects[kind],quality=f.world?.quality;
  const scale=f.low||quality==='low' ? .5 : quality==='medium' ? .75 : 1;
  let cache=materials.get(f.hall);
  if(!cache)materials.set(f.hall,cache=new Map());
  const key=kind+scale;
  if(!cache.has(key))cache.set(key,print(subject,scale));
  const board=new THREE.Mesh(new THREE.PlaneGeometry(w,h),cache.get(key));
  board.name='Blackett · '+subject[0];
  board.position.set(u,y,v);
  board.rotation.y=a;
  f.hall.add(board);
  return board;
}

// Interpretive models for the physics corridors. The instruments, glazing,
// lettering and lamps all go into the existing room batches.
import * as THREE from 'three';
import {localWall,RIGHT} from './huxleyFit.js';
import {physicsBoard} from './physicsDiagrams.js';

const ink='#182833',iron='#374449',nickel='#c5c8c0',brass='#d5a35d',gold='#f1ce83';
const walnut='#86563d',paper='#fff3d5',red='#cb4032',sides=[-1,1];
const print=new THREE.PlaneGeometry();
const exhibits=[
  ['Optical bench','A convex lens brings parallel rays to a focus'],
  ['Electromagnetic induction','Moving the magnet through the coil deflects the needle'],
  ['Reflecting telescope','A curved mirror brings starlight to a focus'],
  ['Diffraction grating','A grating separates white light into spectra'],
];

function contact(f,[x,y,z],a,w,d,strength=.46){
  const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  f.shade(x,y,z,w*c+d*s,w*s+d*c,strength);
}

export function vitrine(f,{u,y,v,a=0,w=2.4,seed=0}){
  const {box,loc,sign,block}=localWall(f,u,v,a);
  block(0,.31,w,.62,y-.12,y+2.1);
  const [x,z]=loc(0,.365);
  contact(f,[x,y,z],a,w+.58,1.14,.64);

  // Recessed kick plate, walnut cupboard doors and an inset caption rail.
  box(ink,0,y+.046,.267,w-.13,.092,.532,'paint');
  box('#482f24',0,y+.364,.284,w-.038,.544,.566,'timber');
  const bays=w>=2.96?2:1,span=(w-.08)/bays;
  for(let i=0;i<bays*2;i++){
    const t=(i+.5-bays)*span/2;
    box(walnut,t,y+.364,.57,span/2-.011,.51,.035,'timber');
    box(brass,t+(i%2?1:-1)*(.116-span/4),y+.532,.598,.133,.018,.032,'steel');
  }
  box(iron,0,y+.703,.305,w,.134,.603,'steel');
  box(brass,0,y+.773,.31,w,.014,.62,'steel');
  box('#b8aa90',0,y+.79,.305,w-.016,.02,.603,'cloth');
  box('#1c3545',0,y+1.405,.024,w-.018,1.21,.046,'cloth');
  box(iron,0,y+2.055,.31,w,.09,.62,'steel');
  box(brass,0,y+2.016,.609,w-.014,.012,.022,'steel');
  box(paper,0,y+1.999,.422,w-.15,.022,.112,'lamp');
  for(const d of sides){
    box('#a3c6c3',d*(w/2-.022),y+1.405,.324,.012,1.21,.535,'glass');
    box(iron,d*(w/2-.022),y+1.405,.05,.044,1.21,.053,'steel');
  }
  for(let i=0;i<=bays;i++){
    const t=(i/bays-.5)*(w-.044);
    box(iron,t,y+1.405,.59,.044,1.21,.054,'steel');
    box(brass,t,y+1.405,.615,.016,1.21,.009,'steel');
  }
  for(let i=0;i<bays;i++){
    const t=(i+.5-bays/2)*span,id=(seed+i)&3;
    const [bu,bv]=loc(t,0);
    box('#a2c8cd',t,y+1.405,.59,span,1.21,.012,'glass');
    sign(exhibits[id][0],t,y+1.895,.066,Math.min(1.26,span-.12),.119,'#172f40',paper);
    sign(exhibits[id][1],t,y+.703,.597,Math.min(1.53,span-.1),.094,paper,ink);
    const g=instrument(f,bu,y,bv,a);
    if(id===1)induction(g,span);
    else if(id===2)telescope(g,span);
    else opticalBench(g,span,id===3);
  }
}

// Work in the case's vertical plane even when it is on a return wall.
// Printed scales only need a front face. The rays and leads have depth.
function instrument(f,u,y,v,a){
  const {box,loc}=localWall(f,u,v,a);
  const at=(t,h,d)=>{
    const [x,z]=loc(t,d);
    return [x,y+h,z];
  };
  const slab=(col,t,h,d,w,b,r,kind='steel')=>box(col,t,y+h,d,w,b,r,kind);
  const mark=(t,h,d,w,b,rz=0)=>{
    const [x,z]=loc(t,d);
    f.put(print,ink,{x,y:y+h,z,sx:w,sy:b,ry:a,rz},'paint');
  };
  const bar=(col,x0,h0,x1,h1,d,width,kind='steel')=>{
    const [x,z]=loc((x0+x1)/2,d);
    f.box(col,x,y+(h0+h1)/2,z,Math.hypot(x1-x0,h1-h0),width,width,kind,
      {ry:a,rz:Math.atan2(h1-h0,x1-x0)});
  };
  const rod=(col,p,q,r,kind='steel')=>f.beam(col,at(...p),at(...q),r,kind);
  return {f,a,at,slab,mark,bar,rod};
}

function opticalBench({f,a,at,slab,mark,bar,rod},span,grating){
  const end=span*.392,middle=grating?-end*.22:.03,h=1.36;
  // The carriage runs on a steel rule above a pair of cast feet.
  slab(iron,0,.931,.306,span*.907,.086,.166);
  slab(nickel,0,.945,.395,span*.879,.038,.015);
  for(const d of sides){
    slab(ink,d*end,.844,.306,.145,.088,.354,'gloss');
    contact(f,at(d*end,.8,.306),a,.329,.517);
  }
  if(!f.low)for(let i=-12;i<=12;i++)mark(i*span*.034,.952,.405,.005,i%3?.012:.024);
  for(const [t,top] of [[-end,1.18],[middle,grating?1.24:1.176],[end,1.15]]){
    slab(brass,t,.992,.306,.114,.046,.201);
    if(t===end&&grating)continue;
    rod(nickel,[t,1.011,.306],[t,top,.306],.019);
    slab(ink,t,1.062,.306,.067,.09,.068,'gloss');
  }
  // Slotted lantern and an oblique white screen face the optical axis.
  slab('#305669',-end,h,.306,.176,.382,.265,'gloss');
  slab(brass,-end+.093,h,.306,.018,.359,.212);
  slab(paper,-end+.106,h,.306,.009,grating?.041:.306,.093,'lamp');
  if(!f.low)for(let i=-2;i<=2;i++)mark(-end+.027*i,h+.097,.441,.012,.11);
  const [x,b,z]=at(end,h,.306);
  f.box(paper,x,b,z,.272,grating?.747:.427,.02,'whiteboard',{ry:a-1.16});
  const ray=(col,from,to,dy,dh)=>bar(col,from,h+dy,to,h+dh,.306,.009,'lamp');
  if(grating){
    slab(brass,middle,h,.306,.048,.263,.166);
    slab('#82a4ac',middle,h,.306,.055,.207,.173,'gloss');
    if(!f.low)for(let i=-3;i<=3;i++)mark(middle,h+i*.022,.395,.055,.006);
    ray(paper,-end+.11,end,0,0);
    // The undeviated beam lies between two first-order spectra.
    for(const d of sides)for(const [i,col] of ['#9a80ff','#5badff','#58e1b1','#ffda62','#ff714a'].entries())
      ray(col,middle,end,0,d*(.16+i*.042));
  }else{
    const [x,b,z]=at(middle,h,.306);
    f.put(new THREE.SphereGeometry(1,f.low?8:12,f.low?4:6),'#76cbd6',
      {x,y:b,z,ry:a,sx:.06,sy:.195,sz:.195},'glass');
    f.put(new THREE.TorusGeometry(.195,.012,4,f.low?12:20),brass,{x,y:b,z,ry:a+RIGHT},'steel');
    for(const dy of [-.134,0,.134]){
      ray('#ffce68',-end+.11,middle,dy,dy);
      ray('#ffce68',middle,end,dy,0);
    }
  }
}

function induction({f,a,at,slab,mark,bar,rod},span){
  const arm=Math.min(.55,span*.222),h=1.334;
  for(const d of sides){
    slab(walnut,d*arm,.861,.303,.57,.122,.392,'timber');
    slab(brass,d*arm,.924,.303,.578,.013,.396);
    contact(f,at(d*arm,.8,.303),a,.749,.545);
  }
  // Coaxial magnet and copper winding, slightly oblique to the glass.
  slab(iron,-arm,.99,.299,.161,.128,.124);
  const [x,b,z]=at(-arm,h,.299),tilt=.61;
  for(const i of f.low?[0]:[-1,0,1]){
    const winding=new THREE.TorusGeometry(.263+.029*i,f.low?.035:.016,4,f.low?16:24);
    f.put(winding,i?'#d07b43':'#a94e28',{x,y:b,z,ry:a+tilt},'steel');
  }
  for(const d of sides)f.box(d>0?red:'#376998',x+d*.113*Math.sin(a+tilt),b,
    z+d*.113*Math.cos(a+tilt),.082,.085,.226,'gloss',{ry:a+tilt});
  slab(nickel,-arm+.099,1.108,.44,.012,.36,.012);
  slab(brass,-arm+.099,1.286,.44,.056,.014,.05);

  // A centre-zero galvanometer, with the needle on the positive side.
  slab(ink,arm,1.27,.289,.54,.68,.261,'gloss');
  slab(brass,arm,1.338,.425,.498,.442,.017);
  slab(paper,arm,1.338,.437,.465,.408,.012,'whiteboard');
  const pivot=1.195,n=f.low?5:10;
  for(let i=-n;i<=n;i++){
    const angle=.714*i/n,dx=Math.sin(angle),dy=Math.cos(angle);
    const tick=i%5?.023:.043,r=.314-tick/2;
    mark(arm+dx*r,pivot+dy*r,.446,.006,tick,-angle);
  }
  bar(red,arm,pivot,arm+.125,pivot+.27,.455,.009,'paint');
  rod(ink,[arm,pivot,.447],[arm,pivot,.47],.024,'gloss');
  for(const d of sides)mark(arm+d*.171,1.354,.446,.031,.006);
  mark(arm+.171,1.354,.446,.006,.031);
  for(const d of sides){
    const col=d>0?red:ink,start=-arm+d*.127,finish=arm+d*.159;
    const depth=.522+d*.014,steps=f.low?2:5;
    slab(col,start,.902,.505,.036,.036,.064,'gloss');
    slab(nickel,finish,1.026,.424,.067,.067,.013);
    slab(col,finish,1.026,.476,.048,.048,.12,'gloss');
    const x=t=>start+t*(finish-start),sag=t=>.902+.124*t-(.367-d*.114)*t*(1-t);
    for(let i=0;i<steps;i++){
      const p=i/steps,q=(i+1)/steps;
      bar(col,x(p),sag(p),x(q),sag(q),depth,.009,'paint');
    }
  }
}

function telescope({f,a,at,slab,rod},span){
  const length=Math.min(1.73,span*.80),h=1.355;
  const point=(s,r=0,d=.292)=>[.936*s-.352*r,h+.352*s+.936*r,d];
  const tube=(col,start,end,r,offset=0,kind='steel')=>
    rod(col,point(start*length,offset),point(end*length,offset),r,kind);
  // Splayed tripod, fork and horizontal altitude bearing.
  for(const [x,z] of [[-.36,.485],[.36,.485],[0,.104]]){
    rod(walnut,[x,.802,z],[0,1.166,.296],.032,'timber');
    contact(f,at(x,.8,z),a,.184,.155);
  }
  slab(iron,0,1.16,.294,.183,.091,.385);
  for(const d of sides)slab(brass,0,1.269,.292+d*.162,.077,.222,.036);
  rod(ink,[0,h,.088],[0,h,.492],.076,'gloss');
  rod(gold,[0,h,.49],[0,h,.52],.039);
  tube('#366579',-.49,.49,.132,0,'gloss');
  for(const d of sides)tube(brass,d*.42,d*.495,.145);
  tube(ink,.495,.5,.124,0,'gloss');
  tube(nickel,-.51,-.495,.127);
  // The focuser exits the side near the open end of the reflector.
  rod(nickel,point(.324*length,0,.41),point(.324*length,0,.497),.044);
  rod(ink,point(.324*length,0,.49),point(.324*length,0,.54),.032,'gloss');
  if(!f.low){
    for(const d of sides)tube(gold,d*.103,d*.134,.138);
    rod(brass,point(-.2*length,.127),point(-.2*length,.19),.016);
    tube(brass,-.342,-.06,.029,.19);
    tube(ink,-.38,-.34,.018,.19);
  }
}

export function physicsPosters(f,{u,y,v,a=0,w=2.4,seed=0}){
  const {box,loc}=localWall(f,u,v,a),centre=y+1.421;
  const pair=seed%2?['spectra','orbits']:['orbits','spectra'];
  const kinds=w>=3.2?[pair[0],'wave',pair[1]]:w>=2.28?[pair[0],'wave']:pair;
  const ratios=kinds.map(k=>k==='wave'?16/9:.7),gap=.078;
  const h=Math.min(1.29,(w-.114-gap*(kinds.length-1))/ratios.reduce((m,n)=>m+n));
  const span=ratios.reduce((sum,r)=>sum+r*h,gap*(kinds.length-1));
  box(iron,0,centre+h/2+.049,.017,w,.039,.034,'steel');
  box(nickel,0,centre+h/2+.056,.037,w,.012,.008,'steel');
  let t=-span/2;
  kinds.forEach((kind,i)=>{
    const width=h*ratios[i],x=t+width/2,[pu,pv]=loc(x,.036);
    box(ink,x,centre,.022,width+.028,h+.028,.021,'paint');
    physicsBoard(f,{u:pu,y:centre,v:pv,a,w:width,h,kind});
    for(const d of sides)box(brass,x+d*width*.361,centre+h/2+.022,.043,.033,.057,.022,'steel');
    t+=width+gap;
  });
}

// Interior window liners sit behind the existing exterior skins. Keep
// the glass apertures, chamfered slots and the two storeys of curtain
// wall at the same world heights as the respective elevations.
import {connections,labStair,gallery} from './studyPlan.js';

const half=Math.PI/2,pi=Math.PI,metal='#626769',cream='#eae9e4';
function windows(f,u,v,a,w,n,sill,head,depth=.27,insideGlass=false){
  const put=f.span(u,v,a),y=f.y,h=f.h;
  const lo=Math.min(h-.48,Math.max(.24,sill-y)),hi=Math.min(head-y,h-.119);
  const pitch=w/n;
  f.block(u,v,w,.147,y-.17,y+h,a);
  put(cream,0,y+lo*.5,0,w,lo,.168);
  put('#6d7173',0,y+.069,.09,w,.125,.038,'steel');
  put('#dad9d3',0,y+lo,0,w,.067,depth+.198,'stone');
  put('#ebebe6',0,y+(h+hi)*.5,0,w,h-hi,.188);
  for(let j=0;j<=n;j++){
    const x=j*pitch-w*.5;
    put(metal,x,y+(hi+lo)*.5,-.034,.068,hi-lo,depth,'steel');
    if(!f.low)put('#a0a29e',x,y+(hi+lo)*.5,depth*.5-.034,.04,hi-lo,.018,'steel');
    if(j<n&&j%6===1&&f.level>1){
      const height=Math.min((hi-lo)*.3,.34+.16*(j%4));
      put('#b4b8b9',x+pitch*.5,y+hi-height*.5,.035,pitch-.062,height,.02,'cloth');
      put('#7e7e7c',x+pitch*.5,y+hi-height,.046,pitch-.062,.023,.028,'steel');
      if(!f.low)put('#8a8a84',x+.095,y+hi-.477,.072,.007,.934,.007);
    }
  }
  for(const b of [lo+.024,hi-.026])put(metal,0,y+b,0,w,.069,depth,'steel');
  if(insideGlass)put('#9dbccc',0,y+(lo+hi)*.5,-.036,w,hi-lo,.018,'glass');
}
function slots(f,u,v,a,w,count,sill,head,shift,spacing,depth=.38){
  const {y,h}=f,put=f.span(u,v,a);
  const lo=Math.max(.273,sill-y),hi=Math.min(h-.24,head-y);
  f.block(u,v,w,.154,y-.17,y+h,a);
  put(cream,0,y+lo*.5,0,w,lo,.164);
  put('#666767',0,y+.064,.08,w,.129,.028,'steel');
  put('#ebe9df',0,y+(hi+h)*.5,0,w,h-hi,.192);
  const gap=.408;
  let start=-w/2;
  for(let j=0;j<count;j++){
    const x=shift+j*spacing,right=x-gap/2;
    if(x<=-w/2+gap/2||x>=w/2-gap/2)continue;
    put('#e6e4df',(start+right)*.5,y+(lo+hi)*.5,.009-depth*.5,right-start,hi-lo,depth);
    put('#c6c7c2',x,y+lo,.074,gap,.037,.396,'stone');
    for(const side of [-1,1]){
      put('#ababa5',x+side*.187,y+(lo+hi)*.5,-.062,.036,hi-lo,.147,'steel');
    }
    start=x+gap/2;
  }
  if(start<w/2)put(cream,(start+w/2)/2,y+(lo+hi)/2,.009-depth*.5,w/2-start,hi-lo,depth);
}

function outside(f,u,v,a,w,n,side='east'){
  const {level:l,y}=f;
  if(!l){f.partition(u,v,a===half?.128:w,a===half?w:.128);return;}
  const north=side==='north',road=side==='road';
  if((l===2||l===3||north&&l===4)&&side!=='west'){
    const pitch=road?1.713009:north?2.072528:1.901916;
    const first=road?-23.982+28*pitch/2:-4.69;
    const shift=road?v+first-.2:u-first;
    const s=north?[0,0,4.26,7.95,12.7]:[0,0,4.26,8.25];
    // Both room X axes run opposite the numbering on the front.
    const initial=road?-v-28.5514-14*pitch:shift;
    slots(f,u,v,a,w,n+2,s[l],s[l]+(l===4?2.01:3.42),initial,pitch);
  }else{
    windows(f,u,v,a,w,n,l===1?-.31:l===4?13.28:l===5?16.04:y+.36,
      l===1?2.66:y+f.h-.17,.194);
  }
}
function sections(f,a,b,z,openings,w=.155){
  let start=a;
  for(const [u,size] of [...openings,[b,0]]){
    const end=u-size/2;
    if(end>start)f.partition((start+end)/2,z,end-start,w);
    start=u+size/2;
  }
}
export function libraryWalls(f){
  const {level:l,y,partition,door}=f;
  if(!l)return;
  const gap=l===3?[[-13.5,2.05]]:l===4?[[-40.3,2.48]]:[];
  if(l!==1){
    sectionsRot(f,-4.5,-52,-4.91,gap);
    outside(f,8.49,-11.18,pi,25.98,13,'north');
    outside(f,-21.46,-4.91,pi,33.92,18);
    if(gap.length)door(-4.5,gap[0][0],-half,gap[0][1],
      l===4?'Group study':'Use Sherfield L3','#315780',l===4);
    if(l===2)door(-4.602,-16.656,-half,1.389,'Library staff','#667788',false);
  }else{
    outside({...f,y:-.576,h:3.41},-21.46,-4.91,pi,33.92,18);
    outside({...f,y:-.576,h:3.24},9.92,-4.91,pi,11.53,6);
    partition(15.59,-7.97,.146,6.24,-.576,3.38);
    partition(18.51,-11.18,5.94,.137);
    partition(4.16,-4.84,.2,.51,-.576,3.3);
  }
  outside(f,-38.42,-28.455,half,47.09,28,'road');
  outside(f,-21.46,-52,0,33.92,20,'west');
  if(l===1){
    const [a,b]=labStair;
    outside(f,(a-4.5)/2,-48.25,0,a+4.5,5,'west');
    outside(f,(b+21.48)/2,-48.25,0,21.48-b,8,'west');
  }else outside(f,8.49,-48.25,0,25.98,14,'west');
  if(l===1)partition(-4.5,-50.125,.14,3.75);
  const link=connections.find(c=>c.level===l);
  sectionsRot(f,21.48,-48.25,-11.18,l===5?[[-32.918,2.315],[link.v,2.407]]:link?[[link.v,2.407]]:[]);
  // Readers emerge to the left of the main stair. The recess at the
  // western end keeps the Level 5 bridge aligned with the core.
  const x=l===5?-9.74:-10.6;
  f.wall((-4.5+x)*.5,-34.89,-4.5-x,6.22,y-.085,y+f.h,cream);
  f.wall(-7.55,-21.31,6.1,6.62,y-.085,y+f.h,cream);
  door(x-.078,-34.1,-half,1.15,'Toilets','#8d6545',false);
  door(-10.685,-23.46,-half,1.027,'Accessible WC','#896347',false);
  if(l>1)f.wall(-28.675,-22.46,5.15,5.34,y-.048,y+f.h,'#d9d8d3');
  if(l>1)door(-28.403,-25.21,pi,1.432,'','#9e9e94',false);
}

// Panels perpendicular to the usual north/south corridor.
export function sectionsRot(f,x,a,b,gaps,w=.145){
  let start=a;
  for(const [v,size] of [...gaps,[b,0]]){
    const end=v-size/2;
    if(end>start)f.partition(x,(start+end)/2,w,end-start);
    start=v+size/2;
  }
}

export function sherWalls(f){
  const {y,h,level:l,partition}=f;
  const right=l===3?131.4:164.45;
  if(l>=3){
    windows(f,(right+23.6)*.5,-2.1,pi,right-23.6,Math.round((right-23.6)/1.54),y+.727,y+h-.31,.193,true);
    const gaps=connections.filter(q=>q.level===l);
    let start=23.6;
    for(const c of [...gaps,{u:right+1.17}]){
      const end=c.u-1.17;
      if(end>start)windows(f,(start+end)*.5,-22.45,0,end-start,Math.max(1,Math.round((end-start)/1.54)),y+.759,y+h-.296,.194,true);
      start=c.level===5?gallery[1]:c.u+1.17;
    }
    for(const x of [23.6,right])partition(x,-12.275,.151,20.35);
  }
}

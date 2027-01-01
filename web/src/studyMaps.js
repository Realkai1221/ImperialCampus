// Interactive diagrams of the simulator. Put architectural features
// beneath the room labels and let a tap on either choose the same view.
// Long Sherfield plans turn 90° on portrait screens, keeping type upright.
import {libFrame,sherFrame,LIBRARY,SHERFIELD,backStair,mainStair,labStair,atrium,mezzanine,
  cores,sherStair,rearStair,foyerStair,gallery,theatres,centreLine,teachingBlock} from './studyPlan.js';
import {studyZones} from './studyIndex.js';
import {roomPicker,TEAL,INK,PAPER} from './indoorMap.js';

const colours={study:'#c9e4ec',class:'#bcd8ed',link:'#bce5da',lift:'#59aeaa',
  stair:'#f4d7a1',support:'#dedce9',door:'#138581',wall:'#6f8a9c',desk:'#9dbbc8'};
const libraryUses=['Enterprise Lab','Entrance & group study','Silent study','Study & teaching',
  'Quiet & group study','Reading & music','SALC mezzanine'];
const sherfieldUses=['Lower level','Queen’s Tower Rooms','Walkway & Great Hall','Teaching',
  'Student Space','Services & Blyth'];

function shells(lib,l){
  if(lib){
    if(l===0)return [[-31.76,-4.5,-45.599,-21.433],[-4.5,15.52,-43.959,-20.419],labStair];
    if(l===6)return [mezzanine];
    const a=[[-38.42,-4.5,-52,-4.91],[-4.5,21.48,-48.25,-11.18]];
    if(l===1)a.push([-4.5,15.59,-11.18,-4.91],[-4.25,4.25,-4.91,-.06]);
    return a;
  }
  if(l===0)return [[111,164.45,-22.45,-2.1],[23.6,62,-18.68,-5.11]];
  if(l===1)return [[23.6,164.45,-21.39,-5.16],[118.48,121.42,-5.16,3.19]];
  if(l===2)return [[23.6,131.382,-22.45,1.694],[131.382,164.45,-22.45,-3.146]];
  if(l===3)return [[23.6,131.4,-22.45,-2.1],[126.83,129.17,-26.65,-22.45]];
  const blocks=[[23.6,164.45,-22.45,-2.1]];
  if(l===5)blocks.push(gallery);
  return blocks;
}
function stairs(lib,l){
  if(lib){
    if(l===6)return [[-2.514,.136,-34.194,-32.758]];
    if(!l)return [backStair,labStair];
    const a=[mainStair,backStair];
    if(l===1)a.push([-4.76,-2.78,-10.279,-7.244]);
    if(l===5)a.push([.136,6.421,-34.194,-32.758]);
    return a;
  }
  const a=cores.map(sherStair);
  if(l===1||l===2)a.push(foyerStair);
  if(l>=4)a.push(rearStair);
  if(l===4)a.push([131.397,133.16,-7.992,-5.757]);
  return a;
}

function hallShape({front,back}){
  return [[front,centreLine-4.08],[back,centreLine-5.92],[back,centreLine+5.92],[front,centreLine+4.08]];
}
function shape(zone){
  const {id}=zone;
  let ring;
  if(id==='read'||id==='read-stage'||id==='pippard'){
    ring=hallShape(theatres[id==='pippard'?1:0]);
  }else if(id.startsWith('asl-')){
    const t=teachingBlock,i=t.codes.indexOf(id.slice(4).toUpperCase());
    if(i<0)return zone;
    const a=t.along[i],b=t.along[i+1];
    ring=[t.point(a,t.left),t.point(b,t.left),t.point(b,t.right),t.point(a,t.right)];
  }
  if(!ring)return zone;
  const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
  return {...zone,ring,rect:[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]};
}
function drawFloor(g,lib,l,blocks,flights,zones,parts,mini){
  const polygon=(ring,fill)=>{
    g.beginPath();
    for(const [x,z] of ring)g.lineTo(x,z);
    g.closePath();g.fillStyle=fill;g.fill();
    g.lineWidth=.157;g.strokeStyle=colours.wall;g.stroke();
  };
  const rectangle=([x0,x1,z0,z1],colour,stroke)=>{
    g.fillStyle=colour;g.fillRect(x0,z0,x1-x0,z1-z0);
    if(stroke){g.strokeStyle=stroke;g.lineWidth=.133;g.strokeRect(x0,z0,x1-x0,z1-z0);}
  };
  // Trace the combined perimeter without seams between linked blocks.
  for(const b of blocks){
    g.lineWidth=.474;g.strokeStyle='#385772';g.strokeRect(b[0],b[2],b[1]-b[0],b[3]-b[2]);
  }
  for(const b of blocks)rectangle(b,'#fdfdfc');
  if(lib&&l===2)rectangle(blocks[1],'#d9e0e1');
  if(!lib&&l===5)for(const r of [[74,108,-16.18,-8.54],[40,45.24,-16.18,-8.54],[56.047,67,-16.18,-8.54]])
    rectangle(r,'#d8e1e1');
  for(const {rect,kind,ring}of zones){
    if(ring)polygon(ring,colours[kind]);
    else rectangle(rect,colours[kind],'#85a5b6');
  }
  if(!lib&&l===4)polygon(hallShape(theatres[1]),'#d7dcdd');
  if(lib&&l===5){
    for(const z of [-38.3,-34.05])rectangle([-18.4,-11.45,z,z+2.45],PAPER,'#678195');
  }
  if(lib&&l===6)rectangle(atrium,PAPER,'#77919c');
  if(!lib&&l===2){
    rectangle([23.62,131.397,-6.484,1.69],'#ddf0ea');
    for(const u of cores)rectangle([u-1.532,u+1.532,-7.083,1.692],'#acd9cf');
  }
  for(const [x,z,w,d,a,kind] of parts){
    if(mini&&kind==='desk'&&d*w<.54)continue;
    const c=colours[kind];
    if(!a){
      g.fillStyle=c;
      g.fillRect(x-Math.max(.194,w)/2,z-Math.max(.194,d)/2,Math.max(.194,w),Math.max(.194,d));
    }else{
      g.save();g.translate(x,z);g.rotate(-a);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore();
    }
  }
  for(const [a,b,c,d]of flights){
    rectangle([a,b,c,d],colours.stair,'#bd935b');
    for(let i=1;i<9;i++){
      g.fillStyle='#c49350';
      if(b-a>d-c)g.fillRect(a+(b-a)*i/9,c,.082,d-c);
      else g.fillRect(a,c+(d-c)*i/9,b-a,.082);
    }
  }
  if(!lib&&l===5)for(const t of theatres){
    const {back,dir,rows}=t;
    rows.forEach((n,j)=>{
      const x=back-dir*(1.54+(8-j)*.797);
      g.fillStyle='#7197b7';
      for(const s of [-1,1])g.fillRect(x-.213,centreLine+s*.57,.437,s*n*.252);
    });
  }
}
const compact={
  'Junior Common Room':'JCR','Senior Common Room':'SCR','Queen’s Tower Rooms':'Tower Rooms',
  'Blyth Centre':'Blyth','Reading tables':'Reading','Group study':'Groups',
  'Blyth Gallery':'Blyth','Window study':'Windows','West reading':'Reading',
  'Training 1':'TR 1','Training 2':'TR 2','508 · DAS':'508','Enterprise Lab':'E-Lab'
};
const abbreviate=title=>compact[title]||title;
function sheet(world,lib,vertical=false){
  const frame=lib?libFrame:sherFrame;
  const title=lib?'Library':'Sherfield',building=lib?LIBRARY:SHERFIELD;
  const floor=lib?world.libraryLevel:world.sherfieldLevel;
  const outlines=lib?world.libraryOutlines:world.sherfieldOutlines;
  const rotate=lib||vertical;
  const angle=frame.a+(rotate?-Math.PI/2:Math.PI);
  const pos=rotate?(u,v)=>[v,-u]:(u,v)=>[-u,-v];
  const loc=p=>pos(...frame.local(p.x,p.z));
  const options=[],levels={},pages=[];
  const area=([a,b,c,d])=>(b-a)*(d-c);
  for(const [l,zones]of studyZones[title].entries()){
    const blocks=shells(lib,l),flights=stairs(lib,l);
    const rooms=zones.map(shape).sort((a,b)=>area(b.rect)-area(a.rect));
    const corners=([a,b,c,d])=>{
      const [x,z]=pos(a,c),[i,j]=pos(b,d);
      return [Math.min(x,i),Math.min(z,j),Math.max(x,i),Math.max(z,j)];
    };
    const labels=rooms.filter(r=>r.short).sort((a,b)=>b.priority-a.priority);
    options[l]=rooms.map(({rect,id,ring})=>[...corners(rect),id,ring?.map(([x,z])=>pos(x,z))]).reverse();
    for(const r of flights){
      const id=lib?(l===6?'salc-mezzanine':r===labStair?'enterprise-lab':r===backStair&&!l?'library-stores':
        r===backStair?null:'library-stair-'+l):r===rearStair?null:
        r===foyerStair?l===1?'sherfield-west':'sherfield-stair':r[0]<100?'sherfield-east-lift-'+l:
        l?'sherfield-west-lift-'+l:'sherfield-lower';
      if(id)options[l].unshift([...corners(r),id]);
    }
    const bounds=blocks.map(corners);
    const min=i=>Math.min(...bounds.map(r=>r[i])),max=i=>Math.max(...bounds.map(r=>r[i]));
    const pad=lib?1.862:2.64;
    levels[l]={x:min(0)-pad,y:min(1)-pad,w:max(2)-min(0)+pad*2,h:max(3)-min(1)+pad*2,
      title:l===6?'SALC mezzanine':'L'+l+' · '+(lib?libraryUses:sherfieldUses)[l],short:l===6?'Mezz.':'L'+l};
    if(lib&&l===5){levels[l].y-=2.27;levels[l].h+=2.27;}
    const parts=outlines?.[l]||[];
    const sorted=['desk','wall','door'].flatMap(kind=>parts.filter(v=>v[5]===kind));
    pages[l]={blocks,flights,rooms,labels,sorted};
  }
  function paint(g,l,size,mini){
    const {blocks,flights,rooms,labels,sorted}=pages[l];
    const hit=[];
    g.save();
    g.rotate(rotate?-Math.PI/2:Math.PI);
    drawFloor(g,lib,l,blocks,flights,rooms,sorted,mini);
    g.restore();
    g.textBaseline='middle';g.textAlign='center';
    // Try the centre, then a short shift along the room. At small scales
    // drop a secondary label before letting two touch. The entire zone
    // stays tappable even if the short label has to be suppressed.
    for(const {id,rect,short,kind,priority} of labels){
      if(mini&&priority<2)continue;
      const [a,b,c,d]=rect;
      const [x,z]=lib&&l===5&&!mini&&['salc','blyth-centre'].includes(id)?
        pos(23.451,id==='salc'?-35.665:-17.283):pos((a+b)*.5,(c+d)*.5);
      const up=kind==='lift',step=kind==='stair';
      const small=size>2.07||mini;
      const em=size*(priority>=3?.982:small?.84:.886);
      // The half-landing platform has its own stop beside the West lift.
      // Label it separately so both fit on the same line.
      const txt=id==='sherfield-platform'?'Platform':
        up&&!lib?(mini?'Lift':short+' lift'):small?abbreviate(short):short;
      g.font=(priority>=3?700:600)+' '+em+'px -apple-system,BlinkMacSystemFont,Arial,sans-serif';
      const w=g.measureText(txt).width*.5+em*.287,h=em*.666;
      const dx=rotate?d-c:b-a,dz=rotate?b-a:d-c;
      const bounds=levels[l];
      const x0=Math.max(bounds.x+w,Math.min(x,bounds.x+bounds.w-w));
      for(const [px,pz]of [[x0,z],[x0,z-dz*.258],[x0,z+dz*.258],[x0-dx*.232,z],[x0+dx*.232,z]]){
        if(px-w<bounds.x-.02||px+w>bounds.x+bounds.w+.02)continue;
        if(hit.some(([l,t,r,b])=>px-w<r&&px+w>l&&pz-h<b&&pz+h>t))continue;
        g.fillStyle=up?TEAL:step?'#fbe6bc':priority>=3?INK:'#f7fafb';
        g.beginPath();
        if(g.roundRect)g.roundRect(px-w,pz-h,w*2,h*2,.271*em);
        else g.rect(px-w,pz-h,w*2,h*2);
        g.fill();g.fillStyle=up||priority>=3&&!step?'white':INK;
        g.fillText(txt,px,pz+.035*em);
        hit.push([px-w,pz-h,px+w,pz+h,id]);
        break;
      }
    }
    return hit;
  }
  const destination=roomPicker(options);
  return {title,building,floor,loc,angle,levels,paint,destination};
}
export function studyMaps(world){
  const plans=[];
  if(world.libraryLevel)plans.push(sheet(world,true));
  if(world.sherfieldLevel){
    const sh=sheet(world,false);
    sh.portrait=sheet(world,false,true);
    plans.push(sh);
  }
  return plans;
}

// Blackett in plan view, east to the right. As on a building plan the
// two LT1 drawings show the same rake, entered from different ends.
import {physicsFrame as frame,B1,B2,B3,PORCH,MAIN,core,LIFT,SHAFTS,lt1,passage,court,theatres,theatreRows,lt2Door,lt3Doors,tutorial,stageCorner} from './blackettPlan.js';
import {TEAL,INK,LINE,labelWriter,roomPicker} from './indoorMap.js';

const levels={
  1:{x:-20.1,y:-1.45,w:40.2,h:27.2},
  2:{x:-28.54,y:-3.87,w:56.64,h:32.5},
  3:{x:-28.54,y:-3.79,w:50.15,h:71.51},
};
const ROOM='#b9dbe9',SOFT='#fdfdfb',STEP='#f9dfab',BENCH='#85acbf',WALK='#e1ebe9';
const door=(x,z,w,d=.37)=>[x-w/2,z-d/2,w,d,TEAL];
const bank=(l)=>l===1?'lower-lifts':l===3?'lift-hall':'lifts';
const stair=(l)=>l===1?'lower':l===3?'rear-upper':'down';
const rear=[
  [-1.65,14.374,3.35,19.98],
  [-1.65,19.98,9.38,23.287],
];
const upperLT=[-lt1.begin,-lt1.centre-lt1.width/2,-lt1.rear,-passage];
const lowerLT=[[-18.033,.634,-3.773,10.194],[3.773,.634,18.033,10.194]];
const wing=[7.246,.709,19.067,13.906];
const tutorials=[-tutorial.right,-tutorial.front,-tutorial.left,-tutorial.back];
const tutorialHall=[wing[0],-tutorial.back,wing[2],wing[3]];
const hall=[-9.318,9.248,7.246,14.374];
const backStairs=[-core.west,-core.back,-core.east,-core.front];
const red=[-1.484,4.028,3.329,9.248];
const lift=[3.35,14.993,5.427,19.368];
function zones(l){
  const areas=[
    [...backStairs,stair(l)],
    [...lift,bank(l)],
    [...rear[0],bank(l)],
    [...rear[1],l===2?'rear':stair(l)]
  ];
  if(l===1)areas.push(
    [...lowerLT[0],'lt3'],[...lowerLT[1],'lt2'],
    [-3.773,.634,3.773,10.194,'study'],[-2.046,10.194,2.055,14.374,'lower-lifts'],
    [2.055,10.313,16.728,14.001,'120']);
  else{
    if(l===2)areas.push(
      [-6.696,6.2,-1.484,8.9,'steps'],[-6.696,0,-1.484,6.2,'drum'],
      [-9.021,6.2,-6.696,8.9,'return'],[-1.484,6.2,3.329,9.248,'cafe'],
      [-court.right,-court.face,-court.left,-court.end,'patio'],
      [-12.04,-passage,-7.43,-court.face,'tables'],[-26.96,-passage,-12.04,-court.face,'passage'],
      [-1.65,23.287,10.68,25.597,'side'],[10.68,23.743,26,25.142,'ramp'],
      [...hall,'foyer'],[...wing,'common'],[...red,'stair'],[...upperLT,'lt1-front']);
    else areas.push(
      [-9.318,.595,-6.85,5.051,'north-door'],[-9.318,5.051,-4.89,7.01,'gallery'],
      [-9.318,7.01,-1.484,9.248,'upper'],[3.35,11.786,7.246,14.374,'315'],
      [-court.right,-passage,-7.43,-court.face,'west'],
      [...hall,'upper'],[...red,'flight'],[...tutorials,'311'],[...tutorialHall,'tutorial'],[...upperLT,'lt1'],
      [-1.379,23.287,1.35,47.611,'corridor'],[-1.379,47.611,6.773,50.293,'turn'],
      [4.33,50.293,6.773,57,'south'],[4.33,57,6.773,64.111,'link']);
  }
  return areas.map(([x,y,e,f,id])=>[x,y,e,f,'blackett-'+id]);
}
const options={1:zones(1),2:zones(2),3:zones(3)};

function paint(g,l,size,mini){
  const rect=(x,z,w,d,fill)=>{g.fillStyle=fill;g.fillRect(x,z,w,d);};
  const draw=([a,b,c,d],fill=SOFT,stroke=LINE)=>{
    rect(a,b,c-a,d-b,fill);
    if(stroke){g.lineWidth=.145;g.strokeStyle=stroke;g.strokeRect(a,b,c-a,d-b);}
  };
  const circle=(x,z,r,fill)=>{
    g.fillStyle=fill;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill();
  };
  function theatre(zone,number){
    const plan=theatres[number-1],dir=Math.sign(plan.a);
    const front=-plan.u,rear=dir>0?zone[0]:zone[2],cut=stageCorner(number);
    g.beginPath();
    g.moveTo(rear,zone[1]);g.lineTo(front-dir*cut,zone[1]);
    g.lineTo(front,zone[1]+cut);g.lineTo(front,zone[3]-cut);
    g.lineTo(front-dir*cut,zone[3]);g.lineTo(rear,zone[3]);
    g.closePath();g.fillStyle=ROOM;g.fill();g.strokeStyle=LINE;g.lineWidth=.145;g.stroke();
    rect(-plan.u-1.143*dir,-plan.v-plan.w*.213,.466,.426*plan.w,LINE);
    for(const {s,t,width,style}of theatreRows(plan)){
      const x=-plan.u-dir*s,z=-plan.v+dir*t;
      const d=style==='booth'?.692:.26;
      rect(x-d*.5,z-width*.465,d,width*.93,BENCH);
    }
  }
  const labels=[],write=labelWriter(g,size,labels),compact=size>2.26;
  const label=(id,text,x,z,ratio=1,c=INK)=>write('blackett-'+id,text,x,z,ratio,c);
  // Lift hall and stairs keep the same position on all three sheets.
  for(const r of rear)draw(r);
  rect(-1.55,19.736,4.811,.385,SOFT);
  rect(-LIFT+.05,19.98,.138,3.307,LINE);
  rect(...door(-LIFT+.116,21.633,.35,1.948));
  draw(lift,TEAL);
  for(const v of SHAFTS)rect(-LIFT+.223,-v-.632,1.526,1.264,'#96d0c6');
  draw(backStairs,STEP);
  for(let k=0;k<=core.count;k++)rect(-core.west,-core.front-k*core.go,core.west-core.east,.075,'#b98e49');
  rect(-(core.east+core.west)/2,16.69,.121,3.297,LINE);
  if(l===1){
    theatre(lowerLT[0],3);
    theatre(lowerLT[1],2);
    draw([-3.773,.634,3.773,10.194]);
    for(const x of [-1.98,.18])for(const z of [5.039,7.49])rect(x,z,1.83,.748,BENCH);
    draw([-2.046,10.194,2.055,14.374]);
    draw([2.055,10.313,16.728,14.001],ROOM);
    for(const x of [5.262,9.54,13.667])rect(x-1.573,11.03,3.146,.79,BENCH);
    rect(-1.54,14.216,3.43,.36,SOFT);
    for(const r of [door(3.773,-lt2Door,.337,1.557),...lt3Doors.map(z=>door(-3.773,-z,.337,1.688)),
      door(2.055,12.146,.337,1.54),door(0,10.194,2.254)])rect(...r);
  }else{
    draw(hall);
    if(l===3){
      draw(tutorials,ROOM);
      draw(tutorialHall);
      for(const [u,v]of tutorial.tables)rect(-u-.8,-v-.417,1.6,.834,BENCH);
      rect(...door(-tutorial.door,-tutorial.back,tutorial.opening));
    }else{
      draw(wing,ROOM);
      for(const x of [8.35,14.533])for(const z of [3.71,6.97])rect(x,z,3.704,.754,BENCH);
      rect(7.246,9.32,11.821,.144,LINE);
      rect(...door(13.156,9.32,8.965));
    }
    rect(...door(7.246,11.613,.394,2.114));
    theatre(upperLT,1);
    rect(-1.54,14.216,4.75,.36,SOFT);
    for(const u of [-5.69,.188,7.173])circle(-u,10.165,.336,LINE);
    draw([l===2?-26.96:-court.right,-passage,-7.43,-court.face]);
    rect(-9.249,14.022,1.737,1.462,SOFT);
    rect(-court.right,-court.face-.142,court.right-court.left,.211,'#92c5cf');
    draw(red,STEP);
    for(let j=0;j<8;j++)for(const v of [4.112,7.088])rect(-1.484+.312*j,v,.084,2.098,'#bf8269');
    rect(-1.484,6.2,2.496,.84,'#dae1dd');
    if(l===2){
      draw([-6.696,.061,-1.484,6.2]);
      circle(-2.702,1.859,1.19,'#b3d9d4');
      rect(...door(-5.492,.296,1.98));rect(...door(-2.702,.257,1.98));
      draw([-6.696,6.2,-1.484,8.95],STEP);
      for(let j=0;j<9;j++)rect(-6.696,6.2+.3*j,5.212,.087,'#be9858');
      draw([-9.021,6.2,-6.696,9.248]);rect(-9,8.88,7.417,.54,SOFT);
      g.beginPath();g.moveTo(-9.01,12.456);
      g.quadraticCurveTo(-9.01,14.69,-11.245,14.69);
      g.lineTo(-8.149,14.69);g.lineTo(-8.149,12.456);g.fillStyle=SOFT;g.fill();
      for(const x of [13.678,16.607,19.48,22.264])rect(-x-1.224,16.92,2.45,1.048,BENCH);
      rect(...door(-24.24,-passage,1.614));
      draw([-court.right,-court.face,-court.left,-court.end],WALK,null);
      rect(...door(-10.988,-court.face,1.916));
      draw([-1.65,23.287,10.68,25.597]);rect(-1.56,23.114,10.832,.425,SOFT);
      draw([10.68,23.743,26,25.142],WALK);
      rect(...door(10.68,24.442,.38,1.385));
    }else{
      g.fillStyle=SOFT;g.strokeStyle=LINE;g.lineWidth=.146;g.beginPath();
      g.moveTo(-9.318,.595);g.lineTo(-6.85,.595);g.lineTo(-6.85,3.15);
      g.quadraticCurveTo(-6.85,7.01,-2.99,7.01);g.lineTo(-1.484,7.01);
      g.lineTo(-1.484,9.29);g.lineTo(-9.318,9.29);g.fill();g.stroke();
      rect(-9.163,9.05,7.522,.533,SOFT);
      for(const z of [2.884,12.196])rect(...door(-9.318,z,.411,1.854));
      rect(...door(-15.466,16.746,.358,1.763));
      draw([-1.379,23.287,1.35,47.611],WALK);
      draw([-1.379,47.611,6.773,50.293],WALK);
      draw([4.33,50.293,6.773,64.11],WALK);
      for(const [x,z,w]of [[0,23.287,2.54],[0,47.611,2.54],[5.55,50.293,2.26]])rect(x-w*.5,z-.149,w,.32,WALK);
      rect(...door(0,32.406,1.602));rect(...door(5.551,56.312,1.715));rect(...door(5.551,64.11,1.57));
    }
  }
  if(mini)return;
  if(l===1){
    for(const [id,x,n] of [['lt3',-10.926,'3'],['lt2',10.926,'2']]){
      label(id,'LT'+n,x,compact?5.414:4.771);
      if(!compact)label(id,n==='3'?'112':'113',x,6.395,.671);
    }
    label('study',compact?'168':'Foyer',0,compact?5.351:4.507,.752);
    if(!compact)label('study','168',0,6.194,.727);
    label('120',compact?'120':'Study room 120',9.451,12.19,.777);
  }else{
    label(l===2?'lt1-front':'lt1','LT1',-18.14,compact?8.1:7.2);
    if(!compact)label(l===2?'lt1-front':'lt1',l===2?'Front · 229':'Rear · 327',-18.14,9.163,.737);
    label(l===2?'common':'311',l===2?(compact?'Common':'Common room'):(compact?'311':'Tutorials 311'),l===2?13.153:-tutorial.centre,5.389,.747);
    label(l===2?'foyer':'upper',l===2?'260':'366',-3.626,11.775,.897);
    if(l===2){
      label('drum','Prince Consort Road',-4.842,-1.631,.734,TEAL);
      label('ramp','Side ramp',18.648,24.431,.786,TEAL);
      label('229','229',-24.24,16.756,.784,TEAL);
      label('patio',compact?'Court':'Cycle court',-14.642,21.805,.749,TEAL);
      label('stair',compact?'↑ 3':'To L3',.914,5.716,.677);
    }else{
      label('flight',compact?'↓':'To street',.912,5.706,.669);
      label('327','327',-10.69,12.561,.67,TEAL);
      if(!compact)label('north-door','327',-10.69,3.423,.63,TEAL);
      label('corridor','South corridor',0,35.804,.785);
      label('turn','Turn',4.176,48.873,.683);
      label('link','Huxley ↓',5.572,65.452,.878,TEAL);
      label('315','315',5.352,12.851,.707);
    }
  }
  label(bank(l),'Lifts',1.82,17.001,.71,TEAL);
  label(stair(l),compact?'Stairs':l===1?'Up to 2':l===2?'1 ↕ 3':'Down to 2',7.751,18.982,.664);
  return labels;
}

export function blackettMap(world){
  if(!world.blackettLevels||!world.blackettFloor)return null;
  const loc=p=>frame.local(p.x,p.z).map(s=>-s);
  function floor(p){
    const y=world.blackettFloor(p.x,p.z,p.y);
    if(y==null||y>p.y+.36||p.y>y+1.08)return 0;
    const [x,z]=loc(p);
    if(z<0)return 0;
    if(x>10.68&&z>23.55)return 2;
    if(y<(B1+B2)/2)return 1;
    if(z<9.248&&x>=-1.484&&x<=3.329)return y>PORCH+.677?3:2;
    return y>(B2+B3)/2?3:2;
  }
  return {title:'Blackett',building:MAIN,loc,levels,angle:frame.a+Math.PI,
    floor,paint,destination:roomPicker(options)};
}

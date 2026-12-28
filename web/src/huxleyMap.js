// Display the walkable parts of the building in its own survey frame.
// The north arrow accounts for the bearing of Queen’s Gate. Destinations
// share the checked landings and headings in the campus guide.
import {places} from './guide.js';
import {CLORE,MATHS,TOP,FOOT,TURN,STREET_DOOR} from './huxleyPlan.js';

const TEAL='#0a696a', INK='#133451',PAPER='#f1f4f3',LINE='#6b879a';
const levels={
  2:{x:-4.6,y:-12,w:37,h:40.5},
  3:{x:4.9,y:-37.1,w:55.2,h:65.2},
};

// Horizontal coordinates are metres east of the entrance. Each zone
// supplies a safe way into the room, including above the Clore.
const lower=[
  [3.29,-8.36,12.96,5.89,'huxley-foyer','Reception'],
  [12.96,-.74,20.76,5.89,'clore-entry',''],
  [-CLORE.west,CLORE.u,-CLORE.east,CLORE.front,'clore','213','Clore'],
  [-MATHS.west,5.98,-MATHS.east,MATHS.end,'maths-room','212','Maths'],
  [-.49,-3.42,-STREET_DOOR,1.77,'huxley-doors',''],
  [-.14,-10.49,1.756,-3.42,'huxley-street-ramp',''],
];
const upper=[
  [7.74,-3.13,12.87,1.76,'huxley-upper',''],
  [8.68,1.76,12.87,5.26,'huxley-upper',''],
  [12.87,-.74,18.34,3.77,'huxley-upper',''],
  [18.34,-5.146,31.89,2.46,'huxley-concourse','386','Lounge'],
  [27.53,2.46,35,7.08,'huxley-ramp',''],
  [28.31,7.08,35,10.985,'huxley-walkway',''],
  [11.82,3.77,15.94,18.21,'huxley-341-door',''],
  [15.94,3.77,20.63,6.12,'huxley-tier',''],
  [15.94,6.12,27.34,18.13,'huxley-340','340',''],
  [13.93,18.21,27.34,24.98,'huxley-341','341',''],
  [31.89,-4.899,37.85,2.46,'huxley-east',''],
  [35,2.46,37.85,5.78,'huxley-turn',''],
  [35.361,-29.961,37.851,-4.899,'huxley-return',''],
  [37.851,-17.717,45.971,-15.221,'huxley-311-door',''],
  [45.971,-18.218,55.982,-3.51,'huxley-311','311',''],
  [37.596,-32.143,39.852,-29.961,'blackett-link',''],
  [37.851,-29.961,45.524,-27.011,'huxley-308-door',''],
  [43.661,-34.055,45.524,-29.961,'huxley-308-door',''],
  [45.524,-34.055,56.007,-18.441,'huxley-308','308',''],
];
const lift=[12.96,-2.3,18.34,-.62];
const stairs=[-FOOT,2.46,-TOP,5.89];
const zones=l=>[
  [...lift,l===2?'huxley-lifts':'huxley-upper',''],
  [...stairs,l===2?'maths-entry':'huxley-stairs',''],
  ...(l===2?lower:upper),
];
const doors={
  2:[[3.29,-.77,4.94,1],[9.46,5.99,1.12],[13.74,5.99,1.72],[18.042,5.99,1.18],[19.963,5.99,1.071],[20.33,7.01,1.83,1]],
  3:[[-TURN,7.08,1.51],[18.34,1.1,1.73,1],[15.94,5.079,1.607,1],[15.94,16.52,1.607,1],
     [38.724,-29.961,1.57],[14.982,18.21,1.592],[45.971,-16.418,1.585,1],[45.524,-32.388,1.585,1]],
};

export function huxleyMap(world){
  const entry=world.data.entrances?.find(e=>e.n==='Huxley Building');
  if(!entry||!world.huxleyLevels)return null;
  const angle=entry.a+Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const loc=({x,z})=>[c*(x-entry.x)-s*(z-entry.z),s*(x-entry.x)+c*(z-entry.z)];
  const options=[null,null,zones(2),zones(3)];
  function floor(p){
    const y=world.huxleyHeight(p.x,p.z,p.y);
    if(y==null || p.y<y-.38 || p.y>y+1.08)return 0;
    const [x,z]=loc(p);
    if(x< -STREET_DOOR || (x>28 && z>7.095))return 0;
    return y>2.55?3:2;
  }
  function destination(l,x,z){
    let closest,best=1.155;
    for(const [a,b,e,f,id] of options[l]){
      const d=Math.hypot(Math.max(a-x,0,x-e),Math.max(b-z,0,z-f));
      if(d<best) {best=d;closest=id;}
      if(!d)break;
    }
    return places.find(p=>p.id===closest);
  }
  function paint(g,l,size,mini){
    const plan=options[l];
    const rect=(x,z,w,h,col)=>{g.fillStyle=col;g.fillRect(x,z,w,h);};
    const box=([x,z,e,f],col)=>rect(x,z,e-x,f-z,col);
    const drawLine=(x,z,e,f,w,col)=>{
      g.beginPath();g.moveTo(x,z);g.lineTo(e,f);g.lineWidth=w;g.strokeStyle=col;g.stroke();
    };
    g.lineJoin='round';
    for(const [x,z,e,f] of plan)rect(x-.16,z-.16,e-x+.32,f-z+.32,LINE);
    for(const area of plan.slice(2)){
      box(area,area.length>6?'#bfdce9':'#ffffff');
      if(area.length>6){
        const [x,z,e,f]=area;
        g.strokeStyle=LINE;g.lineWidth=.219;g.strokeRect(x,z,e-x,f-z);
        if(area[5]==='341'){
          rect(x+1.433,z+1.44,e-x-3.275,.432,'#86adbd');
          rect(x+1.433,f-1.873,e-x-3.275,.432,'#86adbd');
          rect(e-2.167,z+1.44,.434,f-z-2.88,'#86adbd');
        }else if(area[5]!=='386'&&area[5]!=='212'){
          for(let a=z+1.4;a<f-1.3;a+=1.01){
            for(const d of [x+.883,(e+x)*.5+.526])rect(d,a,(e-x)*.5-1.411,.167,'#90b1c4');
          }
        }
      }
    }
    box(stairs,'#f9dfab');
    for(let a=21.21;a<27.52;a+=.451)drawLine(a,2.46,a,5.89,.125,'#b9914d');
    box(lift,TEAL);
    for(const x of [14.313,17.328])rect(x-.59,-2.085,1.18,1.1,'#85cabd');
    if(l===2){
      rect(7.68,-5.64,1.29,5.841,'#709eac');
      rect(7.693,-.588,2.083,1.107,'#709eac');
      rect(.219,-9.89,1.207,6.21,'#e1e9e7');
    }else{
      rect(33.961,8.241,7.61,2.45,'#dae7eb');
      rect(14.27,4.117,1.645,1.916,'#e7c07e');
      for(const z of [-26.15,-22.14])rect(-z-.514,-4.297,1.023,2.58,'#79afaf');
    }
    for(const [x,z,w,vertical]of doors[l])rect(x-(vertical?.267:w*.5),z-(vertical?w*.5:.267),vertical?.534:w,vertical?w:.534,TEAL);
    const text=(v,x,z,scale=1,col=INK,bold=650)=>{
      g.textAlign='center';g.textBaseline='middle';
      g.font=bold+' '+(scale*size)+'px -apple-system,BlinkMacSystemFont,sans-serif';
      g.lineWidth=.28;g.strokeStyle=PAPER;g.strokeText(v,x,z);
      g.fillStyle=col;g.fillText(v,x,z);
    };
    if(mini)return;
    for(const [a,b,e,f,id,name,sub]of plan.slice(2)){
      if(!name)continue;
      const x=(a+e)*.5,z=(b+f)*.5;
      text(name,x,z-(sub?size*.524:0),id==='huxley-foyer'?.75:1.04);
      if(sub)text(sub,x,z+size*.494,.709,INK,520);
    }
    text('Lifts',15.61,-4.113,.76,TEAL);
    if(l===2) {
      text('Queen’s',-.918,4.224,.647,INK);
      text('Gate',-.918,4.224+.789*size,.647,INK);
      text('To L3',24.195,4.187,.736);
    }else {
      text('To L2',24.191,4.129,.72);
      text('Walkway →',38.552,9.502,.777,TEAL);
      text('East wing',36.521,-1.97,.689);
      text('↑ Blackett',36.492,-34.124,.725,TEAL);
    }
  }
  return {floor,loc,angle,levels,paint,destination};
}


// The title and scale are drawn in screen pixels so that the plan remains
// usable on a narrow phone. Return the inverse transform for taps.
export function openPlan(canvas,plan,level,player){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const {x,y,w,h}=plan.levels[level];
  const margin=innerHeight<450?8:16,head=innerHeight<450?48:58,foot=innerHeight<450?12:27;
  const k=Math.min((innerWidth-32-margin*2)/w,Math.max(85,innerHeight-105-head-foot)/h,692/h);
  const W=Math.round(k*w+margin*2),H=Math.round(k*h+head+foot);
  canvas.style.width=W+'px';canvas.style.height=H+'px';
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  const g=canvas.getContext('2d');
  g.scale(dpr,dpr);
  g.fillStyle=PAPER;g.fillRect(0,0,W,H);
  g.fillStyle=INK;g.fillRect(0,0,W,head-6);
  g.fillStyle='#fff';g.textBaseline='middle';
  g.font='600 17px -apple-system,sans-serif';g.fillText('Huxley',17,25);
  g.fillStyle='#bbe4e1';g.font='500 14px -apple-system,sans-serif';
  g.fillText('Level '+level,94,26);
  g.save();
  g.translate(W-32,25);g.rotate(plan.angle);
  g.fillStyle='#ffffff';
  g.beginPath();g.moveTo(0,-11);g.lineTo(5,4);g.lineTo(0,1);g.lineTo(-5,4);g.closePath();g.fill();
  g.textAlign='center';g.font='600 9px -apple-system,sans-serif';g.fillText('N',0,11);
  g.restore();
  g.save();
  g.translate(margin-x*k,head-y*k);
  g.scale(k,k);
  plan.paint(g,level,Math.min(2.84,Math.max(1.23,14.3/k)),false);
  g.restore();
  const current=plan.floor(player.pos);
  if(level===3&&W>=235){
    const key=[['#96c7de','Teaching room'],[TEAL,'Door or lift'],['#e2b15a','Stairs']];
    g.textAlign='left';
    g.font='600 11px -apple-system,sans-serif';
    for(let j=0;j<key.length;j++){
      const [colour,label]=key[j],z=head+31+21*j;
      g.fillStyle=colour;g.fillRect(23,z-4.5,9,9);
      g.fillStyle='#465b6d';g.fillText(label,40,z);
    }
  }
  if(current===level) {
    const [px,pz]=plan.loc(player.pos);
    g.save();
    g.translate(margin+(px-x)*k,head+(pz-y)*k);
    g.rotate(plan.angle+Math.PI-player.yaw);
    g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,5);g.lineTo(-7,8);g.closePath();
    g.fillStyle='#1154c4';g.strokeStyle='white';g.lineWidth=2;g.stroke();g.fill();g.restore();
  }
  g.fillStyle=INK;g.textAlign='center';
  g.font='500 12px -apple-system,sans-serif';if(foot>20)g.fillText(current===level?'Tap a room to visit':'You’re on Level '+current+' · Tap a room to visit',W/2,H-16);
  canvas.setAttribute('aria-label','Huxley Building, Level '+level+'. Choose a room or doorway to visit.');
  return (tx,tz)=>{
    const a=x+(tx*W-margin)/k,b=y+(tz*H-head)/k;
    if(b>=-5.86&&b< -2.08&&a>11.74&&a<19.461)return plan.destination(level,16,-1);
    if(level===2&&a<3.162&&b>=1.76&&b<6.892)return places.find(p=>p.id==='huxley-doors');
    if(level===3&&a>=30.542&&a<43.522&&b< -30.18)return places.find(p=>p.id==='blackett-link');
    if(level===3&&a>34&&a<44&&b>7.07&&b<11.21)return places.find(p=>p.id==='huxley-walkway');
    return plan.destination(level,a,b);
  };
}

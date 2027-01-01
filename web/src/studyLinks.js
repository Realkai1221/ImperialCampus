import {connections,sherFrame,libFrame,gallery} from './studyPlan.js';
import {deck} from './studyFloors.js';

// The library's reading levels and Sherfield's teaching wing share the
// height datum. Across the short link their street grids differ by 0.53°.
// Extend each subfloor only to the other grid's actual edge.
export function studyLink(f){
  const join=connections.find(c=>c.level===f.level);
  if(!join)return;
  if(f.level===5)return blythGallery(f);
  const {y,box,block,glaze}=f,{u}=join;
  const front=-22.45,back=sherFrame.local(...libFrame.at(21.48,join.v))[1]-.024;
  const len=front-back,v=(front+back)/2;
  const title='S303A   ·   S303B';
  deck(f,[[u-1.17,u+1.17,back,front]],[],'#615f5a','carpet',y,'Sherfield · '+title);
  for(const s of [-1,1]){
    const x=u+s*1.132;
    glaze(x,v,Math.PI/2,len);
    box('#bcb6a5',x,y+.402,v,.124,.804,len,'stone');
    box('#747875',x,y+.837,v,.166,.065,len,'steel');
    box('#d6d4ce',x,y+2.601,v,.139,.502,len,'stone');
    box('#3b4350',x,y-.187,v,.12,.34,len,'steel');
  }
  box('#e0e1da',u,y+2.804,v,2.476,.153,len,'ceiling');
  block(u,v,2.49,len,y+2.71,y+2.88);
  box('#fffbea',u,y+2.701,v,.243,.057,2.082,'lamp');
  f.door(u,front,0,2.34,title);
  f.door(u,back+.065,Math.PI,2.306,'Sherfield   ·   '+f.level);
  for(const z of [front-.129,back+.176])
    box('#aaafa9',u,y+.008,z,2.204,.015,.106,'steel');
}

// A small exhibition of original prints. The gallery is itself the way
// to the SALC atrium, running beside the doors of the lecture theatres.
function print(f,x,v,a,i){
  const colours=['#3e685f','#b45536','#bf9952','#536782','#7c3c58','#bca88f'];
  const {y,low}=f,p=f.span(x,v,a),w=i%2?1.36:1.967,h=i%2?1.702:1.361;
  p('#393539',0,y+1.626,0,w,h,.054,'steel');
  p('#f8f5eb',0,y+1.626,.031,w-.04,h-.039,.018);
  p(colours[i%6],0,y+1.626,.046,w-.19,h-.19,.019,'cloth');
  for(let j=0;j<(low?8:17);j++){
    const height=(.071+.397*(1+Math.sin(j*.93+i)))*(h-.32);
    const ink=colours[(i+1+Math.floor(j/4))%6];
    const z=(j+.5)/(low?8:17);
    p(ink,(z-.5)*(w-.31),y+1.63+Math.cos(j*1.43+i)*.049,.058,.044,height,.012);
  }
  p('#fdfbf1',w/2+.191,y+1.273,0,.231,.151,.031);
  if(!low)for(let j=0;j<4;j++)
    p('#72746e',w/2+.17,y+1.314-.019*j,.022,j?.132:.08,.008,.005);
}

function blythGallery(f){
  const [a,b,c,d]=gallery,{y,h,box,sign,round}=f;
  const back=c-.13,w=b-a,x=(a+b)/2,v=(back+d)/2;
  deck(f,[[a,b,back,d]],[],'#bbb8ad','stone',y-.008,'Blyth Gallery');
  f.floor(a,b,back,d,y+h+.124,'#f9f7ed','ceiling',.124);
  f.block(x,v,w,d-back,y+h,y+h+.155);
  f.floor(a,b,d,-18.309,y+.004,'#c3bfb4','stone',.012);
  f.label(a,b,back,-18.3,'Blyth Gallery');
  for(const x of [a,b])f.partition(x,v,.147,d-back,y,h);
  // Only the practice corridor and the SALC doors open through the
  // return. The remaining wall is hung as a sequence of framed studies.
  const music=131.357,salc=147.33;
  f.door(music,-25.406,Math.PI,2.248,'Blyth Gallery');
  f.door(salc,-25.52,Math.PI,2.248,'Blyth Gallery');
  sign('Music   ·   Practice rooms',music,y+2.327,-25.305,2.184,.224);
  sign('Seminar and Learning Centre',salc,y+2.33,-25.408,2.212,.224);
  f.partition(139.342,-25.418,13.731,.168);
  f.partition(148.968,-25.579,1.051,.143);
  f.partition(130.185,-21.511,.143,1.852);
  sign('Blyth Gallery',130.291,y+1.659,-21.488,1.594,.288,Math.PI/2,'#201e24');
  // Track heads, canvas returns and the characteristic uninterrupted
  // white wall behind the works. Keep the two door approaches clear.
  for(let i=0;i<5;i++)print(f,133.676+i*2.608,-25.292,0,i);
  for(let j=0;j<2;j++){
    const z=j===0?-24.124:-20.012;
    box('#e6e7e2',x,y+h-.096,z,w-.46,.084,.079,'steel');
    for(let i=0;i<9;i++){
      const u=a+1.434+2.01*i;
      round('#e1ded6',u,y+h-.176,z,.024,.148);
      round('#fefdfa',u,y+h-.286,z,.087,.158,'gloss',{rx:j?.54:-.54});
      round('#fff7de',u,y+h-.359,z+(j?-.047:.047),.075,.012,'lamp',{rx:j?.54:-.54});
    }
  }
  f.sofa(138.883,-21.593,Math.PI,3,'#675954');
  box('#f1eee8',143.2,y+.467,-22.036,.837,.934,.838,'stone');
  f.block(143.2,-22.036,.846,.854,y-.079,y+1.709);
  for(let j=0;j<8;j++){
    f.hex(['#3f6461','#c28145','#305772'][j%3],143.2,y+.987+j*.102,-22.036,.371-.019*j,.105,'gloss',{ry:j*.186});
  }
  sign('SALC    →',133.711,y+2.738,-25.295,1.394,.232,0,'#2c4163');
}

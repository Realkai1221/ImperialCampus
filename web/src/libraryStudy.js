// Ground floor beyond the turnstiles. The tall circular booths are on
// the Imperial College Road side. Small group rooms use the glazed return
// at the back. The north suite is reached on the right from the gates.
import {display,lectern,board} from './seminar.js';
const pi=Math.PI,half=pi/2,orange='#e04e27',white='#f4f5f0',chrome='#a6adae';
const graphite='#273345',lemon='#f3d727',charcoal='#272b30',scarlet='#ae3036';
const seat=['#d53720','#b53626','#507287','#88993a','#9a5678'];

export function roundTable(f,x,z,r,n,index=0,pc=false){
  const {y,round,box,shade,block,chair}=f;
  round(white,x,y+.727,z,r,.046,'gloss');
  round('#817d79',x,y+.699,z,r-.024,.013,'steel');
  round(charcoal,x,y+.361,z,.069,.707,'steel');
  round('#53565b',x,y+.037,z,.412,.064,'steel');
  shade(x,y+.007,z,r*2.71,r*2.71,.68);
  for(let i=0;i<n;i++){
    const a=i*2*pi/n+.157*index;
    const shell=f.library&&f.level===1;
    // A few chairs have been pulled back or turned towards a neighbour.
    const radius=r+.246+(shell?.072*Math.sin(i*1.7+x*4.82):0);
    const yaw=a+(shell?.231*Math.sin(2.24*i+z*1.632):0);
    chair(x+radius*Math.sin(a),z+radius*Math.cos(a),yaw,seat[index%5],shell?'shell':index%2?'sled':'task');
  }
  block(x,z,r*2+.692,r*2+.692,y-.134,y+.894);
  if(pc){
    box(charcoal,x,y+.91,z-.123,.051,.334,.057,'steel');
    box(charcoal,x,y+1.126,z-.082,.682,.391,.058);
    box(white,x,y+1.128,z-.05,.642,.351,.01,'screen');
    box('#d0ceca',x,y+.768,z+.362,.458,.028,.165);
    box('#38393c',x+.367,y+.772,z+.347,.059,.036,.098,'gloss',{ry:-.235});
    if(!f.low){
      for(let i=0;i<5;i++)for(let j=0;j<2;j++)
        box('#404147',x+(j?.168:-.042),y+.785,z+.302+i*.028,j?.092:.302,.008,.019);
      f.beam(charcoal,[x+.382,y+.754,z+.306],[x+.26,y+.754,z-.034],.003);
      f.beam(charcoal,[x+.26,y+.754,z-.034],[x+.025,y+.754,z-.101],.003);
      shade(x,y+.756,z+.367,.526,.263,.41);
    }
  }else round(chrome,x,y+.757,z,.055,.016,'steel');
}

// A long white fascia and walnut writing ledge with a dropped section.
export function help(f,u,v,a,title,w=4.61){
  const {y,span,sign,block,shade}=f,put=span(u,v,a);
  const s=Math.sin(a),c=Math.cos(a);
  block(u,v,w,.945,y-.064,y+1.05,a);
  shade(u,y+.006,v,w+.47,1.37,.57,a);
  put('#5b5d5a',0,y+.146,0,w-.11,.287,.82,'steel');
  put(white,0,y+.457,0,w,.576,.944);
  put('#99704e',0,y+.765,.006,w+.072,.058,1.038,'oak');
  put(white,-w*.129,y+.914,.357,w*.725,.303,.216);
  put('#875c42',-w*.129,y+1.068,.363,w*.725,.041,.255,'timber');
  for(const x of [-w*.29,w*.04]){
    put(chrome,x,y+.936,-.107,.053,.278,.023,'steel');
    put(charcoal,x,y+1.134,-.103,.546,.328,.057,'gloss');
    put('#687074',x,y+1.129,-.069,.274,.124,.016,'steel');
    put(charcoal,x,y+.808,-.364,.392,.028,.157);
  }
  put('#45494d',0,y+2.216,0,2.307,.403,.107,'steel');
  for(const x of [-.869,.869])put(chrome,x,y+2.555,0,.021,.487,.021,'steel');
  for(const b of [-1,1])sign(title,u+s*b*.067,y+2.215,v+c*b*.067,2.28,.362,
    b>0?a:a+pi,'#fffdf5',scarlet);
}

function hub(f){
  const {y,h,sign,box,glaze,partition,block,shade}=f;
  // The lower desk looks across the gate line. Keep the routes to the
  // stair (ahead and left) and Wolfson (right) distinct.
  help(f,-12.83,-16.869,0,'Information Hub',3.65);
  f.label(-15.1,-10.16,-17.405,-14.32,'Library · Information Hub');
  partition(-15.103,-13.026,.156,2.311,y,h,lemon);
  partition(-4.49,-13.731,.146,3.011);
  partition(-4.49,-17.539,.146,.941);
  f.door(-4.49,-16.163,-half,1.863,'Wolfson Suite');
  sign('Way out',-4.396,y+2.346,-16.163,1.664,.211,half,'#155d48');
  // A small bank of self-issue terminals and the separate returns chute.
  for(let j=0;j<3;j++){
    const x=-11.37,v=-19.09-j*1.212;
    box('#f8f6ef',x,y+.494,v,.571,.994,.903);
    box('#696d6c',x,y+1.014,v,.603,.062,.941,'steel');
    box('#323538',x,y+1.309,v,.137,.449,.594,'gloss',{rz:-.122});
    box('#e7f4f5',x+.076,y+1.318,v,.014,.384,.532,'gloss',{rz:-.122});
    box('#285980',x+.114,y+1.45,v,.013,.082,.529,'gloss');
    box('#58adb0',x+.094,y+1.268,v,.031,.049,.324);
    block(x,v,.601,.98,y-.061,y+1.51);
    shade(x,y+.005,v,1.163,1.412,.5);
  }
  sign('Self-issue',-10.743,y+2.27,-20.313,half*1.272,.273,half);
  // The backing rail behind the terminals runs along the stair side.
  glaze(-11.73,-20.24,half,4.163);
  for(const [x,z,text]of [[-8.62,-18.566,'Print   ·   Copy'],[-7.085,-18.566,'Print   ·   Copy']]){
    box('#55575c',x,y+.51,z,.794,1.034,.77);
    box('#dddcd6',x,y+.774,z,.805,.56,.785);
    box('#2c3e4b',x,y+1.067,z,.698,.137,.756);
    box(white,x,y+1.201,z,.744,.098,.791);
    for(let j=0;j<4;j++)box('#31363b',x,y+.168+j*.099,z+.39,.484,.027,.038);
    sign(text,x,y+.869,z+.415,.657,.112);
    block(x,z,.836,.861,y-.091,y+1.2);
  }
  for(const x of [-18.19,-24.69,-31.24]){
    f.round('#f3f0eb',x,y+h*.5,-31.67,.212,h,'paint');
    f.round(chrome,x,y+.054,-31.67,.226,.108,'steel');
    block(x,-31.67,.43,.43,y-.091,y+h);
  }
  help(f,-21.603,-20.22,-half,'ICT Service Desk',4.404);
  f.label(-23.93,-19.47,-23.67,-17.72,'Library · ICT Service Desk');
  box(lemon,-21.114,y+1.371,-17.955,1.126,2.737,.144);
  // A ground-floor landmark between the lifts and the group rooms.
  for(const [x,z,txt] of [[-12.58,-24.965,'Study rooms   →'],[-18.54,-15.045,'Group study   ↑']]){
    const a=x< -18?half:0;
    sign(txt,x,y+2.35,z,2.28,.279,a,'#17516a');
    const put=f.span(x,z,a);
    for(const d of [-.81,.81])put(chrome,d,y+2.667,0,.024,.377,.024,'steel');
  }
}

function groupRooms(f) {
  const {y,h,door,glaze,partition,box,sign}=f;
  const b=-45.676,r=-4.5;
  for(let i=0;i<4;i++){
    const x=r-(i+.5)*5.096;
    const name='1'+String.fromCharCode(65+i);
    partition(x-2.548,-48.838,.124,6.324);
    if(!i)partition(r,-48.838,.124,6.324);
    glaze(x-1.486,b,0,2.121,'ribbed');
    door(x+.368,b,0,1.587,'Study room '+name);
    partition(x+1.866,b,1.354,.125,y,h,i%2?scarlet:lemon);
    f.floor(x-2.487,x+2.487,-51.934,b-.086,y+.003,'#595860','carpet',.01);
    box(white,x-2.456,y+1.429,-49.066,.071,1.161,3.448,'whiteboard');
    box(chrome,x-2.415,y+.845,-49.06,.163,.049,3.455,'steel');
    box(graphite,x+2.429,y+1.548,-49.09,.097,1.088,1.922);
    box('#edefe8',x+2.368,y+1.547,-49.09,.018,1.041,1.876,'screen');
    const colour=i%2?'#dd5133':'#547593';
    f.desk(x,-49.143,0,3,{pitch:.87,double:true,ink:colour,seed:601+i});
    sign(name,x+1.981,y+1.648,b+.091,.734,.396,0,'#f3f2eb','#3e4441');
    box('#3f4547',x+1.433,y+1.32,b+.097,.25,.354,.065);
    box('#c9dbd8',x+1.433,y+1.32,b+.135,.208,.316,.012,'gloss');
    for(let j=0;j<4;j++)box(j===0?'#437f8a':'#839794',x+1.433,y+1.438-j*.059,b+.144,.164,.021,.007);
    f.label(x-2.48,x+2.48,-51.87,b,'Library · Study room '+name);
  }
}

function wallBooth(f,x,z){
  const {y,box,round,block,shade}=f;
  const n=f.low?13:23;
  // Half-round orange backs punctuate the run of windows in the fit-out.
  for(let j=0;j<n;j++){
    const a=(j+.5)*pi/n-half,d=Math.cos(a),s=Math.sin(a);
    box('#d75b0a',x-d*1.684,y+.831,z+s*1.684,.125,1.333,5.44/n,'gloss',{ry:a});
    box('#b5530d',x-d*1.593,y+.105,z+s*1.593,.149,.209,5.24/n,'timber',{ry:a});
    if(!f.low)box('#cb652d',x-d*1.684,y+1.505,z+s*1.684,.129,.018,5.49/n,'timber',{ry:a});
    box('#d85818',x-d*1.342,y+.397,z+s*1.342,.594,.182,4.341/n,'cloth',{ry:a});
  }
  round(white,x-.059,y+.741,z,.739,.05,'gloss');
  round(graphite,x-.059,y+.363,z,.082,.741);
  round(graphite,x-.059,y+.035,z,.338,.067);
  block(x-.439,z,2.731,3.247,y-.089,y+1.334);
  shade(x-.266,y+.009,z,3.707,3.814,.59);
}
function groupStudy(f){
  const {y,box,round,block,desk}=f;
  for(const z of [-21.77,-28.4,-35.05,-41.54])wallBooth(f,-35.897,z);
  const locations=[[-21.41,-28.257],[-21.41,-34.853],[-21.41,-40.477],[-27.78,-28.29],[-27.8,-34.84],
    [-24.796,-15.496],[-29.977,-15.496],[-32.18,-21.843],[-32.18,-28.359],[-32.18,-34.864],
    [-32.18,-41.14],[-28.341,-48.178],[-33.021,-48.178],[-36.319,-48.178]];
  locations.forEach(([x,z],j)=>{
    if([2,3,6,12].includes(j))desk(x,z,0,2,{pc:true,ink:seat[j%2],double:true,seed:j*1.33,chair:'shell'});
    else roundTable(f,x,z,.954,6,j%4===1?1:0,j%3===0);
  });
  // Stagger the central panels rather than walling off the rear stair.
  for(const [u,v]of [[-30.19,-27.98],[-24.026,-34.76],[-24.5,-39.774]]){
    const a=-.381;
    for(const s of [-1,1]){
      const x=u+s*.673*Math.sin(a),z=v+s*.673*Math.cos(a);
      const put=f.span(x,z,a);
      put('#b7b8b4',0,y+1.006,0,.014,1.787,1.294,'perforated');
      for(const t of [-1,1]){
        put('#d1ceca',0,y+1.006,t*.652,.039,1.824,.032,'steel');
        put('#d1ceca',0,y+1.006+t*.898,0,.039,.034,1.325,'steel');
      }
      block(x,z,.116,1.328,y-.092,y+1.885,a,true);
      round(chrome,x,y+.059,z,.156,.103);
      f.shade(x,y+.006,z,.904,.904,.54);
    }
  }
  desk(-12.516,-38.812,0,6,{double:true,pitch:1.16,ink:orange,seed:22,chair:'shell'});
  desk(-12.516,-42.286,0,6,{double:true,pitch:1.16,ink:orange,seed:44,chair:'shell'});
  f.label(-38.42,-20.763,-51.98,-11.878,'Library · Group study');
  groupRooms(f);
}

function wolfson(f){
  const {y,h,desk,partition,block,box,sign}=f;
  const graphite='#283038';
  f.label(-4.38,21.34,-47.99,-12.374,'Wolfson Suite');
  const row={double:true,pitch:1.068,light:true,pc:true,ink:'#3d434a'};
  // Priority desks sit on the right immediately beyond the doors.
  desk(-.025,-13.377,pi,6,{pitch:1.112,pc:true,height:.789,seed:341});
  sign('Priority desks',-1.51,y+2.071,-12.35,1.681,.223,pi,'#316446');
  for(let j=0;j<3;j++)desk(1.262,-19.275-j*4.427,0,8,{...row,seed:231+j});
  for(let j=0;j<2;j++){
    desk(13.066,-15.658-j*4.39,0,9,{...row,seed:77+j});
  }
  trainingSuites(f);
  assistive(f);
  for(const u of [8.887]){
    f.round('#cfceca',u,y+h/2,-35.422,.199,h,'steel');
    f.block(u,-35.422,.418,.418,y-.2,y+h);
  }
  // A run of coloured noticeboards distinguishes the two rows of PCs.
  for(let j=0;j<3;j++)box(seat[j%5],21.374,y+1.574,-14.961-j*2.64,.038,1.398,2.439,'cloth');
  // The business suite has a separate run of eleven terminals.
  f.glaze(4.395,-39.299,0,17.794);
  f.door(14.416,-39.299,0,2.247,'Business and Finance Zone');
  partition(18.505,-39.299,5.955,.133,y,h,'#404650');
  for(const [x,n]of [[-.154,6],[12.647,5]]){
    desk(x,-44.912,0,n,{pitch:1.52,pc:true,ink:graphite,seed:400+x});
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)*.5)*1.52;
      box(graphite,u+.548,y+1.152,-45.002,.46,.343,.035);
      box('#092536',u+.548,y+1.152,-44.979,.443,.307,.011,'gloss');
      for(let k=0;k<7;k++){
        const a=k/7;
        box(a<.5?'#edaa43':'#4abee0',u+.548,y+1.276-.039*k,-44.972,.333+.078*Math.sin(k),.012,.005,'lamp');
      }
    }
  }
  sign('Bloomberg',18.466,y+1.693,-39.403,2.631,.415,pi,'#252a30','#f0b04e');
  // Two terminal banks wrap round the Enterprise Lab stair enclosure.
  // Mark the split on the library side, above the skirting.
  sign('Business and Finance Zone',5.775,y+1.705,-41.148,2.219,.241,0,'#252a30','#f0b04e');
  sign('←     Bloomberg terminals     →',5.775,y+1.447,-41.148,2.219,.228,0,'#343b44');
  f.label(-4.439,21.34,-48.1,-39.34,'Business and Finance Zone');
  partition(-4.5,-33.129,.138,30.242);
}

export function libraryStudy(f){
  hub(f);
  groupStudy(f);
  wolfson(f);
}

function trainingSuites(f){
  const {y,partition,desk,box,sign,block}=f;
  const l=9.387,row=.934;
  for(const z of [-22.219,-29.384,-36.539])partition(15.449,z,12.143,.156);
  for(let j=0;j<2;j++){
    const v=-25.801-j*7.162,x=19.945,title='Training Room '+(j+1);
    f.label(l+.074,21.399,v-3.451,v+3.451,'Library · '+title);
    f.glaze(l,v-.859,half,5.433);
    f.door(l,v+2.718,-half,1.719,title,'#2d6278');
    f.floor(l+.073,21.361,v-3.496,v+3.49,y+.002,'#5c6c76','carpet',.012);
    partition(21.224,v,.139,6.987,y,f.h,j?'#3f5f71':'#547569');
    display(f,21.046,v,-half,2.592,true);
    lectern(f,x,v-1.903,-half,'Training   '+(j+1));
    board(f,17.229,v-3.451,0,3.276);
    for(let i=0;i<4;i++)desk(17.933-i*2.038,v-.47,-half,5,
      {pitch:row,pc:true,ink:'#45525c',seed:273+i+3*j});
  }
  // The water fountain is next to the first training room.
  const u=8.98,v=-25.917;
  box('#717a80',u,y+.501,v,.553,1.004,.72,'steel');
  box('#c4ccc9',u,y+1.018,v,.641,.058,.773,'steel');
  box('#445f64',u,y+1.041,v,.361,.035,.583,'gloss');
  box(chrome,u+.253,y+1.257,v,.136,.461,.651,'steel');
  box('#525c63',u+.161,y+1.418,v,.262,.054,.126,'steel');
  block(u,v,.618,.768,y-.101,y+1.451);
  sign('Drinking water',u+.226,y+1.801,v,1.282,.21,-half);
}

function assistive(f){
  const {y}=f;
  f.label(-4.436,4.412,-39.211,-32.448,'Assistive Technology Room');
  f.glaze(-.01,-32.329,0,8.98);
  f.partition(4.48,-37.117,.142,4.364);
  f.door(4.48,-34.051,half,1.769,'Assistive Technology','#4c696e');
  f.partition(4.48,-32.743,.138,.829);
  f.floor(-4.412,4.406,-39.221,-32.43,y+.004,'#677375','carpet',.011);
  accessDesks(f,-3.291,-38.248,-3.917,-34.421);
  f.sofa(-.922,-33.059,pi,3,'#686186');
}

export function accessDesks(f,first,z,printerU,printerV){
  const {y,box,round,sign,block}=f;
  for(let i=0;i<4;i++){
    const u=first+i*2.034,v=z,b=[.746,.959,.764,.893][i];
    const wide=i===3,w=wide?1.167:.782;
    for(const s of [-1,1]){
      box('#6d777d',u+s*.719,y+.042,v,.097,.068,.849,'steel');
      box(chrome,u+s*.719,y+b/2,v,.079,b,.131,'steel');
    }
    box(white,u,y+b,v,1.827,.078,.951,'gloss');
    box('#35393b',u,y+b+.229,v-.286,.067,.437,.076);
    box(graphite,u,y+b+.458,v-.211,w,.484,.071,'gloss');
    box(white,u,y+b+.461,v-.168,w-.046,.437,.019,'screen');
    if(wide)for(const s of [-1,1]){
      box(graphite,u+s*.664,y+b+.461,v-.182,.178,.484,.067,'gloss',{ry:-s*.298});
      box('#244877',u+s*.651,y+b+.462,v-.141,.143,.435,.018,'gloss',{ry:-s*.298});
    }
    box(charcoal,u,y+b+.066,v+.188,.532,.042,.189);
    box(i%2?'#adcfbf':lemon,u-.647,y+b+.058,v+.082,.307,.037,.234);
    for(const s of [-1,1])round(charcoal,u+.634+s*.081,y+b+.101,v+.174,.061,.073,'cloth');
    box('#34373c',u+.637,y+b+.144,v+.174,.157,.024,.037,'steel');
    f.chair(u,v+.749,.081,'#414246');
    block(u,v+.268,1.818,1.449,y-.098,y+b+.619);
  }
  const u=printerU,v=printerV;
  box('#434c51',u,y+.471,v,.69,.914,1.035);
  box(white,u+.109,y+.473,v,.644,.706,.801);
  for(let j=0;j<3;j++)box(charcoal,u+.428,y+.269+j*.179,v,.032,.028,.463);
  box(white,u,y+.959,v,.686,.118,1.074);
  block(u,v,.839,1.053,y-.03,y+1.089);
  sign('Print',u-.475,y+1.531,v,.83,.25,half);
}

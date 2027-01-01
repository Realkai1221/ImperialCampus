// Level 3, in the Walkway frame. The three shallow rakes and their two
// circulation routes follow the general plan. The east room is shifted
// towards EEE to clear the existing east stair. Step heights, finishes
// and fitted furniture are estimates.
const PI=Math.PI,R=PI/2,sides=[-1,1];
const ink='#222b32',steel='#a3a9aa',ash='#d9b787',chalk='#ecebe6',navy='#16314e';
const front=-16.2,rear=-8.36,rowStart=-13.80,going=.819,step=.138;
// Suspended hexagons, deep green rear curtains and white reporting
// panels appear in all three Imperial AV panoramas. Banks are split by
// two stepped aisles. One desk place is omitted at the front of 322.
const theatres=[
  {n:322,l:27.3,r:45.3,seats:6,centre:14,pitch:.466,gap:1.061},
  {n:323,l:73.3,r:90.3,seats:5,centre:10,pitch:.54,gap:1.146},
  {n:324,l:90.3,r:107.6,seats:5,centre:10,pitch:.551,gap:1.16},
].map(t=>({...t,cloth:'#405753',accent:'#758579',wall:'#27443e',floor:'#696969',wood:'#f3f2ef'}));

function rosette(f,x,b,v,r,lamp){
  if(lamp)f.hex('#fffbea',x,b,v,r,.049,'lamp');
  f.hex(lamp?'#dfdeda':'#efeee9',x,b-.022,v,lamp?r-.045:r,.068);
  f.hex('#494a4e',x,b+.029,v,r+.024,.047,'steel');
}
function hexWall(f,u,v,dir,w,height,colour){
  if(f.low)return;
  for(let i=0;i<10;i++){
    const v0=v+((i*.2911)%1-.5)*(w-.439);
    const b=f.y+height+.731*Math.sin(i*12.751+u),r=.059+.052*(i%4);
    const p=j=>[u+dir*.003,b+r*Math.sin(j*PI/3),v0+r*Math.cos(j*PI/3)];
    for(let j=0;j<6;j++)f.beam(colour,p(j),p(j+1),.005);
  }
}

// The two end aisles start at floor level. The west one climbs continuously
// beside the seats. A cross aisle at the top connects it to the three steps.
function rake(f,t){
  const {l,r,n,floor}=t,{y,box,beam,surface}=f;
  const a=l+.064,b=r-.064,edge=r-1.806;
  const start=-14.75,end=-9.65,run=end-start,up=3*step;
  const room='Sherfield · Lecture Theatre '+n;
  f.floor(a,b,front+.055,rear-.058,y+.002,floor,'carpet',.008);
  f.label(l,r,front,rear,room);
  const strip=(u,U,v,V,level)=>{
    f.floor(u,U,v,V,y+level+.003,floor,'carpet',level+.003);
    surface(u,U,v,V,y+level,room);
  };
  for(let i=0;i<3;i++){
    const v=rowStart+(i+2)*going,h=(i+1)*step;
    strip(a,edge,v,i===2?rear-.059:v+going,h);
    // Pale grip inserts and a dark rubber riser at the central and side aisles.
    const offset=(t.centre*t.pitch+t.gap)*.5;
    for(const [u,w] of [[l+.961,1.702],[(l+r)/2-offset,t.gap],[(l+r)/2+offset,t.gap],[edge-.10,.167]]){
      box('#d8d3c6',u,y+h+.006,v+.036,w,.008,.068,'steel');
      box('#2d3034',u,y+h-.045,v-.009,w,.084,.015);
    }
    box('#fbdda4',l+.13,y+h+.093,v+.256,.033,.041,.17,'lamp');
  }
  strip(edge,b,end,rear-.059,up);
  const angle=-Math.atan2(up,run),length=Math.hypot(run,up);
  const slope=(x,v)=>y+up*Math.min(1,Math.max(0,(v-start)/run));
  const bevel=(c,u,w,thick,level,kind)=>{
    box(c,u,y+up/2+level-thick*Math.cos(angle)/2,(start+end)/2-thick*Math.sin(angle)/2,
      w,thick,length,kind,{rx:angle});
  };
  bevel(floor,(edge+b)/2,b-edge,.075,.003,'carpet');
  surface(edge,b,start,end,slope,room);
  for(const u of [edge+.035,b-.07])bevel('#b8b6b2',u,.044,.007,.008,'steel');
  // Keep the upstand alongside the seats. Its lower end must leave a flush
  // crossover between the ramp entry and the front of the teaching area.
  const mid=(rowStart+end)/2;
  box(ink,edge,slope(edge,mid)-.082,mid,.078,.282,(end-rowStart)/Math.cos(angle),'paint',{rx:angle});
  f.block(edge,mid,.088,end-rowStart,y-.18,y+up+.1);
  for(const s of sides){
    const u=s>0?r-.192:l+.192;
    const p=s>0?start:rowStart+going*1.54,q=s>0?end:rowStart+going*4.55;
    beam(ash,[u,y+.908,p],[u,y+.908+up,q],.031,'timber');
    for(const [v,h,d]of [[p,0,-1],[q,up,1]]){
      beam(ash,[u,y+.908+h,v],[u,y+.908+h,v+.232*d],.031,'timber');
      beam(ink,[u,y+.908+h,v+.232*d],[u+.13*s,y+.905+h,v+.232*d],.022);
    }
    for(let i=0;i<=4;i++){
      const v=p+(q-p)*i/4,h=y+.884+up*i/4;
      beam(ink,[u,h,v],[u,h-.088,v],.013);
      beam(ink,[u,h-.088,v],[u+s*.134,h-.088,v],.017);
    }
  }
}

// The backrests lean away from the teaching wall at -v. Each pair shares
// a powder-coated frame, with a separate power strip under the front lip.
function bank(f,t,i,side){
  const {box,low}=f,{seats,pitch,cloth,accent,wood}=t;
  const cut=i===0&&side<0?(t.n===322?1:2):0,count=side===0?t.centre:seats-cut,w=count*pitch;
  const u=(t.l+t.r)/2+side*(t.centre*pitch*.5+t.gap+w/2),v=rowStart+i*going;
  const y=f.y+Math.max(0,i-1)*step+.007;
  box(wood,u,y+.738,v+.163,w,.039,.305,'gloss');
  box('#d1d1ce',u,y+.727,v+.314,w,.034,.014,'timber');
  box('#485156',u,y+.663,v+.046,w,.112,.064,'steel');
  box(ink,u,y+.389,v+.624,w-.033,.078,.086,'steel');
  if(i===0){
    box(wood,u,y+.446,v+.076,w-.014,.51,.046,'gloss');
    box(ink,u,y+.189,v+.064,w,.055,.064);
  }
  for(let k=0;k<=count;k++){
    const x=u+pitch*(k-count/2),end=k===0||k===count;
    const arm=x+(k===0?.02:k===count?-.02:0);
    if(k%2===0||end){
      box(ink,arm,y+.353,v+.102,.039,.702,.061,'steel');
      box(ink,arm,y+.204,v+.628,.05,.411,.074,'steel');
      if(!low)box(steel,arm,y+.012,v+.62,.138,.022,.179,'steel');
    }
    box(ink,arm,y+.521,v+.626,.034,.218,.052);
    box('#383a3d',arm,y+.631,v+.571,.047,.037,.244);
    if(k===count)continue;
    const p=x+pitch*.5,c=['#3c5245','#65796a','#505359',accent,cloth][(k+3*i+t.n)%5];
    box(c,p,y+.717,v+.741,pitch-.066,.46,.083,'cloth',{rx:.117});
    box(c,p,y+.499,v+.548,pitch-.088,.099,.336,'cloth',{rx:.063});
    if(!low){
      box('#272e33',p,y+.7,v+.793,pitch-.075,.413,.022,'paint',{rx:.117});
      box('#42464a',p,y+.449,v+.545,pitch-.12,.036,.275,'paint',{rx:.063});
      if(k%2===0){
        box('#3c454a',p,y+.759,v+.112,.141,.005,.058,'steel');
        box(steel,p,y+.763,v+.112,.054,.003,.024,'steel');
      }
    }
  }
  f.block(u,v+.4,w,.794,y-.167,y+1.016);
  f.shade(u,y+.001,v+.434,w+.073,.805,.47);
}

function lectern(f,t){
  const {box,y,beam,round}=f,u=(t.l+t.r)/2-2.186,v=-15.18;
  const oak=t.wood;
  box(ink,u,y+.049,v,1.302,.098,.57);
  box(oak,u,y+.528,v,1.271,.915,.519,'gloss');
  box(ink,u,y+.967,v,1.377,.072,.627,'steel');
  box(chalk,u,y+1.008,v,1.356,.025,.614,'gloss');
  box(t.wall,u,y+.594,v+.266,1.17,.604,.023);
  f.sign('Sherfield    /    '+t.n,u,y+.648,v+.29,.91,.148,0,t.wall);
  for(const d of sides)box(steel,u+d*.591,y+.518,v+.279,.021,.861,.021,'steel');
  for(let i=0;i<5;i++)box('#45484a',u+.29,y+.268+i*.095,v-.27,.464,.077,.034);
  box(ink,u-.297,y+1.036,v+.067,.302,.027,.19);
  round(steel,u-.297,y+1.183,v+.073,.022,.281,'steel');
  box(ink,u-.297,y+1.331,v+.051,.606,.36,.049,'paint',{rx:.124});
  box('#ffffff',u-.297,y+1.331,v+.023, .582,.331,.007,'tower',{rx:.124});
  box(ink,u-.253,y+1.037,v-.157,.411,.023,.119);
  box(ink,u+.374,y+1.089,v+.058,.282,.145,.132,'paint',{rx:.46});
  box('#617784',u+.374,y+1.118,v-.008,.25,.124,.011,'gloss',{rx:.46});
  const mic=u+.149;
  round(ink,mic,y+1.048,v+.191,.053,.052,'steel');
  beam(ink,[mic,y+1.064,v+.19],[mic,y+1.432,v+.138],.009);
  beam(ink,[mic,y+1.432,v+.138],[mic+.019,y+1.495,v-.061],.011);
  box('#2a2b2c',mic+.017,y+1.493,v-.073,.037,.043,.082,'cloth',{rx:.28});
  f.block(u,v,1.34,.616,y-.19,y+1.43);
  f.shade(u,y+.009,v,1.881,1.084,.54);
}

// AV wall with a pair of wide displays, sliding writing surfaces, capture
// camera and loudspeakers. The slides are drawn from geometry in the room.
function teachingWall(f,t){
  const {y,h,box,low}=f,{l,r,n,wall,accent,wood}=t,c=(l+r)/2;
  const z=front+.096;
  box('#eeedea',c,y+1.49,z,11.914,2.965,.078,'paint');
  for(const s of sides){
    const x=c+2.673*s;
    box('#12171a',x,y+1.754,z+.076,3.622,2.089,.103);
    box('#69737b',x,y+.701,z+.075,3.646,.046,.157,'steel');
    const slide=s===(n===324?-1:1);
    box('#f1f2ef',x,y+1.754,z+.134,3.503,1.967,.016,slide||n===322?'whiteboard':'tower');
    if(slide){
      const top=y+h,projector=-12.638;
      f.round(steel,x,top-.224,projector,.035,.434);
      box(steel,x,top-.44,projector,.237,.037,.166,'steel');
      box('#efeee8',x,top-.523,projector,.492,.145,.379);
      box('#484c50',x,top-.596,projector,.48,.019,.361);
      f.round(ink,x+.126,top-.526,projector-.197,.062,.071,'steel',{rx:R});
      f.round('#8baeba',x+.126,top-.526,projector-.235,.047,.015,'gloss',{rx:R});
      if(!low)for(let i=0;i<6;i++)
        box('#55585b',x-.202+i*.039,top-.523,projector-.19,.018,.088,.009);
      const titles=['Market dynamics','Energy and demand','Portfolio risk'];
      f.sign(titles[n-322],x,y+2.462,z+.171,3.479,.275,0,wall);
      // Data axes and shaded columns leave space for live annotations.
      box('#708189',x,y+1.045,z+.154,2.82,.017,.01);
      for(let j=0;j<9;j++){
        const a=x-1.19+j*.296,b=(n===322?j:8-j)*.069+.207+.232*Math.sin(j*.84+n)**2;
        box(j===5?accent:wall,a,y+1.057+b/2,z+.155,.194,b,.011);
      }
      for(let j=0;j<8;j++){
        const a=x-1.19+j*.296,yy=k=>y+1.752+.247*Math.cos(k*.7+n)+.029*k;
        f.beam('#bd653e',[a,yy(j),z+.167],[a+.296,yy(j+1),z+.167],.017,'paint');
      }
    }
    const u=c+5.336*s;
    box(ink,u,y+2.168,z+.147,.249,.524,.221);
    box('#45494c',u,y+2.166,z+.264,.222,.483,.017,'cloth');
    if(!low)for(let j=0;j<6;j++)box(ink,u,y+2.022+.061*j,z+.275,.199,.011,.009);
    for(let i=0;i<5;i++){
      box(wood,c+s*(5.614+i*.069),y+1.504,z+.066,.042,2.838,.072,'timber');
    }
  }
  box(steel,c,y+1.547,z+.125,1.342,1.531,.07,'steel');
  box(chalk,c,y+1.545,z+.168,1.28,1.464,.025,'whiteboard');
  box(ink,c,y+.799,z+.214,1.373,.048,.172);
  for(const [i,col] of [navy,ink,accent].entries())box(col,c-.492+.172*i,y+.833,z+.226,.14,.023,.023);
  box(ink,c,y+2.561,z+.116,.33,.149,.128);
  f.round('#5e6e78',c,y+2.549,z+.198,.053,.099,'gloss',{rx:R});
  for(const x of [c-4.69,c,c+4.69]){
    box('#454948',x,y+h-.072,front+.65,3.324,.075,.122);
    box('#fcf7e6',x,y+h-.114,front+.65,3.282,.017,.082,'lamp');
  }
  lectern(f,t);
}

function theatre(f,t,shared){
  const {l,r,n,wall,cloth,accent,wood}=t,{box,y,h,low}=f,m=(l+r)/2,w=r-l;
  const len=rear-front,v=(rear+front)/2;
  if(!shared)f.partition(l,v,.122,len,y,h,wall);
  f.partition(r,v,.122,len,y,h,wall);
  f.partition(m,rear,w,.116,y,h,wall);
  const width=1.49,gap=1.136;
  for(const s of sides){
    const entry=m+s*(w/2-gap);
    f.door(entry,front,PI,width,String(n),wall);
    f.partition(m+s*(w/2-(gap-width/2)*.5),front,gap-width/2,.123);
    f.sign('Exit',entry,y+2.404,front+.109,.597,.187,0,'#1b6953');
    const x=m+s*(w/2-.103);
    box('#f0eee9',x,y+1.589,v,.091,3.172,len-.08);
    box('#797b79',x-s*.06,y+1.849,v,.05,1.841,len-1.123,'cloth');
    hexWall(f,x-s*.09,v,-s,len-1.23,1.865,'#363d41');
    for(let j=0;j<3;j++){
      const z=v+(j-1)*1.26;
      box('#595c61',x-.13*s,y+1.809,z,.072,1.194,1.261,'steel');
      box(chalk,x-.174*s,y+1.809,z,.024,1.145,1.215,'whiteboard');
      box(steel,x-.195*s,y+1.213,z,.106,.03,1.238,'steel');
    }
  }
  f.partition(m,front,w-2*gap-width,.123);
  rake(f,t);
  for(let i=0;i<5;i++)for(const s of [-1,0,1])bank(f,t,i,s);
  teachingWall(f,t);
  // Pleated acoustic curtain. Slim suspended white hexagons hang at
  // alternating heights in front of the exposed black ceiling services.
  const count=Math.ceil(w/(low?.245:.127)),top=y+h;
  box('#182522',m,y+1.704,rear-.087,w-.16,2.898,.061,'cloth');
  for(let i=1;i<count;i++){
    const x=l+i*w/count;
    box(i%2?wall:'#375348',x,y+1.775,rear-.178,w/count*1.18,2.733,.041,'cloth',{ry:i%2?.548:-.548});
  }
  box('#171a1c',m,top-.04,v+.667,w-.496,.071,len-1.568);
  box('#ecece6',m,top-.086,front+.746,w-.258,.153,1.41);
  for(let i=0;i<7;i++){
    const x=m+(i-3)*2.467;
    f.round('#fff9e7',x,top-.168,front+.696,.084,.018,'lamp');
  }
  if(!low)for(let i=0;i<11;i++){
    box('#333539',m,top-.122,rear-.359-i*.527,w-.678,.109,i%3===0?.222:.078,'steel');
  }
  for(let row=0;row<3;row++){
    const z=-13.61+row*1.973;
    for(let k=0;k<9;k++){
      const x=m+(k-4)*1.81+.242*(row%2);
      rosette(f,x,top-.272-.028*((row+k)%3),z,.713,(row+k)%2===1);
    }
  }
  // The entrance band picks up the colour of the auditorium.
  box(wall,m,y+1.561,front-.085,w-3.939,3.104,.043,'cloth');
  for(const s of sides){
    const x=m+s*(w/2-2.617);
    f.sign(String(n),x,y+1.764,front-.137,.871,.424,PI,wall);
    box(accent,x,y+1.507,front-.129,.852,.036,.025);
  }
  f.sign('Lecture Theatre   '+n,m,y+1.653,front-.131,2.201,.252,PI,wall);
}

const north=-5.88,south=-18.68;
const classrooms=[
  [309,76.45,86.8,north,'#3a706f'],
  [311,57.95,68.25,north,'#875164'],
  [312,47.65,57.95,north,'#35587b'],
  [319,43,53.3,south,'#42577a'],
  [320,53.3,63.6,south,'#48595d'],
];

// A screen of full-height glazing beside the door allows borrowed daylight
// into the circulation aisles. The solid end carries a room sign at eye level.
function room(f,l,r,z,entry,width,title,glazing,label,carpet,colour=navy){
  const d=z===north?1:-1,a=d>0?PI:0,edge=d>0?-2.1:-22.45;
  const start=entry-width/2,end=entry+width/2;
  const {y,box}=f;
  f.partition((l+start)/2,z,start-l,.114);
  f.door(entry,z,a,width,String(title),colour);
  if(glazing)f.glaze(end+glazing/2,z,a,glazing);
  const stop=end+glazing;
  f.partition((stop+r)/2,z,r-stop,.114);
  if(start-l>.4){
    box(colour,start-.219,y+1.514,z-d*.069,.308,.4,.022);
    f.sign(String(title).split(' ')[0],start-.219,y+1.517,z-d*.093,.302,.142,a,colour);
  }
  const lo=Math.min(edge,z),hi=Math.max(edge,z);
  f.label(l,r,lo,hi,'Sherfield · '+label);
  if(carpet)f.floor(l+.057,r-.057,lo+.061,hi-.061,y+.002,carpet,'carpet',.008);
}

function partitions(f,xs,v1,v2){
  for(const x of xs)f.partition(x,(v1+v2)/2,.108,Math.abs(v2-v1));
}

// Incorporate a camera, USB hub and pen shelf into the low AV rail. The
// display faces +u across the short end of a seminar room.
function seminarDisplay(f,u,v,small,cloth){
  const {box,round,y}=f;
  const w=small?1.415:2.14,h=w*.5625;
  const b=y+(small?1.445:1.584),lip=b-h*.5;
  box(cloth,u+.082,y+1.446,v,.053,2.685,w+.602,'cloth');
  box(ink,u+.151,b,v,.098,h+.079,w+.08);
  box('#ffffff',u+.207,b,v,.019,h,w,'screen');
  box(ink,u+.154,b+h*.5+.074,v,.102,.073,.225);
  round('#526575',u+.216,b+h*.5+.071,v,.026,.031,'gloss',{rz:R});
  box('#2a3032',u+.17,lip-.115,v,.111,.09,w*.51);
  box('#52585b',u+.229,lip-.115,v,.014,.078,w*.495,'mesh');
  box('#b7f4c8',u+.24,lip-.113,v-w*.194,.011,.009,.023,'lamp');
  box(steel,u+.182,lip-.255,v,.167,.037,w-.145,'steel');
  if(!small){
    box('#353738',u+.152,y+.36,v,.076,.376,.195);
    box('#535b5e',u+.21,lip-.208,v-.572,.093,.076,.213);
    for(let i=0;i<4;i++)box(ink,u+.259,lip-.202,v-.646+i*.05,.01,.015,.032);
  }
}

function whiteboard(f,u,v,w){
  const {box,y}=f;
  box(steel,u,y+1.622,v,.048,1.344,w,'steel');
  box('#f3f4ef',u-.027,y+1.622,v,.014,1.292,w-.047,'whiteboard');
  box(steel,u-.037,y+.952,v,.146,.024,w-.096,'steel');
  if(!f.low)for(const [i,c] of [ink,'#ab4744',navy].entries())
    box(c,u-.074,y+.972,v+.088-i*.159,.019,.019,.136);
}

// In the Sherfield 311, 312, 319 and 320 panoramas the long desks all
// face the same end and stop short of the side aisle by the frosted glass.
function classroom(f,n,l,r,z){
  const {y,box,low}=f,d=z===north?1:-1;
  const v=z+d*2.261,mid=z+1.874*d,xm=(l+r)/2;
  const wall='#ad5e38';
  room(f,l,r,z,l+1.14,1.325,n,4.172,'Teaching Room '+n,null,wall);
  f.floor(l+.057,r-.057,Math.min(z,z+d*3.769)+.06,Math.max(z,z+d*3.769)-.06,y+.003,'#4d4e54','fleck',.009);
  box('#d3dcdb',l+3.89,y+.893,z+d*.019,4.125,1.706,.018,'frost');
  for(let j=0;j<7;j++)box(chalk,l+3.89,y+1.434+.044*j,z+d*.032,4.124,.017,.008);
  for(const s of sides){
    const x=s<0?l+.091:r-.091;
    box(wall,x,y+1.843,mid,.074,2.254,3.659,'cloth');
    box('#e1ded6',x-s*.052,y+.717,mid,.116,.138,3.65);
    hexWall(f,x-s*.041,mid,-s,3.61,1.819,'#855137');
  }
  const top=y+f.h;
  box('#17191b',xm,top-.043,mid,r-l-.123,.075,3.381);
  for(let j=0;j<4;j++)box('#353437',xm,top-.119,mid+(j-1.5)*.66,r-l-.189,.126,.101,'steel');
  for(let j=0;j<6;j++){
    const x=l+.886+j*1.671;
    rosette(f,x,top-.238,mid+(j%2?1:-1)*.657,.571,false);
    for(const s of sides){
      box(ink,x,top-.217,mid+s*1.429,1.615,.094,.152);
      box('#fff9ed',x,top-.27,mid+s*1.429,1.552,.032,.074,'lamp');
    }
  }
  // Large monitor on the rust acoustic end panel, almost flush to it.
  box(ink,l+.194,y+1.647,mid,.137,1.188,2.062);
  box('#ffffff',l+.266,y+1.647,mid,.011,1.113,1.986,n===319||n===320?'gloss':'tower');
  if(n===319||n===320)box('#20252b',l+.281,y+1.647,mid,.012,1.113,1.986,'gloss');
  box(ink,l+.226,y+.932,mid,.156,.105,.783,'mesh');
  const px=l+1.347,pz=z+d*3.103;
  const p=f.span(px,pz,R);
  p('#dee1df',0,y+.495,0,.974,.969,.584);
  p(ink,0,y+.991,0,1.093,.063,.677);
  p(steel,0,y+1.124,.043,.049,.233,.036,'steel');
  p(ink,-.131,y+1.312,.096,.521,.334,.043);
  p(chalk,-.131,y+1.312,.07,.497,.313,.016,'tower');
  p(ink,-.131,y+1.041,-.164,.413,.023,.133);
  p(steel,.318,y+1.063,-.077,.199,.079,.143,'steel');
  p(ink,.318,y+1.107,-.077,.171,.018,.131);
  f.block(px,pz,.677,1.091,y-.1,y+1.378);
  for(let i=0;i<6;i++){
    const x=l+2.873+i*1.298;
    box('#f4f4f0',x,y+.728,v,.664,.042,2.568,'gloss');
    box('#d2d1c9',x,y+.701,v,.667,.013,2.574);
    box('#5c6262',x,y+.641,v,.112,.093,2.331);
    for(const s of sides){
      const leg=v+s*1.094;
      box(steel,x,y+.392,leg,.063,.626,.087,'steel');
      box(steel,x,y+.077,leg,.589,.048,.06,'steel');
      if(!low)for(const q of sides)box(ink,x+q*.261,y+.029,leg,.053,.059,.064);
    }
    for(let j=-2;j<=2;j++){
      const swatch=['#465161','#343c3b','#6c703b','#2c4263','#9e5b3b'][(i+n+j)%5];
      f.chair(x+.556,v+j*.502,R,swatch,'sled');
    }
    box('#cecac5',x,y+.754,v,.059,.01,.159,'steel');
    f.shade(x+.24,y+.006,v,1.285,2.55,.434);
  }
  f.block(l+6.374,v,7.728,2.565,y-.152,y+.947);
  box(chalk,xm,y+.724,z+d*3.619,r-l-.178,.117,.15);
  if(!low)for(let j=0;j<5;j++)
    box(ink,l+1.229+j*1.924,y+.717,z+d*3.536,.193,.058,.021);
}

function computerRoom(f){
  room(f,23.6,42.6,north,33.1,1.637,'313   Computer suite',2.076,
    '313 · Computer suite','#4d565c');
  // The north worktop returns over the deep stone sill.
  const row=-2.619,sillTop=.814;
  for(const [i,u] of [28.459,37.741].entries())for(const s of sides){
    const z=s>0?row:-5.409;
    f.desk(u,z,s>0?PI:0,7,{
      pc:true,pitch:1.062,height:s>0?sillTop:.745,carrel:s<0,
      screen:'#486077',ink:'#344656',seed:14*i+s,
    });
  }
  seminarDisplay(f,23.707,-3.938,true,'#49647c');
  whiteboard(f,42.519,-3.965,2.467);
  for(const x of [32.196,34.004]){
    f.box(ash,x,f.y+1.112,row,.041,2.224,.804,'timber');
    f.block(x,row,.045,.804,f.y-.1,f.y+2.224);
  }
  f.desk(33.1,row,PI,1,{pc:true,pitch:1.768,height:sillTop,light:true,wood:true,seed:313});
}

function studyRooms(f){
  for(let i=0;i<6;i++){
    const l=86.8+4.25*i,r=l+4.25,n=308-i,x=l+2.664,v=-4.009;
    const colour=['#44697c','#547368','#805366'][i%3];
    room(f,l,r,north,l+.999,1.185,n,1.926,'Study Room '+n,'#636970',colour);
    seminarDisplay(f,l,-3.914,true,colour);
    f.table(x,v,0,.943,1.829,i%2===0?'#e1cda6':'#edeeeb');
    for(const s of sides)for(let j=-1;j<=1;j++)
      f.chair(x+.671*s,v+j*.593,s*R,colour,'sled');
    f.block(x,v,1.817,1.873,f.y-.14,f.y+.939);
    f.box(ink,x,f.y+.749,v,.098,.013,.245);
    f.box(steel,x,f.y+.757,v,.078,.005,.196,'steel');
    whiteboard(f,r-.094,-3.982,1.843);
  }
}

const red='#a63444',berry='#783345',teal='#416c71';

function roundTable(f,x,v,tall,book){
  const {round,box,y}=f,r=tall?.456:.372,b=tall?.737:.516;
  round('#b0b1ad',x,y+.022,v,r*.616,.041,'steel');
  round(steel,x,y+b/2,v,.043,b-.066,'steel');
  round(ink,x,y+b-.062,v,.169,.044);
  round('#c3b39e',x,y+b-.035,v,r,.029,'timber');
  round('#f5f3ef',x,y+b-.013,v,r+.001,.026,'gloss');
  f.shade(x,y+.008,v,r*2.14,r*2.14,.496);
  f.block(x,v,2*r,2*r,y-.157,y+b);
  if(book&&!f.low){
    box(teal,x+.072,y+b+.013,v,.201,.026,.276,'cloth',{ry:-.22});
    box('#e6dacb',x+.072,y+b+.015,v,.196,.011,.277,'paint',{ry:-.22});
    round('#bfc3c1',x-.175,y+b+.047,v+.052,.042,.094,'gloss');
    round('#6c4732',x-.175,y+b+.096,v+.052,.037,.006,'paint');
    box('#c6c8ca',x-.225,y+b+.049,v+.052,.028,.049,.014);
  }
}

// A cluster of open felt hexagons above each window group. Keep the centre
// clear so the ceiling lighting still reaches the shared white tables.
function canopy(f,x,v,id){
  const {box,y,h,low}=f;
  for(let i=0;i<(low?3:7);i++){
    const a=i*PI/3,r=i===0?0:.812;
    const u=x+r*Math.sin(a),p=v+r*Math.cos(a);
    const t=(i+id)%4,col=t===0?red:t===1?'#abb1b4':'#e7e7e2';
    const drop=.118+.064*(t%3);
    for(let j=0;j<6;j++){
      const angle=j*PI/3;
      box(col,u+.381*Math.sin(angle),y+h-.068-drop/2,p+.381*Math.cos(angle),
        .457,drop,.038,'cloth',{ry:angle});
    }
    if(!low)for(const s of sides)
      box(steel,u,y+h-.035,p+.38*s,.013,.077,.013,'steel');
  }
}

function planters(f,u,v,w){
  const {box,y,low}=f;
  box('#655748',u,y+.087,v,w-.053,.163,.429);
  box('#d6b17c',u,y+.351,v,w,.476,.507,'timber');
  box('#473f33',u,y+.592,v,w-.063,.021,.448);
  const n=Math.ceil(w*(low?4:7));
  for(let i=0;i<n;i++){
    const x=u+(i+.5-n*.5)*(w-.112)/n,b=.331+.096*Math.sin(i*4.31);
    for(const s of sides){
      const c=['#58794f','#6d8954','#3c6246'][(i+1+s)%3];
      box(c,x,y+.558+b/2,v+s*.111,.066,b,.053,'paint',{rx:.371*s,rz:.52*Math.cos(i*3)});
    }
  }
  f.shade(u,y+.008,v,w+.327,.944,.499);
  f.block(u,v,w,.511,y-.137,y+.783);
}

function loungeGroup(f,x,id){
  const cloth=id%3===0?berry:red;
  f.sofa(x,-21.719,0,4,cloth,true);
  for(const s of sides){
    roundTable(f,x+s*.636,-20.906,true,s>0&&id%2===1);
    const u=x+s*.692,v=-20.13;
    f.chair(u,v,s*.134,id%2===0?teal:'#6a7075','sled');
    f.block(u,v,.536,.527,f.y-.14,f.y+.957,s*.134);
  }
  canopy(f,x,-20.663,id);
}

// Short end display case, tea station and open pigeonholes.
function pantry(f,u,v){
  const {box,y,round,low}=f;
  box(ink,u,y+.069,v,2.87,.138,.544);
  box(ash,u,y+.476,v,2.953,.751,.576,'timber');
  box('#f3f0e7',u,y+.897,v,3.046,.102,.672,'stone');
  for(let i=0;i<5;i++){
    const x=u+(i-2)*.579;
    box(i%2?'#bd9564':'#c79f71',x,y+.479,v+.298,.569,.734,.032,'timber');
    box(steel,x,y+.771,v+.332,.165,.018,.062,'steel');
  }
  box('#536169',u,y+1.29,v-.275,2.95,.684,.066,'gloss');
  box(ash,u,y+1.624,v-.167,2.945,.047,.31,'timber');
  box('#f8f1d5',u,y+1.593,v-.061,2.829,.017,.021,'lamp');
  box('#646666',u-.546,y+.95,v+.018,.588,.011,.379,'steel');
  box('#384241',u-.546,y+.956,v+.018,.503,.007,.316);
  f.beam(steel,[u-.546,y+.938,v-.195],[u-.546,y+1.256,v-.195],.019);
  f.beam(steel,[u-.546,y+1.255,v-.195],[u-.546,y+1.255,v+.013],.019);
  box('#303436',u+.849,y+1.186,v,.463,.476,.384);
  box('#1f2427',u+.849,y+1.106,v+.196,.325,.284,.015);
  box(steel,u+.849,y+1.33,v+.211,.433,.144,.081,'steel');
  box('#7a9fab',u+.849,y+1.348,v+.255,.136,.074,.009,'lamp');
  if(!low)for(let i=0;i<6;i++)
    round(i%3===0?teal:chalk,u-.955+i*.256,y+1.707,v-.127,.057,.122,'gloss');
  f.block(u,v,3.043,.67,y-.131,y+1.66);
  f.shade(u,y+.009,v,3.249,.884);
}

function mba(f){
  const {box,y}=f;
  room(f,23.6,43,south,33.2,1.749,'318   MBA Lounge',5.807,'MBA Lounge',null,berry);
  // Long-grain flooring and a timber end wall set the lounge apart.
  f.floor(23.793,42.902,-22.348,-18.746,y+.002,'#d2b181','oak',.008);
  box('#765642',23.786,y+1.566,-20.562,.157,3.118,3.655,'timber');
  for(let i=0;i<23;i++)box(ash,23.874,y+1.566,-22.284+i*.152,.044,3.074,.097,'timber');
  f.sign('MBA Lounge',23.925,y+1.671,-20.526,1.634,.294,R,berry);
  loungeGroup(f,26,1);
  loungeGroup(f,29.865,2);
  planters(f,31.91,-21.973,1.161);
  loungeGroup(f,36.991,3);
  pantry(f,40.906,-21.896);
  f.sofa(33.922,-21.746,0,2,'#696357');
  roundTable(f,33.922,-20.873,false,false);
}

function southWindows(f){
  // Wide openings between the groups preserve the long view to both
  // entrances and the shorter routes between adjacent lecture theatres.
  for(const [i,x] of [75.69,79.72,84.19,88.16,92.65,96.61,101.1,105.19].entries()){
    loungeGroup(f,x,i);
    if(i%2===0)planters(f,x+1.983,-21.953,.946);
  }
  for(const x of [81.8,98.95]){
    f.floor(x-8.43,x+8.43,-22.29,-18.815,f.y+.002,'#635b5a','carpet',.008);
    f.label(x-8.43,x+8.43,-22.31,-18.77,'Sherfield · Breakout space');
  }
  f.desk(68.154,-21.832,0,5,{ink:teal,pitch:1.088,wood:true,height:1.036});
  f.chair(64.503,-19.968,-2.12,berry,'lounge');
  f.block(64.503,-19.968,.691,.683,f.y-.14,f.y+.963,-2.12);
  roundTable(f,65.233,-19.539,false,true);
  f.label(63.84,70.99,-22.33,-19.18,'Sherfield · Study bar');
  room(f,111.16,124.36,south,117.805,1.688,'325',3.224,'Room 325','#535e66');
  for(const x of [114.067,121.474]){
    f.desk(x,-21.846,0,4,{ink:teal,pitch:1.176,carrel:true,screen:'#627986',light:true});
  }
  f.box('#bfc5c3',114.067,f.y+1.538,-18.768,3.441,1.17,.037,'steel');
  f.box('#e7eeeb',114.067,f.y+1.538,-18.794,3.388,1.118,.019,'whiteboard');
  seminarDisplay(f,111.16,-20.589,true,teal);
  whiteboard(f,124.269,-20.589,2.286);
  planters(f,125.426,-21.954,1.477);
  planters(f,130.257,-21.954,1.473);
}

function printing(f){
  room(f,42.6,47.65,north,44.032,1.543,'Print',1.201,'Printing','#646767');
  const {box,round,y}=f;
  for(const x of [45.408,46.647]){
    const z=-2.937;
    box('#363940',x,y+.056,z,.674,.102,.65);
    box('#dadbd6',x,y+.457,z,.747,.741,.692);
    for(let i=0;i<3;i++){
      box('#bdbfbd',x,y+.228+.182*i,z-.353,.713,.172,.035);
      box('#484b4c',x,y+.263+.182*i,z-.377,.326,.035,.028);
    }
    box('#424651',x,y+.827,z,.759,.205,.681);
    box(chalk,x,y+.817,z-.326,.366,.031,.231);
    box('#e6e5e1',x,y+.995,z,.781,.142,.728);
    box('#555c66',x,y+1.088,z,.727,.052,.593);
    box('#d7d9d4',x+.121,y+1.159,z,.509,.107,.55);
    box(ink,x-.156,y+1.077,z-.395,.306,.177,.064,'paint',{rx:.395});
    box('#8bb0b7',x-.156,y+1.09,z-.428,.267,.132,.012,'lamp',{rx:.395});
    round('#51a672',x+.303,y+.998,z-.376,.01,.019,'lamp',{rx:R});
    f.block(x,z-.045,.792,.846,y-.172,y+1.222);
    f.shade(x,y+.008,z,1.142,1.143,.55);
  }
  f.table(43.784,-2.891,0,1.846,.708,ash);
  box(chalk,43.393,y+.76,-2.886,.309,.038,.229);
  box('#cecece',43.419,y+.787,-2.888,.323,.017,.236,'paint',{ry:-.124});
}

function northWindows(f){
  // Preserve the short recess facing the middle cross passage.
  f.desk(71.986,-2.682,PI,5,{ink:teal,pitch:1.127,height:1.024,wood:true});
  planters(f,75.499,-2.78,1.036);
  f.label(68.31,76.386,-5.722,-2.21,'Sherfield · Window study bar');
  room(f,112.3,117.638,north,113.582,1.345,'302',2.283,'Room 302','#6e7076');
  f.desk(115.594,-2.712,PI,3,{ink:navy,pitch:1.062,light:true,wood:true});
  whiteboard(f,117.539,-4.461,1.705);
  room(f,117.638,124.65,north,119.044,1.531,'301',3.179,'Room 301','#62676a');
  seminarDisplay(f,117.638,-3.98,true,navy);
  f.table(121.827,-3.895,0,3.476,.965);
  for(const d of sides)for(let i=0;i<5;i++)
    f.chair(121.827+(i-2)*.684,-3.895+d*.669,d>0?0:PI,teal,'sled');
  f.block(121.827,-3.895,3.49,1.845,f.y-.187,f.y+.921);
  whiteboard(f,124.554,-4.019,2.331);
  room(f,124.65,131.4,north,127.978,1.621,'300',1.815,'Room 300','#767673');
  for(const s of sides){
    const x=127.978+s*2.025;
    f.sofa(x,-2.785,PI,3,s>0?teal:berry);
    roundTable(f,x,-3.658,false,s>0);
    f.chair(x-s*.12,-4.46,PI+s*.163,'#646973','lounge');
    f.block(x-s*.12,-4.46,.685,.663,f.y-.14,f.y+.916,PI+s*.163);
  }
  planters(f,127.978,-2.731,1.053);
}

// Plant, service and WC banks stay outside all teaching rooms and lift
// approaches. The closed leaves in the public corridors are the boundary.
function service(f,l,r,title){
  const {box,y}=f,m=(l+r)/2,w=r-l;
  for(const s of sides){
    const v=s>0?rear:front,side=(w-1.27)*.5,a=s>0?0:PI;
    f.door(m,v,a,1.27,s>0?title:'WC','#915b45',false);
    for(const d of sides){
      const x=m+d*(side*.5+.635);
      f.partition(x,v,side,.119);
      box('#c39769',x,y+1.493,v+.074*s,side-.06,2.711,.029,'timber');
      for(let i=1;i<4;i++)box('#9b704e',x+(i-2)*side*.25,y+1.493,v+.091*s,.009,2.707,.013);
    }
    f.sign(s>0?title:'WC',m+.99,y+1.632,v+.122*s,.478,.194,a);
  }
}

// Informal group booths adjoining the theatre cores. Both ends are glazed,
// with a level, open route from either spine.
function breakout(f,l,r,group,wide){
  const {y}=f,m=(l+r)/2,width=1.596;
  const enter=m-(wide?.319:.435);
  f.floor(l+.056,r-.056,front+.059,rear-.059,y+.002,'#505a60','carpet',.008);
  f.label(l,r,front,rear,'Sherfield · '+group);
  for(const s of sides){
    const z=s>0?rear:front,a=s>0?0:PI;
    const start=enter-width/2,end=enter+width/2;
    f.glaze((l+start)/2,z,a,start-l);
    f.glaze((end+r)/2,z,a,r-end);
    f.door(enter,z,a,width,group);
  }
  for(const [i,v] of [-14.214,-10.387].entries()){
    const col=i===0?berry:teal;
    f.pod(r-1.408,v,PI,{ink:col,screen:i===0?'#955860':'#637e87',seed:r+v});
    if(wide){
      f.sofa(l+.842,v,R,3,i===0?teal:berry,true);
      roundTable(f,l+1.821,v,false,i===0);
    }
  }
  if(wide){
    planters(f,l+.85,-12.305,1.167);
    f.sign('Breakout',l+.095,y+1.912,-12.274,1.482,.233,R,teal);
  }else{
    f.desk(l+.557,-12.296,R,5,{ink:'#506c74',pitch:1.182,carrel:true,wood:true});
    f.sign('Study',l+.097,y+1.911,-12.328,1.019,.235,R,teal);
  }
}

function corridor(f,x,z,towardsWest,towardsEast){
  const {y,h,box}=f,b=y+h-.525;
  for(const s of sides){
    box(steel,x,y+h-.171,z+s*.797,.024,.342,.024,'steel');
    f.sign(s>0?towardsEast:towardsWest,x+s*.019,b,z,1.936,.32,s*R,navy);
  }
  box('#74bbb5',x,b-.17,z,.072,.028,1.933);
}

export function sherfieldTeaching(f){
  partitions(f,[42.6,47.65,57.95,68.25,76.45,86.8,91.05,95.3,99.55,103.8,108.05,112.3,117.638,124.65],north,-2.1);
  partitions(f,[43,53.3,63.6,111.16,124.36],-22.45,south);
  partitions(f,[56.167,65.602,70.45,110.65,116.684,121.158],front,rear);
  for(const [i,t] of theatres.entries())theatre(f,t,i===2);
  for(const args of classrooms)classroom(f,...args);
  computerRoom(f);
  printing(f);
  studyRooms(f);
  northWindows(f);
  mba(f);
  southWindows(f);
  service(f,23.6,27.3,'Services');
  service(f,65.602,70.45,'WC');
  service(f,116.684,121.158,'WC');
  breakout(f,56.167,65.602,'322W1',true);
  breakout(f,110.65,116.684,'324W1',false);
  corridor(f,43.64,-7.129,'300 – 312','313   •   Computers');
  corridor(f,69.33,-7.129,'300 – 309','311 – 313');
  corridor(f,111.536,-7.129,'300 – 302   •   Lifts','303 – 313');
  corridor(f,44.158,-17.434,'319 – 320   •   323 – 325','318   •   322');
  corridor(f,69.848,-17.434,'323 – 325   •   S303','318 – 320   •   322');
  corridor(f,109.964,-17.434,'325   •   S303','322 – 324');
}

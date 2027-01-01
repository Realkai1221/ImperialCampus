// South reading rooms in the Abdus Salam Library. The long office edge
// changes sides at Level 3. North is +u, the Queen's Lawn windows face +v.
const R=Math.PI/2,P=Math.PI,WHITE='#f3f2ee',STEEL='#b5bbbc',INK='#283338';
const NAVY='#164674',COBALT='#3157a0',TEAL='#287571',OAK='#cfac80';

// Partitions are dimensioned between the faces of the enclosing walls.
// A glazed room front may have a return of solid wall beside the door.
function front(f,x,z,a,span,entry,width,title,glass=true,open=true) {
  const across=Math.abs(a)===R;
  const at=t=>across?[x,z+t]:[x+t,z];
  function side(t0,t1) {
    const w=t1-t0;
    if(w<.01)return;
    const c=at((t0+t1)/2);
    if(glass&&w>.31)f.glaze(...c,a,w);
    else f.partition(...c,across?.117:w,across?w:.117);
  }
  side(-span/2,entry-width/2);
  side(entry+width/2,span/2);
  f.door(...at(entry),a,width,title,glass?NAVY:'#ae8660',open);
}

function post(f,u,v){
  const {y,h}=f;
  f.box('#eeeee8',u,y+h/2,v,.369,h,.369);
  f.box('#737778',u,y+.068,v,.389,.136,.389,'steel');
  f.block(u,v,.39,.39,y-.1,y+h);
  f.shade(u,y+.007,v,.875,.875,.32);
}

// Steel cantilever shelving. One strip of spines per shelf face, with
// staggered gaps at some ends for book stops and books waiting to go in.
function stack(f,u,v,length,code,topic,band,rows=6) {
  const {box,y,low}=f,n=Math.round(length/.936),pitch=length/n;
  const h=.139+rows*.309,edge=length/2;
  f.block(u,v,length+.07,.693,y-.1,y+h);
  f.shade(u,y+.007,v,length+.68,1.216,.53);
  box('#686f73',u,y+.05,v,length,.1,.581,'steel');
  box('#a3aaad',u,y+h*.5,v,length,h,.047,'steel');
  for(let j=0;j<rows;j++) {
    const bottom=.108+.309*j;
    box('#d7dad6',u,y+bottom-.011,v,length,.022,.648,'steel');
    for(const side of [-1,1]){
      const k=Math.round(-v*10)+j*3+side;
      const gap=k%5===0?.388:0,end=k%2===0?1:-1;
      const z=v+side*.163;
      box('#ffffff',u-end*gap/2,y+bottom+.135,z,length-.015-gap,.27,.27,'books');
      if(!gap||low)continue;
      const t=u+end*(edge-gap);
      box('#939b9c',t,y+bottom+.098,z,.019,.196,.269,'steel');
      box('#acb0a8',t+end*.059,y+bottom+.006,z,.132,.012,.269,'steel');
      if(k%3===1){
        box(NAVY,t+end*.246,y+bottom+.024,z,.216,.048,.243);
        box('#efe3c9',t+end*.246,y+bottom+.024,z+side*.116,.207,.038,.019);
      }
    }
  }
  box('#dbddd8',u,y+h-.024,v,length+.041,.048,.681,'steel');
  for(let i=1;i<n;i++)
    box('#adb4b2',u-edge+pitch*i,y+h*.5,v,.026,h-.057,.66,'steel');
  for(const side of [-1,1]) {
    const t=u+side*(edge+.024),a=side*R;
    box('#d2d3cc',t,y+h*.5,v,.048,h,.684);
    box(band,t+side*.029,y+h-.092,v,.016,.125,.68);
    f.sign(code,t+side*.047,y+h-.348,v,.561,.159,a,NAVY);
    if(low)continue;
    f.sign(topic,t+side*.047,y+h-.481,v,.561,.099,a,WHITE,INK);
    box('#828889',t+side*.026,y+.052,v,.014,.104,.685,'steel');
    for(const s of [-1,1])box('#969c9c',t,y+h*.5,v+s*.333,.062,h,.023,'steel');
  }
}

function bookTrolley(f,u,v) {
  const {box,round,block,shade,y,low}=f;
  block(u,v,1.116,.616,y-.02,y+1.054);
  shade(u,y+.007,v,1.467,.902,.53);
  for(const end of [-1,1]){
    const x=u+end*.515;
    for(const side of [-1,1]){
      const z=v+side*.248;
      box('#878e91',x,y+.151,z,.043,.147,.042,'steel');
      round(INK,x,y+.066,z,.066,.069,'paint',{rx:R});
      if(!low)round(STEEL,x,y+.066,z,.034,.076,'steel',{rx:R});
      round(NAVY,x,y+.63,z,.022,.837,'steel');
    }
    round(NAVY,x,y+1.048,v,.022,.537,'steel',{rx:R});
  }
  for(let j=0;j<2;j++){
    const b=y+.209+j*.343;
    box('#8b979d',u,b-.022,v,1.093,.044,.609,'steel');
    box(STEEL,u,b+.146,v,1.049,.292,.029,'steel');
    for(const side of [-1,1]){
      const length=.587+.223*j+side*.117;
      box(WHITE,u+side*(.465-length/2),b+.135,v+side*.152,length,.27,.27,'books');
    }
  }
  box('#acb3b4',u,y+.879,v,1.092,.041,.603,'steel');
  for(const [i,col] of [TEAL,'#773c35',NAVY].entries()){
    const x=u+.127+.017*i;
    box(col,x,y+.919+.038*i,v,.193,.038,.257,'paint',{ry:.083*i});
    if(!low)box('#f6edd4',x+.006,y+.919+.038*i,v,.191,.029,.249,'paint',{ry:.083*i});
  }
}

function bookRanges(f) {
  const second=f.level===2;
  if(second) {
    f.label(-18.49,-11.972,-38.615,-32.249,'Level 2 · Books 0 – 514');
    for(const [v,id,name] of [[-37.92,'0 – 49','General works'],[-35.41,'50 – 511','Mathematics'],
      [-32.91,'512 – 514','Algebra & geometry']])stack(f,-15.307,v,5.785,id,name,COBALT);
    for(const [v,id,name] of [[-15.43,'515 – 516','Geometry'],[-13.05,'517 – 518','Analysis'],
      [-10.67,'519','Probability'],[-8.29,'52 – 529','Astronomy']])stack(f,-17.989,v,6.143,id,name,'#bd8737');
    bookTrolley(f,-9.127,-15.911);
  } else {
    for(const [v,id,name] of [[-39.12,'530','Physics'],[-36.81,'531 – 532','Mechanics'],
      [-34.50,'533 – 534','Fluids & sound'],[-32.19,'535','Optics']])stack(f,-14.883,v,5.516,id,name,TEAL);
    // The short ranges allow a view over the books to the stair glazing.
    stack(f,-22.356,-22.721,3.876,'536 – 537','Heat & electricity',TEAL,4);
    stack(f,-22.356,-20.262,3.876,'538 – 539','Atomic physics',TEAL,4);
    bookTrolley(f,-14.884,-39.836);
  }
}

// Individually adjustable surfaces, with telescoping silver T frames,
// controls under the front edge and grey sled chairs. The two runs of ten
// and the window desks give 27 priority places across the silent floors.
function adjustable(f,u,v,n,double=false) {
  const {y,box,low}=f,width=n*1.13;
  f.block(u+(double?0:.23),v,double?2.56:1.26,width,y-.07,y+1.11);
  f.shade(u+(double?0:.23),y+.007,v,double?2.794:1.443,width+.184,.41);
  for(const side of double?[-1,1]:[1])for(let i=0;i<n;i++){
    const x=u+(double?side*.403:0),z=v+1.13*(i+.5-n/2),h=.747+.022*((i+side+2*f.level)%3);
    box('#eee8dd',x,y+h-.016,z,.788,.032,1.114,'gloss');
    box('#8d969c',x,y+h-.074,z,.089,.084,.951,'steel');
    for(const sign of [-1,1]) {
      const t=z+sign*.473;
      box(STEEL,x,y+.023,t,.674,.045,.058,'steel');
      box('#858f97',x,y+.251,t,.072,.433,.067,'steel');
      box('#c2c6c8',x,y+(h+.394)/2,t,.054,h-.453,.051,'steel');
    }
    f.chair(x+side*.561,z,side*R+.067*Math.sin(z),'#8f9aa2','sled');
    box(TEAL,x+side*.341,y+h+.003,z-.427*side,.052,.005,.143);
    if(!low){
      box(INK,x+.328*side,y+h-.054,z+.365*side,.141,.046,.154);
      box('#90abad',x+.401*side,y+h-.052,z+.359*side,.012,.021,.094,'gloss');
      box('#70797c',x-.303*side,y+h+.004,z-.321,.087,.008,.169,'steel');
    }
  }
}

// Rows parallel with the south windows. Separate the runs at the cross
// aisles, including the one passing the west face of the service shaft.
function readingTables(f) {
  const second=f.level===2;
  const colour=second?COBALT:'#315c94';
  const runs=second?[[-31.968,9,8],[-20.327,9,8],[-9.944,7,6]]:
                    [[-35.02,9,8],[-24.287,8,7]];
  for(const [i,[v,n,m]] of runs.entries()) {
    f.desk(-37.68,v,R,n,{pitch:1.095,carrel:true,ink:'#808a94',screen:colour,seed:20+i});
    f.desk(-34.017,v,R,m,{double:true,carrel:true,pitch:1.123,light:true,screen:colour,ink:'#808594',seed:31+i});
  }
  for(const [i,u] of [-29.16,-22.294].entries()) {
    for(const [j,v] of [-35.012,-28.462].entries()) {
      if(j===0&&i===0)adjustable(f,u,v,5,true);
      else f.desk(u,v,R,j===0?5:4,{double:true,carrel:true,light:true,screen:colour,
        pitch:1.125,ink:'#727e89',seed:42+6*i+j});
    }
  }
  for(const u of [-18.14,-24.72,-31.24])post(f,u,-31.66);
  post(f,-24.72,-38.23);
  // On 2 the last column falls in the corner of the seminar room.
  if(!second)post(f,-31.24,-38.23);
  // Signs face readers leaving the main stairs and the rear entrance.
  f.sign('Silent study',-18.14,f.y+1.654,-31.454,.336,.196,0,NAVY);
  f.sign('Priority desks',-31.24,f.y+1.572,-31.867,.338,.149,P,TEAL);
  f.sign('Lifts   ↑',-24.929,f.y+1.881,-31.66,.334,.166,-R);
  // Suspended above the first cross-aisle, readable from the landing.
  const u=-19.967,v=-27.721,b=f.y+2.548;
  for(const side of [-1,1]) {
    const z=v+side*.828;
    f.round(STEEL,u,(b+.13+f.y+f.h)/2,z,.011,f.h-2.678);
    f.round(INK,u,f.y+f.h-.016,z,.058,.03);
  }
  f.sign(second?'2    Silent study     0 – 529':'3    Silent study     530 – 539',u+.017,b,v,2.302,.287,R,NAVY);
  f.sign('Lifts and stairs    ↑',u-.017,b,v,2.302,.287,-R,NAVY);
  f.label(-38.4,-31.56,second?-38.46:-41.325,second?-4.929:-17.392,'Level '+f.level+' · Silent study');
}

function notice(f,u,v,a,width) {
  const {box,y,low}=f,c=Math.cos(a),s=Math.sin(a);
  function card(col,t,b,d,w,h,depth,finish){
    box(col,u+t*c+d*s,y+b,v+d*c-t*s,w,h,depth,finish,{ry:a});
  }
  card(STEEL,0,1.537,.035,width,1.08,.067,'steel');
  card('#445c70',0,1.537,.072,width-.045,1.033,.023,'cloth');
  const n=Math.floor(width/.287);
  for(let i=0;i<n;i++)for(let j=0;j<2;j++) {
    const k=i+3*j,x=(i-(n-1)/2)*(width-.06)/n,b=1.307+.455*j;
    if(k%7===0)continue;
    const ink=[NAVY,TEAL,'#b1454d','#a97142'][k%4];
    card(k%3?WHITE:'#e5e0c0',x,b,.096,.233,.349,.021);
    card(ink,x,b+.119,.111,.212,.054,.011);
    card(k%2?ink:'#a6b9bf',x-.019,b+.014,.111,.148,.109,.012);
    if(low)continue;
    for(let line=0;line<3;line++)card('#737d86',x-.009,b-.073-line*.027,.113,.171-(line%2)*.039,.009,.008);
  }
}

// Stair-side print bay, orientated towards readers returning from the
// windows. The card pads and paper trays are separate from the scanner.
function printers(f) {
  const {y,box,block,shade,low}=f,u=-20.96,v=-20.513;
  f.label(-22.673,-20.337,-22.153,-18.856,'Level 2 · Printing');
  block(u,v,1.11,3.243,y-.02,y+1.523);
  shade(u,y+.007,v,1.79,3.749,.5);
  box('#56676c',u+.421,y+.787,v,.123,1.574,3.21,'cloth');
  box('#bdc5c3',u+.421,y+1.598,v,.14,.052,3.235,'steel');
  f.sign('Print   ·   Copy   ·   Scan',u+.334,y+1.456,v,1.698,.183,-R);
  for(const z of [v-.916,v+.021]) {
    box(INK,u,y+.074,z,.653,.148,.665);
    box('#e1dfd6',u,y+.446,z,.719,.654,.72);
    box('#404b52',u,y+.821,z,.732,.143,.72);
    box('#ebeae1',u,y+.966,z,.743,.161,.751);
    box('#4c5962',u,y+1.081,z,.649,.089,.629);
    box(WHITE,u,y+1.145,z-.095,.609,.072,.433);
    box(INK,u-.402,y+.995,z+.153,.176,.125,.293,'gloss');
    box('#517899',u-.488,y+.996,z+.153,.018,.082,.233,'gloss');
    if(!low)for(let j=0;j<3;j++) {
      box('#c7c9c6',u-.364,y+.251+.178*j,z,.023,.171,.685);
      box('#596266',u-.378,y+.286+.178*j,z,.016,.029,.202);
    }
  }
  box('#ced2d1',u,y+.427,v+.987,.572,.854,.648,'steel');
  box('#236792',u,y+.872,v+.987,.584,.06,.659);
  box('#273234',u,y+.907,v+.987,.066,.017,.432);
  f.sign('Paper',u-.309,y+.593,v+.987,.385,.105,-R);
}

// The two large study rooms are tucked beside the rear stair. The
// shorter return on 2 leaves the western staff corridor intact.
function seminar(f) {
  const {level,y,partition,desk,label,box}=f,second=level===2;
  const west=second?-46.86:-51.98,east=second?-38.51:-41.38;
  const middle=(west+east)/2;
  const title='Study Room '+level+'A';
  partition(-31.55,middle,.118,east-west);
  front(f,-34.975,east,0,6.85,2.248,1.392,title);
  if(second)partition(-34.975,west,6.85,.114);
  f.floor(-38.394,-31.61,west+.073,east-.07,y+.002,'#54606a','carpet',.008);
  label(-38.4,-31.54,west,east,title);
  // The AV wall backs on to the stair, leaving the south glazing clear.
  teachingWall(f,-31.616,middle);
  for(const side of [-1,1]) {
    desk(-35.362,middle+side*1.916,0,4,{pitch:.946,double:true,wood:true,ink:second?'#4f667f':'#2d7071',seed:12+side});
  }
  if(second){
    const u=-32.388,v=middle-3.45;
    f.block(u,v,.62,.835,y-.01,y+1.37);
    box('#65737c',u,y+.464,v,.476,.918,.68,'steel');
    box(WHITE,u,y+.951,v,.603,.06,.814);
    box(INK,u,y+1.123,v,.069,.32,.057);
    box(INK,u-.055,y+1.238,v,.053,.293,.529);
    box('#ffffff',u-.087,y+1.238,v,.017,.257,.481,'screen');
    box(INK,u-.176,y+.998,v,.125,.034,.387);
    box(INK,u-.185,y+.997,v+.279,.096,.032,.061);
    box('#384449',u-.243,y+.509,v,.017,.627,.552);
    box(STEEL,u-.257,y+.728,v-.179,.019,.136,.017,'steel');
  } else {
    f.sofa(-34.84,west+.567,0,2,'#336e72');
  }
}

function training(f) {
  const {y,desk}=f;
  const west=-15.51,south=-13.174,centre=-10.224;
  front(f,-8.837,west,P,8.674,2.677,1.41,'Training Room 3   ·   204',false);
  f.glaze(south,-10.237,-R,10.536);
  f.floor(south+.063,-4.519,west+.06,-4.946,y+.002,'#4d5562','carpet',.008);
  f.label(south,-4.5,west,-4.939,'Training Room 3 · 204');
  teachingWall(f,-4.518,centre,true);
  desk(-5.432,-6.184,P,1,{pitch:1.209,pc:true,ink:'#39434c',seed:137});
  for(const [i,u] of [-6.58,-8.886,-11.193].entries())
    for(const [j,v] of [-12.58,-7.814].entries())
      desk(u,v,-R,4,{pitch:.9,pc:true,ink:'#4c5662',seed:110+4*i+j});
  notice(f,-10.939,west-.066,P,2.028);
}

function smallerStudyRooms(f) {
  const {desk,partition,y,label,box}=f;
  const west=-44.94,east=-39.761,centre=(east+west)/2;
  partition(-18.802,west,12.032,.12);
  partition(-12.786,centre,.12,east-west);
  partition(-17.989,centre,.12,east-west);
  partition(-24.818,centre,.12,east-west);
  for(const [south,north,id,n] of [[-24.818,-17.989,'2B',5],[-17.989,-12.786,'2C',3]]) {
    const title='Study Room '+id,mid=(north+south)/2;
    front(f,mid,east,0,north-south,(north-south)/2-.761,1.291,title);
    label(south,north,west,east,title);
    f.floor(south+.063,north-.063,west+.061,east-.061,y+.002,'#63676a','carpet',.008);
    desk(mid-.068,centre,0,n,{double:true,pitch:.914,wood:true,ink:'#536d79',seed:60+n});
    box(STEEL,south+.095,y+1.556,centre,.064,1.301,2.109,'steel');
    box(WHITE,south+.138,y+1.556,centre,.031,1.238,2.047,'whiteboard');
    box(STEEL,south+.178,y+.941,centre,.113,.037,2.109,'steel');
    for(let j=0;j<3;j++)box([INK,TEAL,'#9a3344'][j],south+.192,y+.972,centre-.524+j*.139,.021,.018,.124);
  }
}

// Wall-mounted display and a pair of writing surfaces in the large
// bookable rooms. The projection in 204 faces the rows of teaching PCs.
function teachingWall(f,u,v,training=false) {
  const {y,box}=f;
  const width=training?2.775:2.092,b=width*9/16;
  box('#474e54',u-.042,y+1.624,v,.08,b+.114,width+.104);
  box('#172633',u-.106,y+1.624,v,.069,b+.051,width+.063);
  box('#ffffff',u-.145,y+1.624,v,.014,b,width,'screen');
  if(training){
    box(WHITE,u-.139,y+2.529,v,.173,.156,width+.217,'steel');
    box(STEEL,u-.146,y+.793,v,.081,.037,width+.133,'steel');
    const t=u-3.775;
    box(STEEL,t,y+f.h-.012,v,.203,.024,.217,'steel');
    f.round(INK,t,y+f.h-.115,v,.023,.225,'steel');
    box(WHITE,t,y+f.h-.284,v,.413,.157,.543);
    f.round(INK,t+.212,y+f.h-.292,v-.13,.063,.04,'paint',{rz:R});
    f.round('#deefec',t+.238,y+f.h-.292,v-.13,.047,.019,'lamp',{rz:R});
    if(!f.low)for(let j=-2;j<=2;j++)box('#61686d',t-.211,y+f.h-.281+.018*j,v,.017,.008,.246);
  }
  for(const side of [-1,1]){
    const d=v+side*(width/2+.228);
    box(INK,u-.149,y+2.087,d,.216,.476,.201);
    box('#172024',u-.263,y+2.087,d,.017,.434,.178,'cloth');
    const z=d+side*1.112;
    box(STEEL,u-.046,y+1.54,z,.083,1.271,1.683,'steel');
    box(WHITE,u-.092,y+1.54,z,.033,1.207,1.619,'whiteboard');
    box(STEEL,u-.137,y+.914,z,.133,.037,1.64,'steel');
    for(const [j,col] of [INK,'#30579d','#ac473c'].entries())
      box(col,u-.157,y+.945,z+.146*j-.143,.02,.02,.126);
    if(!training&&side===1&&!f.low)graph(f,u-.113,z);
  }
}

// A residual marker sketch on the right board, a parabola on 2 and
// the two envelopes of a damped oscillation on the physics floor.
function graph(f,u,v) {
  const {y,box}=f,physics=f.level===3;
  const origin=y+(physics?1.567:1.203);
  box(INK,u,origin,v,.005,.007,1.377);
  box(INK,u,y+1.548,v-(physics?.602:0),.005,.91,.007);
  const n=physics?40:20;
  const z=t=>v+1.204*(t-.5);
  const curve=t=>physics?.363*Math.exp(-2*t)*Math.cos(6*P*t):.743*(2*t-1)**2;
  for(let i=0;i<n;i++){
    const t=i/n,b=curve(t),h=curve((i+1)/n)-b;
    box('#254887',u-.001,origin+b+h/2,z(t+.5/n),.005,.009,
      Math.hypot(h,1.204/n)+.004,'paint',{rx:-Math.atan2(h,1.204/n)});
    if(physics&&i%2===0)for(const side of [-1,1]){
      const dy=side*.363*Math.exp(-2*t);
      box('#a83736',u,origin+dy,z(t),.006,.006,.024,'paint',{rx:Math.atan2(2*dy,1.204)});
    }
  }
}

// Small staff offices have view panels to the passage. Desks, shelving and
// folders continue behind the glazing even when their doors are closed.
function office(f,u0,u1,v0,v1,east) {
  const {y,box,low}=f,mid=(u0+u1)/2,back=east?v0:v1;
  const s=east?1:-1;
  front(f,mid,east?v1:v0,east?0:P,u1-u0,(u1-u0)/2-.851,1.006,'Staff',true,false);
  f.desk(mid,back+s*1.029,east?0:P,1,{pc:true,pitch:1.671,wood:true,seed:Math.floor(-mid*5)});
  const t=u0+.297,z=back+s*3.07;
  box('#b28d6b',t,y+.449,z,.445,.895,1.64,'timber');
  box('#dfc7a7',t,y+.919,z,.49,.048,1.681,'timber');
  box('#dad9d0',t+.216,y+.448,z,.037,.747,1.535);
  if(!low)for(let i=-2;i<=2;i++){
    box([NAVY,'#73949b','#b04c48','#455165'][(i+2)%4],t,y+1.116,z+.269+i*.082,.263,.348,.077);
    box('#eceae1',t+.132,y+1.127,z+.269+i*.082,.013,.181,.051);
  }
}

function readingCorner(f,u,v) {
  const {y,box,round,block}=f;
  f.sofa(u,v-1.88,0,3,'#456b83');
  f.sofa(u,v+1.88,P,3,'#455565');
  // A single-sided reading shelf on the solid office return. Keep the
  // aisle through the two seats clear of the end of the display.
  const x=-17.876;
  block(x,v,.404,3.43,y-.05,y+2.021);
  f.shade(x,y+.008,v,.93,3.723,.4);
  box('#574330',x-.176,y+1.01,v,.045,2.02,3.42,'timber');
  box('#574330',x,y+.046,v,.352,.086,3.377,'timber');
  for(let i=-1.5;i<=1.5;i++)box(OAK,x,y+1.019,v+1.129*i,.394,2.038,.033,'timber');
  for(let j=0;j<=6;j++){
    const b=y+.104+.318*j;
    box(OAK,x,b,v,.388,.031,3.41,'timber');
    if(j===6)break;
    for(let i=-1;i<=1;i++){
      const gap=(j+2*i+3)%5===0?.241:0;
      box(WHITE,x+.014,b+.151,v+i*1.129+gap/2,1.095-gap,.27,.271,'books',{ry:R});
      if(gap)box(STEEL,x+.015,b+.098,v+i*1.129-.551+gap,.273,.167,.02,'steel');
    }
  }
  f.sign('Reading corner',x+.182,y+2.156,v,2.041,.232,R,NAVY);
  block(u,v,1.272,.733,y-.017,y+.458);
  f.shade(u,y+.007,v,1.566,1.047,.36);
  for(const sign of [-1,1]){
    round('#7c8486',u+.413*sign,y+.018,v,.18,.036,'steel');
    round(STEEL,u+.413*sign,y+.219,v,.031,.396,'steel');
  }
  box(OAK,u,y+.427,v,1.272,.045,.733,'timber');
  box('#284b5b',u-.173,y+.465,v+.061,.242,.032,.327,'paint',{ry:-.116});
  box('#eae2ca',u-.173,y+.481,v+.061,.224,.017,.312,'paint',{ry:-.116});
}

// Window stations have USB-C leads and sleeping displays. Their clear
// worktops distinguish them from the fixed PCs across the aisle.
function laptopDocks(f) {
  const {y,box,low}=f,u=-17.996,v=-5.574,pitch=1.074;
  f.desk(u,v,P,6,{pitch,screen:COBALT,ink:'#83868b',carrel:true,seed:51});
  f.label(-21.324,-14.589,-7.666,-4.94,'Level 2 · Laptop docks');
  for(let i=0;i<6;i++){
    const x=u+(i-2.5)*pitch;
    box(STEEL,x,y+.756,v+.197,.226,.022,.191,'steel');
    box('#7d888d',x,y+.889,v+.246,.062,.263,.047,'steel');
    box(INK,x,y+1.076,v+.179,.574,.339,.058);
    box('#172834',x,y+1.082,v+.147,.547,.301,.009,'gloss');
    box('#34424a',x-.355,y+.768,v+.134,.169,.046,.117);
    if(low)continue;
    box(STEEL,x,y+.921,v+.146,.569,.025,.012,'steel');
    box('#6ddbd2',x-.217,y+.923,v+.138,.013,.006,.004,'lamp');
    box('#161a1c',x-.39,y+.769,v+.075,.048,.011,.006);
    const d=.164+.032*Math.sin(i*3.7);
    f.beam(INK,[x-.309,y+.755,v+.082],[x-.367,y+.75,v-d],.004,'paint');
    f.beam(INK,[x-.367,y+.75,v-d],[x-.292,y+.75,v-d-.021],.004,'paint');
    box('#49515b',x-.277,y+.752,v-d-.021,.035,.012,.02);
    box(STEEL,x-.254,y+.752,v-d-.021,.013,.006,.012,'steel');
  }
  f.sign('Laptop docks',u-pitch*3-.018,y+.987,v,.532,.121,-R,NAVY);
}

function levelTwo(f) {
  const {y,desk,partition}=f;
  training(f);
  smallerStudyRooms(f);
  printers(f);
  // Forty open-access all-in-ones, beyond the mathematics ranges.
  for(const [i,u] of [-29.227,-24.173].entries())for(const [j,v] of [-14.996,-8.299].entries())
    desk(u,v,R,5,{double:true,pitch:1.032,pc:true,carrel:true,screen:COBALT,ink:'#424a53',seed:501+21*i+7*j});
  for(const u of [-24.72,-31.24])post(f,u,-18.45);
  post(f,-31.24,-11.9);
  f.sign('PCs',-24.509,y+1.65,-18.45,.317,.182,R,NAVY);
  laptopDocks(f);
  f.label(-31.19,-22.663,-18.37,-5.072,'Level 2 · Computers');
  f.label(-21.23,-14.48,-15.975,-7.673,'Level 2 · Mathematics and astronomy');

  // West side, seen from the narrow passage behind 2B and 2C.
  for(const u of [-10.717,-18.167,-22.511,-26.868])
    partition(u,-49.426,.114,5.035);
  for(const [s,n] of [[-26.868,-22.511],[-22.511,-18.167]])
    office(f,s,n,-51.97,-46.907,true);
  // Turn past the offices for a quieter reading corner at either end.
  readingCorner(f,-14.28,-49.38);
  f.label(-18.14,-10.763,-51.97,-46.895,'Level 2 · Reading corner');
  adjustable(f,-37.515,-49.403,4);
  desk(-31.494,-51.357,0,6,{pitch:1.139,carrel:true,screen:COBALT,ink:'#707785',seed:77});
  f.sign('Priority desks',-33.055,y+1.62,-46.947,1.329,.213,P,TEAL);
  front(f,-10.68,-42.456,-R,8.772,.377,1.134,'Library staff',false,false);
  front(f,-7.594,-46.848,0,6.188,1.969,1.145,'',false,false);
  desk(-7.416,-42.501,R,4,{double:true,pc:true,wood:true,seed:499});
  desk(-7.319,-49.443,R,2,{double:true,wood:true,seed:489});
}

// Level 3 has a line of small rooms on the east façade. The long
// passage has a through route from the north wing to the south windows.
function eastRooms(f) {
  const {partition,desk,box,y}=f;
  const west=-9.391,east=-4.951;
  const breaks=[-4.521,-8.76,-13.007,-17.211,-21.442,-25.681,-29.866,-34.154,-38.4];
  for(const [i,north] of breaks.slice(0,-1).entries()){
    const south=breaks[i+1],centre=(south+north)/2;
    if(i)partition(north,(west+east)/2,.109,east-west);
    if(i<2){
      office(f,south,north,west,east,false);
      continue;
    }
    // Short glazed fins screen each alcove from the through aisle. These
    // are part of silent study, with no separate booking or room number.
    f.glaze(centre-.864,west,P,north-south-1.728);
    desk(centre,-5.685,P,3,{pitch:1.022,ink:'#7a858b',screen:'#31578f',carrel:true,seed:204+i});
    if(i%2){
      box(STEEL,south+.092,y+1.56,-8.073,.068,.974,1.611,'steel');
      box(WHITE,south+.132,y+1.56,-8.073,.025,.934,1.581,'whiteboard');
    } else notice(f,south+.059,-8.054,R,1.376);
  }
  f.label(-38.4,-13.01,west,east,'Level 3 · Window study');
  // Parallel glass rooms beside the east aisle. Its west wall also forms
  // the eastern limit of the physics stacks and the cross-aisle below.
  const left=-17.371,right=-11.617,z=(left+right)/2;
  f.label(-31.526,-18.713,left,right,'Level 3 · Silent study');
  partition(-18.713,z,.116,right-left);
  partition(-26.625,z,.116,right-left);
  partition(-31.526,z,.116,right-left);
  partition(-25.119,left,12.812,.116);
  front(f,-22.669,right,0,7.912,2.871,1.377,'Silent study');
  front(f,-29.0755,right,0,4.901,1.51,1.319,'Silent study');
  desk(-22.924,z,0,5,{double:true,pitch:1.059,carrel:true,light:true,ink:'#677380',screen:COBALT,seed:255});
  desk(-29.374,z,0,3,{double:true,pitch:.933,carrel:true,ink:'#677380',screen:COBALT,seed:263});
  f.sign('Physics   ·   530 – 539',-21.973,y+1.587,left-.082,1.746,.242,P,TEAL);
  notice(f,-24.452,left-.061,P,2.069);
  f.sofa(-30.119,left-.589,P,2,'#3c7881');
  adjustable(f,-37.557,-14.729,3);
  f.sign('Priority desks',-31.618,y+1.573,-14.465,1.341,.211,-R,TEAL);
  desk(-17.875,-14.17,R,4,{pitch:1.113,ink:'#536377',screen:COBALT,carrel:true,seed:244});
}

function levelThree(f) {
  const {desk,y}=f;
  eastRooms(f);
  // West window line and the transverse runs behind it. Keep the north
  // side open to reach both WC entrances and the library wing on the east.
  for(const [i,u] of [-9.234,-19.599].entries())
    desk(u,-51.312,0,7,{carrel:true,screen:'#345998',pitch:1.11,ink:'#77838e',seed:312+i});
  for(const [i,u] of [-7.896,-15.143,-21.971].entries())
    desk(u,-45.178,R,6,{pitch:1.073,double:true,carrel:true,pc:i===1,light:i===0,
      ink:i===1?'#415160':'#78858e',screen:COBALT,seed:362+7*i});
  f.label(-18.014,-11.966,-39.694,-31.895,'Level 3 · Physics');
  f.label(-24.279,-4.53,-51.935,-41.211,'Level 3 · West reading room');
  for(const u of [-11.42,-18.14])post(f,u,-44.95);
  f.sign('Silent study',-11.621,y+1.65,-44.95,.336,.167,-R,NAVY);
  f.sign('PCs',-11.42,y+1.53,-44.739,.301,.151,0,NAVY);
}

export function librarySilent(f) {
  bookRanges(f);
  readingTables(f);
  seminar(f);
  if(f.level===2)levelTwo(f);
  else levelThree(f);
}

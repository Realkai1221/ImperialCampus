// South reading halls. +u points to Sherfield, +v to Queen's Lawn.
// The two rows of stacks and two rows of paired tables follow the Level 5
// plan. The Level 4 plan leaves the furniture out. Its layout uses the view
// from the stairs and leaves the route to the north wing clear.
import {accessDesks} from './libraryStudy.js';
const PI=Math.PI,R=PI/2,sides=[-1,1];
const white='#f4f3ee',steel='#b8bebd',charcoal='#2b3133',leaf='#16723f';
const lime='#b6c757',olive='#a9ba59',beech='#cc8957',paper='#f6f3e5';
const northFace=-4.573,eastFace=-4.994;

function column({round,block,shade,y,h},u,v){
  round('#f1f0ec',u,y+h/2,v,.166,h,'paint');
  round('#949d9f',u,y+.054,v,.173,.108,'steel');
  block(u,v,.337,.337,y-.14,y+h);
  shade(u,y+.007,v,.88,.88,.44);
}

// Timber ends, white steel shelves and removable book stops. Recess a
// portion of some rows to expose the dividers between the shelves.
function stack(f,u,v,length,mark,index) {
  const {box,sign,block,shade,y,low}=f;
  const n=Math.round(length/.99),pitch=(length-.073)/n;
  const top=2.097;
  block(u,v,length,.59,y-.15,y+top);
  shade(u,y+.007,v,length+.42,1.08,.57);
  box('#717875',u,y+.063,v,length-.105,.126,.489,'steel');
  box('#dbded7',u,y+1.076,v,length-.03,2.019,.024,'steel');
  for(let j=0;j<6;j++){
    const b=.141+j*.32;
    box(white,u,y+b-.013,v,length-.043,.026,.58,'steel');
    for(const s of sides){
      const short=(index*11+7*j+s)%8===0;
      const gap=short?.43*pitch:0;
      box(white,u+gap/2,y+b+.135,v+s*.148,length-.076-gap,.27,.27,'books');
      if(short&&!low){
        const x=u-length/2+gap+.025;
        box('#d49d42',x,y+b+.108,v+s*.157,.022,.216,.244,'steel');
        box('#b7baba',x-.063,y+b+.007,v+s*.157,.129,.014,.244,'steel');
      }
    }
  }
  box('#ecece6',u,y+top-.022,v,length,.044,.588,'steel');
  for(let j=1;j<n;j++){
    const x=u+pitch*(j-n/2);
    box('#e3e4df',x,y+1.101,v,.023,1.961,.586,'steel');
  }
  for(const s of sides){
    const x=u+s*(length/2-.018);
    box(beech,x,y+top/2+.023,v,.036,top-.046,.585,'timber');
    sign(mark,x+s*.038,y+1.638,v,.478,.164,s*R,white,'#284032');
    if(low)continue;
    box(leaf,x+s*.022,y+1.509,v,.012,.045,.476);
    for(const side of sides){
      box(steel,x,y+.05,v+side*.214,.045,.1,.048,'steel');
      box('#e4e3d8',x+s*.024,y+1.35,v+side*.123,.012,.2,.226);
      for(let j=0;j<3;j++)box('#a7a9a4',x+s*.033,y+1.391-j*.038,v+side*.123,.006,.009,.149);
    }
  }
}

// This compact table is a little shallower than the standard PC bench.
// Two chairs tuck into each side to leave a walkable aisle in each bay.
function fourSeats(f,u,v,index){
  const {box,chair,block,shade,y,low}=f;
  const green=index%4===0?olive:lime;
  block(u,v,1.88,2.16,y-.13,y+1.194);
  shade(u,y+.007,v,2.12,2.3,.35);
  box('#eeefeb',u,y+.731,v,1.88,.037,1.287,'gloss');
  box('#838b8e',u,y+.66,v,1.722,.113,.17,'steel');
  box(green,u,y+.957,v,1.863,.416,.033,'cloth');
  for(const i of [-1,0,1]){
    const x=u+i*.921;
    box(green,x,y+.957,v,.032,.417,1.218,'cloth');
    if(!low)box(steel,x,y+1.169,v,.033,.01,1.221,'steel');
  }
  for(const s of sides)for(const i of sides){
    const x=u+i*.469,z=v+s*.796,id=index*7+2*s+i;
    box(steel,u+i*.877,y+.357,v+s*.56,.049,.714,.048,'steel');
    chair(x,z+(low?0:.014*Math.cos(id)),(s===1?0:PI)+.076*Math.sin(3.1*id),charcoal);
    if(low)continue;
    box('#b5bdbb',x+i*.246,y+.787,v+s*.044,.194,.076,.048,'steel');
    box('#4b5252',x+i*.246,y+.796,v+s*.069,.111,.039,.005);
    // Occasional open books and a thin ribbon between the pages.
    if(id%13===0){
      box('#3f6e76',x,y+.756,v+s*.348,.387,.012,.252);
      for(const d of sides)box(paper,x+d*.092,y+.776,v+s*.348,.184,.025,.242,'paint',{rz:d*.039});
      box('#ab563d',x,y+.788,v+s*.444,.009,.005,.14);
    }
  }
}

function windowSeats(f,top) {
  const opts={carrel:true,screen:lime,ink:charcoal,pitch:1.127};
  for(const u of [-14.77,-21.395,-28,-34.84]){
    // On Level 4 the south-facing counter turns this corner.
    if(top||u!==-34.84)f.desk(u,top?-51.37:-51.51,0,4,opts);
    if(top&&u< -18)f.desk(u,-5.555,PI,4,{...opts,pc:u===-21.395});
  }
  if(!top)f.desk(-7.57,-51.51,0,4,opts);
}

function fifth(f){
  const west=[-48.23,-46.55],middle=[-39.72,-38.06,-36.4,-34.74,-33.08,-31.42];
  const east=[-24.75,-23.08,-21.41,-19.74,-18.07,-16.4,-14.73,-13.06,-11.39];
  const front=['62','620','621','621.3','621.4','621.6','621.8','622','623','624','625','626','627','628','629','63','64'];
  const rear=['65','66','67','68','69','7','75','78','8','82','9','94','999'];
  // The gap after the first two ranges wraps the west stair. Four stacks
  // stop at the crossing in front of the square service shaft.
  [...west,...middle,...east].forEach((v,i)=>stack(f,-21.97,v,3.92,front[i],i));
  [...west,...middle,...east.slice(4)].forEach((v,i)=>stack(f,-28,v,4.257,rear[i],i+17));
  const desk={double:true,ink:charcoal,carrel:true,screen:olive};
  f.desk(-21.94,-43.04,0,3,{...desk,pitch:1.13});
  f.desk(-21.94,-28.33,0,3,{...desk,pitch:1.13});
  f.desk(-28.42,-28.33,0,2,desk);
  for(let j=0;j<13;j++){
    const v=-48.23+3.28*j;
    fourSeats(f,[1,2,7,8].includes(j)?-33.39:-33.14,v,j);
    fourSeats(f,-36.42,v,j+13);
  }
  f.label(-38.36,-32.12,-49.64,-7.42,'Level 5 · Reading tables');
  f.label(-24.41,-19.91,-40.13,-30.99,'Level 5 · Engineering');
  f.label(-30.72,-19.88,-29.81,-26.91,'Level 5 · Whispering study');
  for(const v of [-44.95,-38.23,-31.66,-25,-18.45,-11.9])column(f,-24.38,v);
  // These posts meet the ends of the front row of tables.
  for(const v of [-38.23,-31.66,-18.45,-11.9])column(f,-32.023,v);
  for(const u of [-11.54,-18.14])column(f,u,-44.95);
  windowSeats(f,true);
  music(f);
  fifthLanding(f);
}

function fourth(f){
  const west=[-48.15,-46.34,-44.53,-42.72];
  const front=['544','546','547','548','55','551','552','553','556','56'];
  const rear=['57','58','59','61','612','616','619'];
  west.forEach((v,i)=>stack(f,-14.374,v,5.84,['54','541','542','543'][i],i));
  front.forEach((mark,i)=>stack(f,-21.97,-48.15+1.834*i,3.92,mark,i+4));
  [-48.15,-46.34,-39.66,-37.83,-36,-34.17,-32.34]
    .forEach((v,i)=>stack(f,-28,v,4.257,rear[i],i+14));
  // The glass bridge overhead lights the central bench from both sides.
  const bench={ink:charcoal,double:true,carrel:true,screen:lime};
  f.desk(-14.93,-35.19,0,4,{...bench,pitch:1.17});
  const row=(u,v,i,pc)=>f.desk(u,v,0,4,{...bench,pitch:1.01,pc,screen:i%3?lime:olive});
  [-24.13,-19.99,-15.65,-11.58,-7.53].forEach((v,i)=>row(-22.095,v,i+1,i===1));
  [-16.65,-12.09,-7.53].forEach((v,i)=>row(-28.02,v,i+1,false));
  // Disability Support lists a second room on 4. The published diagram
  // doesn't number it, so its placement in the computer bay is inferred.
  f.partition(-25.49,-29.636,10.22,.125);
  f.partition(-30.6,-27.631,.125,4.011);
  f.glaze(-25.49,-25.625,0,10.22);
  f.partition(-20.38,-28.636,.134,1.997);
  f.door(-20.38,-26.776,R,1.721,'Assistive Technology');
  f.partition(-20.38,-25.772,.134,.292);
  f.floor(-30.523,-20.454,-29.563,-25.686,f.y+.004,'#677375','carpet',.011);
  accessDesks(f,-28.526,-28.765,-30.045,-26.905);
  for(let j=0;j<7;j++){
    const v=-47.8+j*6.53,high=j===3||j===4;
    f.desk(-34.22,v,R,4,{...bench,pitch:1.17,screen:high?olive:lime,height:high?1.03:.745});
    f.desk(-37.86,v,R,5,{ink:charcoal,carrel:true,pitch:1.01,screen:lime});
  }
  windowSeats(f,false);
  f.label(-30.538,-20.429,-29.573,-25.689,'Level 4 · Assistive Technology');
  f.label(-24.32,-19.88,-21.82,-18.49,'Level 4 · Computers');
  f.label(-30.85,-19.68,-18.48,-5.95,'Level 4 · Whispering study');
  f.label(-38.37,-32.82,-51.72,-5.11,'Level 4 · Window seats');
  f.label(-24.44,-19.67,-49.11,-31.13,'Level 4 · Chemistry and geology');
  for(const v of [-44.95,-38.23,-31.66])column(f,-24.39,v);
  for(const v of [-38.23,-31.66,-18.45,-11.9])column(f,-31.28,v);
  for(const v of [-38.23,-31.66])column(f,-18.14,v);
  maps(f);
  wellbeing(f);
}

// Flat files behind the map table. On the loose sheet, three nested
// contours bend around a stream on a sample topographic map.
function maps(f){
  const {box,y,block,sign,shade,low}=f;
  const z=-46.61;
  f.label(-10.07,-4.56,-49.34,-43.99,'Level 4 · Map collection');
  block(-5.136,z,1.112,4.61,y-.1,y+1.005);
  shade(-5.25,y+.007,z,1.553,5.12,.52);
  box('#617471',-5.054,y+.481,z,.954,.961,4.57,'steel');
  box('#daba8b',-5.106,y+.975,z,1.053,.052,4.61,'timber');
  for(const s of sides)for(let j=0;j<8;j++){
    const p=z+s*1.14,b=y+.141+j*.107;
    box('#a4b6b3',-5.552,b,p,.06,.101,2.235,'steel');
    box(paper,-5.585,b,p,.009,.05,.194);
    if(!low)for(const k of sides)box('#555f5f',-5.606,b,p+k*.739,.047,.021,.175,'steel');
  }
  // A pair of uprights holds the header above the flat files.
  for(const s of sides)box(steel,-4.641,y+1.457,z+s*.973,.044,.927,.044,'steel');
  sign('Map collection',-4.682,y+1.797,z,2.431,.285,-R,leaf);
  f.table(-8.595,z,R,3.129,1.565,'#dbb285');
  const u=-8.614;
  box(paper,u,y+.746,z,1.05,.008,1.434);
  const end=low?9:20;
  for(let ring=1;ring<=3;ring++){
    let prev;
    for(let j=0;j<=end;j++){
      const a=j*2*PI/end,r=.114*ring*(1+.091*Math.sin(3*a)+.102*Math.cos(5*a));
      const x=r*Math.sin(a),t=1.33*r*Math.cos(a);
      if(prev){
        const [b,c]=prev,dx=x-b,dz=t-c;
        box('#bf9468',u+(b+x)/2,y+.752,z+(c+t)/2,Math.hypot(dx,dz)+.003,.003,.006,
          'paint',{ry:Math.atan2(-dz,dx)});
      }
      prev=[x,t];
    }
  }
  for(let j=0;j<10;j++){
    const wave=i=>.115*Math.sin(.842*i)+.049*i-.334;
    const a=wave(j),b=wave(j+1);
    box('#508aa4',u+(a+b)/2,y+.755,z+.137*(j-4.5),.012,.002,Math.hypot(.137,b-a)+.005,
      'paint',{ry:Math.atan2(b-a,.137)});
  }
  for(const s of sides)f.round(white,u,y+.793,z+s*.718,.044,1.05,'paint',{rz:R});
  // Ruler, registration marks and a two-tone scale on the margin.
  for(let j=0;j<6;j++)box(j%2?'#5e6871':'#c2b39a',u-.453,y+.752,z-.567+j*.041,.023,.003,.041);
  box('#576f79',u-.181,y+.75,z+.928,.202,.017,.013,'paint',{ry:.372});
  if(!low){
    for(const s of sides)for(const d of sides){
      box(charcoal,u+s*.48,y+.752,z+d*.607,.042,.003,.004);
      box(charcoal,u+s*.48,y+.752,z+d*.607,.004,.003,.042);
    }
    box('#ded4aa',u-.043,y+.746,z+1.16,.534,.009,.067,'timber');
    for(let j=-15;j<=15;j++)
      box('#6c624a',u-.043+j*.016,y+.752,z+1.182,.002,.003,j%5?.016:.026);
  }
}

function music(f){
  const {box,y,sign,shade,block}=f;
  const z=-48.44;
  f.label(-10.98,-4.52,-51.94,-45.04,'Level 5 · Music scores');
  // Three display ledges for oversized scores. The covers lean back
  // against the timber uprights behind the folded steel retainers.
  block(-4.925,z,.699,5.41,y-.15,y+1.982);
  shade(-5.017,y+.007,z,1.161,5.867,.5);
  box('#625242',-4.622,y+.926,z,.093,1.851,5.38,'timber');
  for(const d of [-1,0,1])box(beech,-4.906,y+.935,z+d*2.674,.637,1.87,.049,'timber');
  const jackets=['#793e36','#e4c27a','#485b6c','#ebe1c9','#60856d','#595378'];
  for(let j=0;j<3;j++){
    const b=y+.179+j*.544;
    box('#e7e2da',-4.898,b,z,.628,.036,5.35,'steel');
    box(steel,-5.178,b+.055,z,.021,.112,5.331,'steel');
    box('#a37950',-4.776,b+.389,z,.304,.045,5.35,'timber');
    for(let k=0;k<14;k++){
      const v=z+((k%7)-3)*.359+(k<7?-1:1)*1.335;
      const col=jackets[(k+Math.floor(k/4)+j*2)%jackets.length];
      box(col,-5.021,b+.237,v,.051,.458,.316,'paint',{rz:-.412});
      box(white,-5.033,b+.288,v,.008,.101,.209,'paint',{rz:-.412});
      if(!f.low)box(charcoal,-5.042,b+.286,v,.006,.018,.133,'paint',{rz:-.412});
    }
  }
  box(beech,-4.914,y+1.849,z,.661,.05,5.41,'timber');
  sign('Music scores',-5.267,y+1.858,z,1.82,.215,-R,leaf);
  f.desk(-8.842,z,R,4,{pitch:1.147,wood:true,light:true,ink:charcoal});
}

function printPoint(f,u,v,s) {
  const {y,box,block,shade,sign,round}=f;
  const a=s<0?PI:0;
  f.label(u-1.248,u+1.248,v+s*.538-.746,v+s*.538+.746,'Level '+f.level+' · Printing');
  block(u,v,.931,.826,y-.132,y+1.341);
  shade(u,y+.007,v,1.347,1.244,.58);
  box('#43474b',u,y+.321,v,.761,.642,.697);
  box('#43474b',u,y+.795,v-s*.278,.761,.337,.141);
  for(let i=0;i<3;i++){
    const b=y+.174+.187*i;
    box(white,u,b,v+s*.025,.803,.18,.687);
    box('#6a7177',u,b+.037,v+s*.374,.379,.034,.014);
  }
  box(white,u+.301,y+.802,v,.207,.39,.746);
  box(white,u-.373,y+.802,v-s*.073,.059,.39,.563);
  box('#555f61',u-.073,y+.646,v+s*.055,.538,.013,.623);
  box(paper,u-.13,y+.668,v+s*.193,.28,.032,.341);
  box('#e7e8e8',u,y+1.019,v,.823,.121,.754);
  box('#70767b',u,y+1.122,v,.734,.089,.625);
  box(white,u+.198,y+1.205,v,.331,.105,.56);
  box('#f9f8ed',u-.066,y+1.188,v,.314,.016,.5,'paint',{rz:-.165});
  box('#272e34',u+.212,y+1.118,v+s*.399,.352,.207,.043,'paint',{rx:-.54*s});
  box('#71b8ca',u+.192,y+1.133,v+s*.418,.231,.132,.019,'gloss',{rx:-.54*s});
  sign('Print   ·   Copy   ·   Scan',u,y+1.78,v-s*.435,1.779,.207,a,leaf);
  for(const d of sides){
    const x=u+d*.847;
    round('#9aabab',x,y+.403,v,.243,.806,'steel');
    round(d<0?'#357b6c':'#416496',x,y+.803,v,.258,.071,'gloss');
    round('#323b3a',x,y+.842,v,.176,.012,'paint');
    block(x,v,.5,.5,y-.1,y+.848);
    shade(x,y+.007,v,.837,.838,.45);
  }
}

function fifthLanding(f){
  const {partition,glaze,door,desk,y,h,box,sign}=f;
  // A black two-sided hanging sign above the timber bridge.
  for(const s of sides){
    box(steel,-14.91,y+h-.202,-34.95+s*.677,.013,.414,.013,'steel');
    sign('Level 5',-14.91+s*.017,y+h-.492,-34.95,1.558,.198,s*R,charcoal);
  }
  // The small glazed bay is west of the bridge. The opposite return
  // beside the main stairs houses storage and a print point.
  glaze((northFace-11.194)/2,-44.95,0,northFace+11.194);
  for(const s of sides)glaze(-11.25,-41.475+s*2.16,-R,2.63);
  partition(-10.467,-38.056,1.454,.112);
  door(-11.25,-41.475,-R,1.69,'Study desks');
  desk(-7.646,-41.48,R,4,{double:true,carrel:true,screen:lime,ink:charcoal,pitch:1.071});
  f.label(-11.17,-4.57,-44.87,-38.13,'Level 5 · Study desks');
  // The back of the stair closes the west side of this cupboard.
  for(const u of [-18.49,-11.86])partition(u,-14.7085,.125,5.371);
  partition(-14.055,-11.964,4.514,.118);
  partition(-18.1,-11.964,.904,.118);
  door(-16.98,-11.964,0,1.336,'','#c4baaa',false);
  printPoint(f,-14.177,-11.45,1);
  for(const u of [-14.87,-7.838])
    desk(u,-5.555,PI,4,{pc:true,pitch:1.043,ink:charcoal,carrel:true,screen:olive});
  f.label(-23.81,-5.48,-7.132,-5.047,'Level 5 · Computers');
  desk(-5.116,-13.567,-R,5,{ink:charcoal,light:true});
}

function sideTable(f,u,v,r){
  const {y,round,shade,block}=f;
  round('#a97853',u,y+.029,v,r*.71,.058,'timber');
  round('#bc916b',u,y+.212,v,r*.38,.369,'timber');
  round('#d2aa80',u,y+.414,v,r,.057,'timber');
  block(u,v,2*r,2*r,y-.08,y+.441);
  shade(u,y+.009,v,r*2.42,r*2.42,.5);
}

function draughts(f,u,v){
  const {y,box,round}=f;
  box('#a76b48',u,y+.452,v,.388,.019,.388,'timber');
  if(f.low)return;
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=u+(i-3.5)*.045,z=v+(j-3.5)*.045;
    if((i+j)%2===0)box('#ebd4ae',x,y+.463,z,.045,.003,.045);
    else if(j<2||j>5||i===3||i===6)
      round(j<4?'#874238':'#313331',x,y+.468,z,.017,.013,'gloss');
  }
}

// Low upholstered seats with a sloping back, a raised seam at the
// cushion edge and corduroy ribs running right across the seat.
function beanbag(f,u,v,col){
  const {y,round,shade,block}=f;
  round(col,u,y+.136,v,.517,.23,'cloth');
  round(col,u,y+.232,v,.604,.183,'cloth',{rx:.074});
  round(col,u,y+.327,v+.014,.567,.098,'cloth',{rx:.12});
  round(col,u,y+.513,v-.426,.429,.302,'cloth',{rx:1.046});
  round(col,u,y+.529,v-.386,.442,.021,'cloth',{rx:1.046});
  if(!f.low)for(let j=-7;j<=7;j++){
    const x=j*.066,t=Math.sqrt(.533**2-x*x);
    f.beam(col,[u+x,y+.38+t*.119,v+.016-t],[u+x,y+.38-t*.119,v+.016+t],.009,'cloth');
  }
  block(u,v-.048,1.17,1.30,y-.09,y+.874);
  shade(u,y+.008,v,1.571,1.538,.61);
}

function lamp({round,block,y,shade},u,v){
  round(charcoal,u,y+.017,v,.197,.033);
  round('#a68255',u,y+.711,v,.016,1.421);
  round('#fff0c8',u,y+1.372,v,.229,.025,'lamp');
  round('#e2ccb1',u,y+1.523,v,.244,.284,'cloth');
  round('#fff4d7',u,y+1.669,v,.23,.015,'lamp');
  block(u,v,.425,.425,y-.13,y+1.69);
  shade(u,y+.01,v,.701,.701,.46);
}

function activityShelf(f){
  const {y,box,beam,round,block,shade,sign}=f;
  const u=-14.985,v=-14.65;
  block(u,v,2.75,.486,y-.147,y+1.244);
  shade(u,y+.009,v,3.048,.945,.46);
  box('#946c46',u,y+.601,v-.202,2.75,1.2,.051,'timber');
  for(const s of [-1,0,1])box('#c09f78',u+s*1.344,y+.606,v,.053,1.211,.456,'timber');
  for(let j=0;j<4;j++){
    const b=y+.081+j*.371;
    box('#e6c9a1',u,b,v,2.749,.044,.464,'timber');
    if(j===3)break;
    box(white,u-.675,b+.157,v+.025,1.271,.27,.27,'books');
    for(let k=0;k<3;k++){
      const x=u+.266+k*.399;
      const colour=['#b36a57','#d7a748','#3f756f','#607498'][(j+k)%4];
      box(colour,x,b+.148,v,.364,.249,.384,'cloth');
      box('#46464b',x,b+.202,v+.194,.092,.022,.004);
      box('#f5edda',x,b+.114,v+.195,.178,.055,.007);
    }
  }
  sign('Wellbeing books',u-.667,y+1.667,v-.229,1.296,.166,0,'#417b66');
  sign('Games & crafts',u+.712,y+1.667,v-.229,1.257,.166,0,'#417b66');
  // Ear defenders on two small acrylic stands.
  for(const x of [u-.933,u-.422]){
    box('#cdd2cb',x,y+1.227,v,.168,.018,.151,'steel');
    box('#9da59f',x,y+1.346,v,.041,.247,.022,'steel');
    for(const d of sides){
      round('#43575b',x+d*.085,y+1.32,v,.063,.056,'cloth',{rz:R});
      beam(charcoal,[x+d*.102,y+1.32,v],[x+d*.083,y+1.447,v],.011);
      beam(charcoal,[x+d*.083,y+1.447,v],[x,y+1.479,v],.011);
    }
  }
}

function contemplation(f){
  const {y,h,box,round,sign,block,shade}=f;
  f.floor(-12.431,-4.52,-14.932,-5.031,y+.003,'#93887a','carpet',.009);
  f.label(-12.42,-4.54,-14.91,-5.038,'Library · Contemplation Room');
  // Fabric shades on the east panes and a rack just inside the door.
  for(let j=0;j<4;j++){
    const x=-11.421+j*1.948;
    box('#e4dbca',x,y+h/2,-5.138,1.932,h-.254,.036,'cloth');
    box('#927e66',x,y+.123,-5.138,1.951,.039,.048,'timber');
  }
  const u=-12.096,v=-13.323;
  block(u,v,.463,2.319,y-.1,y+.744);
  shade(u,y+.009,v,.943,2.627,.49);
  for(const i of [0,1,2])box('#cfad86',u,y+.087+i*.302,v,.445,.038,2.316,'timber');
  for(let i=-2;i<=2;i++)box('#bd986d',u,y+.356,v+.569*i,.433,.692,.034,'timber');
  sign('Shoes',-12.356,y+1.039,v,.605,.143,R,'#6b6558');
  f.sofa(-8.783,-14.165,0,2,'#7f8d78');
  // A low timber cradle for rolled mats.
  for(let j=-1;j<=1;j++){
    const x=-5.827+.317*j;
    round(['#48645d','#974f42','#496e78'][j+1],x,y+.546,-14.415,.136,.893,'cloth');
    round('#ccbb93',x,y+.997,-14.415,.118,.017,'cloth');
    round('#634f44',x,y+1.009,-14.415,.066,.008,'cloth');
  }
  box('#b99a70',-5.827,y+.096,-14.415,1.103,.131,.556,'timber');
  for(const s of sides){
    box('#c2a780',-5.827+s*.54,y+.277,-14.415,.044,.547,.556,'timber');
    box('#b59672',-5.827,y+.438,-14.415+s*.25,1.07,.202,.043,'timber');
  }
  block(-5.827,-14.415,1.12,.571,y-.16,y+1.031);
  const a=-.554,c=Math.cos(a),s=Math.sin(a);
  for(const j of [-1,0,1])for(const k of sides){
    const col=['#476860','#5a7279','#895649'][j+1];
    function weave(colour,p,b,w,d){
      const x=1.192*j,z=k*1.165+p;
      box(colour,-8.528+c*x+s*z,y+b,-8.263+c*z-s*x,w,.004,d,'cloth',{ry:a});
    }
    weave('#ddc89f',0,.007,.828,1.441);
    weave(col,0,.011,.776,1.384);
    for(const d of sides)weave('#d2b582',.635*d,.015,.764,.019);
  }
}

function wellbeing(f){
  const {partition,door,glaze,label,y,box,shade,chair,block,round}=f;
  const front=-18.549,mid=-12.441,west=-14.965,entry=-10.94;
  partition((front-.056+northFace)/2,west,northFace-front+.056,.124);
  for(const [a,b] of [[west+.062,entry-.816],[entry+.816,eastFace]]){
    glaze(front,(a+b)/2,-R,b-a);
    partition(mid,(a+b)/2,.118,b-a);
  }
  door(front,entry,-R,1.632,'Wellbeing Room');
  door(mid,entry,-R,1.632,'Contemplation Room');
  label(front,mid,west,-4.969,'Library · Wellbeing Room');
  f.floor(front,mid,west,-4.969,y+.002,'#828883','carpet',.008);
  f.floor(-18.38,-12.718,-9.446,-5.312,y+.005,'#afb8b0','carpet',.007);
  // A continuous route runs between the two seating areas.
  activityShelf(f);
  beanbag(f,-17.427,-13.603,'#6e7377');
  beanbag(f,-15.22,-12.64,'#8a8d8a');
  sideTable(f,-16.678,-12.228,.353);
  draughts(f,-16.678,-12.228);
  f.sofa(-15.523,-5.592,PI,3,'#6b965d',true);
  sideTable(f,-15.523,-7.626,.538);
  for(const s of sides){
    const x=-15.523+s*2.202,a=R*s-.179*s;
    chair(x,-7.468,a,'#5c7969','lounge');
    block(x,-7.468,.667,.658,y-.099,y+.905,a);
    lamp(f,x,-5.654);
  }
  for(const [j,c] of ['#ac664d',paper,'#326c60'].entries())
    box(c,-15.476,y+.455+.026*j,-7.627,.232,.026,.331,'paint',{ry:.126*j});
  // Freestanding coat tree and a framed landscape of overlapping hills.
  round('#4d4c43',-13.143,y+.026,-12.657,.215,.052);
  round(beech,-13.143,y+.896,-12.657,.026,1.765,'timber');
  for(let i=0;i<5;i++){
    const a=i*2.513,x=-13.143+.196*Math.cos(a),z=-12.657+.196*Math.sin(a);
    f.beam(beech,[-13.143,y+1.644-i*.102,-12.657],[x,y+1.774-i*.102,z],.016,'timber');
    round('#987045',x,y+1.78-i*.102,z,.025,.036,'timber');
  }
  block(-13.143,-12.657,.419,.419,y-.136,y+1.817);
  shade(-13.143,y+.007,-12.657,.61,.61,.4);
  box('#a37f58',-12.538,y+1.581,-7.584,.058,1.437,2.15,'timber');
  box('#ecdcc2',-12.572,y+1.581,-7.584,.017,1.352,2.061);
  round('#d28b62',-12.588,y+1.82,-7.972,.241,.012,'paint',{rz:R});
  for(let i=0;i<28;i++){
    const z=-7.584+.072*(i-13.5),b=.381+.144*Math.cos(i*.246)+.033*Math.sin(i*.61);
    box(i<12?'#597568':'#5f777e',-12.587,y+.913+b/2,z,.013,b,.071,'cloth');
  }
  contemplation(f);
  printPoint(f,-7.697,-15.487,-1);
}

// The freestanding green directory faces the stair. Its miniature plan
// is oriented to the building with a marker beside the landing.
function directory(f) {
  const {y,level,box,sign,round,block,shade}=f;
  const u=-17.334,v=-31.074;
  block(u,v,1.039,.331,y-.145,y+2.072);
  shade(u,y+.007,v,1.537,.86,.47);
  for(const s of sides){
    box(steel,u+s*.436,y+.03,v,.082,.06,.337,'steel');
    box(steel,u+s*.436,y+1,v,.038,1.949,.041,'steel');
  }
  box(white,u,y+1.306,v,1.047,1.509,.056);
  sign('Level '+level,u-.178,y+1.885,v+.049,.601,.21,0,white,leaf);
  sign(level===4?'Books   54 – 619':'Books   62 – 999',u,y+.781,v+.049,.868,.134,0,white,leaf);
  box('#c9dfbe',u,y+1.328,v+.037,.891,.628,.017);
  const patch=(x,z,w,d)=>box('#3f804e',u+(z+28.45)*.0188,y+1.328+(x+21.46)*.0184,v+.055,d*.0188,w*.0184,.009);
  patch(-7.5,-28,6,20); patch(-15.2,-20.1,6.8,5.25); patch(-28.7,-22.45,5.2,5.37);
  patch(-28.14,-43.17,6.45,3.46);
  if(level===4)patch(-11.56,-9.94,13.8,10);
  round('#ba4737',u-.052,y+1.404,v+.065,.026,.011,'gloss',{rx:R});
  box(leaf,u,y+1.305,v-.035,1.046,1.505,.015);
  sign('Whispering',u,y+1.658,v-.062,.985,.216,PI,leaf,white);
  sign('zone',u,y+1.447,v-.062,.709,.21,PI,leaf,white);
  for(const s of sides)round('#9bcb7b',u+s*.104,y+1.071+s*.061,v-.054,s<0?.139:.096,.013,'paint',{rx:R});
}

export function libraryUpper(f){
  if(f.level===4)fourth(f);
  else if(f.level===5)fifth(f);
  else return;
  directory(f);
}

// Keep a distinct east basement, west h-bar lobby and the Level 1
// corridor linking the stairs. The administrative rooms are closed
// frontages. The public plans show the outlines, not room inventories.
const pi=Math.PI,half=pi/2,blue='#255689',navy='#183e66',metal='#9b9f9a';
const cloudy='#ebebe5',ochre='#c89e64',dark='#40474b';
const pair=[-1,1];
function cross(f,x1,x2,v,doors=[],colour=cloudy){
  let start=x1;
  for(const [x,title,w=1.317,open=false,ink=blue]of [...doors,[x2,'',0]]){
    const end=x-w/2;
    if(end>start)f.partition((start+end)/2,v,end-start,.138,f.y,f.h,colour);
    if(w)f.door(x,v,0,w,title,ink,open);
    start=x+w/2;
  }
}
function long(f,x,a,b,doors=[],facing=-half){
  let start=a;
  for(const [v,title,w=1.317,open=false,ink=blue]of [...doors,[b,'',0]]){
    const end=v-w/2;
    if(end>start)f.partition(x,(start+end)/2,.137,end-start);
    if(w)f.door(x,v,facing,w,title,ink,open);
    start=v+w/2;
  }
}
function notice(f,u,v,a,title,ink=navy){
  const p=f.span(u,v,a),{y}=f;
  p(metal,0,y+1.497,0,1.565,.977,.047,'steel');
  p('#535e68',0,y+1.502,.033,1.528,.925,.026,'cloth');
  f.sign(title,u+.049*Math.sin(a),y+1.879,v+.049*Math.cos(a),1.513,.155,a,ink);
  for(let j=0;j<8;j++){
    const x=(j%4-1.5)*.351,b=y+1.245+Math.floor(j/4)*.369;
    p(j%3?'#fcfaf6':'#efe1b1',x,b,.057,.305,.341,.006);
    p(j%2?'#35a39d':ink,x,b+.073,.064,.253,.121,.008);
    if(!f.low)for(let k=0;k<4;k++)p(dark,x-.012*(k%2),b-.022-.035*k,.066,.245-k*.019,.009,.007);
  }
}
function pipes(f,x0,x1,z){
  const {box,beam,y,h,low}=f,b=y+h-.199;
  for(let k=0;k<(low?2:4);k++){
    const v=z-.26+k*.184;
    beam([metal,'#e1e2e1','#da8347',blue][k],[x0,b,v],[x1,b,v],k<2?.085:.042);
  }
  for(let x=x0+.86;x<x1;x+=2.482){
    box('#677071',x,b-.103,z,.056,.04,.931,'steel');
    for(const s of pair)box(metal,x,b-.024,z+s*.428,.031,.255,.027,'steel');
  }
}
function copiers(f,x,v){
  const {box,y,block,shade}=f;
  box('#dbdbd5',x,y+.489,v,.888,.969,.78);
  box(dark,x,y+.564,v+.277,.898,.241,.234);
  box('#dadbd5',x,y+.806,v+.196,.921,.195,.372);
  box('#9daba7',x,y+1.002,v-.028,.922,.105,.749);
  box('#383e42',x-.156,y+.928,v+.445,.315,.158,.119,'steel',{rx:-.45});
  box('#5b92c1',x-.149,y+.938,v+.484,.242,.112,.077,'gloss',{rx:-.45});
  for(let j=0;j<3;j++){
    box('#57585c',x,y+.107+j*.119,v+.4,.825,.008,.014);
    box('#606569',x,y+.149+j*.119,v+.4,.223,.029,.024);
  }
  for(const s of pair)box('#2a3033',x+s*.341,y+.037,v+.324,.067,.074,.062);
  block(x,v,.981,.939,y-.07,y+1.06);shade(x,y+.006,v,1.133,1.2);
}
function printRoom(f){
  const {box,block,floor,sign,y}=f;
  long(f,56.894,-18.68,-5.11,[[-13.72,'Staff',1.069],[-7.767,'024   ·   Print room',1.867,true,blue]]);
  floor(56.964,61.94,-18.6,-5.18,y+.004,'#747878','fleck',.04);
  f.label(56.903,62,-18.68,-5.11,'Sherfield · Print room 024');
  f.glaze(61.23,-10.51,0,1.356);
  box('#9c7549',59.368,y+.49,-10.56,3.563,.982,.823,'timber');
  box('#d6d4cd',59.368,y+1.014,-10.56,3.648,.069,.903,'stone');
  box(dark,59.368,y+.078,-10.145,3.583,.155,.045);
  block(59.368,-10.56,3.681,.905,y-.079,y+1.065);
  sign('Print room',59.368,y+.581,-10.133,1.576,.284,0,navy);
  box('#292f34',60.688,y+1.287,-10.551,.486,.322,.071,'steel');
  box(metal,60.688,y+1.136,-10.594,.055,.229,.047,'steel');
  for(let j=0;j<5;j++){
    box('#fffefa',58.076,y+1.079+j*.051,-10.55,.305,.046,.451);
    box(['#22a2ba','#a7306c','#eab536',dark,navy][j],58.076,y+1.078+j*.051,-10.554,.159,.049,.457);
  }
  // Rolled posters, guillotine table and banks of paper drawers.
  f.table(59.724,-13.614,0,2.37,1.291);
  for(let j=0;j<4;j++)f.beam(j%2?cloudy:ochre,[59.076,y+.79,-13.17-.186*j],[60.1,y+.79,-13.17-.186*j],.053);
  for(let j=0;j<4;j++)copiers(f,57.678+j*1.162,-17.92);
  for(let j=0;j<8;j++){
    const x=57.544+j*.537;
    box(j%2?'#63908b':navy,x,y+.964,-5.523,.512,1.824,.647,'steel');
    box(metal,x+.165,y+1,-5.86,.038,.177,.029,'steel');
    for(let i=0;i<3;i++)box('#232e37',x,y+1.617+.042*i,-5.853,.273,.013,.018);
  }
  block(59.444,-5.521,4.265,.714,y-.14,y+1.914);
}
export function lowerLobby(f){
  const {y,sign,floor,partition}=f;
  // Service Point directions place Room 024 on the left when leaving
  // the east lift. The public part is the walk-up side of the counter.
  floor(23.68,56.893,-18.6,-5.185,y+.005,'#676867','fleck',.02);
  printRoom(f);
  cross(f,23.6,47.161,-9.36,[[26.12,'Stores',2.162],[33.49,'',1.285],[40.5,'',2.08],[45.471,'Staff',1.78]]);
  long(f,47.161,-18.68,-9.36,[[-12.811,'Stores',2.088]],half);
  long(f,32.65,-9.36,-5.11,[[-7.558,'Staff only',2.141]],half);
  notice(f,41.42,-5.231,pi,'Sherfield    /    Level 0');
  pipes(f,32.959,50.618,-6.031);
  pipes(f,47.33,56.752,-17.157);
  sign('←    024   ·   Print room',52.137,y+1.55,-5.23,2.126,.243,pi);
  for(const x of [36,38.56])f.sofa(x,-5.855,pi,3,'#4a6076');
  f.label(32.65,56.87,-18.7,-5.111,'Sherfield · East basement');
  floor(111.08,131.315,-22.37,-2.18,y+.006,'#938d81','stone',.02);
  cross(f,111,124.668,-9.36,[[115.331,'Staff only',1.716],[119.868,'Stores',1.377]]);
  long(f,124.668,-22.45,-15.821,[[-19.214,'',1.964]],half);
  cross(f,111,131.4,-5.042,[[115.54,'',1.532],[123.441,'',1.482],[128.85,'',1.137]]);
  long(f,113.683,-9.36,-5.042,[[-7.24,'Staff only',1.884]],half);
  partition(123,-11,3.467,3.33);
  // The staff passage stops here. Do not connect the two basements.
  sign('←    h-bar    /    Kokoro',126.939,y+1.718,-5.135,2.19,.273,pi);
  pipes(f,114,131.305,-5.759);
  notice(f,117.51,-9.249,0,'What’s on at h-bar');
  for(const x of [120.18,123.576])f.sofa(x,-5.687,pi,3,'#4c6357');
  f.label(111.11,131.326,-9.314,-5.06,'Sherfield · West basement');
}

function vending(f,x,z,seed){
  const {box,sign,block,y}=f;
  const glass='#98b3bf',cans=['#bc3f36','#728d3d','#4a7c98','#d79227','#23969d'];
  box('#222b34',x,y+.992,z,1.012,1.986,.767,'steel');
  box('#495866',x-.097,y+1.135,z+.391,.738,1.429,.031);
  box('#eef6f9',x-.097,y+1.805,z+.455,.729,.018,.091,'lamp');
  for(let j=0;j<5;j++){
    const b=y+.508+j*.258;
    box('#23262a',x-.1,b,z+.435,.737,.033,.074,'steel');
    for(let k=0;k<6;k++){
      const u=x-.389+k*.117,col=cans[(Math.floor(k/2)+j+seed)%5];
      if(seed)box(col,u,b+.126,z+.439,.103,.182,.061,'gloss',{rz:.048*(k-j)});
      else f.round(col,u,b+.116,z+.44,.046,.181,'gloss');
      if(!f.low)box('#fcf8e7',u,b+.129,z+.481,.079,.043,.009);
    }
  }
  box(glass,x-.096,y+1.137,z+.504,.771,1.44,.017,'glass');
  box('#0e151b',x-.085,y+.208,z+.405,.714,.161,.051);
  box('#464f53',x-.085,y+.309,z+.451,.743,.043,.118,'steel');
  box('#63899a',x+.391,y+1.382,z+.399,.124,.169,.028,'gloss');
  sign(seed?'Snacks':'Drinks',x,y+1.919,z+.408,.83,.124,0,navy);
  for(let j=0;j<12;j++)box(metal,x+.342+(j%3)*.043,y+1.081+Math.floor(j/3)*.05,z+.405,.033,.036,.014);
  block(x,z+.052,1.033,.895,y-.09,y+2.006);
}

function street(f){
  const {box,y,beam,block,sign}=f;
  const a=118.41,b=121.44,x=(a+b)/2,z0=-5.16,z1=.688,z2=3.235;
  const terrain=f.world.heightAt(...f.at(x,z2)),slope=(terrain-y)/(z2-z0);
  const height=z=>y+slope*(z-z0);
  const mid=(z0+z2)/2;
  box('#ada89c',x,height(mid)-.081,mid,b-a,.158,z2-z0,'terrazzo',{rx:-Math.atan(slope)});
  f.surface(a,b,z0,z2,(_,v)=>height(v),'Sherfield · Ayrton Road entrance');
  for(const s of pair){
    const u=x+s*(b-a-.129)/2;
    f.partition(u,(z0+z1)/2,.125,z1-z0,-1.19,3.463,'#eae5d8');
    // The short sloping approach lies under the elevated Walkway.
    beam(metal,[u-s*.09,height(z0)+.882,z0],[u-s*.09,height(z2)+.882,z2],.036);
    for(const v of [-4.93,-2.334,.334,3.122])
      f.round('#667171',u-s*.096,height(v)+.402,v,.024,.944,'steel');
    block(u,(z1+z2)/2,.154,z2-z1,-1.147,.036);
    box('#394f55',x+s*1.051,.216,z1,.555,2.406,.107);
    box('#50706c',x+s*1.05,.283,z1,.466,2.142,.128,'gloss');
    for(const h of [-.811,.067,.554,1.363])box(metal,x+s*1.051,h,z1,.582,.072,.165,'steel');
    block(x+s*1.095,z1,.761,.157,-1.089,1.434);
    box(blue,x+s*.867,.197,z1-.374,.086,2.291,.829);
    box('#91a4a3',x+s*.867,.514,z1-.437,.099,1.159,.434,'gloss');
    box(metal,x+s*.796,.248,z1-.674,.067,.549,.029,'steel');
  }
  box('#eeeada',x,2.165,(z0+z1)/2,b-a,.151,z1-z0+.287,'ceiling');
  box('#e1dfd6',x,1.787,z1,3.093,.775,.206);
  box('#eeeade',x,2.611,z0,b-a,1.112,.157);
  for(const side of pair){
    const u=x+side*1.724;
    box('#cecbbf',u,1.17,2.465,.393,4.562,.555,'stone');
    block(u,2.465,.393,.555,-1.133,3.351);
  }
  sign('Sherfield Building    /    West',x,1.723,z1+.126,2.911,.357);
  sign('Ayrton Road    ↑',x,1.771,z0-.095,2.176,.297,pi);
  sign('Queen’s Lawn    ↑',x,1.756,z0+.107,2.176,.297);
  for(const z of [-3.855,-1.349])box('#fff9de',x,2.053,z,.882,.036,.235,'lamp');
  for(const z of [-.337,-1.598]){
    box('#545c5e',x,height(z)+.008,z,2.277,.019,1.258,'mesh',{rx:-Math.atan(slope)});
  }
}

function cloaks(f){
  const {y,box,beam,sign,block,low}=f;
  // Cloakroom rails on castors, timber registration counters and
  // mixed coat lengths leave a clear route between the bays.
  for(let j=0;j<6;j++){
    const x=137.482+(j%3)*4.21,z=-18.832+Math.floor(j/3)*3.373;
    for(const s of pair){
      const u=x+s*1.657;
      beam(metal,[u,y+.071,z],[u,y+1.855,z],.028);
      box(dark,u,y+.089,z,.052,.071,.814,'steel');
      for(const k of pair)f.round('#232527',u,y+.045,z+.354*k,.049,.048,'steel',{rz:half});
    }
    beam(metal,[x-1.67,y+1.861,z],[x+1.67,y+1.861,z],.03);
    for(let n=0;n<(low?12:19);n++){
      const u=x-1.529+n*(low?.276:.168),len=.894+Math.sin(n*2.177+j)*.226;
      if(!low){
        beam(metal,[u,y+1.86,z],[u,y+1.682,z],.009);
        for(const s of pair)beam(ochre,[u,y+1.701,z],[u,y+1.607,z+s*.226],.013);
      }
      const ink=['#283245','#45433f','#747774','#64413f','#c5a782','#374947'][(n*5+j*j)%6];
      if((j+2*n)%7>0){
        box(ink,u,y+1.636-len*.5,z,.137,len,.482,'cloth',{rx:Math.sin(n)*.073});
        box(ink,u,y+1.643,z,.125,.15,.267,'cloth');
      }
    }
    block(x,z,3.446,.875,y-.12,y+1.911);
  }
  for(let j=0;j<3;j++){
    const x=137.435+j*3.107;
    box('#906848',x,y+.492,-13.424,2.927,.971,.671,'oak');
    box('#f4f0e8',x,y+.998,-13.424,3.095,.066,.838,'stone');
    block(x,-13.424,3.094,.841,y-.116,y+1.043);
    sign(String.fromCharCode(65+2*j)+' – '+String.fromCharCode(66+2*j),x,y+.588,-13.072,1.327,.224);
  }
  sign('Cloakroom',140.541,y+2.714,-13.478,2.431,.331);
  f.label(135.292,147.876,-21.31,-10.93,'Sherfield · Cloakroom');
}

export function westFoyer(f){
  const {y,partition,sign,box,block}=f;
  partition(71.005,-5.16,94.81,.138);
  partition(142.945,-5.16,43.01,.138);
  street(f);
  // Full-length passage behind the Queen’s Tower Rooms.
  for(const [a,b]of [[65.1,111],[43.54,47.18]]){
    for(let x=a+1.163;x<b;x+=3.114)box('#fffaed',x,y+3.563,-8.578,1.481,.044,.149,'lamp');
  }
  cross(f,65.09,109.321,-7.395,[[68.2,'Staff',1.217],[73.38,'',1.061],[79.42,'',1.146],[85.674,'Staff',1.22],
    [91.306,'',1.009],[95.117,'',1.012],[100.54,'',1.131],[105.771,'Staff only',1.264]]);
  for(const u of [65.09,109.321])partition(u,-6.287,.14,2.265);
  notice(f,107.43,-7.528,pi,'Imperial events');
  sign('East stair   ↑',89.455,y+2.907,-8.768,1.952,.281,half);
  sign('Queen’s Tower Rooms    →',76.603,y+2.175,-7.513,2.788,.307,pi);
  // Keep the full depth between the lawn lobby and the two staircases
  // clear. A bronze-framed set of directories stands beside the stair.
  for(const x of [112.977,115.359,123.661,128.891]){
    const z=-5.378;
    box('#795132',x,y+1.571,z,1.844,2.635,.154,'timber');
    const t=x<117?'What’s on':x<126?'Sherfield Building':'Room directory';
    notice(f,x,z-.091,pi,t);
  }
  for(const [x,z]of [[111.59,-19.981],[116.243,-19.981],[124.375,-19.981],[129.071,-19.981]]){
    box('#ece9de',x,y+1.818,z,.389,3.71,.411);
    box('#976844',x,y+.096,z,.408,.235,.438,'timber');
    block(x,z,.421,.442,y-.061,y+3.711);
  }
  for(const [x,z,a]of [[113.946,-20.757,0],[126.691,-20.757,0]]){
    f.sofa(x,z,a,4,'#466b75');
    f.table(x,z+1.255,0,1.438,.634);
  }
  for(let j=0;j<2;j++)vending(f,132.711+j*1.071,-20.862,j);
  sign('West lifts    ↑',119.146,y+2.973,-13.683,2.112,.304,pi);
  sign('Queen’s Lawn    ↑',119.146,y+2.973,-13.647,2.112,.304);
  sign('←    h-bar   /   Level 0',127.36,y+3.027,-16.652,2.862,.297,pi);
  sign('West entrance    ·    Level 1',124.287,y+2.566,-5.64,2.95,.309,pi);
  f.label(111.102,131.408,-21.35,-5.159,'Sherfield · West foyer');
  // Westward return under the hall. The public plan shows cellular
  // rooms, two passages and a toilet block around this end of the foyer.
  long(f,134.794,-21.39,-5.16,[[-17.936,'',1.694,true],[-11.547,'Cloakroom',2.453,true],
    [-7.899,'',1.935,true]],-half);
  cross(f,134.8,164.45,-9.311,[[137.681,'',1.77,true],[143.782,'',1.43,true],
    [152.937,'',1.51,true],[160.721,'Staff only',1.814]],'#fbf9ef');
  cross(f,147.961,164.45,-14.271,[[150.151,'Toilets',1.228],[153.671,'Accessible WC',1.322],
    [158.554,'',1.21],[162.617,'Staff only',1.51]]);
  long(f,147.961,-21.39,-14.271,[[-18.981,'Staff',1.271]]);
  long(f,156.976,-14.271,-9.31,[[-11.511,'',1.513]]);
  for(let j=0;j<4;j++)f.sofa(143.132+j*3.535,-5.848,pi,3,j%2?'#476679':'#78664e');
  notice(f,152.951,-14.154,0,'Visitor information');
  cloaks(f);
}

export function eastFoyer(f){
  const {partition,sign,glaze,y}=f;
  long(f,62.169,-21.39,-5.16,[[-17.953,'Staff',1.287],[-8.721,'West foyer',1.897,true]]);
  partition(63.619,-10.125,2.938,.124);
  for(const x of [64.427,68.232])sign('Queen’s Tower Rooms    ↑',x,y+2.717,-8.819,2.034,.279,-half);
  cross(f,23.6,47.292,-10.743,[[26.634,'Staff',1.478],[31.529,'',1.043],[38.472,'',1.647],[45.221,'',1.326]]);
  long(f,47.292,-21.39,-10.743,[[-17.616,'',1.533,true],[-12.783,'Toilets',1.314]],half);
  cross(f,23.6,47.292,-19.219,[[28.253,'Showers',1.298],[31.761,'Accessible WC',1.141],[36.964,'Toilets',1.432],
    [40.164,'',1.254],[44.86,'',1.076]]);
  cross(f,23.6,45.338,-6.951,[[27.987,'',1.514],[36.435,'Staff',1.391],[41.173,'',1.235]]);
  partition(45.338,-6.037,.137,1.85);
  long(f,57.24,-21.39,-11.386,[[-17.714,'Staff',1.311],[-13.45,'Showers',1.133]]);
  partition(59.712,-11.386,4.946,.148);
  // A glazed waiting room facing the internal passage.
  glaze(45.328,-15.104,-half,3.947);
  glaze(35.935,-16.973,pi,18.789);
  glaze(26.611,-13.849,half,6.348);
  glaze(45.335,-11.063,-half,.638);
  f.door(45.328,-12.255,half,1.779,'Waiting area');
  f.floor(26.657,45.267,-16.892,-10.814,y+.004,'#596466','carpet',.018);
  for(let j=0;j<5;j++){
    f.sofa(28.558+3.533*j,-16.288,0,3,j%2?'#a3714c':'#46727d');
    f.table(28.558+3.533*j,-14.894,0,1.51,.583);
  }
  f.label(26.676,45.271,-16.87,-10.799,'Sherfield · East waiting area');
  notice(f,48.831,-5.281,pi,'Sherfield   /   East');
  sign('East stair    ↑',53.671,y+2.762,-9.839,2.111,.274);
  sign('West foyer   →',59.631,y+1.723,-11.265,1.832,.278);
  f.label(47.36,61.966,-21.311,-5.19,'Sherfield · East lobby');
}

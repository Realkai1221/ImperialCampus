// Two doors into the Senior Common Room, the ACEX stair opposite its
// eastern door and the shallow public vestibule of William Penney.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts } from './geom.js';
import { automaticDoor, swingDoors } from './doors.js';
import { contacts } from './contact.js';

export const roomBounds=[61.4,93.99,15.07];
const DUSK='#28343d', ALLY='#b2b6ad', DARK='#292c31', BLUE='#1e395f', WHITE='#e5e3dd';
const ACE=82.87, START=4.66, GO=.291, RISE=.151, TOP=START+13*GO, UPPER=13*RISE;
const PENNEY=46.66, SILL=.143, FLAT=2.847;
const approach=1.893-.35+.0001;

// Preserve the original ground storey and roof traces. Only set back the
// walls crossing the new lobbies, both in the render and collision meshes.
export function labCuts(data,b,f) {
  const r=b.r[0],at=(u,v)=>{const {x,z}=f.at(u,0,v);return [x,z];};
  if(r[0]===-28.5&&r[1]===-61.2&&b.m===9.2) {
    // The Penney roof overlaps the lobby and was given a solid footprint
    // all the way down. Keep the roof and its collision on the upper floor.
    for(const c of data.colliders||[]) {
      if(c.p.length!==r.length||!c.p.every((x,i)=>x===r[i]))continue;
      const top=c.b+c.h;
      c.b=b.b+b.m;
      c.h=top-c.b;
    }
    return true;
  }
  let inset;
  if(r[0]===-101&&r[1]===-88.5&&r[38]===-35.8) {
    inset=r.slice();
    inset.splice(38,4,...at(80.031,13.34),...at(85.82,13.34));
  } else if(r[0]===-102.6&&r[1]===-93&&r[88]===-35.8) {
    inset=r.slice();
    inset.splice(86,8,...at(80.096,13.472),...at(85.644,13.472));
  } else if(r[0]===-28.3&&r[1]===-68.2&&r[22]===3.3) {
    inset=r.slice();
    inset.splice(24,0,...at(43.55,3.388),...at(43.53,7.95),...at(48.948,7.95),...at(48.946,3.522));
  } else return false;
  const level=f.Y-.182;
  const replacement={...b,r:[inset]};
  b.walkwayShell=b.m?[replacement]:[{...b,h:level-b.b},{...replacement,m:level-b.b}];
  if(data.colliders)data.colliders=data.colliders.flatMap(c=>{
    if(c.p.length!==r.length||!c.p.every((x,i)=>x===r[i]))return [c];
    return [{...c,h:level-c.b},{...c,p:inset,b:level,h:c.b+c.h-level}];
  });
  return true;
}

export function labLevel(u,v) {
  if(v<approach)return 0;
  if(Math.abs(u-PENNEY)<2.21)return SILL*THREE.MathUtils.clamp((v-approach)/(FLAT-approach),0,1);
  if(Math.abs(u-ACE)>2.421||v<START)return 0;
  return Math.min(13,Math.floor((v-START)/GO)+1)*RISE;
}

function point(f,u,v) {
  const {x,z}=f.at(u,0,v);
  return [x,z];
}
function block(f,u,v,w,d,lo=-.36,hi=3.16){
  f.world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>point(f,u+i*w*.5,v+j*d*.5)),f.Y+lo,f.Y+hi);
}
function screen(f,u,v,h,half,opening,col,name) {
  const {box,glass,world}=f;
  const side=(half-opening/2);
  for(const sign of [-1,1]){
    const x=u+sign*(half-side*.5);
    block(f,x,v,side,.17,h-.32,h+2.83);
    box('#88a7aa',x,h+1.107,v,side,2.203,.023,glass);
    for(const y of [.082,2.157])box(col,x,h+y,v,side,.144,.113);
    for(const p of [half-.038,opening/2+.038])box(col,u+sign*p,h+1.128,v,.076,2.256,.139);
    for(const height of [1.057,1.416])for(let j=0;j<9;j++){
      box('#e8e6db',x+side*(j-4)/10,h+height,v-.021,.023,.023,.011);
    }
  }
  box(col,u,h+2.244,v,half*2,.196,.189);
  box('#303235',u,h+2.19,v-.096,.251,.087,.096);
  box('#90a3ac',u,h+.006,v,opening,.012,.191);
  automaticDoor(world,f.group,{centre:point(f,u,v),axis:[Math.cos(f.a),-Math.sin(f.a)],
    sill:f.Y+h,width:opening,height:2.138,name,frame:col});
}

export function aceSteps(f){
  const {box,at,spur,path,glow,sign,glass,world}=f;
  const width=2.015, finish=13.053;
  const white='#dedfdc',metal='#bbbeb9';
  const branch=spur(ACE);
  branch.path(-2.91,-approach,1.18/2);
  const inside=path(ACE-width,ACE+width,(finish-2.63)/2,false,(finish+2.63)/2,true);
  const other=world.walkwayRoom;
  world.walkwayRoom=(x,z)=>inside(x,z)?'ACE Extension':other?.(x,z);
  screen(f,ACE,2.685,0,width,1.18,'#303437','ACEX · outer doors');
  screen(f,ACE,10.04,UPPER,width,1.24,metal,'ACEX · upper doors');
  box('#a7a8a3',ACE,-.111,(2.62+START)/2,width*2,.222,START-2.62);
  box('#393a37',ACE,.006,3.294,2.496,.012,1.009);
  for(let i=0;i<21;i++)box('#727675',ACE,.014,2.801+i*.049,2.492,.006,.014);
  box('#9d9e94',ACE,UPPER-.199,(TOP+finish)/2,width*2,.398,finish-TOP);
  box('#474a4c',ACE,.591,(TOP+finish)/2,width*2,1.38,finish-TOP);
  const lintel='#cfceca';
  box(lintel,ACE,2.748,2.716,6.169,.824,.383);
  box('#35383b',ACE,2.729,2.511,2.849,.429,.059);
  sign('ACE Extension',ACE,2.729,2.475,2.422,.373,'#313639');
  for(const s of [-1,1]){
    const u=ACE+s*(width+.064);
    box('#767674',ACE+s*2.558,1.42,2.866,1.011,2.84,.48);
    box(lintel,ACE+s*2.558,1.457,2.604,1.007,2.91,.048);
    block(f,ACE+s*2.558,2.791,1.083,.426);
    box(white,u,2.354,7.815,.128,4.709,10.584);
    block(f,u,7.814,.128,10.58,-.426,4.801);
    box('#4f5250',u-.073*s,.08,3.724,.043,.16,2.12);
    box('#4f5250',u-.073*s,UPPER+.08,10.688,.043,.16,4.691);
    box('#626968',ACE+s*width,1.514,3.865,.048,1.077,1.089);
  }
  f.print('route',ACE-width+.038,1.507,3.846,.82,.998,Math.PI/2);
  f.print('board1',ACE+width-.036,1.507,3.846,.988,.911,-Math.PI/2);
  // Thirteen distinct risers. Side rails and paired central rails follow
  // the same pitch as the walking surface, leaving two usable channels.
  for(let j=0;j<13;j++){
    const h=(j+1)*RISE,v=START+(j+.5)*GO;
    box('#43484a',ACE,h*.5-.082,v,width*2,h+.164,GO);
    box('#cac5a9',ACE,h-.023,v-GO*.5-.003,width*2,.033,.008);
    box('#e7c252',ACE,h+.002,v-GO*.5+.029,width*2,.004,.058);
    for(const s of [-1,1])box('#353538',ACE+s*1.995,h+.05,v,.04,.102,GO);
  }
  const len=13*GO, angle=-Math.atan2(UPPER,len);
  const pole=CYL(.022,.022,.974,9);
  for(const u of [ACE-width+.132,ACE-.091,ACE+.091,ACE+width-.132]){
    for(const y of [.51,.953]){
      const rail=BOX.clone().scale(.053,.052,Math.hypot(len,UPPER)).rotateX(angle);
      f.walls.push(part(rail,metal,{...at(u,UPPER*.5+y,(START+TOP)/2),ry:f.a}));
      rail.dispose();
    }
    for(let j=0;j<=4;j++){
      const p=at(u,.482+j*UPPER*.25,START+j*len*.25);
      f.walls.push(part(pole,metal,p));
    }
    for(const [v,h]of [[START-.153,0],[TOP+.153,UPPER]])box(metal,u,h+.953,v,.051,.055,.32);
  }
  block(f,ACE,(START+TOP)/2,.247,len+.445,0,UPPER+1.066);
  for(const s of [-1,1])block(f,ACE+s*(width-.12),(START+TOP)/2,.24,len+.393,0,UPPER+1.066);
  box('#ced1ce',ACE,3.036,3.751,4.043,.194,2.4);
  box(white,ACE,4.763,8.922,4.164,.192,8.517);
  box('#ecebe4',ACE,3.855,4.883,4.092,1.812,.087);
  box('#d5d4ca',ACE,UPPER+2.487,10.04,width*2,.327,.118);
  box('#f2f2e9',ACE,UPPER+1.34,finish,width*2,2.694,.111);
  block(f,ACE,finish,4.14,.143,0,4.959);
  for(const v of [3.847,6.56,9.16,11.617]){
    const h=v<4?2.931:4.656;
    box('#fff9e6',ACE,h,v,1.179,.042,.279,glow);
    for(const s of [-1,1]) box('#a5a5a0',ACE+s*.626,h+.006,v,.032,.051,.287);
  }
  box('#4b5657',ACE,UPPER+1.28,finish-.091,3.914,2.56,.082);
  for(let i=0;i<4;i++) {
    const u=ACE+(.5+i-2)*.96;
    box('#9badb1',u,UPPER+1.288,finish-.138,.931,2.51,.017,glass);
    box('#748584',u,UPPER+1.288,finish-.136,.923,2.484,.038);
    for(let j=0;j<6;j++)box('#99a8a6',u,UPPER+2.166+j*.061,finish-.17,.93,.033,.027);
  }
  sign('ACE Extension',ACE,UPPER+1.558,finish-.189,2.214,.337,BLUE);
}

export function penney(f) {
  const {box,spur,path,glass,glow,sign}=f;
  const u=PENNEY, width=2.097;
  const end=7.386;
  spur(u).path(-FLAT-.22,-approach,.595,true,0,true);
  const inside=path(u-width,u+width,(end-FLAT)/2,false,(end+FLAT)/2,true);
  const w=FLAT-approach;
  const ramp=BOX.clone().scale(2.655,.094,Math.hypot(SILL,w)).rotateX(-Math.atan2(SILL,w));
  f.walls.push(part(ramp,'#afa997',{...f.at(u,SILL/2-.047,(FLAT+approach)/2),ry:f.a}));
  ramp.dispose();
  box('#decaaa',u,SILL-.091,(end+FLAT)/2,width*2,.182,end-FLAT);
  box('#e5dfd5',u,2.851,(end+FLAT)/2,width*2,.203,end-FLAT);
  screen(f,u,2.986,SILL,width,1.19,'#636764','William Penney Laboratory · outer doors');
  const old=f.world.walkwayRoom;
  f.world.walkwayRoom=(x,z)=>inside(x,z)?'William Penney Laboratory':old?.(x,z);
  for(const s of [-1,1]){
    const x=u+(width+.037)*s;
    box('#e3d8ca',x,1.528,5.113,.081,3.056,4.603);
    block(f,x,5.11,.1,4.593);
    box('#695849',x-.056*s,.196,5.108,.041,.158,4.556);
    box('#ffe9be',u+1.251*s,2.716,4.013,.278,.042,.89,glow);
  }
  box('#b9aba0',u,1.497,end,width*2,2.983,.14);
  box('#e3d9ca',u,1.471,5.433,width*2,2.936,.194);
  block(f,u,5.417,width*2,.186);
  // Public vestibule only. The glazed slot and card reader belong to the
  // closed 900 mm timber leaf, not to a second opening into the lab.
  box('#583c26',u,1.253,5.283,1.901,2.254,.137);
  for(const d of [-1,1]){
    box('#ac764b',u+d*.453,1.232,5.181,.89,2.158,.076);
    box('#ba8253',u+d*.453,2.545,5.168,.89,.48,.095);
  }
  box('#503e31',u+.292,1.372,5.138,.229,1.63,.032);
  box('#344653',u+.292,1.372,5.118,.185,1.596,.021);
  box('#9a978d',u+.382,2.329,5.084,.541,.111,.151);
  box('#918e83',u-.086,1.191,5.058,.041,.53,.055);
  for(const x of [u+.937,u-1.29]){
    box('#444745',x,SILL+1.35,2.857,.176,.261,.083);
    for(let i=0;i<6;i++)box('#acb0a6',x,SILL+1.392+.009*i,2.809,.123,.004,.012);
    box('#373836',x,SILL+1.1,2.854,.101,.171,.094);
    box('#cc6c4d',x,SILL+1.149,2.797,.055,.011,.021,glow);
  }
  box('#a33b36',u-1.929,.784,4.369,.224,.846,.255);
  box('#393635',u-1.929,1.246,4.369,.258,.093,.227);
  for(const [a,b]of [[38.6,u-width],[u+width,56]]) {
    const w=b-a,n=Math.ceil(w/1.545);
    box('#5c6360',(a+b)/2,1.371,3.154,w,2.762,.097);
    for(let i=0;i<n;i++){
      const x=a+w*(i+.5)/n;
      box('#afc2be',x,1.343,2.712,w/n-.041,2.42,.022,glass);
      box('#666b66',x-w*.5/n,1.353,2.724,.063,2.709,.167);
      for(const h of [.13,2.412,2.631])box('#797972',x,h,2.734,w/n,.098,.166);
      for(let j=0;j<9;j++)box('#838987',x,.813+.086*j,3.079,w/n,.033,.019);
    }
    for(const x of [a,b])box('#76746c',x,1.39,2.926,.094,2.78,.484);
  }
  box('#c6c6c0',47.31,2.849,2.698,17.399,.639,.214);
  box(BLUE,u,2.818,2.557,4.913,.483,.084);
  sign('William Penney Laboratory',u,2.818,2.503,4.697,.411,BLUE);
}


function scrDoors(f,u,east,aisle) {
  const {box,print,world}=f;
  const centre=-2.749;
  f.spur(u).path(aisle-.35+.0001,3.119,.725);
  for(const s of [-1,1])box(DUSK,u+.773*s,1.137,centre,.096,2.274,.153);
  box(DUSK,u,2.328,centre,1.622,.363,.123);
  box('#d89248',u,2.35,centre+.073,1.542,.291,.023);
  print('scr',u,2.35,centre+.096,1.5,.303);
  print('scr',u,2.35,centre-.076,1.5,.303,Math.PI);
  box('#85847a',u,.009,centre,1.446,.018,.15);
  box('#343433',u,.004,centre-1.01,1.633,.013,1.914);
  block(f,u,centre,1.611,.129,2.146,3.13);
  swingDoors(world,f.group,{centre:point(f,u,centre),axis:[Math.cos(f.a),-Math.sin(f.a)],sill:f.Y,
    width:1.45,height:2.146,frame:DUSK,bothWays:east,name:'Senior Common Room · '+(east?'east':'west')});
}

export function seniorRoom(f,aisle) {
  const {box,print,sign,at,glow,glass,low,world}=f;
  const [a,b,d]=roomBounds,w=b-a,mid=(a+b)/2,depth=d-2.667,centre=-d+depth*.5;
  const west=89.55;
  const inside=f.path(a,b,depth*.5,false,centre);
  const before=world.walkwayRoom;
  world.walkwayRoom=(x,z)=>inside(x,z)?'Senior Common Room':before?.(x,z);
  const shadows=contacts(),shade=(x,v,w,d,s=.39)=>shadows.shade((u,v)=>point(f,u,v),f.Y,x,v,w,d,s,low?3:6);

  // The two surveyed entrances share a continuous room. Leave a long clear
  // aisle in front of the tables and a path down to the catering counter.
  box('#897e75',mid,-.065,centre,w,.13,depth+.15);
  box('#e5e3df',mid,2.918,centre,w,.129,depth+.28);
  for(const x of [a,b]){
    box('#dbd5c9',x,1.425,centre,.137,2.892,depth+.15);
    box('#423e3b',x+(x===a?.073:-.073),.056,centre,.041,.112,depth);
  }
  box('#dcdbd6',mid,1.475,-d,w,2.947,.125);
  box('#464341',mid,.071,.082-d,w,.141,.051);
  box('#d3d3ce',mid,2.824,-2.706,w,.637,.222);
  box('#707371',mid,2.513,-2.657,w,.061,.183);
  for(const [l,r]of [[a,ACE-.725],[ACE+.725,west-.725],[west+.725,b]]) {
    const n=Math.ceil((r-l)/1.347),pitch=(r-l)/n;
    block(f,(l+r)/2,-2.726,r-l,.132);
    for(let i=0;i<n;i++){
      const x=l+pitch*(i+.5);
      box('#7b9296',x,1.268,-2.73,pitch-.036,2.486,.023,glass);
      box('#858e8c',x-pitch*.5,1.262,-2.73,.057,2.52,.125);
      for(const h of [.082,2.466])box('#777e7a',x,h,-2.73,pitch,.091,.132);
      const dots=low?5:10;
      for(let k=0;k<dots;k++)box('#2c3130',x+pitch*((k+.5)/dots-.5),1.327,-2.712,.034,.034,.011);
      if(x<70.5)box('#9cbaa9',x,1.102,-2.945,pitch-.053,2.157,.043);
    }
  }
  // High white cornice and dark curved underside over the main entrance.
  for(let i=0;i<20;i++){
    const t=i/20,x=84.22+(b-84.22)*(t+.025);
    const d=.462+.638*Math.sin((t+.025)*Math.PI);
    box('#373434',x,2.575,-2.694+.5*d,(b-84.22)/20+.006,.102,d);
    box('#dad8cc',x,2.882,-2.694+d,(b-84.22)/20+.014,.57,.128,
      f.walls,-.207*Math.cos((t+.025)*Math.PI));
    if(i%3===1)glow.push(part(CYL(.072,.081,.032,11),'#f0e7c0',at(x,2.518,-2.699+.692*d)));
  }
  scrDoors(f,ACE,true,aisle);scrDoors(f,west,false,aisle);
  for(const x of [ACE+1.13,west-1.12]){
    f.walls.push(part(CYL(.1,.115,.519,10),'#ac3731',at(x,.344,-3.177)));
    box('#493a36',x,.671,-3.177,.154,.125,.095);
    box('#9d4638',x,1.243,-2.901,.227,.346,.013);
    block(f,x,-3.162,.238,.252);
  }
  // A folding board by the entrance, just clear of the open door leaf.
  const board=west+1.381;
  box('#836142',board,.447,-2.27,.497,.733,.071);
  print('coffee',board,.455,-2.221,.434,.636);
  for(const s of [-1,1]){
    box('#715236',board+s*.228,.429,-2.253,.031,.856,.074);
    box('#745739',board+s*.228,.049,-2.388,.049,.092,.322);
  }
  block(f,board,-2.305,.508,.333);

  // Diffusing blinds along the far windows preserve depth behind the tables.
  for(let i=0;i<18;i++){
    const x=67.93+i*1.466;
    box('#404e50',x,1.572,-14.916,1.461,1.848,.091);
    box(i%3===0?'#a4b7be':'#b5c5c5',x,1.592,-14.835,1.389,1.721,.057);
    const y=2.121+.194*Math.cos(i*5.57);
    box('#d0d1c6',x,(2.475+y)/2,-14.759,1.339,2.475-y,.034);
    box('#82847e',x,y,-14.741,1.343,.026,.056);
    box('#706f69',x,.737,-14.742,1.472,.063,.198);
    if(!low)for(let j=0;j<6;j++)box('#96a7a7',x,.914+j*.177,-14.787,1.386,.022,.035);
  }
  for(let i=0;i<5;i++){
    const x=62.328+i*7.445;
    box('#cbc9bd',x,2.781,centre,.423,.196,depth);
    box('#d4cfc4',x,1.345,-8.949,.55,2.69,.551);
    box('#545450',x,.075,-8.949,.588,.15,.574);
    block(f,x,-8.949,.56,.553);
    shade(x,-8.949,1.75,1.726,.56);
  }
  for(let j=0;j<5;j++)for(let i=0;i<11;i++){
    const x=a+1.442+2.958*i,v=-3.97-2.406*j;
    box('#bdbcb6',x,2.834,v,1.312,.05,.62);
    if((i+j)%5===0){
      box('#666b6a',x,2.799,v,1.28,.034,.506);
      for(let k=0;k<6;k++)box('#b6b8ab',x,2.781,v+(k-2.5)*.072,1.248,.025,.031);
    } else box('#fff6df',x,2.797,v,1.227,.031,.509,glow);
  }
  for(let i=0;i<19;i++) box('#afb0a9',mid,2.844,-3-i*.61,w,.026,.018);

  // Rounded plywood shells and powder-coated tubular legs. Each chair has
  // a small, deterministic offset from the nominal table grid.
  function chairPanel(w,h,t,r) {
    const s=new THREE.Shape();
    s.moveTo(-w/2+r,-h/2);
    s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
    s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
    s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
    s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    return new THREE.ExtrudeGeometry(s,{depth:t,curveSegments:low?1:4,bevelEnabled:false}).translate(0,0,-t/2);
  }
  const shell=chairPanel(.431,.372,.022,.059).rotateX(.134);
  const base=chairPanel(.438,.434,.035,.061).rotateX(-Math.PI/2);
  const legs=CYL(.013,.013,1,low?5:8);
  function chair(x,v,k,cover) {
    const twist=.141*Math.sin(x*7.75-v*1.54);
    const ang=twist+(k<0?Math.PI:0);
    const draw=(geom,colour,u,y,d,h=1)=>{
      const centre=at(x+Math.cos(ang)*u+Math.sin(ang)*d,y,v-Math.sin(ang)*u+Math.cos(ang)*d);
      f.walls.push(part(geom,colour,{...centre,ry:f.a+ang,sy:h}));
    };
    draw(base,cover,0,.467,0);
    draw(shell,cover,0,.697,.218);
    for(const o of [-1,1]){
      draw(legs,'#888b85',o*.175,.324,.185,.636);
      draw(legs,'#878783',o*.175,.23,-.163,.459);
    }
  }
  function table(x,v,reversed) {
    const metal='#767773',cover=reversed?'#deded4':'#dfdaca';
    box('#b9aa97',x,.714,v,1.555,.064,.857);
    box('#e7e8df',x,.759,v,1.558,.026,.86);
    for(const m of [-1,1])for(const k of [-1,1]){
      const cx=x+.393*m+.042*Math.sin(v*1.34+x*4.6+k);
      const cv=v+k*(.643+.114*Math.sin(x*10.2+v*1.23+m*k*2.5));
      box(metal,x+.681*m,.354,v+k*.333,.051,.705,.051);
      chair(cx,cv,k,cover);
    }
    if(reversed){
      box('#94775c',x,.825,v,.151,.124,.111);
      box('#e6e5dc',x,.904,v,.128,.091,.072);
    }
    block(f,x,v,1.642,1.775);
    shade(x,v,2.44,2.85);
  }
  for(const x of [69.86,72.687,75.47,78.323,81.09,84.94,87.771,90.736]) {
    for(const v of [-11.116,-13.77])table(x,v,Math.floor(x+v)%2===0);
    if(x>71.5&&x<89.4)table(x,-7.145,x<76);
  }
  shell.dispose();base.dispose();
  // Framed posters on the return walls. The tables stop short of the route
  // between doors and the counter. A few table caddies pick up the light.
  for(let i=0;i<3;i++){
    const v=-5.844-3.23*i;
    box('#665848',b-.108,1.625,v,.081,1.225,.978);
    box('#e7ded1',b-.163,1.625,v,.044,1.181,.941);
    sign(3+i,b-.19,1.625,v,.688,.919,BLUE,-Math.PI/2);
  }
  // High stools and a narrow worktop along the viewing window.
  for(let i=0;i<8;i++){
    const x=71.66+i*1.167;
    box('#a99376',x,1.005,-3.111,1.167,.079,.468);
    box(DARK,x,.513,-3.124,.044,1.021,.056);
    f.walls.push(part(CYL(.198,.188,.076,11),'#704d34',at(x,.711,-3.655)));
    for(const m of [-1,1])for(const n of [-1,1])box('#353938',x+.107*m,.353,-3.655+.106*n,.025,.707,.026);
  }
  block(f,75.734,-3.395,9.361,.974);
  shade(75.734,-3.444,10.554,1.727);

  // A short servery by the end of the carpet. Brown trays, a pan shelf
  // and separate stainless bases sit beneath a circular recessed soffit.
  for(let i=0;i<2;i++){
    const v=-6.65-5.214*i;
    box('#605f58',63.348,.444,v,1.285,.881,4.382);
    box('#898b84',63.423,.492,v,1.204,.693,4.324);
    box('#a9aaa2',63.464,.925,v,1.357,.086,4.48);
    box('#b9ada1',64.212,.882,v,.42,.044,4.423);
    box('#394247',62.805,1.886,v,.066,.739,3.395);
    print('coffee',62.843,1.875,v,1.277,.701,Math.PI/2);
    block(f,63.341,v,2.304,4.51);
    for(let j=0;j<5;j++){
      const z=v+.67*(j-2);
      box('#616564',63.723,.984,z,.625,.077,.548);
      box(j%2?'#bf8e5d':'#b6bd87',63.736,1.016,z,.54,.059,.469);
    }
    for(const s of [-1,1])box('#858880',63.79,1.237,v+s*1.917,.036,.608,.044);
    box('#9ba8aa',63.911,1.326,v,.026,.371,3.878,glass);
    box('#6f7373',63.831,1.547,v,.498,.064,4.041);
  }
  f.walls.push(part(CYL(2.412,2.447,.123,low?16:28),'#d3d0ca',at(65.334,2.684,-9.056)));
  sign('SCR Restaurant',65.15,2.36,-9.176,2.642,.324,'#353837',Math.PI/2);
  box('#2f3231',65.111,2.364,-9.176,.066,.353,2.716);
  for(const v of [-8.21,-10.11])box(ALLY,65.102,2.578,v,.025,.194,.026);
  block(f,61.757,-9.183,.663,11.91);
  f.group.add(shadows.mesh('Senior Common Room · contact shadows'));
}

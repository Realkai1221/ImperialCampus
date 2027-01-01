// Sherfield 0, looking west from the stairs. The basement plan gives
// the returns of the servery, the pub counter and the two runs of booths.
const P=Math.PI,R=P/2,sides=[-1,1];
const oak='#c1986d',walnut='#865939',ply='#d3ae80',wood='#664330';
const steel='#b8bcbb',iron='#373839',green='#738449',linen='#f5f2e8';
const cream='#ebe7dd',sage='#506d53',light='#fff0c9',ink='#222725';

function base(f,x,z,w,d,h,a=0) {
  f.block(x,z,w,d,f.y-.13,f.y+h,a);
  f.shade(x,f.y+.008,z,w+.32,d+.33,.52,a);
}

// Recessed fittings in the otherwise plain service ceilings.
function strip(f,x,z,w=1.18) {
  const y=f.y+f.h;
  f.box('#a7aaa8',x,y-.031,z,w,.066,.332,'steel');
  f.box('#fffae9',x,y-.067,z,w-.067,.019,.275,'lamp');
  if(!f.low)f.box(steel,x,y-.081,z,w-.032,.012,.022,'steel');
}

function pendant(f,x,z,r=.188) {
  const {y,h,box,round,low}=f;
  const top=h-.566;
  box(iron,x,y+h-.28,z,.016,.56,.016,'steel');
  round('#272827',x,y+top-.102,z,r,.235,'paint');
  round(light,x,y+top-.221,z,r-.019,.009,'lamp');
  if(!low){
    round(iron,x,y+top+.048,z,.042,.079,'steel');
    round('#bb8c50',x,y+top-.2,z,r+.002,.012,'steel');
  }
}

function rooms(f) {
  const {y,h,box,sign,door,partition,glaze,floor,label}=f;
  const across=(l,r,z,col=cream)=>partition((l+r)*.5,z,r-l,.138,y,h,col);
  const along=(x,l,r,col=cream)=>partition(x,(l+r)*.5,.138,r-l,y,h,col);
  // Keep the 2 m approach from the west core open across both thresholds.
  along(131.4,-22.45,-7.74);
  along(131.4,-5.46,-2.1);
  door(131.4,-6.6,-R,2.28,'h-bar    ·    Kokoro',iron);
  floor(131.48,140,-17.92,-2.1,y+.002,'#aea89a','stone',.008);
  floor(140,164.43,-17.92,-16.05,y+.002,'#aea89a','stone',.008);
  glaze(140,-3.67,-R,3.14);
  door(140,-6.6,-R,2.72,'h-bar',wood);
  along(140,-10.05,-7.96,sage);
  glaze(140,-11.4,-R,2.7);
  along(140,-16.05,-12.75);
  sign('Kokoro   /   h-bar',139.89,y+1.61,-9,1.68,.241,-R,ink,light);
  sign('Meeting rooms    ←',139.89,y+1.36,-9,1.68,.203,-R,ink,cream);
  sign('Sherfield    ·    Level 0',131.51,y+1.6,-4.22,1.86,.229,R);
  sign('Toilets   ·   H008    →',140.11,y+1.53,-8.96,1.66,.208,R);
  // Waiting bay off the landing. The corner of the glazed screen is
  // visible through the entrance from the restaurant.
  for(const x of [133.57,136.13])f.sofa(x,-2.756,P,3,'#637568');
  box(walnut,135.008,y+1.52,-2.272,5.62,.937,.098,'timber');
  box('#34473e',135.008,y+1.52,-2.332,5.507,.822,.03,'paint');
  sign('h-bar',135.008,y+1.578,-2.382,1.82,.429,P,'#34473e',light);
  sign('POSTGRADUATES    /    STAFF',135.008,y+1.262,-2.382,2.74,.16,P,'#34473e',cream);
  for(const x of [132.84,135.71,138.35])strip(f,x,-5.71);
  // Toilets on the east of the short cross passage. Keep the WCs closed.
  across(131.4,137,-7.96);
  across(131.4,137,-16.05);
  let end=-16.05;
  for(const [z,w,t] of [[-14.85,1.15,'Accessible WC'],[-12.165,1.083,'Men'],[-9.374,1.083,'Women']]) {
    along(137,end,z-w/2);
    door(137,z,R,w,t,'#565e63',false);
    sign(t,137.115,y+1.548,z-w/2-.411,.634,.165,R);
    end=z+w/2;
  }
  along(137,end,-7.96);
  for(const z of [-9.47,-12.47,-15.47])strip(f,138.52,z);
  across(140,164.45,-16.05);
  for(let i=0;i<11;i++)strip(f,132.83+i*2.969,-16.96);

  // Two bookable rooms off the return passage, set up as the boardroom
  // and classroom shown in the venue's two capacity configurations.
  const hall=-17.92,divider=138.01,staff=147.92;
  along(divider,-22.45,hall);
  along(staff,-22.45,hall);
  across(131.4,136.04,hall);
  door(136.73,hall,0,1.38,'H008A',walnut);
  across(137.42,138.46,hall);
  door(139.15,hall,0,1.38,'H008B',walnut);
  across(139.84,staff,hall);
  sign('H008A     /     H008B',135.48,y+1.554,-16.153,2.152,.215,P);
  floor(131.46,staff,-22.44,hall,y+.003,'#6a6661','carpet',.008);
  label(131.46,divider,-22.44,hall,'H008A · H-Bar Rooms');
  label(divider,staff,-22.44,hall,'H008B · H-Bar Rooms');
  for(const x of [131.56,138.148]) {
    box('#333638',x,y+1.541,-20.272,.103,1.134,1.945,'paint');
    box('#283d54',x+.059,y+1.549,-20.272,.023,1.043,1.854,'gloss');
    box('#c1d1c1',x+.081,y+1.024,-19.434,.012,.008,.018,'lamp');
    box(iron,x+.118,y+.774,-20.272,.215,.05,.61,'steel');
  }
  f.table(134.629,-20.3,0,4.188,1.071,linen);
  for(const side of sides)for(let i=0;i<6;i++){
    const x=134.629+(i-2.5)*.689;
    f.chair(x,-20.3+side*.757,side>0?0:P,'#495d68','sled');
    if(i%2===0)box('#535657',x+.147,y+.743,-20.3,.25,.014,.115,'steel');
  }
  for(const side of sides)f.block(134.629,-20.3+side*.775,4.094,.44,y-.11,y+.94);
  for(let i=0;i<6;i++)f.desk(140.027+i*1.359,-20.586,R,3,{pitch:.889,ink:'#4f6769',seed:17+i});
  for(const x of [133.21,136.11,139.54,142.4,145.62])
    for(const z of [-19.051,-21.29])strip(f,x,z);
  // Flush service fronts, with a view from the passage into the prep room.
  across(staff,149.05,hall);
  door(149.72,hall,0,1.34,'Kitchen',iron,false);
  across(150.39,151.11,hall);
  glaze(153.41,hall,0,4.6);
  across(155.71,158.15,hall);
  door(158.77,hall,0,1.24,'Store',iron,false);
  across(159.39,164.45,hall);
  along(156.79,-22.45,hall);
  sign('Refuge',163.013,y+1.51,-17.812,.897,.219,0,'#376648');
  box('#438050',163.439,y+1.12,-17.796,.163,.25,.119);
  box('#243533',163.439,y+1.119,-17.721,.077,.132,.032);
  floor(147.98,156.77,-22.45,hall,y+.004,'#bfbdb0','stone',.008);
  for(const x of [149.07,151.98,154.89])strip(f,x,-20.09);
  for(const [x,z,w] of [[152.41,-21.82,7.81],[152.85,-19.881,4.876]]){
    box('#848886',x,y+.426,z,w,.84,.725,'steel');
    box(steel,x,y+.888,z,w+.075,.084,.79,'steel');
    base(f,x,z,w,.777,.946);
    for(let i=0;i<Math.floor(w/.705);i++){
      const u=x-w/2+.353+i*.705;
      box('#a7adae',u,y+.482,z+.365,.682,.695,.023,'steel');
      box('#4d5151',u,y+.704,z+.394,.236,.034,.028,'steel');
    }
  }
  for(const dy of [1.41,1.937]){
    box(steel,152.41,y+dy,-22.036,6.584,.053,.36,'steel');
    for(const x of [149.57,151.41,153.78,154.63])
      box(linen,x,y+dy+.191,-22.03,.443,.333,.286,'gloss');
  }
}

// A high strip of basement glazing above the fixed seating. The deep
// pale reveals and the light well behind it screen the view at eye level.
function booth(f,u,v,a,i) {
  const c=Math.cos(a),s=Math.sin(a),{y,low}=f;
  function put(col,x,h,z,w,b,d,kind='paint') {
    f.box(col,u+c*x+s*z,y+h,v+c*z-s*x,w,b,d,kind,{ry:a});
  }
  const fabric=[green,'#71804b','#7e8d53'][i%3];
  put(wood,0,.6,.93,2.238,1.2,.096,'timber');
  put('#51595a',0,1.957,1.031,2.251,1.57,.087,'steel');
  put('#c6d3d3',0,1.963,.98,2.157,1.48,.042,'whiteboard');
  put('#9dafae',0,1.463,.952,2.157,.47,.027,'gloss');
  put('#9aafb8',0,1.954,.924,2.163,1.438,.016,'glass');
  put('#42504a',0,1.958,.9,.043,1.48,.065,'steel');
  put(oak,0,1.172,.903,2.235,.069,.312,'timber');
  if(!low)for(let k=0;k<4;k++)put('#bdc3c0',0,2.585-k*.088,.886,2.175,.028,.089,'steel');
  for(const side of sides){
    put(walnut,side*1.051,.594,.002,.075,1.17,1.783,'timber');
    put(wood,side*.787,.208,0,.46,.36,1.684,'timber');
    put(fabric,side*.756,.446,0,.563,.143,1.749,'cloth');
    put(fabric,side*.945,.777,0,.156,.576,1.746,'cloth');
    if(!low){
      put('#a5ad78',side*.756,.435,-.872,.539,.012,.012,'cloth');
      put(wood,side*.98,.255,-.844,.192,.49,.073,'timber');
      put('#485244',side*.865,.767,0,.01,.5,.009,'cloth');
    }
    put(iron,0,.358,side*.45,.079,.704,.11,'steel');
    put(iron,0,.023,side*.45,.575,.04,.321,'steel');
  }
  put(oak,0,.706,0,.753,.058,1.448,'timber');
  put(linen,0,.743,0,.749,.016,1.444,'gloss');
  base(f,u,v,2.161,1.766,1.191,a);
  pendant(f,u,v,.167);
}

function caddy(f,x,z) {
  const {box,y,low}=f;
  box(wood,x,y+.781,z,.262,.067,.146,'timber');
  box(linen,x-.061,y+.862,z,.081,.116,.077);
  box('#966149',x+.043,y+.868,z,.062,.131,.062,'gloss');
  box('#433b34',x+.043,y+.952,z,.033,.043,.033);
  if(low)return;
  box(iron,x,y+.85,z-.055,.167,.036,.027);
  box(cream,x,y+.933,z-.065,.146,.194,.007);
  box(sage,x,y+.986,z-.059,.129,.044,.008);
  for(let i=0;i<3;i++)box('#756758',x,y+.942-i*.021,z-.059,.098,.007,.007);
}

// White laminate over an exposed oak edge, with paired padded benches.
function refectory(f,x,z,w) {
  const {box,y,low}=f;
  box(ply,x,y+.707,z,w,.068,.861,'timber');
  box(linen,x,y+.744,z,w-.009,.015,.855,'gloss');
  for(const side of sides) {
    const b=z+side*.719;
    box(oak,x,y+.39,b,w-.097,.092,.393,'timber');
    box(green,x,y+.454,b,w-.118,.083,.38,'cloth');
    if(!low)box('#92a062',x,y+.442,b+side*.193,w-.152,.011,.009,'cloth');
    for(const s of sides) {
      const u=x+s*(w/2-.186);
      box(oak,u,y+.187,b,.094,.369,.341,'timber');
      box(oak,u,y+.35,z+side*.314,.103,.7,.092,'timber',{rx:-side*.103});
    }
  }
  caddy(f,x,z);
  base(f,x,z,w,1.829,1);
  for(const s of sides)pendant(f,x+s*w*.249,z,.155);
}

function pubTable(f,x,z,angle,roundTop=false) {
  const {box,round,y,low}=f;
  if(roundTop){
    round(oak,x,y+.723,z,.502,.052,'timber');
    round('#e8d3b1',x,y+.751,z,.498,.012,'timber');
  }else {
    box(oak,x,y+.719,z,1.243,.058,.875,'timber');
    box(linen,x,y+.747,z,1.236,.013,.872,'gloss');
  }
  round(iron,x,y+.357,z,.075,.712,'steel');
  round(iron,x,y+.022,z,.318,.044,'steel');
  for(const side of sides)for(const end of sides) {
    const a=roundTop?angle+side*R+(end>0?R:0):(side>0?0:P)+end*angle;
    const u=x+(roundTop?.687*Math.sin(a):end*.33);
    const v=z+(roundTop?.687*Math.cos(a):side*.621);
    const c=Math.cos(a),s=Math.sin(a);
    function put(x,h,z,w,b,d,roll=0) {
      box(wood,u+x*c+z*s,y+h,v+z*c-x*s,w,b,d,'timber',{ry:a,rz:roll});
    }
    put(0,.448,0,.427,.059,.405);
    put(0,.774,.197,.433,.214,.045);
    for(const dir of sides) {
      put(.172*dir,.385,.177,.041,.761,.048);
      put(.174*dir,.219,-.155,.04,.433,.044,.067*dir);
      if(!low)put(.175*dir,.411,0,.034,.053,.356);
    }
    if(!low)put(0,.187,-.159,.369,.021,.025);
  }
  if(!roundTop)caddy(f,x+.204,z);
  base(f,x,z,roundTop?1.74:1.256,1.734,.919);
  pendant(f,x,z,.211);
}

function dining(f) {
  const {box,y,h,low}=f;
  for(let i=0;i<8;i++)booth(f,141.509+2.281*i,-3.416,0,i);
  for(let i=0;i<3;i++)booth(f,163.131,-3.604-i*2.338,R,i);
  f.door(160.534,-2.285,P,1.445,'Stairs',walnut,false);
  for(const x of [143.016,147.957])refectory(f,x,-8.16,3.425);
  refectory(f,152.305,-8.16,2.391);
  pubTable(f,155.687,-7.811,.125);
  pubTable(f,158.909,-7.924,.287,true);
  pubTable(f,156.061,-10.936,.165,true);
  pubTable(f,160.32,-10.97,.085);
  // The two isolated columns on the public side of the servery.
  for(const [x,z] of [[158.38,-10.936],[152.179,-10.936]]) {
    f.wall(x,z,.506,.51,y,y+h,'#48453f');
    box(walnut,x,y+.56,z,.535,1.12,.539,'timber');
    box(steel,x,y+.064,z,.552,.128,.551,'steel');
    box(oak,x,y+1.12,z,.578,.044,.58,'timber');
    f.shade(x,y+.007,z,1.164,1.16,.56);
  }
  // Exposed circular ducts and the hanger straps across the low room.
  box('#575652',152.224,y+h-.021,-8.912,24.278,.044,13.328);
  for(const [z,end] of [[-5.31,164.195],[-9.767,164.195],[-12.46,164.195]]) {
    const start=z<-12?153.919:140.123,cy=y+h-.271;
    f.beam('#838582',[start,cy,z],[end,cy,z],.198,'steel');
    for(let i=0;i<(end-start)/1.645;i++){
      const x=start+.203+i*1.645;
      if(x>=end-.025)break;
      f.beam('#4a4d4c',[x-.018,cy,z],[x+.018,cy,z],.214,'steel');
      if(!low&&i%2===1)for(const s of sides)
        box(steel,x,cy+.132,z+s*.196,.03,.252,.024,'steel');
    }
  }
  for(const x of [141.75,145.59,149.65,153.85,157.833,161.375]) {
    box(iron,x,y+h-.071,-7.227,.073,.098,9.964,'steel');
    for(const z of [-6.31,-11.422]) {
      f.round(iron,x,y+h-.159,z,.089,.126,'steel');
      f.round(light,x,y+h-.226,z,.075,.016,'lamp');
    }
  }
}

function till(f,x,z,b) {
  const {box,y}=f;
  box(ink,x,y+b+.027,z,.514,.057,.34);
  box('#565952',x,y+b+.127,z,.077,.211,.079,'steel');
  box(ink,x,y+b+.29,z,.492,.31,.054,'paint',{rx:.148});
  box('#324343',x,y+b+.281,z+.039,.359,.097,.014,'gloss',{rx:.148});
  box('#a9c490',x,y+b+.287,z+.05,.189,.014,.007,'lamp');
  box(ink,x-.323,y+b+.046,z+.197,.121,.076,.192,'paint',{rx:.253});
  box('#638080',x-.323,y+b+.093,z+.154,.095,.022,.066,'gloss',{rx:.253});
}

function shelves(f) {
  const {box,y,low}=f;
  const glass=['#354738','#a37b44','#774e29','#59694a','#855330','#522e28'];
  const labels=['#e7dbbd','#c8a77f','#809688','#ddd6c2'];
  const centre=159.271;
  box(walnut,centre,y+1.32,-15.852,9.41,2.644,.202,'timber');
  box(wood,centre,y+.461,-15.577,9.367,.923,.616,'timber');
  box('#514a43',centre,y+.933,-15.549,9.422,.083,.705,'stone');
  // Recessed amber glass, shelf-edge lights and grouped spirits bottles.
  for(const side of sides) {
    const x=centre+side*2.717;
    box('#875937',x,y+1.727,-15.741,3.263,1.503,.105,'timber');
    for(let j=0;j<3;j++) {
      const h=.973+j*.473;
      box('#cd9f62',x,y+h+.215,-15.658,3.132,.429,.031,'gloss');
      box('#f2c489',x,y+h+.396,-15.574,3.059,.031,.166,'lamp');
      box(wood,x,y+h,-15.511,3.276,.056,.438,'timber');
      box(oak,x,y+h,-15.283,3.23,.022,.03,'timber');
      const n=low?9:15;
      for(let i=0;i<n;i++) {
        const k=i+j*13+(side>0?4:0),col=glass[(k+Math.floor(i/3))%glass.length];
        const u=x+((i+.5)/n-.5)*3.061+.033*Math.sin(k*7);
        const b=h+.027,r=.047+.009*Math.sin(k),t=.211+.034*Math.cos(k*1.8);
        box(col,u,y+b+t/2,-15.442,r*2,t,r*2,'gloss');
        box(col,u,y+b+t+.043,-15.442,.043,.095,.045,'gloss');
        if(low)continue;
        box(labels[k%4],u,y+b+t*.521,-15.438+r,r*1.688,.099,.009);
        box(k%3?'#242322':'#b9935b',u,y+b+t+.084,-15.442,.047,.033,.046,'steel');
      }
    }
    for(const dir of sides)box(wood,x+dir*1.638,y+1.682,-15.514,.064,1.491,.442,'timber');
  }
  box('#27342d',centre,y+1.703,-15.649,1.923,1.493,.236,'paint');
  f.sign('h-bar',centre,y+2.102,-15.504,1.708,.409,0,'#27342d',light);
  for(const [i,text] of ['DRAUGHT    /    CASK','Wine   ·   Spirits','Soft drinks'].entries())
    f.sign(text,centre,y+1.745-.204*i,-15.504,1.617,.166,0,'#27342d',i?linen:'#eac488');
}

function pub(f) {
  const {box,y,low,round,beam}=f;
  const x=159.259,z=-13.948,w=8.78;
  f.floor(154.31,164.366,-16.038,-13.822,y+.003,'#554f44','stone',.008);
  box(wood,x,y+.12,z,w-.106,.24,.725,'timber');
  box(walnut,x,y+.613,z,w,.899,.772,'timber');
  box('#513220',x,y+1.016,z,w+.206,.094,.954,'timber');
  box('#bf8f5c',x,y+1.096,z,w+.274,.086,1.018,'timber');
  box('#ffcc89',x,y+.977,z+.444,w+.032,.022,.032,'lamp');
  for(let i=0;i<12;i++) {
    const u=x+w*((i+.5)/12-.5);
    box(i%3?'#956239':'#9c6945',u,y+.582,z+.398,w/12-.022,.782,.036,'timber');
    if(!low)for(const s of sides)box(wood,u+s*.345,y+.574,z+.423,.021,.796,.024,'timber');
  }
  base(f,x,z,w+.251,1.045,1.151);
  // A gate closes the gap between the bar and the timber screen.
  for(const [u,length] of [[154.264,1.078],[164.016,.788]]) {
    box(wood,u,y+.665,z,length,.816,.096,'timber');
    box(oak,u,y+1.083,z,length,.046,.148,'timber');
    base(f,u,z,length,.145,1.114);
  }
  for(const s of sides) {
    const u=x+s*(w/2-.101);
    box(walnut,u,y+.51,-14.965,.215,1.025,1.681,'timber');
    box(oak,u,y+1.073,-14.994,.217,.082,1.052,'timber');
    base(f,u,-14.966,.225,1.694,1.132);
  }
  const brass='#c49b68';
  beam(brass,[x-4.161,y+.194,z+.634],[x+4.161,y+.194,z+.634],.031);
  for(let i=-3;i<=3;i++)
    beam(brass,[x+i*1.34,y+.14,z+.352],[x+i*1.34,y+.194,z+.634],.019);
  f.block(x,z+.572,w-.33,.162,y-.068,y+.245);
  // Two fonts with a chrome bridge, pull handles, small round badges
  // and the return lip of a slotted drip tray.
  for(const u of [156.719,160.011]){
    box(steel,u,y+1.144,z-.203,1.221,.022,.39,'steel');
    if(!low)for(let j=0;j<7;j++)box(iron,u,y+1.158,z-.358+.043*j,1.105,.009,.023);
    for(const s of sides)round(steel,u+s*.491,y+1.374,z-.063,.049,.461,'steel');
    beam(steel,[u-.552,y+1.594,z-.063],[u+.552,y+1.594,z-.063],.069);
    for(let i=0;i<4;i++) {
      const q=u+(i-1.5)*.241;
      round('#242929',q,y+1.712,z-.094,.027,.213,'gloss');
      beam(steel,[q,y+1.587,z-.097],[q,y+1.476,z-.222],.023);
      round([sage,'#b37649','#e3c084','#962e35'][i],q,y+1.594,z+.014,.077,.033,'gloss',{rx:R});
      if(!low)round(linen,q,y+1.594,z+.035,.047,.015,'gloss',{rx:R});
    }
  }
  till(f,162.422,z,1.139);
  shelves(f);
  box(wood,x,y+2.686,-14.746,9.299,.128,2.276,'timber');
  for(const u of [155.105,159.259,163.413])
    box(iron,u,y+(f.h+2.74)/2,-13.861,.046,f.h-2.74,.046,'steel');
  for(let i=0;i<7;i++){
    const u=x+(i-3)*1.302;
    round(light,u,y+2.615,-14.018,.086,.023,'lamp');
    if(i%2===1||low)continue;
    box(steel,u,y+2.551,-14.26,.734,.045,.214,'steel');
    for(const side of sides)box(steel,u+side*.312,y+2.598,-14.26,.019,.085,.026,'steel');
    for(let j=0;j<4;j++){
      const p=u+(j-1.5)*.151;
      box(steel,p,y+2.496,-14.26,.011,.083,.011,'steel');
      round('#c6d0ca',p,y+2.393,-14.26,.049,.132,'gloss');
    }
  }
}

function chilledCase(f,x,z) {
  const {box,low,y}=f;
  const width=2.528;
  box(iron,x,y+.186,z,width,.367,.789,'steel');
  box('#47504e',x,y+1.052,z-.335,width,1.425,.123,'steel');
  box(ink,x,y+1.771,z,width,.148,.769);
  f.sign('Fresh sushi',x,y+1.771,z+.408,1.598,.14,0,ink,linen);
  for(const side of sides) {
    box(iron,x+side*1.213,y+1.046,z,.103,1.417,.764,'steel');
    box('#fff8e4',x+side*1.151,y+1.06,z+.19,.018,1.282,.026,'lamp');
  }
  for(let j=0;j<3;j++) {
    const h=.415+j*.415;
    box(steel,x,y+h,z,2.375,.063,.66,'steel');
    box(linen,x,y+h,z+.346,2.36,.051,.027);
    box('#fffbec',x,y+h+.373,z+.19,2.276,.021,.033,'lamp');
    for(let i=-3;i<=3;i++){
      const u=x+i*.319;
      box(ink,u,y+h+.064,z+.103,.284,.055,.332,'gloss');
      box('#e8e2d1',u,y+h+.117,z+.1,.254,.065,.293);
      if(!low)for(let k=-1;k<=1;k++)
        box(['#bd6749','#527850','#dd8964'][(i+j+k+6)%3],u+.081*k,y+h+.151,z+.184,.064,.035,.092,'gloss');
      box('#e3ece7',u,y+h+.131,z+.104,.279,.119,.337,'glass');
      if(!low)box(cream,u-.042,y+h+.191,z+.073,.068,.008,.196);
    }
  }
  base(f,x,z,width,.796,1.856);
}

function food(f) {
  const {box,round,y,h,sign,low}=f;
  const x=146.974,z=-11.773,w=8.236,front=z+.49;
  f.floor(140.1,153.541,-16.028,z,y+.003,'#918e82','stone',.008);
  chilledCase(f,141.585,z);
  box('#5c4b40',x,y+.436,z,w,.864,.804,'timber');
  box(oak,x,y+.513,z+.376,w,.749,.117,'timber');
  box('#463b36',x,y+.91,z,w+.041,.088,.976,'stone');
  box('#c1b6a6',x,y+.951,z,w+.036,.038,1.002,'stone');
  box('#ffd699',x,y+.857,z+.456,w-.039,.024,.034,'lamp');
  for(let i=1;i<13;i++)box(walnut,x+w*(i/13-.5),y+.49,z+.436,.025,.688,.015,'timber');
  base(f,x,z,w,1.023,1.176);
  till(f,150.419,z+.048,.97);
  // Two rows of inset hot pans. Vary the fill, garnish and serving
  // spoons, keeping the queue side open below the clear sneeze guard.
  const dishes=['#edddbc','#9f522c','#d78943','#80442a','#79913b','#e4ae53'];
  for(let i=0;i<6;i++)for(let j=0;j<2;j++) {
    const u=143.732+.835*i,v=z+.199-j*.387;
    const k=(i+2*j)%6;
    box(steel,u,y+.988,v,.786,.046,.368,'steel');
    box('#5d5850',u,y+1.009,v,.736,.024,.314);
    box(dishes[k],u,y+1.024,v,.691,.032,.272,'gloss');
    if(low)continue;
    for(let n=0;n<8;n++){
      const q=u+(n%4-1.5)*.151+.008*Math.cos(n+i);
      const t=v+(n<4?.06:-.064)+.019*Math.sin(i*n+j);
      box(n%4===1&&i%2?'#8e9841':dishes[k],q,y+1.047,t,.114,.034+.013*Math.sin(n),.072,'gloss',{ry:.47*Math.cos(n+3*i)});
    }
    if(!j)box(steel,u+.233,y+1.069,v-.091,.031,.025,.299,'steel',{rx:.309,ry:-.172});
  }
  for(const u of [143.186,145.876,148.565]){
    box(steel,u,y+1.295,z+.279,.045,.664,.048,'steel');
    box(steel,u,y+1.587,z+.066,.042,.049,.541,'steel');
  }
  box('#aac0bf',145.876,y+1.361,z+.303,5.368,.465,.018,'glass');
  box('#aec3bf',145.876,y+1.618,z+.052,5.414,.023,.549,'glass');
  box(steel,145.876,y+1.171,z+.312,5.414,.026,.033,'steel');
  box(iron,145.876,y+1.548,z+.118,5.372,.073,.122,'steel');
  box('#ffedbd',145.876,y+1.503,z+.118,5.301,.019,.088,'lamp');
  for(const u of [149.003,149.345,149.679]){
    round(cream,u,y+1.126,z-.147,.142,.311,'gloss');
    if(!low)for(let i=0;i<5;i++)round('#d5c9b0',u,y+1.072+.047*i,z-.147,.153,.014,'gloss');
  }
  // Suspended menu and support rails.
  box(iron,x,y+2.286,front,w,.611,.092);
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*w/4;
    const titles=['Kokoro','Hot food','Rice bowls','Sushi'];
    const items=['Asian fusion','Chilli chicken','Beef bulgogi','Freshly made'];
    box(iron,u,y+(h+2.574)/2,front,.033,h-2.574,.036,'steel');
    sign(titles[i],u,y+2.399,front+.069,1.952,.247,0,i?ink:'#a3342b',linen);
    sign(items[i],u,y+2.146,front+.069,1.952,.186,0,ink,i?light:cream);
  }
  // The preparation line remains visible between the menu and the glass.
  box('#e4e2d6',146.857,y+1.4,-15.898,12.638,2.783,.09,'stone');
  box('#95999a',146.857,y+.462,-15.392,12.496,.905,.914,'steel');
  box(steel,146.857,y+.934,-15.374,12.545,.091,.982,'steel');
  for(let i=0;i<12;i++){
    const u=141.256+i*1.026;
    box('#7e8383',u,y+.501,-14.917,.995,.69,.061,'steel');
    box(iron,u,y+.768,-14.861,.432,.04,.072,'steel');
  }
  box(steel,146.625,y+2.354,-15.189,5.802,.537,1.189,'steel');
  box('#f6e7bd',146.625,y+2.074,-14.719,5.632,.024,.054,'lamp');
  for(let i=0;i<4;i++) {
    const u=144.528+i*1.235;
    box(iron,u,y+1.071,-15.227,1.035,.182,.628,'steel');
    round('#8e9492',u,y+1.34,-15.284,.222,.36,'steel');
    round(steel,u,y+1.534,-15.284,.24,.043,'steel');
    box(ink,u,y+1.588,-15.284,.132,.077,.047);
    box(steel,u,y+2.37,-14.581,1.184,.385,.039,'steel');
    if(!low)for(let j=0;j<7;j++)box('#565a58',u,y+2.23+.044*j,-14.557,1.006,.018,.016);
  }
  for(const u of [141.389,142.223,150.571,151.41]){
    box(steel,u,y+1.719,-15.424,.793,1.475,.815,'steel');
    box(iron,u,y+1.69,-15.005,.637,.911,.042,'gloss');
    box('#77928a',u,y+2.284,-14.991,.357,.106,.065,'gloss');
    box(steel,u,y+1.955,-14.948,.501,.042,.091,'steel');
  }
  for(const u of [141.702,144.957,148.231,151.245])strip(f,u,-13.71);
  // The larder return continues into a screen of upright timber fins
  // separating the two queues while retaining a sightline between them.
  f.partition(153.636,-14.35,.189,3.33,y,h,'#6f5744');
  box(walnut,153.64,y+.571,-11.66,.191,1.136,2.063,'timber');
  box(oak,153.64,y+1.163,-11.66,.283,.06,2.071,'timber');
  for(let i=0;i<14;i++)box(wood,153.64,y+(h+1.163)/2,-12.571+i*.144,.136,h-1.163,.053,'timber');
  base(f,153.64,-11.66,.208,2.063,h);
  box(wood,152.334,y+.55,-11.761,2.531,1.081,.786,'timber');
  box(oak,152.334,y+1.103,-11.761,2.551,.071,.853,'timber');
  base(f,152.334,-11.761,2.551,.853,1.14);
  for(const u of [151.363,151.601,151.843]) {
    box(iron,u,y+1.226,-11.68,.19,.183,.202);
    if(!low)for(let j=0;j<9;j++)box(ply,u-.061+.015*j,y+1.353,-11.681,.013,.223,.012,'timber',{rz:.064*(j-4)});
  }
}

export function hBar(f) {
  rooms(f);
  dining(f);
  pub(f);
  food(f);
  f.label(140.01,164.4,-15.97,-2.16,'h-bar');
  f.label(140.01,153.54,-15.97,-9.219,'Kokoro at h-bar');
}

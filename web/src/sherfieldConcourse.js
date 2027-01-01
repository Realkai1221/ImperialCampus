// A temporary registration layout on the Level 2 mezzanine. The central
// cross-circulation is kept clear from the lift to the stairs and hall.
const steel='#a7aca9',slate='#444a51',walnut='#846345',blue='#20477a',ink='#172b40';
const pi=Math.PI,half=pi/2,cream='#ecebe4',teal='#3e717b';
const sides=[-1,1];
function drop(f,u,v,a,text,width=2.276){
  const h=f.y+f.h,p=f.span(u,v,a);
  for(const s of sides)p(slate,s*width*.375,h-.123,0,.012,.283,.012,'steel');
  f.sign(text,u,h-.362,v,width,.311,a);
}
function stand(f,u,v,i){
  const {round,box,y,block}=f;
  round('#e1dbd1',u,y+1.046,v,.408,.037,'gloss');
  round(steel,u,y+.521,v,.046,1.031,'steel');
  round('#505a5f',u,y+.03,v,.254,.067,'steel');
  if(!f.low){
    box(i%2?blue:'#f1f0e4',u-.126,y+1.072,v,.16,.013,.23,'paint',{ry:.334});
    for(let j=0;j<4;j++)box('#637483',u-.113-j*.013,y+1.081,v+.03-j*.031,.127,.006,.008,'paint',{ry:.334});
    round(cream,u+.154,y+1.128,v+.096,.048,.135,'gloss');
    round('#755539',u+.154,y+1.196,v+.096,.038,.009,'gloss');
  }
  block(u,v,.851,.844,y-.1,y+1.117);
  f.shade(u,y+.008,v,1.271,1.29,.51);
}
function prints(f,u,v,a,i){
  const {y}=f,p=f.span(u,v,a),width=1.024;
  p('#6b6561',0,y+1.487,0,width,1.283,.052,'timber');
  p(cream,0,y+1.487,.029,width-.06,1.241,.014);
  const c=[blue,'#205451','#414860','#6c475b'][i%4];
  p(c,0,y+1.487,.046,width-.157,1.132,.015);
  for(let j=0;j<11;j++){
    p(j%2?'#e3c871':'#90b6b1',-.36+j*.07,y+1.534+.162*Math.sin(j*.6+i),.056,.052,
      .122+.364*Math.abs(Math.cos(j*.536+i*1.912)),.011);
  }
  if(!f.low)for(let j=0;j<3;j++)
    p(cream,-.138+.043*j,y+1.071-.043*j,.058,.416+j*.067,.016,.009);
}
function eventTables(f){
  const {box,y,sign,block}=f;
  for(let j=0;j<3;j++){
    const x=97.009+2.843*j,v=-13.895;
    box(j%2?'#16395c':'#1a4369',x,y+.398,v,2.49,.726,.794,'cloth');
    box('#f7f5e8',x,y+.787,v,2.523,.068,.866,'cloth');
    block(x,v,2.556,.889,y-.05,y+.833);
    sign(['Registration','Information','Programmes'][j],x,y+.442,v-.412,1.449,.199,pi,ink);
    for(let k=0;k<4;k++){
      box(k%2?'#cadaef':'#faf7ea',x-.843+k*.508,y+.857,v,.218,.07,.311);
      box(k%2?'#37758b':'#264c88',x-.843+k*.508,y+.893,v+.027,.185,.008,.201,'gloss');
      f.box(steel,x-.84+k*.508,y+.901,v-.093,.141,.007,.017,'steel');
    }
    for(const s of sides)f.chair(x+s*.616,v+.847,0,'#404a57','sled');
    block(x,v+.862,2.055,.58,y-.06,y+1.023);
  }
  // Free-standing roll-up banner, weighted feet and tension rods.
  for(const u of [95.253,104.628]){
    box(steel,u,y+.082,-13.259,.737,.142,.256,'steel');
    box(steel,u,y+1.163,-13.224,.024,2.121,.024,'steel');
    box(blue,u,y+1.138,-13.269,.781,2.094,.023,'cloth');
    for(let j=0;j<8;j++)box(j%2?teal:'#3579bd',u+(j-3.5)*.087,y+.696+.21*Math.sin(j*.74),-13.292,
      .08,.431+.073*Math.sin(j),.015);
    sign('Imperial',u,y+1.926,-13.294,.657,.163,pi,blue);
    sign('South Kensington',u,y+1.702,-13.294,.695,.093,pi,blue);
    block(u,-13.273,.831,.218,y-.123,y+2.179);
  }
}
function edge(f){
  const {box,low,block,y,h,floor}=f;
  // South windows overlook the colonnade. The timber sill continues
  // past the heating covers, returning on each structural pier.
  const row=[23.681,31.97,40.259,48.548,56.837,65.126,73.415,81.704,89.993,98.282,106.571,114.86];
  for(let j=0;j<row.length;j++){
    const u=row[j],z=-22.204;
    box('#ebe8df',u,y+h/2,z,.354,h,.396);
    box(steel,u,y+.083,z,.378,.172,.414,'steel');
    block(u,z,.367,.41,y-.1,y+h);
    box('#e1ddd3',u+4.134,y+.421,z-.083,7.925,.821,.128);
    box('#a3825e',u+4.133,y+.858,z+.035,7.929,.075,.461,'timber');
    box('#bbbabb',u+3.711,y+.43,z+.107,4.14,.633,.217,'steel');
    if(!low)for(let i=0;i<34;i++)
      box('#969899',u+1.695+.121*i,y+.454,z+.214,.037,.557,.029);
  }
  block(73.335,-22.226,99.383,.526,y-.134,y+.877);
  for(const x of [127.114]){
    f.partition(x,-22.294,8.451,.22);
    for(let j=0;j<3;j++)prints(f,x+(j-1)*1.709,-22.132,0,j);
  }
  floor(23.728,48.02,-21.53,-18.663,y+.003,'#938978','carpet',.009);
  floor(61.107,94.21,-21.76,-16.214,y+.004,'#ac9f8d','carpet',.012);
  floor(94.368,110.522,-17.944,-7.241,y+.003,'#8f8175','carpet',.017);
  for(const x of [26.718,31.645,36.612,41.255,45.614])stand(f,x,-18.507,x|0);
  for(let j=0;j<7;j++)prints(f,26.184+j*3.237,-17.885,pi,j);
  for(let j=0;j<5;j++){
    const u=64.816+j*6.314;
    f.sofa(u,-16.173,pi,4,j%2?teal:'#7a6054');
    f.table(u,-17.615,0,1.381,.629);
    for(const dir of sides)f.sofa(u+2.03*dir,-17.286,-dir*half,1,'#536277');
    prints(f,u,-15.572,pi,j);
    stand(f,u+2.806,-20.838,j);
  }
  for(let j=0;j<4;j++)stand(f,95.767+j*4.443,-20.971,j);
}

export function concourseFurniture(f){
  const {box,block,sign,y}=f;
  edge(f);eventTables(f);
  for(let i=0;i<4;i++)f.sofa(96.419+i*3.836,-7.778,pi,3,i%2?teal:'#8d654a');
  for(const [x,z] of [[57.542,-13.945],[118.72,-20.891],[107.606,-13.897],[58.778,-21.205],[107.342,-18.479]]){
    stand(f,x,z,x|0);
  }
  drop(f,60.217,-9.474,-half,'Senior Common Room',2.184);
  drop(f,102.479,-9.61,-half,'Great Hall    ↑');
  drop(f,117.924,-15.112,-half,'West lifts    ←');
  drop(f,119.71,-15.112,half,'↓    Queen’s Lawn');
  drop(f,119.29,-19.812,-half,'↑    Great Hall');
  drop(f,127.301,-19.593,half,'Common rooms    ↑');
  drop(f,57.831,-12.773,pi,'←    Walkway');
  for(const [x,v] of [[52,-16.548],[61,-18.36],[93.54,-18.849],[110.975,-20.772],[118.194,-16.187]]){
    box('#f1eee4',x,y+1.474,v,.422,2.952,.463);
    box(walnut,x,y+.095,v,.448,.179,.494,'timber');
    block(x,v,.45,.489,y-.117,y+2.961);
  }
  for(const [u,title]of [[54.189,'Junior Common Room    →'],[97.924,'Senior Common Room    →']])
    sign(title,u,y+1.776,-7.237,2.493,.272,pi);
  // Warm brass fixings hold the lower timber nosing on the mezzanine.
  for(const x of [112.06,117.193]){
    box(walnut,x,y+1.034,-10.784,.097,.074,6.019,'timber');
    for(let j=0;j<5;j++)box('#cba663',x,y+.923,-13.703+j*1.43,.106,.209,.038,'steel');
  }
  f.label(94.316,111.79,-21.96,-7.19,'Sherfield · Event concourse');
  f.label(24.125,94.12,-22.109,-17.903,'Sherfield · Queen’s Lawn gallery');
}

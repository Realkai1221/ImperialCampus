// Music rooms along the narrow side passage off the Blyth Gallery.
// Instruments are silent. Keyboard spacing, dampers, casters and cases
// are modelled separately so the instruments read at seated eye height.
const piano='#1d1c20',white='#f0ece2',gold='#ba9551',steel='#989995',black='#27272c',oak='#cca779';
const half=Math.PI/2,pi=Math.PI;

function keys(f,p){
  const y=f.y;
  p(piano,0,y+.681,0,1.493,.153,.312,'gloss');
  p('#85322d',0,y+.759,-.073,1.273,.008,.031,'cloth');
  for(const s of [-1,1]){
    p(piano,s*.704,y+.756,.01,.083,.098,.299,'gloss');
    p(gold,s*.046,y+.075,.054,.03,.019,.147,'steel');
  }
  if(f.low)p(white,0,y+.763,.038,1.284,.022,.202,'gloss');
  for(let j=0;j<52;j++){
    const x=(j-25.5)*.02457;
    if(!f.low)p(white,x,y+.763,.038,.0239,.022,.202,'gloss');
    if(![1,4].includes(j%7)&&j<51)p('#131218',x+.0123,y+.784,.004,.0122,.037,.135,'gloss');
  }
  p(piano,0,y+.876,-.131,.686,.219,.036,'gloss');
  p('#eee7d9',0,y+.934,-.104,.362,.244,.013);
  p(piano,0,y+.433,.583,.766,.077,.335,'cloth');
  for(const s of [-1,1])for(const t of [-1,1])p('#2f2722',s*.33,y+.227,.583+t*.122,.043,.409,.045,'gloss');
}
export function grand(f,u,v,a,open=true){
  const {y,box}=f,p=f.span(u,v,a);
  keys(f,p);
  p(piano,0,y+.831,-.373,1.48,.233,.533,'gloss');
  p(gold,0,y+.857,-.391,1.08,.151,.408,'steel');
  // Quarter-round rim at the tail, built in short sections.
  const pieces=f.low?8:20;
  for(let i=0;i<pieces;i++){
    const s=(i+.5)/pieces,z=-.637-s*1.294;
    const right=.729-.746*s*s-.286*Math.sin(pi*s)**2;
    const left=-.732+.278*s**6,x=(left+right)/2;
    p(piano,x,y+.811,z,right-left,.336,1.307/pieces,'gloss');
    if(open)p('#96724b',x,y+.979,z,right-left-.121,.014,1.298/pieces,'timber');
    if(!open)p(piano,x,y+.989,z,right-left+.019,.047,1.306/pieces,'gloss');
  }
  p(piano,0,y+1.017,-.367,1.518,.048,.561,'gloss');
  if(open){
    for(let j=0;j<10;j++)p(gold,-.573+j*.074,y+.995,-1.193,.013,.012,.91-.05*j,'steel');
    const c=Math.cos(a),s=Math.sin(a);
    const q=(x,b,z)=>[u+x*c+z*s,y+b,v+z*c-x*s];
    const theta=.531;
    for(let j=0;j<6;j++){
      const z=-.748-j*.213,w=1.484-.029*j*j,x=-.713+w*.418+.107*(j/5)**4;
      box(piano,...q(x,1.028+w*.5*Math.sin(theta),z),w,.052,.225,'gloss',
        {ry:a,rz:theta});
    }
    f.beam(piano,q(.419,.997,-.946),q(.358,1.636,-.907),.018);
  }
  for(const [x,z]of [[-.607,-.329],[.602,-.329],[-.37,-1.751]]){
    p(piano,x,y+.357,z,.079,.612,.087,'gloss');
    p(gold,x,y+.046,z,.096,.09,.108,'steel');
  }
  p(piano,0,y+.421,-.141,.187,.543,.08,'gloss');
  f.block(u-Math.sin(a)*.572,v-Math.cos(a)*.572,1.472,2.633,y-.147,y+(open?1.591:1.167),a);
  f.shade(u-Math.sin(a)*.566,y+.008,v-Math.cos(a)*.566,1.911,3.246,.51,a);
}

function upright(f,u,v,a){
  const {y}=f,p=f.span(u,v,a);
  const dark='#1f2021';
  p(dark,0,y+.613,-.329,1.491,1.169,.341,'gloss');
  p('#373437',0,y+1.215,-.308,1.534,.046,.405,'gloss');
  p('#17151a',0,y+.939,-.15,1.378,.342,.037,'gloss');
  for(const s of [-1,1]){
    p(dark,s*.707,y+.351,.015,.055,.616,.069,'gloss');
    p(dark,s*.707,y+.062,-.161,.075,.092,.616,'gloss');
    p(gold,s*.707,y+.028,.1,.047,.056,.045,'steel');
  }
  p(gold,0,y+1.108,-.131,.16,.023,.012,'steel');
  keys(f,p);
  f.block(u+.124*Math.sin(a),v+.124*Math.cos(a),1.518,1.312,y-.109,y+1.252,a);
  f.shade(u,y+.006,v,1.834,1.727,.45);
}

function stand(f,u,v,a){
  const {y,round,beam,box}=f;
  round(black,u,y+.573,v,.017,1.034,'steel');
  box(black,u,y+1.227,v,.518,.297,.029,'steel',{ry:a,rx:-.129});
  for(let k=0;k<3;k++){
    const angle=a+2*pi*k/3;
    beam(black,[u,y+.242,v],[u+.244*Math.cos(angle),y+.022,v+.244*Math.sin(angle)],.014);
  }
  f.block(u,v,.44,.44,y-.019,y+1.376,a);
}

function practice(f){
  const {y,box,sign,partition,door}=f;
  const edge=-15.389,width=25.98/8;
  for(let j=0;j<8;j++){
    const l=-4.5+j*width,r=l+width,i=8-j;
    const u=l+.868;
    if(j>0)partition(l,-13.286,.143,4.209);
    door(u,edge,pi,1.277,'Practice   '+i,oak);
    partition(l+.116,edge,.233,.153);
    partition(r-.872,edge,1.746,.153);
    sign(String(i),r-.529,y+1.621,edge-.109,.311,.308,pi,'#28615e');
    f.floor(l+.078,r-.073,edge+.073,-11.253,y+.002,'#ad865d','oak',.013);
    f.label(l+.074,r-.074,edge+.07,-11.253,'Blyth · Practice room '+i);
    upright(f,r-.657,-13.212,-half);
    f.chair(l+.623,-11.817,.077,i%2?'#5a6972':'#6e4b4b','sled');
    stand(f,l+.746,-12.504,pi);
    for(let k=0;k<4;k++){
      const v=-14.733+k*.834;
      box('#c7c2b2',l+.133,y+1.834,v,.126,1.879,.714,'cloth');
      box('#e6e5df',l+.195,y+1.851,v,.038,1.815,.691,'mesh');
    }
    box('#896f52',r-.505,y+1.909,edge+.13,.7,.981,.103,'timber');
    box('#efeddc',r-.505,y+1.932,edge+.207,.537,.822,.015);
  }
  for(const [l,r,num]of [[2.396,8.938,10],[8.938,15.347,9]]){
    const u=(l+r)/2,z=-17.536;
    partition(l,-20.524,.156,6.024);
    door(l+1.108,z,0,1.416,'Practice   '+num,oak);
    partition(l+.202,z,.402,.138);
    partition((l+r+1.816)/2,z,r-l-1.816,.138);
    f.floor(l+.078,r-.078,-23.469,z-.068,y+.003,'#b99974','parquet',.013);
    f.label(l+.078,r-.078,-23.468,z-.068,'Blyth · Practice room '+num);
    grand(f,u+.599,-20.281,-.374,num===9);
    stand(f,l+1.218,-21.445,-.031);
    f.chair(l+.991,-20.703,-.285,'#6e5557');
    for(let i=0;i<6;i++){
      box('#aababb',r-.147,y+1.79,-22.961+i*.924,.089,1.889,.831,'cloth');
      box('#b1b4b6',l+.151,y+1.8,-22.862+i*.916,.094,1.916,.769,'cloth');
    }
    f.sofa(r-1.42,-18.173,pi,2,'#515965');
  }
  partition(15.347,-20.51,.146,5.949);
}

function studio(f){
  const {y,box,sign,partition,door}=f;
  partition(-3.869,-17.536,1.264,.149);
  door(-2.428,-17.536,0,1.621,'Art studio',oak);
  f.glaze(.387,-17.536,0,4.011);
  f.floor(-4.44,2.277,-23.43,-17.59,y+.003,'#a9a6a1','stone',.013);
  f.label(-4.444,2.297,-23.497,-17.601,'Blyth · Art studio');
  f.table(-1.136,-20.366,0,2.508,1.535);
  for(const s of [-1,1])for(const t of [-1,1])f.chair(-1.13+s*.689,-20.366+t*1.149,t>0?0:pi,'#6d7272','sled');
  const palette=['#c95838','#8f4277','#e8c75b','#497c85','#41476f'];
  for(let j=0;j<5;j++){
    const x=-3.637+j*1.215,z=-22.879;
    for(const s of [-1,1])box(oak,x+s*.243,y+.872,z,.041,1.763,.071,'timber',{rz:s*.165});
    box(oak,x,y+1.195,z,.052,1.88,.052,'timber');
    box('#eee8de',x,y+1.353,z+.084,.789,.936,.067);
    for(let k=0;k<8;k++){
      const v=(k-3.5)*.079;
      box(palette[(j+Math.floor(k/3))%5],x+v,y+1.31+.077*Math.sin(j+k*.61),z+.124,.067,.59-.24*Math.cos(k*.7+j),.013);
    }
    f.round(palette[j],-1.847+j*.164,y+.822,-20.681,.044,.168,'gloss');
  }
  f.block(-1.134,-22.891,6.124,.472,y-.063,y+1.924);
  f.block(-1.137,-20.366,2.58,2.742,y-.065,y+.921);
  // Small reception desk and instrument pigeonholes off the corridor.
  f.table(18.844,-19.881,0,3.851,.858,'#c99c78');
  box('#bc9871',18.844,y+.355,-19.481,3.862,.654,.094,'timber');
  box(black,17.689,y+1.023,-19.827,.662,.466,.118);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=19.424+i*.617;
    box(oak,x,y+.357+j*.512,-23.226,.596,.479,.522,'timber');
    box(steel,x,y+.439+j*.512,-22.941,.092,.036,.052,'steel');
  }
  f.block(20.044,-23.186,1.891,.587,y-.071,y+2.152);
  sign('Blyth Centre',17.397,y+1.729,-23.404,2.896,.411,0,'#176166');
  sign('Practice rooms    ↑',20.637,y+2.607,-16.619,1.947,.252,half,'#256365');
  f.label(15.44,21.442,-23.464,-17.576,'Blyth Centre');
}

export function blythMusic(f){
  practice(f);studio(f);
  f.label(-4.439,21.454,-17.476,-15.527,'Blyth · Practice rooms');
}

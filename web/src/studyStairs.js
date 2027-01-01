import {mainStair,backStair,bridge,sherStair,cores,westHalf,foyerStair,westPlatform,rearStair} from './studyPlan.js';
import {shortRise} from './shortRise.js';

const nickel='#acafaa',offwhite='#f4f2ec',soot='#454749',oak='#d7a36b';
const PI=Math.PI,half=PI/2;
const tr=(a,b)=>[(a+b)*.5,Math.abs(b-a)];

// Runs are expressed as distance from one mouth to the half landing.
// Use a walkable surface per flight, not a vertical collider per riser.
// Close the underside at camera height but leave the last nosing clear.
function flights(f,{cx,cz,dx,dz,width,run,turn,style}){
  const {level,levels,box,round,block,beam,surface,sign,low}=f;
  const split=style==='sher'&&cx>100&&!level,grand=style==='foyer';
  const y=levels[level],top=levels[level+1],mid=split?westHalf:(y+top)/2;
  const glass=style==='main'||grand,name=grand?'Sherfield · Foyer stair':glass?'Library · Main stair':
    style==='rear'?'Library · Back stair':cx>100?'Sherfield · West stair':'Sherfield · East stair';
  const metal=grand?'#805337':glass?nickel:soot;
  const pos=(x,s)=>[cx+Math.abs(dz)*x+dx*s,cz+Math.abs(dx)*x+dz*s];
  const rect=(x0,x1,s0,s1)=>{
    const [a,b]=pos(x0,s0),[c,d]=pos(x1,s1);
    return [Math.min(a,c),Math.max(a,c),Math.min(b,d),Math.max(b,d)];
  };
  function board(col,x,b,s,w,t,d,kind='paint',slope=0){
    const [u,v]=pos(x,s);
    box(col,u,b,v,dx?d:w,t,dx?w:d,kind,
      slope?(dx?{rz:dx*slope}:{rx:-dz*slope}):undefined);
  }
  function at(x,b,s){const [u,v]=pos(x,s);return [u,b,v];}
  function base(x,s,w,d,b){
    const [u,v]=pos(x,s);
    block(u,v,dx?d:w,dx?w:d,b-.235,b-.19);
  }
  const floor=grand?'#c7bca9':glass?oak:'#777878',finish=grand?'terrazzo':glass?'oak':'stone';
  board(floor,0,mid-.077,run+turn/2,width,.154,turn,finish);
  board(offwhite,0,mid-.165,run+turn/2,width,.041,turn);
  base(0,run+turn/2,width,turn,mid);
  surface(...rect(-width/2,width/2,run,run+turn),mid,name);
  const [u,v]=pos(0,run+turn-.146);
  sign(level+'    ↑    '+(level+1),u,mid+1.52,v,1.078,.458,
    Math.atan2(-dx,-dz),style==='main'?'#497535':'#144277');
  board('#fbf8eb',0,mid+2.899,run+turn*.44,1.082,.046,.206,'lamp');
  const lane=width/2;
  for(const side of [-1,1]){
    const heightDiff=side>0?mid-y:top-mid;
    const count=split?(side>0?13:10):Math.ceil(heightDiff/.1775);
    const rise=heightDiff/count,going=run/count;
    const x=side*lane*.5;
    const height=i=>side>0?y+rise*(i+1):top-rise*i;
    const inclination=Math.atan2(rise*side,going);
    const length=Math.hypot(run,heightDiff);
    surface(...rect(x-lane*.5,x+lane*.5,0,run),(u,v)=>{
      const dist=(u-cx)*dx+(v-cz)*dz;
      return height(Math.max(0,Math.min(count-1,Math.floor(dist/going+1e-7))));
    },name);
    for(let i=0;i<count;i++){
      const b=height(i),s=(i+.5)*going;
      const nose=s-side*(going*.5-.036);
      board(floor,x,b-.101,s,lane-.018,.202,going+.001,finish);
      board(glass?'#5e5142':'#e6dfcf',x,b+.002,nose,lane-.071,.005,.039,'steel');
      if(!low){
        board('#6e6559',x,b+.003,nose+side*.03,lane-.069,.004,.007,'steel');
        board('#484947',x,b-.016,s-side*going*.5,lane-.067,.024,.008);
      }
      base(x,s,lane-.02,going,b);
    }
    const m=(height(0)+height(count-1))*.5;
    board('#f3f0e8',x,m-.243,run/2,lane-.008,.141,length,'paint',inclination);
    for(const edge of [-1,1]){
      const sideX=x+edge*(lane*.5-.099);
      const gap=side!==edge;
      board(glass?'#e2dfd7':'#66696d',sideX,m-.185,run*.5,.131,.251,length,'steel',inclination);
      if(glass)board('#c3d6ce',sideX,m+.404,run*.5,.018,.83,length-.26,'glass',inclination);
      const n=glass?3:4;
      for(let k=0;k<=n;k++){
        const j=Math.round((count-1)*k/n),s=(j+.5)*going;
        const [a,b]=pos(sideX,s);
        if(glass)box('#a4a4a0',a,height(j)+.437,b,.043,.968,.043,'steel');
        else round(metal,a,height(j)+.443,b,.022,.955);
        if(!low)round('#7e7f78',a,height(j)+.021,b,.061,.049);
      }
      beam(metal,at(sideX,height(0)+.934,going*.5),at(sideX,height(count-1)+.934,run-going*.5),.033);
      beam(metal,at(sideX,height(0)+.934,going*.5),at(sideX,height(0)+.934,-.12),.033);
      beam(metal,at(sideX,height(count-1)+.934,run-going*.5),at(sideX,mid+.934,run+.149),.033);
      if(gap)beam(metal,at(sideX,mid+.934,run+.149),at(0,mid+.934,run+.149),.033);
    }
  }
  const [mx,mz]=pos(0,run*.5);
  block(mx,mz,dx?run:.105,dx?.105:run,y-.14,top+1.04);
  if(!glass)board(offwhite,0,mid,run*.5,.094,top-y,run);
  for(const s of [-1,1]){
    if(split&&s===1){
      block(cx+width/2,cz-run*.5,.092,run,y-.1,top+.07);
      continue;
    }
    const [px,pz]=pos(width*s/2,(run+turn)/2);
    const overPlatform=style==='sher'&&level===1&&cx>100&&s===1;
    block(px,pz,dx?run+turn:.087,dx?.087:run+turn,overPlatform?westHalf+2.1:y-.1,top+.07);
  }
}

function edgeRail(f,x1,z1,x2,z2,height){
  const {box,beam,block}=f;
  const [u,w]=tr(x1,x2),[v,d]=tr(z1,z2),n=Math.max(1,Math.round((w+d)/1.37));
  for(let i=0;i<=n;i++){
    const u=x1+(x2-x1)*i/n,v=z1+(z2-z1)*i/n;
    box(nickel,u,height+.507,v,.046,1.055,.046,'steel');
    box(soot,u,height+.028,v,.111,.056,.111,'steel');
  }
  box('#c6d9d8',u,height+.545,v,w||.014,.871,d||.014,'glass');
  beam(nickel,[x1,height+1.041,z1],[x2,height+1.041,z2],.035);
  block(u,v,w||.113,d||.113,height-.23,height+1.096);
}

export function libraryStairs(f){
  const {level:l,y,h,box,block,partition,door,glaze,sign}=f;
  if(l>0){
    const [a,b,c,d]=mainStair;
    if(l<5)flights(f,{cx:(a+b)/2,cz:c,dx:0,dz:1,width:b-a,run:3.415,turn:d-c-3.415,style:'main'});
    // Full-height glazing on the lower stair. The two silent floors
    // separate their phone landings with a pair of framed openings.
    for(const x of [a,b]){
      if(l===1||l>=4)edgeRail(f,x,c,x,d,y);
      else glaze(x,(c+d)/2,half,d-c);
    }
    partition((a+b)/2,d,b-a,.111,y,l===5?h:f.levels[l+1]-y,'#e4e2db');
    if(l===2||l===3){
      for(const x of [-13.5,-16.9])door(x,c,PI,2.997,x< -15?'Down':'Up','#606f70');
      for(const x of [a+.094,(a+b)/2,b-.094])partition(x,c,.194,.113);
    }else{
      for(const x of [a,b])f.round('#f8f6ef',x,y+h/2,c,.184,h,'paint');
    }
    if(l===5)edgeRail(f,-15.19,c,-11.91,c,y);
    if(l===1)edgeRail(f,-18.57,c,-15.21,c,y);
    if(l===2||l===3){
      for(const s of [-1,1])sign('Phone zone',-15.21,y+2.593,c+s*.128,1.452,.211,s>0?0:PI,'#235281');
    }
  }
  const [a,b,c,d]=backStair,begin=b-1.79;
  if(l<5)flights(f,{cx:begin,cz:(c+d)/2,dx:-1,dz:0,width:d-c,run:3.071,turn:begin-a-3.071,style:'rear'});
  const H=l===5?h:f.levels[l+1]-y;
  for(const x of [a,b])partition(x,(c+d)*.5,.106,d-c,y,H);
  partition((a+b)*.5,c,b-a,.108,y,H);
  const gate=-26.35,w=1.39;
  for(const [x0,x1] of [[a,gate-w/2],[gate+w/2,b]])partition((x0+x1)/2,d,x1-x0,.108,y,H);
  door(gate,d,0,w,'Stairs   ·   '+l,'#596a74');
  f.floor(begin,b,c,d,y,'#858582','stone');
  f.surface(begin,b,c,d,y,'Library · Back stair');
  block((begin+b)/2,(c+d)/2,b-begin,d-c,y-.238,y-.19);
  box('#fff9e8',(begin+b)/2,y+h-.061,(c+d)/2,.239,.046,.769,'lamp');
  if(l===0)edgeRail(f,begin,c,begin,(c+d)/2,y);
  if(l===5)edgeRail(f,begin,(c+d)/2,begin,d,y);
  if(l===5){
    // The two dark panels in the plan are open to the reading floor.
    // Only the central strip is solid. Oak boards run across the bridge.
    const [a,b,c,d]=bridge,m=(c+d)*.5;
    f.floor(a,b,m-.899,m+.899,y,'#e1b87e','oak',.28);
    f.surface(a,b,m-.899,m+.899,y,'Library · Reading room bridge');
    block((a+b)/2,m,b-a,1.798,y-.32,y-.217);
    for(const s of [-1,1]){
      const edge=m+s*.887,z=s<0?c:d;
      edgeRail(f,a,edge,b,edge,y);edgeRail(f,a,z,b,z,y);
      for(const x of [a,b])edgeRail(f,x,z,x,edge,y);
      box(offwhite,(a+b)/2,y-.329,z,b-a,.66,.133);
    }
    for(const x of [a,b]){
      box(offwhite,x,y-.328,m,.146,.66,d-c);
      for(const z of [c,d])f.round('#f2f2ec',x,y+h*.5,z,.154,h,'paint');
    }
  }
}

export function sherfieldStairs(f){
  for(const u of cores){
    const [a,b,c,d]=sherStair(u),{y,level:l,partition,sign}=f;
    if(l<5)flights(f,{cx:(a+b)/2,cz:d,dx:0,dz:-1,width:b-a,run:3.895,turn:d-c-3.895,style:'sher'});
    const H=l===5?f.h:f.levels[l+1]-y;
    for(const x of [a,b]){
      const back=x===b&&!l&&u>100?d-3.895:c;
      const base=x===b&&l===1&&u>100?westHalf+2.27:y;
      partition(x,(back+d)/2,.119,d-back,base,y+H-base,'#f1eee6');
    }
    partition((a+b)/2,c,b-a,.119,y,H,'#eeeade');
    if(l===5)edgeRail(f,(a+b)/2,d,b,d,y);
    if(l===0)edgeRail(f,a,d,(a+b)/2,d,y);
    for(const [x,message] of [[a+1.1,l?'↓    '+(l-1):''],[b-1.1,l<5?'↑    '+(l+1):'']]){
      if(message)sign(message,x,y+2.404,d+.08,1.08,.307,0,'#25518c');
    }
    f.box('#e3e1d9',(a+b)/2,y+2.703,d,b-a,.79,.116);
  }
  if(f.level<2)intermediate(f);
  if(f.level===1||f.level===2)foyer(f);
  if(f.level>=4){
    const [a,b,c,d]=rearStair,m=(c+d)/2;
    if(f.level===4){
      flights(f,{cx:a,cz:m,dx:1,dz:0,width:d-c,run:3.396,turn:b-a-3.396,style:'rearSherfield'});
      edgeRail(f,a,c,a,m,f.y);
    }else edgeRail(f,a,m,a,d,f.y);
    for(const z of [c,d])f.partition((a+b)/2,z,b-a,.116,f.y,f.level===4?f.levels[5]-f.y:f.h);
    f.partition(b,m,.115,d-c,f.y,f.level===4?f.levels[5]-f.y:f.h);
    f.sign('Rear stair   ·   '+(f.level===4?'↑   5':'↓   4'),a-.084,f.y+2.468,m,1.958,.243,-half);
  }
}

function intermediate(f){
  const [a,b,c,d]=westPlatform,v0=-13.516,m=(a+b)*.5,top=f.levels[1];
  const {box,block,sign,partition}=f;
  if(f.level){
    edgeRail(f,b-.026,c,b-.026,d,top);
    edgeRail(f,a,c,b,c,top);
    sign('h-bar    ↓',m,top+2.279,d,1.327,.264,0);
    return;
  }
  const bottom=f.y;
  // Close the space beneath the landing. The 13-step lower flight
  // connects to a real landing, not a shortcut into the east basement.
  f.floor(a-.04,b,c,v0,westHalf,'#87827a','stone',.19);
  f.surface(a-.04,b,c,v0,westHalf,'h-bar · Intermediate landing');
  block(m,(c+d)*.5,b-a,d-c,bottom-.13,westHalf-.19);
  partition(m,c,b-a,.138,bottom,top-bottom);
  partition(m,d,b-a,.115,bottom,top-bottom-.012);
  for(const side of [-1,1]){
    const u=m+side*.78,v=(d+v0)*.5;
    const sideU=side>0?b:a;
    partition((sideU+u)*.5,v,Math.abs(sideU-u),d-v0,westHalf,top-westHalf+.96);
    box('#a6bbb8',u,top-.211,v,.033,2.717,d-v0,'glass');
    for(const z of [d,v0])box(nickel,u,top-.223,z,.078,2.613,.068,'steel');
    box(nickel,u,top+1.05,v,.081,.082,d-v0,'steel');
  }
  sign('Kokoro & h-bar    ↓',m,westHalf+1.558,c+.092,1.736,.293);
  f.world.sherfieldPlatform=shortRise({...f,at:(x,z)=>f.at(z,x),local:(x,z)=>f.local(x,z).reverse(),
    box:(col,u,y,v,w,h,z,k)=>box(col,v,y,u,z,h,w,k),
    floor:(a,b,c,d,...args)=>f.floor(c,d,a,b,...args),
    block:(u,v,w,d,...args)=>block(v,u,d,w,...args),
    moving:build=>{const move=f.moving(build);return (x,y,z)=>move(z,y,x);}},
    {first:v0,landing:d,v:m,base:westHalf,top,label:'Sherfield foyer',street:'Intermediate landing'});
}

function foyer(f){
  const [a,b,c,d]=foyerStair,{y,level,sign,box}=f,centre=(a+b)/2;
  if(level===1){
    flights(f,{cx:centre,cz:c,dx:0,dz:1,width:b-a,run:3.961,turn:d-c-3.961,style:'foyer'});
    edgeRail(f,a,c,centre,c,y);
    // Oak-faced soffit and slender brass stanchions beneath the turn.
    for(let j=0;j<32;j++)box(j%3?'#ae8359':'#956848',a+.08+(b-a)*j/32,y+1.03,d-.059,.149,2.08,.084,'timber');
    sign('Great Hall    ↑',centre+1.254,y+2.703,c-.256,2.089,.347,Math.PI);
  }else{
    edgeRail(f,centre,c,b,c,y);
    for(const x of [a,b])edgeRail(f,x,c,x,d,y);
    edgeRail(f,a,d,b,d,y);
    sign('↓    Queen’s Tower Rooms',centre,y+2.428,c-.059,3.216,.314,Math.PI);
  }
}

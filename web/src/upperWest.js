// Section through the west wing before the hall works. The rear
// cross-aisles share the Level 5 landing, while the Read lectern is
// approached up six steps from Level 4. The equipment and finishes in
// Read follow Imperial's AV panorama. Pippard is an interpretation.
import {theatres,centreLine as mid,apron} from './studyPlan.js';
import {upholstered,clockFace,half,stepStrip} from './auditoria.js';
import {grand} from './blyth.js';
import {lectern} from './seminar.js';

const white='#f4f1eb',soot='#282c34',steel='#a4a29b',navy='#182944',oak='#b07c50';
const sides=[-1,1],pi=Math.PI,staff='#756048';
const frontX=133.856,entrance=-7.9,doorWidth=1.324;

function frontDoor(f){
  const {sign,box,block}=f,u=frontX,v=entrance,y=apron;
  for(const s of sides)box('#cfbaa1',u+s*.631,y+1.076,v,.065,2.153,.177,'timber');
  box('#d8c9b1',u,y+2.131,v,doorWidth,.063,.185);
  box(steel,u,y+.009,v,doorWidth,.018,.217,'steel');
  // The leaf is held against the return with the two diamond lights
  // at eye and waist height. Avoid pinching the stair landing.
  const x=u-.611,z=v-.607;
  box(oak,x,y+1.046,z,.063,2.091,1.163,'timber');
  block(x,z,.066,1.163,y-.082,y+2.092);
  box(steel,x,y+.121,z,.069,.235,1.156,'steel');
  for(const b of [1.127,1.608]){
    box('#815634',x,y+b,z,.084,.321,.321,'timber',{rx:pi/4});
    box('#48616f',x,y+b,z,.09,.267,.267,'gloss',{rx:pi/4});
  }
  box(steel,x+.057,y+1.03,z-.453,.089,.125,.04,'steel');
  sign('EXIT',u,y+2.289,v-.139,.669,.219,pi,'#136956');
  clockFace(f,u,v-.211,y+3.277,pi,.241);
  sign('Read   ·   Front',u,y+2.231,v+.108,1.298,.175);
}
function stage(f,t){
  const {box,sign}=f,{front:x,dir:s}=t,a=s*half,y=apron;
  const p=f.span(x,mid,a),read=s>0;
  const g={...f,y};
  p(white,0,y+2.74,.117,5.907,4.747,.093);
  for(let j=0;j<2;j++){
    const b=y+1.441+2.19*j;
    p('#d0ccc5',0,b,.179,5.817,2.197,.068,'steel');
    p('#fcfaf5',0,b,.222,5.738,2.102,.033,'whiteboard');
    p(steel,0,b-1.049,.289,5.823,.069,.137,'steel');
  }
  p(soot,0,y+4.911,.304,5.978,.141,.178,'steel');
  p('#f2f1ec',0,y+3.758,.31,4.19,2.188,.045,'cloth');
  p('#918f85',0,y+2.66,.307,4.256,.056,.062,'steel');
  if(!read){
    p('#558ddb',0,y+3.769,.338,4.001,2.072,.016,'screen');
    sign('Pippard',x+s*.381,y+3.99,mid+s*.883,1.338,.361,a,'#162d63');
  }
  for(const d of sides){
    p('#292a30',d*2.917,y+3.299,.342,.075,3.256,.073,'steel');
    for(let j=0;j<10;j++){
      const z=d*(3.021+j*.093);
      p(j%2?'#213656':'#324566',z,y+2.514,.273+.068*Math.cos(j*pi),.112,5.017,.146,'cloth');
    }
    p('#ece8dd',d*3.411,y+5.146,.207,1.44,.288,.364,'paint');
    p('#35353a',d*3.416,y+4.419,.476,.344,.681,.326,'mesh');
  }
  if(read)grand(g,x+1.177,mid-2.032,0,false);
  lectern(g,x+s*1.065,mid+s*2.273,a,t.name);
  p('#ece8e0',-2.269,y+1.043,1.072,1.584,.057,.813,'gloss');
  p('#c9d8d9',-2.269,y+1.392,1.01,.534,.291,.011,'screen');
  p(soot,-1.78,y+1.075,1.107,.138,.035,.216,'steel');
  p(soot,-2.328,y+1.079,.879,.509,.017,.197);
  for(let j=0;j<3;j++)p(white,-2.798,y+1.076+j*.003,1.032+j*.028,.31,.003,.226);
  // Spotlights, square extract grilles and the central projector cradle.
  const lid=f.y+f.h;
  for(let j=0;j<7;j++){
    const u=x+s*(.886+j*1.49);
    for(let k=-2;k<=2;k++){
      const z=mid+k*(1.561+j*.107);
      f.round('#b6b6b4',u,lid-.012,z,.141,.025);
      f.round('#fff8e8',u,lid-.028,z,.119,.014,'lamp');
    }
    if(j%3===1)for(const d of sides){
      p('#706f6c',d*2.458,lid-.017,.857+j*1.49,.528,.031,.522);
      if(!f.low)for(let i=0;i<5;i++)p('#d8d5cf',d*2.458,lid-.037,.658+j*1.49+i*.098,.523,.019,.032);
    }
  }
  p(soot,0,lid-.104,6.878,.647,.207,.73);
  p('#eae9dd',0,lid-.266,6.783,.486,.166,.522);
  p('#35414e',.13,lid-.26,6.479,.102,.093,.097,'gloss');
}

function fan(f,t){
  const {front,back,dir:s,rows,name}=t,{box,block,beam,sign}=f;
  const len=Math.abs(front-back),rise=f.y-apron,lid=f.y+f.h;
  const width=d=>4.08+1.84*d/len,x=d=>front+s*d;
  const rear=1.298,run=7.163,base=len-rear-run;
  const title=name+' Lecture Theatre',col=s>0?'#102247':'#1d3a5d';
  f.wall(front,mid,.166,8.176,f.levels[4],lid,white);
  const lo=f.levels[4]-.023;
  for(const d of sides){
    const tilt=-s*d*Math.atan(1.84/len);
    const trim=(i,j,y,h,c=white,thick=.172,off=0,solid=false)=>{
      const m=(i+j)*.5,u=x(m),z=mid+d*(width(m)-off),w=(j-i)/Math.cos(tilt);
      box(c,u,y+h*.5,z,w,h,thick,'paint',{ry:tilt});
      if(solid)block(u,z,w,thick,y,h+y,tilt);
    };
    const door=s===1&&d===1;
    const at=frontX-front,lower=at-doorWidth*.5,upper=at+doorWidth*.5;
    for(const [i,j] of door?[[0,lower],[upper,len]]:[[0,len]]){
      trim(i,j,lo,lid-lo,white,.172,0,true);
      trim(i,j,apron,.121,'#dcd5c8',.031,.097);
    }
    if(d===-1||s===-1){
      const r=s>0?2.096:1.654;
      trim(r-.865,r+.865,apron,2.143,'#ccbfad',.082,.119);
      for(const side of sides){
        const a=r+.422*side;
        box(oak,x(a),apron+1.033,mid+d*(width(a)-.163),.823,2.061,.036,'timber',{ry:tilt});
        box(steel,x(r+.11*side),apron+1.025,mid+d*(width(r+.11*side)-.198),.047,.212,.045,'steel');
      }
    }
    if(door){
      trim(lower,upper,apron+2.131,lid-apron-2.131,white,.172,0,true);
      frontDoor(f);
    }
    trim(0,len,lid-.412,.277,'#faf9f1',.221,.046);
    for(const y of [2.444,2.521,2.569])trim(0,len,apron+y,.034,'#e5ded1',.049,.109);
    const a=[x(base+.152),apron+.957,mid+d*(width(base)-.224)];
    const b=[x(base+run),f.y+.964,mid+d*(width(base+run)-.224)];
    beam(soot,a,b,.027);
    for(let i=0;i<=5;i++){
      const q=a.map((v,j)=>v+(b[j]-v)*i/5);
      beam(steel,q,[q[0],q[1]-.135,q[2]+.146*d],.014);
    }
    // Rear timber lining and open double doors onto the landing.
    const v=mid+d*4.727;
    const left=mid+d*3.616,right=mid+d*5.838;
    f.door(back,v,s*half,2.222,name+' Lecture Theatre');
    // Both pairs swing out on to the shared landing. Opening inwards
    // would put the leaves across the narrow back aisle behind the seats.
    for(const z of [left,right]){
      box('#ac7750',back+s*.405,f.y+1.06,z,.826,2.115,.059,'timber');
      box(steel,back+s*.657,f.y+1.015,z,.073,.215,.075,'steel');
      block(back+s*.405,z,.826,.065,f.y-.075,f.y+2.115);
    }
    sign('Foyer',back-s*.11,f.y+2.341,v,1.322,.186,-s*half);
  }
  f.wall(back,mid,.166,7.234,lo,lid,oak,'timber');
  for(let j=-6;j<=6;j++){
    const z=mid+j*.554;
    box(j%2?'#995d3e':'#985b3b',back-s*.094,f.y+1.69,z,.047,3.352,.548,'timber');
  }
  box('#3e3833',back-s*.146,f.y+1.623,mid,.097,1.448,2.721);
  box('#263341',back-s*.197,f.y+1.639,mid,.016,1.316,2.536,'gloss');
  sign(title,back-s*.139,f.y+2.708,mid,2.313,.226,-s*half,'#584136');
  // Step plates follow the taper. Keep the collision footprint inside
  // the rendered walls, particularly at the openings onto the gallery.
  const section=(i,j,b,c,k,edge)=>{
    const dist=(i+j)*.5,u=x(dist),w=width(dist)*2;
    box(c,u,b-.135,mid,j-i,.27,w,k);
    block(u,mid,j-i,w,b-.235,b-.19);
    f.surface(Math.min(x(i),x(j)),Math.max(x(i),x(j)),mid-w/2,mid+w/2,b,title,s===1&&b<(f.y+apron)/2?4:5);
    if(edge)box('#dddcd8',x(i+.031),b+.003,mid,.06,.006,w-.121,'steel');
  };
  for(let i=0;i<4;i++)section(base*i/4,base*(i+1)/4,apron,'#9d583b','parquet');
  for(let j=0;j<18;j++)section(base+run*j/18,base+run*(j+1)/18,
    apron+rise*(j+1)/18,'#555960','carpet',true);
  for(let j=0;j<2;j++)section(len-rear+j*rear/2,len-rear+(j+1)*rear/2,f.y,'#54565b','carpet');
  const pitch=.502,aisle=1.13;
  for(let j=0;j<rows.length;j++){
    const u=x(base+(j+.162)*run/rows.length),b=apron+rise*(j+1)/rows.length;
    const n=rows[j]/2;
    for(const d of sides){
      const centre=mid+d*(aisle+n*pitch)/2;
      box('#383944',u,b-.148,centre,.79,.296,n*pitch,'carpet');
      block(u,centre,.755,n*pitch,b-.426,b+1.08);
      for(let i=0;i<n;i++){
        const z=mid+d*(aisle*.5+pitch*(.5+i));
        upholstered(f,u,z,b,s*half,pitch,col);
        box('#f3ead4',u+s*.009,b+.696,z-s*pitch*.5,.428,.044,.051,'gloss');
      }
    }
  }
  stage(f,t);
}


function approach(f){
  const {y,block,box,sign,beam}=f,base=131.397,land=133.16,end=134.646;
  const c=-7.992,d=-5.757,v=(c+d)/2;
  const title='Read Lecture Theatre · Stage entrance';
  stepStrip(f,base,v,land-base,d-c,y,apron-y,6,title,'stone','#aaa59b');
  f.floor(land,end,c,d,apron,'#b1aca4','stone',apron-y);
  f.surface(land,end,c,d,apron,title);
  block((land+end)/2,v,end-land,d-c,y,apron-.19);
  f.partition(end,v,.122,d-c);
  for(const z of [c,d]){
    beam(soot,[base,y+1.077,z],[land,apron+.964,z],.027);
    for(let j=0;j<3;j++){
      const t=j/2;
      f.round('#585856',base+(land-base)*t,y+.531+(apron-y)*t,z,.021,1.071);
    }
    block((base+land)/2,z,land-base,.072,y-.06,apron+.961);
  }
  f.partition(132.996,d,3.203,.124);
  sign('Read    ·    6 steps',end-.091,y+2.492,v,1.652,.244,-half);
  sign('Read    ↑',131.392,y+2.716,v,1.979,.266,-half);
  // The separate rising corridor serves the archive and the 1851
  // Commission. Both are closed beyond their public doorways.
  const ramp=134.96,last=154.14,low=-5.693,high=-3.254,w=high-low;
  const a=.452,up=y+a,go=ramp-base,m=(low+high)/2,theta=Math.atan2(a,go);
  const label='College Archives · 1851 Royal Commission';
  box('#777873',base+go/2,y+a/2-.051,m,Math.hypot(go,a),.101,w,'carpet',{rz:theta});
  f.surface(base,ramp,low,high,u=>y+a*(u-base)/go,label);
  f.floor(ramp,last,low,high,up,'#767773','carpet',a);
  f.surface(ramp,last,low,high,up,label);
  block((ramp+last)/2,m,last-ramp,w,y-.116,up-.19);
  for(const z of [low+.088,high-.088])beam('#535559',[base,y+.941,z],[ramp,up+.941,z],.032);
  f.partition((base+last)/2,high+.038,last-base,.119);
  f.partition((end+last)/2,low-.038,last-end,.122);
  sign('College Archives   ↑',132.661,y+2.252,high-.051,1.962,.211,pi);
  for(const [u,text] of [[137.49,'College Archives'],[142.15,'Corporate Records'],[150.34,'1851 Royal Commission']]){
    box(staff,u,up+1.035,low+.024,1.319,2.069,.083,'timber');
    box(steel,u-.501,up+.977,low+.09,.038,.213,.084,'steel');
    box('#375361',u-.361,up+1.604,low+.081,.236,.58,.047,'gloss');
    sign(text,u,up+2.236,low+.04,2.217,.24,0,'#30547a');
  }
  box('#716e70',last+go/2,y+a/2-.051,m,Math.hypot(go,a),.101,w,'carpet',{rz:-theta});
  f.surface(last,last+go,low,high,u=>up-a*(u-last)/go,label);
  f.partition(156.473,low-.04,4.665,.115);
  f.partition(155.631,high+.04,2.982,.115);
  // On the south only a short lobby is drawn in the published plan.
  f.partition(133.319,-20.527,3.837,.119);
  f.partition(135.247,-19.024,.129,3.006);
  f.partition(133.5,-17.487,4.109,.119);
  sign('Staff only',135.152,y+1.68,-18.449,1.39,.218,-half);
  f.door(135.158,-19.578,-half,1.138,'',oak,false);
  f.partition(157.368,-14.118,.126,16.483);
}
function landing(f){
  const {y,partition,box,sign}=f;
  for(const d of sides){
    const v=mid+d*5.92;
    f.door(144.54,v,d>0?0:pi,2.68,'Read     /     Pippard');
    sign(d>0?'←   Pippard           Read   →':'←   Read           Pippard   →',
      144.54,y+1.692,mid+d*1.328,2.327,.281,d>0?0:pi,'#235393');
    box('#fdf9e8',144.54,y+3.292,mid+d*3.61,1.261,.032,.193,'lamp');
  }
  f.wall(144.54,mid,2.689,2.456,y,y+f.h,'#b39678','timber');
  for(const z of [mid-1.229,mid+1.229])box('#ebebe7',144.54,y+1.696,z,2.503,.425,.103);
  f.label(143.213,145.868,-18.31,-6.39,'Read and Pippard · Foyer');
  // Northern passage up to the rear stair and the staff rooms. Leave
  // the entire south cross-aisle clear for the two Blyth Gallery doors.
  let start=131.33;
  for(const [x,text] of [[133.412,'Office'],[137.134,'Union'],[140.637,'Staff'],[148.497,'Office'],[153.374,'Staff']]){
    const b=x-.614;
    partition((start+b)/2,-4.653,b-start,.121);
    f.door(x,-4.653,pi,1.228,text,oak,false);
    partition(x-1.633,-3.411,.1,2.499);
    start=x+.614;
  }
  partition((start+156.74)/2,-4.653,156.74-start,.121);
  partition(156.74,-3.383,.121,2.54);
  partition(131.376,-5.259,.117,1.22);
  partition(131.408,-3.41,.111,2.518);
  partition(159.014,-10.066,.153,5.583);
  partition(159.014,-18.811,.153,7.287);
  f.door(159.014,-14.012,-half,2.31,'Staff',staff,false);
  for(let j=0;j<4;j++)partition(161.68,-7.271-j*4.103,5.326,.124);
  partition(149.514,-21.04,.144,2.973);
  partition(155.674,-18.895,6.631,.124);
  partition(151.428,-20.621,.133,3.672);
  partition(150.4,-19.527,1.873,.117);
  partition(152.351,-20.676,.114,3.526);
  sign('Blyth Gallery',149.412,y+1.709,-21.04,2.39,.238,-half);
  sign('Read and Pippard    ↑',131.384,y+2.604,-7.224,2.341,.22,-half);
  sign('Read and Pippard     →',140.347,y+1.654,-4.738,2.388,.225,pi);
}
export function upperWest(f){
  if(f.level===4)return approach(f);
  for(const t of theatres)fan(f,t);
  landing(f);
}

// Library and Sherfield furniture. Bake local offsets into the floor batch.
// The chair at a desk looks along -v. Sofas open towards +v.
import {Euler} from 'three';

const PI=Math.PI,sides=[-1,1],black='#22272d',rubber='#161a1f',grey='#565e65';
const alloy='#adb4b5',white='#f1f0ec',birch='#dfc59b',blue='#4075a2';
const euler=new Euler();

function frame(f,u,v,a=0){
  const c=Math.cos(a),s=Math.sin(a),straight={ry:a},y=f.y;
  const loc=(x,z)=>[u+c*x+s*z,v+c*z-s*x];
  function box(col,x,h,z,w,b,d,kind='paint',turn=0,tilt=0,roll=0){
    let angle=turn||roll?{ry:a+turn,rz:roll}:straight;
    if(tilt){
      const {x:rx,y:ry,z:rz}=euler.set(tilt,a+turn,roll,'YXZ').reorder('XYZ');
      angle={rx,ry,rz};
    }
    f.box(col,u+c*x+s*z,y+h,v+c*z-s*x,w,b,d,kind,angle);
  }
  function roll(col,x,h,z,r,length,turn=0,kind='cloth'){
    const [px,pz]=loc(x,z);
    f.round(col,px,y+h,pz,r,length,kind,{ry:a+turn,rz:PI/2});
  }
  function contact(x,h,z,w,d,turn=0){
    const [px,pz]=loc(x,z);
    f.shade(px,y+h+.0025,pz,w,d,.37,a+turn);
  }
  function solid(w,d,top,z=0){
    const [x,t]=loc(0,z);
    f.block(x,t,w,d,y-.18,y+top,a);
    f.shade(x,y+.007,t,w+.16,d+.18,.48,a);
  }
  return {loc,box,roll,contact,solid,low:f.low};
}

// Height-adjustable shell with a separate lumbar support and waterfall lip.
// Raised worktops get a foot rail and a high seat on a fixed frame.
function seat({box,roll,low},ink,style,raise=0,loose=false){
  if(style==='lounge'){
    box(ink,0,.294,0,.644,.191,.625,'cloth');
    box(ink,0,.407,low?-.047:-.018,.507,.132,low?.549:.49,'cloth');
    box(ink,0,.61,.226,.649,low?.518:.47,.151,'cloth',0,.138);
    if(!low){
      box(ink,0,.647,.139,.497,.389,.069,'cloth',0,.138);
      roll(ink,0,.407,-.257,.066,.498);
      roll(ink,0,.832,.256,.073,.641);
    }
    for(const side of sides){
      box(ink,side*.289,.475,-.036,.09,low?.282:.243,.562,'cloth');
      if(low)box(black,side*.241,.109,0,.055,.218,.486);
      else{
        roll(ink,side*.289,.594,-.036,.045,.553,PI/2);
        for(const end of sides)
          box('#9f7750',side*.245,.11225,end*.236,.047,.218,.047,'timber',0,-end*.09,side*.083);
      }
    }
    return;
  }
  const shell=style==='shell',task=style==='task'||shell,y=.448+raise,b=task?.379:.312;
  if(shell){
    // The Library group seats have a thin, swept back on a chrome base.
    // Fan the edges forward, narrowing the shell towards the shoulders.
    box(ink,0,y,0,.449,.052,.398,'gloss');
    box(ink,0,y+.201,.207,.277,.414,.036,'gloss',0,.175);
    for(const s of sides){
      box(ink,s*.175,y+.172,.184,.108,.374,.036,'gloss',s*.332,.163,s*.122);
      if(!low)box(ink,s*.144,y+.368,.219,.072,.054,.032,'gloss',s*.184,.165,s*.228);
    }
    if(!low)roll(ink,0,y-.008,-.195,.024,.423,0,'gloss');
    box(alloy,0,y*.5,0,.044,y-.031,.044,'steel');
    box(grey,0,y-.056,0,.195,.061,.254);
    for(let i=0;i<5;i++){
      const a=i*PI*.4,x=Math.sin(a),z=Math.cos(a);
      box(alloy,.118*x,.079,.118*z,.026,.027,.248,'steel',a,.156);
      if(!low&&loose)roll(rubber,.23*x,.032,.23*z,.031,.047,a,'paint');
      else box(rubber,.23*x,.032,.23*z,.049,.064,.058,'paint',a);
    }
    return;
  }
  box(ink,0,y,0,.449,.069,.421,'cloth');
  box(ink,0,y+.282,.187,low?.418:.312,b,.053,'cloth',0,.121);
  if(!low){
    // The side wings turn slightly towards the sitter.
    for(const side of sides)
      box(ink,side*.177,y+.282,.18,.069,b-.028,.049,'cloth',side*.199,.121);
    box(ink,0,y-.008,-.21,.418,.049,.024,'cloth',0,-.21);
    box(task?black:grey,0,y-.039,.008,.404,.032,.396);
  }
  if(task){
    box(black,0,y+.087,.205,.072,.273,.036,'paint',0,.081);
    box(black,0,(y-.032)/2,0,.066,y-.032,.066);
    if(low){
      for(const side of sides)box(black,0,.035,0,.471,.07,.045,'paint',side*PI/4);
      return;
    }
    box('#41484d',0,y+.284,.216,.388,.356,.024,'mesh',0,.121);
    box(grey,0,y+.182,.23,.294,.046,.021,'paint',0,.121);
    box(alloy,0,y-.132,0,.069,.099,.069,'steel');
    box(black,.109,y-.074,.061,.219,.021,.022,'paint',.27);
    for(let i=0;i<5;i++){
      const t=i*PI*.4,x=Math.sin(t),z=Math.cos(t);
      box(black,.11*x,.081,.11*z,.038,.032,.233,'paint',t,.157);
      if(loose)roll(rubber,.222*x,.032,.222*z,.032,.047,t,'paint');
      else box(rubber,.222*x,.032,.222*z,.049,.064,.056,'paint',t);
    }
  }else{
    for(const side of sides){
      const x=side*.197;
      box(alloy,x,.014,0,.028,.028,.442,'steel');
      box(alloy,x,y*.5,-.158,.026,y,.026,'steel',0,.132);
      box(alloy,x,y-.04,.008,.026,.027,.404,'steel');
      box(alloy,x,y+.052,.177,.023,.211,.023,'steel',0,.111);
    }
    if(raise>.12)box(alloy,0,raise-.024,-.165,.416,.031,.035,'steel');
  }
}

// An all-in-one, viewed from the seated side. Only the inset display gets
// the floor kit's desktop texture. The reverse is a dark equipment casing.
function computer({box,contact,low},h,pitch,id){
  const w=Math.min(.531,pitch*.74),b=w*9/16;
  const z=-.159+.012*Math.sin(id),x=.012*Math.cos(id*2),y=h+.329;
  box(grey,x,h+.012,z-.024,.214,.024,.182);
  box(alloy,x,h+.133,z-.065,.069,.241,.034,'steel');
  box(black,x,y-.006,z,w+.032,b+.044,.051);
  box('#ffffff',x,y,z+.03,w,b,.01,'screen');
  const mouse=Math.min(.299,pitch*.409),mz=.154+.027*Math.sin(3.3*id);
  box(black,-.026,h+.011,.159,.415,.022,.139);
  box(black,mouse,h+.015,mz,.061,.03,.098);
  if(low)return;
  contact(x,h,z-.024,.388,.294);
  contact(-.026,h,.159,.54,.209);
  contact(mouse,h,mz,.108,.141);
  box('#343942',x,y-.029,z-.046,w*.56,b*.57,.048);
  box(grey,x,y-b*.5-.018,z+.026,w*.91,.014,.005);
  box('#c6ead9',x+w*.429,y-b*.5-.017,z+.03,.008,.004,.003,'lamp');
  box('#50565a',mouse,h+.031,mz-.006,.01,.006,.025);
  for(let i=-2;i<=2;i++)
    box('#4a5159',-.069,h+.024,.159+i*.025,.3,.005,.018);
  box('#444a52',.13,h+.024,.159,.078,.005,.115);
  box('#696f73',-.072,h+.026,.208,.11,.005,.016);
  function lead(x0,z0,x1,z1){
    box(black,(x0+x1)/2,h+.002,(z0+z1)/2,.005,.003,Math.hypot(x1-x0,z1-z0),
      'paint',Math.atan2(x1-x0,z1-z0));
  }
  lead(-.112,.091,x-.081,z);
  lead(mouse,mz-.047,mouse-.027,z-.024);
  lead(mouse-.027,z-.024,x+.09,z-.056);
}

// Sparse desk traces. Nothing depends on load order, time or camera pose.
function supplies(f,{box,loc,contact},h,pitch,pc,id){
  const value=Math.sin(47.71*id)*412.157,choice=value-Math.floor(value);
  if(choice>.22||f.low)return;
  const x=pc?-.365:.17*Math.sin(id*3),z=pc?.012:.069;
  if(choice<.051&&pitch>(pc?.96:.63)){
    const [u,v]=loc(-pitch*.364,-.195);
    const bottle=(col,dy,r,t,kind)=>f.round(col,u,f.y+h+dy,v,r,t,kind);
    contact(-pitch*.364,h,-.195,.129,.126);
    bottle(choice<.026?'#497479':'#a05646',.091,.036,.182,'gloss');
    bottle(alloy,.19,.03,.017,'steel');
    bottle(black,.208,.026,.023,'paint');
  }else if(!pc||pitch>1.06){
    const colour=choice<.104?'#bb7d47':choice<.159?'#417878':'#6f5671';
    const turn=Math.sin(4*id)*.142;
    contact(x,h,z,.267,.337,turn);
    box(colour,x,h+.011,z,.211,.022,.278,'paint',turn);
    box('#f5efdc',x,h+.022,z,.201,.012,.273,'paint',turn);
    if(choice<.142)box(colour,x,h+.029,z,.211,.004,.278,'paint',turn);
    else{
      box('#b9bec3',x-.043,h+.029,z-.06,.084,.002,.011,'paint',turn);
      box('#273e58',x+.061,h+.033,z+.014,.009,.009,.148,'paint',.208+turn);
    }
  }
}

function bench({box,low},w,n,pitch,h,two,wood,pc,carrel,light,screen){
  const depth=two?1.6:.8,spine=two?0:-.376;
  box(wood?birch:white,0,h-.018,0,w,.036,depth,wood?'timber':'gloss');
  if(!low){
    box(wood?'#ba9167':'#c3c6c6',0,h-.039,0,w-.009,.011,depth-.012);
    box(grey,0,h-.089,spine*.68,w-.096,.089,.123);
  }
  const panel=pc?.467:.394,rail=h+(pc?.609:.537);
  if(carrel)box(screen,0,h+panel/2,spine,w-.026,panel,.039,'cloth');
  if(light){
    box(alloy,0,rail,spine*.612,w-.052,.04,.073,'steel');
    box('#fff8e7',0,rail-.023,spine*.612,w-.064,.008,.06,'lamp');
  }
  for(let i=0;i<=n;i++){
    const end=i===0?1:i===n?-1:0,t=(i-n*.5)*pitch;
    const px=t+end*.044;
    if(i%2===0||end){
      for(const side of sides){
        const z=side*(depth/2-.117);
        box(alloy,px,(h-.036)/2,z,.054,h-.036,.052,'steel');
        if(!low)box(grey,px,.015,z,.058,.03,.058);
      }
      if(!low)box('#868f94',px,h-.076,0,.051,.069,depth-.13,'steel');
      if(light){
        const top=carrel?h+panel:h;
        box(alloy,px,(rail+top)/2,spine*.612,.023,rail-top,.027,'steel');
        if(carrel&&!two)box(alloy,px,top,spine*.8,.023,.023,.183,'steel');
      }
    }
    if(carrel){
      const x=t+end*.017;
      box(screen,x,h+panel/2-.002,0,.032,panel-.004,depth-.071,'cloth');
      if(!low)for(const side of two?sides:[1]){
        box('#b2babf',x,h+.033,side*(depth*.5-.146),.034,.066,.053,'steel');
      }
    }
    if(i===n)continue;
    if(!low){
      const x=t+pitch*.5;
      if(!carrel&&i)box('#aaafb1',t,h+.001,0,.004,.002,depth-.017);
      for(const side of two?sides:[1]){
        const z=spine+side*.083;
        box('#747d82',x+side*pitch*.316,h+.004,z,.163,.008,.061);
        box(black,x+side*pitch*.316,h+.009,z,.135,.004,.037);
      }
    }
  }
}

function settee({box,roll,solid,low},n,col,high){
  const width=n*.61+.2,back=high?1.436:.86;
  box(black,0,.09,0,width-.133,.18,.677);
  box(col,0,.25,0,width-.028,.196,.795,'cloth');
  box(col,0,(back+.178)/2,-.365,width,back-.178,.11,'cloth');
  for(const side of sides){
    const x=side*(width/2-.051);
    box(col,x,.422,.034,.098,.503,.756,'cloth');
    if(high)box(col,x,(back+.672)/2,-.036,.087,back-.672,.671,'cloth');
  }
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*.61;
    box(col,x,.404,low?.106:.076,.599,.125,low?.608:.552,'cloth');
    box(col,x,.628,-.238,.603,low?.466:.405,.144,'cloth',0,-.124);
    if(!low){
      roll(col,x,.404,.356,.062,.594);
      roll(col,x,.826,-.263,.072,.599);
    }
  }
  solid(width,.84,Math.max(.904,back));
}

export function studySeats(f){
  function chair(u,v,a=0,ink='#445771',style='task'){
    seat(frame(f,u,v,a),ink,style,0,true);
    const size=style==='lounge'?.962:.764;
    f.shade(u,f.y+.007,v,size,size,.39,a);
  }
  function desk(u,v,a=0,n,options={}){
    if(!n)return;
    const {pitch=1.12,double:two=false,pc=false,carrel=false,light=false,wood=false,
      height:h=.745,ink=pc?'#3d4750':'#445771',screen=blue,seed=Math.round(u*79+v*131)}=options;
    const row=frame(f,u,v,a),width=n*pitch;
    bench(row,width,n,pitch,h,two,wood,pc,carrel,light,screen);
    for(const side of two?sides:[1])for(let i=0;i<n;i++){
      const id=seed+3.7*i+side*47.81,angle=side>0?a:a+PI;
      const [x,z]=row.loc((i+.5-n/2)*pitch,two?side*.4:0);
      const station=frame(f,x,z,angle);
      if(pc)computer(station,h,pitch,id);
      supplies(f,station,h,pitch,pc,id);
      const [cx,cz]=station.loc(.034*Math.sin(id*2.47),.564+.021*Math.cos(id));
      const turn=angle+.117*Math.sin(id*3.18);
      seat(frame(f,cx,cz,turn),ink,options.chair??(h>.91?'sled':'task'),h-.745);
    }
    row.solid(width,two?2.56:1.26,h+(light?.633:pc?.51:carrel?.394:.22),two?0:.23);
  }
  function sofa(u,v,a,n=2,col='#587587',high=false){
    settee(frame(f,u,v,a),n,col,high);
  }
  function table(u,v,a,w,d,col=birch){
    const {box,solid,low}=frame(f,u,v,a);
    const kind=Math.abs(parseInt(col.slice(1,3),16)-parseInt(col.slice(5),16))<20?'gloss':'timber';
    box(col,0,.722,0,w,.04,d,kind);
    const x=w*.5-Math.min(.083,w*.22),z=d*.5-Math.min(.083,d*.22);
    for(const side of sides){
      box('#747c7e',0,.662,z*side,x*2,.08,.036);
      for(const end of sides){
        box(alloy,x*end,.353,z*side,.047,.706,.047,'steel');
        if(!low)box(black,x*end,.015,z*side,.05,.03,.05);
      }
    }
    solid(w,d,.742);
  }
  function pod(u,v,a,{ink='#65727c',screen='#747f86',wood=true,seed=0,places=6,canopy=false}={}){
    const booth=frame(f,u,v,a),{box,roll,solid}=booth;
    const n=places/2,w=.699*n+.203,H=canopy?2.019:1.51;
    box(screen,.059-w/2,(H+.062)/2,0,.118,H-.062,2.38,'cloth');
    if(canopy){
      box(screen,0,H,0,w,.108,2.38,'cloth');
      box(white,.015,H-.064,0,w-.21,.022,.081,'lamp');
    }
    for(const side of sides){
      box(screen,.0575,(H+.062)/2,side*1.129,w-.121,H-.062,.122,'cloth');
      box(black,.055,.086,side*.856,w-.251,.172,.495);
      box(ink,.055,.243,side*.837,w-.185,.198,.609,'cloth');
      for(let i=0;i<n;i++){
        const x=.054+(i+.5-n*.5)*.699;
        box(ink,x,.399,side*(f.low?.792:.821),.687,.129,f.low?.568:.516,'cloth');
        box(ink,x,.676,side*.977,.69,.49,.165,'cloth',0,side*.123);
        if(!f.low)roll(ink,x,.399,side*.57,.064,.682);
      }
      if(n===1&&side===1)continue;
      const foot=n===1?0:side*(w/2-.54);
      box(grey,foot,.356,0,.077,.712,.448);
      if(!f.low)box(black,foot,.017,0,.212,.034,.55);
    }
    box(wood?birch:white,0,.726,0,w-.284,.04,.755,wood?'timber':'gloss');
    if(n>1){
      box(grey,.32-w*.5,.751,0,.122,.011,.207);
      supplies(f,booth,.746,1.12,false,seed+3.71);
    }
    solid(w,2.38,H);
  }
  Object.assign(f,{desk,chair,sofa,table,pod});
}

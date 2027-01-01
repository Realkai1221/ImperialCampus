// Sherfield west to east, opposite the page axis on the GEEP. The 2025
// fit-out changed most of the partitions within the three long strips.
const PI=Math.PI, turn=PI/2, pair=[-1,1];
const ink='#29363f', navy='#183b6c', ash='#d4ad7d', cream='#f3f0e7';
const sea='#276766', denim='#385480', rose='#a84951', ochre='#d7a54e';
const mullion='#536267', pale='#d7e0dc', steel='#aeb7b5';
const SOUTH=-18.72, NORTH=-5.87, FRONT=-8.54, BACK=-16.18;

// Compose an outward lean followed by azimuth, in the kit's XYZ order.
function leafAngle(a,t){
  const c=Math.cos(a),s=Math.sin(a),p=Math.cos(t),q=Math.sin(t);
  return {rx:Math.atan2(q,c*p),ry:Math.asin(s*p),rz:Math.atan2(-s*q,c)};
}

// All fittings face +v in their own coordinates. Keep their collision and
// shadow transforms in the same frame as the actual joinery.
function fixture(f,u,v,a){
  const c=Math.cos(a),s=Math.sin(a);
  const point=(x,z)=>[u+c*x+s*z,v+c*z-s*x];
  return {
    point,
    box(col,x,y,z,w,h,d,kind='paint',angle=0){
      const [i,j]=point(x,z);
      f.box(col,i,f.y+y,j,w,h,d,kind,{ry:a+angle});
    },
    post(col,x,y,z,r,h,kind='steel'){
      const [i,j]=point(x,z);
      f.round(col,i,f.y+y,j,r,h,kind);
    },
    sign(text,x,y,z,w,h,bg=navy,fg=cream){
      const [i,j]=point(x,z);
      f.sign(text,i,f.y+y,j,w,h,a,bg,fg);
    },
    solid(x,z,w,d,h){
      const [i,j]=point(x,z);
      f.block(i,j,w,d,f.y-.05,f.y+h,a);
      f.shade(i,f.y+.009,j,w+.51,d+.46,.52,a);
    }
  };
}

function across(f,l,r,v,col=cream){
  f.partition((l+r)*.5,v,r-l,.14,f.y,f.h,col);
}
function side(f,u,b,t,col=cream){
  f.partition(u,(b+t)/2,.14,t-b,f.y,f.h,col);
}
function front(f,l,r,v,x,w,a,name,glazed=true,col=navy,open=true){
  for(const [p,q] of [[l,x-w/2],[x+w/2,r]]){
    if(q-p<.001)continue;
    if(glazed&&q-p>.8)f.glaze((p+q)/2,v,a,q-p);
    else across(f,p,q,v);
  }
  f.door(x,v,a,w,name,col,open);
}
function rug(f,l,r,b,t,col,material='carpet'){
  f.floor(l,r,b,t,f.y+.003,col,material,.008);
}

// Ribbed felt strips and oak battens are set on dark backing boards.
function ribbed(f,g,x,z,w,base,h,col=ash){
  const n=Math.ceil(w/(f.low?.16:.086));
  g.box('#54493f',x,base+h*.5,z,w,h,.034,'cloth');
  for(let i=0;i<n;i++)g.box(i%4===1?'#b89064':col,
    x+((i+.5)/n-.5)*w,base+h*.5,z+.024,w*.69/n,h,.025,'timber');
}

function planter(f,u,v,r=.27){
  const {y}=f, n=f.low?6:11;
  f.shade(u,y+.008,v,r*3.5,r*3.5,.67);
  f.round('#484746',u,y+r*.14,v,.83*r,.28*r,'paint');
  f.round('#ebe9df',u,y+r*1.02,v,.96*r,1.74*r,'stone');
  f.round('#d6d5c7',u,y+r*1.84,v,r,.22*r,'stone');
  f.round('#3b3229',u,y+1.959*r,v,.91*r,.018,'paint');
  f.block(u,v,1.9*r,1.9*r,y-.05,y+2.8*r);
  for(let i=0;i<n;i++){
    const a=i*2.4+u,dx=Math.sin(a)*r,dz=Math.cos(a)*r;
    const top=y+r*(3.16+1.7*((i*7)%11)/10),spread=1.23-.68*i/n;
    f.beam('#4e743f',[u+.26*dx,y+1.94*r,v+.26*dz],
      [u+spread*dx,top,v+spread*dz],r*.037,'paint');
    const b=[u+dx*spread,top,v+dz*spread];
    const leaf=['#56815d','#688c4a','#306246','#8da35f'][i%4];
    const tilt=.43+.83*(i%3)/2;
    f.box(leaf,b[0],top,b[2],.51*r,1.12*r,.043*r,'paint',leafAngle(a,tilt));
    if(!f.low){
      const tip=.643*Math.sin(tilt+.08);
      f.box(leaf,b[0]+tip*dx,top+.643*r*Math.cos(tilt+.08),b[2]+tip*dz,
        .279*r,.331*r,.036*r,'paint',leafAngle(a,tilt+.168));
      const p=t=>[b[0]+dx*(t*Math.sin(tilt)-.024*Math.cos(tilt)),top+r*(t*Math.cos(tilt)+.024*Math.sin(tilt)),
        b[2]+dz*(t*Math.sin(tilt)-.024*Math.cos(tilt))];
      f.beam('#93a75f',p(-.52),p(.43),.004,'paint');
    }
  }
}

// Steel hoops, hanging wire and rosettes of silver-green Tillandsia.
function airPlants(f,u,v,n){
  const {y,h}=f;
  // Shallow suspended timber lattice. The hoops hang from its centre rail.
  for(const k of pair){
    f.box(ash,u,y+h-.153,v+.319*k,n*1.06,.078,.038,'timber');
    for(const j of pair)f.beam(mullion,[u+.404*n*j,y+h,v+.319*k],
      [u+.404*n*j,y+h-.134,v+.319*k],.008);
  }
  for(let i=0;i<=2*n;i++)
    f.box(ash,u+(i-n)*.529,y+h-.143,v,.034,.064,.651,'timber');
  f.box(ink,u,y+h-.179,v,n*1.06,.047,.031,'steel');
  for(let i=0;i<n;i++){
    const x=u+(i-(n-1)*.5)*1.06,cy=y+h-.88-.19*((i*3)%5)/4;
    const r=.244+.045*(i%3);
    f.beam(ink,[x,y+h-.192,v],[x,cy+r,v],.007);
    const count=f.low?8:14;
    const p=a=>[x+r*Math.cos(a),cy+r*Math.sin(a),v];
    for(let j=0;j<count;j++)f.beam('#b79459',p(2*PI*j/count),p(2*PI*(j+1)/count),.009);
    f.round('#7f6045',x,cy-r+.055,v,.084,.096,'stone');
    for(let j=0;j<(f.low?6:12);j++){
      const a=j*2.4+i,s=.112+.061*(j%3),z=cy-r+.064,dh=.135+.052*(j%4);
      f.box(['#6b8b6b','#87a294','#446950'][j%3],x+s*.5*Math.sin(a),z+.5*dh,
        v+s*.5*Math.cos(a),.038,Math.hypot(dh,s),.015,'paint',leafAngle(a,Math.atan2(s,dh)));
    }
  }
}

function info(f,u,v,a,title,col=sea){
  const g=fixture(f,u,v,a);
  g.box(mullion,0,1.47,0,1.87,1.09,.052,'steel');
  g.box('#cec9b9',0,1.47,.028,1.83,1.045,.016,'cloth');
  g.sign(title,0,1.89,.049,1.82,.188,col);
  for(let i=0;i<5;i++){
    const x=(i-2)*.342,sz=i%2?.46:.58,z=1.412+.039*Math.sin(i*6+u);
    const tone=[denim,rose,sea,ochre,navy][i];
    g.box(i===1?'#f0cf91':cream,x,z,.042,.301,sz,.012);
    g.box(tone,x,z+sz*.249,.050,.28,sz*.415,.007);
    if(!f.low){
      for(let j=0;j<4;j++)g.box('#85847a',x-(j===3?.04:0),z-.047-.045*j,.051,j===3?.14:.22,.009,.006);
      g.box(ink,x,z+sz*.48,.054,.014,.019,.008,'steel');
    }
  }
}

function leaflets(g,x,z,top){
  g.box(steel,x,top+.016,z,.37,.032,.16,'steel');
  for(let i=0;i<3;i++){
    const t=x+(i-1)*.114;
    g.box(cream,t,top+.135,z,.106,.22,.042);
    g.box([sea,rose,navy][i],t,top+.192,z+.024,.103,.09,.008);
    g.box('#9abaaf',t,top+.132,z+.025,.085,.011,.009);
  }
  g.box('#94bdc4',x,top+.073,z+.048,.365,.115,.012,'glass');
}

function service(f,u,v,a,title,col){
  const g=fixture(f,u,v,a),{box,post}=g;
  // Accessible section to the left of a higher slatted transaction counter.
  g.solid(0,-.24,3.54,1.44,1.12);
  box(ink,0,.055,-.03,3.24,.11,.69,'steel');
  box('#d9d5c9',0,.414,-.03,3.41,.618,.76);
  box('#ba915e',0,.729,0,3.54,.036,.879,'timber');
  box(cream,0,.762,0,3.541,.031,.88,'gloss');
  box(col,-1.081,.427,.356,1.235,.588,.036);
  box(col,.611,.595,.38,2.13,.948,.12);
  ribbed(f,g,.61,.45,2.132,.106,.914);
  box(ink,.608,1.038,.359,2.21,.054,.304,'steel');
  box('#f5f1e6',.61,1.082,.35,2.228,.055,.328,'stone');
  box('#ffe7b7',.61,1.001,.50,2.094,.015,.024,'lamp');
  box(col,1.635,.877,.073,.097,.332,.6);
  // Monitor and cable chase are visible from the queue side.
  box('#272f39',.72,.793,-.06,.334,.028,.228);
  post('#5c666e',.72,.974,-.019,.035,.362);
  box(ink,.72,1.209,-.086,.596,.352,.062);
  box('#41484b',.72,1.185,-.034,.302,.162,.063);
  box('#ffffff',.72,1.209,-.121,.569,.318,.012,'screen');
  box('#363d40',.72,.792,-.326,.434,.024,.138);
  if(!f.low)for(let i=0;i<4;i++)box('#1a1f21',.72,1.312+i*.009,-.052,.368,.005,.01);
  f.chair(...g.point(.65,-.752),a+PI+.1,ink,'task');
  leaflets(g,1.402,.32,1.111);
  box(col,-1.265,.792,.014,.383,.019,.286,'cloth',-.16);
  box(cream,-1.26,.806,.014,.349,.01,.257,'paint',-.16);
  box(ink,-1.12,.819,.041,.013,.012,.198,'gloss',-.24);
  for(const s of pair)post(mullion,1.34*s,(f.h+2.59)*.5,0,.014,f.h-2.59);
  box(col,0,2.473,0,3.34,.39,.085);
  g.sign(title,0,2.48,.062,3.30,.348,col);
  box('#ffefd0',0,2.267,0,3.28,.019,.074,'lamp');
}

function coffeeTable(f,u,v,r=.396){
  const {y}=f;
  f.shade(u,y+.009,v,2*r+.34,2*r+.34,.51);
  f.round(ink,u,y+.026,v,r*.64,.052,'steel');
  f.round(mullion,u,y+.239,v,.042,.424,'steel');
  f.round('#ab8455',u,y+.455,v,r,.037,'timber');
  f.round('#f3efe4',u,y+.482,v,r+.003,.017,'gloss');
  f.block(u,v,1.91*r,1.91*r,y-.05,y+.49);
  if(!f.low){
    f.box(denim,u,y+.501,v,.218,.022,.283,'paint',{ry:.18});
    f.box(cream,u+.02,y+.52,v-.01,.211,.016,.277,'paint',{ry:.29});
    f.box(rose,u,y+.53,v-.06,.181,.005,.102,'paint',{ry:.29});
  }
}

function lounge(f,u,v,a,col,high=false){
  const g=fixture(f,u,v,a);
  f.sofa(u,v,a,3,col,high);
  coffeeTable(f,...g.point(.12,1.02));
  const [x,z]=g.point(-1.552,.772);
  f.chair(x,z,a-turn-.25,ochre,'lounge');
  f.block(x,z,.726,.724,f.y-.05,f.y+.95,a-.25);
  planter(f,...g.point(1.54,.038),.222);
}

function teaPoint(f){
  const g=fixture(f,113.15,BACK+.075,0),{box,post}=g;
  g.solid(0,.351,6.02,.702,2.27);
  box('#484747',0,.069,.35,5.83,.13,.523);
  box('#957b63',0,.496,.323,6,.764,.573,'timber');
  box('#b6c7bf',0,1.362,.03,6,.906,.061,'gloss');
  box('#ebe7de',0,.9,.347,6.05,.056,.692,'stone');
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.6;
    box('#d1b087',x,.51,.626,.594,.764,.045,'timber');
    box(ink,x,.858,.65,.512,.016,.023,'steel');
    box(pale,x,2.033,.192,.592,.712,.377);
    if(!f.low)box(steel,x,1.714,.383,.161,.014,.027,'steel');
  }
  box('#594736',0,1.668,.208,6,.036,.412,'timber');
  box('#ffefcf',0,1.647,.33,5.94,.013,.047,'lamp');
  // Undercounter bins at the returned end.
  for(let i=0;i<3;i++){
    const x=-2.7+i*.6;
    box([sea,denim,mullion][i],x,.537,.655,.56,.661,.024);
    box('#263030',x,.75,.677,.324,.085,.024);
    g.sign(['Recycling','Paper','Waste'][i],x,.543,.694,.425,.112,ink);
  }
  box(steel,-.63,.935,.373,.953,.015,.527,'steel');
  box('#767e7a',-.818,.944,.373,.488,.006,.457,'steel');
  box('#596867',-.814,.95,.373,.408,.006,.397,'steel');
  for(let i=0;i<6;i++)box('#d5d8d4',-.483+.053*i,.947,.373,.017,.012,.366,'steel');
  post(steel,-.81,1.12,.129,.026,.377);
  box(steel,-.81,1.307,.241,.058,.047,.266,'steel');
  post(steel,-.81,1.261,.347,.024,.079);
  box(ink,.31,1.248,.256,.49,.631,.393,'steel');
  box(steel,.31,1.409,.468,.482,.292,.043,'steel');
  box('#b5e8ed',.307,1.426,.493,.146,.071,.009,'lamp');
  box(steel,.31,.963,.49,.49,.05,.215,'steel');
  for(const k of pair)post(k>0?'#3687b6':'#bb5546',.31+k*.118,1.231,.487,.026,.105);
  for(let i=0;i<3;i++){
    const x=.927+i*.666;
    box('#8f999b',x,1.12,.34,.593,.375,.446,'steel');
    box(ink,x,1.12,.567,.561,.326,.025,'gloss');
    box('#344652',x-.067,1.12,.583,.383,.228,.015,'gloss');
    box('#9fdac2',x+.215,1.221,.587,.084,.041,.013,'lamp');
    box(steel,x+.137,1.12,.609,.019,.29,.052,'steel');
    if(!f.low)for(let j=0;j<4;j++)box('#788283',x+.218,1.159-.038*j,.585,.086,.016,.014,'steel');
  }
  post(cream,2.71,1.006,.378,.125,.156,'stone');
  for(let i=0;i<5;i++)box('#72885e',2.71+.088*Math.sin(i*2.4),1.191,.38+.075*Math.cos(i*2.4),
    .076,.275,.025,'paint',i*2.4);
  g.sign('Tea point',0,2.752,.034,2.14,.326,sea);
  f.label(109.76,117.81,-16.12,-13.47,'Student Space · Tea point');
}

function groupRoom(f,l,r,b,t,a,number){
  const z=(b+t)/2,edge=a===PI?b:t, x=l+.614*(r-l);
  front(f,l,r,edge,l+.926,1.418,a,'Group study   '+number,true,sea);
  const panel=fixture(f,l+.112,edge,a);
  panel.box(ink,0,1.407,.107,.179,.246,.062,'paint');
  panel.box('#243c4e',0,1.407,.141,.158,.217,.012,'gloss');
  panel.box('#82dfbb',0,1.478,.15,.138,.055,.008,'lamp');
  for(let j=0;j<3;j++)panel.box('#aec3c8',0,1.406-j*.029,.15,.118,.008,.008);
  rug(f,l+.04,r-.04,b+.03,t-.03,number%2?'#56636b':'#4a5964');
  const g=fixture(f,r-.091,z,-turn);
  g.box(steel,0,1.504,0,1.926,1.197,.038,'steel');
  g.box('#f6f7f1',0,1.504,.027,1.881,1.162,.023,'whiteboard');
  g.box(steel,0,.898,.071,1.904,.029,.124,'steel');
  for(let i=0;i<3;i++)g.box([ink,denim,rose][i],.13+.192*i,.933,.08,.149,.022,.024,'gloss');
  g.box('#615f58',-.557,.93,.077,.131,.049,.073,'cloth');
  const tint=number%2?'#7e9a94':'#8082a1';
  f.box(tint,l+.102,f.y+1.427,z,.068,1.779,t-b-1.008,'cloth');
  f.table(x,z,0,1.723,.91,'#f5f1e6');
  for(const i of pair){
    for(const k of pair)f.chair(x+k*.448,z+i*.746,i>0?0:PI,number%2?sea:'#cb6637','sled');
    f.block(x,z+i*.745,1.448,.595,f.y-.05,f.y+.931);
  }
  f.box(mullion,x,f.y+.753,z,.291,.026,.108,'steel');
  f.label(l+.08,r-.08,b+.06,t-.06,'Group study room '+number);
}

function freeZone(f){
  const l=73.56,r=83.34;
  side(f,l,BACK,FRONT);side(f,r,BACK,FRONT);
  front(f,l,r,FRONT,81.33,2.058,0,'410W1   ·   Multi Purpose Space',true,sea);
  front(f,l,r,BACK,75.234,1.759,PI,'410W1',false,sea);
  rug(f,l+.03,r-.03,BACK+.03,FRONT-.03,'#d6b483','oak');
  // Portable stools held by the cut-outs in the storage wall. Keep the
  // middle of the floor free for dance and society bookings.
  const g=fixture(f,79.868,BACK+.083,0),{box,post}=g;
  box('#b98c58',0,1.247,.12,5.738,2.46,.243,'timber');
  box('#594439',0,.108,.249,5.733,.154,.031,'paint');
  g.solid(0,.411,5.735,.821,2.483);
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){
    const x=(i-3.5)*.687,y=.27+j*.709;
    box('#8d6643',x,y+.302,.244,.64,.632,.031,'timber');
    box(ash,x,y,.454,.65,.042,.438,'timber');
    if((i===2||i===6)&&j===0)continue;
    const tone=[ochre,'#438073',denim,'#b85f4d'][(i*3+j)%4];
    post(tone,x,y+.492,.505,.205,.108,'cloth');
    post('#96643f',x,y+.42,.505,.18,.037,'steel');
    for(const s of pair)for(const t of pair)
      box('#dfbc8b',x+.132*s,y+.216,.505+.122*t,.036,.397,.036,'timber');
  }
  g.sign('Free Zone',0,2.73,.061,2.53,.286,sea);
  const t=fixture(f,l+.087,-12.325,turn);
  t.box(ink,0,1.72,.026,2.37,1.389,.081);
  t.box('#243941',0,1.729,.078,2.329,1.297,.027,'gloss');
  t.box('#94c8ab',.97,1.051,.072,.039,.012,.013,'lamp');
  t.box(steel,0,.868,.143,1.03,.051,.291,'steel');
  t.solid(0,.123,2.37,.265,2.426);
  f.sofa(82.748,-12.423,-turn,4,'#587579');
  planter(f,74.292,-9.316,.288);
  f.label(l,r,BACK,FRONT,'410W1 · Multi Purpose Space');
}

// Outside the active teaching area, the east conversion is hoarded off.
// Keep the east lift lobby, perimeter bypasses and the two spines open.
function eastLobby(f,works){
  const {y,h}=f;
  const paint=works?'#e0e5df':'#e3e1d8',end=25.866,recess=FRONT-1.088;
  side(f,end,BACK,FRONT,paint);
  side(f,38.373,BACK,FRONT,paint);
  across(f,end,28.695,FRONT,paint);
  across(f,35.494,38.373,FRONT,paint);
  for(const x of [28.695,35.494])side(f,x,recess,FRONT,paint);
  across(f,28.695,35.494,recess,paint);
  front(f,end,38.373,BACK,31.937,1.69,PI,works?'Works area':'Staff only',false,mullion,false);
  const g=fixture(f,32.106,recess+.094,0);
  ribbed(f,g,0,0,5.43,.116,h-.221);
  g.sign(works?'Chaplaincy   ·   Coming soon':'Student services     →',0,1.829,.071,3.88,.388);
  f.sofa(32.1,recess+.61,0,4,'#536d76');
  planter(f,34.393,recess+.51,.26);
  planter(f,29.686,recess+.581,.234);
  for(const edge of [NORTH,SOUTH]){
    const north=edge===NORTH,a=north?PI:0;
    const z=north?-2.21:-22.33;
    const frame=works?'#737f80':denim;
    const wings=works?[23.68,38.81,55.9,72.48]:[23.68,36.77,57.59,73.56];
    for(let i=0;i<3;i++){
      const x=wings[i],p=wings[i+1],width=p-x;
      if(i>0)side(f,x,Math.min(edge,z),Math.max(edge,z));
      // Recesses bring daylight past the two lift approaches.
      if(i===1&&north){
        const jamb=46.049,stop=55.9;
        front(f,x,jamb,edge,x+2.21,1.374,a,works?'Staff only':'Office',false,frame,false);
        side(f,jamb,edge,z);
        if(p>stop)side(f,stop,edge,z);
        if(p>stop)across(f,stop,p,edge,paint);
        lounge(f,51.92,-3.18,PI,denim);
        f.sofa(47.388,-3.187,PI,2,sea);
        continue;
      }
      if(i===1&&!north&&!works){
        const l=42.818,r=51.806;
        for(const x of [l,r])side(f,x,z,edge);
        front(f,x,l,edge,40.477,1.298,0,'Office',false,mullion,false);
        front(f,r,p,edge,54.693,1.273,0,'Staff only',false,mullion,false);
        rug(f,l+.076,r-.076,z+.03,edge,'#5a686d');
        lounge(f,45.246,-21.248,0,denim,true);
        f.desk(49.449,-21.178,0,3,{pitch:1.061,wood:true,ink:sea,seed:45});
        f.label(l+.076,r-.076,z+.03,edge,'East lobby · Window seats');
      }else if(i===2&&!north&&!works){
        front(f,x,p,edge,x+2.13,1.41,a,'Staff only',false,frame,false);
        info(f,x+8.125,edge+.106,a,'Student support');
      }else if(works&&i!==1){
        across(f,x,p,edge,paint);
        const panels=Math.round(width/1.264),wall=fixture(f,(x+p)/2,edge+(north?-.074:.074),a);
        for(let k=1;k<panels;k++)
          wall.box('#bac6c1',(k/panels-.5)*width,h*.5,.009,.021,h-.178,.023);
        wall.box('#405866',0,.253,.009,width,.084,.025);
        wall.box('#9faf9b',0,.335,.009,width,.023,.025);
        if(i===2&&north){
          wall.sign('Refurbishment in progress',0,1.685,.061,3.01,.342,mullion);
          wall.sign('Multi-faith space',0,1.322,.062,2.145,.226,sea);
        }
      }else{
        front(f,x,p,edge,x+width*.357,1.496,a,'Staff only',false,frame,false);
        if(i===0)info(f,p-2.658,edge+(north?-.112:.112),a,north?'What’s on':'Study support',north?denim:sea);
      }
    }
  }
  if(works){
    // The west end of this block is the transverse passage between the
    // two study entrances. No construction access beyond the outer lobby.
    for(const [l,r] of [[38.373,45.137],[56.035,66.64]]){
      across(f,l,r,FRONT,paint);across(f,l,r,BACK,paint);
      side(f,r,BACK,FRONT,paint);
      if(l>50)side(f,l,BACK,FRONT,paint);
      info(f,(l+r)/2,BACK-.109,PI,l>50?'Campus notices':'Student Space');
      f.sign(l>50?'Student Space     →':'Lifts     →',(l+r)/2,y+1.76,FRONT+.108,2.077,.252);
    }
  }
  // A shallow return for the wall services immediately west of the
  // cross corridor. Two distinct lobbies are linked past its east end.
  const shaftEnd=works?73.56:74;
  side(f,69.845,BACK,FRONT);
  across(f,69.845,shaftEnd,FRONT);
  front(f,69.845,shaftEnd,BACK,71.452,1.145,PI,'Services',false,mullion,false);
  f.sign('Lift lobby',69.726,y+1.61,-12.38,1.94,.218,-turn);
}

function studentSpace(f){
  const {y,h}=f;
  eastLobby(f,true);
  // West threshold and window bar. Both longitudinal routes remain open
  // from the main landing to the transverse aisle past the free zone.
  side(f,121.25,NORTH,-2.196);
  front(f,121.25,131.33,NORTH,128.795,1.365,PI,'Archives',false,denim,true);
  info(f,124.083,NORTH-.115,PI,'Student Space',sea);
  service(f,117.81,-4.064,PI,'Student Space',sea);
  planter(f,120.419,-4.157,.256);
  f.label(115.27,121.17,NORTH,-2.24,'Student Space · Welcome');
  f.label(73.56,115.27,NORTH,-2.24,'Student Space · Window study');
  side(f,72.48,NORTH,-2.196);
  side(f,72.48,-22.35,SOUTH);
  side(f,77.21,-22.35,SOUTH);
  front(f,72.48,77.21,SOUTH,74.637,1.246,0,'Staff only',false,mullion,false);
  rug(f,72.57,121.16,NORTH,-2.26,'#465461');
  for(const [u,n,tint] of [[110.213,7,denim],[88.016,6,sea],[78.55,6,denim]]){
    f.desk(u,-3.215,PI,n,{carrel:true,pitch:1.16,wood:true,ink:tint,screen:'#99aaa7',seed:n+3});
  }
  // One continuous view along the north windows with the felt end walls
  // towards the outside and the open ends looking into the study space.
  const fabrics=[denim,sea,'#79506b','#526f74'];
  for(let i=0;i<4;i++){
    f.pod(93.858+2.684*i,-4.028,turn,{ink:fabrics[i],screen:'#b6c0bb',wood:true,seed:i+1});
    f.pod(79.297+2.687*i,-20.638,-turn,{ink:fabrics[(i+2)%4],screen:'#8da5af',wood:true,seed:i+11});
  }
  for(const x of [83.31,104.675,115.013])planter(f,x,-4.153,.285);
  f.desk(93.448,-21.31,0,5,{pitch:1.166,pc:true,carrel:true,light:true,
    ink:'#515e77',screen:'#95b3ad',seed:4});
  f.label(77.29,97,-22.32,SOUTH,'Student Space · Study booths');
  rug(f,77.31,96.95,-22.31,SOUTH,'#454b57');

  // Glazed rooms on the south frontage with the writing boards at right
  // angles to the windows. Felt side panels soften the acoustic.
  const southRooms=[97,101.48,105.96,110.44,114.92];
  for(let i=0;i<southRooms.length;i++){
    const u=southRooms[i];
    side(f,u,-22.349,SOUTH);
    if(i<4)groupRoom(f,u,southRooms[i+1],-22.35,SOUTH,0,i+1);
  }
  for(const l of [114.92,118.24]){
    side(f,l+3.32,-22.35,SOUTH);
    front(f,l,l+3.32,SOUTH,l+1.585,1.253,0,'Contemplation',false,sea,false);
  }
  front(f,121.56,131.32,SOUTH,128.173,1.329,0,'Staff only',false,mullion,false);
  info(f,124.516,SOUTH+.114,0,'Campus notices',denim);

  // The central bank behind the west lifts is serviced from the rear
  // corridor. The public tea counter is on the study side of this wall.
  side(f,121.29,BACK,FRONT);
  side(f,117.904,BACK,FRONT);
  front(f,117.904,121.29,FRONT,119.453,1.361,0,'Toilets',false,navy,false);
  front(f,117.904,121.29,BACK,119.633,1.27,PI,'Services',false,mullion,false);
  across(f,109.657,117.904,BACK);
  info(f,114.444,BACK-.121,PI,'Group study',sea);
  f.sign('Tea point',117.79,y+1.76,-11.537,2.162,.26,-turn,sea);
  rug(f,109.657,117.811,BACK+.075,-13.188,'#b5b2a3','stone');
  teaPoint(f);
  f.sofa(114.73,-9.616,PI,4,'#303438');
  f.sofa(111.799,-9.616,PI,3,'#dc6433',true);
  for(const u of [111.81,114.54,115.55])coffeeTable(f,u,-10.739,.337);
  for(const [u,r] of [[111.812,.401],[114.931,.519]]){
    const v=-10.739;
    for(const k of pair)f.beam(ink,[u+.62*k*r,y+h,v],[u+.62*k*r,y+2.608,v],.006);
    f.round('#4b5152',u,y+2.576,v,r,.091,'steel');
    f.round('#fef0d1',u,y+2.521,v,r-.038,.022,'lamp');
  }
  planter(f,116.862,-9.643,.297);
  f.label(109.657,117.811,-13.187,FRONT,'Student Space · Lounge');
  airPlants(f,113.467,-9.269,6);

  // Warm accent strips follow the outer edges of the carpet tiles, never
  // the main walking aisle. The air plant rails sit above desk spines.
  rug(f,89.23,108.175,BACK,FRONT,'#4d5d62');
  for(const u of [89.45,96.64,107.698])
    f.box('#ac8b63',u,y+.005,-12.36,.092,.003,7.626,'carpet');
  f.label(89.22,108.18,BACK,FRONT,'Student Space · PCs and study desks');
  for(const [u,n,pc] of [[102.081,7,true],[93.241,4,false]]){
    for(const k of pair){
      const v=-12.356+k*2.169;
      f.desk(u,v,0,n,{pitch:1.131,double:true,pc,wood:!pc,carrel:!pc,light:true,
        ink:k>0?denim:'#45595d',screen:pc?'#668f94':'#a17e75',seed:n+k});
      if(k>0&&!pc)airPlants(f,u,v,3);
    }
  }
  planter(f,107.095,-10.125,.273);
  planter(f,107.095,-14.524,.273);
  f.sign('PC study',89.343,y+1.688,-12.356,1.527,.253,turn,sea);
  freeZone(f);
  side(f,89.225,BACK,FRONT);
  across(f,83.34,89.225,-12.36);
  groupRoom(f,83.34,89.225,-12.36,FRONT,0,5);
  groupRoom(f,83.34,89.225,BACK,-12.36,PI,6);

  // Directional blades span just the width of the portal.
  for(const [u,v,title] of [[117.154,-7.195,'Student Space'],[77.075,-17.456,'Study booths']]){
    const g=fixture(f,u,v,turn);
    for(const k of pair)g.post(mullion,k*.827,(h+2.715)*.5,0,.013,h-2.715);
    g.box(sea,0,2.573,0,2.061,.322,.071);
    g.sign(title,0,2.573,.054,2.03,.295,sea);
    f.sign(title,u-.054,y+2.573,v,2.03,.295,-turn,sea);
  }
}

// The large grey roof areas on the L5 plan interrupt the central strip.
// The rooflights, sheet seams and truss profiles are inferred. One solid
// volume keeps the glazed faces out of the circulation geometry.
function lightwell(f,l,r){
  const {y,h}=f,mid=(l+r)/2,z=(FRONT+BACK)/2,w=r-l,d=FRONT-BACK;
  const pitch=w/Math.ceil(w/2.226);
  f.block(mid,z,w,d,y-.05,y+h);
  f.box('#909b9f',mid,y+.194,z,w,.385,d,'steel');
  f.box('#dbe4e8',mid,y+h-.185,z,w-.091,.054,d-.084,'lamp');
  f.box('#c0cfd5',mid,y+h-.238,z,w-.094,.035,d-.087,'glass');
  for(let i=0;i<Math.round(w/pitch);i++){
    const x=l+pitch*(i+.5);
    f.box('#879498',x,y+.398,z,pitch-.023,.027,d-.18,'steel');
    f.box('#9caaae',x,y+.422,z,.042,.053,d-.16,'steel');
    f.box('#95a9b0',x,y+h-.278,z,.048,.085,d-.074,'steel');
    if(i%2===1){
      f.box('#b4bdbd',x,y+h-.613,z,.067,.08,d-.068,'steel');
      if(!f.low)for(let j=0;j<6;j++){
        const v=BACK+.083+(d-.166)*j/6;
        f.beam('#b1bec0',[x,y+h-(j%2?.613:.281),v],
          [x,y+h-(j%2?.281:.613),v+(d-.166)/6],.021);
      }
    }
  }
  for(let j=-2;j<=2;j++)f.box('#8b9fa5',mid,y+h-.297,z+j*1.446,w-.121,.127,.052,'steel');
  if(w>20)for(const u of [r-3.672,r-10.032,l+3.267]){
    // Low rectangular lanterns visible from the two sides of the court.
    f.box('#536064',u,y+.562,z,4.653,.314,2.698,'steel');
    f.box('#b7c2c1',u,y+.718,z,4.76,.063,2.756,'steel');
    for(const k of pair){
      f.box('#a8c4ce',u,y+.898,z+.654*k,4.584,.046,1.345,'gloss',{rx:.239*k});
      for(let i=-2;i<=2;i++)
        f.box('#58696e',u+i*1.155,y+.921,z+.654*k,.047,.063,1.378,'steel',{rx:.239*k});
    }
    f.box('#d3d8d2',u,y+1.079,z,4.712,.094,.11,'steel');
  }
  for(const [u,v,a,span,n] of [[mid,FRONT,0,w,Math.round(w/pitch)],[mid,BACK,PI,w,Math.round(w/pitch)],
    [l,z,-turn,d,4],[r,z,turn,d,4]]){
    const g=fixture(f,u,v,a);
    g.box('#dfddd6',0,.384,-.078,span,.761,.156);
    g.box(mullion,0,.061,-.014,span,.12,.058,'steel');
    g.box(ash,0,.777,.006,span,.049,.218,'timber');
    g.box('#96b6bd',0,(h+.77)/2,-.081,span,h-.77,.023,'glass');
    g.box(ink,0,h-.157,-.064,span,.314,.135,'steel');
    g.box('#637275',0,2.39,-.055,span,.057,.089,'steel');
    for(let i=0;i<=n;i++)g.box(mullion,(span-.09)*(i/n-.5),(h+.688)/2,-.048,.068,h-.889,.113,'steel');
  }
}

function privacyWall(f,l,r,z,a,title,col){
  const g=fixture(f,(l+r)/2,z,a);
  const span=r-l,n=Math.max(1,Math.round(span/2.6));
  f.partition((l+r)/2,z,span,.14,f.y,f.h,'#d7dbd6');
  for(let i=0;i<n;i++){
    const x=span*((i+.5)/n-.5);
    g.box('#899795',x,1.639,.086,span/n-.034,1.652,.029,'steel');
    g.box('#bccdcc',x,1.639,.105,span/n-.095,1.572,.018,'gloss');
    g.box('#d8e4dc',x,1.202,.117,span/n-.097,.054,.008);
    g.box('#d8e4dc',x,1.328,.117,span/n-.097,.024,.008);
  }
  g.sign(title,0,1.833,.145,Math.min(span-.27,2.796),.298,col);
}

function serviceLobby(f){
  const {y}=f;
  // The public side of each counter is open to the aisle. Glazed returns
  // preserve the sightline from Careers through to Student Support.
  for(const u of [111.31,129.93])side(f,u,NORTH,-2.214);
  across(f,129.93,131.32,NORTH);
  rug(f,111.39,129.85,NORTH,-2.24,'#637480');
  f.label(111.39,129.85,NORTH,-2.24,'Careers Service');
  service(f,119.455,-4.034,PI,'Careers Service',navy);
  lounge(f,114.287,-3.047,PI,'#376d73',true);
  lounge(f,126.584,-3.047,PI,'#5d6784');
  planter(f,122.533,-3.191,.297);
  // Advice and leaflet display anchored to the side return.
  info(f,111.423,-4.08,turn,'Careers events',navy);
  const literature=fixture(f,129.835,-4.087,-turn);
  ribbed(f,literature,0,0,2.836,.111,2.639);
  for(let row=0;row<2;row++){
    const top=.902+.49*row;
    literature.box(ash,0,top-.024,.191,2.58,.048,.277,'timber');
    for(let j=-2;j<=2;j++)leaflets(literature,j*.494,.172,top);
  }
  literature.sign('Careers guides',0,2.167,.071,2.283,.293);
  literature.solid(0,.167,2.636,.344,2.333);

  // Clear transverse route at u=110. Both service doors are approached
  // from the southern corridor without crossing any consultation spaces.
  side(f,111.984,BACK,FRONT);side(f,121.239,BACK,FRONT);
  front(f,111.984,121.239,FRONT,114.271,1.935,0,'Student Support',true,navy);
  front(f,111.984,121.239,BACK,114.271,1.935,PI,'Student Support',true,navy);
  f.label(112.06,121.16,BACK+.07,FRONT-.07,'Student Support');
  rug(f,112.06,121.16,BACK+.073,FRONT-.073,'#526168');
  service(f,119.004,-12.43,-turn,'Student Support',sea);
  const wall=fixture(f,121.142,-12.43,-turn);
  ribbed(f,wall,0,0,4.442,.107,f.h-.158);
  for(const k of pair){
    f.sofa(116.711,-12.36+k*3.057,k>0?PI:0,3,k>0?sea:denim);
    planter(f,119.562,-12.36+k*2.673,.248);
  }
  info(f,112.089,-12.368,turn,'Wellbeing',sea);
  f.sign('Careers Service',111.859,y+1.666,-10.608,2.229,.226,-turn);
  f.sign('Student Hub',111.859,y+1.666,-14.127,2.059,.226,-turn);

  // Rear window strip. The reception and waiting places are public, the
  // rooms beyond the solid doors are intentionally outside this model.
  for(const u of [110.315,123.785])side(f,u,-22.344,SOUTH);
  front(f,123.785,129.225,SOUTH,125.828,1.307,0,'Office',false,mullion,false);
  side(f,129.225,-22.349,SOUTH);
  f.sign('Blyth Centre',129.339,y+1.675,-20.603,2.117,.236,turn);
  f.label(110.39,123.713,-22.31,SOUTH,'508 · Disability Advisory Service');
  rug(f,110.39,123.713,-22.31,SOUTH,'#607473');
  service(f,116.978,-20.731,0,'508   ·   Disability Advisory',sea);
  lounge(f,113.04,-21.288,0,'#536986');
  f.sofa(121.471,-21.375,0,3,sea,true);
  planter(f,119.833,-21.236,.213);
  info(f,123.674,-20.583,-turn,'Accessibility',sea);

  side(f,90.868,-22.344,SOUTH);
  rug(f,90.938,110.241,-22.31,SOUTH,'#536475');
  f.label(90.94,110.241,-22.31,SOUTH,'Student Hub');
  service(f,102.739,-20.736,0,'Student Hub',navy);
  lounge(f,107.576,-21.289,0,denim);
  lounge(f,94.015,-21.289,0,'#427275');
  f.desk(98.67,-21.378,0,2,{pitch:1.207,pc:true,ink:denim,wood:true,seed:81});
  info(f,90.978,-20.438,turn,'Student Hub');
  airPlants(f,98.653,-21.067,2);

  // North side of the long west rooflight. Only the waiting room is open.
  for(const u of [73.56,95.31,108.94])side(f,u,NORTH,-2.187);
  across(f,108.94,111.31,NORTH);
  privacyWall(f,73.56,92.602,NORTH,PI,'By appointment',mullion);
  front(f,92.602,95.31,NORTH,93.827,1.234,PI,'Staff only',false,mullion,false);
  front(f,95.31,108.94,NORTH,101.548,1.91,PI,'Student Counselling',true,sea);
  rug(f,95.382,108.867,NORTH+.067,-2.24,'#667d74');
  f.label(95.382,108.867,NORTH,-2.24,'Student Counselling');
  service(f,105.939,-3.939,PI,'Reception',sea);
  lounge(f,97.936,-3.038,PI,'#6c667e',true);
  planter(f,103.38,-3.262,.23);
  f.sofa(101.725,-2.951,PI,2,'#778687');
  // The opposite side has a deep window sill with a small reading bar.
  side(f,73.56,-22.333,SOUTH);
  front(f,73.56,81.345,SOUTH,76.118,1.414,0,'Staff only',false,mullion,false);
  side(f,81.345,-22.333,SOUTH);
  f.label(81.415,90.795,-22.31,SOUTH,'Student Hub · Waiting area');
  f.desk(84.142,-21.298,0,3,{pitch:1.125,wood:true,ink:sea,seed:34});
  f.sofa(88.297,-21.388,0,3,denim);
  coffeeTable(f,88.428,-20.402,.354);
  planter(f,86.596,-21.307,.237);
  planter(f,90.153,-21.275,.239);
}

export function sherfieldStudents(f){
  if(f.level===4)studentSpace(f);
  if(f.level===5){
    eastLobby(f,false);
    lightwell(f,74,108);
    lightwell(f,40,45.236);
    lightwell(f,56.047,67);
    serviceLobby(f);
  }
}

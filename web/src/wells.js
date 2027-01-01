// Wells Way, between Huxley, Sherfield and the library service yard.
import * as THREE from 'three';
import {SURF,CYL,part,mergeParts} from './geom.js';
import {park} from './parking.js';
import {surfaces} from './rooms.js';
import {readingGlass,windowSheet} from './libraryWings.js';
import {reflectWindows} from './reflections.js';
const side=[-1,1],right=Math.PI/2;
const iron='#272725',white='#e1dfd3',paving='#b6b1a8',gold='#d3a044',asphalt='#686568';

// The remnant of the Western Gallery has genuinely open spans. This
// lets the rear sashes of Alexandra Court show through the iron mesh.
const start=-119.176,end=-154.677,bays=9,span=(start-end)/bays;
function oldWall(f){
  const {box,piece,block,bush,sign,shade,beam,grade,stone,brick}=f;
  const x=22.591,top=9.489,spring=6.688,sill=2.181,r=(span-.772)/2;
  const shape=new THREE.Shape();
  shape.moveTo(-r,top);shape.lineTo(-r,spring);
  shape.absarc(0,spring,r,Math.PI,0,true);shape.lineTo(r,top);shape.closePath();
  const spandrel=new THREE.ExtrudeGeometry(shape,{depth:.721,bevelEnabled:false,curveSegments:f.low?6:10});
  let seed=495;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const worn=['#bdb6a3','#b0a692','#b4ac98','#a19884'];
  for(let i=0;i<=bays;i++){
    const v=start-i*span,b=grade(21.5,v)-.223,base=1.04;
    const tint=worn[i%4];
    box('#86694f',x-.16,(b+base)/2,v,1.226,base-b,.842,brick);
    box(tint,x-.183,(top+base)/2,v,1.16,top-base,.779,stone);
    box('#a09a83',x-.161,9.381,v,1.124,.217,.834,stone);
    box('#74604a',x-.16,base-.133,v,1.254,.206,.857,brick);
    box('#a79f8b',x-.161,base+.271,v,1.224,.043,.788,stone);
    shade(x-.472,v,2.347,1.783,.61);
    if(i===bays)continue;
    const z=v-span/2,gate=i===5;
    piece(spandrel,tint,x+.28,0,z,1,1,1,stone,-right);
    box('#827b68',x-.082,9.422,z,.819,.145,span,stone);
    if(!gate){
      box('#8b7158',x+.038,(b+base)/2,z,.849,base-b,span,brick);
      box('#806045',x+.038,base-.106,z,.89,.214,span,brick);
      box('#c2baa5',x+.013,(base+sill)/2,z,.768,sill-base,span,stone);
      box('#aaa28d',x+.014,sill-.099,z,.904,.212,span,stone);
    }else{
      for(let j=0;j<22;j++)box(j%3?'#896e51':'#937959',x-.28,(b+sill)/2,z+r*((j+.5)/11-1),.114,sill-b,r/11-.008);
      for(const d of side)box('#504f44',x-.348,(sill+b)/2,z+d*.025,.042,sill-b,.047);
    }
    const n=f.low?12:23;
    for(let j=1;j<n;j++){
      const off=r*(j*2/n-1),y=spring+Math.sqrt(r*r-off*off);
      box(iron,x-.222,(sill+y)/2,z+off,.041,y-sill,f.low?.041:.028);
    }
    for(const h of [2.31,3.517,5.393,6.709,7.089]){
      box(iron,x-.246,h,z,.054,.054,2*Math.sqrt(r*r-Math.max(0,h-spring)**2));
    }
    block(x-.021,z,1.439,span+.702,b-.241,top);
    for(let k=0;k<(f.low?5:17);k++){
      const d=k%2?-1:1;
      const a=z+d*(r-.472+rand()*.631);
      const len=.661+rand()*(i%3?6.41:3.3);
      const point=[x-.553,top-len,a-.237+rand()*.474];
      beam(k%3?'#524536':'#70604a',[x-.571,top-.059,a],point,.011+rand()*.015);
      if(k%3===1)beam('#534837',point,[x-.525,point[1]+1.022,a-d*.546],.014);
      if(k%4===1)bush(x-.475,a,.169+rand()*.192,top-1.097-b-1.39*rand(),'#576536');
    }
    for(let j=0;j<5;j++)bush(x+2.457+rand()*1.62,z+rand()*span-span/2,.737+rand()*.753,.234+rand()*.658);
  }
  spandrel.dispose();
  // Simplified bronze commemorative plaque on the north gate pier.
  const v=start-5*span,y=grade(21.97,v)+1.741;
  box('#a89e8c',21.807,y,v,.068,.938,.551);
  box('#292829',21.759,y,v,.041,.902,.501);
  sign('1851',21.725,y+.336,v,.357,.09,-right,'#413f3a',white);
  for(let k=-4;k<=4;k++)box('#b9ab8c',21.724,y+.199,v+k*.045,.016,.123,.031);
  for(let k=-3;k<=3;k++)box('#999187',21.723,y-.049+k*.085,v,.019,.008,k<0?.414:.261);
  sign('Western Gallery',21.731,y-.369,v,.471,.092,-right,'#41403d',white);
}

// The eastern return is London stock brick with pale sashes. Its
// projecting centre and two side wings follow the mapped U-shaped plan.
function rearCourt(f){
  const {box,pane,brick,stone}=f;
  for(const [x,z,X,Z,n]of [
    [45.64,-120.96,41.31,-120.96,2],[41.31,-120.96,41.01,-138.41,6],[41.01,-138.41,34.97,-138.4,2],
    [34.97,-138.4,34.63,-153.74,5],[34.63,-153.74,39.98,-153.83,2],
    [39.98,-153.83,40.16,-168.5,5],[40.16,-168.5,46.41,-168.59,2],
    [46.41,-168.59,46.16,-171.64,1]
  ]){
    const length=Math.hypot(Z-z,X-x),dz=(Z-z)/length,dx=(X-x)/length;
    const a=Math.atan2(-dz,dx),w=length/n;
    const wall=(c,t,y,r,l,h,b,mat)=>box(c,x+t*dx+r*dz,y,z+t*dz-r*dx,l,h,b,mat,a);
    wall('#766050',length/2,9.21,.041,length+.17,22.501,.18,brick);
    for(const y of [.914,16.452,20.224,20.491]){
      wall(y>20.4?'#605647':'#625448',length/2,y,.197,length+.284,.134,.337,stone);
    }
    for(let i=0;i<n;i++){
      const t=(i+.5)*w;
      const width=(i===1||i===n-2)&&n>3?1.797:1.172;
      for(let k=0;k<6;k++){
        const y=[-.403,3.371,7.467,11.184,14.82,18.483][k],h=k===5?1.914:k===0?1.621:2.324;
        wall('#544338',t,y,.147,width+.18,h+.166,.101);
        wall('#e8dfcf',t,y,.216,width,h,.071);
        pane(x+t*dx+.263*dz,y,z+t*dz-.263*dx,width-.109,h-.144,.027,a,
          (i+k)%3?'#44505a':'#536473',(i+3*k)%5===1);
        wall('#e1d8c8',t,y-.081,.299,width,.071,.039);
        if(width>1.5)wall('#e2d7ca',t,y,.301,.072,h,.04);
        wall('#c4b9a8',t,y-h/2,.243,width+.271,.137,.314,stone);
        if(!f.low&&k!==0)wall('#625141',t,y+h/2+.156,.161,width+.27,.176,.174,brick);
      }
    }
    for(const t of [.228,length-.222]){
      wall('#383333',t,9.805,.261,.124,21.454,.13);
      for(const y of [1.095,5.71,9.617,13.188,16.756])wall('#484036',t,y,.25,.216,.153,.168);
    }
    if(n<4)continue;
    for(const t of [1.208,length-2.061]){
      wall('#69534a',t,21.223,-.228,1.34,2.184,.845,brick);
      wall('#59493d',t,22.351,-.228,1.466,.152,.913,stone);
      for(const d of [-.426,0,.426])f.round('#945a39',x+(t+d)*dx-.228*dz,22.723,z+(t+d)*dz+.228*dx,.131,.644,brick);
    }
  }
  // The screen and low brick compressor house beside the Huxley return.
  const u=25.603;
  box('#ad986d',u,.978,-115.681,.349,4.918,9.591,brick);
  box('#98855c',u+7.714,.991,-110.79,15.779,4.892,.348,brick);
  for(let k=0;k<8;k++){
    const z=-111.321-k*1.203;
    box('#747871',u-.244,.968,z,.171,4.312,1.163);
    box('#a3a5a2',u-.391,.921,z+.562,.097,4.741,.061);
    for(let j=0;j<6;j++)box('#a9adab',u-.37,-.837+j*.703,z,.093,.052,1.211);
    if(!f.low)for(let j=0;j<13;j++)box('#c7cac4',u-.345,.951,z-.514+j*.083,.027,4.629,.016);
  }
  box('#75694a',u+7.737,3.47,-115.673,15.939,.189,9.869,stone);
  f.block(u,-115.679,.787,9.935,-1.769,3.582);
  f.block(u+7.667,-110.788,15.873,.377,-1.821,3.454);
  // Enclosed recycling skip in the signed bay at the north end.
  const b=f.grade(23.512,-114.69);
  box('#335746',23.456,b+1.033,-114.604,2.367,1.89,5.388);
  box('#274b3e',23.447,b+1.972,-114.612,2.467,.138,5.505);
  for(let j=0;j<=4;j++)box('#2b493d',22.25,b+1.018,-112.014-j*1.295,.123,1.923,.109);
  f.sign('Recycling',22.159,b+1.412,-114.659,1.142,.268,-right,'#315140',white);
  f.shade(23.219,-114.662,3.793,7.256,.722);
  f.block(23.389,-114.648,2.57,5.497,b-.251,b+2.021);
}

function libraryYard(f){
  const {box,pane,sign,shade,block,grade,stone,brick}=f;
  // Dark brick upstands and stainless window framing behind the piers.
  const x=12.424,facade=16.067;
  for(let i=0;i<16;i++){
    const v=-130.536-i*1.532;
    if(f.world.data?.libraryRooms&&Math.abs(v+144.881)<1.99)continue;
    box('#523d33',x,-.523,v,.191,1.847,1.536,brick);
    pane(x+.062,1.385,v,.155,2.286,1.511,0,'#25313b',false);
    for(const y of [.312,.972,1.991,2.472])box('#a09c90',x+.131,y,v,.121,.061,1.539);
    box('#92938a',x+.125,1.377,v+.753,.151,2.411,.047);
    if(i%4===0)box('#363733',x+.158,.977,v+.721,.474,3.994,.457);
  }
  box('#888576',14.382,2.624,-142.247,4.403,.257,25.151);
  shade(12.972,-142.363,5.351,f.world.data?.libraryRooms ? 25 : 35.312,.784);
  for(const v of [-134.114,-142.62,-151.51]){
    box('#494845',facade,1.013,v,.511,3.953,.587,stone);
    box('#4e4e4b',facade+.241,2.128,v,.176,.193,.23);
    box('#ffefc7',facade+.298,2.093,v,.137,.127,.218);
    if(v===-142.62){
      for(let j=0;j<3;j++)box('#927e66',facade,grade(facade,v)+.291+j*.227,v,.677,.188,.718);
      sign('Minibus only',16.367,.717,v,.48,.264,right,white,iron);
    }
    shade(facade,v,1.642,2.771,.544);block(facade,v,.521,.606,-1.739,2.607);
  }
  // Steps at the north end and the loading doors towards the south.
  for(const [v,text]of [[-131.882,'Library'],[-144.881,'College Library']]){
    if(f.world.data?.libraryRooms&&v===-144.881)continue;
    for(const d of side){
      box('#72685e',12.731,.637,v+d*.781,.134,2.951,1.55);
      pane(12.819,.897,v+d*.77,.071,2.107,1.345,0,'#283538',false);
      box('#a5a7a0',12.884,.697,v+d*.147,.063,.582,.056);
      box('#a29e92',12.881,.379,v+d*.773,.061,.068,1.412);
    }
    sign(text,12.872,2.043,v,2.04,.187,right);
    block(12.741,v,.284,3.059,-1.673,2.199);
  }
  const rear=-131.841,base=grade(14.25,rear)+.089;
  const deck=surfaces(f.world,f.frame,'Library delivery steps');
  for(let j=0;j<4;j++){
    const y=base+.157*(j+1),u=14.962-j*.326;
    box('#948e84',u,y-.376,rear,.326,.751,2.598,stone);
    box('#e6deb9',u+.116,y+.002,rear,.054,.012,2.589);
    deck.surface(u-.163,u+.163,rear-1.271,rear+1.271,y);
  }
  deck.surface(12.842,13.821,rear-1.271,rear+1.271,base+.628);
  box('#918d81',13.261,base+.229,rear,1.123,.798,2.592,stone);
  for(const d of side){
    const v=rear+d*1.283;
    for(const u of [13.096,13.849,14.904]){
      const y=base+1.561-Math.max(0,u-13.83)*.48;
      f.round('#999796',u,(base+y)*.5,v,.036,y-base);
    }
    f.beam('#8b7b67',[12.862,base+1.56,v],[13.819,base+1.56,v],.048);
    f.beam('#8b7b67',[13.819,base+1.56,v],[15.258,base+.865,v],.049);
    block(14.109,v,2.431,.093,base-.621,base+1.371);
  }
  deck.install();
  // External equipment and the small open mesh enclosure at the corner.
  for(let j=0;j<2;j++)for(let k=0;k<3;k++){
    const v=-147.021-j*.858,y=-.224+k*.887;
    box('#b6b1a4',12.921,y,v,.589,.838,.829);
    f.piece(CYL(.321,.321,.048,14),'#514f49',13.227,y,v,1,1,1,undefined,0,{rz:right});
    if(!f.low)for(let i=-4;i<=4;i++)box('#888577',13.26,y+i*.061,v,.021,.026,.647);
  }
  const z=-153.319;
  for(const d of side) {
    box('#6c7578',14.351,.418,z+d*1.155,3.89,2.886,.088);
    for(let j=0;j<25;j++)box('#939998',12.533+.151*j,.414,z+d*1.222,.031,2.822,.041);
    box('#a6abaa',16.242,.462,z+d*1.199,.089,2.894,.096);
  }
  for(let j=0;j<20;j++)box('#919a99',16.266,.387,z-1.118+.117*j,.019,2.964,.023);
  for(let j=0;j<4;j++)box('#929da0',16.239,-.985+j*.968,z,.07,.062,2.431);
  block(14.425,z,3.762,2.504,-1.171,1.967);
  // The end of the Sherfield screen seen from the south.
  for(let j=0;j<34;j++)box('#797f7e',13.944+.111*j,8.237,-129.923,.041,13.919,.044);
  for(let j=0;j<7;j++)box('#747775',15.774,1.263+j*2.311,-129.987,3.825,.076,.079);
  box('#738183',15.774,8.256,-129.891,3.854,13.972,.039);
  // Keep the screen above the footway at the kerb.
  park(f,14.541,-136.891,right,'#243f50');
  park(f,14.688,-148.472,right-.017,'#939697',false,1.027);
  park(f,20.863,-133.815,-.01,'#383e47',false,.861);
  park(f,20.864,-143.333,Math.PI+.01,'#982821',false,.89);
  park(f,20.816,-148.977,Math.PI,'#ddded9',true,.831);
}

function accessRamp(f){
  const {box,block,beam,stone,brick,grade}=f;
  const start=-163.945,flat=-175.872,end=-177.803;
  const u=17.181,width=1.596,base=grade(u,start)+.078,top=.279;
  const level=v=>base+(top-base)*Math.min(1,Math.max(0,(v-start)/(flat-start)));
  const route=surfaces(f.world,f.frame,null);
  // Blend into the terrain before the first brick either side. The
  // visible paint and pavement sit 8 cm above the raw heightfield.
  route.surface(16.29,17.974,end,start+.89,(x,v)=>v<=start?level(v):
    THREE.MathUtils.lerp(base,grade(x,v),(v-start)/.89));
  const run=start-flat,n=8;
  const pitch=Math.atan2(top-base,run);
  box('#afa695',u,(top+base)/2-.123,(flat+start)/2,width,.246,Math.hypot(top-base,run),stone,0,{rx:pitch});
  box('#b4ac9b',u,top-.411,(flat+end)/2,width,.822,flat-end,stone);
  for(let j=0;j<=n;j++){
    const v0=j===n?flat:start-j*run/n,v1=j===n?end:v0-run/n;
    for(const d of side){
      const x=u+d*.791;
      if(d<0&&j===n)continue;
      const z=(v0+v1)*.5,y=level(z);
      box('#968775',x,y-.253,z,.201,1.131,v0-v1+.017,brick,0,{rx:j===n?0:pitch});
      box('#b0a696',x,y+.295,z,.226,.094,v0-v1+.014,stone,0,{rx:j===n?0:pitch});
      block(x,z,.202,v0-v1,y-.846,y+.369);
      const a=level(v0)+.946,b=level(v1)+.946;
      beam('#a9aeac',[x,a,v0],[x,b,v1],.032);
      f.round('#999d9c',x,y+.643,z,.029,.606);
      if(j===0){
        beam('#9a9e9f',[x,a,v0],[x,a-.062,v0+.114],.032);
        beam('#9a9e9f',[x,a-.062,v0+.114],[x,a-.187,v0+.124],.032);
        beam('#9a9e9f',[x,a-.187,v0+.124],[x,a-.248,v0],.032);
        beam('#9a9e9f',[x,a-.248,v0],[x,y+.672,z],.032);
      }
    }
  }
  box('#8c7e68',u,top-.223,end,width+.211,1.171,.227,brick);
  beam('#9e9f9d',[u-width/2,top+.946,end],[u+width/2,top+.946,end],.032);
  for(const d of side)f.round('#999d9c',u+d*.678,top+.645,end,.031,.604);
  block(u,end,width+.211,.216,top-.721,top+.379);
  box('#767e78',16.267,top+1.17,-176.839,.181,2.364,1.741);
  for(const d of side){
    f.pane(16.369,top+1.263,-176.839+d*.397,.044,1.895,.733,0,'#3b5055',false);
    box('#afb6b3',16.413,top+1.053,-176.839+d*.089,.052,.498,.047);
  }
  for(const v of [-159.042,-167.216,-181.727]){
    for(let i=0;i<4;i++)box(i%2?'#383a3b':'#737976',16.227,2.121+.078*i,v,.128,.071,1.573);
  }
  route.install();
}

export function wells(f){
  const {stone,box,rect,stripe,kerb,pane,shade,block,drain}=f;
  const rooms=f.world.data?.libraryRooms;
  // Infill the road beneath the bridge, then carry the yellow lines
  // down either side to the existing granite crossing on College Road.
  rect(11.009,-100.607,24.178,-96.3,asphalt,SURF.asphalt,.081);
  rect(17.627,-190.134,22.241,-98.731,asphalt,SURF.asphalt,.086);
  if(rooms){
    rect(11.936,-154.834,17.621,-106.114,paving,SURF.paving,.079);
    rect(15.8,-189.972,17.621,-154.834,paving,SURF.paving,.079);
  } else rect(11.936,-189.972,17.621,-106.114,paving,SURF.paving,.079);
  rect(21.891,-188.433,22.661,-114.532,paving,SURF.paving,.084);
  for(const x of [17.875,21.745]){
    const b=x>18?-105.005:-106.936;
    kerb(x,b,x,-187.617,.175,.181);
    for(const d of [.228,.412]) {
      const u=x+(x<18?d:-d);
      for(const [v,z]of [[b,-128.942],[-153.976,-187.573]])stripe(u,v,u,z,.075,gold,.116);
    }
    for(const z of [-113.184,-127.494,-155.531,-174.675,-187.283])drain(x+(x<18?.302:-.302),z);
  }
  stripe(17.978,-130.073,17.978,-153.779,.084);
  stripe(20.041,-131.484,20.041,-151.298,.077);
  for(let j=0;j<4;j++)stripe(20.041,-131.481-j*6.601,21.591,-131.481-j*6.601,.074);
  for(let j=0;j<7;j++)stripe(12.237,-132.387-j*2.881,17.744,-132.387-j*2.881,.079);
  for(let k=0;k<3;k++)f.bollard(22.638+k*.893,-102.013,.937,.066);
  // Pebble dash, dark piers, clerestories and low windows behind
  // Sherfield. A narrow overhang carries a three-storey curtain wall.
  for(let j=0;j<16;j++){
    const z=-105.472-j*1.553;
    box('#a79988',17.373,.993,z,.261,4.797,1.569,stone);
    box('#c8c6ba',17.572,-.919,z,.309,.737,1.561,stone);
    pane(17.557,-.173,z,.132,.739,1.479,0,'#354a54',j%4!==1);
    pane(17.557,2.539,z,.104,.719,1.471,0,'#3c4b4d',false);
    for(const h of [-.537,.248,2.163,2.921])box('#c3bfb2',17.616,h,z,.167,.076,1.563);
    box(iron,17.719,1.042,z+.763,.091,4.448,.052);
    for(let k=0;k<5;k++){
      const h=4.953+k*2.379;
      pane(17.651,h,z,.106,2.323,1.511,0,k===0?'#24374a':'#375166',(j+k)%5!==1);
      box('#a7a493',17.757,h-1.168,z,.165,.078,1.551);
    }
    box('#9a9992',17.761,9.695,z+.77,.176,11.918,.065);
    if(j%4===1){
      box('#3a4142',17.743,1.061,z,.185,4.743,.226);
      shade(17.775,z,1.014,1.673,.428);
    }
  }
  box('#bdb6a5',17.795,3.414,-117.047,1.05,.802,25.051,stone);
  block(17.596,-117.054,.31,24.864,-1.454,3.151);
  f.mirror(17.712,-104.693,17.712,-129.537,3.804,15.733,21);
  // The library service entrance is set back from Sherfield. The last
  // wing projects into the courtyard above a mint-coloured glazed plinth.
  const sheets=[],faces=[];
  const windowPane=rooms ? (x,y,z,d,h,w,a,col)=>{
    sheets.push(part(windowSheet,col,{x:x+d/2,y,z,sx:w,sy:h,ry:right}));
  } : pane;
  for(const [start,end,x]of [[-129.768,-154.808,15.948],[-154.834,-189.624,15.948]]){
    const n=Math.round((start-end)/1.388),size=(start-end)/n;
    for(let i=0;i<n;i++){
      const z=start-(i+.5)*size;
      if(end< -155){
        if(rooms)box('#817f74',x-.051,-.876,z,.259,1.058,size+.006);
        else box('#817f74',x-.051,.633,z,.259,4.076,size+.006);
        box('#c9c6ba',x+.061,-.859,z,.146,.881,size+.005,stone);
        windowPane(x+.127,1.131,z,.071,2.957,size-.017,0,i%3?'#adbdbf':'#a9bbbd',false);
        box('#b6c5bd',x+.152,.721,z+.49*size,.037,3.904,.028);
        for(const h of [-.351,2.587])box('#7f8c82',x+.198,h,z,.075,.036,size+.007);
        if(i%4===1)box(white,x+.235,2.712,z,.156,.093,.594);
      }
      // Pale uprights between recessed, narrow vertical lights.
      if(i%3===0){
        if(rooms){
          const w=(size+.039-.381)/2;
          for(const d of side)box('#c4bfb2',x+.095,8.424,z+d*(w+.381)/2,.361,11.391,w,stone);
          for(const [a,b] of [[2.7285,3.1135],[6.4085,6.7265],[10.0215,10.3395],[13.6345,14.1195]])
            box('#c4bfb2',x+.095,(a+b)/2,z,.361,b-a,.381,stone);
        }else box('#c4bfb2',x+.095,8.424,z,.361,11.391,size+.039,stone);
        for(let k=0;k<3;k++){
          windowPane(x+.288,4.761+k*3.613,z,.042,3.295,.381,0,'#364e55',false);
          box(iron,x+.321,4.761+k*3.613,z+.194,.119,3.311,.041);
        }
      }
      if(i%3!==0)box('#c2bdb0',x+.121,8.404,z,.368,11.349,size+.038,stone);
      for(let j=0;j<2;j++){
        windowPane(x+.317,15.43+j*2.764,z,.163,2.669,size-.014,0,'#526b6c',i%4!==2);
        box('#9fa9a6',x+.411,15.457+j*2.767,z+.488*size,.037,2.694,.048);
      }
    }
    faces.push(f.mirror(x+.382,start,x+.382,end,14.136,19.583,29));
    for(const h of [2.659,14.023,16.81,19.565])box('#b9b6af',x+.207,h,(start+end)/2,.632,.195,start-end,stone);
    if(end< -155)block(x+.116,(start+end)/2,.352,start-end,-1.569,3.634);
  }
  faces.push(f.mirror(16.111,-154.834,16.111,-189.624,-.367,2.604,14));
  faces.push(f.mirror(12.551,-129.813,12.551,-154.512,.298,2.526,13));
  oldWall(f);
  libraryYard({...f,pane:windowPane});
  if(rooms){
    // The mapped roof stops at the recessed delivery entrance. Extend it
    // to the projecting curtain wall, tucked below the original membrane.
    box('#a29d95',13.969,19.65,-159.696,5.04,.174,59.856);
    box('#b9b6af',15.826,9.574,-189.571,1.293,20.342,.116,stone);
    // Return the top-storey end above the shorter Sherfield screen and
    // close the joint where the two runs of curtain wall meet.
    box('#b9b6af',13.954,17.432,-129.82,4.99,4.449,.111,stone);
    box('#9fa9a6',16.205,11.126,-154.821,.317,16.91,.066);
    // On the upper levels the reveals run across the service canopy.
    // Align the inside edge with the rooms, the outer lip with each rail.
    const angle=1.694-Math.PI/2-.115;
    for(const [inner,z,length] of [[11.49,-142.43,25.4],[14.85,-172.38,34.5]]){
      for(const y of [2.659,6.568,10.181,14.023,16.81])
        box('#aca99f',(inner+16.06)/2,y,z,16.06-inner,.154,length,stone,angle);
    }
    const mat=readingGlass(f.low,`
      light=throughWindowOn(vPane,N,light,vec2(0.));
      light*=.49+.23*fres;
      if(diffuseColor.g>.384)light=mix(uSkyHorizon*.24,light,.33+.26*fres);
    `);
    const glass=new THREE.Mesh(mergeParts(sheets),reflectWindows(mat,faces));
    glass.name='Library · Wells Way windows';
    f.group.add(glass);
  }
  accessRamp(f);
}

export {rearCourt};

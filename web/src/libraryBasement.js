// Only the back stair leads down from the reading rooms. The Enterprise
// Lab has its own walk in from the loading bay. Its published diagrams do
// not dimension the doorway or locate individual pieces of furniture.
import {labStair,backStair} from './studyPlan.js';
import {deck,lid} from './studyFloors.js';

const blue='#1b3b64',white='#f6f5f0',steel='#9ca5a7',black='#282c31',cyan='#1693c1',orange='#eb6443';
const half=Math.PI/2,pi=Math.PI;
const lab='Imperial Enterprise Lab';
function bay(f){
  const {y,block,box,sign,surface,partition,beam,round}=f;
  const [a,b,c,d]=labStair,x=(a+b)/2,w=b-a;
  const top=-.857,start=-46.226,run=(d-start)/16,rise=(top-y)/16;
  // Inner and outer faces overlap the jambs in the brickwork on Wells Way.
  for(const u of [a,b]){
    partition(u,(c+d)/2,.149,d-c,y,6.916,'#ececea');
    const side=u===a?-1:1;
    box('#464d4f',u-side*.104,top+1.675,c,.131,3.364,.263,'steel');
    for(const h of [top+.946,top+.661]){
      const xx=u-side*.18;
      beam(steel,[xx,h,c+.291],[xx,h,start],.031);
      beam(steel,[xx,h,start],[xx,h+y-top,d],.031);
      beam(steel,[xx,h+y-top,d],[xx,h+y-top,d+.323],.031);
      if(!f.low)for(let j=0;j<5;j++){
        const v=start+run*(j*4+.01);
        beam(steel,[u,h-j*rise*4,v],[xx,h-j*rise*4,v],.019);
      }
    }
    box('#9bb3b5',u-side*.104,top+1.071,c+.753,.019,2.117,1.45,'glass');
    box(steel,u-side*.218,top+1.126,c+1.381,.046,.598,.046,'steel');
  }
  box('#3c3632',a-.249,.399,c,.501,3.923,.196,'stone');
  box('#423a34',b+.113,.399,c,.227,3.923,.196,'stone');
  box(black,x,top+2.872,c,w,1.336,.172,'steel');
  sign('Imperial Enterprise Lab',x,top+2.527,c-.152,2.246,.458,pi,blue);
  sign('Wells Way',x,top+2.498,c+.119,1.433,.306,0,'#226350');
  sign('Enterprise Lab    ↓',x,top+2.198,start,2.159,.306,pi,blue);
  box(white,x,2.354,(start+c)/2,w,.153,start-c,'ceiling');
  box('#fffaed',x,2.253,c+.991,1.27,.049,.297,'lamp');
  deck(f,[[a,b,c,start]],[],'#858481','stone',top,lab);
  for(let i=0;i<16;i++){
    const alt=top-(i+1)*rise,v=start+i*run;
    f.floor(a,b,v,v+run,alt,'#777572','stone',.23);
    box('#f1df97',x,alt+.004,v+run-.034,w-.112,.009,.047);
    block(x,v+run/2,w,run,alt-.235,alt-.19);
  }
  surface(a,b,start,d,(u,v)=>Math.max(y,top-(1+Math.floor((v-start)/run))*rise),lab);
  // The underside of the bank of desks is closed to the readers above.
  partition(x,d,w,.13,y+2.65,4.23,'#464852');
  for(let i=0;i<3;i++){
    const v=start+.423+1.776*i;
    for(const u of [a+.116,b-.116]){
      round(white,u,top-i*.943+.33,v,.069,.089,'lamp',{rz:half});
    }
  }
}

function stores(f){
  const {y,h,box,block,partition,door,sign}=f;
  // Smaller than the reading room overhead. The four columns line up
  // with the grid extending through to the southern window wall.
  for(const x of [-31.76,-4.5])partition(x,-33.516,.155,24.166);
  for(const z of [-45.599,-21.433])partition(-18.13,z,27.26,.161);
  f.label(-31.67,-4.65,-45.49,-21.48,'Library · Lower stores');
  // The library guide shows no public study desks on this floor. Carts
  // and compact storage behind a screen suggest the former serial store.
  partition(-7.48,-31.723,5.96,9.174,y,h,'#ebe7db');
  for(const z of [-27.81,-30.969,-34.04])
    door(-10.546,z,-half,1.338,z===-34.04?'Staff':'','#878c8e',false);
  for(const u of [-24.64,-18.094,-11.486])for(const v of [-38.139,-31.627,-25.039])
    f.wall(u,v,.422,.448,y,y+h,'#dbd7c8','stone');
  for(const u of [-28.066,-21.339,-14.765])for(const v of [-34.724,-26.919]){
    f.glaze(u,v-1.991,0,5.49);
    f.partition(u,v+1.991,5.49,.126);
    for(const s of [-1,1])f.partition(u+s*2.744,v,.121,3.983);
    for(let j=0;j<5;j++){
      const x=u-2+j;
      box('#878880',x,y+.152,v,.75,.301,3.582,'steel');
      box(j%2?'#c9c6ba':'#e2e1d9',x,y+1.149,v,.721,1.903,3.55,'steel');
      box(blue,x,y+1.724,v-1.799,.412,.116,.012);
      f.round('#454749',x,y+.878,v-1.81,.135,.084,'steel',{rx:half});
    }
    block(u,v,5.47,3.89,y-.032,y+2.08);
  }
  door(-31.64,-30.69,half,1.31,'Stores','#77756d',false);
  sign('Library   ·   0',-26.079,y+1.648,-36.829,1.74,.421,pi);
}

function corner(f){
  const {y,box,round,sign}=f;
  // A colourful wall graphic behind the blue settee. Original abstract
  // constellation of discs and folded bands, not the photographed mural.
  box(black,-4.388,y+1.36,-30.11,.059,2.54,7.56);
  const swatches=[cyan,'#facc35','#ee6664','#fff8ea','#92b443','#eb8e47'];
  for(let j=0;j<43;j++){
    const u=-4.336+j*.001;
    const v=-33.484+(j*2.3489)%6.751,z=.59+j*1.367%1.671,r=.121+((j*.558)%1)*.26;
    const col=swatches[j%6];
    if(j%4===1)box(col,u,y+z,v,.008,r*1.4,r*2,'paint',{rx:.943+j});
    else round(col,u,y+z,v,r,.008,'paint',{rz:half});
    if(j%2===0&&!f.low)round(black,u+.008,y+z,v,r*.641,.009,'paint',{rz:half});
  }
  for(const v of [-31.94,-29.477])f.sofa(-3.674,v,half,3,cyan);
  for(const v of [-31.94,-29.477]){
    round(white,-2.432,y+.447,v,.469,.037,'gloss');
    round('#525451',-2.432,y+.216,v,.044,.432);
    round('#525451',-2.432,y+.017,v,.34,.034);
    f.block(-2.432,v,.876,.876,y-.048,y+.48);
  }
  f.label(-4.42,-1.01,-33.96,-27.88,'Enterprise Lab · Chillout corner');
  // Colour-sorted books on the coffee wall.
  for(let i=0;i<=5;i++){
    const u=-3.921+.526*i;
    box(white,u,y+1.151,-20.629,.037,2.197,.388);
    for(let j=0;j<6;j++){
      const z=y+.075+.359*j;
      if(i===0)box(white,-2.606,z,-20.629,2.631,.031,.386);
      if(i===5||j===5)continue;
      for(let k=0;k<10;k++){
        const col=[cyan,blue,'#f2b91f',black,'#efdfcd'][(i+j*2)%5],h=.206+((k*13+j*7)%7)*.018;
        box(col,u+.054+.044*k,z+.016+h/2,-20.655,.042,h,.219+.013*(k%4),'gloss');
        if(!f.low)box(k%2?white:'#bfc5c7',u+.054+.044*k,z+.14,-20.795,.034,.017,.017);
      }
    }
  }
  sign('E-Lab Library',-2.621,y+2.089,-20.846,2.527,.345,pi,blue);
  box(white,-2.601,y+2.226,-20.629,2.674,.049,.388);
  f.block(-2.601,-20.629,2.689,.417,y,y+2.27);
  box('#cdc7c0',.361,y+.459,-20.834,2.582,.914,.733);
  box(white,.361,y+.943,-20.84,2.632,.059,.802,'gloss');
  box(black,.52,y+1.279,-20.902,.529,.621,.508,'gloss');
  box(steel,.52,y+1.425,-21.144,.414,.281,.099,'steel');
  for(const s of [-1,1])round(steel,.52+s*.045,y+1.277,-21.201,.021,.114,'steel');
  for(let j=0;j<5;j++)round(white,-.599+.136*j,y+1.047,-21.003,.049,.14,'gloss');
  f.block(.361,-20.849,2.582,.791,y,y+1.663);
}

function workspace(f){
  const {box,partition,sign,door,desk,glaze,y}=f;
  // The north wing narrows at both ends. Only the public rooms take up
  // detailed space behind the timber and glazed corridor screens.
  for(const x of [-4.5,15.52])partition(x,-32.189,.141,23.54);
  partition(0,-43.959,9,.142);
  partition(11.285,-43.959,8.47,.142);
  partition(5.51,-20.419,20.02,.146);
  partition(.17,-38.781,9.34,.143);
  partition(11.11,-38.781,8.82,.143);
  // End of the stair opens onto the east-west landing.
  door(5.77,-38.781,pi,1.86,'Co-working');
  sign('Exit    ↑',5.77,y+2.343,-38.675,1.236,.206,0,'#197053');
  partition(.553,-35.747,10.106,.133);
  door(6.597,-35.747,pi,1.982,'Enterprise Lab');
  partition(11.554,-35.747,7.932,.133);
  sign('Exit    ↑',6.597,y+2.337,-35.633,1.47,.234,0,'#197053');
  for(const u of [-1.71,2.57,10.26,13.43]){
    door(u,-38.691,0,1.218,'','#968067',false);
    if(u!==13.43)door(u,-35.839,pi,1.161,'','#968067',false);
  }
  // The studio and meeting room sit either side of the common corridor.
  for(const x of [2.425,9.322]){
    const a=x<5?half:-half;
    glaze(x,-33.071,a,5.352);
    door(x,-29.572,a,1.646,x>5?'The Studio':'Chillout');
    glaze(x,-26.99,a,3.518);
    door(x,-24.41,a,1.642,x>5?'Meeting Room':'E-Lab Library');
    glaze(x,-22.004,a,3.17);
  }
  partition(12.421,-26.766,6.198,.12);
  for(const z of [-31.932,-28.847])desk(12.334,z,0,3,{ink:blue,pitch:1.23,double:z< -30,seed:316+z});
  for(const [z,msg]of [[-31.261,'The Studio'],[-23.519,'Meeting room']]){
    box(black,15.37,y+1.41,z,.123,1.289,2.333,'gloss');
    box('#edf1ec',15.296,y+1.41,z,.021,1.216,2.248,'screen');
    const mount=z< -26?-35.636:-26.659;
    box(steel,13.072,y+1.381,mount,2.713,1.271,.066,'steel');
    box(white,13.072,y+1.391,mount+.037,2.658,1.201,.02,'whiteboard');
    box(steel,13.072,y+.762,mount+.069,2.721,.034,.152,'steel');
    f.label(9.32,15.52,z-3.195,z+3.181,'Enterprise Lab · '+msg);
  }
  desk(12.413,-23.592,0,3,{double:true,seed:732,pitch:1.101,ink:orange});
  for(const z of [-32.712,-27.12,-22.417])
    desk(5.821,z,0,4,{double:true,wood:z> -30,ink:'#384448',seed:z*4.643});
  f.sofa(-3.7,-23.863,half,3,'#464377',true);
  f.sofa(.49,-23.683,-half,3,'#3c6f87',true);
  f.table(-1.61,-23.729,0,1.162,1.361,white);
  // A freestanding telephone pod beside the reading corner.
  partition(-.603,-27.697,1.413,.086);
  for(const x of [-1.309,.105])partition(x,-27.01,.088,1.371,y,2.306,cyan);
  door(-.603,-26.324,0,1.403,'Phone booth');
  f.chair(-.615,-27.201,pi,blue,'sled');
  corner(f);
  f.label(2.443,9.301,-35.728,-20.47,'Enterprise Lab · Co-working');
  f.label(-4.42,2.418,-26.317,-20.463,'E-Lab Library');
}

export function libraryBasement(f){
  const areas=[[-31.76,-4.5,-45.599,-21.433],[-4.5,15.52,-43.959,-20.419]];
  deck(f,areas,[backStair,labStair],'#838585','stone');
  lid(f,areas,[backStair,labStair]);
  f.floor(-4.5,15.52,-35.747,-20.419,f.y+.003,'#66696b','carpet',.009);
  bay(f);stores(f);workspace(f);
}

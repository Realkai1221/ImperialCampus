// Level 1 is not a single slab. Keep a continuous low path to the café
// beside the six steps. The actual gates are on the *upper* landing.
import {entry,raised,mainStair,backStair,labStair,LIBRARY} from './studyPlan.js';
import {deck,lid} from './studyFloors.js';
import {exposedGrid} from './libraryGrid.js';
import {shortRise} from './shortRise.js';

const half=Math.PI/2,pi=Math.PI,steel='#a1abaa',graphite='#30363b',white='#f6f5ed';
const mint='#a4cb4f',yellow='#eed22c',orange='#db5423',red='#b73d37';
export const first=-2.78,landing=-4.76,stairCentre=-8.76,platform=-11.372,gate=-14.155;
function arrivalSteps(f) {
  const {floor,surface,block,box,beam,sign,round,low}=f;
  const go=(first-landing)/6,rise=(raised-entry)/6;
  const lo=-10.28,hi=-7.24;
  for(let i=0;i<6;i++){
    const x=first-i*go,b=entry+(i+1)*rise;
    floor(x-go,x,lo,hi,b,'#d0cbc1','stone',b-entry+.099);
    box('#434343',x-.037,b+.003,stairCentre,.052,.007,3.019,'steel');
    box('#686762',x-.001,b-.037,stairCentre,.009,.052,3.019,'steel');
  }
  surface(landing,first,lo,hi,u=>entry+rise*Math.min(6,1+Math.floor((first-u)/go)),LIBRARY);
  for(const s of [-1,1]){
    const v=stairCentre+s*1.52;
    block((landing+first)*.5,v,first-landing+.23,.125,entry-.18,raised+1.08);
    for(let i=0;i<6;i++){
      const u=first-(i+.5)*go,b=entry+(i+1)*rise;
      box('#c0d95a',u,b+.418,v,go,.984,.062,'frost');
      box('#cfea62',u,b+.025,v,go,.051,.115,'lamp');
      if(i%2===0)round(steel,u,b+.452,v-s*.057,.024,.923);
    }
    const top=raised+.963,bottom=entry+.991,against=v-s*.095;
    for(const [b,x,d,c]of [[bottom,first+.314,bottom,first],[bottom,first,top,landing],[top,landing,top,landing-.43]]){
      beam(steel,[x,b,against],[c,d,against],.034);
      if(!low)beam('#acbf4e',[x,b-.058,v],[c,d-.058,v],.036);
    }
  }
  // Glazed enclosure of the straight-through short rise lift.
  for(const v of [platform-.777,platform+.777]){
    box('#9bb3b7',-3.77,entry+1.116,v,2.063,2.227,.043,'glass');
    block(-3.77,v,2.05,.078,entry-.083,raised+1.085);
    for(const u of [first-.041,landing+.041]){
      box(steel,u,entry+1.113,v,.092,2.224,.091,'steel');
    }
    box(steel,-3.77,raised+1.273,v,2.095,.064,.073,'steel');
    box('#c7c9c8',-3.77,entry+.483,v,2.045,.982,.066,'steel');
  }
  const y=entry+.91;
  box(steel,-2.667,y,platform-.727,.101,.374,.197,'steel');
  for(const offset of [-.078,.078])round('#2f4f7a',-2.6,y+offset,platform-.726,.042,.025,'gloss',{rz:half});
  sign('Platform lift',-2.761,entry+2.281,platform,1.42,.236,half);
  // Stop walking across the drop. The lift transfers between these
  // landings independently of the upper passenger lifts.
  f.world.libraryPlatform=shortRise(f,{first,landing,v:platform,base:entry-.006,
    top:raised,label:'Library reception',street:'Library entrance'});
}

function welcome(f){
  const {box,sign,block,round,beam,y,low}=f;
  const desk=-13.163;
  box('#f0eee3',desk,y+.498,-10.09,1.094,.99,4.862);
  box('#968069',desk,y+1.011,-10.09,1.177,.061,4.97,'timber');
  box('#bcb9b0',desk+.568,y+.065,-10.09,.067,.142,4.903,'steel');
  box(yellow,desk+.554,y+.586,-10.2,.023,.671,3.047,'gloss');
  sign('Library',desk+.59,y+.62,-10.2,2.417,.49,half,yellow,'#1e2127');
  block(desk,-10.09,1.177,4.975,y-.085,y+1.127);
  for(const v of [-11.19,-9.02]){
    box(graphite,desk,y+1.258,v,.055,.44,.062);
    box('#32343b',desk+.036,y+1.424,v,.079,.384,.603,'gloss');
    box('#686e70',desk+.081,y+1.402,v,.021,.186,.267);
    if(!low)for(let j=0;j<11;j++)box('#121d1f',desk+.078,y+1.557,v-.28+j*.022,.013,.045,.01);
  }
  box(yellow,-14.96,y+1.387,-9.98,.123,2.791,5.392,'paint');
  sign('Welcome',-14.873,y+2.104,-10.052,3.03,.685,half,yellow,'#1f282f');
  for(const v of [-11.47,-8.87]){
    round(red,-12.557,y+.621,v,.133,.031,'gloss',{rz:half});
    sign('i',-12.526,y+.614,v,.166,.217,half,red);
  }
  // Reader pedestals and open paddles sit perpendicular to the stair.
  for(let j=0;j<6;j++){
    const u=-5.54-j*1.224;
    box(steel,u,y+.542,gate,.169,1.066,1.027,'steel');
    box('#42474b',u,y+1.089,gate,.191,.061,1.042,'gloss');
    box('#171e22',u,y+1.132,gate+.37,.162,.034,.213,'gloss',{rx:.17});
    box('#6ad6a5',u,y+1.162,gate+.411,.077,.017,.051,'lamp');
    box('#8ea6ad',u+.082,y+.718,gate-.217,.044,.553,.525,'glass');
    block(u,gate,.201,1.066,y-.078,y+1.126);
    if(j!==5){
      const x=u-.612;
      box('#ece8df',x,y+.003,gate+.949,.055,.005,.312);
      for(const s of [-1,1])box('#ece8df',x+s*.043,y+.004,gate+.814,.042,.006,.151,'paint',{ry:s*.71});
    }
  }
  for(const [a,b] of [[-15.05,-11.66],[-5.54,-4.76]])f.glaze((a+b)/2,gate,0,b-a);
  f.partition(-4.76,-13.164,.13,1.926);
  for(const [u,label] of [[-7.36,'Library   ↑'],[-10.349,'Scan your card']]){
    sign(label,u,y+2.354,gate,2.237,.293,0,'#153461');
    sign('Exit   ↑',u,y+2.354,gate-.038,1.868,.293,pi,'#1c654e');
    for(const s of [-1,1])beam(steel,[u+s*.812,y+2.426,gate],[u+s*.812,y+2.823,gate],.012);
  }
  for(const [a,b] of [[-16,-4.76]]){
    f.wall((a+b)/2,-7.176,b-a,.121,entry-.05,y+.46,'#aab8af');
    f.box('#b5cdbe',(a+b)/2,y+1.51,-7.176,b-a,2.15,.036,'glass');
    f.block((a+b)/2,-7.176,b-a,.119,y+.38,y+2.68);
    for(let j=0;j<8;j++)box(steel,a+(b-a)*j/7,y+1.594,-7.176,.069,2.399,.082,'steel');
  }
  f.label(-14.8,-4.77,-14.09,-7.25,'Library · Welcome');
}

function cafe(f){
  const {box,block,round,sign,shade}=f;
  const y=entry;
  const coffee=-19.21;
  // Lower side of the divider faces the lawn, with an unbroken return
  // toward the window bar at the Imperial College Road end.
  f.partition(-16.024,-9.484,.113,4.786,entry,3.693,'#c9b590');
  f.partition(-27.21,-11.733,22.42,.129,entry,3.81,'#dcd8cd');
  f.label(-38.38,-16.09,-11.69,-4.89,'Library Café');
  box('#ad7955',coffee,y+.473,-10.523,5.209,.958,1.056,'timber');
  for(let j=0;j<42;j++)box('#825b43',coffee-2.56+j*.124,y+.465,-9.982,.036,.813,.048,'timber');
  box('#e5e3de',coffee,y+.985,-10.523,5.327,.071,1.163,'terrazzo');
  block(coffee,-10.63,5.41,1.51,y-.1,y+1.167);
  for(const [i,title] of ['Coffee','Breakfast','Library Café'].entries()){
    const u=coffee+(i-1)*1.713;
    sign(title,u,y+2.399,-11.593,1.644,.379,0,'#7b322b');
    for(let j=0;j<4;j++){
      box('#f5eddf',u,y+2.157-j*.081,-11.6,1.64,.082,.043);
      for(let k=0;k<2;k++)box('#725a4d',u-.135+k*.627,y+2.156-j*.081,-11.573,k?.18:.65,.011,.012);
    }
  }
  box('#50555a',-17.467,y+1.291,-10.429,.891,.51,.491,'steel');
  box(steel,-17.467,y+1.46,-10.175,.943,.167,.117,'steel');
  for(let j=0;j<3;j++){
    round(white,-17.746+j*.276,y+1.119,-10.186,.075,.135,'gloss');
    round('#704332',-17.746+j*.276,y+1.189,-10.186,.065,.007,'gloss');
  }
  box('#ccd8d4',-20.6,y+1.372,-10.55,1.875,.756,.789,'glass');
  for(let j=0;j<3;j++){
    box(steel,-20.6,y+1.034+.321*j,-10.55,1.923,.033,.813,'steel');
    if(j<2)for(let k=0;k<7;k++)round(k%2?'#aa632b':'#d4984d',-21.33+.242*k,y+1.119+.321*j,-10.49,.098,.105,'oak');
  }
  for(let j=0;j<9;j++){
    const u=-23.43-1.711*j;
    const col=j%3===2?'#9b5645':'#355e62';
    box(col,u,y+.263,-11.084,1.696,.42,.845,'cloth');
    box(col,u,y+.811,-11.381,1.696,1.219,.243,'cloth',{rx:-.07});
    box('#c79969',u,y+.751,-10.058,1.42,.057,.761,'oak');
    round(graphite,u,y+.388,-10.058,.054,.694);
    round(graphite,u,y+.023,-10.058,.292,.041);
    for(const s of [-1,1])chair(u+s*.403,-9.415,0);
    block(u,-10.282,1.688,2.46,y-.07,y+1.065);
    shade(u,y+.007,-10.224,1.607,2.87,.44);
    const H=1.973+(j%2)*.123;
    round('#9b6944',u,y+H,-10.061,.163,.191,'steel');
    round('#fff1ca',u,y+H-.1,-10.061,.143,.013,'lamp');
    round(graphite,u,(y+H+3.14)*.5,-10.061,.008,3.14-y-H);
  }
  function chair(u,v,a){
    box('#ac7553',u,y+.456,v,.421,.07,.391,'oak',{ry:a});
    box('#ab724d',u,y+.724,v+Math.cos(a)*.181,.421,.447,.056,'timber',{ry:a});
    for(const dx of [-.155,.155])for(const dz of [-.141,.141])round(graphite,u+dx,y+.229,v+dz,.016,.458);
  }
  // Stop the first run one place short to keep the level turn clear
  // where the café passage meets the end of the raised-floor divider.
  for(let j=0;j<5;j++){
    const places=j?4:3,w=places*.93+.165;
    const u=-18.32-j*4.14-(4-places)*.465;
    box('#b88b61',u,y+1.022,-5.419,w,.061,.628,'oak');
    block(u,-5.672,w-.035,1.384,y-.08,y+1.023);
    for(const s of [-1,1])box(graphite,u+s*(w/2-.1825),y+.517,-5.394,.047,1.031,.388,'steel');
    for(let i=0;i<places;i++){
      const x=u+(i-(places-1)/2)*.93;
      round('#d5ae7a',x,y+.717,-6.018,.211,.077,'oak');
      for(const du of [-.138,.138])round(graphite,x+du,y+.355,-6.018,.017,.688);
      box(graphite,x,y+.233,-6.03,.311,.022,.026,'steel');
    }
  }
}

export function libraryArrival(f){
  const {partition,sign,box}=f;
  const high=[[-38.42,-16,-52,-11.73],[-16,landing,-52,-7.24],
    [landing,-4.5,-52,-48.25],[landing,15.59,-48.25,-12.24],[15.59,21.48,-48.25,-11.18]];
  const low=[[-38.42,-16,-11.73,-4.91],[-16,first,-7.24,-4.91],[first,15.59,-12.24,-4.91]];
  deck(f,high,[backStair,labStair],'#777775','carpet');
  deck(f,low,[],'#c6c3b8','terrazzo',entry-.006,LIBRARY);
  deck(f,[[landing,first,-12.24,-12.149],[landing,first,-10.595,-10.28]],[],'#aeafaa','steel',entry-.006);
  deck(f,[[-4.25,4.25,-4.91,-4.56]],[],'#d5d2c9','stone',entry-.006,LIBRARY);
  const exposed=[[-38.42,-4.5,-52,-11.73],[-4.5,21.48,-48.25,-12.48]];
  lid(f,[[-38.42,-4.5,-52,-4.91],[-4.5,21.48,-48.25,-11.18]],
    [mainStair,backStair,[-4.5,4.13,-11.68,-4.91]],f.y+f.h,[...exposed,[-38.42,-16,-11.73,-4.91]]);
  exposedGrid(f,exposed,[mainStair,backStair,labStair]);
  lid(f,[[-4.5,4.13,-11.68,-4.91],[4.13,15.59,-11.18,-4.91]],
    [[-4.16,4.13,-9.71,-4.91]],2.586);
  for(const v of [-11.044,-7.19]){
    box(steel,-27.2,2.886,v,21.04,.22,.293,'steel');
    if(!f.low)for(let j=0;j<22;j++)box('#7c7f7e',-37.65+j*.988,2.861,v,.049,.285,.337,'steel');
  }
  arrivalSteps(f);welcome(f);cafe(f);
  partition(5.426,-12.246,20.372,.144,entry,3.803,'#d7d7cb');
  partition(-4.693,-12.18,.146,.173,entry,3.808);
  sign('←   Library Café',-4.283,1.788,-5.904,1.736,.274,half,'#833329');
  sign('Library    ↑',-2.528,2.343,-8.758,2.228,.299,half,yellow,'#263037');
  sign('Way out',-1.822,1.857,-4.706,1.063,.27,pi,'#137064');
}

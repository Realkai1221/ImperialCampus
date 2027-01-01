// Level 4. The quiet floor meets the west side of the new group area.
// The teaching rooms sit beyond its cross corridor. Room allocation in
// this half is inferred as the published outlines have no names.
import {display,board,lectern,meeting} from './seminar.js';
import {exposedGrid} from './libraryGrid.js';
import {sectionsRot} from './studyWalls.js';

const half=Math.PI/2,pi=Math.PI,ivory='#f2f0e9',forest='#285b53',slate='#3c4650',teal='#518684';
const steel='#a3aaaa',amber='#c5a344',mint='#a2c9bc',charcoal='#313a43';

function tea(f){
  const {y,h,box,round,sign,block}=f;
  const u=-4.048,v=-45.691;
  f.floor(-4.463,2.286,-48.244,-42.228,y+.004,'#c3a181','oak',.011);
  f.label(-4.385,2.339,-48.21,-42.079,'Library · Tea point');
  box(forest,u,y+.457,v,.671,.906,4.529);
  box('#e1e3d7',u,y+.939,v,.755,.061,4.635,'terrazzo');
  box('#c0cfcc',u-.32,y+1.589,v,.021,1.277,4.626,'gloss');
  box(steel,u+.339,y+.074,v,.023,.128,4.578,'steel');
  for(let j=0;j<7;j++){
    const z=v+(j-3)*.637;
    box('#32675e',u+.349,y+.52,z,.036,.74,.624);
    box(steel,u+.413,y+.805,z,.089,.032,.213,'steel');
    box(ivory,u-.139,y+2.119,z,.414,.637,.628);
    box('#fff7e1',u+.037,y+1.799,z,.082,.02,.621,'lamp');
  }
  box(steel,u+.008,y+.973,v-.981,.453,.021,.748,'steel');
  box('#464a4e',u+.008,y+.988,v-.981,.37,.013,.64,'gloss');
  round(steel,u-.212,y+1.127,v-.963,.027,.314);
  box(steel,u-.118,y+1.268,v-.963,.221,.047,.044,'steel');
  box(charcoal,u,y+1.326,v+.928,.496,.727,.559,'gloss');
  box(steel,u+.228,y+1.466,v+.928,.095,.41,.449,'steel');
  round(ivory,u+.241,y+1.062,v+.93,.069,.179,'gloss');
  sign('Tea point',u+.105,y+2.136,v+.262,1.352,.292,half,forest);
  block(u,v,.795,4.662,y-.152,y+2.435);
  // Reused picnic table and benches are distinct from the new desks.
  f.table(-1.014,-45.541,half,3.184,.952,'#d7b381');
  for(const s of [-1,1]){
    const x=-1.014+s*.874;
    box('#ccaa7f',x,y+.434,-45.541,.436,.073,3.175,'oak');
    for(const t of [-1,1])box(charcoal,x,y+.22,-45.541+t*1.228,.359,.432,.093,'steel');
    block(x,-45.541,.44,3.18,y-.062,y+.479);
  }
  box('#366050',.057,y+h-.751,-43.089,4.078,.415,.109,'steel');
  sign('Group study     ↑',.057,y+h-.751,-43.027,3.76,.382,0,forest);
  for(const s of [-1,1])round(steel,.057+s*1.841,y+h-.3,-43.089,.021,.551);
}

function group(f){
  const {y,h,box,block,round,sign,desk}=f;
  f.label(-4.444,21.393,-48.21,-30.761,'Library · Group study, Level 4');
  exposedGrid(f,[[-4.5,21.48,-48.25,-30.684]]);
  f.floor(-4.5,21.48,-48.25,-30.684,y+.002,'#878688','carpet',.012);
  tea(f);
  // The two-, four- and six-place pods share an acoustic hood. The
  // shorter tables opposite them have loose mint-coloured shell seats.
  for(let i=0;i<6;i++){
    const x=3.638+i*3.15;
    f.pod(x,-46.563,-half,{ink:i%3===1?teal:slate,
      screen:i===4?'#496761':'#72777e',places:[6,4,2,4,6,6][i],canopy:true,seed:i*1.17});
  }
  const columns=[2.214,8.859,15.488];
  for(const x of columns)for(const v of [-43.73,-37.024]){
    round(ivory,x,y+h*.5,v,.204,h,'paint');
    round(steel,x,y+.067,v,.213,.131,'steel');
    block(x,v,.416,.416,y-.141,y+h);
  }
  for(let j=0;j<3;j++){
    const x=5.489+j*6.624;
    for(const d of [-1.746,-.559,.59,1.74]){
      f.table(x+d,-43.372,0,1.097,.691,ivory);
      for(const s of [-1,1])f.chair(x+d,-43.372+s*.647,s>0?0:pi,mint,'sled');
    }
    block(x,-43.372,4.587,1.718,y-.118,y+.891);
    if(j===1){
      f.pod(x-1.345,-36.924,half,{ink:slate,screen:'#787e7e',places:6,seed:410});
      f.pod(x+1.343,-36.924,half,{ink:amber,screen:'#566162',places:4,seed:575});
    }else desk(x,-36.822,0,5,{double:true,ink:j?amber:teal,pitch:.964,wood:true,seed:691+j});
    desk(x,-32.316,0,5,{double:j!==0,height:j<2?1.032:.735,ink:j?teal:amber,wood:true,pitch:.932,seed:765+j});
  }
  desk(-1.373,-34.874,0,4,{double:true,ink:mint,pitch:1.063,seed:432});
  // Reclaimed printer and wheeled double-sided whiteboards.
  const x=20.894,z=-40.541;
  box(charcoal,x,y+.479,z,.79,.951,1.156);
  box('#e5e7e2',x-.259,y+.526,z,.351,.862,.729);
  for(let j=0;j<3;j++)box('#878a89',x-.442,y+.276+j*.182,z,.018,.044,.277,'steel');
  box('#e1e0d6',x,y+1.176,z,.732,.179,.778);
  box(steel,x,y+1.104,z+.418,.724,.347,.087,'steel');
  block(x,z,.916,1.213,y-.061,y+1.298);
  sign('Print',21.365,y+1.673,z,.844,.217,-half,forest);
  for(const [u,v] of [[5.478,-38.705],[18.624,-38.705],[-1.69,-32.321]]){
    board(f,u,v,pi,1.887,u<0);
    for(const s of [-1,1]){
      box(steel,u+s*.914,y+1.059,v,.039,2.096,.043,'steel');
      box(charcoal,u+s*.914,y+.075,v,.052,.084,.485);
    }
    block(u,v,1.918,.229,y-.099,y+2.114);
  }
  sign('Whispering study    ↑',-4.374,y+2.333,-40.3,2.347,.212,half,forest);
  sign('401   ·   402   ·   408',1.565,y+2.685,-30.819,2.181,.217,pi);
}

function classrooms(f){
  const {partition,sign,door,y}=f;
  // Short corridor to the reconfigurable classrooms. The west landing
  // and the WC enclosure form the dogleg on the public plan.
  partition(7.021,-30.684,9.08,.127);
  partition(-1.925,-30.684,5.15,.127);
  partition(17.447,-30.684,8.067,.127);
  door(1.565,-30.684,pi,1.83,'Teaching rooms');
  door(12.485,-30.684,pi,1.844,'Staff',slate,false);
  // Keep the central span flush to the two jambs.
  partition(-2.016,-22.358,4.969,16.642);
  partition(-1.72,-14.042,5.555,.144);
  sectionsRot(f,2.592,-27.943,-11.18,[[-25.769,1.52],[-21.862,1.481],[-15.918,1.53]]);
  partition(5.655,-27.943,6.133,.116);
  for(const z of [-26.829,-21.36,-16.088])door(.556,z,half,1.209,z< -25?'Stair':'Toilets','#85878a',false);
  for(const z of [-23.413,-17.392])partition(5.65,z,6.116,.119);
  for(const [v,code,z,n] of [[-25.769,'4A',-25.735,6],[-21.862,'4B',-20.365,8],[-15.918,'408',-14.339,16]]){
    door(2.592,v,-half,1.47,code);
    f.label(2.645,8.681,z-2.921,z+2.947,code==='408'?'ASL 408 · Meeting room':'Library · Study room '+code);
    // Boardroom arrangement rather than a second lecture layout.
    meeting(f,5.699,z,0,n,n===16?slate:teal);
    display(f,8.609,z,-half,n===16?1.874:1.633);
    board(f,5.433,z+(n===6?2.224:2.766),pi,2.578,n!==16);
  }
  partition(8.726,-17.317,.142,12.274);
  partition(8.726,-25.679,.142,4.466);
  // The lift and stair core at the northern end.
  f.wall(19.74,-28.43,3.48,10,y-.12,y+f.h,'#e2e1d5');
  door(17.912,-29.052,-half,1.275,'Staff','#898982',false);
  partition(15.291,-17.298,.122,12.236);
  partition(11.016,-23.418,4.581,.126);
  door(14.143,-23.418,pi,1.671,'402');
  partition(15.319,-23.418,.679,.126);
  door(16.421,-23.418,pi,1.527,'401');
  partition(19.332,-23.418,4.296,.126);
  f.label(8.777,15.212,-23.301,-11.22,'ASL 402 · Lecture theatre');
  f.label(15.361,21.412,-23.301,-11.22,'ASL 401 · Seminar room');
  f.floor(8.79,15.239,-23.383,-11.24,y+.002,'#555d68','carpet',.01);
  f.floor(15.349,21.348,-23.383,-11.24,y+.002,'#8b8781','carpet',.01);
  // Screens sit on freestanding blue teaching walls just in front of the
  // windows. Leave a side aisle from the corridor into each chamber.
  for(const [u,num,wide]of [[11.919,402,true],[18.22,401,false]]){
    partition(u,-11.681,5.111,.148,y,f.h,'#254057');
    display(f,u,-11.772,pi,wide?3.463:2.812,wide);
    const x=u+(wide?1.85:-1.876);
    lectern(f,x,-13.089,pi,'ASL   ·   '+num);
    if(wide){
      f.box(ivory,u,y+2.938,-16.224,.548,.178,.367);
      f.box(charcoal,u,y+2.949,-16.017,.206,.106,.051);
      f.round(steel,u,y+3.109,-16.224,.031,.284);
    }
    const count=wide?7:5;
    for(let j=0;j<count;j++){
      const z=-14.894-j*(wide?1.029:1.38);
      const ux=u+(wide?-.474:.35);
      if(wide){
        f.table(ux,z,pi,4.127,.418,'#dda56d');
        for(let k=0;k<7;k++)f.chair(ux+(k-3)*.578,z-.438,pi,slate,'sled');
        f.block(ux,z-.239,4.107,.81,y-.073,y+.803);
      }else f.desk(ux,z,pi,5,{ink:j%2?slate:teal,pitch:.847,seed:j*2});
    }
    sign('ASL    '+num,u,y+2.828,-11.786,1.479,.244,pi);
  }
}

export function libraryGroups(f){
  group(f);classrooms(f);
}

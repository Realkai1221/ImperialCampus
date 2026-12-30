// Blackett 311. The door, windows, blinds and finishes follow the room
// photographs. Keep the fit-out independent of the estimated exterior bays.
import {B3 as y,C3 as cap,tutorial as t} from './blackettPlan.js';
import {RIGHT,localWall,notices} from './huxleyFit.js';
import {shell} from './blackettSocial.js';
import {physicsBoard} from './physicsDiagrams.js';

const sides=[-1,1],white='#f5f2e8',ink='#20252a',steel='#a2a7aa',walnut='#604334';
const {front,back,left,right,centre,bay,sill,head}=t;

function windows({box,block,low,shade}){
  const mid=(head+sill)/2,height=head-sill;
  // The exterior wall has already been cut at this pair of bays. Continue
  // the masonry inside the reveals and run a sill past each side jamb.
  box(white,centre,(y+sill)/2,front/2,2*bay,sill-y,-front,'paint');
  box(white,centre,(cap+head)/2,front/2,2*bay,cap-head+.016,-front,'paint');
  block(centre,front+.044,2*bay,.091,y-.094,cap);
  for(const u of [left,centre,right])box(white,u,mid,front/2,.409,height,-front,'paint');
  for(const k of sides){
    const u=centre+k*bay/2,w=bay-.4;
    box('#ded8c6',u,sill-.021,front/2,w,.07,-front+.143,'stone');
    box('#544e45',u,sill,.154,w,.065,.16,'steel');
    for(const j of [-1,0,1]){
      const x=u+j*(w-.102)/2;
      box(walnut,x,mid,-.019,j===0?.148:.116,height,.314,'timber');
      box('#bdaf97',x,mid,.173,j===0?.064:.087,height,.083,'steel');
      box('#403529',x,mid,-.187,.029,height,.021,'timber');
    }
    for(const d of sides){
      box(walnut,u,mid+d*(height-.095)/2,-.028,w,.11,.328,'timber');
      box('#bba98f',u,mid+d*(height-.08)/2,.141,w,.081,.081,'steel');
      const x=u+d*w/4,drop=k<0?(d<0?.617:.371):(d<0?.104:.92);
      box('#afc9d5',x,mid,.091,w/2-.119,height-.163,.023,'glass');
      box('#958775',u+.106*d,mid-.102,-.21,.031,.16,.095,'steel');
      box('#957f5d',x,head-.064,-.558,w/2-.012,.072,.096,'steel');
      box('#efe6ce',x,head-.082-drop/2,-.586,w/2-.018,drop,.014,'cloth');
      box('#aaa593',x,head-.079-drop,-.586,w/2-.013,.024,.027,'steel');
      if(!low){
        for(const r of [-1,1])box('#e1d9c8',x+d*(w*.25-.022)+r*.006,head-.669,-.619,.004,1.135,.005,'cloth');
      }
    }
    // Fluted panel heater, grille, feed pipe and thermostatic valve.
    box('#d4d6d3',u,y+.461,front-.103,2.38,.605,.152,'steel');
    block(u,front-.098,2.37,.189,y,y+.784);
    box('#686f73',u,y+.772,front-.099,2.344,.014,.111,'steel');
    box('#c9ccc4',u+1.258,y+.299,front-.084,.031,.598,.029,'steel');
    box('#efe6d0',u+1.258,y+.625,front-.084,.065,.121,.073,'paint');
    if(!low)for(let j=-26;j<=26;j++){
      box('#e1e0dc',u+j*.044,y+.455,front-.184,.024,.537,.012,'paint');
      box('#bbbcb7',u+j*.044,y+.784,front-.104,.016,.012,.132,'steel');
    }
    shade(u,y+.002,front-.065,2.9,.667,.38);
  }
}

function boards(f){
  for(const d of sides){
    const x=d<0?left:right;
    const wall=localWall(f,x,-4.713,-d*RIGHT);
    wall.box('#dad9d0',0,y+.916,.102,8.318,.139,.077,'paint');
    for(const p of [-3.289,-.921,1.528,3.1]){
      wall.box(white,p,y+.916,.15,.148,.081,.015,'paint');
      if(!f.low)for(const i of sides){
        wall.box('#5c5e5c',p+.033*i,y+.933,.162,.008,.018,.008,'paint');
        for(const k of sides)wall.box('#5c5e5c',p+.033*i+.014*k,y+.904,.162,.014,.007,.008,'paint');
      }
    }
    wall.box(steel,0,y+1.674,.129,2.971,1.226,.095,'steel');
    wall.box('#e7ebea',0,y+1.674,.182,2.917,1.169,.017,'whiteboard');
    wall.box(steel,0,y+1.057,.209,2.973,.044,.153,'steel');
    if(d<0)physicsBoard(f,{u:x+.196,y:y+1.674,v:-4.713,a:RIGHT,w:2.913,h:1.164,kind:'interference'});
    else wall.box('#434955',-.82,y+1.15,.209,.135,.092,.047,'cloth');
    for(let i=0;i<3;i++)wall.box([ink,'#314e8c','#a53334'][i],.522+i*.21,y+1.089,.226,.142,.02,.019,'paint');
  }
  f.box(steel,-15.99,y+1.571,back+.101,3.216,1.311,.088,'steel');
  f.box('#3a8392',-15.99,y+1.571,back+.15,3.181,1.272,.025,'cloth');
  for(const d of [-1,0,1])for(const v of [-2.213,-4.918,-7.622]){
    const x=centre+d*2.13;
    f.box('#9d9d96',x,cap-.012,v,.613,.033,.613,'paint');
    f.box('#fffcee',x,cap-.035,v,.566,.016,.566,'lamp');
  }
}

function furniture({put,box,beam,shade,block,low}){
  const seat=shell(false,low);
  for(const [u,v]of t.tables){
    for(const d of sides){
      const cx=u+d*.403;
      box('#806043',cx,y+.717,v,.804,.038,.842,'timber');
      box('#dcb57f',cx,y+.74,v,.799,.012,.837,'oak');
      for(const i of sides)for(const j of sides)
        box(ink,cx+i*.334,y+.351,v+j*.353,.038,.699,.038,'paint');
      for(const k of sides){
        const z=v+k*(.606+.019*k*d),a=(k>0?Math.PI:0)+.047*d;
        put(seat,'#242d40',{x:cx,y,z,ry:a},'cloth');
        for(const i of sides)for(const j of sides){
          beam(ink,[cx+i*.153,y+.411,z+j*.14],[cx+i*.193,y+.012,z+j*.195],.013,'paint');
        }
        shade(cx,y+.002,z,.712,.686,.46);
      }
    }
    block(u,v,1.602,1.639,y-.057,y+.823);
    shade(u,y+.002,v,2.19,1.779,.305);
  }
  // Teaching console faces into the room. A compact keyboard shelf sits
  // between the two pedestals on the window side.
  const u=-16.771,v=-2.147;
  block(u,v,1.65,.761,y-.096,y+.92);
  shade(u,y+.003,v,2.181,1.314,.496);
  box(ink,u,y+.054,v,1.462,.108,.623,'paint');
  box(white,u,y+.448,v-.277,1.549,.711,.082,'paint');
  for(const d of sides)box('#e4e3dc',u+d*.578,y+.443,v,.411,.783,.638,'paint');
  box(ink,u,y+.837,v,1.683,.064,.769,'paint');
  box('#30343c',u,y+.687,v+.216,.769,.031,.426,'paint');
  box(ink,u+.229,y+.894,v+.073,.31,.041,.216,'paint');
  box(ink,u+.229,y+1.016,v+.066,.074,.244,.083,'paint');
  box('#15191d',u+.229,y+1.232,v+.024,.566,.361,.052,'paint',{rx:-.132});
  box('#343f51',u+.229,y+1.232,v+.055,.526,.315,.007,'gloss',{rx:-.132});
  box('#454b50',u-.467,y+.938,v,.228,.127,.211,'steel');
  box('#92b7c4',u-.467,y+1.003,v,.189,.016,.161,'gloss');
}

export function tutorialRoom(f,east,west){
  const h=cap-y;
  f.divider(t.door,back,y,Math.PI,west-east,t.opening,'311   Tutorials','#996739',h,'horizontal');
  for(const x of [left,right])f.partition(x,(front+back)/2,.158,front-back,y,h,white,'#bdbab1');
  for(const [a,b]of [[east,left],[right,west]])f.partition((a+b)/2,front+.052,b-a,.139,y,h);
  notices(f,-16.212,y+1.546,back-.068,Math.PI,'Physics',2.884,1.153,2);
  notices(f,-9.722,y+1.546,back-.068,Math.PI,'Tutorials',2.179,1.153,5);
  windows(f);
  boards(f);
  furniture(f);
}

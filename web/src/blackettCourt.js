// The window wall seen from foyer 260 and the timber corner beside LT1.
// Its three bays replace the opaque windows in the Queen's Gate façade.
import {court,passage,B2,B3,C2,C3} from './blackettPlan.js';
import {RIGHT,fixedDoor,localWall} from './huxleyFit.js';
import {physicsRail} from './blackettRails.js';
import {socialSet} from './blackettSocial.js';

const {left,right,pitch,face,end}=court;
const PI=Math.PI,steel='#949e9e',trim='#40413e',cedar='#70412b',oak='#b48247';
const stone='#484949',ivory='#dfded6',sides=[-1,1],start=7.43;
const lower='Blackett · LT1 passage',upper='Blackett · West gallery';

function patio(f){
  // The glass doors open level onto paving. Blend the independently
  // surveyed court grade into that landing past the outside tables.
  const {box,block,shade,surface,wall}=f;
  const x=(left+right)/2,w=right-left,edge=-21.16,h=.723,dy=h-B2;
  const rise=Math.atan2(dy,edge-end);
  f.floor(left,right,edge,face,B2,'#b6b2a8','stone',.193);
  box('#b7b5ab',x,(B2+h)/2-.094/Math.cos(rise),(edge+end)/2,w,.188,
    Math.hypot(edge-end,dy),'stone',{rx:rise});
  surface(left,right,end,face,(_,v)=>B2+dy*Math.max(0,(edge-v)/(edge-end)),'Blackett · Cycle court');
  for(const u of [left,right]){
    wall(u,(face+end)/2,.16,face-end,B2-.338,h+.147,'#958f82','stone');
    box('#c1bcae',u,h+.127,(face+end)/2,.227,.053,face-end,'stone');
  }
  for(let i=0;i<=15;i++)box('#868684',left+w*i/15,B2+.0008,(face+edge)/2,.006,.002,face-edge,'steel');
  for(let i=1;i<=3;i++)box('#868684',x,B2+.001,face-(face-edge)*i/3,w,.003,.008,'steel');
  for(const u of [14.001,17.963]){
    const v=-20.114;
    // Blue picnic benches, with steel bracing and narrow gaps in each slat.
    for(const k of sides){
      box('#385764',u+.758*k,B2+.033,v,.092,.066,1.675,'steel');
      box('#355968',u+.758*k,B2+.369,v,.067,.727,.084,'steel');
      box('#355968',u+.758*k,B2+.398,v,.083,.054,1.517,'steel');
    }
    for(const z of [-.724,0,.724]){
      const y=B2+(z?.43:.728),n=z?3:6;
      for(let j=0;j<n;j++)box('#50738c',u,y,v+z+(j-(n-1)*.5)*.11,1.942,.045,.103,'paint');
    }
    block(u,v,1.938,1.723,B2-.06,B2+.753);
    shade(u,B2+.006,v,2.6,2.02,.58);
  }
}

function glazing(f){
  const {box,block,screen}=f;
  for(let j=0;j<3;j++){
    const x=left+(j+.5)*pitch;
    if(!j){
      screen({u:x,v:face,y:B2,width:pitch,w:1.916,h:2.244,high:C2-B2,
        title:'Blackett · Cycle court doors',frame:steel,swing:true,bothWays:true});
    }else{
      box('#a3c0ca',x,(B2+C2)/2,face,pitch,C2-B2,.018,'glass');
      for(const h of [B2+.059,B2+2.254,C2-.071])box(steel,x,h,face,pitch,.085,.132,'steel');
      for(const d of sides){
        box(steel,x+.989*d,B2+1.146,face,.059,2.236,.116,'steel');
        box('#b4bdba',x+d*.114,B2+1.09,face+.084,.028,.473,.047,'steel');
      }
      box(steel,x,B2+1.145,face,.095,2.24,.097,'steel');
      block(x,face,pitch,.126,B2-.135,C2);
    }
    for(const s of sides)box(steel,x+s*(pitch/2-.041),4.081,face,.087,7.508,.167,'steel');
    box('#666865',x,(C2+B3)/2,face,pitch,B3-C2+.04,.196,'steel');
    box('#a7bcc6',x,(C3+B3)/2,face,pitch,C3-B3,.02,'glass');
    block(x,face,pitch,.127,B3-.131,C3+.293);
    for(const s of [-1,0,1])box(steel,x+s*pitch/4,(C3+B3)/2,face,.061,C3-B3,.128,'steel');
    box('#9ea5a2',x,B3+.048,face,pitch,.096,.178,'steel');
    box(steel,x,7.735,face,pitch,.221,.163,'steel');
    for(const d of [-1,0,1])box(steel,x+d*pitch/4,(C2+B2+2.254)/2,face,.052,C2-B2-2.254,.115,'steel');
  }
  // The two brick bays of the west return have deep square reveals,
  // separated from the full-height glazing by a rendered pier.
  const sill=B2+.981,head=B2+3.093;
  for(let i=0;i<2;i++){
    const x=right+pitch*(i+.5),z=face+.263;
    const panel=(u,w,a,b)=>{
      box('#965544',u,(a+b)/2,z-.163,w,b-a,.288,'paint');
      box(ivory,u,(a+b)/2,z+.16,w,b-a,.388,'paint');
    };
    panel(x,pitch,B2-.214,sill);
    panel(x,pitch,head,C2+.296);
    for(const s of sides){
      panel(x+(pitch+1.821)*.25*s,(pitch-1.821)/2,sill,head);
      box(cedar,x+.871*s,(sill+head)/2,z,.112,head-sill,.611,'timber');
    }
    box('#8ba7b7',x,(sill+head)/2,z,1.702,head-sill,.02,'glass');
    for(const y of [sill,head])box(cedar,x,y,z,1.85,.106,.634,'timber');
    box('#9f988b',x,sill-.051,z-.312,1.944,.107,.233,'stone');
    box(steel,x,(sill+head)/2,z,.055,head-sill,.108,'steel');
    box(steel,x,head-.531,z,1.722,.055,.108,'steel');
    block(x,z,pitch,.62,B2-.231,C2);
    // Closed room above. Retain the upper casement as seen from outside.
    box('#975540',x,(B3+7.89)/2,z,pitch,7.89-B3,.573,'paint');
    box('#ddd9d3',x,B3+1.953,z-.32,1.88,1.862,.096,'steel');
    box('#475a64',x,B3+1.953,z-.383,1.719,1.709,.047,'gloss');
    box(steel,x,B3+1.953,z-.432,.055,1.713,.053,'steel');
    box(steel,x,B3+2.341,z-.433,1.75,.048,.052,'steel');
  }
}

export function courtPassages(f){
  const {box,wall,room,sign,partition}=f,back=-14.374;
  // Include the two metres under the top of the rake. The rear timber
  // wall turns here, with clear headroom beneath the highest benches.
  room(9.026,11.41,passage,-12.456,B2,lower,stone,'stone',C2-B2,false);
  for(const [y,h,endX,colour,kind,name] of [[B2,C2,26.96,stone,'stone',lower],[B3,C3,right,oak,'oak',upper]]){
    room(start,endX,-18.19,passage,y,name,colour,kind,h-y,false);
    room(left,right,face,-18.19,y,name,colour,kind,h-y,false);
    partition((start+left)*.5,-18.225,left-start,.132,y,h-y);
    wall(left-.044,(face-18.19)/2,.123,-18.19-face,y,h,ivory);
    wall(start-.059,(-18.25+back)/2,.126,back+18.25,y,h,ivory,'marble');
    for(let i=0;i<8;i++){
      const u=9.916+2.404*i;
      if(u>endX-.12)break;
      for(const v of [-15.3255,-17.7295]){
        box('#b5b6b0',u,h-.011,v,.598,.031,.598,'steel');
        box('#fffcf6',u,h-.029,v,.544,.021,.544,'lamp');
      }
    }
  }
  f.floor(start,9.026,passage,back,B2,stone,'stone',.176);
  f.surface(start,9.026,passage,back,B2,lower);
  f.floor(start,9.318,passage,back,B3,oak,'oak',.176);
  f.surface(start,9.318,passage,back,B3,upper);
  f.ceiling(start,9.318,passage,back,C3,false);
  f.block((start+9.318)/2,(passage+back)/2,9.318-start,back-passage,B3-.281,B3-.219);
  f.ceiling(start,9.026,passage,back,C2,false);
  f.ceiling(9.026,9.318,-12.456,-9.248,C2,false);
  f.wall(26.962,(-18.27+passage)/2,.14,passage+18.27,B2,C2,ivory);
  fixedDoor(f,26.882,B2,-16.467,-RIGHT,'',cedar,1.241);
  wall(right+.051,(face+passage)/2,.135,passage-face,B3,C3,ivory);
  fixedDoor(f,right-.031,B3,-16.143,-RIGHT,'WC',cedar,1.321);
  f.divider(15.466,(face+passage)/2,B3,-RIGHT,passage-face,1.763,'WC    ↑',cedar,C3-B3);
  sign('LT1    ·    Lifts    ↑',15.585,B3+2.407,-16.721,1.667,.213,RIGHT);
  // Bronze handrail inside the gallery glazing and a wall-mounted bin.
  physicsRail(f,[[left+.076,B3,face+.182],[right-.084,B3,face+.182]],{width:.041});
  const bin=localWall(f,10.468,face+.226,0);
  bin.box('#303639',0,B3+.608,.108,1.925,.554,.267,'steel');
  bin.block(0,.106,1.918,.264,B3,B3+.88);
  for(const s of sides)bin.box(s>0?'#9b9f99':'#377066',s*.454,B3+.761,.234,.274,.217,.057,'paint');
  fixedDoor(f,start+.018,B3,-16.131,RIGHT,'WC',cedar,1.073);
  for(const [j,x]of [13.678,16.607,19.48,22.264].entries()){
    socialSet(f,{u:x,v:j===3?-17.087:-17.467,y:B2,w:2.936,d:2.181,style:'table'});
  }
  glazing(f);
  patio(f);
  f.flush('Blackett · Glazed passages and cycle court');
}

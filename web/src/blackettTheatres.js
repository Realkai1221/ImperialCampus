// Imperial Physics lecture rooms. In a theatre frame s runs from the
// boards towards the high entrance and t across the benches. The same
// stair function drives the floor, the brass nosings and foot contact.
import {B1,B2,B3,C1,C3,lt1,theatres,theatreRows,rake,lt3Doors,lt2Door,stageCorner} from './blackettPlan.js';
import {localWall,RIGHT,panelDoor,notices,fixedDoor} from './huxleyFit.js';
import {physicsRow} from './blackettSeating.js';
import {physicsBooth} from './blackettBooths.js';
import {physicsStage} from './blackettStage.js';
import {auditoriumCeiling} from './blackettCeilings.js';
import {foyerStudy,studyEntrance} from './blackettStudy.js';
import {physicsRail} from './blackettRails.js';
import {socialSet} from './blackettSocial.js';

const PI=Math.PI,sides=[-1,1],trim='#3f4046',ivory='#f1eee5';
const terrazzo='#47494c',wood='#956040',navy='#1f3552';
const {centre:z1,width:wide,begin,rear}=lt1;
const z2=-5.414,small=9.56,base=-10.194;
const roomNames=['','Blackett · LT1','Blackett · LT2','Blackett · LT3'];

export {theatres};

function auditorium(f,plan){
  const {u,v,a,w,d,y,top,roof,n,start,run,room}=plan,half=w/2,sgn=Math.sign(a);
  const name=roomNames[room],g=localWall(f,u,v,a);
  const {box,block}=g,large=room===1,booths=room===2;
  const {treads,height,end,rise}=rake(plan);
  const carpet=large?'#645f5e':booths?'#636369':'#80898e';
  const board=booths?'#dbb888':large?'#b0814e':'#b78b60';
  const lo=Math.min(u,u+sgn*d),hi=Math.max(u,u+sgn*d);
  f.surface(lo,hi,v-half,v+half,x=>height(sgn*(x-u)),name);
  // The solid landing across LT2 has no step at the change of direction.
  // LT3 switches from the grey stair carpet to a maple floor at the front.
  for(const {a:s0,b:s1,h,edge} of treads){
    const len=s1-s0,m=(s0+s1)/2,maple=room===3&&s0===0;
    box(maple?'#e1c69c':carpet,0,h-.115,m,w,.23,len,maple?'oak':'carpet');
    block(0,m,w,len,h-.291,h-.226);
    if(!edge)continue;
    box('#25282b',0,h+.002,s0+.039,w,.008,.065,'steel');
    box(large?'#e4ddc8':'#e8e7df',0,h+.006,s0+.031,w,.009,.024,'paint');
    if(!f.low)f.shade(u+sgn*(s0-.018),h-rise+.004,v,.176,w-.03,.38);
  }
  for(const [i,row]of theatreRows(plan).entries()){
    const {s,t,h,width,depth,seats,pitch,style}=row,[x,z]=g.loc(t,s);
    if(style==='fixed'||style==='booth'){
      box(carpet,t,h-.134,s,width,.268,depth,'carpet');
      box(board,t,h-.099,s-depth/2+.013,width,.205,.025,'timber');
    }
    if(style==='booth'){
      physicsBooth(f,{u:x,v:z,a:a+.013*t,y:h,w:width-.068,d:depth-.099,seatCount:seats});
    }else{
      physicsRow(f,{u:x,v:z,y:h,a,n:seats,pitch,depth:depth-.011,room,seed:i,style});
    }
  }
  // Leave the enclosing wall in place when we skip the tiered floor
  // and furniture. The lobby and the rear gallery abut this shell.
  if(large)f.lectureRows=f.flush('Blackett · LT1 seating banks');
  // Chamfered front corners angle the acoustic linings back towards
  // the first row. Leave a real level opening beside the LT1 dais.
  const chamfer=stageCorner(room);
  const teaching=large?'#427a81':booths?'#e8e4d9':'#efe9df';
  box(teaching,0,(y+roof)/2,-.081,w+.264,roof-y+.17,.162,'paint');
  block(0,-.081,w+.264,.162,y-.24,roof);
  for(const side of sides){
    const e=side*(half-chamfer*.5);
    const [x,z]=g.loc(e,chamfer*.5);
    const c=localWall(f,x,z,a-side*PI/4);
    c.box(teaching,0,(y+roof)*.5,0,chamfer*Math.SQRT2,roof-y,.135,'paint');
    c.block(0,0,chamfer*Math.SQRT2,.135,y-.22,roof);
    const segments=large&&side===-1?[[0,1.752],[3.368,d-2.05],[d-2.05,d,B3-.238]]:[[0,d]];
    for(const [s0,s1,bottom=y] of segments){
      const len=s1-s0,t=side*(half+.061),m=(s1+s0)/2;
      box(board,t,(bottom+roof)/2,m,.141,roof-bottom,len,'timber');
      block(t,m,.14,len,bottom-.17,roof);
      if(booths)box('#e1ded9',t-side*.078,roof-1.311,3.981,.021,2.66,7.963,'cloth');
      if(large&&s0<4.326){
        const part=Math.min(4.326,s1)-s0;
        box(teaching,t-side*.089,(bottom+roof)/2,s0+.5*part,.032,roof-bottom,part,'paint');
      }
      const first=large?Math.max(4.35,s0):s0;
      for(let j=first;j<s1-.04;j+=large?1.298:.938){
        box('#805338',t-side*.071,(bottom+roof)/2,j,.019,roof-bottom,.013,'timber');
        if(large){
          box('#80532f',t-side*.099,(bottom+roof)/2,j,.108,roof-bottom,.071,'timber');
          box('#c99856',t-side*.148,(bottom+roof)/2,j,.038,roof-bottom,.043,'timber');
        }
        if(!f.low&&!booths)for(let dy=1.361;dy<roof-bottom;dy+=1.36){
          const len=Math.min(s1-j,large?1.298:.938);
          box('#92683f',t-side*.074,bottom+dy,j+.5*len,.008,.01,len,'timber');
        }
      }
      box(trim,t-side*.071,roof-.081,m,.026,.051,len,'steel');
    }
    if(!booths)for(let j=0;j<(large?4:3);j++){
      const s=large?5.83+j*3.055:2.53+j*4.521;
      box('#8a7f6a',side*(half-.101),roof-.72,s,.167,.216,.422,'steel');
      box('#fff8e6',side*(half-.188),roof-.726,s,.034,.149,.346,'lamp');
      if(!f.low){
        box('#d4c6a4',side*(half-.041),height(s)+1.41,s,.024,.137,.122,'steel');
        box('#29374b',side*(half-.057),height(s)+1.41,s,.013,.085,.08,'paint');
      }
    }
    if(large){
      box('#755032',side*(half-.064),roof-2.561,5.239,.143,1.417,.392,'timber');
      box('#443022',side*(half-.138),roof-2.561,5.239,.032,1.312,.304,'cloth');
      for(let j=0;j<n;j+=3){
        const [ux,vz]=g.loc(side*(half-.202),start+(j+.281)*run);
        f.shade(ux,y+(j+.5)*2*rise+.003,vz,.534,.44,.59);
      }
    }
    if(room===3){
      const path=[start-.35,start,end-.33,end+.14].map((s,i)=>{
        const [x,z]=g.loc(side*(half-.118),s);
        return [x,[y,y+.077,top,top][i],z];
      });
      physicsRail(f,path,{style:'back',wall:side});
    }
  }
  if(large){
    panelDoor(f,{x:begin-2.56,z:z1-half-.071,y,a:PI,w:1.616,colour:wood,vision:'solid',title:'229    Lecture Theatre 1'});
    box(teaching,-half-.071,(roof+y+2.203)/2,2.56,.152,roof-y-2.203,1.634,'paint');
    block(-half-.071,2.56,.145,1.63,y+2.206,roof);
  }
  physicsStage(f,{u,v,y,a,w:w-chamfer*1.22,h:roof-y,room});
  auditoriumCeiling(f,{u,v,a,w,d,y:roof,room});
  f.block((lo+hi)/2,v,d,w,roof,roof+.206);
  if(large){
    // The projection window is recessed between the two top entrances.
    box(trim,0,top+1.902,d-.082,.355*w,.584,.124,'steel');
    for(const t of [-1,0,1]){
      box('#36404b',t*.113*w,top+1.897,d-.152,.111*w,.501,.035,'gloss');
      box('#848e91',t*.113*w,top+2.108,d-.178,.111*w,.019,.028,'steel');
    }
    box('#bfd9da',0,top+1.797,d-.176,.157,.119,.028,'lamp');
  }
  const shell=f.flush('Blackett · LT'+room+(large?' · teaching wall':' · stepped seating and teaching wall'));
  if(!large)f.below.push(shell);
}


// Accessible from either the Level 2 side passage or the Level 3 gallery.
// Recess the splayed door pairs around the convex wall behind the benches.
export function mainTheatre(f){
  auditorium(f,theatres[0]);
  const {sign,block,wall,box}=f;
  const face=rear-.093,y=B3,m=z1;
  for(const side of sides){
    const inner=m+side*3.476,outer=m+side*5.836;
    const [u,v]=[face,(inner+outer)*.5];
    const a=-RIGHT-side*.202;
    const fl=localWall(f,u,v,a);
    panelDoor(f,{x:u,z:v,y,a,w:1.864,title:'327    Lecture Theatre 1',colour:'#714533',vision:'solid'});
    for(const s of sides){
      fl.box('#916347',s*1.094,y+1.655,0,.328,3.338,.168,'timber');
      fl.block(s*1.094,0,.327,.168,y-.162,C3);
    }
    fl.box('#96684e',0,(C3+y+2.2)*.5,0,2.489,C3-y-2.2,.168,'timber');
    fl.block(0,0,2.48,.179,y+2.205,C3);
    sign('Level 3   ·   Foyer',u+.133,y+2.459,v,1.644,.21,a+PI);
    // The flat threshold meets both the straight rear row and the splay.
    const z=m+side*6.341;
    wall(face+.253,z,.16,1.491,y,C3,'#a16e47','timber');
    box('#51402d',face+.162,y+.078,z,.045,.149,1.497,'timber');
  }
  // Continuous curved rear screen. Short chords keep the wall and
  // skirting concentric, including the two splayed reveals.
  const span=3.566,n=f.low?14:32;
  const curve=t=>[face-.678+.44*t*t,m+span*t];
  for(let i=0;i<n;i++){
    const [u,v]=curve(2*i/n-1),[x,z]=curve(2*(i+1)/n-1);
    const b=localWall(f,(u+x)/2,(v+z)/2,Math.atan2(v-z,x-u)),w=Math.hypot(x-u,z-v);
    b.box(i%3?'#a77348':'#ac7954',0,(y+C3)/2,0,w+.008,C3-y,.159,'timber');
    b.box('#54483f',0,y+.078,.084,w+.012,.156,.041,'steel');
    b.block(0,0,w+.015,.165,y-.266,C3);
  }
  box('#895837',face+.07,(y+C3)/2,m,.12,C3-y,7.315,'timber');
  sign('Lecture Theatre 1',face-.803,y+2.058,m,3.311,.384,-RIGHT,'#574233');
  sign('327',face-.776,y+1.668,m,.636,.231,-RIGHT,'#735844');
  block(face,m,.41,6.936,y-.21,C3);
  // The wall below the high doors closes the void under the rising seats.
  const end=-12.456,start=m+wide/2;
  wall(face-.109,(start+end)/2,.17,start-end,B2-.025,B3,'#755339','timber');
  f.flush('Blackett · LT1 foyer frontage');
}

// Room 168 and the two smaller lecture theatres are below the entrance.
// The 2022 plan puts 112 west, 113 east, with 120 beside the approach.
export function lowerTheatres(f){
  const {box,sign,wall,room,partition}=f,y=B1,h=C1-y;
  const c=3.773;
  const ceiling=C1;
  f.below=[];
  for(const r of [2,3])auditorium(f,theatres[r-1]);
  for(const r of [2,3]){
    const side=r===2?-1:1,x=c*side,face=-side*RIGHT;
    // LT3 has a pair of doors at the head of *each* stair. In 113
    // the glass and sidelight face the offset upper run of the aisle.
    const openings=r===2?[[lt2Door,1.557]]:lt3Doors.map(z=>[z,1.688]);
    let start=base;
    const bay=(a,b)=>{
      if(b<=a)return;
      const m=(a+b)*.5;
      wall(x,m,.176,b-a,y-.261,ceiling,ivory);
      box(trim,x,y+.067,m,.192,.13,b-a,'steel');
      box(r===2?'#d4b388':'#ae774c',x+.096*side,(y+ceiling)/2,m,.025,h,b-a,'timber');
    };
    for(const [z,w]of openings){
      bay(start,z-w/2);
      start=z+w/2;
      panelDoor(f,{x,z,y,a:face,w,colour:r===2?'#5c6060':'#c2975e',title:'LT'+r+'   ·   '+(115-r),
        vision:r===2?'glass':'diamond'});
      box(ivory,x,(y+ceiling+2.201)/2,z,.181,h-2.201,w+.013,'paint');
      box(r===2?'#dbb888':'#b88451',x+side*.099,(y+ceiling+2.201)/2,z,.022,h-2.201,w+.012,'timber');
      f.block(x,z,.184,w, y+2.193,C1);
      sign('168    Foyer',x+side*.132,y+2.464,z,1.254,.185,-face);
      const pad=z+(z<z2?1:-1)*(w/2+.208);
      box('#282c33',x-side*.102,y+1.099,pad,.053,.181,.142,'paint');
      box('#657795',x-side*.128,y+1.105,pad,.024,.125,.108,'steel');
    }
    bay(start,-.634);
  }
  room(-c,c,base,-.634,y,'Blackett · Foyer 168',terrazzo,'stone',h,false);
  partition(0,-.606,7.68,.128,y,h);
  // Solid soffit under the public entrance, distinct from the ground cut.
  f.block(0,z2,7.53,9.56,C1,C1+.195);
  foyerStudy(f,{u:0,v:z2,y,w:7.35,d:9.38,h});
  for(const [u,width] of [[-2.86,1.92],[2.86,1.92]])partition(u,base,width,.105,y,h);
  studyEntrance(f,base,y,h);
  sign('112    LT3      ·      LT2    113',0,y+2.697,base-.133,2.635,.261,PI);
  room(-2.055,2.046,-14.374,base,y,'Blackett · Level 1',terrazzo,'stone',h);
  partition(2.082,-12.296,.122,4.242,y,h);
  fixedDoor(f,2.01,y,-11.963,-RIGHT,'WC',wood);
  f.directory(1.975,-13.434,y+1.566,-RIGHT,['1    Physics','112    LT3','113    LT2'],1.021);
  // Glazed quiet room along the south side of 113.
  room(-16.728,-2.055,-14.001,-10.313,y,'Blackett · Study Room 120','#666265','carpet',h);
  f.screen({u:-2.055,v:-12.146,y,a:RIGHT,width:3.939,w:1.54,high:h,title:'Blackett · 120',frame:'#333943',swing:true,bothWays:true});
  sign('120    Quiet study',-1.948,y+2.458,-12.146,1.705,.214,RIGHT);
  partition(-16.776,-12.149,.137,3.829,y,h);
  partition(-9.374,-14.046,14.837,.115,y,h);
  for(const [i,u] of [-5.262,-9.54,-13.667].entries()){
    socialSet(f,{u,v:-11.487,y,w:3.651,d:2.154,style:'table'});
    if(i!==1)notices(f,u,y+1.608,-10.358,PI,'Physics',2.011,1.141,5+i);
  }
  f.sign('Quiet study',-16.664,y+1.644,-12.561,1.648,.296,RIGHT,navy);
  f.block(-9.407,-12.2,14.678,3.812,C1,C1+.196);
  f.below.push(f.flush('Blackett · Study rooms 120 and 168'));
}

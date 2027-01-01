// Pre-redevelopment auditorium. The current estate guide masks this
// area out. Keep the historic flexible seating arrangement identifiable
// from the public event photos and label the reconstruction at the door.
import {deck,lid} from './studyFloors.js';
import {upholstered,clockFace,stepStrip,truss,half} from './auditoria.js';
import {lectern} from './seminar.js';
import {sectionsRot} from './studyWalls.js';

const title='Great Hall · Historic interior',sides=[-1,1];
const mid=-12.793,north=-3.146,south=-22.44,door=-20.884;
const bronze='#9e7a52',gold='#d7b67d',navy='#22457c',dark='#262932',iron='#464b4d',teak='#99704b';
const foot=131.4,back=136.035,face=144.095,step=.166,height=10*step;

function enclosure(f){
  const {partition,sign,box,y}=f;
  const plan=[[foot,164.45,south,-7.12],[132.38,164.45,-7.12,north]];
  deck(f,plan,[],'#ba9068','parquet',y,title);
  lid(f,plan,[],10.799,plan);
  const tall={...f,h:6.97,partition:(u,v,w,d)=>partition(u,v,w,d,y,6.97,teak)};
  for(const z of [north,south]){
    const start=z===north?132.38:foot;
    partition((start+164.45)*.5,z,164.45-start,.147,y,6.97,teak);
  }
  partition(164.45,mid,.159,north-south,y,6.97,'#58442f');
  partition(132.38,(north-7.12)/2,.147,7.12+north,y,6.97,teak);
  partition(131.89,-7.12,.98,.145,y,6.97,teak);
  sectionsRot(tall,foot,south,-7.12,[[door,2.231],[mid,2.184]]);
  for(const v of [door,mid]){
    f.door(foot,v,-half,v===door?2.231:2.184,v===door?'Great Hall    /    Stalls':'Great Hall    /    Gallery');
    box(teak,foot,y+4.847,v,.153,4.255,2.251,'timber');
    sign('Foyer',foot+.106,y+2.365,v,1.314,.205,half);
    for(const s of sides){
      const z=v+s*1.043;
      box('#845235',foot+.513,y+1.053,z,.946,2.099,.067,'timber');
      box('#746f5e',foot+.513,y+.118,z,.948,.222,.074,'steel');
      box(gold,foot+.844,y+1.043,z-s*.054,.046,.315,.054,'steel');
      box('#293439',foot+.634,y+1.493,z,.189,.726,.074,'gloss');
    }
  }
  // A dated interpretation marker, visible before choosing either aisle.
  sign('Great Hall',131.295,y+1.746,-16.851,2.862,.419,-half);
  sign('Before redevelopment',131.292,y+1.374,-16.851,2.862,.322,-half,'#997446');
  clockFace(f,131.272,-10.2,y+2.04,-half,.287);

  for(const s of sides){
    const z=mid+s*9.519;
    for(let i=0;i<20;i++){
      const x=133.171+1.583*i;
      box(i%2?'#b28a60':'#a8815c',x,y+1.343,z,1.573,2.683,.106,'timber');
      box('#d9c7a7',x,y+4.102,z-s*.114,1.543,2.679,.241,'slats');
      box('#805f40',x,y+2.704,z-s*.122,1.578,.124,.181,'timber');
      box('#73573d',x-.782,y+4.084,z-s*.121,.051,2.74,.277,'timber');
      if(i%3===1){
        box('#4a3631',x,y+2.076,z-s*.12,.175,.433,.166,'steel');
        box('#fff2d2',x,y+2.055,z-s*.193,.19,.254,.082,'lamp');
        if(!f.low)box('#efd493',x,y+2.209,z-s*.231,.238,.04,.119,'steel');
      }
    }
    for(let i=0;i<8;i++){
      const x=134.545+3.849*i;
      box('#ac865c',x,y+5.187,z-s*.313,.149,1.162,.759,'timber');
      box(dark,x,y+5.431,z-s*.652,.378,.489,.237,'mesh');
    }
  }
  clockFace(f,155.243,north-.342,y+3.839,Math.PI,.492);
  for(const s of sides){
    // A shallow timber vault is carried on narrow, parallel ribs.
    const a={rx:s*.105};
    const z=mid+s*4.763;
    box('#946747',148.12,y+6.242,z,32.665,.173,9.624,'timber',a);
    for(let j=0;j<16;j++){
      const x=133.483+j*1.988;
      box('#d6a169',x,y+6.081,z,.114,.231,9.652,'timber',a);
      if(!f.low)box('#bf8f62',x+.988,y+6.104,z,.043,.165,9.647,'timber',a);
      for(let k=0;k<3;k++){
        const d=1.567+k*3.044;
        box('#453832',x+.401,y+6.568-d*.105,mid+s*d,.365,.074,.422,'steel',a);
        box('#fff2da',x+.402,y+6.523-d*.105,mid+s*d,.302,.02,.36,'lamp',a);
      }
    }
  }
  box('#bc976a',148.178,y+6.548,mid,32.44,.273,.274,'timber');
  for(const x of [153.225,158.321]){
    truss(f,x,mid,y+5.09,15.013);
    for(const s of sides)box(iron,x,y+5.641,mid+s*6.96,.068,1.029,.068,'steel');
  }
}

function stage(f){
  const {y,box,block,sign,low}=f,alt=y+.822;
  const start=160.534,end=164.379,w=15.254;
  f.floor(start,end,mid-w/2,mid+w/2,alt,'#ce9c66','parquet',.826);
  f.surface(start,end,mid-w/2,mid+w/2,alt,title);
  block((start+end)/2,mid,end-start,w,y-.16,alt-.191);
  box('#715132',start,y+.396,mid,.035,.8,w,'timber');
  box(gold,start,y+.807,mid,.043,.037,w,'steel');
  for(const s of sides){
    const v=mid+s*6.79;
    stepStrip(f,start-1.325,v,1.325,1.309,y,alt-y,5,title,'oak','#c09161');
    for(const side of sides){
      const z=v+side*.642;
      for(const [x,b] of [[start-1.238,y+.162],[start-.09,alt]])box(iron,x,b+.471,z,.031,.956,.031,'steel');
      f.beam(iron,[start-1.238,y+1.113,z],[start-.09,alt+.96,z],.024);
    }
    for(let j=0;j<24;j++){
      const d=3.942+.203*j;
      box(j%2?'#19437a':'#123669',163.998-.101*Math.sin(j*2.43),y+3.121,mid+s*d,.273,5.776,.248,'cloth');
    }
    for(let j=0;j<6;j++){
      box('#21242c',160.154-.039*j,y+4.543-j*.342,mid+s*7.613,.421,.316,.539,'mesh',
        {rz:.03*j});
    }
    box('#313238',162.969,alt+.574,mid+s*7.134,.712,1.146,.557,'mesh');
    block(162.969,mid+s*7.134,.746,.573,alt-.08,alt+1.22);
    for(let j=0;j<4;j++){
      const z=mid+s*(4.796+j*.055);
      box('#457ad5',163.327,alt+2.316,z,.052,4.524,.044,j%2?'gloss':'lamp');
    }
  }
  box('#252e38',163.622,alt+2.672,mid,.136,4.603,8.04);
  box('#f7f9f4',163.535,alt+2.658,mid,.073,4.4,7.81,'whiteboard');
  box('#eef4f6',163.486,alt+2.661,mid,.035,4.338,7.73,'tower');
  sign('Imperial College London',163.434,alt+3.283,mid,6.566,.822,-half,'#12448d');
  lectern({...f,y:alt},161.292,mid-3.824,-half,'Imperial');
  for(const s of sides){
    f.box('#2c3036',160.941,alt+.246,mid+s*1.734,.381,.473,1.037,'mesh',{rz:-.174});
    block(160.941,mid+s*1.734,.431,1.071,alt-.054,alt+.519);
    if(!low){
      const x=161.934,z=mid+s*2.296;
      f.round(iron,x,alt+.616,z,.02,1.234);
      f.round(iron,x,alt+.024,z,.155,.041);
      f.beam(dark,[x,alt+1.211,z],[x+.271,alt+1.399,z],.026);
    }
  }
}

function seating(f){
  const {y,box,block,sign,beam,low}=f,high=y+height;
  const opening=1.817;
  const pitch=(face-back)/10,halfWidth=7.989;
  // Two ways in. The central pair climbs to the last row. A second
  // entrance at floor level continues alongside the rake to the stage.
  stepStrip(f,131.932,mid,2.659,opening,y,height,10,title);
  f.floor(134.591,back,mid-3.116,mid+3.116,high,'#3f4654','carpet',height+.036);
  f.surface(134.591,back,mid-3.116,mid+3.116,high,title);
  block((134.591+back)/2,mid,back-134.591,6.232,y-.222,high-.19);
  for(const s of sides){
    const v=mid+s*opening/2;
    box('#70543b',133.066,y+1.365,v+s*.064,3.071,2.749,.123,'timber');
    block(133.066,v+s*.041,3.138,.109,y-.041,high+.992);
    beam(bronze,[131.966,y+1.059,v-s*.118],[134.519,high+.959,v-s*.118],.037);
    const z=mid+s*3.119;
    box(teak,135.303,y+1.317,z,1.432,2.638,.129,'timber');
    block(135.303,z,1.431,.129,y-.153,high+.981);
    box(teak,134.578,y+1.317,mid+s*2.038,.119,2.64,2.29,'timber');
    block(134.578,mid+s*2.038,.119,2.29,y-.133,high+.979);
    // A functional dark return, acoustic doors and timber trims.
    const len=halfWidth-3.125;
    box('#65452e',back-.03,y+1.247,mid+s*(3.12+len*.5),.137,2.491,len,'timber');
    block(back-.024,mid+s*(3.12+len*.5),.146,len,y-.112,high+.832);
    for(const x of [132.231,135.407]){
      box('#a5794d',x,y+1.439,mid+s*5.115,.189,2.878,.283,'timber');
      block(x,mid+s*5.115,.189,.283,y-.125,y+2.914);
    }
    for(let i=0;i<10;i++){
      const x=back+pitch*(i+.5),b=high-step*i,z=mid+s*halfWidth;
      box('#80593a',x,(b+y)*.5,z,pitch,b-y,.097,'timber');
      box(iron,x,b+.45,z,.039,.924,.042,'steel');
      if(i<9)beam(iron,[x,b+.862,z],[x+pitch,b-step+.862,z],.026);
      block(x,z,pitch,.103,y-.16,b+.817);
    }
  }
  for(let j=0;j<28;j++){
    const rake=j<10,x=rake?back+pitch*(j+.5):145.872+(j-10)*.721;
    const b=rake?high-j*step:y;
    if(rake){
      f.floor(x-pitch/2,x+pitch/2,mid-halfWidth,mid+halfWidth,b,'#424757','carpet',b-y+.106);
      f.surface(x-pitch/2,x+pitch/2,mid-halfWidth,mid+halfWidth,b,title);
      box('#dfd7c7',x+pitch/2-.037,b+.004,mid,.052,.008,1.608,'steel');
      block(x,mid,pitch,halfWidth*2,b-.235,b-.19);
    }
    for(const s of sides){
      const pitch=.546,offset=.799+6.5*pitch;
      for(let k=0;k<13;k++){
        const z=mid+s*(.799+(k+.5)*pitch);
        const tint=(j+k*4)%7===2?'#294d84':rake?'#274979':navy;
        upholstered(f,x,z,b,-half,pitch,tint);
      }
      block(x,mid+s*offset,.555,pitch*13,b-.068,b+1.04);
      if(!low||!rake)f.shade(x,b+.007,mid+s*offset,.694,pitch*13,.667);
      if(rake||j%3===1){
        const z=mid+s*.8;
        box('#303641',x,b+.464,z,.281,.413,.046,'steel');
        box('#fff4d6',x,b+.277,z-s*.023,.136,.057,.015,'lamp');
        if(!low)sign(String(j+1),x,b+.525,z-s*.029,.151,.105,s===1?Math.PI:0,'#2d3546');
      }
    }
  }
  for(const s of sides){
    const z=mid+s*7.465;
    box('#dab689',face-.048,y+.117,z,.152,.211,.83,'timber');
  }
  sign('Stalls',foot+.724,y+2.776,door,1.775,.217,half);
}

export function greatHall(f){
  enclosure(f);stage(f);seating(f);
}

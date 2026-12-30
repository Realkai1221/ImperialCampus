// Blackett teaching walls. Dimensions are in the wall's frame, with the
// lecturer between the boards and the desk and the seats towards +v.
import {Euler} from 'three';
import {localWall} from './huxleyFit.js';
import {physicsBoard} from './physicsDiagrams.js';

const INK='#262b30',BLACK='#141b20',METAL='#a6aaab',WHITE='#efece5';

// Share the theatre's material batches, floor contact pass and collision
// transform. The control panels tilt up towards the lecturer, facing -v.
function stageKit(f,u,v,y,a) {
  const {loc,block}=localWall(f,u,v,a);
  function point(x,h,d) {
    const [p,q]=loc(x,d);
    return [p,y+h,q];
  }
  function box(col,x,h,d,w,b,t,kind='paint',roll=0) {
    f.box(col,...point(x,h,d),w,b,t,kind,{ry:a,rz:roll});
  }
  function beam(col,p,q,r,kind='steel') {
    f.beam(col,point(...p),point(...q),r,kind);
  }
  function board(kind,x,h,d,w,b) {
    const [p,q]=loc(x,d);
    physicsBoard(f,{u:p,y:y+h,v:q,a,w,h:b,kind});
  }
  function panel(x,h,d,w,b,pitch,col) {
    const {x:rx,y:ry,z:rz}=new Euler(pitch,a,0,'YXZ').reorder('XYZ');
    const angle={rx,ry,rz},s=Math.sin(pitch),c=Math.cos(pitch);
    f.box(INK,...point(x,h,d),w,b,.061,'paint',angle);
    f.box(col,...point(x,h+.034*s,d-.034*c),w-.046,b-.046,.01,'gloss',angle);
    if(f.low)return;
    const strip=(col,dx,dy,sx,sy)=>f.box(col,...point(x+dx,h+.041*s+dy*c,d-.041*c+dy*s),
      sx,sy,.006,'gloss',angle);
    strip('#597581',0,-.322*b,w-.061,.014);
    if(w<.3)for(let i=-1;i<=1;i++)strip(i?'#789cb6':'#aec6ce',i*.065,.009,.053,.042);
  }
  function base(x,d,w,depth,top) {
    block(x,d,w,depth,y-.24,y+top);
    const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
    // The contact pass takes axis-aligned patches. Break up a long
    // oblique bench to keep its shadow out of the cross aisle.
    if(c*s>.001) {
      const n=Math.ceil(w/.443),patch=.878/(c+s);
      for(let i=0;i<n;i++) {
        const [p,q]=loc(x+w*((i+.5)/n-.5),d);
        f.shade(p,y,q,patch,patch,.42);
      }
    } else {
      const [p,q]=loc(x,d);
      f.shade(p,y,q,c*(w+.186)+s*.877,c*.877+s*(w+.186),.54);
    }
  }
  return {box,beam,panel,board,base,low:f.low,block:(x,d,w,t,b,h)=>block(x,d,w,t,y+b,y+h)};
}

function clock({box,beam,low},h,r=.188,x=0) {
  beam(INK,[x,h,.012],[x,h,.083],r,'paint');
  beam(WHITE,[x,h,.08],[x,h,.092],r-.02,'whiteboard');
  for(let i=0;i<12;i+=low?3:1) {
    const a=i*Math.PI/6,t=r-.045;
    box(INK,x+t*Math.sin(a),h+t*Math.cos(a),.097,.009,i%3?.018:.032,.008,'paint',-a);
  }
  for(const [a,l] of [[-1.01,r*.48],[1.047,r*.69]])
    box(BLACK,x+.5*l*Math.sin(a),h+.5*l*Math.cos(a),.106,.012,l,.011,'paint',-a);
  box('#b04e33',x,h,.117,.019,.019,.012);
}

function speaker({box,low},x,h) {
  box('#52575a',x,h,.076,.115,.247,.12,'steel');
  box(INK,x,h,.211,.254,.589,.228);
  box(BLACK,x,h,.332,.228,.553,.023,'cloth');
  if(!low)for(let j=-5;j<=5;j++)box('#383d41',x,h+.043*j,.347,.207,.008,.01);
  box(METAL,x,h-.249,.35,.047,.017,.01);
}

// Two independent short-throw units over the sliding panels in LT1.
function shortThrow({box,beam,low},x,h) {
  box(METAL,x,h,.047,.218,.243,.073,'steel');
  box(WHITE,x,h,.426,.086,.078,.763,'steel');
  box(METAL,x,h-.078,.686,.104,.141,.092,'steel');
  box(WHITE,x,h-.184,.686,.419,.153,.329);
  box('#b7b7b1',x,h-.267,.688,.373,.024,.302,'steel');
  box(INK,x,h-.205,.519,.162,.094,.025);
  if(low)return;
  for(let i=-2;i<=2;i++)box('#6f757b',x+.077,h-.182+.017*i,.853,.162,.008,.011);
  beam(INK,[x+.052,h+.012,.064],[x+.052,h+.012,.68],.009);
  beam(INK,[x+.052,h+.012,.68],[x+.093,h-.135,.744],.009);
}

function slidingBoards(stage,edge,h,room) {
  const {box,board,block,low}=stage,large=room===1;
  // Under the lower LT3 ceiling the slides overlap, leaving space for
  // full-width writing and a clock just below the deep ceiling apron.
  const bay=Math.min(edge-.56,large?4.12:3.58,Math.max(2.79,(h-1.74)*1.15));
  const panelH=Math.min((bay-.097)/2.17,1.8);
  const sill=.796,top=Math.min(sill+2*panelH,h-.944);
  block(0,.183,2*bay+.12,.345,sill-.1,top+.09);
  box('#606762',0,(sill+top)/2,.062,bay*2+.082,top-sill+.07,.092,'steel');
  for(const x of [-bay,0,bay]) {
    box('#8f9692',x,(sill+top)/2,.156,.071,top-sill+.122,.26,'steel');
    box('#343c39',x,(sill+top)/2,.288,.022,top-sill+.071,.011);
  }
  for(const side of [-1,1]) {
    const x=side*bay/2;
    // Upper panels run in front of the lower pair. The lift grips and
    // chalk trays project beyond the two sets of enamelled steel faces.
    for(const row of [0,1]) {
      const b=row?top-panelH:sill,d=.149+.09*row,m=b+panelH*.5;
      box('#9b9e96',x,m,d,bay-.071,panelH,.071,'steel');
      box(row?'#355d53':'#35584e',x,m,d+.041,bay-.113,panelH-.064,.018);
      if(row&&side===(large?-1:1))board(large?'chalk':'lens',x,m,d+.054,bay-.115,panelH-.066);
      box('#4b5552',x,b+.025,d+.052,bay-.082,.054,.047,'steel');
      box(METAL,x,b+.059,d+.084,.397,.033,.043,'steel');
    }
    box(METAL,x,sill-.013,.211,bay-.025,.046,.216,'steel');
    box('#64706f',x,sill+.013,.313,bay-.033,.028,.015,'steel');
    box('#454c4e',x-.32,sill+.038,.263,.173,.052,.078,'cloth');
    if(!low)for(const [i,col] of [WHITE,'#f4d980','#e6a8ac'].entries())
      box(col,x+.15+i*.101,sill+.022,.264,.074,.018,.018);
    speaker(stage,side*(bay+.328),top-.386);
    if(large)shortThrow(stage,x,top+.336);
  }
  if(large){
    // The centre screen hangs down in front of the right pair of sliding
    // boards. The smaller roll on the return can remain furled.
    const width=3.987,px=2.012,cy=3.041;
    box('#858d8c',px,cy+1.237,.421,width+.171,.137,.188,'steel');
    box(WHITE,px,cy,.419,width+.099,width*9/16+.127,.019,'whiteboard');
    board('thermal',px,cy,.438,width,width*9/16);
    box(INK,px,cy-1.193,.421,width+.125,.035,.04,'paint');
    box(WHITE,4.939,4.127,.221,1.987,.144,.161,'steel');
    box(INK,4.939,4.043,.219,1.907,.03,.042,'paint');
    clock(stage,2.89,.209,4.968);
  }else clock(stage,top+.382);
  if(!large) {
    for(const side of [-1,1])box(METAL,side*bay*.557,top+.104,.091,.078,.084,.149,'steel');
    box(WHITE,0,top+.104,.207,bay*1.32,.114,.174,'steel');
  }
}

// The refurbished room has two writing surfaces, a central screen and
// a separate wheeled interactive display beside the instructor's console.
function projectionWall(stage,edge,h) {
  const {box,board,block,low}=stage;
  // Keep the clock below the suspended strip lights and the entire 16:9
  // image visible above the lectern, even under the low ceiling.
  const compact=h<4;
  const bay=Math.min((edge-.552)*.8,3.172),top=Math.min(h-(compact?.559:.974),3.951);
  const w=Math.min(edge*1.225,4.469,(top-1.223)*16/9),height=w*9/16;
  const panelH=(top-(compact?1.303:.92))*.5;
  for(const side of [-1,1]) {
    const x=side*bay*.75;
    box('#545856',x,.837+panelH,.071,bay,2*panelH+.051,.118,'steel');
    for(const row of [0,1]) {
      const bottom=.837+row*panelH;
      box('#353b3d',x,bottom+panelH*.5,.139+row*.038,bay-.063,panelH-.034,.041);
      box(METAL,x,bottom,.164+row*.038,bay,.037,.088,'steel');
    }
    box(METAL,x,.827,.194,bay+.014,.047,.157,'steel');
    if(!low)for(const [i,col] of [WHITE,'#d8cab1','#e5e0d6'].entries())
      box(col,x+side*(bay*.42-.114*i),.862,.215,.083,.021,.021);
    speaker(stage,side*(1.25*bay+.318),top-.471);
    box(METAL,side*(w*.5-.116),top+.101,.205,.091,.109,.382,'steel');
  }
  block(0,.187,2.5*bay+.027,.351,.798,top+.189);
  box(INK,0,top-height/2,.299,w+.113,height+.128,.042);
  board('wave',0,top-height/2,.324,w,height);
  box(WHITE,0,top+.116,.322,w+.307,.172,.194,'steel');
  box('#51575a',0,top-height-.057,.317,w+.182,.057,.079,'steel');
  if(compact)clock(stage,top-.119,.143,edge-.971);
  else clock(stage,top+.367,.143);
}

function ceilingProjector({box,beam,low},h,d) {
  box(METAL,0,h-.066,d,.242,.044,.219,'steel');
  beam('#5a6265',[0,h-.078,d],[0,h-.389,d],.037);
  box(INK,0,h-.377,d,.321,.056,.204);
  box(WHITE,0,h-.483,d,.603,.18,.408);
  box('#c3c5bf',0,h-.582,d,.551,.031,.376,'steel');
  beam(INK,[.129,h-.485,d-.192],[.129,h-.485,d-.236],.071,'paint');
  beam('#b8d9ed',[.129,h-.485,d-.233],[.129,h-.485,d-.249],.049,'lamp');
  if(low)return;
  for(const side of [-1,1])for(let i=-3;i<=3;i++)
    box('#767979',-.129,h-.484+.019*i,d+side*.207,.247,.01,.011);
  beam(INK,[.052,h-.082,d],[.052,h-.303,d+.025],.009);
  beam(INK,[.052,h-.303,d+.025],[.126,h-.409,d+.187],.009);
}

function consoleDesk({box,beam,base,panel,low},x,room) {
  const modern=room===2,desk=room===3?.9:.953;
  const top=room===1?'#996a46':modern?INK:WHITE,body=room===1?'#71452f':modern?'#d5d1c8':'#e7e6df';
  const width=modern?.652:.917;
  base(x,1.635,1.142,.791,desk+.512);
  box(INK,x,.044,1.635,width+.039,.088,.606);
  box(body,x,desk*.5,1.635,width,desk-.109,.536,room===1?'timber':undefined);
  box('#929796',x,.487,1.366,width-.079,.723,.023,'steel');
  box(INK,x,desk-.194,1.343,width-.127,.203,.034);
  box(INK,x,desk-.055,1.635,1.124,.034,.768);
  box(top,x,desk-.021,1.635,1.142,.042,.791,'gloss');
  // Monitor, keyboard, mouse, Crestron / Q-SYS control and visualiser.
  box(INK,x+.098,desk+.017,1.788,.229,.034,.176);
  box('#484e55',x+.098,desk+.178,1.832,.048,.337,.057,'steel');
  box(INK,x+.098,desk+.334,1.757,.553,.329,.058);
  box('#305078',x+.098,desk+.337,1.724,.523,.286,.014,'gloss');
  box('#dde6e7',x+.048,desk+.339,1.714,.316,.211,.009,'whiteboard');
  box(INK,x+.098,desk+.017,1.441,.441,.034,.155);
  box('#313738',x-.203,desk+.022,1.431,.066,.044,.104);
  box('#33383b',x-.317,desk+.048,1.714,.227,.096,.172);
  panel(x-.317,desk+.119,1.678,.265,.181,.81,'#28608b');
  box('#515658',x-.476,desk+.034,1.901,.119,.068,.103,'steel');
  beam(INK,[x-.476,desk+.06,1.901],[x-.476,desk+.374,1.878],.021);
  beam(INK,[x-.476,desk+.374,1.878],[x-.463,desk+.434,1.556],.019);
  box(INK,x-.463,desk+.429,1.548,.079,.066,.123);
  beam(INK,[x+.467,desk,1.738],[x+.467,desk+.339,1.712],.011);
  beam(INK,[x+.467,desk+.339,1.712],[x+.456,desk+.439,1.487],.01);
  beam('#383d40',[x+.456,desk+.439,1.487],[x+.451,desk+.46,1.428],.021,'cloth');
  if(low)return;
  for(let i=0;i<4;i++) {
    box('#515558',x+.1,desk+.037,1.39+i*.033,.412,.007,.022);
    box('#95abb5',x+.04,desk+.402-i*.044,1.708,.251,.013,.006);
    box('#40454a',x+.049,desk-.13-i*.04,1.322,width-.294,.012,.013);
  }
  box('#96d1b8',x-width*.5+.104,desk-.137,1.321,.03,.013,.009,'lamp');
  // Cable bundle runs down the display arm, then through the worktop.
  const lead=[[x+.181,desk+.238,1.781],[x+.208,desk+.092,1.861],
              [x+.115,desk+.041,1.938],[x+.067,desk,1.927]];
  for(let i=1;i<lead.length;i++)beam(BLACK,lead[i-1],lead[i],.009,'paint');
}

function interactiveDisplay({base,box,beam,panel,low}) {
  const x=.685;
  base(x,1.635,1.153,.798,1.481);
  for(const side of [-1,1]) {
    const t=x+side*.374;
    box(INK,t,.096,1.632,.059,.058,.759,'steel');
    for(const d of [1.303,1.961])beam(BLACK,[t-.024,.043,d],[t+.024,.043,d],.043,'paint');
  }
  box('#373d41',x,.124,1.674,.779,.062,.257,'steel');
  box('#a9a8a0',x,.543,1.684,.277,.811,.188,'steel');
  box('#656964',x,.886,1.706,.241,.257,.231,'steel');
  box(INK,x,1.018,1.728,.429,.194,.209);
  panel(x,1.148,1.617,1.153,.711,.932,'#23343b');
  if(!low) {
    beam(INK,[x+.277,1.151,1.681],[x+.217,.846,1.813],.011);
    beam(INK,[x+.217,.846,1.813],[x+.092,.719,1.779],.011);
  }
}

// A lamp, a lens carrier and a frosted target on a benchtop optical rail.
function optics({box,beam,low},x,h) {
  box(INK,x,h+.036,1.684,1.342,.072,.171,'steel');
  box(METAL,x,h+.078,1.683,1.301,.016,.063,'steel');
  for(const t of [x-.511,x-.028,x+.515]) {
    box('#575d60',t,h+.108,1.686,.129,.049,.143,'steel');
    beam(METAL,[t,h+.118,1.686],[t,h+.328,1.686],.015);
  }
  box('#464c52',x-.511,h+.357,1.686,.221,.176,.2,'steel');
  beam(INK,[x-.434,h+.355,1.686],[x-.343,h+.355,1.686],.071,'paint');
  beam('#e4c07f',[x-.344,h+.355,1.686],[x-.339,h+.355,1.686],.052,'lamp');
  beam('#b58c4c',[x-.045,h+.355,1.686],[x-.011,h+.355,1.686],.102);
  beam('#7498a0',[x-.049,h+.355,1.686],[x-.008,h+.355,1.686],.083,'gloss');
  box(METAL,x+.515,h+.355,1.686,.025,.298,.289,'steel');
  box(WHITE,x+.499,h+.355,1.686,.011,.274,.261,'whiteboard');
  if(!low)for(let i=0;i<5;i++)box(INK,x-.578+i*.033,h+.372,1.789,.016,.096,.013);
}

// A small cavity radiator for the thermal radiation lecture. The bright
// aperture sits inside a dark jacket with cooling slots and a brass rim.
function radiator({box,beam,low},x,h) {
  box(INK,x,h+.026,1.649,.487,.052,.456);
  box('#586369',x,h+.207,1.637,.413,.341,.398,'steel');
  beam(INK,[x,h+.221,1.823],[x,h+.221,1.885],.133,'paint');
  beam('#b08953',[x,h+.221,1.878],[x,h+.221,1.897],.095);
  beam(BLACK,[x,h+.221,1.89],[x,h+.221,1.911],.073,'paint');
  beam('#fa9e52',[x,h+.221,1.908],[x,h+.221,1.914],.039,'lamp');
  if(low)return;
  for(let j=-3;j<=3;j++)box(INK,x+.209,h+.205+.036*j,1.637,.014,.013,.279);
  beam(BLACK,[x-.206,h+.127,1.62],[x-.371,h+.009,1.577],.009,'paint');
  beam(BLACK,[x-.371,h+.009,1.577],[x-.722,h+.009,1.619],.009,'paint');
  beam(BLACK,[x-.722,h+.009,1.619],[x-.837,h+.078,1.658],.009,'paint');
}

function demonstrationBench(stage,width,room) {
  const {base,box,low}=stage,x=.611,h=room===3?.9:.927;
  const wood=room===3?'#ce9f67':'#945832';
  const n=Math.round(width/.823),bay=(width-.155)/n;
  base(x,1.636,width,.858,h+.516);
  box('#3c322f',x,.077,1.639,width-.157,.154,.696);
  box('#75432f',x,h*.5,1.636,width-.097,h-.148,.751,'timber');
  for(let i=0;i<n;i++) {
    const t=x+(i+.5-n*.5)*bay;
    box(wood,t,h*.5,2.022,bay-.011,h-.192,.033,'timber');
    box('#9c6442',t,h*.5,1.247,bay-.013,h-.201,.033,'timber');
    if(low)continue;
    box('#b69574',t,h-.223,1.213,.152,.031,.047,'steel');
    if(i%2===0)for(let j=0;j<3;j++)box('#4c322a',t,.178+j*.022,2.043,bay*.473,.012,.016);
  }
  box('#583c2c',x,h-.067,1.636,width-.014,.052,.844,'timber');
  box(room===3?'#deb47c':'#bd865c',x,h-.024,1.636,width,.048,.858,'timber');
  const supply=x-width*.367;
  box(INK,supply,h+.064,1.708,.416,.128,.209);
  box('#859499',supply,h+.069,1.817,.341,.085,.016,'steel');
  if(room===1)radiator(stage,supply+1.036,h);
  else optics(stage,x+.194,h);
  consoleDesk(stage,-width/2,room);
}

export function physicsStage(f,{u,v,y,a=0,w,h,room=1}) {
  const edge=w/2-.85,stage=stageKit(f,u,v,y,a);
  if(room===2) {
    projectionWall(stage,edge,h);
    consoleDesk(stage,-.563,room);
    interactiveDisplay(stage);
  } else {
    slidingBoards(stage,edge,h,room);
    demonstrationBench(stage,Math.min(edge*1.32,room===1?7.193:4.947),room);
  }
  // The LT2 projector sits between the third suspended light and the
  // concrete beam behind it. The older LT3 has a clear central soffit.
  if(room!==1)ceilingProjector(stage,h,room===2?4.306:4.55);
}

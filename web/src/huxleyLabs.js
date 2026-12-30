// Level 2 computing labs. Register the L-shaped teaching space, the
// partitioned rooms and the column grid in the same frame as the lobby.
import {labU as U,labV as V,labOpenings,cornerLab} from './huxleyPlan.js';
import {westLab} from './huxleyLabWest.js';
import {computingBoards} from './huxleyBoards.js';
import {RIGHT,localWall,panelDoor,fixedDoor,notices,bins} from './huxleyFit.js';
import {projection,projector,speakers} from './huxleySeating.js';
import {computerRow,taskChair} from './huxleyDesks.js';
import {computingEast,glassPartition} from './huxleyLabEast.js';

const PI=Math.PI,WALL='#efefeb',BASE='#545c63',CARPET='#505968';
const ASH='#e8be88',EDGE='#18395d',METAL='#adb3b5';

// The floor above the large teaching room is the floor of the open
// courtyard. Keep the suspended ceiling and its services below that slab.
function finishes(f) {
  const {lobby:y,lo,floor,ceiling,block,box,low}=f;
  const inside=(x,z)=>labOpenings.some(([u0,u1,v0,v1])=>x>=u0&&x<=u1&&z>=v0&&z<=v1);
  for(const [u0,u1,v0,v1]of labOpenings){
    floor(u0,u1,v0,v1,y,CARPET,'carpet');
    ceiling(u0,u1,v0,v1,lo,false);
    block((u0+u1)/2,(v0+v1)/2,u1-u0,v1-v0,lo,lo+.131);
  }
  // A three-by-four tile repeat with square opal panels, as in the
  // Computing course photographs. All edges sit on the shader's T-grid.
  const tile=.601;
  for(let i=-24;i<=3;i++)for(let j=-18;j<=-1;j++){
    const x=(3*i+.5)*tile,z=(4*j+.5)*tile;
    const fits=(x,z)=>inside(x-.3,z-.3)&&inside(x+.3,z+.3)&&inside(x+.3,z-.3)&&inside(x-.3,z+.3);
    if(!fits(x,z)||z>cornerLab.other&&z<cornerLab.east)continue;
    box('#a3a9aa',x,lo-.003,z,.593,.014,.593,'paint');
    box('#fffefa',x,lo-.012,z,.561,.011,.561,'lamp');
    if((i+1)%3||j%2)continue;
    const v=z+2*tile;
    if(!fits(x,v))continue;
    box('#bec3bf',x,lo-.011,v,.596,.029,.596,'paint');
    box('#42474a',x,lo-.026,v,.542,.023,.542,'paint');
    if(low)box('#8a908d',x,lo-.041,v,.411,.025,.411,'paint');
    else {
      // Four vanes on a square air diffuser, brightest at the lip.
      for(let k=0;k<3;k++){
        const side=.514-.116*k;
        box('#b7b7ad',x,lo-.043-k*.011,v,side,.015,side,'paint');
        box('#4e5050',x,lo-.051-k*.011,v,side-.031,.011,side-.031,'paint');
      }
      box('#b8b8b4',x,lo-.081,v,.192,.014,.192,'paint');
    }
  }
  f.lighting=(f.lighting||'')+`
    bool corner=!highRoom && u< -30.35 && v> -7.;
    if(!highRoom && (corner || (u< -8.35 && v< -4.74)||(u< -5.8 && v< -9.34)
                    ||(u< -.89 && v< -18.57)||(u<5.84 && v< -29.38))){
      vec2 tileGrid=vec2(1.803,2.404);
      vec2 p=lampCell(q.xz-.3005,tileGrid);
      float wash=exp(-1.11*dot(p,p));
      float foot=.518+.482*smoothstep(.013,.54,h);
      float top=.592+.408*smoothstep(0.,.52,2.852-h);
      float margin=min(v+${(-V(521)).toFixed(4)},${U(582).toFixed(4)}-u);
      if(u>${U(149).toFixed(4)}&&u<${U(491).toFixed(4)})margin=min(margin,abs(v+${(-V(447)).toFixed(4)}));
      if(u>${U(449).toFixed(4)}&&v<${V(239).toFixed(4)}&&v>${V(334).toFixed(4)}){
        margin=min(margin,${U(505).toFixed(4)}-u);
        margin=min(margin,min(abs(v- ${V(307).toFixed(4)}),abs(v- ${V(263).toFixed(4)})));
        margin=min(margin,min(v- ${V(334).toFixed(4)},${V(239).toFixed(4)}-v));
      }
      if(u< -17.21 && v> -8.85 && v< -6.97)margin=.952-abs(v+7.925);
      if(corner)margin=min(min(v+6.97,-.27-v),min(-30.33-u,u+42.322));
      float perimeter=.583+.417*smoothstep(.06,.93,margin);
      ao=mix(foot*top,perimeter,abs(n.y));
      vec3 panels=vec3(.977,.986,1.01);
      light=panels*(.405+.245*wash+dot(n,vec3(-.041,.168,.052)));
      float gap=2.852-h;
      if(vKind>1.5 && vKind<2.5){
        vec2 tile=st/.601;
        diffuseColor.rgb*=.963-.493*groove(tile,vec2(.015))+.241*groove(tile+.015,vec2(.007));
        light=vec3(.263,.255,.266)+panels*(.081*wash+.084*exp(-4.98*dot(p,p)));
      } else if(vKind>6.5&&vKind<7.5){
        light+=panels*(.091+.205*wash)*exp(-abs(gap-.611));
        ao*=.702+.298*smoothstep(.08,.62,abs(n.x)>.84?min(abs(v+43.07),abs(v+6.98)):min(abs(u+42.32),abs(u+.95)));
      } else if(vKind>8.5)light=panels*(.802+.099*wash);
      if(vKind>5.5&&vKind<6.5&&n.y>.84){
        vec2 r=lampCell(q.xz-max(0.,gap)*eye.xz/max(.131,eye.y)-.3005,tileGrid);
        spec+=panels*(.013+.093*fres)*exp(-2.745*dot(r,r));
      }
      if(corner){
        float daylight=(1.-lum)*exp(.432*(v+.291));
        float aperture=abs(lampCell(vec2(u+41.425,0.),vec2(3.17)).x);
        float beam=exp(-1.32*aperture*aperture)*exp(-.72*pow(abs(h-1.48),2.));
        light+=vec3(.767,.962,1.237)*daylight*(.42+.285*n.z+beam*(1.03+.705*n.z));
        if(n.y>.8&&vKind>5.5&&vKind<6.5){
          float glint=abs(lampCell(vec2(u+41.425-eye.x*v/min(-eye.z,-.06),0.),vec2(3.17)).x);
          spec+=vec3(.109,.162,.256)*exp(-4.*glint*glint)*daylight*smoothstep(.12,.68,-eye.z);
        }
      }
    }`;
}

// Rows in 219 share a centre just off the centre of the structural
// column. Angles are measured from south towards west. Keep the breaks
// in the two inner crescents and the radial aisle to the south clear.
function crescents(f){
  const {lobby:y}=f,cx=U(315.5),cz=V(365.8);
  const runs=[
    // Radius in plan units, first and last joint in degrees, stations.
    [17,0,360,12],
    [51,139,342,16],[51,18,77,5],
    [75,154,200,5],[75,209,236,3],[75,303,348,5],[75,12,81,9],
    [101,161,220,9],[101,323,351,5],[101,9,52,7],[101,59,83,4],
    [126,165,211,9],[126,34,84.7,11],
    [152,46.5,85.6,10],[177,54,86.2,10],[201,62.3,86.6,9],
  ];
  let seed=21900;
  for(const [r,start,end,n]of runs){
    const a=(start+end)*PI/360,turn=(end-start)*PI/(180*n);
    const radius=U(r)-U(0);
    computerRow(f,{u:cx+radius*Math.cos(a),v:cz+radius*Math.sin(a),y,
      a:RIGHT-a,n,pitch:2*radius*Math.tan(turn/2),curve:-turn,depth:r===17?.678:.706,seed});
    seed+=n;
  }
}

// The three rows of white piers continue through the glazed partitions.
// At the desk crossings the piers sit in the gaps between chair backs.
function columns(f){
  const {lobby:y,lo,box,wall,shade}=f;
  for(const [x,row,w,d=w] of [
    [179,210,.421],[179,317,.487],[179,449,.544],
    [229,170,.346],[263,170,.346],[307,170,.346],[263,239,.708,.346],
    [263,317,.346],[268.4,380.7,.326],[263,449,.346],[307,449,.346],
    [364,170,.487],[364,228,.464],[364,318,.504],[364,390,.498],[364,449,.498],
    [425,184,.549],[427,251,.532],[431,317,.517],[425,389,.53],[425,450,.548],
  ]){
    const u=U(row),v=V(x);
    wall(u,v,w,d,y,lo,'#f8f7f2');
    box(BASE,u,y+.056,v,w+.023,.112,d+.023,'paint');
    box('#dcddd8',u,lo-.019,v,w+.04,.038,d+.04,'paint');
    shade(u,y,v,w+.897,d+.897,.43);
  }
}

// Wall lengths on each of the two plan axes. Match the low skirting
// around the columns and all opaque perimeter returns.
function shell(f) {
  const {lobby:y,lo,wall,box}=f;
  const paint=(x,z,w,d)=>{
    wall(x,z,w,d,y,lo,WALL);
    box(BASE,x,y+.055,z,w+.015,.11,d+.015,'paint');
  };
  for(const [row,left,right] of [
    [48,463,521],[103,427,463],[149,343,447],
    [130,215,343],[169,318,343],[172,126,215],
    [449,179,239],[449,365,398],[470,398,429],
    [505,239,334],[485,334,365],[510,364,429],[582,364,521],
  ])paint(U(row),V((left+right)/2),.172,V(left)-V(right));
  for(const [col,top,bottom]of [
    [521,48,582],[463,48,103],[427,103,149],[343,130,169],
    [215,130,172],[239,449,505],[334,449,505],
    [365,449,485],[398,449,470],[429,470,510],[364,510,582],
  ])paint(U((top+bottom)/2),V(col),U(bottom)-U(top),.172);
  fixedDoor(f,U(130)+.087,y,V(254),RIGHT,'','#164476');
  fixedDoor(f,U(449)-.087,y,V(384),-RIGHT,'','#164476');
  fixedDoor(f,U(479),y,V(429)-.087,PI,'','#164476');
}

// The inboard classrooms have blank perimeter walls. Bring the return
// grilles down just below the tile grid and run the cabling at desk level.
function services(f){
  const {lobby:y,lo,low}=f;
  const grille=(u,v,a)=>{
    const {box}=localWall(f,u,v,a);
    box('#c8cdcd',0,lo-.343,.022,1.352,.329,.049,'paint');
    box('#545e62',0,lo-.343,.049,1.291,.278,.012,'paint');
    const n=low?4:8;
    for(let i=0;i<n;i++)box('#d3d6d4',0,lo-.343+.269*((i+.5)/n-.5),.063,1.289,.176/n,.026,'paint');
    for(const s of [-1,1])box(METAL,s*.216,lo-.343,.067,.015,.271,.023,'steel');
  };
  const east=V(521)+.087,south=U(582)-.087;
  for(const row of [125,248,337,427,538])grille(U(row),east,0);
  for(const x of [398,476])grille(south,V(x),-RIGHT);
  const rear=localWall(f,south,V(442.5),-RIGHT);
  rear.box('#c9ccca',0,y+.834,.043,V(364)-V(521),.136,.095,'paint');
  rear.box('#747c81',0,y+.797,.093,V(364)-V(521),.013,.009);
  for(const row of [125,248,337,427]){
    const {box}=localWall(f,U(row),east,0);
    box('#d5d7d3',0,y+1.713,.029,.113,1.624,.068,'paint');
    for(const t of [-.481,.481]){
      box('#f1f0e8',t,y+.847,.101,.178,.084,.018,'paint');
      if(!low)for(const s of [-1,1]){
        box('#495053',t+.039*s,y+.843,.114,.034,.023,.009);
        box('#b33532',t+.039*s,y+.867,.114,.012,.008,.009);
      }
    }
  }
}

// A door is cut through the actual partition, with a matching sign on
// each face. The side lights end at the outside of the steel jambs.
function front(f,x,z,a,w,start,end,title,glass=true){
  const {lobby:y,lo}=f,{box,block,loc}=localWall(f,x,z,a);
  for(const [left,right]of [[start,-w/2-.085],[w/2+.085,end]]){
    const t=(left+right)*.5,length=right-left;
    if(glass)glassPartition(f,...loc(t,0),a,length);
    else {
      box(WALL,t,(lo+y)/2,0,length,lo-y,.172,'paint');
      box(BASE,t,y+.055,0,length,.11,.188,'paint');
      block(t,0,length,.172,y-.24,lo);
    }
  }
  const head=y+2.29;
  box(WALL,0,(lo+head)/2,0,w+.17,lo-head,.172,'paint');
  block(0,0,w+.17,.172,head,lo);
  panelDoor(f,{x,y,z,a,w,title,colour:'#164476',pair:w>1.1});
  const [u,v]=loc(0,-.108);
  f.sign('219',u,y+2.461,v,.563,.183,a+PI);
}

// Freestanding study tables are also used in the small glazed rooms.
// Seat pairs face the centre rail. Small groups can work on paper or
// plug a laptop in below the sloping face of the trunking.
function studyTable(f,row,x,n,depth,seed,rail=false){
  const {box,lobby:y,round,shade,block}=f;
  const u=U(row),v=V(x),length=.968*n;
  box(EDGE,u,y+.703,v,length,.049,depth,'paint');
  box(ASH,u,y+.735,v,length,.016,depth,'timber');
  block(u,v,length,depth,y-.24,y+.925);
  shade(u,y,v,length+.534,depth+.965,.369);
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const p=u+end*(length/2-.091),q=v+side*(depth/2-.094);
      round(METAL,p,y+.345,q,.036,.69,'steel');
      round(BASE,p,y+.022,q,.046,.044,'paint');
    }
    for(let i=0;i<n;i++){
      const p=u+.968*(i+.5-n/2),k=seed+2*i+side;
      taskChair(f,p+.048*Math.sin(k),y,v+side*(depth/2+.202+.048*Math.cos(k)),
        (side<0?PI:0)+.112*Math.sin(k),k);
      if(rail){
        box('#343d48',p,y+.81,v+.071*side,.221,.055,.017,'paint',{rx:-.31*side});
        for(const dx of [-.078,.078])box('#e2e4dc',p+dx,y+.813,v+.085*side,.043,.037,.009,'paint');
      }
      if(k%7===0){
        box('#173a64',p,y+.758,v+side*.381,.34,.026,.245,'cloth',{ry:.16});
        box('#ede9de',p,y+.771,v+side*.381,.324,.008,.232,'paint',{ry:.16});
        box('#262d38',p+.201,y+.75,v+side*.33,.016,.014,.152,'paint',{ry:.15});
      }
    }
  }
  if(!rail)return;
  box(EDGE,u,y+.53,v,length-.041,.329,.052,'paint');
  box(METAL,u,y+.803,v,length-.043,.118,.133,'steel');
}

function groupRooms(f){
  const {lobby:y,lo,wall,box}=f;
  // Shorten the ends of these three bays to clear the lift cars and
  // the wall along the lobby below the gallery.
  for(const x of [263,307]){
    wall(U(477),V(x),U(505)-U(449),.131,y,lo,WALL);
    box(BASE,U(477),y+.055,V(x),U(505)-U(449),.11,.149,'paint');
  }
  for(const [a,b,x,name,depth]of [[239,263,247,'219A',.706],[263,307,287,'219B',.972],[307,334,320,'219C',.761]]){
    const mid=(a+b)*.5;
    front(f,U(449),V(x),-RIGHT,.966,V(b)-V(x),V(a)-V(x),name);
    studyTable(f,481,mid,2,depth,x);
    projection(f,U(505)-.088,y+1.57,V(mid),-RIGHT,Math.min(2.381,V(a)-V(b)-.652),1.18,
      false,{'219A':'tree','219B':'graph','219C':'queue'}[name]);
  }
}

function social(f){
  const {lobby:y}=f;
  front(f,U(317),V(146.7),RIGHT,1.23,V(146.7)-V(126),V(146.7)-V(179),'221',false);
  glassPartition(f,U(317),V(248.5),RIGHT,V(179)-V(318));
  front(f,U(301),V(318),PI,1.26,U(301)-U(317),U(301)-U(169),'221');
  for(const [i,[row,x,n]]of [
    [216,156,3],[216,207,3],[216,288,3],[267,173,3],[267,226,3],[267,284,3],
    [156,234,2],[156,286,2],
  ].entries())studyTable(f,row,x,n,1.367,123+i*5,true);
  projection(f,U(172)+.087,y+1.529,V(172),RIGHT,3.024,1.314,false,'sort');
  projection(f,U(130)+.087,y+1.529,V(308),RIGHT,3.066,1.314);
  notices(f,U(293),y+1.536,V(126)-.087,PI,'Computing Society',2.45,1.152,3);
}

function lockers(f,u,v,a,n){
  const {lobby:y,shade,low}=f,{box,block,loc}=localWall(f,u,v,a);
  const pitch=.337,width=n*pitch+.043;
  box('#8e989d',0,y+.988,.249,width,1.957,.498,'steel');
  box(BASE,0,y+.058,.263,width,.116,.526,'paint');
  box(METAL,0,y+1.987,.263,width+.026,.042,.536,'steel');
  block(0,.261,width,.522,y-.24,y+2.01);
  for(let i=0;i<n;i++){
    const t=pitch*(i+.5-n/2);
    const [x,z]=loc(t,.377);
    if(i%2)shade(x,y,z,1.296,1.296,.317);
    for(let j=0;j<4;j++){
      const h=y+.351+j*.46;
      box((i+3*j)%5?'#2553a1':'#224b96',t,h,.512,pitch-.018,.443,.042,'paint');
      box('#353c43',t+.109,h,.54,.046,.078,.024);
      if(!low){
        box('#dcdfdc',t-.101,h+.149,.536,.076,.035,.009,'paint');
        box(METAL,t+.109,h+.013,.556,.025,.029,.01,'steel');
        for(let k=0;k<3;k++)box('#14346c',t,h-.173+k*.024,.535,.136,.008,.006);
      }
    }
  }
}

// The deep recess between 219C and the escape stair holds two MFDs.
function printBay(f){
  const {lobby:y,sign,shade}=f;
  sign('Print    ·    Copy    ·    Scan',U(485)-.116,y+1.879,V(349.5),1.914,.217,-RIGHT);
  for(const x of [342.9,356.1]){
    const {box,block}=localWall(f,U(479),V(x),-RIGHT);
    box(BASE,0,y+.092,0,.683,.157,.684,'paint');
    box('#d4d6d3',0,y+.477,0,.722,.697,.701,'paint');
    box('#41474d',0,y+.82,.141,.692,.193,.432,'paint');
    box('#edf0ed',0,y+1.004,0,.753,.186,.726,'paint');
    box('#3f464c',0,y+1.113,-.046,.718,.065,.568,'paint');
    box('#e5e8e7',-.098,y+1.214,-.063,.521,.175,.513,'paint');
    box('#c7cdcf',.226,y+1.187,-.062,.249,.032,.439,'paint');
    box('#f8f6f0',-.05,y+.765,.272,.33,.018,.357,'paint');
    for(let j=0;j<3;j++){
      box('#ebeeeb',0,y+.244+j*.183,.356,.669,.171,.024,'paint');
      box('#41494a',0,y+.294+j*.183,.375,.209,.033,.016,'paint');
    }
    box('#252e36',.364,y+1.114,.381,.307,.227,.049,'paint');
    box('#507799',.364,y+1.119,.408,.264,.178,.008,'gloss');
    for(let j=0;j<3;j++)box('#c7d5d8',.292+j*.073,y+1.136,.416,.062,.049,.01,'paint');
    box('#72d6b8',.464,y+1.018,.413,.017,.007,.004,'lamp');
    block(0,0,.77,.766,y-.23,y+1.35);
    shade(U(479),y,V(x),1.387,1.351,.62);
  }
}

function teachingWall(f){
  const {lobby:y,lo,box,sign,block,shade}=f;
  const front=U(149)+.087,centre=V(394);
  projection(f,front,y+1.573,centre,RIGHT,3.101,1.723,true,'slide-curve');
  for(const x of [358.4,429.8]){
    projection(f,front,y+1.474,V(x),RIGHT,2.1,1.26);
    speakers(f,front,y+2.365,V(x),RIGHT);
  }
  projector(f,U(183),lo,centre,-RIGHT);
  // Teaching console on the eastern side, clear of both entry aisles.
  const u=U(172),v=V(412);
  box(BASE,u,y+.065,v,.629,.129,1.385,'paint');
  box('#c3c9c9',u,y+.521,v,.638,.82,1.429,'steel');
  box(ASH,u,y+.958,v,.79,.056,1.623,'timber');
  box('#222e38',u-.096,y+1.002,v,.228,.024,.433);
  box('#253039',u+.153,y+1.134,v,.046,.288,.521,'paint',{rz:.127});
  box('#365776',u+.125,y+1.134,v,.019,.261,.479,'gloss',{rz:.127});
  sign('IMPERIAL',u+.343,y+.625,v,.827,.201,RIGHT,'#495560');
  block(u,v,.791,1.624,y-.19,y+1.34);
  shade(u,y,v,1.347,2.316,.413);
  lockers(f,U(211),V(126)-.087,PI,14);
  lockers(f,U(449)-.087,V(204),-RIGHT,10);
  sign('219    Computing lab',U(449)-.113,y+2.372,V(204),2.25,.281,-RIGHT);
  bins(f,U(465),y,V(398)-1.213,3,0);
}

export function computingLabs(f) {
  finishes(f);
  shell(f);
  services(f);
  columns(f);
  // Keep the courtyard slab, perimeter and all four street windows in
  // the scene even when the enclosed labs' furniture is out of sight.
  f.flush('Huxley · Computing shell and ceiling');
  crescents(f);
  groupRooms(f);
  social(f);
  printBay(f);
  teachingWall(f);
  computingEast(f,{U,V});
  f.labFit=f.flush('Huxley · Level 2 computing labs');
  westLab(f);
  computingBoards(f);
}

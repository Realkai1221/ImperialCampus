// Alexandra Court, 171–175 Queen's Gate. Local U increases southwards,
// starting at the party wall with Huxley. V projects out to the pavement.
import * as THREE from 'three';
import { BOX, CYL } from './geom.js';
import { roomPane } from './glazing.js';

const red='#a65942', stone='#ded6c9', shadow='#b9a993', chalk='#f3ede2';
const iron='#252427', tile='#4b4b52', oak='#54372a';
const angle=Math.atan2(-50.1,6.4), length=Math.hypot(50.1,6.4);
const centre=25.5, fence=1.951;
export const courtGate=[
  -176.8+centre*Math.cos(angle)+fence*Math.sin(angle),
  -14.8-centre*Math.sin(angle)+fence*Math.cos(angle),
];
const ring=new THREE.TorusGeometry(1,.123,4,10);
const scroll=new THREE.TorusGeometry(1,.061,5,16);
const tip=CYL(.002,.052,.167,5);
const column=CYL(.134,.173,1,10);
const spire=CYL(.02,1,1,8);
const fan=new THREE.CircleGeometry(1,16,0,Math.PI);
const arch=new THREE.TorusGeometry(1,.105,5,16,Math.PI);
const sides=[-1,1];

export function prepareAlexandra(data) {
  // Both mapped records describe the same U-shaped building. Keep the
  // collision and roof survey, but draw the shared walls just once, up
  // to the foot of the mansard. The two roofs and courts are built below.
  // The automatic stacks on the boundary used the old flat roof height.
  // Replace them with the pairs rising out of the sloping slate roofs.
  const c=Math.cos(angle),s=Math.sin(angle), stacks=data.chimneys||[];
  for(let i=stacks.length-5;i>=0;i-=5){
    const x=stacks[i]+176.8,z=stacks[i+1]+14.8;
    const u=x*c-z*s,v=x*s+z*c;
    if(u>=0 && u<=length && v<.4 && v>=-38 && stacks[i+2]===22.2)stacks.splice(i,5);
  }
  let drawn=false;
  for(const b of data.buildings){
    const [x,z]=b.r[0];
    if(x!==-176.8 || z!==-14.8)continue;
    Object.assign(b,{c:red,w:0,rc:tile});
    b.walkwayShell=drawn?[]:[{...b,h:20.4-b.b}];
    drawn=true;
  }
}

// The outer sashes have flat lights above the meeting rail. The central
// openings carry segmental fanlights. Glass is recessed behind the bars.
function windowBay(f,u,b,v,w,h,n,seed,rise=0) {
  const {trim,pane,detail}=f,y=b+h/2;
  const glass=roomPane(['#4b5962','#354654','#637380','#414f5b'][seed%4],seed%7===2);
  trim('#623b31',u,y,v,w+.17,h+.12,.123);
  trim(chalk,u,y,v+.062,w+.078,h,.108);
  pane(glass,u,y,v+.127,w-.113,h-.156,.035);
  for(let j=1;j<n;j++)trim(chalk,u+w*(j/n-.5),y,v+.159,.083,h,.086);
  trim(chalk,u,y+.047,v+.165,w,.077,.076);
  if(n>1){
    trim(chalk,u,b+h*.78,v+.167,w,.089,.083);
    for(let j=0;j<n;j++)trim(chalk,u+w*((j+.5)/n-.5),b+h*.89,v+.164,.036,h*.22,.04);
  }
  trim(stone,u,b-.07,v+.103,w+.36,.147,.37);
  if(!rise)return;
  const top=b+h,r=w/2;
  pane(glass,u,top,v+.115,r,rise,1,fan);
  detail(stone,u,top,v+.151,r+.062,rise+.063,.92,arch);
  trim(chalk,u,top,v+.134,w,.073,.12);
  for(const k of [-2,-1,0,1,2]){
    const x=r*k*.32,dy=rise*Math.sqrt(1-(x/r)**2);
    trim(chalk,u+x/2,top+dy/2,v+.146,.041,Math.hypot(x,dy),.045,BOX,-Math.atan2(x,dy));
  }
  trim(stone,u,top+rise+.075,v+.169,.226,.244,.227);
}

function balcony(f,u,y,w,v,low) {
  const {trim,detail,stone:ledge}=f;
  ledge(shadow,u,y-.18,v+.525,w+.16,.217,1.13);
  trim(stone,u,y-.072,v+.566,w+.28,.1,1.22);
  const count=Math.round(w/.17), panel=w/count;
  for(let i=0;i<=count;i++){
    const x=u-w/2+i*panel;
    trim(iron,x,y+.477,v+1.07,.036,.99,.042);
    if(!low && i%2 && i<count)detail(iron,x,y+.56,v+1.084,.153,.232,.161,ring);
  }
  for(const h of [.06,.28,.836,.986])trim(iron,u,y+h,v+1.07,w+.07,h>.96?.071:.039,.069);
  for(const sign of sides){
    const x=u+sign*w/2;
    for(let i=0;i<7;i++)trim(iron,x,y+.48,v+.066+i*.167,.044,.98,.038);
    for(const h of [.06,.28,.84,.98])trim(iron,x,y+h,v+.566,.06,.058,1.04);
  }
  if(w>8){
    // A solid dividing screen splits the balcony between two flats.
    trim('#353333',u,y+1.029,v+.521,.094,2.049,1.037);
    trim(iron,u,y+2.073,v+.541,.131,.087,1.112);
  }
  const brackets=Math.ceil(w/2.4);
  for(let j=0;j<=brackets;j++){
    const x=u+(w-.37)*(j/brackets-.5);
    trim(stone,x,y-.561,v+.48,1.04,.213,.235,BOX,.64);
    trim(stone,x,y-.374,v+.57,.303,.173,.925);
  }
}

function wing(ctx,frame,f,sign) {
  const low=ctx.world.quality==='low';
  const {brick,trim,stone:ledge,detail}=f;
  const U=x=>sign>0?x:length-x;
  const mid=U(9.41),oriel=U(2.42),tower=U(16.15);
  const levels=[1.81,5.99,9.7,13.41,17.12];
  // A continuous brick skin covers the small ±30cm survey offsets at
  // the two corners. The outer and inner stone bays project beyond it.
  brick(red,mid,9.6,.055,18.82,21.82,.56);
  ledge(shadow,mid,.198,.325,18.83,2.46,.313);
  for(const [y,h,d] of [[1.42,.24,.74],[1.68,.137,.62],[5.48,.168,.64],[16.69,.18,.8],[19.92,.187,.73],[20.23,.323,1],[20.5,.131,1.19]])
    ledge(stone,mid,y,.197,18.91,h,d);
  for(let i=0;i<47;i++)trim(stone,U(.22+.4*i),20.018,.602,.167,.22,.23);
  for(const [i,x] of [5.9,8.09,10.28,12.47].entries()){
    windowBay(f,U(x),-.82,.532,1.64,1.906,2,i);
    for(let j=1;j<5;j++)windowBay(f,U(x),levels[j],.389,1.41,j===4?2.04:2.48,2,i+7*j+sign,.36);
  }
  for(const x of [6.94,11.26])windowBay(f,U(x),1.85,.421,3.39,2.609,3,Math.round(x),.825);
  for(const y of levels.slice(1,4))balcony(f,U(9.2),y-.1,8.99,.37,low);
  // Shallow red pilasters, drainpipes and return quoins cast narrow
  // shadows down the junctions between the projecting stone and brick.
  for(const x of [4.71,8.986,13.673,18.595]){
    brick('#8b402b',U(x),10.841,.394,.237,18.119,.129);
    trim('#5a4037',U(x),10.809,.477,.076,18.319,.065);
    for(const y of [2.3,6.3,10,13.7,17.45])trim('#58352c',U(x),y,.483,.163,.114,.115);
  }
  for(const side of sides)for(let i=0;i<27;i++){
    trim(i%2?stone:'#d6c7b3',U(18.58)+side*.151,1.969+i*.689,.425,.29,.661,.304);
  }
  // Delicate bands at impost level and a shadow under the windowsills.
  for(const y of [17.36,19.09])trim('#d5bfa8',mid,y,.357,18.803,.092,.069);
  // Square oriel with recessed returns and a stone sill at each storey.
  ledge(stone,oriel,7.796,.753,3.99,17.746,.965);
  for(const y of [1.49,5.69,9.41,13.12,16.63]){
    ledge(shadow,oriel,y-.137,.924,4.126,.137,1.129);
    trim(stone,oriel,y,.925,4.197,.17,1.212);
  }
  for(const [i,y] of [-.77,...levels].entries()){
    const behind=i===5;
    windowBay(f,oriel,y,behind?.421:1.26,3.24,i===0?1.943:i===1?3.231:i===5?2.38:2.807,3,i+3);
  }
  balcony(f,oriel,16.91,3.978,.381,low);
  // Corner bay, three faces. The outer sashes follow the splay and
  // support the open loggia below the polygonal slate cap.
  const splays=[[f,tower,1.589,2.322]];
  for(const side of sides) {
    const edge=frame(ctx,...f.at(tower+side*1.72,1.008),angle+side*.812);
    splays.push([edge,0,0,1.623]);
  }
  ledge(stone,tower,7.815,.728,2.383,17.675,1.644);
  for(const [edge,x,v,w] of splays){
    const front=edge===f;
    edge.stone(stone,x,7.819,v-.163,w,17.744,.399);
    for(const y of [1.48,5.72,9.42,13.13,16.83,19.96,20.34]){
      edge.stone(shadow,x,y-.104,v+.045,w+.114,.133,.325);
      edge.trim(stone,x,y+.037,v+.106,w+.184,.166,.38);
    }
    for(const [j,y] of [-.78,...levels.slice(0,4)].entries())
      windowBay(edge,x,y,v+.09,w-.504,!j?1.959:j===1?3.146:2.753,front?2:1,j+4);
    for(const side of sides){
      const p=x+side*(w/2-.156);
      edge.detail(stone,p,18.49,v-.038,1,2.773,1,column);
      for(const y of [17.22,19.764])edge.trim(stone,p,y,v,.412,.321,.387);
    }
    edge.trim(stone,x,17.905,v+.075,w,.161,.269);
    for(let i=.25;i<w-.14;i+=.231)edge.detail(stone,x-w/2+i,17.422,v+.075,.59,.821,.59,column);
  }
  for(const y of [5.235,8.866,12.58,16.285]){
    for(const side of sides)trim(stone,tower+side*.487,y,1.864,1.055,.127,.194,BOX,-side*.238);
    detail(stone,tower,y+.095,1.858,.221,.199,.265,ring);
  }
  windowBay(f,tower,17.14,.411,2.78,2.39,3,6);
  // Pitched front plane of the mansard, dormer cheeks, gable and stacks.
  // Scale the pitch in section before rotating it into the street frame.
  const roof=new THREE.BoxGeometry(18.83,3.843,.246).rotateX(-.478);
  detail(tile,mid,22.144,-.299,1,1,1,roof);
  roof.dispose();
  trim(tile,mid,21.958,-9.826,18.69,3.762,17.361);
  for(const x of [6.99,11.31]){
    trim(tile,U(x),21.67,-.565,3.16,2.548,1.509);
    windowBay(f,U(x),20.75,.192,2.721,1.892,3,2);
    trim(stone,U(x),22.772,-.56,3.29,.144,1.803);
    for(const side of sides)trim(stone,U(x)+side*.807,23.003,.325,1.75,.132,.166,BOX,-side*.291);
  }
  const gable=new THREE.Shape([[-2.22,0],[0,3.61],[2.22,0]].map(([x,y])=>new THREE.Vector2(x,y)));
  const peak=new THREE.ExtrudeGeometry(gable,{bevelEnabled:false,depth:1.92});
  brick(red,oriel,20.41,-1.42,1,1,1,peak);
  peak.dispose();
  for(const side of sides){
    trim(stone,oriel+side*1.11,22.246,.539,4.42,.186,.286,BOX,-side*1.022);
    windowBay(f,oriel+side*.537,20.75,.573,.717,1.161,1,3,.301);
    const x=U(9.32+side*6.41);
    brick('#85412f',x,23.416,-7.47,1.6,4.96,.933);
    brick(red,x,25.905,-7.47,1.831,.226,1.213);
    for(let i=-1;i<2;i++)detail('#b15e43',x+i*.479,26.34,-7.47,1,1,1,CYL(.146,.19,.741,6));
  }
  detail(tile,tower,22.795,-.603,2.865,4.834,2.775,spire);
  trim(iron,tower,25.469,-.603,.073,1.032,.073);
  trim(tile,tower,21.229,1.168,1.17,1.627,.803);
  windowBay(f,tower,20.846,1.576,.8,1.024,1,4);
  detail(tile,tower,22.15,1.189,.965,.921,.83,spire);
}

function portico(f,u,v) {
  f.trim(oak,u,2.168,v+.118,2.423,3.686,.161);
  for(const side of sides){
    const x=u+side*.562;
    f.pane('#35414c',x,2.938,v+.239,.925,1.548,.064);
    f.trim('#392922',x,1.441,v+.232,.85,.934,.097);
    f.trim('#a88643',u+side*.133,1.835,v+.305,.05,.489,.08);
    f.detail(stone,u+side*1.319,2.461,v+1.11,1.426,3.61,1.43,column);
    for(const y of [.79,4.145])f.stone(stone,u+side*1.319,y,v+1.105,.635,.464,.661);
    f.trim(stone,u+side*.878,4.94,v+1.593,1.944,.181,.227,BOX,-side*.395);
  }
  f.stone(stone,u,4.53,v+.802,3.713,.421,1.826);
  for(let i=0;i<4;i++)f.stone(stone,u,.1+i*.16,v+1.3-i*.164,3.695,.193,2.518-i*.333);
}

function court(ctx,frame,f) {
  // The wings step in by about 1.8 m beside the doors. Follow the
  // offsets on the inner return walls, preserving the view to the rear.
  for(const sign of sides){
    const corner=sign===1?19.69:31.86;
    const side=frame(ctx,...f.at(corner,0),angle+sign*Math.PI/2);
    // Carry alternate quoins and the projecting cornice round the
    // short chamfer between the bay and the side balconies.
    const turn=frame(ctx,...f.at(corner-sign*.49,-.174),angle+sign*.762);
    turn.brick(red,0,9.441,-.146,1.657,21.923,.518);
    for(let i=0;i<29;i++){
      const y=1.581+i*.645;
      turn.trim(i%2 ? stone : '#d5c7ad',0,y,.176,i%2?1.347:1.093,.627,.263);
    }
    for(const y of [1.58,5.604,16.74,20.23])turn.stone(stone,0,y,.269,1.893,.268,.423);
    const slope=new THREE.BoxGeometry(20.182,3.815,.226).rotateX(-.537);
    side.detail(tile,sign*10.48,22.071,-.543,1,1,1,slope);
    slope.dispose();
    // The pedimented middle projection returns towards the street.
    f.brick(red,corner+sign*.999,9.421,-5.162,2.226,21.836,.41);
    for(const y of [1.58,5.604,16.74,20.23])f.stone(stone,corner+sign*.999,y,-4.982,2.32,.218,.357);
    for(let j=0;j<27;j++)f.trim(stone,corner+sign*1.838,1.948+j*.689,-4.966,j%2 ? .451 : .656,.663,.192);
    f.trim(tile,corner+sign*.872,21.518,-7.59,2.364,2.391,4.861);
    for(const [d,v,w] of [[2.81,.02,4.81],[7.73,1.875,5.091],[15.31,0,10.132]]){
      const u=d*sign;
      side.brick(red,u,9.423,v-.087,w,21.841,.627);
      for(const y of [1.58,5.604,16.74,20.23])side.stone(stone,u,y,v+.217,w+.231,.227,.442);
      const count=Math.round(w/2.5);
      for(let j=0;j<count;j++){
        const x=u+(j-(count-1)*.5)*w/count;
        for(const [i,y] of [1.92,6.089,9.81,13.52,17.23].entries()){
          if(!i && v>1)continue;
          windowBay(side,x,y,v+.253,1.483,i===4?2.067:2.501,2,j+i+3);
        }
      }
      if(v>1)portico(side,u,v+.218);
      else if(d<4)for(const y of [5.89,9.6,13.31])balcony(side,u,y,4.43,v+.26,ctx.world.quality==='low');
    }
  }
  f.brick(red,25.827,9.294,-21.474,11.372,22.213,.989);
  for(const y of [1.54,5.67,16.72,20.23])f.stone(stone,25.827,y,-20.969,11.56,.27,.451);
  // Paired triple sashes at the back and narrow angled returns fill
  // the view between the gates. The little attic gable is on the axis.
  const mid=25.827;
  f.trim(tile,mid,21.692,-27.37,12.467,3.31,9.928);
  const pitch=new THREE.BoxGeometry(12.396,3.332,.239).rotateX(-.461);
  f.detail(tile,mid,21.902,-21.65,1,1,1,pitch);
  pitch.dispose();
  for(const side of sides){
    const cant=frame(ctx,...f.at(mid+side*5.345,-20.706),angle-side*.743);
    cant.brick(red,0,9.31,-.4,2.902,22.184,1.084);
    for(const [i,y] of [1.98,6.04,9.72,13.41,17.12].entries()){
      if(i)windowBay(f,mid+side*2.04,y,-20.929,3.126,2.684,3,i+3);
      windowBay(cant,0,y,.182,1.677,2.57,2,i+1);
    }
    for(const y of [1.56,5.7,16.76,20.24])cant.stone(stone,0,y,.188,2.931,.24,.371);
    for(const x of [.82,4.14]){
      f.trim(tile,mid+side*x,21.769,-21.61,1.815,2.654,1.493);
      windowBay(f,mid+side*x,20.867,-20.823,1.233,1.939,2,3);
      f.trim(stone,mid+side*x,22.911,-20.922,1.94,.163,.646);
    }
    for(let i=0;i<4;i++){
      const x=mid+side*(1.727-.398*i);
      f.brick(red,x,23.255+.389*i,-21.42,.971,.946,1.242);
      f.trim(stone,x,23.732+.389*i,-21.412,1.013,.168,1.382);
    }
    f.brick(red,mid+side*4.66,23.589,-26.44,1.743,4.616,1.037);
    for(let j=-1;j<2;j++)f.detail('#b05d43',mid+side*4.66+.496*j,26.131,-26.44,1,1,1,CYL(.132,.185,.727,6));
  }
  f.trim(stone,mid,25.177,-21.412,.265,.814,.258);
  portico(f,mid,-20.841);
  f.trim('#857664',25.79,-.126,-10.16,12.682,.772,21.991);
  f.trim('#bdb6a5',25.5,.287,-10.343,2.862,.067,22.846);
  for(let j=0;j<21;j++)f.trim('#655f54',25.5,.321,-j,2.856,.01,.021);
  for(const sign of sides)for(const d of [3.07,14.842]){
    const u=25.5+sign*2.41;
    f.bed(u,-d,d<4?1.896:1.542,.47,.664,'#873e2e');
    for(let i=0;i<7;i++){
      const [x,z]=f.at(u+.319*Math.sin(i*4),-d+(i-3)*.681);
      ctx.bushes.push([x,.78+.151*Math.cos(i),z,.73,i%2?'#425928':'#516e3b']);
    }
  }
}

function boundary(ctx,f,frame,plaque) {
  const v=fence,green=[];
  const grade=u=>ctx.world.heightAt(...f.at(u,3.14))+.119;
  const base=grade(centre);
  function rails(l,r,y,h,gate=false) {
    const w=r-l,u=(l+r)*.5,n=Math.ceil(w/.169),step=w/n;
    const end=y+h;
    for(let i=0;i<=n;i++){
      const x=l+i*step,top=end+(gate ? .231*Math.sin(Math.PI*i/n) : 0);
      f.trim(iron,x,(top+y)/2,v,i%8 ? .029 : .061,top-y,.047);
      f.detail(iron,x,top+.042,v,1,1,1,tip);
      if(i%2 && i<n)f.detail(iron,x,end-.329,v+.017,.145,.121,.139,ring);
      if(gate && i%2)f.detail(iron,x,top+.219,v,.161,.205,.18,scroll);
    }
    for(const b of [y+.081,y+.293,end-.476,end-.195])f.trim(iron,u,b,v,w+.047,.053,.083);
    f.solid(u,v,w,.124,end);
  }
  // The rail follows the changing pavement level. The top of the bay
  // windows stays horizontal across each wing behind it.
  for(const [left,right] of [[.016,23.692],[27.309,64.11]]){
    const n=Math.ceil((right-left)/4.2),w=(right-left)/n;
    for(let i=0;i<n;i++){
      const l=left+i*w,u=l+w/2,y=grade(u);
      f.stone(shadow,u,y-.259,v,w,.822,.45);
      f.stone(stone,u,y+.156,v,w,.123,.501);
      rails(l,l+w,y+.19,1.288);
      f.trim('#322d2a',u,y-.013,.911,w,.079,1.721);
      for(let j=0;j<8;j++){
        const [x,z]=f.at(l+(j+.5)*w/8,1.434+.117*Math.sin(j*8));
        ctx.bushes.push([x,y+.15+.156*Math.sin(j*7),z,.311+.067*Math.cos(j*3),j%3?'#394c23':'#62402d']);
      }
    }
  }
  for(const side of sides){
    const u=centre+side*1.814;
    f.brick(red,u,base+1.093,v,.541,2.987,.637);
    for(const y of [.328,2.342,2.624])f.stone(stone,u,base+y,v,.678,.171,.721);
    f.solid(u,v,.55,.68,base+2.77);
    const h=centre+side*3.922;
    const [x,z]=f.at(h,.813);
    green.push([x,base+1.084,z,angle,3.891,1.939,1.443]);
    for(let k=-1;k<=1;k++) f.trim(oak,h+k,base+.64,.813,.117,1.287,.127);
  }
  ctx.world.addHedgePieces(green);
  rails(23.961,27.039,base+.107,2.201,true);
  for(const x of [25.435,25.565])f.trim(iron,x,base+1.274,v,.071,2.498,.103);
  for(const side of sides){
    const x=centre+side*1.814;
    f.trim('#a58b57',x,base+1.436,v+.329,.545,.315,.053);
    plaque(ctx,f,x,base+1.436,v+.365,.515,.273,[side<0?'171–173':'174–175'],true);
  }

  // Solid garden boundary set inside the kerb, turning east before
  // Imperial College Road. The street plate is on its own pavement posts.
  const y=grade(68);
  f.brick(red,68,y+.698,v,7.823,2.478,.427);
  f.stone('#736b60',68,y+1.987,v,7.941,.139,.54);
  f.solid(68,v,7.826,.434,y+2.1);
  for(const x of [64.296,68.13,71.754]){
    f.brick('#8d402c',x,y+.869,v,.432,2.304,.544);
    f.stone('#776c5d',x,y+2.094,v,.521,.143,.601);
  }
  plaque(ctx,f,69.834,y+1.303,v+.222,1.745,.747,['Imperial College','London']);
  plaque(ctx,f,65.394,y+1.375,v+.222,.547,.448,['170'],true);
  plaque(ctx,f,66.741,y+1.375,v+.222,1.723,.444,['QUEEN’S GATE'],true);
  const turn=frame(ctx,...f.at(71.732,v),angle+Math.PI/2);
  turn.brick(red,2.484,y+.713,0,4.963,2.443,.359);
  turn.stone('#746a5b',2.484,y+1.99,0,5.001,.146,.459);
  turn.solid(2.484,0,4.973,.359,y+2.05);
}

export function addAlexandra(ctx,frame,plaque){
  const f=frame(ctx,-176.8,-14.8,angle);
  for(const sign of sides)wing(ctx,frame,f,sign);
  court(ctx,frame,f);
  boundary(ctx,f,frame,plaque);
}

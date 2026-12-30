// The street landing seen from the return stair. The desk faces local +v.
// Reference: commons.wikimedia.org/wiki/File:Blackett_Laboratory_Entrance_Hall_from_stairs.jpg
import * as THREE from 'three';
import {fixedDoor,localWall,RIGHT} from './huxleyFit.js';

const bronze='#77624b',metal='#b2b6b2',ink='#242a30',ivory='#f2eee1',navy='#183865';

// Bullnose on the writing ledge, with rounded corners where it returns
// into the side piers. The top of the laminate is the sill datum.
function ledge(f,loc,a,sill,front,width){
  const side=width/2,r=.064;
  const plan=new THREE.Shape();
  plan.moveTo(-side,.382);
  plan.lineTo(-side,r);
  plan.quadraticCurveTo(-side,0,-side+r,0);
  plan.lineTo(side-r,0);
  plan.quadraticCurveTo(side,0,side,r);
  plan.lineTo(side,.382);
  plan.closePath();
  const top=new THREE.ExtrudeGeometry(plan,{depth:.048,curveSegments:f.low?2:5,
    bevelEnabled:true,bevelSegments:f.low?1:3,bevelSize:.008,bevelThickness:.008});
  const [x,z]=loc(0,front-.008);
  f.put(top.rotateX(-RIGHT),'#513829',{x,y:sill-.056,z,ry:a},'gloss');
}

export function physReception(f,{u,v,y,a=0,w=3.7,d=1.75,h=2.73}){
  const {box,sign,block,loc}=localWall(f,u,v,a);
  const front=d/2,back=-front,opening=w-.17;
  const sill=y+1.067,head=y+h-.099,screen=front-.115;
  const sides=[-1,1];

  // Glass returns to the street landing. The glazing at the public
  // side of the hatch is in entrance() with the side ledge.
  for(const side of sides){
    const x=side*(opening+.072)/2;
    box('#383b39',x,y+h/2,front-.121,.071,h,.087,'steel');
    block(x,front-.12,.076,.122,y,y+h);
    if(side<0)box('#52504b',x,y+h/2,-.077,.049,h,d-.144,'paint');
  }
  box('#c6c2b8',0,y+h-.049,-.046,w-.138,.096,d-.094,'paint');
  box('#353638',0,head+.046,front-.112,opening,.094,.107,'steel');
  for(const side of sides){
    const [x,z]=loc(side*opening*.248,front-.827);
    f.lamp(x,y+h-.1,z,.084);
  }

  box('#393638',0,y+.092,front-.047,opening,.184,.121,'steel');
  box('#452c21',0,y+.58,front-.129,opening,.89,.093,'timber');
  box(bronze,0,y+.124,front-.067,opening,.027,.055,'steel');
  box('#35271f',0,sill-.081,front-.083,opening,.038,.14,'timber');
  ledge(f,loc,a,sill,front+.026,opening+.144);
  block(0,front-.185,opening,.263,y,sill);
  const span=head-sill;
  box('#8aa6a4',0,sill+span/2,screen,opening,span,.016,'glass');
  block(0,screen,opening,.045,sill,head);
  box('#323c40',0,head-.023,screen,opening,.046,.057,'steel');
  box('#323c40',0,sill+.027,screen,opening,.054,.055,'steel');
  box('#6c716f',0,sill+.005,front-.179,.405,.01,.288,'steel');
  box('#544d45',0,sill+.011,front-.182,.349,.005,.23,'paint');

  // Staff worktop and an angled monitor, with the stand, ventilation slots
  // and cable cover visible through the left pane.
  box('#b99972',0,y+.774,front-.564,opening,.052,.518,'timber');
  box('#afa896',0,y+(h-.17)/2,back+.017,opening,h-.17,.032,'paint');
  const [dx,dz]=loc(-opening*.258,back+.032);
  fixedDoor(f,dx,y,dz,a,'','#77533f',.842);
  const pc=localWall(f,...loc(-opening*.253,front-.511),a-.174);
  pc.box(ink,0,y+.814,0,.302,.028,.185,'paint');
  pc.box('#464b4a',0,y+1.009,.041,.061,.378,.057,'steel');
  pc.box('#282d32',0,y+1.217,0,.549,.338,.054,'paint');
  pc.box('#3a4041',0,y+1.186,.043,.303,.197,.045,'paint');
  if(!f.low)for(let i=0;i<6;i++)pc.box('#14191d',0,y+1.326+i*.007,.028,.402,.004,.005,'paint');

  // The small fittings behind the hatch are inferred from the stair view.
  const [cx,cz]=loc(-opening*.145,back+.56);
  const chair=localWall(f,cx,cz,a+.14);
  f.round(ink,cx,y+.017,cz,.224,.034,'steel');
  f.round(ink,cx,y+.239,cz,.047,.478,'steel');
  f.shade(cx,y,cz,.858,.858,.39);
  chair.box('#293b47',0,y+.495,0,.472,.089,.459,'cloth');
  chair.box(ink,0,y+.831,-.226,.452,.686,.068,'paint');
  chair.box('#334757',0,y+.872,-.187,.428,.598,.061,'cloth');
  const bx=opening*.218,bw=opening*.449;
  box(metal,bx,y+1.598,back+.058,bw,.707,.047,'steel');
  box('#625f54',bx,y+1.597,back+.085,bw-.046,.664,.019,'cloth');
  sign('Department of Physics',bx,y+1.85,back+.097,bw-.066,.119,navy,ivory);
  for(let i=-1;i<=1;i++){
    const x=bx+i*bw*.296,cy=y+1.557-.041*(i+1);
    box(i===0?'#e5ca8b':ivory,x,cy,back+.103,.215,.299,.01,'paint');
    box(i===1?'#9c503c':navy,x,cy+.103,back+.111,.168,.032,.008,'paint');
    if(!f.low)for(let k=0;k<5;k++)box('#7b7c73',x,cy+.041-k*.025,back+.11,.157,.007,.006,'paint');
  }
  for(let i=0;i<4;i++){
    const x=opening*.362,ty=y+.8+i*.081;
    box('#464746',x,ty+.013,front-.584,.312,.026,.348,'paint');
    box(ivory,x,ty+.035,front-.604,.274,.018,.278,'paint');
    for(const s of sides)box('#575653',x+s*.15,ty+.052,front-.584,.012,.066,.343,'steel');
  }

  // A clear leaflet holder and the open register sit on the public ledge.
  const rack=-opening*.318;
  box(metal,rack,sill+.011,front-.116,.215,.022,.117,'steel');
  box(ivory,rack,sill+.147,front-.134,.181,.25,.043,'paint');
  sign('Visitors',rack,sill+.212,front-.098,.179,.058,navy,ivory);
  box('#89abaa',rack,sill+.077,front-.068,.199,.133,.009,'glass');
  if(!f.low)for(let i=0;i<4;i++)box('#6d7f82',rack,sill+.158-i*.021,front-.109,.133,.006,.008,'paint');
  const book=localWall(f,...loc(opening*.306,front-.108),a+.073);
  book.box(navy,0,sill+.008,0,.293,.016,.177,'paint');
  for(const side of sides)book.box(ivory,side*.069,sill+.02,0,.134,.009,.15,'paint');
  if(!f.low){
    for(let i=0;i<6;i++)book.box('#8c999f',0,sill+.025,-.05+i*.02,.251,.002,.002,'paint');
    book.box('#213047',.11,sill+.031,.004,.01,.01,.138,'gloss');
    book.box(metal,.11,sill+.031,.066,.011,.011,.02,'steel');
  }
}

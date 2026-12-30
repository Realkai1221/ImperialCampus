// The Prince Consort Road elevation is the horizontal datum. u increases
// towards Queen's Gate, v towards the road, y is absolute. The doorway sits
// on the landing *between* 260 and 366. Level 3 meets Huxley without a step.
import {openingFrame} from './openings.js';

export const B1=-3.466,B2=.336,B3=4.294,PORCH=1.776;
export const C1=.094,C2=4.012,C3=7.648;
// Two pairs of windows in 311 (AccessAble, Teaching / Seminar Room).
// Their registration to these two street bays is an estimate.
const bay=Math.hypot(61.9,8)/19;
export const tutorial={
  bay,centre:-4.5*bay,left:-5.5*bay,right:-3.5*bay,front:-.709,back:-9.32,
  door:-13.1565,opening:1.84,sill:B3+.946,head:7.45,
  tables:[[-16.12,-4.43],[-16.12,-7.31],[-12.94,-5.34]]
};
export const LIFT=-3.35,SHAFTS=[-15.85,-18.509],WEST=1.65;
export const rampAxis=-24.442,wallEnd=-23.287;
// Three glazed bays, followed by two square casements in the brick return.
export const court={left:9.163,right:20.11,face:-18.943,pitch:3.649,end:-24.966};
export const lt1={centre:-7.54,width:14.018,begin:26.8,rear:9.318};
export const passage=lt1.centre-lt1.width/2;
// Stage to rear landing, in metres. A positive cross coordinate points
// north in 327 and 112, south in 113. The extra landing in 113 changes
// which end of the booth bank is next to the steps.
const right=Math.PI/2;
export const theatres=[
  {room:1,u:lt1.begin,v:lt1.centre,a:-right,w:lt1.width,d:lt1.begin-lt1.rear,top:B3,y:B2,roof:C3,n:12,start:3.79,run:.951},
  {room:2,u:-18.033,v:-5.414,a:right,w:9.56,d:14.26,top:B1,y:B1-2.052,roof:C1,n:6,start:4.018,run:1.295,cross:1.178},
  {room:3,u:18.033,v:-5.414,a:-right,w:9.56,d:14.26,top:B1,y:B1-2.354,roof:C1,n:9,start:3.034,run:1.071},
];
export const lt3Doors=[-9.133,-1.68],lt2Door=-6.685;
export const stageCorner=room=>room===1?1.53:.971;
export function theatreRows(plan){
  const {room,y,top,start,n,run,cross=0}=plan;
  const rows=[];
  function row(s,t,h,seats,pitch,depth,style='fixed'){
    rows.push({s,t,h,seats,pitch,depth,style,width:seats*pitch});
  }
  for(let j=0;j<n;j++){
    const s=start+(j+.5)*run+(j>=n/2?cross:0),h=y+(top-y)*(j+1)/n;
    if(room===1){
      // A full central block, two side blocks and two clear aisles.
      row(s,0,h,10,.543,run);
      for(const side of [-1,1]){
        const seats=j>=3?5:4;
        row(s,side*(3.975+.515*seats/2),h,seats,.515,run);
      }
    }else if(room===2){
      for(const t of [-3.205,.603,3.085])row(s,j<3?t:-t,h,5,.49,run,'booth');
    }else row(s,0,h,12,.574,run);
  }
  if(room===1)row(3.424,0,y,12,.482,.712,'front');
  if(room===2){
    row(3.623,-3.194,y,3,.554,.768,'front');
    row(3.623,1.781,y,7,.545,.768,'front');
  }
  // The drawing on p. 4 of the Blackett teaching study shows nine
  // twelve-place rows and five positions at the back on the north side.
  if(room===3)row(13.312,1.241,top,5,.574,1.038,'back');
  return rows;
}
export function rake(plan){
  const {start,n,run,cross=0,y,top,d}=plan;
  const mid=start+n*.5*run,end=start+n*run+cross,rise=(top-y)/(2*n);
  const treads=[{a:0,b:start,h:y}];
  for(let i=0;i<n*2;i++){
    if(cross&&i===n)treads.push({a:mid,b:mid+cross,h:y+n*rise});
    const a=start+i*run*.5+(i>=n?cross:0);
    treads.push({a,b:a+run*.5,h:y+(i+1)*rise,edge:true});
  }
  treads.push({a:end,b:d,h:top});
  const height=s=>{
    const distance=s-start-Math.max(0,Math.min(cross,s-mid));
    if(cross&&s>=mid&&s<mid+cross)return y+n*rise;
    return y+rise*Math.min(2*n,Math.max(0,Math.floor(2*distance/run+1e-9)+1));
  };
  return {treads,height,end,rise};
}
export const MAIN='Blackett Laboratory';
export const FLOORS={1:B1,2:B2,3:B3};
export const LAB1='Blackett · Level 1',LAB2='Blackett · Level 2',LAB3='Blackett · Level 3';
export const entranceSteps={west:6.696,east:1.484,start:-6.2,end:-8.9,count:9};
export const upperSteps={start:1.484,end:-1.012,landing:-3.329,near:-4.028,far:-9.248,count:8};
export const core={east:-9.38,west:-5.427,front:-19.98,back:-14.246,count:11,go:.294};
export const physicsFrame=openingFrame(-159.05,-140,Math.atan2(-8,-61.9),[
  [-8.066,-9.558,8.066,.541,-.154,7.881],
  [-18.369,-14.183,18.369,-.458,-6.29,.221],
  [-19.291,-13.962,9.543,-.572,.12,7.789],
  [-9.496,-25.72,7.845,-10.035,-3.625,7.789],
  [7.35,-19.198,27.132,-.47,.18,7.789],
  [9.048,-25.11,20.243,-18.994,.18,4.012],
  [-11.183,-25.75,-9.31,-23.18,.18,4.127],
  [-1.384,-50.23,1.766,-23.216,4.124,7.292],
  [-6.853,-50.516,1.845,-47.512,4.124,7.292],
  [-6.874,-64.158,-4.23,-49.89,4.124,7.292],
]);

// Non-overlapping cuts keep the lower stages, teaching floor and the
// exposed pavement independent. Neither a doorway nor the space next to
// the side ramp should open a trench in the street.
export function lowerGround(data){
  const {at}=physicsFrame;
  for(const [a,b,c,d]of [[-18.347,18.347,-14.126,-.502],[-9.47,7.77,-25.688,-14.126],
    [7.77,27.078,-18.19,-14.126],[18.347,27.078,-14.126,-.507],
    [court.left,court.right,court.end,-18.19],
    [-10.676,-9.47,-25.613,-23.258],[-19.236,-18.347,-13.928,-.612]]){
    (data.lightwells??=[]).push([at(a,c),at(b,c),at(b,d),at(a,d)]);
  }
}

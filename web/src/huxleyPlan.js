// Metres in the frame of the entrance at 180 Queen's Gate. Increasing u
// points south, increasing v west. See docs/huxleyLink.md for the registrations.
import {exteriorInView} from './visibility.js';
import {openingFrame,cutRooms} from './openings.js';

export const STREET_DOOR=-3.29, TURN=-29.91, RISE=.39, SOFFIT=3.97;
export const TOP=-27.53, FOOT=-20.76, RUN=.295, SPLIT=2.46, SOUTH=5.89;
export const NORTH=-8.36, DRUMS=[-2.407,-.557], END_RAMP=-3.42, START_RAMP=-8.51;
export const CLORE={u:6.083,front:24.125,west:-7.33,east:-20.154,rows:13,run:.967,drop:.228,back:8.16};
export const UPPER=.224, UPPER_TURN=-31.89;
export const MATHS={west:-20.36,east:-26.746,end:17.648};
export const FAR=-37.623;

// Imperial's Level 2 drawing registered to the street, Clore and the lift
// lobby. Coordinates refer to the 696 × 850 crop documented in docs.
export const labU=y=>(y-516)*.0866,labV=x=>(23.5-x)*.0866;
// At the northwest corner the street elevation is a better datum than
// extending the internal drawing across the thickness of the plinth.
export const cornerLab={north:-42.322,south:-30.33,east:labV(104),west:-.282,
  door:labU(120),passage:labV(115),other:labV(126),cross:labU(265)};

const area=(x0,x1,y0,y1)=>[labU(y0),labU(y1),labV(x1),labV(x0)];

// Occupied area only. The lift towers, stair, stores and offices behind
// the lab walls retain their original building colliders. Split the last
// west bay at the end of the existing reception floor.
export const labOpenings=[
  [cornerLab.north,cornerLab.south,cornerLab.east,cornerLab.west],
  area(104,126,111,317),
  area(463,521,48,103),area(427,521,103,149),
  area(343,521,149,172),area(215,343,130,172),
  area(126,521,172,317),
  [labU(317),NORTH,-12.96,-4.74],[labU(317),labU(449),labV(521),-12.96],
  area(239,334,449,505),area(334,365,449,485),
  area(398,521,449,470),area(429,521,470,510),
  area(364,521,510,582),
];

export const labVoids=(base,top)=>labOpenings.map(([u0,u1,v0,v1])=>
  [u0-.016,v0-.016,u1+.016,v1+.016,base,top]);

// Carve the rake of the Clore through the interpolated LiDAR ground before
// the terrain is drawn. The signed walking height is supplied independently.
export function prepareHuxley(data) {
  const e=data.entrances?.find(d=>d.n==='Huxley Building');
  if(!e || data.cloreCut)return;
  const c=Math.cos(e.a),s=Math.sin(e.a);
  const at=(u,v)=>[e.x+u*c+v*s,e.z-u*s+v*c];
  const {u,front,west,east}=CLORE;
  (data.lightwells??=[]).push([at(u,east-.04),at(front+.03,east-.04),at(front+.03,west+.04),at(u,west+.04)]);
  // The mapped south wall of Blackett runs right across Computing
  // underneath the court. This storey belongs to Huxley. Trim only
  // the occupied spaces, leaving the raised link and upper wall intact.
  const buildings=data.buildings?.filter(b=>data.facades?.[b.fs]?.name==='Blackett Laboratory');
  if(buildings?.length)cutRooms({buildings,colliders:[]},openingFrame(e.x,e.z,e.a,labVoids(.75,3.91)));
  data.cloreCut=true;
}

const inRange=(n,a,b)=>n>=a && n<=b;
const clamp=t=>Math.max(0,Math.min(1,t));

export function threshold(u,v,street,slopeStart) {
  if(v>.55 || u< -10.49 || u>1.79)return null;
  if(u<END_RAMP) {
    if(v>.16 || v< -1.755)return null;
    return slopeStart+(street+RISE-slopeStart)*clamp((u-START_RAMP)/(END_RAMP-START_RAMP));
  }
  if(u>.39 && v<=.156)return street+RISE;
  if(v> .206)return street+.09;
  if(v>-.138)return street+.19;
  if(v>-.482)return street+.29;
  return street+RISE;
}

export function stairHeight(v,lobby,Y) {
  const end=TOP+RUN*9,start=FOOT-RUN*9;
  if(v<=TOP)return Y;
  if(v>=FOOT)return lobby;
  const n=v<end?1+Math.floor((v-TOP)/RUN):v<start?9:10+Math.floor((v-start)/RUN);
  return Y-Math.min(18,n)*(Y-lobby)/18;
}

export function theatreFloor(u,lobby) {
  const {back,drop,run,rows}=CLORE;
  return lobby-.5*drop*Math.min(rows*2,Math.max(0,Math.floor((u-back)/(run*.5))+1));
}

export function ramp(u,Y) {
  return Y+UPPER*clamp((2.46-u)/4.57);
}

// A point in plan can have two occupied floors. Pick the storey by the
// height of the feet as the visitor crosses a doorway. Map clicks default
// to Level 2 in the west, Level 3 on the bridge and in the eastern wing.
export function installFloors(f) {
  const {world,local,lobby,Y,slopeStart}=f;
  world.huxleyLevels={2:lobby,3:Y+UPPER};
  const lower=(u,v)=>{
    if(u<cornerLab.south&&f.inLabs(u,v))return lobby;
    if(v>STREET_DOOR)return threshold(u,v,lobby-RISE,slopeStart);
    if(inRange(u,NORTH,SOUTH) && inRange(v,-12.96,STREET_DOOR))return lobby;
    if(inRange(u,-.74,2.48) && inRange(v,-20.76,-12.91))return lobby;
    if(inRange(u,2.46,SOUTH+.22) && inRange(v,FOOT,-12.91))return lobby;
    if(inRange(u,SOUTH,24.145) && inRange(v,CLORE.east-.04,CLORE.west+.043))return theatreFloor(u,lobby);
    if(inRange(u,5.86,MATHS.end) && inRange(v,MATHS.east,-20.19))return lobby;
    if(f.inLabs(u,v))return lobby;
    return null;
  };
  const upper=(u,v)=>{
    const tier=f.southFloor?.(u,v);
    if(tier!=null)return tier;
    if(inRange(u,2.45,10.986) && inRange(v,-35,TOP))return Y;
    if(inRange(u,-5.146,2.47) && inRange(v,UPPER_TURN,TOP))return ramp(u,Y);
    if(inRange(u,-5.146,2.47) && inRange(v,TOP,-18.305))return Y+UPPER;
    if(inRange(u,-.74,5.213) && inRange(v,-20.282,-8.674))return Y+UPPER;
    if(inRange(u,-3.134,1.759)&&inRange(v,-12.684,-7.717))return Y+UPPER;
    if(inRange(u,2.854,17.64) && inRange(v,-15.94,-11.809))return Y+UPPER;
    if(inRange(u,3.697,17.64) && inRange(v,-27.347,-15.739))return Y+UPPER;
    if(inRange(u,18.131,24.977)&&inRange(v,-27.347,-13.909))return Y+UPPER;
    const east=f.eastFloor?.(u,v);
    if(east!=null)return east;
    if(inRange(u,-4.899,5.775) && inRange(v,-47.598,UPPER_TURN))return ramp(u,Y);
    if(inRange(u,-29.971,-4.561) && inRange(v,-46.517,-35.36))return Y+UPPER;
    return null;
  };
  world.huxleyHeight=(x,z,feet)=>{
    if(x< -186||x> -115||z< -91||z> -14)return null;
    const [u,v]=local(x,z);
    if(inRange(u,SPLIT,SOUTH+.22)&&inRange(v,TOP,FOOT))return stairHeight(v,lobby,Y);
    // The area under the raised bridge remains open to Wells Way.
    if(u>7.52&&v< -28.14&&feet<Y-.71)return null;
    // The north end of the computing lab extends under Blackett's link.
    // Yield to its own floor while walking across the bridge overhead.
    if(feet>lobby+1.95&&f.inLabs(u,v))return upper(u,v);
    if(feet>lobby+1.95||feet==null&&f.inLabs(u,v))return upper(u,v)??lower(u,v);
    return lower(u,v)??upper(u,v);
  };
  const outside=exteriorInView(f.at,[
    [-3.64,STREET_DOOR,1.96,STREET_DOOR,lobby-.22,lobby+3.27,
      (u,v,y)=>u> -13.31&&(y<Y+.21||v< -19.86&&u>2.33)],
    [cornerLab.north,0,cornerLab.south,0,lobby,lobby+2.93,
      (u,v,y)=>u< -26&&v> -11&&y<Y+.21],
    [-5.15,-31.925,-5.15,-18.27,Y,Y+3.22,(u,v,y)=>y>Y-.12||v< -17.9],
    [7.08,-34.95,7.08,-26.7,Y,Y+3.22,(u,v,y)=>y>Y-.12||v< -17.9],
  ]);
  // These volumes are bounded by opaque returns. Stop short of
  // exterior glazing and the doors to the open-sided bridge.
  (world.interiors??=[]).push({
    group:f.group,
    prepare({x,y,z}){
      const [u,v]=local(x,z);
      // Include the reception desk and the west corridor. From these
      // angles the diagonal glass doors reveal the first banks of PCs.
      f.labFit.visible=y>lobby-.54&&y<lobby+3.381&&u> -46&&u<11&&v> -49&&v<1.24;
    },
    inLink({x,y,z}){
      if(y<=Y+UPPER||y>=Y+UPPER+2.89||x< -152||x> -129||z< -82||z> -63)return false;
      const [u,v]=local(x,z);
      return u>=-30.16&&u< -27.016&&v> -45.51&&v< -35.369;
    },
    enclosed({x,y,z},camera) {
      if(x< -186||x> -115||z< -91||z> -14||y>Y+UPPER+5||y<lobby-3.03)return false;
      const [u,v]=local(x,z);
      if(y<lobby+2.852) {
        if(y>=lobby&&f.inLabs(u,v)&&v< -10.31)return true;
        if(y>=lobby&&v<STREET_DOOR-.16&&lower(u,v)===lobby&&u<SOUTH&&!outside(camera,u,v))return true;
        if(inRange(u,7.291,MATHS.end)&&inRange(v,MATHS.east,-20.345))return y>=lobby;
        return inRange(u,7.319,CLORE.front)&&inRange(v,CLORE.east,CLORE.west)&&y>=theatreFloor(u,lobby);
      }
      if(y<Y)return false;
      if(u<5.89&&u> -5.04&&v< -7.93&&v> -31.85&&upper(u,v)!=null&&y<Y+3.09&&!outside(camera,u,v))return true;
      if(v< -45.519 && f.eastFloor(u,v)!=null)return y>=f.eastFloor(u,v);
      if(y<Y+UPPER+2.89&&inRange(u,-23.58,-6.338)&&inRange(v,-37.836,-35.362))return true;
      if(y<Y+UPPER+2.89&&inRange(u,18.35,24.945)&&inRange(v,-27.332,-13.94))return true;
      if(y>=Y+UPPER+4.066 || !inRange(u,6.235,18.114)||!inRange(v,-27.33,-16.395))return false;
      return y>=upper(u,v);
    },
  });
  world.huxleyRoom=(x,z,y)=>{
    const [u,v]=local(x,z);
    if(y<lobby+1.88&&f.inLabs(u,v)){
      if(u<cornerLab.south&&v>cornerLab.east)return 'Huxley · Lab 225';
      if(u<labU(317)&&v>cornerLab.other)return 'Huxley · West corridor';
      if(u>labU(491)&&v<labV(364))return 'Huxley · Lab 210';
      if(v<labV(447)||u<labU(149)&&v<labV(427))return u<labU(289)?'Huxley · Lab 202':'Huxley · Lab 206';
      if(u<labU(317)&&v>labV(u<labU(169)?343:318))return 'Huxley · Room 221';
      if(u>labU(449)&&v<labV(239)&&v>labV(334))
        return 'Huxley · Room '+(v>labV(263)?'219A':v>labV(307)?'219B':'219C');
      return 'Huxley · Computing labs';
    }
    if(u>SOUTH+.04&&v<=CLORE.west&&v>=CLORE.east&&y<lobby+1.88)return 'Clore Lecture Theatre';
    if(u>SOUTH&&v<=MATHS.west&&v>=MATHS.east&&y<lobby+1.88)return 'Maths Common Room';
    if(u>3.92&&u<18.2&&v< -16&&v> -27.35&&y>=Y-.3)return 'Huxley · Room 340';
    if(u>=18.2&&v< -14&&v> -27.35&&y>=Y-.3)return 'Huxley · Room 341';
    if(u< -3.4 && v<FAR)return f.eastRoom?.(u,v)??'Huxley Building';
    if(u<1.5&&u> -5.14&&v>UPPER_TURN&&v< -18.36&&y>=Y-.16)return 'Huxley · Third floor concourse';
    return 'Huxley Building';
  };
}

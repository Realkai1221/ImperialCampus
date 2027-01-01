// Survey frames are those of the glazed bay facing Queen's Lawn and
// the Level 2 Walkway. The diagrams in the public guides have no scale.
// Register individual cores to existing thresholds, not to one another.
import {openingFrame,cutRooms} from './openings.js';
import {libraryWindows} from './lawn.js';

export const LIBRARY='Abdus Salam Library',SHERFIELD='Sherfield Building';
export const libFrame=openingFrame(-64.65,1.8,1.694,[]);
export const sherFrame=openingFrame(43.5,-57.7,Math.atan2(-18.95,-165.55),[]);
export const entry=-.576,raised=.384,lawn=-.676;
export const libraryLevels=[-3.63,raised,3.85,7.485,11.37,15.255,19.14];
export const sherfieldLevels=[-4.33,lawn,3.85,7.485,11.37,15.255];
export const libraryHeights=[2.67,2.84,3.16,3.28,3.26,3.41,3.104];
export const sherfieldHeights=[3.12,3.68,2.95,3.2,3.26,3.36];
export const cores=[123.01,49.65];
// Level 3 from east to west. 322 sits between the east lift and 322W1.
// The transverse route beside 322W1 leads to 309 on the window side.
// Share the inferred bay limits between the mesh, plan, lights and portals.
export const lectureRooms=[
  {n:322,l:56.14,r:71.32},
  {n:323,l:77.97,r:93.15},
  {n:324,l:93.15,r:108.33},
];
export const breakoutRooms=[
  {n:'322W1',l:lectureRooms[0].r,r:75.87},
  {n:'324W1',l:110.65,r:116.684},
];
// The two basement wings stop short of one another. A shallow glazed
// platform serves the intermediate landing at the west end only.
export const westHalf=-2.206;
export const westPlatform=[129.18,131.39,-15.82,-11.386];
export const foyerStair=[112.06,117.193,-13.79,-7.821];
export const rearStair=[158.92,164.15,-5.592,-2.32];
// The hall pair straddles two levels. The diagrams give us the taper
// and number of seating banks. Neither survey gives a measured section.
export const centreLine=-12.35,apron=sherfieldLevels[4]+6*.168;
export const teachingBlock={
  angle:-.109,centre:[10.66,-37.313],left:-4.745,right:4.74,
  along:[-9.528,-5.34,1.687,9.534],codes:['312','S303B','S303A'],
  point(x,z){
    const c=Math.cos(this.angle),s=Math.sin(this.angle);
    return [this.centre[0]+c*x+s*z,this.centre[1]+c*z-s*x];
  },
};
export const theatres=[
  {name:'Read',front:131.51,back:143.19,dir:1,rows:[12,12,14,14,14,14,16,16,16]},
  {name:'Pippard',front:156.93,back:145.89,dir:-1,rows:[10,12,12,12,14,14,14,14,16]},
];
export function theatreVoids(){
  const out=[rearStair];
  // Slice the edges finely enough for all joins to fall inside the
  // acoustic linings. Leave the landing between the two rear doors intact.
  for(const {front,back} of theatres){
    const n=24,run=(back-front)/n;
    for(let j=0;j<n;j++){
      const x=front+run*j,next=front+run*(j+1),w=4.08+1.84*(j+.5)/n;
      out.push([Math.min(x,next),Math.max(x,next),centreLine-w,centreLine+w]);
    }
  }
  return out;
}
export const bridge=[-18.4,-11.45,-38.3,-31.6];
export const mainStair=[-18.6,-11.8,-22.8,-17.45];
export const backStair=[-31.4,-24.9,-44.9,-41.4];
// The co-working space has its own approach off Wells Way.
export const labStair=[4.5,7.05,-49.74,-41.24];
export const mezzanine=[-4.1,20.81,-36.91,-24.263];
export const atrium=[-2.514,17.76,-35.282,-31.601];
export const gallery=[130.18,149.5,-25.559,-22.45];
export const sherStair=u=>[u+1.77,u+6.17,-15.82,-9.36];
export const connections=[
  {level:3,u:128,v:-13.596,title:'S303A'},
  {level:5,u:131.35,v:-16.945,title:'Blyth Centre'},
];
const make=(frame,cuts)=>openingFrame(frame.x,frame.z,frame.a,cuts);
function ground(data,frame,rects){
  for(const [a,b,c,d] of rects)(data.lightwells??=[]).push([
    frame.at(a,c),frame.at(b,c),frame.at(b,d),frame.at(a,d)
  ]);
}

export function prepareStudy(data){
  if(data.libraryRooms||!data.buildings||!data.colliders)return;
  const named=name=>data.buildings.filter(b=>data.facades?.[b.fs]?.name===name);
  const library=named(LIBRARY);
  if(!library.length||!named(SHERFIELD).length)return;
  data.libraryRooms=true;
  libraryWindows(data);
  // All four outlines, including the plant on the roof, reach the
  // ground in the export. Preserve the vertical skins and window returns.
  const cuts=make(libFrame,[
    [-38.6,-52.25,-4.41,-4.73,-4.01,19.16],
    [-4.41,-48.46,21.67,-11.01,-4.01,19.16],
    [-4.41,-11.01,15.68,-4.79,-.87,2.66],
  ]).cuts;
  for(const c of data.colliders){
    if(library.some(({r})=>r[0][0]===c.p[0]&&r[0][1]===c.p[1]))(c.openings??=[]).push(...cuts);
  }
  ground(data,libFrame,[[-38.5,-4.5,-52.08,-4.78],[-4.5,21.53,-48.33,-11.15],
    [-4.5,15.62,-11.15,-4.85]]);

  // Retain the deck beneath both original lift lobbies, the doors and
  // the backs of the two dining rooms. Only the stair wells cut the
  // entire vertical stack, including the old solid slab below Level 2.
  const openings=[
    [23.41,-21.5,164.63,-4.97,-.93,2.72],
    [118.391,-5.47,121.462,3.266,-1.236,2.153],
    [23.41,-22.58,164.63,-1.94,7.235,19.06],
    [23.41,-22.58,164.63,-17.66,3.72,6.94],
    [26.191,-24.71,116.417,-22.35,4.883,6.927],
    ...[[47.64,48.355],[60.839,61.712],[93.728,94.531],[121.213,121.757]].map(([a,b])=>
      [a,-10.479,b,-8.578,3.753,6.055]),
    [47.97,-18,61.18,-13.05,3.72,6.94],
    [61.18,-18,94.24,-15.32,3.72,6.94],
    [94.24,-18,121.39,-6.98,3.72,6.94],
    [121.39,-18,124.49,-13.02,3.72,6.94],
    [124.4,-18,164.63,-6.98,3.72,6.94],
    [50.98,-14.6,61.18,-6.98,3.72,6.94],
    [131.25,-22.64,164.6,-6.98,6.87,7.34],
    [132.3,-7.3,164.559,-2.94,3.72,7.34],
  ];
  for(const u of cores){
    const [a,b,c,d]=sherStair(u);
    openings.push([a-.06,c-.06,b+.06,d+.06,-1.61,19.06]);
  }
  for(const [a,b,c,d] of [foyerStair,westPlatform])
    openings.push([a-.04,c-.534,b+.044,d+.04,-1.69,7.07]);
  // Broad rectangles overlap Huxley's bounding box, whose concave
  // footprint has already been replaced by the Clore and link walls.
  const sherfield=named(SHERFIELD);
  const matching=({p})=>sherfield.some(({r})=>p[0]===r[0][0]&&p[1]===r[0][1]);
  const adjacent={buildings:[...sherfield,...library],colliders:data.colliders.filter(c=>
    matching(c)||library.some(({r})=>r[0][0]===c.p[0]&&r[0][1]===c.p[1]))};
  const [a,b,c,d]=labStair;
  cutRooms(adjacent,make(libFrame,[[a,c-.15,b,d,-3.89,2.34]]));
  const [m0,m1,m2,m3]=mezzanine;
  cutRooms(adjacent,make(libFrame,[[m0-.039,m2-.053,m1+.054,m3+.077,18.49,22.53]]));
  ground(data,libFrame,[[a,b,c,d]]);
  cutRooms(adjacent,make(sherFrame,openings),c=>!matching(c));
  ground(data,sherFrame,[[23.57,164.49,-21.41,-5.12]]);
  // Keep the two short links independent of each building's angle.
  for(const {u,level} of connections){
    const y=sherfieldLevels[level];
    const room=level===3?[u-1.25,-27,u+1.25,-22.35,y-.18,y+2.8]:
      [gallery[0]-.082,-25.988,gallery[1]+.037,-22.35,y-.18,y+3.53];
    cutRooms(adjacent,make(sherFrame,[room]));
  }
}

// Cut a rectangular stair or atrium from a slab. Texture space stays
// continuous because finishes are sampled in room metres.
export function except(rects,...gaps) {
  for(const [l,r,b,t] of gaps){
    rects=rects.flatMap(([a,c,d,e])=>{
      if(c<=l||a>=r||d>=t||e<=b)return [[a,c,d,e]];
      const out=[],x=Math.max(a,l),z=Math.min(c,r);
      if(a<l)out.push([a,l,d,e]);
      if(c>r)out.push([r,c,d,e]);
      if(d<b)out.push([x,z,d,b]);
      if(e>t)out.push([x,z,t,e]);
      return out;
    });
  }
  return rects;
}

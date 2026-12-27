// The survey frame used by the rounded library bay. S runs south past
// both entrances, V runs out from the screens to Queen's Lawn, in metres.
import { SURF, rgb } from './geom.js';

const a=1.694, c=Math.sin(a), s=-Math.cos(a);
const at=(u,v)=>[-64.65+s*u+c*v,1.8+c*u-s*v];
const road=(u,v)=>[u*Math.cos(.117)+v*Math.sin(.117),42.75-u*Math.sin(.117)+v*Math.cos(.117)];

// Return from the stone seat to the end wall of the planted strip.
// The lower two treads continue round the corner of the upper landing.
export const librarySteps={
  at:(u,v)=>at(8.44-u,3.29+v),
  angle:-a, length:13.56, landing:.83,
};

// The metal feet stand on sloping pavement. Reuse the soft shadows from
// the stepped terraces, conforming each patch to the underlying triangles.
export function shadeLibrarySeats(contact) {
  for(const u of [-4.368,4.368])contact(at,u,2.78,Math.PI-a,.87,.89,true);
  for(const u of [-2.985,-.995,.995,2.985]) {
    contact(at,u,2.78,Math.PI-a,2.04,.93,true);
    for(const d of [-.845,.845])contact(at,u+d,2.78,Math.PI-a,.31,.79,true);
  }
}

// Keep the granite, channel liners and ironwork in the same draped batch
// as the terrace. Different survey frames meet at the dropped kerb.
export function paveLibrary(world, p) {
  const fine=world.quality!=='low', plain=SURF.plain, stone=SURF.granite;
  const lip=4.21, first=8.44, last=36.20;
  const edge=u=>.518-(u-first)*.315/(last-first);
  const pale='#c4c0b6', flag='#b0aca4', border='#968e85';
  // A 540 mm square module out from each door. The joints remain aligned
  // when a strip changes width and when a cover cuts through the flags.
  function strip(u,v,x,z,w,t,col,type=stone) {
    const k=.72/.54, origin=u>=lip ? -lip : lip;
    p.surface=type;
    p.quad(at(u,v),at(x,w),at(x,t),at(u,z),.091,rgb(col),
      [u+origin,v,x+origin,w,x+origin,t,u+origin,z].map(n=>n*k));
  }
  const slab=(u,v,x,t,col,type)=>strip(u,v,x,t,v,t,col,type);
  // Open aprons, including a narrow, accessible bypass around the glazed
  // screen. Roof and planter edges darken the stone immediately under them.
  const start=p.p.length;
  slab(-10.48,-4.81,-5.12,4.99,flag);
  slab(-5.12,-4.81,-lip,3.31,flag);
  slab(-lip,-.09,lip,3.31,flag);
  slab(lip,-4.63,first,3.31,flag);
  strip(first,-4.63,last,edge(first)+.02,-4.63,edge(last)+.02,flag);
  for(let i=start;i<p.p.length;i+=3) {
    const dx=p.p[i]+64.65, dz=p.p[i+2]-1.8;
    const u=dx*s+dz*c, v=dx*c-dz*s;
    const wall=Math.abs(u)<lip ? Math.max(0,v) : Math.min(v+4.34,Math.max(0,v,Math.abs(u)-lip));
    const planter=u<first ? 3.29-v : Math.min(v+3.79,edge(u)-v);
    const k=1-.32*Math.exp(-Math.max(0,wall)*1.4)-.21*Math.exp(-Math.max(0,planter)*2.5);
    for(let j=0;j<3;j++)p.c[i+j]*=k;
  }
  // The concrete landing meets the narrower southern wing over a grey
  // edging course. Main joints run across the direction of travel.
  for(const v of [-3.71,-.57])slab(first,v,last,v+.162,border);
  for(const u of [-9.61,-6.91,-3.67,.11,3.89,6.91,10.69,14.47,18.25,22.03,25.81,29.59,33.37]) {
    const v=Math.abs(u)<lip ? .025 : u<first ? -4.46 : -3.77;
    const t=u<first ? 3.27 : edge(u)-.06;
    slab(u-.024,v,u+.024,t,'#8d8881',plain);
    if(fine)slab(u-.008,v,u+.007,t,'#575653',plain);
  }
  // The cast slot lies about 40 cm in from the long planter. It follows
  // the mapped wall's taper, with paired lips and short lifting grilles.
  function drain(u,x,offset) {
    const band=(a,b,col)=>strip(u,offset(u)+a,x,offset(u)+b,offset(x)+a,offset(x)+b,col,plain);
    band(-.073,.073,'#86837d');
    band(-.046,.046,'#b3b2af');
    band(-.026,.026,'#3e4040');
    for(let i=u+.83;i<x-.34;i+=4.32) {
      const v=offset(i);
      slab(i-.221,v-.139,i+.221,v+.139,'#898a86',plain);
      slab(i-.197,v-.117,i+.197,v+.117,'#383c3f',plain);
      const bars=fine?10:5;
      for(let j=0;j<bars;j++){
        const a=i-.19+.38*(j+.5)/bars;
        slab(a-.086/bars,v-.116,a+.086/bars,v+.116,'#828481',plain);
      }
    }
  }
  drain(-10.43,-lip,()=>-4.038);
  drain(-7.9,first,()=>1.938);
  drain(first,last,u=>edge(u)-.40);
  for(const [u,v] of [[-8.53,-.94],[-.56,1.09],[7.45,.85],[15.01,-1.11],[27.97,-1.11],[34.45,-2.73]]) {
    slab(u-.315,v-.315,u+.315,v+.315,'#5e5c59',plain);
    slab(u-.283,v-.283,u+.283,v+.283,'#bab4aa',plain);
    slab(u-.264,v-.264,u+.264,v+.264,'#97938a');
    for(const d of [-.209,.209])slab(u+d-.019,v-.06,u+d+.019,v+.06,'#4b4843',plain);
  }

  // Dark transverse strips for the automatic doors. The shallow aluminium
  // sills belong to the library mesh. The paving and metal inlay stop there.
  for(const side of [-1,1]) {
    const band=(a,b,v,t,col,type)=>slab(side*(lip+a),v,side*(lip+b),t,col,type);
    band(0,.52,-4.48,-.03,border);
    band(.52,.57,-4.48,-.03,'#655f59',plain);
    band(.57,.626,-4.48,-.03,pale,plain);
    band(.05,.525,-3.64,-1.48,'#b6b5ac',plain);
    band(.071,.498,-3.618,-1.502,'#454649',plain);
    const count=fine?15:8;
    for(let i=0;i<count;i++){
      const d=.078+.412*(i+.5)/count;
      band(d,d+.146/count,-3.613,-1.507,'#818282',plain);
    }
    for(const v of [-3.09,-2.56,-2.03])band(.07,.498,v-.008,v+.008,'#a7a7a5',plain);
  }

  // Close the last four metres to the north kerb of Imperial College
  // Road. The crossing itself, from V=-8 onwards, belongs to imperialRoad.js.
  function apron(u,v,w,t,col,type=stone) {
    p.surface=type;
    p.quad(road(u,v),road(w,v),road(w,t),road(u,t),.091,rgb(col),[u,v,w,v,w,t,u,t]);
  }
  apron(-64.30,-12.1,-55,-8,flag);
  apron(-64.30,-8.5,-55,-8.18,border);
  apron(-64.30,-8.18,-55,-8.03,pale);
  apron(-59.2,-12.09,-55,-11.87,pale);
  // Crossing axis U=-61.2. The two edge courses also line up with
  // the existing break in the kerb and the first painted bar.
  for(const u of [-62.79,-59.65])apron(u,-12.02,u+.04,-8.16,'#6b6967',plain);
}

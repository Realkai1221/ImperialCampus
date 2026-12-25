// A continuous walk in metres east and south of Queen's Tower. The second
// pair is a sightline, followed by elevation (radians) and an optional chapter.
// Only the view eases round corners. Feet follow the tested line on the floor.
export const walkRoute = [
  [179.77,-80.64,166,-79,.23,'entrance-walk'],
  [175.77,-80.16,166,-79,.09],
  [169.81,-79.44,155,-78,.03],
  [163.85,-78.73,155.76,-77.33,.03,'reception'],
  [161.87,-78.50,153,-80,.03],
  [158.05,-85.19,145.07,-84.25,.04],
  [145.07,-84.25,132,-85,.02],
  [139.34,-85.80,129,-84.6,.04],
  [133.38,-85.09,125.88,-84.19,.10],
  [128.32,-84.48,114,-84.7,.05],
  [125.88,-84.19,90,-85,.09,'dalby-bridge'],
  [115.30,-85.12,75,-82,.15],
  [109,-81.1,85,-63,.19],
  [105.28,-75.79,65,-42.56,.08,'faculty-ramp'],
  [103.36,-74.13,54,-33,.01],
  [85,-59,56,-34,-.045],
  [65,-42.5,51,-30,-.02],
  [51.9,-31.75,49,-28,.01],
  [51.55,-29,35,-28.5,.08,'covered-way'],
  [43,-29,23,-26,.04],
  [34,-28.55,0,-23,.04],
  [26.6,-26.6,0,-23,.06],
  [20.7,-26.1,0,-23,.09],
  [12,-24.85,-32,-17,.12,'plaza-east'],
  [-2.5,-23.4,-10,-10,.13,'dangoor-plaza'],
  [-22,-20,-42,-13,.1],
  [-43,-17,-60,-11,.1,'sherfield'],
  [-56,-15,-63,-9,.01],
  [-64,-11.42,-46,1.9,-.03],
  [-54,-4.02,-20,21,.07,'queens-lawn'],
  [-44,3.39,0,0,.625],
  [-34,10.8,0,0,.195],
];

const sections={
  'entrance-walk':['Main Entrance','Go up the granite steps on Exhibition Road and through the sliding doors.'],
  reception:['Reception','Pass the desk on the right and follow the corridor up to the glass doors.'],
  'dalby-bridge':['Dalby Court','Cross the bridge, then turn left at the brick corner towards the blue Faculty Building.'],
  'faculty-ramp':['Faculty Building','Descend the timber ramp. At the bottom, turn right towards the covered passage.'],
  'covered-way':['Skempton passage','Continue past the cycle stands towards the daylight and the tower.'],
  'plaza-east':['Dangoor Plaza','Keep Sherfield’s long glass façade on your right and Queen’s Tower on your left.'],
  'dangoor-plaza':['Queen’s Tower','Pass the two stone lions and follow the terrace towards the library.'],
  sherfield:['Sherfield Building','At the end of the row of seats, turn left onto the diagonal granite path.'],
  'queens-lawn':['Queen’s Lawn','Look back across the lawn towards the tower, Sherfield and the route from Dalby Court.'],
};

let length=0, section;
const route=walkRoute.map(([x,z,tx,tz,pitch,id],i)=>{
  if(i) length+=Math.hypot(x-walkRoute[i-1][0],z-walkRoute[i-1][1]);
  if(id) section=id;
  return {x,z,yaw:Math.atan2(x-tx,z-tz),pitch:-pitch,d:length,section};
});
export const walkLength=length;
const mix=(a,b,t)=>a+(b-a)*t;
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
function sample(distance){
  let i=1;
  while(i<route.length-1 && route[i].d<=distance) i++;
  const a=route[i-1], b=route[i];
  const t=Math.max(0,Math.min(1,(distance-a.d)/(b.d-a.d))), ease=t*t*(3-2*t);
  return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),yaw:angle(a.yaw,b.yaw,ease),
    pitch:mix(a.pitch,b.pitch,ease),section:a.section};
}

// Ground detection depends on the previous height under bridges. Sample
// forwards once so that seeking backwards never lands on a roof or road.
export class EntranceWalk {
  constructor(world) {
    this.world=world;
    this.distance=0;
    this.floors=[];
    let y=world.surfaceAt(route[0].x,route[0].z);
    for(let i=0;i<=Math.ceil(length*10);i++) {
      const p=sample(i/10);
      y=world.groundAt(p.x,p.z,y);
      this.floors.push(y);
    }
  }
  get done(){ return this.distance>=length-.001; }
  seek(distance){
    this.distance=Math.max(0,Math.min(length,distance));
    const p=sample(this.distance);
    const i=Math.round(this.distance*10);
    p.y=this.world.groundAt(p.x,p.z,this.floors[i]);
    // Dampen the eye's vertical motion on steps without changing foot contact.
    let height=0;
    for(let j=-4;j<=4;j++) height+=(this.floors[i+j]??p.y)*(5-Math.abs(j));
    p.eye=height/25+1.72;
    [p.name,p.note]=sections[p.section];
    return p;
  }
  advance(dt) {
    const x=sample(this.distance).x;
    const speed=x>126 || (x<53 && x>50) || x< -55 ? 1.95 : 2.9;
    return this.seek(this.distance+speed*dt);
  }
}

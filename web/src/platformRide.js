// The gate sequence is common to the two open platform lifts. Each site
// supplies its own stops, travel, orientation, gate geometry and approach.
import * as THREE from 'three';

export function platformRide({at,local,shaft,car,Y,rise,platform,move,endAt,upperStop,lowerStop,label,street,
  position=()=>(platform.position.y-Y)/rise}) {
  let trip=null;
  function pose(player,u,v,h) {
    const [px,pz]=at(u,v);
    player.place(px,pz,Y+h*rise);
    player.onGround=true;
    if(trip)trip.last.copy(player.pos);
  }
  const ease=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
  return {
    get inside(){return !!trip&&trip.t>1.15&&trip.t<7.18;},
    prompt(pos) {
      if(trip)return label+' platform lift';
      const end=endAt(pos);
      return end==='lower'?'<kbd>E</kbd> Lift to '+label:end==='upper'?'<kbd>E</kbd> Lift to '+street:'';
    },
    start(player,instant) {
      if(trip)return true;
      const end=endAt(player.pos);
      if(!end)return false;
      player.setRiding(false);
      const up=end==='lower';
      if(instant) {
        move(up?1:0,0,0);
        pose(player,shaft,up?upperStop:lowerStop,up?1:0);
      } else {
        const [u,v]=local(player.pos.x,player.pos.z);
        trip={up,u,v,t:0,last:player.pos.clone(),from:position()};
      }
      return true;
    },
    update(player,dt) {
      if(!trip)return false;
      // A map jump, respawn or guide handover supersedes this lift ride.
      if(player.pos.distanceToSquared(trip.last)>.0025) {
        move(trip.up?1:0,0,0);trip=null;return false;
      }
      const {up,u,v,from}=trip,t=trip.t+=dt;
      const call=ease(t,0,1.16), enter=ease(t,1.48,2.63), lift=ease(t,2.98,5.74), exit=ease(t,6.12,7.19);
      const open=ease(t,1.09,1.475)-ease(t,2.61,2.973), leave=ease(t,5.74,6.11)-ease(t,7.19,7.58);
      move(from+(up?-from:1-from)*call+(up?lift:-lift),up?open:leave,up?leave:open);
      pose(player,u+(shaft-u)*enter,v+(car-v)*enter+((up?upperStop:lowerStop)-car)*exit,up?lift:1-lift);
      if(t>=7.58)trip=null;
      return true;
    },
  };
}

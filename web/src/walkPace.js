// Cap walking speed on short turns so that the eased view rotates at
// most 1.05 radians per second. Straight runs keep the surveyed pace.
export function turns(path){
  // Carry the chapter through the short final look around. Its floor
  // is essential when starting in reverse directly below another room.
  path.at(-1)[5]??=path.findLast(r=>r[5])?.[5];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    const theta=([x,z,u,v])=>Math.atan2(x-u,z-v);
    const t=theta(b)-theta(a),turn=Math.abs(Math.atan2(Math.sin(t),Math.cos(t)));
    if(turn<.01)continue;
    const cap=.7*Math.hypot(a[0]-b[0],a[1]-b[1])/turn;
    a[6]=Math.min(a[6],cap);
    b[6]=Math.min(b[6],cap);
  }
  return path;
}

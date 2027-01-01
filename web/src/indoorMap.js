// Plans are drawn in local metres. Each room and each text label picks
// a known landing on the selected floor, even over a lower room.
import {places} from './guide.js';
import {pointInRing} from './geom.js';
export const TEAL='#0a696a',INK='#133451',PAPER='#f1f4f3',LINE='#6b879a';

export function labelWriter(g,size,labels){
  return (id,v,x,z,scale=1,col=INK,bold=600)=>{
    g.textAlign='center';g.textBaseline='middle';
    g.font=bold+' '+(scale*size)+'px -apple-system,BlinkMacSystemFont,Arial,sans-serif';
    g.lineWidth=size*.155;g.strokeStyle=PAPER;g.strokeText(v,x,z);
    g.fillStyle=col;g.fillText(v,x,z);
    const r=g.measureText(v).width*.5+size*.18;
    labels.push([x-r,z-size*.55,x+r,z+size*.55,id]);
  };
}

export function roomPicker(options){
  return (l,x,z)=>{
    let closest,best=1.155;
    for(const [a,b,e,f,id,ring] of options[l]){
      // Huxley uses the sixth field for its printed room number.
      // Only plans with a polygon override the rectangular footprint.
      if(Array.isArray(ring)&&!pointInRing(x,z,ring))continue;
      const d=Math.hypot(Math.max(a-x,0,x-e),Math.max(b-z,0,z-f));
      if(d<best) {best=d;closest=id;}
      if(!d)break;
    }
    return places.find(p=>p.id===closest);
  };
}

// The title and scale are drawn in screen pixels so that the plan remains
// usable on a narrow phone. Return the inverse transform for taps.
export function openPlan(canvas,plan,level,player){
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(plan.portrait && innerHeight>innerWidth+70)plan=plan.portrait;
  const {x,y,w,h}=plan.levels[level];
  const short=innerHeight<450,margin=short?8:16,head=short?48:58,foot=short?9:27;
  const k=Math.min((innerWidth-32-margin*2)/w,Math.max(85,innerHeight-(short?86:105)-head-foot)/h,692/h);
  // A landscape phone has plenty of room for the header even when the
  // floor has to shrink to fit above the controls. Keep the plan centred.
  const W=Math.max(264,Math.round(k*w+margin*2)),H=Math.round(k*h+head+foot),left=(W-k*w)/2;
  canvas.style.width=W+'px';canvas.style.height=H+'px';
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
  const g=canvas.getContext('2d');
  g.scale(dpr,dpr);
  g.fillStyle=PAPER;g.fillRect(0,0,W,H);
  g.fillStyle=INK;g.fillRect(0,0,W,head-6);
  g.fillStyle='#fff';g.textBaseline='middle';
  g.font='600 17px -apple-system,sans-serif';g.fillText(plan.title,17,25);
  g.fillStyle='#bbe4e1';g.font='500 14px -apple-system,sans-serif';
  g.fillText(plan.levels[level].title||'Level '+level,101,26,W-158);
  g.save();
  g.translate(W-32,25);g.rotate(plan.angle);
  g.fillStyle='#ffffff';
  g.beginPath();g.moveTo(0,-11);g.lineTo(5,4);g.lineTo(0,1);g.lineTo(-5,4);g.closePath();g.fill();
  g.textAlign='center';g.font='600 9px -apple-system,sans-serif';g.fillText('N',0,11);
  g.restore();
  g.save();
  g.translate(left-x*k,head-y*k);
  g.scale(k,k);
  const labels=plan.paint(g,level,Math.min(4.8,Math.max(1.42,(k<5?13:14.5)/k)),false);
  g.restore();
  const current=plan.floor(player.pos);
  if(plan.legend&&k>=(level===2?5.1:4.5)){
    const key=[['#96c7de',level===2?'Lab or room':'Teaching room'],[TEAL,'Door or lift'],['#e2b15a','Stairs']];
    g.textAlign='left';
    g.font='600 11px -apple-system,sans-serif';
    for(let j=0;j<key.length;j++){
      const [colour,label]=key[j],z=(level===2?H-foot-67:head+31)+21*j;
      const marker=level===2?W-97:23;
      g.fillStyle=colour;g.fillRect(marker,z-4.5,9,9);
      g.fillStyle='#465b6d';g.fillText(label,marker+17,z);
    }
  }
  if(current===level) {
    const [px,pz]=plan.loc(player.pos);
    g.save();
    g.translate(left+(px-x)*k,head+(pz-y)*k);
    g.rotate(plan.angle+Math.PI-player.yaw);
    g.beginPath();g.moveTo(0,-10);g.lineTo(7,8);g.lineTo(0,5);g.lineTo(-7,8);g.closePath();
    g.fillStyle='#1154c4';g.strokeStyle='white';g.lineWidth=2;g.stroke();g.fill();g.restore();
  }
  g.fillStyle=INK;g.textAlign='center';
  g.font='500 12px -apple-system,sans-serif';
  const action=player.preview?'preview':'visit';
  const location=current===level||!Object.hasOwn(plan.levels,current)?'':
    (player.preview?'Guide on Level ':'You’re on Level ')+current+' · ';
  if(foot>20)g.fillText(location+'Tap a room to '+action,W/2,H-16,W-16);
  canvas.setAttribute('aria-label',plan.building+', Level '+level+'. Choose a room or doorway to '+action+'.');
  return (tx,tz)=>{
    if(tz*H<head-6||tz*H>H-foot)return;
    const a=x+(tx*W-left)/k,b=y+(tz*H-head)/k;
    for(const [x0,z0,x1,z1,id]of labels){
      if(a>=x0&&a<=x1&&b>=z0&&b<=z1)return places.find(p=>p.id===id);
    }
    return plan.destination(level,a,b);
  };
}

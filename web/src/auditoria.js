const steel='#535a5b',dark='#24272d';
export const half=Math.PI/2;
export function upholstered(f,u,v,y,a,width,col,tablet=false){
  const p=f.span(u,v,a),w=width-.057;
  // The second, narrower back pad rounds the crown, leaving a shadow
  // gap at the upholstery seam and a timber cap on the arm rest.
  p(col,0,y+.473,-.032,w,.12,.423,'cloth');
  p(col,0,y+.727,.199,w+.009,.541,.124,'cloth');
  p(col,0,y+1.005,.207,w-.029,.061,.12,'cloth');
  p('#35393b',0,y+.238,.076,.102,.407,.157,'steel');
  p(dark,width/2,y+.586,.051,.044,.146,.332);
  if(!f.low){
    p('#27303b',0,y+.665,.263,w-.03,.335,.013);
    p('#987051',width/2,y+.674,-.018,.056,.038,.385,'timber');
    p(dark,0,y+.048,.064,.242,.057,.342,'steel');
  }
  if(tablet)p('#b49677',.026,y+.727,.343,w-.02,.036,.157,'timber');
}
export function clockFace(f,u,v,y,a,r=.273){
  const normal={rx:half,rz:-a};
  const x=Math.sin(a),z=Math.cos(a);
  const point=(angle,rad,d)=>[u+rad*Math.sin(angle)*z+d*x,y+rad*Math.cos(angle),v-rad*Math.sin(angle)*x+d*z];
  f.round(dark,u,y,v,r,.101,'steel',normal);
  f.round('#fffdfb',u+x*.057,y,v+z*.057,r*.91,.021,'whiteboard',normal);
  for(let j=0;j<12;j++){
    const theta=j*Math.PI/6;
    f.beam(dark,point(theta,.714*r,.073),point(theta,.846*r,.073),j%3?.005:.009);
  }
  for(const [theta,len] of [[-.946,.54],[.804,.731]])
    f.beam(dark,point(theta,-.13*r,.08),point(theta,len*r,.08),.011);
}
export function stepStrip(f,x,v,w,z,base,rise,n,title,material='carpet',col='#4c535a'){
  // x is the foot, w is signed in the direction of ascent. The thin
  // edge highlight sits inside the tread to avoid flashing on descent.
  const go=w/n,step=rise/n;
  for(let j=0;j<n;j++){
    const u=x+(j+.5)*go,y=base+(j+1)*step;
    f.box(col,u,y-step*.5-.034,v,Math.abs(go),step+.068,z,material);
    f.box('#c9ccca',u-.5*go+Math.sign(w)*.026,y+.004,v,.051,.008,z,'steel');
    f.block(u,v,Math.abs(go),z,y-.235,y-.19);
  }
  f.surface(Math.min(x,x+w),Math.max(x,x+w),v-z/2,v+z/2,
    u=>base+step*Math.min(n,1+Math.max(0,Math.floor((u-x)/go+1e-6))),title);
}
export function truss(f,u,v,y,w){
  const {beam,box,round,low}=f;
  const c='#374044';
  for(const side of [-1,1]){
    for(const d of [-1,1])beam(c,[u+side*.157,y+.146*d,v-w/2],[u+side*.157,y+.146*d,v+w/2],.028);
    if(low)continue;
    const n=Math.round(w/.388);
    for(let i=0;i<n;i++){
      const t=i%2?.14:-.14;
      beam(steel,[u+side*.156,y+t,v+w*(i/n-.5)],[u+side*.156,y-t,v+w*((i+1)/n-.5)],.014);
    }
  }
  for(let j=0;j<9;j++){
    const z=v+(j-4)*w*.11;
    box(dark,u,y-.146,z,.382,.074,.075,'steel');
    box('#24282f',u,y-.267,z,.161,.224,.195,'steel');
    const theta=.432-.026*Math.abs(j-4),angle={rz:theta};
    round('#2b3338',u,y-.492,z,.143,.449,'steel',angle);
    round('#fff5dd',u+.236*Math.sin(theta),y-.492-.233*Math.cos(theta),z,.104,.017,'lamp',angle);
  }
}

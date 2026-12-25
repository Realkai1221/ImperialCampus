// Three street elevations facing the west half of Prince Consort Road.
// Long axis U is always to the right as you look towards the building.
// V projects out towards the street. Y is the height above local pavement.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts } from './geom.js';
import { roomPane, sashGlass } from './glazing.js';
import { masonryMaterial } from './queenstower.js';

const bone='#ded4c1', cream='#eee6d6', buff='#ccba9b', ash='#a79782';
const slate='#55535a', brass='#987446', oak='#624334', iron='#28282b';
const sphere=new THREE.IcosahedronGeometry(1,1);
const flower=new THREE.TorusGeometry(1,.14,4,12);
const half=new THREE.TorusGeometry(1,.077,5,16,Math.PI);
const sides=[-1,1];

export function prepareConsortFrontages(data) {
  // Retain the scanned mass behind each façade and remove automatic windows
  // from the blocks cut to the broad south gable and the white boundary wall.
  for(const b of data.buildings) {
    const [x,z]=b.r[0];
    if((x===-139.5 && z===-195.9) || (x===-145.7 && z===-167.2) || (x===-132.8 && z===-202.9)){
      b.c='#cdbfa6'; b.w=0;
    }
    if(x===-166.7 && z===-171.5 || x===-195.6 && z===-166.4) {
      b.c='#e7e0d1'; b.w=0;
    }
    // Keep the plant on the roof. Its stepped front used to look like a
    // sixth row of office windows on the top of the teaching block.
    if(data.facades?.[b.fs]?.name==='Roderic Hill Building' && b.m>24) {
      b.w=0; b.c='#918c83'; delete b.fs;
    }
  }
  const entry=data.entrances.find(e=>e.n==='Roderic Hill Building');
  if(entry)Object.assign(entry,{x:-84.49,z:-148.72,a:.104-Math.PI});
  const race=data.dash.find(e=>e.n==='Roderic Hill Building');
  if(race)Object.assign(race,{x:-84.15,z:-153.37});
}

function frame(ctx,cx,cz,a,y0) {
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c];
  const add=(batch,geo,col,u,y,v,sx=1,sy=1,sz=1,rz=0)=>{
    const [x,z]=at(u,v);
    if(batch) {
      batch.push(part(geo,col,{x,y:y0+y,z,sx,sy,sz,ry:a,rz}));
    } else {
      const obj=ctx.transform;
      obj.position.set(x,y0+y,z);
      obj.scale.set(sx,sy,sz);
      obj.rotation.set(0,a,rz);
      obj.updateMatrix();
      ctx.instances.push([obj.matrix.clone(),col]);
    }
  };
  const box=(...args)=>add(null,BOX,...args);
  const wall=(...args)=>add(ctx.stone,BOX,...args);
  const pane=(...args)=>add(ctx.glass,BOX,...args);
  const ornament=(...args)=>add(ctx.ornament,...args);
  function line(col,x1,y1,x2,y2,v,w,d=w) {
    box(col,(x1+x2)/2,(y1+y2)/2,v,Math.hypot(x2-x1,y2-y1)+.01,w,d,Math.atan2(y2-y1,x2-x1));
  }
  function profile(col,points,v,depth,batch=ctx.stone) {
    const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
    const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
    add(batch,geo,col,0,0,v-depth);
    geo.dispose();
  }
  function block(u,v,w,d,height=6) {
    ctx.world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(u+w*i/2,v+d*j/2)),y0-3,y0+height);
  }
  function floor(u,y,v,w,d) {
    const [x,z]=at(u,v);
    ctx.world.addPlatform({x,z,a:-a,hu:w/2,hv:d/2,y:y0+y});
  }
  return {at,box,wall,pane,ornament,profile,line,block,floor};
}

function notice(ctx,f,u,y,v,w,h,text,col='#15355b',ink='#ffffff') {
  const canvas=document.createElement('canvas');
  canvas.width=384; canvas.height=Math.round(384*h/w);
  const g=canvas.getContext('2d');
  g.fillStyle=col; g.fillRect(0,0,384,canvas.height);
  const spacing=canvas.height/(text.length+.5);
  g.fillStyle=ink; g.textAlign='center'; g.textBaseline='middle';
  g.font='600 '+Math.min(spacing*.74,57)+'px Arial';
  text.forEach((t,i)=>g.fillText(t,192,(i+.75)*spacing,358));
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map}));
  const [x,z]=f.at(u,v), [tx,tz]=f.at(u,v+1);
  sign.position.set(x,y,z);sign.lookAt(tx,y,tz);
  ctx.group.add(sign);
}

// The ground floor steps sit behind the face of the tall projecting ribs.
// Retain the uninterrupted paved strip between their nosings and the kerb.
function roderic(ctx) {
  const base=ctx.world.heightAt(-84,-152.5);
  const f=frame(ctx,-85.25,-147.4,.104-Math.PI,base);
  const {box,wall,pane,block,floor}=f;
  const bay=3.695, E=-bay;
  const main=bay*14;
  wall('#b9ae99',0,12.68,.42,main,17.07,1.035);
  for(let i=0;i<14;i++) {
    const u=(i-6.5)*bay, tone=['#a6a9a1','#b4b7ad','#abafa5','#b4b4ab'];
    for(const [k,y,h] of [[0,7.58,2.82],[1,12.36,2.21],[2,16.28,1.72],[3,19.60,1.33]]) {
      for(let m=-2;m<=2;m++) {
        const x=u+m*.682;
        const y0=[4.65,9.09,13.56,17.25][k], y1=y-h/2-.09;
        box(tone[(9*i+m+3*k+2)%4],x,(y1+y0)/2,.99,.676,y1-y0,.176);
        box('#87897f',x,y0+.048,1.084,.676,.095,.038);
      }
      box('#493f35',u,y,1.036,3.38,h+.11,.16);
      for(let m=0;m<4;m++) {
        const x=u+(m-1.5)*.823;
        pane(roomPane(['#40586a','#556976','#3c4d59','#596a71'][(m+3*k+Math.floor(i/2))%4],(i*4+k+m)%7===1),x,y,1.127,.797,h-.088,.066);
        box('#736453',x-.412,y,1.177,.04,h,.069);
        if((i*2+5*k+m)%11===2) box('#ada797',x,y+h*.276,1.165,.772,h*.335,.02);
      }
      box('#695b4d',u,y+h*.264,1.193,3.343,.057,.084);
      box('#989489',u,y-h*.5,1.14,3.392,.067,.279);
    }
    // Four spans share a covered entrance.
    if(i<4 || i>7) {
      wall('#c0b7a5',u,1.74,.55,bay-.014,5.86,1.32);
      box('#a09582',u,2.54,1.219,2.89,1.98,.06);
      pane(roomPane('#405058',i%4===1),u,2.50,1.264,2.73,1.78,.068);
      for(const sign of sides) box('#afa895',u+sign*.451,2.5,1.334,.072,1.77,.086);
      box('#a59e90',u,1.99,1.343,2.74,.064,.08);
      box('#918879',u,1.56,1.33,2.9,.088,.33);
      box('#66665f',u,.032,1.249,bay,.618,.16);
    }
  }
  for(let i=-7;i<=7;i++) {
    const u=i*bay;
    wall('#cdc2b0',u,12.90,1.27,.384,16.68,.833);
    box('#b1a794',u,4.711,1.536,.393,.316,.308);
    box('#7b776e',u,4.52,1.491,.398,.079,.41);
  }
  for(const [y,col,h,v] of [[4.414,'#837c6f',.108,1.36],[4.52,'#c7bdad',.134,1.22],[20.98,'#807764',.31,1.48],[21.31,'#c4bcab',.449,1.6],[21.57,slate,.084,1.72]])
    box(col,0,y,.73,main+.56,h,v+.86);
  for(let j=-90;j<=90;j++) box('#a69985',j*.285,20.966,1.713,.105,.288,.415);
  for(const side of sides) {
    const edge=E+side*2*bay;
    const width=main/2-side*edge;
    block(edge+side*width/2,.72,width,1.365,21.4);
    box('#867d6b',E+side*7.15,2.01,1.12,.453,4.64,1.59);
    box('#695f50',E+side*2.374,2.128,2.378,.427,4.2,.54);
    block(E+side*2.374,2.378,.427,.54);
  }
  // Brushed metal rails follow the stairs, including the flat return.
  for(const u of [E-4.72,E-.08,E+5.17]){
    for(const k of [0,2,4]){
      const v=2.925-.323*k;
      box('#a7a69d',u,.149*(k+1)+.442,v,.053,.89,.053);
      box('#6f6859',u,.149*(k+1)+.02,v,.092,.041,.092);
    }
    for(let j=0;j<14;j++){
      box('#c0bdb3',u,1.031+.149*j/3,2.925-.323*j/3,.063,.076,.139);
    }
    box('#bcb9ac',u,1.637,1.423,.067,.071,.471);
  }
  // A deep canopy, 5 risers, notices and two sets of folding glass doors.
  wall('#b7ad96',E,2.015,.31,14.43,4.6,1.17);
  box('#514f46',E,4.006,1.89,15.01,.179,3.44);
  box('#817768',E,4.187,1.89,15.09,.178,3.5);
  box('#beb4a3',E,4.326,1.88,15.16,.124,3.54);
  for(let i=0;i<5;i++) {
    const v=2.925-.323*i, y=.149*(i+1);
    wall('#a99f8e',E,y-.145,v,13.74,.29,.336);
    box('#776f61',E,y-.053,v+.172,13.731,.058,.03);
    floor(E,y,v,13.74,.34);
  }
  wall('#ada491',E,.395,1.08,13.754,.7,.854);
  floor(E,.745,1.08,13.76,.86);
  for(let i=-1;i<=1;i++) {
    const u=E-3.38+1.47*i;
    box('#383934',u,2.41,1.043,1.084,1.292,.071);
    box('#c4c3b8',u,2.406,1.094,.91,1.113,.044);
    for(let k=0;k<4;k++) box('#aaa092',u,2.754-.109*k,1.118,.61,.026,.016);
  }
  // Recessed door bank, offset to the west of the centre line.
  box(iron,E+2.78,2.30,1.123,4.4,3.10,.123);
  for(let i=0;i<4;i++) {
    const x=E+1.176+1.061*i;
    pane(roomPane('#243641',true),x,2.291,1.22,.997,2.87,.103);
    box('#d5d5c4',x,1.798,1.297,.989,.053,.033);
    box('#bac3c1',x+.411,1.966,1.30,.043,.63,.062);
  }
  box(iron,E+2.78,3.237,1.272,4.3,.107,.084);
  block(E,.43,14.52,1.13,3.86);
  notice(ctx,f,E+8.12,base+2.16,1.48,1.069,.75,['Imperial','Roderic Hill','Building']);
  // An iron screen and brick pier mark the service drive towards Blackett.
  const gate=frame(ctx,-118.64,-143.2,.115-Math.PI,ctx.world.heightAt(-118.64,-144));
  for(const [u,w] of [[-5,4.85],[5.97,3.14]]){
    for(let x=u-w*.5;x<u+w*.5;x+=.153)gate.box(iron,x,1.62,0,.029,3.51,.037);
    for(const y of [.17,2.67,3.12])gate.box(iron,u,y,0,w,.055,.072);
    for(const j of sides)gate.box(iron,u+w*.5*j,1.64,0,.12,3.56,.118);
    gate.block(u,0,w,.097,3.31);
  }
}

// Holy Trinity. The street elevation consists of a stepped side chapel,
// two aisles and a taller central gable with a double bellcote. Each light
// has its own stone divisions and smaller pointed arches under the tracery.
function trinity(ctx) {
  const base=ctx.world.heightAt(-132,-164);
  const f=frame(ctx,-131.45,-166,.114,base);
  const {wall,box,line,profile,ornament}=f;
  const honey='#dcc9a5', dress='#ebdcbc', shade='#9a8567';
  const top=(x,y,w,h,s,t)=>[x+s*w*(1-t*t),y+h*t*(1.60-.60*t)];
  function outline(x,y,r,h){
    const p=[];
    for(const s of sides)for(let k=0;k<=9;k++){
      if(k===0&&s===1)continue;
      p.push(top(x,y,r,h,s,s<0?k/9:1-k/9));
    }
    return p;
  }
  function rib(x,y,r,h,v,t,col) {
    const p=outline(x,y,r,h);
    for(let j=1;j<p.length;j++)line(col,...p[j-1],...p[j],v,t,t*1.23);
  }
  function light(x,y,r,h,rise,count,v) {
    const spring=y+h;
    profile('#44505b',[[x-r,y],...outline(x,spring,r,rise),[x+r,y]],v,.086,ctx.glass);
    for(let i=0;i<3;i++) {
      const k=.061+i*.091;
      rib(x,spring,r+k,rise+k,v+.064+i*.048,.098,[shade,dress,honey][i]);
      for(const s of sides)box([shade,dress,honey][i],x+s*(r+k),y+h/2,v+.067+i*.048,.108,h,.121);
    }
    const width=r*2/count;
    for(let j=0;j<count;j++) {
      const u=x-r+(j+.5)*width;
      // Dark iron glazing bars across finely leaded, recessed panes.
      for(let k=1;k<4;k++)box('#252932',u+(k/4-.5)*width,y+h/2,v+.035,.022,h,.031);
      for(let k=.282;k<h;k+=.307)box('#272c32',u,y+k,v+.029,width,.025,.025);
      if(j)box(honey,u-width*.5,y+h/2,v+.071,.143,h,.193);
      const row=rise*.51*(1-Math.abs(u-x)/r);
      for(const s of sides)box(dress,u+s*(width*.5-.015),spring+row/2,v+.079,.084,row+.028,.107);
      rib(u,spring+row,width*.5-.029,width*.59,v+.09,.076,dress);
      if(count>2){
        const cy=spring+row+width*.69;
        ornament(flower,dress,u,cy,v+.093,width*.156,width*.204,.183);
        for(const s of sides)line(honey,u+s*width*.31,spring+row+.22,u,cy+.279,v+.091,.061);
      }
    }
    if(count>3){
      box(dress,x,y+h*.454,v+.137,2*r,.174,.254);
      for(let j=0;j<count;j++)rib(x-r+(j+.5)*width,y+h*.454-.47,width*.5,.455,v+.095,.055,honey);
      for(const s of sides) {
        rib(x+s*r/2,spring,r/2,rise*.694,v+.128,.113,honey);
        line(dress,x,spring,x,spring+rise,v+.132,.131);
        for(let j=0;j<3;j++) {
          const u=x+s*(.232+j*.408), m=spring+rise-.522-j*.397;
          ornament(flower,dress,u,m,v+.167,.207,.249,.17);
        }
      }
    }
    wall(dress,x,y-.088,v+.06,2*r+.838,.166,.603);
    box(shade,x,y-.21,v+.069,2*r+.895,.089,.421);
  }
  function portal(x,y,r,v) {
    const h=2.37,dy=r*1.075;
    profile('#493126',[[x-r,y],...outline(x,y+h,r,dy),[x+r,y]],v,.2,ctx.ornament);
    for(let i=0;i<14;i++) {
      const u=(i-6.5)*r/7;
      const height=h-.03+dy*Math.sqrt(1-Math.abs(u)/r);
      box([oak,'#584238','#755442','#65483b'][i%4],x+u,y+height*.5,v+.025,r*.141-.007,height,.041);
    }
    for(const s of sides) {
      for(const k of [.5,1.93])box(iron,x+s*.703*r,y+k,v+.062,.527*r,.058,.042);
      ornament(flower,brass,x+s*.146,y+1.135,v+.132,.086,.112,.143);
      wall(bone,x+s*(r+.256),y+.141,v+.177,.619,.296,.65);
    }
    for(let i=0;i<5;i++) {
      const k=.052+.108*i, col=[shade,dress,ash,cream,honey][i];
      rib(x,y+h,r+k,dy+k,v+.051+i*.078,.124,col);
      for(const s of sides)box(col,x+s*(r+k),y+h*.5,v+.051+i*.078,.123,h,.19);
    }
    ornament(sphere,dress,x,y+h+dy+.617,v+.235,.148,.217,.127);
    for(let j=0;j<2;j++) {
      const stepY=y-j*.119;
      wall('#bca988',x,stepY-.165,v+.483+j*.298,2*r+.816,.329,.373);
      f.floor(x,stepY,v+.483+j*.298,2*r+.82,.373);
    }
  }
  wall('#d4bf9a',-1.48,6.46,-.521,24.18,14.5,1.152);
  // Depth of each bay follows the ground-level outline. The ridge runs
  // back into the surveyed mass so the roof also reads in aerial view.
  profile(honey,[[-5.21,0],[-5.21,14.18],[0,19.73],[5.21,14.18],[5.21,0]],.331,1.566);
  profile(slate,[[-5.131,13.69],[0,19.53],[5.131,13.69]],-.383,35.1,ctx.ornament);
  for(const s of sides) {
    profile(bone,[[5.13*s,-.38],[5.13*s,14.45],[10.55*s,12.01],[10.55*s,-.38]],.213,.94);
    line(dress,0,19.72,5.35*s,14.1,.435,.327,.492);
    line(dress,5.1*s,14.55,10.71*s,12.07,.315,.26,.51);
    wall(honey,5.14*s,7.08,.414,.769,14.6,.564);
    wall(bone,5.14*s,14.25,.55,1.032,.281,.762);
    wall(dress,5.14*s,14.56,.51,.758,.391,.632);
    for(const yy of [.37,1.12,5.88])wall('#cfc0a2',5.14*s,yy,.474,.947,.169,.733);
    wall('#d8c29e',s*7.78,5.83,.199,4.455,12.31,.532);
    light(s*7.77,5.81,1.359,5.32,1.71,3,.577);
    portal(s*7.77,.222,.872,.537);
    for(const yy of [5.98,10.44]) {
      const u=3.939*s;
      wall(buff,u,yy+1.517,.457,.829,2.624,.255);
      rib(u,yy+2.795,.448,.698,.68,.134,dress);
      for(const d of sides)box(dress,u+.454*d,yy+1.552,.724,.115,2.582,.273);
      wall(dress,u,yy+.277,.631,1.071,.211,.538);
      ornament(sphere,honey,u,yy+.094,.564,.392,.31,.366);
    }
  }
  light(0,5.785,2.792,7.49,3.893,6,.462);
  portal(0,.229,.974,.415);
  // Shallow carved niche over the central door.
  rib(0,4.57,.411,.634,.685,.074,dress);
  for(const side of sides)box(dress,side*.411,4.332,.67,.068,.547,.127);
  ornament(flower,ash,0,4.505,.718,.213,.213,.187);
  for(const side of sides)line(dress,-.162,4.505+side*.162,.162,4.505-side*.162,.731,.055);
  wall(dress,0,4.048,.688,1.037,.112,.322);
  // West side chapel, lower than the main bays.
  wall('#cbb796',-11.87,5.61,.22,3.56,12.12,.502);
  light(-11.758,3.352,.886,4.19,1.16,2,.53);
  for(const u of [-13.26,-10.47,10.161]){
    wall('#d2be9b',u,5.827,.531,.554,12,.474);
    wall(bone,u,11.881,.626,.78,.217,.611);
  }
  wall(dress,-11.92,11.643,.461,3.5,.243,.731);
  for(const y of [.248,.977,5.712]) {
    for(const u of [-3.365,3.365])wall(dress,u,y,.415,3.65,.127,.442);
  }
  // Paired bell openings in the small raised gable.
  profile(bone,[[-1.381,18.105],[-1.381,20.737],[0,22.416],[1.381,20.737],[1.381,18.105]],.114,1.051);
  for(const s of sides){
    const u=s*.574;
    profile('#312d2a',[[u-.373,19.45],...outline(u,20.234,.373,.528),[u+.373,19.45]],.167,.121,ctx.ornament);
    rib(u,20.234,.426,.614,.229,.092,dress);
    ornament(CYL(.139,.239,.365,9),brass,u,19.815,.281);
    ornament(sphere,ash,u,19.559,.253,.076);
    line(dress,1.541*s,20.632,0,22.47,.186,.179,.302);
  }
  ornament(flower,buff,0,21.269,.222,.247,.247,.264);
  box(buff,0,22.79,-.139,.103,1.417,.138);
  box(buff,0,23.02,-.139,.771,.115,.161);
  notice(ctx,f,3.18,base+2.63,.454,1.318,.976,['HOLY TRINITY','PRINCE CONSORT ROAD'],'#503829','#eac78d');
  notice(ctx,f,6.109,base+1.791,.51,.542,1.058,['HOLY','TRINITY'],'#802822');
  f.block(-1.35,.293,24.27,.644,15);
}

// The white stucco return at Queen's Gate has three balconies and a long
// blind bay above the screened basement. It meets a lower garden wall.
function queensGate(ctx) {
  const frameY=ctx.world.heightAt(-178,-154);
  const f=frame(ctx,-185,-158.33,.149,frameY);
  const {box,wall,pane,line,ornament}=f;
  const ivory='#e6dfce';
  function balcony(x,y,w,n){
    for(const h of [y,y+.651])box(cream,x,h,1.56,w,.138,.804);
    for(let i=0;i<n;i++) {
      const u=x+(i/(n-1)-.5)*(w-.128);
      box(bone,u,y+.318,1.813,.084,.65,.127);
      ornament(sphere,ivory,u,y+.319,1.82,.083,.136,.086);
    }
    for(const s of sides)line(bone,x+w*.364*s,y-.557,x+w*.364*s,y-.036,1.579,.202,.427);
  }
  function sash(u,y,h,row) {
    const w=row<2?1.395:1.157;
    box('#baa994',u,y,.895,w+.258,h+.296,.114);
    box(cream,u,y,.973,w+.081,h+.091,.126);
    pane(roomPane(row?'#566775':'#2e3c44',row===2),u,y,1.048,w-.12,h-.125,.052);
    for(const s of sides)box(cream,u+w*.142*s,y,1.11,.029,h,.076);
    box(cream,u,y+.036,1.124,w,.091,.086);
    box(bone,u,y-h*.5,1.139,w+.29,.156,.393);
    if(!row) {
      for(let j=-5;j<=5;j++)box(iron,u+j*.116,y,1.182,.028,h,.031);
      for(const j of [-1,1])box(iron,u,y+j*h*.394,1.192,w,.052,.046);
    } else if(row<=2) {
      const top=y+h/2;
      box(cream,u,top+.116,1.222,1.998,.142,.467);
      for(const s of sides) {
        box('#cdbfa7',u+.771*s,top-.103,1.206,.149,.44,.295);
        if(row===1) line(cream,u,top+.738,u+1.114*s,top+.226,1.295,.163,.365);
      }
      if(row===1)balcony(u,y-h/2-.041,2.116,9);
    } else if(row===4)ornament(half,cream,u,y+h*.5,1.169,w*.53,.611,.78);
  }
  wall(ivory,0,10.29,-.025,18.86,21.28,1.75);
  for(const y of [5.35,10.08,13.68,17.37,19.983,20.568]){
    box('#c6bca9',0,y-.136,.863,18.93,.169,.42);
    box(cream,0,y,.929,19,.113,.488);
  }
  for(const u of [-7.319,3.192,6.602]){
    for(const [j,y,h] of [[0,3.246,2.891],[1,7.439,3.107],[2,11.83,2.355],[3,15.68,2.06],[4,18.436,1.329]])sash(u,y,h,j);
  }
  sash(-.281,3.246,2.891,0);
  for(let j=0;j<24;j++)box(cream,-8.852,j*.428+.21,1.043,j%2?.912:1.213,.397,.279);
  wall(ivory,14.728,2.234,-.07,11.13,5.376,1.178);
  for(let j=0;j<=36;j++){
    const x=9.58+j*.288;
    box(bone,x,5.157,.401,.117,.533,.158);
    ornament(sphere,cream,x,5.135,.391,.091,.166,.123);
  }
  box(cream,14.728,5.483,.267,11.117,.179,.604);
  box(iron,16.173,1.412,.57,1.388,3.14,.096);
  notice(ctx,f,16.174,frameY+2.121,.647,.489,.218,['26'],'#282522','#e5c48b');
  f.block(0,.498,18.85,.8,20);
}

// Intersect the reflected view with the opposite south wall at Beit.
// Only the front windows of Roderic Hill face that wall. The coordinates
// of the gate and the sash spacing are those of the model in beit.js.
const beitReflection=`
  if(N.z<-.91 && vPane.z > -153. && vPane.y>7. && R.z<-.08) {
    vec2 wallN=vec2(.1,.995);
    vec2 offset=vPane.xz-vec2(-81.9,-171.4);
    float distanceToWall=dot(offset,wallN)/max(.08,-dot(R.xz,wallN));
    float u=dot(offset+distanceToWall*R.xz,vec2(.995,-.1));
    float h=vPane.y+R.y*distanceToWall-3.14;
    if(abs(u)<37. && h<19.4 && h>4.) {
      float row=abs(mod(h-8.48,3.33)-1.665);
      float col=abs(mod(u,2.92)-1.46);
      float glassMask=(1.-smoothstep(.52,.61,col))*(1.-smoothstep(.94,1.17,row));
      float frameMask=1.-smoothstep(.022,.08,min(col,row));
      vec3 stone=vec3(.78,.76,.69);
      vec3 brick=vec3(.53,.25,.166);
      vec3 facade=(h<8.4 || abs(u)<3.13 || row>1.565)?stone:brick;
      if(abs(u)<3.13) {
        glassMask=1.-smoothstep(.56,.69,abs(u));
        frameMask=1.-smoothstep(.046,.09,min(abs(u),row));
        if(h<8.45 || h>14.2) glassMask=0.;
        facade *= 1.-.39*smoothstep(.83,1.,sin(6.2*(u+.28)));
      }
      facade=mix(facade,vec3(.097,.126,.148)+.42*frameMask,glassMask);
      light=mix(light,uSkyHorizon*facade*1.38,1.-smoothstep(16.,19.4,h));
      opacity+=.22;
    }
  }`;

export function buildConsortFrontages(world) {
  const ctx={world,group:new THREE.Group(),transform:new THREE.Object3D(),instances:[],stone:[],glass:[],ornament:[]};
  ctx.group.name='Prince Consort Road · west elevations';
  roderic(ctx);
  trinity(ctx);
  queensGate(ctx);
  const low=world.quality==='low';
  // Concrete panels below the bronze sills have paler mineral streaks
  // and a darker base. Apply them in metres along Roderic Hill alone.
  const panels=new THREE.MeshLambertMaterial();
  panels.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vRib;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vRib=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 vRib;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(vRib.z>-153. && vRib.x>-111. && vRib.x< -59. && vRib.y>8. && diffuseColor.g>.32) {
        float x=vRib.x;
        float rain=.47+.25*sin(x*21.)+.17*sin(x*7.)+.11*sin(x*59.);
        float band=1.-smoothstep(9.,12.,vRib.y);
        float seams=smoothstep(.89,.98,fract(vRib.y*1.7));
        diffuseColor.rgb*=1.-band*(.07+.49*rain)+.105*(rain-.5)-.046*seams;
      }`);
  };
  const detail=new THREE.InstancedMesh(BOX,panels,ctx.instances.length);
  ctx.instances.forEach(([matrix,col],i)=>{
    detail.setMatrixAt(i,matrix);detail.setColorAt(i,new THREE.Color(col));
  });
  detail.name='Stone tracery, window bars and frames';
  const glass=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffce84',emissiveIntensity:0}),low,beitReflection);
  world.nightHooks.push(n=>{glass.emissiveIntensity=.39*n;});
  ctx.group.add(detail,new THREE.Mesh(mergeParts(ctx.ornament),world.propMat),
    new THREE.Mesh(mergeParts(ctx.stone),masonryMaterial(false,'queens-tower-stone-v2')),
    new THREE.Mesh(mergeParts(ctx.glass),glass));
  for(const m of ctx.group.children){
    m.castShadow=!low && !m.material.map && m.material!==glass;
    m.receiveShadow=true;
  }
  return ctx.group;
}

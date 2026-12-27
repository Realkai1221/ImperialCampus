// Street edges of Prince’s Gardens. U follows each carriageway east,
// V points south. U=0 is the crossing through the garden railings.
import * as THREE from 'three';
import {CYL, BOX, part, mergeParts, FlatBuilder, SURF, rgb} from './geom.js';

function axis(x,z,dx,dz) {
  const l=Math.hypot(dx,dz),c=dx/l,s=dz/l;
  return {
    at:(u,v)=>[x+c*u-s*v,z+s*u+c*v],
    local:(X,Z)=>[c*(X-x)+s*(Z-z),c*(Z-z)-s*(X-x)],
  };
}
const watts=axis(236.5,-37.3,87.7,-11.1);
const north=axis(220,-166.1,96.9,-14.3);
const pale='#dcdaca', gold='#d3ab4b', flags='#aaa9a6', stone='#bdbab2';
const dark='#292929', iron='#373b3d';

export function preparePrincesStreets(data) {
  // The default pavement would extend over the railings. Replace the two
  // northern stretches, retaining their road names and traffic geometry.
  for(const r of data.roads) {
    if(data.names?.[r.n]==="Prince's Gardens" &&
      (r.p[0]===188.2 || r.p[0]===255.7))delete r.s;
  }
  // Replace the mapped street lights only. The low path lights inside
  // the fence belong to princesFurniture.js.
  const f=data.furniture;
  for(let i=f.length-4;i>=0;i-=4) {
    if(data.furnitureKinds[f[i]]!=='lamp') continue;
    const x=f[i+1],z=f[i+2];
    const [u,v]=north.local(x,z);
    if((u>-9 && u<136 && v>-6 && v<5.45) || (x===355 && z===-47.7))f.splice(i,4);
  }
}

// The four-metre elevation grid interpolates the Southside basement up
// through parts of the pavement. Restore the small longitudinal rise from
// the west gate to the corner and feather it into the surrounding ground.
export function levelPrincesStreets(t) {
  if(!t?.h || t.wattsWay)return;
  t.wattsWay=true;
  for(let j=0;j<t.nz;j++) {
    const z=t.z0+j*t.step;
    if(z<-68 || z>-17)continue;
    for(let i=0;i<t.nx;i++) {
      const [u,v]=watts.local(t.x0+i*t.step,z);
      const fade=Math.min((u+28)/8,(126-u)/7,(v+8.5)/5,(12.5-v)/4.5,1);
      if(fade<=0)continue;
      const k=j*t.nx+i;
      t.h[k]+=(1.04+.0052*u-.018*v-t.h[k])*fade;
    }
  }
}

function lanterns(world,group,positions) {
  const pieces=[],low=world.quality==='low';
  const cylinder=(h,r,b,y,col=dark,sides=low?8:12)=>{
    pieces.push(part(CYL(r,b,h,sides),col,{y,ry:sides===4?Math.PI/4:0}));
  };
  cylinder(.14,.175,.184,.05);
  cylinder(.75,.124,.142,.48);
  cylinder(.15,.079,.147,.91);
  cylinder(2.85,.048,.078,2.403);
  for(const y of [.156,.765,.837,1.067,3.371,3.768])
    cylinder(.042,y<1?.153:.092,y<1?.153:.092,y,iron);
  if(!low) {
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5;
      pieces.push(part(BOX,iron,{x:.13*Math.cos(a),z:.13*Math.sin(a),y:.46,sx:.017,sz:.017,sy:.539,ry:-a}));
    }
    cylinder(.096,.067,.092,3.524);
    cylinder(.081,.08,.055,3.655);
  }
  cylinder(.15,.182,.06,3.893);
  cylinder(.063,.197,.202,3.978);
  for(const x of [-1,1])for(const z of [-1,1]) {
    pieces.push(part(BOX,dark,{x:x*.149,y:4.232,z:z*.149,sx:.023,sy:.49,sz:.023,rx:z*.116,rz:-x*.116}));
  }
  cylinder(.046,.315,.302,4.471,iron,4);
  cylinder(.228,.05,.31,4.604,dark,4);
  cylinder(.123,.008,.055,4.768,dark,8);
  const lamp=mergeParts(pieces);
  const glass=CYL(.245,.175,.461,4);
  glass.rotateY(Math.PI/4).translate(0,4.232,0);
  const light=new THREE.MeshLambertMaterial({color:'#e2dbbf',emissive:'#ffdea3'});
  world.nightHooks.push(n=>{light.emissiveIntensity=.047+1.5*n;});
  for(const [geo,mat,name] of [[lamp,world.propMat,'Prince’s Gardens · cast iron standards'],
    [glass,light,'Prince’s Gardens · lantern panes']]) {
    const mesh=new THREE.InstancedMesh(geo,mat,positions.length);
    const m=new THREE.Matrix4();
    positions.forEach(([x,y,z],i)=>mesh.setMatrixAt(i,m.makeTranslation(x,y,z)));
    mesh.name=name;
    mesh.castShadow=geo===lamp&&!low;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
}

export function buildPrincesStreets(world) {
  const group=new THREE.Group();
  group.name='Watt’s Way and Prince’s Gardens';
  const p=new FlatBuilder((x,z)=>world.heightAt(x,z),1.55);
  const low=world.quality==='low',poles=[];
  function street(frame) {
    const {at}=frame;
    // The flag and kerb joints follow the axis of each road, including
    // the slight taper in front of Southside.
    function patch(a,b,c,d,t,col,type,h) {
      p.surface=type;
      p.quad(at(a,b),at(c,b),at(c,t),at(a,d),h,rgb(col),[a,b,c,b,c,t,a,d]);
    }
    function rect(a,b,c,d,col,type=SURF.paint,h=.082) {
      patch(a,b,c,d,d,col,type,h);
    }
    function stripe(x,z,u,v,w,col) {
      const l=Math.hypot(u-x,v-z),a=w*(z-v)/(2*l),b=w*(u-x)/(2*l);
      p.surface=SURF.paint;
      p.quad(at(x+a,z+b),at(u+a,v+b),at(u-a,v-b),at(x-a,z-b),.083,rgb(col));
    }
    function dashed(a,b,v,col=pale) {
      for(let u=a;u<b-.07;u+=.96)rect(u,v-.043,Math.min(u+.48,b),v+.043,col);
    }
    function kerb(a,b,v,side,drop=false) {
      const end=v+side*.235;
      rect(a,v,b,end,drop?'#c3bfb4':stone,SURF.stone,drop?.087:.108);
      rect(a,v,b,v-side*.12,'#837f79',SURF.stone,.078);
      rect(a,v,b,v-side*.022,'#514c47',SURF.plain,.083);
      if(!low)for(let i=a+.95;i<b;i+=.95)
        rect(i,v,i+.013,end,'#6e6c67',SURF.plain,drop?.088:.109);
    }
    function drain(u,v) {
      rect(u-.289,v-.184,u+.289,v+.184,'#494846',SURF.plain,.083);
      rect(u-.245,v-.143,u+.245,v+.143,'#222326',SURF.plain,.084);
      const n=low?5:10;
      for(let i=1;i<n;i++) {
        const x=u-.249+i*.498/n;
        rect(x-.009,v-.14,x+.009,v+.14,'#696867',SURF.plain,.085);
      }
      rect(u-.25,v-.009,u+.25,v+.009,'#686562',SURF.plain,.085);
    }
    function lamp(u,v) {
      const [x,z]=at(u,v),y=world.heightAt(x,z)+.096;
      poles.push([x,y,z]);
      const r=.133;
      world.addCollider([[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],y-.1,y+3.85);
      p.surface=SURF.plain;
      p.disc(x,z,.228,.098,rgb('#65645f'),10);
    }
    return {patch,rect,stripe,dashed,kerb,drain,lamp};
  }
  {
    const {patch,rect,stripe,dashed,kerb,drain,lamp}=street(watts);
    rect(-25,-2.31,120.75,3.45,'#666467',SURF.asphalt,.073);
    rect(-25,3.45,16.9,7.05,flags,SURF.granite,.096);
    patch(16.9,3.45,117.59,7.08,5.919,flags,SURF.granite,.096);
    kerb(-25,117.59,3.45,1);
    for(const v of [3.071,3.223])rect(-24,v,117.59,v+.067,gold);
    rect(-25,-2.31,7.1,-6.28,flags,SURF.granite,.096);
    kerb(-25,-1.6,-2.31,-1);
    kerb(-1.6,1.6,-2.31,-1,true);
    kerb(1.6,7.1,-2.31,-1);
    for(const v of [-2.10,-1.937])rect(-25,v,7.1,v+.068,gold);
    // Blister paving and the dropped approach directly opposite the gate.
    rect(-1.48,-2.57,1.48,-3.43,'#bcad93',SURF.paving,.099);
    if(!low)for(let i=-21;i<=21;i++)for(let j=0;j<11;j++) {
      const [x,z]=watts.at(i*.067,-2.66-j*.067);
      p.surface=SURF.plain;
      p.disc(x,z,.014,.101,rgb('#807560'),4);
    }
    // The angled bays occupy the strip along the hedge, beyond the
    // hatched access box. Keep the turn into the east service lane open.
    rect(7.1,-6.04,83.05,-.51,'#615f62',SURF.asphalt,.076);
    rect(7.1,-6.04,80,-6.56,'#99958e',SURF.stone,.088);
    kerb(7.1,83.05,-6.04,-1);
    for(const u of [7.1,12.35])rect(u,-5.91,u+.081,-.59,gold);
    for(const v of [-5.91,-.69])rect(7.1,v,12.43,v+.084,gold);
    for(let i=0;i<4;i++) {
      const t=i*1.296;
      stripe(7.14+t,-5.86,12.34,-.66-t,.075,gold);
      if(i)stripe(7.14,-5.86+t,12.34-t,-.66,.075,gold);
    }
    for(let j=0;j<=25;j++) {
      const u=12.53+j*2.676;
      stripe(u,-5.96,u+2.35,-.62,.069,pale);
    }
    dashed(14.87,81.79,-.63);
    // The white arrow points east, away from Exhibition Road.
    rect(1.12,.522,4.37,.695,pale);
    for(const s of [-1,1])stripe(3.32,.61+s*.568,4.51,.61,.171,pale);
    for(const u of [-9,6.41,29.4,47.51,73.3,93.8,112.5])drain(u,2.815);
    for(const u of [-2.1,15.2,32.3,48.4,66.7,83,99.4,118.64])lamp(u,3.957);
  }
  {
    const {rect,kerb,drain,dashed,lamp,stripe}=street(north);
    rect(-23,-3.75,135,3.75,'#66686b',SURF.asphalt,.074);
    rect(-23,-3.75,135,-8.06,flags,SURF.granite,.096);
    rect(-4.2,-8.06,112.2,-10.89,flags,SURF.granite,.096);
    rect(112.2,-8.06,135,-8.51,flags,SURF.granite,.096);
    rect(-23,3.75,93.4,5.56,flags,SURF.granite,.096);
    rect(101,3.75,135,5.6,flags,SURF.granite,.096);
    kerb(-23,135,-3.75,-1);
    for(const [a,b] of [[-23,-1.52],[1.52,93.4],[101,135]])kerb(a,b,3.75,1);
    kerb(-1.52,1.52,3.75,1,true);
    for(const [a,b,v] of [[-18,16.7,-1.759],[25,89.1,-1.759],[102,127.1,-1.759],
      [-17,-3.7,1.759],[3.7,84,1.759]]) {
      dashed(a,b,v);
      for(const u of [a,b])rect(u,v,u+.071,v+Math.sign(v)*1.88,pale);
    }
    for(const v of [3.373,3.541]) {
      rect(-3.68,v,3.68,v+.075,gold);
      rect(84.12,v,93.37,v+.075,gold);
    }
    // SLOW is read when entering the square from Exhibition Road.
    // Use the same worn paint as the bay corners, stretched along U.
    const slow=[
      [[1,0],[.16,0],[0,.13],[0,.34],[.14,.462],[.89,.54],[1,.652],[1,.874],[.88,1],[0,1]],
      [[0,0],[0,1],[1,1]],
      [[.81,0],[.19,0],[0,.137],[0,.862],[.19,1],[.81,1],[1,.862],[1,.137],[.81,0]],
      [[0,0],[.22,1],[.5,.41],[.78,1],[1,0]],
    ];
    slow.forEach((glyph,i)=>{
      const offset=(i-1.5)*.649-.246;
      for(let j=1;j<glyph.length;j++) {
        const [x,y]=glyph[j-1],[a,b]=glyph[j];
        stripe(9.53-1.49*y,offset+.489*x,9.53-1.49*b,offset+.489*a,.083,pale);
      }
    });
    for(const u of [6,25.5,56.3,86.5,110,130.4])drain(u,-3.39);
    for(const u of [-5,14.1,39.8,51.3,72.5,94,111.4,131.6])lamp(u,-4.41);
    for(const u of [13,81.3])lamp(u,4.33);
  }
  const floor=p.mesh(world.drapeMat,-76);
  floor.name='Prince’s Gardens · flags, channels and parking';
  floor.frustumCulled=true;
  group.add(floor);
  lanterns(world,group,poles);
  return group;
}

// Prince's Gardens, east of Exhibition Road. The five OSM centrelines
// share eight junctions. See docs/princes.md for the street-level survey.
import * as THREE from 'three';
import { BOX, CYL, buildingUniforms, FlatBuilder, SURF, mergeParts, part, pointInRing, rgb, ringOf } from './geom.js';

const gates=[[220.8,-160.6],[235.8,-43.6]];
const pathStarts=[[221.2,-158.4],[225.8,-123.7],[220,-166.1],[245.8,-50.5],[315.2,-59.2]];
const starts=(flat,[x,z])=>flat[0]===x && flat[1]===z;
const iron='#283034', stone='#c5baa7';
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];

// A LiDAR crown peak can be several metres away from its stem. Preserve
// the count and heights of the planes while clearing paths and railings.
const moveStem=new Map([
  ['294.2,-50.6',[294.1,-52.7]], ['222.1,-160.5',[225.1,-157.3]],
  ['232.7,-67.1',[234.9,-67.4]], ['223.7,-144.5',[221.45,-144.5]],
  ['262.5,-60.4',[261.4,-61.72]], ['309.8,-116.3',[312.7,-115.4]],
  ['299.4,-57.5',[300.2,-54.97]], ['265.2,-169.4',[265.6,-162.8]],
  ['291.3,-173.8',[291.3,-166.1]],
]);

export function preparePrincesSquare(data) {
  if(data.princesSquare) return;
  const lawn=data.areas?.find(a=>starts(a.r[0],[216.8,-160]));
  if(!lawn) return;
  const paths=pathStarts.map(a=>data.roads.find(r=>r.k===4 && starts(r.p,a)));
  const fences=gates.map(g=>data.barriers.find(b=>b.k===1&&starts(b.p.slice(2),g)));
  if(paths.some(p=>!p) || fences.some(f=>!f)) return;
  lawn.gardenWalk=true;
  const ring=ringOf(lawn.r[0]);
  data.barriers=data.barriers.filter(b=>!fences.includes(b));
  // Keep the original centrelines available for the minimap and routing.
  for(const path of paths)path.gardenWalk=true;
  const lines=paths.map(p=>ringOf(p.p));
  // Replace the ends over the carriageways with short gate thresholds.
  lines[2][0]=[220.73,-161.17];
  lines[2][6]=[235.86,-42.86];
  lines[0].at(-1)[0]=317.8;
  lines[1].at(-1)[0]=320.86;
  const T=data.trees, trees=[];
  for(let j=0;j<T.length;j+=4) {
    const xy=moveStem.get(T[j]+','+T[j+1]);
    if(xy) [T[j],T[j+1]]=xy;
    let x=T[j],z=T[j+1];
    if(x<216 || x>320 || z<-174 || z>-42 || !pointInRing(x,z,ring)) continue;
    // Allow wheelchairs and pedestrians to pass at either side of the
    // shallow forks, including where a tree is on a second centreline.
    for(const line of lines)for(let i=1;i<line.length;i++) {
      const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const u=x-a-dx*t,v=z-b-dz*t,d=Math.hypot(u,v);
      if(d<1.85 && d>.001) {x+=u*(1.85/d-1);z+=v*(1.85/d-1);}
    }
    T[j]=x;T[j+1]=z;
    const r=T[j+3]=Math.min(T[j+2]*.47,T[j+3]*1.42+.36);
    trees.push([x,z,r]);
  }
  data.princesSquare={ring,lines,trees,fences:fences.map(f=>ringOf(f.p))};
}

// Interpolate through the actual surveyed nodes. A chord-length spline
// avoids hooks where the long paths meet their much shorter end segments.
function curves(points) {
  const line=[points[0]];
  for(let i=1;i<points.length;i++) {
    const a=points[i-1],b=points[i],p=points[i-2]||a,q=points[i+1]||b;
    const d=distance(a,b), n=Math.ceil(d/1.8);
    const k=d/(d+distance(p,a)),l=d/(d+distance(b,q));
    for(let j=1;j<=n;j++){
      const t=j/n, s=1-t;
      line.push(a.map((v,m)=>v*s*s*(1+2*t)+b[m]*t*t*(1+2*s)+
        (b[m]-p[m])*k*t*s*s-(q[m]-v)*l*t*t*s));
    }
  }
  return line;
}

function finishes(world,square) {
  const flat=new FlatBuilder((x,z)=>world.heightAt(x,z),1.08);
  const lines=square.lines.map(curves);
  // Lay the narrow cobble edge first so the path material carries right
  // across the joins. Each successive pass paints all five routes.
  for(const [w,surf,tone,y] of [[2.71,SURF.plain,'#817760',.071],[2.65,SURF.setts,'#afa493',.076],
    [2.37,SURF.plain,'#857c6a',.081],[2.33,SURF.gravel,'#bdb29b',.084]]){
    flat.surface=surf;
    for(let i=0;i<lines.length;i++) {
      const south=i===4 && surf===SURF.gravel;
      flat.surface=south?SURF.asphalt:surf;
      const path=lines[i],colour=rgb(south?'#ada698':tone);
      // Shared cross-sections avoid tiny triangular cracks at bends.
      let left,right,d=0;
      for(let j=0;j<path.length;j++) {
        const [x,z]=path[j],a=path[j-1]||path[j],b=path[j+1]||path[j];
        const k=.5*w/distance(a,b),dx=(a[1]-b[1])*k,dz=(b[0]-a[0])*k;
        const l=[x+dx,z+dz],r=[x-dx,z-dz];
        const end=d+distance(a,path[j]);
        if(j)flat.quad(left,l,r,right,y,colour,[d,0,end,0,end,w,d,w]);
        d=end;left=l;right=r;
      }
    }
  }
  // Widen the two garden mouths to meet the lowered kerb opposite Eastside.
  for(const [x,z,a,b] of [[317.77,-131.47,4.01,3.1],[320.89,-60.13,3.4,2.7]]) {
    const at=(u,v)=>[x+u+.051*v,z+v-.051*u];
    flat.surface=SURF.gravel;
    flat.quad(at(-3.97,-1),at(-.06,-2.03),at(-.06,b),at(-a,1.29),.087,rgb('#bdb29c'));
    flat.surface=SURF.stone;
    flat.quad(at(-.18,-2.03),at(.09,-2.03),at(.09,b),at(-.18,b),.091,rgb('#c3c0b7'));
  }
  // Eastside service lane, the narrow stone kerb is flush at the two forks.
  for(const [z0,z1] of [[-168.35,-133.46],[-128.4,-62.13]]) {
    const at=(z,v)=>[317.71+.048*(z+131.5)+v,z];
    flat.surface=SURF.stone;
    flat.quad(at(z0,-.22),at(z1,-.22),at(z1,.04),at(z0,.04),.102,rgb('#aaa9a2'));
  }
  const mesh=flat.mesh(world.drapeMat,-76);
  mesh.frustumCulled=true;
  mesh.name='Prince’s Gardens · bound gravel and sett edges';
  return mesh;
}

// Iron railings stand above a pale stone plinth. Walkers pass between the
// gate piers, with the gate leaves folded back on the garden side.
function edges(world,group,square) {
  const solid=[],pickets=[],shrub=[],low=world.quality==='low';
  const post=CYL(.045,.06,.18,6),cap=CYL(.002,.045,.12,5);
  const block=(x,y,z,a,w,h,d,colour)=>solid.push(part(BOX,colour,{x,y,z,ry:-a,sx:w,sy:h,sz:d}));
  function fence(p,q,inside,gate=false) {
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=Math.cos(a),s=Math.sin(a);
    const len=distance(p,q),n=Math.ceil(len/2.77),span=len/n;
    const pos=(u,v=0)=>[p[0]+u*c-v*s,p[1]+u*s+v*c];
    const y0=gate ? .104 : .215;
    for(let j=0;j<n;j++) {
      const u=(j+.5)*span,[x,z]=pos(u),h=world.heightAt(x,z);
      if(!gate)block(x,h-.102,z,a,span+.025,.598,.285,'#afa48e');
      for(const y of [y0+.096,y0+1.201,y0+1.413])
        block(x,h+y,z,a,span+.035,.04,.052,iron);
      const m=Math.round(span/(low ? .17 : .133));
      for(let i=0;i<m;i++){
        const [X,Z]=pos(span*(j+i/m));
        pickets.push([X,h+y0+.702,Z,a,i ? .022 : .061,1.52]);
        if(!i||gate) {
          solid.push(part(post,iron,{x:X,y:h+y0+1.468,z:Z}));
          solid.push(part(cap,iron,{x:X,y:h+y0+1.607,z:Z}));
        }
      }
      if(inside) {
        const [sx,sz]=pos(u,inside*.74);
        shrub.push([sx,world.heightAt(sx,sz)-.08,sz,-a,span+.08,1.42+.06*Math.sin(j*2.15),.99]);
      }
      world.addCollider([pos(u-span/2,-.11),pos(u+span/2,-.11),pos(u+span/2,.11),pos(u-span/2,.11)],h-.38,h+1.75);
    }
  }
  const signs=[];
  for(const [index,line] of square.fences.entries()){
    const side=index?-1:1,[x,z]=line[1],a=index?-.129:-.139,c=Math.cos(a),s=Math.sin(a);
    const gate=(u,v=0)=>[x+u*c-v*s,z+u*s+v*c];
    fence(line[0],gate(-1.98),0);
    fence(gate(1.98),line[2],side);
    for(let i=3;i<line.length;i++)fence(line[i-1],line[i],i===line.length-1?0:side);
    for(const k of [-1,1]){
      const [X,Z]=gate(k*1.98),h=world.heightAt(X,Z);
      block(X,h+.872,Z,a,.151,1.92,.151,iron);
      block(X,h+1.83,Z,a,.21,.107,.21,'#444647');
      solid.push(part(CYL(.033,.097,.178,6),iron,{x:X,y:h+1.962,z:Z}));
      fence(gate(k*1.948),gate(k*2.144,side*1.85),0,true);
    }
    signs.push([gate(3.396,-side*.063),a,side]);
  }
  // Low balustrade along the backs of the west terrace. Leave the curved
  // path entry and both iron gates clear. Stone piers punctuate each run.
  const at=t=>mix([216.8,-160],[232.3,-43],t/118);
  const a=Math.atan2(117,15.5);
  for(let i=0;i<43;i++) {
    const d=118/43,[x,z]=at((i+.5)*d),h=world.heightAt(x,z);
    for(const [y,height,w,col] of [[.17,.51,.345,'#b3aa97'],[.466,.084,.4,stone],[1.064,.144,.41,stone]])
      block(x,h+y,z,a,d+.025,height,w,col);
    const [X,Z]=at(i*d);
    block(X,h+.54,Z,a,.426,1.29,.47,'#cec2ab');
    block(X,h+1.193,Z,a,.505,.112,.56,stone);
    for(let j=1;j<10;j++) {
      const [x1,z1]=at((i+j/10)*d);
      block(x1,h+.742,z1,a,.121,.53,.153,stone);
    }
    const [x1,z1]=at(i*d),[x2,z2]=at((i+1)*d);
    world.addCollider([[x1-.2,z1],[x2-.2,z2],[x2+.2,z2],[x1+.2,z1]],h-.3,h+1.16);
  }
  world.addHedgePieces(shrub);
  const metal=new THREE.InstancedMesh(BOX,world.propMat,pickets.length);
  const dummy=new THREE.Object3D();
  pickets.forEach(([x,y,z,a,w,h],i)=>{
    dummy.rotation.y=-a;
    dummy.position.set(x,y,z);
    dummy.scale.set(w,h,w);
    dummy.updateMatrix();
    metal.setMatrixAt(i,dummy.matrix);
    metal.setColorAt(i,new THREE.Color(iron));
  });
  metal.name='Prince’s Gardens · iron pickets';
  metal.receiveShadow=true;
  group.add(metal);

  const board=document.createElement('canvas');
  board.width=512;board.height=288;
  const g=board.getContext('2d');
  g.fillStyle='#142a4c';g.fillRect(0,0,512,288);
  g.fillStyle='#23855a';g.fillRect(0,84,512,148);
  g.fillStyle='#ffffff';g.font='bold 42px Arial';g.fillText('IMPERIAL',24,59);
  g.font='35px Arial';g.fillText('Prince’s Gardens',24,151);
  g.font='21px Arial';g.fillText('South Kensington',24,192);
  g.font='16px Arial';g.fillText('Imperial College London',24,266);
  const map=new THREE.CanvasTexture(board);
  map.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshLambertMaterial({map});
  for(const [[x,z],a,side] of signs){
    const y=world.heightAt(x,z)+1.092;
    block(x,y,z,a,1.908,1.09,.036,iron);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.875,1.055),mat);
    sign.position.set(x+Math.sin(a)*side*.025,y,z-Math.cos(a)*side*.025);
    sign.rotation.y=-a+(side>0?Math.PI:0);
    sign.name='Prince’s Gardens · gate board';
    group.add(sign);
  }
  const mesh=new THREE.Mesh(mergeParts(solid),world.propMat);
  mesh.name='Prince’s Gardens · stonework and gates';
  mesh.castShadow=!low;
  mesh.receiveShadow=true;
  group.add(mesh);
}

// Filtered leaf cover on the ground below the surveyed crowns. This is a
// local occlusion layer, separate from the directional shadows in High.
// Generate a small canopy atlas once. Use the actual terrain triangles so
// an overlapping crown darkens the ground only once, even at the forks.
function canopy(world,trees) {
  const size=world.quality==='low'?512:1024;
  const x0=204,z0=-188,range=160,scale=size/range;
  const texels=new Uint8Array(size*size*4);
  let seed=1941;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function pool(x,z,r,strength) {
    const a=(x-x0)*scale,b=(z-z0)*scale,R=r*scale,inv=1/(R*R);
    const hi=Math.ceil(a+R),end=Math.ceil(b+R);
    for(let j=Math.floor(b-R);j<=end;j++) {
      const dz=(j-b)*(j-b)*inv;
      for(let i=Math.floor(a-R);i<=hi;i++){
        const t=1-dz-(i-a)*(i-a)*inv;
        if(t<=0)continue;
        const k=(j*size+i)*4+1;
        texels[k]+=Math.floor((255-texels[k])*strength*t);
      }
    }
  }
  for(const [x,z,r] of trees) {
    pool(x,z,r*1.12,.34);
    for(let j=0;j<26;j++){
      const angle=random()*Math.PI*2,d=Math.sqrt(random())*r;
      const u=x+d*Math.cos(angle),v=z+d*Math.sin(angle);
      pool(u,v,r*(.18+.21*random()),.34);
      for(let m=0;m<18;m++){
        const w=u+r*.44*(random()-.5),q=v+r*.44*(random()-.5);
        pool(w,q,.15+random()*.54,.52);
      }
    }
    pool(x,z,1.85,.66);
  }
  // Small holes in the leaf cover soften in the distance through mipmaps.
  for(let i=1;i<texels.length;i+=4)if(texels[i])texels[i]*=.72+random()*.28;
  const map=new THREE.DataTexture(texels,size,size);
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipMapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  const mat=new THREE.MeshBasicMaterial({color:'#171d2b',alphaMap:map,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,opacity:.46});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(range,range,40,40),mat);
  mesh.geometry.rotateX(-Math.PI/2);
  const p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
  mesh.geometry.translate(x0+range/2,0,z0+range/2);
  const idx=[];
  for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){
    const k=j*41+i;
    p.setY(k,world.heightAt(p.getX(k),p.getZ(k))+.076);
    uv.setXY(k,i/40,j/40);
    if(i<40&&j<40)idx.push(k,k+41,k+42,k,k+42,k+1);
  }
  mesh.geometry.setIndex(idx);
  mesh.name='Prince’s Gardens · filtered daylight';
  mesh.onBeforeRender=()=>{
    const base=world.quality==='high' ? .31 : .54;
    mat.opacity=base*(world.season==='winter' ? .24 : 1)*(.61+.39*buildingUniforms.uSunAmt.value)*(1-.76*buildingUniforms.uNight.value);
  };
  return mesh;
}

// Low flares and radial roots join the mature stems to the grass. A thin
// irregular ring of soil and a few fallen leaves pick out their bases.
function roots(world,trees) {
  const soil=new FlatBuilder((x,z)=>world.heightAt(x,z),.63);
  const palette=['#827047','#a49660','#76633e','#c7ab69','#9a9450'];
  for(const [x,z,r] of trees) {
    const radius=Math.min(1.14,r*.149);
    const at=(a,d)=>[x+Math.cos(a)*d,z+Math.sin(a)*d];
    const rim=a=>at(a,radius*(.88+.096*Math.cos(7*a)+.054*Math.sin(15*a+x)));
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      soil.surface=SURF.gravel;
      soil.t(x,z,...rim(a),...rim(a+Math.PI/10),.02,rgb('#766448'));
      if(i%4===0) {
        const [u,v]=at(a,radius*1.05);
        const y=world.heightAt(x,z), col=rgb('#635843');
        // Height falls away on either side of the protruding root.
        for(const t of [-1,1]) {
          const b=at(a+t*.57,.35);
          const p=soil.p.length;
          soil.t(x,z,...b,u,v,.036,col);
          for(let k=p;k<soil.p.length;k+=3)
            if(soil.p[k]===x&&soil.p[k+2]===z)soil.p[k+1]=y+.525;
        }
      }
    }
    if(world.quality==='low')continue;
    soil.surface=SURF.plain;
    for(let i=0;i<47;i++){
      const a=i*2.4+x,d=radius+.093*i;
      const [l,w]=at(a,d);
      const v=.056+.034*Math.cos(i+z),t=Math.cos(3*a)*v,h=Math.sin(3*a)*v;
      soil.quad([l+t,w+h],[l-h*.56,w+t*.56],[l-t,w-h],[l+h*.39,w-t*.39],.032,rgb(palette[i%5]));
    }
  }
  const mesh=soil.mesh(world.drapeMat,-79);
  mesh.name='Prince’s Gardens · roots and leaf litter';
  mesh.frustumCulled=true;
  return mesh;
}

export function buildPrincesSquare(world,data) {
  const square=data.princesSquare,group=new THREE.Group();
  if(!square)return group;
  group.name='Prince’s Gardens';
  group.add(finishes(world,square),roots(world,square.trees),canopy(world,square.trees));
  edges(world,group,square);
  return group;
}

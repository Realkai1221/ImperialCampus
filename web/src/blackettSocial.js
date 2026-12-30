// Imperial Venues, Blackett Foyer and Concourse. The gallery has low blue
// benches (DSC05415). The round café tables sit under the stair, behind
// the longer study tables on the dark terrazzo (DSC05404/08).
import * as THREE from 'three';
import {localWall} from './huxleyFit.js';

const sides=[-1,1],ink='#232930',ash='#be8960',white='#f6f5ed';

// Sweep both skins of a chair through the seat/back bend. The outer edges
// curl towards the sitter, especially on the upholstered café chairs.
export function shell(soft,low){
  // Height, depth, half-width and curl at each cross section.
  const rows=soft?[
    [.403,.247,.214,.035],[.438,.215,.259,.053],[.428,.081,.269,.063],
    [.417,-.118,.275,.079],[.434,-.181,.272,.083],[.492,-.222,.266,.087],
    [.612,-.244,.246,.079],[.783,-.299,.211,.054],[.806,-.3,.186,.047],
  ]:[
    [.417,.224,.184,.008],[.436,.206,.219,.005],[.424,.095,.221,.006],
    [.416,-.125,.225,.009],[.433,-.177,.226,.035],[.488,-.202,.224,.047],
    [.581,-.21,.213,.054],[.815,-.257,.181,.035],[.831,-.258,.168,.032],
  ];
  const n=low?2:soft?6:4,stride=n+1,layer=stride*rows.length,vertices=[],index=[];
  const face=(a,b,c,d)=>index.push(a,b,c,a,c,d);
  for(const side of sides)for(const [j,[h,z,w,curl]] of rows.entries()){
    const before=rows[Math.max(0,j-1)],after=rows[Math.min(rows.length-1,j+1)];
    const dy=after[0]-before[0],dz=after[1]-before[1],len=Math.hypot(dy,dz);
    for(let i=0;i<=n;i++){
      const t=2*i/n-1,r=(curl*t*t+side*(soft?.034:.009))/len;
      vertices.push(w*t,h-dz*r,z+dy*r);
    }
  }
  for(let j=0;j<rows.length;j++)for(let i=0;i<=n;i++){
    const a=j*stride+i,b=a+layer;
    if(j<rows.length-1){
      if(i<n){
        face(a,a+stride,a+stride+1,a+1);
        face(b,b+1,b+stride+1,b+stride);
      }
      if(!i)face(a,b,b+stride,a+stride);
      if(i===n)face(a,a+stride,b+stride,b);
    }
    if(i<n&&!j)face(a,a+1,b+1,b);
    if(i<n&&j===rows.length-1)face(a,b,b+1,a+1);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// A splayed and tapered leg with horizontal cuts at the foot and joint.
function leg(bench,cafe,low){
  const g=cafe?new THREE.CylinderGeometry(.011,.011,.404,low?4:6,1,true):
    bench?new THREE.CylinderGeometry(.026,.014,.356,low?5:8):
      new THREE.BoxGeometry(.093,.71,.059);
  const taper=bench||cafe?1:.59,splay=cafe?Math.hypot(.097,.101):bench?.104:.164;
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)<0){
    p.setXYZ(i,p.getX(i)*taper,p.getY(i),p.getZ(i)*taper+splay);
  }
  g.computeVertexNormals();
  return g;
}

function cushion(w,h,d,r){
  const g=new THREE.BoxGeometry(2,2,2,3,3,3);
  const {position:p,normal:n}=g.attributes;
  const dir=new THREE.Vector3();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    dir.set(Math.round(x),Math.round(y),Math.round(z)).normalize();
    p.setXYZ(i,Math.sign(x)*(w/2-r)+dir.x*r,Math.sign(y)*(h/2-r)+dir.y*r,Math.sign(z)*(d/2-r)+dir.z*r);
    n.setXYZ(i,dir.x,dir.y,dir.z);
  }
  return g;
}

export function socialSet(f,{u,v,y,a=0,w=4.1,d=2.5,style='bench'}){
  const {box,loc,block}=localWall(f,u,v,a),{low,put,round}=f;
  const bench=style==='bench',cafe=style==='lounge';
  const splay=leg(bench,cafe,low),c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  // The hall batches axis-aligned contact patches. Tile small patches
  // along the furniture so a rotated group still casts a narrow shadow.
  function shade(x,z,width,depth,strength){
    const count=Math.max(1,Math.round(width/depth)),span=Math.min(1.45*width/count,depth*1.36);
    const dx=c>s?span:depth,dz=c>s?depth:span;
    for(let i=0;i<count;i++){
      const t=x+width*((i+.5)/count-.5),[X,Z]=loc(t,z);
      const scale=Math.min(1,(w-2*Math.abs(t))/(c*dx+s*dz),(d-2*Math.abs(z))/(s*dx+c*dz));
      f.shade(X,y,Z,dx*scale,dz*scale,strength);
    }
  }
  function legs(x,width,depth){
    const rx=width/2-(bench?.196:.209),rz=depth/2-(bench?.111:.194);
    for(const i of sides)for(const k of sides){
      const [X,Z]=loc(x+i*rx,k*rz);
      put(splay,ash,{x:X,y:y+(bench?.178:.355),z:Z,ry:a+Math.atan2(i,k)},'oak');
      if(!low){
        const delta=bench?.074:.116;
        shade(x+i*(rx+delta),k*(rz+delta),.129,.169,.58);
        if(!bench)box(ink,x+i*rx,y+.684,k*rz,.104,.064,.102,'paint');
      }
    }
  }
  if(bench){
    const width=Math.min(2.16,(w-.5)/2),gap=Math.min(.57,w-2*width-.122);
    const pad=!low&&cushion(width,.098,.498,.032);
    for(const k of sides){
      const x=k*(width+gap)/2,[X,Z]=loc(x,0);
      legs(x,width,.496);
      box('#d2a377',x,y+.36,0,width-.012,.032,.489,'timber');
      if(low)box('#24577a',x,y+.425,0,width,.098,.498,'cloth');
      else{
        put(pad,'#24577a',{x:X,y:y+.425,z:Z,ry:a},'cloth');
        box('#1c3e56',x,y+.378,0,width-.025,.011,.481,'cloth');
        for(const j of sides)box('#976644',x+j*(width/2-.2),y+.333,0,.071,.027,.391,'timber');
      }
      shade(x,0,width,.672,.35);
      block(x,0,width,.494,y-.12,y+.474);
    }
    return;
  }

  const seat=shell(cafe,low);
  const pad=!cafe&&!low&&cushion(.408,.037,.33,.018).rotateX(-.054);
  const wheel=!cafe&&!low&&new THREE.CylinderGeometry(.03,.03,.04,8).rotateZ(Math.PI/2);
  const post=!cafe&&new THREE.CylinderGeometry(1,1,1,low?5:8);
  function chair(x,z,turn,colour){
    const [X,Z]=loc(x,z),angle=a+turn;
    const g=localWall(f,X,Z,angle);
    put(seat,cafe?colour:'#39414a',{x:X,y,z:Z,ry:angle},cafe?'cloth':'paint');
    if(cafe){
      // Two bent wire runners leave the floor visible through each base.
      for(const side of sides){
        for(const end of sides){
          const [px,pz]=g.loc(.146*side,.136*end);
          put(splay,ink,{x:px,y:y+.213,z:pz,ry:angle+Math.atan2(.097*side,.101*end)},'paint');
        }
        g.box(ink,.243*side,y+.011,0,.022,.022,.492,'paint');
        g.box(ink,.146*side,y+.409,0,.031,.038,.307,'paint');
      }
    }else{
      if(low)g.box(colour,0,y+.449,.038,.404,.038,.328,'cloth');
      else{
        const [px,pz]=g.loc(0,.038);
        put(pad,colour,{x:px,y:y+.451,z:pz,ry:angle},'cloth');
        for(const h of [.596,.619])g.box('#a7a9a5',0,y+h,-.223-(h-.596)*.2,.109,.009,.009,'paint');
      }
      g.box(ink,0,y+.399,0,.221,.041,.248,'paint');
      put(post,ink,{x:X,y:y+.169,z:Z,sx:.038,sy:.241,sz:.038},'paint');
      put(post,'#b2b6ba',{x:X,y:y+.333,z:Z,sx:.024,sy:.122,sz:.024},'steel');
      for(let j=0;j<5;j++){
        const yaw=angle+j*2*Math.PI/5;
        const dx=Math.sin(yaw),dz=Math.cos(yaw);
        f.box(ink,X+.138*dx,y+.086,Z+.138*dz,.031,.033,.275,'paint',{ry:yaw});
        const px=X+.267*dx,pz=Z+.267*dz;
        if(low)f.box(ink,px,y+.037,pz,.043,.074,.049,'paint',{ry:yaw});
        else{
          f.box(ink,px,y+.058,pz,.029,.044,.027,'paint',{ry:yaw});
          put(wheel,'#1d2227',{x:px,y:y+.03,z:pz,ry:yaw},'paint');
        }
      }
    }
    g.block(0,0,cafe?.529:.486,cafe?.541:.512,y-.12,y+.834);
    shade(x,z,.65,.689,.43);
  }

  if(cafe){
    const radius=Math.min(.414,d/2-.69),offset=radius+.216;
    const top=new THREE.CylinderGeometry(radius,radius,.034,low?12:24);
    for(const k of sides){
      const x=k*Math.min(1.209,w/4),[X,Z]=loc(x,0);
      round('#656970',X,y+.014,Z,.273,.028,'steel');
      round('#7b8283',X,y+.374,Z,.044,.709,'steel');
      round('#53565b',X,y+.699,Z,.122,.037,'paint');
      put(top,white,{x:X,y:y+.729,z:Z,ry:a},'gloss');
      if(!low){
        const [px,pz]=loc(x+.107*k,0);
        round('#44464c',px,y+.748,pz,.057,.005,'paint');
        round('#7e8587',px,y+.751,pz,.039,.003,'steel');
      }
      shade(x,0,.733,.753,.48);
      block(x,0,radius*1.82,radius*1.82,y-.11,y+.747);
      for(const t of sides)chair(x+k*t*.116,t*offset,(t>0?Math.PI:0)+k*.182,k<0?'#b33670':'#3266a3');
    }
    return;
  }

  const width=Math.min(w-.46,3.766),depth=Math.min(d-1.064,1.354);
  box(white,0,y+.732,0,width,.034,depth,'gloss');
  box('#aaa9a2',0,y+.712,0,width-.013,.011,depth-.013,'paint');
  box('#514a42',0,y+.674,0,width-.353,.077,.193,'paint');
  legs(0,width,depth);
  for(const k of sides){
    const x=k*(width/2-.242);
    box('#725039',x,y+.675,0,.082,.076,depth-.326,'timber');
    box('#494d50',x,y+.75,0,.169,.005,.106,'paint');
    if(!low)box('#8f9597',x,y+.753,0,.154,.003,.065,'steel');
  }
  shade(0,0,width,depth+.231,.29);
  block(0,0,width,depth,y-.12,y+.75);
  const count=Math.round((width-.368)/.755),pitch=(width-.416)/count;
  const colours=['#4184ad','#a43940','#cb8733','#336f99','#a8355e'];
  for(const k of sides)for(let j=0;j<count;j++){
    const n=j+(k>0?count:0),tilt=Math.sin(n*2.31+u+v);
    chair((j-(count-1)/2)*pitch,k*(depth/2+.117+.035*tilt),
      (k>0?Math.PI:0)+.138*tilt,colours[n%colours.length]);
  }
}

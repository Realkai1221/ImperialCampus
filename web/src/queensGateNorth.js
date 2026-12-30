// West elevations from the corner of Prince Consort Road to Alexandra Court.
// Use the same axes as the Huxley lobby. U points south and V towards the road.
import * as THREE from 'three';
import {BOX, part, mergeParts} from './geom.js';
import {roomPane,sashGlass} from './glazing.js';

const concrete='#d4d0c6', metal='#b7bdba', dark='#313537', black='#202525';
const silver='#d2d7d3', sides=[-1,1];

export function prepareQueensGateNorth(data) {
  // Replace the straight wall and single stand symbol by the real court.
  data.barriers=data.barriers.filter(b=>b.p[0]!==-187.1 || b.p[1]!==-117.6);
  const f=data.furniture;
  for(let i=f.length-4;i>=0;i-=4)
    if(f[i+1]===-174.8 && f[i+2]===-100.6 && data.furnitureKinds[f[i]]==='bikerack')f.splice(i,4);
  for(const b of data.buildings) {
    if(b.r[0][0]===-185.4 && b.r[0][1]===-85.4){
      b.w=0; b.c='#504f4c'; b.rc='#42454a';
    }
    if(b.m>35 && data.facades?.[b.fs]?.name==='Blackett Laboratory'){
      // The upper scan volumes are plant rooms. Keep the roof outlines.
      b.w=0; b.c='#888782'; b.rc='#7e817e';
    }
  }
}

// The long blank wall on the corner shows the course joints at eye level.
// A broad band of darker granite wraps the four lowest courses.
function facing(low) {
  const m=new THREE.MeshLambertMaterial();
  if(low)return m;
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vNorthWall;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvNorthWall=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 vNorthWall;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      {
        float h=vNorthWall.y;
        float u=vNorthWall.x+.2*vNorthWall.z;
        float streak=.48+.22*sin(u*17.3+.05*h)+.19*sin(u*8.1)+.11*sin(u*31.07);
        float fine=fract(52.982*fract(dot(vNorthWall.xy,vec2(18.689,7.43))))-.5;
        float weather=.024+.25*(1.-smoothstep(.1,1.74,h-.85));
        if(vNorthWall.x< -75.)weather+=.38*smoothstep(20.,24.45,h)+.21*(1.-smoothstep(4.,6.,h));
        float grain=1.-smoothstep(.014,.05,fwidth(u)+fwidth(h));
        diffuseColor.rgb*=1.-streak*weather+.105*grain*fine;
        if(vNorthWall.x < -75.13 && vNorthWall.z> -1.75) {
          vec2 pitch=h<3.968?vec2(2.069,.723):vec2(1.693,.888);
          vec2 p=vec2(vNorthWall.x+93.79,h-3.968)/pitch;
          vec2 d=abs(fract(p+.5)-.5)*pitch;
          vec2 px=max(fwidth(p)*pitch,vec2(.003));
          vec2 lines=(1.-smoothstep(vec2(0.),.01+px,d))*min(vec2(1.),.014/px);
          diffuseColor.rgb*=1.-.33*max(lines.x,lines.y);
        } else if(vNorthWall.x < -75. && vNorthWall.z< -1.75 && h<24.34){
          vec2 brick=vec2(vNorthWall.z/.235,h/.081);
          brick.x+=.5*mod(floor(brick.y),2.);
          vec2 joint=abs(fract(brick+.5)-.5);
          float mortar=1.-smoothstep(.016,.09,min(joint.x*2.,joint.y));
          diffuseColor.rgb+=vec3(.11,.095,.07)*mortar*(1.-smoothstep(.035,.11,fwidth(vNorthWall.z)+fwidth(h)));
        } else if(vNorthWall.z < -23. && h < 32. && vNorthWall.x> -76.){
          // Unglazed olive-green mosaic between laboratory windows.
          float mosaic=smoothstep(.475,.50,max(abs(fract(u*13.)-.5),abs(fract(h*9.)-.5)));
          diffuseColor.rgb+=vec3(.084)*mosaic*grain;
        }
      }
    `);
  };
  return m;
}

export function buildQueensGateNorth(world,data) {
  const group=new THREE.Group();
  group.name='Queen’s Gate · Blackett and Huxley';
  const e=data.entrances.find(d=>d.n==='Huxley Building');
  if(!e)return group;
  group.position.set(e.x,0,e.z); group.rotation.y=e.a;
  const low=world.quality==='low', c=Math.cos(e.a),s=Math.sin(e.a);
  const at=(u,v)=>[e.x+u*c+v*s,e.z-u*s+v*c];
  const grade=(u,v)=>world.heightAt(...at(u,v));
  const wall=[],posts=[],wheels=[],windows=[];
  const t=new THREE.Object3D();
  const put=(batch,col,x,y,z,w,h,d,rz=0,ry=0)=>{
    t.position.set(x,y,z); t.rotation.set(0,ry,rz);
    t.scale.set(w,h,d); t.updateMatrix();
    batch.push([t.matrix.clone(),col]);
  };
  const slab=(...args)=>put(wall,...args);
  const box=(...args)=>put(posts,...args);
  const glass=(col,x,y,z,sx,sy,lit=false)=>windows.push(part(BOX,roomPane(col,lit),{x,y,z,sx,sy,sz:.042}));
  function block(u,v,w,d,top) {
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at(u+a*w/2,v+b*d/2)),-3,top);
  }
  function beam(col,u,v,x1,y1,x2,y2,w,angle=0) {
    put(posts,col,u+(x1+x2)*.5*Math.cos(angle),(y1+y2)*.5,v-(x1+x2)*.5*Math.sin(angle),
      Math.hypot(x2-x1,y2-y1)+w*.5,w,w,Math.atan2(y2-y1,x2-x1),angle);
  }

  // Blackett. Offset the end slightly from the local Huxley axes to meet
  // the north wing below its overhanging roof. No windows on the end wall.
  const north=-93.79,south=-75.17,w=south-north,centre=(north+south)*.5;
  slab('#878580',centre,12.41,-1.582,w,23.94,.433);
  for(let j=0;j<27;j++){
    const first=j<4, base=first?1.076+j*.723:3.968+(j-4)*.888;
    const h=first?.723:.888;
    const n=first?9:11;
    for(let i=0;i<n;i++){
      const u=north+(i+.5)*w/n;
      const colour=(first?['#545860','#555b61','#5d5f61','#5b5d62']:
        ['#d3cec3','#cec9be','#d4cfc4','#d0cbbf'])[(i+j*3+Math.floor(i*j/7))%4];
      slab(colour,u,base+h/2,-1.339,w/n,h,.073);
    }
  }
  slab('#686763',centre,3.956,-1.318,w,.056,.123);
  slab('#aaa598',centre,24.331,-1.23,w+.24,.133,.48);
  slab('#d8d5cb',centre,24.481,-1.06,w+.53,.181,1.176);
  slab('#565557',centre,24.601,-1.019,w+.59,.061,1.26);
  block(centre,-1.55,w,.491,24.5);
  // The lower court wall shares its openings with the Blackett foyer.
  // Keep the full static elevation when the interior is not installed.
  const back=-75.192;
  // Keep the court face continuous. Below the theatre ceiling the brick
  // stops at the inner edge of the wall collider, leaving the rooms clear.
  const ceiling=7.82;
  const open=data.blackett;
  if(open){
    slab('#965849',-75.3105,12.491,-3.644,.288,23.662,3.766);
    slab('#965849',-75.3105,(ceiling+24.322)/2,-14.571,.288,24.322-ceiling,18.63);
  }else slab('#965849',-75.3105,12.491,-12.78,.288,23.662,22.038);
  slab('#965849',-77.274,(ceiling+24.322)/2,-12.78,3.639,24.322-ceiling,22.038);
  slab('#918c7f',-75.247,24.331,-12.784,.454,.16,22.051);
  for(let k=0;k<6;k++){
    const v=-3.643-3.649*k;
    for(let row=0;row<6;row++){
      if(open&&k>0&&row<2)continue;
      const y=3.245+3.75*row;
      slab(['#9e5941','#9d5a45','#9b5945'][(k+row*2)%3],back,y,v,.178,3.75,3.649);
      if(row<2 && k>=3)continue;
      box('#653928',-75.081,y,v,.116,2.026,1.994);
      box('#e2ded6',-75.013,y,v,.081,1.865,1.871);
      windows.push(part(BOX,roomPane('#4e616d',(k*3+row)%5===2),{x:-74.954,y,z:v,sx:.068,sy:1.717,sz:1.693}));
      box(silver,-74.895,y,v,.06,1.779,.051);
      box(silver,-74.903,y+.374,v,.071,.053,1.743);
      box('#beb4a4',-74.937,y-1.003,v,.412,.109,2.104);
    }
    if(k<3||open)continue;
    box('#3c4245',-75.036,4.249,v,.23,7.345,3.644);
    for(let row=0;row<4;row++){
      for(const d of sides)windows.push(part(BOX,roomPane('#41565d',row===2),{
        x:-74.887,y:1.726+1.764*row,z:v+d*.875,sx:.055,sy:1.622,sz:1.673,
      }));
      box('#848d91',-74.827,.849+1.764*row,v,.147,.077,3.646);
    }
    for(const d of [-1,0,1])box('#777f85',-74.823,4.346,v+d*1.773,.174,7.172,.12);
    for(const d of sides)box(silver,-74.689,1.878,v+d*.131,.084,.652,.037);
  }
  box('#7c807c',-74.525,7.983,-18.241,1.53,.19,11.161);
  if(open)block(-75.162,-7.292,.585,10.938,24.5);
  else block(-75.162,-12.821,.585,21.996,24.5);

  // The tall return beyond the courtyard. Paired aluminium casements,
  // projecting pale piers, green spandrels and deep aluminium sills.
  const span=32.47,pitch=span/10,first=-75.415;
  slab('#b8b9ae',first+span/2,17.91,-24.74,span,35.56,1.106);
  for(let i=0;i<=10;i++){
    const x=first+i*pitch;
    slab('#d3d2c8',x,18.563,-24.018,.347,34.117,.406);
    if(i===10)break;
    const u=x+pitch/2;
    slab('#605d57',u,1.287,-24.072,pitch-.32,1.832,.235);
    for(let k=0;k<9;k++){
      const y=3.168+k*3.71;
      slab(['#93a093','#9ba697','#93a096','#98a297'][(i+k*3)%4],u,y-.208,-24.108,pitch-.35,1.724,.205);
      const yc=y+1.68;
      box('#4b4442',u,yc,-24.059,pitch-.353,2.067,.169);
      for(const side of sides)glass(['#425661','#3c5260','#445a68'][(i+k)%3],u+side*.709,yc,-23.952,1.35,1.911,(i+k+side)%5===0);
      box(metal,u,yc,-23.88,.071,1.944,.088);
      box('#655748',u,yc-1.008,-23.923,pitch-.351,.103,.291);
      if((i+3*k)%7===0)box('#b1afa8',u+.708,yc+.38,-23.919,1.325,1.123,.021);
    }
  }
  slab(concrete,first+span/2,35.504,-24.119,span+.421,.263,1.108);
  block(first+span/2,-24.527,span,1.287,35.5);

  // The low wall follows the OSM line. The return at its south end has
  // a separate pedestrian gate beside the small, dark-roofed lodge.
  function fence(u){return -1.905+(u+51.35)*.0115;}
  for(const [left,right,n] of [[-75.18,-52.42,7],[-50.29,-47.13,1]]){
    const length=(right-left)/n;
    for(let i=0;i<n;i++){
      const u=left+length*(.5+i),v=fence(u);
      const top=2.441+.025*Math.max(0,-u-63);
      slab('#dad6c9',u,(top+.23)*.5,v,length+.012,top-.23,.291);
      box('#857e72',u,top-.058,v,length,.052,.306);
      slab('#c4bdb1',u,top+.042,v,length-.012,.113,.401);
      box('#87867d',u,.913,v,length,.238,.323);
      block(u,v,length,.33,top+.11);
    }
  }
  for(const side of sides){
    const u=-51.35+side*1.098;
    slab('#cecabd',u,2.024,-1.92,.31,2.844,.414);
    box('#616560',u,3.483,-1.92,.368,.106,.468);
  }
  for(let i=-8;i<=8;i++)box(dark,-51.35+i*.107,2.071,-1.95,.033,2.373,.05);
  for(const y of [1.006,1.85,3.188])box(black,-51.35,y,-1.945,1.976,.085,.082);
  box('#1b4063',-51.788,2.27,-1.864,.779,.491,.049);
  for(let i=0;i<3;i++)box('#ddd9cd',-51.788,2.365-i*.084,-1.831,.563-i*.059,.026,.053);
  box(black,-50.247,2.079,-1.698,.163,.271,.078);
  block(-51.35,-1.928,2.417,.371,3.488);
  slab('#554f49',-45.066,1.921,.015,4.125,2.721,.093);
  slab('#333b3a',-45.066,3.317,-2.827,4.412,.168,6.199);
  slab('#44474a',-45.066,3.235,.132,4.477,.209,.433);
  for(let j=0;j<3;j++){
    const u=-45.029+(j-1)*1.173;
    glass('#334547',u,2.421,.084,1.109,1.232,j===1);
    box('#171f20',u-.573,2.421,.135,.062,1.34,.083);
    box('#89877b',u,1.786,.154,1.183,.056,.253);
  }

  // Four rows of Sheffield stands and a sample of occupied spaces.
  // Keep the original yard ground level and leave a path from the gate.
  for(let row=0;row<4;row++){
    const v=-4.61-row*5.498;
    // Leave the apron in front of the three glazed bays for the
    // double doors and picnic tables visible from the concourse.
    const skip=open&&row>=2?7:0;
    for(let j=skip;j<30;j++){
      const u=-73.829+j*.85,y=grade(u,v);
      for(const d of sides)box('#87918e',u,y+.398,v+.424*d,.05,.811,.049);
      box('#889491',u,y+.776,v,.052,.052,.879);
      const n=(j*13+7*row)%11;
      if(n>=(low?2:5))continue;
      const rot=1.023+n*.139,xc=u-.171;
      const rim=low?'#30383a':'#232527';
      const enamel=['#165a6b','#303a4a','#ba4c38','#444b4c','#cdcbc0'][n];
      for(const d of sides){
        put(wheels,rim,xc+d*.53*Math.cos(rot),y+.344,v-d*.53*Math.sin(rot),.327,.327,.327,0,rot);
        if(!low)beam(metal,xc,v,d*.53,y+.068,d*.53,y+.613,.018,rot);
      }
      for(const [a,b,k,l] of [[-.53,.344,-.18,.839],[-.53,.344,-.058,.325],[-.058,.325,.35,.809],[-.18,.839,.35,.809],
         [-.058,.325,-.18,.839],[.53,.344,.31,1.031],[-.291,.878,-.092,.89],[.238,1.018,.414,1.074]]){
        beam(b>.84?black:enamel,xc,v,a,y+b,k,y+l,b>.85?.059:.036,rot);
      }
    }
    block(-61.504+skip*.425,v,25.63-skip*.85,1.433,2.167);
  }

  // The dark base sits forward of the generated inset, except in the
  // reception bay. The level upper band hides the varying pavement grade.
  for(const [a,b,n] of [[-43.01,-11.31,10],[4.906,28.076,7]]){
    const len=(b-a)/n;
    // The first four lower casements now look into the corner lab.
    // Keep the bars, sill and outer joints exactly in the street plane.
    const windows=data.cloreCut&&a<0?4:0,cut=a+len*windows;
    slab('#282b2d',(cut+b)*.5,1.617,-.596,b-cut,4.269,1.368);
    block((cut+b)*.5,-.585,b-cut,1.35,5.21);
    if(windows)block((a+cut)/2,.094,cut-a,.211,5.21);
    for(let i=0;i<n;i++){
      const u=a+len*(i+.5),y=2.471;
      for(let j=0;j<3;j++){
        const x=u+(j-1)*len/3;
        for(let k=0;k<4;k++){
          if(i<windows&&j===1&&k>=1)continue;
          slab(['#454748','#4a4a4c','#444649','#48494b'][(i+j+3*k)%4],x,.738+k*.893,.125,len/3,.893,.097);
        }
        if(i<windows&&j===1){
          slab('#494a49',x,1.573,.125,len/3,.782,.097);
          slab('#454748',x,3.422,.125,len/3,.877,.097);
        }
      }
      slab('#c9c6bd',u,4.587,.052,len-.013,1.456,.354);
      slab('#958e82',u,3.861,.101,len,.065,.267);
      if(i>=windows){
        box('#252a2d',u,y,.179,1.113,1.143,.107);
        glass('#30454c',u,y,.236,.948,.951,i%4===0);
      }
      for(const d of sides){
        box('#aaada8',u+d*.511,y,.242,.061,1.075,.117);
        box('#c4c4bb',u,y+d*.514,.248,1.063,.055,.104);
      }
      for(let j=-3;j<=3;j++)box(silver,u+j*.13,y,.328,.027,.994,.028);
      for(const d of sides)box(silver,u,y+d*.178,.334,1.012,.023,.031);
      slab('#a3a29b',u,y-.591,.272,1.202,.093,.377);
    }
    for(const x of [a+.127,b-.127])slab('#525352',x,1.974,.144,.248,3.706,.118);
  }

  // Aluminium rails and a dark reveal along the first row of 45 windows.
  // Carry the lower course right across the recessed doorway and porch.
  for(let j=0;j<45;j++){
    const u=-7.455+(j-22)*1.55;
    const tint=['#45494e','#42484b','#484d50','#41464a'][(j*3)%4];
    box(tint,u,5.928,.088,1.283,.542,.047);
    box('#938d7c',u,6.199,.123,1.303,.063,.196);
    box('#aaa79f',u,7.288,.099,1.279,.052,.106);
    if(j%9===1||j%7===3){
      const h=.251+.225*((j*3)%5);
      box(j%3===0?'#d5d2c8':'#bcbebd',u,8.302-h/2,.056,1.218,h,.048);
      box('#787c7a',u,8.308-h,.093,1.227,.043,.036);
      if(!low)for(let k=1;k<h/.061;k++)box('#a1a2a0',u,8.3-k*.061,.086,1.204,.009,.011);
    }
  }

  function add(geometry,material,list,name,shadow){
    const mesh=new THREE.InstancedMesh(geometry,material,list.length);
    list.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new THREE.Color(col));});
    mesh.name=name; mesh.receiveShadow=true; mesh.castShadow=shadow&&!low;group.add(mesh);
  }
  const body=new THREE.MeshLambertMaterial();
  add(BOX,facing(low),wall,'Blackett end and Huxley plinth',true);
  add(BOX,body,posts,'Queen’s Gate · sills, rails and cycle stands',false);
  add(new THREE.TorusGeometry(1,.071,low?3:4,low?10:16),body,wheels,'Blackett · cycle wheels',false);
  const panes=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffdb99',emissiveIntensity:0}),low);
  const glazing=new THREE.Mesh(mergeParts(windows),panes);
  glazing.name='Queen’s Gate · court and basement windows';
  glazing.receiveShadow=true;
  group.add(glazing);
  world.nightHooks.push(n=>{panes.emissiveIntensity=n*.47;});
  return group;
}

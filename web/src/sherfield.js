// Level 2 of Sherfield. The passage has open air on the north, apart from
// the EEE vestibule, the Penney laboratory, ACEX and the Union stores.
// Distances in metres. See docs/sherfield.md for the photographs and plans.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, ringOf, insetRing } from './geom.js';

const EAST = [43.5,-57.7], WEST = [-122.05,-38.75], TURN = [-144.2,-36.228];
const BLUE='#15447b', ALLOY='#a9b0b3', DARK='#27333b', CREAM='#dfdfda', PINK='#bf235c';
const length = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Clear widths of the paired doors in metres. u is the distance from EEE.
// The east pair are immediately left of Pizza Pi when facing into Sherfield.
const EAST_ENTRY={u:49.65,outer:1.22,inner:1.34,east:true};
const WEST_ENTRY={u:123.01,outer:1.54,inner:1.54,east:false};
const LOBBY=1.53, OUTER=2.84, INNER=6.47, REAR=12.64, AISLE=1.893;

// Cut just this storey. Exported roof outlines otherwise collide all the
// way down to the street, even in the middle of the lobby. Retain the map,
// the complete ground floor and the upper volumes.
function entrances(data,b,Y) {
  const station=basis({Y},EAST,WEST);
  const xy=(u,d)=>{const {x,z}=station.at(u,0,-d);return [x,z];};
  const shell=b.r[0].slice(), walls=b.r[0].slice();
  const cut=[],limits=[];
  for(const {u,outer,inner} of [WEST_ENTRY,EAST_ENTRY]) {
    for(const s of [1,-1]) {
      const jamb=(w,d)=>xy(u+s*w,d);
      const extent=s===1?4.86:LOBBY+.24;
      const back=[jamb(extent,6.15),jamb(extent,REAR+.42)];
      const side=[jamb(outer/2,2.58),jamb(outer/2,3.08),jamb(LOBBY,3.08),
        jamb(LOBBY,INNER-.82),jamb(inner/2,INNER-.82),jamb(inner/2,INNER+.16),
        jamb(LOBBY,INNER+.16),jamb(LOBBY,REAR-.17)];
      cut.push(...(s>0?back:back.reverse()));
      limits.push(...(s>0?side:side.reverse()));
    }
  }
  shell.splice(2,4,-123.34,-31.15,...cut.flat(),28.61,-48.89);
  walls.splice(2,4,...xy(167.7,2.58),...limits.flat(),...xy(15.82,2.58));
  if(data.colliders) {
    const outlines=data.buildings.filter(x=>x.fs===b.fs).map(x=>x.r[0]);
    const lo=Y-.45,hi=Y+3.17;
    data.colliders=data.colliders.flatMap(c=>{
      if(!outlines.some(r=>r.length===c.p.length && r.every((v,i)=>c.p[i]===v))) return [c];
      return [{...c,h:lo-c.b},{...c,b:hi,h:c.h+c.b-hi}];
    });
    data.colliders.push({p:walls,b:lo,h:hi-lo});
  }
  return shell;
}

// Retain the footprints for ground-level collision, place lookup and the map.
// The former north walls and exported roof outlines crossed the entire
// walkway at head height. The southern façade and upper labs stay continuous.
export function prepareSherfield(data,Y) {
  // The short link to William Penney is a spur across this same deck. A
  // second bridge here would carry handrails across the main path.
  if (data.walkways) data.walkways=data.walkways.filter(({p})=>
    !(p[0]===-2.4 && p[1]===-51.9 && p[2]===-3 && p[3]===-55.4));
  for (const b of data.buildings) {
    if (b.walkwayShell) continue;
    const r=b.r[0], name=data.facades?.[b.fs]?.name;
    if (name==='ACE Extension') {
      // Lift the ACEX threshold behind the new six-step lobby. The roof
      // raster traced a diagonal across the passage on its lowest two layers.
      const at=r.findIndex((x,i)=>i%2===0 && x===-35.8);
      if (at>=0 && r[at+1]===-48.7) {
        const inset=r.slice();
        inset.splice(at,4,-36.57,-54.87,-42.73,-54.23);
        b.walkwayShell=[{...b,h:Y-.17-b.b},{...b,r:[inset],m:Y-.17-b.b}];
      }
      if (at>=2 && r[at+1]===-49.3) {
        const inset=r.slice();
        inset.splice(at-2,8,-39.54,-55.38,-42.67,-54.98);
        b.walkwayShell=[{...b,r:[inset]}];
      }
    } else if (b.m) continue;
    else if (name==='Sherfield Building' && (r[0]===-121 || r[0]===-122)) {
      const ground=insetRing(ringOf(r),2.2);
      const underside=Y-.5-b.b, ceiling=Y+3.24-b.b;
      b.walkwayShell=[
        {...b,h:underside,r:ground?[ground.flat()]:b.r},
        {...b,m:underside,h:Y-.16-b.b,w:0},
        {...b,m:ceiling},
      ];
      if (r[0]===-121) {
        const core=entrances(data,b,Y);
        b.walkwayShell.push({...b,r:[core],m:Y-.16-b.b,h:ceiling});
      }
    } else if (r[0]===-41.9 && r[1]===-48 && r.length===8) {
      // The shop floor projects over the road, leaving the older lower storey.
      b.walkwayShell=[{...b,h:Y-.22-b.b}];
    }
  }
}

// One atlas for the projecting signs, glazed doors, wayfinding, notices and
// eight display panels. Artwork is drawn here, not copied from the photographs.
function artwork(labels) {
  const sheet=document.createElement('canvas');
  sheet.width=2048; sheet.height=2048;
  const g=sheet.getContext('2d'), rects=new Map();
  function fill(x,y,w,h,colour) {
    g.fillStyle=colour; g.fillRect(x,y,w,h);
  }
  function line(text,x,y,w,size,ink='#ffffff',weight=600) {
    g.font=weight+' '+size+'px Arial, sans-serif';
    g.fillStyle=ink; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,x,y,w);
  }
  const names=[...new Set(labels.map(l=>l.id).filter(k=>typeof k==='string'))];
  names.forEach((name,i)=>{
    const x=i%2*1024, y=Math.floor(i/2)*88;
    fill(x,y,1024,88,labels.find(l=>l.id===name).ink);
    line(name,x+512,y+47,945,61);
    // Crop short signs to their actual aspect ratio.
    const w=Math.min(1024,g.measureText(name).width+92);
    rects.set(name,[x+(1024-w)/2,y,w,88]);
  });
  const events=[['SUMMER','BALL','South Kensington'],['CLUBS +','SOCIETIES','Get involved'],
    ['SPORT','IMPERIAL','Move more'],['RESEARCH','SEMINAR','Data Science Institute'],
    ['MUSIC','AT LUNCH','Free concerts'],['CAREERS','FAIR','Imperial College London']];
  for (let i=0;i<6;i++) {
    const x=320*i, y=1312;
    fill(x,y,320,480,['#10174f','#bf2951','#2c5191','#003850','#561b60','#007980'][i]);
    for(let j=0;j<19;j++) {
      g.beginPath(); g.lineWidth=3;
      g.strokeStyle=['#fc8da5','#ffd551','#a8deee'][i%3];
      g.arc(x+156+18*Math.sin(j*.18+i),y+170,13+j*6,.42*j+i,.42*j+i+4.8);
      g.stroke();
    }
    line(events[i][0],x+160,y+332,280,42);
    line(events[i][1],x+160,y+378,280,44);
    line(events[i][2],x+160,y+438,280,23,'#f4f2dd',400);
    rects.set(i,[x,y,320,480]);
  }
  for (let i=0;i<8;i++) {
    const x=i*256;
    fill(x,1792,256,256,'#083261');
    for(let j=0;j<10;j++) for (let k=0;k<9;k++) {
      const n=(i*9+j)*.33+k*.38;
      g.beginPath();
      for (let q=0;q<6;q++) {
        const a=q*Math.PI/3;
        g.lineTo(x+j*27+17*Math.cos(a),1808+k*31+(j%2)*15+17*Math.sin(a));
      }
      g.closePath();
      g.fillStyle=['#26447c','#f6c441','#05a7c9','#917abb','#e02d74','#0976ac'][Math.floor(2.99+2.98*Math.cos(n))];
      g.fill(); g.strokeStyle='#102748'; g.lineWidth=1.8; g.stroke();
    }
    fill(x+7,1892,242,55,'#102c56');
    line(['IMPERIAL','DATA','SCIENCE','•','DISCOVER','CONNECT','EXPLORE','IMPERIAL'][i],x+128,1921,205,32);
    rects.set(10+i,[x+7,1805,242,230]);
  }
  // Two narrow panels share the spare strip beside the event posters.
  fill(1920,1312,128,166,'#dce1dd');
  fill(1928,1320,112,151,'#18416e');
  line('♿︎',1984,1360,96,66);
  line('PRESS',1984,1416,91,22);
  line('TO OPEN',1984,1451,102,21);
  rects.set(20,[1920,1312,128,166]);
  fill(1920,1484,128,204,'#123960');
  line('SHERFIELD',1984,1506,106,16);
  line('2',1984,1577,90,105);
  fill(1932,1632,104,2,'#b9d8e6');
  line('WALKWAY',1984,1659,104,16);
  rects.set(21,[1920,1484,128,204]);
  // West stairwell directory. Six floors, in descending order. It sits
  // beneath the text rows, in the blank strip above the event posters.
  fill(0,1144,148,168,'#123960');
  line('SHERFIELD',74,1156,128,15);
  const floors=['Blyth Centre','ICT Help Desk','Student Hub','Walkway','Queen’s Tower','Printroom'];
  for (let i=0;i<floors.length;i++) {
    const y=1178+22*i;
    if(i===3) fill(3,y-11,142,22,'#047f9e');
    line(String(5-i),16,y,18,18);
    line(floors[i],84,y,107,14,'#f3f3ef',500);
  }
  rects.set(22,[0,1144,148,168]);
  const pos=[],uv=[];
  for (const {id,x,y,z,w,h,a} of labels) {
    const [u,v,r,s]=rects.get(id);
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      pos.push(x+(i-.5)*w*Math.cos(a),y+(j-.5)*h,z-(i-.5)*w*Math.sin(a));
      uv.push((u+3+i*(r-6))/2048,1-(v+3+(1-j)*(s-6))/2048);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const map=new THREE.CanvasTexture(sheet);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=8;
  geo.computeVertexNormals();
  return new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.67}));
}

// Per-fragment tile joints fade to their average at oblique angles. The
// northern edge receives cool daylight, the shop side picks up warm bounced
// light. The fixed pool positions follow the actual globes beneath the soffit.
function finish(Y) {
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=> 'sherfield-gallery-v2';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walkLevel={value:Y};
    const decl='varying vec3 vWalk;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vWalk=position;');
    shader.fragmentShader='uniform float walkLevel;\n'+decl+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 p = vWalk.xz-vec2(43.5,-57.7);
      vec2 uv=vec2(dot(p,vec2(-.99351,.11373)),dot(p,vec2(-.11373,-.99351)));
      float h=vWalk.y-walkLevel;
      float daylight=smoothstep(-2.8,2.9,uv.y);
      float wash=pow(.5+.5*cos((uv.x-1.4)*1.01342),3.)*exp(-.37*uv.y*uv.y);
      vec2 grid=uv*vec2(1./.61,1./.46);
      vec2 fw=max(fwidth(grid),vec2(.001));
      vec2 gap=abs(fract(grid+.5)-.5);
      vec2 joints=(1.-smoothstep(vec2(.005),vec2(.009)+fw,gap))*min(vec2(1.),.012/fw);
      float grain=fract(52.982*fract(dot(floor(uv*125.+h*90.),vec2(.06711,.005837))));
      vec3 lightBounce=vec3(.36,.32,.30)+vec3(.12,.18,.25)*daylight;
      if(abs(h)<.04) {
        float tile=fract(52.982*fract(dot(floor(grid),vec2(.06711,.005837))));
        float d=abs(uv.y);
        float band=1.-smoothstep(.065,.084,abs(d-2.18));
        float pillarDist=length(vec2(mod(uv.x-17.05+3.725,7.45)-3.725,d-2.17));
        float shadow=(1.-smoothstep(.32,.79,pillarDist))*.36*step(15.8,uv.x)*step(uv.x,162.);
        float spill=max(0.,.2*cos(.844*uv.x+.2))*daylight*step(15.8,uv.x)*
          (1.-smoothstep(37.5,40.,uv.x)+smoothstep(105.,108.,uv.x));
        diffuseColor.rgb*=1.-shadow+spill;
        float edge=1.-.34*smoothstep(1.95,2.68,d);
        diffuseColor.rgb*=edge*(.95+.12*tile-.6*max(joints.x,joints.y)-.23*band);
        lightBounce+=vec3(.32,.27,.21)*wash;
      } else if(h>2.63 && h<3.28) {
        float rim=1.-.22*smoothstep(1.8,2.87,abs(uv.y));
        diffuseColor.rgb*=rim;
        lightBounce+=vec3(.24,.22,.17)*wash;
      }
      float baseDark=mix(.53,1.,smoothstep(.0,.35,h));
      if(abs(uv.y)>1.74&&h>.08&&h<3.2) {
        float downlight=pow(.5+.5*cos((uv.x-1.4)*1.01342),2.);
        diffuseColor.rgb*=.91+.11*downlight-.16*smoothstep(2.37,3.2,h);
      }
      // Dark ribbed entrance mat, reflected ceiling panels in the foyer
      // floor, and rough directional highlights in the stainless lift doors.
      float across=min(abs(uv.x-49.65),abs(uv.x-123.01));
      float depth=-uv.y;
      if(across<1.57 && depth>2.5) {
        float pool=.5+.5*cos((depth-4.2)*2.617994);
        float corner=smoothstep(1.12,1.54,across);
        float lateral=1.-.19*corner;
        vec3 eye=normalize(cameraPosition-vWalk);
        float reveal=1.-smoothstep(.0,.22,min(abs(depth-6.47),abs(depth-2.84)));
        diffuseColor.rgb*=lateral*(1.-.28*reveal*corner);
        lightBounce+=vec3(.29,.27,.23)*pool;
        if(abs(h)<.04) {
          diffuseColor.rgb*=1.77*(1.-.29*smoothstep(12.,12.46,depth));
          if(across<1.08 && depth>2.98 && depth<4.80) {
            diffuseColor.rgb*=1.21+.23*sin(depth*79.)+.44*grain;
          } else {
            float streak=pow(1.-abs(eye.y),2.)*(1.-smoothstep(.06,.69,across));
            lightBounce+=vec3(1.1,1.,.86)*streak*(.36+pool);
          }
        } else if(depth>12.40 && depth<12.51 && h<2.087 && across<.61) {
          float shift=across+.23*dot(eye.xz,vec2(-.99351,.11373));
          float strip=exp(-51.*pow(abs(shift-.29),2.));
          float brushed=fract(279.7*fract(floor(h*410.)*.02318));
          float seam=smoothstep(.008,.016,across)*(1.-smoothstep(.564,.605,across));
          diffuseColor.rgb*=mix(.18,.63+.13*brushed+.53*strip,seam);
        }
        if(h>2.68 && h<2.74) {
          vec2 seams=abs(fract(vec2(across,depth)/.6+.5)-.5);
          diffuseColor.rgb*=.79+.21*smoothstep(.009,.029,min(seams.x,seams.y));
        }
      }
      if(uv.x<15.82) {
        // Allow daylight to enter from the two ends of the short passage.
        float direct=max(1.-smoothstep(-5.37,1.72,uv.x),smoothstep(11.6,16.15,uv.x));
        float reveal=abs(uv.y-1.85*(1.-smoothstep(-3.8,.0,uv.x)));
        float edge=1.-.34*smoothstep(1.73,2.43,reveal);
        lightBounce*=.28+.64*direct;
        diffuseColor.rgb*=mix(.341,.893,direct)*edge;
        if(abs(h)<.04) {
          diffuseColor.rgb*=1.16+.23*direct;
          vec3 eye=normalize(vWalk-cameraPosition);
          float glare=pow(max(0.,1.-abs(eye.y)),3.)*(1.-smoothstep(.3,2.,reveal));
          lightBounce+=vec3(.44,.431,.398)*glare;
        }
      }
      diffuseColor.rgb*=(.966+.068*grain)*baseDark;
      totalEmissiveRadiance+=diffuseColor.rgb*lightBounce;
    `);
  };
  return mat;
}

// An analytic reflection from the opposite row of piers and the line of
// globe lights. The point of reflection moves with the eye. A shallow angle
// catches more reflection while a frontal view reveals the actual fittings.
function windows(Y) {
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.22,depthWrite:false});
  mat.customProgramCacheKey=()=> 'sherfield-windows-v1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walkLevel={value:Y};
    const decl='varying vec3 vPane;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vPane=position;');
    shader.fragmentShader='uniform float walkLevel;\n'+decl+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 toPane=normalize(vPane-cameraPosition);
      vec2 along=vec2(-.99351,.11373), across=vec2(-.11373,-.99351);
      vec2 coord=vPane.xz-vec2(43.5,-57.7);
      float u=dot(coord,along), v=dot(coord,across), h=vPane.y-walkLevel;
      float angle=clamp(abs(dot(toPane.xz,across)),.045,1.);
      float fresnel=pow(1.-angle,2.8);
      float width=abs(v);
      vec2 ray=vec2(dot(toPane.xz,along),toPane.y)/angle;
      vec2 opposite=vec2(u,h)+ray*(width+2.17);
      float post=abs(mod(opposite.x-17.05+3.725,7.45)-3.725);
      float window=step(0.,opposite.y)*step(opposite.y,3.14);
      vec3 reflected=mix(vec3(.11,.13,.165),vec3(.59,.72,.8),window);
      vec3 paint=opposite.x<65.?vec3(.033,.131,.27):vec3(.36,.014,.12);
      float activeRow=step(15.8,opposite.x)*step(opposite.x,162.);
      reflected=mix(reflected,paint,activeRow*(1.-smoothstep(.22,.31,post))*window);
      reflected=mix(reflected,vec3(.84,.78,.70),smoothstep(3.08,3.20,opposite.y));
      vec2 centre=vec2(u,h)+ray*width;
      float glow=length(vec2(mod(centre.x-1.4+3.1,6.2)-3.1,centre.y-2.96));
      reflected+=vec3(.98,.88,.65)*(1.-smoothstep(.1,.31,glow));
      diffuseColor.rgb=mix(diffuseColor.rgb,reflected,.68);
      diffuseColor.a=(.118+.32*fresnel)*(u>166.62?.69:1.);
    `);
  };
  return mat;
}

// u west from EEE, v north across the deck. Labels face the aisle by default.
function basis(ctx,start,end) {
  const {Y}=ctx, L=length(start,end), c=(end[0]-start[0])/L,s=(end[1]-start[1])/L;
  const a=Math.atan2(-s,c);
  const at=(u,h,v)=>({x:start[0]+c*u-s*v,y:Y+h,z:start[1]+s*u+c*v});
  const box=(hex,u,h,v,w,t,d,list=ctx.walls,rot=0)=>
    list.push(part(BOX,hex,{...at(u,h,v),ry:a+rot,sx:w,sy:t,sz:d}));
  function sign(id,u,h,v,w,t,ink=BLUE,angle=v>0?Math.PI:0) {
    ctx.labels.push({...at(u,h,v),id,w,h:t,ink,a:a+angle});
  }
  function path(from,to,hw,passage=true) {
    const p=at(from,0,0), q=at(to,0,0), mid=at((from+to)/2,0,0);
    if(passage) ctx.world.addPassage([p.x,p.z],[q.x,q.z],hw,Y+2.65,Y-.45);
    ctx.world.addPlatform({...mid,a:-a,hu:(to-from)/2+.045,hv:hw+.07,minY:Y-.45});
    const inside=(x,z,pad=0)=> {
      const dx=x-start[0],dz=z-start[1],u=c*dx+s*dz;
      return u>=from-pad && u<=to+pad && Math.abs(-s*dx+c*dz)<=hw+pad;
    };
    ctx.path.push(inside);
    return inside;
  }
  function spur(u) {
    const p=at(u,0,0), q=at(u,0,-1);
    return basis(ctx,[p.x,p.z],[q.x,q.z]);
  }
  return {...ctx,at,box,sign,path,spur,L,a};
}

function ceiling(f,start,end,h) {
  const {box,glow,at,low}=f;
  const w=end-start,mid=(end+start)/2;
  box('#d7d7cf',mid,h+.071,0,w,.142,6.2);
  for(let v=-2.75;v<=2.8;v+=.68) box('#a6a8a5',mid,h-.007,v,w,.014,.018);
  for(let u=start;u<end;u+=3.1) box('#aaaead',u,h-.012,0,.021,.023,5.87);
  for(let u=1.4;u<end;u+=6.2) {
    if(u<start) continue;
    box('#878886',u,h-.045,0,.16,.088,.16);
    glow.push(part(new THREE.SphereGeometry(.196,low?8:14,low?5:8),'#fff5d9',at(u,h-.204,0)));
    if(!low) {
      box(ALLOY,u,h-.041,1.44,.31,.069,.22);
      box('#f4f4e6',u,h-.081,1.44,.26,.024,.18,glow);
    }
  }
}

function railing(f,start,end) {
  const {box,low}=f;
  const n=Math.ceil((end-start)/1.55),bay=(end-start)/n;
  for(const h of [.16,1.04,1.15]) box(BLUE,(start+end)/2,h,2.56,end-start,.053,.06);
  box('#84a2b9',(start+end)/2,1.178,2.555,end-start,.012,.05);
  box('#777c80',(start+end)/2,.066,2.65,end-start,.132,.24);
  for(let i=0;i<=n;i++) {
    box(BLUE,start+bay*i,.584,2.56,.054,1.14,.066);
    if(i===n) continue;
    const count=low?7:12;
    for(let k=1;k<count;k++) box('#365882',start+bay*(i+k/count),.6,2.56,.019,.883,.022);
  }
}

function wayfinding(f,u,west,east) {
  const {box,sign}=f;
  box(DARK,u,2.635,0,.103,.446,2.73);
  for(const s of [-1,1]) box(ALLOY,u,3,s*1.15,.027,.34,.027);
  sign(west,u-.054,2.635,0,2.67,.401,DARK,-Math.PI/2);
  sign(east,u+.054,2.635,0,2.67,.401,DARK,Math.PI/2);
}

function notices(f,u,side,count,depth=2.57) {
  const {box,sign}=f;
  box(ALLOY,u,1.45,depth*side,count*.71+.15,1.23,.081);
  box('#444a4d',u,1.45,(depth-.05)*side,count*.71+.08,1.164,.034);
  for (let i=0;i<count;i++) sign((i+Math.round(u))%6,u+.71*(i-(count-1)/2),1.45,(depth-.08)*side,.671,1.01);
}

// Each shop has a recessed interior some metres behind the glazing. Keep
// displays, tables, lamps and the ACEX stairs visible through the doors.
function frontage(f,s,start,end,door,name,ink=BLUE,type='foyer') {
  const {box,sign,glass,glow,low}=f;
  const m=(start+end)/2,w=end-start, penney=type==='lab';
  const put=(hex,u,h,v,x,y,z,list)=>box(hex,u,h,s*v,x,y,z,list);
  const back=s===1&&penney?3.38:5.78;
  const depth=back-2.66;
  put(type==='food'?'#997252':'#455467',m,1.5,back,w,3.2,.09);
  put('#b8b4ac',m,-.069,2.66+depth*.5,w,.13,depth);
  put('#c6c5c2',m,2.882,2.66+depth*.5,w,.14,depth);
  for(const u of [start,end]) put('#889296',u,1.46,2.66+depth*.5,.083,2.99,depth);
  put(DARK,m,2.83,2.738,w,.719,.24);
  put('#91979b',m,2.41,2.691,w,.088,.19);
  put('#646c72',m,.067,2.68,w,.129,.161);
  const titleWidth=Math.min(w-.2,Math.max(3.06,name.length*.211));
  put(ink,door,2.729,2.582,titleWidth,.481,.149);
  sign(name,door,2.733,s*2.503,titleWidth-.086,.408,ink);
  for(const [a,b] of [[start,door-.967],[door+.967,end]]) {
    if (b-a<.1) continue;
    const n=Math.ceil((b-a)/1.65),span=(b-a)/n;
    for(let i=0;i<n;i++) {
      const u=a+span*(i+.5);
      put(ALLOY,u-span/2,1.23,2.68,.058,2.4,.141);
      put('#6592a0',u,1.26,2.701,span-.042,2.282,.022,glass);
      for(const h of [.99,1.11]) put('#bccac7',u,h,2.675,span-.128,.023,.01);
      if(!low) put(DARK,u,2.14,2.68,span,.036,.074);
    }
  }
  for (const offset of [-.97,0,.97]) put(BLUE,door+offset,1.182,2.646,.093,2.364,.16);
  for(const sd of [-1,1]) {
    put('#7293a7',door+.48*sd,1.204,2.67,.88,2.307,.018,glass);
    put('#bdbcb7',door+.48*sd,.154,2.631,.91,.282,.068);
    put(BLUE,door+.48*sd,1.018,2.628,.91,.087,.055);
    put(CREAM,door+.148*sd,1.167,2.52,.043,.56,.057);
    for(const h of [.93,1.4]) put(ALLOY,door+.148*sd,h,2.56,.046,.044,.13);
  }
  put('#37434a',door,.008,2.34,2.12,.016,.67);
  put(DARK,door+1.11,1.23,2.551,.145,.232,.082);
  put('#82e2be',door+1.11,1.28,2.504,.084,.037,.016,glow);
  if(type==='steps') {
    for(let i=0;i<6;i++) {
      put('#aba9a5',door,.079*(i+1),3.02+i*.31,2.89,.158*(i+1),.316);
      put('#dfc552',door,.158*(i+1),2.891+i*.31,2.89,.019,.061);
    }
    put(CREAM,door,1.91,5.53,3.25,1.87,.18);
    return;
  }
  if (penney) return;
  const n=Math.max(1,Math.floor(w/2.2));
  for(let i=0;i<n;i++) {
    const u=start+w*(i+.5)/n;
    put('#f9eaca',u,2.755,4.22,1.24,.04,.21,glow);
    if(Math.abs(u-door)<1.14) {
      put('#1c2b35',u,1.154,back-.07,1.8,2.33,.083);
      put(ALLOY,u,1.154,back-.16,.092,2.33,.067);
      continue;
    }
    if(type==='store') {
      for (let j=0;j<4;j++) {
        put('#dad0c2',u,.33+.487*j,3.594,2.24,.055,.42);
        const items=low?4:8;
        for(let k=0;k<items;k++) {
          const col=['#da9349','#166185','#cc525b','#b6c1bf','#212f4c','#eaefe3'][(3*i+2*j+5*k)%6];
          put(col,u+(k-(items-1)*.5)*2.16/items,.514+.487*j,3.6,1.9/items,.31,.316);
        }
      }
    } else if (type==='food') {
      put('#745037',u,.461,3.58,w/n,.92,.76);
      put('#d8d7d2',u,.948,3.56,w/n,.072,.86);
      put('#1b2831',u,1.831,5.67,1.84,.94,.077);
      const pizza=name==='Pizza Pi' && i===0;
      if(pizza) sign(name,u,1.961,s*5.619,1.58,.469,ink);
      for(let j=0;j<(pizza?2:6);j++) put('#c3b5a6',u,1.55+j*.108,5.614,1.28+.23*Math.sin(j*7),.024,.025);
      put('#2a383e',u+.32,1.17,3.61,.519,.316,.11);
      put('#343b3c',u+.32,1,3.61,.084,.161,.15);
    } else if(type==='dining') {
      put('#c59b77',u,.766,4.15,1.42,.061,.91);
      put(ALLOY,u,.374,4.15,.113,.747,.12);
      for(const j of [-1,1]) {
        put('#993e45',u+j*.35,.453,3.51,.399,.1,.432);
        put('#bf6353',u+j*.35,.683,3.32,.39,.483,.06);
        put(ALLOY,u+j*.35,.236,3.51,.09,.461,.09);
      }
    } else {
      put('#aea99d',u,1.55,4.5,.484,3.1,.44);
      put('#7c8b90',u+.74,.437,4,.91,.872,.54);
    }
  }
}

// Between the two lobbies the floor-to-ceiling display windows continue
// past the noticeboards. These are fixed lights, not additional entrances.
function galleryWindows(f,a,b) {
  const {box,glass,glow}=f;
  const mid=(a+b)/2,w=b-a,n=Math.ceil(w/1.54),span=w/n;
  box('#867e72',mid,1.38,-5.64,w,2.8,.14);
  box('#86807b',mid,-.052,-4.21,w,.1,3.08);
  box(CREAM,mid,2.81,-4.21,w,.16,3.08);
  box('#3b4548',mid,2.82,-2.735,w,.74,.23);
  box('#a9afae',mid,2.416,-2.68,w,.09,.155);
  box('#687071',mid,.085,-2.68,w,.166,.156);
  for(let i=0;i<n;i++) {
    const u=a+(i+.5)*span;
    box(ALLOY,u-span*.5,1.23,-2.68,.055,2.46,.14);
    box('#86a0a7',u,1.26,-2.7,span-.05,2.25,.018,glass);
    for(const h of [.94,1.02]) box('#d5d8d2',u,h,-2.675,span-.086,.027,.01);
    box('#bc956b',u,.488,-3.8,span-.028,.081,.62);
    box('#684f39',u,.217,-3.8,.1,.44,.58);
    if(i%2===0) box('#f9ebc8',u,2.71,-4.06,.23,.049,.98,glow);
  }
}

function sherfieldLobby(f,entry) {
  const {u,outer,inner,east}=entry;
  const {box,glass,glow,sign,low}=f, branch=f.spur(u);
  const put=(hex,x,y,d,w,h,l,batch)=>box(hex,u+x,y,-d,w,h,l,batch);
  const board=(id,x,y,d,w,h,ink=BLUE,a=0)=>sign(id,u+x,y,-d,w,h,ink,a);
  // A short opening through the gallery rail. Behind it the two jambs
  // and lift wall are physical collision edges, independent of the deck.
  // Start just past the centre of a 0.35 m player hugging the rail,
  // so walking parallel to the shopfronts never catches on a doorway.
  branch.path(AISLE-.35+.0001,3.05,outer/2);
  f.lobbies.push(branch.path(OUTER,REAR-.15,LOBBY,false));

  const width=LOBBY*2, len=REAR-2.66, mid=REAR-len/2;
  put('#535657',0,-.063,mid,width,.125,len);
  put('#d4d3c9',0,2.782,mid,width,.14,len);
  for(const s of [-1,1]) {
    if(s===-1) put('#ede5d5',s*(LOBBY+.058),1.55,mid,.116,3.1,len);
    else {
      // A glazed screen exposes the first flight and its dark handrails.
      // The stairs remain behind the screen and do not change the floor.
      const left=7.73,right=11.41,centre=(left+right)/2;
      for(const [a,b] of [[2.66,left],[right,REAR]]) {
        put('#ede5d5',LOBBY+.058,1.55,(a+b)/2,.116,3.1,b-a);
      }
      put('#8c9c9e',LOBBY+.033,1.26,centre,.027,2.52,right-left,glass);
      put('#c2c0b7',LOBBY+.058,2.63,centre,.113,.244,right-left);
      for(const d of [left,centre,right]) put('#2f484f',LOBBY+.028,1.25,d,.087,2.5,.086);
      for(const h of [.94,1.42]) put('#bcbfb8',LOBBY+.009,h,centre,.021,.032,right-left);
      put('#d6d0c2',4.61,1.376,centre,.101,2.751,3.91);
      for(const d of [left,right]) put('#c9c4ba',3.094,1.376,d,3.05,2.751,.117);
      put('#99968d',3.094,-.064,centre,3.05,.129,3.86);
      put('#dfddd5',3.094,2.769,centre,3.05,.147,3.86);
      put('#fff3dc',3.175,2.658,centre,.25,.075,1.225,glow);
      for(let i=0;i<9;i++) {
        const d=8.62+i*.295,h=.163*(i+1);
        put('#555658',3.68,h/2,d,1.81,h,.296);
        put('#d3cfc0',3.68,h,d-.12,1.818,.015,.054);
        if(i%2===0) put('#293438',2.856,h+.426,d,.042,.9,.042);
      }
      f.walls.push(part(BOX,'#20282c',{...f.at(u+2.856,1.615,-9.8),ry:f.a,rx:.505,sx:.062,sy:.064,sz:3.013}));
    }
    put('#555b5a',s*(LOBBY-.012),.073,mid,.03,.146,len);
    if(!low) {
      put('#bdbeb5',s*(LOBBY-.009),2.67,mid,.028,.074,len);
      for(let i=1;i<3;i++) put('#adaea5',s*.6*i,2.706,mid,.018,.014,len);
    }
  }
  for(let i=0;i<16;i++) {
    const d=3+i*.6;
    if(!low) put('#afafa6',0,2.7,d,width,.022,.016);
    if(i%4===2) {
      put('#878c87',0,2.673,d,.638,.058,1.216);
      put('#fff6de',0,2.638,d,.566,.016,1.157,glow);
      if(!low) for(let j=-2;j<=2;j++) put('#c0c3b9',0,2.625,d+j*.21,.567,.012,.014);
    }
  }

  // Paired automatic leaves held fully open. The outer leaves project
  // towards the aisle. Push pads are at 950 mm, with 900 mm on the return.
  function doors(d,w,outside) {
    const frame=!outside && east?'#abaeaa':'#16385d';
    const half=w/2, leaf=half+.042;
    put('#333e45',0,2.686,d,width,outside?1.01:.94,.21);
    put(frame,0,2.238,d,width,.104,.225);
    put(ALLOY,0,2.176,d-.104,w+.288,.105,.14);
    put('#2a3037',0,2.163,d-.186,.237,.064,.057);
    put('#9de6c2',0,2.167,d-.217,.047,.012,.009,glow);
    put(ALLOY,0,.008,d,w+.185,.016,.192);
    for(const s of [-1,1]) {
      const edge=s*(half+.049),fixed=LOBBY-half-.114;
      const x=s*(LOBBY-fixed/2-.015);
      put(frame,edge,1.1,d,.098,2.2,.16);
      put(ALLOY,s*(LOBBY-.027),1.1,d,.059,2.2,.13);
      put('#769296',x,1.118,d,fixed,2.118,.024,glass);
      for(const h of [.09,1.016,2.128]) put(frame,x,h,d,fixed,h<.1?.176:.064,.094);
      for(const h of [.918,1.44]) put('#c1ccca',x,h,d-.022,fixed-.061,.03,.012);

      const hinge=s*(half+.036), centre=d-leaf/2;
      put('#839fa7',hinge,1.145,centre,.018,2.02,leaf-.05,glass);
      for(const h of [.106,1.02,2.069]) put(frame,hinge,h,centre,.063,h<.2?.21:.077,leaf);
      for(const z of [d-leaf+.033,d-.032]) put(frame,hinge,1.058,z,.071,2.109,.067);
      put(ALLOY,hinge,1.19,d-leaf-.026,.034,.518,.031);
      if(!low) {
        for(const h of [.949,1.43]) put(ALLOY,hinge,h,d-leaf-.002,.034,.032,.077);
        put('#d6d8d4',hinge,1.465,centre,.025,.032,leaf-.077);
        put('#9cacab',hinge,.116,centre,.071,.172,leaf-.095);
      }
      const face=d+.097*s,px=s*(half+.232),ph=s>0&&!outside?.9:.95;
      put('#243337',px,ph,face,.159,.206,.09);
      board(20,px,ph,face+.048*s,.136,.174,BLUE,s>0?Math.PI:0);
    }
    board('Way out   ↑',0,2.467,d+.111,1.034,.207,'#1d735b',Math.PI);
    if(outside) {
      const title=east?'Sherfield Building (East)':'Sherfield Building (West)';
      for(const s of [-1,1]) put('#838887',s*(LOBBY+.05),1.55,2.689,.138,3.1,.132);
      put('#0f2946',0,2.578,2.64,width-.034,.493,.229);
      board(title,0,2.583,2.521,width-.077,.402,'#143d6e');
      put('#d7dfdf',0,2.908,2.716,width,.045,.44);
      put('#fff8da',0,2.874,2.586,width-.12,.022,.096,glow);
      put('#393e41',0,.008,3.892,2.2,.018,1.86);
      put('#202c30',0,.019,3.892,2.145,.01,1.812);
      if(!low) for(let i=0;i<22;i++) put('#525b5c',0,.027,3.054+i*.079,2.143,.005,.018);
    } else {
      board(east?'East lifts   ↑':'West lifts   ↑',0,2.451,d-.111,1.246,.207);
    }
  }
  doors(OUTER,outer,true);
  doors(INNER,inner,false);

  // The second screen opens onto a short cream-panelled lift lobby.
  // Keep the directory visible through the first set of glazed sidelights.
  put('#ede5d5',0,1.39,REAR,width,2.78,.178);
  put('#4a5157',0,1.144,REAR-.101,1.56,2.288,.127);
  put('#333b41',0,1.038,REAR-.198,.019,2.076,.016);
  put('#abb1ae',0,.009,REAR-.243,1.241,.018,.161);
  for(const s of [-1,1]) {
    put('#a7a9a7',s*.302,1.041,REAR-.171,.595,2.08,.043);
    put('#c5c5be',s*.697,1.1,REAR-.2,.133,2.207,.185);
    put('#8e928f',s*.61,1.1,REAR-.224,.029,2.2,.145);
    if(!low) for(let i=0;i<9;i++) {
      const d=3.72+i*.94;
      if(s<0 || d<7.73 || d>11.41) put('#e1d9c9',s*(LOBBY-.012),1.4,d,.027,2.53,.016);
    }
  }
  put('#c3c5c0',0,2.188,REAR-.197,1.49,.18,.17);
  put(DARK,0,2.194,REAR-.29,.347,.122,.03);
  board('↑  2',0,2.19,REAR-.309,.223,.096,DARK);
  put(ALLOY,.965,1.065,REAR-.131,.142,.376,.1);
  board(east?'East lifts   ↑':'West lifts   ↑',0,2.442,REAR-.097,1.144,.192);
  for(const h of [.995,1.135]) put(h===.995?DARK:'#f6b46a',.965,h,REAR-.192,.057,.057,.024,glow);
  board(21,-1.14,1.45,REAR-.097,.575,.88);
  board(21,LOBBY-.038,1.45,4.526,.691,1.049,BLUE,-Math.PI/2);
  board(0,-LOBBY+.035,1.446,4.524,.596,.893,BLUE,Math.PI/2);
  if(!east) board(22,-LOBBY+.036,1.45,10.244,.815,.93,BLUE,Math.PI/2);
  // Timber door and vision panel opposite the stairwell.
  put('#644b3d',-LOBBY+.027,1.113,8.835,.065,2.227,1.094);
  put('#a47350',-LOBBY+.068,1.086,8.835,.043,2.172,.976);
  put(DARK,-LOBBY+.094,1.47,9.045,.025,.908,.235);
  put('#71878a',-LOBBY+.112,1.47,9.045,.019,.857,.19);
  put(ALLOY,-LOBBY+.15,1.041,8.493,.073,.04,.192);
}

function shops(f) {
  const {box,sign,glow}=f;
  // William Penney and Imperial's 8 x 1.5 m Visual Corridor on the right.
  frontage(f,1,38.6,56,46.66,'William Penney Laboratory',BLUE,'lab');
  frontage(f,1,56,72.6,70.07,'Data Science Institute',BLUE,'lab');
  box(DARK,62.55,1.269,2.544,12.15,1.34,.165);
  for(let i=0;i<8;i++) sign(17-i,57.3+i*1.5,1.268,2.456,1.478,1.125);
  frontage(f,1,72.6,84.6,79.55,'ACE Extension',BLUE,'steps');
  frontage(f,1,84.6,96.35,90.11,'UNION SHOP','#152e59','store');
  frontage(f,1,96.35,106.56,101.68,'Shop Extra','#86285d','store');
  railing(f,15.8,38.6);
  railing(f,106.56,f.L);
  frontage(f,-1,15.8,22.4,19.66,'EENG 210',BLUE);
  frontage(f,-1,22.4,30,26.83,'Rasa Kitchen','#813028','food');
  frontage(f,-1,30,48,37.84,'Junior Common Room',BLUE,'dining');
  sherfieldLobby(f,EAST_ENTRY);
  frontage(f,-1,EAST_ENTRY.u+LOBBY+.118,60,56.92,'Pizza Pi','#983739','food');
  frontage(f,-1,60,84.6,79.55,'Senior Common Room',BLUE,'dining');
  frontage(f,-1,84.6,100.4,95.42,'SCR Restaurant','#334f4c','food');
  galleryWindows(f,100.4,WEST_ENTRY.u-LOBBY);
  sherfieldLobby(f,WEST_ENTRY);
  galleryWindows(f,WEST_ENTRY.u+LOBBY,128.8);
  frontage(f,-1,128.8,143.5,133.52,'Student Hub   ·   Level 3',BLUE,'steps');
  galleryWindows(f,143.5,f.L);
  for (const x of [68,110.83,119.12,151.7]) notices(f,x,-1,4);
  // Square painted columns, the sheltered arm under the concrete frame.
  for(let i=0;i<20;i++) {
    const u=17.05+i*7.45;
    for(const s of [-1,1]) {
      const v=s*2.171, colour=i<4?'#305b88':i<7?'#367883':PINK;
      box(colour,u,1.56,v,.478,3.12,.495);
      box('#596061',u,.054,v,.503,.108,.523);
      box('#d1cfca',u,3.097,v,.547,.12,.551);
      if ((i+1)%3===0 && s===1) {
        box('#c2c5c0',u,1.428,v-.26,.412,.66,.042);
        sign(i%6,u,1.428,v-.284,.381,.619);
      }
    }
    if(!f.low) box('#deddd6',u,3.117,0,.482,.084,5.82);
  }
  for(const [u,west,east] of [
    [21,'↑   Sherfield Walkway','↑   Dalby Court'],
    [45,'↑   Huxley Building','↑   Main Entrance'],
    [77,'ACE Extension   →','←   ACE Extension'],
    [118,'↑   Huxley Building','↑   Union Shop'],
    [161,'↑   Huxley Building','↑   Sherfield Walkway'],
  ]) wayfinding(f,u,west,east);
  for (const u of [34.4,103.3,143.2]) {
    const p=f.at(u,1.06,-2.315);
    f.walls.push(part(CYL(.269,.233,.85,12),'#606c71',{...p,y:p.y-.63}));
    f.walls.push(part(CYL(.281,.274,.11,12),'#a7b6af',{...p,y:p.y-.177}));
    f.walls.push(part(CYL(.203,.203,.02,12),DARK,{...p,y:p.y-.116}));
  }
  box('#fff3d2',63,2.405,2.44,12,.021,.064,glow);
}

function bridge(f) {
  const {box,L,path,glass,glow,world,at,Y}=f;
  path(-.15,L+.04,1.838);
  box('#a1a1a0',L/2,-.248,0,L+.016,.496,4.22);
  box(CREAM,L/2,3.017,0,L+.018,.434,4.42);
  const bays=13,d=L/bays;
  for(const s of [-1,1]) {
    box('#709da8',L/2,1.516,1.993*s,L,2.51,.023,glass);
    box('#567588',L/2,.174,1.995*s,L,.338,.153);
    for (const h of [.347,2.32,2.709]) box('#e8e8e5',L/2,h,1.991*s,L,.13,.135);
    box(BLUE,L/2,2.955,s*2.223,L,.24,.04);
    box(ALLOY,L/2,1.032,1.835*s,L,.064,.069);
    box('#929ca3',L/2,-.251,2.111*s,L,.357,.083);
    for(let i=0;i<=bays;i++) {
      const u=i*d;
      box(DARK,u,1.5,1.991*s,.168,2.334,.085);
      box(CREAM,u,1.381,1.991*s,.13,2.753,.144);
      box(ALLOY,u,1.047,1.889*s,.066,.055,.122);
    }
  }
  for(let i=0;i<bays;i++) {
    box('#b5b7b1',i*d,2.762,0,.094,.082,3.93);
    if (i%2===0) {
      box(ALLOY,(i+.5)*d,2.744,0,1.249,.083,.29);
      box('#fff5d5',(i+.5)*d,2.688,0,1.2,.04,.228,glow);
    }
  }
  for (const u of [d*3,d*10]) {
    const {x,z}=at(u,0,0),h=Y-.47-world.heightAt(x,z);
    box('#c3c6bf',u,-h/2-.485,0,.583,h+.21,.62);
    box('#b6bcbf',u,-.571,0,.61,.21,3.77);
  }
}

// The Walkway starts with a glazed splay, gradually moving south to the
// centre of the through passage. Both sides have black aluminium frames.
// A long glazed room is on the left and the framed displays are on the right.
function electricalPassage(ctx,f) {
  const {at,box,glass,glow,path}=f;
  const point=(u,v)=>{const p=at(u,0,v);return [p.x,p.z];};
  const mouth=basis(ctx,point(-5.46,1.853),point(-3.71,1.853));
  mouth.path(-.046,mouth.L+.084,2.363);
  const turn=basis(ctx,point(-3.71,1.853),EAST);
  turn.path(-.17,turn.L+.17,2.104);
  path(-.53,15.86,2.178);
  box('#b5ae98',-2.714,-.046,1.019,5.453,.114,6.594);
  box('#c3bdaa',7.884,.004,0,15.818,.018,4.72);
  box('#aaa597',-2.754,2.752,1.613,5.414,.119,5.522);
  const frame='#27302f';
  function wall(p,s,n) {
    const {box,L}=p;
    const pitch=L/n;
    box('#897f6d',L/2,1.408,s*.735,L,2.807,.072);
    box('#465047',L/2,.513,s*.639,L,.828,.083);
    for(const h of [.064,2.241,2.632])box(frame,L/2,h,0,L,.082,.096);
    for(let i=0;i<n;i++) {
      const x=(i+.5)*pitch;
      box('#495d5f',x,1.342,0,pitch-.052,2.577,.02,glass);
      box(frame,i*pitch,1.338,0,.06,2.676,.107);
      box('#767c76',x,.862,s*.362,pitch-.063,.037,.51);
      if(i%3===1) {
        box('#242d31',x,1.17,s*.55,.618,.374,.045);
        box('#444d4c',x,.989,s*.522,.073,.218,.112);
        box('#91694e',x-.385,1.038,s*.477,.154,.305,.232);
        box('#8b9892',x+.248,1.791,s*.679,.416,.61,.028);
      }
      if(!ctx.low) {
        for(let j=0;j<9;j++)
          box('#b4bdbb',x+pitch*(j-4)/9,1.435,-.016*s,.029,.029,.009);
      }
      if(i%3===0)box('#eeefed',x,2.521,.368*s,.84,.034,.058,glow);
    }
    box(frame,L,1.344,0,.06,2.688,.121);
  }
  for(const s of [-1,1]) {
    const a=point(-5.316,1.853+s*2.461),b=point(-3.73,1.853+s*2.461),c=point(0,s*2.391);
    wall(basis(ctx,a,b),s,1);
    wall(basis(ctx,b,c),s,3);
  }
  wall(basis(ctx,point(0,-2.391),point(15.814,-2.391)),-1,12);
  wall(basis(ctx,point(0,2.391),point(3.645,2.391)),1,3);
  box('#c8c9c2',9.748,1.36,2.53,12.209,2.72,.258);
  box('#5d6463',9.748,.077,2.373,12.209,.143,.068);
  for(let i=0;i<11;i++) box('#a3a39e',4.783+i*1.075,1.39,2.391,.011,2.55,.043);
  for(const i of [6.124,9.871,13.748]) {
    box('#485051',i,1.43,2.36,1.254,1.457,.084);
    box('#c9c9c4',i,1.43,2.314,1.169,1.377,.022);
    f.sign((Math.floor(i)+2)%6,i,1.43,2.292,.759,1.133);
    box('#b6b6ad',i,2.343,2.174,.824,.042,.136);
    box('#f6f6dd',i,2.315,2.164,.749,.03,.087,glow);
  }
  for(const u of [-4.571,-2.006]) {
    box('#7b7976',u,2.64,1.622,.117,.105,2.257);
    box('#edeadf',u,2.585,1.622,.058,.019,2.174,glow);
  }
  ceiling(f,-.125,15.8,2.69);
}


export function buildWalkway(world,Y) {
  const group=new THREE.Group();
  group.name='Sherfield Walkway';
  const ctx={world,Y,low:world.quality==='low',walls:[],glass:[],glow:[],labels:[],path:[],lobbies:[]};
  const f=basis(ctx,EAST,WEST);
  const {path,box,L}=f;
  electricalPassage(ctx,f);
  box('#797979',L*.5,-.109,0,L,.222,5.974);
  box('#d4d6d5',L*.5,-.31,0,L,.313,5.974);
  ceiling(f,15.8,L,3.157);
  shops(f);
  // Passage resolution uses the first matching strip. Doorways must take
  // priority here so a player can turn off the aisle before its side rail.
  path(15.81,L+.15,AISLE);
  // Retain the original recessed ground-floor supports at the same cadence
  // as the piers facing the library. The gallery carries on above them.
  for (const b of world.data.buildings) {
    if (!b.walkwayShell || world.data.facades?.[b.fs]?.name!=='Sherfield Building') continue;
    const outline=ringOf(b.r[0]);
    for (let i=0;i<outline.length;i++) {
      const A=outline[i], B=outline[(i+1)%outline.length],d=length(A,B);
      const n=Math.max(1,Math.round(d/7.4)),c=(B[0]-A[0])/d,s=(B[1]-A[1])/d;
      for(let k=0;k<n;k++) {
        const x=A[0]+c*d*k/n-.45*s,z=A[1]+s*d*k/n+.45*c;
        const h=Y-.43-b.b;
        ctx.walls.push(part(BOX,CREAM,{x,y:b.b+h*.5,z,ry:Math.atan2(-s,c),sx:.5,sy:h,sz:.5}));
      }
    }
  }
  bridge(basis(ctx,WEST,TURN));
  world.inSherfieldLobby=(x,z)=>ctx.lobbies.some(inside=>inside(x,z));
  world.sherfieldHeight=(x,z)=>ctx.path.some(on=>on(x,z,0))?Y:null;
  world.hideTrees((x,z)=>ctx.path.some(on=>on(x,z,3.89)));
  const shell=new THREE.Mesh(mergeParts(ctx.walls),finish(Y));
  shell.name='Sherfield level 2 and covered bridge';
  shell.castShadow=!ctx.low; shell.receiveShadow=true;
  const glazing=new THREE.Mesh(mergeParts(ctx.glass),windows(Y));
  glazing.name='Walkway windows';
  const lamps=new THREE.Mesh(mergeParts(ctx.glow),new THREE.MeshBasicMaterial({vertexColors:true}));
  const panels=artwork(ctx.labels);
  world.nightHooks.push(n=>{panels.material.emissiveIntensity=.67+.32*n;});
  group.add(shell,glazing,lamps,panels);
  return group;
}

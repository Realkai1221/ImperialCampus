// Level 2 of Sherfield. The passage has open air on the north, apart from
// the EEE vestibule, the Penney laboratory, ACEX and the Union stores.
// Distances in metres. See docs/sherfield.md for the photographs and plans.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, ringOf, insetRing } from './geom.js';

const EAST = [43.5,-57.7], WEST = [-122.05,-38.75], TURN = [-144.2,-36.228];
const BLUE='#15447b', ALLOY='#a9b0b3', DARK='#27333b', CREAM='#dfdfda', PINK='#a62e61';
const length = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Retain the footprints for ground-level collision, place lookup and the map.
// Split only the rendered shells. The former north walls crossed the entire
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
        const core=r.slice();
        core.splice(2,4,-123.34,-31.15,28.61,-48.89);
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
  mat.customProgramCacheKey=()=> 'sherfield-gallery-v1';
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
  function path(from,to,hw) {
    const p=at(from,0,0), q=at(to,0,0), mid=at((from+to)/2,0,0);
    ctx.world.addPassage([p.x,p.z],[q.x,q.z],hw,Y+2.65,Y-.45);
    ctx.world.addPlatform({...mid,a:-a,hu:(to-from)/2+.045,hv:hw+.07,minY:Y-.45});
    ctx.path.push((x,z,pad)=> {
      const dx=x-start[0],dz=z-start[1],u=c*dx+s*dz;
      return u>=from-pad && u<=to+pad && Math.abs(-s*dx+c*dz)<=hw+pad;
    });
  }
  return {...ctx,at,box,sign,path,L,a};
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
      for(let j=0;j<6;j++) put('#c3b5a6',u,1.55+j*.108,5.614,1.28+.23*Math.sin(j*7),.024,.025);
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
  frontage(f,-1,48,60,54,'Pizza Pi','#983739','food');
  frontage(f,-1,60,84.6,79.55,'Senior Common Room',BLUE,'dining');
  frontage(f,-1,84.6,100.4,95.42,'SCR Restaurant','#334f4c','food');
  frontage(f,-1,100.4,116,105.98,'Sherfield Building',BLUE);
  frontage(f,-1,116,128.8,123.01,'Sherfield Building',BLUE);
  frontage(f,-1,128.8,143.5,133.52,'Student Hub   ·   Level 3',BLUE,'steps');
  frontage(f,-1,143.5,f.L,160.31,'Sherfield Building',BLUE);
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

export function buildWalkway(world,Y) {
  const group=new THREE.Group();
  group.name='Sherfield Walkway';
  const ctx={world,Y,low:world.quality==='low',walls:[],glass:[],glow:[],labels:[],path:[]};
  const f=basis(ctx,EAST,WEST);
  const {path,box,L}=f;
  const portal=basis(ctx,[48.39,-59.68],[47,-59.5]);
  portal.path(-.1,portal.L+.35,1.46);
  const vestibule=basis(ctx,[47,-59.5],EAST);
  vestibule.path(-.12,vestibule.L+.1,1.491);
  path(-.56,15.86,2.13);
  path(15.81,L+.15,1.893);
  // The podium in dalbyDetail meets the court. Its opening flares to the
  // gallery behind the white marker, continuing below the EEE tower.
  box('#585951',-1.746,-.029,.875,4.5,.075,3.635);
  for (let i=0;i<29;i++) box('#474c50',-1.53,.012,-.59+.107*i,2.86,.011,.061);
  for(const side of [-1,1]) {
    const edge=side>0?2.63:-1.31;
    box('#a5abad',-1.61,1.348,edge,3.66,2.702,.163);
    for(let i=0;i<18;i++) box('#c9cbca',-.1-i*.186,1.361,edge-.106*side,.156,2.682,.068);
  }
  box('#797979',L*.5,-.109,0,L,.222,5.974);
  box('#d4d6d5',L*.5,-.31,0,L,.313,5.974);
  for(const s of [-1,1]) {
    box('#e2e3dd',7.864,1.36,2.53*s,15.982,2.72,.258);
    box('#61686d',7.864,.089,2.371*s,15.982,.172,.064);
    box('#466785',7.864,1.406,2.352*s,15.71,.068,.046);
    for(let i=0;i<15;i++) box('#aaa9a3',.443+i*1.071,1.39,2.391*s,.018,2.55,.043);
    for(const i of [1.19,8.57,14.65]) {
      box(ALLOY,i,1.2,2.309*s,1.17,2.39,.139);
      box('#384951',i,1.16,2.211*s,1.054,2.32,.102);
      box('#8599a6',i-.21,1.537,2.143*s,.229,1.08,.027);
      box(ALLOY,i+.374,1.056,2.115*s,.041,.45,.063);
      f.sign('Electrical Engineering',i,2.073,2.149*s,.876,.115,BLUE);
    }
    notices(f,5.1,s,6,2.273);
    notices(f,11.53,s,5,2.273);
  }
  ceiling(f,-2.61,15.8,2.69);
  ceiling(f,15.8,L,3.157);
  shops(f);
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

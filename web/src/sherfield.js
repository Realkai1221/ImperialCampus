// Level 2 of Sherfield. The passage has open air on the north, apart from
// the EEE vestibule, the Penney laboratory, ACEX and the Union stores.
// Distances in metres. See docs/sherfield.md for the photographs and plans.
import * as THREE from 'three';
import { BOX, CYL, part, mergeParts, ringOf, insetRing } from './geom.js';
import { groundTexture, wetUniforms } from './surfaces.js';
import { reflectWindows, elevation } from './reflections.js';
import { lightModel, walkSurface, walkPanes } from './walkwayLight.js';
import { seniorRoom, aceSteps, penney, labLevel, roomBounds, labCuts } from './walkwayRooms.js';
import { junior, foodHall, juniorBounds } from './junior.js';
import {doorNear,doorFar} from './diningLink.js';
import {
  walkPrints, walkwayFittings, westGallery, lowBridge, tilted, galleryLevels, curvedFront, merchandise,
  GALLERY_DROP, EEE_LIP, EEE_BASE, NARROWS,
} from './walkwayDetail.js';

const EAST = [43.5,-57.7], WEST = [-122.05,-38.75];
const BLUE='#15447b', ALLOY='#a9b0b3', DARK='#27333b', CREAM='#dfdfda';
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
    if(u===EAST_ENTRY.u) {
      const [left,right,rear]=roomBounds;
      cut.push(xy(right+.126,6.16),xy(right+.126,rear+.257),xy(left-.126,rear+.257),xy(left-.126,6.16));
      limits.push(xy(right,2.58),xy(right,rear),xy(left,rear),xy(left,2.58));
    }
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
  // The back wall of the JCR continues behind the catering counter.
  // Keep the side wall of the east lift lobby distinct from this room.
  const [e,w,rear]=juniorBounds;
  cut.push(xy(w+.035,6.15),xy(w+.032,rear+.17),xy(e-.154,rear+.17),xy(e-.154,6.15));
  limits.push(xy(w,2.58),xy(w,rear),xy(e,rear),xy(e,2.58));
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
  Y-=GALLERY_DROP;
  // The short link to William Penney is a spur across this same deck. A
  // second bridge here would carry handrails across the main path.
  if (data.walkways) data.walkways=data.walkways.filter(({p})=>
    !(p[0]===-2.4 && p[1]===-51.9 && p[2]===-3 && p[3]===-55.4));
  const station=basis({Y},EAST,WEST);
  for (const b of data.buildings) {
    if (b.walkwayShell) continue;
    const r=b.r[0], name=data.facades?.[b.fs]?.name;
    if (labCuts(data,b,station)||b.m) continue;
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
  const lineHeight=Math.min(88,Math.floor(1144/Math.ceil(names.length/2)));
  names.forEach((name,i)=>{
    const x=i%2*1024, y=Math.floor(i/2)*lineHeight;
    fill(x,y,1024,lineHeight,labels.find(l=>l.id===name).ink);
    line(name,x+512,y+lineHeight*.535,945,lineHeight*.693);
    // Crop short signs to their actual aspect ratio.
    const w=Math.min(1024,g.measureText(name).width+92);
    rects.set(name,[x+(1024-w)/2,y,w,lineHeight]);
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
  // Eight original panels behind the lab windows. The west half carries
  // research illustrations and the east half forms a continuous hexagon band.
  const titles=[['Urban sensing','Mobility'],['Visual analytics','Connected cities'],
    ['Machine learning','Health'],['Understanding','our environment'],['A wider','perspective'],
    ['Discovering','patterns'],['Data in','motion'],['Visual','Corridor']];
  for(let i=0;i<8;i++) {
    const x=i*256;
    g.save();g.beginPath();g.rect(x,1792,256,256);g.clip();
    fill(x,1792,256,256,i<4?'#1c3445':'#36253c');
    if(i<4) {
      // A connected grid, a waveform, and two abstract point clouds.
      for(let j=0;j<56;j++){
        g.beginPath();
        g.strokeStyle=['#43c3bb80','#85d8e36b','#788dce80','#88c6a680'][i];
        g.lineWidth=1.65;
        for(let k=0;k<=45;k++){
          const pct=k/45;
          const y=1896+33*Math.sin(pct*6+i*2+j*.053)+14*Math.sin(pct*11+j*.181+i);
          g.lineTo(x+pct*256,y+(j-28)*2.164);
        }
        g.stroke();
      }
      fill(x,1922,256,126,'#091d2bd1');
      line(titles[i][0],x+128,1944,210,21);
      line(titles[i][1],x+128,1974,211,16,'#9ddaec');
    } else {
      const colours=['#eb85c4','#98dafa','#eee9ed','#e390cf','#91bcda','#91b9c7','#8fbae7'];
      for(let k=0;k<2;k++)for(let j=0;j<6;j++) {
        for(let m=0;m<2;m++) {
          if(m===1&&j===(i+k)%6)continue;
          g.fillStyle=colours[(i*3+j*5+k*3+m*4)%7];
          g.beginPath();
          for(let t=0;t<6;t++){
            const a=t*Math.PI/3;
            g.lineTo(x+21.36+42.67*j+17.9*Math.cos(a),1827+k*150+(k?-1:1)*m*44+20.5*Math.sin(a));
          }
          g.closePath();g.fill();
        }
      }
      line(titles[i][0],x+128,1894,214,19,'#eae6e9');
      line(titles[i][1],x+128,1917,214,21);
      fill(x+75,1932,106,2,colours[i-4]);
    }
    rects.set(10+i,[x,1804,256,196]);
    g.restore();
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
  mat.customProgramCacheKey=()=> 'sherfield-gallery-v3';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walkLevel={value:Y};
    shader.uniforms.uWalkGrain=groundTexture;
    shader.uniforms.uWalkWet=wetUniforms.uWet;
    shader.uniforms.uWalkNight=wetUniforms.uLampOn;
    const decl='varying vec3 vWalk, vWalkFace;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vWalk=position; vWalkFace=normal;');
    shader.fragmentShader='uniform float walkLevel;\n'+decl+lightModel+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      ${walkSurface}
      ${foodHall}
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
  mat.customProgramCacheKey=()=> 'sherfield-windows-v2';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.walkLevel={value:Y};
    const decl='varying vec3 vPane;\n';
    shader.vertexShader=decl+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vPane=position;');
    shader.fragmentShader='uniform float walkLevel;\n'+decl+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${walkPanes}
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
  function path(from,to,hw,passage=true,v=0,slope=false) {
    const p=at(from,0,v), q=at(to,0,v), mid=at((from+to)/2,0,v);
    if(passage) ctx.world.addPassage([p.x,p.z],[q.x,q.z],hw,Y+2.65,Y-.45);
    if(!slope)ctx.world.addPlatform({...mid,a:-a,hu:(to-from)/2+.006,hv:hw+.07,minY:Y-.45});
    const inside=(x,z,pad=0)=> {
      const dx=x-start[0],dz=z-start[1],u=c*dx+s*dz;
      return u>=from-pad && u<=to+pad && Math.abs(-s*dx+c*dz-v)<=hw+pad;
    };
    ctx.path.push(inside);
    return inside;
  }
  function spur(u) {
    const p=at(u,0,0), q=at(u,0,-1);
    return basis(ctx,[p.x,p.z],[q.x,q.z]);
  }
  function print(id,u,h,v,w,t,angle=v>0?Math.PI:0,level=1) {
    ctx.graphics.push({...at(u,h,v),id,w,h:t,a:a+angle,level});
  }
  return {...ctx,at,box,sign,path,spur,print,L,a};
}

function ceiling(f,start,end,h) {
  const {box}=f;
  const w=end-start,mid=(end+start)/2;
  box('#d2d0c6',mid,h+.071,0,w,.142,6.2);
  for(let u=start;u<end;u+=3.1)box('#b8b8b3',u,h-.004,0,.013,.009,5.87);
  if(end<16){
    for(const u of [1.47,7.8,13.97]){
      box('#b1b1a9',u,h-.018,0,.086,.058,3.772);
      box('#f4f3e7',u,h-.049,0,.061,.024,3.707,f.glow);
    }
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
  if(type!=='store')sign(name,door,2.733,s*2.503,titleWidth-.086,.408,ink);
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
      if(i%3!==1)merchandise(f,u,s,i,3.69,Math.min(2.37,w/n-.023));
      else {
        put('#4b4643',u,1.883,3.776,2.162,.061,.084);
        for(const k of [-1,0,1]){
          const x=u+k*.68;
          put('#1e3459',x,1.18,3.722,.558,.879,.244);
          put('#243657',x,1.647,3.714,.669,.332,.228);
          for(const t of [-1,1])put('#172942',x+.298*t,1.217,3.64,.088,.677,.126);
          f.print('hoodie',x,1.325,3.588,.558,.802);
          put('#6c594c',x,1.783,3.755,.116,.234,.059);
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
    if(s===-1&&f.world.data.libraryRooms){
      for(const [a,b]of [[2.66,-doorNear],[-doorFar,REAR]]) {
        put('#ede5d5',s*(LOBBY+.058),1.55,(a+b)/2,.116,3.1,b-a);
        put('#555b5a',s*(LOBBY-.012),.073,(a+b)/2,.03,.146,b-a);
      }
    }else if(s===-1) put('#ede5d5',s*(LOBBY+.058),1.55,mid,.116,3.1,len);
    else {
      // Keep a sidelight overlooking the real stairs. The inner side
      // of the lobby now opens directly into the landing.
      const left=7.33,right=9.33;
      for(const [a,b] of [[2.66,left],[right,REAR]]){
        put('#ede5d5',LOBBY+.058,1.55,(a+b)/2,.116,3.1,b-a);
      }
      put('#d6d0c2',LOBBY+.058,2.451,(left+right)/2,.115,.62,right-left);
      for(const d of [left,right])put('#2f484f',LOBBY+.028,1.101,d,.125,2.2,.088);
      board('Stairs',LOBBY-.036,2.376,(left+right)/2,.964,.167,BLUE,-Math.PI/2);
    }
    if(s<0&&!f.world.data.libraryRooms)put('#555b5a',s*(LOBBY-.012),.073,mid,.03,.146,len);
    if(s>0)for(const [a,b] of [[2.66,7.33],[9.33,REAR]])put('#555b5a',LOBBY-.012,.073,(a+b)/2,.03,.146,b-a);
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
  if(!f.world.data.libraryRooms){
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
        if(s<0 || d<7.33 || d>9.33) put('#e1d9c9',s*(LOBBY-.012),1.4,d,.027,2.53,.016);
      }
    }
    put('#c3c5c0',0,2.188,REAR-.197,1.49,.18,.17);
    put(DARK,0,2.194,REAR-.29,.347,.122,.03);
    board('↑  2',0,2.19,REAR-.309,.223,.096,DARK);
    put(ALLOY,.965,1.065,REAR-.131,.142,.376,.1);
    board(east?'East lifts   ↑':'West lifts   ↑',0,2.442,REAR-.097,1.144,.192);
    for(const h of [.995,1.135]) put(h===.995?DARK:'#f6b46a',.965,h,REAR-.192,.057,.057,.024,glow);
    board(21,-1.14,1.45,REAR-.097,.575,.88);
  }
  board(21,LOBBY-.038,1.45,4.526,.691,1.049,BLUE,-Math.PI/2);
  board(0,-LOBBY+.035,1.446,4.524,.596,.893,BLUE,Math.PI/2);
  if(f.world.data.libraryRooms)return;
  if(!east) board(22,-LOBBY+.036,1.45,10.244,.815,.93,BLUE,Math.PI/2);
  // Timber door and vision panel opposite the stairwell.
  put('#644b3d',-LOBBY+.027,1.113,8.835,.065,2.227,1.094);
  put('#a47350',-LOBBY+.068,1.086,8.835,.043,2.172,.976);
  put(DARK,-LOBBY+.094,1.47,9.045,.025,.908,.235);
  put('#71878a',-LOBBY+.112,1.47,9.045,.019,.857,.19);
  put(ALLOY,-LOBBY+.15,1.041,8.493,.073,.04,.192);
}

function shops(f) {
  const {box,sign,glass,glow,print}=f;
  walkwayFittings(f,15.8,NARROWS);
  penney(f);
  // A bank of four screens per window, divided by a wide silver mullion.
  // The displays sit behind the glass, in front of the lit lab.
  box('#676760',62.49,1.56,3.45,13.068,3.12,.143);
  box('#8d8a84',62.411,.126,2.922,12.814,.252,.561);
  for(const side of [-1,1]){
    const x=62.46+side*3.243;
    box('#3d4041',x,1.537,2.784,6.087,2.703,.069);
    box('#ae8967',x,2.233,2.725,6.011,1.207,.026);
    box('#775634',x,.484,2.725,6.017,.364,.026);
    box('#91a1a7',x,1.445,2.58,6.002,2.303,.019,glass);
    for(let i=0;i<4;i++) {
      const u=x-2.25+i*1.5;
      box('#111718',u,1.33,2.679,1.502,1.154,.046);
      sign((side<0?17:13)-i,u,1.332,2.644,1.476,1.105);
      box('#dec392',u,2.189,2.684,1.475,.292,.042);
      box('#ffe6b9',u,2.392,2.637,.58,.028,.067,glow);
      if(i)box('#4b4e4d',u-.75,1.481,2.562,.031,2.485,.052);
    }
  }
  for(const u of [56.081,62.46,68.82]) {
    box('#a6b0b9',u,1.477,2.549,.393,2.954,.147);
    for(const s of [-1,1])box('#898e8c',u+s*.174,1.426,2.468,.026,2.84,.019);
  }
  box('#312c2d',62.455,.137,2.583,13.091,.275,.21);
  box('#c3c5c6',62.46,2.849,2.575,13.127,.659,.214);
  for(const x of [57.984,60.963,63.964,66.941])box('#636668',x,2.834,2.461,.017,.596,.015);
  box('#55595b',62.462,2.798,2.46,12.976,.018,.015);
  frontage(f,1,69.007,72.6,70.77,'Data Science Institute',BLUE,'lab');
  aceSteps(f);
  frontage(f,1,85.95,106.56,94.48,'UNION SHOP','#213e62','store');
  print('shop',94.48,2.731,2.493,2.427,.436);
  print('hours',96.433,1.683,2.611,.442,.638);
  for(const u of [89.52,102.69]) {
    box('#137282',u,2.474,1.964,.083,.579,1.409);
    for(const s of [-1,1])print('shop',u+.044*s,2.474,1.963,1.325,.274,s*Math.PI/2);
  }
  frontage(f,-1,15.8,22.4,19.66,'EENG 210',BLUE);
  frontage(f,-1,22.4,29.36,26.25,'Rasa Kitchen','#813028','food');
  junior(f,AISLE);
  sherfieldLobby(f,EAST_ENTRY);
  curvedFront(f,EAST_ENTRY.u+LOBBY+.118,61.4,'Pizza Pi',56.89,'#842f36');
  seniorRoom(f,AISLE);
  curvedFront(f,93.99,112.85,'Shop Extra',99.94,'#272c31',true);
  galleryWindows(f,112.85,WEST_ENTRY.u-LOBBY);
  sherfieldLobby(f,WEST_ENTRY);
  frontage(f,-1,WEST_ENTRY.u+LOBBY+.138,NARROWS,128.583,'Student Hub   ·   Level 3',BLUE,'steps');
  for(const u of [67.4,117.671])notices(f,u,-1,3);
  for(const [u,west,east]of [
    [30,'↑   Sherfield Walkway','↑   Dalby Court'],
    [77,'ACE Extension   →','←   ACE Extension'],
    [120,'↑   Huxley Building','↑   Union Shop'],
  ])wayfinding(f,u,west,east);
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
  path(-.53,EEE_LIP,2.178);
  path(EEE_LIP-.003,EEE_BASE+.01,2.08,true,0,true);
  box('#b5ae98',-2.714,-.046,1.019,5.453,.114,6.594);
  box('#b7b2a2',EEE_LIP/2,-.055,0,EEE_LIP,.112,4.72);
  tilted(f,'#a29f90',EEE_LIP,EEE_BASE,0,-GALLERY_DROP,0,4.72,.124);
  for(const u of [EEE_LIP,EEE_BASE]){
    const y=u===EEE_LIP?0:-GALLERY_DROP;
    box('#383c38',u,y+.004,0,.083,.008,4.23);
    for(let i=-8;i<=8;i++)box('#d7bb4a',u,y+.009,i*.243,.07,.005,.121);
  }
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
  const ctx={world,group,Y:Y-GALLERY_DROP,low:world.quality==='low',walls:[],glass:[],glow:[],labels:[],graphics:[],path:[],lobbies:[]};
  const f=basis(ctx,EAST,WEST);
  const {path,box,L}=f;
  const east={...ctx,Y};
  electricalPassage(east,basis(east,EAST,WEST));
  box('#89857e',(L+EEE_BASE)/2,-.114,0,L-EEE_BASE,.228,5.974);
  box('#d4d6d5',(L+EEE_BASE)/2,-.31,0,L-EEE_BASE,.313,5.974);
  ceiling(f,15.8,NARROWS,3.157);
  shops(f);
  // Passage resolution uses the first matching strip. Doorways must take
  // priority here so a player can turn off the aisle before its side rail.
  path(EEE_BASE,NARROWS-.75,AISLE);
  westGallery(f);
  lowBridge(f);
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
        const h=ctx.Y-.43-b.b;
        // The old regular support spacing put a pier in the middle of
        // the Ayrton Road door. Carry the span on its two side jambs.
        if(world.data.libraryRooms){
          const p=f.at(119.925,0,2.54);
          if(Math.hypot(p.x-x,p.z-z)<1.48)continue;
        }
        ctx.walls.push(part(BOX,CREAM,{x,y:b.b+h*.5,z,ry:Math.atan2(-s,c),sx:.5,sy:h,sz:.5}));
      }
    }
  }
  // Continue the four JCR supports through the newly hollow ground floor.
  if(world.data.libraryRooms)for(const u of [32.481,37.799])for(const v of [-6.015,-13.293]){
    const q=([i,j])=>{const {x,z}=f.at(u+i*.243,0,v+j*.243);return [x,z];};
    world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]].map(q),-.8,3.34);
    box(CREAM,u,-2.557,v,.486,4.05,.486);
  }
  world.inSherfieldLobby=(x,z)=>ctx.lobbies.some(inside=>inside(x,z));
  world.sherfieldHeight=galleryLevels(f,ctx.path,labLevel);
  world.hideTrees((x,z)=>ctx.path.some(on=>on(x,z,3.89)));
  const shell=new THREE.Mesh(mergeParts(ctx.walls),finish(ctx.Y));
  shell.name='Sherfield level 2 and covered bridge';
  shell.castShadow=!ctx.low; shell.receiveShadow=true;
  const plane=(a,b,v)=>{
    const p=f.at(a,0,v),q=f.at(b,0,v);
    return elevation([p.x,p.z],[q.x,q.z],ctx.Y,ctx.Y+2.68,9.65);
  };
  const panes=reflectWindows(windows(ctx.Y),[
    plane(-1,15.8,-2.391),plane(15.8,NARROWS,-2.614),plane(106.56,38.6,2.631),
  ]);
  const glazing=new THREE.Mesh(mergeParts(ctx.glass),panes);
  glazing.name='Walkway windows';
  const lamps=new THREE.Mesh(mergeParts(ctx.glow),new THREE.MeshBasicMaterial({vertexColors:true}));
  const panels=artwork(ctx.labels);
  world.nightHooks.push(n=>{panels.material.emissiveIntensity=.67+.32*n;});
  group.add(shell,glazing,lamps,panels,walkPrints(ctx.graphics));
  return group;
}

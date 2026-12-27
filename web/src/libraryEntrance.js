// The glass entrance off Queen's Lawn. Local +u is towards Sherfield,
// +v towards the lawn. See docs/library-entrance.md for measured widths.
import * as THREE from 'three';
import { BOX, CYL, part, buildingUniforms } from './geom.js';

const HALF = 4.21, AXIS = -2.56, BACK = -9.92, INNER = -4.56, FLOOR = .124;
const FRAME = '#302b29', DARK = '#211f21', BRONZE = '#524a44', EDGE = '#9c9c95';
const STEEL = '#c6c7c1', WARM = '#fff3db';
const FACE = 1.694, C = Math.cos(FACE), S = Math.sin(FACE);
const plan = (u,v) => [-64.65 + u*C + v*S, 1.8 - u*S + v*C];

export function prepareLibraryEntrance(data, library) {
  // Sherfield has already split the original collider at its ground floor.
  // Remove only the rounded projection in the lower outline. The top half
  // retains the full surveyed footprint and the west wall keeps its return.
  const old = library.r[0];
  const lower = data.colliders.find(({p,b}) => p[0] === old[0] && p[1] === old[1] && b < 0);
  if (!lower) return;
  const p = lower.p;
  const j = p.findIndex((x,i) => !(i%2) && x === -69.8 && p[i+1] === -1.5);
  if (j < 0 || p[j+16] !== -68.4 || p[j+17] !== 7) return;
  // Standalone lawn builds may omit Sherfield. In that case separate the
  // upper collider here as well, rather than opening a full-height slot.
  if (lower.b + lower.h > 3.5) {
    const h = 2.22 - lower.b;
    data.colliders.push({p:p.slice(),b:2.22,h:lower.h-h});
    lower.h = h;
  }
  p.splice(j+2,14,...plan(HALF,BACK),...plan(-HALF,BACK));
  const marker = data.entrances?.find(e => e.n === 'Abdus Salam Library');
  if (marker) {
    [marker.x, marker.z] = plan(HALF, AXIS);
    marker.a = FACE + Math.PI / 2 - 2 * Math.PI;
  }
}

// The bottom left strip of the existing atlas sits below Sherfield's
// exit panel. Door decals and the reception panel share that draw call.
const panels = {
  // Use the central portion of the lawn fascia on the shorter return so
  // the modern name keeps its type proportions above the automatic doors.
  north:[158,0,708,128],
  welcome:[0,828,208,54], library:[0,882,208,50], automatic:[0,932,208,36], direction:[0,968,208,56],
};
export function libraryArtwork(g) {
  g.textAlign = 'center';
  for (const [id,label,size] of [['welcome','Welcome',33],['library','Library',33],['automatic','←  Automatic  →',23],['direction','Entrance on opposite side  →',15]]) {
    const [x,y,w,h] = panels[id];
    g.fillStyle = id === 'automatic' ? '#f0eee6' : '#183d70';
    g.fillRect(x,y,w,h);
    g.fillStyle = id === 'automatic' ? '#202731' : '#ffffff';
    g.font = '600 '+size+'px Arial, sans-serif';
    g.fillText(label,x+w/2,y+h*.51+size*.32,w-12);
  }
}

function notice(batch,f,id,x,y,z,w,h) {
  const [l,t,a,b] = panels[id];
  for (const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
    const q = f.at(x+(u-.5)*w, y+(v-.5)*h, z);
    batch.positions.push(q.x,q.y,q.z);
    batch.uv.push((l+2+u*(a-4))/1024,1-(t+2+(1-v)*(b-4))/1024);
  }
}

// A real transparent return allows the opposite gates and pedestrians to
// show through. The dot strips are drawn in metres in the plane of each pane.
function glassSkin(group) {
  const positions = [], uv = [];
  function pane(f,l,r,b,t,z,marks = false) {
    for (const [x,y] of [[l,b],[r,b],[r,t],[l,b],[r,t],[l,t]]) {
      const q = f.at(x,y,z);
      positions.push(q.x,q.y,q.z);
      uv.push(x,marks ? y : y+10);
    }
  }
  function finish() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.computeVertexNormals();
    const material = new THREE.MeshBasicMaterial({
      side:THREE.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    });
    material.customProgramCacheKey = () => 'abdus-entrance-glass-v1';
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,buildingUniforms);
      const vary = 'varying vec3 vPane, vOut; varying vec2 vDot;\n';
      shader.vertexShader = vary + shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vPane = (modelMatrix*vec4(position,1.)).xyz;
        vOut = mat3(modelMatrix)*normal;
        vDot = uv;
      `);
      shader.fragmentShader = vary+'uniform vec3 uSkyHorizon, uSkyTop;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 look = normalize(vPane-cameraPosition);
        vec3 refl = reflect(look,vOut);
        float angle = abs(dot(look,vOut));
        float fres = pow(max(0.,1.-angle),3.);
        vec2 local = vec2(dot(vPane.xz,vec2(vOut.z,-vOut.x)),vPane.y);
        vec2 hit = local + 17.*vec2(dot(refl.xz,vec2(vOut.z,-vOut.x)),refl.y)/max(.12,angle);
        vec2 bays = abs(fract(hit/vec2(2.15,3.85))-.5);
        float frame = smoothstep(.315,.38,max(bays.x,bays.y));
        vec3 facing = mix(vec3(.024,.044,.061),vec3(.155,.185,.186),frame);
        vec3 sky = mix(uSkyHorizon,uSkyTop,sqrt(max(refl.y,0.)));
        float skyline = smoothstep(10.,10.9,hit.y);
        outgoingLight = mix(facing,sky,skyline)*(.25+.75*uSkyHorizon) + vec3(.005,.021,.025);
        diffuseColor.a = (gl_FrontFacing ? .39 : .17) + .31*fres;
        float dy = min(abs(vDot.y-1.067),abs(vDot.y-1.648));
        float width = clamp(length(fwidth(vDot)),.001,.042);
        float delta = length(vec2(mod(vDot.x+.05,.1)-.05,dy));
        float dotMask = 1.-smoothstep(.021-width*.5,.021+width*.5,delta);
        outgoingLight = mix(outgoingLight,.87*uSkyHorizon,dotMask);
        diffuseColor.a = mix(diffuseColor.a,.88,dotMask);
        #include <opaque_fragment>
      `);
    };
    const mesh = new THREE.Mesh(geo,material);
    mesh.name = 'Library vestibule glass';
    group.add(mesh);
  }
  return {pane,finish};
}

function entranceCollision(world,f) {
  const y = f.at(0,FLOOR,0).y;
  const block = (u,v,w,d,h=3.1) => world.addCollider(
    [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j]) => plan(u+w*i/2,v+d*j/2)),y-.44,y+h);
  const floor = (w,l,r) => {
    const [x,z] = plan(0,(l+r)/2);
    world.addPlatform({x,z,a:-f.a,hu:w/2,hv:(r-l)/2,y});
  };
  floor(2*HALF,-4.5,-.62);
  floor(7.1,-.62,0);
  floor(8,BACK,-4.5);
  block(0,0,7.12,.127);
  block(0,BACK,8.41,.26);
  for (const side of [-1,1]) {
    const point = i => {
      const t=i*Math.PI/8;
      return [side*(3.55+.66*Math.sin(t)), -.66+.66*Math.cos(t)];
    };
    for (let i=0;i<4;i++) {
      const [u,v]=point(i), [x,z]=point(i+1);
      world.addCollider([plan(u,v),plan(x,z),plan(x-side*.12,z-.093),plan(u-side*.12,v-.093)],y-.18,y+3.21);
    }
    block(side*4.07,-7.23,.27,5.66);
    for (const dir of [-1,1]) {
      const edge = dir>0 ? -.66 : -4.49;
      const limit = AXIS+dir*.635;
      block(side*HALF,(edge+limit)/2,.125,Math.abs(edge-limit));
    }
    block(side*2.52,INNER,3.38,.154);
    block(side*(HALF+.52),AXIS-side*.98,.19,.16,1.09);
  }
  // Counter, side screen and card gates are the interior limits of this model.
  block(1.55,-7.99,3.6,1.22,1.14);
  block(-2.06,-7.92,3.94,.79);
  world.libraryEntranceContains = (x,z) => {
    const u=(x+64.65)*C-(z-1.8)*S, v=(x+64.65)*S+(z-1.8)*C;
    return Math.abs(u)<HALF && v<0 && v>BACK &&
      Math.hypot(Math.max(Math.abs(u)-3.55,0),Math.max(v+.66,0))<.66;
  };
}

// Aluminium edge rails wrap round a quarter-circle at each lawn corner.
// Three notice panels hang just inside the outer glass, clear of the sill.
function facade(ctx) {
  const { f, low, pane, plane } = ctx;
  const { box,sign } = f;
  const w = 7.1;
  pane(f,-3.55,3.55,.223,2.985,0,true);
  box(FRAME,0,3.426,-.049,w,.946,.275);
  box(DARK,0,3.001,.08,w,.07,.09);
  box(DARK,0,3.878,.08,w,.065,.09);
  sign(0,0,3.44,.121,w-.05,.761);
  for (const [h,b,d] of [[.08,.256,.147],[.239,.052,.139],[2.947,.081,.155]])
    box(FRAME,0,h,0,w,b,d);
  for(let i=0;i<=5;i++) {
    const x=(i-2.5)*1.42;
    box(FRAME,x,1.565,0,.062,2.79,.12);
    if(!low) box(BRONZE,x+.021,1.565,.064,.012,2.79,.012);
  }
  const back=plane(0,-.103,Math.PI);
  for(let i=0;i<3;i++) {
    const u=(i-1)*2.83;
    box('#e3e2dd',u,1.588,-.097,.829,1.13,.021);
    sign(2+i,u,1.588,-.083,.811,1.108);
    back.sign(4-i,-u,1.588,.015,.811,1.108);
    if(!low) for(const d of [-1,1]) box(EDGE,u+d*.366,2.542,-.096,.009,.82,.013);
  }
  const count=low?5:10;
  for(const side of [-1,1]) for(let i=0;i<count;i++) {
    const t=(i+.5)*Math.PI/(2*count);
    const u=side*(3.55+.66*Math.sin(t)), v=-.66+.66*Math.cos(t);
    const edge = plane(u,v,side*t), half = .66*Math.tan(Math.PI/(4*count));
    pane(edge,-half-.001,half+.001,.216,2.972,0,true);
    for(const [y,h,d] of [[.063,.328,.147],[2.944,.098,.131],[3.424,.948,.208]])
      edge.box(y>3 ? DARK : FRAME,0,y,0,half*2.35,h,d);
  }
}

// The automatic leaves are shown in their slid-back position. The two
// stiles nearest the centre define the surveyed clear opening.
function slidingDoors(ctx, face, half, width, side) {
  const { pane,batch,low }=ctx, {box,at,sign}=face;
  const gap = width/2;
  for(const d of [-1,1]) {
    const mid=d*(gap+half)*.5, len=half-gap;
    pane(face,mid-len/2,mid+len/2,.211,2.91,-.041,true);
    box(FRAME,mid,.119,-.041,len,.193,.112);
    box(FRAME,d*(half-.036),1.576,0,.076,2.947,.143);
    box(BRONZE,d*(gap+.022),1.566,-.04,.044,2.908,.081);
    box(FRAME,mid,2.437,-.06,len,.073,.093);
    const leaf=gap+.051, x=d*(gap+leaf/2);
    pane(face,x-leaf/2,x+leaf/2,.237,2.347,.047,true);
    for(const i of [-1,1]) {
      const u=x+i*(leaf-.048)/2;
      box(FRAME,u,1.29,.049,.048,2.284,.069);
      if(!low) box(EDGE,u-.018,1.298,.086,.007,2.248,.009);
    }
    for(const y of [.176,2.34]) box(FRAME,x,y,.047,leaf,.095,.081);
    notice(batch,face,'automatic',x,1.395,.088,.377,.075);
    if(half>3) {
      box(FRAME,d*1.88,1.568,-.023,.058,2.78,.097);
      box(FRAME,d*3.08,1.568,-.023,.055,2.78,.097);
    }
  }
  pane(face,-gap,gap,2.453,2.949,-.041);
  box(FRAME,0,2.986,.01,2*half,.102,.158);
  box(BRONZE,0,2.436,.015,3.345,.167,.237);
  box(DARK,0,2.366,.136,3.36,.054,.04);
  box('#151c22',0,2.458,.161,.314,.098,.084);
  box('#3d505e',0,2.445,.207,.259,.035,.014);
  box('#484849',0,FLOOR+.002,0,width+.042,.013,.198);
  for (const z of [-.073,0,.073]) box(EDGE,0,FLOOR+.01,z,width+.05,.009,.019);
  if(side) {
    // Same outward-facing frame on both ends. The north elevation wears
    // the modern blue library name, the opposite end faces the garden.
    box(DARK,0,3.436,-.041,3.947,.952,.261);
    box(BRONZE,0,3.898,.066,3.951,.047,.147);
    if(side>0) notice(batch,face,'north',0,3.432,.103,3.895,.761);
    else notice(batch,face,'direction',1.595,1.385,.069,.539,.168);
    const u=.98;
    box(STEEL,u,.634,.528,.152,1.091,.147);
    box('#4e5458',u,.144,.527,.197,.071,.179);
    box('#42484d',u,1.068,.608,.109,.162,.015);
    for(const [r,z,col] of [[.049,.617,STEEL],[.036,.624,'#37729a']])
      batch.solid.push(part(CYL(r,r,.011,12),col,{...at(u,1.066,z),rx:Math.PI/2,rz:-face.a}));
    if(!low) {
      box(FRAME,-1.53,2.806,.024,.28,.223,.096);
      box(STEEL,-1.53,2.785,.153,.179,.123,.215);
      box('#192329',-1.53,2.782,.264,.11,.095,.019);
    }
  } else {
    box(FRAME,0,3.282,-.017,8.3,.505,.218);
    box(FRAME,0,2.79,.026,.907,.292,.101);
    notice(batch,face,'library',0,2.79,.081,.868,.247);
    ctx.plane(0,INNER,Math.PI).sign('exit',0,2.79,.033,.638,.264);
  }
}

// Colour the floor and soffit once at build time. This gives the back
// corners, counter and frame feet contact shade without runtime lights.
function shadedPanel({batch,f,low},ceiling) {
  const w=ceiling ? 8.319 : 7.942, d=ceiling ? 9.07 : 9.55;
  const z=ceiling ? -5.195 : -4.972;
  const base=new THREE.PlaneGeometry(w,d,low ? 12:20,low ? 15:26);
  const g=part(base,ceiling ? '#e0ddcf':'#d7d5cb', {
    ...f.at(0,ceiling ? 3.281:FLOOR,z),
    rx:ceiling ? Math.PI/2:-Math.PI/2, rz:ceiling ? -f.a:f.a,
  });
  base.dispose();
  const {position:p,color:colour}=g.attributes;
  for(let i=0;i<p.count;i++) {
    const dx=p.getX(i)+64.65, dz=p.getZ(i)-1.8;
    const x=Math.abs(C*dx-S*dz), v=dx*S+dz*C;
    const edge=Math.min(w/2-x,d/2-Math.abs(v-z));
    const lampU=x-1.512, lampV=(v+1.42)%1.439;
    const light=Math.min(Math.abs(lampV),1.439-Math.abs(lampV));
    const spot=Math.exp(-2.1*(lampU*lampU+light*light));
    const corner=.28*Math.exp(-4.9*edge);
    const door=.19*Math.exp(-4.6*Math.abs(v-INNER))*Math.min(1,x*x);
    const desk=v<-6.26 ? .41*Math.exp(-2.9*Math.abs(v+7.56)) : 0;
    const k=.9-corner-door+(ceiling ? .53*spot:.12*spot-desk);
    colour.setXYZ(i,colour.getX(i)*k,colour.getY(i)*k,colour.getZ(i)*k);
  }
  batch.solid.push(g);
}

// Internal welcome area, ending at the card gates and a timber counter.
// The remainder of the library is represented by the original building.
function welcome(ctx) {
  const {f,batch,plane,low}=ctx;
  const {box,at}=f;
  box('#d0ccc3',0,1.77,BACK,8.42,3.56,.2);
  for(const d of [-1,1]) {
    box('#e5e0d6',d*4.095,1.802,-7.237,.212,3.726,5.491);
    box(BRONZE,d*3.973,.187,-7.237,.066,.145,5.49);
    const wall=plane(d*3.964,-6.10,-d*Math.PI/2);
    wall.glass(-1.376,1.376,.345,2.897,0,3,'#324653');
    for(const n of [-1.38,-.46,.46,1.38]) wall.box(FRAME,n,1.604,.082,.061,2.649,.12);
    for(const h of [.321,.941,2.444,2.912]) wall.box(FRAME,0,h,.082,2.796,.067,.124);
  }
  // Transom across the inner end of the entrance and the first two
  // glass card lanes to the left, with the shallow desk opposite.
  f.glass(-3.97,-.078,.132,2.708,-9.807,4,'#485964');
  for(const u of [-3.947,-2.986,-2.017,-1.048,-.088])
    box(FRAME,u,1.448,-9.774,.065,2.654,.119);
  box(BRONZE,-2.02,2.75,-9.713,3.897,.221,.23);
  notice(batch,f,'library',-2.02,2.77,-9.579,1.045,.247);
  for(const u of [-3.493,-2.424,-1.321,-.4]) {
    box('#888e8e',u,.674,-7.944,.154,1.097,.764);
    box('#474c50',u,1.228,-7.944,.17,.073,.795);
    box('#223b4b',u,1.073,-7.544,.131,.154,.053);
    box('#61c4ac',u,1.126,-7.512,.083,.022,.009);
    if(u<-.5) {
      box('#659398',u+.507,.794,-7.925,.904,.345,.053);
      box('#9caea5',u+.507,.967,-7.925,.904,.019,.056);
    }
  }
  box('#1f344a',1.783,1.97,-9.749,3.675,1.884,.136);
  notice(batch,f,'welcome',1.783,2.236,-9.665,1.773,.423);
  box('#b38758',1.55,.626,-8.033,3.579,1.144,1.08);
  box('#564739',1.55,.214,-7.484,3.52,.17,.033);
  if(!low) for(let i=0;i<34;i++) box('#7b5a3b',-.126+i*.101,.721,-7.486,.016,.843,.02);
  box('#dddcd7',1.55,1.186,-8.044,3.68,.074,1.206);
  for(const u of [.654,2.341]) {
    box(BRONZE,u,1.357,-8.184,.07,.289,.065);
    box('#3a4042',u,1.554,-8.184,.597,.359,.096);
    box('#666d70',u,1.559,-8.129,.187,.104,.022);
    if(!low) {
      box('#414443',u,1.232,-8.172,.354,.018,.206);
      for(let j=0;j<5;j++) box('#171d1d',u+.185+.018*j,1.414,-8.132,.009,.05,.018);
    }
  }
  for(const side of [-1,1]) {
    const rear = plane(side*HALF,AXIS,-side*Math.PI/2);
    rear.box('#333639',0,2.82,.206,.632,.273,.099);
    rear.sign('exit',0,2.82,.261,.591,.254);
  }
  // Smooth paving band and anti-slip mats sit above the terrain drape.
  box('#4e5150',0,FLOOR-.082,-5.241,8.4,.143,9.294);
  box('#535555',0,FLOOR-.081,-.312,7.12,.142,.672);
  shadedPanel(ctx,false);
  for(let n=-4;n<=4;n++) box('#a39f98',.82*n,FLOOR,-4.98,.009,.004,9.516);
  for(let n=0;n<12;n++) box('#a39f98',0,FLOOR,-.467-n*.817,7.941,.004,.011);
  for(const d of [-1,1]) {
    box('#444340',d*3.297,FLOOR+.001,AXIS,1.745,.014,2.681);
    box('#353636',d*3.297,FLOOR+.007,AXIS,1.699,.013,2.635);
    if(!low) for(let j=-12;j<=12;j++)
      box('#484948',d*3.297+j*.064,FLOOR+.014,AXIS,.014,.003,2.616);
  }
  shadedPanel(ctx,true);
  box('#dad6cc',0,3.571,-5.195,8.319,.558,9.07);
  box('#c6c1b3',0,3.567,-.371,7.07,.566,.688);
  for(let j=0;j<6;j++) {
    box('#aca99d',0,3.279,-1.362*j-.938,7.985,.011,.015);
    for(const d of [-1,1]) {
      const z = -1.42-j*1.439;
      box('#767971',d*1.512,3.276,z,.548,.055,.548);
      batch.lights.push(part(BOX,WARM,{...at(d*1.512,3.244,z),ry:f.a,sx:.507,sy:.019,sz:.508}));
    }
  }
}

export function buildLibraryEntrance(world,batch,bay,low,group,frame) {
  const plane = (u,v,yaw) => {
    const p = bay.at(u,0,v);
    return frame(batch,p.x,p.y,p.z,bay.a+yaw);
  };
  const glass = glassSkin(group);
  const ctx = { f:bay,pane:glass.pane,low,plane,batch };
  entranceCollision(world,bay);
  facade(ctx);
  for(const d of [-1,1]) slidingDoors(ctx,plane(d*HALF,AXIS,d*Math.PI/2),1.907,1.27,d);
  slidingDoors(ctx,plane(0,INNER,0),4.074,1.66,0);
  welcome(ctx);
  glass.finish();
}

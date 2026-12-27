// The eastern end of the upper court, on either side of the doors to the foyer.
// All surfaces use campus coordinates. The doors themselves belong to the foyer.
import * as THREE from 'three';
import { FlatBuilder, rgb, CYL, part } from './geom.js';
import { drapeSurfaces } from './surfaces.js';

const STEEL = '#a3abae', LIGHT = '#dbdfdd', BLUE = '#013e79', DARK = '#354147';

// UV metres along/across the planks. Joint widths fade continuously as the
// view recedes. Reuse the campus ground noise, lamp glints and wet reflections.
const planks = `
  vec3 boardGrain(vec2 uv,vec3 base) {
    vec2 px=max(fwidth(uv),vec2(.0001));
    float row=floor(uv.y/.167);
    vec2 p=uv+vec2(gHash(vec2(row,4.))*2.7,0.);
    vec2 id=vec2(floor(p.x/3.6),row);
    float seed=gHash(id);
    vec2 gap=abs(mod(p+vec2(1.8,.0835),vec2(3.6,.167))-vec2(1.8,.0835));
    vec2 seam=clamp((.0035+.5*px-gap)/px,vec2(0.),min(vec2(1.),.007/px));
    float detail=1.-smoothstep(.004,.045,px.y);
    float rib=cos(uv.y*390.)*detail;
    float grain=texture2D(uGround,vec2(uv.x*.13,uv.y*2.25)).b-.5;
    float fade=1.-smoothstep(.1,.35,px.y);
    float wear=.11*grain+.03*rib+.16*(seed-.5)*fade;
    float dark=max(seam.x,seam.y)*.74;
    return base*(1.+wear-dark);
  }`;

export function courtyardMaterial(low, ramp=false) {
  const mat = new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey = () => 'imperial-deck-v4-'+low+'-'+ramp;
  mat.onBeforeCompile = shader => {
    drapeSurfaces(shader,low);
    shader.fragmentShader=shader.fragmentShader.replace('void main() {', planks+'\nvoid main() {');
    const treatment = ramp ? `
      float side=abs(vRuv.y);
      float shelter=smoothstep(15.,25.,vRuv.x)*(1.-smoothstep(48.,55.,vRuv.x));
      float occlusion=(1.-.39*shelter)*(1.-.28*smoothstep(1.56,2.19,side));
      diffuseColor.rgb=boardGrain(vRuv,diffuseColor.rgb)*occlusion;
    ` : `
      float band=abs(mod(vRuv.x+3.375,6.75)-3.375);
      float edge=clamp(fwidth(vRuv.x),.002,.21);
      float shade=smoothstep(.18-edge,.18+edge,band);
      float joint=1.-smoothstep(.006,.009+edge,abs(band-.188));
      vec3 square=groundDetail(diffuseColor.rgb,8.,vRuv*1.06,vWxz);
      vec3 paving=square*(mix(.64,1.,shade)-.23*joint);
      // The benches run beside a long checker plate. South of that line,
      // narrow grey courses continue across the landing and the terrace.
      vec2 p=mat2(.992869,.119216,-.119216,.992869)*(vWxz-vec2(61.45,-57.3));
      vec2 px=max(vec2(.0003),fwidth(p));
      vec2 dims=vec2(1.12,.128);
      vec2 q=p+vec2(.373*floor(p.y/dims.y),.009);
      vec2 id=floor(q/dims);
      vec2 gap=abs(mod(q+dims*.5,dims)-dims*.5);
      vec2 seam=clamp((.0027+.5*px-gap)/px,vec2(.0),min(vec2(1.),.0054/px));
      float scale=gHash(id)-.5;
      vec3 warm=vec3(.475,.457,.418);
      vec3 stone=warm*(1.+.26*(texture2D(uGround,p*.49).r-.5)
                    +.117*(texture2D(uGround,p*.178).b-.5)
                    +.093*scale*(1.-smoothstep(.061,.26,px.y))-.59*max(seam.x,seam.y));
      float apron=step(vWxz.x,98.5)*smoothstep(-16.92-px.y,-16.92+px.y,p.y);
      float head=step(vWxz.x,51.58)*step(-60.7,vWxz.y);
      float strip=step(vWxz.x,98.5)*(1.-smoothstep(.221-px.y,.221+px.y,abs(p.y+16.9)));
      float plate=max(strip,head);
      vec2 checker=p*mat2(12.,12.,-12.,12.);
      vec2 texel=abs(fract(checker)-.5);
      float studs=(1.-smoothstep(.186,.27,length(texel)))*(.59-texel.x);
      float grain=(studs-.027)*(1.-smoothstep(.014,.053,max(px.x,px.y)));
      vec3 metal=vec3(.301,.296,.282)+grain*.29;
      paving=mix(mix(paving,stone,apron),metal,plate);
      float skirting=length(max(vec2(-p.x,-p.y),vec2(.0)));
      float wallMask=(1.-smoothstep(18.7,20.4,p.x))*(1.-smoothstep(10.45,11.3,p.y));
      float corner=1.-wallMask*(.14*(1.-smoothstep(.0,2.1,skirting))+.35*exp(-4.*skirting));
      float colonnade=1.-.43*(1.-smoothstep(-15.86,-12.54,p.x));
      paving*=corner*colonnade;
      // Timber apron between the balustrades on the bridge, flush with the stone landings.
      float bridge=step(98.5,vWxz.x)*step(vWxz.x,108.5);
      vec3 timber=boardGrain(vRuv,vec3(.39,.38,.345));
      float wall=125.7+.118*(vWxz.y+86.5)-vWxz.x;
      float brick=-80.3-.113*(vWxz.x-111.9)-vWxz.y;
      float courtShade=1.-.31*(1.-smoothstep(.0,3.,min(wall,brick)))*smoothstep(110.,112.,vWxz.x);
      diffuseColor.rgb=mix(paving,timber,bridge)*courtShade;

      // Inset coir panels, aluminium joint and the black grooved rubber
      // running outside the sliding doors. All at the same depth as the paving.
      vec2 mat=mat2(.99992,-.013,.013,.99992)*(vWxz-vec2(120.39,-85.25));
      vec2 edgeDist=vec2(5.5,3.47)-abs(mat);
      vec2 pixel=max(vec2(.0002),fwidth(mat));
      float covered=step(0.,min(edgeDist.x,edgeDist.y));
      float jointDist=min(min(edgeDist.y,abs(mat.y)),edgeDist.x);
      float trim=1.-smoothstep(.016,.022+pixel.y,jointDist);
      float rubber=1.-.12*smoothstep(.39,.499,abs(fract(mat.x)-.5));
      float ribbing=.061*cos(mat.x*330.)*(1.-smoothstep(.004,.026,pixel.x));
      float grit=texture2D(uGround,vWxz*1.86).r;
      vec3 entrance=mix(vec3(.114,.127,.13)*(rubber+ribbing+.12*(grit-.5)),vec3(.46,.48,.47),trim);
      diffuseColor.rgb=mix(diffuseColor.rgb,entrance,covered);
    `;
    // Replace the default flags, keeping the wet-surface treatment after it.
    shader.fragmentShader=shader.fragmentShader.replace(
      'diffuseColor.rgb = groundDetail(diffuseColor.rgb, vSurf, vRuv, vWxz);',
      '{'+treatment+'}\n');
  };
  return mat;
}

export function timberRamp(ctx,at,length,height) {
  const [ax,az]=at(0,0), [bx,bz]=at(1,0);
  const fb = new FlatBuilder((x,z)=>height((x-ax)*(bx-ax)+(z-az)*(bz-az))+.006,7);
  const pts = [[0,-2.22],[length,-2.22],[length,2.22],[0,2.22]];
  fb.quad(...pts.map(p=>at(...p)),0,rgb('#a09a8e'),pts.flat());
  const deck=fb.mesh(courtyardMaterial(ctx.low,true),0);
  deck.name='Faculty Building · timber boardwalk';
  deck.receiveShadow=true;
  ctx.group.add(deck);
}

// The short red-brick return between the west doors and the Unwin Road corner.
// The upper part overhangs the shopfront at paving level.
function brickReturn(ctx,frame,doors) {
  const {Y,brick,glass,low,glow}=ctx;
  const side=frame(ctx,[126.10,-81.9],Math.PI-.1122);
  const {put,label}=side;
  put('#28343f',7.11,10.37,.071,14.26,12.64,.21);
  put('#a55840',10.78,10.35,.48,6.84,12.7,1.09,brick);
  for (const [y,v,h] of [[Y+.18,.235,.39],[9.39,.88,.2],[16.8,.79,.24]]) put('#c8c2b5',7.11,y,v,14.3,h,v*2);
  put('#655c52',7.11,9.21,.78,14.27,.15,1.4);
  // The first bay at the foyer is glazed all the way to the deck.
  for (let i=0;i<5;i++) {
    const u=.77+1.42*i;
    for (let j=0;j<3;j++) {
      const y=Y+2.1+4.2*j;
      put(i%2?'#3e5a66':'#485f69',u,y,.263,1.44,4.14,.094,glass);
      put('#577e95',u,y-1.51,.328,1.41,.65,.055);
      put('#212e33',u,y-.42,.371,1.4,.067,.09);
      put('#212e33',u,y+1.12,.371,1.4,.067,.09);
      put('#d4d9d3',u,y-2.05,.327,1.45,.17,.25);
    }
    put('#202c36',u-.71,10.4,.35,.077,12.64,.18);
  }
  for (let i=3;i<6;i++) {
    const u=1.26+2.35*i;
    for (const y of [11.58,14.76]) {
      put(DARK,u,y,1.44,1.34,1.62,.09);
      put(i%2?'#36495a':'#435262',u,y,1.5,1.19,1.49,.045,glass);
      put('#c6bba6',u,y-.85,1.55,1.51,.136,.32);
      put(LIGHT,u,y+.22,1.54,1.2,.055,.06);
      if (!low) put('#adada3',u,y-.26,1.54,.044,.99,.061);
    }
    put('#fff4cf',u,9.12,.86,.74,.055,.12,glow);
  }
  // White vertical stone reveals flank the doors off the short side.
  for (const u of [.27,7.13,13.91]) {
    put('#d1c8b9',u,Y+2.56,.296,.37,5.14,.43);
    put('#9b958b',u,Y+.21,.32,.4,.43,.47);
  }
  doors(ctx,side,4.17,Y,.51,4.45);
  put('#d2cbbd',4.17,Y+2.94,.57,4.81,.49,.46);
  put(BLUE,4.17,Y+2.94,.826,4.49,.44,.086);
  label(9,4.17,Y+2.94,.88,3.95,.326);
  // Court name plaque and the map which faces visitors leaving the foyer.
  const enamel='#004779';
  put(enamel,11.05,Y+2.85,1.068,4.23,1.56,.19);
  label(10,10.43,Y+3.14,1.18,2.29,.41);
  label(11,10.48,Y+2.26,1.18,2.49,.134);
  // Four lines of type over a street plan, as on Applied's blue route signs.
  put(enamel,8.24,Y+1.34,1.073,1.14,2.67,.19);
  for (const [i,w] of [[14,.72],[15,.69],[16,.75],[17,.968]]) {
    label(i,8.24,Y+2.47-.153*(i-14),1.19,w,.105);
  }
  put('#d6ddda',8.24,Y+1.19,1.18,1.02,1.35,.025);
  put('#b3cfa0',8.27,Y+1.06,1.205,.34,.33,.021);
  for (const [x,y,w,h] of [[.44,.34,.18,.59],[.2,.51,.16,.24],[-.12,.34,.43,.21],[-.53,.14,.18,.91],[.17,.09,.17,.35],[-.13,-.44,.78,.16],[.51,-.37,.22,.29]]) {
    put('#70859d',8.24+.72*x,Y+1.19+y,1.21,.72*w,h,.024);
  }
  put('#d12837',8.318,Y+1.46,1.23,.053,.053,.026);
  label(6,8.06,Y+.32,1.19,.536,.112);
  // Bollards separate the brick corner and the rail from the main footway.
  for (const [x,z] of [[111.25,-81.35],[110.07,-79.65],[108.95,-78.33],[107.76,-77.01]]) {
    const post=frame(ctx,[x,z],0);
    ctx.parts.push(part(CYL(.079,.084,.94,12),STEEL,{x,y:Y+.47,z}));
    ctx.parts.push(part(CYL(.084,.084,.048,12),DARK,{x,y:Y+.823,z}));
    ctx.parts.push(part(CYL(.071,.092,.044,12),LIGHT,{x,y:Y+.948,z}));
    ctx.parts.push(part(CYL(.13,.14,.056,12),DARK,{x,y:Y+.028,z}));
    post.solid(0,0,.16,.16,Y,Y+.96);
  }
  const west=frame(ctx,[111.89,-80.31],Math.PI/2-.1196);
  west.put('#9e513e',23.5,7.67,.235,47.16,18.16,.64,brick);
  for (const y of [4,9.46,16.81]) west.put('#cbc6b8',23.5,y,.35,47.26,.24,.85);
  for (let i=0;i<12;i++) {
    const u=2.2+3.84*i;
    for (const y of [6.61,11.58,14.76]) {
      west.put(DARK,u,y,.58,1.51,1.95,.15);
      west.put('#435663',u,y,.68,1.39,1.84,.064,glass);
      west.put(STEEL,u,y+.22,.73,1.42,.064,.09);
      west.put(LIGHT,u,y-.995,.697,1.69,.13,.39);
    }
    west.put('#4c5454',u,1.52,.57,2.57,3.3,.14);
    for (let j=0;j<9;j++) west.put('#85847e',u,.16+j*.334,.693,2.57,.073,.19);
  }
}

// The glass and pale metal wing on the north side of the main doors. Travel
// north (negative u) from the shared jamb towards the café and alumni centre.
function cafeWing(ctx,frame,doors) {
  const {Y,glass,low,glow}=ctx;
  const west=frame(ctx,[125.7,-86.5],Math.PI/2-.11694);
  const {put,label,solid}=west;
  put('#697577',-10.92,15.86,.94,21.84,23.66,2.05);
  solid(-10.92,.94,21.84,2.05,Y-.1,27.74);
  for (let i=0;i<12;i++) {
    const u=-.91-i*1.82;
    for (let j=0;j<6;j++) {
      const y=Y+2.58+j*3.88;
      put(i%3===1?'#476275':'#526677',u,y,2.03,1.77,2.91,.091,glass);
      put('#50778f',u,y-1.97,2.09,1.82,.98,.18);
      for (const dy of [-1.5,-.57,.76]) put('#263037',u,y+dy,2.186,1.82,.066,.09);
    }
    put('#25313a',u-.91,15.9,2.17,.073,23.81,.19);
    put('#273138',u,15.9,2.13,.045,23.81,.14);
  }
  for (let i=0;i<=3;i++) put('#deded7',-.19-7.2*i,15.92,2.24,.47,23.81,.76);
  for (let j=0;j<7;j++) put('#b5bebe',-10.92,Y+.1+3.88*j,2.08,21.91,.154,.58);
  put('#e2e1da',-10.92,27.73,1.26,22.2,.28,3.14);
  put('#627279',-.03,15.86,1.01,.11,23.76,2.07);
  for (const [u,i] of [[-6.06,12],[-14.49,13]]) {
    doors(ctx,west,u,Y,2.33,4.25);
    put(BLUE,u,Y+3.01,2.42,4.67,.525,.24);
    label(i,u,Y+3.01,2.56,i===12?2.85:4.09,.376);
    put('#c5c9c8',u,Y+3.48,2.61,5.05,.16,1.31);
    put('#fff3d9',u,Y+3.37,2.77,3.28,.05,.107,glow);
  }
}

// The tree and bench detector interprets this part of the terrace as a single
// low canopy. Keep table furniture clear of the diagonal path across the bridge.
function cafeTerrace(ctx,frame) {
  const {Y,parts,shrubs}=ctx;
  const {put,solid,at}=frame(ctx,[116.3,-92.76],-.1195);
  for (const u of [-4.68,4.13]) {
    put('#7d8283',u,Y+.39,0,1.17,.78,3.29);
    put('#53473a',u,Y+.79,0,1.06,.038,3.18);
    solid(u,0,1.17,3.29,Y,Y+.94);
    for (let j=-3;j<=3;j++) {
      const [x,z]=at(u+.15*Math.sin(j*2),.426*j);
      shrubs.push([x,Y+1.08,z,.39,j%2?'#647947':'#83904b']);
    }
  }
  for (const [u,v] of [[-1.95,.35],[.98,.35],[-1.95,-4.22],[.98,-4.22],[-1.95,-8.47],[.98,-8.47]]) {
    for (let i=-3;i<=3;i++) put(i%2?'#c29e71':'#c8a67e',u,Y+.748,v+i*.122,1.14,.047,.113);
    put(DARK,u,Y+.37,v,.073,.74,.073);
    put(DARK,u,Y+.032,v,.62,.064,.53);
    solid(u,v,1.43,1.5,Y,Y+.78);
    for (const s of [-1,1]) for (const h of [-.29,.29]) {
      put('#be9868',u+h,Y+.44,v+.745*s,.464,.069,.44);
      for (let i=0;i<3;i++) put('#ba966f',u+h,Y+.61+.099*i,v+.93*s,.457,.084,.041);
      for (const du of [-.19,.19]) {
        put(STEEL,u+h+du,Y+.42,v+.93*s,.033,.84,.033);
        put(STEEL,u+h+du,Y+.22,v+.56*s,.033,.445,.033);
      }
    }
  }
  // Pale café parasol with a tapered edge at the scan's 6.6 m high point.
  const [x,z]=at(-.49,.33);
  parts.push(part(CYL(.047,.047,2.56,9),LIGHT,{x,y:Y+1.28,z}));
  const canopy=CYL(.11,1,.47,4); canopy.rotateY(Math.PI/4);
  parts.push(part(canopy,'#c6bca6',{x,y:Y+2.56,z,sx:3.9,sz:2.01,ry:.1195}));
  canopy.dispose();
  put('#e3d9be',-.49,Y+2.267,.33,5.53,.122,2.86);
  for (let j=0;j<3;j++) {
    const u=4.98+j*.73;
    put('#282d2c',u,Y+.492,5.25,.69,.981,.651);
    put(['#529283','#5496a7','#96999b'][j],u,Y+.947,5.25,.697,.178,.683);
    put('#16191b',u,Y+.963,5.605,.483,.133,.025);
  }
  solid(5.71,5.25,2.17,.68,Y,Y+1.05);
}

function lightWell(ctx,frame) {
  const {Y,parts}=ctx;
  for (const [pos,a,len] of [[[98.5,-91.5],0,10],[[98.5,-107.6],Math.PI/2,16.1],[[108.5,-108.1],Math.PI/2,16.6]]) {
    const {put,solid}=frame(ctx,pos,a);
    const count=Math.ceil(len/.139);
    put('#363b3c',len/2,Y+.104,0,len,.106,.088);
    put('#2b3032',len/2,Y+1.128,0,len,.096,.106);
    for (let i=0;i<=count;i++) {
      const w=i%10?.029:.07;
      put('#333939',len*i/count,Y+.58,0,w,1.145,w);
    }
    solid(len/2,0,len,.108,Y,Y+1.16);
  }
  const {put,solid}=frame(ctx,[103.5,-91.5],0);
  put('#475051',0,Y+.33,.42,8.47,.13,.5);
  for (let i=0;i<6;i++) put(i%2?'#a38260':'#b49a77',0,Y+.433,.171+i*.102,8.52,.062,.094);
  for (let i=-3;i<=3;i++) put('#464e52',i*1.33,Y+.18,.4,.108,.36,.47);
  solid(0,.417,8.55,.61,Y,Y+.46);
  for (const x of [97.64,109.43]) {
    const z=-90.9;
    const bin=frame(ctx,[x,z],0);
    parts.push(part(CYL(.32,.32,.932,20),'#353939',{x,y:Y+.48,z}));
    for (let i=0;i<24;i++) {
      const a=2*Math.PI*i/24;
      frame(ctx,[x,z],a).put(i%2?'#966f4a':'#ad8150',0,Y+.448,.326,.076,.825,.031);
    }
    parts.push(part(CYL(.235,.337,.093,20),'#adb0ab',{x,y:Y+.953,z}));
    parts.push(part(CYL(.186,.186,.024,20),'#242a28',{x,y:Y+1,z}));
    bin.solid(0,0,.658,.658,Y,Y+.971);
  }
}

export function eastApproach(ctx,frame,doors) {
  lightWell(ctx,frame);
  brickReturn(ctx,frame,doors);
  cafeWing(ctx,frame,doors);
  cafeTerrace(ctx,frame);
}

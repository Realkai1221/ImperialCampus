// Indoor light is evaluated in the same local metres as the drawing.
// Rasterise the footprints once per storey. Furniture casts a short dark
// contact and a diffuse shadow. Partitions also attenuate the light from
// each street. This keeps a table on L3 from darkening the room below.
import * as THREE from 'three';
import {groundTexture} from './surfaces.js';

export const finishes=['paint','stone','timber','oak','carpet','ceiling','steel','cloth',
  'gloss','whiteboard','glass','lamp','books','screen','slats','mesh','frost','terrazzo','contact',
  'tower','fleck','parquet','perforated','ribbed'];

// A single original frame of the simulator, looking across Queen's Lawn.
// Shared by the lectern previews and the large projection screens.
let wallpaper;
function desktopImage(){
  if(!wallpaper&&typeof HTMLImageElement!=='undefined'){
    wallpaper=new THREE.TextureLoader().load(new URL('../data/queens-lawn.jpg',import.meta.url).href);
    wallpaper.colorSpace=THREE.SRGBColorSpace;
  }
  return wallpaper;
}

export function lightField({library,low,level,y,cabin}){
  const x0=cabin?-2:library?-41:20,z0=cabin?-3:library?-54:-27,step=low?.25:.14;
  const nx=Math.ceil((cabin?4:library?68:149)/step),nz=Math.ceil((cabin?4:library?56:28)/step);
  const pixels=new Uint8Array(nx*nz*4);
  const mask=new Uint8Array(nx*nz);
  const rect=new THREE.Vector4(x0,z0,1/(nx*step),1/(nz*step));
  // A rotated box can be much narrower than a sample. Evaluate the
  // signed edge distance before taking the softer tail of its shadow.
  function paint(u,v,w,d,a,channel,strength,blur,wall=false) {
    const c=Math.cos(a),s=Math.sin(a),dx=w*.5,dz=d*.5;
    const reachX=(dx+blur)*Math.abs(c)+(dz+blur)*Math.abs(s);
    const reachZ=(dx+blur)*Math.abs(s)+(dz+blur)*Math.abs(c);
    const i0=Math.max(0,Math.floor((u-x0-reachX)/step)),i1=Math.min(nx,Math.ceil((u-x0+reachX)/step));
    const j0=Math.max(0,Math.floor((v-z0-reachZ)/step)),j1=Math.min(nz,Math.ceil((v-z0+reachZ)/step));
    for(let j=j0;j<j1;j++){
      const t=z0+(j+.5)*step-v;
      for(let i=i0;i<i1;i++){
        const x=x0+(i+.5)*step-u,ax=Math.abs(c*x-s*t)-dx,az=Math.abs(s*x+c*t)-dz;
        const k=j*nx+i,m=4*k+channel;
        if(wall&&ax<step*.45&&az<step*.45)mask[k]=Math.max(mask[k],wall);
        const a=Math.max(ax,0),b=Math.max(az,0),dd=(a*a+b*b)/(blur*blur);
        if(dd<1)pixels[m]=Math.max(pixels[m],Math.min(255,255*strength*(1-dd)*(1-dd)));
      }
    }
  }
  function obstruction(u,v,w,d,lo,hi,a,glazed=false){
    if(lo>y+1.1||hi<y+.22)return;
    const full=hi>y+1.95;
    // Frames cast a short contact but borrow daylight from the room
    // beyond the glass. An opaque pier always wins at a glazed corner.
    const barrier=full&&Math.max(w,d)>1.4?(glazed?1:2):0;
    paint(u,v,w,d,a,full?0:2,glazed?.49:full?.87:.74,glazed?.51:full?1.18:.63,barrier);
  }
  function shade(u,h,v,w,d,p=.48,a=0){
    if(Math.abs(y-h)>.12)return false;
    paint(u,v,w*.72,d*.72,a,3,p,Math.min(.52,.132+.177*Math.min(w,d)));
    return true;
  }
  function finish(){
    // Transmitted daylight in section. Deepest part of the reading hall
    // receives bounced skylight only. The archive has no outside windows.
    const stepL=Math.exp(-step/(library&&level<4?5.1:6.68));
    function trace(k,n,stride,strength){
      let light=strength,blocked=0;
      for(let i=0;i<n;i++,k+=stride){
        const m=k*4+1;
        if(mask[k]>blocked&&i*step>1.32)light*=mask[k]===1?.76:.34;
        pixels[m]=Math.min(255,pixels[m]+light);
        light*=stepL;
        blocked=mask[k];
      }
    }
    if(level>0) {
      for(let i=0;i<nx;i++) {
        const u=x0+step*i;
        const front=library?(u<=-4.5||level===1?-4.73:-10.97):(level<3?-4.98:-2.08);
        const back=library?(u<=-4.5?-52:-48.3):-22.39;
        const from=Math.floor((back-z0)/step),to=Math.ceil((front-z0)/step);
        const str=library&&level>1&&level<4?128:219;
        trace(from*nx+i,to-from,nx,str*.91);
        trace(to*nx+i,to-from,-nx,str);
      }
      for(let j=0;j<nz;j++) {
        const from=Math.ceil(((library?-38.7:23.6)-x0)/step);
        trace(j*nx+from,nx-from,1,library?186:72);
      }
    }
    const map=new THREE.DataTexture(pixels,nx,nz);
    map.minFilter=map.magFilter=THREE.LinearFilter;
    map.needsUpdate=true;
    return {map,rect};
  }
  return {obstruction,shade,finish};
}

// Per-primitive finish is an instanced attribute. No unique material or
// texture per desk, book or PC, and no lights attached to the camera.
const vary=`
  varying vec3 vRoomP,vRoomN,vRoomEye;
  varying vec3 vCentre;
  varying vec2 vRoomUV,vFace;
  varying float vFinish;
`;

const common=`
  uniform vec4 roomRect;
  uniform vec2 roomHeight;
  uniform float roomNight;
  uniform float arrivalFloor;
  uniform float greatHall;
  uniform float upperPair;
  uniform sampler2D roomAO,roomGrain,roomImage;
  float code(vec2 p) {
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float seam(vec2 p,vec2 width){
    vec2 d=max(fwidth(p),vec2(.00001));
    vec2 border=clamp((width-abs(fract(p+.5)-.5))/d+.5,0.,1.)*min(vec2(1.),width/d+.18);
    return max(border.x,border.y);
  }
  vec2 grid(vec2 p) {
    vec2 bay=vec2(2.7,3.);
    return mod(p+bay*.5,bay)-.5*bay;
  }
  // A run of shelves shares one pair of faces. Vary the binding,
  // catalogue label, foil and height for each volume in physical units.
  vec3 binding(vec2 q,float seed,float v){
    float row=floor(vCentre.y*12.);
    float u=q.x*21.7+seed+row*7.4+.038*sin(q.x*17.2)*v;
    u+=.19*sin(u*1.72)+.2*cos(u*.733);
    float s=code(vec2(floor(u),row+seed)),t=code(vec2(row+23.,floor(u)-seed));
    float top=.71+.29*t,side=fract(u);
    vec3 col=s<.15?vec3(.071,.12,.2):s<.31?vec3(.45,.089,.043):
             s<.43?vec3(.07,.24,.202):s<.55?vec3(.73,.426,.06):
             s<.69?vec3(.115,.115,.135):s<.82?vec3(.102,.24,.52):
             vec3(.74,.696,.62);
    col*=.74+.65*t;
    float title=step(.61*top,v)*step(v,.88*top)*step(.62,fract(v*(27.+s*15.)));
    col=mix(col,vec3(.88,.812,.65),title*.84*step(.22,side)*step(side,.78));
    float foot=step(.062,v)*step(v,.23)*step(.12,t);
    col=mix(col,vec3(.94,.903,.85),foot*.83);
    col*=(.22+.92*smoothstep(.003,.193,min(side,1.-side)))*(.76+.24*sin(side*3.14));
    col*=.75+.25*smoothstep(.02,.23,min(v,1.-v));
    col=mix(col,vec3(.044,.041,.04),smoothstep(top-.02,top,v));
    return mix(col,vec3(.292,.24,.198),smoothstep(.34,1.48,fwidth(u)));
  }
  // Lit, sleeping and occupied displays. Evaluate the pattern per machine
  // so moving or crouching cannot change which screen is awake.
  vec3 desktop(vec2 uv) {
    float pick=code(floor(vCentre.xz*16.)+floor(vCentre.y));
    bool projector=vFace.y>.64;
    vec3 wall=vec3(.004,.006,.009);
    if(projector){
      wall=mix(vec3(.008,.024,.11),vec3(.017,.104,.46),uv.x*.72+uv.y*.27);
      float mark=uv.x-.56+.38*uv.y;
      if(mark>.31&&mark<.62)wall+=vec3(.01,.15,.31)*(.67+.33*sin(26.*mark));
      if(uv.x<.435&&uv.x>.067&&uv.y>.585&&uv.y<.684)wall=vec3(.72,.81,.92);
      if(uv.x<.286&&uv.x>.067&&uv.y>.506&&uv.y<.541)wall=vec3(.21,.57,.74);
    }else if(pick>.245){
      float d=uv.y-.41-.13*cos(uv.x*5.37+pick)+uv.x*.163;
      float path=exp(-abs(d)*5.);
      wall+=vec3(.014,.121,.41)*(.31+.8*uv.x+.417*uv.y)*(.35+1.5*path);
      wall+=vec3(.126,.37,.48)*exp(-69.*abs(d))*uv.x;
      if(pick>.79&&uv.x>.156&&uv.x<.913&&uv.y>.11&&uv.y<.904){
        wall=vec3(.603,.639,.641);
        if(uv.y>.81||uv.x<.333)wall*=vec3(.074,.15,.229);
        else if(uv.x>.409&&uv.x<.86&&uv.y>.231&&fract(uv.y*18.)>.66)
          wall*=.23+.71*step(.8,fract(uv.x*8.13+floor(uv.y*18.)*.766));
      }else if(uv.x<.061&&uv.y>.486&&uv.x>.016)wall+=vec3(.54,.51,.37)*step(.607,fract(uv.y*9.));
      if(uv.y<.054)wall=vec3(.012,.02,.031)+vec3(.29,.39,.49)*step(.47,fract(uv.x*33.))*step(.29,uv.x)*step(uv.x,.69);
    }
    return wall;
  }
`;

const diffuse=`
  vec3 p=vRoomP,n=normalize(vRoomN),eye=normalize(vRoomEye);
  vec2 st=abs(n.y)>.64?p.xz:vec2(abs(n.x)>.68?p.z:p.x,p.y);
  vec2 r=(p.xz-roomRect.xy)*roomRect.zw;
  vec4 field=texture2D(roomAO,r);
  float h=p.y-roomHeight.x,H=roomHeight.y;
  float wing=p.x<144.54?p.x-131.51:156.93-p.x;
  float edge=4.08+wing*(p.x<144.54?.15753:.16667)-abs(p.z+12.35);
  bool raked=upperPair>.5&&wing>-.092&&edge>-.116&&abs(p.x-144.54)>1.344;
  if(raked){
    float d=clamp(((p.x<144.54?11.68:11.04)-wing-1.298)/7.163,0.,1.)*2.877;
    h+=d;
    H+=d;
  }
  if(arrivalFloor>.5&&((p.x> -16.&&p.z> -7.226)||(p.x< -16.&&p.z> -11.74)||(p.x> -3.01&&p.z> -12.251))){
    h+=.96;
    H+=p.x> -4.53?.33:.96;
  }
  float day=field.g*(1.-roomNight);
  float fres=pow(clamp(1.-abs(dot(n,eye)),0.,1.),3.);
  float grain=texture2D(roomGrain,st*.86).r-.5;
  float k=vFinish;
  vec2 q=grid(p.xz);
  float pool=exp(-1.34*q.x*q.x-.32*q.y*q.y);
  float nearFloor=1.-smoothstep(.008,.53,h);
  float nearCeiling=smoothstep(H-.57,H,h);
  float occlusion=(1.-field.r*(.128+.32*nearFloor+.25*nearCeiling))
     *(1.-nearFloor*min(.775,.83*field.a+.37*field.b));
  if(abs(n.y)<.67)occlusion*=(.52+.48*smoothstep(-.04,.45,h))*(1.-.086*nearCeiling);
  vec3 warm=vec3(1.075,1.,.901);
  float keyDirection=dot(n,normalize(vec3(-q.x,max(.46,H-h),-q.y)));
  vec3 key=warm*(.493+.213*pool+.137*n.y+.125*keyDirection+.057*n.z-.087*roomNight);
  vec3 fromSky=vec3(.414,.592,.847)*day*(.817+.37*n.y+.18*n.z);
  if(raked){
    float spot=mod(wing+.357,2.98)-1.49;
    float bounce=exp(-.66*edge*edge-.81*spot*spot-.49*(H-h-.98)*(H-h-.98));
    float stage=1.-smoothstep(.4,3.3,wing);
    key+=warm*(.536*bounce+.186*stage);
    fromSky*=.136;
  }
  // The auditorium is two storeys high. It gets its light from the
  // timber vault, wall sconces and the blue wash around the screen.
  if(greatHall>.5&&p.x>=131.37&&p.z< -3.14){
    float z=abs(p.z+12.793);
    float d=max(0.,9.35-z);
    float bay=mod(p.x-134.754+2.3745,4.749)-2.3745;
    float sconce=exp(-1.09*bay*bay-.697*d*d-.82*(h-2.1)*(h-2.1));
    float cove=exp(-.81*d*d-.822*(h-3.32)*(h-3.32));
    float down=exp(-.541*pow(abs(mod(p.x-132.89,1.988)-.994),2.)-.247*pow(abs(mod(z,3.044)-1.522),2.));
    float onStage=smoothstep(156.,161.8,p.x);
    float spot=exp(-.374*(z-3.682)*(z-3.682)-.234*(p.x-161.2)*(p.x-161.2));
    float wash=exp(-.246*(z-5.145)*(z-5.145))*onStage;
    float spill=exp(-.042*(z*z)-.026*(p.x-164.)*(p.x-164.));
    vec3 shaft=normalize(vec3(1.4,3.6,-.135*(p.z+12.793)));
    key=vec3(.347,.338,.324)*(.879+.54*down+.324*dot(n,shaft)+.149*n.y);
    key+=vec3(1.,.745,.462)*(.092+.861*sconce+.317*cove+.713*spot);
    key*=1.-.351*smoothstep(4.48,6.78,h)-.165*roomNight;
    fromSky=vec3(.101,.389,1.183)*(.8*wash+.42*spill+.04);
    occlusion*=1.-.191*exp(-1.28*d*d);
  }
  vec3 diffuse=(key+fromSky)*occlusion;
  vec3 gloss=vec3(0.);
  vec3 R=reflect(-eye,n);
  vec2 spot=grid(p.xz+R.xz*(H-h)/max(R.y,.049));
  float reflection=exp(-spot.x*spot.x*17.-spot.y*spot.y*1.37)*smoothstep(.03,.3,R.y);
  if(k>22.5){
    // Etched bands on the group-room glazing. Fade the fine flutes to
    // their average before they are too small to resolve on a phone.
    float du=vRoomUV.x*vFace.x;
    float line=1.-smoothstep(.003,.009,abs(mod(du+.164,.328)-.164));
    float fine=cos(du*412.)*(1.-smoothstep(.003,.012,fwidth(du)));
    diffuseColor.rgb*=.875+.078*fine-.18*line+.174*vRoomUV.y;
    gloss=warm*.118*reflection+vec3(.08,.101,.11)*day;
    diffuseColor.a=.61+.24*line+.12*fres;
  }else if(k>21.5){
    // Staggered perforations in the portable dividers. A blended sheet
    // is cheaper than drawing a circle for every hole in the aluminium.
    vec2 uv=vRoomUV*vFace*vec2(84.,97.);
    float footprint=max(fwidth(uv.x),fwidth(uv.y));
    uv.x+=.5*mod(floor(uv.y),2.);
    float radius=length(fract(uv)-.5);
    float aa=clamp(footprint*.43,.015,.31);
    float sheet=smoothstep(.325-aa,.325+aa,radius);
    diffuseColor.a=mix(sheet,.675,smoothstep(.31,.93,footprint));
    diffuseColor.rgb*=.97+.21*grain;
    gloss=warm*(.075+.34*reflection+.093*fres);
  }else if(k>20.5){
    // Squares of short, alternating parquet fingers.
    vec2 unit=st/.324;
    vec2 boards=mod(floor(unit.x)+floor(unit.y),2.)<.5?unit.xy:unit.yx;
    boards.y*=5.;
    float stain=code(floor(boards));
    float wood=texture2D(roomGrain,boards*vec2(.043,.156)).b-.5;
    diffuseColor.rgb*=.694+.436*stain+.33*wood+.165*grain-.347*seam(boards,vec2(.006,.018));
    gloss=warm*(.024+.189*fres)*reflection+vec3(.023,.02,.018)*smoothstep(.24,.9,R.y);
  }else if(k>19.5){
    vec2 cell=st*vec2(11.33,13.05);
    cell.x+=mod(floor(cell.y),2.)*.5;
    vec2 b=abs(fract(cell)-.5);
    float edge=max(b.x*.861+b.y*.5,b.y);
    float dotInk=1.-smoothstep(.31,.42,edge);
    float accent=code(floor(cell));
    diffuseColor.rgb*=.87+.76*grain+dotInk*(.171+step(.894,accent)*(.986+accent));
  }else if(k>18.5){
    vec2 uv=vRoomUV;
    vec3 scene=texture2D(roomImage,uv).rgb;
    float trim=step(.743,uv.y)*step(uv.y,.789)*step(.08,uv.x)*step(uv.x,.262);
    diffuseColor.rgb=mix(scene,vec3(.77,.87,.92),trim);
    diffuse=vec3(.873);
    gloss=vec3(.012,.024,.036)*(.72+reflection+fres);
  }else if(k>17.5){
    vec2 edge=abs(vRoomUV-.5);
    diffuseColor.a=.37*(1.-smoothstep(.13,.5,max(edge.x,edge.y)));
  } else if(k<.5) {
    diffuseColor.rgb*=.983+.096*grain;
    diffuse+=warm*(.041+.145*pool)*smoothstep(.15,1.36,h);
  } else if(k<1.5 || k>16.5) {
    float joint=seam(st/(k>16.5?1.25:.601),vec2(.0024));
    diffuseColor.rgb*=.99+grain*(k>16.5?.37:.12)-.26*joint;
    gloss=warm*reflection*(.034+.148*fres)+day*vec3(.065,.094,.111)*fres;
  } else if(k<3.5) {
    vec2 uv=k<2.5?st:st.yx;
    vec2 boards=k<2.5?uv/vec2(.391,2.93):uv/vec2(1.46,.107);
    if(k>=2.5)boards.x+=.362*floor(boards.y);
    float joint=seam(boards,vec2(.002,.009));
    vec2 grainUV=k<2.5?uv.yx:uv;
    float band=texture2D(roomGrain,grainUV*vec2(.095,.566)).b-.5;
    float fibre=texture2D(roomGrain,grainUV*vec2(.127,1.87)).r-.5;
    diffuseColor.rgb*=.881+.206*code(floor(boards))+.29*band+.27*fibre-.32*joint;
    gloss=warm*(.019+.19*fres)*reflection+vec3(.02,.028,.036)*day;
  } else if(k<4.5){
    vec2 carpet=st/.501;
    float direction=mod(floor(carpet.x)+floor(carpet.y),2.);
    vec2 fibre=direction<.5?st.xy:st.yx;
    float line=texture2D(roomGrain,fibre*vec2(.193,1.47)).r-.5;
    diffuseColor.rgb*=.903+.122*code(floor(carpet))+.047*direction+.229*line+.42*grain-.147*seam(carpet,vec2(.004));
  } else if(k<5.5) {
    vec2 uv=st/.6;
    if(arrivalFloor>.5&&p.z<(p.x< -4.5?-11.73:-12.48)){
      // The coffered slab at the entrance sits behind the service runs.
      // Darken the return where each of the concrete ribs meets the slab.
      vec2 rib=abs(mod(st+.45,.9)-.45);
      float inset=smoothstep(.038,.243,min(rib.x,rib.y));
      diffuse=warm*(.212+.191*inset+.164*pool+.19*day)*occlusion;
      diffuseColor.rgb*=.95+.293*grain+.14*code(floor(st/.9));
    }else{
      diffuseColor.rgb*=.952+.26*grain-.516*seam(uv,vec2(.0061));
      diffuse=warm*(.47+.316*pool+.092*code(floor(uv))+.205*day)*occlusion;
      // Small return shadow at the housings of the suspended strip lights.
      float casing=exp(-78.*q.x*q.x-3.31*max(0.,abs(q.y)-.993));
      diffuse*=1.-.22*casing;
    }
  } else if(k<6.5) {
    float band=.5+.5*sin(5.7*dot(n,eye)+st.x*4.14-1.43*st.y+R.z*1.4);
    float brushed=texture2D(roomGrain,st*vec2(.331,5.4)).r-.5;
    diffuseColor.rgb*=.65+.194*brushed+.432*band+.266*fres;
    gloss=vec3(.147,.155,.16)*(pow(band,6.)+reflection+.27*day);
  } else if(k<7.5){
    vec2 warp=st*vec2(347.,460.);
    float weave=sin(6.283*warp.x)*sin(6.283*warp.y);
    weave*=1.-smoothstep(.18,.58,max(fwidth(warp.x),fwidth(warp.y)));
    float nap=texture2D(roomGrain,st*vec2(.382,.746)).b-.5;
    diffuseColor.rgb*=.955+.453*grain+.213*nap+.109*weave+.44*fres;
  } else if(k<9.5) {
    gloss=vec3(.093,.108,.117)*(.84*reflection+.31*max(0.,R.y)+fres);
    if(k>8.5)diffuse=vec3(.927,.915,.888);
  } else if(k<10.5||k>15.5){
    float edge=.28*fres;
    diffuse=vec3(.49+.156*R.y);
    gloss=warm*reflection*.528+vec3(.18,.233,.266)*day;
    diffuseColor.a=k>15.5?.62+edge:.104+.183*reflection+edge;
  } else if(k<11.5) {
    diffuseColor.rgb*=1.06;
    diffuse=vec3(1.);
  } else if(k<12.5) {
    if(abs(n.y)<.4)diffuseColor.rgb=binding(st,floor((abs(n.x)>.68?p.x:p.z)*5.),vRoomUV.y);
  } else if(k<13.5) {
    diffuseColor.rgb=desktop(vRoomUV);
    diffuse=vec3(1.);
    gloss=vec3(.04,.051,.066)*(.128+.794*reflection+.74*day+fres);
  } else if(k<14.5) {
    diffuseColor.rgb*=1.-.64*seam(st/vec2(.063,9.),vec2(.091,0.));
  } else {
    diffuseColor.rgb*=.862+.433*grain-.39*seam(st/.012,vec2(.097));
  }
  if(k<9.5 && (k<3.5||k>5.5)) {
    vec2 border=min(vRoomUV,1.-vRoomUV)*vFace;
    float nearest=min(border.x,border.y);
    float aa=clamp(fwidth(nearest),.0006,.1);
    float edge=1.-smoothstep(.001,.004+aa,nearest);
    float weight=edge*min(1.,.009/aa);
    diffuse*=1.-weight*.109;
    gloss+=vec3(.117,.12,.125)*weight*(.21+max(n.y,0.)+.52*fres);
  }
  diffuseColor.rgb=diffuseColor.rgb*diffuse+gloss;
`;

// Backface culling on the thin panes keeps a single reflection per sheet.
export function studyMaterial(f,field,glass=false){
  const mat=new THREE.MeshBasicMaterial({transparent:glass,depthWrite:!glass});
  mat.customProgramCacheKey=()=>'reading-hall-v4';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{roomAO:{value:field.map},roomRect:{value:field.rect},
      roomNight:f.night,roomHeight:{value:new THREE.Vector2(f.y,f.h)},roomGrain:groundTexture,
      arrivalFloor:{value:f.library&&f.level===1?1:0},greatHall:{value:!f.library&&f.level===2?1:0},
      upperPair:{value:!f.library&&f.level===5?1:0},
      roomImage:{value:desktopImage()}});
    shader.vertexShader='attribute float finish;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vRoomP=(instanceMatrix*vec4(position,1.)).xyz;
      vCentre=instanceMatrix[3].xyz;
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vFace=abs(normal.y)>.64?size.xz:abs(normal.x)>.68?size.zy:size.xy;
      vRoomN=normalize(mat3(instanceMatrix)*normal);
      vRoomEye=(vec4(cameraPosition-(modelMatrix*vec4(vRoomP,1.)).xyz,0.)*modelMatrix).xyz;
      vFinish=finish;
      vRoomUV=uv;
    `);
    shader.fragmentShader=vary+common+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n{'+diffuse+'}');
  };
  return mat;
}

// Local measurements in metres along Sherfield are shared with the mesh.
// Narrow highlights, paver joints and ventilation slots all fade with distance.
import { GALLERY_DROP, EEE_BASE, EEE_LIP, NARROWS } from './walkwayDetail.js';

export const lightModel=`
uniform sampler2D uWalkGrain;
uniform float uWalkWet, uWalkNight;
float walkRand(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1031,.1129,.1497));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float walkLine(vec2 p, vec2 line) {
  vec2 edge=abs(fract(p+.5)-.5);
  vec2 fw=max(vec2(.00001),fwidth(p));
  vec2 k=clamp((line-edge)/fw+.5,0.,1.)*min(vec2(1.),line*2.15/fw);
  return max(k.x,k.y);
}
float walkSpot(vec2 p) {
  vec2 a=floor(p);
  float s=walkRand(a);
  vec2 offset=vec2(s,walkRand(a+2.41))*.76+.12;
  vec2 delta=fract(p)-offset;
  float w=max(.002,length(fwidth(p))*.42);
  return (1.-smoothstep(.024-w,.067+w,length(delta)))*min(1.,.114/w)*smoothstep(.68,.77,s);
}
`;

export const walkSurface=`
  vec2 p = vWalk.xz-vec2(43.5,-57.7);
  vec2 along=vec2(-.99351,.11373), transverse=vec2(-.11373,-.99351);
  vec2 uv=vec2(dot(p,along),dot(p,transverse));
  float u=uv.x,v=uv.y;
  float rise=${GALLERY_DROP}*(clamp((${EEE_BASE}-u)/${(EEE_BASE-EEE_LIP).toFixed(3)},0.,1.)+
                             clamp((u-167.45)/17.19,0.,1.));
  float h=vWalk.y-walkLevel-rise;
  vec3 face=normalize(vWalkFace), toEye=normalize(cameraPosition-vWalk);
  vec2 w=abs(face.y)>.55?uv:vec2(dot(abs(vec2(dot(face.xz,along),dot(face.xz,transverse))),uv.yx),h);
  vec4 grain0=texture2D(uWalkGrain,w/1.381)-.5;
  vec4 grain1=texture2D(uWalkGrain,mat2(.8,.6,-.6,.8)*w/7.821)-.5;
  float grain=grain0.x+.5;
  float north=max(1.-smoothstep(33.8,42.,u),smoothstep(98.,109.,u));
  float bridge=smoothstep(165.4,167.,u);
  float narrow=step(${NARROWS},u)*(1.-bridge);
  float opening=mix(north*smoothstep(-2.95,2.86,v),1.-smoothstep(.1,2.6,v),bridge);
  float wash=pow(.5+.5*cos((u-20.)*1.01342),3.0)*exp(-.47*v*v);
  float pier=mod(u-17.05+3.725,7.45)-3.725;
  float sun=opening*(.94-.89*uWalkNight);
  bool aceRoom=(abs(u-82.87)<2.13&&v>2.625);
  bool commonRoom=(u>61.4&&u<93.99&&v< -2.75);
  if(aceRoom)h-=.151*clamp(1.+floor((v-4.66)/.291),0.,13.);
  if(abs(u-46.66)<2.132&&v>1.5431)h-=.143*clamp((v-1.5431)/1.3039,0.,1.);
  float ceiling=3.148-narrow*.429-.35*bridge;
  float soffit=mix(.59,1.,smoothstep(0.,.65,abs(ceiling-h)));
  float lower=1.-smoothstep(0.,.29,h);
  float pitch=mix(2.648,2.476,bridge);
  float beam=abs(mod(u-${NARROWS}+pitch*.5,pitch)-pitch*.5);
  float underFrame=1.-.26*(1.-smoothstep(.06,.34,beam))*max(bridge,narrow);
  vec3 lightBounce=vec3(.19,.168,.13)+vec3(.173,.215,.276)*sun;
  float baseDark=mix(.61,1.,smoothstep(.0,.35,h));
  if(abs(h)<.032 && face.y>.97) {
    float d=abs(v);
    float tileWidth=mix(.607,.538,bridge);
    vec2 grid=(uv+vec2(.125,.21+narrow*.237-.279*bridge))/tileWidth;
    float tile=walkRand(floor(grid));
    float grout=walkLine(grid,vec2(.0068));
    float bevel=walkLine(grid+.009,vec2(.011));
    float band=1.-smoothstep(.089,.094,abs(v+1.958));
    float wall=abs(v+.454);
    float gap=mix(2.639-d,wall,narrow);
    gap=mix(gap,min(v+.08,2.275-v),bridge);
    float column=length(max(vec2(abs(pier),abs(v-2.2))-.232,vec2(0.)));
    float shaft=mix(1.-smoothstep(.14,.42+.16*(2.5-v),abs(pier-(2.55-v)*.59)),1.-smoothstep(.04,.31,beam),narrow);
    float damp=smoothstep(.91,2.694,mix(v,2.66-v,bridge))*north;
    float stains=grain1.b*.28+grain1.a*.35+.32*grain0.b+.24*grain0.a;
    float polishing=smoothstep(-.07,.13,stains)*damp;
    float wet=clamp((.74*polishing+.19*damp)*(.39+.89*uWalkWet),0.,1.);
    float distanceMask=1.-smoothstep(.076,.33,max(fwidth(uv.x),fwidth(uv.y)));
    float flecks=walkSpot(uv*5.47)*distanceMask;
    vec3 stone=diffuseColor.rgb;
    if(u>15.8&&u<132.2&&v< -2.045)stone=mix(stone,vec3(.401,.267,.217),smoothstep(-2.045,-2.23,v));
    if(u<132.2&&u>15.8)stone*=1.-.42*band+.121*band*sin(u*185.)*distanceMask;
    if(narrow>.6&&v>2.31&&v<2.528) {
      vec2 hole=uv*vec2(22.,22.);
      float dotGrid=1.-smoothstep(.17,.315,length(fract(hole)-.5));
      stone=vec3(.078,.079,.075)*(1.-.854*mix(.26,dotGrid,distanceMask));
    }
    stone*=.844+tile*.211+stains*.65+.36*grain0.x+.13*grain1.x;
    stone*=1.-.32*bevel;
    stone=mix(stone,stone*.33+vec3(.36,.348,.308),grout);
    stone+=.177*flecks;
    float edge=.48+.52*smoothstep(.0,.57,gap);
    float shadow=mix(.45,1.,smoothstep(.0,.53,column));
    shadow=mix(shadow,.79+.21*smoothstep(.09,.39,beam),max(narrow,bridge));
    if(narrow>.5||u<132.2) {
      float a=min(abs(u-140.76),min(abs(u-148.57),abs(u-161.17)));
      float b=min(min(abs(u-16.51),abs(u-34.3)),min(abs(u-109.1),abs(u-126.74)));
      float binDistance=length(max(vec2(min(a,b),abs(v-2.19))-.257,vec2(0.)));
      shadow*=.281+.719*smoothstep(0.,.392,binDistance);
    }
    float haze=pow(1.-abs(toEye.y),2.4);
    float exposure=.61+.49*sun+.144*wash+.19*max(bridge,narrow);
    exposure*=1.-shaft*(sun*.16+.068);
    diffuseColor.rgb=stone*edge*shadow*exposure*(1.-.48*wet);
    lightBounce+=vec3(.247,.213,.177)*wash+vec3(.21,.26,.31)*haze;
    // Open-edge reflections are interrupted by the rail and stair columns.
    vec2 through=vec2(dot(toEye.xz,along),dot(toEye.xz,transverse))/max(.061,abs(toEye.y));
    vec2 fp=uv-2.82*through;
    float globe=length(vec2(mod(fp.x-20.+3.1,6.2)-3.1,.68*fp.y));
    float gleam=(1.-smoothstep(.01,.78,globe))*.062;
    float skyStrip=(.021+.096*wet)*opening*(.42+.58*underFrame);
    float sheen=(gleam+skyStrip*(1.-uWalkNight))*haze;
    totalEmissiveRadiance+=vec3(.92,.945,.99)*sheen*shadow*edge;
    baseDark=.925;
  } else if(h>.04&&h<3.33) {
    float edge=mix(abs(v+2.65),abs(v+.45),narrow);
    edge=mix(edge,abs(v-2.74),bridge);
    float crossbar=mix(1.,underFrame,smoothstep(1.41,2.85,h));
    float roomDim=.565+.369*sun+.114*wash+.117*narrow;
    if(abs(v)>2.75)roomDim=.49+.188*(.5+.5*cos(u*3.138))+.11*smoothstep(.3,2.2,h);
    float ao=1.-.32*(1.-smoothstep(.0,.34,edge))*smoothstep(2.34,ceiling,h);
    float glowSoft=.159*wash+.055*(.5+.5*cos(u*.823));
    diffuseColor.rgb*=(roomDim+glowSoft)*crossbar*ao*(.84+.16*soffit);
    diffuseColor.rgb*=.963+.108*grain+.051*grain1.b;
    lightBounce+=vec3(.138,.113,.088)*wash;
    if(narrow>.5&&abs(v+.465)<.012&&abs(dot(face.xz,transverse))>.98){
      vec2 brick=vec2(u/.218,h/.078);
      brick.x+=.5*mod(floor(brick.y),2.);
      float tile=walkRand(floor(brick));
      float mortar=walkLine(brick,vec2(.014,.051));
      float valley=walkLine(brick+vec2(.008,.023),vec2(.016,.017));
      float key=1.-smoothstep(.123,.46,abs(mod(u-132.344+2.65,5.297)-2.65));
      float nearPrint=length(max(vec2(abs(mod(u-134.35+2.65,5.297)-2.65),abs(h-1.44))-
                         vec2(.76,.72),vec2(0.)));
      float shadow=mix(.48,1.,smoothstep(0.,.21,nearPrint))*(1.-.26*key);
      diffuseColor.rgb*=(.89+.167*tile-.16*mortar-.18*valley+.113*grain1.g)*shadow;
      lightBounce+=vec3(.18,.2,.22)*(1.-uWalkNight);
    }
    // Ceilings keep soft contact around the bulkheads, piers and lamp bases.
    if(face.y<-.91&&h>2.34){
      float contact=length(max(vec2(abs(pier),abs(v-2.2))-.243,vec2(0.)));
      diffuseColor.rgb*=.68+.32*smoothstep(.0,.632,contact);
      diffuseColor.rgb*=.62+.38*smoothstep(.0,.298,abs(v+1.086));
      if(u>15.8&&u<132.2){
        float cap=length(vec2(mod(u-20.+3.1,6.2)-3.1,v));
        diffuseColor.rgb*=.36+.64*smoothstep(.042,.474,cap);
      }
    }
    // Silvered glass pendants reflect a narrow band of the brighter side.
    if(u>15.9&&u<132.2&&abs(v)<.197&&h>2.65&&h<3.042){
      vec2 delta=vec2(mod(u-20.+3.1,6.2)-3.1,v);
      if(length(delta)<.193) {
        vec3 r=reflect(-toEye,face);
        float openBand=dot(r.xz,transverse);
        float horizon=exp(-9.2*r.y*r.y);
        float glint=pow(max(0.,dot(r,normalize(vec3(-.323,.422,-.69)))),22.);
        diffuseColor.rgb=vec3(.1,.08,.048)+(.146+.111*openBand)*horizon*vec3(.99,1.,.89);
        totalEmissiveRadiance+=vec3(1.,.95,.82)*(.036+.53*glint+
              (1.-smoothstep(-1.,-.565,face.y))*.136+uWalkNight*.415);
      }
    }
    if(abs(face.y)<.18&&h>1.) {
      float spec=pow(max(0.,1.-abs(dot(face,toEye))),4.);
      totalEmissiveRadiance+=vec3(.036,.04,.05)*spec*sun;
    }
  }
  if(commonRoom){
    vec2 lum=vec2(mod(u-62.842+1.479,2.958)-1.479,mod(-v-3.97+1.203,2.406)-1.203);
    float pool=exp(-.51*dot(lum,lum));
    float rear=smoothstep(11.,14.88,-v);
    float edge=min(min(u-61.4,93.99-u),min(15.07+v,-v-2.705));
    lightBounce=vec3(.324,.301,.254)+pool*vec3(.284,.238,.219)+vec3(.21,.27,.31)*rear;
    if(abs(h)<.025 && face.y>.92 && diffuseColor.r>.025){
      float y=-v;
      float weave=texture2D(uWalkGrain,vec2(u*.112,y*1.127)).r-.5;
      float striation=texture2D(uWalkGrain,vec2(.024,y*.095)).r;
      float fine=texture2D(uWalkGrain,vec2(u*.192,y/.669)).b-.5;
      float linen=walkRand(vec2(.742,floor(y*41.)));
      vec3 carpet=mix(vec3(.106,.092,.071),vec3(.145,.099,.079),smoothstep(.25,.53,striation));
      carpet=mix(carpet,vec3(.067,.086,.092),smoothstep(.55,.63,striation));
      carpet=mix(carpet,vec3(.241,.164,.078),smoothstep(.69,.83,striation));
      carpet*=.747+.39*linen+.279*weave+.226*fine+.105*grain;
      if(u<66.56)carpet=vec3(.314,.289,.256)*(1.-.45*walkLine(uv/.424,vec2(.008))+.065*grain);
      float table=1.-smoothstep(.28,1.08,min(abs(y-11.116),min(abs(y-13.77),abs(y-7.145))));
      diffuseColor.rgb=carpet*(1.-.28*table)*mix(.44,1.,smoothstep(0.,.765,edge));
      baseDark=1.;
    }
    if(h>2.672) {
      diffuseColor.rgb*=.821+.21*pool;
      if(abs(h-2.854)<.01)diffuseColor.rgb*=1.-.246*walkLine(uv/.61,vec2(.008));
    }
    if(abs(h-.772)<.005 && face.y>.95) {
      vec2 shine=lum+vec2(dot(toEye.xz,along),dot(toEye.xz,transverse))*.73;
      totalEmissiveRadiance+=vec3(.141,.142,.138)*exp(-2.2*dot(shine,shine));
    }
    if(v< -14.76&&v> -14.878&&h>.825&&h<2.48) {
      float below=pow(1.-smoothstep(.861,2.28,h),1.851);
      totalEmissiveRadiance+=vec3(.445,.509,.571)*(1.-.67*below)*(.921+.176*grain1.a)*(1.-uWalkNight);
    }
    if(h>.08&&h<2.789)diffuseColor.rgb*=1.26;
  }
  if(aceRoom){
    float side=abs(u-82.87);
    float spot=.5+.5*cos((v-3.72)*2.26);
    lightBounce=vec3(.22,.21,.201)+vec3(.44,.412,.374)*spot;
    if(h>.04&&h<3.22)diffuseColor.rgb*=1.27-.39*(1.-smoothstep(.04,.48,h));
    if(abs(h)<.035&&face.y>.93){
      float streak=pow(1.-abs(toEye.y),1.41)*(1.-smoothstep(.0,1.67,side));
      lightBounce+=vec3(.754,.715,.654)*streak;
      diffuseColor.rgb*=1.29+grain*.106;
      baseDark=.952;
    }
    if(h>.046&&h<1.26&&abs(face.y)<.95&&side<1.94&&v>4.53&&v<8.66){
      totalEmissiveRadiance+=vec3(.204,.204,.194)*pow(abs(dot(face,toEye)),7.);
    }
  }
`;

export const walkPanes=`
  vec3 toPane=normalize(vPane-cameraPosition);
  vec2 along=vec2(-.99351,.11373), across=vec2(-.11373,-.99351);
  vec2 coord=vPane.xz-vec2(43.5,-57.7);
  float u=dot(coord,along),v=dot(coord,across),h=vPane.y-walkLevel;
  float angle=clamp(abs(dot(toPane.xz,across)),.045,1.);
  float fresnel=pow(1.-angle,2.41);
  float width=abs(v);
  vec2 ray=vec2(dot(toPane.xz,along),toPane.y)/angle;
  vec2 opposite=vec2(u,h)+ray*(width+2.17);
  float post=abs(mod(opposite.x-17.05+3.725,7.45)-3.725);
  float window=step(0.,opposite.y)*step(opposite.y,3.14);
  float north=step(v,0.);
  float open=north*max(smoothstep(103.,107.,opposite.x),1.-smoothstep(38.,41.,opposite.x));
  float visible=step(15.8,opposite.x)*step(opposite.x,132.2);
  float lip=1.-smoothstep(.03,.08,abs(fract(opposite.x*.676)-.5));
  vec3 sky=mix(vec3(.32,.36,.39),vec3(.604,.7,.79),smoothstep(1.7,2.83,opposite.y));
  vec3 reflected=mix(vec3(.081,.086,.09),mix(vec3(.14,.15,.149)+.138*lip,sky,open),window);
  if(opposite.y<1.1&&opposite.y>.12)reflected=mix(reflected,vec3(.029,.069,.17),open);
  reflected=mix(reflected,vec3(.21,.028,.061),north*visible*(1.-smoothstep(.22,.32,post))*window);
  reflected=mix(reflected,vec3(.347,.326,.288),smoothstep(3.08,3.2,opposite.y));
  vec2 centre=vec2(u,h)+ray*width;
  float glow=length(vec2(mod(centre.x-20.+3.1,6.2)-3.1,centre.y-2.835));
  reflected+=vec3(.45,.37,.245)*(1.-smoothstep(.1,.31,glow));
  vec3 normalOut=vec3(-sign(v)*across.x,0.,-sign(v)*across.y);
  float grain=fract(52.982*fract(dot(floor(vec2(u,h)*231.),vec2(.06711,.005837))));
  reflected=throughWindowOn(vPane,normalOut,reflected,vec2(0.,.0007*(grain-.5)));
  diffuseColor.rgb=.925*reflected+.075*diffuseColor.rgb;
  diffuseColor.a=(.136+.58*fresnel+.021*(grain-.5))*(width>3.45?.74:1.);
`;

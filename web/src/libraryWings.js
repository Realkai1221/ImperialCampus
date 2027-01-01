import * as THREE from 'three';
import { buildingUniforms } from './geom.js';
import { sashGlass } from './glazing.js';

// Marker colour in the existing window-frame batch. Only the east-facing
// ground panes use the library view. The glass in the Sherfield doors has
// a different tint and its own projection in sherfieldEntrance.js.
export const LIBRARY_GLASS = '#0000f0';

// Coordinates in metres. vPorch is centred on the Sherfield canopy, with
// positive X towards the lawn and positive Z along the library café.
const reflectedLawn = `
uniform float uNight;
uniform vec3 uSkyTop;

// Far bank of trees and the closer, isolated tree beside the entrance.
// Each projection is anchored to a depth, giving different parallax as
// a visitor walks past successive panes. The silhouettes are illustrative.
vec3 treeInGlass(vec3 scene, vec2 p, float radius) {
  float r = length(p/radius);
  float boughs = sin(p.x*2.9+p.y*4.1)*cos(p.y*2.1-p.x*3.4);
  float tips = sin(p.y*17.+p.x*11.)*sin(12.*p.y-31.*p.x);
  float leaf = 1.-smoothstep(.85,1.1,r+.08*boughs+.08*tips);
  float trunk = (1.-smoothstep(.11,.28,abs(p.x+.09*p.y)))*step(p.y,0.);
  vec3 green = vec3(.071,.143,.065)*(.92+.23*boughs+.14*tips+.045*p.y);
  return mix(scene,green*mix(1.,.37,trunk),max(leaf,trunk));
}

vec3 lawnView(vec2 uv, float h, vec3 ray) {
  vec2 pos = vec2(dot(uv,vec2(.9925,.12223)),dot(uv,vec2(-.12223,.9925))) - vec2(72.,19.7);
  vec2 slope = ray.zy/max(.1,ray.x);
  vec2 origin = vec2(pos.y,h);
  vec3 sky = mix(uSkyHorizon,uSkyTop,sqrt(max(ray.y,.0)));
  // Steel-framed elevations on the far edge of the lawn.
  vec2 farWall = origin + (39.-pos.x)*slope;
  vec2 modules = farWall/vec2(2.15,3.94);
  vec2 cell = abs(fract(modules)-.5);
  vec2 bay = floor(modules);
  float shade = fract(52.982*fract(dot(bay,vec2(.06711,.01761))));
  float post = smoothstep(.375,.485,cell.x);
  float lintel = smoothstep(.25,.44,cell.y);
  vec3 pane = vec3(.113,.176,.211)*(.68+.75*shade);
  float blind = smoothstep(.72,.79,shade)*smoothstep(.38,.63,fract(modules.y));
  pane = mix(pane,vec3(.34,.364,.331),blind);
  vec3 scene = mix(pane,vec3(.384,.401,.379),max(post,lintel));
  scene *= .55+.45*smoothstep(2.,14.,farWall.y);
  scene = mix(scene,vec3(.135,.187,.118),1.-smoothstep(-.5,.5,farWall.y));
  float roof = 16.+2.4*mod(floor(farWall.x/26.),3.);
  scene = mix(scene,sky,smoothstep(roof-.6,roof+1.,farWall.y));
  // Queen's Tower sits almost on the campus origin. Its masonry courses
  // and copper roof align across neighbouring panels as the view changes.
  vec2 tower = origin + (.41-pos.x)*slope;
  float y = tower.y, x = abs(tower.x-.39);
  float width = y<10. ? 7.5 : y<58. ? 5.66 : y<70. ? 6.26 : 5.8*sqrt(max(.0,1.-pow(max(0.,y-74.)/11.,2.)));
  float silhouette = (1.-smoothstep(width-.25,width+.25,x))*smoothstep(-1.,0.,y)*(1.-smoothstep(85.,86.,y));
  vec3 stone = y>73. ? vec3(.49,.253,.1) : vec3(.81,.713,.568);
  float band = 1.-smoothstep(.075,.115,abs(fract((y+1.4)/4.37)-.5));
  stone *= (1.-.43*band)*(.95-.37*smoothstep(2.,6.,x));
  if (y>58. && y<71.) stone *= .21+.79*smoothstep(.23,.38,abs(fract(x/2.5)-.5));
  scene = mix(scene,stone,silhouette);
  vec2 border = origin+(-29.-pos.x)*slope;
  border.x -= 34.;
  scene = treeInGlass(scene,border-vec2(-3.,9.),6.12);
  scene = treeInGlass(scene,border-vec2(4.5,9.45),5.62);
  vec2 nearTree = origin+(-53.6-pos.x)*slope-vec2(3.8,6.14);
  scene = treeInGlass(scene,nearTree,2.75);
  // Nearer reflected band of glazing on Sherfield, looking north.
  if (ray.z < -.12) {
    float t = (-22.-pos.y)/ray.z;
    float sx = pos.x+t*ray.x;
    float sy = h+t*ray.y;
    float piers = smoothstep(.42,.49,abs(fract(sx/7.47)-.5));
    float beam = smoothstep(.32,.46,abs(fract(sy/3.88)-.5));
    vec3 ribbon = mix(vec3(.078,.122,.144),vec3(.52,.54,.53),max(piers,beam));
    scene = mix(scene,ribbon,(1.-smoothstep(16.,18.,sy)) * smoothstep(-.4,.5,sy) * (1.-smoothstep(17.,24.,sx)));
  }
  // The forecourt and dark paving line lie in front of the trees.
  float ground = smoothstep(.0,.1,-ray.y);
  vec2 paving = vec2(pos.y,h)+slope*5.48;
  float lawn = smoothstep(-.09,.04,paving.y);
  scene = mix(scene,mix(vec3(.211,.206,.194),vec3(.139,.188,.118),lawn),ground);
  return scene*mix(vec3(.81,.9,.95),vec3(.056,.068,.113),uNight);
}
`;

// Retain the projected room only for a stand-alone exterior.
export const libraryGlassShader = reflectedLawn + `
vec3 libraryPane(vec2 uv, float h, vec3 ray, float facing) {
  vec2 slope = vec2(dot(ray.xz,vec2(.12223,.9925)),ray.y)/facing;
  // Repeated chairs, a dark counter and bright suspended strip lights
  // are drawn on separate planes behind the window.
  vec2 inside = vec2(uv.y,h)+slope*5.4;
  float post = smoothstep(.418,.495,abs(fract(inside.x*.348)-.5));
  vec3 room = mix(vec3(.128,.10,.079),vec3(.027,.027,.025),post);
  room *= .45+.55*smoothstep(.3,1.15,inside.y);
  float bookcase = step(.42,inside.y)*step(inside.y,2.37)*(1.-post);
  float seam = smoothstep(.396,.475,abs(fract(inside.y*2.8)-.5));
  room = mix(room,vec3(.099,.087,.067)*(.45+.3*sin(inside.x*46.)+.25*seam),bookcase);
  // A 0.74 m desk and its supports are behind the nearer chair backs.
  vec2 desk = vec2(uv.y,h)+slope*1.68;
  float deskEdge = abs(fract(desk.x*.3625)-.5);
  float table = (1.-smoothstep(.02,.05,abs(desk.y-.738)))
              * (1.-smoothstep(.405,.45,deskEdge));
  float column = (1.-smoothstep(.012,.019,abs(deskEdge-.355)))
               *step(.01,desk.y)*step(desk.y,.734);
  room = mix(room,vec3(.055,.055,.046),column);
  room = mix(room,vec3(.256,.176,.086),table);
  vec2 close = vec2(uv.y,h)+slope*1.04;
  float kind = fract(5.32*floor(close.x*.725));
  float dx = abs(fract(close.x*.725)-.5+.15*(kind-.5))*1.38;
  float present = step(.142,kind);
  float legs = (1.-smoothstep(.017,.038,abs(dx-.24+.067*close.y)))
             *step(.0,close.y)*step(close.y,.649)*present;
  room = mix(room,vec3(.027,.026,.026),legs);
  vec2 delta = abs(vec2(dx,close.y-.76))-vec2(.22+.05*kind,.187+.124*kind);
  float radius = length(max(delta,0.));
  float chair = (1.-smoothstep(.086,.117,radius))*present;
  vec3 seat = mix(vec3(.038,.133,.187),vec3(.431,.229,.024),step(.54,kind));
  if (uv.y>22.) seat = mix(seat,vec3(.027,.043,.046),.54);
  seat *= (.35+.61*smoothstep(.5,1.10,close.y))*(.85+.37*kind);
  seat += vec3(.044,.029,.021)*smoothstep(.041,.079,radius);
  room = mix(room,seat,chair);
  float z = clamp((2.875-h)/max(.001,slope.y),.0,11.);
  float lighting = 1.-smoothstep(.09,.145,abs(mod(z,2.62)-1.31));
  float tube = 1.-smoothstep(.39,.46,abs(fract((uv.y+z*slope.x)*.264)-.5));
  float halo = 1.-smoothstep(.08,.36,abs(mod(z,2.62)-1.31));
  room += vec3(1.28,1.16,.94)*tube*(lighting+.167*halo)*step(.015,slope.y)*(1.-smoothstep(7.,9.,z));
  float reflection = .389+.445*pow(1.-facing,2.);
  // Compress highlights beside the frame and under the bronze fascia.
  reflection *= .71+.29*(1.-smoothstep(2.58,3.22,h));
  return mix(room*(.47+.88*uNight),lawnView(uv,h,ray),reflection)*vec3(.78,.945,.99);
}
`;

// A single sheet at the outside face of the old windows. The lawn keeps
// the reflected tower and trees, while the road and service court use
// their own views. At close range the actual reading rooms show through.
export const windowSheet = new THREE.PlaneGeometry(1,1);
export function readingGlass(low, reflection = null) {
  const mat = new THREE.MeshLambertMaterial({
    vertexColors:true, transparent:true, side:THREE.DoubleSide, depthWrite:false, forceSinglePass:true,
  });
  const lawn = reflection === null;
  if (!lawn) sashGlass(mat,low,reflection);
  const finish = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => 'library-reading-glass-1-' + low + '-' + reflection;
  mat.onBeforeCompile = (shader,renderer) => {
    if (lawn) {
      Object.assign(shader.uniforms,buildingUniforms);
      const varying = 'varying vec3 vPane;\n';
      shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vPane=(modelMatrix*vec4(transformed,1.)).xyz;`);
      shader.fragmentShader = varying + 'uniform vec3 uSkyHorizon;\n' + reflectedLawn + shader.fragmentShader;
    } else finish.call(mat,shader,renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',`
      float edge = 1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.);
      // Fade to reflection before distant floors are hidden in studyFloors.
      float farGlass = smoothstep(10.,${low ? '32.' : '59.'},length(vViewPosition));
      if (gl_FrontFacing) {
        ${lawn ? `
          vec2 p=vPane.xz+vec2(72.,19.7);
          vec2 uv=vec2(dot(p,vec2(.99250,-.12223)),dot(p,vec2(.12223,.99250)));
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          // The short café return faces the sheltered porch.
          vec3 reflected = inverseTransformDirection(normal,viewMatrix).x>.8
            ? lawnView(uv,vPane.y+.576,ray)
            : mix(.064*uSkyHorizon,.22*uSkyTop,max(ray.y,0.));
          outgoingLight=reflected*vec3(.69,.83,.89)+vec3(.008,.018,.022);
        ` : ''}
        diffuseColor.a=mix(.31+.42*edge*edge-.13*uNight,.96,max(farGlass,smoothstep(.5,.92,edge)));
      } else {
        // Only a light tint and grazing reflection when looking outside.
        outgoingLight=vec3(.061,.102,.119)*(.22+.78*uSkyHorizon);
        diffuseColor.a=.095+.31*edge*edge;
      }
      #include <opaque_fragment>
    `);
  };
  return mat;
}

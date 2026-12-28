// Glazing for individually modelled sashes and fanlights. All coloured glass
// shares one batch with the lanterns. Mark an unoccupied pane with zero red
// and recover its blue-grey tint from the two remaining channels below.
import { buildingUniforms } from './geom.js';

export function roomPane(tint, occupied) {
  return occupied ? tint : '#00' + tint.slice(3);
}

export function sashGlass(material, low = false, reflection = '') {
  material.customProgramCacheKey = () => 'sash-glass-3-' + low + reflection;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, buildingUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPane;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPane = (modelMatrix * vec4(transformed, 1.)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        ${low ? '#define SIMPLE_PANE' : ''}
        varying vec3 vPane;
        uniform vec3 uSkyHorizon, uSkyTop, uSunDir, uSunCol;
        uniform float uSunAmt, uNight;
        float paneHash(vec2 cell) {
          vec3 h = fract(cell.xyx * vec3(.1031,.103,.0973));
          h += dot(h,h.yzx + 33.33);
          return fract((h.x+h.y)*h.z);
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // Warm lamps keep their own diffuse and emissive colours.
        if (diffuseColor.b > diffuseColor.r) {
          float occupied = step(.001,diffuseColor.r);
          vec3 V = normalize(vViewPosition);
          vec3 N = inverseTransformDirection(normal, viewMatrix);
          vec3 R = inverseTransformDirection(reflect(-V,normal), viewMatrix);
          float facing = max(.08,abs(dot(V,normal)));
          float fres = pow(max(0.,1.-facing),3.);
          vec2 tangent = vec2(N.z,-N.x);
          vec2 pos = vec2(dot(tangent,vPane.xz), vPane.y);
          vec2 hit = pos + vec2(dot(R.xz,tangent),R.y)*23. / facing;
          vec3 sky = mix(uSkyHorizon,uSkyTop,sqrt(max(R.y,0.)));
          float opacity = clamp(.6 + diffuseColor.g*1.1,.55,1.);
          float screen = .0;
          vec3 light = sky * mix(.23,1.,smoothstep(8.,24.,hit.y));
          #ifndef SIMPLE_PANE
            // The street opposite varies with viewing angle. Keep rows continuous
            // across mullions, then add small changes from pane to pane.
            vec2 blocks = hit / vec2(2.12,3.6);
            float groupId = paneHash(vec2(floor(blocks.x/5.),2.));
            float roof = 14.5 + 7. * groupId;
            vec2 bay = abs(fract(blocks)-.5);
            float pixel = min(.25,max(fwidth(blocks.x),fwidth(blocks.y)));
            float frame = smoothstep(.235-pixel,.255+pixel,bay.x) + smoothstep(.27-pixel,.31+pixel,bay.y);
            float glass = 1.-min(1.,frame);
            float sash = 1.-smoothstep(.009,.023+pixel,min(bay.x,bay.y));
            float shade = paneHash(floor(blocks));
            vec3 terrace = mix(vec3(.48,.265,.155),vec3(.76,.71,.61),groupId);
            terrace *= 1. - (.89-.28*shade-.39*sash)*glass - .16*smoothstep(.4,.45,bay.y);
            terrace *= .35 + .65*smoothstep(0.,14.,hit.y);
            light = mix(uSkyHorizon * terrace,sky,smoothstep(roof-.6-3.*pixel,roof+.6+3.*pixel,hit.y));
            ${reflection}
            // Faint horizontal louvres on some of the high, brighter panes.
            float vis = 1.-smoothstep(.023,.092,fwidth(pos.y));
            screen = (.65+.35*vis*sin(pos.y*110.)) * smoothstep(.115,.185,diffuseColor.g)
                   * (1.-smoothstep(.36,.44,diffuseColor.g));
            opacity += .07 * paneHash(floor(pos*vec2(1.8,2.2)));
          #endif
          float glint = pow(max(dot(R,uSunDir),0.),360.)*uSunAmt;
          diffuseColor.r = max(diffuseColor.r,.67*diffuseColor.g);
          diffuseColor.rgb *= .50;
          totalEmissiveRadiance *= occupied * (1.-.5*screen);
          totalEmissiveRadiance += (.32*opacity+.37*fres)*light
             + uSkyHorizon*screen*.17 + uSunCol*glint*1.7;
        }`);
  };
  return material;
}

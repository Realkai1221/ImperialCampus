// Finish-specific responses under the ceiling grid. The projection of
// each light onto the terrazzo follows the viewer as they turn.
export const physicsLighting=`
      bool below=q.y<.11;
      bool upstairs=q.y>4.121;
      bool lecture=(below && abs(u)>3.78 && v> -10.19) || (!below && u>9.32 && v> -14.55 && (q.y>3.98 || u>11.26 || v> -12.47));
      float top=below?.094:(upstairs||lecture?(v< -23.3?7.183:7.648):4.012);
      float base=below?-3.466:(upstairs?4.294:.336);
      if(!below&&!upstairs&&u>1.46&&u<6.76)base=mix(.336,1.776,smoothstep(-8.9,-6.2,v));
      if(lecture){
        if(below)base+=u>0.?-clamp((u-5.36)/9.64,0.,1.)*2.354:-clamp((-u-5.067-clamp(-u-8.952,0.,1.178))/7.77,0.,1.)*2.052;
        else base=.336+clamp((23.01-u)/11.412,0.,1.)*3.958;
      }
      float floorGap=q.y-base;
      float entry=exp(-.136*abs(v))*(1.-smoothstep(2.5,8.31,abs(u-3.41)));
      float courtB=exp(-.184*abs(v+18.94))*smoothstep(2.74,10.,u)*(1.-smoothstep(18.9,24.,u));
      float daylight=below||lecture?0.:(1.-lum)*(entry+.45*smoothstep(11.,19.,-u)+.87*courtB);
      if(upstairs&&v> -9.32&&abs(u+14.782)<3.29){
        cell=vec2(2.13,2.705);
        start=vec2(-14.782,-4.918);
        spot=lampCell(q.xz-start,cell);
        pool=exp(-.806*dot(spot,spot));
        entry=1.76*exp(-.196*abs(v+.58));
        daylight=(1.-lum)*entry;
      }
      bool concourseB=!below&&!lecture&&v> -19.&&v<.12&&u> -7.25;
      float sidesB=v< -50.3 ? 1.218-abs(u+5.55):1.36-abs(u);
      float depth=v< -23.3&&q.y>4.18&&abs(v+49.)>1.46?sidesB:2.;
      if(lecture){
        depth=min(depth,(below?4.78-abs(v+5.414):7.009-abs(v+7.54)));
        cell=below?vec2(1.744,2.45):vec2(2.43,2.286);
        start=below?vec2(16.995,-4.075):vec2(23.072,-6.397);
        spot=lampCell(q.xz-start,cell);
        pool=exp(-.847*dot(spot,spot));
      }
      if(concourseB){
        cell=vec2(2.404);start=vec2(.3005,-12.9215);
        spot=lampCell(q.xz-start,cell);
        pool=exp(-.711*dot(spot,spot));
        if(u>1.65&&u<7.43)depth=min(depth,abs(v+14.38));
        if(v< -14.45)depth=min(depth,min(-v-14.48,v+18.95));
        if(u>6.79&&v> -12.47&&v< -6.14)depth=min(depth,9.04-u);
        if(v< -8.94&&v> -11.54){
          float nearest=min(abs(u+5.69),min(abs(u-.188),abs(u-7.173)));
          depth=min(depth,length(vec2(nearest,v+10.165))-.326);
        }
      }
      float fill=.358+.152*pool+.131*max(0.,dot(n,normalize(vec3(-.26,.94,.33))));
      if(!concourseB)fill+=.055;
      if(lecture){
        fill=.392+.164*pool+.138*n.y+.083*max(0.,n.x*sign(u));
        float surround=abs(v+(below?5.414:7.54));
        float side=abs(n.z)*smoothstep(below?4.37:6.614,below?4.73:6.913,surround);
        float topLight=smoothstep(.046,2.583,q.y-top+2.94);
        float scallop=exp(-2.26*spot.x*spot.x/(1.+.295*abs(q.y-top)));
        fill+=side*(.024+.552*scallop)*topLight;
        if(!below)fill+=.163*smoothstep(23.,26.62,u);
      }
      light=vec3(1.016,.993,.954)*fill+vec3(.536,.686,.916)*daylight*(.483+.419*n.z*sign(entry-courtB));
      float contactB=abs(n.y)>.75?depth:abs(floorGap);
      ao=.512+.488*smoothstep(.01,.918,contactB);
      if(abs(n.y)<.4)ao*=.622+.378*smoothstep(.017,.528,abs(top-q.y));
      if(vKind<.5 || (abs(vKind-1.)<.5 && n.y>.892)){
        vec4 sampleChip=texture2D(uHallGrain,st*.924);
        float speck=sampleChip.r-.5;
        if(vKind<.5){
          float chip=smoothstep(.63,.87,sampleChip.r)*smoothstep(.34,.72,sampleChip.g);
          diffuseColor.rgb*=.913+.891*speck+.062*randomPatch(floor(st/.571));
          diffuseColor.rgb+=vec3(.269,.273,.263)*chip;
          diffuseColor.rgb+=.049*(sampleChip.b-.46)+.013*(sampleChip.a-.5);
          diffuseColor.rgb=max(diffuseColor.rgb,vec3(.012));
        }
        if(n.y>.91){
          vec2 mirror=eye.xz/max(.083,abs(eye.y));
          vec2 ray=q.xz-max(.15,top-q.y)*mirror;
          vec2 glint=lampCell(ray-start+speck*.061,cell);
          float blurred=exp(-dot(glint,glint)*3.9);
          float hot=1.-smoothstep(.122,.464+length(fwidth(ray))*.11,max(abs(glint.x),abs(glint.y)));
          float glossB=vKind>0.5?.46:.62;
          spec+=vec3(.986,.969,.93)*glossB*(.013*blurred+.034*hot)*(.17+fres);
          float paneB=exp(-pow(abs(u-v*eye.x/max(abs(eye.z),.13)-4.21),2.)*.113);
          spec+=vec3(.218,.243,.321)*paneB*daylight*(.28+fres)*smoothstep(.22,.76,-eye.z);
        }
      } else if(vKind>9.5){
        if(vKind<10.5){
          vec2 uvB=vec2(st.x+.237*st.y,st.y-.063*st.x);
          vec2 shift=texture2D(uHallGrain,uvB*vec2(.082,.026)).ag-.5;
          uvB=uvB*vec2(.354,.091)+shift*vec2(.016,.006);
          vec4 stoneB=texture2D(uHallGrain,uvB);
          float warp=texture2D(uHallGrain,uvB*vec2(1.253,.773)).b-.5;
          float fault=abs(stoneB.a+.276*warp+.165*(stoneB.b-.5)-.38);
          float lineB=exp(-12.5*fault)*(.36+.66*stoneB.g);
          float stain=pow(texture2D(uHallGrain,uvB*vec2(.13,.163)).a,3.);
          diffuseColor.rgb*=vec3(1.,1.,.989)-vec3(.045,.214,.442)*stain;
          float joint=groove(st/vec2(1.36,.911),vec2(.0017));
          diffuseColor.rgb*=.913+.14*stoneB.b+.155*vein-.176*joint-.624*lineB;
          vec3 bounce=reflect(-eye,n);
          vec2 gleam=lampCell(q.xz-start+max(.002,top-q.y)*bounce.xz/max(.1,bounce.y),cell);
          float reflected=1.-smoothstep(.183,.407,max(abs(gleam.x),abs(gleam.y)));
          spec=vec3(.039)*fres+vec3(.127)*reflected*smoothstep(.129,.585,bounce.y);
        } else {
          vec2 tessera=vec2(u+v*.946,q.y)/vec2(.041,.037);
          diffuseColor.rgb*=.894+.184*randomPatch(floor(tessera))-.223*groove(tessera,vec2(.033));
          spec+=vec3(.031)*pow(max(0.,dot(eye,n)),8.);
        }
      } else if(abs(vKind-2.)<.5){
        vec2 tile=st/.601;
        float line=groove(tile,vec2(.013));
        float lip=groove(tile+.013,vec2(.008));
        diffuseColor.rgb*=.949+.059*randomPatch(floor(tile))-.434*line+.284*lip;
        light=warm*(.243+.127*pool+.193*daylight)+vec3(.025,.038,.057);
        if(lecture)light=vec3(1.07,.982,.824)*(.284+.147*pool)+.059;
        if(below&&!lecture)light*=.746;
      } else if(abs(vKind-6.)<.5){
        // Vertical veneers and close-pitched slats have a continuous
        // grain across their height, without a parquet joint pattern.
        float fibres=texture2D(uHallGrain,vec2(u+v,q.y)*vec2(.489,.023)).b;
        diffuseColor.rgb*=.905+.161*fibres;
        light*=vec3(.918,.997,1.042);
        if(lecture){
          float varnish=max(0.,dot(normalize(reflect(-eye,n)),normalize(vec3(-.074,1.,.27))));
          spec+=vec3(.166,.153,.123)*pow(varnish,7.)+.048*fres;
          light*=vec3(1.099,.99,.931);
        }
      } else if(abs(vKind-7.)<.5){
        light+=warm*(.047+.135*pool*exp(-abs(top-q.y-.536)));
      } else if(vKind>8.5)light=vec3(.808,.799,.788)+.076*pool;
`;

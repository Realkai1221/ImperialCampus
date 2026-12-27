// Fragment functions for the four faces. Facade glass has treatment 1
// (enamel), 3 or 4 (vision glass). Code 2 belongs to the sloping undercroft.
export function facultyGlass(low) {
  return `
  // Project a view ray into a 5.4 m office bay. Intersections with side
  // walls, ceiling and floor move at different speeds from the reflections.
  vec3 officeBay(vec2 q,vec2 slope) {
    vec2 span=vec2(5.39259,3.64);
    vec2 bay=floor(q/span);
    vec2 p=fract(q/span)*span;
    float random=courtHash(bay);
    float lamp=step(.25,random);
    vec2 t=(step(0.,slope)*span-p)/(slope+vec2(.00001));
    t=mix(t,vec2(400.),vec2(lessThan(abs(slope),vec2(.0001))));
    float d=min(5.75,min(t.x,t.y));
    vec2 hit=p+d*slope;
    float light=.17+.067*random;
    vec3 room=vec3(.78,.83,.86)*light;
    if(d==t.y && slope.y>0.) {
      vec2 tile=abs(fract(vec2(hit.x,d)/.598)-.5);
      room*=1.-.36*smoothstep(.461,.5,max(tile.x,tile.y));
      vec2 ll=abs(fract(vec2(hit.x/1.797,d/2.115))-.5);
      vec2 aa=clamp(fwidth(ll),.003,.126);
      vec2 lit=1.-smoothstep(vec2(.029,.369)-aa,vec2(.029,.369)+aa,ll);
      room+=vec3(1.,.86,.627)*lit.x*lit.y*lamp*(.9+.78*uNight);
    } else if(d==t.y) {
      room*=vec3(.22,.265,.28);
    } else {
      float a=d==t.x?d:hit.x;
      float trim=smoothstep(.471,.494,abs(fract(a/1.174)-.5));
      room*=.74-.385*trim;
      float shelf=step(.37,random)*(1.-smoothstep(1.62,1.68,hit.y));
      if(shelf>.0)room=mix(room,vec3(.065,.048,.041),.42+.48*step(.067,fract(hit.y/.427)));
    }
    ${low?'':`
    // Timber worktops, dark monitors and chair backs a little way behind
    // clear glass. A few part-drawn blinds break the long strips of offices.
    vec2 desk=p+1.59*slope;
    vec2 seat=p+2.387*slope;
    if(d>2.387&&abs(fract(seat.x/1.74)-.48)<.17&&seat.y<1.223)room*=.32;
    if(d>1.59&&desk.y<.799)room=mix(vec3(.093,.057,.031),room*.44,step(.12,.799-desk.y));
    if(d>1.59&&abs(fract(desk.x/1.74)-.564)<.149&&abs(desk.y-1.119)<.174)room=vec3(.015,.022,.027);
    float blind=step(.837,random)*smoothstep(1.25+random,1.32+random,p.y+slope.y*.174);
    float lines=.086*sin((p.y+slope.y*.174)*138.)*(1.-smoothstep(.007,.061,fwidth(p.y)));
    room=mix(room,vec3(.323,.345,.32)+lines,blind);
    `}
    return room*(.82+.18*random)*(1.-uNight*(1.-.88*lamp));
  }

  void coatFaculty(inout vec3 pigment,inout vec3 glow,vec3 n,vec3 reflected,float f) {
    vec2 east=vec2(.992868,-.119216),south=vec2(-east.y,east.x);
    bool end=abs(dot(n.xz,east))>.67;
    vec2 along=end?south:east;
    vec2 size=vec2(end?1.365:1.348148,.91);
    vec2 q=vec2(dot(vCourt.xz-vec2(61.45,-57.3),along),vCourt.y-4.07);
    vec2 r=q/size,cell=floor(r),p=fract(r)-.5;
    vec2 d=(.5-abs(p))*size;
    vec2 px=max(fwidth(q),vec2(.0004));
    vec2 seam=clamp((.009-d)/px+.5,vec2(0.),min(vec2(1.),vec2(.018)/px));
    float joint=max(seam.x,seam.y);
    float seed=courtHash(cell);
    vec2 bow=p*(.0067+.0054*seed)*(.54-dot(p,p));
    bow+=.00117*(vec2(seed,courtHash(-cell-1.))-.5);
    ${low?'':'reflected=throughWindowOn(vCourt,n,reflected,bow);'}
    float fresnel=pow(1.-min(1.,f),3.4);
    float upper=smoothstep(6.3,15.8,vCourt.y);
    float shade=.62+.38*upper;
    if(vTreatment<1.5) {
      // Blue frit behind a thin specular outer sheet. Keep the ground
      // rows saturated, while upper panes pick up more of the moving sky.
      pigment*=vec3(.65,.73,.745)*(.975+.05*seed)*shade;
      glow+=reflected*(.086+.096*upper+.284*fresnel)*vec3(.7,.753,.844);
      glow+=pigment*.13*(1.-uNight);
    } else {
      vec3 R=normalize(vCourt-cameraPosition);
      vec2 slope=vec2(dot(R.xz,along),R.y)/max(f,.055);
      vec3 office=officeBay(q,slope);
      // Break the office row with an occasional painted circular column.
      float col=abs(mod(q.x+.83+1.145*slope.x,8.089)-4.044);
      if(vCourt.y<9.5&&col<.284)office=mix(office,vec3(.384,.05,.019)*(.942-col*1.72),.91);
      float dark=step(3.5,vTreatment);
      float transmit=(.208-.073*dark+.12*uNight)*(1.-.91*fresnel);
      pigment*=.225;
      glow+=mix(vec3(.883,.955,.975),vec3(.574,.736,.838),dark)
        *reflected*(.184+.059*upper+.499*fresnel);
      glow+=office*transmit*vec3(.804,.922,.904);
    }
    float shine=.035*smoothstep(.75,1.,seed);
    glow=mix(glow,vec3(.014+shine),joint*.951);
    pigment=mix(pigment,vec3(.052,.055,.051),joint);
  }
  `;
}

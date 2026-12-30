// The enclosed rooms never see the sun directly. Work in linear space
// with an analytical downlight grid, a broad sky contribution at the two
// open ends, and separate surface responses for the different finishes.
import * as THREE from 'three';
import {groundTexture} from './surfaces.js';
import {BOX,CYL,mergeParts,part} from './geom.js';
import {contacts} from './contact.js';
import {entranceGlass} from './reflections.js';
import {UPPER} from './huxleyPlan.js';

const kinds=['stone','oak','ceiling','carpet','steel','cloth','timber','paint','gloss','whiteboard','marble','mosaic'];
export function interiorMaterial(f) {
  const {world,low,lobby,Y}=f;
  const night={value:0};
  world.nightHooks.push(n=>{night.value=n;});
  const mat=new THREE.MeshBasicMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>'campus-interior-'+low+'-'+(f.profile||'huxley');
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uHallGrain:groundTexture,uHallNight:night,uHallLevels:{value:new THREE.Vector2(lobby,Y+UPPER)}});
    s.vertexShader='attribute float finishKind; varying float vKind; varying vec3 vQ,vN,vEye;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vQ=position;
      vN=normal;
      vKind=finishKind;
      vec3 fromEye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
      vEye=(vec4(-fromEye,0.)*modelMatrix).xyz;`);
    s.fragmentShader=`varying float vKind;
      varying vec3 vQ,vN,vEye;
      uniform sampler2D uHallGrain;
      uniform float uHallNight;
      uniform vec2 uHallLevels;
      float randomPatch(vec2 x) {
        vec3 h=fract(x.xyx*vec3(.1031,.103,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float groove(vec2 uv,vec2 width) {
        vec2 delta=max(fwidth(uv),vec2(.0001));
        vec2 line=clamp((width-abs(fract(uv+.5)-.5))/delta+.5,0.,1.)*min(vec2(1.),width/delta+.21);
        return max(line.x,line.y);
      }
      vec2 lampCell(vec2 p,vec2 spacing) {
        return mod(p+.5*spacing,spacing)-.5*spacing;
      }
      `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 q=vQ, n=normalize(vN), eye=normalize(vEye);
      float lum=uHallNight;
      bool highRoom=q.y>uHallLevels.y-.21;
      float datum=highRoom?uHallLevels.y:uHallLevels.x;
      float h=q.y-datum;
      float u=q.x,v=q.z;
      vec2 st=abs(n.y)>.7?q.xz:vec2(abs(n.x)>.7?v:u,q.y);
      vec2 cell=vec2(2.755,2.626);
      vec2 start=vec2(1.059,-5.016);
      vec2 spot=lampCell(q.xz-start,cell);
      float pool=exp(-.846*dot(spot,spot));
      float vein=texture2D(uHallGrain,st*1.021).r-.5;
      float sky=smoothstep(-12.7,-2.83,v)*(1.-lum);
      if(highRoom)sky=(smoothstep(-24.,-19.,v)*(1.-smoothstep(-19.,-11.,v))*smoothstep(1.,5.5,-u)
                     +smoothstep(1.1,8.2,u)*(1.-smoothstep(1.3,4.3,abs(v+29.91))))*(1.-lum);
      float edge=12.;
      // Avoid a branch on the plane of the right-hand stair wall.
      if(!highRoom)edge=min(abs(5.89-u),u+mix(.72,8.36,smoothstep(-13.,-12.76,v)));
      if(highRoom && v> -33. && v< -18.3)edge=min(edge,u+5.146);
      float bounced=.43+.29*pool+.14*max(0.,dot(n,vec3(-.45,.82,.36)));
      float ao=.64+.36*smoothstep(-.03,.926,edge);
      if(abs(n.y)<.61){
        float gap=abs(u-5.89);
        float stair=1.-smoothstep(.064,.13,gap);
        float tread=uHallLevels.x+clamp((-20.76-v)/6.77,0.,1.)*(uHallLevels.y-.224-uHallLevels.x);
        stair*=smoothstep(-28.,-27.48,v)*(1.-smoothstep(-20.85,-20.74,v));
        ao=mix(ao,.87,stair)*(.64+.36*smoothstep(.01,.571,mix(h,q.y-tread,stair)));
      }
      vec3 warm=vec3(1.018,.982,.916);
      vec3 light=warm*bounced+vec3(.397,.433,.494)*sky;
      vec3 spec=vec3(0.);
      float fres=pow(1.-abs(dot(n,eye)),3.);
      if(vKind<.5) {
        if(n.y>.91)diffuseColor.rgb*=.961+.109*vein-.16*groove(st/.571,vec2(.003));
      } else if(vKind<1.5 || (vKind>5.5 && vKind<6.5)){
        vec2 uv=vKind<1.5?st.yx:st.xy;
        vec2 strips=uv/vec2(1.236,.119);
        ${f.profile==='blackett'?'if(vKind>5.)strips=vec2(st.x/.433,st.y/5.87); else strips=uv/vec2(1.343,.078);':''}
        strips.x+=.358*floor(strips.y);
        float tint=randomPatch(floor(strips));
        float grain=texture2D(uHallGrain,uv*vec2(.183,1.49)).r-.5;
        float fibre=texture2D(uHallGrain,uv*vec2(.103,.192)).b-.5;
        float joint=groove(strips,vec2(.0015,.013));
        diffuseColor.rgb*=.873+.258*tint+grain*.194+fibre*.23-.291*joint;
        if(n.y>.86){
          vec2 mirror=lampCell(q.xz-start-(2.77-h)*eye.xz/max(.137,abs(eye.y)),cell);
          float gleam=exp(-dot(mirror,mirror)*3.64);
          float opening=exp(-pow(abs(u+1.+(v+3.3)*eye.x/max(abs(eye.z),.19)),2.)*.39);
          spec+=warm*(.012+fres*.046)*gleam;
          if(!highRoom)spec+=vec3(.09,.116,.142)*opening*sky*(.18+fres)*smoothstep(.24,.92,-eye.z);
        }
      } else if(vKind<2.5) {
        vec2 uv=st/vec2(.601,.601);
        float tint=randomPatch(floor(uv));
        light=warm*(.691+.222*pool+.046*tint+.14*sky);
        diffuseColor.rgb*=.982+.199*vein-.371*groove(uv,vec2(.006));
      } else if(vKind<3.5){
        float fibre=texture2D(uHallGrain,st*vec2(.451,1.59)).r-.5;
        diffuseColor.rgb*=.94+.136*randomPatch(floor(st/.52))+.41*vein+.19*fibre-.133*groove(st/.52,vec2(.006));
      } else if(vKind<4.5){
        float strip=texture2D(uHallGrain,st*vec2(.407,5.317)).r-.5;
        float wall=sin(6.*dot(eye,n)+3.57*st.x-1.14*st.y);
        float hot=pow(.5+.5*wall,7.);
        spec+=vec3(.162,.16,.152)*hot;
        diffuseColor.rgb*=.79+strip*.213+.214*wall+.32*fres;
      } else if(vKind<5.5) {
        diffuseColor.rgb*=.97+.295*vein+.341*fres;
        spec+=.026*warm*pow(abs(1.-abs(dot(n,eye))),4.);
      } else if(vKind<7.5) {
        diffuseColor.rgb*=.946+vein*.076;
        float wallPool=1.-smoothstep(0.,1.1,abs(h-2.561));
        light+=warm*(.043+.16*wallPool*pool);
      } else {
        vec3 r=reflect(-eye,n);
        float soft=smoothstep(.55,.96,r.y);
        spec+=vec3(.077,.081,.084)*(.71*soft*pool+fres);
        if(vKind>8.5)light=vec3(.84,.837,.821)+.114*pool;
      }
      if(u>6.&&u<24.5&&v< -7.1&&v> -20.3&&!highRoom){
        float rear=smoothstep(19.,23.,u);
        float uplight=1.-smoothstep(.1,1.72,abs(q.y-(uHallLevels.x+2.4)));
        float wash=exp(-1.28*pow(abs(mod(u-9.967+1.421,2.842)-1.421),2.));
        light*=.877+.15*rear;
        if(abs(n.z)>.97 && vKind>6.5 && vKind<7.5){
          light+=vec3(.361,.332,.287)*wash*uplight;
        }
        ao=.694+.306*smoothstep(0.,.94,min(-7.33-v,v+20.154));
      }
      // Large stepped rooms have much deeper reveals than the corridors.
      if(highRoom && u< -3.49 && v< -45.45) {
        float room=u< -18.33?0.:1.;
        float front=mix(-34.055,-18.218,room);
        float rear=mix(-18.441,-3.51,room);
        float west=mix(-45.524,-45.971,room);
        float wallDistance=min(west-v,v+55.983);
        float ascent=clamp((u-front-3.486)/mix(10.48,10.27,room),0.,1.)*mix(2.52,2.28,room);
        float gap=min(min(u-front,rear-u),wallDistance);
        if(abs(n.y)>.93)ao*=.70+.30*smoothstep(-.012,.677,gap);
        if(abs(n.y)<.27 && vKind>6.5 && vKind<7.5) {
          ao*=.62+.38*smoothstep(-.048,.732,h-ascent);
          ao*=.71+.29*smoothstep(.08,.625,4.996-h);
        }
        float side=smoothstep(-50.8,west,v)*room;
        light*=.736+.21*pool+.154*smoothstep(2.6,5.,h);
        light+=vec3(.077,.114,.156)*side*(1.-lum);
      }
      ${f.lighting||''}
      diffuseColor.rgb=(diffuseColor.rgb*light+spec)*ao;
      `);
  };
  return mat;
}

// Keep the signs crisp even on mobile. Each distinct strip gets one cell,
// with lettering fitted by actual advance width rather than stretched.
export function lettering(f,items) {
  if(!items.length)return;
  const {hall,low}=f, ids=new Map();
  for(const entry of items){
    const {w,h,title,bg,ink}=entry;
    const key=[title,bg,ink,(w/h).toFixed(2)].join('|');
    if(!ids.has(key))ids.set(key,ids.size);
    entry.id=ids.get(key);
  }
  const n=ids.size,cols=Math.max(1,Math.min(6,Math.ceil(Math.sqrt(n/6.4))));
  const cw=low?384:624,ch=low?62:98;
  const cv=document.createElement('canvas');
  cv.width=cols*cw;cv.height=ch*Math.ceil(n/cols);
  const ctx=cv.getContext('2d'),pos=[],uv=[];
  const done=new Set();
  for(const {id,x,y,z,a,w,h,title,bg,ink} of items){
    const px=id%cols*cw,py=Math.floor(id/cols)*ch;
    const ar=w/h;
    if(!done.has(id)){
      ctx.fillStyle=bg;
      ctx.fillRect(px,py,cw,ch);
      ctx.font='bold 100px Arial, sans-serif';
      const size=Math.min(.633,ar*.899*100/Math.max(10,ctx.measureText(title).width));
      ctx.save();ctx.translate(px+cw*.5,py+ch*.53);
      ctx.scale(size*cw/(100*ar),size*ch/100);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
      ctx.fillText(title,0,0);ctx.restore();
      done.add(id);
    }
    for(const [i,j]of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      pos.push(x+(i-.5)*w*Math.cos(a),y+(j-.5)*h,z-(i-.5)*w*Math.sin(a));
      uv.push((px+1+i*(cw-2))/cv.width,1-(py+1+(1-j)*(ch-2))/cv.height);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map}));
  mesh.name=(f.label||'Huxley')+' · room signs and directions';hall.add(mesh);
}

export function interiorKit(f) {
  const {hall,world,at,Y,lobby,low}=f;
  const parts=[],lights=[],panes=[],signs=[],shadow=contacts();
  const cone=CYL(1,1,1,low?8:14),bulb=CYL(1,1,1,low?10:22);
  const kit=interiorMaterial(f);
  const put=(geo,col,transform,kind='stone')=>{
    const p=part(geo,col,transform);
    if(kind==='lamp')lights.push(p);
    else if(kind==='glass')panes.push(p);
    else {
      const index=kinds.indexOf(kind);
      p.setAttribute('finishKind',new THREE.BufferAttribute(new Float32Array(p.attributes.position.count).fill(Math.max(0,index)),1));
      parts.push(p);
    }
  };
  const box=(col,x,y,z,sx,sy,sz,kind,angle)=>put(BOX,col,{x,y,z,sx,sy,sz,...angle},kind);
  const round=(col,x,y,z,r,h,kind,angle)=>put(cone,col,{x,y,z,sx:r,sy:h,sz:r,...angle},kind);
  const beam=(col,a,b,w,kind='steel')=>{
    const dir=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const h=dir.length(),rotation=new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
    round(col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,kind,{rx:rotation.x,ry:rotation.y,rz:rotation.z});
  };
  const block=(u,v,w,d,lo,hi)=>world.addCollider([[-1,-1],[1,-1],[1,1],[-1,1]]
    .map(([i,j])=>at(u+i*w/2,v+j*d/2)),lo,hi);
  const wall=(u,v,w,d,lo,hi,col='#f2f0e9',kind='paint')=>{
    box(col,u,(lo+hi)/2,v,w,hi-lo,d,kind);
    block(u,v,w,d,lo-.24,hi);
  };
  const floor=(u0,u1,v0,v1,y,col='#d3a679',kind='oak',t=.144)=>
    box(col,(u0+u1)/2,y-t/2,(v0+v1)/2,u1-u0,t,v1-v0,kind);
  const ceiling=(u0,u1,v0,v1,y,withLights=true)=>{
    floor(u0,u1,v0,v1,y+.106,'#ecebe7','ceiling',.106);
    if(y>=Y+2.4)block((u0+u1)/2,(v0+v1)/2,u1-u0,v1-v0,y,y+.267);
    if(!withLights)return;
    for(let x=1.059+2.755*Math.ceil((u0-.86)/2.755);x<u1-.15;x+=2.755){
      for(let z=-5.016+2.626*Math.ceil((v0+5.193)/2.626);z<v1-.15;z+=2.626)lamp(x,y,z);
    }
  };
  const lamp=(u,y,v,r=.126)=>{
    put(bulb,'#858780',{x:u,y:y-.011,z:v,sx:r+.021,sz:r+.021,sy:.029},'steel');
    put(bulb,'#fff9ea',{x:u,y:y-.029,z:v,sx:r,sz:r,sy:.016},'lamp');
  };
  const sign=(title,x,y,z,w,h,a=0,bg='#203554',ink='#f4f4ee')=>{
    box(bg,x,y,z,w,h,.034,'paint',{ry:a});
    signs.push({title,x:x+.021*Math.sin(a),y,z:z+.021*Math.cos(a),a,w,h,bg,ink});
  };
  const shade=(x,y,z,w,d,strength=.48)=>shadow.shade((u,v)=>[u,v],y,x,z,w,d,strength,low?4:7);
  const flush=(name,root=hall)=>{
    if(!parts.length)return;
    const mesh=new THREE.Mesh(mergeParts(parts),kit);
    mesh.name=name;
    root.add(mesh);parts.length=0;
    return mesh;
  };
  const finish=()=>{
    flush((f.label||'Huxley')+' · interior fittings');
    lettering(f,signs);
    // The panes are thin boxes. Shade only the near face, so a run of
    // cases or a double window does not wash out the view behind it.
    const glass=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.206});
    glass.customProgramCacheKey=()=>'campus-cases-'+(f.profile||'huxley');
    glass.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 vHallEye,vCase,nCase;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vCase=position;
        nCase=normal;
        vHallEye=(vec4(cameraPosition-(modelMatrix*vec4(position,1.)).xyz,0.)*modelMatrix).xyz;`);
      s.fragmentShader='varying vec3 vHallEye,vCase,nCase;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 dir=reflect(-normalize(vHallEye),nCase);
        float edge=1.-clamp(abs(dot(normalize(vHallEye),nCase)),0.,1.);
        float ceiling=${f.glassSoffit||'vCase.y>4.12?7.184:3.842'};
        vec2 spot=vCase.xz+(ceiling-vCase.y)*dir.xz/max(.053,dir.y);
        vec2 cell=vec2(2.755,2.626);
        spot=mod(spot-vec2(1.059,-5.016)+cell*.5,cell)-cell*.5;
        float glint=exp(-56.*dot(spot,spot))*smoothstep(.16,.48,dir.y);
        diffuseColor.rgb*=.56+.14*dir.y;
        diffuseColor.rgb+=vec3(.55,.52,.46)*glint;
        diffuseColor.a=.135+.39*glint+.444*edge*edge;
        ${f.profile==='blackett'?'':`
        if(vCase.y<3.84 && vCase.z< -8.244 && vCase.x<5.8){
          vec2 lamp=vCase.xz+(ceiling-vCase.y)*dir.xz/max(.047,dir.y);
          vec2 grid=vec2(1.803,2.404);
          vec2 diff=abs(mod(lamp-.3005+.5*grid,grid)-.5*grid);
          float softness=min(.449,.071+length(fwidth(lamp))*.274);
          float highlight=(1.-smoothstep(.191,.281+softness,max(diff.x,diff.y)))*smoothstep(.035,.17,dir.y);
          float glow=exp(-3.234*dot(diff,diff))*smoothstep(.041,.31,dir.y);
          diffuseColor.rgb=vec3(.186,.203,.298)*(.763+.259*dir.y)+vec3(.578,.591,.632)*highlight+.135*glow;
          diffuseColor.a=.193+.158*highlight+.08*glow+.433*edge*edge;
        }`}
      `);
    };
    if(panes.length)hall.add(new THREE.Mesh(mergeParts(panes),entranceGlass(glass,f.views)));
    if(lights.length)hall.add(new THREE.Mesh(mergeParts(lights),new THREE.MeshBasicMaterial({vertexColors:true})));
    hall.add(shadow.mesh((f.label||'Huxley')+' · furniture and stair shadows'));
  };
  Object.assign(f,{put,box,round,beam,wall,block,floor,ceiling,lamp,sign,shade,flush,finish,kit,lo:lobby+2.852,hi:Y+UPPER+2.89});
  return f;
}

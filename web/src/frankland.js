// The bends on the southern edge of campus follow the actual party
// walls. The museum steps north at both ends of its long brick range.
import * as THREE from 'three';
import {BOX,part,mergeParts,ringOf,SURF} from './geom.js';
import {park} from './parking.js';
import {streetKit} from './streetKit.js';
import {surfaces} from './rooms.js';

const cream='#cecfc4',frame='#939d9e',lead='#555f66',iron='#30383b',light='#e5dec8',yellow='#d4b65d';
const joint='#4c4942',white='#d6d5d0',slate='#6d746f',red='#95533b',brown='#906447';
const pi=Math.PI,half=pi/2;

// u along each straight run, d into the street. Reversing the two
// endpoints puts the identical construction on the opposite wall.
function face(f,x,z,X,Z) {
  const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(Z-z)/length;
  const a=Math.atan2(-s,c),at=(u,d)=>[x+c*u-s*d,z+s*u+c*d];
  const box=(col,u,y,d,w,h,t,batch,tilt=0)=>{
    const [r,q]=at(u,d);
    if(tilt) (batch||f.metal).push(part(BOX,col,{sx:w,sy:h,sz:t,rx:tilt}).rotateY(a).translate(r,y,q));
    else f.box(col,r,y,q,w,h,t,batch,a);
  };
  const pane=(u,y,d,w,h,col='#47616c',lit=false)=>{
    const [r,q]=at(u,d);
    f.pane(r,y,q,w,h,.038,a,col,lit);
  };
  const stop=(u,d,w,t,b,tall)=>f.block(...at(u,d),w,t,b,tall,a);
  const level=u=>f.grade(...at(u,.4))+.076;
  const sign=(caption,u,y,d,w,h,bg,ink)=>{
    const [r,q]=at(u,d);
    f.sign(caption,r,y,q,w,h,a,bg,ink);
  };
  const lamp=(u,y,d=.195)=>{
    const [r,q]=at(u,d),[R,Q]=at(u,d+.105);
    f.beam(iron,[r,y,q],[R,y,Q],.141);
    const [a,b]=at(u,d+.139);
    f.beam('#ffe1a1',[R,y,Q],[a,y,b],.101);
    box(lead,u,y+.068,d+.094,.247,.043,.167);
  };
  return {length,at,box,pane,sign,stop,level,lamp,a};
}

// Continuous horizontal vent bands alternate with low strips of wired
// glass. Draw the folds as tilted blades so that they shade each other.
function laboratory(f,A,count,base,top,finish) {
  const {length,box,pane,lamp}=A;
  const bay=length/count,spacing=3.734;
  box('#444847',length/2,(base+top)/2,.034,length,top-base,.122);
  for(let i=0;i<count;i++){
    const u=(i+.5)*bay;
    for(let y=base;y<top-.7;y+=spacing){
      const frost=finish==='white'&&y<3.86;
      for(let k=0;k<4;k++){
        const w=bay/4,t=u+((k+.5)-2)*w;
        pane(t,y+1.507,.148,w-.015,1.341,frost?'#8db3b9':['#4d6065','#536769','#596c72','#577380'][(i*3+k)%4],i%3===1);
        box(frost?cream:frame,t-w/2,y+1.516,.166,.029,1.376,.099);
      }
      for(const dy of [.836,2.166])box(frame,u,y+dy,.194,bay,.062,.089);
    }
    box(finish==='white'?white:frame,u-bay/2,(top+base)/2,.286,.102,top-base,.194);
    if(i%3===1)lamp(u-bay/2,2.076,.419);
  }
  const col=finish==='white'?'#b7b6b1':finish==='dark'?'#7c7870':'#909695';
  for(let y=base;y<top-.7;y+=spacing){
    const fine=!f.low && y<7;
    for(const [start,end] of [[0,.817],[2.193,3.726]]){
      const n=Math.ceil((end-start)/(fine?.163:.303));
      for(let i=0;i<n;i++){
        const z=y+start+(end-start)*(i+.5)/n;
        box(col,length/2,z,.219,length,(end-start)*.789/n,.089,f.metal,.461);
        if(fine)box(finish==='white'?'#d3d3d0':frame,length/2,z-.064,.271,length,.013,.04);
      }
    }
    box(lead,length/2,y,.223,length,.083,.18);
  }
  for(const t of [.087,.267])box(frame,length/2,base+t,.38,length,.067,.09);
  box(iron,length/2,base-.317,.143,length,.647,.283);
}

function museumWest(f) {
  const m=face(f,-43.268,41.875,-105.106,42.674);
  const bay=m.length/11;
  m.box('#706d65',m.length/2,6.468,.021,m.length,16.704,.097);
  for(let j=0;j<11;j++){
    const x=(j+.5)*bay;
    const colour=j<4?'#9c978b':'#aca99f';
    for(let i=0;i<5;i++){
      const y=-.858+i*1.254;
      m.box(colour,x,y,.095,bay-.032,1.229,.094);
      if(!f.low && j<5)for(const t of [-1,1]){
        for(const k of [-1,1])m.box('#666459',x+t*(bay*.5-.225),y+.42*k,.151,.045,.045,.016);
      }
    }
    m.box('#40403d',x,5.608,.15,bay-.018,1.994,.091);
    m.box('#8e8780',x,13.408,.24,bay-.033,14.31,.203);
    m.box('#bcbab2',x+bay/2,11.266,.353,.088,14.582,.236);
  }
  for(let i=0;i<13;i++)m.box(lead,m.length/2,4.829+i*.128,.23,m.length,.063,.117);
  for(let i=0;i<41;i++)m.box('#645e55',m.length/2,6.811+i*.338,.392,m.length,.208,.127,f.metal,.45);
  for(const [n,count] of [[1,1],[2,2],[3,2],[7,1],[9,2]]) {
    const u=n*bay,y=m.level(u);
    m.box('#55534c',u,y+1.41,.155,count*1.493+.127,2.872,.055);
    for(let i=0;i<count;i++){
      const x=u+(i-(count-1)*.5)*1.49;
      m.box('#96928c',x,y+1.42,.194,1.469,2.797,.052);
      for(const side of [-1,1]){
        m.box('#b2b0aa',x+.36*side,y+1.146,.231,.702,2.291,.047);
        m.box('#585b56',x+.703*side,y+.84,.265,.027,.256,.037);
      }
      m.lamp(x,y+2.549,.214);
    }
  }
  // Vertical pipe on the edge of the return at the bend.
  for(const u of [1.683,8.613,19.31,34.301,56.21]){
    const [x,v]=m.at(u,.314);
    f.round(frame,x,6.53,v,.067,16.071);
    for(let i=0;i<6;i++)f.round(lead,x,.141+2.823*i,v,.082,.071);
  }
  const back=face(f,-35.855,56.81,-43.179,56.879);
  back.box(brown,3.644,10.728,.152,7.444,25.167,.416,f.brick);
  for(let j=0;j<6;j++)for(let i=0;i<2;i++) {
    const u=2.398+i*2.281,y=1.317+j*3.8;
    back.box('#4e4c47',u,y,.384,1.376,2.017,.126);
    back.pane(u,y,.467,1.266,1.931,'#575d62',j===1);
    back.box('#827e6e',u,y,.492,.066,2.078,.074);
    back.box('#858374',u,y+.339,.49,1.226,.066,.054);
    back.box('#a89d8a',u,y-1.067,.538,1.557,.128,.267,f.stone);
  }
  const side=face(f,-43.034,56.947,-43.258,41.885);
  f.mirror(-42.848,56.853,-42.964,41.925,-1.39,21.55,20);
  side.box('#8e6c4b',side.length*.5,10.648,.139,side.length,24.854,.314,f.brick);
  for(let i=0;i<6;i++){
    const x=1.739+2.365*i;
    for(let j=0;j<6;j++){
      const y=1.059+j*3.719;
      side.box(joint,x,y,.331,1.38,2.093,.089);
      side.pane(x,y,.387,1.218,1.935,'#566062',j%3===1);
      side.box(frame,x,y,.419,.046,1.899,.049);
      side.box(frame,x,y+.539,.419,1.283,.038,.057);
    }
  }
  side.box('#434342',13.07,2.044,.341,4,7.793,.126);
  for(let j=0;j<32;j++)side.box(slate,13.091,-1.447+j*.227,.439,3.954,.128,.143);
  for(const v of [45.426,45.75]){
    f.round(frame,-42.757,13.521,v,.148,22.748);
    f.beam(frame,[-42.757,2.167,v],[-43.314,1.687,v],.139);
  }
}

// Lay the glass units on the facets of both mapped stair drums. Draw
// their mortar in the material so that small squares filter at distance.
function glassStairs(f,data){
  const museum=data.buildings.find(b=>b.b===-3.3 && b.h===28.1);
  if(!museum)return;
  const outline=ringOf(museum.r[0]).map(p=>f.frame.local(...p));
  const pieces=[];
  for(const first of [4,11]){
    for(let i=first;i<first+6;i++){
      const p=outline[i],q=outline[i+1];
      const {box,length:w,stop}=face(f,...q,...p);
      box('#976c4c',w*.5,10.176,.041,w+.082,24.032,.155,f.brick);
      box('#a8aba4',w*.5,11.241,.156,w+.14,20.92,.307);
      box('#4e6566',w*.5,11.32,.367,w-.086,20.178,.117,pieces);
      stop(w*.5,.192,w+.129,.4,-1.69,21.81);
      const n=Math.ceil(w/1.47);
      for(let k=0;k<=n;k++)box('#c2c1b6',w*k/n,11.26,.439,.159,20.918,.182);
      for(const y of [.704,21.621])box('#b4b4a9',w*.5,y,.371,w+.188,.398,.394,f.stone);
      for(let y=1.35;y<21.1;y+=1.296)box('#9d9e94',w*.5,y,.442,w,.052,.065);
    }
  }
  const material=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#f1cf91',emissiveIntensity:.042});
  material.customProgramCacheKey=()=>'museum-stair-blocks';
  material.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 vGlass;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vGlass=vec2(dot(position.xz,vec2(normal.z,-normal.x)),position.y)/.216;`);
    s.fragmentShader='varying vec2 vGlass;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 cell=floor(vGlass), unit=fract(vGlass);
      vec2 pix=clamp(fwidth(vGlass),.001,2.);
      vec2 edge=clamp((abs(unit-.5)-.462)/pix+.5,0.,1.)*min(vec2(1.),.155/pix);
      float grout=max(edge.x,edge.y);
      float rnd=fract(53.81*fract(dot(cell,vec2(.1719,.0673))));
      float band=sin(vGlass.y*.382+1.7+sin(vGlass.x*.283));
      float facing=clamp(dot(normalize(vViewPosition),normal),.01,1.);
      float glint=.18*pow(1.-facing,2.)+.057*(1.-smoothstep(.05,.16,abs(.235-unit.x)));
      diffuseColor.rgb*=.82+.34*rnd+.224*band;
      diffuseColor.rgb=mix(diffuseColor.rgb+vec3(glint),vec3(.557,.558,.506),grout);
      totalEmissiveRadiance*= (1.-grout)*(.22+.64*smoothstep(-.2,.65,band)+.14*rnd);`);
  };
  const mesh=new THREE.Mesh(mergeParts(pieces),material);
  mesh.name='Science Museum · glass blocks';
  mesh.receiveShadow=true;
  f.group.add(mesh);
  f.world.nightHooks.push(n=>{material.emissiveIntensity=.039+.28*n;});
}

function museumRange(f) {
  const north=face(f,47.054,56.387,-27.604,56.721);
  const {length:L,box,pane}=north;
  const bay=L/17;
  box('#946341',L/2,10.226,.097,L+.248,24.76,.186,f.brick);
  for(let i=0;i<17;i++){
    const u=bay*(i+.5);
    box('#ad8b62',u+bay/2,12.032,.217,.28,15.702,.281,f.brick);
    for(const [y,h] of [[4.509,2.428],[10.899,2.661],[17.249,2.672]]){
      box('#635f52',u,y,.194,bay-.32,h+.128,.118);
      pane(u,y,.285,bay-.414,h,'#969fbb',(i+Math.floor(y))%4<2);
      for(let j=0;j<=6;j++){
        box(cream,u+(j-3)*(bay-.383)/6,y,.351,j%3?.035:.079,h,.079);
      }
      for(const dy of [-h*.5,.48,h*.5])box(cream,u,y+dy,.334,bay-.271,.066,.119);
      if(y===4.509)box('#a7a596',u,y-1.342,.286,bay+.004,.154,.411,f.stone);
    }
  }
  for(const h of [5.892,12.464,18.743,21.055])box('#8e8c7f',L*.5,h,.264,L,.216,.227,f.stone);
  for(const y of [-.369,.15,1.645])box('#4e4438',L/2,y,.338,L,.067,.067);
  for(let j=0;j<5;j++){
    const u=14.34*j+7;
    box('#69675a',u,.947,.338,.067,1.456,.117);
    north.lamp(u,1.848,.446);
  }
}

// The stair on the blind red brick return leads to a metal landing and
// two closed doors. The rail is open over the lower treads.
function serviceSteps(f,floors){
  const {box,block,beam,sign,shade}=f;
  const north=33.536,landing=37.511,end=39.716,u=-35.646,y=-.131;
  const w=1.538,n=8,going=(end-landing)/n,step=(y+1.412)/n;
  const stairY=v=>y-step*Math.min(n-1,Math.max(0,Math.floor((v-landing)/going)));
  const wall=face(f,-34.641,29.626,-34.604,43.203);
  for(let i=0;i<2;i++){
    const v=34.578+i*1.84;
    box('#464644',-34.802,y+1.119,v,.104,2.258,1.389);
    box('#989c9a',-34.887,y+1.112,v,.079,2.221,1.29);
    box('#c3c6bd',-34.952,y+1.062,v+.484,.109,.317,.032);
    for(let j=0;j<7;j++){
      box('#646864',-34.775,3.661+3.772*j,v,.21,2.802,1.376);
      f.pane(-34.916,3.66+3.772*j,v,.082,2.649,1.279,0,'#506675',j%3===2);
      box(frame,-34.989,3.165+3.772*j,v,.087,.07,1.268);
    }
  }
  f.mirror(-34.93,29.611,-34.912,43.181,-1.39,24,19);
  wall.box(red,wall.length*.5,12.976,.057,wall.length,29.366,.167,f.brick);
  for(const v of [34.578,36.418]){
    box('#696b6b',-34.907,y+2.304,v,.126,.159,1.448);
    box('#52708a',-34.939,y+1.562,v,.037,.152,.158);
    for(const t of [-1,1])box('#8e9593',-34.946,y+1.143,v+t*.674,.103,2.287,.044);
  }
  box('#354f6c',-34.839,y+2.558,36.537,.038,.047,13.536);
  box('#767c7f',-34.878,-.981,39.863,.176,.123,6.648);
  wall.lamp(3.573,y+1.917);
  box('#b3352f',-34.826,y+.692,35.498,.18,.654,.42);
  for(let j=0;j<3;j++)wall.lamp(9.072+j*.442,1.121,.125);
  box('#474745',u,y-.133,(north+landing)/2,w,.216,landing-north);
  box('#929797',u,y-.033,(north+landing)/2,w,.064,landing-north);
  for(let i=0;i<n;i++){
    const v=landing+i*going,top=y-i*step;
    box('#888c89',u,top-.034,v+going/2,w,.068,going);
    box(cream,u,top-.023,v+going-.018,w,.046,.037);
    if(!f.low)for(let j=-7;j<=7;j++)box('#686963',u+j*.093,top+.002,v+going/2,.02,.006,going-.047);
  }
  floors.surface(u-w/2,u+w/2,north,landing,y);
  floors.surface(u-w/2,u+w/2,landing,end,(_,v)=>stairY(v));
  block(u,(landing+north)/2,w,landing-north,-1.811,y-.271);
  block(u,north,w,.113,-1.662,1.057);
  for(const v of [north+.07,35.447,landing])for(const x of [u-w*.5,u+w*.5]){
    beam(lead,[x,-1.631,v],[x,y+1.058,v],.037);
  }
  for(const h of [.05,1.046]){
    beam(frame,[u-w*.5,y+h,north],[u+w*.5,y+h,north],.032);
    beam(frame,[u-w*.5,y+h,north],[u-w*.5,y+h,landing],.032);
  }
  for(const x of [u-w*.5,u+w*.5]){
    beam(lead,[x,y-.043,landing],[x,y-step*n-.043,end],.066);
    beam(frame,[x,y+1.046,landing],[x,y-step*n+1.046,end],.032);
    beam(frame,[x,y-step*n,end],[x,y-step*n+1.046,end],.027);
    block(x,(north+end)/2,.087,end-north,-1.632,y+1.121);
  }
  shade(u,36.083,2.882,6.651,.618);
  sign('No parking',-34.831,.194,39.181,.693,.182,-half,'#d7c6ac','#4a4234');
}

function wasteContainer(f,x,v,lid,body=iron){
  const {box,grade,shade,block}=f;
  const y=grade(x,v)+.075;
  box(body,x,y+.672,v,1.241,1.006,.882);
  box(iron,x,y+1.152,v,1.34,.13,.959);
  box(lid,x,y+1.291,v,1.291,.168,.911);
  for(let j=-2;j<=2;j++)box(lid,x+.222*j,y+1.381,v,.093,.039,.838);
  for(const s of [-1,1])for(const k of [-1,1]){
    box(iron,x+.489*s,y+.097,v+k*.341,.123,.201,.141);
  }
  box('#c7c5b8',x+.076,y+.942,v-.448,.395,.142,.01);
  shade(x,v,2.186,1.369,.68,.116);
  block(x,v,1.323,.942,y-.195,y+1.364);
}

// Back of RCS and the set-back loading platform. The service frontage
// on the south side of the lane is lower than the main museum behind it.
function loading(f,places) {
  const {box,beam,block,stone,brick,grade,sign}=f;
  f.mirror(59.52,49.497,86.021,49.455,-1.1,21.7,19);
  const r=face(f,59.43,48.911,86.178,48.773);
  r.box('#743e2b',r.length/2,11.021,.182,r.length,25.519,.507,brick);
  for(let i=0;i<8;i++){
    const u=2.183+3.158*i;
    for(let j=0;j<6;j++){
      const y=.276+j*3.92;
      r.box('#b5a186',u,y,.447,1.777,2.735,.222,stone);
      r.box(iron,u,y+.037,.573,1.616,2.524,.049);
      r.pane(u,y+.037,.617,1.462,2.372,'#536162',i%4===j%3);
      for(const t of [-1,1])r.box('#b5b197',u+t*.24,y,.697,.063,2.505,.067);
      for(const h of [-.409,.517])r.box('#a69781',u,y+h,.693,1.508,.056,.089);
      r.box('#9b8678',u,y-1.409,.608,1.992,.178,.432,stone);
    }
    if(i%3===0) {
      const [x,v]=r.at(u+1.436,.61);
      f.round('#61554b',x,10.487,v,.089,23.682);
      r.lamp(u+1.326,1.589,.649);
    }
  }
  r.box('#543326',r.length/2,7.519,.251,r.length+.173,1.635,.524,brick);
  r.box('#634c3c',r.length/2,22.966,.517,r.length+.203,.213,.768,stone);
  // Low platform around the two-storey service building.
  const link=face(f,60.032,59.212,54.60,59.312);
  link.box(brown,2.715,10.586,.315,5.857,25.281,.667,brick);
  const g=face(f,100.061,57.557,61.114,57.719),bay=g.length/8;
  g.box('#874933',g.length/2,2.909,-1.99,g.length,8.584,4.127,brick);
  g.stop(g.length/2,-1.94,g.length,4.176,-1.863,7.217);
  for(let i=0;i<8;i++) {
    const u=(i+.5)*bay;
    g.box('#996045',u-bay/2,2.674,.272,.641,8.179,.431,brick);
    g.box('#2d2d2a',u,2.625,.138,bay-.568,5.446,.154);
    if(i===5||i===3) {
      for(let j=0;j<28;j++)g.box(lead,u,.012+j*.177,.238,bay-.698,.138,.059);
      g.lamp(u+.8,5.386,.212);
      continue;
    }
    g.pane(u,3.801,.242,bay-.786,2.803,'#516267',i%2===1);
    g.box('#995437',u,1.172,.231,bay-.679,2.699,.093,brick);
    for(const h of [2.34,3.538,5.318])g.box('#b8b19e',u,h,.291,bay-.684,.153,.169);
    for(let j=-2;j<=2;j++)g.box(iron,u+j*.669,3.836,.268,.068,2.824,.104);
  }
  g.box('#c0b39d',g.length/2,6.614,.314,g.length,.469,.63,stone);
  const y=-.671,start=69.656;
  box('#8b887c',84.819,y-.439,56.152,30.326,.875,2.848,stone);
  box(lead,84.819,y-.166,54.743,30.346,.221,.142);
  block(84.819,56.152,30.328,2.854,-1.61,y-.221);
  places.surface(start,99.984,54.725,57.539,y);
  const h=grade(start-4,56.018)+.102;
  const rake=Math.atan2(y-h,4);
  box('#898c87',start-2,(h+y)*.5-.06,56.139,Math.hypot(4,y-h),.12,2.679,f.metal,0,{rz:rake});
  places.surface(start-4,start,54.804,57.47,x=>y+(y-h)*(x-start)/4);
  for(const v of [54.78,57.448]){
    if(v<56){
      block(84.86,v,30.64,.073,-1.64,y+.49);
      beam(frame,[69.646,y+.171,v],[99.958,y+.171,v],.078);
    }
    beam(lead,[65.646,h+.748,v],[69.664,y+.748,v],.033);
    block(67.659,v,4.087,.085,-1.661,.088);
    for(let j=0;j<=4;j++){
      const u=65.656+j,z=h+j*(y-h)/4;
      beam(lead,[u,z,v],[u,z+.744,v],.032);
    }
  }
  for(let i=0;i<9;i++){
    const u=76.442+1.122*i;
    for(const v of [55.414,56.285])f.round(frame,u,y+.391,v,.027,.786);
    beam(frame,[u,y+.787,55.414],[u,y+.787,56.285],.028);
    block(u,55.872,.083,.945,y-.13,y+.84);
  }
  for(const v of [56.208,52.224]){
    for(const x of [97.719,99.211])f.round('#485254',x,1.79,v,.075,6.286);
  }
  // The white Observatory Road building closes the view to the east.
  const a=face(f,102.813,40.077,102.808,56.826);
  a.box('#8a5039',8.568,10.216,-11.745,22.492,23.44,4.39,brick);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const u=-.078+3.431*i,y=8.782+3.466*j;
    a.box('#aa967d',u,y,-9.42,2.256,2.872,.347,stone);
    a.pane(u,y,-9.188,2.067,2.681,'#5f7382',j%2===1);
    a.box(frame,u,y,-9.055,.048,2.727,.078);
    a.box(frame,u,y+.214,-9.054,2.059,.058,.093);
  }
  a.box('#d9d5c8',8.39,2.368,-4.694,16.78,7.277,9.648,stone);
  a.stop(8.39,-4.624,16.782,9.745,-1.52,6.053);
  a.box('#585952',8.354,6.094,-4.734,17.03,.219,10.11);
  for(let j=0;j<5;j++){
    const u=1.696+3.272*j;
    a.box(iron,u,3.534,.151,1.407,2.089,.144);
    a.pane(u,3.543,.256,1.26,1.965,'#627070',j%3!==2);
    a.box(iron,u,3.849,.289,1.396,.065,.064);
    a.box(iron,u,3.483,.302,.043,1.974,.056);
    a.box(cream,u,2.419,.267,1.543,.129,.225);
    if(j<4){
      a.box('#62625d',u,.129,.196,2.396,2.659,.062);
      a.box(white,u,.106,.268,2.295,2.56,.067);
      a.box(lead,u,.063,.317,.041,2.59,.028);
      a.lamp(u,1.833,.337);
    }
  }
  a.sign('OBSERVATORY ROAD',10.971,1.997,.423,2.51,.239,white,iron);
  for(let j=0;j<9;j++)f.round('#394044',103.259,6.683,40.471+j*1.962,.039,1.239);
  for(const h of [6.688,7.205])beam(iron,[103.254,h,40.471],[103.254,h,56.192],.029);
  wasteContainer(f,95.683,53.713,iron);
  wasteContainer(f,94.014,53.646,'#30515c');
  sign('Frankland Road',88.021,1.328,49.146,1.673,.263);
}

function roadway(f) {
  const {rect,stripe,shade,drain}=f;
  // The asphalt reaches the ventilation grilles, with only a shallow
  // channel on each side. There is no broad stone pavement in this lane.
  const asphalt='#616162';
  rect(-119.929,36.17,-42.687,42.96,asphalt,SURF.asphalt,.081);
  rect(-47.856,30.83,-31.639,41.953,asphalt,SURF.asphalt,.08);
  rect(-43.315,41.79,-31.651,57.332,asphalt,SURF.asphalt,.081);
  rect(-32.047,47.287,103.327,57.503,asphalt,SURF.asphalt,.081);
  rect(89.577,28.903,103.221,49.635,asphalt,SURF.asphalt,.082);
  rect(-43.07,42.006,-39.963,47.154,'#97968c',SURF.paving,.088);
  for(const h of [0,.161]){
    const lines=[
      [[-119.712+h,24.414],[-119.619+h,37.42],[-118.06+h,40.37],[-114.072+h,42.313-h],
       [-106,42.182-h],[-43.427-h,41.36-h],[-42.631-h,42.158-h],[-40.293-h,47.186-h],
       [-38.079-h,50.627-h],[-34.018,52.48-h],[-30.866,52.181-h],[-27.742,53.564-h],[-26.438,55.703-h]],
      [[-115.07-h,27.378],[-115.033-h,35.872],[-114.073-h,37.29+h],[-110.126,37.643+h],
       [-88.953,37.44+h],[-47.324,37.153+h]],
      [[-36.714-h,34.46],[-36.694-h,41.528],[-35.015-h,43.815],[-33.213-h,44.101],
       [-32.811-h,47.995+h],[-31.121,48.418+h],[-1.112,48.415+h],[57.375,48.642+h],
       [59.425,49.988+h],[88.581+h,49.961+h],[90.106+h,48.627],[90.257+h,29.621]],
      [[-27.12,55.744-h],[45.132,55.483-h],[47.438,53.044-h],[49.41,52.272-h],[51.819,52.307-h],
       [53.983,53.466-h],[57.832,55.237-h],[61.697,55.219-h],[65.201,54.413-h],[96.176,54.12-h]],
    ];
    for(const line of lines)for(let i=1;i<line.length;i++){
      stripe(...line[i-1],...line[i],.083,yellow,.104);
    }
  }
  for(let j=0;j<5;j++)stripe(-42.677,42.35+j*.904,-40.271,43.479+j*.901,.059,yellow,.11);
  for(let j=0;j<4;j++)stripe(-36.514,43.923+j*.928,-33.251,44.675+j*.928,.051,yellow,.11);
  for(const [a,b,c,d] of [[-94,37.149,19,3],[-83.594,41.796,8.728,5],[-25,48.463,10.193,12]]){
    for(let i=0;i<d;i++)drain(a+c*i,b);
  }
  for(const [u,v] of [[-78.382,39.831],[-59.15,39.285],[-40.396,41.064],[-20.71,51.36],[12.859,51.69],[66.28,51.591],[94.205,46.711]]){
    rect(u-.382,v-.355,u+.382,v+.355,'#434341',SURF.plain,.099);
    for(let i=-4;i<=4;i++)stripe(u-.34,v+.071*i,u+.34,v+.071*i,.033,'#555551',.111,SURF.plain);
    shade(u,v,1.126,1.026,.228,.115);
  }
  for(let i=0;i<5;i++)wasteContainer(f,-25.842+1.49*i,55.522,i<3?'#325378':iron);
  for(let i=0;i<2;i++)wasteContainer(f,-41.606,49.105+i*1.71,'#526e36','#435830');
  for(const [i,x] of [-7.919,-1.919,4.268,10.383,22.934,29.048,35.261,41.467].entries()) {
    park(f,x,54.461-i*.051,i%3===2?-half:half,i===6?'#953233':i%4?'#cbcdcc':'#81878a',true,.947);
  }
}

// The mesh fence at the bend makes the cycle reserve visible from the
// Flowers approach. Follow the survey line rather than closing the lane.
function pen(f,barrier){
  const pts=ringOf(barrier.p).map(p=>f.frame.local(...p));
  for(let i=1;i<pts.length;i++){
    const a=face(f,...pts[i],...pts[i-1]),L=a.length;
    const n=Math.ceil(L/2),base=a.level(0);
    a.stop(L/2,0,L,.107,base-.671,base+2.346);
    for(let j=0;j<=n;j++)a.box(lead,j*L/n,base+.946,0,.081,2.784,.094);
    for(const dy of [.095,1.907,2.233])a.box(frame,L/2,base+dy,0,L,.051,.044);
    for(let j=0;j<L;j+=f.low?.232:.119)a.box(slate,j,base+1.187,0,.013,2.132,.014);
    if(!f.low)for(let j=0;j<16;j++)a.box(slate,L*.5,base+.156+j*.133,0,L,.016,.016);
  }
  // The dark screened elevation behind the enclosure blocks the long
  // view towards the housing on the far side of the museum service yard.
  const m=face(f,-104.744,91.716,-143.866,91.631);
  m.box('#4f4f4a',19.455,10.927,-1.736,38.977,25.392,4.087);
  for(let j=0;j<6;j++){
    const y=2.296+3.694*j;
    m.box(iron,19.426,y+1.924,.524,39.085,.239,.52);
    for(let i=0;i<17;i++){
      m.pane(1.214+i*2.286,y,.433,2.193,3.504,'#46515c');
      m.box('#626462',.078+i*2.286,y,.576,.124,3.637,.339);
    }
    for(let i=0;i<10;i++)m.box(lead,19.461,y-1.588+i*.359,.678,38.962,.114,.163);
  }
  m.stop(19.455,-1.736,38.977,4.087,-1.799,23.621);
  f.rect(-114.121,42.733,-104.914,50.002,'#989692',SURF.paving,.083);
  for(let i=0;i<4;i++){
    const u=-113.156+2.016*i;
    f.round(frame,u,.041,44.076,.054,3.126);
    f.round(frame,u,-.137,46.408,.056,3.018);
    f.box('#98a69d',u,1.321,45.216,1.995,.09,3.082,f.metal,0,{rx:.106});
    for(let j=0;j<2;j++){
      for(const v of [44.264,45.097])f.round(iron,u+j*1.014,-1.045,v,.033,.879);
      f.box(iron,u+j*1.014,-.626,44.684,.067,.056,.891);
    }
  }
  f.block(-110.137,45.071,8.009,2.744,-1.915,1.42);
}

export function buildFrankland(world,frame,data) {
  const group=new THREE.Group();
  const f=streetKit(world,frame,'Armstrong Road · south');
  pen(f,data.armstrong);
  laboratory(f,face(f,-107.994,36.899,-88.93,36.746),5,-1.14,6.276,'white');
  laboratory(f,face(f,-88.919,36.735,-47.785,36.36),10,-1.177,10.024,'dark');
  museumWest(f);
  roadway(f);
  const floors=surfaces(world,frame,null);
  const a=streetKit(world,frame,'Frankland Road · Science Museum');
  serviceSteps(a,floors);
  museumRange(a);
  glassStairs(a,data);
  for(const args of [[-32.059,43.004,-31.968,47.634,1],[-31.963,47.575,1.227,47.436,8],
    [1.231,48.032,8.167,48.032,2],[8.164,47.179,11.064,47.179,1],[11.054,47.736,57.136,47.718,11]]){
    laboratory(a,face(a,...args),args[4],-1.138,9.961,'grey');
  }
  const east=streetKit(world,frame,'Frankland Road · RCS and Observatory Road');
  loading(east,floors);
  floors.install();
  group.add(f.finish(),a.finish(),east.finish());
  return group;
}

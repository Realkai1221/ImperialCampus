// West pavement, looking across Queen’s Gate from the university.
// Positions are metres east and south of Queen’s Tower. The measured corners
// fix each elevation. U runs north along the frontage and V out to the street.
import * as THREE from 'three';
import {BOX, CYL, part, mergeParts} from './geom.js';
import {sashGlass, roomPane} from './glazing.js';

const stone='#ede7d8', cream='#f6f2e7', shadow='#baaf9f', slate='#505664', lead='#696b6d';
const iron='#202326', bronze='#aa8b5b', zinc='#87847e';
const colours=['#e9e3d8','#ece6d8','#e1d9c6','#eee9de','#eee9dd','#e3dfd5'];
const sash=['#435760','#465860','#506674','#394b58','#4c6074','#465765'];
const cylinder=CYL(.151,.189,1,10,true), baluster=CYL(.047,.098,.51,6,true);
const plane=new THREE.PlaneGeometry(1,1), fan=new THREE.CircleGeometry(1,16,0,Math.PI);
const surround=new THREE.RingGeometry(.98,1.16,16,1,0,Math.PI);
const capital=new THREE.IcosahedronGeometry(1,0);
const volute=new THREE.TorusGeometry(.097,.029,4,10);
const pediment=new THREE.RingGeometry(.93,1.06,18,1,.72,Math.PI-1.44);
const sides=[-1,1];

// Each interval corresponds to a surveyed party wall. The Thai embassy,
// hotel and block south of Elvaston Place each share one mapped outline.
const runs=[
  {first:22,points:[[-223.1,-111.2],[-222,-102.7],[-221,-94.6],[-219.8,-86.1],[-218.7,-77.6],[-217.6,-68.1]],
    levels:[21.15,22.66,21.92,21.92,21.92],base:1.18,limit:4.06},
  {first:27,points:[[-213,-39.5],[-211.8,-29.7],[-210.9,-21.5],[-209.95,-13.7],[-209,-5.9],
    [-208.025,2.3],[-207.05,10.5],[-206.075,18.7],[-205.1,26.9],[-204,36.3]],
    levels:[21.3,21.3,21.3,21.3,21.3,21.3,21.3,21.3,21.6],base:.3,limit:3.92},
  {first:36,points:Array.from({length:7},(_,i)=>[-199.8+5.8*i/6,59.9+51.3*i/6]),
    levels:[20.62,20.62,20.62,20.62,20.62,20.62],base:-.27,limit:3.52},
];

export function prepareQueensGateWest(data) {
  const fronts=new Map();
  for(const row of runs)row.points.slice(0,-1).forEach(([x,z],i)=>fronts.set(x+','+z,[row,i]));
  for(const b of data.buildings) {
    const p=b.r[0],x=p[0],z=p[1];
    if(!b.m) {
      if(x< -238||x> -193||z< -116||z>112)continue;
      // The north-west corner of the next house can also occur in a
      // rear outline. Require a southbound street edge to identify it.
      let match;
      for(let j=0;j<p.length;j+=2) {
        if(p[(j+3)%p.length]-p[j+1]<7 || p[(j+2)%p.length]<p[j])continue;
        match=fronts.get(p[j]+','+p[j+1]);
        if(match)break;
      }
      if(!match)continue;
      const [row,i]=match;
      const h=row.levels[i]-b.b;
      // Preserve all footprint vertices, mapped porches and rear lightwells.
      Object.assign(b,{c:colours[i%6],rc:slate,w:3,f:3.85,rs:0});
      if(![29,31,36].includes(row.first+i))b.h=h;
    } else if((b.b===-2.88 || b.b===-2.65 || b.b===-4.04) && x< -195 && x> -236 && z> -32 && z<112) {
      // The scanner broke these roofs into layers. Keep the rear profile and
      // recess the extra masses slightly behind the hand-drawn window line.
      const south=z>50, [ax,az]=south?[-199.8,59.9]:[-213,-39.5];
      const slope=south?5.8/51.3:9/75.8;
      const r=p.slice();
      for(let j=0;j<r.length;j+=2) {
        const edge=ax+slope*(r[j+1]-az);
        if(r[j]>edge-.32)r[j]=edge-.32+(r[j]-edge)*.065;
      }
      b.walkwayShell=[{...b,c:stone,rc:slate,w:3,f:3.85,r:[r,...b.r.slice(1)]}];
    }
  }
}

// The flag cloth and the hotel plaque share one original texture atlas.
function fabrics() {
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=1800;
  const g=canvas.getContext('2d');
  const fill=(c,y,h)=>{g.fillStyle=c;g.fillRect(0,y,512,h);};
  const disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
  function line(c,w,x,y,u,v){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  }
  fill('#ca1931',0,100);fill('#fff',100,100);fill('#101211',200,100);
  g.textAlign='center';g.fillStyle='#047943';g.font='bold 75px Arial';
  g.fillText('الله أكبر',256,175);
  fill('#00634d',300,300);disc('#e03541',282,450,100);
  fill('#ba1837',600,300);fill('#fff',650,200);fill('#302f55',700,100);
  fill('#1b4785',900,300);
  disc('#fff',256,1050,108);disc('#c52f39',256,1050,100);
  for(let j=-4.5;j<=4.5;j++)line('#f5cc3a',9,256+j*13,987,256+j*6,1110);
  line('#f5cc3a',9,222,1074,290,1074);
  fill('#182d63',1200,300);
  g.save();g.beginPath();g.rect(0,1200,512,300);g.clip();
  for(const [c,w,h] of [['#fff',57,102],['#c71639',21,60]]) {
    line(c,w,0,1200,512,1500);line(c,w,512,1200,0,1500);
    if(c==='#c71639'){
      line('#fff',102,256,1200,256,1500);line('#fff',102,0,1350,512,1350);
    }
    line(c,h,256,1200,256,1500);line(c,h,0,1350,512,1350);
  }
  g.restore();
  fill('#1c2223',1500,300);g.fillStyle='#d9c296';
  g.font='50px Georgia';g.fillText('THE QUEEN’S GATE HOTEL',256,1674,495);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=8;
  return new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide});
}

export function buildQueensGateWest(world,data) {
  const group=new THREE.Group(), low=world.quality==='low', t=new THREE.Object3D();
  group.name='Queen’s Gate · west elevations and Elvaston Place';
  const cast=[], glass=[], flags=[], tex=[], shrubs=[];
  const colour=new THREE.Color();
  const bar=low?.079:.051;
  let frames=[];
  function frame(x,z,yaw) {
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const xy=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    const put=(col,u,y,v,w,h,d,rx=0,rz=0)=>{
      const [a,b]=xy(u,v);
      t.position.set(a,y,b);t.rotation.set(rx,yaw,rz,'YXZ');
      t.scale.set(w,h,d);t.updateMatrix();
      frames.push([col,t.matrix.clone()]);
    };
    const curve=(geo,col,u,y,v,sx=1,sy=1,sz=1,arr=cast)=>{
      const [a,b]=xy(u,v);
      arr.push(part(geo,col,{x:a,y,z:b,ry:yaw,sx,sy,sz}));
    };
    const pane=(col,u,y,v,w,h)=>curve(plane,col,u,y,v,w,h,1,glass);
    const bush=(u,y,v,r,c)=>{
      const [a,b]=xy(u,v);shrubs.push([a,y,b,r,c]);
    };
    function fabric(row,n,point){
      for(let k=0;k<n;k++)for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const a=(k+i)/n,[u,y,v]=point(a,j),[x,z]=xy(u,v);
        flags.push(x,y,z);tex.push(.008+(row===5?a:1-a)*.984,1-(row+.016+(1-j)*.968)/6);
      }
    }
    function flag(row,u,y,v) {
      // High angled poles above the projecting porches.
      put(zinc,u,y+.92,v+1.33,.061,3.244,.061,.965);
      curve(capital,bronze,u,y+1.867,v+2.69,.084,.084,.084);
      fabric(row,low?6:14,(a,j)=>[u-1.29*a+.114*Math.sin(a*9),y+1.8-.29*a-(1-j)*1.24+.066*Math.sin(a*11),v+2.63+1.417*a+.116*Math.sin(a*8+j*.7)]);
    }
    function rail(u,y,v,w,h,solid=false) {
      const count=Math.max(2,Math.round(w/(solid?.347:low?.229:.145)));
      for(const dy of [.104,h])put(solid?cream:iron,u,y+dy,v,w,solid?.135:.059,solid?.278:.053);
      for(let k=0;k<=count;k++) {
        const x=u+w*(k/count-.5);
        if(solid && k%5 && k!==count) {
          curve(baluster,stone,x,y+.466,v,1,h/.85,1);
          put(cream,x,y+h-.165,v,.119,.171,.119);
        } else put(solid?stone:iron,x,y+h/2,v,solid?.197:k%5?.034:.061,h,solid?.218:.056);
      }
    }
    function window(u,y,v,w,h,key,head=false,arch=false) {
      const tint=roomPane(sash[key%6],key%8<3),top=y+h/2;
      put(shadow,u,y,v-.057,w+.298,h+.266,.118);
      put(cream,u,y,v+.005,w+.161,h+.152,.066);
      pane(tint,u,y,v+.046,w,h);
      put(cream,u,y,v+.067,bar,h,.049);
      if(!low) {
        // Reveal shadows and the occasional half-drawn curtain.
        put('#948a7f',u-w*.5-.107,y,v+.058,.046,h+.059,.068);
        put('#a19685',u,y-h*.5-.049,v+.089,w+.278,.049,.061);
        if(key%8===2)for(const d of sides)
          put('#b8ac99',u+d*w*.411,y,v+.06,w*.154,h-.025,.019);
      }
      put(cream,u,y,v+.068,w,bar,.048);
      if(arch){
        curve(fan,tint,u,top,v+.047,w*.5,w*.5,1,glass);
        curve(surround,cream,u,top,v+.091,w*.5,w*.5);
        put(cream,u,top,v+.096,w,.075,.076);
        put(cream,u,top+w*.25,v+.096,bar,w*.5,.076);
        put(stone,u,top+w*.5,v+.138,.212,.28,.15);
      }
      if(head) {
        put(shadow,u,top+.139,v+.088,w+.56,.141,.339);
        put(cream,u,top+.233,v+.147,w+.692,.134,.419);
        for(const d of sides) {
          put(stone,u+d*(w/2+.147),top-.079,v+.104,.133,.417,.188);
          if(!low)curve(capital,cream,u+d*(w/2+.147),top-.19,v+.214,.127,.164,.109);
        }
      }
      put(stone,u,y-h/2-.086,v+.08,w+.398,.145,.256);
      if(!low&&key%5===1)put('#c6bda8',u,top-.244,v+.057,w-.03,.469,.014);
      if(!low&&h>2.7) for(const d of sides)put(cream,u,y+.881*d,v+.066,w,.034,.04);
    }
    return {xy,put,curve,pane,bush,flag,fabric,rail,window};
  }

  // The first nine houses are in consortTerrace.js. Only their far end,
  // No. 21, carries the Iraqi flag in this part of the street.
  const iraq=frame(-223.7,-115.7,1.703);
  iraq.flag(0,2.95,8.02,2.31);

  function house({first,points,levels,base,limit},i){
    const n=first+i,[x,z]=points[i],[a,b]=points[i+1];
    const w=Math.hypot(a-x,b-z), pitch=w/3, yaw=Math.atan2(b-z,x-a);
    const {xy,put,curve,pane,bush,flag,fabric,rail,window}=frame((x+a)/2,(z+b)/2,yaw);
    const g=world.heightAt(...xy(0,limit))+.081;
    const south=n>=36, hotel=n>=31&&n<=34;
    const side=n%2?1:-1,entry=side*pitch,top=levels[i];
    const floor=base+.91, balcony=base+5.356, piano=balcony+2.001, upper=base+11.592;
    const render=n===26?'#c4c1b6':colours[n%6];
    const door=!hotel||n===32||n===33;
    const brick=n===25;
    // The pale dressed stone base and upper floor ribbons stay level where
    // the pavement falls. The deep risers follow the foot of each porch.
    put(render,0,(top-2)/2,-.162,w,top+2,.51);
    if(brick)put('#795143',0,(top+balcony)/2,.108,w,top-balcony,.039);
    for(const [h,d,t,col] of [[floor,.247,.16,shadow],[balcony-.52,.31,.207,cream],[balcony-.304,.39,.226,shadow],
      [base+9.628,.227,.156,stone],[base+13.512,.33,.327,cream],[base+13.775,.441,.094,shadow],
      [base+17.61,.317,.219,shadow],[base+17.84,.572,.243,cream],[top-.317,.405,.225,shadow],[top-.069,.532,.138,cream]]) {
      put(col,0,h,d/2+.029,w,t,d);
    }
    if(!low){
      for(let y=floor+.397;y<balcony-.58;y+=.411) put('#c8beb0',0,y,.104,w,.021,.018);
      for(let k=0;k<17;k++)put(stone,w*((k+.5)/17-.5),base+17.42,.249,.144,.204,.37);
      if(brick)for(let y=balcony+.17;y<top-.41;y+=.154)put('#886255',0,y,.132,w,.024,.021);
    }
    // Slate mansard, recessed dormers, chimney stacks and terracotta pots.
    put(slate,0,top+1.55,-.731,w,3.675,.191,-.56);
    put('#5e6065',0,top+1.495,-6.58,w,3.054,10.01);
    put('#a79a83',w/2-.313,top+2.994,-3.56,.576,1.722,1.856);
    put(stone,w/2-.313,top+3.812,-3.56,.728,.181,1.971);
    for(let k=-1;k<=1;k++)put('#925d45',w/2-.313,top+4.12,-3.56+k*.499,.281,.551,.271);

    if(brick) {
      // The brown brick infill has two sets of four white casements at
      // each level. Its mansard has a pair of dormers, one per bay.
      for(const d of sides) {
        const u=d*w*.226;
        for(let k=0;k<4;k++) {
          const y=[piano,upper,base+15.491,(base+18+top)/2][k],h=[2.88,2.18,2.097,1.624][k];
          window(u,y,.189,2.874,h,41*n+k+d);
          for(const side of sides)put(cream,u+side*.718,y,.279,.068,h,.062);
        }
        put(lead,u,top+1.331,-.847,1.921,1.967,1.252);
        window(u,top+1.326,-.193,1.605,1.526,41*n+5+d);
        put(slate,u,top+2.35,-.866,2.11,.139,1.772);
      }
    }
    if(south||n===22)rail(0,top,.128,w,.877,true);
    if(n<27&&!brick) {
      for(const h of [base+10.312,base+18.392]){
        put(cream,0,h-.092,.441,w,.177,.86);
        rail(0,h,.737,w,.797,true);
      }
    }
    for(let j=-1;j<=1;j++){
      const u=pitch*j,seed=41*n+9*j;
      if(!door || j!==side)window(u,floor+1.883,.187,1.432,2.609,seed,false,!brick);
      if(brick)continue;
      if(n>=27){
        window(u,piano-.261,.183,1.533,2.53,seed+1,false,true);
        // Shallow curved pediment narrower than the string course above it.
        curve(pediment,stone,u,base+8.494,.385,1.411,.965);
        put(cream,u,base+9.092,.243,2.277,.103,.338);
        for(const d of sides)put(shadow,u+d*.954,base+8.943,.241,.114,.256,.19);
      }
      else window(u,piano,.183,1.513,3.082,seed+1,true);
      window(u,upper,.183,1.383,2.387,seed+2,!brick);
      window(u,base+15.296,.185,1.328,1.841,seed+3,false,n<27);
      if(n<27) {
        for(let k=-2;k<=2;k++)put(cream,u+k*.096,base+17.016,.388,.089,.321,.139,0,-k*.284);
      }
      if(south)window(u,(base+18+top)/2-.207,.182,1.155,1.318,seed+4,false,true);
      else window(u,(base+18+top)/2,.182,1.225,1.582,seed+4);
      put(lead,u,top+1.331,-.847,1.49,1.967,1.252);
      window(u,top+1.326,-.193,1.074,1.526,seed+5);
      put(slate,u,top+2.35,-.866,1.821,.139,1.772);
      if(south && (n===36||n===37)) {
        put('#883a38',u,floor+2.995,.501,1.815,.967,.113,.82);
        put('#782525',u,floor+2.648,.859,1.835,.214,.044);
      }
    }
    for(const d of sides) {
      const u=d*(w/2-.232);
      if(n<27)put(cream,u,base+9.476,.221,.344,7.966,.218);
      if(n<27&&!brick) {
        curve(cylinder,stone,u,base+9.397,.411,1,7.333,1);
        put(cream,u,base+5.896,.403,.531,.708,.523);
        put(shadow,u,base+13.081,.449,.44,.164,.419);
        put(cream,u,base+13.277,.451,.561,.224,.504);
        if(!low)for(const k of sides)curve(capital,stone,u+k*.133,base+13.176,.701,.133,.161,.097);
      }
    }
    // Porticoes project past a shallower continuous balcony. The hotel
    // keeps one hedge across all four houses.
    const deep=south?2.24:2.524;
    put(cream,0,balcony-.137,.622,w,.233,1.184);
    if(door) {
      put(cream,entry,balcony-.195,deep*.5,pitch,.383,deep);
      for(const d of sides){
        const u=entry+d*1.006, v=deep-.34;
        curve(cylinder,cream,u,(floor+balcony)/2-.166,v,1.11,balcony-.329-floor,1.11);
        put(stone,u,floor+.229,v,.548,.468,.571);
        put(cream,u,balcony-.541,v,.635,.34,.684);
        put(shadow,u,balcony-.769,v,.491,.126,.5);
        if(!low)for(const k of sides){
          curve(volute,stone,u+k*.157,balcony-.682,v+.348);
          curve(capital,cream,u+k*.157,balcony-.682,v+.352,.057,.057,.041);
        }
        put(iron,entry+d*pitch/2,balcony+.926,(deep+1.208)/2,.059,.062,deep-1.2);
        if(!low)for(let k=1;k<8;k++)put(iron,entry+d*pitch/2,balcony+.461,1.18+k*(deep-1.2)/8,.036,.934,.04);
      }
      put('#312d26',entry,floor+1.632,.198,1.831,3.266,.215);
      const tint=hotel?'#252624':['#22322c','#29282a','#373f47','#283033'][n%4];
      for(const d of sides) {
        put(tint,entry+d*.411,floor+1.47,.304,.795,2.906,.081);
        for(const dy of [.652,1.943]) put('#191f22',entry+d*.411,floor+dy,.353,.594,.914,.081);
        put(bronze,entry+d*.106,floor+1.432,.433,.059,.345,.063);
      }
      pane('#344250',entry,floor+3.048,.371,1.553,.378);
      curve(fan,'#324451',entry,floor+3.226,.329,.826,.728,1,glass);
      curve(surround,cream,entry,floor+3.226,.354,.833,.731);
      const run=south?1.265:1.46,deck=limit-run;
      put(shadow,entry,floor-.876,deck/2,pitch,1.75,deck);
      for(let k=0;k<5;k++){
        const y=floor-(floor-g)*(k+.46)/5,v=deck+run*(k+.5)/5;
        put(hotel?'#423d35':stone,entry,y-.683,v,pitch,1.366,run/5+.007);
        put(hotel?'#252724':shadow,entry,y-.03,v+run/10,pitch,.059,.033);
      }
      if(hotel){
        if(n===32) {
          put('#1c2223',entry-pitch*.5,balcony-.297,deep+.051,2*pitch,.494,.096);
          fabric(5,1,(t,j)=>[entry-pitch*.5+(t-.5)*(pitch*2-.023),balcony-.527+j*.472,deep+.106]);
        }
      } else if(n===28||n===29||n===30){
        put(bronze,entry-.85*side,floor+1.892,.368,.441,.62,.039);
      }
    }
    const rest=door?2*pitch:w,offset=door?-entry/2:0;
    rail(offset,balcony,1.157,rest,.923,south||(n<27&&!brick));
    if(door)rail(entry,balcony,deep-.095,pitch,.923,south||(n<27&&!brick));
    if(hotel){
      put('#394b2a',0,balcony+.535,.716,w,.76,.513);
      if(door)put('#394b2a',entry,balcony+.535,deep-.496,pitch,.76,.539);
      for(let k=0;k<13;k++){
        const u=((k+.5)/13-.5)*w;
        bush(u,balcony+.496,door&&Math.abs(u-entry)<pitch/2?deep-.519:.727,.613,'#404e25');
      }
    }
    put(shadow,offset,g-.781,limit-.122,rest,1.797,.314);
    rail(offset,g+.104,limit-.136,rest,1.164);
    for(let k=0;k<7;k++){
      const u=((k+.5)/7-.5)*(rest-.52)+offset;
      bush(u,g+.296,limit-.963,.647+.187*Math.sin(k+n)**2,['#414d2e','#344226','#4b602e'][(k+n)%3]);
    }
    world.addCollider([[-w/2,0],[w/2,0],[w/2,limit],[-w/2,limit]].map(p=>xy(...p)),g-2,balcony+.71);
    if(n===28)flag(1,entry,balcony+1.032,deep-.098);
    if(n===29)flag(2,entry,balcony+1.032,deep-.098);
    if(n===30)flag(3,entry,balcony+1.032,deep-.098);
    if(n===33)flag(4,entry,balcony+1.032,deep-.098);
  }

  // Visible party walls at Queen’s Gate Terrace and Elvaston Place. Keep
  // the long blind bays, with the southern corners facing across the side
  // streets and a small run of sashes above the entrance-level stonework.
  function endWall(n,x,z,dx,dz,side,base,top,windows){
    const w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx)+(side<0?Math.PI:0);
    const {put,window,rail}=frame(x+dx/2,z+dz/2,yaw);
    put(colours[n%6],0,(top-2)/2,-.09,w,top+2,.38);
    for(const [h,t,d] of [[base+.91,.2,.239],[base+5.13,.351,.438],
      [base+9.628,.151,.233],[base+13.512,.342,.378],[base+17.61,.34,.469],[top-.17,.22,.372]]){
      put(shadow,0,h-.129,d/2-.014,w,t*.7,d);
      put(cream,0,h,d/2+.058,w,t*.73,d);
    }
    for(const u of [-w/2+.329,-w*.192,w*.198,w/2-.329]){
      put(stone,u,base+9.301,.15,.587,8.235,.244);
      put(cream,u,base+13.247,.207,.729,.254,.343);
      for(let k=0;k<10;k++)put('#e8e1d5',u,base+.389+k*.48,.141,.73+k%2*.353,.455,.162);
    }
    put(slate,0,top+1.413,-1.127,w,3.811,.121,-.718);
    for(const offset of windows){
      const u=side*(w/2-offset);
      window(u,base+2.795,.186,1.47,2.406,n+7,false,true);
      window(u,base+7.347,.182,1.445,3.117,n+9,true);
      window(u,base+11.61,.182,1.409,2.421,n+16,true);
      window(u,base+15.278,.182,1.273,1.774,n+18,false,true);
      window(u,(base+18+top)/2,.18,1.217,1.571,n+20);
    }
    put(stone,0,base-.426,.548,w,1.067,.219);
    rail(0,base+.118,.556,w,1.011);
  }
  function finishRow(first) {
    if(!frames.length)return;
    // Vertical runoff ends under the long ledges and fades towards the
    // pavement. Keep the simpler original material at Low.
    const render=new THREE.MeshLambertMaterial();
    if(!low){
      render.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 vPlaster;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n vPlaster=(instanceMatrix*vec4(position,1.)).xyz;');
        shader.fragmentShader='varying vec3 vPlaster;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          if(diffuseColor.b>.31){
            float u=vPlaster.x*.126+vPlaster.z*.992;
            float h=vPlaster.y-(vPlaster.z< -61.?1.18:(vPlaster.z>51.?-.27:.3));
            float rain=.55+.21*sin(3.6*u)+.14*sin(25.4*u-.14*h)+.1*sin(61.*u);
            float footing=1.-smoothstep(.15,1.65,h);
            float drip=1.-smoothstep(.1,1.67,min(abs(h-5.11),abs(h-17.51)));
            diffuseColor.rgb*=1.-(.255*footing+.206*drip+.064)*rain;
          }`);
      };
    }
    const mesh=new THREE.InstancedMesh(BOX,render,frames.length);
    frames.forEach(([hex,m],j)=>{mesh.setColorAt(j,colour.set(hex));mesh.setMatrixAt(j,m);});
    mesh.name='Queen’s Gate · terrace from No. '+first;
    mesh.castShadow=!low;mesh.receiveShadow=true;
    group.add(mesh);
    frames=[];
  }
  for(const run of runs) {
    for(let i=0;i<run.levels.length;i++)house(run,i);
    if(run.first===22)endWall(26,-217.6,-68.1,-30.4,3.5,-1,1.18,21.92,[4.45,7.44,16.07,19.22]);
    if(run.first===27){
      endWall(27,-213,-39.5,-24.5,3.1,1,.3,21.3,[14.22]);
      endWall(35,-204,36.3,-27.2,3.9,-1,.3,21.6,[4.6,7.38,18.3]);
    }
    if(run.first===36)endWall(36,-199.8,59.9,-27.1,3.1,1,-.27,20.62,[3.46,6.339,13.601,16.418]);
    finishRow(run.first);
  }
  const detail=new THREE.Mesh(mergeParts(cast),world.propMat);
  detail.name='Order, capitals and arched surrounds';
  detail.castShadow=!low;detail.receiveShadow=true;
  const mat=sashGlass(new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#ffca88',emissiveIntensity:0}),low);
  const windows=new THREE.Mesh(mergeParts(glass),mat);
  windows.name='Queen’s Gate · west sashes and fanlights';
  group.add(detail,windows);
  if(typeof document!=='undefined'){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(flags,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));
    geo.computeVertexNormals();
    const banners=new THREE.Mesh(geo,fabrics());
    banners.name='Embassy flags and hotel lettering';
    group.add(banners);
  }
  world.nightHooks.push(n=>{mat.emissiveIntensity=n*.438;});
  world.addShrubs(shrubs);
  return group;
}

// Garden elevations along the north side of Prince's Gardens, from the
// sports centre to the staircase at the east end of Weeks Hall.
import * as THREE from 'three';
import {BOX, CYL, BuildingBuilder, makeBuildingMaterial, mergeParts, part, rgb} from './geom.js';

const panel = new THREE.PlaneGeometry();
const cream='#e1daca', chalk='#f2eddf', steel='#8f9696', charcoal='#2c3336';
const door=27.325, deck=5.09;

// u increases along the façade, v towards the garden. All elevations refer
// to the same datum as the terrain so raised landings survive the camber.
function wall(batch,x,z,x2,z2) {
  const width=Math.hypot(x2-x,z2-z), a=Math.atan2(z-z2,x2-x);
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,y,v)=>({x:x+c*u+s*v,y,z:z-s*u+c*v});
  const point=(u,v)=>{const p=at(u,0,v);return [p.x,p.z];};
  const box=(tint,u,y,v,sx,sy,sz,turn=0)=>{
    batch.solid.push(part(sz ? BOX : panel,tint,{...at(u,y,v),ry:a+turn,sx,sy,sz:sz||1}));
  };
  function obstruction(u,v,w,d,base,top) {
    batch.world.addCollider([point(u-w/2,v-d/2),point(u+w/2,v-d/2),
      point(u+w/2,v+d/2),point(u-w/2,v+d/2)],base,top);
  }
  function ground(u,v) {return batch.world.heightAt(...point(u,v));}
  function glass(u,y,v,w,h,count=1,tint='#415362',arch=0) {
    const bb=batch.windows, col=rgb(tint), bay=w/count, seed=Math.floor(u+3*y);
    const height=h+arch;
    bb.useSpec({bay,ww:1,y0:0,y1:1,c2:tint,fc:'#36393a'});
    const vertex=(i,d)=>{
      const p=at(u+w*(i-.5),y+d-h/2,v);
      bb.v(p.x,p.y,p.z,s,0,c,col,(seed+i*count)*bay,height*1.02+d*.96,height,7,height*3);
    };
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])vertex(i,j*h);
    if(arch) {
      // Extend the pane into the curved opening so reflections are
      // continuous above the horizontal sash, including segmental heads.
      const n=batch.low?5:9;
      for(let j=0;j<n;j++) {
        vertex(.5,h);
        for(const t of [Math.PI*j/n,Math.PI*(j+1)/n])vertex(.5+.5*Math.cos(t),h+arch*Math.sin(t));
      }
    }
  }
  return {width,a,at,point,box,obstruction,ground,glass};
}

function ethos(batch,f) {
  const {width,at,box,glass,obstruction}=f;
  const {low}=batch;
  const mid=width/2;
  // The mapped lower front projects past the upper white rendered wall.
  // The louvres have dark returns to make the glazing read as deep slots.
  box('#dad8cf',mid,6.25,.005,width,6.38,.076);
  box('#d7d6cf',30.44,16.94,-1.81,44.74,15.6,2.04);
  box('#858783',30.45,24.78,-1.83,44.84,.16,2.33);
  for(const y of [9.35,13.24,17.1,20.96,24.44]) {
    box('#f0eee3',30.44,y,-.727,44.81,.245,.215);
    box('#939189',30.44,y-.14,-.77,44.81,.047,.107);
  }
  for(let i=0;i<11;i++) {
    const u=10.46+i*4.02;
    const w=i===0||i===10?1.71:1.28;
    box(charcoal,u,16.94,-.748,w+.141,14.76);
    glass(u,16.94,-.685,w,14.58,1,'#263d49');
    for(const side of [-1,1]) {
      box('#b9b9b1',u+side*(w/2+.136),16.94,-.607,.272,14.84,.344);
      box('#51595b',u+side*(w/2-.027),16.94,-.553,.06,14.72,.2);
    }
    for(const y of [13.24,17.1,20.96])box('#3a4347',u,y,-.541,w,.26,.16);
    const n=low?14:31;
    for(let j=0;j<n;j++)
      box('#4c5456',u,9.89+j*14.1/(n-1),-.395,w,low?.1:.065,!low&&j%5===0?.188:0);
  }
  for(const side of [-1,1])for(let i=0;i<7;i++){
    const u=door+side*(4.85+i*3.284);
    box('#343638',u,6.86,.061,1.64,4.61);
    glass(u,6.86,.078,1.43,4.55,1,'#293945');
    for(const sign of [-1,1])box('#dad9d2',u+sign*.895,6.91,.159,.183,4.95,.241);
    for(const y of [7.23,8.22])box('#2e3033',u,y,.135,1.49,.065,.13);
    if(!low)for(let j=0;j<7;j++)box('#596063',u,8.27+.126*j,.202,1.47,.061);
  }
  // Dark reveal, four glazed panels and the paired 2.78 m centred doors.
  box('#282d30',door,6.72,.08,6.48,3.62,.113);
  glass(door,6.72,.161,6.28,3.23,4,'#2c4350');
  for(const u of [-3.14,-1.425,0,1.425,3.14])
    box('#495052',door+u,6.697,.222,.07,3.2,.089);
  for(const y of [deck+.08,7.56,8.27])box(charcoal,door,y,.235,6.36,.132,.145);
  for(const sign of [-1,1]){
    box(steel,door+sign*.154,deck+1.15,.374,.043,.778,.043);
    for(const y of [.812,1.49])box(steel,door+sign*.154,deck+y,.306,.04,.04,.152);
  }
  // Matte visibility strips on the glazed leaves, brushed metal kick
  // plates along the floor and a card reader beside the entrance.
  for(const side of [-1,1]) {
    const leaf=door+side*.713;
    box('#81888b',leaf,deck+.124,.203,1.342,.161);
    for(const y of [.87,1.485]){
      for(let i=0;i<10;i++)box('#d7dfdc',leaf+(i-4.5)*.129,deck+y,.176,.074,.037);
    }
  }
  box('#aeb2b0',door+1.616,deck+1.184,.222,.228,.355,.092);
  box('#27313c',door+1.616,deck+1.195,.282,.17,.245,.041);
  box('#69afaa',door+1.616,deck+1.272,.305,.104,.027);
  box('#092945',door,8.001,.293,4.73,.66,.125);
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=128;
  const g=canvas.getContext('2d');
  g.fillStyle='#092945';g.fillRect(0,0,1024,128);
  g.fillStyle='#ffffff';g.font='600 78px Arial';g.textAlign='center';
  g.fillText('Ethos Sports Centre',512,91,950);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(4.619,.585),
    new THREE.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.16}));
  sign.name='Ethos Sports Centre';
  sign.position.copy(at(door,8.001,.361));sign.rotation.y=f.a;
  sign.receiveShadow=true;
  batch.group.add(sign);
  batch.world.nightHooks.push(t=>{sign.material.emissiveIntensity=.16+.639*t;});

  // Slatted timber soffit in an aluminium tray. The entrance and the
  // glass balustrade sit under its projecting lip.
  box('#373c40',mid,8.631,1.363,width-.2,.341,3.118);
  box('#222e34',mid,8.736,2.946,width-.14,.26,.1);
  box('#939591',mid,8.899,2.953,width-.11,.042,.108);
  const slats=low?12:23;
  for(let j=0;j<slats;j++)box(['#9b6947','#b17c4e','#96613b'][j%3],mid,8.426,
    .236+j*2.61/(slats-1),width-.47,.106,2.15/slats);
  for(let j=0;j<=16;j++)box('#323638',.184+j*(width-.368)/16,8.425,1.532,.094,.149,2.876);
  obstruction(door,.108,6.4,.232,4,8.36);
  ramps(batch,f);
}

function ramps(batch,f) {
  const {at,ground,obstruction}=f;
  const floor=(u,y,v,w,d)=>batch.world.addPlatform({...at(u,y,v),a:-f.a,hu:w/2,hv:d/2});
  // Sloping pieces use a shear in the local façade frame. This keeps
  // the ends plumb and the retaining wall and both rails flush.
  function strip(arr,col,left,right,start,end,v,h,d,offset) {
    const length=right-left, mid=(right+left)/2;
    const p=part(BOX,col,{sx:length,sy:h,sz:d});
    const m=new THREE.Matrix4().makeShear((end-start)/length,0,0,0,0,0);
    const centre=at(mid,(start+end)/2+offset,v);
    p.applyMatrix4(m).rotateY(f.a).translate(centre.x,centre.y,centre.z);
    arr.push(p);
  }
  function span(left,right,start,end,landing) {
    const length=right-left,mid=(left+right)/2;
    const level=t=>start+(end-start)*t;
    const band=(col,v,h,d,offset,arr=batch.solid)=>strip(arr,col,left,right,start,end,v,h,d,offset);
    band('#b4b1aa',1.37,1.52,2.26,-.798);
    band('#deddd4',1.385,.058,2.285,-.029);
    band('#d8d6cc',2.538,1.543,.113,-.788);
    band('#737b7b',2.523,.122,.167,.047);
    band('#8bb2bc',2.505,.914,.026,.54,batch.rails);
    band('#47555a',2.505,.026,.07,1.012);
    band('#d7d7cf',2.505,.032,.074,1.038);
    band('#99aaa8',2.423,.043,.046,.903);
    if(!landing)band('#b2b5b5',1.212,.045,.052,.903);
    obstruction(mid,2.52,length,.107,Math.min(start,end)-.62,Math.max(start,end)+1.01);
    if(!landing)obstruction(mid,1.204,length,.047,Math.min(start,end)-.3,Math.max(start,end)+.93);
    const n=landing?3:12;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,u=left+length*t,y=level(t);
      f.box('#a7b5b4',u,y+.54,2.504,.014,.921,.032);
      if(!landing)f.box(steel,u,y+.452,1.206,.037,.887,.036);
      if(!batch.low)f.box('#90918d',u,y-.537,2.598,.013,1.041);
      if(i%2===0){
        f.box('#495359',u,y+.164,2.547,.342,.11,.042);
        batch.light.push(part(BOX,'#d6f4ff',{...at(u,y+.164,2.573),ry:f.a,sx:.285,sy:.051,sz:.017}));
      }
    }
    const count=landing?1:18;
    for(let i=0;i<count;i++)floor(left+length*(i+.5)/count,level((i+.5)/count),1.385,length/count+.003,2.258);
  }
  span(door-20,door-2,ground(door-20,1.81)+.104,deck,false);
  span(door-2,door+2,deck,deck,true);
  span(door+2,door+20,deck,ground(door+20,1.81)+.104,false);
}

// The middle eight storeys sit forward of the recessed ground floor
// and roof pavilion. Four glazed rooms per row, rather than curtain wall.
function weeks(batch, f) {
  const {box,glass,width,at,obstruction}=f;
  const w=(width-.21)/4, mid=width/2;
  const base=7.31, floor=2.914, head=base+8*floor, roof=33.26;
  const red='#893d33', concrete='#c3c0b4', reveal='#7d7a76';
  glass(mid,5.624,.069,width-.19,3.3,8,'#243c4e');
  box('#2e3335',mid,4.183,.094,width,.527,.194);
  for(let j=0;j<=8;j++)box(red,.105+j*w/2,5.769,.113,.084,2.978,.144);
  for(const side of [-1,1]){
    box('#b3b4af',mid+side*1.83,5.684,.28,.315,3.24,.733);
    box('#b7b8ac',mid+side*5.443,5.684,.28,.371,3.24,.733);
    box('#50545b',mid+side*.801,5.71,.251,.063,2.7,.155);
    box(steel,mid+side*.128,5.404,.298,.049,.805,.068);
    for(const u of [1.83,5.443])obstruction(mid+side*u,.305,.36,.691,3.86,base);
  }
  box('#494545',mid,6.872,.218,3.426,.627,.286);
  box('#a49e8f',mid,7.052,.749,4.751,.211,1.732);
  // A low concrete seat and raised pocket in front of the end room.
  for(const k of [-1,1]){
    const u=mid+k*5.301,y=f.ground(u,1.31);
    box('#83796d',u,y+.115,1.31,2.428,.495,.528);
    box('#c0b9a9',u,y+.381,1.31,2.796,.176,.696);
    obstruction(u,1.31,2.781,.685,y-.15,y+.47);
  }
  for(let i=0;i<8;i++) {
    const y=base+i*floor;
    for(let j=0;j<4;j++) {
      const u=.105+(j+.5)*w;
      glass(u,y+floor*.503,.14,w-.127,floor-.193,2,['#394959','#2c414d','#334145'][(j+i*3)%3]);
      box(red,u,y+floor/2,.213,.067,floor-.238,.133);
      for(const s of [-1,1])box(red,u+s*(w/2-.15),y+floor/2,.24,.08,floor-.225,.122);
      for(const h of [.805,2.41])box(red,u,y+h,.226,w-.215,.073,.135);
      box('#733e34',u,y+.181,.274,w-.22,.113,.19);
      if(!batch.low && (7*i+5*j)%6<3) {
        const l=.24+((i+7*j)%3)*.29;
        box('#a79d8f',u+(i%2?.84:-.84),y+2.389-l*.5,.169,w*.426,l);
      }
    }
  }
  // Horizontal slab edges run behind the deep vertical party walls.
  for(let i=0;i<=8;i++) {
    const y=base+i*floor;
    box(concrete,mid,y,.405,width,.228,.958);
    box(reveal,mid,y-.124,.8,width,.032,.158);
  }
  for(let j=0;j<=4;j++) {
    const u=.105+j*w;
    box(concrete,u,(head+base)/2,.497,.211,head-base+.215,1.071);
    box('#e0d8c9',u,(head+base)/2,1.034,.182,head-base+.195);
  }
  glass(mid,(head+roof)/2,.055,width-.48,roof-head-.241,9,'#43525a');
  box('#d3d0c5',mid,roof-.04,.124,width+.16,.199,.571);
  // The west edge and the inset strip next to No. 15 are separate
  // planes. A continuous stair light runs up between two projecting fins.
  const returnWall=(u1,v1,u2,v2)=>wall(batch,...f.point(u1,v1),...f.point(u2,v2));
  const flank=returnWall(-.009,-5.56,0,0), link=returnWall(-5.77,-5.57,-.01,-5.56);
  for(const side of [flank,link]) {
    const span=side.width, centre=span/2;
    side.box('#a29f97',centre,18.63,.036,span,29.81,.091);
    for(let j=0;j<10;j++) {
      const y=j===0?4.167:base+(j-1)*floor;
      const h=j===0?base-4.167:j===9?roof-head:floor;
      side.glass(centre,y+.5*h,.107,span-.838,h-.142,3,'#1a2c39');
      for(const k of [-1,1])side.box('#3b4245',centre+k*(span-.838)/6,y+.5*h,.175,.062,h);
      side.box('#beb8ab',centre,y,.207,span,.274,.306);
      side.box('#716d68',centre,y-.142,.283,span,.058,.127);
      side.box('#a2a9ab',centre,y+1.118,.333,span-.517,.046,.063);
      side.box('#6c7173',centre,y+.273,.332,span-.517,.035,.05);
      if(!batch.low)for(let k=1;k<17;k++) {
        side.box('#858889',.36+(span-.72)*k/17,y+.685,.334,.027,.846);
      }
    }
    side.box('#b3afa7',centre,roof,.212,span,.164,.482);
    for(const k of [-1,1]) {
      const u=centre+k*(span/2-.201);
      side.box(concrete,u,18.897,.321,.42,30.419,.713);
      side.box('#d9d3c5',u,34.117,.32,.489,.144,.749);
      if(!batch.low)for(let i=0;i<9;i++)side.box('#9f998e',u,base+i*floor,.681,.412,.026);
    }
  }
  // Silver rails wrap the set-back top floor. The small wall fittings
  // illuminate the glazed lobby below the front slab after dusk.
  for(const k of [-1,1]){
    const u=mid+2.344*k;
    box('#393c3b',u,6.448,.166,.283,.633,.274);
    batch.light.push(part(BOX,'#ffeed4',{...at(u,6.453,.319),ry:f.a,sx:.205,sy:.441,sz:.06}));
  }
  box(steel,mid,head+1.09,.794,width,.053,.055);
  for(let i=0;i<=24;i++)box(steel,width*i/24,head+.588,.789,.043,1.014);
  const height=roof-4.03;
  // The OSM polygon already includes an angular outline of the stair.
  // A slightly larger drum wraps the chord edges on the eastern elevation.
  const stair=at(14.469,4.03+height/2,-5.307);
  batch.solid.push(part(CYL(2.527,2.527,height,batch.low?16:36),concrete,stair));
  for(let i=0;i<9;i++){
    const angle=-.42+i*.454;
    box('#938d83',14.469+2.531*Math.sin(angle),4.03+height/2,-5.307+2.531*Math.cos(angle),
      .0234,height,.021,angle);
  }
  batch.solid.push(part(CYL(2.583,2.583,.156,batch.low?16:36),'#d0c8bd',{...stair,y:roof+.032}));
  for(let j=0;j<10;j++) {
    batch.solid.push(part(CYL(2.541,2.541,.044,batch.low?16:36,true),'#8b8984',
      {...stair,y:j===9?roof:base+j*floor}));
  }
}

function terraces(batch) {
  // The surveyed walls divide the eight houses into runs of 2, 4 and 2.
  const segments=batch.low?5:9;
  const moulding=new THREE.RingGeometry(.866,1,segments,1,0,Math.PI);
  const column=CYL(.156,.177,3.57,batch.low?6:10);
  const scroll=CYL(.126,.126,.264,10);
  const finial=new THREE.ConeGeometry(.047,.136,4);
  const runs=[[266.6,-184,284.3,-186.1,2],[284.3,-186.1,317.8,-190.4,4],[317.8,-190.4,331.5,-192.4,2]];
  for(const [x,z,x2,z2,n] of runs) {
    const f=wall(batch,x,z,x2,z2), {width,at,box,glass}=f;
    const span=width/n, mid=width/2, frame='#f3eddb';
    // Upper floors sit back from the projecting porches. Return each
    // upper wall into the irregular rear volume produced by the survey.
    const v=n===2 && x<270?.56:.17;
    box(cream,mid,6.726,v-.442,width,6.768,.881);
    box('#e3ddcf',mid,16.877,v-1.558,width,16.734,3.099);
    for(const [y,dy,p,d] of [[4.476,.204,.024,.14],[9.13,.534,.225,.621],[9.479,.121,.292,.76],
      [14.31,.157,.104,.341],[18.381,.162,.086,.322],[21.995,.082,.058,.223],
      [24.247,.156,.146,.471],[24.742,.275,.191,.623],[25.185,.144,.166,.434]]) {
      box(chalk,mid,y,v+p,width+.056,dy,d);
    }
    for(let i=0;i<n;i++) {
      const u=(i+.5)*span, du=span/3, tint=i%2?'#455663':'#3d505b';
      const sill=4.652;
      // Recessed entrance under a projecting Doric porch.
      const p=u-du;
      box('#4a453f',p,6.594,v+.031,1.874,3.919);
      box('#2a3136',p,6.112,v+.042,1.721,2.938);
      glass(p,8.04,v+.063,1.631,.698,2);
      for(const side of [-1,1]){
        box('#4d4944',p+side*.395,6.097,v+.063,.756,2.757);
        for(const h of [5.26,6.604])box('#343434',p+side*.395,h,v+.075,.621,h===5.26?.751:1.523);
        box('#b29e65',p+side*.094,5.867,v+.123,.064,.29,.13);
      }
      for(let j=0;j<3;j++) {
        const top=sill-(2-j)*.157, d=2.08-j*.328;
        box('#aca596',p,top-.689,v+d,2.361,1.38,.364);
        box('#d1cabc',p,top-.034,v+d,2.394,.071,.384);
        batch.world.addPlatform({...at(p,top,v+d),a:-f.a,hu:1.194,hv:.171});
      }
      box('#b8b1a2',p,sill-.648,v+.649,2.35,1.296,1.299);
      batch.world.addPlatform({...at(p,sill,v+.643),a:-f.a,hu:1.174,hv:.661});
      for(const side of [-1,1]) {
        const q=p+side*1.053;
        batch.solid.push(part(column,cream,at(q,6.797,v+1.283)));
        for(const h of [4.831,8.572])box(chalk,q,h,v+1.283,.438,.418,.422);
        f.obstruction(q,v+1.283,.431,.412,3.82,8.819);
      }
      box(cream,p,8.952,v+.782,2.782,.636,1.788);
      box(chalk,p,9.351,v+.845,2.953,.163,1.901);
      f.obstruction(p,v/2,2.056,v+.144,3.612,8.746);
      // The last pair by Weeks has fluted giant-order pilasters.
      if(x>310){
        for(const k of [-1,1]) {
          const pos=u+k*(span/2-.274);
          box(cream,pos,13.961,v+.286,.511,8.523,.593);
          for(const high of [9.646,18.179])box(chalk,pos,high,v+.302,.708,.331,.673);
          if(!batch.low)for(let n=-2;n<=2;n++)box('#c9c1af',pos+.081*n,13.835,v+.588,.034,7.748);
          for(const d of [-1,1])batch.solid.push(part(scroll,cream,{
            ...at(pos+d*.224,17.937,v+.538),ry:f.a,rx:Math.PI/2}));
        }
        for(let i=0;i<9;i++)box(chalk,u+span*((i+.5)/9-.5),18.154,v+.204,.29,.378,.369);
      }
      // The basement lightwell railings stop either side of the door.
      const railWidth=2*du-.166, rail=u+.5*du, depth=v+1.543;
      const floor=Math.max(f.ground(rail,depth)+.049,3.94);
      box('#766e62',rail,floor-.262,depth-.126,railWidth,.782,.367);
      box('#b9b1a3',rail,floor+.119,depth-.114,railWidth+.018,.144,.383);
      for(const y of [.299,1.187])box('#313539',rail,floor+y,depth,railWidth,.068,.079);
      const rods=Math.floor(railWidth/(batch.low?.243:.164));
      for(let k=0;k<=rods;k++) {
        const r=rail+railWidth*(k/rods-.5);
        box('#222628',r,floor+.751,depth,.031,1.148,k%7===0?.067:0);
        if(!batch.low)batch.solid.push(part(finial,'#272c2f',at(r,floor+1.359,depth)));
      }
      f.obstruction(rail,depth-.139,railWidth,.381,floor-.567,floor+1.375);
      // Distinct tall round-headed, segmental and square-headed sashes.
      for(let j=-1;j<=1;j++) {
        const a=u+du*j;
        for(const [row,bot,top,r] of [[0,5.198,8.496,0],[1,9.689,13.21,.732],
          [2,14.766,17.316,.71],[3,18.831,21.148,.229],[4,22.426,24.015,0]]) {
          if(row===0&&j===-1)continue;
          const ww=1.435;
          glass(a,(top+bot)/2,v+.057,ww,top-bot,1,row?tint:'#182b32',r);
          if(row===0) {
            for(const d of [-1,1])box('#525453',a+.37*d,(top+bot)/2,v+.077,.026,top-bot);
            for(let k=1;k<8;k++)box('#525453',a,bot+k*(top-bot)/8,v+.079,ww,.032);
          }
          for(const side of [-1,1])box(frame,a+side*.765,(top+bot)/2,v+.121,.104,top-bot);
          box(chalk,a,bot-.087,v+.106,1.769,.178,.256);
          box(frame,a,(top+bot)/2,v+.066,.054,top-bot);
          box(frame,a,bot+(top-bot)*.504,v+.071,ww,.058);
          if(r) {
            box(frame,a,top+.5*r,v+.071,.045,r);
            batch.solid.push(part(moulding,chalk,{...at(a,top,v+.087),ry:f.a,sx:.826,sy:r+.119}));
            box(frame,a,top,v+.108,ww,.068);
          }
          if(!j&&(row===2||row===3)) {
            const h=top+r+.214;
            box(chalk,a,h,v+.151,2.141,.174,.343);
            for(const side of [-1,1]){
              const pediment=part(BOX,cream,{sx:1.117,sy:.131,sz:.281,rz:-side*.291});
              const pos=at(a+side*.521,h+.182,v+.175);
              batch.solid.push(pediment.rotateY(f.a).translate(pos.x,pos.y,pos.z));
            }
          }
          if(!batch.low)for(const d of [-.705,0,.705])box('#d0c9b8',a+d,24.457,v+.284,.214,.204);
        }
        // Stone balustrade, with a projecting return over each portico.
        const d=v+(j===-1?1.58:.512);
        box(chalk,a,10.373,d,du,.142,.223);
        box(cream,a-du/2+.082,9.94,d,.196,.871,.201);
        const count=batch.low?5:8;
        for(let k=1;k<count;k++)box(cream,a-du/2+du*k/count,9.933,d,.113,.809,j===-1?.15:0);
      }
    }
  }
  moulding.dispose();column.dispose();scroll.dispose();finial.dispose();
}

// Fine, irregular render and rain streaks on the pale walls. Using
// model-space coordinates keeps the grain continuous across panel seams.
function northFinish() {
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=> 'princes-north-render-v1';
  mat.onBeforeCompile=shader=>{
    const header='varying vec2 vNorthWall;\n';
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vNorthWall=abs(normal.y)>.5?position.xz:(abs(normal.x)>.7?position.zy:position.xy);
    `);
    shader.fragmentShader=header+`
      float northFleck(vec2 xy) {
        vec3 q=fract(xy.xyx*vec3(.1031,.11369,.13787));
        q+=dot(q,q.yzx+21.7);
        return fract((q.x+q.y)*q.z)-.5;
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float grain=northFleck(floor(vNorthWall*74.))*(1.-smoothstep(.015,.048,length(fwidth(vNorthWall))));
      float run=northFleck(floor(vNorthWall*vec2(15.,.49)));
      float pale=smoothstep(.21,.65,diffuseColor.g);
      diffuseColor.rgb*=1.+pale*(.19*grain+.049*run);
    `);
  };
  return mat;
}

// Keep the shared room and night shader. On this frontage the immediate
// reflection is the gardens, not another row of houses. Approximate the
// nearest surveyed tree crowns in world space so the reflections travel
// smoothly from one pane to the next as the camera walks along the ramp.
function northGlass() {
  const mat=makeBuildingMaterial();
  const compile=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=> 'princes-north-glass-v1';
  mat.onBeforeCompile=shader=>{
    compile(shader);
    const header='varying vec3 vGardenPoint;\n';
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvGardenPoint=position;');
    shader.fragmentShader=header+`
      vec3 gardenPlane(vec3 sky,vec3 ray,vec3 tree,float h) {
        vec2 p=vGardenPoint.xy+(tree.y-vGardenPoint.z)*ray.xy/max(.05,ray.z)-vec2(tree.x,3.88);
        vec2 d=(p-vec2(0.,.72*h))/vec2(tree.z,.378*h);
        float edge=length(d)+.072*sin(p.x*2.3)*cos(p.y*3.06)+.031*sin(p.y*10.43+p.x*6.72);
        float canopy=1.-smoothstep(.79,1.05,edge);
        float trunk=(1.-smoothstep(.19,.39,abs(p.x+.058*p.y)))*step(p.y,.58*h);
        float shade=.73+.18*sin(p.x*5.6+p.y*3.)+.38*smoothstep(.36*h,h,p.y);
        return mix(sky,mix(vec3(.116,.197,.084)*shade,vec3(.133,.116,.099),trunk),max(trunk,canopy));
      }
    `+shader.fragmentShader.replace('vec3 reflected = streetReflection(ray, incidence, near, footprint);',`
      vec3 reflected = streetReflection(ray, incidence, near, footprint);
      if (vGardenPoint.x<331. && R.z>.05) {
        vec3 garden=mix(uSkyHorizon,uSkyTop,sqrt(max(0.,R.y)));
        float line=vGardenPoint.y-4.+R.y*103.;
        garden=mix(vec3(.202,.229,.168),garden,smoothstep(9.,23.,line));
        garden=gardenPlane(garden,R,vec3(229.3,-131.3,5.1),22.7);
        garden=gardenPlane(garden,R,vec3(301.4,-138.5,6.5),30.5);
        garden=gardenPlane(garden,R,vec3(251.8,-152.8,6.7),27.2);
        garden=gardenPlane(garden,R,vec3(284.9,-155.9,6.1),27.6);
        garden=gardenPlane(garden,R,vec3(254.,-158.7,6.1),26.4);
        garden=gardenPlane(garden,R,vec3(222.1,-160.5,3.9),10.3);
        garden=gardenPlane(garden,R,vec3(266.1,-165.4,6.4),14.8);
        float road=vGardenPoint.y-4.+15.*R.y/max(.08,R.z);
        garden=mix(vec3(.197,.186,.164),garden,smoothstep(-.52,.6,road));
        reflected=mix(reflected,garden*(1.-.91*uNight),smoothstep(.05,.23,R.z));
      }
    `);
  };
  return mat;
}

export function buildPrincesNorth(world,data) {
  const group=new THREE.Group();
  group.name='Prince’s Gardens · north front';
  if(!data.facades?.some(f=>f.name==='Ethos Gym'))return group;
  const batch={world,group,low:world.quality==='low',solid:[],windows:new BuildingBuilder(),light:[],rails:[]};
  ethos(batch,wall(batch,214.2,-175.9,266.6,-184));
  terraces(batch);
  weeks(batch,wall(batch,337.4,-192.1,352.1,-194.2));
  function add(name,geometry,material,shadow=false) {
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;
    mesh.castShadow=shadow&&!batch.low;
    mesh.receiveShadow=true;
    group.add(mesh);
  }
  add('Ethos, the stucco terrace and Weeks Hall',mergeParts(batch.solid),batch.low?world.propMat:northFinish(),true);
  add('North side glazing',batch.windows.geometry(),batch.low?world.buildingMat:northGlass());
  add('Ethos ramp glass',mergeParts(batch.rails),new THREE.MeshLambertMaterial({
    vertexColors:true,transparent:true,opacity:.34,depthWrite:false}));
  const lights=new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#aecbf9'});
  add('Ethos strip lights',mergeParts(batch.light),lights);
  world.nightHooks.push(t=>{lights.emissiveIntensity=.07+.91*t;});
  return group;
}

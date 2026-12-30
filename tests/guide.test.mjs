// Exercise the full set of campus landmarks against the actual walking model.
// Only the browser canvas and decorative planting are unnecessary in Node.
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';

const page = new URL('../web/index.html', import.meta.url);
const aliases = JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
registerHooks({resolve(s,c,next) { return next(aliases[s] ? new URL(aliases[s],page).href : s,c); }});
const THREE = await import('three');
const {World} = await import('../web/src/world.js');
const {ringOf} = await import('../web/src/geom.js');
const {Player, DEFAULT_LOOK} = await import('../web/src/player.js');
const {prepareCampus, buildLandmarks} = await import('../web/src/landmarks.js');
const {places, readView, guideLanding, landing, streetViewURL} = await import('../web/src/guide.js');
const {
  CampusWalk,walkRoute,grandRoute,minesRoute,forumRoute,royalRoute,wolfsonRoute,crossRoute,
  flemingRoute,armstrongRoute,flowersRoute,callendarRoute,blackettRoute,engineeringRoute,
  sherfieldRoute,roadRoute,consortRoute,gateRoute,beitRoute,sherfieldEntranceRoute,libraryRoute,
  gardensRoute,eastsideRoute,gaborRoute,restaurantRoute,facultyRoute,juniorRoute,commonRoomRoute,
  huxleyRoute,concourseRoute,computingRoute,
}=await import('../web/src/walk.js');
const {lectureRoute,studyRoute,theatresRoute,roomsRoute,labsRoute,teachingRoute,westRoute,northLevel}=await import('../web/src/northWalks.js');
const data = JSON.parse(readFileSync(new URL('data/world.json',page)));
prepareCampus(data);
const terrain = readFileSync(new URL('data/terrain.bin',page));
const heights = new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const world = Object.assign(Object.create(World.prototype), {
  data, bounds:data.bounds, quality:'high', platforms:[], nightHooks:[],
  decks:data.decks.map(d => ({n:d.n,y:d.y,solid:d.s.map(ringOf),bridge:d.b.map(ringOf)})),
  terrain:{...data.terrain,h:Float32Array.from(heights,x=>x/10)},
  group:new THREE.Group(), propMat:new THREE.MeshLambertMaterial(),
  buildingMat:new THREE.MeshLambertMaterial(), drapeMat:new THREE.MeshLambertMaterial(),
  addShrubs(){}, addHedgePieces(){}, hideTrees(){},
});
const {levelConsortRoad}=await import('../web/src/consortRoad.js');
levelConsortRoad(world.terrain);
const {levelQueensGateRoad}=await import('../web/src/queensGateRoad.js');
levelQueensGateRoad(world.terrain);
const {levelWells}=await import('../web/src/callendar.js');
levelWells(world.terrain);
const {levelBeitCourt}=await import('../web/src/beit.js');
levelBeitCourt(world.terrain);
const {levelPrincesEast}=await import('../web/src/princesEast.js');
levelPrincesEast(world.terrain);
const {levelPrincesStreets}=await import('../web/src/princesStreets.js');
levelPrincesStreets(world.terrain);
world.buildColliders();
world.buildDecks();
const context = new Proxy({measureText:s=>({width:s.length*19})},{ get:(o,k)=>o[k]??(()=>{}) });
globalThis.document = {createElement:()=>({getContext:()=>context})};
const campus = buildLandmarks(world,data);
delete globalThis.document;
campus.updateMatrixWorld(true);
const player = new Player(world, DEFAULT_LOOK);
const stand = {moveX:0, moveY:0, consume:()=>false};
const at = id => guideLanding(world,places.find(p=>p.id===id));

test('every guide location has unique street and aerial links',()=>{
  assert.equal(new Set(places.map(p=>p.id)).size, places.length);
  for (const [index,p] of places.entries()) {
    assert.deepEqual(readView('#'+p.id),{index,aerial:false});
    assert.deepEqual(readView('#flyover/'+p.id),{index,aerial:true});
  }
  assert.deepEqual(readView('#flyover'),{index:0,aerial:true});
  for(const hash of ['','#','#unknown','#flyoverxyz','#flyover/unknown','#mines/']) assert.equal(readView(hash),null);
});

test('all guide landings stay put through a frame of player physics',()=>{
  for (const p of places) {
    const spot = guideLanding(world,p);
    assert.ok(spot,p.name);
    assert.ok(Math.hypot(spot.x-p.x,spot.z-p.z)<.01,p.name+' moved to a fallback');
    player.place(spot.x,spot.z,spot.y);
    player.update(1/60,stand,0);
    assert.ok(player.onGround,p.name);
    assert.ok(player.pos.distanceTo(new THREE.Vector3(spot.x,spot.y,spot.z))<.001,p.name);
    assert.ok(!world.solidAt(spot.x,spot.z,spot.y+1.72),p.name);
  }
});

test('deck, gallery and ground-level teleports resolve to distinct walkable surfaces',()=>{
  const deck=at('dalby-court'), gallery=at('tower-gallery');
  assert.ok(deck.y-world.heightAt(deck.x,deck.z)>3);
  assert.equal(gallery.y,data.landmarks.queensTower.galleryY);
  assert.ok(gallery.y>64 && gallery.y<68);
  assert.ok(landing(world,gallery.x,gallery.z).y<4);
});

test('the path between the lions climbs to the wooden door without a phantom tree',()=>{
  for(let i=0;i<data.trees.length;i+=4) assert.ok(Math.hypot(data.trees[i],data.trees[i+1])>10);
  const start=at('dangoor-plaza');
  player.place(start.x,start.z,start.y);
  const yaw=data.landmarks.queensTower.faceAngle+Math.PI;
  for(let f=0;f<300;f++) player.update(1/60,{...stand,moveY:1},yaw);
  assert.ok(Math.abs(player.pos.y-data.landmarks.queensTower.base)<.001);
  assert.ok(Math.hypot(player.pos.x-.41,player.pos.z-.39)>7);
});

const mines=campus.getObjectByName('Royal School of Mines · Prince Consort Road');
const local=(x,y,z)=>mines.localToWorld(new THREE.Vector3(x,y,z));
const down=new THREE.Vector3(0,-1,0);

test('nine steps and the level landing at Mines reach the open arch and match the visible stones',()=>{
  let previous=mines.position.y;
  for(const v of [7.537,7.181,6.825,5.965,5.087,4.731,4.375,4.019,3.463]){
    const p=local(0,3,v);
    const floor=world.groundAt(p.x,p.z,previous);
    assert.ok(Math.abs(floor-previous-1.5/9)<.001);
    const hit=new THREE.Raycaster(p,down).intersectObject(mines)[0];
    assert.ok(Math.abs(hit.point.y-floor)<.001);
    assert.ok(!world.solidAt(p.x,p.z,floor+1.5));
    previous=floor;
  }
  for(const v of [5.42,5.89,6.21,6.48]){
    const p=local(-.15,2,v);
    assert.ok(Math.abs(world.surfaceAt(p.x,p.z)-mines.position.y-4*1.5/9)<.0001);
  }
  const door=local(0,2.6,1.015);
  assert.ok(!world.solidAt(door.x,door.z,door.y));
  const marker=data.entrances.find(e=>e.n==='Royal School of Mines');
  assert.ok(Math.hypot(marker.x-door.x,marker.z-door.z)<.001);
  const wall=local(1.07,2.6,.915);
  assert.ok(world.solidAt(wall.x,wall.z,wall.y));
});

test('Mines and Bessemer use four different opening widths on a continuous indoor route',()=>{
  const {G,B3}=world.minesLevels;
  for(const [u,v,y,w]of [[0,1.015,G,1.56],[0,-2.563,G,1.5],[0,-11.478,G,1.06],[1.647,-59.052,B3,1.36]]){
    for(const d of [-1,1])for(const margin of [-.014,.014]){
      const {x,z}=local(u+d*(w/2+margin),0,v);
      assert.equal(world.solidAt(x,z,y+1.528),margin>0,'jamb near '+[u,v,d,margin]);
    }
  }
  for(const [v,t]of [[-15,0],[-21.4245,.5],[-27.65,1]]){
    const p=local(0,0,v);
    const y=G+t*(B3-G);
    assert.ok(Math.abs(world.groundAt(p.x,p.z,y)-y)<.001);
    assert.ok(!world.solidAt(p.x,p.z,y+1.76));
  }
});

test('Mines separates the glass link and the half landing, including on the stairs in reverse',()=>{
  const {G,M1}=world.minesLevels;
  for(const v of [-9.71,-10.38,-10.88]){
    const {x,z}=local(0,0,v);
    for(const y of [G,(G+M1)*.5]){
      assert.ok(Math.abs(world.groundAt(x,z,y)-y)<.001);
      assert.ok(world.sheltered({x,z,y:y+1.72}));
      assert.ok(!world.solidAt(x,z,y+1.72));
    }
  }
  const hall=campus.getObjectByName('Royal School of Mines');
  world.updateEntrance({x:0,y:0,z:0},1,true);
  hall.updateMatrixWorld(true);
  for(const [id,n]of [['grand-walk',41],['mines-walk',23]]){
    const w=new CampusWalk(world,id);
    let changes=0,previous=w.seek(w.length).y;
    for(let t=w.length;t>0;t-=.1263){
      const p=w.seek(t);
      if(Math.abs(p.y-previous)>.133)changes++;
      previous=p.y;
      const v=mines.worldToLocal(new THREE.Vector3(p.x,p.y,p.z)).z;
      if(v>1.01||v< -58.06)continue;
      const ray=new THREE.Raycaster(new THREE.Vector3(p.x,p.y+1.764,p.z),down,0,1.842);
      const hit=ray.intersectObject(hall,true)[0];
      assert.ok(hit && Math.abs(hit.distance-1.764)<.046,'floor or headroom at '+[id,t,hit?.distance]);
    }
    assert.equal(changes,n,id);
  }
});

test('both Bessemer cars and the twenty internal steps reach the same meeting room level',()=>{
  const {B3,B4}=world.minesLevels,bank=world.bessemerPassengerLift;
  const pos=(u,v,y)=>local(u,y-mines.position.y,v);
  const hall=campus.getObjectByName('Royal School of Mines');
  const up=new THREE.Vector3(0,1,0);
  for(const u of [-3.484,-.897])for(const instant of [false,true]){
    const p=pos(u,-49.114,B3);
    player.place(p.x,p.z,B3);
    for(const y of [B4,B3]){
      assert.ok(bank.prompt(player.pos).includes(y===B4?'Meeting rooms':'Dalby Court'));
      assert.ok(bank.start(player,instant));
      let k=0;
      while(bank.update(player,1/60)){
        assert.ok(++k<500);
        if(!bank.inside||k%17)continue;
        hall.updateMatrixWorld(true);
        const ray=new THREE.Raycaster(player.pos.clone().addScaledVector(up,.058),up,0,1.67);
        assert.deepEqual(ray.intersectObject(hall,true).map(h=>h.object.name),[]);
      }
      assert.equal(k===0,instant);
      assert.equal(player.pos.y,y);
      assert.equal(world.groundAt(player.pos.x,player.pos.z,y),y);
    }
  }
  const path=[[1.625,-52.112],[4.393,-51.294],[4.393,-45.926],[6.09,-45.927],[6.09,-51.084],
    [3.56,-51.079],[2,-49.27],[-13.423,-49.31]];
  for(const reverse of [false,true]){
    const points=reverse?[...path].reverse():path;
    const y=reverse?B4:B3;
    const start=pos(...points[0],y);
    player.place(start.x,start.z,y);
    let n=0;
    for(const point of points.slice(1)){
      const {x,z}=pos(...point,y);
      for(let k=0;;k++){
        const dx=x-player.pos.x,dz=z-player.pos.z,r=Math.hypot(dx,dz),feet=player.pos.y;
        if(r<.066)break;
        assert.ok(k<370,'blocked near '+point);
        player.update(1/60,{...stand,moveX:dx/r,moveY:-dz/r},0);
        assert.ok(player.onGround);
        if(Math.abs(feet-player.pos.y)>.085)n++;
      }
    }
    assert.equal(n,20);
    assert.equal(player.pos.y,reverse?B3:B4);
  }
});

test('the arched recess curves inwards and its lights respond at night',()=>{
  const depth = x => {
    const origin=local(x,8.5,12);
    const dir=local(x,8.5,0).sub(origin).normalize();
    return new THREE.Raycaster(origin,dir).intersectObject(mines)[0].distance;
  };
  assert.ok(depth(0)>depth(2.9)+1);
  assert.ok(depth(0)>depth(8.6)+3);
  world.nightHooks.forEach(f=>f(1));
  assert.ok(mines.children.some(m=>m.material.emissiveIntensity>.2 && m.material.emissive.r>0));
  assert.ok(mines.children.length<=6);
  for(const mesh of mines.children) assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
});

test('updated race destinations have an open approach at the new facades',()=>{
  const names=['Royal School of Mines','Abdus Salam Library','Imperial College Main Entrance',
    'Imperial College Business School','Dyson School of Design Engineering','Blackett Laboratory'];
  for (const name of names) {
    const {x,z}=data.dash.find(t=>t.n===name);
    const p=landing(world,x,z);
    assert.ok(p && Math.hypot(p.x-x,p.z-z)<.01,name);
  }
});

test('nearby branches return after crossing campus and winter keeps distant limbs',()=>{
  const scene=Object.assign(Object.create(World.prototype),{
    quality:'high', season:'summer',
    limbs:new THREE.InstancedMesh(new THREE.BoxGeometry(),world.propMat,3),
    branchTransforms:new Float32Array(48),
  });
  [0,225,500].forEach((x,i)=>new THREE.Matrix4().makeTranslation(x,4,0).toArray(scene.branchTransforms,i*16));
  const positions=x=>{
    scene.updateTreeDetail({x,z:0});
    return Array.from({length:scene.limbs.count},(_,i)=>scene.limbs.instanceMatrix.array[16*i+12]);
  };
  assert.deepEqual(positions(0),[0]);
  assert.deepEqual(positions(500),[500]);
  assert.deepEqual(positions(0),[0]);
  scene.season='winter';
  assert.deepEqual(positions(20),[0,225]);
});

test('the Dalby Court camera clears the canopy of the deck planters',()=>{
  const {x,z}=at('dalby-court');
  const trees=data.trees;
  for (let i=0;i<trees.length;i+=4) {
    assert.ok(Math.hypot(trees[i]-x,trees[i+1]-z) > trees[i+3]);
  }
});

test('Huxley precast surrounds project beyond the glass with an open centre',()=>{
  const frames=campus.getObjectByName('Huxley · precast window surrounds');
  assert.ok(frames.isInstancedMesh && frames.count>=45);
  const m=new THREE.Matrix4();
  let street=0, court=0;
  for(let i=0;i<frames.count;i++) {
    frames.getMatrixAt(i,m);
    assert.ok(m.elements.every(Number.isFinite));
    if(Math.abs(m.elements[13]-7.288)<.001) {
      if(m.elements[8]<-.94)street++;
      if(m.elements[10]<-.94)court++;
    }
  }
  assert.equal(street,45);
  assert.equal(court,16);
  frames.getMatrixAt(0,m);
  const rayAt=x=>{
    const start=new THREE.Vector3(x,0,.8).applyMatrix4(m);
    const direction=new THREE.Vector3(0,0,-1).transformDirection(m);
    return new THREE.Raycaster(start,direction,0,1).intersectObject(frames);
  };
  assert.equal(rayAt(0).length,0);
  assert.ok(rayAt(.70)[0].distance<.63);
});


test('the guide links to distinct nearby Street View cameras and keeps unsupported stops local',()=>{
  const points=new Set();
  for(const place of places) {
    const href=streetViewURL(place.id);
    if(!href)continue;
    const url=new URL(href), q=url.searchParams;
    assert.equal(url.origin,'https://www.google.com');
    assert.equal(q.get('map_action'),'pano');
    const point=q.get('viewpoint');
    assert.ok(!points.has(point),place.id);
    const [lat,lon]=point.split(',').map(Number);
    const dx=(lon+.1768963353)*69325-place.x;
    const dz=(51.4983543941-lat)*111258-place.z;
    assert.ok(Math.hypot(dx,dz)<25,place.id+' panorama is too far away');
    assert.ok(+q.get('heading')>=0 && +q.get('heading')<360);
    points.add(point);
  }
  assert.ok(points.size>=126);
  for(const p of [...consortRoute,...gateRoute]) if(p[5])assert.ok(streetViewURL(p[5]),p[5]);
  assert.equal(streetViewURL('tower-gallery'),null);
  assert.equal(streetViewURL('unknown'),null);
});

test('walk south along Exhibition Road, turn west and continue to the Chemistry steps',()=>{
  const route=[[187,-56],[193,-17],[196,18.9],[158,24],[127,27],[92,32],
    [63,35],[28,39],[-20,45],[-61.2,50.3],[-58.74,58.12]];
  player.place(181,-111,world.surfaceAt(181,-111));
  const input={...stand,moveY:1};
  for(const [x,z] of route){
    const distance=()=>Math.hypot(player.pos.x-x,player.pos.z-z);
    const limit=Math.ceil(distance()/3.4*60)+30;
    for(let i=0;i<limit && distance()>.09;i++){
      player.update(1/60,input,Math.atan2(player.pos.x-x,player.pos.z-z));
      assert.ok(player.onGround,'left the pavement near '+player.pos.toArray());
    }
    assert.ok(distance()<.1,'blocked on approach to '+[x,z]+' at '+player.pos.toArray());
  }
});

test('the junction, parking and crossings follow terrain and leave the carriageway clear',()=>{
  const road=campus.getObjectByName('Imperial College Road · courts and crossings');
  const pos=road.geometry.getAttribute('position');
  const v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(road.matrixWorld);
    const clearance=v.y-world.heightAt(v.x,v.z);
    assert.ok(clearance>.07 && clearance<.10,'surface height at '+v.toArray());
  }
  for(let i=0;i<data.furniture.length;i+=4){
    const [kind,x,z]=data.furniture.slice(i,i+3);
    if(x<-65||x>174||!['lamp','bin'].includes(data.furnitureKinds[kind]))continue;
    const offset=x*Math.sin(.117)+(z-42.75)*Math.cos(.117);
    assert.ok(Math.abs(offset)>3,'object in the centre of Imperial College Road at '+[x,z]);
  }
});

test('the court and bridge captions take precedence over the City & Guilds footprint',()=>{
  for(const id of ['dalby-court','faculty-ramp','eee']) {
    const {x,y,z}=at(id);
    assert.equal(world.placeAt(x,z,y),'Dalby Court');
  }
  for(const name of ['Chemistry Building','Sir Alexander Fleming Building','Chemistry RCS1','Skempton Building']){
    const {x,z}=data.entrances.find(e=>e.n===name);
    assert.equal(world.placeAt(x,z),name);
  }
});

test('map clicks along the diagonal boardwalk land on the boards, above the service road',()=>{
  const {top,foot}=data.facultyRamp;
  for(let i=1;i<20;i++){
    const [x,z]=top.map((a,j)=>a+(foot[j]-a)*i/20);
    const p=landing(world,x,z);
    assert.ok(p && Math.hypot(p.x-x,p.z-z)<.01,'obstruction at '+[x,z]);
    assert.ok(Math.abs(p.y-world.rampHeight(x,z))<.04);
    assert.equal(world.placeAt(x,z,p.y),'Dalby Court ramp');
    player.place(x,z,p.y);
    player.update(1/60,stand,0);
    assert.ok(player.onGround);
  }
});

test('map markers and clicks use the same coordinates at campus and district scales',async()=>{
  const {BigMap,MapImage}=await import('../web/src/map.js');
  const img=Object.assign(Object.create(MapImage.prototype),{
    s:1.6,x0:-530,z0:-805,w:1720,h:2360,canvas:{},labels:[],plans:[],
  });
  const toggle={}, overlay={querySelector:()=>toggle,classList:{remove(){}}};
  for(const width of [375,1280]){
    const target=at('skempton');
    let pin,click,result;
    const g=new Proxy({arc(x,y){pin=[x,y];}},{get:(o,k)=>o[k]??(()=>{})});
    const canvas={style:{},getContext:()=>g,addEventListener:(type,fn)=>click=fn,
      getBoundingClientRect:()=>({left:10,top:20,width:canvas.width/2,height:canvas.height/2})};
    const map=new BigMap(overlay,canvas,img,(x,z)=>result=[x,z]);
    const previous=[globalThis.innerWidth,globalThis.innerHeight,globalThis.devicePixelRatio];
    try {
      Object.assign(globalThis,{innerWidth:width,innerHeight:740,devicePixelRatio:2});
      map.open({pos:target});
      for(const name of ['Wider map','Campus map']){
        assert.equal(toggle.textContent,name);
        click({clientX:10+pin[0]/2,clientY:20+pin[1]/2});
        assert.ok(Math.hypot(result[0]-target.x,result[1]-target.z)<.001);
        toggle.onclick();
      }
      map.open({pos:target},{x:300,z:10});
      assert.equal(toggle.textContent,'Campus map');
    } finally {
      [globalThis.innerWidth,globalThis.innerHeight,globalThis.devicePixelRatio]=previous;
    }
  }
});

function streetViewWorld(){
  const segments=data.roads.filter(r=>r.n!=null).flatMap(r=>{
    const p=ringOf(r.p);
    return p.slice(1).map((b,i)=>[...p[i],...b,r.n,r.w]);
  });
  return Object.assign(Object.create(world),{roadNames:{get:()=>segments}});
}

test('standing on Imperial College Road opposite Skempton identifies the street',()=>{
  const view=streetViewWorld();
  for(const id of ['skempton','chemistry','mechanical','imperial-college-road']) {
    const {x,z,y}=at(id);
    assert.equal(view.placeAt(x,z,y),'Imperial College Road',id);
  }
});

const walks=[
  ['grand-walk',grandRoute,10],
  ['mines-walk',minesRoute,10],
  ['forum-walk',forumRoute,12],
  ['royal-walk',royalRoute,6],
  ['wolfson-walk',wolfsonRoute,5],
  ['cross-walk',crossRoute,7],
  ['fleming-walk',flemingRoute,8],
  ['armstrong-walk',armstrongRoute,10],
  ['flowers-walk',flowersRoute,6],
  ['callendar-walk',callendarRoute,14],
  ['blackett-walk',blackettRoute,13],
  ['blackett-lecture-walk',lectureRoute,7],
  ['blackett-study-walk',studyRoute,12],
  ['blackett-theatres-walk',theatresRoute,6],
  ['blackett-rooms-walk',roomsRoute,9],
  ['labs-walk',labsRoute,7],
  ['labs-teaching-walk',teachingRoute,10],
  ['labs-west-walk',westRoute,6],
  ['engineering-walk',engineeringRoute,12],
  ['huxley-walk',huxleyRoute,10], ['concourse-walk',concourseRoute,10], ['computing-walk',computingRoute,10],
  ['faculty-walk',facultyRoute,7],
  ['eastside-walk',eastsideRoute,10],
  ['gabor-walk',gaborRoute,7],
  ['restaurant-walk',restaurantRoute,10],
  ['gardens-walk',gardensRoute,16],
  ['library-walk',libraryRoute,10],
  ['entrance-walk',walkRoute,9], ['sherfield-walk',sherfieldRoute,17],
  ['junior-walk',juniorRoute,7], ['common-room-walk',commonRoomRoute,7],
  ['beit-walk',beitRoute,8], ['sherfield-entrance-walk',sherfieldEntranceRoute,6],
  ['road-walk',roadRoute,14], ['consort-walk',consortRoute,16], ['gate-walk',gateRoute,15],
];

test('each walk has a working guide destination, route selector and matching start',()=>{
  const options=readFileSync(page,'utf8').matchAll(/<option value="([a-z-]+-walk)">/g);
  assert.deepEqual(new Set([...options].map(o=>o[1])),new Set(walks.map(w=>w[0])));
  for(const [id,route] of walks) {
    const {x,z}=at(id);
    assert.deepEqual([x,z],route[0].slice(0,2));
  }
});

test('every guided walk actually launches, seeks and resumes from the route menu',async()=>{
  const {CampusGuide}=await import('../web/src/guide.js');
  const elements=new Map();
  function getElementById(id){
    if(!elements.has(id))elements.set(id,{add(){},setAttribute(){},removeAttribute(){},blur(){},firstChild:{}});
    return elements.get(id);
  }
  const env={document:{getElementById},Option:class{},matchMedia:()=>({matches:false}),addEventListener(){}};
  const before=Object.keys(env).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);
  let current;
  try {
    Object.assign(globalThis,env);
    const guide=new CampusGuide(world,{addEventListener(){}},{url:url=>{current=url;}});
    for(const [id] of walks) {
      guide.routes.value=id;
      guide.routes.onchange();
      assert.equal(current,'#'+id);
      assert.equal(guide.walk?.id,id);
      assert.equal(guide.track.hidden,false);
      assert.equal(getElementById('guide-tour').textContent,'Pause walk');
      guide.track.value='14';
      guide.track.oninput();
      assert.equal(guide.walk.distance,14);
      assert.equal(guide.touring,false);
      getElementById('guide-tour').onclick();
      assert.equal(guide.touring,true);
      if(id==='gabor-walk'||id==='restaurant-walk') {
        const references=id==='gabor-walk'?
          [[0,'www.google.com'],[9.5,'www.accessable.co.uk','#7CC049B5'],[11.5,'www.accessable.co.uk','#DA08D512']]:
          [[0,'www.google.com'],[17.5,'www.accessable.co.uk','#3E37B4DF'],[26,'www.imperial.ac.uk'],[42,'www.accessable.co.uk','#44796CE8']];
        for(const [metres,host,section] of references) {
          guide.track.value=String(metres);
          guide.track.oninput();
          const link=getElementById('guide-reference'),url=new URL(link.href);
          assert.equal(link.hidden,false);
          assert.equal(url.hostname,host,id+' at '+metres);
          if(section)assert.ok(url.hash.startsWith(section),url.href);
        }
      }
    }
  } finally {
    for(const [k,v] of before)if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k];
  }
});

test('the three Sherfield approaches lead to the right floor',()=>{
  for(const id of ['sherfield-doors','sherfield-foyer']) {
    const spot=at(id);
    assert.ok(spot.y<1);
    assert.equal(world.placeAt(spot.x,spot.z,spot.y),'Sherfield Building');
    assert.ok(world.sheltered({...spot,y:spot.y+1.72}));
  }
  for(const [id,x,z] of [['walkway-west',-77.834,-36.041],['walkway-east',-4.95,-44.384]]) {
    const approach=at(id);
    assert.equal(approach.y,3.85);
    assert.equal(world.placeAt(approach.x,approach.z,approach.y),'Sherfield Walkway');
    const lobby=landing(world,x,z);
    assert.deepEqual(lobby,{x,z,y:3.85});
    assert.equal(world.placeAt(x,z,lobby.y),'Sherfield Building');
    assert.ok(world.sheltered({x,y:lobby.y+1.72,z}));
  }
});

test('the two library stops land indoors, with the race finish outside the north doors',()=>{
  for(const id of ['library-lobby','library-welcome']) {
    const {x,y,z}=at(id);
    assert.equal(world.placeAt(x,z,y),'Abdus Salam Library');
    assert.ok(world.sheltered({x,y:y+1.72,z}));
  }
  const {x,z}=data.dash.find(t=>t.n==='Abdus Salam Library');
  assert.ok(Math.hypot(x+67.708,z+2.063)<1.65);
  assert.ok(!world.libraryEntranceContains(x,z));
});

for(const [id,route,count] of walks) {

  test(id+' is walkable in both directions',()=>{
    for(const points of [route,[...route].reverse()]) {
      const [sx,sz,,,,start]=points[0];
      player.place(sx,sz,world.surfaceAt(sx,sz,northLevel(world,start)));
      const forward={...stand,moveY:1};
      for(const [x,z] of points.slice(1)){
        const distance=()=>Math.hypot(player.pos.x-x,player.pos.z-z);
        const limit=Math.ceil(distance()/3.4*60)+35;
        for(let i=0;i<limit && distance()>.09;i++){
          player.update(1/60,forward,Math.atan2(player.pos.x-x,player.pos.z-z));
          assert.ok(player.onGround,'lost footing near '+player.pos.toArray());
        }
        assert.ok(distance()<=.09,'blocked towards '+[x,z]+' at '+player.pos.toArray());
      }
    }
  });

  test(id+' and manual handover use the same floor, including after backwards seeks',()=>{
    const walk=new CampusWalk(world,id), seen=new Set();
    let last=walk.seek(0);
    // Allow each segment its slower endpoint pace, including stair turns.
    const frames=walk.route.slice(1).reduce((n,r,i)=>{
      const prev=walk.route[i];
      return n+Math.ceil(30*(r.d-prev.d)/Math.min(prev.speed??1.95,r.speed??1.95));
    },1);
    assert.ok(Number.isFinite(frames) && frames<18000);
    for(let i=0;i<frames && !walk.done;i++) {
      const p=walk.advance(1/30);
      assert.ok(Math.abs(p.y-last.y)<.32,'height jump at '+[p.x,p.y,p.z]);
      assert.ok(p.eye-p.y>1.48 && p.eye-p.y<1.91);
      if(id==='entrance-walk') assert.ok(streetViewURL(p.section));
      assert.ok(p.name && p.note && Number.isFinite(p.yaw));
      assert.ok(Math.abs(p.yaw-last.yaw)<.04,'abrupt camera turn near '+[p.x,p.z]);
      assert.ok(!world.solidAt(p.x,p.z,p.eye),'head obstructed near '+[p.x,p.z]);
      seen.add(p.section);
      last=p;
    }
    assert.ok(walk.done);
    assert.equal(seen.size,count);
    const [x,z]=route.at(-1);
    assert.ok(Math.hypot(last.x-x,last.z-z)<.01);
    // A single test spacing catches narrow jambs and stair transitions
    // even on the long outdoor walks when they pass a building entrance.
    const interval=.05;
    for(let distance=walk.length;distance>=0;distance-=interval) {
      const {x,y,z}=walk.seek(distance);
      player.place(x,z,y);
      player.update(1/60,stand,0);
      assert.ok(player.onGround && player.pos.distanceTo(new THREE.Vector3(x,y,z))<.01,
        'unstable handover at '+[x,y,z]+' to '+player.pos.toArray());
    }
  });

  test(id+' stays clear of walls and furnishings',()=>{
    world.updateEntrance({x:163,y:2.83,z:-79},1,true);
    campus.updateMatrixWorld(true);
    const walk=new CampusWalk(world,id);
    const start=new THREE.Vector3(),delta=new THREE.Vector3();
    const hits=[];
    for(let d=0;d<walk.length;d+=1) {
      const a=walk.seek(d),b=walk.seek(d+1);
      start.set(a.x,a.y+1.16,a.z);
      delta.set(b.x,b.y+1.16,b.z).sub(start);
      const len=delta.length();
      const ray=new THREE.Raycaster(start,delta.normalize(),0,len);
      for(const hit of ray.intersectObject(campus,true)) {
        hits.push([hit.object.name || hit.object.parent.name,hit.point.toArray().map(n=>n.toFixed(2))]);
      }
    }
    assert.deepEqual(hits.slice(0,8),[]);
  });

}

// Same frame as chemistry.js, pointing down Armstrong Road.
function south(u,v){
  return [u*Math.cos(.117)+v*Math.sin(.117),58.5-u*Math.sin(.117)+v*Math.cos(.117)];
}

test('Flowers has a west door and two separate heights either side of its roof break',()=>{
  const name='Flowers Building',door=data.entrances.find(e=>e.n===name);
  const [x,z]=south(-107.97,23.945);
  assert.ok(Math.hypot(x-door.x,z-door.z)<.01 && Math.sin(door.a)<-.98);
  const target=data.dash.find(e=>e.n===name);
  assert.ok(Math.hypot(x-target.x,z-target.z)<4 && target.x<x-3.5);
  assert.equal(world.solidAt(...south(-96,33),4),true);
  assert.equal(world.solidAt(...south(-96,33),9),false);
  assert.equal(world.solidAt(...south(-84,33),9),true);
  assert.equal(world.solidAt(...south(-54,21.05),.53),true);
  const outside=at('flowers'),inside=at('flowers-lobby');
  assert.ok(!world.sheltered({...outside,y:outside.y+1.72}));
  assert.ok(world.sheltered({...inside,y:inside.y+1.72}));
  assert.equal(world.placeAt(inside.x,inside.z,inside.y),name);
});

test('the Flowers landing and the level route underneath have independent floors',()=>{
  const lo=-1.024,hi=2.818,upper=at('flowers-stairs');
  assert.equal(upper.y,hi);
  const [x,z]=south(-92.714,24.763);
  assert.equal(world.groundAt(x,z,lo),lo);
  assert.equal(world.groundAt(x,z,hi),hi);
  const g=campus.getObjectByName('Flowers Building');
  const ray=new THREE.Raycaster();
  for(let i=0;i<22;i++){
    const [u,v]=south(-101.74+(i+.5)*.3,22.644);
    const y=lo+(i+1)*(hi-lo)/22;
    ray.set(new THREE.Vector3(u,y+1.623,v),down);
    const hit=ray.intersectObject(g,true).find(h=>h.object.material.depthWrite);
    assert.ok(hit && Math.abs(hit.point.y-y)<.006,'step '+i);
    assert.ok(Math.abs(world.groundAt(u,v,y-.1)-y)<.001);
  }
  for(const dir of [-1,1]){
    player.place(...south(dir<0?-93.634:-103.1,22.644),dir<0?hi:lo);
    let steps=0;
    for(let j=0;j<171;j++){
      const y=player.pos.y;
      player.update(1/60,{...stand,moveX:dir*Math.cos(.117),moveY:dir*Math.sin(.117)},0);
      assert.ok(player.onGround);
      if(Math.abs(y-player.pos.y)>.081)steps++;
    }
    assert.equal(steps,22);
    assert.equal(player.pos.y,dir<0?lo:hi);
  }
});

test('the museum stair towers project into the lane and the two service ramps keep the road clear',()=>{
  for(const u of [-32.2,50.5]){
    assert.equal(world.solidAt(...south(u,53.55),.094),true);
    assert.equal(world.solidAt(...south(u,51.05),.094),false);
  }
  const steps=Array.from({length:8},(_,i)=>world.surfaceAt(...south(-35.64,39.716-(i+.5)*.275625)));
  for(let i=1;i<steps.length;i++)assert.ok(steps[i]-steps[i-1]>.152);
  let prev=-1.6;
  for(let i=0;i<=20;i++){
    const pt=south(65.66+.2*i,55.923),next=world.surfaceAt(...pt);
    assert.ok(next>prev);
    assert.equal(world.solidAt(...pt,next+1.44),false);
    prev=next;
  }
  assert.ok(Math.abs(prev+.671)<.001);
});

test('Falmouth Gate leaves the road open between the two brick piers',()=>{
  const point=(u,v)=>[-121.4+Math.sin(.118)*u-Math.cos(.118)*v,57.5+Math.cos(.118)*u+Math.sin(.118)*v];
  for(const side of [-1,1]) {
    assert.ok(world.solidAt(...point(3.035*side,0),1.6));
    assert.ok(!world.solidAt(...point(4.2*side,0),1.6));
    for(let v=-3;v<3;v+=.1) assert.ok(!world.solidAt(...point(.9*side,v),1.1));
  }
  assert.ok(!data.barriers.some(b=>b.p[0]===-117 && b.p[1]===96.3 && b.p[2]===-121.4));
});

test('the three stone steps have walkable tops and sheltered sections keep the rain out',()=>{
  const v=new THREE.Vector3(),a=-Math.atan2(4.6,38.6);
  const steps=campus.getObjectByName('Three granite steps');
  for(let i=0;i<3;i++){
    const u=14,t=.16+.415*i; // Sample clear of the raised 2.5 mm nosing.
    v.set(-57.75+Math.cos(a)*u-Math.sin(a)*t,3,-12.15+Math.sin(a)*u+Math.cos(a)*t);
    const surface=new THREE.Raycaster(v,down).intersectObject(steps)[0];
    assert.ok(Math.abs(surface.point.y-world.groundAt(v.x,v.z,-.44))<.001,
      'tread '+i+' visible '+surface.point.y+' vs floor '+world.groundAt(v.x,v.z,-.44)+' and terrain '+world.heightAt(v.x,v.z));
  }
  for(const [x,y,z,covered] of [[161,4,-79,true],[110,6,-85,false],[79,3.6,-54,true],[40,1,-29,true],[-42,1,-17,false]]) {
    assert.equal(world.sheltered({x,y,z}),covered);
  }
});


test('Roderic Hill has four stone steps and a continuous return ramp on the left',()=>{
  const a=Math.atan2(-18.95,-165.55),c=Math.cos(a),s=Math.sin(a);
  const frame=(u,v)=>new THREE.Vector3(43.5+c*u+s*v,4.19,-57.7-s*u+c*v);
  const north=campus.getObjectByName('Chemical Engineering');
  const ray=new THREE.Raycaster();
  function tread(u,v,target) {
    const o=frame(u,v);
    const y=world.groundAt(o.x,o.z,target-.05);
    assert.ok(Math.abs(y-target)<.001);
    assert.ok(Math.abs(world.surfaceAt(o.x,o.z)-target)<.001);
    ray.set(o,down);
    const hit=ray.intersectObject(north,true).find(h=>h.object.material.depthWrite);
    assert.ok(hit && Math.abs(hit.point.y-y)<.004,'mesh and floor at '+[u,v]);
    player.place(o.x,o.z,y);
    player.update(1/60,stand,0);
    assert.ok(player.onGround && Math.hypot(player.pos.x-o.x,player.pos.z-o.z)<.001);
  }
  for(let i=0;i<4;i++)tread(114.55,107.07-(i+.5)*.349,2.925+.162*(i+1));
  for(let i=0;i<10;i++)tread(108.44+i*.419,104.936,3.103+.047*i);
  const path=[[107.762,108.72],[107.762,104.984],[114.549,104.984],[114.549,101.1]].map(p=>frame(...p));
  for(const pts of [path,[...path].reverse()]) {
    const p=pts[0];
    player.place(p.x,p.z,world.surfaceAt(p.x,p.z));
    for(const {x,z}of pts.slice(1)) {
      for(let i=0;Math.hypot(x-player.pos.x,z-player.pos.z)>.071;i++) {
        assert.ok(i<180);
        const y=player.pos.y;
        player.update(1/60,{...stand,moveY:1},Math.atan2(player.pos.x-x,player.pos.z-z));
        assert.ok(player.onGround && Math.abs(player.pos.y-y)<.05);
      }
    }
  }
  const door=frame(114.55,104.27);
  assert.ok(!world.solidAt(door.x,door.z,4.71));
  const jamb=frame(115.636,104.27);
  assert.ok(world.solidAt(jamb.x,jamb.z,4.71));
  for(const obj of [north,campus.getObjectByName('Prince Consort Road · west elevations')])obj.traverse(mesh=>{
    if(mesh.geometry)assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  });
});

test('the Bone link cuts every overlapping mesh and opens only its occupied level',()=>{
  const saved=data.buildings;
  const groups=world.group.children.length;
  data.buildings=saved.filter(b=>b.openings||b.walkwayShell?.some(s=>s.openings));
  try {
    const previous=world.buildingMat.side;
    world.buildingMat.side=THREE.DoubleSide;
    world.buildBuildings();
    const shells=world.group.children.slice(groups);
    const walk=new CampusWalk(world,'engineering-walk');
    const ray=new THREE.Raycaster();
    ray.far=1.718;
    let stairs=0;
    let last=walk.seek(0);
    for(let d=0;d<walk.length;d+=.15) {
      const p=walk.seek(d);
      if(Math.abs(p.y-last.y)>.08)stairs++;
      ray.set(new THREE.Vector3(p.x,p.y+1.754,p.z),down);
      assert.equal(ray.intersectObjects(shells).length,0,'wall at '+d);
      last=p;
    }
    assert.equal(stairs,26);
    const p=at('bone');
    assert.equal(world.placeAt(p.x,p.z,p.y),'Bone Building');
    assert.ok(world.sheltered({x:p.x,y:p.y+1.72,z:p.z}));
    assert.ok(world.solidAt(p.x,p.z,p.y-1.05));
    assert.ok(world.solidAt(p.x,p.z,p.y+4.6));
    world.buildingMat.side=previous;
  } finally {
    world.group.children.splice(groups);
    data.buildings=saved;
  }
});

const blackettPoint=(u,v)=>{
  const w=Math.hypot(61.9,8);
  return [-159.05-(61.9*u+8*v)/w,-140+(8*u-61.9*v)/w];
};

test('Blackett shares its lift landing with the level route from Callendar Road',()=>{
  const lift=world.blackettLift;
  const ramp=[[-28.7,-24.442],[-24,-24.442],[-11,-24.442],[.215,-24.442],[.215,-19.2]];
  for(const points of [ramp,[...ramp].reverse()]){
    const start=blackettPoint(...points[0]);
    player.place(...start,world.groundAt(...start,.336));
    for(const target of points.slice(1)){
      const [tx,tz]=blackettPoint(...target);
      let i=0;
      for(;i<410;i++){
        const {x,z,y}=player.pos;
        if(Math.hypot(x-tx,z-tz)<.074)break;
        player.update(1/60,{...stand,moveY:1},Math.atan2(x-tx,z-tz));
        assert.ok(player.onGround&&Math.abs(player.pos.y-y)<.088);
      }
      assert.ok(i<410,'blocked near '+target);
    }
  }
  for(const [z,outer] of [[-15.85,4.294],[-18.509,-3.466]])for(const instant of [false,true]){
    player.place(...blackettPoint(-1.776,z),at('blackett-lifts').y);
    for(const y of [outer,.336]){
      assert.ok(lift.prompt(player.pos));
      assert.ok(lift.start(player,instant));
      let n=0;
      while(lift.update(player,1/60)&&n++<530)assert.ok(!world.huxleyLift.inside);
      assert.equal(lift.inside,false);
      assert.equal(n===0,instant);
      assert.ok(Math.abs(player.pos.y-y)<.001);
      player.update(1/60,stand,0);
      assert.ok(player.onGround&&Math.abs(player.pos.y-y)<.001);
      assert.equal(world.placeAt(player.pos.x,player.pos.z,player.pos.y),'Blackett · Lifts');
    }
  }
});

test('both entrance aprons meet the paving, with a clear first step and flush ramp',async()=>{
  const {openingFrame}=await import('../web/src/openings.js');
  const e=data.entrances.find(e=>e.n==='Huxley Building');
  const h=openingFrame(e.x,e.z,e.a,[]).at;
  const ray=new THREE.Raycaster();
  const feet=([x,z])=>world.groundAt(x,z,2);
  for(const [road,at,u,start,end]of [
    ['Queen’s Gate · divided carriageway and paving',h,-.49,.59,5.52],
    ['Queen’s Gate · divided carriageway and paving',h,-9.3,.23,2.23],
    ['Prince Consort Road · paving, crossings and bays',blackettPoint,5.49,1.26,3.96]
  ]){
    const mesh=campus.getObjectByName(road);
    for(let v=start;v<=end;v+=.135){
      const [x,z]=at(u,v);
      ray.set(new THREE.Vector3(x,4,z),down);
      const hit=ray.intersectObject(mesh,false)[0];
      assert.ok(hit&&Math.abs(hit.point.y-feet([x,z]))<.018,road+' '+v);
    }
  }
  const first=feet(h(-.49,.398))-feet(h(-.49,.6));
  assert.ok(first>.06&&first<=.091);
  assert.ok(Math.abs(feet(h(-9.3,.08))-feet(h(-9.3,.28)))<.021);
});

test('the Callendar Road brick return and downpipe end outside the Blackett stair',()=>{
  const court=campus.getObjectByName('Blackett court');
  const ray=new THREE.Raycaster();
  for(const u of [-9.19,-8.61,-8.18]){
    const [x,z]=blackettPoint(u,-23.15),[a,b]=blackettPoint(u,-14.26);
    ray.far=Math.hypot(a-x,b-z)-.02;
    for(const y of [.42,1.29,4.97,5.9]){
      ray.set(new THREE.Vector3(x,y,z),new THREE.Vector3(a-x,0,b-z).normalize());
      assert.equal(ray.intersectObject(court,true).length,0,[u,y].join());
    }
  }
});

test('one exterior step and 16 red treads from Prince Consort Road to the level route into Huxley',()=>{
  const route=new CampusWalk(world,'blackett-walk');
  world.updateEntrance({x:0,y:0,z:0},1,true);
  campus.updateMatrixWorld(true);
  const hall=campus.getObjectByName('Blackett Laboratory · rooms');
  const ray=new THREE.Raycaster();
  ray.far=1.804;
  let before=route.seek(10),changes=0;
  for(let d=10.07;d<route.length;d+=.128) {
    const p=route.seek(d);
    if(Math.abs(p.y-before.y)>.08)changes++;
    if(d>12.4&&d<96.8){
      ray.set(new THREE.Vector3(p.x,p.y+1.726,p.z),down);
      const hit=ray.intersectObject(hall,true)[0];
      assert.ok(hit&&Math.abs(hit.point.y-p.y)<.053,'contact at '+d);
    }
    before=p;
  }
  assert.equal(changes,17);
  const entry=data.entrances.find(e=>e.n==='Huxley Building');
  for(const d of [-.769,.769,-.802,.802]){
    const {x,z,a}=entry,u=-30.034,v=-38.724+d;
    const p=[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v];
    assert.equal(world.solidAt(...p,5.733),Math.abs(d)>.785);
  }
  assert.equal(at('blackett-foyer').y,.336);
  assert.equal(at('blackett-upper').y,4.294);
  assert.ok(Math.abs(at('blackett-link').y-at('huxley-308-door').y)<1e-6);
});

const callendarPoint=(u,v)=>[
  -118.64-Math.cos(.115)*u-Math.sin(.115)*v,-143.2+Math.sin(.115)*u-Math.cos(.115)*v,
];

test('the split gate, ground lane under Huxley and upper Walkway stay separate',()=>{
  const group=campus.getObjectByName('Callendar Road and Wells Way');
  group.traverse(o=>{
    if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
  });
  for(const [u,v,solid]of [[-6,0,false],[-4,0,true],[2.65,0,false],[7,0,true],
    [10.77,-31.441,true],[-5.76,-81.5,true],[16,-98.414,false],[19,-99.91,false],
    [19.773,-108.451,false],[20.863,-133.815,true],[22.69,-130,true]]){
    const p=callendarPoint(u,v);
    assert.equal(world.solidAt(...p,world.heightAt(...p)+1.1),solid,[u,v].join(','));
  }
  const p=callendarPoint(20.792,-101.42),g=world.heightAt(...p);
  assert.ok(world.surfaceAt(...p)>g+4.8);
  assert.ok(Math.abs(world.groundAt(...p,g)-g)<.01);
  for(const v of [-125.096,-127.064,-133.812,-143.331,-148.913]){
    const [x,z]=callendarPoint(19.05,v),[tx,tz]=callendarPoint(25.05,v);
    const ray=new THREE.Raycaster(new THREE.Vector3(x,4.789,z),new THREE.Vector3(tx-x,0,tz-z).normalize(),0,5.8);
    const section=group.getObjectByName('Wells Way');
    assert.equal(ray.intersectObject(section,true).length>0,v===-127.064,'solid pier or open arch at '+v);
    const h=u=>world.heightAt(...callendarPoint(u,v));
    assert.ok(Math.abs(h(20.15)-h(21.65))<.055,'crossfall at '+v);
  }
});

test('four delivery steps and a separate smooth west ramp lead to the library landings',()=>{
  for(const [from,to,steps] of [[[17.158,-162.571],[17.158,-176.65],0],[[16.22,-131.89],[13.377,-131.865],4]]){
    const a=callendarPoint(...from),b=callendarPoint(...to);
    for(const [start,[x,z]] of [[a,b],[b,a]]){
      player.place(...start,world.surfaceAt(...start));
      let count=0;
      for(let i=0;Math.hypot(x-player.pos.x,z-player.pos.z)>.071;i++){
        assert.ok(i<350,'obstructed approach');
        const y=player.pos.y;
        player.update(1/60,{...stand,moveY:1},Math.atan2(player.pos.x-x,player.pos.z-z));
        assert.ok(player.onGround);
        if(Math.abs(player.pos.y-y)>.065)count++;
      }
      assert.equal(count,steps);
    }
  }
});

test('the guide stops opposite Beit with a clear view through both arches',()=>{
  const walk=new CampusWalk(world,'consort-walk');
  const stop=walk.route.find(p=>p.x===-81.55);
  const p=walk.seek(stop.d);
  assert.equal(p.section,'beit-arch');
  const eye=new THREE.Vector3(p.x,p.y+1.72,p.z);
  const forward=new THREE.Vector3(-Math.sin(p.yaw),0,-Math.cos(p.yaw));
  const ray=new THREE.Raycaster(eye,forward,0,20);
  assert.equal(ray.intersectObject(campus.getObjectByName('Beit Quadrangle'),true).length,0);
  assert.ok(ray.ray.distanceToPoint(new THREE.Vector3(-82.9,eye.y,-181.9))<.1);
});

test('the garden walls at Nos. 169 and 170 leave both halves of the zebra clear',()=>{
  // Include the Imperial College Road models as well as the street itself.
  const path=[[-193.4,55.6],[-188.3,54.9],[-184.6,54.4],[-177.5,53.5],[-175,53.1],[-171.1,52.5]];
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1], [tx,tz]=path[i],d=Math.hypot(tx-x,tz-z);
    const p=new THREE.Vector3(x,world.heightAt(x,z)+1.21,z);
    const dir=new THREE.Vector3(tx-x,0,tz-z).normalize();
    const ray=new THREE.Raycaster(p,dir,0,d);
    assert.equal(ray.intersectObject(campus,true).length,0,'obstruction at '+[x,z]);
    for(let j=0;j<=d;j+=.15)assert.ok(!world.solidAt(x+j*dir.x,z+j*dir.z,p.y));
  }
});

test('Alexandra Court has one visible shell, two projecting bays and a closed garden gate',()=>{
  const blocks=data.buildings.filter(b=>b.r[0][0]===-176.8 && b.r[0][1]===-14.8);
  const shells=blocks.flatMap(b=>b.walkwayShell);
  assert.equal(shells.length,1);
  assert.equal(shells[0].w,0);
  const length=Math.hypot(50.1,6.4);
  const point=(u,v)=>[-176.8+(6.4*u-50.1*v)/length,-14.8+(50.1*u+6.4*v)/length];
  const west=campus.getObjectByName('Imperial College Road · west');
  const rayAt=(u,y)=>{
    const [x,z]=point(u,4);
    return new THREE.Raycaster(new THREE.Vector3(x,y,z),new THREE.Vector3(50.1,0,-6.4).normalize(),0,40)
      .intersectObject(west,true)[0]?.distance;
  };
  for(const u of [16.15,length-16.15])assert.ok(rayAt(u,8)<2.5);
  assert.ok(rayAt(25.5,8)>23,'courtyard should extend past the two wings');
  assert.ok(world.solidAt(...point(25.5,1.951),1.3));
  assert.ok(!world.solidAt(...point(25.5,4),1.3));
  const view=streetViewWorld();
  for(const u of [4,24,42,60])assert.equal(view.placeAt(...point(u,4)),"Queen's Gate");
});

test('Beit shaders stay separate from the Sherfield concrete under cascaded shadows',async()=>{
  const {Env}=await import('../web/src/env.js');
  // The shadow pass wraps the original compile hooks. Three uses the
  // resulting function text as the cache key unless a material specifies one.
  const materials=['Brick elevations','Stonework, vault and shelters','Aggregate panels']
    .map(name=>campus.getObjectByName(name).material);
  const sample=new THREE.Group();
  for(const source of materials) {
    const m=source.clone();
    m.onBeforeCompile=source.onBeforeCompile;
    m.customProgramCacheKey=source.customProgramCacheKey;
    sample.add(new THREE.Mesh(new THREE.BufferGeometry(),m));
  }
  const csm={setupMaterial(m){m.onBeforeCompile=()=>{};}};
  Env.prototype.setupMaterials.call({csm},sample);
  const keys=sample.children.map(o=>o.material.customProgramCacheKey());
  assert.equal(new Set(keys).size,3);
});

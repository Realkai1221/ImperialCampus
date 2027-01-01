import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page = new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {prepareCampus}=await import('../web/src/landmarks.js');
const {physicsFrame:frame,theatres,theatreRows,rake,FLOORS}=await import('../web/src/blackettPlan.js');
const {buildBlackettLink}=await import('../web/src/blackettLink.js');
const {blackettMap}=await import('../web/src/blackettMap.js');
const {huxleyMap}=await import('../web/src/huxleyMap.js');
const {places,guideLanding}=await import('../web/src/guide.js');
const {findRooms}=await import('../web/src/roomSearch.js');
const {prepareInteriors}=await import('../web/src/visibility.js');
const {buildHuxleyLink}=await import('../web/src/huxleyLink.js');
const data=JSON.parse(readFileSync(new URL('data/world.json',page)));
const terrain=readFileSync(new URL('data/terrain.bin',page));
const heights=new Int16Array(terrain.buffer,terrain.byteOffset,terrain.byteLength/2);
const world=Object.assign(Object.create(World.prototype),{
  data,quality:'high',bounds:data.bounds,platforms:[],nightHooks:[],decks:[],
  terrain:{...data.terrain,h:Float32Array.from(heights,h=>h/10)},
  group:new THREE.Group(),buildingMat:new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),
  propMat:new THREE.MeshLambertMaterial(),drapeMat:new THREE.MeshLambertMaterial(),
  hideTrees(){},addShrubs(){},addHedgePieces(){},
});
prepareCampus(data);
world.buildColliders();
const context=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context})};
const physics=buildBlackettLink(world,data),computing=buildHuxleyLink(world,4.07);
delete globalThis.document;
world.group.add(physics,computing);
world.group.updateMatrixWorld(true);
const at=id=>guideLanding(world,places.find(p=>p.id===id));
const point=(u,v,y)=>{const [x,z]=frame.at(u,v);return new THREE.Vector3(x,y,z);};
const near=(a,b,note)=>assert.ok(Math.abs(a-b)<.001,note+' '+a+' vs '+b);

test('room search distinguishes exact numbers, names, buildings and active floors',()=>{
  const first=(...args)=>findRooms(...args)[0]?.p.id;
  assert.equal(first('219'), 'computing-lab');
  for(const suffix of ['a','b','c']){
    assert.equal(first('Room 219 '+suffix.toUpperCase()),'computing-219'+suffix);
  }
  assert.equal(first('311','Huxley',3),'huxley-311');
  assert.equal(first('311','Blackett',1),'blackett-311');
  assert.equal(first('huxley 311','Blackett',3),'huxley-311');
  assert.equal(first('Cafe'),'blackett-cafe');
  assert.equal(first('clore'),'clore');
  assert.equal(first('LT 2'),'blackett-lt2');
  assert.equal(first('Blackett lecture theatre 3'),'blackett-lt3');
  assert.equal(first('lt1','Blackett',2),'blackett-229');
  assert.equal(first('lt 1','Blackett',3),'blackett-lt1');
  assert.equal(first('lifts','Blackett',1),'blackett-lower-lifts');
  assert.equal(first('225'),'computing-225');
  assert.equal(first('room 998'),undefined);
});

test('every Blackett and Huxley search result lands on the floor in its label',()=>{
  const plans={Blackett:blackettMap(world),Huxley:huxleyMap(world)};
  const rooms=findRooms('').filter(r=>Object.hasOwn(plans,r.building));
  assert.equal(new Set(rooms.map(r=>r.p.id)).size,40);
  for(const {building,p}of rooms){
    const plan=plans[building],pt=at(p.id);
    assert.ok(pt&&Math.hypot(p.x-pt.x,p.z-pt.z)<.01,p.id);
    // The Walkway is outside the door, still on the raised bridge.
    if(p.id==='huxley-walkway')near(pt.y,4.07,p.id);
    else assert.equal(plan.floor(pt),p.level,p.id);
    assert.ok(!world.solidAt(pt.x,pt.z,pt.y+1.72),p.id);
  }
});

test('Blackett plan separates the gallery, foyers, lecture rooms and laboratories',()=>{
  const plan=blackettMap(world);
  for(const [l,x,z,id] of [
    [1,11,5,'lt2'],[1,-11,5,'lt3'],[1,0,5,'study'],[1,9,12,'120'],
    [2,11,5,'common'],[2,-11,5,'lt1-front'],[2,-3,12,'foyer'],[2,-24.3,16.8,'passage'],
    [2,-14,21,'patio'],[2,14,24.5,'ramp'],[3,14.7,5,'311'],[3,13.15,11.6,'tutorial'],[3,-11,5,'lt1'],
    [3,4.6,13,'315'],[3,-3,12,'upper'],[3,5.5,60,'link']]){
    const p=plan.destination(l,x,z);
    assert.equal(p?.id,'blackett-'+id,[l,x,z].join());
    if(id!=='ramp')assert.equal(plan.floor(at(p.id)),l,id);
  }
  assert.equal(plan.destination(1,-14,22),undefined);
  assert.equal(plan.destination(3,9,5),undefined);
  assert.equal(plan.floor(point(8,3.24,1.716)),0);
  for(let l=1;l<=3;l++){
    assert.equal(plan.floor(point(.8,-10.75,FLOORS[l])),l);
  }
});


test('the raked floors have an unbroken tread at every step, including the LT2 crossover',()=>{
  const inv=[246,100,113];
  const down=new THREE.Vector3(0,-1,0),ray=new THREE.Raycaster();
  // Raycast the actual stepped geometry so a floating model cannot pass
  // by agreeing only with the map and its mathematical floor function.
  for(const plan of theatres){
    const {room,u,v,a}=plan;
    const {treads,rise,height}=rake(plan);
    assert.equal(theatreRows(plan).reduce((sum,r)=>sum+r.seats,0),inv[room-1]);
    const surface=physics.getObjectByName(room===1?'Blackett · LT1 seating banks':
      'Blackett · LT'+room+' · stepped seating and teaching wall');
    const half=plan.start+plan.run*plan.n/2;
    assert.equal(treads.filter(t=>t.edge).length,plan.n*2);
    let last=plan.y;
    for(const {a:start,b:end,h,edge}of treads){
      near(h-last,edge?rise:0,'tread rise');
      const s=(start+end)/2;
      near(height(s),h,'centre of tread');
      const paths=room===1?[-10.89,-4.19]:room===3?[-9.46,-1.41]:
        [s<=half?-4.193:-6.68];
      for(const z of paths){
        const {x,z:worldZ}=point(u+Math.sign(a)*s,z,h);
        const name=[room,s,z].join();
        near(world.groundAt(x,worldZ,h),h,name);
        near(world.surfaceAt(x,worldZ,h),h,name);
        assert.ok(!world.solidAt(x,worldZ,h+1.67),name);
        ray.set(new THREE.Vector3(x,h+.417,worldZ),down);
        const hit=ray.intersectObject(surface,false)[0];
        assert.ok(hit,name);
        near(hit.point.y,h,name);
      }
      last=h;
    }
    near(last,plan.top,'rear threshold');
    if(room===2)for(let z=-6.71;z< -4.16;z+=.08){
      const p=point(u+half+plan.cross/2,z,plan.y+plan.n*rise);
      near(world.groundAt(p.x,p.z,p.y),p.y,'LT2 crossover');
      assert.ok(!world.solidAt(p.x,p.z,p.y+.49),'furniture in crossover');
    }
  }
});

test('each pair of LT1 and LT3 aisles can be walked in either direction without leaving the surface',()=>{
  const player=new Player(world,DEFAULT_LOOK);
  const paths=[
    [3,24,[10.56,-10.89],[20.47,-10.9],[22.62,-11.007],[23.489,-11.082],[24.219,-11.118],[24.2,-13.236],[24.223,-15.632]],
    [3,24,[7.646,-3.169],[10.56,-2.884],[10.56,-4.19],[19.44,-4.19],[22.61,-4.125],[23.5,-4.06],[24.22,-4.2]],
    [1,18,[2.644,-9.133],[4.443,-9.135],[4.93,-9.459],[14.673,-9.474],[15.453,-9.412],[15.465,-8.837]],
    [1,18,[2.7,-1.68],[4.443,-1.68],[4.93,-1.41],[14.673,-1.41],[15.43,-1.41],[15.434,-4.675]]
  ];
  for(const [l,count,...route]of paths)for(const reverse of [false,true]){
    const pts=route.map(([u,v])=>frame.at(u,v));
    if(reverse)pts.reverse();
    player.place(...pts[0],reverse?theatres[l===1?2:0].y:FLOORS[l]);
    let steps=0;
    for(const [x,z] of pts.slice(1)){
      for(let j=0;j<=420;j++){
        const {x:a,y:h,z:b}=player.pos,d=Math.hypot(x-a,z-b);
        if(d<.064)break;
        assert.ok(j<420,'blocked approaching '+[x,z]);
        player.update(1/60,{moveX:(x-a)/d,moveY:(b-z)/d,consume:()=>false},0);
        const delta=Math.abs(player.pos.y-h);
        assert.ok(player.onGround&&delta<.18,'lost step at '+player.pos.toArray());
        if(delta>.05)steps++;
      }
    }
    assert.equal(steps,count);
  }
});

test('the computer screens, teaching areas and searchable rooms use the same floor coordinates',()=>{
  const lab=computing.getObjectByName('Huxley · workstation displays');
  const positions=lab.geometry.attributes.position,y=world.huxleyLevels[2],counts={};
  // Count physical display quads rather than inferring furniture from
  // machine names. The archival Media Lab layout has 23 visible desks.
  for(let i=0;i<positions.count;i+=4){
    const p=lab.localToWorld(new THREE.Vector3().fromBufferAttribute(positions,i));
    near(world.huxleyHeight(p.x,p.z,y),y,'screen outside the room');
    const name=world.huxleyRoom(p.x,p.z,y);
    counts[name]=(counts[name]??0)+1;
  }
  assert.deepEqual(counts,{
    'Huxley · Computing labs':129,'Huxley · Lab 202':44,'Huxley · Lab 206':44,
    'Huxley · Lab 210':23,'Huxley · Lab 225':40,
  });
  const map=huxleyMap(world);
  for(const [id,room] of [
    ['219a','Room 219A'],['219b','Room 219B'],['219c','Room 219C'],['social','Room 221'],
    ['lab','Computing labs'],['east','Lab 202'],['rear','Lab 206'],['projects','Lab 210'],['225','Lab 225']
  ]){
    const target='computing-'+id,p=at(target);
    near(p.y,y,target);
    assert.equal(world.huxleyRoom(p.x,p.z,p.y),'Huxley · '+room);
    assert.equal(map.destination(2,...map.loc(p)).id,target);
  }
});

test('the open link keeps the two interiors visible over the computing labs',()=>{
  const camera=new THREE.PerspectiveCamera(62,16/9,.08,3000);
  for(const id of ['blackett-turn','blackett-south','blackett-link','blackett-huxley']){
    const {x,y,z}=at(id);
    camera.position.set(x,y+1.72,z);
    assert.equal(prepareInteriors(world.interiors,camera),false,id);
    assert.ok(physics.visible&&computing.visible,id);
  }
  camera.position.set(1,80,0);
  assert.equal(prepareInteriors(world.interiors,camera),true);
  assert.ok(physics.visible&&computing.visible);
});

test('the view through a street door or courtyard window keeps the surrounding campus',()=>{
  const camera=new THREE.PerspectiveCamera(62,16/9,.08,3000);
  const outside=['blackett-return','blackett-patio','blackett-west','blackett-tables','blackett-229','blackett-311',
    'huxley-reception','huxley-windows','computing-windows','computing-225'];
  const inside=['blackett-315','blackett-lifts','blackett-lift-hall','blackett-lt1','blackett-lt2',
    'huxley-foyer','computing-glass','computing-west','computing-219b'];
  for(const id of [...outside,...inside]){
    const p=places.find(p=>p.id===id),{x,y,z}=at(id);
    const lab=id.startsWith('blackett'),group=lab?physics:computing;
    const scene=world.interiors.find(b=>b.group===group);
    camera.position.set(x,y+1.72,z);
    camera.lookAt(p.tx,y+1.72+Math.tan(p.pitch)*Math.hypot(p.tx-x,p.tz-z),p.tz);
    scene.prepare(camera.position);
    assert.equal(scene.enclosed(camera.position,camera),inside.includes(id),id);
    if(lab){
      assert.equal(physics.getObjectByName('Blackett · Study rooms 120 and 168').visible,id==='blackett-lt2',id);
      if(id==='blackett-lt1')assert.ok(physics.getObjectByName('Blackett · LT1 seating banks').visible);
    }else{
      assert.equal(computing.getObjectByName('Huxley · Level 2 computing labs').visible,id!=='huxley-windows',id);
    }
  }
  // Move the camera outdoors without a nearby-door animation tick.
  for(const room of world.interiors)room.prepare(new THREE.Vector3(0,60,0));
  for(const name of ['Blackett · LT1 seating banks','Blackett · Study rooms 120 and 168',
    'Huxley · Level 2 computing labs']){
    assert.equal(world.group.getObjectByName(name).visible,false);
  }
});

test('the south elevation of Blackett stops above Huxley Computing and still encloses the upper floors',async()=>{
  const {openingFrame}=await import('../web/src/openings.js');
  const e=data.entrances.find(e=>e.n==='Huxley Building'),h=openingFrame(e.x,e.z,e.a,[]);
  world.buildBuildings();
  world.group.updateMatrixWorld(true);
  const walls=world.group.children.filter(o=>o.isMesh);
  const ray=new THREE.Raycaster();
  ray.far=1.62;
  const toward=new THREE.Vector3(h.c,0,-h.s);
  for(const v of [-26,-29,-34.5,-37.49,-40,-42]){
    const [x,z]=h.at(-31.36,v);
    for(const y of [1.06,1.83,3.41,9.8]){
      ray.set(new THREE.Vector3(x,y,z),toward);
      const hit=ray.intersectObjects(walls,false);
      assert.equal(hit.length>0,y===9.8,[v,y].join());
    }
  }
});

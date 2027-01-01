// Run against the full campus to catch overlap with the existing façade,
// the older ground-floor foyers, the Walkway and outdoor collision data.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {THREE,world,player,stand,at,places,guideLanding,walkPoints} from './campusFixture.mjs';

const {studyMaps}=await import('../web/src/studyMaps.js');
const {studyZones,studyStop,studyReferences,studyPlaces,studyRoutes}=await import('../web/src/studyIndex.js');
const {libFrame,sherFrame,libraryLevels,sherfieldLevels,westHalf,teachingBlock,lectureRooms}=await import('../web/src/studyPlan.js');
const {banks}=await import('../web/src/studyLifts.js');
const {findRooms}=await import('../web/src/roomSearch.js');
const {CampusWalk}=await import('../web/src/walk.js');
const {prepareInteriors}=await import('../web/src/visibility.js');
const [library,sherfield]=studyMaps(world);
const frame=plan=>plan===library?libFrame:sherFrame;
const references=new Map(studyReferences);
const near=(a,b,where,eps=.01)=>assert.ok(Math.abs(a-b)<eps,where+' '+a+' vs '+b);
const xyz=(f,u,v,y)=>{const [x,z]=f.at(u,v);return {x,y,z};};
function settle(where){
  const before=player.pos.clone();
  player.update(1/60,stand,0);
  assert.ok(player.onGround,where+' in air');
  near(player.pos.distanceTo(before),0,where+' moved');
}

test('the single-page floor guide includes every room and walk without loading other files',async()=>{
  const {makeFloorGuide}=await import('../tools/floor_guide.mjs');
  const html=readFileSync(new URL('../web/floors/index.html',import.meta.url),'utf8');
  assert.ok(html===await makeFloorGuide(world,places),'Update the floor guide with node tools/floor_guide.mjs');
  assert.doesNotMatch(html,/<script|<img|<iframe|<link rel="stylesheet"|@import|url\(/i);
  const floors=[...html.matchAll(/<section id="([^"]+)"(.*?)<\/section>/gs)];
  assert.equal(floors.length,13);
  const links=text=>[...text.matchAll(/href="\.\.\/#([^"]+)"/g)].map(m=>m[1]).sort();
  const routes=[];
  for(const [,key,body]of floors){
    const [diagram,list]=body.split('</svg>');
    const [group,level]=key.split('-');
    const rooms=studyZones[group==='library'?'Library':'Sherfield'][level].map(z=>z.id).sort();
    assert.deepEqual(links(diagram),rooms,key+' labels');
    assert.deepEqual(links(list).filter(id=>!id.endsWith('-walk')),rooms,key+' list');
    routes.push(...links(list).filter(id=>id.endsWith('-walk')));
  }
  assert.deepEqual(routes.sort(),studyRoutes.map(([id])=>id).sort());
});

test('library and Sherfield resolve all destinations on the selected floor, including Level 0',()=>{
  const rooms=findRooms('');
  assert.equal(rooms.length,212);
  assert.equal(new Set(rooms.map(r=>r.p.id)).size,212);
  const count={};
  for(const plan of [library,sherfield]){
    const key=plan.title,levels=studyZones[key],f=frame(plan);
    assert.deepEqual(Object.keys(plan.levels).map(Number),levels.map((_,i)=>i));
    count[key]=[];
    for(const [floor,zones]of levels.entries()){
      count[key].push(zones.length);
      for(const {id,rect:[a,b,c,d]}of zones){
        const room=rooms.find(r=>r.p.id===id);
        assert.equal(room?.building,key,id);
        const {p}=room;
        assert.equal(p.level,floor,id);
        const start=guideLanding(world,p);
        assert.equal(plan.floor(start),floor,id);
        near(start.x,p.x,id);near(start.z,p.z,id);
        assert.equal(world.solidAt(start.x,start.z,start.y+1.72),false,id);
        const middle=xyz(f,(a+b)/2,(c+d)/2,start.y);
        for(const layout of [plan,plan.portrait].filter(Boolean)){
          assert.equal(layout.destination(floor,...layout.loc(middle))?.id,id,'Tap '+id);
        }
        player.place(start.x,start.z,start.y);
        settle(id);
      }
    }
  }
  assert.deepEqual(count,{Library:[6,17,9,15,15,31,1],Sherfield:[8,9,10,26,15,10]});
  assert.equal(library.floor(at('salc-mezzanine')),6);
  assert.equal(sherfield.floor(at('pippard-stage')),5);
});

function roundTrip(frame,y,waypoints){
  const route=waypoints.map(([u,v])=>frame.at(u,v));
  walkPoints(route,y);
  walkPoints([...route].reverse(),y);
}

test('the Library café is accessible beside the window bar from the entrance lobby',()=>{
  roundTrip(libFrame,-.582,[[0,-6.32],[-2,-6.14],[-15.45,-6.14],[-16.56,-6.17],
    [-16.66,-7.82],[-17.28,-7.82],[-24,-7.82],[-35.7,-7.82]]);
});

test('the waiting area connects around the east stair to the Level 1 corridor',()=>{
  roundTrip(sherFrame,sherfieldLevels[1],[[49.65,-10.545],[49.65,-8.25],[56.54,-8.25],
    [56.54,-17.61],[46.37,-17.61],[46.37,-12.255],[44.111,-12.54],[29,-12.54]]);
});

for(const {n,l,r} of lectureRooms)test('Sherfield '+n+' has a clear circuit via the side ramp and steps',()=>{
  roundTrip(sherFrame,sherfieldLevels[3],[[76.92,-7.2],[76.92,-17.45],[r-1.136,-17.45],
    [r-1.136,-14.45],[r-1,-9.11],[l+1,-9.11],[l+1.136,-14.45],[l+1.136,-17.45]]);
});

test('portrait and landscape room taps respect sloping walls, separate wings and the two upper links',()=>{
  for(const [i,name]of teachingBlock.codes.entries()){
    const {along}=teachingBlock;
    for(const s of [-1,1]){
      const middle=teachingBlock.point((along[i]+along[i+1])*.5,s*4.45);
      const pos=xyz(libFrame,...middle,libraryLevels[3]);
      assert.equal(library.destination(3,...library.loc(pos))?.id,'asl-'+name.toLowerCase());
    }
  }
  for(const sh of [sherfield,sherfield.portrait]){
    const tap=(l,u,v)=>sh.destination(l,...sh.loc(xyz(sherFrame,u,v,0)))?.id;
    assert.equal(tap(0,79,-14),undefined,'gap between basements');
    assert.equal(tap(3,143,-12),undefined,'upper volume of the Great Hall');
    assert.equal(tap(3,128,-21.8),'sherfield-link');
    assert.equal(tap(3,62,-12),'sherfield-322');
    assert.equal(tap(3,73.5,-12),'sherfield-322w1');
    assert.equal(tap(3,85,-12),'sherfield-323');
    assert.equal(tap(3,100,-12),'sherfield-324');
    assert.equal(tap(5,136,-23.9),'blyth-gallery');
    assert.equal(tap(5,137,-12.35),'read');
    assert.equal(tap(5,152,-12.35),'pippard');
    assert.notEqual(tap(5,131.65,-6.55),'read');
  }
});

test('room number, active building, punctuation and exact names disambiguate similar rooms',()=>{
  for(const [q,expected,b,l]of [
    ['ASL S303 A','asl-s303a'],['s303b','asl-s303b'],['ASL 312','asl-312','Sherfield',3],
    ['312','sherfield-312','Sherfield',3],['311','sherfield-311','Sherfield',3],
    ['Sherfield Building 323','sherfield-323'],['H008 B','h008b'],['room 024','sherfield-print'],
    ['h-bar','h-bar'],['1 c','library-1c'],['Study Room 2A','library-2a'],
    ['library cafe','library-cafe'],['Wolfson suite','library-wolfson'],['Bloomberg','library-finance'],
    ['Library lift','library-lifts-4','Library',4],['lifts level 0','sherfield-east-lift-0'],
    ['Library lifts 1','library-lifts-1','Sherfield',3],['ASL stairs 3','library-stair-3'],
    ['Sherfield west elevator 5','sherfield-west-lift-5'],['Library lifts floor 2','library-lifts-2'],
    ['Student space','student-space'],['read','read'],['salc 10','salc-10'],['blyth 9','blyth-9'],
    ['wellbeing','library-wellbeing'],['library 4 B','library-4b'],['410W1','sherfield-410w1'],
  ])assert.equal(findRooms(q,b,l)[0]?.p.id,expected,q);
});

test('every indoor walk has sources, a stable starting point and a reversible change of floor',()=>{
  assert.equal(studyRoutes.length,19);
  assert.equal(studyPlaces.length,192);
  assert.equal(new Set(studyPlaces.map(p=>p[0])).size,studyPlaces.length);
  for(const [id]of studyPlaces){
    assert.ok(places.some(p=>p.id===id));
    assert.equal(new URL(references.get(id)[1]).protocol,'https:',id);
  }
  for(const [id,,points]of studyRoutes){
    const walk=new CampusWalk(world,id);
    const samples=[];
    for(let d=0;d<walk.length;d+=.25){
      const p=walk.seek(d);
      assert.ok(references.has(p.section),id+' · '+p.section);
      assert.ok(p.name&&p.note);
      // The Enterprise walk starts outside on Wells Way. Elsewhere the
      // current plan should follow the player even halfway along a link.
      if(id!=='enterprise-walk'||d>=5)
        assert.ok(library.floor(p)!=null||sherfield.floor(p)!=null,id+' has no plan at '+d);
      samples.push([d,p.y]);
    }
    const final=walk.seek(walk.length);
    near(final.y,studyStop(points.at(-1)[5]).feet,id+' finish',.12);
    for(const [d,y]of samples.reverse())near(walk.seek(d).y,y,id+' rewind');
    near(walk.seek(0).y,at(id).y,id+' launch');
  }
});

test('turning back to a door or across a stairwell restores the view on the same frame',()=>{
  const camera=new THREE.PerspectiveCamera(64,1.52,.03,600);
  function view(f,u,v,y,tx,tz,ty=y){
    const [x,z]=f.at(u,v),[a,b]=f.at(tx,tz);
    camera.position.set(x,y,z);
    camera.lookAt(a,ty,b);
    camera.updateMatrixWorld();
    const outside=prepareInteriors(world.interiors,camera);
    const room=world.interiors.find(r=>r.group.name.startsWith(f===libFrame?'Abdus Salam':'Sherfield Building'));
    assert.ok(room.group.visible);
    room.cull(camera);
    const floors=room.group.children.flatMap((g,i)=>
      g.visible&&g.children.some(m=>m.boundingBox&&m.visible)?[i]:[]);
    return {outside,floors};
  }
  for(const [u,v,y,tx,tz,dx,dz,floor] of [
    [144.9,-20,5.57,159,-12,131.4,-20.88,2], // Great Hall, then side doors
    [85.56,-11,9.2,85.56,-8.36,79.106,-16.2,3], // 323, then corridor
  ]){
    const inside=()=>view(sherFrame,u,v,y,tx,tz);
    assert.deepEqual(inside(),{outside:false,floors:[floor]});
    const exit=view(sherFrame,u,v,y,dx,dz);
    assert.equal(exit.outside,true);
    assert.ok(exit.floors.includes(floor));
    assert.deepEqual(inside(),{outside:false,floors:[floor]});
  }
  const fromBridge=(tx,ty)=>view(libFrame,-11.1,-35,16.975,tx,-35,ty).floors;
  assert.deepEqual(fromBridge(-25,10.7),[4,5]);
  assert.deepEqual(fromBridge(2,23),[5,6]);
  assert.deepEqual(fromBridge(-25,10.7),[4,5]);
});

test('the sixteen passenger stops are callable straight from search and every permitted pair connects',()=>{
  const lift=world.studyLift,rig={yaw:0};
  let stops=0,trips=0;
  for(const [i,b] of banks.entries()){
    const prefix=['library-lifts-','sherfield-west-lift-','sherfield-east-lift-'][i];
    for(const [n,name]of b.stops.entries()){
      if(!name)continue;
      stops++;
      const pos=at(prefix+n),call=lift.call(pos);
      assert.equal(call?.bank,b,prefix+n);
      assert.equal(call.l,n);assert.match(lift.prompt(pos),/floor/);
      for(const dest of [-1,...b.levels.keys(),6,1.2]){
        player.place(pos.x,pos.z,pos.y);
        const ok=dest!==n&&!!b.stops[dest];
        assert.equal(lift.go(player,dest,true,rig),ok,prefix+n+' to '+dest);
        if(!ok){near(player.pos.y,pos.y,prefix);continue;}
        trips++;
        near(player.pos.y,b.levels[dest],prefix);
        assert.equal(lift.call(player.pos).l,dest);
        settle(prefix+dest);
      }
    }
  }
  assert.equal(stops,16);assert.equal(trips,70);
});

test('rides board, change height with the doors closed, exit and release the camera on both sides',()=>{
  const lift=world.studyLift,camera=new THREE.PerspectiveCamera(64,1.6,.03,1000);
  for(const b of banks)for(const axis of b.doors){
    const bottom=b.stops.findIndex(Boolean),top=b.stops.length-1;
    const [u,v]=[b.u+axis*Math.cos(b.a)+1.59*Math.sin(b.a),b.v-axis*Math.sin(b.a)+1.59*Math.cos(b.a)];
    const [x,z]=b.frame.at(u,v);
    player.place(x,z,b.levels[bottom]);
    assert.equal(lift.call(player.pos)?.axis,axis);
    const rig={yaw:0};
    for(const dest of [top,bottom]){
      const previous=player.pos.clone();
      assert.ok(lift.go(player,dest,false,rig));
      let changed=false,inside=false;
      for(let j=0;j<550;j++){
        if(!lift.update(player,1/60,rig))break;
        inside||=lift.inside;
        assert.ok(player.pos.distanceTo(previous)<.23,b.name+' sudden jump');
        if(Math.abs(previous.y-player.pos.y)>.001){
          changed=true;
          camera.position.copy(player.pos);camera.position.y+=1.72;
          camera.updateMatrixWorld();
          assert.ok(lift.inside);
          assert.equal(prepareInteriors(world.interiors,camera),false);
        }
        previous.copy(player.pos);
      }
      assert.ok(changed&&inside);
      assert.equal(lift.inside,false);
      assert.equal(lift.call(player.pos)?.l,dest);
      settle(b.name);
    }
    assert.ok(lift.go(player,top,false,rig));
    lift.update(player,2.2,rig);
    player.place(0,0,0);
    assert.equal(lift.update(player,1/60,rig),false);
    assert.equal(lift.inside,false);
    assert.equal(player.pos.y,0);
  }
});

test('both short platform lifts return the player to the appropriate walking level',()=>{
  for(const [label,lift,low,high]of [
    ['Library',world.libraryPlatform,xyz(libFrame,-1.87,-11.372,-.582),libraryLevels[1]],
    ['Sherfield',world.sherfieldPlatform,xyz(sherFrame,130.285,-14.426,westHalf),sherfieldLevels[1]]
  ]){
    for(const instant of [false,true]){
      player.place(low.x,low.z,low.y);
      for(const dest of [high,low.y]){
        assert.ok(lift.prompt(player.pos),label);
        assert.ok(lift.start(player,instant),label);
        let inside=false;
        for(let j=0;j<500&&lift.update(player,1/60);j++)inside||=lift.inside;
        assert.equal(inside,!instant);
        assert.equal(lift.inside,false);
        near(player.pos.y,dest,label);
        settle(label);
      }
    }
  }
});

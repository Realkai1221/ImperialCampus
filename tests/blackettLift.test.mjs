import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const page=new URL('../web/index.html',import.meta.url);
const aliases=JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports;
registerHooks({resolve(s,c,next){return next(aliases[s]?new URL(aliases[s],page).href:s,c);}});
const THREE=await import('three');
const {World}=await import('../web/src/world.js');
const {Player,DEFAULT_LOOK}=await import('../web/src/player.js');
const {Input}=await import('../web/src/input.js');
const {openingFrame}=await import('../web/src/openings.js');
const {hallKit}=await import('../web/src/rooms.js');
const {liftBank}=await import('../web/src/huxleyReception.js');

// A bank facing along the building's +v axis, with unequal floor heights.
// Approach it in building coordinates, independently of the rotated lift frame.
const world=Object.assign(Object.create(World.prototype),{
  data:{colliders:[],landmarks:{}},bounds:[-300,-300,300,300],quality:'low',
  platforms:[],decks:[],nightHooks:[],heightAt:()=>-5,
});
world.buildColliders();
const building=openingFrame(-159.05,-140,Math.atan2(-8,-61.9),[]);
const frame=openingFrame(building.x,building.z,building.a-Math.PI/2,[]);
const levels={1:-2.43,2:1.196,3:4.294},shafts=[-1.38,1.38],wall=-19;
const f=hallKit(world,frame,{label:'Blackett',lobby:levels[2],Y:levels[3]-.224});
for(const y of Object.values(levels))f.room(wall,wall+4,-3,3,y,'Blackett · Lifts');
f.flush('Landings');
const lift=liftBank(f,wall,shafts.map(u=>-u),'Blackett','Huxley','Prince Consort Road',
  '#25262a',['2','3'],{bottom:{y:levels[1],level:'1',name:'Physics'}});
const ctx=new Proxy({measureText:s=>({width:s.length*24})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const model=f.install();
delete globalThis.document;
const point=(u,offset,y)=>{
  const [x,z]=building.at(u,wall+offset);
  return new THREE.Vector3(x,y,z);
};
const player=new Player(world,DEFAULT_LOOK);
const place=(u,level)=>player.place(...building.at(u,wall+1.54),levels[level]);

function checkDoors(u,openLevel){
  model.updateMatrixWorld(true);
  for(const level of [1,2,3])for(const side of [-.33,.33]){
    const y=levels[level]+1.67;
    const start=point(u+side,.51,y),direction=point(u+side,-.81,y).sub(start).normalize();
    const ray=new THREE.Raycaster(start,direction,0,1.34);
    assert.equal(ray.intersectObject(model,true).length===0,level===openLevel,'doors on '+level);
  }
}

test('all six lift routes open only the right doors and exit onto walkable floors',()=>{
  const names={1:'Physics',2:'Prince Consort Road',3:'Huxley'};
  for(const [i,u]of shafts.entries()){
    const car=model.getObjectByName('Blackett · lift '+(i+1));
    for(const [from,to]of [[2,i===0?3:1],[1,2],[3,2]]){
      place(u+.29,from);
      player.setRiding(true);
      assert.equal(lift.prompt(player.pos),'<kbd>E</kbd> Lift to Level '+to+' · '+names[to]);
      assert.ok(lift.start(player,false));
      assert.equal(player.riding,false);
      let tick=0;
      for(;;){
        const before=player.pos.clone();
        if(!lift.update(player,1/30))break;
        assert.ok(++tick<250);
        assert.ok(player.pos.distanceTo(before)<.104);
        if(tick<96)assert.equal(player.pos.y,levels[from]);
        if(tick===60){
          checkDoors(u,from);
          checkDoors(shafts[1-i],null);
        }
        if(tick===135)checkDoors(u,null);
        if(tick===206)checkDoors(u,to);
        if(tick>97&&tick<172){
          assert.ok(lift.inside);
          assert.ok(player.pos.distanceTo(point(u,-.816,car.position.y))<.001);
          assert.ok(lift.prompt(player.pos).endsWith('Level '+to));
        }
      }
      assert.ok(tick>220);
      checkDoors(u,null);
      assert.equal(lift.inside,false);
      assert.ok(world.solidAt(...building.at(u,wall-.816),levels[to]+1.5));
      const exit=point(u,1.355,levels[to]);
      assert.ok(player.pos.distanceTo(exit)<.001);
      player.update(1/60,{moveX:0,moveY:0,consume:()=>false},0);
      assert.ok(player.onGround&&player.pos.distanceTo(exit)<.001);
    }
  }
});

test('a map jump while boarding, riding or exiting cancels the trip and shuts the doors',()=>{
  for(const [seconds,open]of [[2,2],[4.5,null],[6.8,1]]){
    place(shafts[1],2);
    assert.ok(lift.start(player,false));
    lift.update(player,seconds);
    checkDoors(shafts[1],open);
    assert.ok(lift.inside);
    place(0,3);
    const destination=player.pos.clone();
    assert.equal(lift.update(player,.03),false);
    assert.equal(lift.inside,false);
    checkDoors(shafts[1],null);
    assert.ok(player.pos.equals(destination));
    assert.equal(lift.prompt(player.pos),'');
    assert.equal(lift.start(player,false),false);
  }
});

test('one keyboard or touch action completes a reduced-motion trip',t=>{
  const keys=new EventTarget(),button=new EventTarget();
  globalThis.addEventListener=keys.addEventListener.bind(keys);
  globalThis.matchMedia=()=>({matches:true});
  globalThis.document={getElementById:id=>id==='t-act'?button:new EventTarget()};
  t.after(()=>{delete globalThis.addEventListener;delete globalThis.matchMedia;delete globalThis.document;});
  const input=new Input(new EventTarget());
  input.onAction=action=>{if(action==='act')lift.start(player,true);};
  const key=()=>keys.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyE'}));
  const tap=()=>button.dispatchEvent(new Event('touchstart',{cancelable:true}));
  for(const trigger of [key,tap])for(const [i,u]of shafts.entries()){
    place(u,2);
    for(const level of [i===0?3:1,2]){
      trigger();
      assert.equal(lift.inside,false);
      assert.equal(lift.update(player,.03),false);
      assert.ok(player.pos.distanceTo(point(u,1.355,levels[level]))<.001);
    }
  }
});

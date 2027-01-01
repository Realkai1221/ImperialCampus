import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const web=new URL('../web/',import.meta.url);
const page=readFileSync(new URL('index.html',web),'utf8');
const [,attributes,script]=page.match(/<script id="module-recovery"([^>]*)>([\s\S]*?)<\/script>/);
const dataset=Object.fromEntries(Array.from(attributes.matchAll(/data-(\w+)="([^"]+)"/g),m=>[m[1],m[2]]));

function open(hostname='campus.example',onLine=true){
  const added=[],note={textContent:''},retry={hidden:true},timers=[],events={};
  let reloads=0;
  runInNewContext(script,{
    document:{
      currentScript:{dataset},
      createElement:name=>{assert.equal(name,'script');return {remove(){this.removed=true;}};},
      head:{append:s=>{assert.equal(s.type,'module');added.push(s);}},
      getElementById:id=>({'title-note':note,'retry-load':retry})[id]
    },
    navigator:{onLine},
    addEventListener:(event,fn)=>{events[event]=fn;},
    setTimeout:(run,ms)=>timers.push({ms,run}),
    location:{hostname,reload:()=>{reloads++;}}
  });
  return {added,note,retry,timers,events,reloads:()=>reloads};
}

test('one integrity-checked module starts the hosted site and matches the versioned sources',()=>{
  const {added,note,retry,timers}=open();
  assert.equal(added.length,1);
  assert.equal(added[0].src,dataset.src);
  assert.match(dataset.src,/^release\/campus\.js\?v=[0-9a-f]{10}$/);
  const body=readFileSync(new URL(dataset.src,web));
  const fp=buf=>createHash('md5').update(buf).digest('hex').slice(0,10);
  assert.ok(dataset.src.endsWith(fp(body)));
  assert.equal(added[0].integrity,'sha384-'+createHash('sha384').update(body).digest('base64'));
  const {imports}=JSON.parse(page.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.equal('./'+dataset.entry,imports['./src/main.js']);
  for(const address of new Set(Object.values(imports))){
    assert.ok(address.endsWith('?v='+fp(readFileSync(new URL(address,web)))),address+' needs a new fingerprint');
  }
  const inputs=Object.keys(imports).sort().map(k=>JSON.stringify(k)+': '+JSON.stringify(imports[k]));
  const hash=createHash('sha256').update('{'+inputs.join(', ')+'}').digest('hex');
  assert.ok(body.toString('utf8',0,120).includes(hash),'rebuild the release with tools/stamp_versions.py');
  added[0].onload();
  assert.equal(note.textContent,'');
  assert.equal(retry.hidden,true);
  assert.equal(timers.length,0);
});

test('failed transfer retries at a fresh address without refreshing the page or needing storage',()=>{
  const p=open();
  p.added[0].onerror();
  assert.equal(p.timers.length,1);
  assert.ok(p.timers[0].ms>0 && p.timers[0].ms<2000);
  p.timers.shift().run();
  assert.equal(p.added.length,2);
  const [first,next]=p.added;
  assert.ok(first.removed);
  assert.ok(next.src.startsWith(first.src+'&retry='));
  assert.equal(next.integrity,first.integrity);
  next.onload();
  assert.equal(p.timers.length,0);
  assert.equal(p.note.textContent,'');
  assert.equal(p.retry.hidden,true);
  assert.equal(p.reloads(),0);
});

test('a missing release falls back to the original modules once and stops on persistent failure',()=>{
  const p=open();
  for(const i of [0,1]){
    p.added[i].onerror();
    p.timers.shift().run();
  }
  const fallback=p.added[2];
  assert.equal(fallback.src,dataset.entry);
  assert.equal(fallback.integrity,undefined);
  fallback.onerror();
  assert.equal(p.timers.length,0);
  assert.equal(p.retry.hidden,false);
  assert.match(p.note.textContent,/try again/);
  assert.equal(p.reloads(),0);
  p.retry.onclick();
  assert.equal(p.reloads(),1);
});

test('offline failure waits for reconnection and a local preview runs the editable source',()=>{
  const p=open('campus.example',false);
  p.added[0].onerror();
  assert.equal(p.timers.length,0);
  assert.match(p.note.textContent,/offline/);
  assert.equal(p.retry.hidden,false);
  p.events.online();
  assert.equal(p.reloads(),1);
  for(const host of ['localhost','127.0.0.1','[::1]']){
    const dev=open(host);
    assert.equal(dev.added[0].src,dataset.entry);
    dev.note.textContent='WebGL 2 unavailable';
    dev.added[0].onload();
    assert.equal(dev.note.textContent,'WebGL 2 unavailable');
  }
});

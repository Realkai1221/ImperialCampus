import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const page=readFileSync(new URL('../web/index.html',import.meta.url),'utf8');
const script=page.match(/<script id="module-recovery">([\s\S]*?)<\/script>/)[1];

function open(sessionStorage){
  const entry={},note={},retry={hidden:true},timers=[];
  let reloads=0;
  runInNewContext(script,{
    sessionStorage,
    document:{
      querySelector:s=>{
        assert.equal(s,'script[type="module"][src]');
        return {addEventListener:(type,handler)=>{entry[type]=handler;}};
      },
      getElementById:id=>({'title-note':note,'retry-load':retry})[id]
    },
    setTimeout:(run,ms)=>timers.push({ms,run}),
    location:{reload:()=>{reloads++;}}
  });
  return {entry,note,retry,timers,reloads:()=>reloads};
}

test('the title retries missing modules twice, then leaves a working retry button',()=>{
  const values=new Map(),session={
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,value),
    removeItem:key=>values.delete(key)
  };
  for(const delay of [8000,24000]){
    const page=open(session);
    page.entry.error();
    assert.equal(page.retry.hidden,false);
    assert.equal(page.timers.length,1);
    assert.equal(page.timers[0].ms,delay);
    page.timers[0].run();
    assert.equal(page.reloads(),1);
  }
  const failed=open(session);
  failed.entry.error();
  assert.equal(failed.timers.length,0);
  assert.match(failed.note.textContent,/try again/);
  failed.retry.onclick();
  assert.equal(failed.reloads(),1);
  const ok=open(session);
  ok.entry.load();
  assert.equal(ok.retry.hidden,true);
  assert.equal(ok.timers.length,0);
  assert.equal(values.size,0);
});

test('disabled session storage cannot cause repeated reloads',()=>{
  const session={getItem(){throw Error('unavailable');},removeItem(){throw Error('unavailable');}};
  const page=open(session);
  page.entry.error();
  assert.equal(page.timers.length,0);
  assert.equal(page.retry.hidden,false);
  page.retry.onclick();
  assert.equal(page.reloads(),1);
  open(session).entry.load();
});

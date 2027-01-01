// Use the same landings as the guide. A point on the floor plan alone
// cannot distinguish the entrances to LT1 from the rooms beneath them.
import {places} from './guide.js';
import {studySearch} from './studyIndex.js';

const entries={
  Blackett:[
    ['blackett-foyer',null,'reception main entrance'],
    ['blackett-common',null,'student lounge'],
    ['blackett-cafe','Café by the red stair','tables'],
    ['blackett-lifts',null,'elevators'],
    ['blackett-side',null,'ramp'],
    ['blackett-229','229 · LT1 lower entrance','lecture theatre 1'],
    ['blackett-tables','Study tables by the windows','desks'],
    ['blackett-patio',null,'bikes courtyard'],
    ['blackett-upper'],
    ['blackett-lift-hall',null,'elevators'],
    ['blackett-lt1','327 · Lecture Theatre 1','LT1 upper entrance'],
    ['blackett-311','311 · Physics tutorials'],
    ['blackett-315','315 · Student Administration','office'],
    ['blackett-link','Link to Huxley','walkway'],
    ['blackett-study','168 · Study foyer'],
    ['blackett-lt2','113 · Lecture Theatre 2','LT2 booths'],
    ['blackett-lt3','112 · Lecture Theatre 3','LT3'],
    ['blackett-120',null,'quiet'],
    ['blackett-lower-lifts',null,'elevators'],
  ],
  Huxley:[
    ['huxley-foyer','Reception','main entrance queen’s gate'],
    ['huxley-lifts',null,'elevators'],
    ['maths-room','212 · Maths Common Room','mathematics'],
    ['clore','213 · Clore Lecture Theatre','LT'],
    ['computing-lab',null,'main'],
    ['computing-219a',null,'group study'],
    ['computing-219b',null,'group study'],
    ['computing-219c',null,'group study'],
    ['computing-social','221 · Computing social room','common'],
    ['computing-print',null,'printer'],
    ['computing-east',null,'computing'],
    ['computing-rear',null,'computing'],
    ['computing-projects',null,'project computing'],
    ['computing-225',null,'corner'],
    ['huxley-concourse','386 · Concourse','lounge'],
    ['huxley-upper',null,'elevators'],
    ['huxley-walkway','Walkway entrance','sherfield'],
    ['huxley-308'],['huxley-311'],['huxley-340'],['huxley-341']
  ],
  ...studySearch,
};
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
  .replace(/[^a-z0-9]+/g,' ').replace(/\b(lt|l|level|floor) *(\d)/g,(_,w,n)=>(w==='lt'?'lt':'l')+n)
  .replace(/\b(lift|stair|elevator)s?\b/g,'$1')
  .replace(/\b(lift|stair|elevator) ([0-6])\b/g,'$1 l$2')
  .replace(/\b([1-4]|[hs]?\d{3}) +([a-d])\b/g,'$1$2').trim();

const rooms=Object.entries(entries).flatMap(([building,list])=>list.map(([id,label,aliases=''])=>{
  const p=places.find(t=>t.id===id),name=label||p.name;
  const tokens=clean([building,'room',name,aliases,'level',p.level,'L'+p.level].join(' ')).split(' ');
  return {building,name,p,tokens,slug:clean(id)};
}));

// An exact number wins over a prefix (219 before 219A). Ties favour
// the floor that's open, then other floors of the same building.
export function findRooms(query,building,level){
  const search=clean(query),terms=search.split(' ').filter(Boolean);
  const weight=r=>(r.building===building?(level===r.p.level?3:2):0)
    +(r.slug===search?1:0)
    +4*terms.filter(t=>r.tokens.includes(t)).length;
  return rooms.filter(r=>terms.every(t=>r.tokens.some(w=>w.startsWith(t))))
    .sort((a,b)=>weight(b)-weight(a));
}

export function roomSearch(overlay,map,visit){
  const get=s=>overlay.querySelector('#'+s);
  const dlg=get('room-search'),open=get('map-search');
  if(!dlg?.showModal)return;
  const query=get('room-query'),results=get('room-results'),count=get('room-count');
  const render=()=>{
    const list=findRooms(query.value,map.plan?.title,map.level);
    const action=map.player?.preview?'preview':'visit';
    count.textContent=list.length?list.length+(list.length===1?' place':' places')+' · Select to '+action:
      'No matches. Try a room number, building or study area.';
    results.replaceChildren(...list.map(({building,p,name})=>{
      const b=document.createElement('button'),sub=document.createElement('small');
      b.textContent=name;
      sub.textContent=building+' · Level '+p.level;
      b.append(sub);
      b.onclick=()=>{dlg.close();visit(p.x,p.z,p);};
      return b;
    }));
    results.scrollTop=0;
  };
  open.hidden=false;
  open.onclick=()=>{
    query.value='';
    render();
    dlg.showModal();
    query.focus();
  };
  query.oninput=render;
  get('room-close').onclick=()=>dlg.close();
  dlg.onkeydown=e=>{
    e.stopPropagation();
    if(e.isComposing)return;
    if(e.key==='Escape'){
      e.preventDefault();
      dlg.close();
    }else if(e.key==='Enter'&&e.target===query){
      e.preventDefault();
      results.firstElementChild?.click();
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const next=e.key==='ArrowDown';
      if(e.target===query)(next?results.firstElementChild:results.lastElementChild)?.focus();
      else if(results.contains(e.target))
        ((next?e.target.nextElementSibling:e.target.previousElementSibling)||query).focus();
    }
  };
  return dlg;
}

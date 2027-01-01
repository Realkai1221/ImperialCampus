// Generate the light version of the in-game plans. It must still work if
// neither the GPU nor the application script can start. No map screenshots,
// external fonts, data files or client-side scripts are required by the page.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const template=new URL('floor_guide.html',import.meta.url);
const output=new URL('../web/floors/index.html',import.meta.url);
const escape=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>+n.toFixed(3);
const point=(x,y)=>fmt(x)+' '+fmt(y);

// The 2D plan painter uses rectangles, polygons and centred labels. Keep the
// same geometry and order here. Combine like fills to keep the page small.
function vectorContext(){
  const paths=[],tokens=[],labels=[];
  let kind='',points=[],badge,depth=0;
  function flush(){
    if(tokens.length)paths.push('<path '+kind+' d="'+tokens.join('')+'"/>');
    tokens.length=0;
  }
  function add(d,stroke=false){
    const style=stroke?'fill="none" stroke="'+g.strokeStyle+'" stroke-width="'+g.lineWidth+'"':'fill="'+g.fillStyle+'"';
    if(style!==kind)flush();
    kind=style;tokens.push(d);
  }
  function group(value){
    flush();paths.push('<g transform="'+value+'">');depth++;
  }
  const stack=[];
  const rect=(x,y,w,h)=>'M'+point(x,y)+'h'+fmt(w)+'v'+fmt(h)+'h'+fmt(-w)+'Z';
  const g={
    save(){stack.push(depth);},
    restore(){flush();const prev=stack.pop();while(depth>prev){paths.push('</g>');depth--;}},
    rotate(a){group('rotate('+fmt(a*180/Math.PI)+')');},
    translate(x,y){group('translate('+point(x,y)+')');},
    fillRect(...args){add(rect(...args));},
    strokeRect(...args){add(rect(...args),true);},
    beginPath(){points=[];badge=null;},
    lineTo(x,y){points.push(point(x,y));},
    closePath(){},
    roundRect(x,y,w,h,r){badge={x,y,w,h,r};},
    fill(){if(badge)badge.colour=g.fillStyle;else add('M'+points.join('L')+'Z');},
    stroke(){add('M'+points.join('L')+'Z',true);},
    measureText(s){
      // Reserve conservative text widths for the label overlap test. The
      // browser will fit the final vector glyphs to exactly this width.
      const size=parseFloat(g.font.split(' ')[1]);
      let em=0;
      for(const c of s)em+=/[mwMW]/.test(c)?.89:/[iltI .·]/.test(c)?.31:/[A-Z]/.test(c)?.691:.565;
      return {width:em*size};
    },
    fillText(text,x,y){
      const [weight,size]=g.font.split(' ');
      labels.push({...badge,text,x0:x,y0:y,weight,em:parseFloat(size),ink:g.fillStyle,width:g.measureText(text).width});
    },
    result(ids){
      flush();
      if(ids.length!==labels.length||stack.length||depth)throw Error('Incomplete plan');
      return paths.join('')+labels.map(({text,x,y,w,h,r,x0,y0,colour,weight,em,ink,width},i)=>{
        const id=ids[i][4];
        return '<a href="../#'+id+'" tabindex="-1"><rect x="'+fmt(x)+'" y="'+fmt(y)+'" width="'+fmt(w)+
          '" height="'+fmt(h)+'" rx="'+fmt(r)+'" fill="'+colour+'"/><text x="'+fmt(x0)+'" y="'+fmt(y0)+
          '" font-size="'+fmt(em)+'" font-weight="'+weight+'" textLength="'+fmt(width)+
          '" lengthAdjust="spacingAndGlyphs" fill="'+ink+'">'+escape(text)+'</text></a>';
      }).join('');
    }
  };
  return g;
}

function diagram(plan,level){
  const {x,y,w,h}=plan.levels[level];
  const g=vectorContext(),size=plan.title==='Library'?(level===6?1.01:1.42):(level===1?1.44:1.6);
  const hits=plan.paint(g,level,size,false);
  const label=plan.building+' · '+plan.levels[level].title;
  return '<svg class="floor" role="img" aria-label="'+escape(label)+'" viewBox="'+[x,y,w,h].map(fmt).join(' ')+
    '" text-anchor="middle" dominant-baseline="central">'+g.result(hits)+'</svg>';
}

// Each walk is listed on its departure level. Overlapping wings have
// different entrances even when they share a level number.
const notes={
  Library:[
    ['Enterprise Lab and lower stores','Use Wells Way for the Enterprise Lab. The stair down from the reading rooms reaches the stores on the other side.','enterprise'],
    ['Entrance and group study','From the entrance on Queen’s Lawn, follow the windows to the café. The steps and platform lift lead to the reader gates.','library-inside','library-wolfson'],
    ['Silent study','The central stair opens beside the computer desks. Follow the rear aisle past rooms 2B and 2C to the reading corner.','library-rooms','library-physics'],
    ['Physics and teaching rooms','The reading floor and the S303 teaching wing have separate approaches. Start in Sherfield on Level 3 for S303A and S303B.','library-scores'],
    ['Quiet desks and group rooms','The tea point is in group study. The Contemplation Room opens off the Wellbeing Room on the window side.','library-wellbeing','library-bridge'],
    ['Reading room, Blyth and SALC','Cross the bridge to the collections. For the music, art and seminar rooms, enter through the Blyth Gallery in Sherfield on Level 5.'],
    ['SALC mezzanine','The open stair rises from the middle of the seminar corridor. This drawing covers the upper landing and balcony only.']
  ],
  Sherfield:[
    ['h-bar and print room','The west stair leads to h-bar via a half landing. The east lift serves the separate print room entrance.'],
    ['Foyers and Queen’s Tower Rooms','The doors from Queen’s Lawn and Ayrton Road meet at the west foyer. Turn beside the stair for the dining rooms.','tower-rooms','great-hall','sherfield-bar'],
    ['Walkway and Great Hall','The common rooms face the Walkway. The hall at the west end is shown before redevelopment.','sherfield-dining'],
    ['Teaching rooms','The three lecture theatres open onto the south corridor. For the Library teaching wing, follow the passage by the west lifts.','sherfield-teaching','sherfield-link'],
    ['Student Space','Window seats, computer desks and group rooms surround the lounge. At the west end, steps lead to the stage level of Read.','student-space','sherfield-theatres'],
    ['Student services and Blyth Gallery','Cross from the west lifts to the gallery for Blyth and SALC. Read and Pippard show their earlier layout.','sherfield-services','blyth','salc']
  ]
};

export async function makeFloorGuide(world,places){
  const {studyMaps}=await import('../web/src/studyMaps.js');
  const {studyZones}=await import('../web/src/studyIndex.js');
  const rooms=new Map(places.map(p=>[p.id,p.name]));
  const link=(id,txt=rooms.get(id))=>{
    if(!rooms.has(id))throw Error('Unknown destination '+id);
    return '<a href="../#'+id+'">'+escape(txt)+'</a>';
  };
  const navigation=[],sections=[];
  for(const plan of studyMaps(world)){
    const key=plan.title,slug=key.toLowerCase(),buttons=[];
    for(const [l,zones] of studyZones[key].entries()){
      const id=slug+'-'+l,[title,note,...walks]=notes[key][l];
      const level=l===6?'Mezzanine':'Level '+l;
      buttons.push('<a href="#'+id+'" aria-label="'+key+' '+level+'">'+(l===6?'M':l)+'</a>');
      const routes=walks.map(w=>link(w+'-walk',rooms.get(w+'-walk').split(' · ').at(-1))).join('');
      const list=zones.map(({id})=>'<li>'+link(id)+'</li>').join('');
      sections.push(`<section id="${id}" class="${slug}" aria-labelledby="${id}-title">
  <div class="heading"><p>${plan.building} &nbsp; / &nbsp; ${level}</p><a href="#top">All floors ↑</a></div>
  <h2 id="${id}-title">${escape(title)}</h2>
  <p class="caption">${escape(note)}</p>
  <div class="content">
    <figure>
      <div class="diagram">${diagram(plan,l)}</div>
      <figcaption><span class="key">Shared</span><span class="key class">Teaching</span><span class="key lift">Lift</span><span class="key stair">Stairs</span><span class="north" style="--north:${fmt(plan.angle)}rad">North</span></figcaption>
    </figure>
    <div class="index">
      ${routes?'<h3>Guided walks</h3><div class="walks">'+routes+'</div>':''}
      <h3>Places on this floor</h3>
      <ul>${list}</ul>
    </div>
  </div>
</section>`);
    }
    navigation.push('<div><strong>'+key+'</strong>'+buttons.join('')+'</div>');
  }
  return readFileSync(template,'utf8').replace('<!-- navigation -->',navigation.join('\n')).replace('<!-- floors -->',sections.join('\n'));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  // Use the same campus and floor registrations as the walking tests.
  const {world,places}=await import('../tests/campusFixture.mjs');
  const html=await makeFloorGuide(world,places);
  mkdirSync(new URL('.',output),{recursive:true});
  writeFileSync(output,html);
  console.log('Wrote web/floors/index.html');
}

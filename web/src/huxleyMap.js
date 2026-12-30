// Display the walkable parts of the building in its own survey frame.
// The north arrow accounts for the bearing of Queen’s Gate. Destinations
// share the checked landings and headings in the campus guide.
import {TEAL,INK,LINE,labelWriter,roomPicker} from './indoorMap.js';
import {CLORE,MATHS,TOP,FOOT,TURN,STREET_DOOR,labU,labV,cornerLab} from './huxleyPlan.js';

const levels={
  2:{x:-4.6,y:-44.54,w:50,h:71.18},
  3:{x:4.9,y:-37.1,w:55.2,h:65.2},
};

// The Computing plan uses the same origin and scale as the lab furniture.
const labX=x=>-labV(x);
const lab=(x,y,e,f,id,name='',caption='')=>[labX(x),labU(y),labX(e),labU(f),id,name,caption];

// Horizontal coordinates are metres east of the entrance. Each zone
// supplies a safe way into the room, including above the Clore.
const lower=[
  [4.86,-8.36,8.26,-5.802,'computing-entrance',''],
  [4.86,-9.51,11.17,-8.36,'computing-entrance',''],
  [6.97,labU(317),9.57,-9.51,'computing-entrance',''],
  [-cornerLab.west,cornerLab.north,-cornerLab.east,cornerLab.south,'computing-225','225'],
  lab(104,111,126,317,'computing-west'),
  // The first matching room owns its shared threshold with 219.
  lab(126,172,318,317,'computing-social','221','Social'),
  lab(215,130,343,172,'computing-social'),
  lab(429,491,521,510,'computing-projects'),
  lab(364,510,521,582,'computing-projects','210','Quiet lab'),
  lab(447,289,521,491,'computing-rear','206'),
  lab(463,48,521,103,'computing-east'),
  lab(427,103,521,149,'computing-east'),
  lab(447,149,521,289,'computing-east','202'),
  lab(131.5,317,318,449,'computing-lab','219','Computing'),
  lab(343,149,447,172,'computing-lab'),
  lab(318,172,447,449,'computing-lab'),
  lab(239,449,263,505,'computing-219a'),
  lab(263,449,307,505,'computing-219b'),
  lab(307,449,334,505,'computing-219c'),
  lab(334,449,365,485,'computing-print'),
  lab(398,449,429,470,'computing-lab'),
  lab(429,449,447,491,'computing-lab'),
  [3.29,-5.802,12.96,5.89,'huxley-foyer','Reception'],
  [12.96,-.74,20.76,5.89,'clore-entry',''],
  [-CLORE.west,CLORE.u,-CLORE.east,CLORE.front,'clore','213','Clore'],
  [-MATHS.west,5.98,-MATHS.east,MATHS.end,'maths-room','212','Maths'],
  [-.49,-3.42,-STREET_DOOR,1.77,'huxley-doors',''],
  [-.14,-10.49,1.756,-3.42,'huxley-street-ramp',''],
];
const upper=[
  [7.74,-3.13,12.87,1.76,'huxley-upper',''],
  [8.68,1.76,12.87,5.26,'huxley-upper',''],
  [12.87,-.74,18.34,3.77,'huxley-upper',''],
  [18.34,-5.146,31.89,2.46,'huxley-concourse','386','Lounge'],
  [27.53,2.46,35,7.08,'huxley-ramp',''],
  [28.31,7.08,35,10.985,'huxley-walkway',''],
  [11.82,3.77,15.94,18.21,'huxley-341-door',''],
  [15.94,3.77,20.63,6.12,'huxley-tier',''],
  [15.94,6.12,27.34,18.13,'huxley-340','340',''],
  [13.93,18.21,27.34,24.98,'huxley-341','341',''],
  [31.89,-4.899,37.85,2.46,'huxley-east',''],
  [35,2.46,37.85,5.78,'huxley-turn',''],
  [35.361,-29.961,37.851,-4.899,'huxley-return',''],
  [37.851,-17.717,45.971,-15.221,'huxley-311-door',''],
  [45.971,-18.218,55.982,-3.51,'huxley-311','311',''],
  [37.5,-34.055,39.94,-29.961,'blackett-link',''],
  [37.851,-29.961,45.524,-27.011,'huxley-308-door',''],
  [43.661,-34.055,45.524,-29.961,'huxley-308-door',''],
  [45.524,-34.055,56.007,-18.441,'huxley-308','308',''],
];
const lift=[12.96,-2.3,18.34,-.62];
const stairs=[-FOOT,2.46,-TOP,5.89];
const zones=l=>[
  [...lift,l===2?'huxley-lifts':'huxley-upper',''],
  [...stairs,l===2?'maths-entry':'huxley-stairs',''],
  ...(l===2?lower:upper),
];
const doors={
  2:[[3.29,-.77,4.94,1],[9.46,5.99,1.12],[13.74,5.99,1.72],[18.042,5.99,1.18],[19.963,5.99,1.071],[20.33,7.01,1.83,1],
     [6.27,-5.802,1.7],[6.27,-8.36,1.7],[labX(146.7),labU(317),1.23],[labX(318),labU(301),1.26,1],
     [labX(247),labU(449),.966],[labX(287),labU(449),.966],[labX(320),labU(449),.966],
     [labX(104),cornerLab.door,1.26,1],[labX(126),cornerLab.cross,1.36,1],
     [labX(447),labU(159),1.34,1],[labX(447),labU(428),1.48,1],[labX(456),labU(289),.96],[labX(438),labU(491),1.286]],
  3:[[-TURN,7.08,1.51],[18.34,1.1,1.73,1],[15.94,5.079,1.607,1],[15.94,16.52,1.607,1],
     [38.724,-29.961,1.57],[14.982,18.21,1.592],[45.971,-16.418,1.585,1],[45.524,-32.388,1.585,1]],
};

// As on the floor, measure the angles of the desk ends from south.
const banks=[
  [17,0,360],[51,139,342],[51,18,77],
  [75,154,200],[75,209,236],[75,303,348],[75,12,81],
  [101,161,220],[101,323,351],[101,9,52],[101,59,83],
  [126,165,211],[126,34,84.7],[152,46.5,85.6],[177,54,86.2],[201,62.3,86.6],
];
function labDetails(g,rect,drawLine){
  const colour='#85acbf',angle=a=>(a+90)*Math.PI/180;
  for(const x of [1.835,5.417]){
    rect(x-.428,-41.614,.856,6.433,colour);
    rect(x-.428,-33.413,.856,2.661,colour);
  }
  for(const x of [251,285,320.5])rect(labX(x)-.387,labU(481)-.96,.774,1.92,colour);
  g.lineWidth=.49;g.strokeStyle=colour;
  for(const [r,from,to]of banks){
    g.beginPath();
    g.arc(labX(365.8),labU(315.5),labU(r)-labU(0),angle(from),angle(to));
    g.stroke();
  }
  for(const [y,start]of [[104,483],[146,473],[187,463],[228,463],[268,463],[317,463],[361,463],[405,463],[448,473],[486,453]]){
    rect(labX(start),labU(y)-.23,labX(518)-labX(start),.46,colour);
  }
  for(const [y,row]of [[156,[234,286]],[216,[156,207,288]],[267,[173,226,284]]]){
    const length=y===156?1.94:2.9;
    for(const x of row)rect(labX(x)-.41,labU(y)-length/2,.82,length,colour);
  }
  for(const x of [366,474])rect(labX(x),labU(533),3.8,.79,colour);
  rect(labX(438),labU(523),.79,4.05,colour);
  rect(labX(438),labU(570),5.59,.68,colour);
  // Glazed partitions and the diagonal double door into 219.
  for(const [x,z,e,f] of [[318,169,318,317],[126,317,318,317],[447,149,447,491],[447,289,521,289],
    [429,491,521,491],[239,449,334,449],[263,449,263,505],[307,449,307,505],[334,449,334,505]]){
    drawLine(labX(x),labU(z),labX(e),labU(f),.2,LINE);
  }
  g.beginPath();g.moveTo(9.57,labU(317));g.quadraticCurveTo(9.57,-13.12,11.17,-9.51);
  g.lineTo(9.35,-8.36);g.lineTo(9.35,labU(317));g.fillStyle='#fff';g.fill();
  drawLine(9.35,-8.36,11.17,-9.51,.53,TEAL);
}

export function huxleyMap(world){
  const entry=world.data.entrances?.find(e=>e.n==='Huxley Building');
  if(!entry||!world.huxleyLevels)return null;
  const angle=entry.a+Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
  const loc=({x,z})=>[c*(x-entry.x)-s*(z-entry.z),s*(x-entry.x)+c*(z-entry.z)];
  const options=[null,null,zones(2),zones(3)];
  function floor(p){
    const y=world.huxleyHeight(p.x,p.z,p.y);
    if(y==null || p.y<y-.38 || p.y>y+1.08)return 0;
    const [x,z]=loc(p);
    if((x< -STREET_DOOR&&z>=cornerLab.south) || (x>28 && z>7.095))return 0;
    return y>2.55?3:2;
  }
  function paint(g,l,size,mini){
    const plan=options[l];
    const rect=(x,z,w,h,col)=>{g.fillStyle=col;g.fillRect(x,z,w,h);};
    const box=([x,z,e,f],col)=>rect(x,z,e-x,f-z,col);
    const drawLine=(x,z,e,f,w,col)=>{
      g.beginPath();g.moveTo(x,z);g.lineTo(e,f);g.lineWidth=w;g.strokeStyle=col;g.stroke();
    };
    g.lineJoin='round';
    for(const [x,z,e,f] of plan)rect(x-.16,z-.16,e-x+.32,f-z+.32,LINE);
    for(const area of plan.slice(2)){
      box(area,area.length>6?'#bfdce9':'#ffffff');
      if(area.length>6&&!area[4].startsWith('computing-')){
        const [x,z,e,f]=area;
        g.strokeStyle=LINE;g.lineWidth=.219;g.strokeRect(x,z,e-x,f-z);
        if(area[5]==='341'){
          rect(x+1.433,z+1.44,e-x-3.275,.432,'#86adbd');
          rect(x+1.433,f-1.873,e-x-3.275,.432,'#86adbd');
          rect(e-2.167,z+1.44,.434,f-z-2.88,'#86adbd');
        }else if(area[5]!=='386'&&area[5]!=='212'){
          for(let a=z+1.4;a<f-1.3;a+=1.01){
            for(const d of [x+.883,(e+x)*.5+.526])rect(d,a,(e-x)*.5-1.411,.167,'#90b1c4');
          }
        }
      }
    }
    box(stairs,'#f9dfab');
    for(let a=21.21;a<27.52;a+=.451)drawLine(a,2.46,a,5.89,.125,'#b9914d');
    box(lift,TEAL);
    for(const x of [14.313,17.328])rect(x-.59,-2.085,1.18,1.1,'#85cabd');
    if(l===2){
      labDetails(g,rect,drawLine);
      rect(7.68,-5.64,1.29,5.841,'#709eac');
      rect(7.693,-.588,2.083,1.107,'#709eac');
      rect(.219,-9.89,1.207,6.21,'#e1e9e7');
    }else{
      rect(33.961,8.241,7.61,2.45,'#dae7eb');
      rect(14.27,4.117,1.645,1.916,'#e7c07e');
      for(const z of [-26.15,-22.14])rect(-z-.514,-4.297,1.023,2.58,'#79afaf');
    }
    for(const [x,z,w,vertical]of doors[l])rect(x-(vertical?.267:w*.5),z-(vertical?w*.5:.267),vertical?.534:w,vertical?w:.534,TEAL);
    if(mini)return;
    // Measure the labels in plan units so a tap at either end of a word
    // lands in the right room, even outside a wall on the smaller plans.
    const compact=size>3,labels=[];
    const text=labelWriter(g,size,labels);
    for(const [a,b,e,f,id,name,sub]of plan.slice(2)){
      if(!name)continue;
      const x=(a+e)*.5,z=(b+f)*.5;
      if(id==='huxley-foyer')text(id,name,x,1.686,.756);
      else if(sub&&!compact){
        text(id,name,x,z-size*.515,1.04);
        text(id,sub,x,z+size*.503,.75,INK,500);
      }else text(id,name,x,z,1.04);
    }
    text(l===2?'huxley-lifts':'huxley-upper','Lifts',15.61,-4.113,.76,TEAL);
    if(l===2) {
      const gate=compact?-1.67*size:-1.118;
      if(!compact)for(const [x,letter]of [[251,'A'],[285,'B'],[320.5,'C']]){
        text('computing-219'+letter.toLowerCase(),letter,labX(x),labU(480),.57);
      }
      text('computing-entrance','Lab doors',compact?.6:3.84,-13.48,.78,TEAL);
      text('huxley-doors','Queen’s',gate,4.724,.686);
      text('huxley-doors','Gate',gate,4.724+.8*size,.686);
      text('maths-entry','To L3',24.195,4.187,.736);
    }else {
      text('huxley-stairs','To L2',24.191,4.129,.72);
      text('huxley-walkway','Walkway →',38.552,9.502,.777,TEAL);
      text('huxley-east',compact?'East':'East wing',36.521,-1.97,.745);
      text('blackett-link','↑ Blackett',compact?34.5:36.492,-35.46,.78,TEAL);
    }
    return labels;
  }
  return {title:'Huxley',building:entry.n,legend:true,floor,loc,angle,levels,paint,destination:roomPicker(options)};
}

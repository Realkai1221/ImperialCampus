// Plan boxes are [south, north, west, east]. A view can be just
// outside its box, e.g. looking through a door into a practice room.
export function libraryGuide(level){
  const b=level(0),g=level(1),two=level(2),three=level(3);
  const four=level(4),five=level(5);
  b('enterprise-lab','Imperial Enterprise Lab',[6.523,-35.637,6.482,-28.814,-.082],
    'Come down from Wells Way for the shared desks. The main library’s back stair leads to a separate store.','elab',
    [2.44,9.31,-35.76,-20.45],'Enterprise Lab','co-working coworking e lab desks','study',4);
  b('elab-studio','Enterprise Lab · The Studio',[10.238,-29.508,14.87,-32.561,-.12],
    'The presentation room opens off the far side of the shared work area. Its position here is approximate.','elab',
    [9.31,15.52,-35.65,-26.74],'Studio','events');
  b('elab-meeting','Enterprise Lab · Meeting room',[10.124,-24.535,13.13,-22.982,-.129],
    'The meeting table faces a wall display across the room.','elab',[9.32,15.52,-26.74,-20.42],'Meeting','boardroom');
  b('elab-library','E-Lab Library',[1.482,-24.431,-1.81,-21.109,-.14],
    'Look across the reading table towards the bookcase. The phone booth stands at the end of the shelves.','elab',
    [-4.5,2.44,-26.727,-20.419],'Books','enterprise lab books');
  b('elab-corner','Enterprise Lab · Chillout corner',[1.553,-29.551,-3.363,-30.888,-.108],
    'Low seats and the bookshelves make a quieter corner at the edge of the open desks.','elab',
    [-4.5,2.44,-35.73,-26.727],'Chillout','lounge');
  b('library-stores','Lower stores',[-21.691,-39.736,-20.171,-34.742,-.05],
    'This is an interpretation of the lower floor. You can walk to the back stair past the screened shelves.','libAccess',
    [-31.76,-4.51,-45.59,-21.44],'Lower stores','basement back stair','support',3);

  g('library-steps','Entrance steps',[-.469,-8.691,-9,-8.69,.055,-.582],
    'Six steps lead up to the welcome area. There’s a platform lift alongside, and a level path follows the window to the café.','libAccess',
    [-5.06,5.05,-12.24,-4.909],'Entrance','doors main ramp platform','link',3);
  g('library-cafe','Library Café',[-17.278,-7.822,-26.703,-9.409,-.048,-.582],
    'Walk between the window stools and counter. Above the café, the same curved corner belongs to the reading floors.','libAccess',
    [-38.41,-16,-11.74,-4.91],'Café','coffee','study',4);
  g('library-gates','Welcome and reader gates',[-6.852,-9.859,-11.2,-12.2,-.07],
    'Take the wide opening between the gates. The Information Hub is just beyond them.','libPhotos',
    [-16,-4.771,-14.111,-7.23],'Welcome','reception entrance access','link',3);
  g('library-hub','Information Hub',[-8.604,-15.516,-13.124,-15.693,-.071],
    'Follow the curve of the white counter. Turn towards the computers for the Wolfson Suite.','libPhotos',
    [-15.93,-9.395,-17.407,-14.13],'Hub','help desk self issue returns');
  g('library-ict','ICT Service Desk',[-19.588,-22.935,-22.351,-20.468,-.129],
    'The help desk sits by the stair. From this side of the landing, the group tables extend towards Imperial College Road.','library',
    [-24.181,-19.3,-23.97,-17.73],'ICT','it support');
  g('library-group','Group study tables',[-29.579,-24.436,-34.771,-31.696,-.106],
    'Pass the circular tables, curved booths and glazed rooms under the exposed services.','libPhotos',
    [-38.405,-20.64,-41.279,-12.08],'Group study','desks pods level 1','study',4);
  for(let j=0;j<4;j++){
    const x=-7.048-j*5.096,n='1'+'ABCD'[j];
    g('library-'+n.toLowerCase(),'Study room '+n,[x+(j%2?.927:-.774),-46.709,x+(j%2?-.782:.676),-49.504,-.224],
      'Look through the glazed front towards the six places and the wall display. The room letters follow the row by the back stair.','library',
      [x-2.547,x+2.547,-51.97,-45.676],n,'group study');
  }
  g('library-wolfson','Wolfson Suite',[-3.852,-16.157,6.24,-18.264,-.09],
    'Follow the computer banks to the cross aisle. Turn left for the two training rooms and the finance terminals.','library',
    [-4.495,21.481,-38.927,-12.27],'Wolfson','computer suite centre pcs study desks priority','study',4);
  g('library-finance','Business and Finance Zone',[14.442,-42.156,12.258,-44.865,-.196],
    'Eleven Bloomberg terminals line the far side of the computer suite. Look for the wide screens and coloured keyboards.','finance',
    [-4.49,21.413,-48.19,-39.313],'Finance','bloomberg terminals business','study',2);
  g('library-assistive','Assistive Technology Room',[3.426,-35.213,-2.95,-35.213,-.081],
    'The enclosed computer room has adjustable workstations and clearance beside the desks.','support',
    [-4.493,4.411,-39.231,-32.453],'Assistive','accessible adjustable desks');
  for(let j=0;j<2;j++){
    const z=-25.801-j*7.162;
    g('library-training-'+(j+1),'Training Room '+(j+1),[10.682,z+2.718,18.491,z-.632,-.124],
      'Turn off the Wolfson Suite into a glazed classroom. The outer aisle runs along the ends of the computer desks.','library',
      [9.384,21.478,z-3.58,z+3.58],'Training '+(j+1),'ict computer suite');
  }

  two('library-silent','Silent study · Level 2',[-22.007,-25.676,-30.002,-33.544,-.109],
    'The glazed phone lobby opens onto silent study. Follow the cross aisle to the adjustable desks and blue carrels.','silent',
    [-38.39,-23.77,-38.482,-19.353],'Silent study','carrels priority desks height adjustable','study',4);
  two('library-docks','Docks and computers',[-26.72,-10.676,-21.266,-11.182,-.109],
    'Look along the PC rows towards the laptop docks by the windows.','silent',
    [-31.19,-14.581,-18.37,-5.052],'Computers','laptop pc workstations','study',3);
  two('library-204','204 · Training Room 3',[-5.496,-14.21,-10.337,-6.97,-.147],
    'Turn in from the east aisle. The teaching screen faces the long rows of computers.','library',
    [-13.175,-4.5,-15.517,-4.944],'204','ict pc classroom');
  two('library-2a','Study room 2A',[-33.042,-42.685,-37.067,-43.612,-.142],
    'The largest of the three bookable rooms sits in the corner behind the back stair.','library',
    [-38.38,-31.554,-46.858,-38.506],'2A','group study');
  for(const [n,l,r,u]of [['2B',-24.824,-17.989,-18.751],['2C',-17.989,-12.786,-13.547]]){
    two('library-'+n.toLowerCase(),'Study room '+n,[u,-40.921,(l+r)/2,-43.047,-.199],
      'Find this room along the short glazed frontage beside the rear aisle. Its position within the cluster is approximate.','library',
      [l,r,-44.95,-39.76],n,'group study');
  }
  two('library-books','Books and reading corner',[-11.766,-48.997,-16.934,-49.131,-.093],
    'Turn back towards the shelves for mathematics and the early science classes. The reading corner is beside the west windows.','library',
    [-18.396,-10.761,-51.989,-46.25],'Books','mathematics astronomy shelves');
  three('library-physics','Physics shelves',[-15.466,-30.188,-32.4,-49.501,-.051],
    'Look across the physics collections towards the west reading room. Readers reach this floor by the central lift and stairs.','library',
    [-18.53,-11.913,-39.688,-31.89],'Physics','books collections shelves','study',2);
  three('library-reading','West reading room',[-19.76,-49.112,-10.076,-47.511,-.111],
    'The west reading tables sit beyond the long book ranges. The narrow aisle across the ends leads back to the stair.','silent',
    [-24.279,-4.521,-51.925,-41.215],'West reading','collections study','study',3);
  three('library-windows','Silent study · Level 3',[-36.049,-29.373,-35.149,-20.34,-.117],
    'The window carrels face Imperial College Road. Short screens divide the continuous bench into individual places.','silent',
    [-38.385,-19.151,-39.422,-18.466],'Silent study','carrels computers priority adjustable','study',4);
  three('library-3a','Study room 3A',[-33.046,-46.661,-37.23,-46.079,-.106],
    'Walk round the end of the stair enclosure to the study room in the south-west corner.','library',
    [-38.41,-31.544,-51.948,-41.379],'3A','group study');
  three('library-east','East window study',[-27.58,-10.458,-30.794,-13.731,-.102],
    'The small glass-fronted rooms sit just inside the window aisle.','silent',
    [-31.511,-13.115,-17.368,-4.954],'Window study','silent east','study',2);
  three('library-link','Link from Sherfield',[16.61,-13.93,22.098,-13.74,-.055],
    'Approach the teaching rooms from Sherfield Level 3. The reading floor on the far side of the wall has a separate entrance.','link',
    [-4.449,21.483,-16.58,-11.208],'Sherfield','teaching doors corridor','link',3);
  for(const [code,l,r,b,t,x,z,u,v]of [
    ['S303A',11.51,19.467,-39.457,-29.784,13.329,-33.288,16.631,-39.418],
    ['S303B',4.416,11.51,-40.315,-30.641,10.721,-33.767,9.76,-41],
    ['312',.228,4.416,-40.865,-31.107,3.93,-34.731,2.235,-39.435],
    ['313',1.694,7.896,-24.478,-16.733,6.937,-18.538,4.596,-22.825],
    ['315',7.896,14.108,-24.478,-16.733,13.143,-18.538,10.807,-22.825],
    ['316',-4.48,-.251,-43.925,-36.98,-.819,-39.338,-3.442,-42.588],
    ['318',-4.48,-.251,-36.98,-29.93,-.831,-32.321,-3.414,-35.421],
  ]){
    three('asl-'+code.toLowerCase(),'ASL '+code,[x,z,u,v,-.109],
      code.startsWith('S')?'The classroom door follows the angled wall of the teaching block. Reach it through the link from Sherfield.':
        'The numbered classrooms open off the Sherfield teaching wing. The room positions and fittings here are estimated.','link',
      [l,r,b,t],code,'teaching seminar classroom '+code.replace('S',''),'class',code.startsWith('S')?3:1);
  }

  four('library-wellbeing','Wellbeing Room',[-15.511,-10.943,-14.087,-7.075,-.129],
    'The low sofas, games cupboard and book display surround the window side of the room. Go through the second door for the quieter space.','wellbeing',
    [-18.554,-12.442,-14.971,-4.935],'Wellbeing','games rest sofa wellbeing room','study',3);
  four('library-contemplation','Contemplation Room',[-10.891,-10.941,-6.611,-7.397,-.163],
    'Inside the Wellbeing Room, the inner doorway leads past the shoe cubbies to a space with window shades and mats.','library',
    [-12.439,-4.52,-14.976,-4.937],'Quiet','prayer wellbeing');
  four('library-chemistry','Chemistry and geology',[-19.294,-30.266,-23.335,-39.973,-.101],
    'Follow the long shelf ends for the chemistry and earth science collections. Round the end for the map drawers.','library',
    [-31.241,-19.674,-39.392,-31.136],'Chemistry','books shelves geology collections');
  four('library-maps','Map collection',[-6.789,-44.036,-8.718,-47.056,-.248],
    'Two sets of flat drawers face the map table. The teaching rooms are back through the opening by the main aisle.','library',
    [-10.074,-4.518,-50.185,-43.49],'Maps','books geology maps');
  four('library-assistive-four','Assistive Technology · Level 4',[-21.21,-26.729,-27.851,-28.473,-.118],
    'Four adjustable desks face the wall of this quiet room. Its position near the computer desks is estimated.','support',
    [-30.603,-20.38,-29.637,-25.625],'Assistive','accessible adjustable desks','study',2);
  four('library-whisper','Quiet desks · Level 4',[-32.131,-15.583,-22.418,-16.921,-.119],
    'Cross the central aisle for the computers, individual desks and the study benches near the south windows.','library',
    [-38.399,-19.681,-30.115,-5.103],'Study desks','whisper whispering books computers pc window','study',3);
  four('library-pods','Level 4 group study',[2.78,-41.591,9.85,-44.674,-.12],
    'The large northern room has group tables and curved booths. Walk towards the windows for the smaller study pods.','libPhotos',
    [-4.445,21.4,-48.18,-30.77],'Group study','pods group work booths table','study',4);
  four('library-tea','Tea point',[1.402,-41.621,-3.382,-45.681,-.118],
    'The tea point sits at the corner of the shared tables near the glazed screens.','library',
    [-4.45,2.332,-48.18,-42.081],'Tea','kitchen hot water');
  for(const [code,name,x,z,tx,tz,a,b,c,d]of [
    ['401','Seminar room',16.232,-22.624,18.543,-15.2,15.293,21.419,-23.337,-11.21],
    ['402','Lecture theatre',14.282,-22.604,11.819,-13.891,8.718,15.293,-23.337,-11.21],
    ['408','Meeting room',3.237,-16.58,5.78,-14.371,2.636,8.716,-17.536,-11.214],
    ['4A','Study room',3.813,-25.764,7.411,-27.071,2.636,8.716,-28.763,-23.222],
    ['4B','Study room',3.773,-21.858,7.531,-20.822,2.636,8.716,-23.222,-17.534]
  ])four('library-'+code.toLowerCase(),code+' · '+name,[x,z,tx,tz,-.107],
    code.startsWith('4')&&code.length===2?'The group room faces the inner passage. The larger seminar rooms are around the corner.':
    'The corridor from group study leads into the north teaching suite. The room fits the public plan, with an estimated desk layout.','library',
    [a,b,c,d],code,'teaching group study','class',2);

  five('library-bridge','Reading room bridge',[-11.064,-34.957,-25.007,-33.494,-.091],
    'Cross the timber bridge between the glass rails. The opening on either side looks down into Level 4.','library',
    [-18.4,-11.45,-38.305,-31.594],'Bridge','skylight study','link',4);
  five('library-engineering','Engineering books',[-25.663,-28.33,-23.008,-39.003,-.065],
    'The tall shelves lead towards the west windows. The reading room continues beyond the ends of the cases.','library',
    [-31.162,-19.617,-40.18,-23.978],'Engineering','books shelves study');
  five('library-tables','Reading tables',[-34.87,-30.226,-35.473,-43.156,-.091],
    'Two long runs of tables follow the south windows. The inner aisle runs back to the stair and lift lobby.','library',
    [-38.377,-32.126,-49.713,-7.428],'Reading tables','whispering window seats desks','study',3);
  five('library-scores','Music scores',[-6.831,-45.638,-9.069,-49.546,-.186],
    'The display shelves hold music scores. Look for the task lights and reading places beside them.','library',
    [-10.988,-4.504,-51.933,-45.047],'Scores','music books shelves');
  five('library-bay','Glazed study bay',[-10.591,-41.484,-6.218,-39.253,-.173],
    'A glass return screens these desks from the cross aisle. The music shelves are on the other side.','library',
    [-11.267,-4.519,-44.917,-38.05],'Study bay','desk windows');
  five('library-computers','Window computers',[-14.12,-8.322,-18.847,-5.909,-.153],
    'These computers look towards Queen’s Lawn. Turn away from the windows for the print station.','library',
    [-23.828,-5.468,-10.755,-5.042],'Computers','pc printing printers','study',2);

  five('blyth-centre','Blyth Centre',[20.564,-16.698,6.119,-16.542,-.056],
    'Enter through the gallery from Sherfield. The practice corridor has smaller upright piano rooms on one side and the larger rooms opposite.','blyth',
    [-4.434,21.479,-17.53,-15.391],'Blyth Centre','music art practice sherfield','link',4);
  five('blyth-studio','Blyth art studio',[-3.738,-18.499,-1.566,-21.991,-.15],
    'The studio occupies the end of the practice corridor. Its working layout of easels and tables is an interpretation.','blyth',
    [-4.498,2.394,-23.509,-17.529],'Art','arts music painting');
  for(let n=1;n<=8;n++){
    const l=21.48-n*25.98/8;
    five('blyth-'+n,'Blyth · Practice room '+n,[l+.87,-14.734,l+2.285,n%2?-13.63:-12.84,-.271],
      'An upright piano faces the narrow window bay. The cases, keys, pedals and sound panels are modelled individually.','blyth',
      [l,l+25.98/8,-15.387,-11.182],String(n),'sherfield music piano');
  }
  for(const [n,l,r]of [[9,8.938,15.345],[10,2.396,8.938]]){
    five('blyth-'+n,'Blyth · Practice room '+n,[l+1.082,-18.599,l+4.065,-21.772,-.18],
      'Look past the music stand towards the grand piano. This is one of the two larger rooms across the corridor.','blyth',
      [l,r,-23.518,-17.536],String(n),'sherfield music grand piano');
  }
  five('salc','Seminar and Learning Centre',[20.733,-33.313,3.21,-33.637,-.082],
    'The gallery leads into a long central aisle with seminar rooms on both sides. A stair rises through the middle of the atrium.','salc',
    [-4.468,21.448,-35.384,-31.524],'SALC','atrium sherfield entrance','link',4);
  const seminar=(n,rect,x,z,tx,tz)=>{
    five('salc-'+n,'SALC '+n,[x,z,tx,tz,-.129],
      n>=8&&n!==10?'The two smaller rooms open off the short turn at the far end of the atrium.':
      'Follow the side aisle to the teaching wall. The public plan shows the room outline. The table arrangement is approximate.','salc',
      rect,String(n),'seminar learning centre teaching classroom sherfield','class',2);
  };
  const east=[-4.5,-.22,3.921,9.172,14.412,21.48],west=[1.936,8.402,14.813,21.48];
  for(const [i,n]of [3,4,1,2,10].entries()){
    const l=east[i],r=east[i+1];
    seminar(n,[l,r,-31.519,-23.538],i===1?l+1.013:r-1.015,-30.185,(l+r)/2,-24.087);
  }
  for(let j=0;j<3;j++){
    const l=west[j],r=west[j+1];
    seminar(j+5,[l,r,-48.238,-35.383],l+1.062,-36.42,(l+r)/2,-45.413);
  }
  seminar(8,[-2.682,1.936,-48.241,-41.89],-1.843,-43.187,.808,-47.45);
  seminar(9,[-2.682,1.936,-41.89,-35.383],-2.204,-36.728,.732,-40.999);
  level(6)('salc-mezzanine','SALC mezzanine',[-3.455,-33.485,3.388,-33.465,-.153],
    'Look back down the atrium stair. Only the landing and passage above the seminar rooms are represented on this level.','salc',
    [-4.1,20.81,-36.91,-24.263],'SALC mezzanine','level 6 atrium sherfield','link',4);
  for(let l=1;l<=5;l++){
    level(l)('library-lifts-'+l,'Library lifts · Level '+l,[-12.097,-28.578,-10.6,-28.17,.003],
      'Use E or the on-screen lift control at either door to choose a reading floor. The back stair continues down to the lower stores.','libAccess',
      [-12.023,-4.502,-31.755,-24.685],'Lifts','elevators','lift',3);
    level(l)('library-stair-'+l,'Main stair · Level '+l,[-15.329,-24.386,-15.1,-19.39,l===5?-.265:.063],
      l===5?'The central stair ends here. Turn past the lift lobby for the reading bridge.':
        'Follow the timber treads round the half landing. The glass rails overlook the lobby on both sides.','libAccess',
      [-18.593,-11.802,-22.792,-17.45],'Stairs','steps','stair',2);
  }
}

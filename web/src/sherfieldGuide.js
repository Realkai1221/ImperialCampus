// In this frame +u points west along the Walkway. The entrance to the
// library teaching wing and the gallery occupy different levels.
import {lectureRooms,breakoutRooms} from './studyPlan.js';

export function sherfieldGuide(level){
  const b=level(0),g=level(1),two=level(2),three=level(3),four=level(4),five=level(5);
  b('h-bar','h-bar',[142.32,-5.83,156,-7.12,-.12],
    'Descend the west stair and turn along the booths. The service counter is around the corner on the left.','bar',
    [140,164.42,-9.221,-2.113],'h-bar','hbar pub booths kokoro bar restaurant','study',4);
  b('kokoro','Kokoro at h-bar',[145.55,-8.219,145.74,-11.829,-.1],
    'Walk past the café tables to the counter. Look across the room towards the long bar and the polished metal taps.','bar',
    [140,153.512,-15.96,-9.224],'Kokoro','hbar food counter dining','study',3);
  b('h-bar-counter','Long bar',[154.364,-10.645,157.801,-14.099,-.093],
    'The bar turns along the back of the room. Look under the shelves for the glass washers and stacked crockery.','bar',
    [153.52,164.41,-15.973,-9.222],'Bar','hbar drinks');
  for(const [n,l,r,x,t]of [['A',131.46,138.01,136.35,134.61],['B',138.01,147.919,139.153,144.648]]){
    b('h008'+n.toLowerCase(),'H008'+n+' · h-bar meeting room',[x,-18.606,t,-20.75,-.233],
      'A side passage beyond the west stair leads to two meeting rooms. Their precise positions are estimated.','meetings',
      [l,r,-22.44,-17.92],'008'+n,'meeting hbar rooms boardroom 008'+n,'class');
  }
  b('sherfield-print','024 · Print room',[58.312,-7.926,59.68,-12.377,-.203],
    'The east lift comes down to the print-room lobby. This wing has its own stair and is separate from h-bar.','print',
    [56.91,62,-18.65,-5.12],'Print 024','printing service point 24','support',3);
  b('sherfield-lower','West basement',[126.648,-6.612,143.38,-6.78,-.085],
    'The half landing above has a short platform lift to the foyer. There are steps between that landing and the bar.','shAccess',
    [111.012,131.34,-9.35,-5.11],'West stair','lower bar stairs','stair',2);
  g('sherfield-west','West foyer',[120.2,-16.28,114.96,-12.09,.124],
    'Look past the stair towards the Queen’s Tower Rooms. The double lifts are on the far side of the stair.','shAccess',
    [117.2,125.051,-21.396,-12.494],'Foyer','plaza main entrance','link',3);
  g('sherfield-ayrton','Ayrton Road doors',[119.714,-12.96,119.92,1.674,-.091],
    'The doors opposite the lawn open under the long north elevation. Continue straight ahead to Ayrton Road.','shAccess',
    [118.503,121.423,-8.62,2.691],'Ayrton','rear north exit entrance','link',2);
  g('sherfield-cloakroom','Cloakroom',[135.686,-11.389,141.55,-17.662,-.121],
    'Follow the short passage beside the west foyer. The counter looks into the rails and numbered bays.','shAccess',
    [135.299,147.875,-21.31,-10.926],'Cloakroom','coats');
  g('sherfield-platform','Platform to h-bar',[130.26,-8.23,130.37,-12.25,-.224],
    'Take the short platform to the half landing or follow the west stair. The final thirteen steps lead down to the bar.','shAccess',
    [129.18,131.39,-15.82,-11.386],'Platform','west lift hbar stairs','lift');
  g('queens-tower-rooms','Queen’s Tower Rooms',[103.561,-15.42,85.794,-18.216,-.069],
    'An event setting fills the long room. Tracks over the centre aisle show where it can divide into smaller dining spaces.','qtr',
    [65.11,111,-21.389,-10.119],'Queen’s Tower Rooms','qtr dining banquet dinner rasoi hall','study',4);
  g('rasoi','Rasoi counter',[68.714,-12.684,65.871,-11.625,-.166],
    'The servery is at the eastern end of the room. Turn back towards the tables to look along the line of curtains.','qtr',
    [65.114,70.819,-14.926,-10.121],'Rasoi','qtr lunch food');
  g('sherfield-waiting','East waiting area',[44.111,-12.54,31.47,-14.443,-.145],
    'The east lobby has seating along the wall and desks by the corridor. The lift here also goes down to the print room.','shAccess',
    [26.674,45.27,-16.869,-10.799],'East lobby','lounge reception','support',2);
  two('sherfield-junior','Junior Common Room',[42.71,-9.524,30.06,-11.362,-.093],
    'The dining room connects the east lift lobby to the Walkway. Follow the tables to the east end.','jcr',
    [23.63,48.096,-17.78,-7.22],'Junior Common Room','jcr dining bakery','study',3);
  two('sherfield-senior','Senior Common Room',[78.713,-9.492,88.644,-8.638,-.106],
    'Look through the dining area towards the west doors. Both ends connect to the lift lobbies in this reconstruction.','scr',
    [61.061,94.225,-15.472,-7.134],'Senior Common Room','scr dining restaurant','study',3);
  two('sherfield-gallery','Lawn gallery',[66.586,-19.925,81.601,-17.686,-.11],
    'Follow the windows overlooking the lawn. The route passes behind the dining rooms and opens into the Great Hall foyer.','shAccess',
    [23.608,94.222,-22.423,-17.816],'Lawn gallery','windows lounge');
  two('sherfield-registration','Great Hall foyer',[108.97,-16.721,97.012,-13.095,-.133],
    'The registration tables are a temporary event layout. Follow the broad side passage towards the entrances to the hall.','hall',
    [94.294,111.186,-21.91,-8.312],'Registration','reception event foyer','link',2);
  two('great-hall','Great Hall',[144.91,-20.844,159.847,-12.079,.052],
    'The scene shows the hall before redevelopment. Walk under the timber ceiling to the steps at either end of the stage.','hall',
    [131.428,164.428,-22.416,-3.161],'Great Hall','historic stalls auditorium pre redevelopment','class',4);
  two('great-hall-gallery','Great Hall · Gallery',[134.9,-12.792,160.91,-12.75,-.026,5.51],
    'From the raised rear gallery look down the aisle towards the blue curtains. The tiered seating here is a historic arrangement.','hall',
    [131.446,141.994,-19.424,-7.214],'Gallery','balcony auditorium');
  two('great-hall-stage','Great Hall · Stage',[162.12,-12.4,139.79,-12.789,-.045,4.672],
    'Look back across the rows of blue seats to the gallery. Short side stairs return to the stalls.','hall',
    [160.531,164.406,-20.41,-5.182],'Stage','lecture auditorium');
  two('sherfield-stair','Foyer stair',[117.32,-17.18,114.5,-10.35,.066],
    'The stair has a glazed inner rail. Follow the turn down to the lawn entrance and the dining rooms.','shAccess',
    [112.063,117.195,-13.782,-7.815],'Stairs','steps','stair',2);

  for(const {n,l,r} of lectureRooms){
    const x=(l+r)*.5;
    three('sherfield-'+n,n+' · Lecture theatre',[x,-9.112,x-1,-16.009,-.147,7.899],
      'The rear aisle overlooks the teaching wall. Go down the shallow steps between the banks of seats or use the ramp at the side.',n,
      [l,r,-16.202,-8.361],String(n),'lt lecture theatre business school classroom','class',4);
  }
  for(const [n,l,r,x,z,a,c]of [
    [309,76.45,86.8,77.59,-5.135,83.16,-3.36],[311,57.95,68.25,59.128,-3.919,67.32,-3.671],
    [312,47.65,57.95,49.181,-5.147,56.95,-3.82],[319,43,53.3,52.113,-19.109,43.143,-20.311],
    [320,53.3,63.6,54.19,-20.589,62.396,-21.1]
  ])three('sherfield-'+n,n+' · Teaching room',[x,z,a,c,-.099],
    'The movable tables face the teaching wall. Compare the screens, notice boards and individual window bays with the room photographs.',
    n===309?'teaching':n,[l,r,z< -12?-22.44:-5.878,z< -12?-18.678:-2.12],String(n),'classroom business school','class',2);
  three('sherfield-313','313 · Computer suite',[33.102,-4.012,25.301,-3.324,-.115],
    'The doorway opens midway along the narrow room. The banks of computers run to either side.','finance',
    [23.615,42.597,-5.878,-2.121],'313 · PCs','business school bloomberg computers');
  three('sherfield-318','318 · MBA Lounge',[33.21,-19.388,27.514,-21,-.127],
    'Turn off the south corridor opposite the theatre. Low sofas and shared tables extend along the windows.','teaching',
    [23.626,43,-22.425,-18.676],'MBA Lounge','business school seats booths');
  three('sherfield-breakout','Breakout tables',[81.801,-17.45,86.034,-21.196,-.134],
    'Look up at the open hexagons above the tables. These study places are directly opposite the 323 and 324 theatre entrances.','teaching',
    [73.41,107.56,-22.4,-18.693],'Breakout','business school study bar','study',2);
  for(let j=0;j<6;j++){
    const x=86.8+j*4.25,n=308-j;
    three('sherfield-'+n,n+' · Study room',[x+.91,-5.102,x+2.774,-3.618,-.18],
      'Look through the glazed front from the north passage. The numbering of these smaller rooms is estimated.','teaching',
      [x,x+4.25,-5.88,-2.127],String(n),'group study teaching meeting');
  }
  for(const [n,l,r,x]of [[302,112.3,117.638,113.582],[301,117.638,124.65,119.044],
    [300,124.65,131.4,127.978],[325,111.16,124.36,117.804]]){
    const north=n!==325;
    three('sherfield-'+n,'Room '+n,[x,north?-6.881:-17.54,(l+r)/2,north?-3.199:-21.104,-.071],
      'This room opens off the window side of the corridor. Its position and interior are approximate.','teaching',
      [l,r,north?-5.88:-22.415,north?-2.115:-18.68],String(n),'teaching meeting');
  }
  three('sherfield-link','Passage to S303A and S303B',[128.04,-19.019,128,-25.376,-.1],
    'Go through the narrow link. The angled teaching wing belongs to the Library building and has a separate approach from the reading rooms.','link',
    [126.796,129.184,-26.685,-18.266],'S303','asl 303 teaching library','link',3);
  for(const {n,l,r} of breakoutRooms){
    const x=(l+r)*.5-(n==='322W1'?.12:.435);
    three('sherfield-'+n.toLowerCase(),n+' · Breakout',[x,-10.714,x+.046,-15.361,-.137],
      'Both ends of this shared space open onto corridors. Take a seat between classes or continue through to the other side.','teaching',
      [l,r,-16.201,-8.364],n,'study seats');
  }

  four('student-space','Student Space',[96.86,-7.2,103,-12.4,-.045],
    'Follow the aisle between the carrels and the PC banks. The windows on the opposite side have individual desks and upholstered booths.','student',
    [89.222,108.282,-16.171,-8.548],'Student Space','study pc computers desks','study',4);
  four('student-lounge','Student Space · Lounge',[108.65,-12.36,114,-14,-.093],
    'The desks give way to sofas and lower tables. Look past them for the tea point.','student',
    [109.656,117.809,-16.157,-8.551],'Lounge','study tea point kitchen');
  four('student-booths','Study booths',[88.2,-17.4,83,-20.63,-.105],
    'Two rows of upholstered booths face the windows on opposite sides of the building.','student',
    [77.292,96.955,-22.325,-18.724],'Booths','window seats student space');
  four('student-windows','Student Space · Window desks',[105.291,-6.65,91.19,-3.217,-.122],
    'Walk past the short desks to the longer run under the north windows.','student',
    [73.601,121.189,-5.864,-2.2],'Window study','carrels student space study');
  four('sherfield-410w1','410W1 · Multipurpose space',[81.33,-10.48,79.9,-15.85,-.105],
    'A shared work area separates the inner group rooms from the east end of the study floor.','student',
    [73.564,83.338,-16.18,-8.539],'410W1','student space multi purpose study','study',2);
  for(let n=1;n<=6;n++){
    const l=n<=4?97+(n-1)*4.48:83.34;
    const [b,t]=n<=4?[-22.35,-18.72]:n===5?[-12.36,-8.54]:[-16.18,-12.36];
    four('student-group-'+n,'Student Space · Group study '+n,[l+.927,n===5?-9.261:n===6?-15.459:-19.586,l+3.142,(b+t)/2,-.224],
      'The table and whiteboard sit behind glass. Approach the doorway beside the booking panel.','student',
      [l,l+(n<=4?4.48:5.885),b,t],'G'+n,'group study room '+n+' g'+n);
  }
  four('sherfield-archives','Archives passage',[134.11,-4.347,142.572,-4.39,.012,11.724],
    'This rising passage runs beside the six steps to Read. The model ends at the doors of the archive and the 1851 Commission.','shAccess',
    [131.412,156.61,-5.702,-3.254],'Archives','1851 royal commission college records ramp','support',2);
  four('read-stage','Read · Front entrance',[133.85,-12.35,141.07,-12.56,.122,12.378],
    'Six steps from the Level 4 landing lead to the parquet floor beside the lectern. Take the middle aisle up to the gallery doors on Level 5.','Read',
    [131.54,143.143,-17.618,-7.11],'Read','lecture theatre auditorium piano stage','class',3);
  five('careers','Careers Service',[123,-7.2,119.45,-4.03,-.087],
    'The service counter faces the lift lobby. A low display at the far side holds printed careers guides.','careers',
    [111.387,129.849,-5.864,-2.228],'Careers','student service desk','support',3);
  five('student-support','Student Support',[114.274,-12.43,119.004,-12.43,-.077],
    'Both corridors lead into the waiting area at the end of the roof court. The service desk is against the timber screen.','shAccess',
    [112.057,121.167,-16.155,-8.533],'Support','student help','support',2);
  five('sherfield-508','508 · Disability Advisory Service',[115.283,-17.819,117.602,-20.33,-.087],
    'The counter and waiting seats share the south window strip. The model stops at the public reception.','shAccess',
    [110.398,123.708,-22.344,-18.712],'508 · DAS','student support accessible disability advisory service','support',2);
  five('student-hub','Student Hub',[109.7,-17.4,102.74,-20.7,-.033],
    'Pass the plants and advice desks for the waiting area by the windows.','shAccess',
    [90.936,110.231,-22.326,-18.739],'Student Hub','reception advice','support',3);
  five('student-counselling','Counselling reception',[101.524,-6.983,105.138,-4.236,-.106],
    'The model includes the reception and public seating. The consulting rooms are closed.','shAccess',
    [95.381,108.865,-5.873,-2.24],'Counselling','student health reception','support',2);
  five('blyth-gallery','Blyth Gallery',[131.415,-23.107,144.982,-23.186,-.043],
    'An original set of prints hangs between the two doors. One leads to music and art, the other to the Seminar and Learning Centre.','blyth',
    [130.171,149.499,-25.563,-18.322],'Blyth Gallery','music art library salc','link',4);
  five('read','Read Lecture Theatre',[142.551,-12.759,131.752,-12.689,-.191],
    'The 128 places face a piano and a curtained teaching wall. The scene follows the public panorama before redevelopment.','Read',
    [131.51,143.187,-18.271,-6.437],'Read','lecture auditorium piano historic','class',3);
  five('pippard','Pippard Lecture Theatre',[146.863,-9.348,155.745,-13.351,-.261],
    'The 118 places face away from Read. The taper follows the floor diagram. Colours and equipment are estimated from the adjoining theatre.','pair',
    [145.892,156.929,-18.269,-6.437],'Pippard','lecture auditorium historic','class',3);
  five('pippard-stage','Pippard · From the teaching wall',[154.95,-12.35,146.16,-12.67,.12,12.378],
    'From the foot of the central aisle, look up to the two exits on either side of the back row. The corridor beyond leads to Read.','pair');
  for(const [title,x,low] of [['East',49.65,0],['West',123.01,1]]){
    for(let n=low;n<=5;n++){
      const east=title==='East';
      level(n)('sherfield-'+title.toLowerCase()+'-lift-'+n,title+' lifts · Level '+n,
        [x,-10.545,x,-13.21,.038],
        east?'The east lift serves Levels 0 to 5. Select a floor with E or the lift button on screen.':
          'The double lifts serve Levels 1 to 5. The west basement has a separate approach by the stair beside the lifts.','shAccess',
        [x-1.532,x+1.53,-15.804,-9.991],east?'East':'West','passenger lift elevators stairs','lift',3);
    }
  }
}

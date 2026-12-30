// Keep the footsteps, viewpoints, room links and commentary together.
// Blackett uses its entrance frame. Computing is surveyed in the same
// plan coordinates as the furniture and the indoor map.
import {physicsFrame} from './blackettPlan.js';
import {labU,labV} from './huxleyPlan.js';
import {openingFrame} from './openings.js';

export const physicsPlaces=[],labPlaces=[],northSections={};
const huxley=openingFrame(-180.17,-42.7,-1.4495,[]);
const labAt=(x,y)=>huxley.at(labU(y),labV(x));
function point(at,stops,building){
  return (u,v,tx,tv,pitch,speed,id,name,note,level,area)=>{
    const view=[...at(u,v),...at(tx,tv),pitch];
    if(id){
      northSections[id]=[name,note];
      stops.push([id,name,area||building+' · Level '+level,...view,note,level]);
    }
    return [...view,id,speed];
  };
}
const b=point(physicsFrame.at,physicsPlaces,'Blackett');
const h=point(huxley.at,labPlaces,'Huxley');
const p=point(labAt,labPlaces,'Huxley');
const landing='Blackett · Entrance landing';

// Cap walking speed on short turns so that the eased view rotates at
// most 1.05 radians per second. Straight runs keep the surveyed pace.
function turns(path){
  // Carry the chapter through the short final look around. Its floor
  // is essential when starting in reverse directly below another room.
  path.at(-1)[5]??=path.findLast(r=>r[5])?.[5];
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    const theta=([x,z,u,v])=>Math.atan2(x-u,z-v);
    const t=theta(b)-theta(a),turn=Math.abs(Math.atan2(Math.sin(t),Math.cos(t)));
    if(turn<.01)continue;
    const cap=.7*Math.hypot(a[0]-b[0],a[1]-b[1])/turn;
    a[6]=Math.min(a[6],cap);
    b[6]=Math.min(b[6],cap);
  }
  return path;
}

export const frontStairs=turns([
  b(5.492,-2.042,4.497,-5.466,-.017,1.15,'blackett-drum','Blackett vestibule',
    'The revolving door is to the left. Turn left again after the inner doors for the red stair.',undefined,landing),
  b(5.46,-4.203,2.634,-6.778,-.069,1.12),
  b(4.161,-5.121,-1.891,-5.545,.079,1.029,'blackett-stair','The red stair',
    'The entrance sits between floors. Go up on the left for LT1 and Huxley, or straight down for the lifts.',undefined,landing),
  b(1.674,-5.138,-2.718,-5.148,.236,.92),
  b(-.709,-5.132,-2.705,-6.112,.074,.85),
  b(-2.116,-5.302,-2.34,-8.469,-.021,.84),
  b(-2.161,-6.849,.602,-8.693,.06,.88),
  b(-2.116,-8.074,6.636,-8.294,.089,1.013,'blackett-flight','Return flight',
    'The flight turns back above the café tables. Look across the gallery towards the curved timber wall.',undefined,'Blackett · Half landing'),
  b(.616,-8.066,9.18,-7.62,.018,.959),
  b(2.929,-8.095,8.422,-7.54,.009,.919,'blackett-upper','Upper foyer 366',
    'Two entrances flank the curved wall of LT1. Keep the theatre on your right and head for the lifts.',3),
  b(3.154,-10.088,4.969,-14.32,-.031,1.049),
  b(2.482,-11.954,-.674,-14.34,-.064,1.045),
  b(-.497,-12.503,-1.919,-17.903,-.017,1.182),
  b(-1.15,-14.966,-3.342,-18.507,-.041,1.248,'blackett-lift-hall','Level 3 lifts',
    'Pass the lift doors on the left. Follow this floor straight ahead into the long south corridor.',3),
  b(-.81,-19.372,-1.251,-25.345,-.028,1.562),
  b(-.192,-21.672,.004,-28.822,-.029,1.569)
]);

export const lectureRoute=turns([
  b(-2.894,-11.804,7.17,-9.914,.051,1.202,'blackett-lecture-walk','Through Lecture Theatre 1',
    'Walk in through 327 at the back of LT1, descend to the demonstration bench and leave through 229.',3),
  b(.875,-12.117,8.468,-10.066,.021,1.418),
  b(4.646,-12.115,9.112,-12.44,-.012,1.25,'blackett-327','Upper entrance 327',
    'Take the nearer pair of doors beside the mosaic column. Bear right at the back row.',3),
  b(7.869,-12.186,12.141,-11.807,-.054,1.131),
  b(10.527,-12.205,12.453,-9.552,-.071,.98),
  b(10.559,-10.887,26.412,-7.604,-.214,1.017,'blackett-lt1','Lecture Theatre 1',
    'Two stepped aisles divide three banks of oak benches. Take the one on the left down towards the demonstration bench.',3),
  b(15.52,-10.885,26.429,-7.71,-.191,1.102),
  b(20.47,-10.885,26.427,-8.61,-.121,1.145),
  b(23.821,-11.102,25.222,-7.375,-.103,1.044,'blackett-bench','Physics demonstration bench',
    'Look along the bench below the sliding boards. The level exit is to your left.',2),
  b(24.219,-10.869,24.897,-15.363,-.032,1.041),
  b(24.221,-13.236,24.264,-17.784,-.011,1.05,'blackett-229','Lower entrance 229',
    'Step out beside the front row and turn left. This passage runs alongside the whole theatre.',2),
  b(24.223,-15.632,21.573,-16.232,-.031,1.116),
  b(19.544,-15.52,15.08,-17.762,-.033,1.458,'blackett-passage','The lower passage',
    'Follow the study tables past the cycle court. Turn left around the curved timber wall to return to the foyer.',2),
  b(13.023,-15.438,8.908,-17.344,.01,1.506),
  b(10.21,-15.672,7.737,-15.136,.036,1.292),
  b(8.375,-15.641,8.201,-12.018,-.01,1.018),
  b(8.211,-13.827,7.921,-9.786,-.052,1.09),
  b(8.146,-11.816,4.622,-6.522,.04,1.146),
  b(4.166,-11.616,3.781,-3.132,.103,1.202,'blackett-return','Back at the steps',
    'The porter’s window is on your left. The glass balustrade curves above the entrance doors.',2)
]);

export const studyRoute=turns([
  b(5.492,3.464,5.12,-3.113,.072,1.308,'blackett-study-walk','From the street to LT2',
    'Enter from Prince Consort Road. Take the steps down, pass the two lifts and follow the separate stair to Level 1.',undefined,'Blackett · Prince Consort Road'),
  b(5.492,.12,5.34,-6.312,.019,1.101),
  b(5.492,-3.323,3.935,-9.323,-.119,1.151),
  b(4.284,-5.225,3.713,-12.257,-.223,1.044,'blackett-steps','The nine entrance steps',
    'The short flight ahead goes down to the black terrazzo of foyer 260. The red stair beside it leads up to 366.',undefined,landing),
  b(4.1,-8.923,2.31,-13.756,-.004,1.125),
  b(3.716,-11.218,-1.496,-14.148,.008,1.184,'blackett-foyer','Physics foyer 260',
    'Bear left in front of the bronze memorial. Look through the opening beside the marble wall for the lifts.',2),
  b(1.852,-12.292,-2.697,-14.71,-.06,1.2),
  b(-1.22,-12.633,-2.78,-18.536,-.023,1.19),
  b(-1.522,-15.862,-3.482,-18.483,-.023,1.288,'blackett-lifts','Physics lifts',
    'Press E by the first lift for Level 3 or by the second for Level 1. For the stairs, carry on past both.',2),
  b(-1.329,-19.496,-3.638,-22.613,-.036,1.213),
  b(-2.177,-21.593,-8.799,-21.428,.012,1.27,'blackett-rear','Left after the lifts',
    'Turn left through the double doors. Pass the first flight and take the second one down to the smaller lecture theatres.',2),
  b(-6.495,-21.587,-8.378,-19.697,-.093,1.26),
  b(-8.357,-21.584,-8.361,-16.373,-.391,.988,'blackett-down','Stairs to Level 1',
    'Follow the wall rail down to the half landing. Turn back on yourself around the central wall.',2),
  b(-8.389,-17.867,-8.263,-14.481,-.316,.916),
  b(-8.39,-15.479,-6.832,-14.864,-.08,.822),
  b(-6.414,-15.412,-6.197,-18.312,-.296,.89),
  b(-6.41,-18.91,-6.639,-22.917,-.186,.961),
  b(-6.41,-21.428,-2.321,-22.324,.016,1.064,'blackett-lower','Lower landing',
    'Go through the double doors and turn right past the lifts. The quiet study room is just before the glass doors to the foyer.',1),
  b(-2.112,-21.457,.696,-19.765,-.024,1.325),
  b(-.38,-19.15,-.069,-13.191,-.046,1.34),
  b(.01,-14.56,-.867,-10.042,-.039,1.403,'blackett-lower-lifts','Level 1 lifts',
    'Room 120 opens on the right. Continue through the double doors and take the right aisle beside the study tables.',1),
  b(.01,-11.73,-.138,-3.621,-.083,1.015),
  b(.01,-9.314,-2.553,-4.321,-.157,.914,'blackett-study','Foyer 168',
    'The tables and acoustic screens occupy the middle of the room. From the entrance, LT2 is on the right and LT3 is on the left.',1),
  b(-2.613,-9.118,-2.913,-6.776,-.037,1.14),
  b(-2.713,-6.689,-5.774,-6.68,-.059,.933,'blackett-113','Room 113',
    'Turn through the glazed doorway. The top half of the aisle is on this side of the booths.',1),
  b(-5.026,-6.68,-17.129,-5.112,-.154,.957,'blackett-lt2','Lecture Theatre 2',
    'The blue booths seat groups of five. Descend three rows to the cross aisle.',1),
  b(-8.716,-6.681,-10.285,-4.321,-.124,.934),
  b(-9.54,-6.681,-9.636,-3.887,-.132,.908),
  b(-9.543,-4.182,-16.814,-4.811,-.159,.901),
  b(-12.715,-4.187,-17.614,-5.061,-.125,1.05),
  b(-15.192,-4.193,-17.715,-5.663,-.022,.962,'blackett-lt2-front','LT2 teaching wall',
    'The timber slats give way to a white ceiling over the teaching desk. Look back up at the stepped booths.',1),
  b(-15.34,-3.19,-6.472,-5.442,.141,.815)
]);

// Cross the foyer along the clear strip beside the entrance screens.
export const theatresRoute=turns([
  b(-15.437,-4.183,-4.13,-5.476,.136,1.052,'blackett-theatres-walk','LT2 to LT3',
    'Start beside the teaching desk in LT2. Climb between the booths and cross the landing after the third row.',1),
  b(-10.745,-4.184,-8.913,-5.816,.076,.965),
  b(-9.548,-4.184,-9.337,-7.146,.029,.922),
  b(-9.541,-6.686,-5.246,-6.835,.135,.884),
  b(-5.21,-6.687,-3.772,-6.637,.02,.941,'blackett-booths','Behind the booths',
    'Leave LT2 through the glass doors. Turn left and follow the wall round the end of the study tables.',1),
  b(-2.673,-6.687,-2.505,-9.163,-.063,.895),
  b(-2.654,-9.143,.249,-9.606,-.023,.943),
  b(.011,-9.257,2.112,-10.616,-.043,1.07,'blackett-quiet-door','Quiet study entrance',
    'The quiet study room is beyond the glass doors. Stay in the foyer and pass the ends of the tables for LT3.',1),
  b(2.644,-9.133,6.322,-9.315,-.024,1.035,'blackett-112','Room 112',
    'Both entrances have pairs of diamond windows. Take the nearer doors and follow the handrail on your left.',1),
  b(4.443,-9.135,9.843,-6.415,-.135,.915),
  b(4.93,-9.459,17.75,-5.676,-.169,.907,'blackett-lt3','Lecture Theatre 3',
    'The long writing benches span the room. One stair runs down each side to the maple floor.',1),
  b(11.546,-9.465,17.915,-6.626,-.132,1.125),
  b(14.673,-9.474,17.926,-6.421,-.055,.982),
  b(15.453,-9.412,17.101,-6.717,-.025,.933),
  b(15.465,-8.837,16.982,-5.131,-.039,.934,'blackett-lt3-front','Front of LT3',
    'The sliding boards sit above the teaching bench. Turn back to see both sets of doors at the top of the stairs.',1),
  b(15.465,-7.707,7.346,-5.317,.145,.873)
]);

export const roomsRoute=turns([
  b(-13.123,-4.788,-11.731,-12.463,-.071,1.18,'blackett-rooms-walk','Common room to tutorials',
    'Walk through the Level 2 common room, past the display cases and up the rear stairs to the Level 3 teaching rooms.',2),
  b(-13.13,-9.387,-10.462,-13.874,-.037,1.267,'blackett-common','Undergraduate common room',
    'Turn right in front of the instrument cabinets. The glazed doors open towards the tables beneath the entrance stairs.',2),
  b(-13.121,-11.612,-9.29,-13.179,-.071,1.143),
  b(-9.105,-11.627,-5.23,-11.328,-.01,1.338,'blackett-cases','Physics displays',
    'Follow the cases back towards the entrance foyer. Look for the optical bench and the copper induction coil.',2),
  b(-6.439,-11.805,-3.813,-10.635,-.106,1.173),
  b(-4.217,-12.562,-.283,-8.025,.028,1.007,'blackett-cafe','Tables by the red stair',
    'The small café tables sit under the return flight. Turn left just past the tables for the two lifts.',2),
  b(-1.646,-12.617,.492,-13.614,-.071,1.069),
  b(-.944,-15.728,-1.269,-19.728,-.061,1.411),
  b(-.949,-19.553,-3.437,-22.135,-.029,1.37),
  b(-1.926,-21.41,-5.972,-21.408,-.012,1.286),
  b(-4.73,-21.43,-6.71,-19.89,.025,1.11,'blackett-up','Rear staircase',
    'Take the nearer flight up to Level 3. The stair shares a landing with the side entrance from the service court.',2),
  b(-6.415,-21.547,-6.431,-16.28,.244,1.015),
  b(-6.418,-17.162,-6.757,-14.37,.158,.973),
  b(-6.47,-15.361,-8.289,-14.999,-.03,.806),
  b(-8.36,-15.396,-8.563,-18.407,.192,.875),
  b(-8.395,-18.907,-8.007,-22.905,.047,.953),
  b(-8.362,-21.575,-3.344,-22.407,-.018,1.064,'blackett-rear-upper','Level 3 landing',
    'At the junction, turn right towards the upper foyer. The corridor on the left goes to Huxley.',3),
  b(-2.019,-21.576,.247,-20.324,-.041,1.346),
  b(-1.151,-19.392,-.77,-13.497,-.043,1.452),
  b(-1.25,-15.247,-2.572,-11.153,-.061,1.2),
  b(-2.617,-11.758,-5.716,-14.194,.017,1.002,'blackett-315','Student Administration',
    'Room 315 faces the upper foyer. The teaching area continues beyond the glass doors.',3),
  b(-5.206,-11.754,-8.976,-11.647,.027,1.034),
  b(-8.442,-11.665,-13.221,-11.092,-.067,1.347),
  b(-11.418,-11.653,-14.512,-10.005,-.043,1.156),
  b(-13.175,-11.632,-13.59,-8.343,.032,.951,'blackett-tutorial','Tutorial entrance',
    'Look for the two narrow panes at eye level in the timber doors. The poster displays continue along the corridor.',3),
  b(-13.179,-8.243,-15.95,-.81,-.153,1.084,'blackett-311','Physics tutorials',
    'Room 311 has two pairs of windows, small work tables and writing boards on the side walls. Its position along Prince Consort Road is estimated.',3)
]);

// Individual views on either side of the public circulation routes.
b(-1.786,-18.503,-3.371,-18.513,.034,0,'blackett-lift-down','Lift to the lower theatres',
  'Use the second car for the study room and both lower theatres. Press E again on Level 1 to return here.',2);
b(1.775,-12.711,2.994,-2.336,.091,0,'blackett-glass','Inside the glazed entrance',
  'From this angle you can see all three heights at once. The entrance doors sit between the terrazzo and the gallery.',2);
b(7.646,-3.169,10.722,-2.83,.006,0,'blackett-north-door','LT1 by the windows',
  'The second upper door is between the front windows and the curved timber lining at the back of the theatre.',3);
b(8.271,-13.552,14.679,-17.751,-.076,0,'blackett-tables','Study tables by LT1',
  'Take the passage between the fluted wall and the court windows for the front entrance to Lecture Theatre 1.',2);
b(10.988,-17.398,12.618,-24.487,-.036,0,'blackett-patio','Cycle court doors',
  'The glass doors face the cycle stands and outdoor benches. Turn right inside for the study tables.',2);
b(9.171,-15.619,15.207,-17.432,-.058,0,'blackett-west','West gallery',
  'This passage looks out over the cycle court. The lower entrance to the theatre is one floor down.',3);
b(5.415,-7.224,1.951,-4.705,-.358,0,'blackett-gallery','The curved gallery',
  'Look over the timber handrail at the two entrance doors and the landing of the red stair.',3);
b(-5.224,-12.945,-13.435,-11.849,-.098,0,'blackett-120','Study Room 120',
  'Work tables run along the wall behind LT2. Go back to the lift corridor and turn right for foyer 168.',1);
b(24.214,-11.73,10.17,-7.535,.227,0,'blackett-lt1-front','Facing the upper rows',
  'Look up past three blocks of writing desks. The projection windows are between the upper doors.',2);
b(15.484,-1.476,4.146,-5.173,.18,0,'blackett-lt3-back','Looking up LT3',
  'The fixed rows rise to a level landing across the back of the theatre.',1);


export const labsRoute=turns([
  h(-1.553,-5.56,-7.028,-6.266,-.004,1.146,'labs-walk','Reception to Computing',
    'From the Queen’s Gate entrance, pass the end of the reception desk and enter the glass lobby for the teaching labs.',2),
  h(-4.224,-6.064,-8.2,-6.347,-.007,1.213),
  h(-5.802,-6.27,-9.313,-6.375,-.023,1.026),
  h(-7.046,-6.27,-9.843,-6.766,-.012,.976,'computing-entrance','Computing entrance',
    'Continue through the second set of doors. Turn right at the glass wall, then through the angled doors to 219.',2),
  h(-8.36,-6.27,-10.251,-7.225,-.03,.948),
  h(-9.72,-6.498,-10.42,-9.236,-.016,.971),
  h(-10.29,-8.2,-9.06,-10.496,.011,.899,'computing-glass','The angled doorway',
    'The angled door leads into 219. The corridor on your left continues to Lab 225.',2),
  h(-9.752,-9.633,-8.69,-10.523,-.03,.927),
  h(-8.935,-10.26,-7.624,-12.228,-.08,.91),
  h(-7.492,-11.506,-8.129,-17.637,-.047,1.059),
  p(177,435,294,389,-.103,1.103,'computing-lab','Computing Lab 219',
    'The long rows curve round a central pillar. Follow the south aisle past the glazed meeting rooms.',2),
  p(214,435,323,414,-.091,1.296),
  p(267,435,319,453,-.057,1.164,'computing-meet','Rooms 219A–C',
    'Three small meeting rooms open off this aisle. Look back across the monitors for the circular desk.',2),
  p(315,435,370,406,-.083,1.276),
  p(356,435,339,346,-.149,1.075,'computing-aisle','Between the crescents',
    'Turn left into the opening between the curved desks. Follow the aisle towards the central column.',2),
  p(356,381,357,317,-.108,1.132),
  p(356,348,373,321,-.255,.983,'computing-ring','The centre of 219',
    'Twelve screens form a ring around the column. The large arcs of workstations share its centre.',2),
  p(366,348,390,313,-.231,.94)
]);
export const teachingRoute=turns([
  p(173,435,146.4,349,-.054,1.162,'labs-teaching-walk','Around the Computing labs',
    'Keep to the glass partition, cross the social room and follow the back of the lab into the two teaching rooms and 210.',2),
  p(170,429,141,376,-.049,1.225),
  p(146.7,348,146.7,271,-.012,1.285,'computing-221-door','Room 221 entrance',
    'Pass through the blue doors at the end of the curved rows. The glass wall continues to the right.',2),
  p(146.7,301,224,281,-.074,1.065),
  p(175,301,288,256,-.109,1.309,'computing-social','Computing social room',
    'Long tables and socket rails line the seating area. Cross the room towards the next pair of doors.',2),
  p(252,301,309,305,-.104,1.452),
  p(294,301,348,301,-.034,1.223,'computing-inner','Back into 219',
    'Step through the glass partition and turn left. A narrow aisle follows the windows to the far end of the lab.',2),
  p(324,301,333,265,-.047,1.004),
  p(324,247,342,168,-.046,1.265),
  p(324,176,366,164,-.061,1.123),
  p(352,176,388,153,-.023,1.004),
  p(352,159,429,166,-.042,1.093,'computing-north','North end of the lab',
    'Follow the last curved row towards the glazed teaching rooms. The north part of the lab sits below the link to Blackett.',2),
  p(391,159,456,162,-.053,1.229),
  p(440,159,482,165,-.036,1.043),
  p(456,159,493,201,-.103,.938),
  p(456,193,494,253,-.152,1.178,'computing-east','Teaching Lab 202',
    'The curved rows give way to straight benches. Keep the glass partition on your right to reach the next teaching room.',2),
  p(456,249,459,289,-.046,1.211),
  p(456,287,461,329,-.035,1.127),
  p(456,323,482,371,-.148,1.178,'computing-rear','Teaching Lab 206',
    'The glass to your right looks back into 219. Follow it to the double doors beyond the workstations.',2),
  p(456,396,448,431,-.083,1.222),
  p(456,428,437,442,-.014,.927),
  p(433,428,426,460,-.051,.923),
  p(433.7,438,438,472,-.039,.817),
  p(438,452,438,500,.016,1.137,'computing-project-door','Door to 210',
    'Take the narrow passage beside the teaching room to the quieter area behind the labs.',2),
  p(438,491,441,534,-.074,1.013),
  p(438,515.5,403,553,-.127,.922),
  p(420,515.5,394,543,-.152,1.116),
  p(420,534,389,546,-.165,.943,'computing-projects','Quiet lab 210',
    'Short rows of PCs run out from the walls. Walk between the rounded ends of the desks for a view back to the door.',2),
  p(420,551,392,562,-.153,.98),
  p(420,563,386,549,-.14,.993,'computing-projects-end','Project workstations',
    'Each rounded desk has a computer at its end. Retrace the aisle to return to the main lab.',2),
  p(420,571,397,541,-.092,.973)
]);

for(const [letter,x,mid] of [['A',247,251],['B',287,285],['C',320,320.5]]){
  p(x,460,mid,498,-.119,0,'computing-219'+letter.toLowerCase(),'Meeting room 219'+letter,
    'One of the three small group rooms along the south aisle of 219. Look through the glazed wall towards the curved desks.',2);
}
p(348.7,455.1,349.5,483.4,-.194,0,'computing-print','Print area',
  'A pair of shared printers sits in the recess immediately after the meeting rooms.',2);

export const westRoute=turns([
  h(-9.96,-8.22,-13.681,-8.569,-.033,1.084,'labs-west-walk','The corner lab',
    'Leave the glass entrance to 219 on the right. Follow the passage past the column and continue north.',2),
  h(-12.977,-8.166,-16.214,-7.75,-.029,1.246),
  h(-16.5,-8.092,-21.922,-7.913,-.015,1.33,'computing-west','West corridor',
    'The next doors on the right lead back to 221. Continue along the corridor to find the windowed lab.',2),
  p(115,282,123,249,-.008,1.42),
  p(115,265,129,256,.018,1.126,'computing-west-door','Side door to 221',
    'This connects the corridor and the social area. Keep going straight on for 225.',2),
  p(115,237,115,159,.009,1.431),
  p(115,164,113,114,-.004,1.554),
  p(115,137,105,118,-.067,1.126,'computing-corner','End of the corridor',
    'Turn left into 225. The corner and its desk layout are estimated from the floor plan and the department’s lab list.',2),
  p(115,120,88,120,.003,1.015),
  p(93,120,48,108,-.092,.938),
  h(-34.296,-3.641,-40.547,-3.218,-.034,.912,'computing-225','Computing Lab 225',
    'Forty workstations share the corner room. The square windows on your left look out onto Queen’s Gate.',2),
  h(-37.947,-3.641,-40.921,-2.221,-.074,1.213),
  h(-40.245,-3.643,-41.39,-.229,-.058,1.123,'computing-windows','Queen’s Gate windows',
    'Look between the monitor rows at the grilles outside the low windows. Turn back along the aisle for reception.',2),
  h(-41.46,-3.638,-41.44,.072,-.054,.921)
]);

export const northRoutes=[
  ['blackett-lecture-walk','Blackett · Through LT1',lectureRoute],
  ['blackett-study-walk','Blackett · Entrance to LT2',studyRoute],
  ['blackett-theatres-walk','Blackett · LT2 to LT3',theatresRoute],
  ['blackett-rooms-walk','Blackett · Common room to tutorials',roomsRoute],
  ['labs-walk','Huxley · Reception to Lab 219',labsRoute],
  ['labs-teaching-walk','Huxley · 221, 202, 206 and 210',teachingRoute],
  ['labs-west-walk','Huxley · West corridor to 225',westRoute],
];
const northPlaces=new Map([...physicsPlaces,...labPlaces].map(r=>[r[0],r]));
export function northLevel(world,section){
  const level=northPlaces.get(section)?.[9];
  return (section?.startsWith('blackett-')?world.blackettLevels:world.huxleyLevels)?.[level];
}

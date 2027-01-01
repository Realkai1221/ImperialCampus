// Follow the same two metre grids as the buildings. The linked passages
// switch grids at their actual thresholds. Each chapter reuses a room's
// reference, description and floor, but can look at it from the approach.
import {libFrame,sherFrame} from './studyPlan.js';
import {turns} from './walkPace.js';

const frame=({at})=>(u,v,tx,tz,pitch=-.05,chapter,speed=1.42)=>
  [...at(u,v),...at(tx,tz),pitch,chapter,speed];
const l=frame(libFrame),s=frame(sherFrame);
export const itineraries=[];
function walk(id,title,area,note,points){
  const source=points[0][5];
  points[0][5]=id;
  itineraries.push({id,title,area,note,points:turns(points),source});
}

function up(level){
  return [
    l(-13.55,-24.2,-13.62,-18,.2,'library-stair-'+level,1.03),
    l(-13.55,-19.81,-14.72,-17.9,.095,null,1),
    l(-13.55,-18.42,-16.85,-18.37,.026,null,.93),
    l(-16.85,-18.42,-16.92,-22.41,.193,null,.93),
    l(-16.85,-22.86,-16.85,-26.35,.044,'library-stair-'+(level+1),1.05)
  ];
}
walk('library-inside-walk','Library · Entrance to silent study','Abdus Salam Library · Levels 1 and 2',
  'Step inside from Queen’s Lawn. Climb to the reader gates, pass the Information Hub and take the central staircase to the south windows.',[
  l(0,-6.32,-.48,-9.41,-.025,'library-steps',1.15),
  l(0,-8.76,-7.71,-8.76,.082),
  l(-3.97,-8.76,-8.73,-9.409,.088,'library-steps',1.15),
  l(-7.46,-8.76,-8.55,-12.5,-.064,'library-gates',1.16),
  l(-8.6,-8.76,-8.6,-15.48,-.041),
  l(-8.6,-13.47,-11.72,-16.52,-.07,'library-hub'),
  l(-8.6,-15.5,-16.2,-15.89,-.086),
  l(-15.93,-15.5,-20.21,-16.683,-.047),
  l(-19.64,-15.5,-20.38,-21.327,-.074,'library-ict'),
  l(-19.64,-21.9,-18.127,-23.48,-.038),
  l(-19.64,-24.2,-13.73,-24.18,-.026),
  l(-15.69,-24.2,-13.12,-21.33,.125),
  ...up(1),
  l(-16.85,-25.676,-22.15,-25.78,-.07),
  l(-21.97,-25.676,-29.05,-28.46,-.093,'library-silent'),
  l(-26.8,-25.676,-33.4,-25.734,-.091),
  l(-32.056,-25.676,-36.23,-26.482,-.052),
  l(-33.06,-25.94,-36.31,-27.414,-.05),
  l(-36.05,-25.94,-35.18,-32.21,-.097),
  l(-36.05,-31.86,-33.32,-35.63,-.124)
]);

walk('library-wolfson-walk','Library · Wolfson Suite to Bloomberg','Abdus Salam Library · Level 1',
  'Start at the Information Hub and cross the computer suite. Follow the far aisle past the training rooms into the Business and Finance Zone.',[
  l(-9.28,-15.49,-3.55,-16.3,-.027,'library-hub'),
  l(-4.54,-16.16,6.24,-17.72,-.057,'library-wolfson'),
  l(2,-16.129,6.93,-17.15,-.081),
  l(6.767,-16.129,7.035,-25.7,-.066),
  l(6.78,-23.37,11.72,-26.388,-.121,'library-training-1'),
  l(6.801,-30.6,11.311,-33.22,-.068,'library-training-2'),
  l(6.819,-37.813,11.578,-38.44,-.013),
  l(11.72,-37.813,14.81,-38.714,-.046),
  l(14.42,-37.813,14.57,-42.13,-.055),
  l(14.42,-40.214,12.136,-44.621,-.141,'library-finance'),
  l(9.51,-40.214,5.424,-43.166,-.152),
  l(4.292,-40.214,1.5,-43.498,-.13),
  l(.563,-40.214,-.47,-44.91,-.129)
]);

walk('library-physics-walk','Library · From the docks to physics','Abdus Salam Library · Levels 2 and 3',
  'Leave the computer desks on Level 2. Return to the stairs and find the physics shelves and the long reading tables one floor up.',[
  l(-26.72,-10.676,-25.44,-16.26,-.11,'library-docks'),
  l(-26.72,-16.91,-24.88,-20.029,-.085),
  l(-26.72,-19.344,-21.78,-19.42,-.09),
  l(-22.01,-19.344,-21.8,-23.944,-.078),
  l(-22.01,-23.24,-19.58,-24.96,-.029,'library-silent'),
  l(-19.76,-23.24,-19.75,-27.84,-.039),
  l(-19.76,-27.51,-13.513,-27.42,-.066),
  l(-13.55,-27.51,-13.691,-20.04,.014),
  ...up(2),
  l(-16.85,-27.51,-19.714,-28.54,-.057),
  l(-19.76,-27.51,-19.56,-35.93,-.035),
  l(-19.76,-33.47,-22.31,-38.05,-.074,'library-physics'),
  l(-19.76,-37.96,-23.677,-40.134,-.062),
  l(-19.76,-41.96,-19.04,-47.29,-.066),
  l(-19.76,-47.15,-16.21,-50.57,-.052,'library-reading'),
  l(-19.76,-49.112,-10.076,-47.511,-.111),
  l(-12.47,-49.112,-8.19,-46.541,-.133)
]);

walk('library-wellbeing-walk','Library · Group study to Wellbeing','Abdus Salam Library · Level 4',
  'Leave room 402 and follow the pods past the tea point. Turn into the reading wing and head for the two quiet rooms beside the windows.',[
  l(14.062,-14.69,10.328,-21.763,-.151,'library-402'),
  l(14.062,-20.18,14.08,-25.618,-.087),
  l(14.062,-24.012,13.591,-29.952,-.045,'library-401'),
  l(14.062,-29.158,8.777,-29.241,-.056),
  l(8.255,-29.158,4.217,-27.032,-.072,'library-4a'),
  l(4.539,-29.158,1.467,-29.751,-.048),
  l(1.55,-29.158,1.613,-38.578,-.059),
  l(1.55,-34.76,5.149,-40.542,-.086,'library-pods'),
  l(1.55,-37.367,2.275,-42.663,-.098),
  l(1.55,-40.3,-3.382,-45.681,-.105,'library-tea'),
  l(-3.44,-40.3,-10.45,-40.181,-.041),
  l(-12.84,-40.3,-18.907,-38.91,-.026),
  l(-19.29,-40.3,-20.28,-33.579,-.038,'library-chemistry'),
  l(-19.29,-32.8,-19.14,-25.464,-.076),
  l(-19.29,-26.91,-21.233,-24.53,-.072,'library-assistive-four'),
  l(-19.29,-21.17,-20.818,-15.477,-.064,'library-whisper'),
  l(-19.29,-14.78,-18.427,-10.47,-.047),
  l(-19.29,-10.94,-14.23,-10.25,-.12,'library-wellbeing'),
  l(-15.5,-10.94,-13.76,-8.18,-.136),
  l(-12.32,-10.94,-7.769,-10.828,-.118,'library-contemplation'),
  l(-8.68,-10.94,-7.126,-7.924,-.19)
]);

walk('library-bridge-walk','Library · Reading room bridge','Abdus Salam Library · Levels 4 and 5',
  'Walk between the study benches from the south windows. Take the central stair up to the bookshelves and the short glazed bridge.',[
  l(-36.26,-37.23,-35.01,-31.14,-.082,'library-whisper'),
  l(-36.26,-31.475,-31.29,-31.1,-.05),
  l(-32.13,-31.475,-30.11,-30.07,-.084),
  l(-32.13,-30.25,-22.12,-30.3,-.055),
  l(-25.28,-30.25,-20.12,-31.43,-.066,'library-chemistry'),
  l(-19.29,-30.25,-19.29,-25.1,-.044),
  l(-19.29,-26.1,-14.28,-25.867,-.076),
  l(-13.55,-26.1,-13.69,-19.387,.02),
  ...up(4),
  l(-16.85,-26.1,-19.94,-27.527,-.047),
  l(-19.29,-26.1,-20.386,-31.78,-.042,'library-engineering'),
  l(-19.29,-31.349,-18.194,-36.517,-.086),
  l(-19.29,-34.95,-11.824,-34.671,-.039,'library-bridge'),
  l(-15.2,-34.95,-12.687,-32.047,-.344),
  l(-11.64,-34.95,-14.266,-31.443,-.216),
  l(-10.66,-34.95,-24.96,-33.84,-.089)
]);

walk('enterprise-walk','Enterprise Lab · Wells Way to the Studio','Wells Way → Enterprise Lab',
  'Take the separate entrance on Wells Way. Follow the steps down, double back at the landing and walk past the shared tables into the Studio.',[
  l(5.76,-54.54,5.716,-48.484,-.084,'enterprise-lab'),
  l(5.76,-50.477,5.75,-44.54,-.31),
  l(5.76,-45.73,5.79,-39.87,-.281),
  l(5.76,-41.135,5.75,-37.53,-.041),
  l(5.76,-37.347,6.969,-35.217,.005),
  l(6.61,-37.347,6.516,-33.11,-.047),
  l(6.61,-34.64,8.795,-33.817,-.059,'enterprise-lab'),
  l(8.606,-34.64,8.451,-30.07,-.051),
  l(8.606,-31.029,10.544,-29.659,-.109,'elab-studio'),
  l(8.606,-29.52,13.027,-30.077,-.132),
  l(10.254,-29.52,14.87,-32.561,-.12)
]);

function foyer(fromLawn=true){
  const arrival=fromLawn?
    [s(120.19,-20.9,119.86,-14.58,.021,'sherfield-west',1.21),
     s(120.2,-17.2,117.047,-14.166,.012,'sherfield-west')]:
    [s(119.93,-3.711,119.93,-13.1,-.047,'sherfield-ayrton'),
     s(119.93,-10.21,119.43,-15.768,-.067)];
  return [...arrival,s(120.2,-15.42,114.63,-15.18,-.026)];
}
walk('tower-rooms-walk','Sherfield · Queen’s Tower Rooms','Sherfield · Level 1',
  'Enter from Ayrton Road. Turn at the foyer stair for the long dining room facing the lawn. The tables are laid for an event.',[
  ...foyer(false),
  s(115.17,-15.42,109.1,-15.53,-.023,'sherfield-west'),
  s(109.92,-15.42,75,-15.42,.031,'queens-tower-rooms'),
  s(102.65,-15.42,97.02,-18.41,-.095),
  s(95.67,-15.42,90.14,-12.844,-.116),
  s(88.4,-15.42,73.86,-15.51,.08),
  s(81.7,-15.42,77.94,-18.353,-.101),
  s(74.2,-15.42,67.93,-14.137,-.045,'rasoi'),
  s(68.714,-15.42,66.378,-12.65,-.065),
  s(68.714,-12.684,65.871,-11.625,-.166)
]);

walk('great-hall-walk','Sherfield · South doors to the Great Hall','Sherfield · Levels 1 and 2',
  'Climb the foyer stair from Queen’s Lawn. Follow the centre aisle to the stage for a view of the hall before redevelopment.',[
  ...foyer(),
  s(115.944,-15.42,115.993,-9.51,.171),
  s(115.944,-10.52,115.197,-8.54,.117),
  s(115.944,-8.79,113.132,-8.78,.023),
  s(113.335,-8.79,113.356,-13.722,.197),
  s(113.335,-13.84,114.717,-16.947,.069,'sherfield-stair'),
  s(113.335,-17.32,120.5,-17.219,-.044),
  s(119.55,-17.42,126.238,-17.427,-.023),
  s(126.336,-17.421,131.45,-16.939,.002),
  s(130.26,-17.421,130.32,-12.691,.027),
  s(130.26,-12.793,134.26,-12.788,.204),
  s(134.9,-12.793,160.91,-12.75,-.026,'great-hall-gallery',1.09),
  s(139.841,-12.793,155.68,-11.192,.015),
  s(145.926,-12.793,159.847,-12.079,.052,'great-hall',1.51),
  s(151.028,-12.793,158.31,-16.158,.124),
  s(155.859,-12.793,159.84,-15.218,.051),
  s(158.954,-12.793,158.931,-18.62,-.097),
  s(158.954,-17.32,159.7,-19.306,-.078),
  s(158.954,-19.584,162.423,-19.58,.135),
  s(162.252,-19.586,162.135,-12.448,-.01,'great-hall-stage'),
  s(162.252,-16.78,158.886,-12.86,-.037),
  s(162.252,-12.792,139.79,-12.789,-.045)
]);

walk('sherfield-bar-walk','Sherfield · West stair to h-bar','Sherfield · Levels 1 and 0',
  'From the west lifts, descend past the platform landing. Walk beside the booths to Kokoro, then around the corner to the bar.',[
  s(122.91,-8.21,126.008,-7.34,-.081,'sherfield-west-lift-1'),
  s(125.86,-8.34,125.94,-14.03,-.235),
  s(125.86,-12.16,126.05,-15.607,-.17),
  s(125.86,-14.55,127.941,-14.811,-.066),
  s(127.98,-14.55,127.99,-9.913,-.345),
  s(127.98,-10.08,128.07,-7.007,-.206),
  s(127.98,-6.6,140.28,-6.788,-.049,'sherfield-lower'),
  s(135.65,-6.6,141.471,-6.37,-.036),
  s(140.56,-6.6,145.219,-5.707,-.057),
  s(141.4,-5.8,156.5,-7.1,-.101,'h-bar'),
  s(145.55,-5.8,149.341,-10.88,-.112,'kokoro'),
  s(149.63,-5.8,155.176,-6.451,-.104),
  s(154.34,-5.802,154.736,-10,-.082),
  s(154.34,-10.647,157.801,-14.099,-.093,'h-bar-counter'),
  s(154.34,-12.6,158.56,-13.41,-.071),
  s(159.27,-12.6,159.42,-15.348,-.163)
]);

walk('sherfield-teaching-walk','Sherfield · Teaching rooms to 323','Sherfield · Level 3',
  'Walk east from the study rooms, pass 309, then turn back along the breakout tables. Enter 323 and follow the ramp to the last row.',[
  s(109.25,-7.2,103.228,-4.223,-.078,'sherfield-303'),
  s(103.24,-7.2,94.66,-6.979,-.061),
  s(93.28,-7.2,88.315,-4.503,-.076,'sherfield-308'),
  s(86.62,-7.2,75.34,-7.193,-.055),
  s(79.36,-7.2,76.253,-4.79,-.093,'sherfield-309'),
  s(74.61,-7.2,70.49,-7.52,-.045),
  s(72,-7.2,72.25,-15.85,-.087),
  s(72,-14.19,72.968,-18.713,-.045),
  s(72,-17.45,78.37,-18.17,-.053),
  s(77.95,-17.45,84.456,-19.881,-.096,'sherfield-breakout'),
  s(81.8,-17.45,86.78,-20.698,-.074),
  s(85.974,-17.45,89.813,-16.468,-.035),
  s(89.164,-17.45,89.311,-12.257,-.04,'sherfield-323',1.14),
  s(89.3,-14.45,86.435,-10.44,-.057),
  s(89.3,-9.11,81.216,-9.68,-.114),
  s(85.9,-9.11,80.863,-13.917,-.137),
  s(81.8,-9.11,80.8,-16.009,-.147)
]);

function westLift(level){
  return [
    s(122.91,-9.734,123.24,-6.563,-.034,'sherfield-west-lift-'+level),
    s(122.91,-7.17,130.56,-7.13,-.05),
    s(127.764,-7.17,130.985,-8.43,-.065),
    s(130.262,-7.17,130.237,-16.7,-.036)
  ];
}
walk('sherfield-link-walk','Sherfield · Library teaching wing','Sherfield → ASL S303A · Level 3',
  'Start at the west lifts in Sherfield. Take the glazed passage into the library’s teaching wing and turn at the angled wall for S303A.',[
  ...westLift(3),
  s(130.262,-14.57,129.951,-18.331,-.047),
  s(130.262,-17.445,128.079,-18.877,-.063),
  s(128,-17.445,128.076,-24.758,-.05,'sherfield-link'),
  s(128,-22.425,128.116,-29.03,-.019),
  s(128,-27.619,127.522,-31.654,-.073),
  l(19.2,-13.594,14.176,-13.62,-.033,'library-link'),
  l(14.844,-13.594,14.51,-20.414,-.067),
  l(14.844,-20.04,12.674,-24.23,-.098,'asl-315'),
  l(14.844,-25.302,13.802,-29.476,-.076),
  l(14.844,-28.311,12.35,-29.606,-.04),
  l(12.442,-28.399,12.946,-34.587,-.069,'asl-s303a'),
  l(13.026,-33.736,16.631,-39.418,-.109)
]);

walk('student-space-walk','Sherfield · Inside Student Space','Sherfield · Level 4',
  'Leave the west lifts and follow the run of window seats. Turn past the workstations for the tea point, group rooms and booths.',[
  s(122.91,-9.801,122.14,-5.919,-.053,'sherfield-west-lift-4'),
  s(122.91,-7.2,116.973,-5.006,-.081),
  s(116.98,-7.2,110.98,-6.342,-.03),
  s(109.32,-7.2,102.82,-4.522,-.057,'student-windows'),
  s(102.46,-7.2,95.325,-7.19,-.071),
  s(96.86,-7.2,102.03,-12.37,-.052,'student-space'),
  s(101.468,-7.2,107.645,-8.216,-.072),
  s(108.65,-7.2,108.82,-13.786,-.085),
  s(108.65,-10.88,111.835,-14.215,-.112,'student-lounge'),
  s(108.65,-14.19,110.292,-16.71,-.074),
  s(108.65,-17.4,102.49,-18.67,-.087,'student-group-2'),
  s(101.525,-17.4,97.836,-20.29,-.111,'student-group-1'),
  s(95.39,-17.4,87.3,-17.678,-.071),
  s(88.2,-17.4,83,-20.63,-.105,'student-booths'),
  s(82.16,-17.4,78.294,-20.86,-.152)
]);

walk('sherfield-theatres-walk','Sherfield · Read and Pippard','Sherfield · Levels 4 and 5',
  'Take the steps to the piano in Read. Climb the raked aisle, cross the rear landing and descend into Pippard. Both rooms are shown before redevelopment.',[
  ...westLift(4).slice(0,3),
  s(130.154,-7.14,134.081,-7.4,.062),
  s(133.8,-7.14,133.971,-11.313,.174),
  s(133.86,-10.242,135.12,-12.972,.057,'read-stage'),
  s(133.86,-12.351,141.07,-12.56,.122),
  s(138.163,-12.35,142.661,-12.463,.233),
  s(142.41,-12.35,142.62,-8.102,-.118,'read'),
  s(142.41,-9.293,141.698,-6.843,-.104),
  s(142.41,-7.613,144.462,-7.424,-.084),
  s(144.571,-7.613,146.524,-8.013,-.073),
  s(146.58,-7.613,148.478,-12.62,-.197,'pippard'),
  s(146.58,-10.371,151.316,-13.096,-.24),
  s(146.58,-12.35,155.58,-12.31,-.213),
  s(151.42,-12.35,156.01,-13.171,-.081),
  s(154.25,-12.35,154.77,-15.21,-.075,'pippard-stage'),
  s(154.95,-12.35,146.16,-12.67,.12)
]);

const gallery=()=>[
  ...westLift(5),
  s(130.262,-13.2,130.571,-20.347,-.038),
  s(130.262,-17.445,131.141,-21.21,-.049),
  s(131.366,-19.13,131.468,-23.888,-.01,'blyth-gallery')
];
walk('blyth-walk','Blyth · Gallery and music rooms','Sherfield → Blyth Centre · Level 5',
  'Walk to the gallery at the west end of Sherfield. Pass the prints and continue straight ahead into the music corridor.',[
  ...gallery(),
  s(131.365,-23.88,133.071,-27.461,-.04),
  s(131.35,-27.61,131.44,-35.146,-.015),
  l(20.96,-16.393,12.39,-16.512,-.047,'blyth-centre'),
  l(16.263,-16.393,11.655,-14.766,-.062),
  l(9.925,-16.393,5.583,-17.812,-.08),
  l(3.91,-16.393,.06,-14.674,-.091),
  l(-.52,-16.393,-3.481,-16.54,-.075,'blyth-studio'),
  l(-3.641,-16.393,-3.833,-18.24,-.082)
]);
walk('salc-walk','SALC · Gallery to mezzanine','Blyth Gallery → SALC · Levels 5 and 6',
  'Follow the gallery to its far door. Walk between the seminar rooms and climb the open stair to look back over the atrium.',[
  s(131.365,-23.88,144.982,-23.186,-.043,'blyth-gallery'),
  s(136.41,-23.88,140.492,-22.83,.013),
  s(142.44,-23.88,147.77,-24.966,-.082),
  s(147.27,-23.88,147.266,-28.865,-.041),
  s(147.27,-26.882,147.324,-32.17,-.026),
  l(20.18,-32.937,7.61,-33.547,-.046,'salc'),
  l(13.504,-33.477,7.611,-32.007,-.052),
  l(7.612,-33.477,-1.33,-33.511,.232),
  l(2.029,-33.477,-3.48,-33.381,.201),
  l(-3.269,-33.477,-2.488,-30.263,-.064,'salc-mezzanine'),
  l(-3.269,-30.769,2.269,-30.692,-.036),
  l(4.672,-30.769,8.02,-34.225,-.313),
  l(11.832,-30.769,16.04,-30.423,-.057),
  l(18.586,-30.769,20.42,-33.027,-.131),
  l(20.219,-30.769,20.17,-35.13,-.031),
  l(20.219,-35.988,11.78,-34.374,-.172)
]);

walk('library-rooms-walk','Library · Study rooms and books','Abdus Salam Library · Level 2',
  'Start at the computer desks in 204. Walk round the stair to the west end of the floor. Pass the glass doors to 2B and 2C and finish beside the books.',[
  l(-5.49,-10.75,-6.09,-14.659,-.122,'library-204'),
  l(-5.49,-14.977,-6.4,-16.6,-.047),
  l(-6.16,-14.977,-6.47,-17.82,-.068),
  l(-6.16,-16.87,-11.542,-17.261,-.057),
  l(-11.2,-16.87,-11.152,-24.66,-.022),
  l(-11.2,-23.67,-13.45,-25.18,-.094,'library-stair-2'),
  l(-13.55,-23.67,-13.74,-27.65,-.046),
  l(-13.55,-27.51,-19.575,-27.63,-.057,'library-lifts-2'),
  l(-19.76,-27.51,-19.51,-34.16,-.05),
  l(-19.76,-33.924,-20.24,-41.761,-.082,'library-2b'),
  l(-19.76,-39.1,-15.363,-39.974,-.056),
  l(-16.16,-39.1,-13.547,-41.488,-.08,'library-2c'),
  l(-11.763,-39.1,-11.633,-45.33,-.109),
  l(-11.763,-45.371,-13.99,-49.329,-.123,'library-books'),
  l(-11.763,-49.375,-15.12,-49.218,-.092),
  l(-13.181,-49.375,-16.94,-48.311,-.113)
]);

walk('library-scores-walk','Library · Back stairs to music scores','Abdus Salam Library · Levels 3 to 5',
  'Walk from the physics reading room to the enclosed stair. Climb two floors and pass the glazed study bay to reach the music shelves.',[
  l(-14.27,-49.112,-20.836,-48.384,-.104,'library-reading'),
  l(-19.76,-49.112,-19.61,-39.2,-.065),
  l(-19.76,-42.683,-22.807,-38.483,-.086,'library-physics'),
  l(-19.76,-39.1,-26.464,-39.278,-.063),
  l(-26.35,-39.1,-26.274,-42.16,-.066),
  l(-26.35,-40.707,-25.964,-43.279,-.043),
  l(-25.71,-42.26,-30.54,-42.3,.184),
  l(-29.73,-42.26,-30.985,-42.985,.127),
  l(-30.63,-42.26,-30.39,-44.003,.046),
  l(-30.63,-44.02,-26.58,-44.043,.179),
  l(-26.871,-44.02,-24.82,-43.715,.064),
  l(-25.71,-44.02,-25.597,-42.045,.002),
  l(-25.71,-42.26,-30.57,-42.24,.18),
  l(-29.026,-42.26,-30.995,-42.822,.094),
  l(-30.63,-42.26,-30.53,-44.24,.019),
  l(-30.63,-44.02,-25.44,-44.011,.189),
  l(-25.71,-44.02,-25.753,-41.257,-.073),
  l(-26.123,-42.536,-26.352,-39.626,-.079,'library-engineering'),
  l(-26.149,-40.68,-19.47,-40.67,-.042),
  l(-19.29,-40.68,-16.443,-41.972,-.079,'library-bay'),
  l(-19.29,-45.63,-11.674,-45.867,-.062),
  l(-13.263,-45.63,-8.728,-46.531,-.117,'library-scores'),
  l(-6.83,-45.63,-6.528,-50.299,-.117),
  l(-6.83,-48.44,-9.39,-50.875,-.196)
]);

walk('sherfield-services-walk','Sherfield · Careers and Student Hub','Sherfield · Level 5',
  'Visit the public counters by the west lifts. Cross the Student Support lobby for the Disability Advisory Service and Student Hub.',[
  s(122.91,-9.751,119.36,-4.027,-.084,'sherfield-west-lift-5'),
  s(122.91,-7.2,119.45,-4.03,-.092,'careers'),
  s(118.634,-7.2,114.675,-7.566,-.041),
  s(114.271,-7.2,114.748,-13.758,-.074),
  s(114.271,-10.292,118.424,-12.837,-.091,'student-support'),
  s(114.271,-12.43,119.004,-12.43,-.077),
  s(114.271,-14.637,114.436,-18.512,-.061),
  s(114.271,-17.4,116.87,-20.633,-.11,'sherfield-508'),
  s(111.593,-17.4,108.417,-18.983,-.102),
  s(109.7,-17.4,102.74,-20.74,-.033,'student-hub'),
  s(102.739,-17.4,102.615,-20.72,-.121),
  s(102.739,-19.294,102.85,-21.711,-.192)
]);

walk('sherfield-dining-walk','Sherfield · Between the common rooms','Sherfield · Level 2',
  'Use the internal doors beside the east lifts. Cross the Senior Common Room and leave by the other end for the Great Hall foyer.',[
  s(42.71,-9.528,45.97,-10.633,-.094,'sherfield-junior'),
  s(43.62,-9.528,49.45,-9.59,-.059),
  s(48.874,-9.528,51.279,-8.661,-.042,'sherfield-east-lift-2'),
  s(50.377,-8.15,57.098,-8.192,-.06),
  s(56.855,-8.15,60.774,-9.417,-.07),
  s(58.25,-9.528,64.63,-9.64,-.045),
  s(62.412,-9.654,73.712,-10.581,-.061,'sherfield-senior'),
  s(69.65,-9.654,74.74,-12.286,-.122),
  s(78.713,-9.654,88.644,-8.638,-.106),
  s(87.452,-9.654,91.881,-11.549,-.093),
  s(93.927,-9.654,100.41,-9.329,-.044),
  s(100.448,-9.528,106.235,-11.643,-.109,'sherfield-registration'),
  s(106.745,-9.528,109.43,-13.324,-.074),
  s(109.738,-9.528,109.491,-15.265,-.06),
  s(109.738,-16.721,99.932,-13.512,-.093)
]);

// A continuous walk in metres east and south of Queen's Tower. The second
// pair is a sightline, followed by elevation (radians) and optional chapter
// and pace (metres per second).
// Only the view eases round corners. Feet follow the tested line on the floor.
// The north street, the two east forks, the return through the lawn and
// Watt’s Way. Use the south lane up and down the four Gabor Hall treads.
export const gardensRoute=[
  [316,-179.4,342,-200,.33,'gardens-walk',1.31],
  [310,-178.7,318,-196,.295,null,1.68],
  [301,-177.2,294,-192,.303],
  [291,-175.76,282,-190,.331,'gardens-terrace'],
  [274,-173.3,260,-185,.253],
  [255,-170.9,240,-180,.153,'ethos'],
  [241.5,-169.1,241.2,-180,.19,null,1.91],
  [231.2,-167.63,221,-165,.051,null,1.74],
  [223,-166.5,220.8,-160.6,.064,'gardens-north',1.54],
  [220.2,-165.6,222.3,-151,.048,null,1.48],
  [220.8,-160.6,224,-152,.02],
  [221.2,-158.4,232,-152,.037,null,1.43],
  [231.2,-153.3,257,-143,.094,'gardens-arc'],
  [239.6,-149.1,260,-139,.04],
  [251.3,-144.2,279,-136,.08],
  [260.1,-141,307,-133,.067],
  [270.8,-138,309,-131,.141],
  [282.8,-134.7,328,-141,.245,'wilkinson'],
  [297,-132.7,327,-137,.211],
  [310.2,-131.1,326,-125,.129],
  [317.65,-131.4,325,-117,.063,null,1.7],
  [320,-131.5,321,-104,.077,null,1.73],
  [320.67,-115.1,327,-101,.135,'gabor'],
  [321.33,-103.3,327.7,-101.65,.139,null,1.7],
  [321.3331,-100.2663,328,-101.44,.083,null,1.21],
  [324.1275,-100.4436,327.72,-101.618,-.029,'gabor-steps',.89],
  [325.1554,-100.5088,327.72,-101.618,.043,null,.79],
  [326.55,-100.597,327.6,-101.7,.011,null,.63],
  [325.1554,-100.5088,322,-104,-.092,null,.64],
  [324.1275,-100.4436,321,-100,-.196,null,.76],
  [321.39,-100.27,322,-83,.067,null,1.32],
  [322,-89.5,330,-81,.133,'eastside-bar',1.92],
  [322.38,-76.4,329,-69,.122],
  [322.8,-67,324,-58,.155,null,1.69],
  [323.1,-60.1,297,-62,.061,'gardens-east',1.37],
  [315.2,-59.2,291,-67,.063],
  [305.1,-61,278,-73,.064],
  [293,-65.9,264,-83,.107,'princes-gardens'],
  [278.8,-73.1,260,-63,.076,null,1.69],
  [263.8,-60.2,243,-49,.066,'gardens-fork'],
  [245.8,-50.5,234,-48,.071],
  [235.2,-49.1,236.5,-37,.067,'gardens-south',1.65],
  [235.8,-43.6,244,-36,.07,null,1.72],
  [236.5,-37.3,270,-40,.116,null,1.9],
  [253.4,-39.45,264,-31.74,.186,'falmouth'],
  [263,-40.68,277,-32,.268],
  [279.6,-42.76,298,-36.46,.226,'tizard'],
  [296.8,-44.93,299,-36.46,.13,null,1.87],
  [310,-46.61,329,-41,.259,'selkirk'],
  [324.2,-48.4,331.18,-40.95,.16,null,1.56],
];

// Cross between the north bollards. Climb the right centre lane at Gabor,
// return behind the post and descend the side ramp. Linstead and the bar
// share the second landing, with the restaurant door on its north wall.
export const eastsideRoute=[
  [316.54,-177.67,323.5,-170.3,.054,'eastside-walk',1.6],
  [316.59,-173.93,319.87,-162,-.047,null,1.35],
  [317.83,-170.49,324.3,-168.4,.065,'essentials',1.7],
  [318.26,-163.57,324.92,-166.32,.105],
  [318.6,-156.1,322.21,-143,.027],
  [318.64,-149.1,325.5,-141.88,.119,'wilkinson',1.65],
  [318.77,-142.18,327.74,-141.96,.117,null,1.57],
  [319.46,-135.57,324,-114,.162],
  [320.15,-125.68,326.3,-105,.225],
  [320.67,-115.1,328.7,-101.68,.153,'gabor',1.93],
  [321.25,-104.33,329,-102.1,.069,null,1.48],
  [321.283,-100.268,330.6,-101.85,-.11,'gabor-steps',.99],
  [322.47,-100.343,329,-101.37,-.257,null,.858],
  [324.58,-100.477,330.72,-101.7,.026,null,.874],
  [327.022,-100.632,330.66,-101.68,.029,'gabor-porch',1.03],
  [329.467,-100.787,330.75,-101.53,-.095,null,.59],
  [328.5,-101.76,327.75,-104.01,.02,null,.54],
  [326.164,-101.52,319,-106.26,-.12,null,1.05],
  [325.25,-104.62,322,-108.6,-.164,'gabor-ramp',.91],
  [325.04,-105.807,322.5,-109.72,-.18,null,.91],
  [323.684,-105.701,323.17,-115.55,-.106,null,.98],
  [323.03,-115.69,314.6,-120,-.014,null,1.51],
  [322.951,-116.937,298,-113,.016,null,1.02],
  [320.386,-116.774,318.71,-98,.067,null,1.42],
  [321.21,-102.4,323,-87,.045],
  [321.92,-92.03,329.81,-82.1,.092,'eastside-bar',1.8],
  [322.24,-81.23,329,-81,.092,null,1.73],
  [322.646,-70.5,331.9,-64.05,.087,'linstead',1.56],
  [323.36,-64.38,332.9,-63.54,.059,null,1.26],
  [323.534,-62.558,332.27,-63.61,-.157,null,.95],
  [325.51,-62.67,332.08,-63.579,-.089,null,.84],
  [327.62,-62.8,332.68,-64,.066,null,1.03],
  [329.28,-63.01,331.6,-65.71,.018,'eastside-door',.95],
  [331.502,-64.85,331.77,-66.15,-.054,null,.79],
];

// Through the opening between the two planters. Cross the door track
// twice before the turn around the end of Faculty by the Grantham stairs.
export const facultyRoute=[
  [80.293,-83.735,79.868,-59.511,0.176,'faculty-walk',1.67],
  [80.829,-79.267,82.408,-58.91,0.19],
  [81.852,-74.354,84.307,-59.863,0.273],
  [81.11,-70.306,85.594,-59.967,0.239,'faculty-glass',1.46],
  [80.781,-67.967,84.703,-60.092,.135,null,1.32],
  [79.79,-66.49,79.87,-59.43,.181,null,1.35],
  [76.501,-66.158,69.342,-58.842,0.112,'faculty-turn',1.5],
  [72.142,-65.805,65.027,-57.71,0.084],
  [69.398,-64.499,66.047,-57.852,0.083],
  [66.011,-63.015,66.161,-57.654,0.004,'faculty-door',1.18],
  [65.72,-61.318,66.31,-56.413,-0.06,null,0.91],
  [66.093,-58.219,66.428,-55.43,-0.063,null,0.656],
  [66.325,-56.287,67.047,-55.331,-.14,'faculty-lobby',0.526],
  [66.175,-57.465,67.701,-58.21,.027,null,.49],
  [66.003,-58.96,65.317,-60.473,.076,null,.631],
  [65.783,-60.792,62.364,-60.16,.057,null,.861],
  [60.436,-60.553,63.277,-53.997,0.049,'faculty-terrace',1.31],
  [56.783,-59.741,61.218,-49.91,0.081],
  [57.147,-54.578,62.27,-49.361,0.085],
  [56.921,-50.476,62.424,-48.191,0.031,null,1.16],
  [55.624,-48.474,60.873,-53.353,0.178,null,0.848],
  [55.174,-49.728,57.11,-56.789,0.113,null,1.14],
  [54.467,-54.414,49.332,-58.568,0.071,'sherfield-walkway',1.509],
  [54.318,-59.324,47.161,-59.553,0.074],
];

export const walkRoute = [
  [179.77,-80.64,166,-79,.23,'entrance-walk'],
  [175.77,-80.16,166,-79,.09],
  [169.81,-79.44,155,-78,.03],
  [163.85,-78.73,155.76,-77.33,.03,'reception'],
  [161.87,-78.50,153,-80,.03],
  [158.05,-85.19,145.07,-84.25,.04],
  [145.07,-84.25,132,-85,.02],
  [139.34,-85.80,129,-84.6,.04],
  [133.38,-85.09,125.88,-84.19,.10],
  [128.32,-84.48,114,-84.7,.05],
  [125.88,-84.19,90,-85,.09,'dalby-bridge'],
  [115.30,-85.12,75,-82,.15],
  [109,-81.1,85,-63,.19],
  [105.28,-75.79,65,-42.56,.08,'faculty-ramp'],
  [103.36,-74.13,54,-33,.01],
  [85,-59,56,-34,-.045],
  [65,-42.5,51,-30,-.02],
  [51.9,-31.75,49,-28,.01],
  [51.55,-29,35,-28.5,.08,'covered-way'],
  [43,-29,23,-26,.04],
  [34,-28.55,0,-23,.04],
  [26.6,-26.6,0,-23,.06],
  [20.7,-26.1,0,-23,.09],
  [12,-24.85,-32,-17,.12,'plaza-east'],
  [-2.5,-23.4,-10,-10,.13,'dangoor-plaza'],
  [-22,-20,-42,-13,.1],
  [-43,-17,-60,-11,.1,'sherfield'],
  [-56,-15,-63,-9,.01],
  [-64,-11.42,-46,1.9,-.03],
  [-54,-4.02,-20,21,.07,'queens-lawn'],
  [-44,3.39,0,0,.625],
  [-34,10.8,0,0,.195],
];

// Follow the pavement, turn into the arch and take the west branch of the
// cross path to the residence. Look back across the quad on the return.
export const beitRoute = [
  [-57,-170.4,-80,-173,.216,'beit-walk'],
  [-67,-169.19,-80,-173,.336],
  [-75.7,-168.13,-81.8,-171.41,.38,null,1.64],
  [-81.55,-167.37,-81.9,-171.4,.337,'beit-gateway',1.25],
  [-81.9,-171.4,-82.48,-177.16,.291,null,1.32],
  [-82.22,-174.61,-83.1,-179.22,.469,'beit-vault',1.28],
  [-82.55,-177.91,-87.6,-225.51,.151,null,1.5],
  [-82.95,-181.88,-87.6,-225.51,.103,null,1.52],
  [-83.46,-186.89,-92.39,-189.3,.158,'beit-shelter',1.45],
  [-89.43,-186.29,-102.26,-186.54,.248],
  [-95.40,-185.69,-102.26,-186.54,.25,'beit-west-door',1.58],
  [-99.18,-185.31,-102.26,-186.54,.237,null,1.05],
  [-95.40,-185.69,-95.9,-202,.321,null,1.41],
  [-89.43,-186.29,-62.46,-190.54,.219,'beit-east-door'],
  [-83.46,-186.89,-65,-198,.233,null,1.53],
  [-84.17,-193.99,-87.6,-225.51,.22,'beit-quad'],
  [-85.06,-203.01,-87.6,-225.51,.161],
  [-86.24,-214.69,-87.6,-225.51,.34,'beit-union',1.6],
  [-86.81,-220.39,-87.6,-225.51,.359,null,1.37],
  [-87.12,-223.07,-87.6,-225.51,.143,null,1.12],
];

// The sign is on the return of the library façade. Cross the colonnade
// before turning north through the recessed doors underneath Sherfield.
export const sherfieldEntranceRoute = [
  [12,-24.85,-32,-17,.12,'sherfield-entrance-walk'],
  [-2.5,-23.4,-26,-20,.168],
  [-14,-21.4,-32,-25,.236],
  [-23.7,-19.6,-65,-15,.117,'sherfield-terrace'],
  [-38,-17.9,-57,-19,.089],
  [-49,-16.86,-67,-14,.139,'sherfield-glass'],
  [-56,-17.21,-69.64,-16.95,.145],
  [-61,-17.95,-69.64,-16.95,.102,'sherfield-entrance',1.56],
  [-66.6,-17.31,-71.1,-16.78,.185,null,1.4],
  [-69.64,-16.95,-73.36,-18.18,.091,null,1.19],
  [-72.72,-16.59,-73.36,-21.75,.053,'sherfield-doors',1.12],
  [-73.36,-21.75,-73.88,-26,.035,'sherfield-foyer',1.29],
  [-73.60,-23.69,-74.3,-30,.086,null,1.09],
];

// Start at Sherfield's south doors. The two short paths on either side
// of the library meet in the glazed bay. Take the inner door to the desk,
// then turn back through the same opening and leave by the south doors.
export const libraryRoute=[
  [-73.36,-21.75,-72.72,-16.59,.035,'library-walk',1.28],
  [-72.72,-16.59,-69.27,-16.95,.061,null,1.19],
  [-69.27,-16.95,-67.1,-12.86,.048,null,1.23],
  [-68.22,-12.83,-67.7,-2.06,.25,'library-approach',1.49],
  [-68.42,-7.81,-67.708,-2.063,.204,null,1.18],
  [-67.903,-3.641,-67.191,2.115,.041,'library-north',1.15],
  [-67.708,-2.063,-66.7,6.293,.018,null,1.25],
  [-67.191,2.115,-73.6,2.91,.034,'library-lobby',1.1],
  [-69.176,2.36,-73.7,2.92,.018,null,1.13],
  [-70.704,2.55,-73.32,1.29,.025,'library-welcome',.70],
  [-69.176,2.36,-70.5,4.15,.018,null,.72],
  [-67.191,2.115,-66.67,6.3,.051,null,1.18],
  [-66.673,6.293,-65.96,12.04,.037,'library-exit',1.29],
  [-66.33,9.062,-64.31,25,.074],
  [-65.962,12.039,-64.8,23,.105,'library-garden',1.63],
  [-65.17,18.45,-67.23,24.6,.1],
  [-64.31,25.8,-63.2,35.5,.113],
  [-63.2,35.5,-60.8,50,.126,'library-crossing',1.75],
  [-62.4,43.3,-61.25,50.3,.047,null,1.72],
  [-61.3,50.3,-75.9,42.6,.23,'library-corner',1.42],
  [-67.4,51,-77.4,42,.217],
  [-77,52,-83.19,43.25,.286,'library-road',1.85],
  [-87.45,53.12,-86.46,43.7,.396],
  [-92.1,53.72,-73.43,42.31,.294,null,1.42],
];

// In by Rasa Kitchen, up the eastern aisle to the windows, back down the
// central aisle to the western pair of doors.
export const juniorRoute = [
  [15.999,-54.995,12.595,-50.619,0.05,'junior-walk',1.44],
  [13.664,-54.406,11.995,-49.353,0.062,null,1.23],
  [12.296,-53.756,12.874,-45.719,0.053,'jcr-entry',1.35],
  [12.702,-50.471,14.205,-42.709,0.03,null,1.13],
  [13.053,-48.554,16.415,-46.962,-0.017,'jcr-bar',1.12],
  [14.515,-47.352,19.684,-43.116,0.051,null,1.069],
  [14.733,-45.569,18.783,-39.731,0.009,null,1.23],
  [15.079,-42.55,11.406,-38.053,0.024,'jcr-seats',1.277],
  [15.152,-40.615,5.093,-39.833,0.032,null,1.244],
  [13.596,-40.083,2.109,-43.034,0.028,null,1.183],
  [11.438,-39.843,4.567,-45.057,0.03,'jcr-column',1.204],
  [10.074,-41.111,4.622,-48.449,0.013,null,1.184],
  [9.716,-44.113,3.892,-47.465,0.042,null,1.352],
  [9.329,-46.426,2.637,-47.884,0.068,null,1.15],
  [7.635,-46.638,3.557,-49.114,0.062,'jcr-exit',1.07],
  [5.769,-46.374,4.786,-52.622,0.035,null,1.094],
  [5.409,-48.629,4.264,-54.054,0.054,null,1.248],
  [5.134,-50.883,1.506,-53.517,0.055,null,1.145],
  [4.744,-53.22,-2.72,-54.079,0.032,'jcr-return',1.177],
  [2.455,-53.294,-3.678,-55.065,0.067,null,1.223],
];

// Use both doors of the Senior Common Room, then cross straight to ACEX.
export const commonRoomRoute = [
  [-50.429,-47.053,-45.15,-44.815,0.072,'common-room-walk',1.625],
  [-46.931,-47.38,-45.155,-44.774,0.097,null,1.234],
  [-45.473,-47.547,-44.757,-41.297,0.067,'scr-door',1.216],
  [-45.161,-44.824,-43.187,-37.692,0.032,null,1.244],
  [-44.886,-42.419,-39.674,-39.362,0.017,'scr-tables',1.286],
  [-42.492,-42.603,-31.305,-42.927,0.018,null,1.72],
  [-39.979,-42.904,-36.185,-45.549,0.026,null,1.357],
  [-38.24,-43.103,-37.883,-50.095,0.04,'scr-east-door',1.238],
  [-38.513,-45.482,-39.138,-50.948,0.041,null,1.448],
  [-38.889,-48.772,-39.287,-52.25,0.073,'acex',1.39],
  [-39.161,-51.147,-39.368,-58.058,0.136,null,1.23],
  [-38.469,-52.525,-39.378,-58.49,0.211,'acex-stairs',1.146],
  [-38.717,-55.073,-39.347,-58.483,0.181,null,1.17],
  [-38.965,-57.227,-40.164,-59.557,0.021,null,1.041],
  [-39.915,-57.736,-40.633,-60.933,0.006,'acex-lobby',1.059],
  [-40.149,-59.782,-42.262,-60.565,0.08,null,1.13],
];

// Look across to Shop Extra, then move north with the narrower stretch of
// gallery. The open ramp towards Huxley is on the south side of the building.
export const sherfieldRoute = [
  [56,-61,47.12,-59.51,.04,'sherfield-walk',1.95],
  [48.39,-59.68,43.5,-57.7,.08,null,1.7],
  [47,-59.5,43.5,-57.7,.06,null,1.7],
  [43.5,-57.7,28,-55.7,.02,null,2.18],
  [34.558,-56.676,22,-55.5,-.09,'walkway-ramp',1.88],
  [27.8,-55.7,16.92,-52.02,.055],
  [18,-54.467,6.2,-50.7,.05,'sherfield-east',2],
  [9,-53.334,1.2,-52.45,.07],
  [2.1,-52.466,-3.15,-54.82,.13,'william-penney',1.88],
  [-1.48,-52.01,-16.2,-53.1,.06,null,1.48],
  [-5.964,-51.52,-5.505,-49.232,.088,'walkway-east',1.24],
  [-9.213,-52.169,-12.846,-48.734,.03,null,1.64],
  [-15.038,-50.295,-19.4,-53.232,-.037,'visual-corridor',1.68],
  [-19,-49.741,-23.81,-52.7,-.037,null,1.79],
  [-28.01,-49.313,-35.6,-49.9,.093],
  [-33.934,-48.303,-39.174,-51.256,.094,'acex',1.84],
  [-38.488,-48.516,-45.03,-46.175,.034],
  [-43,-47.903,-51.1,-49.83,.078,'sherfield-shops',1.91],
  [-47.862,-46.88,-51.1,-49.83,.082,null,1.65],
  [-50.906,-47.095,-55.6,-45.3,.033,null,1.54],
  [-53.978,-47.549,-55.55,-43.695,.038,'shop-extra',1.45],
  [-57.906,-46.696,-64.4,-42.6,.024,null,1.8],
  [-62.846,-45.879,-73.5,-44.4,.035,'walkway-gallery',2.15],
  [-68.784,-44.998,-77.14,-42.591,.052],
  [-75,-44.092,-78.389,-40.889,.08,'walkway-west',1.64],
  [-78.848,-43.654,-78.389,-40.889,.063,null,1.26],
  [-81.713,-43.639,-85.1,-40.6,.063,null,1.86],
  [-86.728,-43.482,-99.2,-42.54,.094],
  [-95.705,-42.772,-116,-39.65,.026,'walkway-posters',2.01],
  [-104.651,-41.785,-110.2,-39.541,.029],
  [-117.557,-40.22,-125,-40.3,.04],
  [-121.548,-39.911,-143,-37.46,.04,'huxley-bridge',2.07],
  [-128.51,-39.185,-136.22,-34.66,-.071],
  [-137.452,-38.162,-146.62,-37.39,.017,null,1.86],
  [-143.413,-37.479,-146.67,-40.54,.026,'huxley-walkway',1.56],
  [-146.343,-37.137,-146.673,-40.03,.068,null,1.29],
  [-146.64,-39.63,-149.35,-44.33,.02,null,1.32],
  [-147.04,-42.88,-153.5,-42.07,-.12,'huxley-stairs',1.38],
  [-151.71,-42.31,-159,-41.41,-.31,null,1.55],
  [-155.29,-41.87,-162,-41.15,-.265,null,1.55],
  [-159.06,-41.41,-167.21,-44.64,.015,null,1.85],
  [-163.76,-42,-171.47,-38.03,.07,'huxley-reception',2.05],
  [-168.46,-42.47,-175.09,-46.27,-.02,null,1.85],
  [-175.22,-42.6,-178.53,-42.29,.13,null,1.65],
  [-178.3,-42.22,-190,-40.8,-.07,'huxley',1.45],
  [-180.09,-42.01,-194,-44.85,-.06,null,1.3],
  [-182.96,-41.65,-186,-52,.11,null,1.15],
  [-186.54,-41.22,-180.17,-42.7,.31,null,1.1],
];

// East to west along Imperial College Road. Alternate the two frontages
// with views along the road so the turn towards each subject starts early.
export const roadRoute = [
  [197.6,19.3,161,23.8,.15,'road-walk',2.45],
  [185.9,20.7,162,35,.24],
  [175,21.99,158,33.8,.19],
  [167,22.935,143,19,.17],
  [158,24,149,6,.255,'mechanical',2.45],
  [146,25.662,134.05,22.55,.18,'road-coach',2.5],
  [132,27.6,116,28.8,.065,'road-gatehouse'],
  [119.8,28.4,91,35,.15],
  [106,30.187,83,50,.23],
  [92,32,78,53,.28,'rcs',2.45],
  [78,33.448,50,30,.18],
  [63,35,52.75,23.11,.23,'skempton',2.35],
  [50,36.486,36.2,21.45,.33],
  [39,37.743,18.4,43.5,.22],
  [28,39,23.6,54.3,.255,'fleming',2.4],
  [17,40.375,-2,40.85,.235],
  [7,41.625,0,0,.54,'lawn-road',2.15],
  [-1,42.625,0,0,.58,null,2.15],
  [-11,43.875,-33,47,.2],
  [-20,45,-33,59,.24,'chemistry',2.45],
  [-37,47.187,-57.5,60,.26],
  [-50,48.859,-58.5,64.3,.21],
  [-61.2,50.3,-58.5,64.3,.165,'chemistry-west',2.15],
  [-72,51.362,-94,60,.17],
  [-79.5,52.1,-94,65,.24,'wolfson',2.55],
  [-97.3,54.2,-106.8,44.5,.23],
  [-110,55.939,-121.4,57.5,.115],
  [-121.4,57.5,-144,61.16,.12,'falmouth-gate',2.5],
  [-135,59.174,-145,75,.245],
  [-143,60.158,-160,64,.2],
  [-153.9,61.5,-156,47,.31,'queens-gate',2.4],
  [-165,62.839,-185.9,62.75,.18],
  [-173.8,63.9,-196,63,.12,null,2],
  [-180.2,64.7,-182,51,.2,'road-west',1.36],
  [-184.9,65.3,-160,54,.21,null,1.25],
  [-187.4,65.7,-145,60,.19,null,1.18],
];

// Stay on the south pavement for the entrance steps. The zebra at
// the College of Music leads across the central island to the Beit side.
export const consortRoute = [
  [167,-183.1,124,-178,.15,'consort-walk',2.14],
  [159,-181.95,135,-183,.21],
  [148.9,-180.55,142,-198,.31,'jamaica-house',2.13],
  [138,-178.65,127,-191,.217],
  [126,-176.57,97,-172,.184,'goldsmiths-wing'],
  [114.1,-174.5,95,-163.4,.341],
  [102,-173.08,81,-165,.34],
  [94.4,-172.1,84,-164,.331,'mines',2.23],
  [87,-171.2,84.3,-161.9,.466,null,1.71],
  [82,-170.6,84.3,-161.9,.439,null,1.59],
  [74,-169.64,59,-165,.22,null,2.22],
  [65,-168.5,46,-189,.326,'albert-court'],
  [52,-166.91,43,-188,.435],
  [38,-165.2,17,-175,.302],
  [30,-164.2,4,-160,.235,'mines-west'],
  [22,-163.2,10,-154,.401],
  [11,-163.30,-12,-154,.334],
  [0,-162.06,-22,-157,.196],
  [-6,-161.42,-16,-164,.113,'music-crossing',2.15],
  [-12.79,-160.6,-14.51,-175.52,-.06,null,1.69],
  [-13.4,-166.1,-24,-202,.124,null,2.17],
  [-14.51,-175.52,-32,-188,.18,null,1.69],
  [-21,-174.73,-43,-164,.198,'royal-music',2.13],
  [-29,-173.78,-19,-155,.395,null,1.81],
  [-39,-172.6,-58,-149,.218,null,2.17],
  [-46,-171.75,-88,-164,.129,'beit-east'],
  [-57,-170.4,-82,-149,.245,'roderic-hill'],
  [-66.5,-169.25,-84,-148,.278],
  [-73,-168.45,-90,-166,.172,'beit-arch',2.04],
  [-78,-167.83,-83,-172,.244,null,1.65],
  [-81.55,-167.37,-82.9,-182,.111,null,1.36],
  [-87,-166.72,-99,-169,.152,'blackett-east',1.94],
  [-98,-165.53,-118,-148,.196],
  [-102.4,-165,-134,-142,.244],
  [-112,-163.82,-143,-152,.302],
  [-121,-162.72,-134,-166,.289,'holy-trinity',2.32],
  [-127.9,-161.89,-132,-166,.578,null,1.72],
  [-133.3,-161.24,-132,-166,.49,null,1.57],
  [-141.8,-160.21,-154,-158,.197,null,2.16],
  [-148,-159.44,-164,-139,.27,'blackett'],
  [-157,-158.33,-170,-140,.307],
  [-165,-157.35,-196,-150,.16,'consort-west'],
  [-174,-156.25,-188,-157,.22],
  [-182,-155.32,-196,-156,.226],
  [-190,-154.34,-217,-147,.235,null,2.11],
  [-194.8,-153.75,-207,-139,.161,'queens-corner',1.75],
  [-199,-152.48,-181,-119,.188,null,1.43],
  [-203,-151,-160,-149,.16,null,1.19],
];

// Keep the east footway through the narrower gap behind the hire bikes.
// At the south end, turn left round the garden of No. 170 towards Falmouth Gate.
export const gateRoute=[
  [-195.3,-144.1,-190,-102,.132,'gate-walk',1.84],
  [-194.6,-139.3,-188,-103,.163],
  [-193.6,-132,-190,-110,.144],
  [-192.5,-124,-178,-113,.264,'gate-cycles',2.12],
  [-191.43,-116,-166,-113,.386],
  [-190.34,-108,-167,-102,.296],
  [-189.4,-101,-168,-101,.324,'blackett-court'],
  [-188.3,-93.4,-172,-103,.382,null,1.82],
  [-187.62,-87.1,-177,-83,.267,null,2.07],
  [-186.86,-80,-181,-62,.179,'huxley-north'],
  [-186.11,-73,-180,-61,.387],
  [-185.25,-65,-179,-56,.458,'huxley-bays'],
  [-184.52,-58.3,-181,-39,.162],
  [-184.13,-54.72,-210,-37,.287,'gate-terrace',1.86],
  [-183.48,-48.7,-196,-24,.174,null,1.53],
  [-183.03,-44.5,-180.49,-42.7,.145,'huxley',1.28],
  [-182.78,-42.3,-177.4,-42.6,.182,null,1.21],
  [-182.32,-38,-177,-28,.146,null,1.43],
  [-181.7,-32.2,-196,-16,.206,'thai-embassy',2.26],
  [-180.96,-26,-207,-16,.293],
  [-180.21,-19.7,-175,8,.181,'alexandra-north'],
  [-179.5,-13.7,-174,-1,.467,null,1.85],
  [-179.3,-8.4,-172,1,.532],
  [-178.98,-3,-197,14,.247,'gate-hotel',1.93],
  [-178.62,1.3,-206,8,.304,null,1.82],
  [-178.51,5.6,-175,17,.14,'alexandra-court',1.43],
  [-178.05,9.32,-159,13.57,.226,null,1.22],
  [-177.86,10.73,-159,7.94,.273,null,1.23],
  [-177.4,12.62,-159,3,.259,null,1.52],
  [-175.83,18.3,-171,29,.345,'alexandra-south'],
  [-174.69,25.3,-169,34,.489],
  [-173.79,32.1,-168,41,.314,'gate-shutters'],
  [-172.82,39.5,-166,45,.332],
  [-171.96,46,-169,68,.134,'gate-zebra'],
  [-171.1,52.5,-166,79,.205,null,1.94],
  [-170.48,57.1,-160,72,.224,'road-west',1.8],
  [-170,60.6,-150,66,.204,null,1.6],
  [-169.7,63.4,-147,60.3,.179,null,1.7],
  [-163.2,62.6,-123,56,.133],
  [-155,61.65,-121.4,57.5,.163,null,1.38],
];

const sections={
  'faculty-walk':['Walk past Faculty','Cross the court, pass the ramp, walk into the Faculty vestibule and follow the blue and lime seats round the west corner.'],
  'faculty-glass':['Faculty glazing','The bands of blue enamel continue above the ramp. Look up through the clear panes to see the office lights.'],
  'faculty-turn':['Across the blue façade','Look towards the dark end of the glass. Two square planters flank the entrance.'],
  'faculty-door':['Faculty entrance','Between the two small trees, the outer doors open into the short glazed vestibule.'],
  'faculty-lobby':['Faculty vestibule','The inner door stays closed. Turn back to see the square and the benches through the glass.'],
  'faculty-terrace':['West terrace','The blue and lime seats are on the same level as Dalby Court. The ramp drops below them on its way to Skempton.'],
  'sherfield-walkway':['Sherfield Walkway','Return to the head of the stairs. Look for the magenta band above the Walkway.'],
  'eastside-walk':['Eastside','Walk between the steel bollards and follow the garden lane towards Wilkinson Hall.'],
  'essentials':['Essentials','The shop doors are across the lightwell on a level path from the street.'],
  'gabor-porch':['Gabor Hall porch','Look through the doors to the red reception area, then turn back towards the garden.'],
  'gabor-ramp':['Gabor Hall ramp','Turn behind the handrail and take the ramp along the lightwell to the lane.'],
  'linstead':['Linstead Hall','The long ramp rises to a landing shared with the restaurant.'],
  'eastside-door':['Eastside entrance','Under the canopy the restaurant door is on the left. Linstead Hall faces the garden.'],
  'gardens-walk':['Weeks Hall','Look up at the concrete tower, then follow the white terrace west towards Ethos.'],
  'gardens-terrace':['The north terrace','A line of shallow stone steps leads to the porches below the balustraded balconies.'],
  'ethos':['Ethos Sports Centre','Two ramps flank the entrance below the timber canopy. Cross to the garden gates.'],
  'gardens-north':['North gate','Pass between the iron gates. Turn left onto the curved path.'],
  'gardens-arc':['Under the planes','Follow the gravel bend across the lawn. The low lights mark the route after dark.'],
  'wilkinson':['Eastside','Wilkinson Hall stands beyond the trees. Turn right along the lane for Gabor Hall.'],
  'gabor':['Gabor Hall','The stepped entrance comes into view on the left. Line up with the right-hand stairs.'],
  'gabor-steps':['Gabor steps','Climb four treads to the landing. Follow the vertical lettering to the recessed glass doors.'],
  'eastside-bar':['Eastside Bar','The garden tables stand beside a lightwell. Look across it for the second, raised terrace.'],
  'gardens-east':['Eastside fork','Take the curved path past the low lights and the tall plane trees.'],
  'princes-gardens':['Prince’s Gardens','At the crossing, turn left towards the wooden benches on the southwest path.'],
  'gardens-fork':['Southwest path','Join the straight path beside the hedge, then turn left at the west wall.'],
  'gardens-south':['Watt’s Way gate','Pass through the railings and turn left towards Southside.'],
  'falmouth':['Falmouth and Keogh','Look across the lightwell to the bridge under the black canopy.'],
  'tizard':['Tizard Hall','The recessed door sits between pale stone piers. Look above for the bronze rails and six residential storeys.'],
  'selkirk':['Selkirk Hall','The easternmost hall faces the corner where the lane returns to Eastside.'],
  'library-walk':['Leaving Sherfield','Step out under the canopy. Turn left past the blue banner and right beside the library café.'],
  'library-approach':['Abdus Salam Library','Follow the café windows to the north doors. Look up at the three tiers of glass fins.'],
  'library-north':['North entrance','Enter the glass vestibule below the blue sign. Look through to the doors on the opposite side.'],
  'library-lobby':['Library vestibule','Turn right through the inner doors for the welcome desk. Queen’s Lawn is behind you.'],
  'library-welcome':['Welcome desk','The reader gates are to the left of the desk. Return to the glass lobby and turn right for the south exit.'],
  'library-exit':['South exit','Leave by the opposite doors. Follow the windows with the raised garden on your left.'],
  'library-garden':['Library garden path','Continue past the study rooms. Watch the reflection of Queen’s Tower move across the glass.'],
  'library-crossing':['Queen’s Lawn crossing','Follow the end of the planting bed to the zebra crossing opposite the Chemistry steps.'],
  'library-corner':['Imperial College Road','Turn west along the road and look up at the narrow windows cut into the concrete.'],
  'library-road':['Library south wing','Look back along the two glazed storeys. At street level the reading rooms face the silver birches.'],
  'beit-walk':['Prince Consort Road','Follow the stone arches and round windows to the black iron fanlight.'],
  'beit-gateway':['Beit Hall','Look up at the carved keystone, then pass between the open gates.'],
  'beit-vault':['Under the arch','Three pale vaults cross the passage. The bronze memorial is on the right.'],
  'beit-shelter':['Beit Quad','Take the path left in front of the covered cycle racks.'],
  'beit-west-door':['Beit Hall · west wing','The residence steps lead to a timber door. Turn back here to see the opposite wing.'],
  'beit-east-door':['Beit Hall · east wing','Look across the paving to the east entrance, then turn left between the lawns.'],
  'beit-quad':['Beit Quadrangle','Follow the central path between the lamps towards the clock.'],
  'beit-union':['Imperial College Union','The Union entrance is under the blue canopy. Turn round on foot to see the gables above the arch.'],
  'sherfield-entrance-walk':['Dangoor Plaza','With Queen’s Tower on your left, follow the terrace beside Sherfield.'],
  'sherfield-terrace':['Sherfield terrace','Keep the café tables on your right and the long flight of steps on your left.'],
  'sherfield-glass':['Library corner','Look past the library glazing for the white letters above the recessed entrance.'],
  'sherfield-entrance':['Sherfield Building','Follow the paving under the sign. The doors are round the corner to the right.'],
  'sherfield-doors':['South entrance','Turn right and walk through the glazed doors beneath the colonnade.'],
  'sherfield-foyer':['Sherfield foyer','Step inside the ground-floor lobby. The two Walkway entrances are one floor above.'],
  'walkway-west':['Sherfield Building · West','The west lift lobby is on your left beside the burgundy column.'],
  'walkway-east':['Sherfield Building · East','Look left beside Pizza Pi for the east entrance and its second pair of doors.'],
  'gate-walk':['Prince Consort Road','Head south beside the stone end wall of Blackett Laboratory. Pass the red roof of the bus shelter on your right.'],
  'gate-cycles':['Queen’s Gate cycle hire','The hire docks run along the kerb. Look over the pale wall to the green panels of the physics laboratories.'],
  'blackett-court':['Blackett cycle court','Look back across the stands to the small square windows in the red brick wall. Huxley closes the south end of the court.'],
  'huxley-north':['North end of Huxley','Follow the deep concrete window surrounds as they turn the corner onto Queen’s Gate.'],
  'huxley-bays':['Huxley Building','Small barred windows sit in the dark base below the precast grid. The entrance is just past the telephone kiosk.'],
  'gate-terrace':['Queen’s Gate Terrace','Look across the central reservation to the white corner houses, then turn left towards Huxley.'],
  'thai-embassy':['Royal Thai Embassy','Across the road the Thai and ASEAN flags hang above the projecting porches. The hotel is next door.'],
  'alexandra-north':['Alexandra Court','At the end of Huxley, red brick replaces concrete. Three iron balconies span the space between two pale stone bays.'],
  'gate-hotel':['The Queen’s Gate Hotel','Look across to the Union flag and the dark steps. A continuous hedge links four first-floor balconies.'],
  'alexandra-court':['The garden gate','Look through the iron gates between the clipped hedges. The two wings step back around a narrow court.'],
  'alexandra-south':['Southern wing','Follow the railings past the second projecting bay. Look up for white dormers and the slate turret.'],
  'gate-shutters':['170 Queen’s Gate','The green shutters mark the side of the former Rector’s residence. Its main door faces Imperial College Road.'],
  'gate-zebra':['Queen’s Gate crossing','The zebra crosses in two stages, with a refuge between the carriageways. Stay on this pavement and turn left at the garden wall.'],
  'consort-walk':['Exhibition Road','Follow the south pavement of Prince Consort Road. The pale stone wall on the left belongs to the Royal School of Mines.'],
  'jamaica-house':['Jamaican High Commission','Look across the refuge island for paired gables and the white balcony above the entrance arches.'],
  'goldsmiths-wing':['Goldsmiths’ Wing','Follow the deep window bays to the tall stone arch ahead. Look for the projecting lamps on the piers.'],
  mines:['Royal School of Mines','The two memorials flank the steps. Look up to see the curved windows under the half dome.'],
  'albert-court':['Albert Court','Across the road, pale balconies run between round bays above the red brick and black railings.'],
  'mines-west':['West end of Mines','Pass the red telephone box where the stone wall meets the brick entrance to the music college.'],
  'music-crossing':['Prince Consort Road crossing','Cross at the zebra towards the Royal Albert Hall. Turn left on the far pavement.'],
  'royal-music':['Royal College of Music','Look back at the clock, pointed turrets and canopy. The South Steps up to the Royal Albert Hall are behind you.'],
  'beit-east':['Beit Hall','Follow the red brick wall past the stone pediment and arched windows towards the Union entrance.'],
  'roderic-hill':['Roderic Hill Building','Across the road, a long canopy shades the steps. The tall stone ribs separate rows of bronze-framed windows.'],
  'beit-arch':['Beit arch','Look through the fanlight arch into Beit Quadrangle. Choose Walk here to turn into the courtyard.'],
  'blackett-east':['Blackett Laboratory','Continue to the second zebra. The gap between the teaching blocks opens onto the service drive.'],
  'holy-trinity':['Holy Trinity','Look up above the three pointed doors, past the stone tracery to the two bells in the gable.'],
  blackett:['Physics entrance','Blackett’s tall window bays run along the opposite pavement to Queen’s Gate.'],
  'consort-west':['Prince Consort Road','The white garden wall leads to narrow balconies on the last house. The phone boxes face the corner from the Blackett side.'],
  'queens-corner':['Queen’s Gate','Turn to look east past Blackett and Holy Trinity, back towards Beit Hall and the music college.'],
  'entrance-walk':['Main Entrance','Go up the granite steps on Exhibition Road and through the sliding doors.'],
  reception:['Reception','Pass the desk on the right and follow the corridor up to the glass doors.'],
  'dalby-bridge':['Dalby Court','Cross the bridge, then turn left at the brick corner towards the blue Faculty Building.'],
  'faculty-ramp':['Faculty Building','Descend the timber ramp. At the bottom, turn right towards the covered passage.'],
  'covered-way':['Skempton passage','Continue past the cycle stands towards the daylight and the tower.'],
  'plaza-east':['Dangoor Plaza','Keep Sherfield’s long glass façade on your right and Queen’s Tower on your left.'],
  'dangoor-plaza':['Queen’s Tower','Pass the two stone lions and follow the terrace towards the library.'],
  sherfield:['Sherfield Building','At the end of the row of seats, turn left onto the diagonal granite path.'],
  'queens-lawn':['Queen’s Lawn','Look back across the lawn towards the tower, Sherfield and the route from Dalby Court.'],
  'sherfield-walk':['Dalby Court','Pass under the magenta sign with the map on your right. Bear left as the glazed passage opens out.'],
  'sherfield-east':['Sherfield Walkway','Pass Rasa Kitchen and the Junior Common Room on the left. The blue rail on your right ends at William Penney Laboratory.'],
  'william-penney':['William Penney Laboratory','Watch for the eight screens of the Data Science Institute’s Visual Corridor on the right. The ACE Extension is just beyond them.'],
  'junior-walk':['Rasa Kitchen','Pass Rasa Kitchen, then turn left at the curved windows of the Junior Common Room.'],
  'jcr-entry':['JCR entrance','Go through the first pair of glass doors. The second pair opens onto the same room.'],
  'jcr-bar':['Serving counters','The Bakery and La Cantina share this end of the room. Head towards the windows.'],
  'jcr-seats':['Window tables','Follow the aisle to the long tables. Turn right in front of the last row.'],
  'jcr-column':['Central aisle','Turn back towards the Walkway between the four metal columns.'],
  'jcr-exit':['West doors','Pass the corner counter and leave through the other pair of doors.'],
  'jcr-return':['Return to the Walkway','Turn left for the William Penney Laboratory, the Visual Corridor and Sherfield East.'],
  'common-room-walk':['Senior Common Room','Pass Shop Extra. Turn right at the amber sign to go into the Senior Common Room.'],
  'scr-door':['West doors','Walk through the dark double doors and turn left just inside.'],
  'scr-tables':['Senior Common Room','Follow the aisle between the window counter and the tables. The restaurant is at the far end.'],
  'scr-east-door':['East doors','Turn left through the second pair of doors. The steps up to ACEX are straight ahead.'],
  'acex-stairs':['ACE Extension stairs','Take the right-hand side of the central rail and climb thirteen steps.'],
  'acex-lobby':['ACEX landing','Walk through the second pair of doors. The Walkway and the Senior Common Room are behind you.'],
  'walkway-ramp':['Electrical Engineering','Follow the paving down the short ramp towards the first open stretch.'],
  'visual-corridor':['Visual Corridor','Look through the glazing on the right. A wide silver post separates the two banks of four screens.'],
  acex:['ACE Extension','The glazed doors and steps on your right are opposite the Senior Common Room.'],
  'sherfield-shops':['Union Shop','The Union Shop is on your right, just beyond the steps to the ACE Extension.'],
  'shop-extra':['Shop Extra','Look left for the second shop. The windows curve away to meet the gallery.'],
  'walkway-gallery':['Western gallery','Follow the row of burgundy columns past the blue railing to the west entrance.'],
  'walkway-posters':['Noticeboards','The walkway narrows here. Follow the blue uprights and white brick wall.'],
  'huxley-bridge':['Huxley bridge','The open side switches to your left. Follow the rising path along the south face of Huxley.'],
  'huxley-walkway':['Huxley entrance','Turn right through the automatic doors, then left for the stairs to Queen’s Gate.'],
  'huxley-stairs':['Huxley stairs','Take the two flights down to Level 2. Continue along the corridor past Computing and Mathematics.'],
  'huxley-reception':['Huxley reception','The Clore Lecture Theatre is on the left. Pass the reception desk on your right and head for the street doors.'],
  huxley:['180 Queen’s Gate','Look for the honeycomb screen above the blue doors. The passage through Huxley leads to Sherfield Walkway.'],
  'road-walk':['Exhibition Road','Head west along Imperial College Road. The red brick building on the left is the Dyson School, once the local post office.'],
  mechanical:['Mechanical Engineering','The laboratory windows of City & Guilds face the coach stop across the road.'],
  'road-coach':['Coach stop','Pass the coach bays on the left and the white gantry ahead on the right.'],
  'road-gatehouse':['Vehicle entrance','Keep the gatehouse on your right. Beyond Unwin Road, the long façade of Skempton leads towards Queen’s Tower.'],
  rcs:['Royal College of Science','Look left towards the red brick and pale stone of Chemistry RCS1, just across Observatory Road.'],
  skempton:['Skempton Building','Look right for the blue canopy above the steps to Civil and Environmental Engineering.'],
  fleming:['Sir Alexander Fleming Building','Pass the glass atrium on your left. Across the brick paving, look up to the copper dome of Queen’s Tower.'],
  chemistry:['Chemistry Building','Follow the rows of laboratory windows past Queen’s Lawn towards the steps at the west end.'],
  'lawn-road':['Queen’s Lawn','Look along the diagonal path towards the library. Queen’s Tower rises above the trees to the right.'],
  'chemistry-west':['Chemistry entrance','Eleven steps lead to the shared entrance for Chemistry and Sir Ernst Chain. Stay on the road towards Queen’s Gate.'],
  wolfson:['Wolfson Laboratories','Walk between the Sir Ernst Chain Building on the left and the Abdus Salam Library on the right. Wells Way joins the road just before the gate.'],
  'falmouth-gate':['Falmouth Gate','Continue west past the gate. Look left for the frontage of 169 Queen’s Gate.'],
  'road-west':['Queen’s Gate junction','Look east between the two red brick buildings towards Falmouth Gate and the library.'],
  'queens-gate':['Queen’s Gate','Pass 170 Queen’s Gate on your right and follow the road to the tree-lined street at the end.'],
};

// Compile the tabulated points once. Distances are cumulative in the
// horizontal plane, so a change in eye height never moves the progress bar.
function compile(title,points,pace){
  let length=0, section, yaw;
  const route=points.map(([x,z,tx,tz,pitch,id,speed],i)=>{
    if(i) length+=Math.hypot(x-points[i-1][0],z-points[i-1][1]);
    if(id) section=id;
    // Keep angles continuous when a glance passes due south. A direct
    // seek and an animated pass then agree, including the turn at Huxley.
    const target=Math.atan2(x-tx,z-tz);
    yaw=i ? yaw+Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw)) : target;
    return {x,z,yaw,pitch:-pitch,d:length,section,speed:speed??pace};
  });
  return {title,length,route};
}
const walks=new Map([
  ['faculty-walk',compile('Faculty Building to Sherfield',facultyRoute,1.947)],
  ['eastside-walk',compile('Eastside',eastsideRoute,2.36)],
  ['gardens-walk',compile('Prince’s Gardens',gardensRoute,2.47)],
  ['library-walk',compile('Sherfield to Imperial College Road',libraryRoute,2.08)],
  ['beit-walk',compile('Beit Hall to the Union',beitRoute,2.18)],
  ['sherfield-entrance-walk',compile('Dangoor Plaza to Sherfield',sherfieldEntranceRoute,2.36)],
  ['entrance-walk',compile('Walk to Queen’s Lawn',walkRoute)],
  ['sherfield-walk',compile('Sherfield Walkway to Queen’s Gate',sherfieldRoute,2.7)],
  ['junior-walk',compile('Junior Common Room',juniorRoute,1.273)],
  ['common-room-walk',compile('Senior Common Room to ACEX',commonRoomRoute,1.487)],
  ['consort-walk',compile('Prince Consort Road',consortRoute,2.85)],
  ['gate-walk',compile('Queen’s Gate',gateRoute,2.42)],
  ['road-walk',compile('Imperial College Road',roadRoute,3.1)],
]);
export const walkLength=walks.get('entrance-walk').length;
const mix=(a,b,t)=>a+(b-a)*t;
function sample(route,distance){
  let i=1;
  while(i<route.length-1 && route[i].d<=distance) i++;
  const a=route[i-1], b=route[i];
  const t=Math.max(0,Math.min(1,(distance-a.d)/(b.d-a.d))), ease=t*t*(3-2*t);
  const x=mix(a.x,b.x,t);
  // Retain the original pace on the entrance steps and around the tight
  // turns at the bottom of the ramp and beside the library.
  const speed=a.speed==null ? (x>126 || (x<53 && x>50) || x< -55 ? 1.95 : 2.9)
    : mix(a.speed,b.speed,ease);
  return {x,z:mix(a.z,b.z,t),yaw:mix(a.yaw,b.yaw,ease),speed,
    pitch:mix(a.pitch,b.pitch,ease),section:t<1?a.section:b.section};
}

// Ground detection depends on the previous height under bridges. Sample
// forwards once so that seeking backwards never lands on a roof or road.
export class CampusWalk {
  static has(id) { return walks.has(id); }
  constructor(world,id='entrance-walk') {
    const walk=walks.get(id);
    if(!walk)throw new RangeError('Unknown campus walk '+id);
    this.id=id;
    this.length=walk.length;
    this.title=walk.title;
    this.route=walk.route;
    this.world=world;
    this.distance=0;
    this.floors=[];
    let y=world.surfaceAt(this.route[0].x,this.route[0].z);
    for(let i=0;i<=Math.ceil(this.length*10);i++) {
      const p=sample(this.route,i/10);
      y=world.groundAt(p.x,p.z,y);
      this.floors.push(y);
    }
  }
  get done(){ return this.distance>=this.length-.001; }
  seek(distance){
    this.distance=Math.max(0,Math.min(this.length,distance));
    const p=sample(this.route,this.distance);
    const i=Math.round(this.distance*10);
    p.y=this.world.groundAt(p.x,p.z,this.floors[i]);
    // Dampen the eye's vertical motion on steps without changing foot contact.
    let height=0;
    for(let j=-4;j<=4;j++) height+=(this.floors[i+j]??p.y)*(5-Math.abs(j));
    p.eye=height/25+1.72;
    [p.name,p.note]=sections[p.section];
    return p;
  }
  advance(dt) {
    const {speed}=sample(this.route,this.distance);
    return this.seek(this.distance+speed*dt);
  }
}

// Kept for callers that open the original Main Entrance walk directly.
export class EntranceWalk extends CampusWalk {
  constructor(world){ super(world,'entrance-walk'); }
}

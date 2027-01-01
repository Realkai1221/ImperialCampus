// Camera survey. The first pair marks the visitor's feet, the next pair is the
// subject of the photograph. Pitch is upward from eye level, in radians.
import * as THREE from 'three';
import {physicsPlaces,labPlaces} from './northWalks.js';
import {studyPlaces,studyReferences,studyStop} from './studyIndex.js';
import { CampusWalk } from './walk.js';

export const places = [
  ['queens-tower', 'Queen’s Tower', 'Queen’s Lawn', -53, 36, .4, .4, .52,
    'Follow the red bands up the stone shaft to the belfry and newly restored copper dome. Walk to the base and press E to visit the gallery.'],
  ['library', 'Abdus Salam Library', 'Queen’s Lawn', -42, 19, -65, 1.8, .21,
    'The glass fins curve around both corners. Follow the path to the right of the blue sign for the main doors.'],
  ['sherfield', 'Sherfield Building', 'Dangoor Plaza', -32, 14, -31, -24, .17,
    'Look along the row of columns beneath the windows, then follow the café tables towards the tower.'],
  ['sherfield-entrance-walk', 'Walk into Sherfield', 'Dangoor Plaza → Sherfield Building', 12,-24.85,-32,-17,.12,
    'Follow the terrace past the café, turn beneath the sign and walk through the south entrance.'],
  ['sherfield-terrace', 'Sherfield terrace', 'Dangoor Plaza', -23.7,-19.6,-65,-15,.117,
    'The terrace passes the café tables on the right and the long benches above Queen’s Lawn on the left.'],
  ['sherfield-glass', 'Library corner', 'Sherfield terrace', -49,-16.86,-67,-14,.139,
    'The ground-floor glazing runs along the library café to the dark canopy at the end of the path.'],
  ['sherfield-entrance', 'Sherfield entrance', 'Beside the library café', -61,-17.95,-69.64,-16.95,.102,
    'Walk under the lettering and turn right beside the pillar box for the glass doors.'],
  ['sherfield-doors', 'Sherfield south doors', 'Ground floor', -72.72,-16.59,-73.36,-21.75,.053,
    'The south-facing doors open onto a short lobby beneath the raised Walkway.'],
  ['sherfield-foyer', 'Sherfield foyer', 'Looking out towards the plaza', -73.88,-26,-73.36,-21.75,.023,
    'Go through the open doors and turn left to return to Dangoor Plaza.'],
  ['library-walk', 'Walk past the library', 'Sherfield → Imperial College Road', -73.36,-21.75,-72.72,-16.59,.035,
    'Leave Sherfield, step inside the Abdus Salam Library, then follow its garden path to Imperial College Road.'],
  ['library-approach', 'Library Café', 'Approach from Sherfield', -68.22,-12.83,-67.7,-2.06,.25,
    'The café windows lead to the north entrance on the short side of the rounded bay.'],
  ['library-screen', 'Library glass screen', 'Queen’s Lawn', -56,16.16,-65.5,2.2,.32,
    'Three rows of pale glass fins turn both corners. The curved glass below frames the path between the two entrances.'],
  ['library-north', 'Library north doors', 'Main entrance', -68.42,-7.81,-67.708,-2.063,.204,
    'Walk through the automatic doors and turn right for the welcome desk.'],
  ['library-lobby', 'Library vestibule', 'Inside the glass entrance', -67.191,2.115,-73.6,2.91,.034,
    'The inner doors lead to the reader gates and desk. The two outer doors connect the café and garden paths.'],
  ['library-welcome', 'Library welcome desk', 'Ground floor', -70.49,2.52,-73.32,1.29,.025,
    'Walk up the six steps to the reader gates. Continue through to the Information Hub or follow the windows to the café.'],
  ['library-south', 'Library south doors', 'Garden side', -65.67,11.52,-66.9,6,.147,
    'Look through the vestibule to the opposite entrance, or turn around to follow the garden wall to the road.'],
  ['library-garden', 'Library garden path', 'West side of Queen’s Lawn', -65.17,18.45,-63,37,.048,
    'The narrow drainage channel follows the brick wall. The long ground-floor windows are on your right.'],
  ['library-crossing', 'Library crossing', 'End of the garden path', -63.2,35.5,-60.8,50,.126,
    'The path reaches the zebra opposite Chemistry. Turn right onto Imperial College Road for the south wing.'],
  ['library-corner', 'Library corner doors', 'Imperial College Road', -57.5,51.32,-76.06,41.5,.236,
    'The dark doors beside the crossing are separate from the main entrance on Queen’s Lawn.'],
  ['library-road', 'Library south wing', 'Imperial College Road', -90.6,54.3,-79,42,.372,
    'Look above the birches for a deep band of concrete between the study windows and two glazed floors.'],
  ...studyPlaces,
  ['dangoor-plaza', 'Dangoor Plaza', 'Queen’s Tower steps', -2.5, -25.5, -.5, -7.9, .17,
    'Two stone lions flank the steps to the tower. The covered way to Dalby Court is east of the plaza.'],
  ['tower-gallery', 'Tower gallery', 'Queen’s Tower · 66 m', -.27, -5.75, -27, -247, -.30,
    'Look north across the rooftops to the Royal Albert Hall. Choose Walk here to explore the gallery, then press E to ride down.'],
  ['dalby-court', 'Dalby Court', 'Faculty Building', 69.1, -85.8, 75, -54, .21,
    'Turn left towards the east bridge for the ramp under the blue Faculty Building. The stairs beside Electrical Engineering are on your right.'],
  ['faculty-walk','Walk past Faculty','Dalby Court → Sherfield',80.293,-83.735,79.868,-59.511,0.176,'Cross the court, pass the ramp, walk into the Faculty vestibule and follow the blue and lime seats round the west corner.'],
  ['faculty-glass','Faculty glazing','Above the timber ramp',80.604,-66.882,84.703,-60.092,0.158,'The bands of blue enamel continue above the ramp. Look up through the clear panes to see the office lights.'],
  ['faculty-turn','Across the blue façade','Dalby Court',82.26,-68.964,71,-58,0.131,'Look towards the dark end of the glass. Two square planters flank the entrance.'],
  ['faculty-door','Faculty entrance','Dalby Court',62.583,-63.378,66.563,-57.914,0.062,'Between the two small trees, the outer doors open into the short glazed vestibule.'],
  ['faculty-lobby','Faculty vestibule','Faculty Building',66.161,-57.613,66.501,-55.097,-0.071,'The inner door stays closed. Turn back to see the square and the benches through the glass.'],
  ['faculty-terrace','West terrace','Faculty Building',56.783,-59.741,61.218,-49.91,0.081,'The blue and lime seats are on the same level as Dalby Court. The ramp drops below them on its way to Skempton.'],
  ['faculty-ramp', 'Faculty Building', 'Dalby Court ramp', 105.28, -75.79, 65, -42.56, .015,
    'Follow the diagonal ramp beneath the blue glass. It connects the upper court with the lower path beside Skempton.'],
  ['bessemer', 'Bessemer Building', 'Dalby Court', 81, -84.7, 89.8, -105, .23,
    'The glazed stair and platform lift are beneath the magenta canopy. Three shallow steps run along the rest of the façade.'],
  ['bessemer-steps','Bessemer entrance','Dalby Court',89.258,-92.15,89.84,-105.68,.219,
    'Follow the single flight up to the glass doors. In Walk here, stand at the lift on the right and press E to go up.'],
  ['mines-walk','Through Bessemer','Dalby Court → Prince Consort Road',86.5662,-87.0036,89.886,-105.8848,0.308,
    'Cross the court towards the magenta canopy. The entrance leads all the way through to the stone arch on Prince Consort Road.','G'],
  ['mines-canopy','The magenta canopy','Bessemer Building',91.2301,-94.4127,90.1568,-103.0282,0.279,
    'Climb the fourteen steps or choose Walk here and use the platform lift on the right.','G'],
  ['mines-lobby','Bessemer entrance','Level 3',90.0481,-103.8984,89.6462,-108.0297,0.076,
    'The sliding doors open onto the third floor. Go straight through the green doors.','B3'],
  ['mines-bank','Passenger lifts','Bessemer · Level 3',88.9963,-113.8573,92.5705,-112.0783,0.033,
    'The lifts on the left serve the meeting rooms. Keep going through the next pair of doors towards the Royal School of Mines.','B3'],
  ['mines-colours','Link corridor','Bessemer Building',87.9766,-120.3243,87.3841,-129.8275,0.012,
    'Follow the pink and green panels. The path shifts to the left where the corridor narrows.','B3'],
  ['mines-link','The slope','Bessemer → Mines',87.5783,-136.4037,85.7283,-150.9636,-0.036,
    'The white corridor descends slightly to the landing. Look for the two wooden leaves held open under the staircase.','G'],
  ['mines-bridge','Glass bridge','Royal School of Mines',86.0549,-148.3973,85.3905,-153.6172,-0.083,
    'Walk across the two lit panels between the brass railings. The grand stair crosses overhead.','G'],
  ['mines-desk','Mines reception','Royal School of Mines',85.1273,-156.0656,87.3197,-158.9343,0.029,
    'Turn towards the curved desk, then go through both sets of glass doors for Prince Consort Road.','G'],
  ['mines-pavement','Inside the arch','Royal School of Mines',84.0948,-163.6318,83.0878,-171.7103,0.032,
    'Pass between the memorials. The first five steps lead to a landing above four more.','G'],
  ['mines-finish','Prince Consort Road','Royal School of Mines',80.5453,-171.4734,74.5879,-172.1768,0.163,
    'Turn right for Exhibition Road or continue west past the music college towards Beit Hall.','G'],
  ['mines-lifts','Bessemer lifts','Bessemer · Level 3',91.4201,-113.3472,91.5953,-111.9391,0.026,
    'Choose Walk here and press E to go up to Level 4. Turn left out of the car for the two meeting rooms.','B3'],
  ['mines-four','Level 4 lifts','Bessemer · Level 4',93.9965,-113.5945,94.1625,-112.2658,0.027,
    'Press E in Walk here to return to Level 3. Turn around for the stairs.','B4'],
  ['mines-seminar','Meeting rooms 1 and 2','Bessemer · Level 4',97.0014,-113.5717,101.9681,-115.1161,0.043,
    'The two room doors are on the left of the corridor. Turn back towards the lifts for the stairs to Dalby Court.','B4'],
  ['mines-bend','Bessemer stair','Bessemer · Level 3',86.3332,-110.7825,86.0123,-114.3807,0.229,
    'Head up ten steps and turn right on the landing for the second flight.','B3'],
  ['eee', 'Electrical Engineering', 'Dalby Court', 71.3, -73.69, 45.3, -73.99, .353,
    'Follow the red band along the west side of the court towards the entrance to Sherfield Walkway.'],
  ['sherfield-walkway', 'Sherfield Walkway', 'Dalby Court', 56, -61, 47.12, -59.51, .04,
    'Follow the magenta sign above the passage. The campus map is on the right as you enter.'],
  ['walkway-steps','Steps to Skempton','Dalby Court',54.195,-59.774,50.21,-54.45,-.114,
    'The black rails mark the stairs down to Skempton. Stay on the terrace and turn right for the Grantham Institute.'],
  ['grantham','Grantham Institute','Dalby Court',55.977,-49.334,48.981,-47.081,.158,
    'The green canopy is across the landing above the stairs. Continue around the corner for the Faculty seats.'],
  ['sherfield-walk', 'Walk through Sherfield', 'Dalby Court → Queen’s Gate', 56, -61, 47.12, -59.51, .04,
    'Take the upper walkway through Electrical Engineering, past the Union shops and up the open-sided ramp to Huxley.'],
  ['walkway-ramp','Entrance ramp','Electrical Engineering',31.578,-56.335,23.4,-55.2,-.123,
    'Follow the paving down the short ramp to the first open stretch of the Walkway.'],
  ['sherfield-east', 'Junior Common Room', 'Sherfield Walkway', 21, -54.85, 6, -50, .03,
    'Follow the globe lights past Rasa Kitchen and the common room on the left.'],
  ['junior-walk','Walk through the Junior Common Room','Sherfield Walkway',15.999,-54.995,12.595,-50.619,0.05,
    'Pass Rasa Kitchen, then turn left at the curved windows of the Junior Common Room.'],
  ['jcr-entry','JCR entrance','Junior Common Room',12.296,-53.756,12.874,-45.719,0.053,
    'Go through the first pair of glass doors. The second pair opens onto the same room.'],
  ['jcr-bar','Serving counters','Junior Common Room',13.407,-47.378,19.397,-43.919,-.025,
    'The Bakery and La Cantina share this end of the room. Head towards the windows.'],
  ['jcr-seats','JCR window tables','Junior Common Room',15.16,-41.662,10.363,-38.255,-.023,
    'Follow the aisle to the long tables. Turn right in front of the last row.'],
  ['jcr-column','Central aisle','Junior Common Room',11.438,-39.843,4.567,-45.057,0.03,
    'Turn back towards the Walkway between the four metal columns.'],
  ['jcr-exit','West doors','Junior Common Room',7.635,-46.638,3.557,-49.114,0.062,
    'Pass the corner counter and leave through the other pair of doors.'],
  ['jcr-return','Return to the Walkway','Sherfield Walkway',4.744,-53.22,-2.72,-54.079,0.032,
    'Turn left for the William Penney Laboratory, the Visual Corridor and Sherfield East.'],
  ['william-penney', 'William Penney Laboratory', 'Sherfield Walkway', -1, -52.1, -9.8, -53.4, .04,
    'Look to the right for William Penney Laboratory and the eight screens in the Visual Corridor.'],
  ['walkway-east', 'Sherfield · East', 'Sherfield Walkway · Level 2', -5.964,-53.246,-5.505,-49.232,.025,
    'From the Walkway beside Pizza Pi, pass through both sets of doors to the east lift lobby.'],
  ['visual-corridor','Visual Corridor','Data Science Institute',-15.014,-50.085,-19.4,-53.232,.035,
    'The eight screens face the Walkway beside William Penney Laboratory. Pizza Pi is opposite.'],
  ['penney-entry','Penney entrance','William Penney Laboratory',-2.83,-51.528,-3.244,-55.222,.068,
    'A short ramp leads through the outer doors to the vestibule. The timber door beyond is a card-access entrance.'],
  ['common-room-walk','Walk through the Senior Common Room','Sherfield Walkway → ACEX',-50.429,-47.053,-45.15,-44.815,.072,
    'Enter the common room beside Shop Extra. Leave by the other doors and go straight up the ACEX stairs.'],
  ['scr-door','Senior Common Room','Sherfield Walkway',-45.555,-48.263,-45.104,-44.327,.055,
    'The dark doors beneath the amber sign swing outwards. The second entrance is further east.'],
  ['scr-tables','Window tables','Senior Common Room',-44.886,-42.419,-39.674,-39.362,.017,
    'Turn left towards the window counter, tables and serving area. The Walkway is visible through the glass.'],
  ['scr-east-door','East doors','Senior Common Room',-38.24,-43.103,-37.883,-50.095,.04,
    'Go out across the Walkway to the ACE Extension or turn right for the Visual Corridor.'],
  ['acex','ACE Extension','Sherfield Walkway',-38.708,-47.368,-39.174,-51.256,.06,
    'The steps behind the glazed doors lead up to the ACE Extension. The Senior Common Room is across the Walkway.'],
  ['acex-stairs','ACEX stairs','ACE Extension',-38.467,-52.559,-39.54,-58.3,.257,
    'There are thirteen steps between the two pairs of automatic doors. Use either side of the middle rail.'],
  ['acex-lobby','ACEX landing','ACE Extension',-40.16,-60.011,-39.459,-53.951,-.072,
    'Look back towards Sherfield. The Senior Common Room is straight across the Walkway.'],
  ['engineering-walk','ACEX to Prince Consort Road','Sherfield Walkway',-38.827,-48.226,-39.731,-56.125,0.121,
    'Climb the 13 steps and follow Chemical Engineering through the Bone Building to the street.'],
  ['chemical-turn','Upper doors','ACE Extension',-40.229,-60.474,-41.948,-64.023,0.055,
    'Turn left around the stairwell, then right through the doors into Chemical Engineering.'],
  ['chemical-foyer','Chemical Engineering','ACE Extension',-46.782,-68.496,-48.93,-77.316,0.008,
    'The control room sits behind the glass. Look beyond the desks towards the plant.'],
  ['acex-break','Breakout area','ACE Extension',-52.846,-75.676,-61.314,-76.163,-0.036,
    'Look west along the seating by the windows. The Bone corridor branches off to the right.'],
  ['acex-seats','Window seats','ACE Extension',-55.778,-78.042,-74.419,-73.207,-0.082,
    'Stand beside the low tables and look along the window ledge towards the west end.'],
  ['acex-offices','ACEX corridor','ACE Extension',-53.108,-82.947,-54.578,-95.793,0.009,
    'Go north past the offices to the blue doors. The corridor drops to the Bone Building.'],
  ['bone-link','Connecting stair','ACEX to Bone',-54.347,-93.775,-54.813,-97.84,-0.321,
    'Take nine steps down between the blue handrails. The folded stair lift is on the left.'],
  ['bone','Bone Building','Level 2',-55.239,-101.567,-57.08,-117.651,0.02,
    'Follow the long central corridor to Roderic Hill. The courtyard outside has no public entrance to this floor.'],
  ['bone-south','South end of Bone','Level 2',-55.025,-99.481,-54.282,-93.202,0.116,
    'Look back up the stairs to ACEX and the double doors at the top.'],
  ['bone-north','North end of Bone','Level 2',-58.256,-127.925,-60.495,-137.39,0.057,
    'Continue through the blue doors and turn left into the Roderic Hill corridor.'],
  ['roderic-corridor','Roderic Hill','Level 2',-65.862,-138.885,-73.728,-136.901,-0.036,
    'Follow the timber floor towards the main lift lobby on Prince Consort Road.'],
  ['roderic-lifts','Main lift lobby','Roderic Hill',-78.104,-137.483,-86.334,-138.325,-0.043,
    'Turn right before the lifts, pass the turnstiles and leave through the paired doors.'],
  ['roderic-inside','Entrance vestibule','Roderic Hill',-84.415,-144.272,-85.116,-149.599,0.025,
    'Look out towards Prince Consort Road. The Beit Hall arch is across the road.'],
  ['roderic-exit','Prince Consort Road','Roderic Hill',-85.444,-152.141,-86.115,-162.64,0.032,
    'The ramp runs under the canopy to the east. Walk west on this side of the road for Blackett.'],
  ['roderic-steps','Roderic Hill steps','Prince Consort Road',-82.877,-157.475,-82.162,-148.267,0.051,
    'Four steps lead to the two door sets. The ramp turns below the framed notices on the left.'],
  ['roderic-ramp','Roderic Hill ramp','Prince Consort Road',-75.934,-153.277,-77.556,-149.441,-0.209,
    'Turn right at the base of the ramp. Both sets of doors open onto the main lobby.'],
  ['flowers-walk','Armstrong Road','Imperial College Road → Flowers',-114.4477,62.5072,-111.7068,86.452,0.065,
    'Take the ramp beside Wolfson, then turn left between the concrete fin and the trees.'],
  ['flowers-west','Flowers west wing','Armstrong Road',-111.4752,87.0259,-104.4293,95.0674,0.154,
    'Look for the long concrete canopy on the left. Two small trees shade the cycle stands.'],
  ['flowers','Flowers Building','West entrance',-107.7047,95.1956,-104.4522,94.9241,0.083,
    'The three coloured circles mark the glass doors. Continue across the square paving into the foyer.'],
  ['flowers-lobby','Flowers foyer','Ground floor',-102.3266,94.8645,-92.9376,92.893,0.076,
    'Beside the yellow wall, the glass balustrade rises to the first-floor landing.'],
  ['flowers-flight','First-floor stair','Flowers Building',-95.741,94.7409,-90.6867,92.2892,0.28,
    'Walk to the right of the stairs, under the landing and through the red-framed screen.'],
  ['flowers-lift','Main lift','Flowers Building',-83.2445,92.4112,-78.5977,91.8641,-0.031,
    'The blue wall faces the entrance. Turn round and head back under the bridge to return to Armstrong Road.'],
  ['flowers-stairs','Flowers landing','First floor',-89.648,91.8741,-94.6397,93.2572,-0.483,
    'Look down the stairs towards the west doors. Descend beside the yellow wall and turn left at the foot for the lift lobby.'],
  ['armstrong-walk','Around Flowers','Flowers → Observatory Road',-112.3034,97.6955,-107.1034,110.489,0.056,
    'Head past the cycle stands and turn left at the mesh fence. Follow the south side of campus to the glass stair towers.'],
  ['armstrong-south','Behind Flowers','Armstrong Road',-92.9748,109.5211,-69.5219,106.8269,0.114,
    'The white louvres change to dark metal where the laboratory block rises above the west wing.'],
  ['armstrong-labs','Science Museum wall','Armstrong Road',-63.0054,105.5847,-45.2143,103.6698,0.121,
    'Look right for the round lamps over pairs of grey doors. The lane turns right ahead.'],
  ['fleming-west','Outside stair','Sir Alexander Fleming Building',-37.7636,102.8193,-30.0464,100.3737,0.047,
    'The steel stair and red brick wall mark the bend between Armstrong Road and Frankland Road.'],
  ['frankland-bend','Glass-block stair','Science Museum',-34.1631,106.5797,-27.2967,115.7579,0.333,
    'Follow the double yellow lines round the curved windows, then turn left.'],
  ['frankland-road','Frankland Road','Looking east',-26.6816,112.2964,-11.7075,111.4627,0.131,
    'Two glazed stair towers bookend the long bands of museum windows. The louvres on the left belong to Fleming.'],
  ['frankland-loading','Behind Fleming','Frankland Road',-10.4384,111.2522,27.7406,106.9691,0.114,
    'Continue along the narrow lane between the low laboratory windows and the loading bays.'],
  ['frankland-east','Eastern stair tower','Frankland Road',31.4332,105.6954,59.3711,103.6128,0.203,
    'At the second tower the road narrows, then opens out behind the Royal College of Science.'],
  ['rcs-loading','RCS and the loading walk','Frankland Road',66.6334,102.4965,98.9788,98.9434,0.142,
    'The ramp on the right runs up to the raised platform. Ahead, look for a small white building at the turn.'],
  ['observatory-road','Observatory Road','East end of Frankland Road',97.778,98.7674,107.9222,97.1038,0.134,
    'Turn left at the street name. The road continues north behind the Royal College of Science.'],
  ['flowers-bend','Flowers from the bend','Armstrong Road',-109.9173,110.278,-104.6465,95.4896,0.248,
    'Look back across the brick paving and cycle stands towards the low entrance canopy.'],
  ['fleming-walk','Sir Alexander Fleming Building','Imperial College Road → G29',26.0418,40.6279,23.7809,54.2449,0.219,
    'Enter under the white piers and pass reception. Follow the aisle beside the stairs all the way to the rear.'],
  ['fleming-glass','Fleming forecourt','Imperial College Road',21.9889,48.6961,23.4779,54.357,0.089,
    'Two sets of sliding doors open into the high hall. The timber seats wrap around the trees to the right.'],
  ['fleming-reception','Reception','Fleming · Ground floor',22.7429,58.5293,28.6977,60.7575,0.067,
    'The timber counter is on the left, behind a column at the foot of the stairs.'],
  ['fleming-stair','Fleming stair','Ground floor',24.3677,63.2721,28.6747,69.2824,0.27,
    'Take either side of the middle handrail to reach the teaching floor. For G29, stay beside the stair.'],
  ['fleming-cafe','The Loud Bird','Fleming · Ground floor',25.6043,73.8873,34.8602,76.9599,0.038,
    'The café counter is on the left beyond the open stair. Look for copper pendant lights above the oak counter.','G'],
  ['fleming-lobby','Lift lobby','Fleming · Ground floor',22.996,88.5239,17.1401,88.5335,0.023,
    'At the back of the hall turn right. Three lifts on the right serve the teaching floor.','G'],
  ['fleming-orange','G29 corridor','Fleming · Ground floor',16.946,89.4947,10.9067,90.1542,0.04,
    'Pass the recycling bins and continue through the double doors between the orange wall panels.','G'],
  ['fleming-g29','Room G29','Fleming · Ground floor',5.1081,90.8489,-2.0541,91.738,0.017,
    'The corridor ends at G29. Turn back for the main lifts and the route past reception.','G'],
  ['fleming-lifts','Fleming lifts','Ground floor',18.9785,84.009,17.4077,84.2228,0.176,
    'Approach a lift and press E. On the first floor, follow the corridor to the left to reach the head of the stairs.','G'],
  ['fleming-landing','Fleming landing','First floor',27.877,73.4178,23.8829,58.925,-0.23,
    'Look down the flight towards Imperial College Road. Reception is to the right of the doors as you leave.','1'],
  ['cross-walk','Walk to Chemistry Café','Imperial College Road → Cross Common Room',-6.8098,42.5559,4.7779,57.294,0.247,
    'Take the sloping approach below the curved glass stair beside Fleming. The café looks out over Queen’s Lawn.'],
  ['cross-door','Chemistry side entrance','Imperial College Road',3.8121,48.4261,4.9787,57.6832,0.301,
    'The sliding doors are between two grey posts. Go through the entrance and keep to the left.'],
  ['cross-stair','East stair','Chemistry · Ground floor',5.3947,60.6057,6.5273,66.6357,0.162,
    'Go up to the first floor and turn right at the landing.','G'],
  ['cross-first','First-floor corridor','Chemistry Building',5.061,70.317,-0.1346,70.0587,0.002,
    'The blue teaching doors face the lockers. Turn right again through the glazed doors to the common room.','1'],
  ['cross-counter','Chemistry Café','Alexander D. Cross Common Room',1.1634,64.5345,-3.7604,62.7943,0.037,
    'The yellow counter is on the left. Round tables sit by the windows overlooking the road.','1'],
  ['cross-room','Cross Common Room','Chemistry · First floor',-4.1914,62.2972,-6.6843,57.6122,-0.047,
    'Take the aisle between the tables to see the lawn through the laboratory windows.','1'],
  ['cross-view','Queen’s Lawn from Chemistry','First floor',-5.8685,55.8238,-0.0081,0.1017,0.272,
    'The tower rises behind the trees across Imperial College Road. Turn right along the windows for the east stair.','1'],
  ['wolfson-walk','Sir Ernst Chain and Chemistry','Imperial College Road → Link reception',-54.9782,48.8941,-59.135,64.3963,0.174,
    'The entrance is in the gap between the dark glass of Sir Ernst Chain and the concrete laboratories.'],
  ['wolfson-stair','Link steps','Chemistry Building',-61.3488,54.7015,-59.2106,64.961,0.243,
    'Eleven steps rise between the steel rails. The platform lift is on your right.'],
  ['wolfson-desk','Link reception','Sir Ernst Chain and Chemistry',-59.7811,67.4315,-58.2733,71.6675,0.011,
    'Keep to the right of the desk for the red lift lobby. The staircase is on the opposite side.'],
  ['wolfson-gates','Link lobby','Sir Ernst Chain Building',-61.0519,73.4268,-64.0368,76.8064,0.06,
    'Look past the pillars and the short gates towards the red wall.','G'],
  ['wolfson-lifts','Wolfson lifts','Link reception',-62.7609,75.4975,-64.9152,75.5785,0.018,
    'Head back past reception for the road. The door on your left as you leave is nearest the platform lift.','G'],
  ['wolfson-platform','Chemistry platform lift','Imperial College Road',-61.891,60.9082,-61.6521,63.5745,0.112,
    'Press E to ride up. At the top, turn left towards the sliding doors.'],
  ['wolfson-landing','Link staircase','Chemistry Building',-56.0893,72.473,-53.9514,78.7463,-0.364,
    'Follow the glass balustrades back down the return flight towards reception.','1'],
  ['royal-walk','Chemistry Side','Imperial College Road → RCS1',72.0282,33.792,76.2176,53.3476,0.237,
    'Find the arched fanlight and the timber doorway to the left of the stone pavilion.'],
  ['royal-piers','Lamp piers','Royal College of Science',81.5694,36.7474,84.2242,55.1624,0.151,
    'Take the west side of the crossing, between the two tall stone obelisks.'],
  ['royal-court','Balustraded approach','Chemistry Side',83.4437,47.2625,84.3773,56.2168,0.116,
    'Six steps lead up to the paired timber doors behind the light well.'],
  ['royal-door','Inner rise','RCS1',84.6835,58.5993,85.5485,63.1827,-0.067,
    'Use the four steps or the short ramp behind the black handrail.'],
  ['royal-hall','Stair hall','Royal College of Science',84.9262,64.9897,82.4461,70.4545,0.111,
    'Turn right for the stair with blue treads. The lift is beyond the far side.'],
  ['royal-flight','RCS1 landing','Royal College of Science',82.1128,70.7706,82.5899,74.3161,0.297,
    'The shaped iron balusters carry a timber handrail. Descend to the hall for Imperial College Road.'],
  ['sherfield-shops', 'Union Shop', 'Sherfield Walkway', -47.862,-46.88,-51.1,-49.83,.046,
    'Look through the Union Shop windows at the clothing and stationery. Shop Extra faces you across the aisle.'],
  ['shop-extra','Shop Extra','Sherfield Walkway',-53.978,-47.549,-55.55,-43.695,.034,
    'The corner shop sits on the south side of the Walkway, beside the Senior Common Room.'],
  ['walkway-gallery','Western gallery','Sherfield Walkway',-68.789,-45.042,-48.869,-46.885,.009,
    'Look back towards the curving shop window. The blue railing and the burgundy columns are on the north side.'],
  ['walkway-west', 'Sherfield · West', 'Sherfield Walkway · Level 2', -78.848,-44.903,-78.389,-40.889,.018,
    'Step through the glazed vestibule towards the west lift lobby.'],
  ['walkway-posters','Noticeboards','Sherfield Walkway',-95.694,-42.668,-116.568,-40.37,0,
    'The path narrows beside the white brick wall. The blue rail switches sides at the end of Sherfield.'],
  ['huxley-bridge', 'Huxley bridge', 'Sherfield Walkway', -123.544,-39.767,-142.422,-37.614,.028,
    'Follow the rise above Wells Way. Look left through the railings, then turn right at the top of the ramp.'],
  ['huxley-walkway','Huxley entrance','Walkway · Level 3',-149.3416,-36.9822,-149.6231,-39.2911,0.046,
    'Walk through the automatic doors. The stairs down to Queen’s Gate are on your left.',3],
  ['huxley-stairs', 'Huxley stairs', 'Level 3 → Level 2',-151.3164,-42.0253,-158.0066,-41.233,-0.565,
    'Descend the two flights to the corridor leading towards Queen’s Gate.',3],
  ['huxley-reception', 'Huxley reception', 'Level 2',-167.9761,-42.7639,-172.7936,-46.5992,-0.087,
    'Continue past the desk towards the exit beside the blue revolving doors.',2],
  ['huxley-walk','Queen’s Gate to Clore','Huxley · Level 2',-186.3896,-41.7898,-177.3949,-44.0084,0.197,
    'Take the four steps at number 180 and use the side door on the right. The ramp starts further up Queen’s Gate.',2],
  ['huxley-doors','The recessed entrance','180 Queen’s Gate',-178.9587,-43.4239,-176.8123,-42.3114,0.012,
    'Two blue drums turn under the circular lights. The single leaf at the south end opens out towards the street.',2],
  ['huxley-foyer','The reception desk','Huxley · Level 2',-174.3185,-42.2497,-172.1499,-46.4177,-0.053,
    'The lowered timber counter follows the white curve. Look beyond the bank of lifts for the stairs up to the Walkway.',2],
  ['clore-entry','Clore doors','Huxley · Room 213',-166.2428,-42.0071,-164.239,-38.6176,0.038,
    'The central doors have round windows, with notice cases to either side. Step through to the back of the theatre.',2],
  ['clore','Clore Lecture Theatre','Huxley · Room 213',-165.6329,-37.0031,-162.5881,-21.3636,-0.191,
    'The space for wheelchairs is at the rear. Descend the centre aisle between the rows of blue seats.',2],
  ['clore-stage','At the lectern','Huxley · Room 213',-163.9938,-23.5566,-162.2924,-21.8298,0.047,
    'Cross the presentation floor in front of the screen and look back towards the three entrances.',2],
  ['clore-aisle','Side aisle','Huxley · Room 213',-169.6853,-22.7773,-169.1109,-36.007,0.154,
    'Follow the stair nosings up past the outer ends of the desks. Turn left at the back for the side door.',2],
  ['huxley-lifts','Main lifts','Huxley · Level 2',-165.142,-43.3068,-164.6956,-45.2149,-0.05,
    'Choose Walk here, then press E or tap the action button to take either lift to the Walkway on Level 3.',2],
  ['maths-entry','Room 212','Huxley · Level 2',-159.9629,-41.7198,-158.8084,-39.1245,0.038,
    'Opposite the foot of the stairs, turn into the narrow entrance next to Clore.',2],
  ['maths-room','Maths Common Room','Huxley · Room 212',-156.4865,-37.4975,-154.3489,-30.9691,-0.038,
    'The post racks are just inside the doorway. Walk between the computer desks to the far end of the room.',2],
  ['concourse-walk','Concourse and south wing','Huxley · Level 3',-141.0036,-37.7527,-147.9648,-37.9348,0.041,
    'Cross the bridge from Sherfield and go straight on past the stairwell for the concourse, Room 340 and Room 341.',3],
  ['huxley-ramp','Concourse ramp','Huxley · Level 3',-149.978,-42.2026,-150.9583,-48.9475,-0.025,
    'Climb the short ramp between the steel rails. The gallery is a little higher than the top of the stairs.',3],
  ['huxley-windows','Courtyard windows','Huxley · Room 386',-150.9316,-49.1996,-156.8137,-49.9584,-0.012,
    'Turn left at the windows. The seats continue round the corner beside the stair.',3],
  ['huxley-concourse','Third floor concourse','Huxley · Room 386',-155.0092,-45.0477,-158.0938,-47.568,-0.121,
    'Pass the pale blue seats and low tables. The doors ahead lead to the main lifts on Level 3.',3],
  ['huxley-upper','Upper lift lobby','Huxley · Level 3',-163.271,-43.6105,-164.1943,-45.276,-0.033,
    'Choose Walk here and press E for reception. Walk left along the corridor for Rooms 340 and 341.',3],
  ['huxley-tier','Back entrance to 340','Huxley · Level 3',-166.4029,-40.9238,-163.8799,-39.416,0.091,
    'A short flight leads to the back row of Room 340. The level entrance is further along the main corridor.',3],
  ['huxley-340','Room 340','Huxley · Level 3',-160.3235,-35.4381,-156.664,-27.7635,-0.089,
    'Descend between the three banks of blue seats. The rows nearest the screen share a level floor.',3],
  ['huxley-340-front','Front of Room 340','Huxley · Level 3',-159.4087,-28.6771,-157.2573,-37.4488,0.076,
    'Look back up the tiered seats, then turn left out of the room towards 341.',3],
  ['huxley-341-door','Room 341 entrance','Huxley · Level 3',-163.2686,-27.6736,-162.8617,-24.9801,0.029,
    'Keep going along the corridor past the front entrance to 340. The blue door faces the teaching room opposite.',3],
  ['huxley-341','Room 341','Huxley · Level 3',-162.8185,-23.8238,-153.9801,-23.4233,-0.091,
    'Walk into the centre of the horseshoe of tables and look back towards the teaching wall.',3],
  ...labPlaces,
  ['computing-walk','The east wing','Huxley · Level 3',-141.0036,-37.7527,-147.9648,-37.9348,0.041,
    'Follow the bridge into Huxley. Turn right inside the doors, then left to reach Rooms 311 and 308.',3],
  ['huxley-turn','The carpeted lobby','Huxley · Level 3',-149.978,-42.2026,-147.0267,-44.8834,0.011,
    'Turn left at the noticeboard. Follow the blue carpet along the east wing.',3],
  ['huxley-east','North corridor','Huxley · Level 3',-143.8578,-47.1263,-145.3167,-58.9708,0.009,
    'Pass the door to the concourse and follow the overhead signs. Room 311 is the first turning on the right.',3],
  ['huxley-311-door','Room 311 entrance','Huxley · Level 3',-145.7878,-63.4305,-136.8199,-64.5217,0.043,
    'Follow the short corridor to the double doors. You enter at the front beside the projection screens.',3],
  ['huxley-311','Room 311','Huxley · Level 3',-134.2114,-64.8416,-130.1025,-55.1738,0.131,
    'The two banks of curved desks rise away from the lectern. Follow the aisle between them.',3],
  ['huxley-311-top','Top row of 311','Huxley · Level 3',-130.1329,-53.5018,-131.7631,-65.6982,-0.147,
    'Look down past the blinds to the two screens. Return to the bottom of the room for the doors on the left.',3],
  ['huxley-return','Back to the corridor','Huxley · Level 3',-141.8946,-63.9051,-146.4436,-63.546,0.021,
    'Turn right at the end. Follow the curve of the partition towards the Blackett sign.',3],
  ['huxley-308-door','Room 308 entrance','Huxley · Level 3',-147.2132,-75.4141,-142.0697,-76.1519,-0.024,
    'Turn right just before the Blackett doors. Bear left, then right through the blue double doors.',3],
  ['huxley-308','Room 308','Huxley · Level 3',-135.4395,-80.7016,-131.7541,-71.5916,0.126,
    'The aisle starts in front of the screens. Climb between the two broad banks towards the rear wall.',3],
  ['huxley-308-top','Top row of 308','Huxley · Level 3',-132.2355,-69.0073,-133.4967,-80.8376,-0.158,
    'Look down at the two hanging projectors and the curved desks. The way out is beside the front row.',3],
  ['main-entrance', 'Main Entrance', 'Exhibition Road', 191, -65, 166, -82.7, .30,
    'Look through the glass curtain wall to the curved lecture theatre. The white canopy continues along Exhibition Road.'],
  ['entrance-walk', 'Walk to Queen’s Lawn', 'Exhibition Road → Dalby Court', 179.77, -80.64, 166, -79, .23,
    'Climb the granite steps and go through the sliding doors. Turn right past the reception desk.'],
  ['reception', 'Reception', 'Main Entrance', 162.9, -79.65, 155.76, -77.33, .01,
    'The passage to Dalby Court is to the right of the reception desk. Follow it up to the glass doors.'],
  ['forum-walk','Walk to the Forum','Exhibition Road → Business School',182.577,-107.5089,168.6989,-84.1152,0.146,
    'Follow the columns south. The sloping path between the posts and the glass leads to Main Reception.'],
  ['forum-ties','The colonnade','Business School',173.2377,-103.4041,166.8334,-99.4652,0.15,
    'The steel ties angle back from each post to hold the glass. The ramp runs beside the glazing.'],
  ['forum-slope','Rising approach','Main Entrance',168.5641,-95.293,168.4243,-87.7059,0.007,
    'Continue beside the glass, then turn right into the two sets of sliding doors.'],
  ['forum-hall','Main Reception','Exhibition Road',160.3054,-82.515,155.9786,-91.9668,0.113,
    'Face the artwork and turn right. The side of the reception hall opens into the Business School atrium.','G'],
  ['forum-drum','The steel drum','Business School atrium',157.731,-92.4217,154.5329,-111.6714,0.229,
    'The curved silver wall rises from the lower café to the roof. Look to the left for the bridge.','G'],
  ['forum-bridge','Bridge above the Forum','Business School',147.9239,-95.071,145.804,-106.731,0.055,
    'Keep the glass rail on your right. The broad flight down to the café starts before the doors.','G'],
  ['forum-doors','The G doors','Business School',146.1705,-103.9387,145.8178,-106.927,0.081,
    'Pass through the dark double doors between the stone wall and the theatre drum. Real access is restricted.','G'],
  ['forum-bank','Lift lobby','Business School · G',145.677,-111.3384,142.0031,-115.5315,0.061,
    'The three lifts are on the left. Turn right at the far end to take the stairs.','G'],
  ['forum-north','North stair','Business School',146.1151,-120.2391,151.3187,-121.1935,-0.294,
    'Descend the wooden treads to the half landing. Turn left, go down the second flight and double back beneath the bridge.','G'],
  ['forum-lower','Lower Ground','Business School · LG',144.5683,-120.3817,144.984,-114.8913,0.043,
    'The doors on the left lead into the theatre drum. Continue past the lifts towards the café.','LG'],
  ['forum-lg100','LG100','Business School · LG',146.6923,-103.9376,149.1654,-94.6341,0.034,
    'Approach the timber doors, then turn left. The counter is under the edge of the gallery.','LG'],
  ['forum-cafe','Business School Café','The Forum',159.3812,-100.7279,160.2027,-93.4741,0.064,
    'The tables face the long counter. Turn back and take the wide stair beside the steel drum to return to the bridge.','LG'],
  ['forum-lifts','Business School lifts','Ground floor',143.4259,-115.7023,142.0016,-115.5354,0.147,
    'Choose Walk here and press E to ride to the café. You can call the lift again from Lower Ground.','G'],
  ['forum-view','The Forum','Lower Ground',165.0292,-102.0083,150.8157,-100.914,0.17,
    'The chairs face each other around small black tables. Look up past the stairs to the top floor.','LG'],
  ['forum-sky','Atrium roof','Main Entrance',157.7129,-94.8688,158.2804,-106.4145,1.018,
    'Follow the line of the lecture theatres up to the roof cushions and the curved stair landings.','G'],
  ['forum-flight','Wide stair','Business School',158.0418,-102.4654,148.089,-101.2471,0.235,
    'Climb beside the steel wall and turn left to return to reception.','LG'],
  ['dalby-bridge', 'City & Guilds bridge', 'Dalby Court', 119.5, -84.78, 90, -85, .115,
    'Follow the bridge towards Electrical Engineering. Turn left at the brick building to descend beneath the Faculty Building.'],
  ['covered-way', 'Skempton passage', 'Looking back towards Dalby Court', 29.74, -23.36, 39, -23.95, .10,
    'Look east past the cycle racks towards the blue Faculty Building. Queen’s Tower is behind you, to the west.'],
  ['plaza-east', 'Sherfield colonnade', 'Dangoor Plaza', 12, -24.85, -32, -17, .13,
    'Walk between the glass front of Sherfield and the two stone lions, then turn left at the engraved stone seat.'],
  ['queens-lawn', 'Queen’s Lawn', 'Diagonal path', -34, 10.8, 0, 0, .195,
    'The diagonal granite path links the library corner to Imperial College Road. Look to the east for Queen’s Tower.'],
  ['business-school', 'Business School', 'Exhibition Road', 187, -120, 167, -102, .31,
    'The glazed frontage runs south towards the Main Entrance and its sliding glass doors.'],
  ['consort-walk', 'Walk Prince Consort Road', 'Exhibition Road → Queen’s Gate', 167,-183.1,124,-178,.15,
    'Follow the Mines frontage and cross at the music college to walk beside Beit Hall towards Queen’s Gate.'],
  ['jamaica-house', 'Jamaican High Commission', 'Prince Consort Road', 146,-181,142,-198,.334,
    'The twin red gables and white balustrade mark the corner opposite the Goldsmiths’ Wing.'],
  ['goldsmiths-wing', 'Goldsmiths’ Wing', 'Prince Consort Road', 136, -188, 85, -166, .16,
    'Follow the long run of stone piers and roof dormers west to the entrance of the Royal School of Mines.'],
  ['mines', 'Royal School of Mines', 'Prince Consort Road', 80.6, -189, 84.33, -161.95, .32,
    'Look up through the arch to see the curved wall of windows. The two memorials frame nine steps leading to the hall and the bridge to Bessemer.'],
  ['grand-walk','The grand staircase','Prince Consort Road → Level 1',71.2412,-178.7257,84.2083,-162.9063,0.263,
    'Approach the stone arch from the west. The doorway is set deep between the two memorial groups.','G'],
  ['grand-steps','Two flights','Royal School of Mines',81.2027,-174.181,84.0413,-162.8719,0.196,
    'The brass rails level out after four risers. Five more lead to the glass entrance beneath the arch.','G'],
  ['grand-doors','The glazed entrance','Royal School of Mines',83.8357,-165.8337,84.1992,-162.9777,0.043,
    'The outer leaves open towards the street. Continue through the second pair of glazed doors.','G'],
  ['grand-hall','The entrance hall','Royal School of Mines',84.7345,-158.7716,85.491,-152.8276,0.156,
    'The clock, crossed hammers and staircase line up above the glass bridge. Turn left in front of the stone pillars.','G'],
  ['grand-first','First flight','Royal School of Mines',90.7311,-156.7314,91.3017,-153.2385,0.164,
    'Climb the short side flight and turn right at the tiled wall.','G'],
  ['grand-east','Above the bridge','Royal School of Mines',90.234,-152.2337,84.5434,-151.711,0.258,
    'The staircase runs across the back wall of the hall. The glass bridge is below the next landing.'],
  ['grand-middle','Half landing','Royal School of Mines',84.9403,-151.571,80.9241,-151.0961,0.247,
    'Look to the right over reception and follow the stair towards the west wall.'],
  ['grand-return','Return flight','Royal School of Mines',79.7796,-152.0412,79.2013,-155.5079,0.18,
    'Six more steps bring you to the first floor. Turn left through the opening ahead.'],
  ['grand-west','West corridor','Royal School of Mines · Level 1',77.2025,-155.9975,72.6197,-155.8638,0.041,
    'The lecture theatre doors are along the corridor on the right.','M1'],
  ['grand-theatre','Lecture Theatre 1.31','Royal School of Mines · Level 1',73.2903,-155.5691,73.0625,-157.398,0.059,
    'The tour ends outside the room. Retrace the stair to the glass bridge for Dalby Court.','M1'],
  ['grand-rail','View over reception','Royal School of Mines · Level 1',82.1841,-155.2152,86.8523,-151.8345,-0.513,
    'Look back over the balustrade towards the landing with the crossed hammers.','M1'],
  ['albert-court', 'Albert Court', 'Prince Consort Road', 52,-166.91,43,-188,.435,
    'Look above the iron railings for stone columns, arched balconies and projecting round bays.'],
  ['mines-west', 'West end of Mines', 'Prince Consort Road', 23,-170.1,-3,-154,.254,
    'The stonework ends at a red telephone box beside the Royal College of Music.'],
  ['music-crossing', 'Music college crossing', 'Prince Consort Road', -15.5,-169,-23,-193,.147,
    'The zebra leads towards the South Steps. The Royal Albert Hall stands beyond the balustrades.'],
  ['royal-music', 'Royal College of Music', 'Prince Consort Road', -21,-174.73,-18.3,-155.1,.425,
    'The central clock above the three doors follows the simulator clock. Two corner towers frame the main range.'],
  ['beit-east', 'East end of Beit', 'Prince Consort Road', -42,-168,-76,-163,.17,
    'Follow the stone base of Beit Hall west and look across the road for Roderic Hill.'],
  ['roderic-hill', 'Roderic Hill Building', 'Prince Consort Road', -82,-165.2,-84,-148,.31,
    'The entrance steps are recessed behind two dark pillars. The upper floors face Beit Hall.'],
  ['beit-walk', 'Walk through Beit Hall', 'Prince Consort Road → Union', -57,-170.4,-80,-173,.216,
    'Walk through the gateway, visit the west wing and follow the path between the lawns to the Union.'],
  ['beit-arch', 'Beit Hall', 'Prince Consort Road', -80.2, -152.1, -81.9, -171.4, .31,
    'The arch cuts through the red-brick south range. Walk straight through into the quadrangle.'],
  ['beit-vault', 'Under the arch', 'Beit Hall', -82.3, -175, -87.6, -225.5, .194,
    'Look past the folded iron gates to the clock over the Union entrance. Turn round to see the fanlight from inside.'],
  ['beit-ceiling', 'Inside the vault', 'Beit Hall', -82.15,-173.1,-83,-178,.655,
    'The pale vaults meet along diagonal seams above the passage. The bronze plaque is on your right.'],
  ['beit-gate', 'Looking back at the arch', 'Beit Quadrangle', -83.6,-189,-83,-182,.25,
    'Look back between the cycle shelters to the inner arch, windows and twin brick gables.'],
  ['beit-west-door', 'Beit Hall · west wing', 'Beit Quadrangle', -95.4,-185.69,-102.26,-186.54,.25,
    'The west residence door and steps stand at the end of the path beside the cycle shelter.'],
  ['beit-east-door', 'Beit Hall · east wing', 'Beit Quadrangle', -67.54,-188.49,-62.46,-190.54,.24,
    'The other residence entrance faces west across the quad. The cross path joins the two doors.'],
  ['beit-quad', 'Beit Quadrangle', 'Imperial College Union', -84.7, -195.5, -87.6, -225.5, .21,
    'The Union stands opposite the entrance arch. Turn around to see the courtyard side of the gate.'],
  ['beit-union', 'Imperial College Union', 'Beit Quadrangle', -86.26,-211,-87.64,-225.51,.351,
    'The clock above the projecting bay follows the time you choose in the simulator. Look for the paired lanterns below.'],
  ['callendar-walk','Callendar Gate to College Road','Prince Consort Road → Wells Way',-124.172,-158.238,-120.118,-136.443,0.086,
    'Go between Blackett and Roderic Hill, then take the pavement beside the hedge past the gatehouse.'],
  ['callendar-booth','Gatehouse','Callendar Gate',-123.974,-130.741,-118.727,-123.987,0.017,
    'Two vehicle lanes pass either side of the blue booth. Follow the pavement to the painted crossing.'],
  ['callendar-crossing','Blackett loading court','Callendar Road',-122.111,-122.436,-130.712,-116.811,0.021,
    'Look right at the crossing. Beyond the brick building the handrails lead to the Blackett side entrance.'],
  ['callendar-court','Service court','Callendar Road',-115.846,-109.364,-112.495,-87.456,0.04,
    'Continue south between the white railings and the planted brick wall.'],
  ['callendar-huxley','East face of Huxley','Callendar Road',-110.819,-78.029,-120.594,-69.877,0.237,
    'Look up above the lower windows towards the teaching floors. Across the road is the ACE Extension.'],
  ['callendar-road','The southern approach','Callendar Road',-109.448,-67.699,-109.043,-45.483,0.135,
    'Aim for the blue railings where Sherfield Walkway crosses the end of the lane.'],
  ['callendar-sherfield','Beneath Sherfield','Ayrton Road',-109.399,-51.343,-110.831,-40.947,0.164,
    'The road turns right under the gallery. Look for the round planter before the bridge.'],
  ['ayrton-turn','The corner planter','Ayrton Road',-110.436,-45.019,-119.109,-47.147,0.093,
    'Follow the yellow lines past the brick planter to the covered bend.'],
  ['ayrton-bridge','Under the bridge','Ayrton Road',-117.766,-44.209,-130.61,-40.407,0.089,
    'Turn left at the concrete piers. Stay on the ground floor for Wells Way.'],
  ['wells-way','Wells Way','Between Sherfield and Huxley',-125.801,-32.798,-121.773,1.114,0.106,
    'Follow the narrow service road along the back of Sherfield. The upper windows project over the pavement.'],
  ['wells-wall','Western Gallery','Wells Way',-123.71,-16.628,-128.318,-11.089,0.397,
    'Look through the tall arches of the Western Gallery to the sashes on the back of Alexandra Court.'],
  ['library-yard','The library yard','Wells Way',-121.644,-1.698,-114.485,3.006,0.097,
    'The road opens out on the left. This is the service side of the library, with the main entrance across the building on Queen’s Lawn.'],
  ['library-west','Library west wall','Wells Way',-119.24,20.33,-115.848,25.377,-0.082,
    'The brick ramp on the left rises towards the frosted windows. Above it are two storeys of glass.'],
  ['wells-exit','Back on College Road','Wells Way',-115.571,48.966,-115.83,59.681,0.063,
    'Turn right to Falmouth Gate or left for the library garden and Queen’s Lawn.'],
  ['callendar-reverse','Out to Prince Consort Road','Callendar Gate',-120.372,-129.193,-123.545,-152.408,0.039,
    'Look back along the central kerb towards the pointed windows of Holy Trinity.'],
  ['callendar-barrier','Gate island','Callendar Gate',-119.931,-126.959,-123.074,-154.904,0.016,
    'The white rails on the Roderic Hill side run alongside the outer traffic lane.'],
  ['wells-plaque','Exhibition plaque','Wells Way',-122.019,-3.532,-124.334,-2.72,0.011,
    'Look beyond the vines on the pier. The 1851 Commission plaque faces the service road.'],
  ['library-ramp','Library west ramp','Wells Way',-116.69,23.298,-115.418,34.29,0.016,
    'Walk up between the brick walls to the side landing. The main public entrance is on Queen’s Lawn.'],
  ['blackett-walk','Blackett to Huxley','Prince Consort Road → Room 308',-165.58,-152.8036,-160.2488,-138.8368,0.283,
    'Enter Physics, take the red stair on the left to Level 3 and cross into Huxley beside the lecture theatre.'],
  ['blackett-front','Physics entrance','Prince Consort Road',-165.2622,-145.1875,-162.8162,-137.4966,0.133,
    'Climb the step below the scientific relief. Go through the doors on the right.'],
  ...physicsPlaces,
  ['blackett-corridor','Laboratory corridor','Blackett · Level 3',-155.4985,-111.5294,-154.4412,-107.5854,-0.046,
    'Continue south through the plum-coloured double doors.',3],
  ['blackett-turn','Turn for Huxley','Blackett · Level 3',-152.8073,-91.5566,-147.976,-90.8823,-0.029,
    'Turn left at the end, then follow the short return to the right.',3],
  ['blackett-south','Southern passage','Blackett · Level 3',-146.6625,-87.4836,-145.5801,-78.8743,-0.041,
    'Look through the timber doors towards the darker blue Huxley carpet.',3],
  ['blackett-link','Huxley link','Between the buildings · Level 3',-145.7728,-80.498,-145.1522,-75.6647,0.031,
    'The two doors are held open. Turn left just beyond them for Room 308.',3],
  ['blackett-huxley','Behind the curved wall','Huxley · Level 3',-142.5166,-75.97,-137.8466,-77.0666,-0.047,
    'Turn left at the end of the short passage and right through the lecture room doors.',3],
  ['blackett-308','Room 308','Huxley · Level 3',-135.4398,-80.7021,-131.6488,-73.2385,0.095,
    'The seating curves around the teaching desk. Head back along the gallery for Room 311 and Sherfield.',3],
  ['blackett-ramp','Blackett ramp','Callendar Road',-133.9985,-118.5924,-145.4226,-117.1169,-0.041,
    'The handrails lead along the side of the loading court to a pair of timber doors.'],
  ['blackett-side','Side entrance','Blackett · Level 2',-143.6861,-117.3424,-147.051,-116.8672,0.056,
    'Follow the passage from the side ramp and turn right at the end to reach the lifts.',2],
  ['blackett-east', 'Blackett approach', 'Prince Consort Road', -106,-159,-138,-145,.208,
    'Look across the service drive towards Blackett. The church stands on the opposite pavement.'],
  ['holy-trinity', 'Holy Trinity', 'Prince Consort Road', -136,-149,-132,-165,.45,
    'Three doors and pointed windows face the street. The two bells sit in a small gable above the main window.'],
  ['blackett', 'Blackett Laboratory', 'Prince Consort Road', -149.5, -154.5, -158.9, -139.8, .23,
    'Vertical fins cover the two-storey entrance bay. The upper laboratories have pale green panels between the windows.'],
  ['consort-west', 'Queen’s Gate approach', 'Prince Consort Road', -169,-147,-186,-159,.265,
    'Look above the garden wall to the white stucco return, with stone balconies over barred windows.'],
  ['queens-corner', 'Blackett corner', 'Queen’s Gate', -203,-143,-158,-151,.16,
    'Look east along Prince Consort Road. The two phone boxes are just past the blank wall of Blackett Laboratory.'],
  ['gate-walk', 'Walk Queen’s Gate', 'Prince Consort Road → Imperial College Road', -195.3,-144.1,-190,-102,.132,
    'Follow the campus pavement past Blackett, Huxley and Alexandra Court. Turn left at the zebra crossing.'],
  ['gate-cycles', 'Queen’s Gate cycle hire', 'Blackett Laboratory', -200.61,-119,-178,-116,.29,
    'The red hire bikes stand beside stop RT. The low wall separates the pavement from the campus cycle store.'],
  ['blackett-court', 'Blackett cycle court', 'Queen’s Gate', -196.8,-91,-175,-106,.359,
    'Look across the cycle stands to the red brick return and the pale green panels of the taller laboratories.'],
  ['huxley-north', 'North end of Huxley', 'Queen’s Gate', -193.68,-73,-181,-70,.383,
    'The concrete grid turns the corner above the courtyard. The white boundary wall ends here.'],
  ['huxley-bays', 'Huxley window bays', 'Queen’s Gate', -192,-57,-181,-55,.35,
    'Deep concrete surrounds project over a dark base and a row of small barred windows.'],
  ['gate-terrace', 'Queen’s Gate Terrace', 'West side', -190.85,-49,-215,-38,.352,
    'Look across the junction towards the white stucco houses and the flag of Bangladesh.'],
  ['huxley-street-ramp','North ramp','180 Queen’s Gate',-184.501,-52.3297,-179.3199,-48.0562,0.064,
    'Approach the recessed doorway from the north. The ramp runs behind the open grille.'],
  ['huxley-street-steps','South approach','180 Queen’s Gate',-182.4198,-35.8343,-178.6898,-42.8462,0.083,
    'Four shallow steps run across the front of the blue revolving doors. The single door is on the right.'],
  ['huxley', 'Huxley Building', '180 Queen’s Gate', -193.5, -39, -180.17, -42.7, .25,
    'Look for the honeycomb screen and the number 180 beside the blue revolving doors.'],
  ['thai-embassy', 'Royal Thai Embassy', '29–30 Queen’s Gate', -189.32,-36,-210,-16,.29,
    'The flags of Thailand and ASEAN project over the first-floor balcony. The hotel is on the left.'],
  ['alexandra-north', 'Alexandra Court', 'Queen’s Gate', -190,-13,-174,-3,.498,
    'Red brick and stone bays meet the concrete end of Huxley. Look for three levels of iron balconies.'],
  ['gate-hotel', 'The Queen’s Gate Hotel', '31–34 Queen’s Gate', -184.7,5,-205,10,.324,
    'The four houses share a clipped hedge above the arched windows. Look for the Union flag over the main entrance.'],
  ['alexandra-court', 'Alexandra Court garden', '171–175 Queen’s Gate', -185.16,9.26,-157,8,.288,
    'Look between the two towers into the planted court. The gate stands between brick piers and two clipped hedges.'],
  ['alexandra-south', 'South wing of Alexandra Court', 'Queen’s Gate', -185.2,21,-172,25,.449,
    'The projecting stone bay and the square oriel reverse the arrangement on the north wing.'],
  ['gate-shutters', 'Shutters of No. 170', 'Queen’s Gate', -180.31,37,-169,42,.389,
    'The iron railings continue past the green shutters to the low garden wall at the corner.'],
  ['gate-zebra', 'Queen’s Gate crossing', 'Imperial College Road', -179.8,46,-175,72,.163,
    'The striped posts mark two crossings. The brick wall on the left turns towards the entrance of No. 170.'],
  ['road-walk', 'Walk Imperial College Road', 'Exhibition Road → Queen’s Gate', 197.6, 19.3, 161, 23.8, .15,
    'Pass the vehicle entrance, Queen’s Lawn and Falmouth Gate on the way to Queen’s Gate.'],
  ['road-coach', 'Coach stop', 'Imperial College Road', 147, 25, 131.95, 22.2, .135,
    'Look across from the coach bays towards the gatehouse and the raised barrier.'],
  ['road-gatehouse', 'Gatehouse', 'Imperial College Road', 120, 28.4, 135, 22.4, .105,
    'Look back towards the glass booth and the island at the entrance from Exhibition Road.'],
  ['lawn-road', 'South edge of Queen’s Lawn', 'Imperial College Road', 7, 41.625, -28, 45, .14,
    'The pavement beside the trees meets the diagonal path across the lawn to the library.'],
  ['wolfson', 'Wolfson Laboratories', 'Sir Ernst Chain Building', -81, 52.25, -76, 62, .36,
    'Turn around to compare the glass façade with the pale concrete fins of the library opposite.'],
  ['wolfson-west', 'Sir Ernst Chain Building', 'Imperial College Road', -106,54,-84,66,.29,
    'Follow the rail beneath the glass towards Chemistry. The glazed link steps down by one floor over the shared entrance.'],
  ['falmouth-gate', 'Falmouth Gate', 'Imperial College Road', -127.9, 58.5, -95, 54, .155,
    'Look east between the brick piers. The surface changes from asphalt to brick at the iron gates.'],
  ['queens-gate', '170 Queen’s Gate', 'Imperial College Road', -155, 61.65, -156, 47.5, .36,
    'Look up past the green shutters and the carved doorway to the raised gable of the former Rector’s residence.'],
  ['road-west', 'Queen’s Gate junction', 'Looking east', -185, 65.5, -145, 60, .19,
    'Look back along Imperial College Road with No. 170 on your left and the corner turret of No. 169 on your right.'],
  ['chemistry-west', 'Chemistry entrance', 'Wolfson Laboratories', -68.7, 50.1, -58.5, 64.3, .19,
    'Chemistry and Sir Ernst Chain share a glazed entrance at the top of these eleven steps.'],
  ['chemistry', 'Chemistry Building', 'Imperial College Road', -31, 42, -14, 58, .31,
    'The concrete laboratory block stands opposite Queen’s Lawn. Follow the stepped frontage east towards the glass atrium.'],
  ['fleming', 'Sir Alexander Fleming', 'Imperial College Road', 27, 29, 23.6, 54.3, .24,
    'White columns frame the tall glass atrium between Chemistry and the older brick range.'],
  ['rcs', 'Chemistry RCS1', 'Imperial College Road', 87, 35, 78, 53, .30,
    'Look along the brick and stone frontage of the Royal College of Science towards the Fleming atrium.'],
  ['skempton', 'Skempton Building', 'Civil and Environmental Engineering', 64, 36, 52.75, 23.11, .26,
    'The blue canopy projects over the steps on the north side of the road. Walk under it to the recessed doors.'],
  ['imperial-college-road', 'Imperial College Road', 'Towards Queen’s Lawn', 92, 30, 64, 21.5, .14,
    'Follow the laboratory windows to Skempton’s blue canopy on the right. The Royal College of Science is across the road.'],
  ['mechanical', 'Mechanical Engineering', 'City and Guilds Building', 158, 24, 151, 6, .26,
    'The laboratories face the Dyson School across Imperial College Road. Look east for the corner with Exhibition Road.'],
  ['exhibition-road', 'Exhibition Road', 'Imperial College Road junction', 196, 18.9, 161, 23.8, .15,
    'Walk west between Dyson on the left and Mechanical Engineering on the right. Continue past Skempton to Queen’s Lawn.'],
  ['dyson', 'Dyson School', 'Imperial College Road', 166, 13, 160, 35, .28,
    'The corner building pairs red brick with an arched stone base. Exhibition Road is just to the east.'],
  ['gardens-walk','Walk Prince’s Gardens','Weeks Hall → Southside',316,-179.4,342,-200,.33,
    'Start at the tower, take the north path and climb the steps at Gabor Hall. Return through the garden to Watt’s Way.'],
  ['weeks-hall','Weeks Hall','Prince’s Gardens',312.8,-178.6,342,-199,.329,
    'The tall concrete end walls of Weeks Hall rise just beyond the last white portico.'],
  ['gardens-terrace','The north terrace','Prince’s Gardens',291,-175.76,282,-190,.331,
    'Look above the fluted columns for the projecting balconies, stone balustrades and arched windows.'],
  ['ethos','Ethos Sports Centre','North side of Prince’s Gardens',241.5,-169.1,241.2,-180,.19,
    'Two ramps rise behind glass rails to the entrance below the long timber canopy.'],
  ['gardens-north','North gate','Prince’s Gardens',220.2,-165.6,222.3,-151,.048,
    'Enter between the black iron gates and take the left fork past the timber benches.'],
  ['gardens-arc','The north path','Prince’s Gardens',317.22,-131.25,295,-132.5,-.04,
    'Two paths meet the lane between low lights. The path on the right curves under the planes towards Ethos.'],
  ['eastside-walk','Walk Eastside','Essentials → Eastside Bar',316.54,-177.67,323.5,-170.3,.054,
    'Follow the lane to Wilkinson and Gabor halls. Climb the steps, take the ramp back down and continue to Linstead and the bar.'],
  ['essentials','Essentials','Wilkinson Hall',318.17,-170.06,324.5,-169.1,.061,
    'The level path from the north street runs along the inside of the lightwell.'],
  ['wilkinson','Wilkinson Hall','Eastside',318.64,-149.1,326,-141.9,.105,
    'The pale wall panels project in front of dark bedroom windows. A sloping path runs behind the steel rails.'],
  ['gabor','Gabor Hall','Eastside',319.29,-101.1,330.66,-101.7,.038,
    'Four granite treads climb to the sheltered entrance. Follow the ramp on the left for the level approach.'],
  ['gabor-steps','Gabor steps','Eastside',321.77,-100.3,329,-101.62,-.16,
    'Take the right flight under the canopy and follow the glass door to reception.'],
  ['gabor-walk','Walk into Gabor Hall','Gabor Hall',320.8979,-100.2397,330.6987,-101.5169,0.017,
    'Climb the four steps, turn towards reception, then follow the ramp back down to Prince’s Gardens.'],
  ['gabor-outer','Gabor’s outer door','Gabor Hall',329.8,-100.9628,332.9136,-101.5101,-0.042,
    'The long pull handle swings out beside the vertical name strip. Pass through the right-hand opening.'],
  ['gabor-reception','Eastside reception','Gabor Hall',331.2071,-101.2585,332.7432,-103.0424,-0.18,
    'Turn left between the glass screens. The oak counter drops to a writing ledge beside the red hatch.'],
  ['gabor-return','Towards the garden','Gabor Hall',332.5702,-101.1897,328.31,-101.1208,-0.053,
    'Turn round at the desk. The door ahead leads back under the canopy. The inner hall door stays closed.'],
  ['gabor-porch','Gabor Hall porch','Eastside',326.97,-100.64,330.73,-101.71,.058,
    'The hall name runs down the glass. Look past the dark mat and the outer door to the red counter.'],
  ['gabor-ramp','Gabor Hall ramp','Eastside',323.46,-109.45,323,-116,-.103,
    'The ramp descends towards the north, alongside the basement lightwell.'],
  ['eastside-bar','Eastside Bar','Eastside',322.21,-80.88,329,-81.44,.061,
    'The tables and slatted chairs sit below the elevated row of windows facing the garden.'],
  ['linstead','Linstead Hall','Eastside',322.65,-70.5,331.9,-64.05,.087,
    'The left ramp and four broad steps lead to the canopy shared by Linstead and Eastside Bar.'],
  ['eastside-door','Eastside entrance','Beside Linstead Hall',330.78,-63.94,332.1,-66.18,-.083,
    'Turn left under the canopy for the restaurant. The residential entrance is straight ahead from the steps.'],
  ['restaurant-walk','Walk into Eastside Bar','Linstead Hall',321.9953,-69.3495,330.0704,-65.6125,0.101,
    'Climb the shared flight, then turn left at Linstead Hall for the restaurant and the window tables.'],
  ['restaurant-entry','The two screens','Linstead Hall',331.8421,-65.5847,331.6885,-69.3943,-0.051,
    'Walk across the ribbed mat and through the second door, which is slightly wider.'],
  ['restaurant-tables','The first high table','Linstead Hall',331.6483,-68.87,333.5499,-73.9428,0.022,
    'Turn towards the pendant lights. The timber strip on the garden side meets a darker floor beside the counter.'],
  ['restaurant-bar','Eastside Bar','Linstead Hall',333.0926,-71.7601,334.6267,-78.0714,0.096,
    'Look up at the silver lettering on the red wall. The long backlit counter turns pink and blue at dusk.'],
  ['restaurant-taps','The serving counter','Linstead Hall',332.9689,-76.4059,335.9152,-79.0349,-0.037,
    'Three banks of taps and two tills sit in front of the illuminated bottle shelves.'],
  ['restaurant-windows','Garden tables','Linstead Hall',332.6756,-81.2089,330.4453,-84.0185,-0.112,
    'Look between the slats for the trees of Prince’s Gardens. Black chairs and red seats flank the timber tables.'],
  ['restaurant-lounge','Eastside lounge','Linstead Hall',333.4596,-88.7211,330.1126,-91.1372,-0.288,
    'Turn left towards the pairs of sofas and low tables against the garden windows.'],
  ['restaurant-return','Back towards Linstead','Linstead Hall',332.863,-93.4532,332.4789,-87.7537,-0.093,
    'Look along the row of pendant lights towards the two glass doors at the far end.'],
  ['gardens-east','The Eastside fork','Prince’s Gardens',323.1,-60.1,297,-62,.061,
    'The left path follows the railings. Take the curved path on the right to the crossing under the trees.'],
  ['princes-gardens','Prince’s Gardens','Garden crossing',272,-86,294,-64,.085,
    'The two diagonals cross beneath the plane trees. Follow the path southwest past the benches for Watt’s Way.'],
  ['gardens-fork','Southwest path','Prince’s Gardens',244.8,-50.3,289,-82,.079,
    'The curved gravel path joins a narrower strip along the southern hedge.'],
  ['gardens-south','Watt’s Way gate','Southside',236.5,-37.3,235.3,-72,.022,
    'Look back through the iron gates along the western path and the pale stone balustrade.'],
  ['falmouth','Falmouth and Keogh','Southside',263,-40.68,264.78,-31.74,.167,
    'A short bridge crosses the lightwell to the recessed entrance under the projecting canopy.'],
  ['tizard','Tizard Hall','Southside',298,-44,297,-36,.114,
    'The trees opposite are reflected in two tiers of glass. Look up at the deep red window reveals and projecting stone screens.'],
  ['selkirk','Selkirk Hall','Southside',324.2,-48.4,331.18,-40.95,.16,
    'The last hall stands opposite the turn into Eastside. Head left for the bar or turn back along Watt’s Way.'],
  ['watts-way','Watt’s Way','Southside',320,-47,258,-37,.137,
    'The parking bays and railings mark the southern edge of the garden. Exhibition Road is straight ahead.'],
  ['albert-hall', 'Royal Albert Hall', 'Kensington Gore', -16, -213, -31, -265, .30,
    'The curved brick auditorium rises above the south steps. Switch to the aerial view to see the oval roof.'],
].map(([id, name, area, x, z, tx, tz, pitch, note, level]) => ({id,name,area,x,z,tx,tz,pitch,note,level}));

// Nearby panoramas inspected for this model. Maps chooses the
// available imagery. No third-party request is needed to run the guide.
const comparisons = {
  'consort-walk': [51.500057,-0.1743912,262],
  'jamaica-house': [51.5000214,-0.1747921,337,18],
  'albert-court': [51.4999258,-0.1762997,353,26],
  'mines-west': [51.4999183,-0.1766081,232,14],
  'music-crossing': [51.4999066,-0.1770488,338,7],
  'royal-music': [51.4998959,-0.1771973,174,23],
  'beit-east': [51.4998714,-0.1774873,284],
  'roderic-hill': [51.4998367,-0.1779248,205,17],
  'beit-arch': [51.4998215,-0.1780678,353,18],
  'blackett-east': [51.4998048,-0.178416,244,14],
  'blackett': [51.4997373,-0.1792478,148,15],
  'holy-trinity': [51.4997699,-0.1788338,354,24],
  'consort-west': [51.4997277,-0.1793914,339,18],
  'queens-corner': [51.4996443,-0.1799138,81,11],
  'gate-walk': [51.4996088,-0.1798211,173,7],
  'gate-cycles': [51.4994348,-0.1797838,89,19],
  'blackett-court': [51.4991731,-0.1797257,55,21],
  'huxley-street-steps': [51.4986114,-0.1796074,54,0,63],
  'huxley-north': [51.498998,-0.1796895,96,20],
  'huxley-bays': [51.4988675,-0.1796642,97,18],
  'gate-terrace': [51.4987801,-0.1796461,244,15],
  'thai-embassy': [51.4986942,-0.1796273,224,16],
  'alexandra-north': [51.498529,-0.1795889,122,23],
  'gate-hotel': [51.498358,-0.1795541,264,16],
  'alexandra-court': [51.4982721,-0.1795366,83,16],
  'alexandra-south': [51.4981862,-0.1795178,109,22],
  'gate-shutters': [51.4980236,-0.1794787,105,21],
  'gate-zebra': [51.4978944,-0.1794476,173,7],
  'wolfson-west': [51.4978308,-0.1784189,116,17],
  'road-coach': [51.4980551,-0.1749006,291.16],
  'road-gatehouse': [51.4981388,-0.1751995,82.9],
  'lawn-road': [51.4980032,-0.1767982,263.6],
  'wolfson': [51.4978797,-0.1782038,145,27],
  'falmouth-gate': [51.4978511,-0.1786385,82.2],
  'queens-gate': [51.4977962,-0.1791372,356.8],
  'road-west': [51.4977961,-0.179586,82.8],
  'sherfield-terrace': [51.4984907,-0.1772402,276,6],
  'sherfield-entrance': [51.498475,-0.1775672,276,6,75],
  'sherfield-glass': [51.4984296,-0.1776087,276,6,75],
  'entrance-walk': [51.4991069,-0.1744085,60.12],
  'reception': [51.4990876,-0.174657,166.16],
  'dalby-bridge': [51.4990735,-0.1750657,266.9],
  'covered-way': [51.4985643,-0.1764679,86.2],
  'plaza-east': [51.4985441,-0.1767032,262.5],
  'queens-lawn': [51.4982333,-0.1774106,71.6],
  'exhibition-road': [51.498173,-0.1740429,262],
  'mechanical': [51.4981313,-0.1746233,338.7],
  'dyson': [51.4982376,-0.1745010,195.3],
  'imperial-college-road': [51.4981008,-0.1755686,287.2],
  'rcs': [51.4980946,-0.1756629,206.6],
  'skempton': [51.498031,-0.1759797,326.3],
  'fleming': [51.4980932,-0.1765079,192.8],
  'chemistry': [51.497951,-0.1773165,130.8],
  'chemistry-west': [51.4979045,-0.1778885,177,10],
  'dalby-court': [51.4990932,-0.175908,157.2],
  'faculty-glass': [51.4988991,-0.1754038,162.76,11.36,75],
  'faculty-turn': [51.4988871,-0.175439,212.8,0,75],
  'faculty-door': [51.4988591,-0.1757149,115.05,9.08,75],
  'faculty-ramp': [51.4990364,-0.1754581,230.5],
  'bessemer': [51.4991135,-0.1757232,23.4],
  'bessemer-steps': [51.49914,-.1753374,4,7,86],
  'eee': [51.4989967,-0.1761111,313.76,18,78],
  'sherfield-walkway': [51.4988648,-0.1757752,248,3,75],
  'walkway-steps': [51.4988853,-0.1757809,213,0,75],
  'library-north': [51.4983821,-0.1775741,202.7,-6,75],
  'library-south': [51.498295,-0.1775582,354.42,-11,75],
  'library-garden': [51.4981878,-0.1775439,170,1,75],
  'library-crossing': [51.4980303,-0.1775092,170,1,75],
  'library-corner': [51.4979011,-0.1779394,299.92,12.58,75],
  'sherfield': [51.4982451,-0.1773393,1.5],
  'queens-tower': [51.4980310,-0.1776611,56.3],
  'dangoor-plaza': [51.498577,-0.176878,173.5],
  'huxley': [51.4987137,-0.1796091,71],
  'beit-quad': [51.500089,-0.178128,354.5],
  'albert-hall': [51.5003167,-0.1772109,343.9],
  'mines': [51.4999738,-0.1757295,173,19],
  'goldsmiths-wing': [51.500013,-0.1749556,246.7],
  'business-school': [51.4994241,-0.1742832,228],
  'main-entrance': [51.4988979,-0.1741330,311],
  'weeks-hall': [51.4999899,-0.1723806,53,18,85],
  'gardens-terrace': [51.499959,-0.1726691,334,18,89],
  'ethos': [51.4998931,-0.1733962,354,6,90],
  'gardens-north': [51.4998709,-0.1736886,170,-3,86],
  'gardens-arc': [51.4995367,-0.1722618,267,-6,90],
  'eastside-walk': [51.5000016,-0.1722322,206.67,-1.17,75],
  'essentials': [51.4998922,-0.1722761,91.78,4.54,75],
  'linstead': [51.4989853,-0.1722136,127.16,8.47,75],
  'wilkinson': [51.4997063,-0.1722768,125,8,89],
  'callendar-walk': [51.499783,-0.1786944,174,2,74],
  'callendar-booth': [51.4993787,-0.1788569,181,6,82],
  'callendar-reverse': [51.4993498,-0.1788486,350,-4,75],
  'callendar-crossing': [51.4993217,-0.1788277,273,-2,75],
  'callendar-court': [51.4991848,-0.1787129,172,2,75],
  'callendar-road': [51.4989321,-0.1785907,172,2,75],
  'callendar-sherfield': [51.4987113,-0.1785131,172,2,75],
  'library-yard': [51.4982455,-0.1785797,132,-7,75],
  'library-west': [51.4980409,-0.1784953,132,-8,75],
  'wells-way': [51.4984897,-0.178711,167,4,75],
  'flowers-walk': [51.4977688,-0.1785502,173,1,72],
  'flowers-west': [51.4975752,-0.1785051,127,6,76],
  'flowers': [51.4973397,-0.1782492,81,6,81],
  'flowers-bend': [51.4973444,-0.1782677,332.38,12,75],
  'armstrong-south': [51.4973637,-0.1781237,82,7,83],
  'armstrong-labs': [51.4973941,-0.1778029,82,7,75],
  'fleming-west': [51.4974248,-0.1773848,82,7,75],
  'frankland-road': [51.4973516,-0.1772742,80.67,8.06,75],
  'frankland-loading': [51.4973544,-0.1769669,80.67,8.06,75],
  'frankland-east': [51.4973997,-0.1764815,80.67,8.06,75],
  'rcs-loading': [51.4974336,-0.1759363,80.67,8.06,75],
  'observatory-road': [51.4974546,-0.1754832,80.67,8.06,75],
  'fleming-walk': [51.4979937,-0.1764974,199.15,14.99,75],
  'cross-walk': [51.4979805,-0.1770057,132.95,8.76,75],
  'wolfson-walk': [51.4979208,-0.1776805,212,9,75],
  'royal-walk': [51.49808,-0.1758585,180,6,74],
  'forum-walk': [51.4993207,-0.1742627,213.69,3.02,75],
  'grand-walk': [51.4999608,-0.1758687,137,13,75],
  'gabor': [51.499268,-0.1722412,85,0,90],
  'gabor-steps': [51.4991789,-0.1722295,49,1,83],
  'eastside-bar': [51.4990759,-0.1722194,87,4,90],
  'gardens-east': [51.4988939,-0.17221,277,1,90],
  'princes-gardens': [51.4991719,-0.1729728,5,1,90],
  'gardens-south': [51.4986581,-0.1734458,12,-4,90],
  'falmouth': [51.498678,-0.1731546,201,5,86],
  'tizard': [51.4987273,-0.1725669,195,11,83],
  'selkirk': [51.4987647,-0.1721316,139,11,90],
  'watts-way': [51.4987525,-0.1722776,261.5,10,75],
};
export function streetViewURL(id, viewHeading, viewPitch, viewFov) {
  const camera = comparisons[id];
  if (!Array.isArray(camera)) return null;
  const [lat,lon,heading,pitch=10,fov=90] = camera;
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lon}&heading=${viewHeading??heading}&pitch=${viewPitch??pitch}&fov=${viewFov??fov}`;
}

// The nearest indoor panorama can be on the road below the bridge or in
// a teaching room. Use photographs of the gallery and access route there.
const bridgeGuide=['Huxley access guide','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/huxley'];
const commonGuide=['Common room photos','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/senior-common-room-sherfield-building'];
const aceGuide=['ACEX entrance photos','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/ace-extension'];
const sherfieldGuide=['Sherfield access guide','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/sherfield-building'];
const passagePhoto=['Passage photo','https://commons.wikimedia.org/wiki/File:Beit_Quadrangle_through_Arch.jpg'];
const quadView=(heading,pitch)=>['Google Street View',streetViewURL('beit-quad',heading,pitch)];
const libraryGuide=['Library access guide','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/abdus-salam-library'];
const eastGuide=section=>['Eastside access photos','https://www.accessable.co.uk/imperial-college-london/residences-and-graduation-pads/access-guides/eastside-hall#'+section];
const hxPhoto=section=>['Room photos','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/'+section];
const hxPlan=['Level 3 plan','https://www.imperial.ac.uk/media/migration/faculty-of-engineering/1032_floorplan--tojpeg_1537891342924_x2.jpg'];
const mathsPlan=['Level 2 plan','https://www.imperial.ac.uk/media/migration/faculty-of-engineering/1031_floorplan--tojpeg_1538064029069_x2.jpg'];
const hxRefs=(ids,ref)=>ids.split(' ').map(id=>[id,ref]);
const references=new Map([
  ...studyReferences,
  ...hxRefs('engineering-walk chemical-turn acex-offices',aceGuide),
  ...hxRefs('chemical-foyer acex-break acex-seats',['Imperial directions','https://www.imperial.ac.uk/engineering/study/current/teaching-spaces/rodh-252/']),
  ...hxRefs('bone-link bone bone-south bone-north roderic-ramp',hxPhoto('bone-building')),
  ...hxRefs('roderic-corridor roderic-lifts roderic-inside',hxPhoto('roderic-hill-building')),
  ['roderic-steps',['Google Street View',streetViewURL('beit-arch',172,3,73)]],
  ['roderic-exit',['Google Street View',streetViewURL('beit-arch',355,11)]],
  ['blackett-walk',['Google Street View',streetViewURL('blackett',170,8,72)]],
  ['blackett-front',['Google Street View',streetViewURL('blackett',170,2,48)]],
  ['blackett-study-walk',['Google Street View',streetViewURL('blackett',170,1,72)]],
  ...hxRefs('blackett-drum blackett-lift-hall blackett-corridor blackett-turn blackett-south blackett-lifts blackett-ramp blackett-side blackett-rear blackett-down blackett-lower blackett-lower-lifts blackett-up blackett-rear-upper blackett-lift-down',hxPhoto('blackett')),
  ...hxRefs('blackett-steps blackett-foyer blackett-flight blackett-upper blackett-cafe blackett-return blackett-glass blackett-gallery blackett-patio blackett-tables blackett-west',
    ['Foyer photos','https://www.imperialvenues.co.uk/events/central-london/blackett/foyer-and-concourse/']),
  ['blackett-stair',['Stair photo','https://commons.wikimedia.org/wiki/File:Blackett_Laboratory_Entrance_Hall_from_stairs.jpg']],
  ...hxRefs('blackett-lecture-walk blackett-327 blackett-north-door',['Upper foyer plan','https://www.doc.ic.ac.uk/~phjk/NANDA24/Slides/nanda24-welcome.pdf#page=5']),
  ...hxRefs('blackett-lt1 blackett-bench blackett-lt1-front',['Theatre photos','https://www.imperialvenues.co.uk/events/central-london/blackett/lecture-theatres/']),
  ...hxRefs('blackett-229 blackett-passage',hxPhoto('lecture-theatre-1-lt1-327')),
  ...hxRefs('blackett-113 blackett-lt2-front',hxPhoto('lecture-theatre-2-lt2-113')),
  ...hxRefs('blackett-lt2 blackett-booths blackett-theatres-walk',['LT2 refit','https://www.russellcawberry.com/projects/icl-blackett']),
  ...hxRefs('blackett-112 blackett-lt3 blackett-lt3-front blackett-lt3-back',hxPhoto('lecture-theatre-3-lt3-112')),
  ...hxRefs('blackett-quiet-door blackett-120',['Level 1 plan','https://www.imperial.ac.uk/media/imperial-college/staff/education-development-unit/public/Space-to-collaborate---Exploring-student-engagement-with-transitional-space.pdf#page=4']),
  ['blackett-study',['Foyer 168 photo','https://www.imperial.ac.uk/media/imperial-college/staff/education-development-unit/public/Space-to-collaborate---Exploring-student-engagement-with-transitional-space.pdf#page=10']],
  ...hxRefs('blackett-rooms-walk blackett-common blackett-cases blackett-315',['Physics guide','https://www.imperial.ac.uk/physics/students/current-students/undergraduates/frequently-asked-questions/undergraduate-office-faqs/']),
  ...hxRefs('blackett-311 blackett-tutorial',hxPhoto('teaching-seminar-room-s-311')),
  ...hxRefs('labs-walk computing-entrance computing-glass',bridgeGuide),
  ...hxRefs('computing-lab computing-aisle computing-ring computing-north labs-teaching-walk',['Computing photos','https://www.imperial.ac.uk/computing/csg/facilities/lab/']),
  ...hxRefs('computing-meet computing-219a computing-219b computing-219c computing-221-door computing-social computing-inner computing-project-door labs-west-walk computing-west computing-west-door computing-corner computing-windows',['Lab guide','https://www.imperial.ac.uk/computing/current-students/course-admin/noticeboards/msc-computing-noticeboard/']),
  ['computing-print',['Lab printing','https://www.imperial.ac.uk/computing/people/csg/services/printing/']],
  ...hxRefs('computing-east computing-rear computing-projects computing-projects-end computing-225',['Lab facilities','https://www.imperial.ac.uk/computing/csg/facilities/lab/workstations/']),
  ...hxRefs('blackett-link blackett-huxley',bridgeGuide),
  ['blackett-308',hxPhoto('lecture-theatre-s-308')],
  ['ayrton-turn',['Google Street View',streetViewURL('callendar-sherfield',250,5,75)]],
  ['ayrton-bridge',['Google Street View',streetViewURL('callendar-sherfield',250,5,75)]],
  ['callendar-huxley',['Google Street View',streetViewURL('callendar-court',216,13,80)]],
  ['callendar-barrier',['Google Street View',streetViewURL('callendar-crossing',350,-4,75)]],
  ['wells-wall',['Google Street View',streetViewURL('library-yard',286,19,75)]],
  ['wells-plaque',['Plaque photo','https://commons.wikimedia.org/wiki/File:History_Plaque_for_the_Great_Exhibition,_Wells_Way.jpg']],
  ['library-ramp',['Google Street View',streetViewURL('library-west',132,-8,75)]],
  ['wells-exit',['Google Street View',streetViewURL('falmouth-gate',112,6,82)]],
  ...hxRefs('flowers-lobby flowers-flight flowers-lift flowers-stairs',hxPhoto('flowers-building')),
  ['armstrong-walk',['Google Street View',streetViewURL('flowers',182.08,2.55,81)]],
  ['frankland-bend',['Google Street View',streetViewURL('fleming-west',146.15,22.58,75)]],
  ...hxRefs('fleming-glass fleming-reception fleming-stair fleming-cafe fleming-lobby fleming-lifts fleming-landing',hxPhoto('sir-alexander-fleming-building')),
  ...hxRefs('fleming-orange fleming-g29',['Directions to G29','https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/bioengineering/public/directions/Directions-to-SAF-room-G29.pdf']),
  ...hxRefs('cross-door cross-stair cross-first cross-counter',hxPhoto('chemistry-building')),
  ...hxRefs('cross-room cross-view',['Chemistry Café','https://www.imperial.ac.uk/food-and-drink/catering-outlets/chemistry-cafe/']),
  ...hxRefs('wolfson-stair wolfson-desk wolfson-gates wolfson-lifts wolfson-platform wolfson-landing',hxPhoto('chemistry-building')),
  ['royal-piers',['Google Street View',streetViewURL('rcs',166,4,68)]],
  ...hxRefs('royal-court royal-door royal-hall royal-flight',hxPhoto('rcs1')),
  ['forum-ties',['Google Street View',streetViewURL('forum-walk',284.38,5.63,75)]],
  ['forum-slope',['Google Street View',streetViewURL('forum-walk',213.69,3.02,75)]],
  ['forum-hall',['Google Street View',streetViewURL('reception',236.77,3.67,90)]],
  ['forum-drum',['Google Street View',streetViewURL('reception',269.06,20.06,90)]],
  ...hxRefs('forum-sky forum-bridge',['Foster + Partners','https://www.fosterandpartners.com/projects/imperial-college-business-school']),
  ...hxRefs('forum-bank forum-north forum-lifts forum-doors forum-lower forum-flight',hxPhoto('business-school')),
  ...hxRefs('forum-cafe forum-view',['Café photo','https://www.imperial.ac.uk/food-and-drink/catering-outlets/business-school-cafe/']),
  ['forum-lg100',hxPhoto('lecture-theatre-s-lg100-lgs')],
  ...hxRefs('mines-walk mines-canopy',['Google Street View',streetViewURL('bessemer-steps',4,7,86)]),
  ...hxRefs('mines-lobby mines-bank mines-lifts mines-bend',hxPhoto('bessemer')),
  ...hxRefs('mines-four mines-seminar',['Imperial directions','https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/bioengineering/public/directions/Directions-to-Bessemer-Level-4-Meeting-Rooms-1-and-2.pdf']),
  ...hxRefs('mines-colours mines-link',['Imperial directions','https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/bioengineering/public/directions/Directions-to-Dept-Bioengineering-and-RSM3.03.pdf#page=2']),
  ...hxRefs('mines-bridge mines-desk',hxPhoto('royal-school-of-mines')),
  ...hxRefs('mines-pavement mines-finish',['Google Street View',streetViewURL('mines',169,4,34)]),
  ...hxRefs('grand-steps grand-doors',['Google Street View',streetViewURL('mines',169,4,34)]),
  ...hxRefs('grand-hall grand-east grand-middle grand-rail',['Staircase photo','https://commons.wikimedia.org/wiki/File:Royal_Schools_of_Mines_Lobby_and_Stairs.jpg']),
  ...hxRefs('grand-first grand-return',hxPhoto('royal-school-of-mines')),
  ...hxRefs('grand-west grand-theatre',['Imperial directions','https://www.imperial.ac.uk/news/75201/corporate-finance-lecture-room-time-change/']),
  ['huxley-walk',['Google Street View',streetViewURL('thai-embassy',79,8,85)]],
  ['huxley-street-ramp',['Google Street View',streetViewURL('gate-terrace',115,0,61)]],
  ...hxRefs('huxley-doors huxley-foyer huxley-lifts huxley-upper computing-walk concourse-walk',bridgeGuide),
  ...hxRefs('clore clore-entry clore-stage clore-aisle',hxPhoto('lecture-theatre-s-213')),
  ...hxRefs('maths-entry maths-room',mathsPlan),
  ...hxRefs('huxley-ramp huxley-windows huxley-concourse',hxPhoto('teaching-seminar-room-s-386-third-floor-concourse')),
  ...hxRefs('huxley-tier huxley-340 huxley-340-front',hxPhoto('lecture-theatre-s-340')),
  ...hxRefs('huxley-341-door huxley-341',hxPhoto('teaching-seminar-room-s-341')),
  ...hxRefs('huxley-turn huxley-east huxley-return',hxPlan),
  ...hxRefs('huxley-311-door huxley-311 huxley-311-top',hxPhoto('lecture-theatre-s-311')),
  ...hxRefs('huxley-308-door huxley-308 huxley-308-top',hxPhoto('lecture-theatre-s-308')),
  ['faculty-walk',['Google Street View',streetViewURL('faculty-ramp',162.76,11.36)]],
  ['faculty-terrace',['Google Street View',streetViewURL('faculty-door',155,0)]],
  ['faculty-lobby',['Faculty access guide','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/faculty-building']],
  ['gabor-walk',['Google Street View',streetViewURL('gabor',85,1)]],
  ['restaurant-walk',['Google Street View',streetViewURL('linstead',127,8)]],
  ...hxRefs('gabor-porch gabor-outer gabor-return',eastGuide('7CC049B5-0DBF-9B4D-BF08-775D0C69A87B')),
  ['gabor-reception',eastGuide('DA08D512-203D-984A-BE8B-E0C9D4E8FA65')],
  ...hxRefs('eastside-door restaurant-entry',eastGuide('3E37B4DF-1D3F-A040-8FD8-61C2B28BD45D')),
  ...hxRefs('restaurant-windows restaurant-lounge',eastGuide('44796CE8-4943-C14C-B58A-AB969B319D25')),
  ...hxRefs('restaurant-tables restaurant-bar restaurant-taps restaurant-return',['Imperial photographs','https://www.imperial.ac.uk/food-and-drink/catering-outlets/eastside-restaurant-and-bar/']),
  ['gabor-ramp',['Google Street View',streetViewURL('gabor',350,-5)]],
  ['gardens-fork',['Google Street View',streetViewURL('gardens-east')]],
  ['library',['Google Street View',streetViewURL('sherfield',291,12)]],
  ['library-walk',['Google Street View',streetViewURL('sherfield-entrance',204,7)]],
  ['library-approach',['Google Street View',streetViewURL('sherfield-glass',167.87,-4)]],
  ['library-screen',['Entrance photo','https://commons.wikimedia.org/wiki/File:Entrance_of_Abdus_Salam_Library.jpg']],
  ['library-lobby',libraryGuide], ['library-welcome',libraryGuide],
  ['library-exit',['Google Street View',streetViewURL('library-south',161.56,-7)]],
  ['library-road',['Google Street View',streetViewURL('wolfson',19,38)]],
  ['walkway-west',['West door photos','https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/bioengineering/public/Directions-to-Service-Point-Print-room.pdf']],
  ['walkway-east',sherfieldGuide],
  ['sherfield-doors',sherfieldGuide], ['sherfield-foyer',sherfieldGuide],
  ['beit-gateway',['Google Street View',streetViewURL('beit-arch')]],
  ['beit-ceiling',passagePhoto], ['beit-vault',passagePhoto],
  ['beit-gate',quadView(163,21)], ['beit-west-door',quadView(239.36,11)],
  ['beit-shelter',quadView(239.36,11)], ['beit-east-door',quadView(83.66,16)],
  ['beit-union',quadView(354.5,14)],
  ['sherfield-east',['Rasa Kitchen','https://www.imperial.ac.uk/food-and-drink/catering-outlets/rasa-kitchen/']],
  ['william-penney',['Visual Corridor','https://www.imperial.ac.uk/data-science/facilities/visual-corridor/']],
  ['walkway-ramp',bridgeGuide],
  ['visual-corridor',['Screens and photographs','https://www.imperial.ac.uk/data-science/facilities/visual-corridor/']],
  ['acex',aceGuide],['acex-stairs',aceGuide],['acex-lobby',aceGuide],
  ['junior-walk',['Student Union plan','https://issues.felixonline.co.uk/felix_1611.pdf#page=16']],
  ['jcr-entry',['Entrance plan','https://issues.felixonline.co.uk/felix_1611.pdf#page=16']],
  ['jcr-bar',['The Bakery','https://www.imperial.ac.uk/food-and-drink/catering-outlets/the-bakery/']],
  ['jcr-seats',['Interior photo','https://commons.wikimedia.org/wiki/File:Junior_Common_Room_during_IC_Hack_20,_Imperial_College_London.png']],
  ['jcr-column',['Interior photo','https://commons.wikimedia.org/wiki/File:Junior_Common_Room_during_IC_Hack_20,_Imperial_College_London.png']],
  ['jcr-exit',['Entrance plan','https://issues.felixonline.co.uk/felix_1611.pdf#page=16']],
  ['jcr-return',bridgeGuide],
  ['common-room-walk',commonGuide],['scr-door',commonGuide],['scr-tables',commonGuide],['scr-east-door',commonGuide],
  ['penney-entry',['Penney entrance photos','https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/william-penney-laboratory']],
  ['sherfield-shops',['Union shops','https://www.imperialcollegeunion.org/eat-drink-shop/retail']],
  ['shop-extra',['Shop Extra','https://www.imperialcollegeunion.org/eat-drink-shop/retail']],
  ['walkway-gallery',['Walkway photo','https://www.geograph.org.uk/photo/7508971']],
  ['walkway-posters',['Gallery photo','https://commons.wikimedia.org/wiki/File:Sherfield_Walkway_looking_towards_the_Huxley_Building.jpg']],
  ['huxley-walkway',bridgeGuide],
  ['huxley-bridge',bridgeGuide], ['huxley-stairs',bridgeGuide], ['huxley-reception',bridgeGuide],
]);
// These aliases choose a nearby photographic reference only. Which walks
// can play is defined once, alongside their paths in walk.js.
const referenceStart=new Map([
  ['gardens-walk','weeks-hall'],
  ['library-walk','sherfield-entrance'], ['beit-walk','beit-east'], ['sherfield-entrance-walk','plaza-east'],
  ['gate-walk','gate-walk'],['consort-walk','consort-walk'],['road-walk','exhibition-road'],['sherfield-walk','sherfield-walkway'],['entrance-walk','entrance-walk']]);
function showReference(id) {
  const link=get('guide-reference');
  const [caption,url]=references.get(id) || ['Google Street View',streetViewURL(referenceStart.get(id) || id)];
  link.hidden=!url;
  if(url) {
    link.href=url;
    link.firstChild.textContent=caption+' ';
  } else link.removeAttribute('href');
}

export function readView(hash) {
  const [, fly, id] = /^#(?:(flyover)(?:\/|$))?([a-z0-9-]*)$/.exec(hash) || [];
  const index = places.findIndex(p => p.id === (id || (fly && 'queens-tower')));
  return index === -1 ? null : {index, aerial: Boolean(fly)};
}

export function landing(world, x, z, feet) {
  const clear = (u,v) => {
    const height = world.surfaceAt(u,v,feet);
    return [[0,0],[-.5,0],[.5,0],[0,.5],[0,-.5]].every(([du,dv]) =>
      !world.solidAt(u+du,v+dv,height+.36) && !world.solidAt(u+du,v+dv,height+1.65));
  };
  if (!clear(x,z)) [x,z] = world.freeSpot(x,z);
  if (!clear(x,z)) return null;
  const y = world.surfaceAt(x,z,feet);
  return {x,z,y:world.groundAt(x,z,y)};
}

// Map clicks use the ground or a raised deck. Only this explicit guide stop
// starts high enough to stand on the balcony around the tower drum.
export function guideLanding(world, place) {
  if (place.id !== 'tower-gallery') {
    const levels=place.id.startsWith('blackett-')?world.blackettLevels:
      place.id.startsWith('fleming-')?world.flemingLevels:
      place.id.startsWith('cross-')?world.crossLevels:
      /^(?:mines|grand|bessemer)-/.test(place.id)?world.minesLevels:
      place.id.startsWith('forum-')?world.businessLevels:
      place.id.startsWith('wolfson-')?world.wolfsonLevels:world.huxleyLevels;
    return landing(world, place.x, place.z, studyStop(place.id)?.feet??levels?.[place.level]);
  }
  const tower = world.data.landmarks.queensTower;
  if (!Number.isFinite(tower?.galleryY)) return null;
  const x = tower.x - 6.18 * Math.sin(tower.faceAngle);
  const z = tower.z - 6.18 * Math.cos(tower.faceAngle);
  const y = world.groundAt(x,z,tower.galleryY);
  return y === tower.galleryY && !world.solidAt(x,z,y+1.72) ? {x,y,z} : null;
}

const clamp = THREE.MathUtils.clamp;
const get = id => document.getElementById(id);

// Three.js fixes the vertical angle. At 390 × 844 the desktop lens
// would show just 31° across, clipping both sides of a typical doorway.
// Aim for 42° across a portrait walk, with a limit for very tall displays.
export function walkingFov(aspect){
  const halfWidth=Math.tan(21*Math.PI/180);
  return Math.max(62,Math.min(81,360/Math.PI*Math.atan(halfWidth/aspect)));
}

// A preview camera leaves the player's multiplayer position, bike and race untouched.
export class CampusGuide {
  constructor(world, canvas, events) {
    this.world = world;
    this.events = events;
    this.focus = new THREE.Vector3();
    this.index = 0;
    this.active = false;
    this.touring = false;
    this.pointers = new Map();
    this.track = get('guide-progress');
    this.routes=get('guide-route');
    this.track.oninput=()=>{
      if(!this.walk) return;
      this.travel(this.walk.seek(Number(this.track.value)),true);
      this.tour(false);
    };
    this.routes.onchange=()=>{
      const id=this.routes.value;
      if(!CampusWalk.has(id)) return;
      this.tour(false);
      this.select(places.findIndex(p=>p.id===id));
      this.routes.blur();
    };
    this.menu = get('guide-places');
    let group;
    for (const [i,p] of places.entries()) {
      const label=studyStop(p.id)?.group;
      if(label&&group?.label!==label){
        group=document.createElement('optgroup');
        group.label=label;
        this.menu.add(group);
      }
      const option=new Option(p.name,String(i));
      if(label)group.append(option);
      else this.menu.add(option);
    }
    this.menu.onchange = () => { this.select(Number(this.menu.value), this.aerial); this.menu.blur(); };
    get('guide-prev').onclick = () => this.step(-1);
    get('guide-next').onclick = () => this.step(1);
    get('guide-ground').onclick = () => this.select(this.index,false);
    get('guide-air').onclick = () => this.select(this.index,true);
    get('guide-close').onclick = events.close;
    get('guide-reference').onclick = () => this.tour(false);
    get('guide-time').onclick = events.time;
    get('guide-walk').onclick = () => events.walk(this.place, this.yaw, this.pitch);
    get('guide-tour').onclick = () => this.tour(!this.touring);
    get('guide-copy').onclick = async () => {
      const btn=get('guide-copy');
      try {
        await navigator.clipboard.writeText(location.href);
        btn.textContent='Link copied';
      } catch {
        const link=get('guide-url');
        link.hidden=false; link.value=location.href; link.focus(); link.select();
        link.onblur=()=>{ link.hidden=true; };
      }
      clearTimeout(this.copyTimer);
      this.copyTimer=setTimeout(()=>{btn.textContent='Copy link';},1800);
    };
    canvas.addEventListener('pointerdown', e => {
      if (!this.active) return;
      canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId,[e.clientX,e.clientY]);
      this.tour(false);
    });
    canvas.addEventListener('pointermove', e => {
      const prev=this.pointers.get(e.pointerId);
      if(!this.active || !prev) return;
      const x=e.clientX,y=e.clientY;
      if (this.pointers.size === 2 && this.aerial) {
        const [u,v] = [...this.pointers.values()].find(a => a!==prev);
        const span=Math.hypot(x-u,y-v);
        if (span>4) this.distance=clamp(this.distance*Math.hypot(prev[0]-u,prev[1]-v)/span,92,470);
      } else {
        this.yaw-=(x-prev[0])*.005;
        this.pitch=clamp(this.pitch+(y-prev[1])*.004,this.aerial ? .51:-1.28,this.aerial?1.545:1.12);
      }
      this.pointers.set(e.pointerId,[x,y]);
    });
    for (const e of ['pointerup','pointercancel','lostpointercapture']) {
      canvas.addEventListener(e, ev=>this.pointers.delete(ev.pointerId));
    }
    canvas.addEventListener('wheel', e => {
      if(!this.active || !this.aerial) return;
      e.preventDefault();
      this.tour(false);
      this.distance=clamp(this.distance*Math.exp(e.deltaY*.0015),92,470);
    },{passive:false});
    addEventListener('keydown', e=>{
      if (!this.active || e.target.closest('input,select,textarea')) return;
      if(e.code==='ArrowRight') this.step(1);
      if(e.code==='ArrowLeft') this.step(-1);
      if(e.code==='KeyH') get('guide').classList.toggle('clean');
      if(e.code==='Space' && e.target.tagName!=='BUTTON' && !e.repeat) this.tour(!this.touring);
    });
    get('guide-show').onclick=()=>get('guide').classList.remove('clean');
    get('guide-hide').onclick=()=>get('guide').classList.add('clean');
  }
  get place(){return places[this.index];}
  setActive(active) {
    this.active=active;
    get('guide').classList.toggle('hidden',!active);
    if(!active) {
      this.pointers.clear();
      this.tour(false);
      get('guide').classList.remove('clean');
    }
  }
  tour(run) {
    this.touring=run; this.seconds=0;
    if (this.walk && run && this.walk.done) this.travel(this.walk.seek(0),true);
    get('guide-tour').textContent=this.walk ? (run?'Pause walk':this.walk.done?'Replay walk':'Play walk') : run?'Pause tour':'Play tour';
    get('guide-tour').setAttribute('aria-pressed',String(run));
  }
  step(n) { this.select((this.index+n+places.length)%places.length, this.aerial); }
  select(index,aerial=false) {
    if(this.walk) this.tour(false);
    this.walk=null;
    this.index=index; this.aerial=aerial; this.seconds=0;
    const p=this.place;
    this.spot=guideLanding(this.world,p);
    this.menu.value=String(index);
    get('guide-counter').textContent=String(index+1).padStart(2,'0')+' / '+places.length;
    get('guide-name').textContent=p.name;
    get('guide-area').textContent=p.area;
    get('guide-note').textContent=p.note;
    showReference(p.id);
    get('guide-ground').setAttribute('aria-pressed',String(!aerial));
    get('guide-air').setAttribute('aria-pressed',String(aerial));
    get('guide-walk').disabled=!this.spot;
    get('guide-gesture').textContent=aerial?'Drag to orbit · Scroll or pinch to zoom':'Drag to look around';
    const {x,z,y}=this.spot || {x:p.x,z:p.z,y:this.world.surfaceAt(p.x,p.z)};
    this.yaw=Math.atan2(x-p.tx,z-p.tz);
    this.pitch=aerial ? .69:-p.pitch;
    this.distance=index===0?188:143;
    const gallery = p.id === 'tower-gallery';
    get('guide-ground').textContent=gallery?'Gallery':p.level!=null?'Level '+p.level:p.area?.startsWith('Blackett · Entrance')?'Entrance':p.id==='blackett-flight'?'Stairs':'Street';
    if(aerial && gallery) this.focus.set(x,y,z);
    else if(aerial) this.focus.set(p.tx,12,p.tz);
    else this.focus.set(x,y+1.72,z);
    // The ordinary eight-second tour retains its own timing at this stop.
    if(CampusWalk.has(p.id) && !aerial && !this.touring) {
      this.walk=new CampusWalk(this.world,p.id);
      this.track.max=String(this.walk.length);
      this.track.setAttribute('aria-label','Position on '+this.walk.title);
      this.travel(this.walk.seek(0),true);
      this.tour(!matchMedia('(prefers-reduced-motion: reduce)').matches);
    } else this.tour(this.touring);
    this.track.hidden=!this.walk;
    this.routes.value='';
    this.events.url('#'+(aerial?'flyover/':'')+p.id);
  }
  travel(p,reset=false,dt=0) {
    this.spot={x:p.x,y:p.y,z:p.z};
    this.focus.set(p.x,p.eye,p.z);
    const k=reset ? 1 : 1-Math.exp(-dt*6);
    this.yaw+=k*Math.atan2(Math.sin(p.yaw-this.yaw),Math.cos(p.yaw-this.yaw));
    this.pitch+=(p.pitch-this.pitch)*k;
    this.track.value=String(this.walk.distance);
    const metre=Math.round(this.walk.distance);
    if(reset || this.metre!==metre) {
      this.metre=metre;
      get('guide-counter').textContent=metre+' / '+Math.round(this.walk.length)+' m';
      this.track.setAttribute('aria-valuetext',metre+' metres · '+p.name);
      if(studyStop(this.walk.id)){
        const floor=this.world.libraryLevel(p)??this.world.sherfieldLevel(p);
        get('guide-ground').textContent=floor==null?'Street':'Level '+floor;
      }
    }
    if(reset || this.chapter!==p.section){
      this.chapter=p.section;
      get('guide-name').textContent=p.name;
      get('guide-area').textContent=this.walk.title;
      get('guide-note').textContent=p.note;
      showReference(p.section==='sherfield' ? 'sherfield-terrace' : p.section);
    }
  }
  update(camera,dt) {
    if(this.walk && this.touring) {
      this.travel(this.walk.advance(dt),false,dt);
      if(this.walk.done) this.tour(false);
    } else if(this.touring) {
      this.seconds+=dt;
      if(this.seconds>=8) this.step(1);
      this.yaw+=dt*(this.aerial ? .098:.014);
    }
    const c=Math.cos(this.pitch), d=this.aerial?this.distance:1;
    const {x,y,z}=this.focus;
    const dx=Math.sin(this.yaw)*c*d,dy=Math.sin(this.pitch)*d,dz=Math.cos(this.yaw)*c*d;
    if(this.aerial) {
      camera.position.set(x+dx,y+dy,z+dz);
      camera.lookAt(this.focus);
    } else {
      camera.position.copy(this.focus);
      camera.lookAt(x-dx,y-dy,z-dz);
    }
    return this.focus;
  }
}

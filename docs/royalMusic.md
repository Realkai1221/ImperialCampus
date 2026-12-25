# Royal College of Music and Albert Court

Walk west along Prince Consort Road. After the Royal School of Mines, the entrance to the Royal College of Music is on the left, slightly west of the crossing to the South Steps. Albert Court is the red brick mansion block on the opposite side of the street, immediately east of the steps.

## Royal College of Music

[The view from the crossing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999066,-0.1770488&heading=201&pitch=23&fov=87) and [the college’s own photographs](https://www.rcm.ac.uk/about/) informed the blue canopy, lettering, stone steps, projecting turrets and clock gable. [The close view of the entrance](https://commons.wikimedia.org/wiki/File:Royal_College_of_Music_Entrance,_Prince_Consort_Road.jpg) helps distinguish the three arches. [Historic England’s listing](https://historicengland.org.uk/listing/the-list/list-entry/1265501) records Blomfield’s twelve bays and the arrangement of the upper windows and dormers. The [view along the pavement](https://victorianweb.org/art/architecture/blomfield/2.html) shows how the end towers and the centre project beyond the brickwork.

The entrance is at (−18.3, −155.1) metres relative to Queen’s Tower. The path in the [campus data](../web/data/world.json) meets the pavement at (−18.9, −159.6). The model uses nine treads and a landing over that distance. Players can climb to the doors. The building is closed beyond them. The clock uses the simulator’s selected time.

The [Environment Agency LiDAR profile](../tools/lidar.py), aligned with the footprints at offsets (0.5, 1.0), puts the main ridge near +28 m and the western pinnacle near +37 m relative to the origin. The original upper volume treated the roof as a flat storey. The main range now has sloping slate faces, dormers and separate towers. Basement lightwells explain a sharp drop in the ground samples next to the building. The [road builder](../web/src/consortRoad.js) keeps the pavement level on the approach to the crossing.

The two gates use striped brick piers, painted iron leaves and pale stone capping. A low range with three brown garage doors fills the gap to Roderic Hill on the west side. The scan places its flat roof near +6 to +7 m, with a taller return at the gate.

## Albert Court

[The central bays](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999258,-0.1762997&heading=353&pitch=26&fov=90) have two entrances under arcades. [The view from the west](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999183,-0.1767562&heading=14&pitch=25&fov=90) shows the long run of railings along the pavement. The [listed building description](https://historicengland.org.uk/listing/the-list/list-entry/1227161) distinguishes the four-storey stone balconies on this side from the principal entrance on the west. The model follows the 80 m line between the two southern corners and the scanned roof level of roughly +36 m. The larger curved range behind it keeps its mapped massing.

Dimensions of window mouldings, the precise treads and balustrades, spire heights, canopy colours and the small rooftop ornaments are estimates. These notes cover the street elevations. The render uses local geometry and procedural materials. Street View links can open a different capture.

Run `node --test tests/royalMusic.test.mjs` to check the stair, roof heights, pavement clearance, night lighting and clock.

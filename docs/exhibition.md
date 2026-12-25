# Main Entrance and Imperial Business School

Stand opposite the steps on Exhibition Road. The white columns continue south past the entrance into an open frame. Behind the columns, a pale green screen turns around the corner above the revolving doors. Walk north along the pavement to see the lecture theatre drum and stair through the tall glass wall.

## Evidence and dimensions

| Feature | Reference | What the simulator uses |
| --- | --- | --- |
| Position and widths | OpenStreetMap footprints and door in [the local map](../web/data/world.json) | The door at (167.54, −81.59) defines the frame. The entrance faces about 6.8° north of east. The entrance spans 18.22 m along the road and the northern frontage about 38 m. |
| Public entrance | [Imperial’s venue description](https://www.imperial.ac.uk/events-and-hospitality/venues/main-entrance/) and [Shadowssettle’s August 2020 photograph](https://commons.wikimedia.org/wiki/File:Main_Entrance_Area_across_Exhibition_Road,_Imperial_College_London.jpg) | A stepped apron, paired revolving doors and blue boards at either side. The simulated landing stands 0.86 m above the pavement centre. Six 0.145 m rises meet a sloping street, so the number of visible steps changes along the frontage. |
| South return | [Shadowssettle’s April 2020 view from the south](https://commons.wikimedia.org/wiki/File:Main_Entrance_and_Sign,_Imperial_College_London,_Exhibition_Road_in_spring.jpg) | Horizontal louvres wrap around the upper box. A pale external stair has rounded landings below the open beams. The low stone wall farther south carries a two-line name. |
| North return | [Architectural photo sequence](https://manchesterhistory.net/architecture/2000/imperialcollege.html) | Roughly 24 m of curtain wall, horizontal ties that change direction at the glass, small safety dots, a metal-clad cylinder and open stair flights. The 6.55 m post spacing and the glazing divisions are estimates. |
| Roof | [Engineering account of the foil cushions and glazing](https://modbs.co.uk/news/archivestory.php/aid/365/Integrating_the_new_with_the_old.html) and Environment Agency 1 m last-return LiDAR | A shallow roof crown spans the atrium. The louvred wing is lower and has an upstand against the rear block. |

The survey used the local [LiDAR reader](../tools/lidar.py) aligned to the map footprints. In metres relative to the ground at Queen’s Tower, the scanned roof along a line 29 m north of the door reaches 25.9, 26.3, 26.5, 26.4 and 25.9 m at respective setbacks of 6, 10, 14, 20 and 24 m. Across the entrance itself, most readings are between 24.3 and 25 m. A peak near 31 m sits around 6 m north of the door and 24 m behind the frontage. The roof seams and the treatment of the peak as a service enclosure are inferred. The roof in the model meets the existing block at about 26.05 m. The original City & Guilds upper storey extended across this roof, so the rendering trims that overlap without changing the street-level map. The model suppresses ten tree detections inside the sign wall, open frame and stair area. These were inconsistent with the street photographs.

The reference images inform proportions, colour and geometry. No photographs or Street View textures ship with this model. The façade reflects a simplified row of terraces using the viewing direction and live sky. The drum and stairs sit in a shallow space in front of the retained Business School building. The visible lobby, screens and upper rooms are an approximation. You can walk up to the doors and pass between the columns. The entrance remains closed.

## Verification

Run `node --test tests/exhibition.test.mjs` from the project root with Node 22.15 or later. The tests use the vendored Three.js modules and the real height grid. They compare both walking approaches with downward ray casts against the treads and check the door, column and pavement collisions, the mesh budget, the roof profile and the night lighting.

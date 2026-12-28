# Chemistry and the Sir Alexander Fleming Building

Imperial’s [South Kensington campus map](https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/civil/public/sthkencampus.pdf#page=1) identifies three buildings on the south side of Imperial College Road. Walking west from Exhibition Road, the order is Chemistry RCS1 (34), Sir Alexander Fleming (33), then the Chemistry Building (32). The older RCS1 entrance is in the red and white gallery east of the projecting stone pavilion. The original nearest-edge estimate placed it in the narrow gap beside Fleming.

## Plan and heights

The model uses the existing OpenStreetMap outlines for [Chemistry](https://www.openstreetmap.org/way/110085218), [Fleming](https://www.openstreetmap.org/way/110085229) and [RCS1](https://www.openstreetmap.org/way/110085226). Cross-sections through the project’s Environment Agency LiDAR surface and terrain reveal changes in roof height and setback that the footprints miss.

In [chemistry.js](../web/src/chemistry.js) the common origin is (0, 58.5) in world X and Z. The road runs at a yaw of 0.117 radians. Local u increases east along the road and v increases south into the buildings. The following distances are approximate metres.

| Street elevation | Local u span | Front v | Main height |
| --- | ---: | ---: | ---: |
| Chemistry low laboratories | −56 to 2 | −4.3 | 12 |
| Chemistry upper laboratories | −61 to 2 | 0 | 26, with a set-back floor at 29.5 |
| Glazed stair and brick riser | 2 to 11 | −2.2 to −1.3 | 31 to 35 |
| Fleming glazed lobby | 11 to 37 | −1.4 under a canopy at −3.9 | 27.5 |
| Fleming east return | 37 to 53 | −8.4 | 29, with roof plant to 34.5 |
| RCS1 west wing | 55 to 69 | 4.9 | 19 |
| RCS1 stone pavilion | 69 to 81 | 2 | 21.8 |
| RCS1 entrance and gallery | 81 to 118 | 7.6 to 8.2 | 19 over the entrance, about 11 over the gallery |

`prepareChemistry` amends the footprint and matching collision polygon before the campus loads. It also relocates the three labels, entrance pins and race targets. The live geometry adds separate obstructions for the colonnade, seat, canopy, projecting walls and balustrades. Both flights and landings are walkable. The original rear courts and roof plant remain in the generated model.

## Entrance surveys

The [Chemistry access survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/chemistry-building) distinguishes the main link to Wolfson on the west from the sloping side entrance on the east. The main approach has eleven marked steps, handrails and tactile surfaces. The race finish is at the west link, offset from the central rail. On the opposite end of the building the entrance sits under the rounded glazed stair. The [RCS1 survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/rcs1) records six steps to the front entrance. The model uses a 150 mm rise on both flights. [Four indoor walks](science.md) continue into the buildings. The map pin at Fleming now takes you to the eastern lane at u = 25.2 m, clear of the centre mullion. The western lane is at 22.6 m.

## Street references

- [Chemistry laboratory frontage](https://commons.wikimedia.org/wiki/File:Chemistry_Building_looking_up_at_Front,_Imperial_College_Road.jpg) shows the weathered concrete, projecting fins, opaque panels, metal louvres and deep shafts above the low roof.
- [Fleming from the road](https://commons.wikimedia.org/wiki/File:Sir_Alexander_Fleming_Building_Front-On_%28SW_angle%29,_Imperial_College_Road.jpg) and the [glass entrance](https://commons.wikimedia.org/wiki/File:Sir_Alexander_Fleming_Building_Entrance,_Imperial_College_Road_on_a_spring_afternoon.jpg) show the double-height glass lobby under the offices, pierced by pale piers. The sliding doors are recessed between the central two piers.
- [RCS1 from the east](https://commons.wikimedia.org/wiki/File:RCS_1_Chemistry_Building,_Imperial_College_Road.jpg), [the roadside balustrade](https://commons.wikimedia.org/wiki/File:Royal_College_of_Science.jpg), and [the Chemistry Side doorway](https://commons.wikimedia.org/wiki/File:Royal_College_of_Science_Entrance_on_a_spring_afternoon.jpg) show the stone arch, stepped cornice, alternating brick and stone courses, arched fanlight, timber doors and paired globe lamps.
- Street View checks along the [Wolfson link](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4979045,-0.1778885&heading=140.8), [Chemistry](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.497951,-0.1773165&heading=130.8), [Fleming](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980932,-0.1765079&heading=192.8) and [RCS1](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.49808,-0.1758585&heading=220) informed the street-level sightlines and transitions between these elevations. Google may show a different capture date at the same location.

The photographs are visual references. All meshes, signs, weathering, glazing and lighting are generated locally. The precise door position beneath the rounded Chemistry stair, bay spacing, facade relief, tree and seat placement, parapets and step dimensions are estimates. Secondary elevations outside the four routes are approximate.

Run `node --test tests/chemistry.test.mjs tests/guide.test.mjs` for the street approaches, setbacks, step heights, night lighting, geometry and guide positions.

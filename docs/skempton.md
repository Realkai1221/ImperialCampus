# Skempton Building on Imperial College Road

Imperial identifies [Civil and Environmental Engineering](https://www.imperial.ac.uk/civil-engineering/about-us/contact/) as building 27 on the [South Kensington campus map](https://www.imperial.ac.uk/media/imperial-college/faculty-of-engineering/civil/public/sthkencampus.pdf). Its main entrance faces Imperial College Road near the eastern end of Sir Alexander Fleming. The [Wohl Reach Out Lab](https://www.imperial.ac.uk/be-inspired/schools-outreach/wohl-reach-out-lab/directions-and-contacts/) has a separate door facing Queen’s Tower.

## Position and survey

The old entrance marker at (74.26, 19.86) lay close to the middle of the south edge of [the mapped building](https://www.openstreetmap.org/way/110085224). Taking that point as the origin, U increases east along the façade and V increases towards the road. The U axis turns 0.1198 radians north of east. The table gives samples from the Environment Agency’s 1 m last-return grid in metres relative to the ground at Queen’s Tower. The [repository reader](../tools/lidar.py) aligned the grid to the original mapped outlines with offsets of (0.5, 1.0).

| Feature | U | V | Height |
| --- | --- | --- | --- |
| Projecting canopy | −27, −23, −20, −16 | −1 | 3.63, 3.86, 3.62, 3.63 |
| Pavement east of the canopy | −10, 0 | −1 | 0.07, −0.07 |
| Front parapet and inset roof | 0 | −4, −11 | 19.56, 24.08 |
| West return | −30 | −38 | 21.24 |
| Rear laboratory roofs | 8, 24 | −32, −33 | 9.82, 8.49 |

The model puts the canopy centre at (52.74, 23.10). The dash beacon at (55.20, 24.67) lines up with the eastern pair of glazed doors at (54.41, 18.12), clear of the middle pier and rail. The 81 m street wall sits about 3 m behind the original outline, with an extra 1.1 m recess under the canopy. The lower laboratory follows the mapped service road edge.

## From the Faculty ramp to Queen’s Lawn

[Imperial’s campus tour](https://www.imperial.ac.uk/Stories/take-a-closer-look/) describes the diagonal ramp beneath the Faculty Building. At its foot (51.9, −31.75), turn towards the [covered passage](https://www.openstreetmap.org/way/788238806) through Skempton. Pass between the bicycle racks and continue west, bearing slightly left past the three picnic tables to meet the edge of Dangoor Plaza at (12, −24.85).

The mapped walking line runs close to Z = −29. The April 2016 [Street View from the lawn side](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4985643,-0.1764679&heading=86.2) also looks through the building several metres south of that line. It shows a broad opening, dark piers, a square ceiling grid, bicycle parking, black rails and a glazed south wall. The model opens the full ground floor between Z = −31.30 and −21.35, with distinct collision polygons for the north abutment and south wing. The estimated clearance is about 3 m. The rails, sign and racks have their own collision bounds. The upper storeys remain continuous.

[Applied’s signage photographs](https://www.appliedinformation.group/projects/imperial-college-london) show the blue freestanding map at the ramp. [Imperial’s wayfinding guidelines, page 15](https://www.imperial.ac.uk/media/imperial-college/administration-and-support-services/estates-facilities/public/buildings/ICL-Wayfinding-Guidelines-v1.3-October-2022.pdf#page=15) identify the destinations to indicate from this landing. The model draws an original diagram from the local campus footprints. The [Sherfield colonnade](https://commons.wikimedia.org/wiki/File:Along_the_Sherfield_Building,_Queen%27s_Lawn.jpg) and [Imperial’s photographs of the renewed plaza](https://www.imperial.ac.uk/news/232014/imperial-unveils-revitalised-green-space-heart/) informed the street furniture and planted border. Pane divisions, lamp and cycle positions, individual displays and sign sizes are estimates.

## Photographic references and estimates

- The [entrance looking west](https://commons.wikimedia.org/wiki/File:Skempton_Building_Entrance,_Imperial_College_Road_looking_west.jpg) and [Imperial’s teaching space photograph](https://www.imperial.ac.uk/engineering/study/current/teaching-spaces/skem-165/) show the blue fascia, lettering, door recess, low steps and pavement furniture.
- The [long view towards Queen’s Lawn](https://commons.wikimedia.org/wiki/File:Skempton_Building,_Imperial_College_Road_angled_towards_Queen%27s_Lawn_in_April.jpg) and [Imperial’s road view](https://www.imperial.ac.uk/systems-engineering-innovation/get-involved/) informed the massing, glazed bands, tall end wall, street trees and parking.
- Google Street View along Imperial College Road in 2016 helped locate the canopy relative to the whole elevation and distinguish the pale piers, square lamps, dark bands and deep recesses in the upper grid.

The 4.5 m bays, three 155 mm rises, individual window divisions, west door position, rear elevations, roof lights and street furniture spacing are estimates. All geometry and lettering are generated locally. The model contains no photograph textures or interior rooms.

Run `node --test tests/skempton.test.mjs tests/dalby.test.mjs` to check the door approaches, steps, roof profile, cross-passage sightlines, geometry and lighting. A player test walks between the bottom section of the boardwalk and the plaza in both directions, checking overhead clearance throughout.

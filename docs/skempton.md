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

The model puts the canopy centre at (52.74, 23.10). The dash beacon at (55.20, 24.67) lines up with the eastern pair of glazed doors at (54.41, 18.12), clear of the middle pier and rail. The 81 m street wall sits about 3 m behind the original outline, with an extra 1.1 m recess under the canopy. The lower laboratory follows the mapped service road edge. The north end of the return spans the 4.6 m covered way towards Dalby Court. Its opening follows the passage’s world coordinates so both sides remain clear despite the angle of the façades.

## Photographic references and estimates

- The [entrance looking west](https://commons.wikimedia.org/wiki/File:Skempton_Building_Entrance,_Imperial_College_Road_looking_west.jpg) and [Imperial’s teaching space photograph](https://www.imperial.ac.uk/engineering/study/current/teaching-spaces/skem-165/) show the blue fascia, lettering, door recess, low steps and pavement furniture.
- The [long view towards Queen’s Lawn](https://commons.wikimedia.org/wiki/File:Skempton_Building,_Imperial_College_Road_angled_towards_Queen%27s_Lawn_in_April.jpg) and [Imperial’s road view](https://www.imperial.ac.uk/systems-engineering-innovation/get-involved/) informed the massing, glazed bands, tall end wall, street trees and parking.
- Google Street View along Imperial College Road in 2016 helped locate the canopy relative to the whole elevation and distinguish the pale piers, square lamps, dark bands and deep recesses in the upper grid.

The 4.5 m bays, three 155 mm rises, individual window divisions, west door position, rear elevations, roof lights and street furniture spacing are estimates. All geometry and lettering are generated locally. The model contains no photograph textures or interior rooms.

Run `node --test tests/skempton.test.mjs` to check the approach to each door, tread heights, roof profile, cross-passage sightlines, finite geometry and lighting.

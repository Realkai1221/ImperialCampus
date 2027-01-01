# South Kensington reconstruction notes

[The Abdus Salam Library and Sherfield](library-sherfield.md) includes 19 walks, public plans, room photographs and a floor-by-floor guide to the study areas, theatres and connecting galleries.

[Blackett Levels 1–3 and Huxley Computing](interiors.md) covers the entrance stairs, teaching spaces, lab layouts, room search, comparison photos and the estimated parts of each floor plan.

[Follow the link between Bessemer and Mines](mines-link.md). Walk beneath the central clock or take the four flights above it for the first-floor corridor.

[Walk into the Business School](forum.md). Follow the ramp beside the curtain wall and turn right at the desk. Compare the atrium, bridge and route down to LG100.

[Go inside four Imperial College Road entrances](science.md). Visit RCS1, Fleming, Chemistry Café and the shared steps with Sir Ernst Chain.

[Follow Armstrong and Frankland roads](armstrong.md). Find the Flowers entrance on the west side and the two glass-block stair towers along the museum boundary.

[Cross the north campus](north.md). Follow Sherfield through Chemical Engineering to Roderic Hill, enter Blackett and cross the indoor link into Huxley, or walk at street level below the bridge to Wells Way.

[Explore Huxley on two levels](huxleyLink.md). Compare the entrance, reception, main lifts and stairs at the same positions, then follow the floor plans to rooms 212, 213, 308, 311, 340, 341 and 386.

[Walk through Sherfield and the two common rooms](sherfield.md). Compare the entrance ramp, Penney vestibule, ACEX stairs, shopfronts and the open bridge to Huxley with the photographic surveys and Union plans.

[Cross Dalby Court to Faculty and Sherfield](faculty.md). Compare the two levels by Grantham, the Bessemer platform lift, the glazing and the Walkway entrance with matched before and after views.

[Walk from Essentials to Eastside Bar](princes-east.md). Follow the three separate flights over the lightwells. Go through the outer door at Gabor Hall for the reception desk. At Linstead, turn left under the canopy and cross the mat between the two glass doors to reach the bar.

[Walk around Prince’s Gardens](princes.md). Start at Weeks Hall, cross the square, climb the steps at Gabor Hall and return through the south gate to the three fronts along Watt’s Way.

[Walk from Sherfield through the Abdus Salam Library to Imperial College Road](library.md). Compare the entrance from both sides, follow the garden path past the study windows and look back from across the road.

[Walk through Beit Hall and enter Sherfield](beit-sherfield.md). Compare Beit’s entrance arch, west residence, quad and Union terrace, then follow the turn into Sherfield beside the library café. The two raised entrances are on the existing Walkway route.

[Follow Queen’s Gate from Blackett to Imperial College Road](queens-gate.md). The 15 comparisons cover the cycle court, the Huxley entrance, the stucco terraces opposite, the recessed garden at Alexandra Court and the two-stage crossing.

[Prince Consort Road from Exhibition Road to Queen’s Gate](prince-consort.md) pairs the 16 sections of the walk with Street View. The [Sir Ernst Chain building notes](wolfson.md) cover the shared Chemistry entrance and stepped roof opposite the library.

[Two walks to Queen’s Gate](west-walks.md) compares the upper route from Dalby Court and the street route from Exhibition Road with their reference views. See [Sherfield](sherfield.md), [Huxley](huxleyLink.md), [Imperial College Road](road.md) and [169 Queen’s Gate](mansion.md) for the modelling details.

[Walk from Exhibition Road through reception and Dalby Court to Queen’s Lawn](walk.md). The comparison includes an indoor panorama, the City & Guilds bridge, the covered passage and both sides of the lawn terrace.

The [campus walk and 27 camera positions](survey.md) cover the new [Chemistry and Fleming](chemistry.md), [Skempton](skempton.md), [Dalby Court](dalby.md) and [City & Guilds](mechanical.md) models.

[Compare five street-level renders with their Google Maps viewpoints](photography.md). The comparison notes describe which details changed and where the model relies on estimates.

## Reference projects

The starting point was [ImperialCampus](https://github.com/Realkai1221/ImperialCampus). The [MCS simulator](https://github.com/Realkai1221/MCS-Simulator) supplied a useful way of reviewing a campus. Give a place a stable link, check it at eye level and from above, then walk the route using the actual collision model. A good aerial outline can conceal a misplaced arch or a blocked path.

[Yuzhou Cheng’s reconstruction](https://yuzhoucheng.com/imperial-reconstruct/) was a visual and navigation reference. Its About page credits [CUHK Roam](https://github.com/sxontheway/cuhk-roam). The reference site was reviewed in the browser. The Imperial models here use the existing simulator data and original geometry.

[Matthew Yu’s thread on X](https://x.com/matthewyuart/status/2127459644188819528) points to playable campus projects. The post links to demos. These public repositories were located separately.

| Project | What to look at |
| --- | --- |
| [Stanford Simulator](https://github.com/matthewyuart/stanford-simulator) | Combining street and terrain data in a browser scene, and moving between walking and cycling |
| [Berkeley Simulator](https://github.com/pseelam02/berkeley-simulator) | Another approach to exploring a university campus at street level |
| [Vanderbilt Simulator](https://github.com/LeoDavynci/VanderbiltSimulator) | Campus navigation and recognisable landmarks |

No material from these games was imported. The photographs and panoramas below were used as visual references. The site serves original meshes, materials, procedural illustrations and signs.

## Survey by location

| Area | Features checked |
| --- | --- |
| [Queen’s Tower](https://commons.wikimedia.org/wiki/Category:Queen%27s_Tower,_Imperial_College_London) and [north entrance detail](https://commons.wikimedia.org/wiki/File:Imperial_Lion_-_geograph.org.uk_-_8347988.jpg) | The low red brick panels, inset double doors, two shrubs, steps and outward-looking stone lions. The upper windows and stone carving are simplified. The [gallery](https://imperial-simulator.pages.dev/#tower-gallery) uses the same walkable floor as the lift. |
| [Prince’s Gardens](princes.md) | Weeks Hall, Ethos, Eastside steps and ramps, Southside lightwells, the west terrace and five paths |
| [Inside Eastside](princes-east.md) | Reception, the restaurant entrance, bar, garden tables and lounge |
| [Abdus Salam Library](library.md) | North and south doors, welcome desk, curved glass screen, garden and the south wing |
| [Queen’s Lawn and Dangoor Plaza](lawn.md) | Library entrance, stepped north wing and Sherfield curtain wall |
| [Exhibition Road](exhibition.md) | Main Entrance, Business School, atrium, canopy, lecture theatre and steps |
| [Royal School of Mines](mines.md) | Prince Consort Road frontage, arched recess, inscriptions and paired memorials |
| [Beit Quadrangle](beit.md) | Gate position, vaulted passage, court, cycle shelters and Union clock |
| [Blackett Laboratory](blackett.md) | Missing cross-wing, tiled panels and entrance relief |
| [Dyson School](dyson.md) | Brick and stone elevations, timber doors, railings and school entrance |
| [Royal Albert Hall](albert.md) | Door 12, walkable South Steps, drum, frieze, porches and dome |

## How to extend the model

1. Locate the actual entrance, then compare the path, collision polygon, render footprint and roof returns. Coordinates are metres east and south, with ground height measured relative to Queen’s Tower. Use [the LiDAR reader](../tools/lidar.py) to check setbacks in sections perpendicular to the façade. A peak at the parapet may be a coping or rooftop enclosure.
2. Check both a frontal and an oblique photograph. Count bays, identify changes in depth, then record which dimensions came from data and which were estimated. Keep the source links in the building note.
3. Correct overlaps in [prepareCampus](../web/src/landmarks.js) before the world constructs geometry and plantings. Keep these small changes in memory so that rebuilding the raw map does not discard the work. Check them again after a map update because they depend on the surveyed corners.
4. Build the entrance in a local frame. Share the same transform between treads and walkable platforms. Keep colliders where the walls are and verify open arches with horizontal rays. Merge small opaque pieces, separate emissive glass and reduce fine geometry on Low.
5. Add a stop in [guide.js](../web/src/guide.js) and test both its street link and its aerial link. Check that the player stays at the chosen point after a physics update. Walk, cycle, change time, inspect shadows and test a phone-width layout. An aerial preview leaves the player in place until **Walk here** is selected.
6. Run `node --test tests/*.test.mjs` with Node 22.15 or later. Run `python3 tools/stamp_versions.py` before committing site changes and compare the deployed import map with the local one.

Most of the campus is modelled from the outside. Visitors can walk through the Main Entrance and the public passage to Dalby Court. The glazing, interiors visible through windows, sculpture, lettering and roof details are interpretations. Routes and building access in the game do not indicate real access arrangements.

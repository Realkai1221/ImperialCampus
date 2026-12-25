# Dalby Court and the crossing under the Faculty Building

[Imperial’s walking tour, page 2](https://www.imperial.ac.uk/media/imperial-college/administration-and-support-services/campus-services/public/23-03-self-guided-walking-tour_flat_Digital.pdf#page=2) identifies the blue Faculty Building, pink Bessemer entrance and Sherfield Walkway. It describes descending under the Faculty Building towards Queen’s Tower. [Foster + Partners](https://www.fosterandpartners.com/projects/imperial-college-faculty-building) describes the four-storey building and five-metre level change. The route descends diagonally through the footprint. The simulator previously represented the building as a solid block.

## Ground control

The coordinates below are metres east and south of the Queen’s Tower origin. OpenStreetMap ways are linked to their source records. The working geometry uses the repository snapshot. The raised court is at +4.07 m relative to the tower datum. The Environment Agency’s 1 m last-return LiDAR places the main Faculty roof near +18.7 m, the main Bessemer frontage near +21.5 m and the Electrical and Electronic Engineering tower near +46.5 m. The [local survey reader](../tools/lidar.py) used alignment offsets of 0.5 and 1 m.

| Feature | Mapped control | In the simulation |
| --- | --- | --- |
| [Diagonal wooden ramp](https://www.openstreetmap.org/way/165484894) | (103.36, −74.13) to (47.88, −28.44) | Boards descend to (51.90, −31.75). The last few metres are level at the approach to Skempton. |
| [Covered passage](https://www.openstreetmap.org/way/788238806) | (47.88, −28.44) through (38.87, −28.93) to (34.73, −28.34) | A 4.6 m wide opening along Z = −29 through the [Skempton](skempton.md) return wing. |
| [Stairs beside Electrical Engineering](https://www.openstreetmap.org/way/165484895) | (49.34, −57.74) to (51.51, −40.83) | Two flights of 16 steps with a landing at the Sherfield Walkway end. |
| [Bessemer staircase](https://www.openstreetmap.org/way/713315216) | (90.77, −96.38) to (89.84, −105.68) | Fourteen risers to a landing in front of the doors. The pink canopy projects over the stairs. |
| [Upper crossing](https://www.openstreetmap.org/way/698340191) | (103.36, −74.13) via (105.28, −75.79) to (115.30, −85.12) | The south parapet opens onto the boardwalk at the east bridge. |
| [Benches](https://www.openstreetmap.org/node/7370249763) | (58, −74.42) to (78.15, −76.76) | Four timber benches with concrete ends follow the slope of the mapped row. |

The previous Faculty pin coincided with a [car park access](https://www.openstreetmap.org/node/7370280994). The visitor pin and race destination now face into the court. The separate ramp beside the red-brick building remains available from the east bridge. Its exact alignment and grade are uncertain.

## Appearance and limits

- The [Faculty Building photograph](https://commons.wikimedia.org/wiki/File:Imperial_College_Faculty_Building_2005.jpg) and [architect’s project photographs](https://www.fosterandpartners.com/projects/imperial-college-faculty-building) informed the arrangement of cobalt enamel and clear glass, the dark section at the western end and orange structural columns. The three enamel tones approximate Per Arnoldi’s palette. Single-sided sheets sit in front of a continuous backing to avoid sparkling edges between panes.
- [Imperial’s Bessemer photograph](https://www.imperial.ac.uk/bio-inspired-technology/about/) and [the exterior staircase](https://www.glassdoor.com/Photos/Imperial-College-London-Office-Photos-IMG8839166.htm) informed the metal canopy, glazed sides and planted borders.
- [The view from the walkway](https://commons.wikimedia.org/wiki/File:Dalby_Court_from_Sherfield_Walkway_in_Late_Autumn.jpg), [the court](https://commons.wikimedia.org/wiki/File:Dalby_Court_on_the_South_Kensington_Campus.jpg), [the west wall](https://commons.wikimedia.org/wiki/File:EEE_Building,_Dalby_Court.jpg) and Google Street View in April 2016 helped place the coloured fascias, white colonnade, entrance signs, planters, café seating and banners. The different dates can show different furnishings.

The Faculty entrance bay, undercroft cores, glazing divisions, individual colours, widths of the approaches, stair rises and planting are estimates. The window shader approximates the reflected buildings and sky. The model uses locally generated geometry and lettering. It embeds no Street View images or photographic textures.

Run `node --test tests/dalby.test.mjs tests/guide.test.mjs` to check both directions of both ramps and the west stairs, the Bessemer landing, headroom, passage sightlines, race destinations, the Faculty glazing, illuminated signs and guide cameras.

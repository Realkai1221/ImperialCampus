# Dalby Court and the crossing under the Faculty Building

[Imperial’s walking tour, page 2](https://www.imperial.ac.uk/media/imperial-college/administration-and-support-services/campus-services/public/23-03-self-guided-walking-tour_flat_Digital.pdf#page=2) identifies the blue Faculty Building, pink Bessemer entrance and Sherfield Walkway. It describes descending under the Faculty Building towards Queen’s Tower. [Foster + Partners](https://www.fosterandpartners.com/projects/imperial-college-faculty-building) describes the four-storey building and five-metre level change. The route descends diagonally through the footprint. The simulator previously represented the building as a solid block.

## Ground control

The coordinates below are metres east and south of the Queen’s Tower origin. OpenStreetMap ways are linked to their source records. The working geometry uses the repository snapshot. The raised court is at +4.07 m relative to the tower datum. The Environment Agency’s 1 m last-return LiDAR places the main Faculty roof near +18.7 m, the main Bessemer frontage near +21.5 m and the Electrical and Electronic Engineering tower near +46.5 m. The [local survey reader](../tools/lidar.py) used alignment offsets of 0.5 and 1 m.

| Feature | Mapped control | In the simulation |
| --- | --- | --- |
| [Diagonal wooden ramp](https://www.openstreetmap.org/way/165484894) | (103.36, −74.13) to (47.88, −28.44) | Boards descend to (51.90, −31.75). The last few metres are level at the approach to Skempton. |
| [Covered passage](https://www.openstreetmap.org/way/788238806) | (47.88, −28.44) through (38.87, −28.93) to (34.73, −28.34) | The walking line follows Z = −29 through [Skempton](skempton.md) with a wider covered area for bicycles on its south side. |
| [Stairs beside Electrical Engineering](https://www.openstreetmap.org/way/165484895) | (49.34, −57.74) to (51.51, −40.83) | Two flights of 16 steps with a landing at the Sherfield Walkway end. |
| [Bessemer staircase](https://www.openstreetmap.org/way/713315216) | (90.77, −96.38) to (89.84, −105.68) | Fourteen risers to a landing in front of the doors. The pink canopy projects over the stairs. |
| [Upper crossing](https://www.openstreetmap.org/way/698340191) | (103.36, −74.13) via (105.28, −75.79) to (115.30, −85.12) | The exit landing joins a level bridge over Unwin Road. One branch runs west into the square. The other turns southwest down the ramp. |
| [Benches](https://www.openstreetmap.org/node/7370249763) | (58, −74.42) to (78.15, −76.76) | Four timber benches with concrete ends follow the slope of the mapped row. |

[Compare the updated court, Faculty glass, Bessemer steps and the Walkway entrance](faculty.md). The new entrance landing at Grantham bridges the lower flight of the west stair.

The previous Faculty pin coincided with a [car park access](https://www.openstreetmap.org/node/7370280994). The visitor pin and race destination now face into the court.

## East exit and bridge

The sliding doors meet the deck at (125.89, −84.19). [Imperial’s project notice](https://www.imperial.ac.uk/admin-services/property/current-projects/welcome-back-replacing-the-south-kensington-main-entrance/) dates this replacement to early 2025. The older [AccessAble survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/main-entrance-building) describes a flight of ten steps and an adjacent sloping route. The model handles that change of level inside the foyer. A charcoal mat covers approximately 7 × 11 m outside the door.

| LiDAR sample | Surface height near the Queen’s Tower datum |
| --- | --- |
| X 100–122, Z −88 | +4.0 to +4.1 m across the bridge and east landing |
| X 109, Z −78 | −1.0 m on Unwin Road |
| X 109, Z −75 | −1.0 m on Unwin Road |
| X 117, Z −93 | +6.7 m above the café seating area |
| X 115–122, Z −81 | Roughly +17 m on the return building |

These ground returns and the [mapped covered road](https://www.openstreetmap.org/way/98631144) ruled out the simulator’s separate north–south ramp against the brick wall. The reconstructed bridge now spans a continuous lower service road. The diagonal [footway](https://www.openstreetmap.org/way/698340191) bends from the doorway through (115.30, −85.12) and (105.28, −75.79). The direct [route west into the square](https://www.openstreetmap.org/way/713315217) stays level.

The exact edge of the diagonal ramp is less certain. On the exposed run above the service road, laser returns along the mapped line often reach road level. A parallel line about 2 m to the northwest follows the descending deck. The walking model keeps the mapped centreline so that it joins the mapped paths at both ends. Treat the modelled 4.48 m width as an estimate.

The [view east over the bridge](https://www.geograph.org.uk/photo/7454324), [Imperial’s empty campus photographs](https://www.imperial.ac.uk/electrical-engineering/news-and-events/eeecommunity/lockdown-archive-2020/) and [Applied’s wayfinding project](https://www.appliedinformation.group/projects/imperial-college-london) informed the timber, the planting and the name plaque and map by the corner. The [aerial view of the ramp](https://www.imperial.ac.uk/Stories/take-a-closer-look/) helped establish the solid parapets at the foot. Street View from April 2016 showed the exterior mat, dark mullions and white piers, the open railing above Unwin Road and the timber bins. The number and spacing of individual furnishings, canopy shape, soffit lights, sign graphics and service core walls are approximations.

## Appearance and limits

- The [Faculty Building photograph](https://commons.wikimedia.org/wiki/File:Imperial_College_Faculty_Building_2005.jpg) and [architect’s project photographs](https://www.fosterandpartners.com/projects/imperial-college-faculty-building) informed the arrangement of cobalt enamel and clear glass, the dark section at the western end and orange structural columns. The three enamel tones approximate Per Arnoldi’s palette. Single-sided sheets sit in front of a continuous backing to avoid sparkling edges between panes.
- [Imperial’s Bessemer photograph](https://www.imperial.ac.uk/bio-inspired-technology/about/) and [the exterior staircase](https://www.glassdoor.com/Photos/Imperial-College-London-Office-Photos-IMG8839166.htm) informed the metal canopy, glazed sides and planted borders.
- [The view from the walkway](https://commons.wikimedia.org/wiki/File:Dalby_Court_from_Sherfield_Walkway_in_Late_Autumn.jpg), [the court](https://commons.wikimedia.org/wiki/File:Dalby_Court_on_the_South_Kensington_Campus.jpg), [the west wall](https://commons.wikimedia.org/wiki/File:EEE_Building,_Dalby_Court.jpg) and Google Street View in April 2016 helped place the coloured fascias, white colonnade, entrance signs, planters, café seating and banners. The different dates can show different furnishings.

The Faculty entrance bay, undercroft cores, glazing divisions, individual colours, widths of the approaches, stair rises and planting are estimates. High settings reflect the simulated court in the nearest visible glass. Other façades use projected surroundings. The model uses locally generated geometry and lettering. It embeds no Street View images or photographic textures.

Run `node --test tests/dalby.test.mjs tests/guide.test.mjs` to check the exit threshold, both bridge routes, the timber ramp and the west stairs in both directions. The tests also check the Bessemer landing, headroom, road clearance, ray intersections on the decking, race destinations, the Faculty glazing, illuminated signs and guide cameras.

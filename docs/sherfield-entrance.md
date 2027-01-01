# Sherfield from Queen’s Lawn

Choose **Walk into Sherfield** to follow the terrace from Dangoor Plaza. The diagonal path across Queen’s Lawn also arrives at this corner. Head west under the bronze sign with the library café on your left. Turn right at the red post box and walk north through the open doors.

This is the level 1 entrance. The [two doors on Sherfield Walkway](sherfield.md) are one storey above it. The [library’s projecting entrance](lawn.md) is farther south.

## What changed

The former entrance was a flat row of doors looking east. In the [April 2016 Street View towards the canopy](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498475,-0.1775672&heading=276&pitch=6&fov=75), the **sign** looks east, a window fills the back of the recess and the **doors** face south. The camera’s reported position puts it farther east than the visible distance to the sign suggests. The reconstruction follows the building lines and the mapped path junction. Google may show newer imagery at this link.

| View in the simulator | Model coordinates in metres east and south of Queen’s Tower | Features to compare |
| --- | --- | --- |
| Sherfield entrance | −61.00, −17.95 | Bronze fascia, white lettering, café window sill, blue banner and paired ceiling lights |
| Sherfield south doors | −72.72, −16.59 | Four rear panes, louvred base, recycling bins, pillar box and white reveal around the folding doors |
| Sherfield foyer | −73.88, −26.00 | Looking back through the metal frames towards the café glazing |

The [second view along the café](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4984296,-0.1776087&heading=276&pitch=6&fov=75) and [a photograph from the lawn](https://commons.wikimedia.org/wiki/File:Looking_toward_the_Sherfield_Building.jpg) show how the dark low link meets the taller library wing. The model retains the newer library name and the terraced lawn. Loose furniture, the café board, banner and bins represent the period of the panorama and can change.

## Evidence and limits

- [AccessAble’s Sherfield guide](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/sherfield-building) identifies the two approaches from the lawn, level access to the first numbered storey and automatic double doors. The outer leaves are modelled in an open position.
- [Imperial’s self-guided tour, stops 11 and 12](https://www.imperial.ac.uk/media/imperial-college/administration-and-support-services/campus-services/public/23-03-self-guided-walking-tour_flat_Digital.pdf#page=2) places the Queen’s Tower Rooms on the right after entering. [Imperial Venues](https://www.imperialvenues.co.uk/events/central-london/sherfield/foyer-and-concourse/) describes the connection to the Great Hall, lifts and stairs.
- The porch is approximately 6.4 m square with a 3 m soffit. Door widths, cladding joints, lighting and the first few metres of the foyer are visual estimates. The signs, floor finish and reflections are generated locally. Beyond the inner doors you can take the stairs to the Walkway or explore the [Tower Rooms, west lifts and upper floors](library-sherfield.md).

## Verification

[Entrance geometry](../web/src/sherfieldEntrance.js) uses the five existing [lawn meshes](../web/src/lawn.js). The inset affects the ground shell and the lower parts of three overlapping collision volumes. The library bay, the slab above the foyer and the level 2 walkway retain their separate boundaries.

Run `node --test tests/lawn.test.mjs tests/sherfield.test.mjs` to check both approaches in both directions, shoulder and eye clearance, the turn into the foyer, shelter, the overhead slab, lettering and the upstairs paths. The tests use the generated building shells and the campus terrain.

# Imperial College Road

Start on [Exhibition Road](exhibition.md) between the [Dyson School](dyson.md) and the [City & Guilds laboratories](mechanical.md). Walk west past the coach stop and the gatehouse. Unwin Road branches north just before [Skempton](skempton.md). At Queen’s Tower, the side path on the right leads onto [Queen’s Lawn](lawn.md). Continue past [Chemistry](chemistry.md) between the Library and [Wolfson](wolfson.md) to reach Falmouth Gate and the public approach to Queen’s Gate.

## What informed the reconstruction

| Part of the walk | Evidence and interpretation |
| --- | --- |
| Eastern entrance | [Imperial’s directions](https://www.imperial.ac.uk/be-inspired/schools-outreach/wohl-reach-out-lab/directions-and-contacts/) place the gatehouse before Skempton. [The view from the Dyson side](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980551,-0.1749006&heading=291.16) informed the coach markings, short yellow lines, welcome panel, speed sign and litter bin. |
| Vehicle control | [The April 2016 reverse view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4981388,-0.1751995&heading=82.9) shows the narrow rear glazing, intercom, raised island and paired light. [Yan Gong’s photograph](https://www.linkedin.com/posts/yan-gong-716305131_im-happy-to-share-that-im-starting-a-new-activity-7056572770482053120-mYW_) records the white sign and blue and red notices. The barrier stands open in the simulator. The parking notice reflects the photograph and gives no live parking information. |
| Skempton and the lawn | [Imperial’s photograph](https://www.imperial.ac.uk/systems-engineering-innovation/get-involved/) shows the lamp standards, parking markings, meter sign and trees. [The westward view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4980032,-0.1767982&heading=263.6) informed the change to reddish paving, parking on both sides and the edge of the lawn. |
| Library and Wolfson | [The approach to Falmouth Gate](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=263.4) shows the paving continuing west with numbered bays on the south side. [The gate facing Queen’s Gate](https://commons.wikimedia.org/wiki/File:Falmouth_Gate_towards_Queen%27s_Gate,_Imperial_College_Road.jpg) and the [view from the west](https://srg.doc.ic.ac.uk/klee22/location.html) helped distinguish the public asphalt approach from the private court. |

The reference dates span several years. The model keeps the plaza layout from 2021. Later views helped place street furniture. Google Maps can select another panorama when following these links. All textures, signs and objects are generated locally.

## Placement and checks

[The road builder](../web/src/imperialRoad.js) uses metres from the point (0, 42.75) with U directed east along the street, 0.117 radians north of east. V points towards Dyson. The [campus data](../web/data/world.json) place Unwin Road at U 120.7, Observatory Road at 84.4, Wells Way at −115.5 and Armstrong Road at −119. Crossing locations also follow the mapped nodes near U 10.9, −47.2 and −67.9.

At V −5, the Environment Agency’s 1 m last-return data give heights of 3.00, 2.79, 2.91, 2.77 and 3.03 m above the terrain at U 130 through 134. The [LiDAR reader](../tools/lidar.py) used offsets of (0.5, 1.0) against the map. The [modelled gatehouse](../web/src/roadDetail.js) sits near the centre of that strip at U 131.95, V −5.08, with a canopy about 3 m high. The sign dimensions, spacing of bollards, plate locations, drain spacing, individual bay numbers and finishes are visual estimates. The tactile surfaces and dropped kerbs are illustrative.

Run `node --test tests/imperialRoad.test.mjs tests/guide.test.mjs tests/skempton.test.mjs tests/dyson.test.mjs`. These check the road alignment against the terrain, the approach to Skempton and Chemistry, the two sides of the gatehouse, sign and lamp materials, street surfaces and geometry on Low and High.

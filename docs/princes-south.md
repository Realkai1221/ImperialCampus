# Southside halls from Prince’s Gardens

The garden fronts of Falmouth and Keogh, Tizard and Selkirk form a single elevation about 101 m long. Face south from the lawn. Tizard is in the middle, Falmouth and Keogh are to your right, and Selkirk is to your left towards Eastside. [Imperial’s description of Tizard](https://www.imperial.ac.uk/student-support-zone/support/in-your-halls/tizard/) places it between the other two residences and dates the rebuilt halls to September 2007.

## Compare with the street

| Google Street View | Features to compare |
| --- | --- |
| [From the west end of the garden](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4986904,-0.1730092&heading=155&pitch=11&fov=90) | The long windows reflect the trees. Horizontal vents cross the glazing below the upper lights. Blinds are lowered to different heights. |
| [Beside Tizard’s entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987273,-0.1725669&heading=177&pitch=11&fov=83) | The doors sit in shadow behind a dark canopy. Look for the round downlights and stacked lettering on the right jamb. |
| [The upper floors](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987273,-0.1725669&heading=202&pitch=61&fov=86) | Tall lower screens span two levels. Black projecting balcony guards, red reveals and single-storey stone baffles give the upper windows depth. |
| [Looking west along the rail](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987525,-0.1722776&heading=261.5&pitch=10&fov=90) | Short entry bridges interrupt the long lightwell. Silver handrails follow the pavement slope above horizontal bars. |

The [view over the grass](https://www.geograph.org.uk/photo/7612641) shows the scale of the windows behind the mature trees. [Southside from the east](https://commons.wikimedia.org/wiki/File:Southside_Halls,_Prince%27s_Gardens,_Imperial_College_London.jpg) shows how the projecting vertical panels overlap as the view becomes more oblique.

## Geometry and limits

The outlines of [Falmouth](https://www.openstreetmap.org/way/265423719), [Tizard](https://www.openstreetmap.org/way/265423718) and [Selkirk](https://www.openstreetmap.org/way/265423717) fix the garden elevation between (254.4, −30.3) and (354.1, −44.1), measured east and south from Queen’s Tower. Samples from the Environment Agency’s 1 m last-return grid put the roof at about 21.5 m relative to the tower’s ground datum. Three slightly taller enclosures stand about 7, 40 and 73 m from the west end. [The model](../web/src/princesSouth.js) uses a shared flat parapet above the six residential rows. The rear outlines remain in place.

The windows reflect two layers of plane trees. Their stems, crown heights and widths follow the tree data used in the garden. As you walk east, the near trees slide across the reflections of the far row. The simulated blinds are drawn in a separate plane behind the glass.

The 24-bay spacing, depths of the screens, lettering, bridge positions and lower window fittings are visual estimates. The ground-floor medical and dental doors follow the approximate locations of the two mapped facilities. [The Health Centre](https://imperialcollegehealthcentre.co.uk/contact/) describes a ramp at its entrance. The game uses a short near-level landing at each entrance. All five bridges can be approached on foot, with the playable area ending at closed doors. No interior or real-world access route is implied.

Running `node --test tests/princesSouth.test.mjs` checks the roof, sightlines through six rows of reveals, the five thresholds in both directions and reduced detail on the low setting.

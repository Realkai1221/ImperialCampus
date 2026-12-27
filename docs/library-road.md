# Abdus Salam Library from Imperial College Road

Walk south from Sherfield along the [library’s east wing](library-wings.md). At the zebra, turn right towards Wells Way. A narrow footway runs between the glass and the planted strip. The double doors on the corner are closed in the simulator. The public [library entrance](library-entrance.md) is back on the Queen’s Lawn side.

## Comparison points

- [The south-east corner in Street View](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4979011,-0.1779394&heading=17.9&pitch=-4&fov=75) shows the glazed door pair, dark brown panels, timber reveals, a globe lamp with a parking plate and the end of the yellow lines.
- [Looking up from the road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=19&pitch=38&fov=90) shows two rows of pale aggregate panels with dark recessed slits, and two floors of curtain wall above them. The earlier model had three rows of concrete and only one floor of glass on this side. The new sill, central horizontal rail and parapet continue around the corner from Queen’s Lawn.
- [At pavement height](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=17.9&pitch=-4&fov=90) the long ribbon of ground-floor glazing has fine vertical joints, pale columns and bright strips of light. [Looking west](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=299.92&pitch=12.58&fov=90) shows the planting and kerb. These are different headings at one location. Google may show newer imagery than the April 2016 views used for this reconstruction.

## Geometry and estimates

The mapped road frontage runs from (−112.0, 46.9) to (−64.4, 41.0), in metres east and south of Queen’s Tower. It is 47.96 m long. The [library survey](lawn.md) gives a roof datum of 19.75 m. The ground rises about 0.4 m towards Wells Way. The [model](../web/src/westRoad.js) follows that slope at the plinth and paving while keeping the upper floors level. The return projects approximately 0.36 m. The 28 panel bays, 20 upper window bays, entrance dimensions, three birch clusters, planting species and lamp position are visual estimates.

The ground glass reflects a simplified projection of the [Sir Ernst Chain Building](wolfson.md). Its stepped silhouette, six-storey main wall and 32 bays come from the opposite elevation in the model. The [reverse reflection](../web/src/wolfson.js) uses the library’s revised concrete and glass bands. Internal desks and lights are illustrative. Low quality uses a simpler glass material.

Run `node --test tests/libraryRoad.test.mjs tests/wolfson.test.mjs tests/imperialRoad.test.mjs tests/guide.test.mjs` to check the elevations, floor heights, closed side doors, paving and walk in both directions.

# Campus façades

At [Huxley](https://imperial-simulator.pages.dev/#huxley), look up at the pale grid over the entrance, then move along Queen’s Gate. The sides of the window recesses come into view and the image of the opposite side of the street moves across the glass. Try the same walk after dark to see the rooms behind the blinds.

Huxley has a single pale horizontal rail halfway up each opening and charcoal metal panels between floors. The long elevation over the recessed entrance fits 45 whole bays on 1.55 m centres. The first complete row has its sill, rail and head at 6.226 m, 7.288 m and 8.350 m above the game’s height datum. These are alignment coordinates derived from the model. The rail width and panel finish are visual estimates.

## Materials

[The building shader](../web/src/geom.js) uses distances in metres along and up each wall. The [building descriptions](../tools/build_world.py) give the bay width, opening height, colours and pattern of the frames. Plaster, ashlar, running bond, metal panels and exposed aggregate each use different joints and surface variation. The brickwork follows the piers on the halls of residence. The Flowers Building has horizontal louvres and the [Faculty Building](https://imperial-simulator.pages.dev/#dalby-court) has glass panels in alternating shades of blue.

On Medium and High, a single locally generated 256 × 256 greyscale tile supplies fine grain, rain streaks and broader discolouration. Filtering suppresses the grain at distance. On the roofs the tile uses horizontal map coordinates so there are no seams between triangles. Low omits the tile, fine joints, blind slats and perspective rooms.

## What the glass shows

The angle of view determines which parts of each recess and sill are visible. The reflected ray meets a simplified row of London terraces 24 m away. The skyline gives way to the sky colours and sun shared with the outdoor scene. The reflected buildings, room dimensions, lighting and blinds are artistic estimates. The shader has no photographs, live mirror camera or information about real occupants. The main entrance on [Exhibition Road](exhibition.md) has its own transparent glass and modelled interior.

The width of each glazing bar is filtered using the pixel size before the window pattern repeats. This keeps fine frames from pulsing along bay boundaries. When whole windows become too small to resolve, the façade falls back to the average area of glazing on that floor.

Run `node --test tests/facades.test.mjs` to check the material hooks, texture sharing, wall orientation, campus attributes and roof coordinates. Check the rendered result in daylight and at night on both Low and High.

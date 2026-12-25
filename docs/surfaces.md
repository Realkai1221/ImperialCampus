# Street and lawn surfaces

Stand at the [Main Entrance](https://imperial-simulator.pages.dev/#main-entrance) and look down Exhibition Road. The light diagonal granite bands cross a field of darker rectangular setts. The two carriageways in the [campus map](../web/data/world.json) run in opposite directions and overlap. Both now use a single paving grid aligned to the road near the entrance, so the diamonds continue across the middle of the street.

The [photographs facing the Business School](https://manchesterhistory.net/architecture/2000/imperialcollege.html) and the Street View comparison informed the contrast and orientation of the bands. The sizes are visual estimates. The model uses 1.05 m bands at 9 m intervals measured perpendicular to each band, and 300 × 150 mm setts. The pattern follows the main straight section, with the same orientation through the bends. The exact position of each crossing is approximate.

The terrain drops sharply east of the entrance. The old road crossed several slopes in a single triangle, leaving patches of ground visible through the paving. [The street builder](../web/src/streets.js) now cuts the carriageways at each 4 m terrain grid line and along the diagonal inside each grid square. The paving follows those slopes with the existing 60 mm clearance.

On the approaches to [Mines](mines.md) and Huxley, the paving uses staggered 900 × 600 mm grey-beige slabs. The larger stone flags are 1,200 × 800 mm. In both cases the renderer varies the stone tones and shades the edges of the joints. Asphalt has scattered aggregate, patches and lighter or darker areas worn by traffic. The placement of repairs and wheel tracks is illustrative.

On [Queen’s Lawn](lawn.md), small strokes of grass lean together in clumps, with warmer patches among the mowing stripes. Up close the blades, mineral grain and stone joints are effects on the surface. They add no geometry or collision obstacles.

## Rendering and checks

[The ground shader](../web/src/surfaces.js) generates one repeatable 256 × 256 texture locally. The base level takes 256 KiB, with smaller mip levels for distant views. The renderer samples it at two scales on Low and three on other settings. As the viewing angle changes, it filters the paving joints according to their projected width. The surface work adds no texture downloads or draw calls. No reference imagery is bundled.

Run `node --test tests/surfaces.test.mjs` with Node 22.15 or later to check the texture budget, repeatability, seams, filtering and shared weather settings. The tests also check paving clearance using the local terrain grid and cast 69 downward rays across the old gap. To check the appearance, walk across the central overlap on Exhibition Road, look towards the Library from Queen’s Lawn and compare the close and aerial views of Dangoor Plaza. Try Low and High settings and rain.

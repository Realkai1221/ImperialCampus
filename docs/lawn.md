# Queen’s Lawn and Dangoor Plaza

[Abdus Salam Library](../web/src/lawn.js) stands on the west side of Queen’s Lawn. The long glass wall meeting it at the north-west corner belongs to Sherfield. Walk towards the blue library sign, then turn right past the projecting bay for the entrance to Sherfield.

## Photographs

- [Entrance of Abdus Salam Library, March 2025](https://commons.wikimedia.org/wiki/File:Entrance_of_Abdus_Salam_Library.jpg) shows blue signs on the front and return of the rounded bay. Three rows of pale blue-green blades wrap round the corners. Narrow silver rails divide the blades, and dark frames separate the panes below. The reconstruction uses this newer lettering. The small Library Services posters are illustrative.
- [Sherfield Building and Central Library on Queen’s Lawn](https://commons.wikimedia.org/wiki/File:Sherfield_Building_and_Central_Library_on_Queen%27s_Lawn.jpg) shows the two bands of glass above the concrete panels, the planting along the south wing, the different rooflines and the junction with Sherfield. [Imperial’s account of the library refurbishment, page 16](https://www.imperial.ac.uk/media/imperial-college/be-inspired/magazine/public/imperialmatters33.pdf#page=16) describes the glazed extension.
- [Looking toward the Sherfield Building](https://commons.wikimedia.org/wiki/File:Looking_toward_the_Sherfield_Building.jpg) shows the single visible glazed level on the north wing, roof rails, short upper windows and the ground-floor link. The Sherfield entrance has its own dark canopy. The outdoor seats face the lawn.
- [Sherfield from the lawn](https://commons.wikimedia.org/wiki/File:Sherfield_Building,_Queen%27s_Lawn.jpg) and [the view along the colonnade](https://commons.wikimedia.org/wiki/File:Along_the_Sherfield_Building,_Queen%27s_Lawn.jpg) show the projecting balcony, tall mullions, opaque panels between floors, ventilator grilles and white ribbons above the recessed ground floor.

The game draws the geometry, aggregate finish and signs locally. It contains no copies of the photographs.

## Dimensions and limits

The existing OpenStreetMap outline has a rounded projection near **(−64.65, 1.8)**, in metres east and south of Queen’s Tower. The previous model put its screen over the midpoint of the south wing, around 22 m away. The new screen follows the projection. Its sides face the two short entrance paths. The original outline encloses the upper floors. At ground level, the [library doors, lobby and welcome desk](library.md) have individual boundaries.

I checked the Environment Agency’s 1 m last-return grid with the project’s [LiDAR sampler](../tools/lidar.py), using the building outlines to align the grid. Heights below are relative to the tower’s ground datum.

| Section | Evidence | Model |
| --- | --- | --- |
| Library south wing | The roof returns settle near 20 m about 5–6 m behind the front of the projecting bay. | The main roof is at 19.75 m with two rows of glazing above the concrete. |
| Library north wing | The first 10 m behind the bay include low returns around 4–6 m. The high roof starts farther back than on the south wing. | The upper wall steps back about 6.2 m from the mapped ground-floor wall, above a low glazed link. This edge is approximate. |
| Library screen | The returns vary across the transparent structure. The photographs establish three stacked rows. | The screen ends about 15 m above the pavement. Blade spacing, panel dimensions, benches and planting are estimates. |
| Sherfield | Last returns across most of the roof 5 m behind the façade are about 19.6 m. A small projection is visible roughly 24–30 m from the library end. | The existing 19.86 m roof is retained. A straight curtain wall covers the stepped edge, with a five-bay balcony centred about 27 m from the library. |

The 64 Sherfield bays, slab joints, balcony depth, colours and lighting are visual estimates. The interiors and window reflections are simulated. The planted border is representative. The lawn group now has seven meshes, including separate glass for the lobby and a three-tiered screen. All quality settings keep the gaps between the blades. Low quality simplifies the bevels and omits some small fittings. The concrete on the lawn and the road shares a texture with flecks of exposed aggregate and vertical runoff marks.

Run `node --test tests/lawn.test.mjs` with Node 22.15 or later to check the stepped footprint, roof heights, visible signs, glazing, balcony, lighting and reduced geometry on phones.

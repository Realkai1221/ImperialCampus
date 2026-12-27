# The inside of Beit Quadrangle

At [Beit Quadrangle](https://imperial-simulator.pages.dev/#beit-quad), face the Union Building, then turn back towards Prince Consort Road. The two ends of the court have different rooflines. The clock projects from the flat parapeted Union elevation. The range over the street entrance has seven dormers and two taller brick gables.

## Comparing the views

- [Street View towards the Union](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.500089,-0.178128&heading=354.5&pitch=10&fov=90) shows the relative positions of the arched entrance, projecting stone bay, clock and tall window above. The model combines that August 2016 view with the [Union's entrance photograph](https://www.imperialcollegeunion.org/whats-on/events/commercial-advisory-group-meeting) for the blue awning. Opening the map link may bring up a newer panorama.
- The [reverse panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.500089,-0.178128&heading=163&pitch=21&fov=90) and the [south range seen across the gardens](https://commons.wikimedia.org/wiki/File:South_Side_and_Quadrangle,_Beit_Hall,_Beit_Quadrangle.jpg) show the wider groups of windows above the arch, narrower rooms to the sides and slate roof. The model gives the dormers separate cheeks and caps, with the gables rising past them.
- On the [west wing](https://commons.wikimedia.org/wiki/File:West_Wing_looking_across,_Beit_Hall,_Beit_Quadrangle.jpg) and the [opposite side](https://commons.wikimedia.org/wiki/File:Beit_Quadrangle_-_geograph.org.uk_-_7509599.jpg), brick bays stand forward of the walls. Pale stone bands follow the outline of the piers. Two tiers of continuous dark-framed glazing run above the older brick storeys. Follow the path around either cycle shelter to reach the oak doors.

## Scale and limitations

The [survey footprint and heights](beit.md) fix the outline. In the hall's local frame, the two residential doorways are at (−18.74, −17.10) and (21.26, −17.10) metres. Three walkable stone steps lead up to each closed door. The north entrance uses its own orientation and ground level. A roughly five-metre opening surrounds the Union doors, with a smaller timber fanlight, a canopy and a clock about 6.3 metres above the terrace.

These door alignments, step heights, glazing divisions, mouldings, clock and canopy dimensions are visual estimates. The simulation stops at the closed doors. All window frames, stonework, brickwork, signs and clock markings are generated locally. The map panoramas and building photographs serve as references only.

## Checks

Run `node --test tests/beitInner.test.mjs` using Node.js 22.15 or later. With both graphics settings the tests check rendered sightlines to the clock, glazing and dormers. They compare the physical height of each step with its visible surface and check that a player can walk up to each doorway. On low detail, small brick joints, pipe collars and minute ticks are omitted.

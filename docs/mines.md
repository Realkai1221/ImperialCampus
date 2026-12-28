# Royal School of Mines

Open the [entrance](https://imperial-simulator.pages.dev/#mines) or look west along [Prince Consort Road](https://imperial-simulator.pages.dev/#goldsmiths-wing). Walk between the memorials to see the concave glazing behind the arch. The recessed window wall turns in seven segments. The half-dome is a separate curved surface, so the view changes as you climb.

## Reference views

- [Street View from Prince Consort Road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999738,-0.1757295&heading=173&pitch=13&fov=91) shows the entrance in context, including the relative projections of the wings, centre block, memorials, street lamps and pavement. The panorama viewed during modelling was dated October 2026. The link may resolve to newer imagery.
- [The full elevation](https://commons.wikimedia.org/wiki/File:Royal_School_of_Mines.jpg) and [the approach from the west](https://commons.wikimedia.org/wiki/File:Royal_School_of_Mines_entrance_front_side,_Prince_Consort_Road,_looking_east_in_early_spring.jpg) informed the window rhythm, rusticated end piers, dormers, parapet and cornice.
- [Entrance detail](https://commons.wikimedia.org/wiki/File:Royal_School_of_Mines_entrance.jpg) informed the tall cut-out, glazing and memorial groups. [London Remembers](https://www.londonremembers.com/memorials/imperial-college-beit) records Wernher to the left and Beit to the right of the door and the order of the inscriptions. The model includes the centre six window names. Their placement and lettering are approximate.

## Details at pavement level

[The street view facing the entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999738,-0.1757295&heading=171&pitch=23&fov=90) and [Imperial’s photograph](https://www.imperial.ac.uk/news/230735/the-department-materials-rises-3rd-uk/) guided the off-white glazing bars, grey limestone and teardrop lamps on iron brackets. Both wings retain their small panes and moving reflections at low graphics quality. The reflections approximate the buildings across the road.

A procedural material darkens the stone joints, the base of each wing and the sheltered edges beneath [the seated figures](https://www.victorianweb.org/victorian/art/architecture/london/112b.html). Rain streaks and lamp spacing are estimates. The left plinth carries an abbreviated inscription from the [1909 foundation stone](https://www.londonremembers.com/memorials/imperial-college-foundation-stone).

## Scale and access

The entrance in [world.json](../web/data/world.json) gives a local origin of (84.33, −161.95) m, east and south of the campus datum. The model turns by −3.015 radians about its vertical axis. In this frame the positive horizontal axis runs west and the positive depth axis points into the street. The 1 m Environment Agency last-return raster shows the raised centre still reaching approximately 26–28 m above datum near 5 m out. Across the wings the return drops off nearer 3–4 m out. The pavement is roughly 4–5 m above datum.

The [model](../web/src/mines.js) uses a 139 m street frontage, a central face at 4.65 m and flank walls at 2.18 m before the mouldings. A 6.8 m opening contains four rises, a broad landing and five more rises. The [entrance survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/royal-school-of-mines) gives a total of nine. Each rise in the simulation is about 167 mm. These dimensions, bay widths and decorative details are estimates. The sculpture groups use simplified shapes. The retained map geometry supplies the rest of the block and rooftop plant. Continue through [both glazed doors for the grand stair or the glass bridge to Bessemer](mines-link.md).

The scan also identified narrow peaks on the cornice as trees. Only those inside the modelled frontage are hidden. The Lecture Dash finish sits on the pavement in front of the stairs. The [integration tests](../tests/guide.test.mjs) compare each tread with a vertical ray through the model and check the depth of the window recess.

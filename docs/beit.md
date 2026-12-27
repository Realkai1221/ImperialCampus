# Beit Hall and Imperial College Union

Start at [Beit Hall](https://imperial-simulator.pages.dev/#beit-arch) on Prince Consort Road. Walk through the fanlight gateway and stop [under the vault](https://imperial-simulator.pages.dev/#beit-vault) to frame the Union clock in the arch. Beyond the cycle shelters the path crosses [Beit Quadrangle](https://imperial-simulator.pages.dev/#beit-quad). Turn round on the northern terrace for the two gables, seven dormers and small keystones around the inner arch.

The [view from Prince Consort Road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998215,-0.1780678&heading=353&pitch=18) shows the radial ironwork, the circular plaque to the left and the alternating arched windows and roundels. The street model adds concentric rings, raised keystones and sills, a darker foot to the stonework and streaks under the projecting course. Fine details of the plaque and carving are simplified.

[Follow the new walk and compare the two entrances](beit-sherfield.md). See the [street frontage](beit-front.md), [residence and Union façades](beit-inner.md) and [court paths and shelters](beit-paths.md) for the details of each reconstruction.

## Plan and heights

The reference frame in [beit.js](../web/src/beit.js) starts at the OpenStreetMap footpath node (−81.9, −171.4) in the existing simulator's east and south coordinates, in metres. The passage follows the mapped footpath to (−82.9, −181.9). The Union entrance is at (−87.6, −225.51). The earlier automatic frontage marker at (−101.35, −169.32) picked a straight section of the street elevation about 19.6 m west of the passage.

The south frontage is about 76.5 m wide. The court side of the south range measures about 40 m between the two wings. The roof sits at 22.65 m above the simulator's Queen’s Tower datum. The ground under the street entrance is about 3.14 m above that datum. The original wing outlines, irregular service walls, Union block and upper roof volumes come from the repository’s OpenStreetMap and Environment Agency data.

For the two small roof structures, the local Environment Agency 1 m last-return raster was sampled with the existing [LiDAR reader](../tools/lidar.py) and its footprint alignment. At 6–8 m behind the frontage the western end, 37–39 m west of the arch, reads around 25.0–25.3 m. The eastern end, 32–34 m east, reads around 25.9–26.4 m. The simulator uses 25.3 m and 26.1 m. Their coping, precise outlines and the wing roof seams are inferred.

## Photographic references

- The [frontal view of Beit Hall](https://commons.wikimedia.org/wiki/File:Beit_Hall.jpg), [close view from Prince Consort Road](https://commons.wikimedia.org/wiki/File:Imperial_College_London_Prince_Consort_Road_London_SW7.jpg) and [view from the south-east](https://commons.wikimedia.org/wiki/File:Beit_Hall_from_the_south-east_across_Prince_Consort_Road.jpg) show the tall stone ground floor, round windows between the arches, stone columns, small balustrades, sash windows and end pavilions.
- [Looking into the quadrangle](https://commons.wikimedia.org/wiki/File:Beit_Quadrangle_through_Arch.jpg) and [looking back to the street](https://commons.wikimedia.org/wiki/File:Beit_Quadrangle_entrance_-_exit_-_geograph.org.uk_-_7509607.jpg) show the paving, black fanlight, open gate leaves, dressed stone and pale vault. The [college’s history of the Union](https://www.imperial.ac.uk/media/imperial-college/be-inspired/magazine/public/imperialmatters27.pdf#page=16) locates the commemorative plaque on the right as you enter.
- The [south range and gardens](https://commons.wikimedia.org/wiki/File:South_Side_and_Quadrangle,_Beit_Hall,_Beit_Quadrangle.jpg), [west wing](https://commons.wikimedia.org/wiki/File:West_Wing_looking_across,_Beit_Hall,_Beit_Quadrangle.jpg) and [opposite wing](https://commons.wikimedia.org/wiki/File:Beit_Quadrangle_-_geograph.org.uk_-_7509599.jpg) informed the differing window groups, paired gables, grey roof, warm red brick and dark-framed top floors. The same images show the paired lawns, transverse brick strips and cycle shelters.
- [Omar Shahpo’s photograph](https://commons.wikimedia.org/wiki/File:Beit_Quad.jpg) and [a later courtyard view](https://commons.wikimedia.org/wiki/File:Beit_Quadrangle_-_geograph.org.uk_-_7482286.jpg) show the Union’s projecting clock bay, pale bands, brick piers, lanterns and sheltered terrace. The clock in the model reads the simulator's selected London time.

The arch radius of 1.72 m, 3.36 m spring line, window divisions and stone profiles are visual estimates. The passage uses three intersecting vaults, modelled as equal bays with a narrow projecting stone lip and stepped imposts. The bay spacing and the gate hardware are inferred from the views through both ends. The heraldry, glazing, posters, bicycles and furniture are illustrative. Glazing and brickwork are generated in the browser. No photographic textures are included.

## Checks

Run `node --test tests/beit.test.mjs` with Node.js 22.15 or later. The tests use the game’s collision code, loaded terrain and raycasts against the rendered geometry. They check the passage, solid walls, roof heights, lighting, clock and both lawn surfaces.

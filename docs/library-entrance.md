# Abdus Salam Library entrance

Approach from Sherfield along the café windows. Enter under the blue sign on the short north face of the projecting bay. Inside the glass lobby, turn right to look towards the welcome desk. Looking straight ahead, you can see across the dark mat to the garden. The simulator lets you leave by the south door and continue towards Imperial College Road.

## Reference views

| View | What informed the model |
| --- | --- |
| [Sherfield to the north doors](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4984296,-0.1776087&heading=167.87&pitch=-4&fov=75) | The café joins the right side of the entrance. The blue name panel faces the approach and turns onto the lawn frontage. |
| [North threshold](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4983821,-0.1775741&heading=202.7&pitch=-6&fov=75) | Bronze rails, sensor, glazed sidelights with dotted bands, a metal activation post, dark mat and light floor. |
| [South return from the garden](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.498295,-0.1775582&heading=354.42&pitch=-11) | The older photographs show the sign directing visitors to the opposite entrance and the sightline through the projecting bay. |
| [Library entrance in March 2025](https://commons.wikimedia.org/wiki/File:Entrance_of_Abdus_Salam_Library.jpg) | The simulator uses the present library name on blue panels. The April 2016 Street View predates the renaming. |
| [AccessAble’s main entrance description](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/abdus-salam-library) | The first double doors have a clear opening of 1.27 m and the second set 1.66 m. Both are automatic and the main approach is step-free. |
| [Imperial’s Library Café](https://www.imperial.ac.uk/food-and-drink/catering-outlets/library-cafe/) and [welcome desk](https://www.imperial.ac.uk/admin-services/library/use-the-library/our-libraries/abdus-salam-library/lost-property/) | These locate the café and reception at the entrance. Their exact layout and furnishings in the model are estimates. |

## Geometry and limits

The two short path stubs in the repository’s OpenStreetMap data meet the façade near (−67.8, −1.9) and (−66.5, 6.8) m east and south of Queen’s Tower. [The entrance model](../web/src/libraryEntrance.js) aligns the opposing doors through these approaches, centred on (−67.71, −2.06) and (−66.67, 6.29). The west opening leads towards the café, the platform lift and the six steps up to the welcome area.

The glass is transparent and reflects the changing sky, with two rows of visibility dots. The blue signs, notices, direction plates, paving and furniture are made locally. The clear opening at the main entrance is also used on the south return. The leaves stay open so the walk works in both directions. Pass the welcome counter and reader gates to reach the [Information Hub, study areas and stairs](library-sherfield.md). The route is a simulation and does not establish access arrangements at the real library.

Run `node --test tests/libraryEntrance.test.mjs tests/lawn.test.mjs` to check the route, thresholds, side glass, turn to the welcome area, rain shelter, first-floor boundary and the neighbouring Sherfield entrance.

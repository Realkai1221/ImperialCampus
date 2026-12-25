# Royal Albert Hall

The [Royal Albert Hall stop](https://imperial-simulator.pages.dev/#albert-hall) looks across the South Steps towards Door 12. The model in [albert.js](../web/src/albert.js) is an exterior. The original OpenStreetMap collision outline includes the four projecting porches.

## Survey

The centre comes from the existing Hall landmark at (−35.12, −295.99) in simulator metres east and south. The south entrance axis points about 6.8° east of south. Fitting the curved portions of the OpenStreetMap outline gives radii of approximately 38.7 and 43.9 m. The four entrances are about 16 m wide and project another 6–7 m.

I sampled the local Environment Agency 1 m last-return raster with the repository’s [LiDAR reader](../tools/lidar.py). The readings use the Queen’s Tower ground datum and the reader’s alignment to the original mapped buildings.

| Section | Approximate elevation in metres |
| --- | ---: |
| Pavement outside Door 12 | 8.5 |
| Ridge of the south porch | 27.8 |
| Main outer cornice | 32 |
| Higher ring below the dome | 37–38 |
| Dome, 20 m south of the centre | 46.5 |
| Central lantern | 54 |

The model averages the differing north and south roof profiles into a symmetric oval. The narrow roof ribs, projecting gables, window spacing and masonry mouldings are visual estimates. The north and side entrances reuse the south porch design, so their details are approximate.

## South Steps

[From the crossing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4999066,-0.1770488&heading=338&pitch=7), the first flight stands to the west of the zebra. Two banner poles rise from planted beds. The [street model](../web/src/consortRoad.js) continues the stair balustrades around the foot of these beds. Their length, planting and lettering are approximate.

In the Hall’s local frame, the long axis runs south towards Prince Consort Road. The mapped paving narrows from about 23 m at the upper terrace to about 12 m below the crossing. Five short OpenStreetMap staircase lines identify the three lower flights and the paired routes around the statue. The simulator keeps these as map paths and builds steps across the width of the paved area. The east–west crossing stays open between the landings.

LiDAR samples along the axis give about 4.6 m above the datum near the foot, 5.7 m on the first long landing, 6.8 m on the next and 7.1 m on the crossing. On either side of the monument they rise to about 8.1 m. The model raises some surfaces by a few tenths of a metre to clear the smoothed 4 m terrain grid. Each tread doubles as a walking surface, with barriers at the stone rails and plinth. Step counts, lamp spacing and the detailing of the monument base are estimates from the frontal photograph. The original simplified statue remains in place.

## Photographs

- The [view up the South Steps](https://www.pinterest.com/pin/the-hall-from-prince-consort-road-showing-the-south-steps-leading-up-to-door-12--431782683008674624/) shows the brick attic, cream arcade and set-back upper drum beneath the metal roof.
- [Darwen Terracotta’s restoration photograph](https://www.darwenterracotta.com/uk-restoration/royal-albert-hall) shows the single tall entrance arch, side openings, deep stone plinths, paired pilasters and glazed upper storey.
- The Hall’s [mosaic tympanum](https://www.royalalberthall.com/about-the-hall/building-and-history/our-history/mosaic-tympanum) and [mosaic frieze](https://www.royalalberthall.com/about-the-hall/building-and-history/our-history/mosaic-frieze) informed the blue and gold surround to the circular window and the pale figures on a dark band. The model uses simple coloured shapes for the mosaics. No photographs are bundled.

## Checks

Run `node --test tests/albert.test.mjs` with Node.js 22.15 or later. The tests cast rays at all four doors and through the roof section, check the two geometry batches and exercise the glazing’s night lighting at low and high quality. They also walk both approaches on the loaded terrain, compare the walking heights to the visible treads and check the crossing for obstructions.

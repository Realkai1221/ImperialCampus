# Sir Ernst Chain Building and the Chemistry link

[Look across Imperial College Road](https://imperial-simulator.pages.dev/#wolfson) at the glass elevation opposite the library. Follow the black rail east to [the steps shared with Chemistry](https://imperial-simulator.pages.dev/#chemistry-west).

| [West end looking east](https://imperial-simulator.pages.dev/#wolfson-west) | [The entrance beside Chemistry](https://imperial-simulator.pages.dev/#chemistry-west) |
| --- | --- |
| ![Railing and continuous stone plinth below the glazed laboratory wall](chain-west.jpg) | ![Eleven steps, globe lamps, railings and the doors shared with Chemistry](chain-entrance.jpg) |

## What changed

The former model put an extra pair of doors and a projecting white canopy through the stone plinth. It also carried the full roof height to the corner beside Chemistry. The revised model carries the plinth all the way to the flower bed, steps the upper floor back and uses the shared stair for both entrance pins and lecture dash targets.

| View | What to look for |
| --- | --- |
| [East end from the road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4979045,-0.1778885&heading=186&pitch=7) | The recessed entrance, silver support, two globe lamps and flowers alongside the handrails. [AccessAble’s building survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/sir-ernst-chain-building-wolfson-laboratories) locates the reception entrance and counts eleven steps. |
| [Looking up towards Chemistry](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978797,-0.1782038&heading=145&pitch=36) | The line of the roof drops at the glazed end bay. The pale band at the bottom of the glazing extends along the whole front. |
| [Falmouth Gate end](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4978308,-0.1784189&heading=116&pitch=17) | A slim white corner, bronze-grey panels, narrow stair windows and a white ventilation grille on the west return. |
| [Omar Shahpo’s 2017 photograph](https://commons.wikimedia.org/wiki/File:Sir_Ernst_Chain_Building_Imperial_College.jpg) | The spacing of the dark mullions, white coping, wall panels and reflections of the library. |
| [Felix’s dusk photograph](https://felixonline.co.uk/articles/ilness-fire-and-fury-as-sir-ernst-chain-building-falls-below-10c/) | The relation between the doors, steps and raised windows. After dark the windows show patches of warm light. |

Each link opens the reference separately. Street View can serve different dates. The model draws its geometry, signs, lighting and reflected view of the library locally.

## Measurements and estimates

[The block](../web/src/wolfson.js) uses the same local coordinates as [Chemistry](chemistry.md). U increases east along the street, V increases south and heights are in metres relative to Queen’s Tower. The north wall follows the 45.14 m edge of the OpenStreetMap footprint. The service block, roof plant, map outline and ground collision come from the campus dataset.

The [LiDAR reader](../tools/lidar.py) sampled the local Environment Agency 1 m last-return surface at the project alignment of (0.5, 1.0). At V −3, U −72 and −71 returned about 25.9 and 25.8 m. U −67 through −64 returned 22.3 m. At V +2 the same end of the block rose again to about 25 m. These samples and the upward view informed the five-storey end bay, six-storey main wall and recessed roof behind it.

The 32 pane divisions, exact setback, band widths, canopy depth, signs, planting and interior lighting are visual estimates. The library reflection projects onto a simplified version of the wall opposite. [The shared entrance](science.md) now opens into reception. The platform lift runs between the street and the raised landing. Laboratories are outside the model.

Run `node --test tests/wolfson.test.mjs tests/chemistry.test.mjs tests/guide.test.mjs` to check the full-height and lowered rooflines, the unbroken plinth, both approaches up the shared stair and the walk along the street.

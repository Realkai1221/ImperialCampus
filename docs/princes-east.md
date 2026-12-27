# Eastside on Prince’s Gardens

Follow the eastern edge of the garden south from Weeks Hall. The shop is near the north end of Wilkinson Hall. Continue beneath the tall limestone piers to Gabor Hall and the tables outside Eastside Bar, then head towards Linstead Hall. The passage between the garden and the tables stays open all the way to Watt’s Way.

## Comparing the entrances

| Reference | Look for |
| --- | --- |
| [Gabor Hall from the path](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.499268,-0.1722412&heading=85&pitch=8&fov=90) | A broad, thin canopy over a wide landing. The name sits on the left pane of the entrance. Steel handrails divide the marked stone steps. |
| [South of the Gabor steps](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4991789,-0.1722295&heading=88&pitch=8&fov=90) | The dark lower windows and the projecting stone piers above them. A low retaining wall and horizontal metal rails separate the raised route from the terrace. |
| [Looking north along the bar terrace](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990759,-0.1722194&heading=42&pitch=6&fov=90) | Square tables, slatted chairs, timber blinds, glazed doors and a band of grilles above the windows. |
| [Eastside access guide](https://www.accessable.co.uk/imperial-college-london/residences-and-graduation-pads/access-guides/eastside-hall) | The three hall entrances have matching approaches. Four marked steps with tactile paving lead to each landing. A ramp comes up on the left. The model uses a 1.19 m door opening for each hall, 1.08 m for the restaurant and 1.10 m for the step-free shop. |
| [Imperial’s accommodation guide](https://www.imperial.ac.uk/visit/summer-accommodation/faq/) and [restaurant page](https://www.imperial.ac.uk/food-and-drink/catering-outlets/eastside-restaurant-and-bar/) | The location of Essentials at ground level in Wilkinson Hall and the name of the restaurant. |

## Geometry and limits

The [Eastside model](../web/src/princesEast.js) follows the three mapped wall segments. The façade runs from (323.9, −173.6) to (330.7, −57.4) in metres east and south of Queen’s Tower. The terrain grid originally fell several metres across the path towards the basements. Levelling the walkable strip preserves the north-to-south descent and blends the pavement into the grass. The four risers are each 145 mm high. The tread edges, ramps and player heights share the same dimensions.

The room spacing, door positions, blind colours, parapets, ramp grades and furniture arrangement are visual estimates. The walk ends at each closed entrance. The [window shader](../web/src/princesSouth.js) uses two layers of tree silhouettes generated from the garden tree data. The visible rooms and reflections are simulated. The route is a model of the campus and does not establish accessibility or access rights.

Run `node --test tests/princesEast.test.mjs` to check the marked treads against the walking surface, cross each landing between the stairs and ramp, and walk both directions past the tables.

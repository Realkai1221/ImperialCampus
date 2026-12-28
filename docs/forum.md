# From Exhibition Road to the Forum

[Walk the 147 m route](https://imperial-simulator.pages.dev/#forum-walk). Follow the pavement under the white colonnade to the sliding doors. Face reception and turn right. The steel cylinder holding the lecture theatres should be visible from the desk, across an open balcony. Keep left for the Business School entrance marked **G**. On the way back, the passage opposite reception leads to [Dalby Court](https://imperial-simulator.pages.dev/#entrance-walk).

| Place | Earlier model | Updated model |
| --- | --- | --- |
| [Glass wall](https://imperial-simulator.pages.dev/#business-school) | ![Earlier Glass wall](forum/business-school-before.jpg) | ![The drum through the curtain wall](forum/business-school.jpg) |
| [Main Entrance](https://imperial-simulator.pages.dev/#entrance-walk) | ![Earlier Main Entrance](forum/entrance-walk-before.jpg) | ![The vestibule and reception seen from the steps](forum/entrance-walk.jpg) |
| [Reception](https://imperial-simulator.pages.dev/#reception) | ![Earlier Reception](forum/reception-before.jpg) | ![Door reflections in the blue wall behind the desk](forum/reception.jpg) |
| [Turn at reception](https://imperial-simulator.pages.dev/#forum-hall) | ![Earlier Turn at reception](forum/b-lobby-before.jpg) | ![The open side of the hall beyond the plinth](forum/b-lobby.jpg) |
| [Atrium](https://imperial-simulator.pages.dev/#forum-drum) | ![Earlier Atrium](forum/b-case-before.jpg) | ![Looking past the directory towards the bridge and drum](forum/b-case.jpg) |

Each pair shows the same position in [the earlier simulator](https://github.com/Realkai1221/ImperialCampus/commit/b125856) on Medium and the new model on High. All images here were rendered in the simulator. Select **High** to see the opposite buildings move in the glass and the entrance reflected in the blue panels above the desk.

## From the road

Compare [the northern approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4994241,-0.1742832&heading=228&pitch=10&fov=90), [the glass return](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4994241,-0.1742832&heading=284.38&pitch=5.63&fov=90) and [the steel ties on the posts](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4993207,-0.1742627&heading=284.38&pitch=5.63&fov=75). Turn [towards reception](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4993207,-0.1742627&heading=213.69&pitch=3.02&fov=75). The diagonal paving meets a long, narrowing ramp between the glass and the line of columns. The glass now looks into the full-height space. The floor of the Forum sits below the pavement.

| [Approach](https://imperial-simulator.pages.dev/#forum-walk) | [From the balcony](https://imperial-simulator.pages.dev/#forum-drum) |
| --- | --- |
| ![White colonnade and angled bands of paving](forum/forum-walk.jpg) | ![Looking along the curtain wall and over the Forum](forum/forum-drum.jpg) |

## At the desk

The indoor Street View opened to February 2015 during the comparison. Look [at the desk](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990876,-0.174657&heading=166.16&pitch=0&fov=90), [to its right](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990876,-0.174657&heading=236.77&pitch=3.67&fov=90) and [up into the atrium](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990876,-0.174657&heading=269.06&pitch=20.06&fov=90). The indoor compass and panorama dates may differ on other devices. [Looking back](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990876,-0.174657&heading=320.48&pitch=3.99&fov=90) shows the earlier revolving doors. The model follows [Imperial’s 2025 replacement](https://www.imperial.ac.uk/admin-services/property/current-projects/welcome-back-replacing-the-south-kensington-main-entrance/).

[Foster + Partners](https://www.fosterandpartners.com/projects/imperial-college-business-school) describe the relationship between the six-storey drum and the Forum. I scaled the outline in [the published roof plan, figure 3.36](https://www.oecd.org/content/dam/oecd/en/publications/reports/2006/04/21st-century-learning-environments_g1gh6ac9/9789264006508-en.pdf#page=102) against the roughly 38 m frontage. The resulting model has a radius of 7.4 m and its centre is 31.1 m north along the façade and 8.8 m back from the Main Entrance origin. The earlier model placed a shallow panel close to the desk. The gap between the desk and the theatre now lets you cross to the bridge or look down towards the café.

## From G to LG

Follow [the bridge](https://imperial-simulator.pages.dev/#forum-bridge) through the double doors. The [building survey](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/business-school) shows the G sign, dark glazed frame, three lifts on the left and stair to the right. Choose **Walk here** at [the lifts](https://imperial-simulator.pages.dev/#forum-lifts) and press **E** for Lower Ground. Alternatively follow the two flights down, turn towards the lifts and walk beneath the bridge to the [LG100 doors](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/lecture-theatre-s-lg100-lgs). [Imperial’s directions](https://www.imperial.ac.uk/events/96931/equinors-energy-perspectives-and-climate-roadmap-update-2019/) place this room by the café. The [café listing](https://www.imperial.ac.uk/food-and-drink/catering-outlets/business-school-cafe/) gives the real access restrictions.

| [G doors](https://imperial-simulator.pages.dev/#forum-doors) | [Lifts](https://imperial-simulator.pages.dev/#forum-bank) |
| --- | --- |
| ![Door beside the curved steel wall](forum/b-portal.jpg) | ![Three lift cars and the red panels between them](forum/b-car.jpg) |
| ![Looking up through the open timber stair](forum/b-stair.jpg) | ![LG100 beside the café](forum/b-100.jpg) |

| [Counter](https://imperial-simulator.pages.dev/#forum-cafe) | [Under the drum](https://imperial-simulator.pages.dev/#forum-view) |
| --- | --- |
| ![Counter under the balcony](forum/b-cafe.jpg) | ![Tables and red chairs at the foot of the drum](forum/b-chair.jpg) |
| ![Broad stair leading back to the bridge](forum/forum-flight.jpg) | ![Looking up along the drum to the translucent roof](forum/forum-sky.jpg) |

The simulation uses a 3.79 m change of level. The bridge, landings, two 24-step routes, café layout, lighting and finishes are estimates. The teaching spaces and upper offices behind the doors remain closed. Access in person requires permission. This is a reconstruction for exploration.

## Checks

Run `node --test tests/forum.test.mjs tests/exhibition.test.mjs tests/guide.test.mjs`. These check the cut in the terrain, paths at both heights, registration of the internal entrance, glass and door collisions, both stairs in both directions, three moving lifts, reduced motion, headroom and the handover to manual movement.

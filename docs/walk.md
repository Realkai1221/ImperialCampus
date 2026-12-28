# Main Entrance to Queen’s Lawn

[Start the 310 m walk](https://imperial-simulator.pages.dev/#entrance-walk) on the Exhibition Road pavement. The walk takes about two minutes. Pause and drag to look around, use the slider to revisit any point, or choose **Walk here** to carry on yourself. On devices set to reduce motion, press **Play walk** to begin.

The pictures below are renders from the simulator. Each Street View link opens Google Maps separately. Maps can choose different captures or floors, and some of the panoramas point in a different direction from their compass heading. No Google imagery is included in the game.

## 1. From the street to the bridge

| [Main Entrance](https://imperial-simulator.pages.dev/#entrance-walk) | [Reception](https://imperial-simulator.pages.dev/#reception) |
| --- | --- |
| ![Entrance steps, glass lobby and shaded upper glazing](entrance-walk.jpg) | ![Desk, floral arrangement and heat map wall](reception.jpg) |

The [February 2018 approach](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4991069,-0.1744085&heading=60.12&pitch=0&fov=90) shows the steps, glazing and white columns. The original simulator ended at the doors. Imperial [replaced the revolving doors in 2025](https://www.imperial.ac.uk/admin-services/property/current-projects/welcome-back-replacing-the-south-kensington-main-entrance/). Two pairs of sliding doors now open into the modelled vestibule. A rising pavement also reaches the top from the north.

The [February 2015 view from inside](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990876,-0.174657&heading=166.16&pitch=0&fov=90) shows the long desk, blue wall, colourful artwork and the turn to the right. The game uses an original heat map. For the [Business School and the Forum](forum.md), turn right at the desk and keep the steel drum in view. Take the passage on the right, then the stairs or adjacent ramp up to the exit. [Entrance dimensions and assumptions](exhibition.md) include the separate street and court levels.

| City & Guilds stairs | [Bridge into Dalby Court](https://imperial-simulator.pages.dev/#dalby-bridge) |
| --- | --- |
| ![Stairs and handrails facing the west doors](inside.jpg) | ![Brick return, railings, Bessemer and the distant engineering building](dalby-bridge.jpg) |

On the bridge, compare the [April 2016 view west](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990735,-0.1750657&heading=266.9&pitch=0&fov=90) and [back towards the doors](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990735,-0.1750657&heading=97.04&pitch=5&fov=90). White piers frame the dark glass, a mat covers the threshold and a rail separates the seating from the drop to Unwin Road.

## 2. Across Dalby Court and under Faculty

| [Turn at the brick corner](https://imperial-simulator.pages.dev/#faculty-ramp) | Beneath the Faculty Building |
| --- | --- |
| ![Blue Faculty Building and entrance to the timber ramp](faculty-turn.jpg) | ![Boardwalk, handrails, glazing and orange columns](ramp-mid.jpg) |

At the [April 2016 corner](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990451,-0.1753683&heading=125.73&pitch=0&fov=90), the brick wall ends beside the blue glass. [Look across the court](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4990451,-0.1753683&heading=230.5&pitch=10&fov=90) for the red and green strips below Electrical Engineering. The model now has a level bridge here and one diagonal descending path. The former second ramp across the service road has been removed.

A nearby [Faculty panorama](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4988617,-0.1756754&heading=136.62&pitch=0&fov=90) shows the **upper** glazing. It did not show the lower passage. [The ramp survey](dalby.md) combines the mapped path, laser heights and architectural photographs. The width and position of the edges are approximate. The model follows the OpenStreetMap centreline. Some laser returns suggest an offset of about two metres.

## 3. Through Skempton to the tower

| [Looking back through Skempton](https://imperial-simulator.pages.dev/#covered-way) | [Looking west beside Sherfield](https://imperial-simulator.pages.dev/#plaza-east) |
| --- | --- |
| ![Covered cycle bays, pedestrian sign and window wall](covered-way.jpg) | ![Tower steps on the left, glass colonnade on the right](plaza-east.jpg) |

Turn right at the foot of the ramp. A narrow tunnel in the earlier model missed the cycle bays visible in the [April 2016 view looking east](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4985643,-0.1764679&heading=86.2&pitch=10&fov=90). The [new opening](skempton.md) includes the gridded ceiling, dark piers, glass south wall, racks and low rail. Temporary scaffolding has been omitted. At the [plaza entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4985441,-0.1767032&heading=262.5&pitch=10&fov=90), keep the lions on your left and the planted colonnade on your right.

## 4. Along the terrace and onto the lawn

| Towards the library | [Queen’s Lawn](https://imperial-simulator.pages.dev/#queens-lawn) |
| --- | --- |
| ![Slatted benches and three granite steps along Sherfield](plaza-west.jpg) | ![Queen’s Tower and the Sherfield frontage seen from the lawn](queens-lawn.jpg) |

The [view back along Sherfield](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4984907,-0.1772402&heading=99.5&pitch=10&fov=90) shows three shallow steps below the lawn. The newer [Imperial photographs of the 2021 refurbishment](https://www.imperial.ac.uk/news/232014/imperial-unveils-revitalised-green-space-heart/) show the engraved stone seat, bench row, grey paving and pale borders along the diagonal. The model uses those later details. Turn left at the library corner, take the diagonal and look back across the grass towards [Queen’s Tower](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4982333,-0.1774106&heading=71.6&pitch=10&fov=90).

![The engraved seat and the diagonal path at the library corner](diagonal.jpg)

## Checks and limits

The [walk](../web/src/walk.js) follows the same height grid, steps, platforms and bridge as the player. [Route tests](../tests/guide.test.mjs) walk every leg forwards and backwards, check for obstructing meshes and test switching to the player at quarter-metre intervals. The reconstruction estimates room dimensions, furnishings, paving joints and glass reflections. It does not describe current access arrangements.

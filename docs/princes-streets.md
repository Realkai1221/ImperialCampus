# The streets around Prince’s Gardens

From the gate by Falmouth Hall, look east along Watt’s Way. The parking bays run against the railings. The elevated pavement on the other side passes between the lanterns and the handrails along the Southside halls.

| Reference | Model |
| --- | --- |
| [South gate looking north, May 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4986581,-0.1734458&heading=12&pitch=-4&fov=90) | Dropped crossing, tactile paving, yellow hatch marks, diagonal parking and white eastbound arrow. |
| [From the corner near Linstead, May 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987525,-0.1722776&heading=261.5&pitch=10&fov=75) | Granite paving, dark lanterns, paired yellow lines, iron drainage grates and a gap in the parking for the east lane. |
| [North gate, September 2025](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998709,-0.1736886&heading=170&pitch=-3&fov=86) | Parallel parking stops short of the gate, with paired yellow lines at the opening. |
| [North street towards Ethos](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998554,-0.1736652&heading=59&pitch=0&fov=84) and [across to the raised entrance](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998931,-0.1733962&heading=354&pitch=6&fov=90) | Grey stone flags to the retaining wall, cast iron lanterns and a painted speed reminder near the sports centre. |

The [street model](../web/src/princesStreets.js) follows the two mapped axes on either side of the square. The two gate crossings line up with the ends of the path inside the fence. The four-metre terrain grid picks up the Southside basements, so the pavement follows a gentle rise eastwards between the gates and blends back to the sampled heights beyond the street. Lamp shapes and heights, bay count and spacing, road paint, exact gradients and drain locations are approximations. The model leaves the parking spaces empty.

Run `node --test tests/princesStreets.test.mjs` to check the two gate approaches on foot, unchanged ground outside Watt’s Way, night lighting and geometry on both detail levels.

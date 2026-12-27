# Beit Quadrangle on foot

Start [under the arch](https://imperial-simulator.pages.dev/#beit-vault) and step into the court. The first path runs across the front of both cycle shelters to the arched side doors. Return along the far side of either shelter to reach the central walk. Continue [between the lawns](https://imperial-simulator.pages.dev/#beit-quad) towards the clock, then turn around at the Union for a view of the inner gate.

## Street View comparisons

The four links below face different directions from the same point in Beit Quadrangle. The reconstruction uses the August 2016 panorama. Google Maps can select newer imagery.

- [North towards the Union](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.500089,-0.178128&heading=354.5&pitch=10) shows pale staggered flags, red cross strips, paired lawns and lanterns at the terrace.
- [South towards the arch](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.500089,-0.178128&heading=163&pitch=20) shows the dark bins, notice cases and planting at the foot of the façade.
- [West across the cycle stands](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.500089,-0.178128&heading=239&pitch=11) and [east towards the other wing](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.500089,-0.178128&heading=84&pitch=16) show the ribbed, curved roofs and green forked supports. The outer edges have no posts across the aisles.

The [Union's photographs of the venues](https://www.imperialcollegeunion.org/eat-drink-shop/our-venues) supplement the older panorama for terrace seating. Furniture, planting, banners and parked bike positions vary over time. Their dimensions and placement are estimates.

## Measurements and checks

The lawn corners and centreline come from the same map data as the [hall](beit.md). The 4 m ground grid drops towards basement level beside the east wing. The model extends the adjacent court grade to that wall so the surface stays continuous up to the steps. The adjustment only raises low samples, preserving the street gradient through the passage.

Run `node --test tests/beit.test.mjs tests/beitPaths.test.mjs` from the repository root. The tests walk both sides of each shelter using a 46 cm collision radius, sample the paving and cross strips, check the east pavement and compare the rain cover against the rendered roofs.

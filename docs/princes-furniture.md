# Seating and path lights in Prince’s Gardens

[Stand by the path junction](https://imperial-simulator.pages.dev/#princes-gardens) and look across the lawn towards the halls. Each bench has a raked back, separate seat slats and four timber feet. The feet and the soft shadow underneath follow the slope of the grass.

- [The north fork beside Eastside](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4995367,-0.1722618&heading=267&pitch=-6&fov=90) shows two dark posts with recessed vertical strips of light and timber seats under the plane trees.
- [The southern fork](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4988939,-0.17221&heading=277&pitch=1&fov=90) shows a similar post beside the entrance opposite Linstead Hall.
- [The panorama inside the garden](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4991719,-0.1729728&heading=5&pitch=1&fov=90) shows the pale metal litter bin, dark opening and shallow rain cover.

## Placement

The [garden outline](https://www.openstreetmap.org/way/4959893) contains 16 mapped bench locations, six bins and 19 lamps in the project’s OpenStreetMap extract. Five bench positions and one bin have small adjustments to clear the walking lines and fit around the trees at the north-east fork. Three more low lights mark the two Eastside approaches seen in July 2023. Sizes, weathering and light levels are estimates.

[The furniture model](../web/src/princesFurniture.js) combines the solid parts, illuminated panels and contact shading into three meshes. Run `node --test tests/princesFurniture.test.mjs` to check the counts, ground contact and clear walking space on the five mapped paths.

# Queen’s Tower after restoration

The model shows the tower as it looked at its [April 2026 reopening](https://www.imperial.ac.uk/news/articles/admin-services/property/2026/welcoming-the-queens-tower-back-to-imperial-life/). The green dome in many older photographs dates from before the copper was replaced. Imperial’s [restoration photographs and project notes](https://www.imperial.ac.uk/admin-services/property/current-projects/queens-tower/) show the warm colour of the new sheets and describe the regilded finial, repaired stonework and wooden louvres. For the base, see the [north entrance and lion](https://commons.wikimedia.org/wiki/File:Imperial_Lion_-_geograph.org.uk_-_8347988.jpg) and the [tower photograph collection](https://commons.wikimedia.org/wiki/Category:Queen%27s_Tower,_Imperial_College_London).

The [tower model](../web/src/queenstower.js) keeps the existing footprint, the gallery at 65.9 m and the 87.5 m finial. The arched openings have solid stone returns. The timber blades in each belfry opening taper in length towards the crown. Daylight passes between the columns of the corner cupolas and the central lantern. The roof uses raised ribs over a smooth shell with smaller seams and colour variation drawn in the material. All the textures are procedural.

The window setbacks, louvre spacing, number of copper sheets and masonry courses are visual estimates. The model simplifies the carved details and omits the lettering on the upper cornice. The lift still takes the visitor directly to the open gallery.

Use `node --test tests/tower.test.mjs tests/guide.test.mjs` to check the openings on all four faces, the elevations, the approach between the lions and the gallery landing.

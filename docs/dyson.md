# Dyson Building at the Exhibition Road corner

The [Royal Borough of Kensington and Chelsea’s Queen’s Gate appraisal, §3.214](https://planningconsult.rbkc.gov.uk/gf2.ti/f/1004322/46504933.1/PDF/-/Queensgate_CAA__draft_10__lowres.pdf#page=124) identifies this as Sir Henry Tanner’s former Post Office and Meteorological Office, built in 1908–10. The model uses red brick, banded Portland stone and two-storey pilasters.

## Photographic references

- [Imperial College Road elevation](https://commons.wikimedia.org/wiki/File:Dyson_Building_from_across_Imperial_College_Road.jpg) for the nine central bays, dormers, paired ground floor windows, stone balustrades and projecting end bays.
- [Doorway close-up](https://commons.wikimedia.org/wiki/File:Dyson_Building_Entrance,_Imperial_College_Road.jpg) for the glass doors and lettered fanlight in the western bay, plaque, pavement lanterns, sash divisions and flanking piers.
- [Exhibition Road elevation](https://commons.wikimedia.org/wiki/File:Imperial_College_London_Dyson_Building.jpg) for the five main bays, round attic windows, stone bands and the narrower southern wing.

The photographs are visual references only. The geometry, lighting and lettering are generated locally in `web/src/dyson.js`.

## Alignment and estimates

The northeast corner at (179.9, 32.7) and northwest corner at (142.7, 37.2) define the 37.47 m street frontage. Exhibition Road is treated as a perpendicular 25 m return. The original stepped scan supplies the rear outline and roof plant. The front edges are recessed 0.5 m inside the detailed walls so the generic windows stay hidden. The original site collider remains in place.

Street-level photos supply proportions. The 6.4 m end bays, string courses at 5.65 and 15.17 m, 18.5 m parapet and four 175 mm steps at each timber door are estimates. The glass entrance at pavement level is the target for the campus dash. The sculpture and masonry joints are simplified. Interior rooms, the rear court and the adjacent pedestrian subway have no custom geometry here.

Run `node --test tests/dyson.test.mjs` to check the pavement, entrance marker, collisions, walkable tread heights, geometry batches and night lighting. Use the Dyson School viewpoint in the guide to inspect the Imperial College Road elevation.

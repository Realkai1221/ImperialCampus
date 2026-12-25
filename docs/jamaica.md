# Jamaican High Commission

At the north-west corner of Prince Consort Road and Exhibition Road, look up
at the paired gables, then walk west. The approach to the left arch turns
parallel to the footway. The steps lead to the door and stop there. Farther
west the tall street wall gives way to a low glazed wing.

## References

- [July 2025 Street View from the junction](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.5000214,-0.1747921&heading=337&pitch=18)
  established the projecting flanks, stair direction, door and sash beneath
  the paired arches, balcony, flag, conservatory and railings.
- [Historic England, listing 1211833](https://historicengland.org.uk/listing/the-list/list-entry/1211833)
  describes J. J. Stevenson's pair of Queen Anne revival houses, circa
  1877–78. The six-bay elevation has a basement, three main storeys and an
  attic. The fluted cornice and broken pediments informed the brick details.
- [Street photographs of the High Commission](https://businessyab.com/explore/united_kingdom/england/greater_london/kensington/prince_consort_road/1_2/jamaican_high_commission_42845)
  helped check the colour, glazing proportions and the slope of the flagpole.

## Survey and implementation

The OpenStreetMap outline wraps the houses and the conservatory in a single
31.7 m frontage. The Environment Agency LiDAR surface gives two very different
heights. Along the western 9.7 m, the top is roughly 6 m above the street.
The main ridge reaches roughly 19 m, with the chimneys higher still.
The simulator keeps the mapped outline and its ground collision, suppresses
the generic uniform roof, and adds local collision volumes for the bay,
projections and railings.

The window divisions, relief, chimney pots, stair dimensions and Exhibition
Road bay are visual estimates. The roof intersections and rear wall are
simplified. The folded flag, glass and brickwork use geometry and procedural
materials. No reference photographs, Street View pixels or map tiles ship in
the model.

Run `node --test tests/jamaica.test.mjs` to check the roof separation,
nine-step approach with the player controller, pavement clearance and
mobile geometry budget.

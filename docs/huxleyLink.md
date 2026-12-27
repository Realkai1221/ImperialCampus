# Through Huxley to 180 Queen’s Gate

Walk west along [Sherfield Walkway](sherfield.md), turn right at the top of the open-sided ramp and enter the south side of Huxley on level 3. Take the stairs to your left down one storey. The blue doors straight ahead lead to Queen’s Gate. The glass door beside the two revolving drums is held open for the crossing.

[Imperial’s directions to room 213](https://www.imperial.ac.uk/engineering/study/current/teaching-spaces/huxley-213/) put the stair to the left on entering from Sherfield and the Clore Lecture Theatre to the right on entering from Queen’s Gate. [The route to room 642](https://www.imperial.ac.uk/engineering/study/current/teaching-spaces/huxley-642/) describes the upper landing and the double doors leading towards the lifts. [AccessAble](https://www.accessable.co.uk/imperial-college-london/south-kensington-campus/access-guides/huxley) places reception 4 m inside the street entrance. The model includes a lowered section at the end of this counter.

The [Queen’s Gate exterior](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4987137,-0.1796091&heading=71&pitch=10&fov=90) and [earlier entrance photograph](https://www.hpcc.org/conferences/conf_loc2007.html) informed the blue framing, recessed porch, door positions and precast window surrounds. The simulator cuts openings through the existing wall mesh, preserving the texture coordinates and [45-bay window alignment](facades.md). The lower south return moves 1.1 m north to clear the bridge. The original overlying storeys stay in place.

| Control | X, Z in metres relative to Queen’s Tower | Floor elevation |
| --- | --- | --- |
| Open corner | −146.34, −37.14 | +4.07 m |
| Sliding doors with 1.51 m clear opening | −146.65, −39.65 | +4.07 m |
| Top landing | −151.71, −42.31 | +4.07 m |
| Half landing | −155.29, −41.87 | +2.56 m |
| Bottom landing | −159.06, −41.41 | +1.05 m |
| Recessed street door | −178.30, −42.22 | +1.05 m |
| Pavement | −182.96, −41.65 | Approximately +0.60 m |

Two flights of nine risers accommodate the difference between the mapped walkway and the street lobby. Three lower steps meet the pavement. The riser count, landing positions, room finishes, signs and fittings are estimates. The game models the crossing only. The revolving drums are stationary and the side rooms are closed.

Run `node --test tests/huxleyLink.test.mjs tests/sherfield.test.mjs` to walk the bridge and the stairs in both directions. The tests include the generated building walls, eye-level ray casts through both entrances and downward checks against the stair treads.

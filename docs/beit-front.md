# Beit Hall from Prince Consort Road

Start at the [entrance in the simulator](https://imperial-simulator.pages.dev/#beit-arch) and compare the [street panorama facing north](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4998215,-0.1780678&heading=353&pitch=18&fov=90). The mapped footpath fixes the centre of the arch. See the [site notes](beit.md) for the building footprint, heights and route through to Beit Quadrangle.

## What to look for

- From the opposite pavement, follow the red brick frontage up from the entrance. The paired columns stand proud of the central sash, with turned bases, carved capitals, a balustrade and a shield under the pediment. The [oblique view in the University Rooms gallery](https://www.universityrooms.com/en-GB/city/london/college/beitlondon) helps show how far the stonework projects over the pavement.
- At the gate, compare the [Imperial photograph](https://www.imperial.ac.uk/news/234096/imperial-commits-ambitious-understanding-history/) and the [BBC Proms entrance view](https://www.bbc.co.uk/programmes/articles/34h7Z0KcJJl1RPcNHvX6PG1/beit-venues-imperial-college-union). The dark circular plaque and red disc sit west of the opening. The pale sign is to the east. Small blue notices sit on the jambs. A projecting carved mask tops the radial stone blocks around the fanlight.
- Looking east and west along the wall, the round windows have eight spokes around a central ring. The tall windows beneath the first pair have two columns of three panes. The large arched windows have three main lights with thinner bars and a heavy horizontal transom. Their glazing sits behind the faces of the stone blocks.
- Turn back inside the passage. The iron spokes and concentric rails are visible from both sides. The spaces between them remain open to the sky and the opposite buildings.

## Scale and detail

The building retains its 76.5 m frontage and an estimated arch radius of 1.72 m. Window spacing, moulding profiles, carving, the number of radial blocks and the divisions of the ironwork are visual estimates. The masks, heraldry and small signs are simplified. The simulator generates all these features in geometry and reuses the existing material batches. It includes no Street View imagery or photographic textures.

Low detail reduces the facets of the turned columns, uses square balusters and substitutes small bosses for the outer iron loops. Run `node --test tests/beitFront.test.mjs` with Node 22.15 or later to check open spaces between spokes, relief above the arch and the setbacks of the windows on both quality settings.

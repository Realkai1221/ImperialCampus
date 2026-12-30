# Blackett Laboratory, Prince Consort Road

[See the three indoor levels](interiors.md) for the split entrance, galleries, study rooms, theatre seating, courtyard glazing and the four windows of Room 311.

The campus data contains the tall laboratory spine and rooftop plant. The 62.4 m cross-wing survives in the collision outline but was absent from the rendered buildings. The new model uses the two surveyed front corners and the collider roof elevation for its alignment and height. It retains the spine, roof plant and original collision survey. A narrow collision strip follows the new straight curtain wall where the survey bends.

## Photographic references

* [Looking east from the street](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=51.4997373,-0.1792478&heading=137&pitch=18) shows the grey relief and narrow metal fins above a blue strip naming the laboratory.

* [Imperial College London, Physics alumni news](https://www.imperial.ac.uk/news/247653/physics-alumnus-creates-martin-richardson-phd/) shows the long elevation, plain end wall, roof overhang, paired pivoting windows, tall green aprons at the west end and set-back brick storeys.
* [Imperial College London Video Archive, Dr Harold R Allen](https://blogs.imperial.ac.uk/videoarchive/dr-harold-r-allen-1983/) provides another view of the whole building from the road.
* [Gautam Agarwal, My Physics interview at Imperial College London](https://medium.com/unisition/my-physics-interview-at-imperial-college-london-2e3c8b39a3f7) provides the close view of the fins, frieze, low canopy, offset entrance and small right-hand plaque.

The photographs are references only. The tile pattern, plaque and diagrams are drawn procedurally. The frieze uses simplified scientific motifs. Bay spacing, rear elevations, brickwork, window opening angles and fixtures are visual estimates. [The interior walk](north.md) continues through the two-storey entrance to the lift lobby on Level 2, the staircase and the passage to Huxley on Level 3.

## Verification

Run `node --test tests/blackett*.test.mjs tests/northInteriors.test.mjs` from the repository root. The tests check the pavement, lecture dash target, visibility through each casement, four exterior mesh batches, lifts, interior map and stairs. In the simulator, visit Blackett Laboratory on the guide and walk west along Prince Consort Road to inspect the transition from paired windows to tall tiled panels.

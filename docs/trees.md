# Street trees

At [Huxley](https://imperial-simulator.pages.dev/#huxley), look at the trunk beside the kerb. At [Dyson](https://imperial-simulator.pages.dev/#dyson), step back to see the forks through the crowns. The spreading branches and mottled grey, tan and cream bark in the street views inspired a general London plane treatment. The tree survey supplies positions, heights and crown radii. The species, individual bark markings and bends are illustrative.

[The trunk material](../web/src/planeTrees.js) generates a repeatable 256 × 256 bark texture locally. Six scales of variation determine where darker plates give way to paler exposed bark. A dark edge and a narrow highlight suggest the raised lip of each flake. The material wraps round each trunk and branch with a different offset per tree. The base flares into the pavement and darkens near ground level.

[The tree renderer](../web/src/world.js) keeps the existing tree locations, leaf clusters and winter silhouettes. Nearby trunks use 32 triangles each, or 24 on Low. Beyond 95 m, or 65 m on Low, a separate instanced mesh draws trunks with just ten triangles apiece. The two meshes share the bark material. Low also skips the second bark sample and the extra bend at each main fork. Distant trees keep their crowns while the renderer omits small branches. Spring to autumn, light behind the leaves gives the thinner parts of the canopy a warm tint.

Run `node --test tests/trees.test.mjs tests/guide.test.mjs` with Node 22.15 or later. The tests check texture seams, geometry and memory budgets, seasonal positioning, hidden trees and branch visibility as the camera crosses campus.

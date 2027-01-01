// Hand-built landmarks: Queen's Tower (queenstower.js), the Royal Albert Hall and the Albert Memorial.
// Stylised, roughly to scale. Positions and footprints come from OpenStreetMap (world.json "landmarks").
import * as THREE from 'three';
import { part, mergeParts, BOX, CYL, ringArea } from './geom.js';
import { campusEntrances } from './campus.js';
import { buildPrincesNorth } from './princesNorth.js';
import { preparePrincesSouth, buildPrincesSouth } from './princesSouth.js';
import { preparePrincesEast, buildPrincesEast } from './princesEast.js';
import { preparePrincesFurniture, buildPrincesFurniture } from './princesFurniture.js';
import { preparePrincesStreets, buildPrincesStreets } from './princesStreets.js';
import { preparePrincesSquare, buildPrincesSquare } from './princesSquare.js';
import { buildPrincesWest } from './princesWest.js';
import { buildQueensTower } from './queenstower.js';
import {prepareMinesHall,buildMinesHall} from './minesHall.js';
import { buildMines } from './mines.js';
import { prepareCallendar, buildCallendar } from './callendar.js';
import { prepareBlackett, buildBlackettLink } from './blackettLink.js';
import { buildBeit } from './beit.js';
import { prepareDyson } from './dyson.js';
import { preparePlaza, buildPlaza } from './plaza.js';
import { prepareLawn } from './lawn.js';
import { prepareStudy } from './studyPlan.js';
import { buildStudyRooms } from './studyRooms.js';
import { prepareConsortFrontages, buildConsortFrontages } from './consortFrontages.js';
import { prepareQueensGateRoad, buildQueensGateRoad } from './queensGateRoad.js';
import { prepareQueensGateNorth, buildQueensGateNorth } from './queensGateNorth.js';
import { prepareQueensGateWest, buildQueensGateWest } from './queensGateWest.js';
import { prepareConsortTerrace, buildConsortTerrace } from './consortTerrace.js';
import { prepareJamaica, buildJamaica } from './jamaica.js';
import { prepareRoyalMusic, buildRoyalMusic } from './royalMusic.js';
import { prepareConsortRoad, buildConsortRoad } from './consortRoad.js';
import { prepareForum,buildForum } from './forum.js';
import { prepareExhibition } from './exhibition.js';
import { buildMechanical } from './mechanical.js';
import { buildMansion } from './mansion.js';
import { prepareWestRoad, buildWestRoad } from './westRoad.js';
import { prepareImperialRoad, buildImperialRoad } from './imperialRoad.js';
import { prepareArmstrong, buildArmstrong } from './armstrong.js';
import { prepareScience, buildScience } from './science.js';
import { prepareChemistry, buildChemistry } from './chemistry.js';
import { prepareSkempton, buildSkempton } from './skempton.js';
import { prepareHuxley } from './huxleyPlan.js';
import { prepareEngineering, buildEngineering } from './engineering.js';
import { prepareDalby, buildDecks } from './dalby.js';
import { buildAlbert, prepareAlbert } from './albert.js';

const GOLD = '#c9a54a';
const SPHERE = new THREE.SphereGeometry(1, 14, 10);
const CONE4 = new THREE.ConeGeometry(1, 1, 4, 1);
const CONE8 = new THREE.ConeGeometry(1, 1, 8, 1);

function meshOf(geo) {
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function squareRing(x, z, a, half) {
  const c = Math.cos(a), s = Math.sin(a);
  const pts = [[-half, -half], [half, -half], [half, half], [-half, half]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]);
  return ringArea(pts) < 0 ? pts.reverse() : pts;
}

// ------------------------------------------------------------------ Albert Memorial (stepped podium, canopy, gilded spire)
function albertMemorial(L, world) {
  const l = L.l || 69;
  const p = [];
  p.push(part(BOX, '#c9c1b0', { y: 0.55, sx: 0.62 * l, sy: 1.1, sz: 0.62 * l }));
  p.push(part(BOX, '#bfb6a4', { y: 1.65, sx: 0.52 * l, sy: 1.1, sz: 0.52 * l }));
  p.push(part(BOX, '#c9c1b0', { y: 2.75, sx: 0.42 * l, sy: 1.1, sz: 0.42 * l }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    p.push(part(BOX, '#ebe7de', { x: sx * 0.28 * l, y: 3.1, z: sz * 0.28 * l, sx: 4.5, sy: 4, sz: 4.5 }));
    p.push(part(BOX, '#8d6a5d', { x: sx * 5.2, y: 10.7, z: sz * 5.2, sx: 1.6, sy: 12, sz: 1.6 }));
  }
  p.push(part(BOX, '#e6e1d6', { y: 4.0, sx: 14, sy: 1.4, sz: 14 }));
  p.push(part(BOX, '#d8ccb3', { y: 18.3, sx: 12.4, sy: 3.2, sz: 12.4 }));
  p.push(part(BOX, GOLD, { y: 20.1, sx: 12.7, sy: 0.5, sz: 12.7 }));
  p.push(part(CONE4, '#5d5a5f', { y: 23.6, ry: Math.PI / 4, sx: 8.9, sy: 7, sz: 8.9 }));
  p.push(part(CYL(2.6, 3.2, 6, 8), GOLD, { y: 30.1 }));
  p.push(part(CYL(1.6, 2.4, 8, 8), '#3d3a3f', { y: 37.1 }));
  p.push(part(CONE8, GOLD, { y: 46.6, sx: 1.6, sy: 11, sz: 1.6 }));
  p.push(part(BOX, GOLD, { y: 53, sx: 0.3, sy: 1.8, sz: 0.3 }));
  p.push(part(BOX, GOLD, { y: 53.3, sx: 1.0, sy: 0.3, sz: 0.3 }));
  p.push(part(BOX, '#d4af37', { y: 5.6, sx: 1.6, sy: 1.8, sz: 1.4 }));
  p.push(part(SPHERE, '#d4af37', { y: 6.9, sx: 0.45, sy: 0.45, sz: 0.45 }));
  const mesh = meshOf(mergeParts(p));
  const base = world.groundUnder(squareRing(L.x, L.z, L.a, 0.31 * l)).min;
  mesh.position.set(L.x, base, L.z);
  mesh.rotation.y = -L.a;
  const steps = [[0.31 * l, 1.1], [0.26 * l, 2.2], [0.21 * l, 3.3], [7, 4.7]];
  for (const [half, y] of steps) world.addPlatform({ x: L.x, z: L.z, a: L.a, half, y: base + y });
  const c = Math.cos(L.a), s = Math.sin(L.a);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const u = sx * 5.2, v = sz * 5.2;
    world.addCollider(squareRing(L.x + u * c - v * s, L.z + u * s + v * c, L.a, 0.85), base, base + 30);
  }
  world.addCollider(squareRing(L.x, L.z, L.a, 0.9), base, base + 8);
  return mesh;
}

// Correct source overlaps before the terrain shade map, tree instances and
// building meshes are baked. LiDAR mistook objects at two doors for tree crowns.
export function prepareCampus(data) {
  prepareAlbert(data);
  preparePlaza(data);
  prepareExhibition(data);
  prepareDyson(data);
  prepareChemistry(data);
  prepareSkempton(data);
  prepareDalby(data);
  prepareHuxley(data);
  prepareLawn(data);
  prepareStudy(data);
  prepareImperialRoad(data);
  prepareWestRoad(data);
  prepareRoyalMusic(data);
  prepareConsortRoad(data);
  prepareConsortFrontages(data);
  prepareEngineering(data);
  prepareJamaica(data);
  prepareQueensGateRoad(data);
  prepareQueensGateNorth(data);
  prepareQueensGateWest(data);
  prepareConsortTerrace(data);
  preparePrincesSouth(data);
  preparePrincesEast(data);
  preparePrincesFurniture(data);
  preparePrincesStreets(data);
  preparePrincesSquare(data);
  prepareBlackett(data);
  prepareCallendar(data);
  prepareArmstrong(data);
  prepareScience(data);
  prepareForum(data);
  prepareMinesHall(data);
  // Centre the race beacons in front of the doors, with enough room for bikes.
  const targets = {
    'City & Guilds Building': [121.9, -84.1],
    'Royal School of Mines': [83.1, -171.7],
    'Abdus Salam Library': [-67.903, -3.641],
    'Imperial College Main Entrance': [174.6, -82.3],
  };
  for (const t of data.dash || []) if (targets[t.n]) [t.x,t.z] = targets[t.n];
  const t = data.trees;
  for (let i = t.length - 4; i >= 0; i -= 4) {
    if (Math.hypot(t[i]+2.4,t[i+1]+8.9) < .45 || Math.hypot(t[i]+82.8,t[i+1]+185.1) < .5) t.splice(i,4);
  }
}

export function buildLandmarks(world, data) {
  const group = new THREE.Group();
  const L = data.landmarks || {};
  if (L.queensTower) group.add(buildQueensTower(L.queensTower, world));
  if (L.albertHall) group.add(buildAlbert(world, L.albertHall));
  if (L.albertMemorial) group.add(albertMemorial(L.albertMemorial, world));
  if (L.rsmEntrance) group.add(buildMines(L.rsmEntrance, world));
  if (L.beitGate) group.add(buildBeit(world, data));
  group.add(campusEntrances(world, data));
  group.add(buildForum(world,data));
  group.add(buildMechanical(world, data));
  group.add(buildImperialRoad(world, data));
  group.add(buildWestRoad(world), buildMansion(world, data));
  group.add(buildConsortRoad(world, data), buildRoyalMusic(world, data));
  group.add(buildConsortFrontages(world), buildJamaica(world, data));
  group.add(buildQueensGateRoad(world, data));
  group.add(buildQueensGateNorth(world, data));
  group.add(buildQueensGateWest(world, data));
  group.add(buildConsortTerrace(world, data));
  group.add(buildChemistry(world, data));
  group.add(buildSkempton(world, data));
  group.add(buildDecks(world, data));
  group.add(buildMinesHall(world,data));
  group.add(buildEngineering(world,data));
  group.add(buildBlackettLink(world,data));
  group.add(buildStudyRooms(world,data));
  group.add(buildCallendar(world));
  group.add(buildArmstrong(world,data));
  group.add(buildScience(world,data));
  group.add(buildPrincesNorth(world, data));
  group.add(buildPrincesSouth(world, data));
  group.add(buildPrincesEast(world, data));
  group.add(buildPrincesFurniture(world, data));
  group.add(buildPrincesStreets(world, data));
  group.add(buildPrincesSquare(world, data));
  group.add(buildPrincesWest(world, data));
  if (data.plaza) group.add(buildPlaza(world));
  return group;
}

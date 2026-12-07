#!/usr/bin/env python3
"""Turn data/raw/osm.json into web/data/world.json for the browser.

Run from the imperial-simulator folder:

    .venv.nosync/bin/python tools/build_world.py

With only the Python standard library it builds a flat world from OpenStreetMap. With the LiDAR height maps
(tools/fetch_lidar.py) and the toolkit in tools/requirements.txt it also writes web/data/terrain.bin and uses the
LiDAR for real ground slopes, building heights and roof shapes, chimney stacks and trees (see tools/lidar_world.py).

Coordinates in the output are metres in a local frame: origin at Queen's Tower, +x east, +z south, y up (the same
convention as three.js scenes viewed from the south). Heights are relative to the ground at Queen's Tower.

Art direction lives in the tables near the top (palettes, per-name styles and heights). They are guesses for a
stylised look; edit them to match the real buildings.
"""
import hashlib
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "data" / "raw" / "osm.json"
OUT = ROOT / "web" / "data" / "world.json"
TERRAIN_OUT = ROOT / "web" / "data" / "terrain.bin"
LIDAR_DIR = ROOT / "data" / "raw" / "lidar.nosync"

BBOX = (51.4925, -0.1830, 51.5050, -0.1680)  # south, west, north, east (same as fetch_osm.py)
ORIGIN_NAME = "Queen's Tower"
FALLBACK_ORIGIN = (51.49866, -0.17673)
EARTH_R = 6378137.0

# ---------------------------------------------------------------- art direction (edit freely)
WALLS = {
    "stucco": ["#efe9dd", "#e9e2d2", "#f3eee5", "#e5ddcc"],
    "redbrick": ["#a65a44", "#9c513d", "#ae654e", "#a15c48"],
    "stockbrick": ["#cdb991", "#c3ad83", "#d3c099"],
    "stone": ["#dcd3bf", "#d4cab3", "#e2dacb"],
    "concrete": ["#bdb9b0", "#b2ada4", "#c7c3ba"],
    "glass": ["#90a6b3", "#879eac"],
    "terracotta": ["#cdb393"],
}
# Facade style drawn by the building shader for each wall family (see makeBuildingMaterial in web/src/geom.js):
# 1 plain, 2 glass curtain wall, 3 stucco terrace, 4 brick, 5 Portland stone, 6 1960s concrete ribbon windows.
# Campus buildings described individually from photos (Wikimedia Commons, CC BY-SA), drawn with facade style 7.
#   c: main colour (piers, frame)  c2: second colour (spandrels or cladding panels, a brick top storey)
#   bay: window spacing (m)  ww: window width as a share of the bay (1 = continuous ribbon)  y0, y1: window sill and
#   head as a share of the floor height  mul: mullions per window  pm: 0 spandrel bands, 1 cladding panel grid, 2 fins
#   gm: ground floor 1 glazed, 2 dark solid  tm: 1 top storey in the second colour  f: floor height (m)
#   recess: ground floor set back this far behind columns (m)  gh: its height  cs: column spacing  soffit, cc: colours
#   blank: walls shorter than this (m) are left blank, in colour ec  fc: window frame colour  tm 2: glazed top storey,
#   tm 3: a curtain wall from the second floor up
#   stacks: ventilation stacks along the longest wall (sw wide, rising sh above the highest roof)
FACADE_SPECS = {
    # precast grid of tall windows over a dark granite-clad ground floor set back behind piers (180 Queen's Gate)
    "Huxley Building": {"c": "#cfcbc2", "c2": "#c2beb4", "bay": 1.55, "ww": 0.82, "y0": 0.36, "y1": 0.95, "mul": 1, "pm": 0,
                        "gm": 2, "f": 3.6, "recess": 1.4, "gh": 4.2, "cs": 6.2, "cc": "#2f3236", "soffit": "#d4d1ca",
                        "fc": "#d9d7d1"},
    # sage-green ribbed cladding panels round dark-framed windows, blank pale end walls, brick top storey
    "Blackett Laboratory": {"c": "#b9bda9", "c2": "#a7ad95", "bay": 1.9, "ww": 0.64, "y0": 0.34, "y1": 0.8, "mul": 1, "pm": 1,
                            "gm": 1, "tm": 1, "f": 3.7, "blank": 16, "ec": "#d8d6cf", "fc": "#2d3134"},
    # dark exposed-aggregate concrete frame, white-framed windows, ventilation stacks over Queen's Lawn
    "Chemistry Building": {"c": "#8f8b85", "c2": "#98938c", "bay": 1.6, "ww": 0.8, "y0": 0.36, "y1": 0.9, "mul": 1, "pm": 0,
                           "fc": "#e4e8e8", "f": 3.8, "stacks": 6, "sw": 2.6, "sh": 5},
    # long glass curtain walls with white floor bands, buff ribbed end blocks, glazed ground floor
    "Sherfield Building": {"c": "#e4e4e0", "c2": "#e1e2de", "bay": 1.5, "ww": 1.0, "y0": 0.3, "y1": 0.95, "mul": 2, "pm": 0, "tm": 3,
                           "fc": "#5a6066", "gm": 1, "f": 3.9, "blank": 22, "ec": "#cdbfa5",
                           # the ground floor stands back behind white columns (photos from Queen's Lawn)
                           "recess": 2.2, "gh": 4.3, "cs": 7.4, "cc": "#e9e9e5", "soffit": "#deded9"},
    # buff ribbed concrete with narrow full-height slit windows, a glazed top storey
    "Abdus Salam Library": {"c": "#cbc4b6", "c2": "#c3bcae", "bay": 1.25, "ww": 0.16, "y0": 0.06, "y1": 0.96, "mul": 0,
                            "pm": 2, "fc": "#3d4246", "gm": 1, "tm": 2, "f": 4.2},
    # a tall white grid with grey spandrel panels and red window frames over a dark ground floor
    "Electrical & Electronic Engineering Building": {"c": "#e2e2de", "c2": "#b7bbbf", "bay": 2.0, "ww": 0.86, "y0": 0.42,
                                                     "y1": 0.88, "mul": 3, "pm": 0, "fc": "#b5343c", "gm": 2, "f": 3.6},
    # white aluminium cladding panels with ribbon windows
    "City & Guilds Building": {"c": "#d9d9d5", "c2": "#dedfdb", "bay": 1.8, "ww": 1.0, "y0": 0.4, "y1": 0.82, "mul": 2,
                               "pm": 1, "fc": "#2b3036", "gm": 1, "f": 3.9},
    # green-tinted glass curtain wall on Dalby Court (the pink box on its roof is left out)
    "Bessemer Building": {"c": "#a5beb5", "c2": "#8fada3", "bay": 1.5, "ww": 1.0, "y0": 0.1, "y1": 0.96, "mul": 1,
                          "pm": 0, "fc": "#d5dcda", "gm": 1, "f": 3.9},
    # Portland stone fins between bays of blue-framed windows over green-grey spandrels, blank stone end walls
    "Roderic Hill Building": {"c": "#d9d3c4", "c2": "#a9b1a0", "bay": 2.4, "ww": 0.82, "y0": 0.35, "y1": 0.85, "mul": 2,
                              "pm": 2, "fc": "#3d5c8a", "blank": 6, "ec": "#ddd7c8", "f": 3.8},
    # a glass wall behind slender white columns two bays apart, glazed ground floor
    "Sir Alexander Fleming Building": {"c": "#e5e5e2", "c2": "#c3cfd3", "bay": 3.6, "ww": 0.96, "y0": 0.04, "y1": 0.97,
                                       "mul": 3, "pm": 2, "fc": "#cfd4d6", "gm": 1, "f": 4.0},
    # Foster's 'pixelated' blue glass: every pane a different blue, some opaque
    "Faculty Building": {"c": "#5584ea", "c2": "#2449b4", "bay": 1.6, "ww": 1.0, "y0": 0.02, "y1": 0.98, "mul": 1,
                         "pm": 3, "fc": "#2a3550", "gm": 2, "f": 3.8},
    # green-tinted frameless glass
    "Sir Ernst Chain Building - Wolfson Laboratories": {"c": "#a3c3ba", "c2": "#93b5ab", "bay": 1.6, "ww": 1.0, "y0": 0.02,
                                                        "y1": 0.98, "mul": 0, "pm": 0, "fc": "#7f9a94", "gm": 2, "f": 4.0},
    # Bone Building: the same 1950s design as its neighbour Roderic Hill on Prince Consort Road (Street View)
    "Bone Building": {"c": "#d9d3c4", "c2": "#a9b1a0", "bay": 2.4, "ww": 0.82, "y0": 0.35, "y1": 0.85, "mul": 2,
                      "pm": 2, "fc": "#3d5c8a", "blank": 16, "ec": "#ddd7c8", "f": 3.8},
    # ACE Extension: dark grey metal cladding panels with ribbon windows in light frames over a pale ground floor
    "ACE Extension": {"c": "#7d8186", "c2": "#5d6065", "bay": 1.6, "ww": 1.0, "y0": 0.42, "y1": 0.8, "mul": 1, "pm": 1,
                      "fc": "#cfd3d6", "gm": 1, "f": 3.8},
    # Flowers Building: silver horizontal metal louvres with ribbon windows (Street View, Armstrong Road)
    "Flowers Building": {"c": "#a9adb0", "c2": "#9ea3a7", "bay": 1.8, "ww": 1.0, "y0": 0.55, "y1": 0.9, "mul": 2, "pm": 4,
                         "fc": "#c9cdd0", "gm": 1, "f": 3.8},
    # 1960s grey concrete frame, ribbon windows with light frames, a buff brick plinth (blue canopy on the entrance)
    "Skempton Building": {"c": "#9c9a95", "c2": "#8f8d88", "bay": 1.5, "ww": 0.92, "y0": 0.38, "y1": 0.9, "mul": 2, "pm": 0,
                          "fc": "#dfe4e2", "gm": 3, "f": 3.8},
    # red brick with Portland stone bands over a rusticated stone ground floor with arched windows (Beit Quadrangle)
    "Beit Hall": {"c": "#b85a40", "c2": "#e6dfcf", "bay": 2.4, "ww": 0.42, "y0": 0.12, "y1": 0.9, "mul": 1, "pm": 0,
                  "fc": "#f2efe8", "gm": 3, "f": 3.8},
    "Imperial College Union": {"c": "#b85a40", "c2": "#e6dfcf", "bay": 2.4, "ww": 0.42, "y0": 0.12, "y1": 0.9, "mul": 1,
                               "pm": 0, "fc": "#f2efe8", "gm": 3, "f": 3.8},
    # Edwardian Baroque Portland stone: ashlar, tall windows, a rusticated ground floor with arched windows
    "Royal School of Mines": {"c": "#ddd5c3", "c2": "#d5cdbb", "bay": 2.8, "ww": 0.42, "y0": 0.16, "y1": 0.88, "mul": 1,
                              "pm": 1, "fc": "#3a3a38", "gm": 3, "f": 4.6},
    # Southside halls: cream stone grid, tall narrow windows, projecting fins, dark glazed ground floor behind columns
    **{n: {"c": "#e6e0d2", "c2": "#ddd6c6", "bay": 2.0, "ww": 0.36, "y0": 0.06, "y1": 0.96, "mul": 0, "pm": 2,
           "fc": "#4a3a3a", "gm": 1, "recess": 1.5, "gh": 4.0, "cs": 4.0, "cc": "#e8e2d4", "soffit": "#cfc8b8", "f": 3.2}
       for n in ("Falmouth Hall", "Keogh Hall", "Selkirk Hall", "Tizard Hall")},
    # Eastside halls: buff stock brick piers with full-height dark grey window bays
    **{n: {"c": "#c9a874", "c2": "#3d4144", "bay": 3.0, "ww": 0.55, "y0": 0.04, "y1": 0.97, "mul": 2, "pm": 0,
           "fc": "#2a2d30", "gm": 1, "f": 3.2}
       for n in ("Gabor Hall", "Linstead Hall", "Wilkinson Hall")},
    # Ethos sports centre: white render, tall dark louvred windows, glazed ground floor
    "Ethos Gym": {"c": "#ece8de", "c2": "#e6e1d5", "bay": 3.2, "ww": 0.42, "y0": 0.1, "y1": 0.92, "mul": 1, "pm": 0,
                  "fc": "#2b2e31", "gm": 1, "f": 4.0},
    # Business School and main entrance on Exhibition Road: green glass behind tall white fins
    **{n: {"c": "#e8eceb", "c2": "#9fc2b6", "bay": 1.5, "ww": 1.0, "y0": 0.04, "y1": 0.97, "mul": 1, "pm": 2,
           "fc": "#e8eceb", "gm": 1, "f": 4.2}
       for n in ("Imperial College Business School", "Imperial College Main Entrance")},
    # Edwardian red brick with stone dressings over a rusticated Portland stone ground floor with arched windows
    "Dyson School of Design Engineering": {"c": "#b0553f", "c2": "#e0d7c4", "bay": 2.6, "ww": 0.4, "y0": 0.1, "y1": 0.93,
                                           "mul": 1, "pm": 0, "fc": "#f0ede6", "gm": 3, "f": 4.2},
}
FACADE = {"glass": 2, "stucco": 3, "redbrick": 4, "stockbrick": 4, "stone": 5, "terracotta": 5, "concrete": 6}
MAT_FAM = {"brick": "redbrick", "stone": "stone", "sandstone": "stone", "limestone": "stone", "concrete": "concrete",
           "glass": "glass", "plaster": "stucco", "stucco": "stucco", "render": "stucco"}
ROOFS = {
    "flat": ["#a29d95", "#98928a", "#aca79f"],
    "slate": ["#5e6571", "#666d79"],
    "copper": ["#79a994"],
}
# Known buildings: wall palette, approximate height in metres (None = keep OpenStreetMap's), window style.
NAMED = {
    "Royal School of Mines": ("stone", 21, None),
    "Natural History Museum": ("terracotta", 27, None),
    "Science Museum": ("stone", 24, None),
    "Victoria and Albert Museum": ("redbrick", 22, None),
    "Imperial College Business School": ("glass", None, 2),
    "Imperial College Union": ("redbrick", 17, None),
    "Beit Hall": ("redbrick", None, None),
    "Huxley Building": ("concrete", None, None),
    "Sherfield Building": ("concrete", None, None),
    "Blackett Laboratory": ("concrete", None, None),
    "Skempton Building": ("concrete", None, None),
    "Abdus Salam Library": ("concrete", None, None),
    "Dana Research Centre and Library": ("stone", None, None),
    # campus: the 1960s science buildings are concrete with ribbon windows, the newer ones glass
    "Electrical & Electronic Engineering Building": ("concrete", None, None),
    "City & Guilds Building": ("concrete", None, None),
    "Bone Building": ("concrete", None, None),
    "Chemistry Building": ("concrete", None, None),
    "Roderic Hill Building": ("concrete", None, None),
    "William Penney Laboratory": ("concrete", None, None),
    "ACE Extension": ("concrete", None, None),
    "Sir Alexander Fleming Building": ("glass", None, 2),
    "Imperial College Main Entrance": ("glass", None, 2),
    "Ethos": ("glass", None, 2),
    "Royal College of Music": ("redbrick", None, None),
    "Chemistry RCS1": ("redbrick", None, None),  # Victorian red brick with arched windows (Street View, Frankland Road)
}
FLOOR_H = {
    "house": 3.3, "terrace": 3.3, "residential": 3.2, "apartments": 3.1, "semidetached_house": 3.3,
    "dormitory": 3.2, "hotel": 3.3, "university": 3.9, "college": 3.9, "school": 3.7, "museum": 6.0,
    "public": 5.5, "civic": 5.0, "church": 6.0, "cathedral": 7.0, "government": 4.0, "train_station": 5.0,
}
DEFAULT_LEVELS = {
    "house": 5, "terrace": 5, "residential": 5, "apartments": 6, "semidetached_house": 4, "dormitory": 6,
    "hotel": 6, "university": 5, "college": 5, "school": 3, "garage": 1, "garages": 1, "shed": 1, "kiosk": 1,
    "hut": 1, "service": 1, "toilets": 1, "church": 3, "retail": 2, "commercial": 5, "office": 6,
    "bandstand": 1, "roof": 1, "construction": 3,
}
NO_WINDOWS = {"garage", "garages", "shed", "roof", "kiosk", "hut", "service", "bandstand", "toilets", "carport"}
# Main entrances that OpenStreetMap does not mark, in the local frame (metres from Queen's Tower, +x east, +z south),
# placed from photos on Wikimedia Commons. Without one, a building's door goes on the side nearest Queen's Lawn.
ENTRANCE_AT = {
    "Huxley Building": (-180.2, -42.7),  # No. 180 Queen's Gate, about 43 m south of the building's north corner
    # its main doors face down Dalby Court, on the deck (Street View)
    "Electrical & Electronic Engineering Building": (45.4, -74.0),
}

# Raised decks that the LiDAR shows but OpenStreetMap only hints at with bridge footways: name -> outlines in the local
# frame. "solid" outlines are built down to the ground; "bridge" outlines are open underneath (a road runs below).
# Traced from the LiDAR surface (last return), flat at about +4 m over the whole of Dalby Court: from the EEE building
# east to the main entrance, between the Faculty Building and Bessemer, with a wing south along EEE ending in the
# 32 steps down to the passage towards Queen's Tower, and a bridge over Unwin Road, which runs open to the sky north of it.
DECKS = {
    "Dalby Court": {
        "solid": [
            # west edge along EEE's east face, as the game draws it
            [(41.7, -103.0), (98.5, -103.0), (98.5, -71.0), (85.5, -61.5), (74.0, -58.8), (61.5, -57.3), (61.5, -45.5),
             (48.7, -45.5)],
            [(108.5, -108.0), (121.0, -108.0), (121.0, -92.0), (122.5, -92.0), (122.5, -86.0), (108.5, -86.0)],
            # in front of the brick building's glazed doors, beside the top of the ramp
            [(111.1, -86.0), (126.0, -86.0), (126.0, -81.2), (111.7, -81.2)],
        ],
        # over Unwin Road; its south side meets the top of the timber ramp (Street View, 2016: see dalby.js)
        "bridge": [[(98.5, -91.5), (108.5, -91.5), (108.5, -86.0), (106.4, -86.0), (107.4, -77.6), (98.5, -71.0)]],
    },
}
# Building parts the drawn outlines leave out but the LiDAR shows, drawn in that building's style: name -> outline.
# Sherfield's north face from x -122 to -58 stands 1.5-6 m further north than its mapped parts (LiDAR roofs at
# 17-20 m), and the Sherfield Walkway runs inside it along that edge.
EXTRA_PARTS = {
    "Sherfield Building": [(-122.0, -36.5), (-122.0, -41.5), (-112.0, -42.5), (-100.0, -43.5), (-88.0, -45.0),
                           (-76.0, -47.0), (-64.0, -48.0), (-58.0, -48.8), (-58.0, -41.0), (-90.0, -37.5)],
}

# Street trees seen in Street View that the LiDAR merges into fewer crowns: (start, end, spacing m, height m, crown m)
TREE_ROWS = [
    ((-180.3, -14.4), (-188.9, -85.0), 9.0, 17.0, 4.2),  # Queen's Gate, the plane trees in front of Huxley
]

# OpenStreetMap ways the decks replace: the court's footpaths, its 32 steps, and a timber ramp through the Faculty
# Building's corner that the LiDAR no longer shows
DECK_WAYS = {165484894, 713315218, 713315217, 698340191, 713315215, 165484895}

# Paved squares laid in something other than plain paving: name -> (surface code, colour). From photos (Commons):
# Dangoor Plaza, north of Queen's Tower, is small charcoal concrete blocks in a running bond.
AREA_SURFACE = {
    "Dangoor Plaza": (6, "#7b7a77"),
}
# Paved areas OpenStreetMap does not draw, from Street View: (surface code, colour, outline in the local frame).
# Imperial College Road in front of Queen's Lawn: red-grey block paving with parking bays (Street View, 2016).
EXTRA_SURFACES = [
    (6, "#8f7d73", [(-55.0, 39.6), (24.0, 39.6), (24.0, 47.6), (-55.0, 47.6)]),
]

# Lecture-dash targets are named buildings on campus, minus these (halls of residence are also left out).
NOT_DASH = {"Goethe Institute", "Pepperdine University", "Rector's Residence", "Imperial Innovations", "Ethos Gym",
            "Imperial College Early Years Education Centre"}
ROAD_W = {  # carriageway width (m), has pavements
    "trunk": (14, True), "trunk_link": (8, True), "primary": (13, True), "primary_link": (8, True),
    "secondary": (11, True), "secondary_link": (7, True), "tertiary": (9, True), "unclassified": (8, True),
    "residential": (7.5, True), "living_street": (7, True), "service": (4.5, False), "pedestrian": (5, False),
    "footway": (2.2, False), "path": (2.0, False), "cycleway": (2.2, False), "bridleway": (3.0, False),
    "steps": (2.6, False), "track": (3.0, False),
}
ROAD_CLASS = {  # 0 major, 1 minor, 2 service, 3 pedestrian street, 4 footpath, 5 steps, 6 cycleway, 7 gravel path, 8 Exhibition Road
    "trunk": 0, "trunk_link": 0, "primary": 0, "primary_link": 0, "secondary": 0, "secondary_link": 0,
    "tertiary": 1, "unclassified": 1, "residential": 1, "living_street": 1, "service": 2, "pedestrian": 3,
    "footway": 4, "path": 4, "bridleway": 7, "track": 7, "steps": 5, "cycleway": 6,
}
AREA_KIND = ["park", "grass", "garden", "pitch", "water", "paved", "parking", "wood", "construction", "playground", "track"]
FURN = ["bench", "bin", "postbox", "phonebox", "bikedock", "bikerack", "lamp", "busstop", "drinking", "statue",
        "picnic", "fountain"]
BARRIER = {"wall": 0, "fence": 1, "hedge": 2, "retaining_wall": 3}
FACTS = [  # title-screen captions
    "QUEEN'S TOWER · 287 FEET, 1893",
    "ROYAL ALBERT HALL · OPENED 1871",
    "NATURAL HISTORY MUSEUM · OPENED 1881",
    "EXHIBITION ROAD · NAMED FOR THE GREAT EXHIBITION OF 1851",
    "THE ALBERT MEMORIAL · OPENED 1872",
]


# ---------------------------------------------------------------- helpers
def h01(*parts) -> float:
    """Stable pseudo-random number in [0, 1) from any values."""
    s = "|".join(str(p) for p in parts).encode()
    return int(hashlib.md5(s).hexdigest()[:8], 16) / 0x100000000


def pick(lst, *seed):
    return lst[int(h01(*seed) * len(lst)) % len(lst)]


def parse_len(v):
    if v is None:
        return None
    v = str(v).split(";")[0].strip().lower().replace(",", ".")
    num = re.sub(r"[^0-9.]", "", v)
    if not num or num.count(".") > 1:
        return None
    x = float(num)
    if v.endswith("ft") or v.endswith("'"):
        x *= 0.3048
    return x


def parse_int(v):
    try:
        return int(float(str(v).split(";")[0]))
    except (TypeError, ValueError):
        return None


def area(ring):
    a = 0.0
    for i in range(len(ring)):
        x1, z1 = ring[i]
        x2, z2 = ring[(i + 1) % len(ring)]
        a += x1 * z2 - x2 * z1
    return a / 2


def centroid(ring):
    a = area(ring)
    if abs(a) < 1e-6:
        xs = [p[0] for p in ring]
        zs = [p[1] for p in ring]
        return sum(xs) / len(xs), sum(zs) / len(zs)
    cx = cz = 0.0
    for i in range(len(ring)):
        x1, z1 = ring[i]
        x2, z2 = ring[(i + 1) % len(ring)]
        f = x1 * z2 - x2 * z1
        cx += (x1 + x2) * f
        cz += (z1 + z2) * f
    return cx / (6 * a), cz / (6 * a)


def inside(pt, ring):
    x, z = pt
    c = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, zi = ring[i]
        xj, zj = ring[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi:
            c = not c
        j = i
    return c


def inside_poly(pt, poly):
    """poly = [outer, hole, hole...]"""
    if not inside(pt, poly[0]):
        return False
    return not any(inside(pt, h) for h in poly[1:])


def simplify(ring, tol=0.08):
    """Drop repeated and nearly collinear points from a closed ring (no closing duplicate)."""
    pts = []
    for p in ring:
        if not pts or abs(p[0] - pts[-1][0]) > 0.02 or abs(p[1] - pts[-1][1]) > 0.02:
            pts.append(p)
    if len(pts) > 1 and abs(pts[0][0] - pts[-1][0]) < 0.02 and abs(pts[0][1] - pts[-1][1]) < 0.02:
        pts.pop()
    changed = True
    while changed and len(pts) > 3:
        changed = False
        for i in range(len(pts)):
            a, b, c = pts[i - 1], pts[i], pts[(i + 1) % len(pts)]
            abx, abz = b[0] - a[0], b[1] - a[1]
            acx, acz = c[0] - a[0], c[1] - a[1]
            lac = math.hypot(acx, acz)
            if lac < 1e-6 or abs(abx * acz - abz * acx) / lac < tol:
                pts.pop(i)
                changed = True
                break
    return pts


def seg_dist(px, pz, ax, az, bx, bz):
    dx, dz = bx - ax, bz - az
    L = dx * dx + dz * dz
    t = 0.0 if L < 1e-9 else max(0.0, min(1.0, ((px - ax) * dx + (pz - az) * dz) / L))
    qx, qz = ax + t * dx, az + t * dz
    return math.hypot(px - qx, pz - qz), qx, qz, dx, dz


def obb(ring):
    """Minimum-area oriented box: (cx, cz, angle, length, width) with length along `angle`."""
    best = None
    for i in range(len(ring)):
        x1, z1 = ring[i]
        x2, z2 = ring[(i + 1) % len(ring)]
        ang = math.atan2(z2 - z1, x2 - x1)
        c, s = math.cos(ang), math.sin(ang)
        us = [x * c + z * s for x, z in ring]
        vs = [-x * s + z * c for x, z in ring]
        a = (max(us) - min(us)) * (max(vs) - min(vs))
        if best is None or a < best[0]:
            u0, v0 = (max(us) + min(us)) / 2, (max(vs) + min(vs)) / 2
            best = (a, u0 * c - v0 * s, u0 * s + v0 * c, ang, max(us) - min(us), max(vs) - min(vs))
    _, cx, cz, ang, L, W = best
    if W > L:
        ang += math.pi / 2
        L, W = W, L
    return cx, cz, ang, L, W


class Grid:
    """Bucketed line segments for distance queries."""

    def __init__(self, cell=12.0):
        self.cell = cell
        self.b = {}

    def add(self, a, b, payload=None):
        c = self.cell
        x0, x1 = sorted((a[0], b[0]))
        z0, z1 = sorted((a[1], b[1]))
        for ix in range(int(math.floor(x0 / c)), int(math.floor(x1 / c)) + 1):
            for iz in range(int(math.floor(z0 / c)), int(math.floor(z1 / c)) + 1):
                self.b.setdefault((ix, iz), []).append((a, b, payload))

    def near(self, x, z, r):
        c = self.cell
        seen = set()
        for ix in range(int(math.floor((x - r) / c)), int(math.floor((x + r) / c)) + 1):
            for iz in range(int(math.floor((z - r) / c)), int(math.floor((z + r) / c)) + 1):
                for s in self.b.get((ix, iz), ()):
                    if id(s) not in seen:
                        seen.add(id(s))
                        yield s

    def nearest(self, x, z, r):
        best = None
        for a, b, p in self.near(x, z, r):
            d, qx, qz, dx, dz = seg_dist(x, z, a[0], a[1], b[0], b[1])
            if d <= r and (best is None or d < best[0]):
                best = (d, qx, qz, dx, dz, p)
        return best


class PointGrid:
    def __init__(self, cell=8.0):
        self.cell = cell
        self.b = {}

    def add(self, x, z):
        self.b.setdefault((int(x // self.cell), int(z // self.cell)), []).append((x, z))

    def any_within(self, x, z, r):
        c = self.cell
        for ix in range(int((x - r) // c), int((x + r) // c) + 1):
            for iz in range(int((z - r) // c), int((z + r) // c) + 1):
                for px, pz in self.b.get((ix, iz), ()):
                    if (px - x) ** 2 + (pz - z) ** 2 < r * r:
                        return True
        return False


class PolyIndex:
    """Bucketed polygons for point-in-polygon queries."""

    def __init__(self, cell=40.0):
        self.cell = cell
        self.b = {}

    def add(self, poly, payload=None):
        xs = [p[0] for p in poly[0]]
        zs = [p[1] for p in poly[0]]
        c = self.cell
        item = (poly, payload)
        for ix in range(int(min(xs) // c), int(max(xs) // c) + 1):
            for iz in range(int(min(zs) // c), int(max(zs) // c) + 1):
                self.b.setdefault((ix, iz), []).append(item)

    def hit(self, x, z):
        for poly, payload in self.b.get((int(x // self.cell), int(z // self.cell)), ()):
            if inside_poly((x, z), poly):
                return payload if payload is not None else True
        return None


def rnd(v, k=1):
    return round(v, k)


HOUSE_TYPES = {"house", "terrace", "residential", "apartments", "semidetached_house", "dormitory", "hotel"}


def ring_of_flat(f):
    return [(f[i], f[i + 1]) for i in range(0, len(f), 2)]


def load_lidar(origin, bounds, rings):
    """The LiDAR helper, or None (with a note) when the height maps or the toolkit are missing."""
    if not (LIDAR_DIR / "area.json").exists():
        print("No LiDAR height maps (run tools/fetch_lidar.py): building a flat world")
        return None
    try:
        import sys
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        import warnings
        warnings.filterwarnings("ignore", message=".*GDAL_NODATA.*")
        from lidar import Lidar
        from lidar_world import LidarWorld
    except ImportError as err:
        print(f"LiDAR toolkit missing ({err}); install tools/requirements.txt: building a flat world")
        return None
    lid = Lidar(LIDAR_DIR, origin)
    score, shift = lid.align(rings)
    print(f"  LiDAR: fit {lid.fit_error_m * 1000:.0f} mm, outlines moved {shift} m to match (edge contrast {score:.2f})")
    return LidarWorld(lid, bounds)


def flat(ring, k=1):
    out = []
    for x, z in ring:
        out.append(rnd(x, k))
        out.append(rnd(z, k))
    return out


# ---------------------------------------------------------------- load
def main():
    data = json.loads(SRC.read_text())
    nodes, ways, rels = {}, {}, {}
    for e in data["elements"]:
        store = {"node": nodes, "way": ways, "relation": rels}[e["type"]]
        old = store.get(e["id"])
        if old is None or (e.get("tags") and not old.get("tags")):
            if old is not None and e["type"] == "node" and "lat" not in e:
                e["lat"], e["lon"] = old["lat"], old["lon"]
            store[e["id"]] = e

    origin = FALLBACK_ORIGIN
    for w in ways.values():
        if w.get("tags", {}).get("name") == ORIGIN_NAME:
            pts = [(nodes[n]["lat"], nodes[n]["lon"]) for n in w["nodes"] if n in nodes]
            origin = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
            break
    lat0, lon0 = origin
    kx = math.cos(math.radians(lat0)) * math.pi / 180 * EARTH_R
    kz = math.pi / 180 * EARTH_R

    def proj(lat, lon):
        return ((lon - lon0) * kx, -(lat - lat0) * kz)

    def node_xz(nid):
        n = nodes.get(nid)
        return proj(n["lat"], n["lon"]) if n and "lat" in n else None

    def way_pts(w):
        pts = [node_xz(n) for n in w.get("nodes", [])]
        return [p for p in pts if p is not None]

    def assemble(member_ids):
        segs = [list(ways[i]["nodes"]) for i in member_ids if i in ways and len(ways[i].get("nodes", [])) >= 2]
        rings = []
        while segs:
            cur = segs.pop(0)
            grown = True
            while cur[0] != cur[-1] and grown:
                grown = False
                for i, s in enumerate(segs):
                    if s[0] == cur[-1]:
                        cur = cur + s[1:]
                    elif s[-1] == cur[-1]:
                        cur = cur + s[-2::-1]
                    elif s[-1] == cur[0]:
                        cur = s[:-1] + cur
                    elif s[0] == cur[0]:
                        cur = s[::-1][:-1] + cur
                    else:
                        continue
                    segs.pop(i)
                    grown = True
                    break
            if cur[0] == cur[-1] and len(cur) >= 4:
                rings.append(cur)
        return rings

    def polys_of(el):
        """List of polygons [outer, holes...] in metres (outer CCW-positive, holes negative)."""
        if el["type"] == "way":
            ns = el.get("nodes", [])
            if len(ns) < 4 or ns[0] != ns[-1]:
                return []
            raw = [[node_xz(n) for n in ns]]
            raw_inner = []
        else:
            if el.get("tags", {}).get("type") not in ("multipolygon", "building", None):
                return []
            outer_ids = [m["ref"] for m in el.get("members", []) if m["type"] == "way" and m.get("role") in ("outer", "")]
            inner_ids = [m["ref"] for m in el.get("members", []) if m["type"] == "way" and m.get("role") == "inner"]
            raw = [[node_xz(n) for n in r] for r in assemble(outer_ids)]
            raw_inner = [[node_xz(n) for n in r] for r in assemble(inner_ids)]
        result = []
        holes = []
        for r in raw_inner:
            if any(p is None for p in r):
                continue
            r = simplify(r)
            if len(r) >= 3:
                if area(r) > 0:
                    r.reverse()
                holes.append(r)
        for r in raw:
            if any(p is None for p in r):
                continue
            r = simplify(r)
            if len(r) < 3 or abs(area(r)) < 0.5:
                continue
            if area(r) < 0:
                r.reverse()
            mine = [h for h in holes if inside(h[0], r)]
            result.append([r] + mine)
        return result

    bx0, bz0 = proj(BBOX[2], BBOX[1])  # north-west corner
    bx1, bz1 = proj(BBOX[0], BBOX[3])  # south-east corner

    tagged = [e for e in list(ways.values()) + list(rels.values()) if e.get("tags")]

    # ------------------------------------------------------------ zones (campus + parks)
    campus = []
    zones = []
    for e in tagged:
        t = e["tags"]
        if t.get("amenity") == "university" and "Imperial" in t.get("name", ""):
            campus += polys_of(e)
        if t.get("leisure") == "park" and t.get("name"):
            for p in polys_of(e):
                zones.append({"n": t["name"], "r": flat(p[0], 0)})
    for p in campus:
        zones.insert(0, {"n": "Imperial College London", "r": flat(p[0], 0), "campus": 1})
    campus_idx = PolyIndex(60)
    for p in campus:
        campus_idx.add(p)

    def in_campus(x, z):
        return bool(campus_idx.hit(x, z))

    # ------------------------------------------------------------ buildings
    outlines, parts = [], []
    for e in tagged:
        t = e["tags"]
        if t.get("building:part") not in (None, "no"):
            parts.append(e)
        elif t.get("building") not in (None, "no") and t.get("location") != "underground":
            outlines.append(e)

    landmarks = {}
    skip_ids = set()
    for e in outlines:
        n = e["tags"].get("name", "")
        if n == "Queen's Tower":
            ps = polys_of(e)
            if ps:
                cx, cz, ang, L, W = obb(ps[0][0])
                landmarks["queensTower"] = {"x": rnd(cx, 2), "z": rnd(cz, 2), "a": rnd(ang, 4), "l": rnd(L, 2),
                                            "w": rnd(W, 2), "h": parse_len(e["tags"].get("height")) or 87.5}
                skip_ids.add(e["id"])
        elif n == "Royal Albert Hall":
            ps = polys_of(e)
            if ps:
                ring = ps[0][0]
                cx, cz = centroid(ring)
                # principal axis by second moments
                sxx = sum((x - cx) ** 2 for x, _ in ring)
                szz = sum((z - cz) ** 2 for _, z in ring)
                sxz = sum((x - cx) * (z - cz) for x, z in ring)
                ang = 0.5 * math.atan2(2 * sxz, sxx - szz)
                c, s = math.cos(ang), math.sin(ang)
                us = [abs((x - cx) * c + (z - cz) * s) for x, z in ring]
                vs = [abs(-(x - cx) * s + (z - cz) * c) for x, z in ring]
                landmarks["albertHall"] = {"x": rnd(cx, 2), "z": rnd(cz, 2), "a": rnd(ang, 4),
                                           "rx": rnd(sorted(us)[int(len(us) * 0.9)], 2),
                                           "rz": rnd(sorted(vs)[int(len(vs) * 0.9)], 2)}
                skip_ids.add(e["id"])
    for e in tagged:
        if e["tags"].get("name") == "The Albert Memorial" and e["tags"].get("historic") == "memorial":
            ps = polys_of(e)
            if ps:
                cx, cz, ang, L, W = obb(ps[0][0])
                landmarks["albertMemorial"] = {"x": rnd(cx, 2), "z": rnd(cz, 2), "a": rnd(ang, 4), "l": rnd(L, 2)}

    facade_list, spec_index = [], {}

    def building_record(e, poly, is_part, parent_name=None):
        t = e["tags"]
        btype = t.get("building", "yes") if not is_part else t.get("building", t.get("building:part", "yes"))
        if btype in ("yes", None) and is_part:
            btype = "yes"
        name = t.get("name", "")
        named = NAMED.get(name)
        levels = parse_int(t.get("building:levels"))
        min_level = parse_int(t.get("building:min_level"))
        roof_levels = parse_int(t.get("roof:levels")) or 0
        fh = FLOOR_H.get(btype, 3.5)
        if t.get("tourism") == "museum":
            fh = max(fh, 6.0)
        h = parse_len(t.get("height"))
        if h is None and named and named[1]:
            h = float(named[1])
        if h is None:
            lv = levels if levels is not None else DEFAULT_LEVELS.get(btype, 4)
            h = max(2.5, lv * fh + roof_levels * 2.6)
        min_h = parse_len(t.get("min_height"))
        if min_h is None:
            min_h = (min_level or 0) * fh
        if btype == "roof" or t.get("building:part") == "roof":
            min_h = max(min_h, h - 0.5) if parse_len(t.get("min_height")) is None else min_h
        if h <= min_h + 0.2:
            h = min_h + 0.5
        if levels:
            fh = max(2.6, min(6.5, (h - min_h) / max(1, levels)))

        shape = (t.get("roof:shape") or "flat").lower()
        rs = {"gabled": 1, "hipped": 2, "half-hipped": 2, "pyramidal": 3, "dome": 4, "onion": 4, "round": 4}.get(shape, 0)
        rh = parse_len(t.get("roof:height"))
        if rh is None:
            rh = -1.0
        # colours
        mat = (t.get("building:material") or "").lower()
        cx, cz = centroid(poly[0])
        seed = e["id"]
        fam = None
        if t.get("building:colour") or t.get("colour"):
            wall = t.get("building:colour") or t.get("colour")
            fam = named[0] if named else MAT_FAM.get(mat)
        else:
            if named:
                fam = named[0]
            elif mat in ("brick",):
                fam = "redbrick"
            elif mat in ("stone", "sandstone", "limestone", "granite", "marble"):
                fam = "stone"
            elif mat in ("concrete", "metal", "steel"):
                fam = "concrete"
            elif mat == "glass":
                fam = "glass"
            elif mat in ("plaster", "stucco", "render"):
                fam = "stucco"
            elif t.get("tourism") == "museum" or btype in ("museum", "church", "cathedral", "civic", "public", "government"):
                fam = "stone"
            elif in_campus(cx, cz) and btype not in ("house", "terrace"):
                r = h01("campus", seed)
                fam = "concrete" if r < 0.45 else "stone" if r < 0.7 else "redbrick" if r < 0.85 else "glass"
            elif btype in ("house", "terrace", "residential", "apartments", "semidetached_house", "dormitory", "hotel"):
                r = h01("res", seed)
                fam = "stucco" if r < 0.55 else "redbrick" if r < 0.8 else "stockbrick"
            else:
                r = h01("other", seed)
                fam = "stucco" if r < 0.3 else "stone" if r < 0.55 else "redbrick" if r < 0.8 else "concrete"
            wall = pick(WALLS[fam], "w", seed)
        if t.get("roof:colour"):
            roof = t["roof:colour"]
        elif rs == 4:
            roof = pick(ROOFS["copper"], seed)
        elif rs in (1, 2, 3):
            roof = pick(ROOFS["slate"], "r", seed)
        else:
            roof = pick(ROOFS["flat"], "r", seed)
        win = FACADE.get(fam, 1)
        if btype in NO_WINDOWS or (h - min_h) < 3.5 or t.get("building:part") == "roof":
            win = 0
        if mat == "glass" or (wall in WALLS["glass"]):
            win = 2
        if named and named[2] is not None:
            win = named[2]
        rec = {
            "r": [flat(r) for r in poly],
            "h": rnd(h, 1),
            "c": wall,
            "rc": roof,
            "w": win,
            "f": rnd(fh, 2),
        }
        if min_h > 0.05:
            rec["m"] = rnd(min_h, 1)
        rec["_t"], rec["_id"] = btype, e["id"]
        spec_name = name if name in FACADE_SPECS else parent_name if parent_name in FACADE_SPECS else None
        if spec_name:
            spec = FACADE_SPECS[spec_name]
            if spec_name not in spec_index:
                spec_index[spec_name] = len(facade_list)
                facade_list.append({"name": spec_name, **{k: v for k, v in spec.items() if k not in ("c", "f")}})
            rec["fs"] = spec_index[spec_name]
            rec["w"] = 7
            rec["c"] = spec["c"]
            if spec.get("f"):
                rec["f"] = spec["f"]
        foot = abs(area(poly[0]))
        rec["_house"] = (btype in HOUSE_TYPES and foot < 900) or (btype in ("yes", "roof") and foot < 350 and not in_campus(cx, cz))
        if parse_len(t.get("height")) is not None:
            rec["_hx"] = True
        if rs:
            rec["rs"] = rs
            if rh >= 0:
                rec["rh"] = rnd(rh, 1)
        return rec

    part_polys = []
    for e in parts:
        for p in polys_of(e):
            part_polys.append((p, e))
    part_index = PolyIndex(40)
    for p, e in part_polys:
        c = centroid(p[0])
        part_index.add([[(c[0] - 0.01, c[1] - 0.01), (c[0] + 0.01, c[1] - 0.01), (c[0], c[1] + 0.01)]], (p, e))

    buildings = []
    colliders = []
    labels = []
    dash = []
    entrances = {}
    for nid, n in nodes.items():
        if n.get("tags", {}).get("entrance") and "lat" in n:
            entrances[nid] = (n["tags"]["entrance"], proj(n["lat"], n["lon"]))

    def parts_inside(poly):
        found = []
        xs = [p[0] for p in poly[0]]
        zs = [p[1] for p in poly[0]]
        for p, e in part_polys:
            c = centroid(p[0])
            if min(xs) <= c[0] <= max(xs) and min(zs) <= c[1] <= max(zs) and inside_poly(c, poly):
                found.append((p, e))
        return found

    used_parts = set()
    entrances_out = []
    for e in outlines:
        t = e["tags"]
        for poly in polys_of(e):
            outer = poly[0]
            ar = abs(area(outer))
            ground = parse_len(t.get("min_height")) in (None, 0.0) and not parse_int(t.get("building:min_level"))
            if t.get("building") in ("roof", "carport", "bridge") or t.get("bridge") or t.get("layer", "0").startswith("-"):
                ground = False
            record = building_record(e, poly, False)
            if ground:
                colliders.append({"p": flat(outer), "h": record["h"], "_rec": record})
            name = t.get("name")
            cx, cz = centroid(outer)
            if name:
                rad = max(math.hypot(x - cx, z - cz) for x, z in outer)
                labels.append({"n": name, "x": rnd(cx), "z": rnd(cz), "r": rnd(rad)})
                if (in_campus(cx, cz) and t.get("building") not in ("kindergarten", "garage", "garages", "dormitory")
                        and name not in NOT_DASH and not name.endswith(" Hall") and all(d["n"] != name for d in dash)):
                    # target: a tagged entrance on this outline if there is one, else the edge point nearest Queen's Lawn
                    best = None
                    ids = set(e.get("nodes", [])) if e["type"] == "way" else set()
                    for nid in ids:
                        if nid in entrances:
                            kind, (ex, ez) = entrances[nid]
                            score = 0 if kind == "main" else 1
                            if best is None or score < best[0]:
                                best = (score, ex, ez)
                    if name in ENTRANCE_AT:
                        best = (-1, *ENTRANCE_AT[name])
                    if best is None:
                        bd = None
                        for i in range(len(outer)):
                            a, b = outer[i], outer[(i + 1) % len(outer)]
                            d, qx, qz, _, _ = seg_dist(0, 0, a[0], a[1], b[0], b[1])
                            if bd is None or d < bd[0]:
                                bd = (d, qx, qz)
                        best = (2, bd[1], bd[2])
                    _, tx, tz = best
                    vx, vz = tx - cx, tz - cz
                    L = math.hypot(vx, vz) or 1
                    dash.append({"n": name, "x": rnd(tx + vx / L * 2.5), "z": rnd(tz + vz / L * 2.5)})
                    # the entrance itself, on the wall nearest that point, kept clear of corners (door, canopy, sign)
                    eb = None
                    for i in range(len(outer)):
                        a, b = outer[i], outer[(i + 1) % len(outer)]
                        el = math.hypot(b[0] - a[0], b[1] - a[1])
                        if el < 4.5:
                            continue
                        d, qx, qz, _, _ = seg_dist(tx, tz, a[0], a[1], b[0], b[1])
                        if eb is None or d < eb[0]:
                            eb = (d, a, b, el)
                    if eb:
                        _, a, b, el = eb
                        ux, uz = (b[0] - a[0]) / el, (b[1] - a[1]) / el
                        te = min(max((tx - a[0]) * ux + (tz - a[1]) * uz, 2.3), el - 2.3)
                        entrances_out.append({"n": name, "x": rnd(a[0] + ux * te, 2), "z": rnd(a[1] + uz * te, 2),
                                              "a": rnd(math.atan2(uz, -ux), 4)})
            if e["id"] in skip_ids:
                continue
            inner_parts = parts_inside(poly)
            part_area = sum(abs(area(p[0])) for p, _ in inner_parts)
            for p, pe in inner_parts:
                if pe["id"] not in used_parts:
                    used_parts.add(pe["id"])
                    buildings.append(building_record(pe, p, True, e["tags"].get("name")))
            if not inner_parts or part_area < 0.6 * ar:
                record["_ex"] = [p[0] for p, _ in inner_parts]
                buildings.append(record)
    for p, pe in part_polys:  # parts not inside any outline
        if pe["id"] not in used_parts:
            used_parts.add(pe["id"])
            buildings.append(building_record(pe, p, True))

    # the hand-built landmarks replace whatever OpenStreetMap has inside them
    def in_landmark(ring):
        cx, cz = centroid(ring)
        a = landmarks.get("albertHall")
        if a:
            c, s_ = math.cos(a["a"]), math.sin(a["a"])
            u, v = (cx - a["x"]) * c + (cz - a["z"]) * s_, -(cx - a["x"]) * s_ + (cz - a["z"]) * c
            if (u / a["rx"]) ** 2 + (v / a["rz"]) ** 2 < 1:
                return True
        m = landmarks.get("albertMemorial")
        if m:
            c, s_ = math.cos(m["a"]), math.sin(m["a"])
            u, v = (cx - m["x"]) * c + (cz - m["z"]) * s_, -(cx - m["x"]) * s_ + (cz - m["z"]) * c
            if max(abs(u), abs(v)) < 0.32 * m["l"]:
                return True
        return False

    buildings = [b for b in buildings if not in_landmark(ring_of_flat(b["r"][0]))]
    colliders = [c for c in colliders if not in_landmark(ring_of_flat(c["p"]))
                 or ("albertHall" in landmarks and math.hypot(centroid(ring_of_flat(c["p"]))[0] - landmarks["albertHall"]["x"],
                                                            centroid(ring_of_flat(c["p"]))[1] - landmarks["albertHall"]["z"]) < 20)]

    # ------------------------------------------------------------ LiDAR: ground, heights, roofs, chimneys
    lw = load_lidar((lat0, lon0), (bx0, bz0, bx1, bz1), [ring_of_flat(c["p"]) for c in colliders])
    terrain = None
    chimneys = []
    if lw:
        flats = []
        if "albertMemorial" in landmarks:
            m = landmarks["albertMemorial"]
            flats.append((m["x"], m["z"], m["a"], 0.33 * m["l"], 10.0))
        terrain, blob = lw.make_terrain(flats=flats)
        TERRAIN_OUT.parent.mkdir(parents=True, exist_ok=True)
        TERRAIN_OUT.write_bytes(blob)
        shaped = {}

        def shape(rec):
            if id(rec) not in shaped:
                towers = lw.shape_building(rec, rec.get("_ex", ()))
                if rec.pop("_sloped", False) and rec["rc"] in ROOFS["flat"]:
                    rec["rc"] = pick(ROOFS["slate"], "r", rec["_id"])
                shaped[id(rec)] = towers
            return shaped[id(rec)]

        extra = []
        for rec in buildings:
            extra += shape(rec)
        buildings += extra
        for c in list(colliders):
            rec = c["_rec"]
            towers = shape(rec)
            c["b"], c["h"] = rec["b"], rnd(rec["h"], 1)
            for tw in towers:
                colliders.append({"p": tw["r"][0], "b": tw["b"], "h": tw["h"], "_rec": tw})
        chimneys = lw.chimneys(buildings)
        print(f"  LiDAR: ground {terrain['nx']} x {terrain['nz']} points every {terrain['step']:.0f} m, "
              f"{len(extra)} taller blocks, {sum(1 for b in buildings if b.get('rs') in (2, 5))} sloped roofs, "
              f"{len(chimneys) // 5} chimney stacks")
    for c in colliders:
        c.pop("_rec", None)

    # ------------------------------------------------------------ roads
    roads = []
    walkways = []
    road_at_node = {}  # node id -> (direction, width, class) of the road through it
    road_grid = Grid(12)
    names = []
    name_idx = {}

    def nid_of(name):
        if name not in name_idx:
            name_idx[name] = len(names)
            names.append(name)
        return name_idx[name]

    for w in ways.values():
        t = w.get("tags", {})
        hw = t.get("highway")
        if hw not in ROAD_W or t.get("area") == "yes" or w["id"] in DECK_WAYS:
            continue
        layer = t.get("layer", "0")
        if t.get("tunnel") in ("yes", "culvert") or layer.startswith("-") or t.get("indoor") or t.get("level", "0") not in ("0", ""):
            continue
        if hw in ("footway", "path", "pedestrian") and layer in ("1", "2", "3") and (t.get("bridge") or t.get("covered") == "yes"):
            # a raised walkway (Sherfield Walkway, the Dalby Court bridges): drawn as a deck, not on the ground
            wpts = way_pts(w)
            if len(wpts) >= 2:
                walkways.append({"p": flat(wpts), "l": int(layer), "c": 1 if t.get("covered") == "yes" or "Walkway" in t.get("name", "") else 0,
                                 "n": t.get("name", "")})
            continue
        pts = way_pts(w)
        if len(pts) < 2:
            continue
        width, pave = ROAD_W[hw]
        cls = ROAD_CLASS[hw]
        name = t.get("name", "")
        if name == "Exhibition Road":
            cls, width, pave = 8, 16.0, False
        surf = t.get("surface", "")
        if cls == 4 and surf in ("gravel", "fine_gravel", "compacted", "dirt", "ground", "unpaved"):
            cls = 7
        if t.get("width"):
            wv = parse_len(t["width"])
            if wv and 1 <= wv <= 30:
                width = wv
        if t.get("sidewalk") in ("no", "none"):
            pave = False
        rec = {"k": cls, "w": width, "p": flat(pts)}
        if pave:
            rec["s"] = 1
        # what it's made of, when OpenStreetMap says (see SURF in web/src/geom.js): setts, paving, gravel
        su = {"asphalt": 1, "concrete": 1, "sett": 6, "cobblestone": 6, "unhewn_cobblestone": 6, "paving_stones": 2,
              "gravel": 4, "fine_gravel": 4, "compacted": 4, "pebblestone": 4}.get(surf)
        if su:
            rec["u"] = su
        if name:
            rec["n"] = nid_of(name)
        roads.append(rec)
        for i in range(len(pts) - 1):
            road_grid.add(pts[i], pts[i + 1], (cls, width, rec.get("n")))
        if cls in (0, 1, 2, 8):
            ids = [nid for nid in w.get("nodes", []) if node_xz(nid) is not None]
            for k, nid in enumerate(ids):
                a = node_xz(ids[max(0, k - 1)])
                b = node_xz(ids[min(len(ids) - 1, k + 1)])
                if a != b:
                    road_at_node.setdefault(nid, (math.atan2(b[1] - a[1], b[0] - a[0]), width, cls))

    # ------------------------------------------------------------ hand-built gateways on Prince Consort Road
    # OpenStreetMap has no entrance nodes for these, so use the middle of each building's long front facing the road
    def frontage(building, road, key, min_len=20):
        segs = [(rr["p"], rr["w"]) for rr in roads if rr.get("n") is not None and names[rr["n"]] == road]
        for e in outlines:
            if e["tags"].get("name") != building:
                continue
            for poly in polys_of(e):
                ring = poly[0]
                best = None
                for i in range(len(ring)):
                    (ax, az), (bx, bz) = ring[i], ring[(i + 1) % len(ring)]
                    L = math.hypot(bx - ax, bz - az)
                    mx, mz = (ax + bx) / 2, (az + bz) / 2
                    near = min((seg_dist(mx, mz, pp[k], pp[k + 1], pp[k + 2], pp[k + 3])[:3] for pp, _ in segs for k in range(0, len(pp) - 2, 2)), default=(99, mx, mz))
                    d, qx, qz = near
                    nx, nz = (bz - az) / L, -(bx - ax) / L  # outward normal of a positive-area ring
                    facing = (qx - mx) * nx + (qz - mz) * nz > 0  # the wall looks onto the road
                    if d < 25 and facing and L > min_len and (best is None or L > best[0]):
                        best = (L, mx, mz, nx, nz)
                if best:
                    _, mx, mz, nx, nz = best
                    landmarks[key] = {"x": rnd(mx, 2), "z": rnd(mz, 2), "a": rnd(math.atan2(nx, nz), 4)}
            break

    frontage("Royal School of Mines", "Prince Consort Road", "rsmEntrance")
    frontage("Beit Hall", "Prince Consort Road", "beitGate", 12)

    # ------------------------------------------------------------ pedestrian crossings on roads
    # kind 0: zebra (stripes, zigzags, Belisha beacons); 1: lights (studs and zigzags); 2: studs only; 3: plain stripes
    crossings = []
    for nid, n in nodes.items():
        t = n.get("tags", {})
        if (t.get("highway") != "crossing" and not t.get("crossing")) or nid not in road_at_node:
            continue
        c, ref, marks = t.get("crossing", ""), t.get("crossing_ref", ""), t.get("crossing:markings", "")
        if c in ("unmarked", "no") or marks in ("no", "surface"):
            continue
        if ref == "zebra" or marks == "zebra" or c == "zebra":
            kind = 0
        elif c == "traffic_signals" or ref in ("pelican", "puffin", "toucan", "pegasus"):
            kind = 1
        elif marks == "dots":
            kind = 2
        elif c == "marked" or marks in ("yes", "lines"):
            kind = 3
        else:
            continue
        ang, width, cls = road_at_node[nid]
        x, z = node_xz(nid)
        crossings.extend([rnd(x), rnd(z), rnd(ang, 3), rnd(width, 1), kind])

    # ------------------------------------------------------------ areas
    areas = []
    area_polys = {k: [] for k in AREA_KIND}
    for e in tagged:
        t = e["tags"]
        kind = None
        if t.get("leisure") == "park":
            kind = "park"
        elif t.get("landuse") in ("grass", "greenery", "recreation_ground", "village_green", "meadow") or t.get("natural") == "grassland":
            kind = "grass"
        elif t.get("leisure") == "garden" or t.get("landuse") == "flowerbed":
            kind = "garden"
        elif t.get("leisure") == "pitch":
            kind = "pitch"
        elif t.get("natural") == "water" or t.get("water") or t.get("leisure") == "swimming_area":
            kind = "water"
        elif (t.get("highway") == "pedestrian" and t.get("area") == "yes") or t.get("area:highway") or t.get("place") == "square" or t.get("man_made") == "courtyard":
            kind = "paved"
        elif t.get("amenity") == "parking" and t.get("parking", "surface") == "surface":
            kind = "parking"
        elif t.get("natural") == "wood" or t.get("landuse") == "forest":
            kind = "wood"
        elif t.get("landuse") == "construction":
            kind = "construction"
        elif t.get("leisure") == "playground":
            kind = "playground"
        elif t.get("leisure") == "track":
            kind = "track"
        if not kind:
            continue
        special = AREA_SURFACE.get(t.get("name")) if kind == "paved" else None
        for p in polys_of(e):
            rec = {"k": AREA_KIND.index(kind), "r": [flat(r) for r in p]}
            if special:
                rec["u"], rec["c"] = special  # laid in its own material, over the paths that cross it
            areas.append(rec)
            area_polys[kind].append(p)
            if t.get("name") and kind in ("park", "grass", "paved", "garden", "water"):
                cx, cz = centroid(p[0])
                rad = max(math.hypot(x - cx, z - cz) for x, z in p[0])
                if rad < 400:
                    labels.append({"n": t["name"], "x": rnd(cx), "z": rnd(cz), "r": rnd(rad)})

    # ------------------------------------------------------------ barriers
    barriers = []
    for w in ways.values():
        t = w.get("tags", {})
        b = t.get("barrier")
        if b not in BARRIER:
            continue
        pts = way_pts(w)
        if len(pts) >= 2:
            barriers.append({"k": BARRIER[b], "p": flat(pts)})

    # ------------------------------------------------------------ obstacles index for scattering
    bld_index = PolyIndex(30)
    for b in buildings:
        ring = [(b["r"][0][i], b["r"][0][i + 1]) for i in range(0, len(b["r"][0]), 2)]
        bld_index.add([ring])
    for c in colliders:
        ring = [(c["p"][i], c["p"][i + 1]) for i in range(0, len(c["p"]), 2)]
        bld_index.add([ring])
    water_index = PolyIndex(60)
    for p in area_polys["water"]:
        water_index.add(p)

    def blocked(x, z, clear=2.5):
        if bld_index.hit(x, z) or water_index.hit(x, z):
            return True
        for a, b, (cls, width, _) in road_grid.near(x, z, width_max + clear):
            d = seg_dist(x, z, a[0], a[1], b[0], b[1])[0]
            if d < width / 2 + (4.0 if cls in (0, 1) else 0) + clear:
                return True
        return False

    width_max = 20.0

    # ------------------------------------------------------------ trees
    trees = []
    tree_pts = PointGrid(8)

    def in_tree_range(x, z):
        return bx0 - 600 <= x <= bx1 + 600 and bz0 - 600 <= z <= bz1 + 600

    if lw:  # real trees where the LiDAR reaches; OpenStreetMap and scattered ones only beyond it
        rings = [[ring_of_flat(f) for f in b["r"]] for b in buildings] + [[ring_of_flat(c["p"])] for c in colliders]
        found = lw.trees(rings, lambda x, z: in_tree_range(x, z) and not water_index.hit(x, z))
        trees.extend(found)
        for i in range(0, len(found), 4):
            tree_pts.add(found[i], found[i + 1])
        print(f"  LiDAR: {len(found) // 4} trees")

    def add_tree(x, z, h=None, crown=None, seed=0):
        if not in_tree_range(x, z):
            return
        if lw and lw.covers(x, z)[0]:
            return
        if h is None:
            h = 11 + 9 * h01("th", seed, x, z)
        if crown is None:
            crown = 3.2 + 2.6 * h01("tc", seed, x, z)
        trees.extend([rnd(x), rnd(z), rnd(h), rnd(crown)])
        tree_pts.add(x, z)

    for n in nodes.values():
        t = n.get("tags", {})
        if t.get("natural") == "tree" and "lat" in n:
            x, z = proj(n["lat"], n["lon"])
            hh = parse_len(t.get("height"))
            cr = parse_len(t.get("diameter_crown"))
            add_tree(x, z, hh if hh and 3 < hh < 45 else None, cr / 2 if cr and 2 < cr < 30 else None, n["id"])
    for w in ways.values():
        if w.get("tags", {}).get("natural") == "tree_row":
            pts = way_pts(w)
            for i in range(len(pts) - 1):
                (ax, az), (bx, bz) = pts[i], pts[i + 1]
                L = math.hypot(bx - ax, bz - az)
                k = max(1, int(L // 9))
                for j in range(k + 1):
                    x, z = ax + (bx - ax) * j / k, az + (bz - az) * j / k
                    if not tree_pts.any_within(x, z, 5):
                        add_tree(x, z, seed=w["id"])
    scatter = {"park": (15, 0.42), "garden": (10, 0.5), "wood": (7, 0.85)}
    for kind, (step, prob) in scatter.items():
        for poly in area_polys[kind]:
            xs = [p[0] for p in poly[0]]
            zs = [p[1] for p in poly[0]]
            x0, x1 = max(min(xs), bx0 - 400), min(max(xs), bx1 + 400)
            z0, z1 = max(min(zs), bz0 - 400), min(max(zs), bz1 + 400)
            gx = x0
            while gx < x1:
                gz = z0
                while gz < z1:
                    if h01(kind, gx, gz) < prob:
                        x = gx + (h01("jx", gx, gz) - 0.5) * step * 0.9
                        z = gz + (h01("jz", gx, gz) - 0.5) * step * 0.9
                        if inside_poly((x, z), poly) and not tree_pts.any_within(x, z, step * 0.45) and not blocked(x, z, 2.0):
                            add_tree(x, z, seed=kind)
                    gz += step
                gx += step

    # ------------------------------------------------------------ furniture
    furn = []

    def add_furn(kind, x, z, ang=0.0):
        furn.extend([FURN.index(kind), rnd(x), rnd(z), rnd(ang, 2)])

    def facing_path(x, z):
        hit = road_grid.nearest(x, z, 8)
        if not hit:
            return 0.0
        _, qx, qz, _, _, _ = hit
        return math.atan2(qx - x, qz - z)

    for n in nodes.values():
        t = n.get("tags", {})
        if "lat" not in n or not t:
            continue
        x, z = proj(n["lat"], n["lon"])
        a = t.get("amenity")
        kind = None
        if a == "bench":
            kind = "bench"
        elif a in ("waste_basket", "recycling"):
            kind = "bin"
        elif a == "post_box":
            kind = "postbox"
        elif a == "telephone":
            kind = "phonebox"
        elif a == "bicycle_rental":
            kind = "bikedock"
        elif a == "bicycle_parking":
            kind = "bikerack"
        elif a in ("drinking_water",):
            kind = "drinking"
        elif a == "fountain":
            kind = "fountain"
        elif t.get("highway") == "street_lamp":
            kind = "lamp"
        elif t.get("highway") == "bus_stop":
            kind = "busstop"
        elif t.get("leisure") == "picnic_table":
            kind = "picnic"
        elif t.get("tourism") == "artwork" and t.get("artwork_type", "statue") in ("statue", "sculpture", "bust"):
            kind = "statue"
        elif t.get("historic") == "memorial" and t.get("memorial") in ("statue", "bust"):
            kind = "statue"
        if kind:
            add_furn(kind, x, z, facing_path(x, z) if kind in ("bench", "busstop", "phonebox", "bikedock", "picnic") else 0.0)

    # street lamps along roads and park paths (OpenStreetMap has very few mapped here)
    lamp_pts = PointGrid(10)
    for r in roads:
        if r["k"] not in (0, 1, 3, 4, 7, 8) or (r["k"] == 3 and not in_campus(*ring_of_flat(r["p"])[0])):
            continue
        if r["k"] == 3:
            r = dict(r, k=4)  # campus pedestrian streets: lamps like campus paths
        pts = [(r["p"][i], r["p"][i + 1]) for i in range(0, len(r["p"]), 2)]
        spacing = 30 if r["k"] in (0, 1, 8) else 34
        if r["k"] in (4, 7):
            mid = pts[len(pts) // 2]
            on_campus = in_campus(*mid)
            if not on_campus and not any(inside_poly(mid, p) for p in area_polys["park"]):
                continue
            if on_campus:
                spacing = 20  # campus paths are lit more closely
        offset = r["w"] / 2 + (1.4 if r["k"] in (0, 1) else 0.9)
        carry = spacing * 0.5
        side = 1
        for i in range(len(pts) - 1):
            (ax, az), (bx, bz) = pts[i], pts[i + 1]
            L = math.hypot(bx - ax, bz - az)
            if L < 1e-3:
                continue
            ux, uz = (bx - ax) / L, (bz - az) / L
            d = carry
            while d < L:
                x = ax + ux * d + uz * offset * side
                z = az + uz * d - ux * offset * side
                if not lamp_pts.any_within(x, z, 12) and not bld_index.hit(x, z):
                    add_furn("lamp", x, z, math.atan2(-uz * side, ux * side))  # arm points at the road
                    lamp_pts.add(x, z)
                side = -side if r["k"] in (0, 1, 8) else side
                d += spacing
            carry = d - L

    # street tree rows (TREE_ROWS), skipping places the LiDAR already has a tree
    for (ax, az), (bx, bz), step, th, cr in TREE_ROWS:
        n = int(math.hypot(bx - ax, bz - az) // step)
        for k in range(n + 1):
            x, z = ax + (bx - ax) * k / n, az + (bz - az) * k / n
            if all(math.hypot(trees[i] - x, trees[i + 1] - z) > 4.5 for i in range(0, len(trees), 4)):
                trees.extend([rnd(x), rnd(z), rnd(th + (k % 3) * 0.8), rnd(cr + (k % 2) * 0.4)])

    # paved areas OpenStreetMap leaves out (EXTRA_SURFACES), laid like the named squares
    for su, colour, ring in EXTRA_SURFACES:
        areas.append({"k": AREA_KIND.index("paved"), "r": [flat(ring)], "u": su, "c": colour})

    # parts the outlines leave out (EXTRA_PARTS): a copy of one of the building's own parts, with the new outline
    for name, ring in EXTRA_PARTS.items():
        fi = spec_index.get(name)
        like = next((b for b in buildings if fi is not None and b.get("fs") == fi), None)
        if like:
            rec = {k: v for k, v in like.items() if not k.startswith("_")}
            rec["r"] = [flat(ring)]
            buildings.append(rec)
            colliders.append({"p": flat(ring), "h": rec["h"], "b": rec.get("b", 0)})

    # ------------------------------------------------------------ write
    for b in buildings:
        for k in [k for k in b if k.startswith("_")]:
            del b[k]
    credits = "© OpenStreetMap contributors"
    if lw:
        credits += " · © Environment Agency copyright and/or database right"
    world = {
        "v": 1,
        "origin": [lat0, lon0],
        "bounds": [rnd(bx0), rnd(bz0), rnd(bx1), rnd(bz1)],
        "facts": FACTS,
        "landmarks": landmarks,
        "zones": zones,
        "buildings": buildings,
        "colliders": colliders,
        "roads": roads,
        "names": names,
        "areas": areas,
        "barriers": barriers,
        "trees": trees,
        "furnitureKinds": FURN,
        "furniture": furn,
        "labels": labels,
        "dash": sorted(dash, key=lambda d: d["n"]),
        "credits": credits,
    }
    world["crossings"] = crossings
    # ventilation stacks rise above the building's highest roof
    for i, f in enumerate(facade_list):
        if f.get("stacks"):
            # the highest roof that covers a good area (not a small plant room)
            tops = [b.get("b", 0) + b["h"] for b in buildings
                    if b.get("fs") == i and abs(area(ring_of_flat(b["r"][0]))) > 400]
            if tops:
                f["stTop"] = rnd(max(tops) + f.get("sh", 6), 1)
    world["facades"] = facade_list
    world["walkways"] = walkways
    # raised decks, at the level the LiDAR surface shows inside them
    decks = []
    for name, spec in DECKS.items():
        y = 4.0
        if lw:
            ring = spec["solid"][0]
            xs = [p[0] for p in ring]
            zs = [p[1] for p in ring]
            px, pz = [], []
            for gx in range(int(min(xs)), int(max(xs)) + 1):
                for gz in range(int(min(zs)), int(max(zs)) + 1):
                    if inside((gx + 0.5, gz + 0.5), ring):
                        px.append(gx + 0.5)
                        pz.append(gz + 0.5)
            import numpy as np
            v = lw.lid.sample("lz", np.array(px), np.array(pz)) - lw.datum
            v = v[np.isfinite(v)]
            y = float(np.median(v[np.abs(v - np.median(v)) < 1.0]))
        decks.append({"n": name, "y": rnd(y, 2), "s": [flat(r, 2) for r in spec["solid"]], "b": [flat(r, 2) for r in spec["bridge"]]})
        print(f"  deck {name}: {y:.2f} m")
    world["decks"] = decks
    # An entrance is placed on the building's outline, but some buildings are drawn from their parts instead, and
    # their walls can stand a few metres behind it (Blackett's north front is 4 m behind its outline). Move each
    # entrance onto the nearest drawn wall that runs the same way, so the door sits on the building.
    for en in entrances_out:
        ca, sa = math.cos(en["a"]), math.sin(en["a"])
        best = None
        for b in buildings:
            if b.get("m", 0) > 0.5 or b["h"] < 3:
                continue
            ring = ring_of_flat(b["r"][0])
            if abs(ring[0][0] - en["x"]) > 200 or abs(ring[0][1] - en["z"]) > 200:
                continue
            for i in range(len(ring)):
                a, c = ring[i], ring[(i + 1) % len(ring)]
                el = math.hypot(c[0] - a[0], c[1] - a[1])
                if el < 4.5 or abs((c[0] - a[0]) / el * ca - (c[1] - a[1]) / el * sa) < 0.95:
                    continue
                d, qx, qz, _, _ = seg_dist(en["x"], en["z"], a[0], a[1], c[0], c[1])
                if best is None or d < best[0]:
                    best = (d, qx, qz)
        if best and 0.3 < best[0] < 8:
            en["x"], en["z"] = rnd(best[1], 2), rnd(best[2], 2)
    world["entrances"] = sorted(entrances_out, key=lambda d: d["n"])
    if terrain:
        world["terrain"] = terrain
        world["chimneys"] = chimneys
    OUT.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(world, separators=(",", ":"))
    OUT.write_text(text)
    print(f"Wrote {OUT.relative_to(ROOT)} ({len(text) / 1e6:.2f} MB)")
    print(f"  origin {lat0:.6f}, {lon0:.6f}; bounds x {bx0:.0f}..{bx1:.0f} z {bz0:.0f}..{bz1:.0f}")
    print(f"  buildings {len(buildings)} (colliders {len(colliders)}), roads {len(roads)}, areas {len(areas)}, "
          f"barriers {len(barriers)}, trees {len(trees) // 4}, furniture {len(furn) // 4}, labels {len(labels)}, "
          f"lecture-dash targets {len(dash)}, crossings {len(crossings) // 5}")
    print(f"  landmarks: {', '.join(landmarks) or 'none'}")
    if not terrain and TERRAIN_OUT.exists():
        TERRAIN_OUT.unlink()


if __name__ == "__main__":
    main()

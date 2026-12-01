#!/usr/bin/env python3
"""Download Environment Agency LiDAR height maps for the game area (1 m resolution, Open Government Licence).

Run from the imperial-simulator folder with the toolkit (see tools/requirements.txt):

    .venv.nosync/bin/python tools/fetch_lidar.py

Writes three GeoTIFFs to data/raw/lidar.nosync/ (not synced to iCloud, not committed):
  dtm.tif   bare ground
  fz.tif    first-return surface: tops of roofs and trees
  lz.tif    last-return surface: where the laser got through tree canopies
Credit: © Environment Agency copyright and/or database right. All rights reserved.
"""
import json
import os
import ssl
import sys
import urllib.request
from pathlib import Path

import pyproj

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "raw" / "lidar.nosync"
BBOX = (51.4925, -0.1830, 51.5050, -0.1680)  # south, west, north, east (same as fetch_osm.py)
MARGIN = 300  # metres of extra ground around the game area

BASE = "https://environment.data.gov.uk/spatialdata"
LAYERS = {
    "dtm": ("lidar-composite-digital-terrain-model-dtm-1m", "13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m"),
    "fz": ("lidar-composite-digital-surface-model-first-return-dsm-1m", "df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb__Lidar_Composite_Elevation_FZ_DSM_1m"),
    "lz": ("lidar-composite-digital-surface-model-last-return-dsm-1m", "9ba4d5ac-d596-445a-9056-dae3ddec0178__Lidar_Composite_Elevation_LZ_DSM_1m"),
}


def ssl_context():
    ctx = ssl.create_default_context()
    if ctx.cert_store_stats().get("x509_ca", 0) == 0 and os.path.exists("/etc/ssl/cert.pem"):
        ctx.load_verify_locations(cafile="/etc/ssl/cert.pem")
    return ctx


def bng_box():
    """The game area in British National Grid metres, with a margin, rounded outwards."""
    pyproj.network.set_network_enabled(True)  # use the Ordnance Survey OSTN15 grid for sub-metre accuracy
    tr = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:27700", always_xy=True)
    s, w, n, e = BBOX
    xs, ys = zip(*(tr.transform(lon, lat) for lat in (s, n) for lon in (w, e)))
    x0, x1 = int(min(xs)) - MARGIN, int(max(xs)) + MARGIN + 1
    y0, y1 = int(min(ys)) - MARGIN, int(max(ys)) + MARGIN + 1
    return x0, y0, x1, y1


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    x0, y0, x1, y1 = bng_box()
    print(f"Area: E {x0}..{x1}, N {y0}..{y1} ({x1 - x0} x {y1 - y0} m)")
    for name, (service, coverage) in LAYERS.items():
        url = (f"{BASE}/{service}/wcs?service=WCS&version=2.0.1&request=GetCoverage&CoverageId={coverage}"
               f"&format=image/tiff&subset=E({x0},{x1})&subset=N({y0},{y1})")
        req = urllib.request.Request(url, headers={"User-Agent": "campus-simulator-world-builder/0.1"})
        with urllib.request.urlopen(req, timeout=300, context=ssl_context()) as resp:
            data = resp.read()
        if not data.startswith((b"II*\x00", b"MM\x00*")):
            print(f"{name}: unexpected answer: {data[:300]!r}")
            return 1
        (OUT / f"{name}.tif").write_bytes(data)
        print(f"{name}: {len(data) / 1e6:.1f} MB")
    (OUT / "area.json").write_text(json.dumps({"x0": x0, "y0": y0, "x1": x1, "y1": y1, "crs": "EPSG:27700"}))
    print(f"Saved to {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

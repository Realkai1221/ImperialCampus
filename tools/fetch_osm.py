#!/usr/bin/env python3
"""Download OpenStreetMap data for South Kensington from the Overpass API.

Run from the imperial-simulator folder:

    python3 tools/fetch_osm.py

Writes data/raw/osm.json (about 10-20 MB). Only the Python standard library is used.
"""
import json
import os
import ssl
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "raw" / "osm.json"

# south, west, north, east. Covers the South Kensington campus, the museums, the Royal Albert Hall,
# South Kensington station and the south edge of Kensington Gardens / Hyde Park.
BBOX = (51.4925, -0.1830, 51.5050, -0.1680)

QUERY = """
[out:json][timeout:180][bbox:{s},{w},{n},{e}];
(
  nwr["building"];
  nwr["building:part"];
  way["highway"];
  nwr["area:highway"];
  nwr["landuse"];
  nwr["leisure"];
  nwr["natural"];
  nwr["amenity"];
  nwr["man_made"];
  nwr["tourism"];
  nwr["historic"];
  nwr["place"];
  way["barrier"];
  node["highway"~"^(street_lamp|bus_stop|traffic_signals|crossing|give_way|stop)$"];
  node["crossing"];
  node["entrance"];
);
out body;
>;
out skel qt;
"""

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]


def ssl_context() -> ssl.SSLContext:
    """Python from python.org on macOS ships without root certificates; fall back to the system bundle."""
    ctx = ssl.create_default_context()
    if ctx.cert_store_stats().get("x509_ca", 0) == 0:
        for bundle in ("/etc/ssl/cert.pem", "/opt/homebrew/etc/ca-certificates/cert.pem"):
            if os.path.exists(bundle):
                ctx.load_verify_locations(cafile=bundle)
                break
    return ctx


def main() -> int:
    s, w, n, e = BBOX
    query = QUERY.format(s=s, w=w, n=n, e=e)
    body = urllib.parse.urlencode({"data": query}).encode()
    for url in ENDPOINTS:
        for attempt in range(3):
            try:
                print(f"Asking {url} (try {attempt + 1}) ...", flush=True)
                req = urllib.request.Request(
                    url, data=body, headers={"User-Agent": "campus-simulator-world-builder/0.1"}
                )
                with urllib.request.urlopen(req, timeout=240, context=ssl_context()) as resp:
                    raw = resp.read()
                data = json.loads(raw)
                OUT.parent.mkdir(parents=True, exist_ok=True)
                OUT.write_bytes(raw)
                counts = {}
                for el in data.get("elements", []):
                    counts[el["type"]] = counts.get(el["type"], 0) + 1
                print(f"Saved {OUT.relative_to(ROOT)} ({len(raw) / 1e6:.1f} MB): {counts}")
                return 0
            except Exception as exc:  # network errors, rate limits, bad JSON
                print(f"  failed: {exc}", flush=True)
                time.sleep(5 * (attempt + 1))
    print("Could not download OpenStreetMap data. Check the internet connection and try again.")
    return 1


if __name__ == "__main__":
    sys.exit(main())

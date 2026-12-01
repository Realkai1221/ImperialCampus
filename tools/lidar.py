"""Reads the Environment Agency LiDAR height maps (see fetch_lidar.py) in the game's local coordinates.

Local coordinates are metres from the world origin (Queen's Tower): +x east, +z south. The LiDAR grids are in
British National Grid (EPSG:27700); over 2 km the mapping between the two is affine to within millimetres, so it
is fitted once with pyproj and then applied with numpy.
"""
import json
import math
from pathlib import Path

import numpy as np
import pyproj
import tifffile

EARTH_R = 6378137.0
NODATA_BELOW = -1000.0


class Lidar:
    def __init__(self, folder: Path, origin):
        self.folder = Path(folder)
        area = json.loads((self.folder / "area.json").read_text())
        self.grids = {}
        for name in ("dtm", "fz", "lz"):
            with tifffile.TiffFile(self.folder / f"{name}.tif") as tif:
                page = tif.pages[0]
                arr = page.asarray().astype(np.float32)
                tags = {t.name: t.value for t in page.tags.values()}
            if "ModelTransformationTag" in tags:  # 4x4 matrix: E = a*col + d, N = f*row + h
                m = tags["ModelTransformationTag"]
                self.left, self.top, self.sx, self.sy = float(m[3]), float(m[7]), float(m[0]), -float(m[5])
            else:
                tie, scale = tags["ModelTiepointTag"], tags["ModelPixelScaleTag"]
                self.left, self.top, self.sx, self.sy = float(tie[3]), float(tie[4]), float(scale[0]), float(scale[1])
            arr[arr < NODATA_BELOW] = np.nan
            self.grids[name] = arr
        self.area = area
        self.shape = self.grids["dtm"].shape
        self._fill_holes()
        # affine map local (x, z) -> BNG (E, N), fitted on a grid of points
        pyproj.network.set_network_enabled(True)
        tr = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:27700", always_xy=True)
        lat0, lon0 = origin
        kx = math.cos(math.radians(lat0)) * math.pi / 180 * EARTH_R
        kz = math.pi / 180 * EARTH_R
        pts = [(x, z) for x in np.linspace(-1200, 1200, 7) for z in np.linspace(-1200, 1200, 7)]
        lons = [lon0 + x / kx for x, _ in pts]
        lats = [lat0 - z / kz for _, z in pts]
        E, N = tr.transform(lons, lats)
        M = np.array([[x, z, 1.0] for x, z in pts])
        self.ae, *_ = np.linalg.lstsq(M, np.array(E), rcond=None)
        self.an, *_ = np.linalg.lstsq(M, np.array(N), rcond=None)
        resid = max(np.abs(M @ self.ae - E).max(), np.abs(M @ self.an - N).max())
        self.fit_error_m = float(resid)
        self.shift = (0.0, 0.0)  # extra (dx, dz) correction found by align()

    def _fill_holes(self):
        """Fill small gaps (water, glass roofs) in each grid with the nearest valid value."""
        from scipy import ndimage
        for name, arr in self.grids.items():
            bad = np.isnan(arr)
            if bad.any():
                idx = ndimage.distance_transform_edt(bad, return_distances=False, return_indices=True)
                self.grids[name] = arr[tuple(idx)]

    # ---------------------------------------------------------------- coordinates
    def to_pixel(self, x, z):
        """Local metres -> fractional (col, row) of the grid, pixel centres at integers."""
        x = np.asarray(x, dtype=np.float64) + self.shift[0]
        z = np.asarray(z, dtype=np.float64) + self.shift[1]
        E = self.ae[0] * x + self.ae[1] * z + self.ae[2]
        N = self.an[0] * x + self.an[1] * z + self.an[2]
        col = (E - self.left) / self.sx - 0.5
        row = (self.top - N) / self.sy - 0.5
        return col, row

    def sample(self, name, x, z):
        """Bilinear height (metres above sea level) at local points."""
        g = self.grids[name]
        col, row = self.to_pixel(x, z)
        h, w = g.shape
        c0 = np.clip(np.floor(col).astype(int), 0, w - 2)
        r0 = np.clip(np.floor(row).astype(int), 0, h - 2)
        fc = np.clip(col - c0, 0, 1)
        fr = np.clip(row - r0, 0, 1)
        top = g[r0, c0] * (1 - fc) + g[r0, c0 + 1] * fc
        bot = g[r0 + 1, c0] * (1 - fc) + g[r0 + 1, c0 + 1] * fc
        return top * (1 - fr) + bot * fr

    def cells_in(self, ring, inset=0.0):
        """Grid indices (rows, cols) whose centres lie inside a local ring [(x, z), ...] shrunk by `inset` metres."""
        ring = np.asarray(ring, dtype=np.float64)
        col, row = self.to_pixel(ring[:, 0], ring[:, 1])
        c0, c1 = int(math.floor(col.min())), int(math.ceil(col.max()))
        r0, r1 = int(math.floor(row.min())), int(math.ceil(row.max()))
        h, w = self.shape
        c0, r0 = max(c0, 0), max(r0, 0)
        c1, r1 = min(c1, w - 1), min(r1, h - 1)
        if c1 < c0 or r1 < r0:
            return np.array([], int), np.array([], int)
        cc, rr = np.meshgrid(np.arange(c0, c1 + 1), np.arange(r0, r1 + 1))
        px, py = cc.ravel().astype(np.float64), rr.ravel().astype(np.float64)
        inside = np.zeros(px.shape, bool)
        n = len(col)
        j = n - 1
        for i in range(n):
            xi, yi, xj, yj = col[i], row[i], col[j], row[j]
            cond = (yi > py) != (yj > py)
            with np.errstate(divide="ignore", invalid="ignore"):
                xint = (xj - xi) * (py - yi) / (yj - yi) + xi
            inside ^= cond & (px < xint)
            j = i
        if inset > 0 and inside.any():
            # drop cells within `inset` of the outline
            d = np.full(px.shape, np.inf)
            for i in range(n):
                ax, ay, bx, by = col[i - 1], row[i - 1], col[i], row[i]
                dx, dy = bx - ax, by - ay
                L2 = dx * dx + dy * dy or 1.0
                t = np.clip(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1)
                d = np.minimum(d, np.hypot(px - (ax + t * dx), py - (ay + t * dy)))
            keep = inside & (d >= inset / self.sx)
            if keep.sum() >= 4:
                inside = keep
        return rr.ravel()[inside], cc.ravel()[inside]

    def align(self, rings, search=3.0, step=0.5):
        """Find the small (dx, dz) shift that best lines up building outlines with the LiDAR: the most raised
        surface just inside the walls and the least just outside them."""
        raised = (self.grids["fz"] - self.grids["dtm"]) > 2.5
        inner, outer = [], []
        for ring in rings:
            r = np.asarray(ring, dtype=np.float64)
            x, z = r[:, 0], r[:, 1]
            if np.sum(x * np.roll(z, -1) - np.roll(x, -1) * z) < 0:
                r = r[::-1]
            for a, b in zip(r, np.roll(r, -1, axis=0)):
                d = b - a
                L = math.hypot(*d)
                if L < 2:
                    continue
                out = np.array([d[1], -d[0]]) / L  # outward for a positive-area ring
                t = np.arange(0.5, L - 0.4, 1.0)[:, None]
                p = a + d * t / L
                inner.append(p - out)
                outer.append(p + out)
        I, O = np.vstack(inner), np.vstack(outer)
        h, w = raised.shape

        def share(P):
            c, r = self.to_pixel(P[:, 0], P[:, 1])
            c = np.clip(np.round(c).astype(int), 0, w - 1)
            r = np.clip(np.round(r).astype(int), 0, h - 1)
            return raised[r, c].mean()

        best = (-1.0, (0.0, 0.0))
        for dx in np.arange(-search, search + step / 2, step):
            for dz in np.arange(-search, search + step / 2, step):
                self.shift = (float(dx), float(dz))
                score = share(I) - share(O)
                if score > best[0]:
                    best = (float(score), (float(dx), float(dz)))
        self.shift = best[1]
        return best

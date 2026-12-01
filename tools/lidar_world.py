"""Uses Environment Agency LiDAR to give the world real ground, building heights, roof shapes, chimneys and trees.

Called by build_world.py when the LiDAR height maps (fetch_lidar.py) and the toolkit (requirements.txt) are present.
Heights in the output are metres relative to the ground at Queen's Tower (`datum`, metres above sea level).

The ground the game draws is a grid of heights (`terrain.bin`) that is real inside the playable area and flattens
out a little beyond it. Everything that stands on the ground (building bases, trees) is placed with the same grid,
so nothing floats or sinks.
"""
import math

import numpy as np
from scipy import ndimage

RESIDENTIAL = {"house", "terrace", "residential", "apartments", "semidetached_house", "dormitory", "hotel"}


def ring_of(flat):
    return [(flat[i], flat[i + 1]) for i in range(0, len(flat), 2)]


def obb(points):
    """Smallest rectangle around points (convex hull edges), as 4 corners (positive area) and its area."""
    pts = np.asarray(points, dtype=np.float64)
    if len(pts) < 3:
        return None
    from scipy.spatial import ConvexHull
    try:
        hull = pts[ConvexHull(pts).vertices]
    except Exception:
        return None
    best = None
    for i in range(len(hull)):
        e = hull[(i + 1) % len(hull)] - hull[i]
        L = math.hypot(*e)
        if L < 1e-6:
            continue
        u = e / L
        v = np.array([-u[1], u[0]])
        pu, pv = hull @ u, hull @ v
        area = (pu.max() - pu.min()) * (pv.max() - pv.min())
        if best is None or area < best[0]:
            best = (area, u, v, pu.min(), pu.max(), pv.min(), pv.max())
    area, u, v, a0, a1, b0, b1 = best
    corners = [a0 * u + b0 * v, a1 * u + b0 * v, a1 * u + b1 * v, a0 * u + b1 * v]
    ring = [(float(c[0]), float(c[1])) for c in corners]
    s = sum(ring[i][0] * ring[(i + 1) % 4][1] - ring[(i + 1) % 4][0] * ring[i][1] for i in range(4))
    return (ring if s > 0 else ring[::-1]), area


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


class LidarWorld:
    def __init__(self, lid, bounds):
        self.lid = lid
        g = lid.grids
        # bare ground without kerbs, light wells and small mistakes, for the walkable surface
        g["dtm_s"] = ndimage.gaussian_filter(ndimage.median_filter(g["dtm"], size=5), 1.5)
        self.datum = float(lid.sample("dtm_s", np.array([0.0]), np.array([0.0]))[0])
        A = np.array([[lid.ae[0], lid.ae[1]], [lid.an[0], lid.an[1]]])
        self.Ainv = np.linalg.inv(A)
        self.off = np.array([lid.ae[2], lid.an[2]])
        self.bounds = bounds
        self.ter = None

    # ---------------------------------------------------------------- coordinates
    def to_local(self, cols, rows):
        lid = self.lid
        E = lid.left + (np.asarray(cols, dtype=np.float64) + 0.5) * lid.sx
        N = lid.top - (np.asarray(rows, dtype=np.float64) + 0.5) * lid.sy
        xz = self.Ainv @ (np.vstack([E, N]) - self.off[:, None])
        return xz[0] - lid.shift[0], xz[1] - lid.shift[1]

    def covers(self, x, z, margin=3):
        col, row = self.lid.to_pixel(np.atleast_1d(x), np.atleast_1d(z))
        h, w = self.lid.shape
        return (col >= margin) & (col <= w - 1 - margin) & (row >= margin) & (row <= h - 1 - margin)

    # ---------------------------------------------------------------- the ground grid the game uses
    def make_terrain(self, step=4.0, fade=(60.0, 260.0), flats=()):
        """Heights on a regular local grid: real inside the play area, easing to one level `c` beyond it.
        `flats` are squares (x, z, angle, half, blend) levelled to the ground around them (for hand-built models)."""
        h, w = self.lid.shape
        xs, zs = self.to_local(np.array([0, w - 1, w - 1, 0]), np.array([0, 0, h - 1, h - 1]))
        x0 = math.ceil((max(xs[0], xs[3]) + 8) / step) * step
        x1 = math.floor((min(xs[1], xs[2]) - 8) / step) * step
        z0 = math.ceil((max(zs[0], zs[1]) + 8) / step) * step
        z1 = math.floor((min(zs[2], zs[3]) - 8) / step) * step
        gx = np.arange(x0, x1 + 1e-6, step)
        gz = np.arange(z0, z1 + 1e-6, step)
        X, Z = np.meshgrid(gx, gz)
        G = self.lid.sample("dtm_s", X.ravel(), Z.ravel()).reshape(X.shape) - self.datum
        bx0, bz0, bx1, bz1 = self.bounds
        dx = np.maximum(np.maximum(bx0 - X, X - bx1), 0)
        dz = np.maximum(np.maximum(bz0 - Z, Z - bz1), 0)
        d = np.hypot(dx, dz)
        c = float(np.median(G[d >= fade[1] - 40])) if (d >= fade[1] - 40).any() else 0.0
        wgt = 1.0 - smoothstep(fade[0], fade[1], d)
        H = wgt * G + (1 - wgt) * c
        for fx, fz, ang, half, blend in flats:
            ca, sa = math.cos(ang), math.sin(ang)
            u = (X - fx) * ca + (Z - fz) * sa
            v = -(X - fx) * sa + (Z - fz) * ca
            ring = np.linspace(-half - 3, half + 3, 25)
            ru = np.concatenate([ring, ring, np.full(25, -half - 3), np.full(25, half + 3)])
            rv = np.concatenate([np.full(25, -half - 3), np.full(25, half + 3), ring, ring])
            level = float(np.median(self.lid.sample("dtm_s", fx + ru * ca - rv * sa, fz + ru * sa + rv * ca) - self.datum))
            k = smoothstep(half + blend, half, np.maximum(np.abs(u), np.abs(v)))
            H = k * level + (1 - k) * H
        dm = np.clip(np.round(H * 10), -32768, 32767).astype("<i2")
        self.ter = {"x0": float(x0), "z0": float(z0), "step": step, "nx": len(gx), "nz": len(gz), "c": round(c, 1),
                    "H": dm.astype(np.float64) / 10.0}
        meta = {k: v for k, v in self.ter.items() if k != "H"}
        meta["file"] = "terrain.bin"
        return meta, dm.tobytes()

    def height_at(self, x, z):
        """Same as World.heightAt in the browser: the grid split into triangles along the (0,0)-(1,1) diagonal."""
        T = self.ter
        x = np.atleast_1d(np.asarray(x, dtype=np.float64))
        z = np.atleast_1d(np.asarray(z, dtype=np.float64))
        fx = (x - T["x0"]) / T["step"]
        fz = (z - T["z0"]) / T["step"]
        out = np.full(x.shape, T["c"])
        ok = (fx >= 0) & (fz >= 0) & (fx <= T["nx"] - 1) & (fz <= T["nz"] - 1)
        if ok.any():
            H = T["H"]
            i = np.minimum(np.floor(fx[ok]).astype(int), T["nx"] - 2)
            j = np.minimum(np.floor(fz[ok]).astype(int), T["nz"] - 2)
            u, v = fx[ok] - i, fz[ok] - j
            h00, h10, h01, h11 = H[j, i], H[j, i + 1], H[j + 1, i], H[j + 1, i + 1]
            upper = u >= v  # triangle (0,0) (1,0) (1,1)
            out_ok = np.where(upper, h00 + u * (h10 - h00) + v * (h11 - h10), h00 + v * (h01 - h00) + u * (h11 - h01))
            out[ok] = out_ok
        return out

    def base_of(self, ring):
        """Lowest ground along an outline (so walls never float), a little sunk."""
        pts = []
        n = len(ring)
        for k in range(n):
            (ax, az), (bx, bz) = ring[k], ring[(k + 1) % n]
            L = math.hypot(bx - ax, bz - az)
            m = max(1, int(L // 1.5))
            for s in range(m):
                pts.append((ax + (bx - ax) * s / m, az + (bz - az) * s / m))
        p = np.array(pts)
        return round(float(self.height_at(p[:, 0], p[:, 1]).min()) - 0.15, 2)

    # ---------------------------------------------------------------- buildings
    def cells(self, rings, inset=0.0):
        lid = self.lid
        r, c = lid.cells_in(rings[0], inset=inset)
        if len(r) and len(rings) > 1:
            keep = np.ones(len(r), bool)
            key = r.astype(np.int64) * 100000 + c
            for hole in rings[1:]:
                hr, hc = lid.cells_in(hole)
                if len(hr):
                    keep &= ~np.isin(key, hr.astype(np.int64) * 100000 + hc)
            r, c = r[keep], c[keep]
        return r, c

    def footprint(self, rings):
        r, c = self.cells(rings, inset=1.0)
        if len(r) < 3:
            r, c = self.cells(rings)
        return r, c

    def shape_building(self, rec, exclude=()):
        """Set a building's base, height and roof from LiDAR.

        Houses get one height and, where the roof is pitched, a mansard. Bigger buildings get their real massing:
        the outline up to the lowest roof level, then blocks traced from the LiDAR for each higher level, stacked.
        Returns the extra block records. `exclude` holds outlines of OpenStreetMap parts drawn separately."""
        rings = [ring_of(f) for f in rec["r"]]
        rec["b"] = self.base_of(rings[0])
        if rec.get("_hx"):  # OpenStreetMap gives an exact height: keep it
            return []
        r, c = self.footprint(rings)
        if len(r) < 4:
            return []
        lz = self.lid.grids["lz"]
        top = lz[r, c] - self.datum - rec["b"]  # roof heights above this building's base
        ground = self.lid.grids["dtm"][r, c] - self.datum - rec["b"]
        if float(np.percentile(top - ground, 75)) < 2.0:  # nothing tall there in the LiDAR: a kiosk, shed or ramp
            rec["h"] = round(min(rec["h"], max(rec.get("m", 0.0) + 0.5, 3.0)), 1)
            rec["w"] = 0
            rec.pop("rs", None)
            return []
        minh = rec.get("m", 0.0)
        rec.pop("rs", None)
        rec.pop("rh", None)
        if rec.get("_house"):
            p15, p75, p90, p92 = np.percentile(top, [15, 75, 90, 92])
            spread = float(p90 - p15)
            if spread >= 1.3:
                rec["rs"] = 5
                rec["rh"] = round(min(5.0, max(1.5, spread)), 1)
                rec["_sloped"] = True
                h = float(p92)
            else:
                h = float(p75)
            rec["h"] = round(min(150.0, max(minh + 0.5, h, 2.5)), 1)
            return []
        return self.massing(rec, rings, exclude, minh)

    def massing(self, rec, rings, exclude, minh):
        lid = self.lid
        r, c = self.cells(rings)
        if len(r) and exclude:
            key = r.astype(np.int64) * 100000 + c
            keep = np.ones(len(r), bool)
            for ex in exclude:
                er, ec = lid.cells_in(ex)
                if len(er):
                    keep &= ~np.isin(key, er.astype(np.int64) * 100000 + ec)
            r, c = r[keep], c[keep]
        if len(r) < 12:
            return []
        h_img, w_img = lid.shape
        r0, c0 = max(0, r.min() - 2), max(0, c.min() - 2)
        r1, c1 = min(h_img, r.max() + 3), min(w_img, c.max() + 3)
        mask = np.zeros((r1 - r0, c1 - c0), bool)
        mask[r - r0, c - c0] = True
        sub = lid.grids["lz"][r0:r1, c0:c1] - self.datum - rec["b"]
        idx = ndimage.distance_transform_edt(~mask, return_distances=False, return_indices=True)
        t = ndimage.median_filter(sub[tuple(idx)], size=3)  # outside filled from inside, then cleaned
        vals = t[mask]
        levels = self.levels(vals)
        if not levels:
            rec["h"] = round(max(minh + 0.5, float(np.percentile(vals, 50)), 2.5), 1)
            return []
        rec["h"] = round(max(minh + 0.5, levels[0]), 1)
        out = []
        prev = levels[0]
        for lv in levels[1:]:
            m = mask & (t >= (prev + lv) / 2)
            m = ndimage.binary_opening(m, iterations=1)
            lab, n = ndimage.label(m)
            if n == 0:
                continue
            sizes = ndimage.sum(m, lab, range(1, n + 1))
            for k in range(n):
                if sizes[k] < 25:
                    continue
                for ring_set in self.trace(lab == k + 1, r0, c0):
                    blk = {"r": [[round(v, 1) for p in ring for v in p] for ring in ring_set], "h": round(lv, 1),
                           "m": round(prev - 0.3, 1), "b": rec["b"], "c": rec["c"], "rc": rec["rc"],
                           "w": rec["w"], "f": rec["f"]}
                    if "fs" in rec:
                        blk["fs"] = rec["fs"]
                    out.append(blk)
            prev = lv
        return out

    @staticmethod
    def levels(vals, bin_w=0.5, min_gap=2.5):
        """Roof levels (metres above base) that cover a fair share of a footprint: peaks of the height histogram."""
        vals = vals[np.isfinite(vals)]
        if len(vals) < 12:
            return []
        lo, hi = max(0.0, float(vals.min())), float(min(vals.max(), 160.0))
        if hi - lo < bin_w:
            return [max(2.5, float(np.median(vals)))]
        edges = np.arange(lo, hi + bin_w, bin_w)
        hist, _ = np.histogram(vals, bins=edges)
        sm = ndimage.gaussian_filter1d(hist.astype(float), 1.0)
        need = max(25, 0.06 * len(vals))
        peaks = []
        for i in range(len(sm)):
            if sm[i] <= 0 or (i > 0 and sm[i] < sm[i - 1]) or (i + 1 < len(sm) and sm[i] < sm[i + 1]):
                continue
            lv = (edges[i] + edges[i + 1]) / 2
            mass = hist[max(0, i - 3):i + 4].sum()
            if lv >= 2.5 and mass >= need:
                peaks.append([lv, mass])
        merged = []
        for lv, mass in sorted(peaks):
            if merged and lv - merged[-1][0] < min_gap:
                if mass > merged[-1][1]:
                    merged[-1] = [lv, mass]
                continue
            merged.append([lv, mass])
        if not merged:
            return []
        # keep the lowest level and the strongest of the rest, up to five in all
        keep = [merged[0]] + sorted(merged[1:], key=lambda m: -m[1])[:4]
        return [float(m[0]) for m in sorted(keep)]

    def trace(self, region, r0, c0, tol=0.8):
        """Outline a raster region as local rings: [[outer, hole, ...], ...] (outer positive area, holes negative)."""
        R, C = region.shape
        pad = np.zeros((R + 2, C + 2), bool)
        pad[1:-1, 1:-1] = region
        edges = {}
        # directed boundary edges between grid corners (corner (i, j) = row i, col j), region kept on the left
        rows, cols = np.nonzero(pad)
        for i, j in zip(rows, cols):
            if not pad[i - 1, j]:
                edges.setdefault((i, j + 1), []).append((i, j))          # top side, leftwards
            if not pad[i + 1, j]:
                edges.setdefault((i + 1, j), []).append((i + 1, j + 1))  # bottom side, rightwards
            if not pad[i, j - 1]:
                edges.setdefault((i, j), []).append((i + 1, j))          # left side, downwards
            if not pad[i, j + 1]:
                edges.setdefault((i + 1, j + 1), []).append((i, j + 1))  # right side, upwards
        loops = []
        while edges:
            start = next(iter(edges))
            loop = [start]
            cur = start
            prev_dir = None
            while True:
                outs = edges.get(cur)
                if not outs:
                    break
                if len(outs) > 1 and prev_dir is not None:
                    # at a pinch point take the sharpest turn so loops stay simple
                    def turn(n):
                        d = (n[0] - cur[0], n[1] - cur[1])
                        return prev_dir[0] * d[1] - prev_dir[1] * d[0]
                    outs.sort(key=turn)
                nxt = outs.pop(0)
                if not outs:
                    del edges[cur]
                prev_dir = (nxt[0] - cur[0], nxt[1] - cur[1])
                cur = nxt
                if cur == start:
                    break
                loop.append(cur)
            if len(loop) >= 4:
                loops.append(loop)
        rings = []
        for loop in loops:
            pts = np.array(loop, dtype=np.float64)
            pts = self._simplify(pts, tol)
            if len(pts) < 3:
                continue
            # grid corners -> local metres (corner between cells k-1 and k is at index k - 0.5, minus the padding)
            xs, zs = self.to_local(pts[:, 1] - 1 + c0 - 0.5, pts[:, 0] - 1 + r0 - 0.5)
            ring = list(zip(xs.tolist(), zs.tolist()))
            a = 0.5 * sum(ring[i][0] * ring[(i + 1) % len(ring)][1] - ring[(i + 1) % len(ring)][0] * ring[i][1]
                          for i in range(len(ring)))
            if abs(a) < 4:
                continue
            rings.append((a, ring))
        # traced this way, outer loops come out clockwise (negative area) in x-east, z-south terms: flip both kinds
        outers = [ring[::-1] for a, ring in rings if a < 0]
        holes = [ring[::-1] for a, ring in rings if a > 0]
        out = []
        for o in outers:
            mine = [h for h in holes if self._inside(h[0], o)]
            out.append([o] + mine)
        return out

    @staticmethod
    def _inside(p, ring):
        x, z = p
        c = False
        j = len(ring) - 1
        for i in range(len(ring)):
            xi, zi = ring[i]
            xj, zj = ring[j]
            if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi + 1e-12) + xi:
                c = not c
            j = i
        return c

    @staticmethod
    def _simplify(pts, tol):
        """Douglas-Peucker on a closed loop of grid corners."""
        n = len(pts)
        if n < 4:
            return pts
        # split the loop at its two farthest-apart points
        d0 = np.hypot(*(pts - pts[0]).T)
        a = int(np.argmax(d0))
        d1 = np.hypot(*(pts - pts[a]).T)
        b = int(np.argmax(d1))
        i, j = sorted((a, b))
        if i == j:
            return pts[:1]

        def dp(seg):
            if len(seg) < 3:
                return seg
            p, q = seg[0], seg[-1]
            d = q - p
            L = math.hypot(*d)
            if L < 1e-9:
                dist = np.hypot(*(seg - p).T)
            else:
                dist = np.abs(d[0] * (seg[:, 1] - p[1]) - d[1] * (seg[:, 0] - p[0])) / L
            k = int(np.argmax(dist))
            if dist[k] <= tol:
                return np.array([p, q])
            return np.vstack([dp(seg[:k + 1])[:-1], dp(seg[k:])])

        first = dp(pts[i:j + 1])
        second = dp(np.vstack([pts[j:], pts[:i + 1]]))
        return np.vstack([first[:-1], second[:-1]])

    # ---------------------------------------------------------------- chimney stacks on terrace party walls
    def chimneys(self, records):
        """London terraces have chimney stacks where neighbouring houses meet. Find shared walls and put one there."""
        segs = []
        for i, rec in enumerate(records):
            ring = ring_of(rec["r"][0])
            for j in range(len(ring)):
                segs.append((i, ring[j], ring[(j + 1) % len(ring)]))
        cell = 10.0
        grid = {}
        for k, (i, a, b) in enumerate(segs):
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            grid.setdefault((int(mx // cell), int(mz // cell)), []).append(k)
        out, placed = [], []
        for k, (i, a, b) in enumerate(segs):
            rec = records[i]
            if rec.get("_t") not in RESIDENTIAL or rec["h"] < 8 or rec.get("m"):
                continue
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            if not 4.0 <= L <= 24.0:
                continue
            ux, uz = (b[0] - a[0]) / L, (b[1] - a[1]) / L
            mx, mz = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            other = None
            gx, gz = int(mx // cell), int(mz // cell)
            for ddx in (-1, 0, 1):
                for ddz in (-1, 0, 1):
                    for k2 in grid.get((gx + ddx, gz + ddz), ()):
                        i2, a2, b2 = segs[k2]
                        if i2 == i:
                            continue
                        L2 = math.hypot(b2[0] - a2[0], b2[1] - a2[1])
                        if L2 < 3.0:
                            continue
                        vx, vz = (b2[0] - a2[0]) / L2, (b2[1] - a2[1]) / L2
                        if abs(ux * vx + uz * vz) < 0.97:
                            continue
                        m2x, m2z = (a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2
                        if abs((m2x - mx) * -uz + (m2z - mz) * ux) < 0.6 and math.hypot(m2x - mx, m2z - mz) < L / 2:
                            other = records[i2]
                            break
                    if other:
                        break
                if other:
                    break
            if not other or other.get("_t") not in RESIDENTIAL or any(math.hypot(px - mx, pz - mz) < 3.0 for px, pz in placed):
                continue
            placed.append((mx, mz))
            y = min(rec["b"] + rec["h"], other["b"] + other["h"]) - 0.5
            out.extend([round(mx, 1), round(mz, 1), round(y, 1), round(math.atan2(ux, uz), 2),
                        round(min(2.8, max(1.3, 0.22 * L)), 1)])
        return out

    # ---------------------------------------------------------------- trees from the canopy
    def trees(self, building_rings, keep):
        """Tree tops are local peaks of canopy height (first-return surface minus ground) away from buildings,
        where the laser partly got through (first and last returns differ), which is how leaves and branches look."""
        lid = self.lid
        g = lid.grids
        mask = np.zeros(lid.shape, bool)
        for rings in building_rings:
            r, c = self.cells(rings)
            mask[r, c] = True
        mask = ndimage.binary_dilation(mask, iterations=2)
        chm = np.clip(g["fz"] - g["dtm"], 0, 60)
        chm[mask] = 0
        s = ndimage.gaussian_filter(chm, 1.2)
        peaks = (s == ndimage.maximum_filter(s, size=7)) & (s > 4.5)
        pen = ndimage.uniform_filter(np.clip(g["fz"] - g["lz"], 0, 20), 5)
        peaks &= pen > 0.25
        rows, cols = np.nonzero(peaks)
        order = np.argsort(-s[rows, cols])
        rows, cols = rows[order], cols[order]
        xs, zs = self.to_local(cols, rows)
        out, taken = [], {}
        h_img, w_img = s.shape
        for row, col, x, z in zip(rows, cols, xs, zs):
            x, z = float(x), float(z)
            if not keep(x, z):
                continue
            key = (int(x // 3), int(z // 3))
            if any((x - px) ** 2 + (z - pz) ** 2 < 2.5 ** 2 for dx in (-1, 0, 1) for dz in (-1, 0, 1)
                   for px, pz in taken.get((key[0] + dx, key[1] + dz), ())):
                continue
            taken.setdefault(key, []).append((x, z))
            peak = float(s[row, col])
            r0, r1 = max(0, row - 6), min(h_img, row + 7)
            c0, c1 = max(0, col - 6), min(w_img, col + 7)
            n = int((s[r0:r1, c0:c1] > 0.6 * peak).sum())
            crown = min(8.5, max(1.8, math.sqrt(n / math.pi)))
            out.extend([round(x, 1), round(z, 1), round(min(35.0, peak + 0.5), 1), round(crown, 1)])
        return out

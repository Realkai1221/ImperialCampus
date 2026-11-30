#!/usr/bin/env python3
"""Draw the site icons (a stylised Queen's Tower) using only the Python standard library.

Run from the imperial-simulator folder:

    python3 tools/make_icons.py

Writes web/favicon.svg, web/favicon.ico, web/apple-touch-icon.png, web/icon-192.png and web/icon-512.png.
"""
import struct
import zlib
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent / "web"

NAVY = (0, 62, 116)
WHITE = (255, 255, 255)
COPPER = (143, 211, 182)
GOLD = (242, 201, 76)

# Shapes on a 32 x 32 grid (y down), painted in this order over a navy background.
SHAPES = [
    ("rect", WHITE, (11.5, 25.5, 20.5, 27.5)),   # plinth: x0, y0, x1, y1
    ("rect", WHITE, (12.5, 12.0, 19.5, 25.5)),   # shaft
    ("rect", NAVY, (14.2, 14.0, 15.2, 17.5)),    # window slits
    ("rect", NAVY, (16.8, 14.0, 17.8, 17.5)),
    ("rect", NAVY, (14.2, 19.5, 15.2, 23.0)),
    ("rect", NAVY, (16.8, 19.5, 17.8, 23.0)),
    ("rect", WHITE, (12.0, 9.3, 20.0, 12.0)),    # belfry
    ("rect", NAVY, (13.6, 9.9, 15.2, 11.5)),     # belfry openings
    ("rect", NAVY, (16.8, 9.9, 18.4, 11.5)),
    ("rect", WHITE, (11.4, 8.6, 20.6, 9.4)),     # gallery
    ("dome", COPPER, (16.0, 8.6, 3.4, 3.6)),     # centre x, base y, radius x, radius y
    ("rect", COPPER, (15.3, 3.6, 16.7, 5.3)),    # lantern
    ("rect", GOLD, (15.8, 1.8, 16.2, 3.6)),      # finial
]


def inside(kind, p, x, y):
    if kind == "rect":
        x0, y0, x1, y1 = p
        return x0 <= x < x1 and y0 <= y < y1
    cx, by, rx, ry = p
    return y <= by and ((x - cx) / rx) ** 2 + ((y - by) / ry) ** 2 <= 1


def in_background(x, y, radius):
    if radius <= 0:
        return 0 <= x <= 32 and 0 <= y <= 32
    cx = min(max(x, radius), 32 - radius)
    cy = min(max(y, radius), 32 - radius)
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius


def render(size, radius, ss):
    unit = size / 32
    rows = []
    for py in range(size):
        row = bytearray()
        for px in range(size):
            r = g = b = cover = 0
            for sy in range(ss):
                for sx in range(ss):
                    x = (px + (sx + 0.5) / ss) / unit
                    y = (py + (sy + 0.5) / ss) / unit
                    if not in_background(x, y, radius):
                        continue
                    col = NAVY
                    for kind, c, p in SHAPES:
                        if inside(kind, p, x, y):
                            col = c
                    r += col[0]
                    g += col[1]
                    b += col[2]
                    cover += 1
            if cover:
                row += bytes((round(r / cover), round(g / cover), round(b / cover), round(255 * cover / (ss * ss))))
            else:
                row += b"\0\0\0\0"
        rows.append(bytes(row))
    return rows


def png(rows, size):
    raw = b"".join(b"\x00" + row for row in rows)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


def ico(png_bytes, size):
    return struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(png_bytes), 22) + png_bytes


def svg():
    hexc = lambda c: "#%02x%02x%02x" % c
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">',
             f'<rect width="32" height="32" rx="7" fill="{hexc(NAVY)}"/>']
    for kind, c, p in SHAPES:
        if kind == "rect":
            x0, y0, x1, y1 = p
            parts.append(f'<rect x="{x0}" y="{y0}" width="{round(x1 - x0, 2)}" height="{round(y1 - y0, 2)}" fill="{hexc(c)}"/>')
        else:
            cx, by, rx, ry = p
            parts.append(f'<path d="M{cx - rx} {by}A{rx} {ry} 0 0 1 {cx + rx} {by}Z" fill="{hexc(c)}"/>')
    parts.append("</svg>")
    return "".join(parts)


def main():
    (WEB / "favicon.svg").write_text(svg())
    small = png(render(32, 7, 4), 32)
    (WEB / "favicon.ico").write_bytes(ico(small, 32))
    (WEB / "apple-touch-icon.png").write_bytes(png(render(180, 0, 3), 180))  # iOS rounds the corners itself
    (WEB / "icon-192.png").write_bytes(png(render(192, 7, 3), 192))
    (WEB / "icon-512.png").write_bytes(png(render(512, 7, 2), 512))
    print("Wrote favicon.svg, favicon.ico, apple-touch-icon.png, icon-192.png and icon-512.png in web/")


if __name__ == "__main__":
    main()

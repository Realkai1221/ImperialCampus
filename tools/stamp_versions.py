#!/usr/bin/env python3
"""Give every script, the stylesheet and the map data a fingerprint of its contents in its address.

Run before committing a change to the site:

    python3 tools/stamp_versions.py

Cloudflare can take a few minutes to update every copy of the site after a push. Without fingerprints a visitor could
get a new file next to an old one, and the game would fail to start. With them, a new page only asks for new
addresses, so it always gets a matching set. Files that didn't change keep their address, so browsers keep their copy.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent / "web"
INDEX = WEB / "index.html"


def fp(path: Path) -> str:
    return hashlib.md5(path.read_bytes()).hexdigest()[:10]


def main() -> int:
    html = INDEX.read_text()
    imports = {
        "three": f"./vendor/three.module.min.js?v={fp(WEB / 'vendor/three.module.min.js')}",
        "three/addons/utils/BufferGeometryUtils.js": f"./vendor/BufferGeometryUtils.js?v={fp(WEB / 'vendor/BufferGeometryUtils.js')}",
        "three/addons/csm/CSM.js": f"./vendor/csm/CSM.js?v={fp(WEB / 'vendor/csm/CSM.js')}",
    }
    # files that import each other by relative path ("./geom.js"): map each plain address to its fingerprinted one
    for f in sorted((WEB / "vendor").rglob("*.js")) + sorted((WEB / "src").glob("*.js")):
        rel = "./" + f.relative_to(WEB).as_posix()
        imports[rel] = f"{rel}?v={fp(f)}"
    block = json.dumps({"imports": imports}, indent=2)
    html, n = re.subn(r'<script type="importmap">.*?</script>', f'<script type="importmap">\n{block}\n</script>', html, flags=re.S)
    if n != 1:
        print("index.html: import map not found")
        return 1
    html = re.sub(r'<script type="module" src="src/main\.js[^"]*"></script>',
                  f'<script type="module" src="src/main.js?v={fp(WEB / "src/main.js")}"></script>', html)
    html = re.sub(r'<link rel="stylesheet" href="style\.css[^"]*">', f'<link rel="stylesheet" href="style.css?v={fp(WEB / "style.css")}">', html)
    data = f'world={fp(WEB / "data/world.json")}'
    if (WEB / "data/terrain.bin").exists():
        data += f';terrain={fp(WEB / "data/terrain.bin")}'
    if '<meta name="data-version"' in html:
        html = re.sub(r'<meta name="data-version" content="[^"]*">', f'<meta name="data-version" content="{data}">', html)
    else:
        html = html.replace('<link rel="stylesheet"', f'<meta name="data-version" content="{data}">\n<link rel="stylesheet"', 1)
    INDEX.write_text(html)
    print(f"Stamped {len(imports)} scripts, the stylesheet and the data ({data})")
    return 0


if __name__ == "__main__":
    sys.exit(main())

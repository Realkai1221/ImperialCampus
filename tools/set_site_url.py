#!/usr/bin/env python3
"""Put your site's web address into the sharing tags in web/index.html.

Sharing cards on X, WhatsApp and Slack need the full address of the preview image. Run this once you know
your address, then upload the web folder again:

    python3 tools/set_site_url.py https://imperial-simulator.pages.dev
"""
import re
import sys
from pathlib import Path

INDEX = Path(__file__).resolve().parent.parent / "web" / "index.html"


def main() -> int:
    if len(sys.argv) != 2 or not re.fullmatch(r"https://[A-Za-z0-9.-]+(/[^\s\"<>]*)?", sys.argv[1]):
        print("Usage: python3 tools/set_site_url.py https://your-site.pages.dev")
        return 1
    url = sys.argv[1].rstrip("/")
    html = INDEX.read_text()
    rules = [
        (r'(<link rel="canonical" href=")[^"]*(")', url + "/"),
        (r'(<meta property="og:url" content=")[^"]*(")', url + "/"),
        (r'(<meta property="og:image" content=")[^"]*(")', url + "/og-image.jpg"),
        (r'(<meta name="twitter:image" content=")[^"]*(")', url + "/og-image.jpg"),
    ]
    total = 0
    for pattern, value in rules:
        html, n = re.subn(pattern, lambda m: m.group(1) + value + m.group(2), html)
        total += n
    INDEX.write_text(html)
    print(f"Updated {total} sharing tags to {url}. Now upload the web folder again.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

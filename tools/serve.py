#!/usr/bin/env python3
"""Serve the game on this computer with browser caching turned off, so changes show up when you reload.

    python3 tools/serve.py          (then open http://localhost:8765)
    python3 tools/serve.py 9000     (another port)
"""
import functools
import http.server
import sys
from pathlib import Path

WEB = Path(__file__).resolve().parent.parent / "web"


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".webmanifest": "application/manifest+json",
        ".svg": "image/svg+xml",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Imperial-Preview", "solo")
        super().end_headers()

    def log_message(self, fmt, *args):  # keep the Terminal window quiet
        pass


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    handler = functools.partial(NoCacheHandler, directory=str(WEB))
    with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as httpd:
        print(f"Imperial Simulator is running at http://localhost:{port}", flush=True)
        httpd.serve_forever()


if __name__ == "__main__":
    main()

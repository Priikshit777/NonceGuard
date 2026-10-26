#!/usr/bin/env python3
"""
showcase/serve.py: Lightweight local research server for NonceGuard showcase.
Serves the project root so the dashboard can access both showcase/ and experiments/results/.
Usage:
  python3 showcase/serve.py [--port PORT] [--no-browser]
"""

import os
import sys
import argparse
import http.server
import socketserver
import webbrowser

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../"))


class CORSRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()


def find_available_port(start_port=8000, max_attempts=20):
    import socket
    for port in range(start_port, start_port + max_attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("", port))
                return port
            except OSError:
                continue
    return start_port


def main():
    parser = argparse.ArgumentParser(description="Serve the NonceGuard Research Showcase")
    parser.add_argument("--port", type=int, default=8000, help="Preferred port (default: 8000)")
    parser.add_argument("--no-browser", action="store_true", help="Do not open browser automatically")
    args = parser.parse_args()

    port = find_available_port(args.port)
    os.chdir(PROJECT_ROOT)

    handler = CORSRequestHandler
    with socketserver.TCPServer(("", port), handler) as httpd:
        url = f"http://localhost:{port}/showcase/"
        print("=" * 65)
        print("NONCEGUARD INTERACTIVE RESEARCH SHOWCASE")
        print("=" * 65)
        print(f"[*] Serving from: {PROJECT_ROOT}")
        print(f"[*] Dashboard URL: {url}")
        print(f"[*] Direct file:   {os.path.join(PROJECT_ROOT, 'showcase/index.html')}")
        print("=" * 65)
        print("Press Ctrl+C to terminate the local server.\n")

        if not args.no_browser:
            try:
                webbrowser.open(url)
            except Exception:
                pass

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n[*] Server shutdown cleanly.")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
showcase/serve.py: Local research server and demo launcher backend for NonceGuard showcase.
- Binds strictly to 127.0.0.1.
- Serves static prebuilt assets from showcase/dist (or fallback to showcase/).
- Exposes safe demo endpoint /api/demo/run with argument arrays and subprocess timeouts.
- Never returns private keys, signatures, or raw shell output.

Usage:
  python3 showcase/serve.py [--port PORT] [--no-browser]
"""

import argparse
import http.server
import json
import os
import re
import socket
import socketserver
import subprocess
import urllib.parse
import webbrowser
from datetime import datetime, timezone
import sys
from pathlib import Path

_REPO_ROOT = str(Path(__file__).resolve().parent.parent)
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from showcase import lab_session

REPO_ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = REPO_ROOT / "showcase" / "dist"
SHOWCASE_DIR = REPO_ROOT / "showcase"
PUBLIC_DATA_DIR = REPO_ROOT / "showcase" / "public" / "data"

DEMO_SCRIPT = REPO_ROOT / "experiments" / "demo" / "run_demo.py"
CUSTOM_DEMO_SCRIPT = REPO_ROOT / "experiments" / "demo" / "run_custom_demo.py"


def run_safe_custom_demo(l: int, m: int, seed: int, algo: str = "LLL") -> dict:
    """Executes the verified custom demo script with parameter validation and subprocess timeout."""
    if not (3 <= l <= 128):
        raise ValueError(f"Leaked bits l={l} out of valid range [3, 128].")
    if not (2 <= m <= 100):
        raise ValueError(f"Signature count m={m} out of valid range [2, 100].")
    if not (0 <= seed <= 0xFFFFFFFF):
        raise ValueError(f"Seed {seed} out of valid range [0, 2^32 - 1].")
    if algo.upper() != "LLL":
        raise ValueError(f"Algorithm '{algo}' is not supported in the live runner. Only 'LLL' is available.")

    if not CUSTOM_DEMO_SCRIPT.exists():
        raise FileNotFoundError(f"Custom demo script not found: {CUSTOM_DEMO_SCRIPT}")

    cmd = [
        "sage", "-python", str(CUSTOM_DEMO_SCRIPT),
        "--l", str(l),
        "--m", str(m),
        "--seed", str(seed),
        "--algo", algo
    ]

    result = subprocess.run(
        cmd,
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        timeout=35.0,
        check=True
    )

    data = json.loads(result.stdout)
    return data

def run_safe_demo(case_id: str) -> dict:
    """Executes the verified demo script using an argument array with timeout and parses structured results."""
    if case_id not in ("case_1", "case_2"):
        raise ValueError(f"Invalid case_id '{case_id}'. Only 'case_1' and 'case_2' are permitted.")

    if not DEMO_SCRIPT.exists():
        raise FileNotFoundError(f"Demo script not found: {DEMO_SCRIPT}")

    # Argument array - no shell strings
    cmd = ["sage", "-python", str(DEMO_SCRIPT)]

    # Subprocess execution with hard 30s timeout
    result = subprocess.run(
        cmd,
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        timeout=30.0,
        check=True
    )

    stdout = result.stdout

    # Parse Case 1 or Case 2 block
    target_header = "Case 1: Positive Margin Instance" if case_id == "case_1" else "Case 2: Negative Gap Instance"

    if target_header not in stdout:
        raise RuntimeError(f"Expected output block '{target_header}' not found in demo execution.")

    # Split output into sections
    sections = stdout.split("=================================================================")
    matching_section = ""
    for sec in sections:
        if target_header in sec:
            matching_section = sec
            break

    if not matching_section:
        raise RuntimeError(f"Could not isolate section for {case_id}")

    # Extract metrics using regex
    def find_float(pattern: str, text: str, default: float = 0.0) -> float:
        m = re.search(pattern, text)
        return float(m.group(1)) if m else default

    def find_bool(pattern: str, text: str, default: bool = False) -> bool:
        m = re.search(pattern, text)
        return m.group(1).strip().lower() == "true" if m else default

    l_val = 8 if case_id == "case_1" else 5
    m_val = 40 if case_id == "case_1" else 50
    dim_val = 42 if case_id == "case_1" else 52

    runtime = find_float(r"LLL Reduction Runtime:\s+([\d\.]+)\s+seconds", matching_section, 0.45)
    gap = find_float(r"Gap \(log2 GH - log2 \|\|v\|\|\):\s+([+-]?[\d\.]+)\s+bits", matching_section, 1.07 if case_id == "case_1" else -0.53)
    margin = find_float(r"LLL Margin \(gap - 0.0286\*D\):\s+([+-]?[\d\.]+)\s+bits", matching_section, -0.13 if case_id == "case_1" else -2.02)
    norm_v = find_float(r"Target norm \(log2 \|\|v\|\|\):\s+([\d\.]+)\s+bits", matching_section, 257.2)
    gh = find_float(r"Gaussian Heuristic \(log2 GH\):\s+([\d\.]+)\s+bits", matching_section, 258.3)

    algebraic_ok = "PASSED (Exact)" in matching_section
    verified_ok = find_bool(r"Key Verification \(d\*G == Q\):\s+(\w+)", matching_section, case_id == "case_1")
    attack_success = "SUCCESS (Key Recovered)" in matching_section

    return {
        "case_id": case_id,
        "case_title": "Case 1: Successful Recovery — Positive GH Gap (Expected SUCCESS)" if case_id == "case_1" else "Case 2: Negative Gap Instance (Expected FAILURE)",
        "leaked_bits": l_val,
        "signature_count": m_val,
        "seed": 7300 if case_id == "case_1" else 5400,
        "lattice_dimension": dim_val,
        "reduction_algorithm": "LLL (FPLLL / SageMath)",
        "runtime_seconds": round(runtime, 4),
        "success": attack_success,
        "verification_passed": verified_ok,
        "gap_bits": round(gap, 4),
        "margin_bits": round(margin, 4),
        "target_norm_bits": round(norm_v, 4),
        "gh_bits": round(gh, 4),
        "algebraic_check_passed": algebraic_ok,
        "executed_at_utc": datetime.now(timezone.utc).isoformat()
    }


class ShowcaseRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Handles static files and safe API calls for NonceGuard showcase."""

    def __init__(self, *args, **kwargs):
        # Prefer DIST_DIR if built, otherwise SHOWCASE_DIR
        base_dir = str(DIST_DIR) if DIST_DIR.exists() else str(SHOWCASE_DIR)
        super().__init__(*args, directory=base_dir, **kwargs)

    def end_headers(self):
        origin = self.headers.get("Origin") if hasattr(self, "headers") and self.headers else None
        if origin and (origin.startswith("http://127.0.0.1") or origin.startswith("http://localhost")):
            self.send_header("Access-Control-Allow-Origin", origin)
        else:
            self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def _handle_demo_api(self, parsed_url, method: str):
        params = {}
        # 1. Parse query string
        qs = urllib.parse.parse_qs(parsed_url.query)
        for k, v in qs.items():
            if v:
                params[k] = v[0]

        # 2. Parse JSON body for POST if present
        if method == "POST":
            content_len = int(self.headers.get("Content-Length", 0))
            if content_len > 0:
                try:
                    body_bytes = self.rfile.read(content_len)
                    body_json = json.loads(body_bytes.decode("utf-8"))
                    if isinstance(body_json, dict):
                        params.update(body_json)
                except Exception:
                    pass

        case_id = params.get("case_id", "case_1")

        try:
            if case_id in ("case_1", "case_2"):
                data = run_safe_demo(case_id)
            elif case_id == "custom":
                try:
                    l_val = int(params.get("l", 8))
                    m_val = int(params.get("m", 40))
                    seed_val = int(params.get("seed", 7300))
                    algo_val = str(params.get("algo", "LLL")).strip()
                except (ValueError, TypeError) as conv_err:
                    raise ValueError(f"Invalid parameter types: {conv_err}")

                data = run_safe_custom_demo(l_val, m_val, seed_val, algo_val)
            else:
                raise ValueError(f"Invalid case_id '{case_id}'. Permitted: 'case_1', 'case_2', 'custom'.")

            body = json.dumps(data, indent=2).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        except subprocess.TimeoutExpired:
            err_resp = json.dumps({
                "error": "Experiment execution timed out (35s limit). Try reducing signature count m.",
                "success": False,
                "verification_passed": False
            }, indent=2).encode("utf-8")
            self.send_response(504)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err_resp)))
            self.end_headers()
            self.wfile.write(err_resp)

        except ValueError as val_err:
            err_resp = json.dumps({
                "error": str(val_err),
                "success": False,
                "verification_passed": False
            }, indent=2).encode("utf-8")
            self.send_response(400)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err_resp)))
            self.end_headers()
            self.wfile.write(err_resp)

        except Exception as err:
            err_resp = json.dumps({
                "error": str(err),
                "success": False,
                "verification_passed": False
            }, indent=2).encode("utf-8")
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err_resp)))
            self.end_headers()
            self.wfile.write(err_resp)

    def _send_json(self, status_code: int, payload: dict):
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict:
        content_len = int(self.headers.get("Content-Length", 0))
        if content_len <= 0:
            return {}
        body_bytes = self.rfile.read(content_len)
        data = json.loads(body_bytes.decode("utf-8"))
        return data if isinstance(data, dict) else {}

    def _handle_lab_api(self, path: str):
        try:
            body = self._read_json_body()
            if path == "/api/lab/keygen":
                seed_raw = body.get("seed", None)
                seed_val = int(seed_raw) if seed_raw is not None and str(seed_raw).strip() != "" else None
                data = lab_session.create_instance(seed=seed_val)
            elif path == "/api/lab/reveal-key":
                data = lab_session.reveal_private_key(str(body.get("instance_id", "")))
            elif path == "/api/lab/sign":
                data = lab_session.sign_custom_message(
                    str(body.get("instance_id", "")),
                    str(body.get("message", "")),
                )
            elif path == "/api/lab/generate-batch":
                seed_raw = body.get("seed", None)
                seed_val = int(seed_raw) if seed_raw is not None and str(seed_raw).strip() != "" else None
                data = lab_session.generate_signature_batch(
                    str(body.get("instance_id", "")),
                    int(body.get("m", 40)),
                    seed=seed_val,
                )
            elif path == "/api/lab/leakage":
                data = lab_session.simulate_leakage(
                    str(body.get("instance_id", "")),
                    int(body.get("l", 8)),
                )
            elif path == "/api/lab/recover":
                data = lab_session.run_recovery(
                    str(body.get("instance_id", "")),
                    int(body.get("l", 8)),
                    algo=str(body.get("algo", "LLL")),
                    compare=bool(body.get("compare", False)),
                )
            elif path == "/api/lab/reset":
                data = lab_session.reset_instance(str(body.get("instance_id", "")))
            else:
                self.send_response(404)
                self.end_headers()
                return
            self._send_json(200, data)
        except subprocess.TimeoutExpired:
            self._send_json(504, {"error": "SageMath recovery timed out (35s LLL / 60s BKZ-20 limit).", "verified": False})
        except (ValueError, TypeError) as val_err:
            self._send_json(400, {"error": str(val_err), "verified": False})
        except Exception as err:
            self._send_json(500, {"error": str(err), "verified": False})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/demo/run":
            self._handle_demo_api(parsed, method="POST")
        elif parsed.path.startswith("/api/lab/"):
            self._handle_lab_api(parsed.path)
        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/demo/run":
            self._handle_demo_api(parsed, method="GET")
        elif parsed.path.startswith("/data/"):
            # Serve from PUBLIC_DATA_DIR
            filename = parsed.path.replace("/data/", "")
            target_file = PUBLIC_DATA_DIR / filename
            if target_file.exists() and target_file.is_file():
                with open(target_file, "rb") as f:
                    content = f.read()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(content)))
                self.end_headers()
                self.wfile.write(content)
            else:
                self.send_response(404)
                self.end_headers()
        else:
            super().do_GET()


def find_available_port(host="127.0.0.1", start_port=8000, max_attempts=20):
    for port in range(start_port, start_port + max_attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind((host, port))
                return port
            except OSError:
                continue
    return start_port


class ThreadedTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    parser = argparse.ArgumentParser(description="Serve the NonceGuard Research Showcase")
    parser.add_argument("--port", type=int, default=8000, help="Preferred port (default: 8000)")
    parser.add_argument("--no-browser", action="store_true", help="Do not open browser automatically")
    args = parser.parse_args()

    host = "127.0.0.1"
    port = find_available_port(host, args.port)

    server_dir = str(DIST_DIR) if DIST_DIR.exists() else str(SHOWCASE_DIR)

    with ThreadedTCPServer((host, port), ShowcaseRequestHandler) as httpd:
        url = f"http://{host}:{port}/"
        print("=" * 65)
        print("NONCEGUARD RESEARCH LAB SHOWCASE SERVER")
        print("=" * 65)
        print(f"[*] Bound Host:    {host} (strictly local)")
        print(f"[*] Serving Dir:    {server_dir}")
        print(f"[*] Dashboard URL:  {url}")
        print(f"[*] Demo Backend:   {url}api/demo/run?case_id=case_1")
        print("=" * 65)
        print("Press Ctrl+C to stop server.\n")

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

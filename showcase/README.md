# NonceGuard Research Lab: Showcase & Viva Presentation Guide

This directory contains the offline-capable research dashboard for Project NonceGuard, prepared for the university research presentation and viva defense on **Thursday, 29 October 2026**.

---

## 1. Quick Launch & Execution

### Method A: Via Root Launcher Script (Recommended)
From the repository root:
```bash
./run_showcase.sh
```
*(or with custom port: `./run_showcase.sh --port 8080 --no-browser`)*

This starts the local Python server (strictly bound to `127.0.0.1`), serves the prebuilt static application from `showcase/dist/`, and connects the safe demonstration launcher backend.

### Method B: Via Python Directly
```bash
python3 showcase/serve.py --port 8000
```
Then open `http://127.0.0.1:8000/` in your browser.

### Method C: Development Mode (Vite Dev Server)
If you wish to run the interactive TypeScript development environment:
```bash
cd showcase
npm run dev
```
Runs at `http://127.0.0.1:5173/` with hot module reloading and proxies API requests to `http://127.0.0.1:8000`.

---

## 2. Zero-Network / Offline Resilience

The showcase is engineered for **100% offline operation** in examination halls without internet connectivity:
* **Zero External CDNs:** No external CSS, scripts, or analytics are fetched.
* **Zero External Web Fonts:** Uses clean system sans-serif and monospace font stacks (`ui-monospace, "SF Mono", Menlo, Consolas`).
* **Self-Contained Data:** All research datasets are preprocessed into `showcase/public/data/` (and compiled into `showcase/dist/data/`).
* **Static Assets:** React, TypeScript, and SVG chart components build to clean static assets via `npm run build`.

---

## 3. Data Flow & Provenance Architecture

All empirical experimental numbers displayed in the showcase are deterministically derived from the frozen research CSV files in `experiments/results/`:

```
Original CSVs (experiments/results/*.csv)
         │
         ▼
showcase/scripts/build_data.py (computes SHA-256, validates schemas, formats intervals)
         │
         ▼
showcase/public/data/*.json (derived JSON with cryptographic provenance)
         │
         ▼
Vite build pipeline (tsc && vite build)
         │
         ▼
showcase/dist/ (static production bundle with dist/data/*.json)
```

### Authoritative Data Mapping

| Showcase View | Primary Source CSV | Checksum (SHA-256) | Variables & Denominators |
| :--- | :--- | :--- | :--- |
| **Overview Metrics** | `experiments/results/phase2a_full.csv`<br>`experiments/results/phase2b_pilot_runs.csv` | `d13f84e753...`<br>`aca095c6ef...` | 250 Phase 2A runs (22 recoveries), 205 Phase 2B pilot runs (69 paired instances). |
| **Phase 2A Grid (5×5)** | `experiments/results/phase2a_full.csv` | `d13f84e753...` | 25 cells ($l \in \{3,4,5,6,8\} \times m \in \{10,20,30,40,50\}$), $n=10$ trials/cell. |
| **Phase 2A D5 Grid** | `experiments/results/phase2a_diag_grid_with_metrics.csv` | `ce261d2fdc...` | 180 runs across $\rho \in [0.7, 1.4]$ ($l \in \{4,5,6,8\}$). *Maintained strictly separate.* |
| **Predictor Analysis** | `experiments/results/phase2a_diag_overlay.csv` | `d6b44573f7...` | 250 instances with $\Delta = \log_2(\text{GH}) - \log_2(\|v\|_2)$ and $\mathcal{M} = \Delta - 0.0286 D$. |
| **LLL vs BKZ Pilot** | `experiments/results/phase2b_pilot_runs.csv`<br>`experiments/results/phase2b_pilot_summary.csv` | `aca095c6ef...`<br>`a9095019b8...` | 69 paired instances (Both: 14, BKZ-20 only: 35, LLL only: 0, Neither: 20). |
| **External Replication** | `experiments/results/phase2b_external_replication.csv` | `3103ad70ea...` | 100 runs ($l=5, m \in \{60,65,70,75,80\}$, 20 trials each, BKZ-20). |

---

## 4. Rebuilding Datasets & Assets

If experimental CSVs are ever refreshed, update derived datasets and recompile the frontend:

```bash
# 1. Regenerate derived JSON datasets with updated SHA-256 checksums
python3 showcase/scripts/build_data.py

# 2. Rebuild static distribution
cd showcase && npm run build
```

---

## 5. Live Deterministic Demo

The showcase includes both a UI launcher (bound to `/api/demo/run`) and a manual CLI command:

### CLI Execution
```bash
sage -python experiments/demo/run_demo.py
```

* **Execution Duration:** Measured at 2.73 seconds (Budget: $< 30$ seconds).
* **Test Case 1 (Expected Success):** $l=8$ bits, $m=40$ signatures, Dimension $D=42$. Gap $\Delta = +1.0712$ bits, Margin $= -0.1287$ bits, Key verified $[d]G == Q$ -> **SUCCESS**.
* **Test Case 2 (Expected Failure):** $l=5$ bits, $m=50$ signatures, Dimension $D=52$. Gap $\Delta = -0.5323$ bits, Margin $= -2.0179$ bits, Key not found -> **FAILURE**.

### Backend Security Policy
The local backend (`showcase/serve.py`):
1. Binds strictly to `127.0.0.1`.
2. Accepts only hardcoded case IDs (`case_1` or `case_2`).
3. Uses argument arrays (never shell strings) with a 30-second subprocess timeout.
4. Returns only structured execution metrics (`runtime_seconds`, `success`, `verification_passed`, `gap_bits`, etc.).
5. **Never returns private keys, signatures, environment variables, or file system contents.**

---

## 6. Troubleshooting & FAQ

1. **Port 8000 is occupied:**
   `showcase/serve.py` automatically scans subsequent ports (8001, 8002, etc.) until an available port is found.
2. **SageMath not found when running demo:**
   Ensure `sage` is available on your system `PATH`. On macOS with binary app installations, you can create a symlink:
   ```bash
   ln -s /Applications/SageMath-10-9.app/Contents/Frameworks/Sage.framework/Versions/Current/local/bin/sage /usr/local/bin/sage
   ```
3. **Data loading errors in browser:**
   Ensure you run the application via the local server (`./run_showcase.sh` or `python3 showcase/serve.py`) so modern browser security policies permit fetching the local JSON files.

---

## 7. Scope & Scientific Limitations

* **Synthetic Data Only:** All evaluations use pseudo-randomly generated `secp256k1` keys and signatures.
* **Controlled MSB Truncation:** Only top $l$ bits are evaluated.
* **Noisy Leakage:** **NOT IMPLEMENTED**.
* **Small Sample Sizes in Pilot:** Phase 2B pilot experiments utilized small sample sizes ($n=10$ for $l=8$; $n=3-5$ for $l \in \{4,5,6\}$); these illustrate relative algorithmic behavior, not universal theorems.
* **ECDSA Security:** Properly implemented ECDSA with uniform, unpredictable nonces (RFC 6979) remains secure against Hidden Number Problem lattice attacks.

# NonceGuard: Interactive Research Showcase

This directory contains the standalone, responsive, locally runnable research dashboard for Project NonceGuard, prepared for the university research presentation and viva on **Thursday, 29 October 2026**.

---

## 1. Quick Launch Instructions

### Option A: Via Python Local Server (Recommended)
From the repository root:
```bash
python3 showcase/serve.py
```
This automatically selects an available port (defaulting to `8000`), enables local CORS headers, and opens the dashboard at:
```
http://localhost:8000/showcase/
```

### Option B: Direct Offline File Viewing
Because all empirical experimental data is bundled in `showcase/data.js` and `showcase/vendor/chart.umd.min.js` is vendored locally, the dashboard can also be viewed directly in any modern browser without a web server:
```bash
open showcase/index.html
```

---

## 2. Experimental Data Pipeline & Provenance

The showcase visualizes genuine experimental data extracted directly from the validated CSV files in `experiments/results/`. It contains zero hand-smoothed or fabricated data points.

| Dashboard Section | Source CSV File | Record Count | Extracted Variables |
|---|---|---|---|
| **Overview Metrics** | `experiments/results/phase2a_full.csv`<br>`experiments/results/phase2b_pilot_runs.csv` | 250 rows<br>205 rows | Total trials, verified recoveries ($[d]G==Q$), paired instance counts, algorithm lists. |
| **Phase 2A Grid** | `experiments/results/phase2a_full.csv` | 250 rows | $5 \times 5$ cell matrix ($l \in \{3,4,5,6,8\}$, $m \in \{10,20,30,40,50\}$), success counts ($X/10$), runtimes. |
| **Lattice Intelligence** | `experiments/results/phase2a_diag_overlay.csv`<br>`experiments/results/phase2a_diag_grid_with_metrics.csv` | 430 instances ($250 + 180$) | Normalized leakage load $\rho = m \cdot l / 256$, per-instance Gaussian Heuristic gap, LLL margin $[\text{gap} - \log_2(1.02) \cdot D]$. |
| **LLL vs. BKZ Pilot** | `experiments/results/phase2b_pilot_runs.csv`<br>`experiments/results/phase2b_pilot_summary.csv` | 205 runs (69 paired instances) | Paired outcomes (Both: 14, Only BKZ-20: 35, Only LLL: 0, Neither: 20), per-cell rates, runtimes, RHF. |
| **External Replication** | `experiments/results/phase2b_external_replication.csv` | 100 rows | 5 benchmark cells matching Breitner & Heninger (FC 2019 §4.5), measured rates with Wilson 95% CIs. |

---

## 3. Updating Data from CSV Sources

If source CSVs are re-generated or updated, refresh the showcase bundle with:
```bash
python3 scripts/export_showcase_data.py
```
This re-reads all CSV files, validates totals, and regenerates `showcase/data.json` and `showcase/data.js`.

---

## 4. Running the Synthetic Live Demo

To execute the live deterministic command-line demonstration during a presentation:
```bash
/Applications/SageMath-10-9.app/Contents/Frameworks/Sage.framework/Versions/Current/local/bin/sage -python experiments/demo/run_demo.py
```
**Expected Duration:** $< 3\text{ seconds}$.

**Demonstrated Cases:**
- **Case 1 ($l=8, m=40$, seed 7300):** Algebraic invariant $v = C \cdot M$ passed; $\text{gap} = +1.0712\text{ bits}$; LLL succeeds and candidate is verified ($[d]G == Q$) in $\approx 0.40\text{s}$.
- **Case 2 ($l=5, m=50$, seed 5400):** Algebraic invariant $v = C \cdot M$ passed; $\text{gap} = -0.5323\text{ bits}$; LLL fails cleanly (target vector not in basis) in $\approx 0.44\text{s}$.

---

## 5. Troubleshooting & FAQ

- **Port already in use:** `python3 showcase/serve.py` automatically scans subsequent ports (8001, 8002, etc.) if port 8000 is occupied.
- **Charts not rendering:** Verify that `showcase/vendor/chart.umd.min.js` and `showcase/data.js` exist. Both are checked into the repository for offline resilience.
- **Python environment:** The server script `serve.py` and data exporter `export_showcase_data.py` use standard Python 3 standard library modules only (`http.server`, `socketserver`, `json`, `csv`). No third-party packages are required to run the showcase server.

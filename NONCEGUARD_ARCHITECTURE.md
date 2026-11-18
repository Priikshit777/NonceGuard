# NonceGuard System Architecture & Technical Specification

**Author:** NonceGuard Project Team  
**Evaluation Target Date:** 19 November 2026  
**Document Version:** 1.0 (Final Release)

---

## 1. System Overview

**NonceGuard** is an end-to-end research instrument that integrates a rigorous Python/SageMath cryptographic attack engine with a modern Vite/React single-page editorial showcase. The platform explores the limits of lattice-based private key recovery under ephemeral nonce leakage in ECDSA over `secp256k1`.

```
+-----------------------------------------------------------------------------------------+
|                                    CLIENT BROWSER                                       |
|                                                                                         |
|   +---------------------------------------------------------------------------------+   |
|   |                  NonceGuard Editorial Showcase (React 19 / TypeScript)          |   |
|   |  - 00 / Home (Hero Lattice Video, Signal Strip: 22/250, 35/68, 93/100, 36/40)   |   |
|   |  - 01 / Research (Phase 2A 5x5 Grid, Phase 2B Contingency Matrix, Benchmarks)   |   |
|   |  - 02 / Live Lab (Case 1 SUCCESS, Case 2 FAILURE, Custom Live Solver)           |   |
|   |  - 03 / Attack Pipeline (5-stage KaTeX walkthrough with V2 & V3 videos)         |   |
|   |  - 04 / Methodology (Glossary, Calibrated Limitations, Ethical Boundaries)      |   |
|   +---------------------------------------------------------------------------------+   |
+--------------------------------------------|--------------------------------------------+
                                             | HTTP / JSON (Port 5173)
                                             v
+-----------------------------------------------------------------------------------------+
|                                SHOWCASE BACKEND SERVER                                  |
|                          (showcase/serve.py - Python 3.14 / Sage)                       |
|                                                                                         |
|  - Static File Handler: Serves compiled SPA assets from showcase/dist/                  |
|  - Safe API Dispatcher: POST /api/demo/run with CORS, JSON body parser, & strict bounds |
|  - Process Isolator: Spawns argument-array subprocesses with 35s hard timeout           |
+--------------------------------------------|--------------------------------------------+
                                             |
                      +----------------------+----------------------+
                      | Subprocess Execution                        | Subprocess Execution
                      v                                             v
+--------------------------------------------+ +------------------------------------------+
|           Standard Demo Runner             | |           Custom Demo Runner             |
|    (experiments/demo/run_demo.py)          | |    (experiments/demo/run_custom_demo.py) |
|  - Case 1: l=8, m=40, seed=7300 (SUCCESS)  | |  - Arbitrary l in [3, 128]               |
|  - Case 2: l=5, m=50, seed=5400 (FAILURE)  | |  - Arbitrary m in [2, 100]               |
|  - Pure LLL reduction via SageMath / FPLLL | |  - Arbitrary seed in [0, 2^32 - 1]       |
+--------------------------------------------+ +------------------------------------------+
                      |                                             |
                      +----------------------+----------------------+
                                             v
+-----------------------------------------------------------------------------------------+
|                               CRYPTOGRAPHIC ENGINE (src/)                               |
|                                                                                         |
|   +-------------------+   +--------------------+   +---------------------------------+  |
|   | src/ecdsa/        |   | src/leakage/       |   | src/lattice/                    |  |
|   | - Curve secp256k1 |   | - MSB/LSB Slicing  |   | - Balanced HNP formulation      |  |
|   | - Sign & Verify   |   | - Noisy Gaussian   |   | - Kannan (m+2)x(m+2) matrix     |  |
|   | - Scalar Mult     |   |   Timing Channel   |   | - Gaussian Heuristic & Gap/Marg |  |
|   +-------------------+   +--------------------+   +---------------------------------+  |
|                                                                                         |
|   +---------------------------------------------------------------------------------+   |
|   | src/attacks/baseline.py                                                         |   |
|   | - FPLLL basis reduction (LLL / BKZ-20)                                          |   |
|   | - Candidate key extraction from penultimate coordinate of reduced basis rows   |   |
|   | - Strict cryptographic public-key verification: [d_candidate] * G == Q          |   |
|   +---------------------------------------------------------------------------------+   |
+-----------------------------------------------------------------------------------------+
```

---

## 2. Frontend Architecture

- **Framework:** React 19, TypeScript 5.7, Vite 6.
- **Visual Design System:** Manus dark editorial system:
  - Base theme: `#0b0d0d` background, `#111414` surface cards, `#151919` nested elements.
  - Accent colors: `#b7f977` (acid lime for success and active links), `#91e8ef` (spectral cyan for formulas and borders), `#f3bd69` (amber for sub-critical states and warnings).
  - Typography: `Manrope` for headings and body; `DM Mono` for numbers, equations, and code.
- **Mathematical Formula Rendering:** KaTeX 0.19 rendered via server-safe string conversion (`katex.renderToString`).
- **Icons:** `lucide-react`.
- **Media Asset Integration:**
  - `V1 / Hero Lattice`: Background video (`hero_lattice_v1.mp4`) with scanlines and orbital lines.
  - `V2 / Basis Reduction`: Walkthrough video (`reduction_transform_v2.mp4`) in Stage 4.
  - `V3 / HNP Transform`: Walkthrough video (`pipeline_network_v3.mp4`) in Stage 3.
  - WebP poster fallbacks for low-bandwidth or video failure scenarios.
- **State Management & Communication:**
  - Single-page anchor navigation with `IntersectionObserver` observing scroll positions.
  - Typed integration client (`showcase/src/integration.ts`) sending `POST /api/demo/run`.
  - Disconnected fallback state displayed if server connection fails (`STATE / DISCONNECTED`).

---

## 3. Backend Architecture

- **Module:** [showcase/serve.py](file:///Users/prikshit/Documents/NonceGuard/showcase/serve.py).
- **Runtime:** SageMath 10.x Python environment (port 5173 default, strictly bound to `127.0.0.1`).
- **Dual Functionality:**
  1. **Static HTTP File Server:** Resolves prebuilt assets directly from `showcase/dist/`, providing single-command startup.
  2. **Safe API Dispatcher:** Intercepts `/api/demo/run` for `GET` and `POST` requests.
- **Process Isolation & Safety Boundaries:**
  - Arguments passed strictly as arrays (`cmd = ["sage", "-python", str(SCRIPT), ...]`) — **zero shell strings** (`shell=False`).
  - Strict input boundary validation:
    - $l \in [3, 128]$
    - $m \in [2, 100]$
    - $\text{seed} \in [0, 2^{32} - 1]$
    - $\text{algo} \in \{\text{"LLL"}\}$
  - Subprocess execution governed by a hard 30s–35s timeout (`subprocess.TimeoutExpired` returns HTTP 504).
  - Suppression of private keys: Private key scalar $d$ and nonces $k_i$ are excluded from JSON serialization.

---

## 4. Cryptographic Attack Pipeline

The attack pipeline transforms partial nonce leakage into an exact Shortest Vector Problem:

```
  +------------------+
  | (r_i, s_i, z_i)  |  ECDSA Signatures
  +--------+---------+
           |
           v
  +------------------+
  | k_i = k_known+e_i|  MSB Leakage Extraction (Bounded: 0 <= e_i < 2^(256 - l))
  +--------+---------+
           |
           v
  +------------------+  Hidden Number Problem (HNP)
  |  t_i = r_i s_i^-1|  t_i d - u_i = e_i (mod n)
  |  u_i = z_i s_i^-1|  Centered around zero: |e_i| <= B/2
  +--------+---------+
           |
           v
  +------------------+  Kannan Embedding (Dimension D = m + 2)
  |  Matrix M (ZZ)   |  Planted target vector: v = (2^l e_1, ..., 2^l e_m, d, -n)
  +--------+---------+  Algebraic invariant check: v == C * M
           |
           v
  +------------------+  Lattice Basis Reduction
  |   B_red = LLL(M) |  Polynomial-time LLL or Block-size-20 BKZ
  +--------+---------+
           |
           v
  +------------------+  Candidate Key Extraction
  | d_cand from rows |  Penultimate coordinate: row[m] mod n
  +--------+---------+
           |
           v
  +------------------+  Public-Key Verification
  |  [d_cand]G == Q  |  Scalar multiplication check against secp256k1 public key
  +--------+---------+  Zero false positives observed
```

---

## 5. API Contract Specification

### Endpoint: `POST /api/demo/run`

#### Request Schema
```json
{
  "case_id": "case_1" | "case_2" | "custom",
  "l": 8,
  "m": 40,
  "seed": 7300,
  "algo": "LLL"
}
```

#### Response Schema (Success Case)
```json
{
  "case_id": "case_1",
  "case_title": "Case 1: Successful Recovery — Positive GH Gap (Expected SUCCESS)",
  "leaked_bits": 8,
  "signature_count": 40,
  "lattice_dimension": 42,
  "reduction_algorithm": "LLL (FPLLL / SageMath)",
  "runtime_seconds": 0.4452,
  "success": true,
  "verification_passed": true,
  "gap_bits": 1.0712,
  "margin_bits": -0.1287,
  "target_norm_bits": 257.1857,
  "gh_bits": 258.2569,
  "algebraic_check_passed": true,
  "executed_at_utc": "2026-11-18T18:07:44.125807+00:00"
}
```

#### Error Response Schema (HTTP 400 / 504)
```json
{
  "error": "Leaked bits l=2 out of valid range [3, 128].",
  "success": false,
  "verification_passed": false
}
```

---

## 6. Experimental Datasets & Research Artifacts

1. **`experiments/results/phase2a_full.csv`**
   - 250 rows across the $5 \times 5$ parameter grid ($l \in \{3,4,5,6,8\} \times m \in \{10,20,30,40,50\}$).
   - 22 verified recoveries: 2 recoveries at $(l=6, m=50)$ and 20 recoveries at $(l=8, m \in \{40, 50\})$.
2. **`experiments/results/phase2a_boundary_l8_supplement.csv`**
   - 120 rows evaluating $l=8$ bits across $m \in \{30, 32, 34, 36, 38, 40\}$.
   - 20 master seeds generating nested signature prefixes. First recovery onset observed at $m=36$ ($12/20$).
3. **`experiments/results/phase2b_pilot_runs.csv`**
   - 205 reduction runs across 69 unique instance hashes.
   - 68 complete paired comparisons between LLL and BKZ-20.
   - Contingency breakdown: 14 both succeeded, 35 BKZ-20 only, 0 LLL only, 19 neither.
4. **`experiments/results/phase2b_external_replication.csv`**
   - 100 rows evaluating 5 selected published benchmark parameter sets.
   - 93 verified recoveries ($16/20, 17/20, 20/20, 20/20, 20/20$).
5. **`experiments/noisy_leakage/results/noisy_leakage_summary.csv`**
   - 4 Gaussian noise conditions: $\rho \in \{0.00, 0.25, 0.50, 1.00\}$.
   - 36 verified recoveries out of 40 trials.


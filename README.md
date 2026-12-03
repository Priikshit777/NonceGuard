# NonceGuard: Empirical Study of Lattice-Based ECDSA Private-Key Recovery

[![Tests](https://img.shields.io/badge/Tests-22%2F22%20Passing-brightgreen.svg)]()
[![SageMath](https://img.shields.io/badge/SageMath-10.x%20%2F%20FPLLL-blue.svg)]()
[![Curve](https://img.shields.io/badge/Curve-secp256k1-orange.svg)]()
[![Frontend](https://img.shields.io/badge/Frontend-Vite%20%2F%20React%2019-purple.svg)]()
[![Evaluation](https://img.shields.io/badge/Status-Evaluation%20Ready-success.svg)]()

**NonceGuard** is an academic research platform and experimental study investigating ECDSA private-key recovery from partial and noisy ephemeral nonce leakage. It formulates the Hidden Number Problem (HNP) as an exact Shortest Vector Problem (SVP) using $(m+2) \times (m+2)$ Kannan embedding lattices, evaluated under polynomial-time Lenstra–Lenstra–Lovász (LLL) and block-size-20 Block Korkine–Zolotarev (BKZ-20) reduction algorithms.

### Full-Stack Architecture
- **Cryptographic Engine & Experiment Pipeline (Python / SageMath / FPLLL)**: `src/` (`ecdsa`, `hnp`, `lattice`, `leakage`, `attacks`, `noisy_leakage`) and `experiments/` implement secp256k1 signing, HNP linearization, $(m+2) \times (m+2)$ Kannan lattice construction, LLL and BKZ-20 reduction, and `[d_cand]G = Q` verification.
- **Local Research Server & Live Lab API (Python)**: `showcase/serve.py` and `showcase/lab_session.py` expose `/api/demo/run` and `/api/lab/*` over `127.0.0.1` with server-side secret quarantine and bounded SageMath subprocesses.
- **Interactive Web Showcase (TypeScript / React 19 / Vite / CSS)**: `showcase/src/` (`App.tsx`, `InteractiveLab.tsx`, `integration.ts`, `styles.css`) renders the empirical research explorer, Key Generation Studio, ECDSA signing, MSB leakage visualizer, and side-by-side LLL vs. BKZ-20 comparison console.

---

## 1. System Requirements & Dependencies

### Prerequisites
- **SageMath 10.x** (provides Python 3.11+, FPLLL, and exact arbitrary-precision integer matrix arithmetic)
- **Node.js 20+ & npm** (for building and running the Vite/React showcase frontend)
- **Supported Operating Systems:** macOS (ARM64 / Apple Silicon, Intel x86_64), Linux (x86_64)

### Python Environment Verification
Verify that `sage` is available on your system `PATH`:
```bash
sage --version
# Expected: SageMath version 10.x or newer
```

Python packages (managed within Sage's environment):
- `pytest`
- `scipy`
- `hypothesis`

---

## 2. Quick Start & Startup Instructions

### Step 1: Start the Local Research Server
The research server serves both the prebuilt production showcase frontend and the safe demo solver API (`/api/demo/run`):
```bash
sage -python showcase/serve.py --port 5173
```
Open **[http://127.0.0.1:5173](http://127.0.0.1:5173)** in your browser.

### Step 2: (Optional) Frontend Development Server
If modifying frontend code with hot module replacement (HMR):
```bash
cd showcase
npm install
npm run dev
```

### Step 3: Run the Cryptographic Regression Suite
```bash
sage -python -m pytest tests/ -v
```
**Verification:** All 22 tests must pass in approximately 35 seconds.

---

## 3. Project Directory Structure

```text
NonceGuard/
├── src/                                  # Core Cryptographic Implementation
│   ├── attacks/
│   │   └── baseline.py                   # Baseline Kannan embedding attack & candidate extraction
│   ├── ecdsa/
│   │   └── signer.py                     # secp256k1 curve parameters, ECDSA sign, verify, and scalar mult
│   ├── lattice/
│   │   └── constructor.py                # HNP matrix construction, target vector, and Gaussian Heuristic
│   └── leakage/
│       ├── generator.py                  # Exact MSB/LSB nonce leakage generator
│       └── noisy_channel.py              # Synthetic Gaussian timing-jitter leakage model
├── experiments/                          # Research Pipelines & Raw Datasets
│   ├── demo/
│   │   ├── run_demo.py                   # Verified runner for Case 1 (SUCCESS) and Case 2 (FAILURE)
│   │   └── run_custom_demo.py            # Parameterized runner for arbitrary l, m, and seed
│   ├── results/
│   │   ├── phase2a_full.csv              # Phase 2A 5x5 baseline matrix (250 trials, 22 recoveries)
│   │   ├── phase2a_boundary_l8_supplement.csv # Supplementary boundary sweep (m in {30..40}, 120 trials)
│   │   ├── phase2b_pilot_runs.csv        # Phase 2B paired comparison runs (205 runs, 68 complete pairs)
│   │   └── phase2b_external_replication.csv # External benchmarks replication (100 trials, 93 recoveries)
│   └── run_boundary_resolution.py        # Independent runner for boundary-resolution study
├── showcase/                             # Integrated Research Showcase (Manus Editorial UI)
│   ├── dist/                             # Compiled production bundle
│   ├── public/
│   │   ├── assets/                       # Cinematic MP4s (V1, V2, V3), WebP posters, and SVG marks
│   │   └── data/                         # Static JSON research fixtures
│   ├── src/
│   │   ├── App.tsx                       # Unified single-page application (4 pillars, 8 sections)
│   │   ├── integration.ts                # Typed client contract connecting UI to /api/demo/run
│   │   ├── styles.css                    # Dark editorial stylesheet (DM Mono & Manrope)
│   │   └── main.tsx                      # React 19 entry point with KaTeX math rendering
│   ├── package.json                      # Frontend dependencies
│   ├── vite.config.ts                    # Vite build configuration & loopback proxy
│   └── serve.py                          # Zero-dependency HTTP daemon & safe subprocess API runner
├── tests/                                # 22-Test Verification & Cryptographic Invariant Suite
│   ├── test_ecdsa.py                     # ECDSA sign/verify correctness
│   ├── test_hnp.py                       # Modular HNP algebraic identities
│   ├── test_leakage.py                   # Leakage bit slicing and bounds
│   ├── test_noisy_leakage.py             # Timing model and Gaussian noise properties
│   ├── test_phase1_5_validation.py       # Lattice dimensions and determinant preservation
│   └── test_phase2b_validation.py        # Candidate verification and unimodularity invariants
├── docs/                                 # Academic Reports & Errata
│   ├── BOUNDARY_RESOLUTION_EXPERIMENT.md # Boundary resolution methodology and empirical findings
│   ├── PHASE2B_PILOT_REPORT.md           # Paired algorithm comparison report
│   ├── NONCEGUARD_COMPLETE_STUDY_GUIDE.md# Viva preparation and theoretical questions
│   └── NONCEGUARD_SOURCE_CODE_REFERENCE.md# Line-by-line source code guide
├── NONCEGUARD_ARCHITECTURE.md            # System architecture and data flow document
├── NONCEGUARD_EVALUATION_GUIDE.md         # Evaluator demonstration walkthrough
├── NONCEGUARD_FINAL_READINESS_AUDIT.md   # Final release-readiness audit report
└── README.md                             # This document
```

---

## 4. Key Experimental Findings

| Experiment | Tested Scope | Observed Outcome | Statistical / Methodological Grounding |
| :--- | :--- | :---: | :--- |
| **Phase 2A Baseline** | $5 \times 5$ Grid ($l \in \{3,4,5,6,8\}, m \in \{10,20,30,40,50\}$) | **22 / 250** recoveries | Sub-critical regime yields 0% recovery; cliff transition occurs at $l=8$ bits for $m \ge 40$. |
| **Supplementary Boundary Sweep** | $l=8$ bits, $m \in \{30, 32, 34, 36, 38, 40\}$ (20 paired seeds) | **First onset at $m=36$ (12/20)** | 0/20 at $m \le 34$; 20/20 at $m \ge 38$. Comparisons are paired across nested signature prefixes. |
| **Phase 2B Paired Comparison** | 68 complete paired instances (LLL vs BKZ-20) | **+35 discordant pairs** (51.5% paired gain) | 14 both succeeded, 35 BKZ-20 only, 0 LLL only, 19 neither. Exact two-sided McNemar test: $p \approx 5.82 \times 10^{-11}$. |
| **External Replication** | 5 Published configurations ($m \in \{2,3,4,20,40\}$) | **93 / 100** recoveries | Replicated published regimes; distinction maintained between Kannan SVP embedding and published CVP forms. |
| **Noisy Timing Extension** | 4 Gaussian jitter conditions ($\rho \in \{0.00, 0.25, 0.50, 1.00\}$) | **36 / 40** recoveries | 10/10, 10/10, 10/10, 6/10 across noise conditions. Disclosed synthetic candidate pool and theoretical prior mismatch. |

---

## 5. Reproducibility Instructions

Every result in the paper and showcase can be reproduced using clean command-line invocations:

### 1. Main Demonstration (Cases 1 & 2)
```bash
sage -python experiments/demo/run_demo.py
```
- **Case 1 (Positive Margin, $l=8, m=40$):** Expected SUCCESS (~0.45s runtime).
- **Case 2 (Negative Gap, $l=5, m=50$):** Expected FAILURE (~0.46s runtime).

### 2. Custom Live Attack Runner
```bash
sage -python experiments/demo/run_custom_demo.py --l 8 --m 40 --seed 7300 --algo LLL
```

### 3. Boundary-Resolution Study
```bash
sage -python experiments/run_boundary_resolution.py
```
- Re-executes the 120-run study across master seeds `80000..80019` and verifies $m=36$ onset.

---

## 6. Scientific Limitations & Boundaries

1. **Heuristic Nature of the Gaussian Heuristic:** A negative Gaussian Heuristic gap indicates that the target vector is longer than expected random lattice vectors, serving as a heuristic indicator rather than a mathematical guarantee of solver failure.
2. **Mitigation Scope and Limitations of Countermeasures:** Deterministic nonce generation (RFC 6979) mitigates vulnerabilities arising from flawed or low-entropy pseudo-random number generators, but does not prevent side-channel leakage during subsequent cryptographic operations. Similarly, constant-time scalar multiplication addresses execution-duration timing channels, but does not protect against cache-line access variations, power analysis, electromagnetic emissions, or physical fault injection attacks.
3. **Statistical Evidence vs. Mathematical Proof:** The exact McNemar test outcome ($p \approx 5.82 \times 10^{-11}$) quantifies discordance in the observed paired sample, rather than proving universal algorithm dominance across all possible curve instances.
4. **Zero False Positives:** Zero false positives were observed across all experimental records because every candidate key is strictly verified against the public key via $[d_{\text{cand}}] G == Q$. This is an empirical record, not a formal proof of uniqueness in arbitrary lattices.

---

## 7. License & Ethical Use Notice

This software is developed strictly for academic research and educational evaluation of modern cryptographic implementations. All experiments utilize synthetically generated keys on secp256k1 under controlled simulated leakage. It must not be deployed against production systems, unauthorized networks, or keys not owned by the researcher.

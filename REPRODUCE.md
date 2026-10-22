# Project NonceGuard: Experimental Reproduction Guide

This guide provides exact commands, tool versions, deterministic seed conventions, and expected numerical outputs to reproduce all findings of Project NonceGuard from a clean checkout.

---

## 1. System Requirements & Tool Versions

- **Operating System:** macOS (Apple Silicon / Darwin arm64) or Linux x86_64
- **SageMath:** Version 10.9 (Release Date: 2026-05-04)
- **Python:** 3.13+ (or Sage's bundled Python 3.14)
- **Lattice Library:** `fpylll 0.6.4` (linked with `libfplll`)
- **Key Python Packages:** `scipy`, `numpy`, `matplotlib`, `pytest`

Verify environment:
```bash
sage --version
sage -python -c "import fpylll, scipy, matplotlib; print('fpylll:', fpylll.__version__)"
```

---

## 2. Test Suite Execution

Run the complete 12-test unit and regression suite:
```bash
sage -python -m pytest tests/
```
**Expected Output:**
```
============================== 12 passed in ~17s ==============================
```
Validates:
- ECDSA key generation, signing, and verification (`tests/test_ecdsa.py`)
- MSB leakage semantics and bit-shifting (`tests/test_leakage.py`)
- HNP equation derivation (`tests/test_hnp.py`)
- Exact algebraic validity $v = C \cdot M$ (`tests/test_phase1_5_validation.py`)
- Unimodularity $|\det U| = 1$ and control cell recoveries (`tests/test_phase2b_validation.py`)

---

## 3. Fast Interactive Live Demonstration (< 30 Seconds)

To verify end-to-end functionality on live synthetic instances:
```bash
sage -python experiments/demo/run_demo.py
```
**Expected Output:**
- **Case 1 ($l=8, m=40$, Seed 7300):** $v = C \cdot M$ PASSED, $\text{gap} = +1.0712\text{ bits}$, LLL runtime $\approx 0.4\text{s}$, Key Verification: `True`, Outcome: `SUCCESS`.
- **Case 2 ($l=5, m=50$, Seed 5400):** $v = C \cdot M$ PASSED, $\text{gap} = -0.5323\text{ bits}$, LLL runtime $\approx 0.4\text{s}$, Key Verification: `False`, Outcome: `FAILURE`.
- **Total Execution Time:** $\approx 2.5\text{ seconds}$ (well under the 30.0s requirement).

---

## 4. Replicating External Benchmarks (Breitner & Heninger FC 2019)

Run the 100-trial external replication across published secp256k1 parameter points:
```bash
sage -python experiments/diagnostics/external_replication.py
```
**Expected Results:**
- `(l=128, m=2, dim=4)`: 16/20 (80.0%) [95% CI: 58.4% - 91.9%] (BH published: 75% in dim 3)
- `(l=86, m=3, dim=5)`: 17/20 (85.0%) [95% CI: 64.0% - 94.8%] (BH published: 95% in dim 4)
- `(l=66, m=4, dim=6)`: 20/20 (100.0%) [95% CI: 83.9% - 100.0%] (BH published: 100% in dim 5)
- `(l=14, m=20, dim=22)`: 20/20 (100.0%) [95% CI: 83.9% - 100.0%] (BH published: 100% in dim 21)
- `(l=8, m=40, dim=42)`: 20/20 (100.0%) [95% CI: 83.9% - 100.0%] (BH published: 100%* in dim 41)
CSV written to: `experiments/results/phase2b_external_replication.csv`.

---

## 5. Replicating Predictor Analysis & Plot Generation

Run logistic regression modeling and generate publication figures:
```bash
sage -python experiments/diagnostics/predictor_analysis.py
sage -python scripts/make_figures.py
```
**Fitted Model Coefficients:**
1. $P(\text{success}) \sim \text{margin}$ where $\text{margin} = \text{gap} - \log_2(1.02) \cdot D$:
   - Intercept $\beta_0 = 12.1303$ [95% CI: 1.1538, 23.1068]
   - Slope $\beta_1 = 18.7720$ [95% CI: 1.4337, 36.1103]
   - 50% Threshold: $\text{margin} = -0.6462\text{ bits}$
2. $P(\text{success}) \sim \text{gap} + D$:
   - $\beta_1 (\text{gap}) = 20.1605$, $\beta_2 (D) = -0.5478$
   - Empirical cost per dimension: $-\beta_2 / \beta_1 = 0.02717\text{ bits/dim}$ (in close agreement with theoretical $\log_2(1.02) = 0.02857$)

**Generated Figures:**
- `plots/phase2a_success_heatmap.png`: Full $5 \times 5$ empirical success rate matrix.
- `plots/phase2b_success_vs_rho.png`: Success vs $\rho = m \cdot l / 256$ with Wilson 95% intervals.
- `plots/phase2b_success_vs_gap_rug.png`: Rug plot of instance outcomes vs Gaussian Heuristic gap.
- `plots/phase2b_success_vs_margin.png`: Unified sigmoid collapse over LLL margin.
- `plots/phase2b_pilot_comparison.png`: Paired comparison of LLL vs BKZ-10 vs BKZ-20.

---

## 6. Deterministic Seed Formulas

All synthetic instances are deterministically reconstructible:
- **Phase 2A Full Grid (250 runs):**
  $$\text{seed} = 3000 + 1000 \cdot \text{bits\_index} + 100 \cdot \text{sigcount\_index} + \text{trial\_idx}$$
  where $\text{bits\_index} \in [0, 4]$ ($l \in [3, 4, 5, 6, 8]$), $\text{sigcount\_index} \in [0, 4]$ ($m \in [10, 20, 30, 40, 50]$), $\text{trial\_idx} \in [0, 9]$.
- **Diagnostic D2 Overlay (250 runs):**
  $$\text{seed} = 13000 + 1000 \cdot \text{bits\_index} + 100 \cdot \text{sigcount\_index} + \text{trial\_idx}$$
- **Diagnostic D5 Informative Grid (180 runs):**
  $$\text{seed} = 23000 + 1000 \cdot l\text{\_idx} + 100 \cdot \rho\text{\_idx} + \text{trial\_idx}$$
- **External Replication (100 runs):**
  $$\text{seed} = 50000 + 1000 \cdot \text{cell\_idx} + \text{trial\_idx}$$
- **Phase 2B Pilot (BKZ):**
  $$\text{seed} = \text{int}(\text{sha256}(f\text{"phase2b|\{l\}|\{m\}|\{idx\}"}).\text{hexdigest}()[:8], 16)$$

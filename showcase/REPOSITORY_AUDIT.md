# NonceGuard Repository and Evidence Audit

**Date:** 26 October 2026  
**Auditor:** Frontend & Integration Engineer  
**Viva Target Date:** Thursday, 29 October 2026  
**Repository Root:** `/Users/prikshit/Documents/NonceGuard`  
**Git Tag viva-freeze SHA:** `6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`  
**Active Working Branch:** `showcase` (branched cleanly from `viva-freeze`)  
**Git Integrity Status:** `git diff --stat viva-freeze -- src tests docs experiments scripts` is completely **empty**.

---

## 1. Executive Summary & Research Boundaries

NonceGuard investigates empirical ECDSA private-key recovery from partial Most Significant Bit (MSB) nonce leakage using the Hidden Number Problem (HNP) and lattice basis reduction (LLL, BKZ-10, BKZ-20) on synthetic `secp256k1` data.

### Critical Research Scope Locks
1. **Synthetic Data Only:** All private keys, nonces, and signatures are synthetically generated using standard curves (`secp256k1`). No live network data, real funds, or user keys are evaluated.
2. **Deterministic Cryptographic Verification:** Key recovery is acknowledged if and only if the candidate scalar satisfies $[d_{\text{cand}}]G = Q$. No candidate is accepted based solely on vector norm.
3. **Noisy Leakage Status:** **NOT IMPLEMENTED**. No noise model, error-tolerant lattice, or noisy experimental data exists in the repository. All showcase views and documentation must explicitly display:  
   `"noise: not implemented"`.
4. **Frozen State:** All experiments, cryptographic implementations, and test suites are frozen. No new experiments or simulations may be executed.

---

## 2. Cryptographic Pipeline Architecture

The implementation lives under `src/` and consists of five core components:

| Module | Source File | Functionality & Derivation Basis |
| :--- | :--- | :--- |
| **ECDSA Signer** | `src/ecdsa/signer.py` | Synthetic key generation and ECDSA signing over `secp256k1` ($n, G$). |
| **Leakage Generator** | `src/leakage/generator.py` | Extracts top $l$ bits of ephemeral nonces $k_i = 2^{256-l}a_i + b_i$, where $0 \le b_i < 2^{256-l}$. |
| **HNP Equations** | `src/hnp/equations.py` | Algebraic reduction: $t_i \equiv r_i s_i^{-1} \pmod n$, $u_i \equiv 2^{256-l} a_i - z_i s_i^{-1} \pmod n$. |
| **Lattice Constructor** | `src/lattice/constructor.py` | Constructs $(m+2) \times (m+2)$ Kannan embedding matrix $M$ with diagonal scaling $2^l$. Target vector $v = (-b_1 2^l, \dots, -b_m 2^l, d, 2^{256})$. |
| **Baseline Attack** | `src/attacks/baseline.py` | Executes LLL reduction via SageMath/fpylll, scans basis rows for target candidates, and verifies $[d_{\text{cand}}]G = Q$. |

---

## 3. Authoritative Datasets and Schemas

All original experimental result files reside in `experiments/results/`. Every dataset was hashed with SHA-256 and checked for schema validity:

### 3.1. Primary Experimental Datasets

| Dataset | Relative Path | Rows | SHA-256 Checksum | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 2A Full Grid** | `experiments/results/phase2a_full.csv` | 250 | `d13f84e753289f055074ae5ac353d920dcd163cbdb814fbe169f09996568a82e` | 5×5 full grid ($l \in \{3,4,5,6,8\}$ bits, $m \in \{10,20,30,40,50\}$ signatures, 10 trials/cell). 22 verified recoveries. |
| **Phase 2A Diagnostic Overlay** | `experiments/results/phase2a_diag_overlay.csv` | 250 | `d6b44573f7a9e802305386b68aec5673c0f82e8b7cf82123028a81e80f973cab` | Matched per-instance geometric metrics for Phase 2A: $\log_2(\text{det})$, $\log_2(\|v\|_2)$, $\log_2(\text{GH})$, gap $\Delta$, LLL margin $\mathcal{M}$. |
| **Phase 2A D5 Grid** | `experiments/results/phase2a_diag_grid.csv` | 180 | `9d4610716610972bcee040efdcb45eaf64848556df522a5ff1668b1df143a858` | Informative grid scaled by information load $\rho \in [0.7, 1.4]$ across $l \in \{4,5,6,8\}$. 18 parameter cells, 10 seeds each. |
| **Phase 2A D5 Grid with Metrics** | `experiments/results/phase2a_diag_grid_with_metrics.csv` | 180 | `ce261d2fdc8e18845185427090985659cee315813e4993323076288d6db47da8` | D5 grid with computed $\text{GH}$, gap $\Delta$, and LLL margin $\mathcal{M}$ per run. |
| **Phase 2B Pilot Runs** | `experiments/results/phase2b_pilot_runs.csv` | 205 | `aca095c6ef744f332c484f55e09a2f8795783a82a9040575f61e7231665e94f5` | Paired comparison across LLL, BKZ-10, and BKZ-20 on 69 problem instances (205 total runs). |
| **Phase 2B Pilot Summary** | `experiments/results/phase2b_pilot_summary.csv` | 24 | `a9095019b8ec429d7a5a5aadfb082090eadd3a8ff8cf9ba8b9e98807bc4bc3fb` | Cell-level aggregation for Phase 2B pilot with Wilson score 95% confidence intervals and median runtimes. |
| **External Replication** | `experiments/results/phase2b_external_replication.csv` | 100 | `3103ad70ead8a9d2a67b9263479313750da7d8cb3e1930471e6ed04588510f41` | Replication of Breitner & Heninger §4.5 ($l=5$ bits, $m \in \{60,65,70,75,80\}$, 20 trials/cell, BKZ-20). |

### 3.2. Supporting Diagnostic & Pilot Datasets

| Dataset | Relative Path | Rows | SHA-256 Checksum | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 2A Controls (D1-D4)** | `experiments/results/phase2a_diag_controls.csv` | 50 | `fb80330019223e8006f1a76555117bf612b4fb78fd0359c3e0d330155eba1fde` | Positive control, reference solver cross-validation, and dimension scaling. |
| **Phase 1.5 Grid** | `experiments/results/phase1_5_grid.csv` | 45 | `eecef500ce9b2016c8919f47c925ac9a2526d0757f3a247bc3a9ae1e49792593` | Early exploratory grid ($l \in \{4,5,6\}$, $m \in \{20,30,40\}$). |
| **Phase 2A Pilot** | `experiments/results/phase2a_pilot.csv` | 27 | `1a4cf247791a7a36e6a66c72172a9d492a0bf16f6a962a607a0de1e059db2a2c` | Pre-benchmark pilot runs for Phase 2A. |

---

## 4. Existing Plotting Scripts and Figures

* **Generation Script:** `scripts/make_figures.py`
* **Plot Directory:** `plots/`
  1. `plots/phase2a_success_heatmap.png`: Empirical 5×5 recovery rate heatmap.
  2. `plots/phase2a_runtime.png`: LLL runtime distribution vs signature count.
  3. `plots/phase2b_pilot_comparison.png`: Grouped recovery rates for LLL vs BKZ-10 vs BKZ-20.
  4. `plots/phase2b_success_vs_gap_rug.png`: Empirical success probability vs Gaussian Heuristic gap with instance rug plot.
  5. `plots/phase2b_success_vs_margin.png`: Empirical success probability vs LLL margin ($\mathcal{M} = \Delta - 0.0286 D$).
  6. `plots/phase2b_success_vs_rho.png`: Success probability vs normalized information load $\rho = m \cdot l / 256$.

---

## 5. Existing Demo Entry Point & Exact Safe Execution

The verified deterministic demonstration is implemented in:
`experiments/demo/run_demo.py`

### Exact Safe Command
```bash
sage -python experiments/demo/run_demo.py
```
* **Measured Execution Time:** 2.729 seconds (Acceptance criterion: $< 30$ seconds).
* **Test Case 1 (Expected Success):** $l=8$ bits, $m=40$ signatures, Dimension $D=42$, Seed 7300. Gap $\Delta = +1.0712$ bits, Margin $= -0.1287$ bits, Runtime $0.454$s. Extracted candidate matches public key: `Key Verification (d*G == Q): True` -> **SUCCESS**.
* **Test Case 2 (Expected Failure):** $l=5$ bits, $m=50$ signatures, Dimension $D=52$, Seed 5400. Gap $\Delta = -0.5323$ bits, Margin $= -2.0179$ bits, Runtime $0.548$s. No candidate extracted -> **FAILURE**.
* **Process Safety:** Accepts no shell strings; hardcoded deterministic seeds; strictly synthetic ECDSA keys.

---

## 6. Test Suite and Verification

The test suite covers curve arithmetic, leakage extraction, HNP equation generation, Kannan lattice embedding, and regression checks:

* **Execution Command:** `sage -python -m pytest`
* **Test Files:**
  * `tests/test_ecdsa.py` (Curve constants, synthetic signing, verification)
  * `tests/test_hnp.py` (Algebraic correctness of coefficients $t_i, u_i$)
  * `tests/test_leakage.py` (MSB truncation and bound validation)
  * `tests/test_phase1_5_validation.py` (Phase 1.5 pipeline regression)
  * `tests/test_phase2b_validation.py` (Phase 2B paired comparison and metric checks)
* **Status:** 12 passed in 13.79s.

---

## 7. Known Inconsistencies & Statistical Caveats

1. **Dataset Separation Rule (Do Not Merge):**
   * The **Phase 2A Full Grid** (`phase2a_full.csv`, $N=250$) has uniform $n=10$ trials per $(l,m)$ cell across a regular grid.
   * The **D5 Informative Grid** (`phase2a_diag_grid.csv`, $N=180$) has non-uniform $(l,m)$ coordinates determined by fixing information load $\rho \in [0.7, 1.4]$.
   * **Rule:** These datasets must be displayed in separate views and never merged into a single pooled sample.
2. **Phase 2B Pilot Sample Sizes:**
   * $l=8, m \in \{24,28,32,36,40\}$ has $n=10$ instances per cell.
   * $l \in \{4,5,6\}$ has $n=3$ to $5$ instances per cell (exploratory pilot sample).
   * **Rule:** Display Wilson score 95% confidence intervals and clearly label the pilot nature of the data.
3. **Breitner & Heninger Formulation Difference:**
   * Breitner & Heninger §4.5 use an $(m+1) \times (m+1)$ CVP lattice where one equation is eliminated by dividing by $t_0$.
   * NonceGuard uses an $(m+2) \times (m+2)$ Kannan embedding lattice that directly includes the private key $d$ as an unknown.
   * **Rule:** Note this formulation difference clearly on the replication display.
4. **Theoretical Heuristic Limits:**
   * The Gaussian Heuristic ($\Delta = \log_2(\text{GH}) - \log_2(\|v\|_2)$) predicts vector existence under random lattice assumptions, but LLL suffers from an approximation factor penalty ($\sim 0.0272$ bits/dim).
   * **Rule:** A positive gap does not mathematically guarantee recovery, nor does a negative gap guarantee impossibility in individual deterministic instances.

---

## 8. Unsupported Sections & Gaps

* **Noisy Leakage:** Not implemented. No code or data. Any noise UI must display "noise: not implemented".
* **Arbitrary Bit Leakage (LSB / Mid):** Mathematically documented in `docs/HNP_DERIVATION.md`, but not experimentally benchmarked.
* **Large BKZ Block Sizes ($\beta > 20$):** Not tested due to exponential runtime growth.
* **Sieving Algorithms:** Not implemented.

Audit concluded and verified against frozen commit `6f2a4af`.

# NonceGuard: Showcase Evidence Audit Report

**Audit Date:** 2026-10-26  
**Auditor:** Anti (Lead Implementation & Research-Presentation Engineer)  
**Branch:** `showcase` (branched from commit `6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`, tagged `viva-freeze`)  
**Scope:** Pre-showcase verification of empirical experimental CSVs, documented statistics, regression tests, and live demonstration.

---

## 1. Executive Audit Finding

All underlying experimental CSV records in `experiments/results/` were programmatically re-audited and cross-checked against `docs/PHASE2B_VALIDATION.md`, `docs/PHASE2B_PILOT_REPORT.md`, `docs/PHASE2A_ERRATA.md`, and `REPRODUCE.md`.

**Verdict: ZERO DISCREPANCIES DETECTED.**
All reported totals, per-cell recovery rates, paired outcomes, runtimes, and confidence intervals in the documentation match the exact ground-truth records in the underlying CSV files without exception.

---

## 2. Quantitative Verification of Empirical Datasets

### 2.1 Phase 2A Original LLL Benchmark (`experiments/results/phase2a_full.csv`)
- **Total Experimental Records:** 250 rows (exactly $5 \times 5 \times 10$).
- **Overall Verified Recoveries:** 22 / 250 (8.80%).
- **Leakage Bit Values ($l$):** $[3, 4, 5, 6, 8]$ bits.
- **Signature Counts ($m$):** $[10, 20, 30, 40, 50]$ signatures.
- **Deterministic Trials per Cell:** 10 trials ($\text{seed} = 3000 + 1000 \cdot \text{bits\_idx} + 100 \cdot \text{sigs\_idx} + \text{trial\_idx}$).
- **Per-Cell Empirical Recovery Breakdown:**
  - $l = 3$: $0/10, 0/10, 0/10, 0/10, 0/10$ ($0/50$, $0.0\%$)
  - $l = 4$: $0/10, 0/10, 0/10, 0/10, 0/10$ ($0/50$, $0.0\%$)
  - $l = 5$: $0/10, 0/10, 0/10, 0/10, 0/10$ ($0/50$, $0.0\%$)
  - $l = 6$: $0/10, 0/10, 0/10, 0/10, 2/10$ ($2/50$, $4.0\%$) — recovery occurs only at $m=50$
  - $l = 8$: $0/10, 0/10, 0/10, 10/10, 10/10$ ($20/50$, $40.0\%$) — consistent saturation at $m \ge 40$
- **Verification Invariant Check:**
  Every row where $\text{success} == \text{True}$ satisfies $\text{recovery\_verified} == \text{recovered\_key\_match} == \text{True}$ ($[d_{\text{cand}}]G == Q$). Zero false positives or invariant violations exist.

---

### 2.2 Phase 2B Pilot Experiment (`experiments/results/phase2b_pilot_runs.csv`)
- **Total Reduction Runs Recorded:** 205 runs.
- **Unique Synthetic Instances:** 69 paired instances (canonical SHA-256 instance hashes).
- **Compared Algorithms:** Standard LLL ($\delta=0.99$), BKZ-10 ($\beta=10$), BKZ-20 ($\beta=20$).
- **Paired Outcome Invariant Check:**
  - **Both LLL & BKZ-20 Succeeded:** 14 instances (20.29%)
  - **Only BKZ-20 Succeeded (LLL Failed):** 35 instances (50.72%)
  - **Only LLL Succeeded (BKZ-20 Failed):** **0 instances (0.00%)**
  - **Neither Succeeded:** 20 instances (28.99%)
  - **Sum of Mutually Exclusive Classes:** $14 + 35 + 0 + 20 = 69$ instances.
- **Per-Cell Performance Concordance:**
  - Control $(8, 50, D=52)$: LLL 5/5, BKZ-10 5/5, BKZ-20 5/5 ($100.0\%$).
  - Boundary $(8, 36, D=38)$: LLL 5/10 ($50\%$) $\to$ BKZ-10 7/10 ($70\%$) $\to$ BKZ-20 10/10 ($100\%$).
  - Boundary $(6, 56, D=58)$: LLL 3/10 ($30\%$) $\to$ BKZ-10 8/10 ($80\%$) $\to$ BKZ-20 10/10 ($100\%$).
  - Boundary $(6, 52, D=54)$: LLL 1/10 ($10\%$) $\to$ BKZ-10 3/10 ($30\%$) $\to$ BKZ-20 10/10 ($100\%$).
  - Borderline $(6, 47, D=49)$: LLL 0/10 ($0\%$) $\to$ BKZ-10 0/10 ($0\%$) $\to$ BKZ-20 1/10 ($10\%$).
  - High-dim $(5, 82, D=84)$: LLL 0/10 ($0\%$) $\to$ BKZ-10 3/10 ($30\%$) $\to$ BKZ-20 10/10 ($100\%$).
  - High-dim $(5, 67, D=69)$: LLL 0/10 ($0\%$) $\to$ BKZ-10 0/10 ($0\%$) $\to$ BKZ-20 3/10 ($30\%$).
  - Low-leakage barrier $(4, 90, D=92)$: LLL 0/4, BKZ-10 0/3, BKZ-20 0/3 ($0.0\%$).
- **Extraction Integrity:**
  $\text{target\_in\_basis\_not\_extracted} == 0$ on all 205 runs. Whenever the target vector entered the reduced basis, it was extracted and verified.

---

### 2.3 External Published Replication (`experiments/results/phase2b_external_replication.csv`)
Replication of Breitner & Heninger (*Biased Nonce Sense*, Financial Cryptography 2019, Section 4.5):
- **Total Runs:** 100 runs (20 trials each across 5 cells).
- **Concordance with Published Rates:**
  - $(l=128, m=2, D=4)$: NonceGuard **16/20 (80.0%)** [95% CI: 58.4% - 91.9%] vs. BH published ~75% (in dim 3).
  - $(l=86, m=3, D=5)$: NonceGuard **17/20 (85.0%)** [95% CI: 64.0% - 94.8%] vs. BH published ~95% (in dim 4).
  - $(l=66, m=4, D=6)$: NonceGuard **20/20 (100.0%)** [95% CI: 83.9% - 100.0%] vs. BH published 100% (in dim 5).
  - $(l=14, m=20, D=22)$: NonceGuard **20/20 (100.0%)** [95% CI: 83.9% - 100.0%] vs. BH published 100% (in dim 21).
  - $(l=8, m=40, D=42)$: NonceGuard **20/20 (100.0%)** [95% CI: 83.9% - 100.0%] vs. BH published 100%* (in dim 41).
- **Difference Note:** NonceGuard uses Kannan embedding retaining private key $d$ (dimension $m+2$), whereas BH eliminated $y$ (dimension $m+1$). Ballpark replication is established across all parameter points.

---

### 2.4 Diagnostic Regression Models (`experiments/results/phase2a_diag_overlay.csv` & `phase2a_diag_grid.csv`)
- **Total Fresh Instances:** 430 instances ($250 + 180$).
- **Model 1 ($P(\text{success}) \sim \text{margin}$):**
  - $\beta_0 = 12.1303$, $\beta_1 = 18.7720$.
  - 50% recovery threshold at $\text{margin} = -0.6462\text{ bits}$.
- **Model 2 ($P(\text{success}) \sim \text{gap} + D$):**
  - $\beta_1 (\text{gap}) = 20.1605$, $\beta_2 (D) = -0.5478$.
  - Empirical penalty per dimension: $-\beta_2 / \beta_1 = 0.02717\text{ bits/dim}$ (in tight agreement with theoretical $\log_2(1.02) = 0.02857\text{ bits/dim}$).

---

## 3. Test Suite & Demo Verification

- **Unit and Integration Tests:** `pytest tests/` executed cleanly with 12/12 passing in 19.22s.
- **Synthetic Live Demonstration:** `experiments/demo/run_demo.py` executed cleanly in 2.504s:
  - Solvable case ($l=8, m=40$, seed 7300): $v = C \cdot M$ passed, $\text{gap} = +1.0712$, recovered and cryptographically verified $[d]G == Q$ in 0.40s.
  - Sub-threshold case ($l=5, m=50$, seed 5400): $v = C \cdot M$ passed, $\text{gap} = -0.5323$, LLL failed to recover in 0.44s.

---

## 4. Conclusion & Showcase Authorization

The evidence base is complete, accurate, self-consistent, and directly verified against the raw CSV files. Proceeding to Phase 2 (Building the Interactive Research Dashboard) is fully authorized.

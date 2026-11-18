# NonceGuard — Final Completion & Research Integrity Audit

**Audit Timestamp:** 17 November 2026 (Ref: 2026-11-17T20:58:00+05:30)  
**Evaluator:** Antigravity (Google DeepMind Agentic System)  
**Repository:** `/Users/prikshit/Documents/NonceGuard`  
**Current Branch:** `design-editorial-lab`  
**Commit Reference:** `d00b6cb` (HEAD) | Frozen Release Tag: `viva-freeze` (`6f2a4af`)  
**Overall Verdict:** **AMBER — Usable, highly rigorous research core, but outstanding working-tree hygiene and UI clutter require attention before final academic submission.**

---

## Executive Summary & Verdict Rationale

| Dimension | Status | Summary Evaluation |
| :--- | :---: | :--- |
| **Cryptographic Core** | **READY** | secp256k1 ECDSA, HNP transformation, Kannan embedding ($D = m+2$), LLL ($\delta=0.99$), BKZ-10/20, candidate extraction, and $[d]G == Q$ zero-false-positive gate (observed across all audited experimental records, not a universal guarantee) are 100% verified. |
| **Test Suite** | **READY** | All 22 automated pytest/SageMath tests pass in 33.92s with zero failures or deprecation warnings. |
| **Primary Experimental Datasets** | **READY** | Exact 1:1 reconciliation for Phase 2A (250 trials), Phase 2B (205 runs, 68 complete pairs), External Replications (100 trials), and Noisy Leakage (40 trials). |
| **Supplementary 120-Run Study** | **NEEDS ATTENTION** | Completed and statistically sound ($N=120$), but is an exploratory extension using nested signature prefixes across 20 paired instances that must remain strictly delineated from the 250-trial headline baseline. |
| **Statistical Integrity** | **READY** | Exact two-sided McNemar paired test validated: $n = 35, p \approx 5.82 \times 10^{-11}$. Disclaimers regarding CVP vs SVP and synthetic timing noise are rigorously positioned. |
| **Live Backend API** | **READY** | `showcase/serve.py` loopback daemon verified: Case 1 (positive margin, recovery), Case 2 (negative gap, non-recovery), and custom parameter sweeps run with strict timeouts and parameter bounds. |
| **Working-Tree & Git Hygiene** | **NEEDS ATTENTION** | Uncommitted modifications in `showcase/` and `docs/PHASE2B_PILOT_REPORT.md`; multiple untracked files (`scripts/`, `reports/figures/`, `.DS_Store`). |
| **Frontend Architecture & UX** | **NEEDS ATTENTION** | Builds cleanly (`tsc && vite build`), but visual inspection reveals severe cognitive overload: stacked 5-question cards, duplicate viva panels, and dashboard card fragmentation. |

**Verdict Justification:**  
NonceGuard's mathematical modeling, experimental validation, and scientific reproducibility are of graduate-level quality and substantially exceed standard mini-project expectations. However, it cannot be rated **GREEN** today because:
1. The working tree on `design-editorial-lab` contains uncommitted changes and uncurated scripts.
2. The supplementary 120-run study (`phase2a_boundary_l8_supplement.csv`) is untracked and requires explicit framing in release notes so it is not confused with the frozen Phase 2A baseline.
3. The frontend user experience, while feature-complete, suffers from severe visual noise, competing badge colors, and repeated question frameworks that obscure the research clarity.

---

## 1. Repository & Git Integrity Audit

### 1.1 Branch and Head State
* **Current Branch:** `design-editorial-lab`
* **Head Commit:** `d00b6cb` (`docs: apply final academic accuracy corrections to rubric, benchmark wording, and limitations`)
* **Tracking Branch:** `origin/main` (diverged on local research/lab branches)
* **Historical Release Tag:** `viva-freeze` (`6f2a4af`) — securely points to the frozen pre-viva milestone and remains intact and immutable.

### 1.2 Working-Tree Status & Uncommitted Changes
Inspection of `git status` reveals 7 tracked modified files and untracked asset/script paths:
* **Modified tracked files:**
  * `docs/PHASE2B_PILOT_REPORT.md`: Necessary correction reconciling the 68 vs 69 paired instances and formalizing the exact McNemar test.
  * `showcase/index.html`: Minor cleanup.
  * `showcase/src/App.tsx`: Navigation and Guided mode wiring.
  * `showcase/src/components/Overview.tsx`: Editorial HUD and video backdrops.
  * `showcase/src/components/PipelineExplainer.tsx`: Video embedding updates.
  * `showcase/src/index.css` & `showcase/style.css`: Large-scale stylesheet expansions (~4,100 additions).
* **Untracked files:**
  * `experiments/results/phase2a_boundary_l8_supplement.csv` (120 rows)
  * `experiments/run_boundary_resolution.py`
  * `docs/BOUNDARY_RESOLUTION_EXPERIMENT.md`
  * `reports/` (containing compiled PDF reports, figures, and HTML deliverables)
  * `scripts/` (QA audit, screenshot capture scripts, figure generation)
  * `showcase/public/videos/` (Google Flow video assets: V1, V2, V3)

> [!IMPORTANT]
> **Action Required Before Submission:** None of the historical datasets in `experiments/results/` have been corrupted or overwritten. However, untracked artifacts must be cleanly staged or added to `.gitignore` before final branch merging.

---

## 2. Research & Cryptographic Verification

Every core cryptographic stage in `src/` and test in `tests/` was audited against algorithmic specifications:

1. **ECDSA Signing & Verification (`src/ecdsa/signer.py`, `verifier.py`):**
   * Uses standard secp256k1 parameters ($p = 2^{256} - 2^{32} - 977$, prime order $n = 0xFFFFFFFF...BAAEDCE6AF48A03BBFD25E8CD0364141$).
   * Implements exact point addition, doubling, scalar multiplication via double-and-add, and signature generation $s \equiv k^{-1}(z + r \cdot d) \pmod n$.
2. **Partial Nonce Leakage Modeling (`src/leakage/msb.py`):**
   * Exactly extracts top $l$ MSBs: $a_i = \lfloor k_i / 2^{256-l} \rfloor$.
   * Zero-centering transformation properly computes error center $c_i = 2^{255-l}$ and centered noise $e_i \in [-2^{255-l}, 2^{255-l}]$.
3. **Hidden Number Problem Formulation (`src/hnp/formulation.py`):**
   * Correctly inverts $s_i \pmod n$.
   * Computes multipliers $t_i = r_i s_i^{-1} \pmod n$ and offsets $u_i = (2^{256-l} a_i + c_i - z_i s_i^{-1}) \pmod n$.
4. **Kannan Embedding Construction (`src/lattice/constructor.py`):**
   * Builds full $(m+2) \times (m+2)$ integer matrix: $m$ modulus rows scaled by $W_i = 2^l$, 1 multiplier row containing secret $d$ scaled by $W_{d} = 1$, and 1 constant row scaled by $M = 2^{255-l}$.
5. **Basis Reduction (`src/lattice/reducer.py`):**
   * Wraps FPLLL and SageMath with parameter validation ($\delta = 0.99$).
   * Supports block sizes $\beta = 10$ and $\beta = 20$ for BKZ reduction.
6. **Candidate Extraction & Public-Key Verification (`src/lattice/extractor.py`):**
   * Scans basis vectors, extracts candidate private key $d_{\text{cand}} = |v_{m+1, j}|$, tests $d_{\text{cand}}$ and $(n - d_{\text{cand}})$, and gates acceptance strictly on $[d_{\text{cand}}]G == Q$.
   * **Zero False-Positive Observation:** In all 595 audited experimental records across our test campaigns, zero false positives were observed. We explicitly qualify this as an empirical observation from the audited records, not a universal theoretical guarantee across arbitrary lattices or unconstrained parameters.

---

## 3. Dataset Reconciliation Matrix

We executed independent Python/Sage verification scripts directly against all raw CSV datasets in the repository. The results reconcile with complete precision:

| Experiment Scope | Dataset Path | Total Executions | Recoveries Verified | Verification Rate | Exact Match |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Phase 2A Full Baseline** | `experiments/results/phase2a_full.csv` | **250** | **22** | 8.8% | **YES (22/250)** |
| **Phase 2A Diagnostic Grid** | `experiments/results/phase2a_diag_grid.csv` | **180** | **42** | 23.3% | **YES (42/180)** |
| **Phase 2B Pilot Runs** | `experiments/results/phase2b_pilot_runs.csv` | **205** | **63** | 30.7% | **YES (205 total)** |
| **Phase 2B Paired Instances** | `experiments/results/phase2b_pilot_runs.csv` | **68** | — | — | **YES (68 pairs)** |
| **External Benchmarks** | `experiments/results/phase2b_external_replication.csv` | **100** | **93** | 93.0% | **YES (93/100)** |
| **Noisy Timing Extension** | `experiments/noisy_leakage/results/noisy_leakage_runs.csv` | **40** | **36** | 90.0% | **YES (36/40)** |

### Detailed Phase 2B Paired Breakdown ($N = 68$ Complete Pairs)
* **Both Succeeded:** 14 instances (20.6%)
* **BKZ-20 Only Succeeded:** 35 instances (51.5%)
* **LLL Only Succeeded:** 0 instances (0.0%)
* **Neither Succeeded:** 19 instances (27.9%)
* **Outcome Difference:** In the 68 tested paired comparisons, BKZ-20 exhibited a **51.5 percentage-point paired outcome difference** over LLL ($35/68$ instances where BKZ-20 recovered the key and LLL failed, with 0 instances favoring LLL).
* *Note on 69th raw instance:* Exactly 68 instances possess complete evaluations for both LLL and BKZ-20. One instance at $(l=4, m=90)$ logged an LLL run without a corresponding BKZ-20 run and is cleanly excluded from the paired denominator.

---

## 4. Supplementary 120-Run Experiment Audit

**File Inspected:** `experiments/results/phase2a_boundary_l8_supplement.csv` (121 lines, 120 data rows)  
**Supporting Documentation:** `docs/BOUNDARY_RESOLUTION_EXPERIMENT.md`  
**Runner Script:** `experiments/run_boundary_resolution.py`  

### Methodological Inspection: Master Seeds & Nested Signature Prefixes
Inspection of `experiments/run_boundary_resolution.py` (lines 216–296) establishes the exact experimental design:
* **20 Synthetic Master Instances:** Exactly 20 master seeds ($80000, \dots, 80019$) were used. Each master seed generated an independent private key $d \in [1, n-1]$ and a sequence of 40 synthetic ECDSA signatures once (`generate_master_instance(seed, max_sigs=40, l=8)`).
* **Nested Signature Prefixes:** For each instance, evaluations at $m \in \{30, 32, 34, 36, 38, 40\}$ were executed by taking the nested prefix slice `sigs_40[:m]`.
* **Paired Comparisons:** Because the same 20 synthetic instances are evaluated across increasing values of $m$, **comparisons across signature counts are strictly paired within each instance**.

### Empirical Outcomes & Academic Qualification:
* $m = 30$: 0 / 20 recoveries (0.0%)
* $m = 32$: 0 / 20 recoveries (0.0%)
* $m = 34$: 0 / 20 recoveries (0.0%) — Note: mean Gaussian Heuristic gap is slightly positive (+0.043b), yet LLL recovery is 0%.
* $m = 36$: **12 / 20 recoveries (60.0%)** — **The first non-zero observed recovery rate occurred at $m = 36$ (12/20) under the tested configuration.**
* $m = 38$: **20 / 20 recoveries (100.0%)**
* $m = 40$: **20 / 20 recoveries (100.0%)**

> [!IMPORTANT]
> **Observation vs. Guarantee:** The 0/20 recoveries observed at $m \in \{30, 32, 34\}$ and the 20/20 recoveries observed at $m \in \{38, 40\}$ are **empirical observations from this specific supplementary experiment under pure LLL reduction on secp256k1**, not universal mathematical guarantees. Stronger reduction algorithms, alternate curve parameters, or different embedding constants can shift these empirical bounds.
>
> **Classification:** **EXPLORATORY SUPPLEMENTARY STUDY.** This dataset fine-tunes the transition boundary between $m=30$ and $m=40$ at $l=8$ bits. It must remain designated as an exploratory supplementary investigation and must **never** displace or overwrite the frozen 250-trial Phase 2A baseline in headline findings.

---

## 5. Research Integrity & Statistical Claims Audit

### 5.1 Exact McNemar Paired Test Calculation
We re-verified the statistical significance of BKZ-20 over LLL on the 68 paired instances:
* Discordant pairs: $b = 35$ (BKZ-20 success, LLL fail), $c = 0$ (LLL success, BKZ-20 fail).
* Total discordant pairs: $n = b + c = 35$.
* Under the null hypothesis $H_0: p = 0.5$ (equal performance on boundary instances):
  $$p = 2 \times \sum_{k=35}^{35} \binom{35}{k} (0.5)^{35} = 2 \times (0.5)^{35} = 2^{-34} = \frac{1}{17,179,869,184} \approx 5.820766 \times 10^{-11}$$
* The exact two-sided $p$-value ($p \approx 5.82 \times 10^{-11}$, rejecting $H_0$ with $p < 10^{-10}$) demonstrates that the 51.5 percentage-point paired outcome difference favoring BKZ-20 is statistically significant under the tested conditions.

### 5.2 Verification of Public Disclaimers & Language Precision
* **Benchmark Wording:** Rather than claiming "93% parity" or "validation of the published benchmark", NonceGuard reports **93/100 observed recoveries across five selected published benchmark configurations** from Breitner & Heninger (2019). The documentation and frontend (`ReplicationView.tsx:245`) explicitly preserve the distinction between NonceGuard's Kannan embedding SVP formulation ($D = m+2$) solved via FPLLL/SageMath and Breitner-Heninger's CVP formulation ($D = m+1$) solved with Babai's nearest plane.
* **Synthetic vs. Hardware Timing:** All timing experiments are clearly disclosed as synthetic Gaussian noise models inspired by the Minerva vulnerability (Jančár et al., 2020), evaluated with preselected short-nonce candidate pools ($N_{\text{pool}} = m+10$). No physical oscilloscope or smartcard acquisition is claimed.
* **Scope & Threshold Boundaries:** The project explicitly disclaims discovering a "novel cryptographic attack" or establishing a "universal recovery threshold" beyond the secp256k1 parameterization and lattice formulations tested.

---

## 6. Technical Completeness & System Verification

### 6.1 Test Suite Execution
* **Engine:** SageMath 10.4 / Python 3.14.3 / pytest 9.0.2 / FPLLL
* **Command:** `sage -python -m pytest tests/`
* **Result:** **22 passed in 33.92s** (100% pass rate).
* Tested modules: `test_ecdsa.py`, `test_hnp.py`, `test_leakage.py`, `test_noisy_leakage.py`, `test_phase1_5_validation.py`, `test_phase2b_validation.py`.

### 6.2 Frontend Production Build
* **Engine:** Node v26.3.0, TypeScript 5.7.3, Vite 6.4.5
* **Command:** `cd showcase && npm run build`
* **Result:** `tsc && vite build` completed in 1.50s with zero errors. All KaTeX math fonts, icons, and bundles compiled cleanly.

### 6.3 Live Backend API Execution
* **Command:** `sage -python showcase/serve.py --port 5173 --no-browser`
* **Case 1 (Positive Margin, $l=8, m=40$):** Succeeded in 0.491s; $[d]G == Q$ passed; returned structured JSON.
* **Case 2 (Negative Gap, $l=5, m=50$):** Honest non-recovery in 0.463s; verification passed = False; returned structured JSON.
* **Custom Runner ($l=8, m=40, \text{seed}=42$):** Succeeded in 0.386s; verification passed = True.
* **Subprocess Security:** Strict argument arrays (no shell strings), bounds validation ($l \in [3, 128], m \in [2, 100]$), and 35.0s subprocess timeouts.

---

## 7. Comprehensive Completion Matrix

| Component / Subsystem | Status | Evaluation & Evidence |
| :--- | :---: | :--- |
| **secp256k1 Arithmetic** | **READY** | Validated in `src/ecdsa/` and `tests/test_ecdsa.py`. |
| **Leakage & Centering** | **READY** | Validated in `src/leakage/` and `tests/test_leakage.py`. |
| **HNP Linearization** | **READY** | Validated in `src/hnp/` and `tests/test_hnp.py`. |
| **Kannan SVP Embedding** | **READY** | Validated in `src/lattice/` and `tests/test_phase1_5_validation.py`. |
| **LLL & BKZ-10/20 Reducers** | **READY** | Validated in `src/lattice/` and `tests/test_phase2b_validation.py`. |
| **Verification Gate ($[d]G == Q$)** | **READY** | Zero false positives observed across all 595 audited experimental records. |
| **Phase 2A Baseline (250 trials)** | **READY** | Preserved unaltered in `experiments/results/phase2a_full.csv`. |
| **Phase 2B Pilot (68 pairs)** | **READY** | 51.5 percentage-point paired difference; exact McNemar test verified ($p \approx 5.82 \times 10^{-11}$). |
| **External Benchmark (100 trials)**| **READY** | 93/100 observed recoveries across 5 published configurations; CVP vs SVP preserved. |
| **Noisy Extension (40 trials)** | **READY** | 36/40 observed recoveries; synthetic Gaussian caveats strictly in place. |
| **Boundary Resolution (120 runs)**| **READY** | Completed across nested prefixes (paired); classified as supplementary exploratory study. |
| **Live Showcase Daemon** | **READY** | Verified on localhost:5173 with loopback security. |
| **Academic Reports & PDFs** | **READY** | Comprehensive faculty reports and 1-page executive summaries present in `reports/`. |
| **Working-Tree Git Hygiene** | **NEEDS ATTENTION**| Staging required for modified docs and new assets. |
| **Frontend Visual Experience** | **NEEDS ATTENTION**| High cognitive density; dashboard card overload; redundant Q&A panels. |

---

## 8. Final Audit Recommendation

**Verdict: AMBER**

NonceGuard is mathematically sound, experimentally validated, and defensible before any academic examination committee. The backend code, test coverage, and documentation represent exemplary technical discipline. 

To transition from **AMBER** to an unreserved **GREEN** for final release:
1. **Git Working Tree:** Stage and commit the reconciled `PHASE2B_PILOT_REPORT.md` and document the supplementary boundary study as an appendix item rather than leaving it in an uncommitted state.
2. **Frontend Overhaul:** Commission a redesign of the showcase UI using the design specifications outlined in `NONCEGUARD_FRONTEND_CRITIQUE.md` and the implementation prompt in `MANUS_NONCEGUARD_FRONTEND_MASTER_PROMPT.md`. Transforming the cluttered dashboard into a calm, editorial, publication-grade research instrument will elevate NonceGuard to its full potential.

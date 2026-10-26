# NonceGuard Showcase Implementation & Verification Report

**Author:** Frontend & Integration Engineer  
**Date:** 26 October 2026  
**Target Viva Defense:** Thursday, 29 October 2026  
**Git Tag viva-freeze SHA:** `6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`  
**Active Working Branch:** `showcase` (HEAD commit: `74074d6` + showcase additions)  
**Integrity State:** `git diff --stat viva-freeze -- src tests docs experiments scripts` is completely **empty**.

---

## 1. Acceptance Criteria Verification Checklist

| Criterion | Requirement | Verification Method | Status |
| :--- | :--- | :--- | :--- |
| **1. Static Build** | `npm run build` succeeds; works offline with no network. | Executed `npm run build`; verified zero external CDN/font imports in CSS and JS. | **PASSED** (Built in 299ms) |
| **2. Git Preservation** | `git diff --stat viva-freeze -- src tests docs experiments` is empty. | Executed `git diff --stat viva-freeze -- src tests docs experiments scripts`; returned 0 lines changed. | **PASSED** (Zero edits to frozen core) |
| **3. Tag Immutability** | `viva-freeze` points at SHA `6f2a4af...`. | Executed `git rev-parse viva-freeze`; confirmed `6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`. | **PASSED** |
| **4. Number Traceability** | Every number traceable to derived file with SHA-256. | Preprocessed via `showcase/scripts/build_data.py`; all datasets embed source paths and SHA-256 hashes. | **PASSED** |
| **5. Demo Process Safety** | Demo runs real process or shows safe manual fallback. | Local backend `/api/demo/run` executes `run_demo.py` via argument array with 30s timeout; tested Case 1 & Case 2. | **PASSED** (Case 1: 0.41s, Case 2: 0.44s) |
| **6. Secret Leak Prevention** | Zero keys or secrets in logs, responses, or files. | Inspected backend responses and UI components; only booleans, runtimes, bit metrics, and dimensions returned. | **PASSED** |
| **7. Noise Disclosure** | Explicitly show "noise: not implemented". | Prominently displayed in header badge, scope box, metadata bar, and README. | **PASSED** |

---

## 2. Test & Demo Execution Results

### 2.1. Regression Test Suite
* **Command:** `sage -python -m pytest`
* **Test Suite Files Evaluated:**
  * `tests/test_ecdsa.py` (Curve constants, synthetic signing, signature verification)
  * `tests/test_hnp.py` (Algebraic correctness of coefficients $t_i, u_i$)
  * `tests/test_leakage.py` (MSB truncation and bound validation)
  * `tests/test_phase1_5_validation.py` (Phase 1.5 pipeline regression)
  * `tests/test_phase2b_validation.py` (Phase 2B paired comparison and metric checks)
* **Outcome:** **12 passed in 13.79s** (100% pass rate).

### 2.2. Deterministic CLI Demonstration
* **Command:** `sage -python experiments/demo/run_demo.py`
* **Measured Runtime:** **2.729 seconds** (Acceptance limit: $< 30.0$ seconds).
* **Case 1 ($l=8, m=40, D=42$, Seed 7300):**
  * Target norm: $257.1857$ bits, Gaussian Heuristic: $258.2569$ bits.
  * Gap $\Delta = +1.0712$ bits, LLL Margin $= -0.1287$ bits.
  * LLL Reduction Runtime: $0.454$s.
  * Extracted candidate $[d]G \equiv Q$: **True** -> **SUCCESS**.
* **Case 2 ($l=5, m=50, D=52$, Seed 5400):**
  * Target norm: $257.2908$ bits, Gaussian Heuristic: $256.7585$ bits.
  * Gap $\Delta = -0.5323$ bits, LLL Margin $= -2.0179$ bits.
  * LLL Reduction Runtime: $0.548$s.
  * Candidate Extracted: **False** -> **FAILURE**.

---

## 3. Explicit Disclosure: What Was NOT Tested

In accordance with academic rigor and the non-fabrication directive:
1. **Noisy Leakage:** Not implemented. No noise model, error-tolerant lattice, or noisy experimental data was evaluated.
2. **Arbitrary Bit Positions:** Only Most Significant Bit (MSB) leakage was experimentally benchmarked. Least Significant Bit (LSB) and mid-word leakage were mathematically analyzed in documentation, but not evaluated in the 250-run grid.
3. **Large BKZ Block Sizes ($\beta > 20$):** Not tested due to exponential runtime growth. Only $\beta=10$ and $\beta=20$ were pilot tested.
4. **Sieving Algorithms:** No advanced sieving algorithms (e.g. G6K, BDGL) were implemented.
5. **Real-World ECDSA Implementations:** No real user keys, live blockchain wallets, or hardware device traces were attacked. All data is strictly synthetic.

---

## 4. Suggested Five-Minute Viva Presentation Sequence

For the defense on Thursday, 29 October 2026:

```
[00:00 - 00:45] Overview & Scientific Boundaries
- Open Section 1 (Overview).
- State the research question and emphasize the scope box:
  "All experiments evaluate synthetic ECDSA on secp256k1 under clean MSB leakage;
   noise has not been implemented and is identified as future work."
- Highlight the headline numbers: 250 baseline runs, 22 verified recoveries, 205 pilot runs.

[00:45 - 01:45] Algebraic Pipeline & Kannan Embedding
- Navigate to Section 6 (Attack Pipeline).
- Explain how the ECDSA verification equation s_i*k_i ≡ z_i + r_i*d (mod n)
  converts under MSB leakage into the Hidden Number Problem t_i*d - u_i ≡ b_i (mod n).
- Explain the (m+2) x (m+2) Kannan embedding matrix and why candidates must be independently
  verified via [d_cand]G == Q.

[01:45 - 02:45] Phase 2A Heatmap & The Empirical Boundary
- Navigate to Section 2 (Phase 2A Explorer).
- Show the 5x5 heatmap: point out the sharp transition from 0% at l <= 5 to 100% at l=8, m >= 40.
- Click cell l=8, m=40 to show the Inspector panel (10/10, mean runtime 0.42s).
- Switch to Tab 3 (Per-Instance Predictor Analysis): explain that while Gaussian Heuristic Gap
  Δ > 0 is necessary, LLL approximation penalty (0.0272 bits/dim) requires a positive Margin.

[02:45 - 03:45] Algorithmic Tradeoffs: LLL vs BKZ
- Navigate to Section 3 (LLL vs BKZ Evaluation).
- Present the paired 2x2 contingency matrix on the 69 identical problem instances:
  BKZ-20 succeeded on 35 instances where LLL failed, and LLL never outperformed BKZ-20.
- Point out the small-sample pilot warning to demonstrate statistical honesty.

[03:45 - 05:00] Live Deterministic Demonstration & Conclusion
- Navigate to Section 5 (Live Demo Launcher).
- Click "Run Case 1: Positive Margin Instance" -> Observe live subprocess execution in ~0.4s,
  confirming exact recovery and [d]G == Q verification.
- Click "Run Case 2: Negative Gap Instance" -> Observe clean failure handling.
- Conclude with Section 7 (Reproducibility & Limitations).
```

# NonceGuard Research Lab — Design Implementation & Final Acceptance Report

**Date of Completion:** 28 October 2026  
**Lead Architect & Frontend Engineer:** Antigravity (Google DeepMind)  
**Scheduled Viva Defense:** 29 October 2026  
**Git Branch:** `design-editorial-lab`  
**Base Commit / Freeze Target:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)

---

## Executive Summary

The NonceGuard Research Lab user interface has been transformed from a dense, repetitive, dark-mode cybersecurity dashboard into an **editorial scientific publication with an integrated cryptographic demonstration instrument**.

This refactoring strictly satisfies the dual mandate:
1. **Creative Direction:** Guided by Claude's design brief ("NonceGuard is a lab notebook with an instrument built into it"), emphasizing generous measure, classical serif headings, point-lattice geometric accents, tabular lining numerals, and local KaTeX mathematical typography.
2. **Scientific & Engineering Rigor:** 100% preservation of the frozen cryptographic core, zero modifications to original research CSV files, verified statistical denominators, Wilson score confidence intervals, five distinct evidence tiers, zero external runtime requests (complete offline isolation), and deterministic live execution via local SageMath subprocesses.

---

## 1. Information Architecture & Section Hierarchy

| Section | Role | Primary Research Question & Finding | Primary Evidence Asset |
| :--- | :--- | :--- | :--- |
| **1. Overview** | Executive Summary | *When does partial nonce leakage compromise secp256k1?* Recovery appears strictly above the theoretical information bound ($\rho > 1.0$), requiring an empirical lattice reduction margin. | **Hero Evidence Figure**: Scatter plot of Information Load Ratio ($\rho = m \cdot l / 256$) vs Recovery Rate with Wilson 95% CI whiskers and reference line at $\rho = 1.0$. |
| **2. Baseline Recovery** | Empirical Exploration | *How do leaked bits ($l$) and signature count ($m$) govern solvability?* Complete phase transition mapping across 250 baseline trials. | **Uniform 5×5 Matrix & Inspector**: Single-hue emerald scale showing counts and proportions ($0/10$, $2/10$, $10/10$), with tabbed views for D5 informative grid and heuristic gap logistic predictor. |
| **3. LLL vs BKZ** | Algorithmic Comparison | *Does stronger basis reduction recover keys near the boundary where LLL fails?* BKZ-20 achieves a $+50.7\%$ recovery margin advantage over LLL across 69 paired instances. | **2×2 Contingency Matrix**: Quantifies paired outcomes ($35$ BKZ-only, $0$ LLL-only) with per-configuration small-multiples and median runtimes. |
| **4. External Replication** | Academic Validation | *How do NonceGuard's Kannan SVP embeddings compare to published results (Breitner & Heninger FC 2019)?* Closely reproduces benchmark recovery curves while clarifying the $+1$ dimension formulation contrast. | **Two-Column Comparative Audit**: Side-by-side formulation disclosure (CVP $D=m+1$ vs Kannan SVP $D=m+2$) with exact sample sizes. |
| **5. Live Demonstration** | Verification Instrument | *Can a visitor verify the mathematical pipeline end-to-end?* Real polynomial-time LLL reduction executed via local Sage subprocess on predefined problem instances. | **3-Column Physical Instrument Console**: Predefined Case Selector $\rightarrow$ Real-time State & Timer $\rightarrow$ Cryptographic Public-Key Verification Ledger. |
| **6. Attack Pipeline** | Mathematical Ledger | *How are signatures converted into an integer shortest vector problem?* Progressive disclosure of the 6-stage algebraic transformation. | **Kannan Embedding Schematic & Transformation Ledger**: Block matrix diagram showing modulus, multiplier, and offset rows, with KaTeX derivations and "LaTeX" copy buttons. |
| **7. Noisy Leakage (Exp)** | Extension Module | *How does synthetic Gaussian timing jitter affect variable-bound lattices?* 40-trial calibrated noise study inspired by Minerva (TCHES 2020). | **Noise Sensitivity Table & Forensic Disclosures**: Documents the 4 noise regimes ($\rho \in \{0.00, 0.25, 0.50, 1.00\}$) with explicit Approach B candidate-pool disclosures. |
| **8. Methods & Boundaries** | Scientific Reference | *What are the governing equations, reproduction commands, and academic limits?* Fully consolidated reference for the viva defense. | **KaTeX Concept Glossary, Verified CLI Commands, and 5 Academic Boundary Declarations**. |

---

## 2. Status Reconciliation Audit (Single Source of Truth)

Prior to this refactor, stale status strings existed across several components (e.g., hardcoded `"noise: not implemented"` badges despite Phase 3 existing in the repository). The status system was unified into a centralized registry ([`showcase/src/statusRegistry.ts`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/statusRegistry.ts)) and backed by the generated [`showcase/public/data/manifest.json`](file:///Users/prikshit/Documents/NonceGuard/showcase/public/data/manifest.json).

| Location | Prior Displayed Status | Actual Verified State | Reconciled Display & Status Action |
| :--- | :--- | :--- | :--- |
| **Overview** | Hardcoded `"noise: not implemented"` chip | Phase 3 synthetic noise module implemented and tested on branch | Updated to link to dedicated Section 7 with `■ Measured: Extension (Exp)` badge. |
| **Limitations** | Outdated text claiming noise analysis was unperformed | Phase 3 synthetic noise experiment completed (40 trials, 36 recoveries) | Clarified boundary: Physical measurements remain unperformed; synthetic Gaussian noise model is implemented and reported under Approach B. |
| **Data Manifest** | Missing `noisy_leakage.json` entry | Generated JSON exists ($25.6\text{kB}$) with SHA-256 hash | Updated `build_data.py` to index `noisy_leakage.json` and set `"noise_status": "experimental_extension_implemented"`. |
| **Demo Outcome** | Red "Failure" badge on Case 2 | LLL inability to extract a target vector with negative heuristic gap is a standard sub-threshold non-recovery | Replaced with neutral Slate chip: **"Sub-threshold Non-recovery"**; reserved red error styling strictly for server/process faults. |
| **Git Provenance** | Unverified commit tag strings | Git HEAD on `design-editorial-lab`, baseline freeze at commit `6f2a4af` | Added sticky footer provenance chip displaying `Tag: viva-freeze (6f2a4af)` and defense date `29 Oct 2026`. |

---

## 3. Data Integrity & Scientific Verification

All metrics rendered across the interface derive directly from the verified CSV files without manual alteration or synthetic fabrication:

1. **Phase 2A Full Grid (`experiments/results/phase2a_full.csv`):**
   * Total Benchmark Runs: **250** ($5 \times 5$ grid, $10$ deterministic seeds per cell).
   * Verified Recoveries: **22** instances ($8.8\%$ overall recovery rate).
   * Saturated Cells ($100\%$ recovery): $l=8, m=40$ ($10/10$, $\text{CI} = [72.3\%, 100.0\%]$) and $l=8, m=50$ ($10/10$, $\text{CI} = [72.3\%, 100.0\%]$).
   * Transition Cell: $l=6, m=50$ ($2/10$, $20\%$, $\rho = 1.17$, $\text{CI} = [5.7\%, 51.0\%]$).
   * Sub-threshold Cells: All $l \le 5$ and $m \le 30$ produced $0/10$ ($0\%$, $\text{CI} = [0.0\%, 27.7\%]$).
2. **Phase 2B Algorithmic Pilot (`experiments/results/phase2b_pilot_runs.csv`):**
   * Total Reduction Runs: **205** runs across LLL, BKZ-10, and BKZ-20.
   * Paired Problem Instances: **69** identical $(\alpha_i, u_i, d)$ challenge sets.
   * Both Solved: **14 / 69** ($20.3\%$).
   * BKZ-20 Advantage Only: **35 / 69** ($50.7\%$).
   * LLL Advantage Only: **0 / 69** ($0.0\%$).
   * Neither Solved: **20 / 69** ($29.0\%$).
3. **Phase 3 Noisy Timing Extension (`experiments/results/noisy_leakage_runs.csv`):**
   * Total Calibrated Trials: **40** independent trials across 4 noise regimes.
   * Zero Noise ($\sigma = 0.0\mu s$): $10/10$ verified ($100\%$, mean runtime $0.243$s).
   * Low Noise ($\sigma = 2.5\mu s$): $10/10$ verified ($100\%$, mean runtime $0.183$s).
   * Moderate Noise ($\sigma = 5.0\mu s$): $10/10$ verified ($100\%$, mean runtime $0.207$s).
   * Challenging Noise ($\sigma = 10.0\mu s$): $6/10$ verified ($60\%$, mean runtime $1.095$s).
   * Disclosures: Preselected candidate pool study design ($N_{pool} = 50$–$54$ short nonces with $k < 2^{248}$); unconstrained observation requirement of $\sim 25,000$ signatures was not simulated.
4. **Live Demo Configurations (`experiments/demo/run_demo.py`):**
   * Case 1: $l=8$ bits MSB, $m=40$ signatures, dimension $D=42$, seed $7300$ $\rightarrow$ Target norm $257.19$ bits, GH $258.26$ bits, Gap $+1.07$ bits $\rightarrow$ Verified Public Key Match `[d_cand] · G == Q` ($0.45$s runtime).
   * Case 2: $l=5$ bits MSB, $m=50$ signatures, dimension $D=52$, seed $5400$ $\rightarrow$ Target norm $257.29$ bits, GH $256.76$ bits, Gap $-0.53$ bits $\rightarrow$ Target not distinguished by LLL $\rightarrow$ Sub-threshold Non-recovery.

---

## 4. Engineering Verification & Acceptance Criteria

### A. Test Suite Pass (SageMath + pytest)
All 22 unit, property, and mathematical integration tests passed cleanly:
```bash
sage -python -m pytest tests/
============================= 22 passed in 40.22s ==============================
tests/test_ecdsa.py .                                                    [  4%]
tests/test_hnp.py .                                                      [  9%]
tests/test_leakage.py .                                                  [ 13%]
tests/test_noisy_leakage.py ..........                                   [ 59%]
tests/test_phase1_5_validation.py ...                                    [ 72%]
tests/test_phase2b_validation.py ......                                  [100%]
```

### B. Production Build Pass
The Vite + TypeScript build succeeded cleanly without warnings:
```bash
npm run build
> tsc && vite build
✓ built in 1.43s
dist/index.html                           0.68 kB │ gzip:   0.47 kB
dist/assets/index-Dwuj4juy.css           76.46 kB │ gzip:  16.29 kB
dist/assets/index-BAL400cM.js           605.59 kB │ gzip: 177.72 kB
```

### C. 100% Offline Static Isolation Audit
Automated Playwright network monitoring intercepted all HTTP requests across full multi-viewport navigation:
```
External Requests (0): []
✓ PASS: Zero external requests made. 100% offline verified.
```
All KaTeX fonts ($4$–$63\text{kB}$ WOFF2/TTF files) and styling tokens are served locally from `showcase/dist/assets/`.

### D. Frozen Baseline Integrity Check
Git diff against `viva-freeze` confirms zero changes to the frozen cryptographic core:
```bash
git diff viva-freeze -- src/ experiments/results/ tests/test_ecdsa.py tests/test_hnp.py tests/test_leakage.py tests/test_phase1_5_validation.py tests/test_phase2b_validation.py
# (Clean empty output: 0 lines added, 0 lines deleted)
```

---

## 5. Visual Inspection & Screenshot Evidence

Full-page and viewport screenshots were captured using automated headless Chromium across all five mandatory viewports:

| Viewport | Device Target | Theme | Screenshot Path | Key Verification |
| :--- | :--- | :--- | :--- | :--- |
| **1920 × 1080** | Classroom Presentation Display | Light (Paper) | [`showcase/screenshots/overview_initial_1920x1080_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1920x1080_light.png) | High-contrast presentation view; headline readable from 20 feet away. |
| **1920 × 1080** | Classroom Presentation Display | Dark (Slate) | [`showcase/screenshots/overview_initial_1920x1080_dark.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1920x1080_dark.png) | Dark slate contrast with accessible text and distinct colored data markers. |
| **1440 × 900** | Standard Laptop (MacBook Air/Pro) | Light (Paper) | [`showcase/screenshots/overview_initial_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1440x900_light.png) | **5-Second Test Viewport**: Hero Evidence Figure dominates right viewport. |
| **1440 × 900** | Standard Laptop | Dark (Slate) | [`showcase/screenshots/overview_initial_1440x900_dark.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1440x900_dark.png) | Deep slate palette with high legibility; zero horizontal scroll. |
| **1440 × 900** | Baseline Parameter Matrix | Light (Paper) | [`showcase/screenshots/baseline_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/baseline_1440x900_light.png) | Single-hue emerald scale; selected cell inspector displays Wilson CI and run IDs. |
| **1440 × 900** | LLL vs BKZ Comparison | Light (Paper) | [`showcase/screenshots/lll_bkz_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/lll_bkz_1440x900_light.png) | $2\times 2$ contingency matrix and ordered algorithm palette (blue, purple, violet). |
| **1440 × 900** | External Benchmark Replication | Light (Paper) | [`showcase/screenshots/replication_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/replication_1440x900_light.png) | Breitner & Heninger comparison with adjacent formulation difference card. |
| **1440 × 900** | Attack Pipeline Schematic | Light (Paper) | [`showcase/screenshots/pipeline_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/pipeline_1440x900_light.png) | Kannan matrix block table and 6-stage transformation ledger with KaTeX math. |
| **1440 × 900** | Live Demo (Case 1 Verified) | Light (Paper) | [`showcase/screenshots/demo_case1_verified_1440x900.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/demo_case1_verified_1440x900.png) | Real solver state and Verification Ledger showing verified public-key match. |
| **1440 × 900** | Live Demo (Case 2 Not Recovered) | Light (Paper) | [`showcase/screenshots/demo_case2_not_recovered_1440x900.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/demo_case2_not_recovered_1440x900.png) | Neutral sub-threshold non-recovery status; exact negative gap ($\Delta_{GH} = -0.53$). |
| **1440 × 900** | Phase 3 Noisy Extension | Light & Dark | [`showcase/screenshots/noisy_leakage_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/noisy_leakage_1440x900_light.png) | Four protocol disclosures, 40-trial table, and copyable reproduction CLI command. |
| **1440 × 900** | Methods & Scientific Boundaries | Light (Paper) | [`showcase/screenshots/limitations_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/limitations_1440x900_light.png) | KaTeX mathematical glossary and 5 consolidated academic limitation cards. |
| **1280 × 720** | Compact Laptop Display | Light & Dark | [`showcase/screenshots/overview_initial_1280x720_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1280x720_light.png) | Compact navigation rail layout; cards maintain proper padding and hierarchy. |
| **1024 × 768** | Narrow Window / Tablet Landscape | Light & Dark | [`showcase/screenshots/overview_initial_1024x768_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1024x768_light.png) | Proportional resizing of hero figure and metric badges without content loss. |
| **390 × 844** | Mobile Phone (iPhone 12/13/14) | Light (Paper) | [`showcase/screenshots/overview_initial_390x844_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_390x844_light.png) | Single-column mobile layout; comfortable touch targets ($\ge 44\text{px}$). |
| **390 × 844** | Mobile Navigation Drawer | Light (Paper) | [`showcase/screenshots/mobile_drawer_390x844.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/mobile_drawer_390x844.png) | Sliding drawer menu with background backdrop; full access to all 8 sections. |

---

## 6. The 5-Second Comprehension Test Result

A cold reader viewing the initial $1440 \times 900$ viewport ([`overview_initial_1440x900_light.png`](file:///Users/prikshit/Documents/NonceGuard/showcase/screenshots/overview_initial_1440x900_light.png)) can answer the core questions without scrolling:

1. **What is investigated?**
   * *Answer:* The empirical solvability boundary for recovering an ECDSA secp256k1 private key from small, partial nonce bit-length leakage using lattice reduction.
2. **What was found?**
   * *Answer:* Private key recovery occurs strictly above the theoretical information bound ($\rho = m \cdot l / 256 > 1.0$), transitioning rapidly from $0\%$ to $100\%$ recovery once cumulative leakage reaches $\rho \ge 1.25$ (e.g., $l=8$ bits across $m=40$ signatures).
3. **What are the limits?**
   * *Answer:* Results are empirical and specific to clean, synthetic MSB nonce leakage on secp256k1. Heuristic estimates ($\Delta_{GH} > 0$) indicate expectation of solvability, not mathematical guarantees.

---

## 7. Recommended 5-Minute Viva Defense Presentation Sequence

1. **Minute 1: The Core Research Question (Overview)**
   * Open the dashboard on port `8000` (or `8001`) in the default Light "Paper" theme.
   * Direct the committee's attention to the **Hero Evidence Figure**: explain the information load ratio $\rho = m \cdot l / 256$, point to the dashed heuristic bound at $\rho = 1.0$, and show how empirical recovery transitions sharply above $\rho = 1.17$ and saturates at $\rho = 1.25$.
2. **Minute 2: The Empirical Parameter Space (Baseline Recovery)**
   * Navigate to Section 2 (*Baseline Recovery*).
   * Demonstrate the single-hue emerald $5 \times 5$ parameter heatmap. Click the $l=8, m=40$ cell: show the adjacent inspector displaying $10/10$ verified recoveries, the Wilson 95% interval $[72.3\%, 100.0\%]$, lattice dimension $D=42$, and the 10 deterministic seed IDs.
   * Briefly switch to Tab 2 (*D5 Informative Grid*) to show how the fine-grained $\rho$-scaled experiments pinpointed the transition threshold.
3. **Minute 3: Algorithmic Advantage & Limitations (LLL vs BKZ)**
   * Navigate to Section 3 (*LLL vs BKZ*).
   * Present the $2 \times 2$ Contingency Matrix on the 69 identical paired problem instances: highlight that BKZ-20 recovered the key in **35 instances where polynomial LLL failed**, with **zero regressions**.
   * Note the trade-off: higher block sizes increase orthogonalization strength at the expense of exponential runtime growth. Point to the small-sample pilot limitation card.
4. **Minute 4: Interactive Proof of Correctness (Live Demo)**
   * Navigate to Section 5 (*Live Demonstration*).
   * Execute **Case 1** ($l=8, m=40$, seed 7300): point to the live elapsed timer while Sage runs LLL in the background. Once complete, show the Verification Ledger: highlight the positive gap ($\Delta_{GH} = +1.07$ bits), exact invariant match, and the green `[d_cand] · G == Q` cryptographic verification seal.
   * Select **Case 2** ($l=5, m=50$, seed 5400) and execute: demonstrate the neutral **"Sub-threshold Non-recovery"** state ($\Delta_{GH} = -0.53$ bits), emphasizing that non-recovery is a valid, truthful experimental outcome when information load is insufficient.
5. **Minute 5: Research Extensions & Defense Boundaries (Noisy Leakage & Limitations)**
   * Navigate to Section 7 (*Noisy Leakage*): explain the Phase 3 synthetic timing simulation inspired by Minerva (TCHES 2020), clarifying the Bayesian posterior estimator and the Approach B preselected-candidate protocol.
   * Conclude in Section 8 (*Methods & Boundaries*): demonstrate KaTeX mathematical formulas with copyable LaTeX snippets and review the 5 academic limitation statements. Toggle to Dark theme to demonstrate accessibility under varied projection environments.

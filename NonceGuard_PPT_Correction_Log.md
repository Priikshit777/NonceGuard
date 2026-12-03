# NONCEGUARD — TARGETED PPT CORRECTION LOG

## 1. Deliverable & Preservation Summary

- **Untouched Reference Deck**: `NonceGuard_Presentation.pptx` (SHA-256 `439041203db61b090fce1d2eea12b687c70277f4061fbcca58e60b8ac1ea23ab`, `16` slides, `1.8 MB`) — left completely untouched.
- **Final Corrected Deck**: `NonceGuard_Presentation_Final.pptx` (`2,781,899` bytes / `2.65 MB`, `17` slides, below `10 MB` portal limit).
- **Theme, Master & Visual Fidelity**:
  - Preserved Slide Master (`slideMaster1.xml`), all 12 Slide Layouts (`slideLayout1..12.xml`), Theme (`theme1.xml`, `theme2.xml`), dark navy background (`#0A1128`), card palette (`#14213D`, `#2C3E50`), blue/orange/coral/green accents (`#4A90E2`, `#F5B041`, `#CD5C5C`, `#2E8B57`), and embedded `Inter` / `Fira Code` fonts.
  - Verified **byte-for-byte parity (`0` diffs across 53 untouched package parts)** for Slides **2, 3, 7, 8, and 15**, plus all master, layout, theme, and font binaries.
  - Well-formed XML check passed across all **104** `.xml` and `.rels` package files, and all **17** final slides were rendered to `1600 px` PNG thumbnails via macOS QuickLook (`qlmanage`) and visually inspected for spacing, clipping, and overlap.

---

## 2. Slide-by-Slide Change Log

### Preserved Without Modification
- **Slide 2** (*The Security Problem*): Preserved byte-for-byte.
- **Slide 3** (*Research Question & Objectives*): Preserved byte-for-byte.
- **Slide 7** (*System Architecture: End-to-End Pipeline*): Preserved byte-for-byte.
- **Slide 8** (*Experimental Design: Tracks A, B, and C*): Preserved byte-for-byte.
- **Slide 15** (*Limitations & Future Work*): Preserved byte-for-byte.

---

### Modified Slides (Targeted Academic, Math & Evidence Corrections)

1. **Slide 1 — Title & Implemented Attack Pipeline**
   - **Presenter Block**: Replaced `"Presenter: Student Evaluation Team • Department of Computer Science & Engineering"` with `"Prikshit Sharma • Enrollment No.: S24CSEU1823"` and `"CSET357 – Modern Cryptography • Bennett University"`, preserving title-slide composition.
   - **Workflow Diagram**: Replaced generic misleading `mod q`, `MSB-LSB`, `B = [qI | 0 ; t^T | 2^a/q]`, and `d = (s_i k_i - z_i) r_i^-1 mod q` pipeline labels with the actual NonceGuard implementation flow (`k_i = msb_i · 2^(256−l) + k_{i,LSB}`, `(m+2)-D Kannan SVP Matrix M` with `v = C·M = (2^l·e_1,…,2^l·e_m, d, −n)`, `LLL/BKZ`, and `d = ±v_m mod n; verify [d]G = Q`).

2. **Slide 4 — ECDSA Mathematical Foundations**
   - Preserved `Q = dG` and `s = k-1(z + rd) mod n` top cards unchanged.
   - Replaced the overclaiming `SECURITY IMPLICATION` text (*"Any vulnerability, partial leakage, or repetition in k enables immediate algebraic recovery..."*) with the accurate statement explaining that partial leakage across multiple signatures creates mathematical constraints solvable via HNP/lattices, while repeated nonce use under distinct messages exposes `d` algebraically.

3. **Slide 5 — Mathematical Formulation**
   - Preserved Step 1, Step 2, Step 3 hierarchy and bottom three-pill flow diagram.
   - Cleaned raw LaTeX backslashes (`\pmod n`, `\quad \text{defining}`, `s_i^{-1}`) into clean mathematical notation:
     - `s_i k_i ≡ z_i + r_i d (mod n)`
     - `k_i ≡ t_i d + u_i (mod n), where t_i = r_i s_i⁻¹ mod n, u_i = z_i s_i⁻¹ mod n`
   - Replaced the tiny (`7.7 pt`) Step 3 note with readable `11.2–11.8 pt` text expanding into the empty space above the bottom diagram to explicitly connect MSB decomposition (`k_i = msb_i · 2^(256−l) + k_{i,LSB}`), symmetric error centering (`e_i = k_{i,LSB} − 2^(255−l)`), and the `(m+2)×(m+2)` Kannan SVP matrix `M` (`v = C·M`).

4. **Slide 6 — Literature Review (`Research Landscape`)**
   - Preserved the blue-accent card grid and green bottom `NONCEGUARD'S POSITIONING` box.
   - Added **Boneh & Venkatesan (1996)** (*"Hardness of Computing the Most Significant Bits of Secret Keys in Diffie-Hellman and Related Schemes"*, CRYPTO '96) on the Hidden Number Problem.
   - Added verified paper titles and publication years for **Breitner & Heninger (2019, FC 2019)**, **Jančár et al. (2020, IACR TCHES — Minerva)**, **Osaki & Kunihiro (SAC 2024 Preproceedings)**, and **Gao et al. (2024, IACR ePrint 2024/296)** without inventing citations.

5. **Slide 9 — Phase 2A Results**
   - Verified and kept `22/250 (8.8%)`, `25 parameter configurations (5 × 5 grid, 10 trials per cell)`, `0%` for `l <= 5`, and the three non-zero cells: `(l=6, m=50) -> 2/10`, `(l=8, m=40) -> 10/10`, `(l=8, m=50) -> 10/10`.
   - Added the required supplementary finding inside `KEY FINDING` and explicitly labeled it non-universal: *"The first non-zero observed recovery rate in the supplementary boundary experiment occurred at m=36 (12/20) under the tested configuration."*

6. **Slide 10 — Phase 2B Results (`LLL vs. BKZ-20`)**
   - Retained the paired contingency table (`35/68`, `14/68`, `19/68`, `0/68`) and `205 runs across 69 instances -> 68 complete paired comparisons`.
   - Added explicit marginal recovery rates (`LLL = 14/68 (20.6%)`, `BKZ-20 = 49/68 (72.1%)`), exact two-sided McNemar binomial statistic (`b = 35, c = 0`, `p = 2 × (0.5)³⁵ ≈ 5.82 × 10⁻¹¹`), and clarified that this shows a statistically significant paired outcome difference on the 68 tested instances rather than a universal mathematical proof of BKZ superiority.

7. **Slide 11 — External Benchmarks**
   - Kept the `93/100` KPI cards (`100` trials, `5` configurations) and exact 5-row result table (`16/20`, `17/20`, `20/20`, `20/20`, `20/20`).
   - Updated `METHODOLOGICAL CONTEXT` to note that NonceGuard uses a Kannan embedding SVP formulation whereas Breitner–Heninger uses a CVP formulation (comparative benchmark check rather than exact reproduction), and noted explicitly that no published success rate is claimed for the `40`-signature setup.

8. **Slide 12 — Noisy Timing Sensitivity**
   - Added explicit model parameters (`t_iter = 10.0 µs`, `t_base = 1000.0 µs`, `σ = {0.0, 2.5, 5.0, 10.0} µs`) to the top formula panel and table rows while retaining `10/10`, `10/10`, `10/10`, `6/10`.
   - Replaced `"60% (Significant Drop)"` with `"60% observed recovery (6/10 trials)"` and widened Columns 2–3 slightly so all headers and rows fit on single lines without overlap.
   - Retained synthetic Gaussian noise and conditional short-nonce candidate-pool limitations.

9. **Slide 13 — Website Demonstration (Authentic UI Evidence)**
   - Verified via full repository `find` and `rg` search that `dataset_dim64_lattice.csv` and `"1,024 SWEEP SAMPLES"` do not exist anywhere in `NonceGuard`; removed those unsupported claims and conceptual mockup boxes completely.
   - Embedded **three genuine live screenshots** captured from the running React/TypeScript showcase (`1152×896` crisp PNGs framed inside the deck's `#14213D` cards with `#4A90E2`, `#F5B041`, and `#2E8B57` top accents):
     1. **Homepage**: Title thesis + audited `22/250`, `35/68`, `93/100`, `36/40` metric strip.
     2. **Research Explorer (Phase 2A)**: Actual `phase2a_full.csv` `5×5` heatmap (`22/250`) and `m=36` (`12/20`) disclosure.
     3. **Live Lab (`POST /api/demo/run`)**: Real SageMath `fplll` execution output (`Case 1: TRUE`, `[d]G = Q` verified, `+1.0712 bits` GH gap, `0.433 s`).

10. **Slide 14 — Project Contributions**
    - Preserved the horizontal stacked card design across 6 balanced entries explicitly covering the `SageMath` cryptographic backend, `250-trial` baseline investigation (+ `m=36` onset sweep), `68` paired LLL/BKZ-20 comparisons, `5` selected benchmark configurations (`93/100`), `40` noisy-timing experiments (`36/40`), and the interactive research frontend — explicitly noting no new lattice algorithm or attack is claimed.

11. **Slide 16 — Conclusion & Discussion**
    - Preserved the `2×2` grid and bottom `Q&A: Open Q&A Session for Faculty Evaluation` card.
    - Tightened card text to accurately summarize observed numbers (`22/250`, `m=36` onset, `49/68` vs `14/68`, `p ≈ 5.82×10⁻¹¹`, `93/100`, `36/40` under synthetic `σ = 0–10 µs` and secp256k1 bounds) without exaggerating contribution scope.

---

### Added Slide
- **Slide 17 — References (`References: Key Cryptographic Literature & Standards`)**
  - Cloned cleanly from the existing layout (`#0A1128` background, `#14213D` rounded cards with `#4A90E2` / `#2E8B57` accent bars, `Inter` & `Fira Code` fonts) with concise formatted entries `[1]`–`[12]` including authors, paper/standard titles, publication years, and DOI/IACR/IETF URLs.

---

## 3. Repository Figure Audit Confirmation

| Metric / Result | PPT Value (`NonceGuard_Presentation_Final.pptx`) | Verified Repository Source | Match |
| :--- | :--- | :--- | :--- |
| Phase 2A Baseline | `22/250` (`8.8%`); `(l=6,m=50): 2/10`, `(l=8,m=40): 10/10`, `(l=8,m=50): 10/10` | `experiments/results/phase2a_full.csv` | Exact |
| Boundary Sweep (`l=8`) | `12/20` onset at `m=36` (supplementary observation) | `experiments/results/phase2a_boundary_l8_supplement.csv` | Exact |
| Phase 2B Paired LLL vs. BKZ-20 | `35` BKZ-only, `14` Both, `19` Neither, `0` LLL-only; LLL `14/68 (20.6%)`, BKZ-20 `49/68 (72.1%)`, Exact McNemar `p ≈ 5.82×10⁻¹¹` | `experiments/results/phase2b_pilot_runs.csv` | Exact |
| External Benchmarks | `93/100` (`16/20, 17/20, 20/20, 20/20, 20/20`) across 5 configs | `experiments/results/phase2b_external_replication.csv` | Exact |
| Noisy Timing Sensitivity | `36/40` (`10/10, 10/10, 10/10, 6/10`) across `t_iter = 10.0 µs`, `σ ∈ {0, 2.5, 5, 10} µs` | `experiments/noisy_leakage/results/noisy_leakage_summary.csv` | Exact |
| `dataset_dim64_lattice.csv` / `1,024` | Removed (absent from repository) | Full repo search (`find` + `rg`) | Fixed |

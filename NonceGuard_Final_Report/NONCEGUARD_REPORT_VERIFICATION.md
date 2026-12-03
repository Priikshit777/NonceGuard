# NONCEGUARD — CSET357 FINAL PROJECT REPORT VERIFICATION

## 1. Final Deliverables Inventory

All deliverables are stored in `NonceGuard_Final_Report/`:

1. **Editable Microsoft Word Report**: `NonceGuard_Final_Report/NonceGuard_Final_Project_Report.docx` (`6,276,271` bytes / `5.99 MB`; < `10 MB` upload limit).
2. **Submission-Ready PDF Report**: `NonceGuard_Final_Report/NonceGuard_Final_Project_Report.pdf` (`6,692,107` bytes / `6.38 MB`; `35` A4 pages; < `10 MB` upload limit).
3. **Verification & Audit Record**: `NonceGuard_Final_Report/NONCEGUARD_REPORT_VERIFICATION.md`.

Repository cryptographic source (`src/`), benchmark scripts (`experiments/`), historical datasets (`experiments/results/*.csv`, `experiments/noisy_leakage/results/*.csv`), and frontend code (`showcase/`) were left untouched during report assembly.

---

## 2. Bennett University CSET357 Rubric Coverage (`Mini-Project_Evaluation_Rubrics_(30_Marks).pdf`)

| Rubric Criterion (Marks) | Sub-Criterion | Where Addressed in Final Report | Status |
| :--- | :--- | :--- | :--- |
| **Problem Analysis (6)** | Problem domain identification & analysis | Chapter 1 (§1.1–§1.2) and Chapter 3 (§3.1–§3.3) establish ECDLP vs. partial-nonce HNP risk on secp256k1. | Covered |
| **Problem Analysis (6)** | Review of existing systems & project feasibility | Chapter 2 (§2.1–§2.6, Table 1) critically reviews 5 core HNP/ECDSA studies (`[1]`–`[5]`) with honest local-hardware feasibility bounds. | Covered |
| **Project Design (6)** | Objectives & methodology of proposed work | Section 1.2 states 6 measurable objectives; Chapter 4 (§4.1–§4.6, Equations `(1)`–`(15)`) formalizes ECDSA-to-HNP reduction, centering, and Kannan matrices. | Covered |
| **Project Design (6)** | Relevance of algorithms / techniques | Sections 4.3–4.6 and 8.3 compare `(m+2)` Kannan SVP against `(m+1)` CVP, LLL (`δ = 0.99`), BKZ-10, BKZ-20, and Bayesian variable bounds. | Covered |
| **Project Implementation (6)** | Synchronization of project design & implementation | Chapter 5 (§5.1–§5.3, Figures 1–2) maps every mathematical equation directly to exact files and symbols in `src/` and `experiments/`. | Covered |
| **Project Implementation (6)** | Implementation & demonstration of modules | Chapter 5 (`22/22` pytest checks passed in `38.92 s`) and Chapter 6 (Website Walkthrough, Figures 3–12, live `POST /api/demo/run` telemetry). | Covered |
| **Project Report (6)** | Organization & structure of project report | Preliminary pages (Cover, Declaration, Acknowledgement, Abstract, TOC, LOF, LOT), Chapters 1–11, and IEEE References `[1]`–`[15]`. | Covered |
| **Project Report (6)** | Compliance with prescribed report format | A4 portrait, Times New Roman 12 pt justified body (`1.5` line spacing), 14 pt / 12 pt headings, bottom page numbers (suppressed on cover), numbered captions & equations, `0` unresolved `??` placeholders. | Covered |
| **Communication (6)** | Clarity & organization of presentation | Dedicated evaluation walkthrough tables (Tables 1–7), clean academic plots (Figures 1–2, 13–16), authentic desktop UI screenshots (Figures 3–12), and transparent limitations (Chapter 9). | Covered |
| **Communication (6)** | Contribution by each team member | Solo-authored B.Tech. mini-project by Prikshit Sharma (`S24CSEU1823`); accurately declared without fabricated group members or synthetic signatures. | Covered |

---

## 3. Completed Report Sections & Pagination (Verified Pass-2 PDF)

- **Preliminary Pages (Pages 1–5)**: Cover Page (p. 1, unnumbered), Declaration & Acknowledgement (p. 2), Abstract & Keywords (p. 3), Table of Contents (p. 4), List of Figures & List of Tables (p. 5).
- **Chapter 1: Introduction** (pp. 6–7): §1.1 Problem Statement and Motivation, §1.2 Objectives and Scope.
- **Chapter 2: Literature Review** (pp. 7–10): §2.1 Foundational Theory (Boneh & Venkatesan), §2.2 Biased Nonces (Breitner & Heninger), §2.3 Timing Leakage (Minerva / Jančár et al.), §2.4 Noisy Multi-Bit Fourier Analysis (Osaki & Kunihiro), §2.5 G6K Lattice Sieving (Gao et al.), §2.6 Comparative Summary (Table 1).
- **Chapter 3: Cryptographic Background** (pp. 10–12): §3.1 Elliptic Curve Domain Parameters (`secp256k1`), §3.2 ECDSA Key Generation, Signing, and Verification, §3.3 Nonce Secrecy and Partial Leakage Vulnerability.
- **Chapter 4: Proposed Methodology and Mathematical Formulation** (pp. 12–15): §4.1 Algebraic Reduction from ECDSA to HNP, §4.2 Centered Remainder Decomposition, §4.3 Baseline Kannan Lattice Embedding (`D = m + 2`), §4.4 Variable-Bound Lattice for Noisy Timing Leakage, §4.5 LLL, BKZ-10, and BKZ-20, §4.6 Diagnostic Quantities (`Δ_GH`, `Margin_LLL`) and Public-Key Verification Gate (`[d_cand]G = Q`).
- **Chapter 5: System Architecture and Implementation Details** (pp. 16–18): §5.1 Modular Software Architecture (Figure 1), §5.2 End-to-End Execution Pipeline and Core Modules (Figure 2), §5.3 Software Quality Assurance and Reproducibility.
- **Chapter 6: Website Demonstration and Interface Walkthrough** (pp. 18–23): §6.1 Homepage Overview (Figure 3), §6.2 Research Explorer (Figures 4–7), §6.3 Live Lab Demonstration with SageMath Backend (Figures 8–10), §6.4 Attack Pipeline and Methodology Views (Figures 11–12).
- **Chapter 7: Experimental Setup** (pp. 24–25): §7.1 Phase 2A Baseline Grid & Boundary Sweep, §7.2 Phase 2B Paired Evaluation, §7.3 External Benchmark Setup, §7.4 Synthetic Noisy Timing Setup.
- **Chapter 8: Results and Discussion** (pp. 25–31): §8.1 Phase 2A Grid (Table 2, Figure 13), §8.2 Boundary Onset at `l = 8` (Table 3, Figure 14), §8.3 LLL vs. BKZ-10 vs. BKZ-20 & Exact McNemar Test (Tables 4–5, Figure 15), §8.4 External Benchmarks (Table 6, Figure 16a), §8.5 Noisy Timing Sensitivity (Table 7, Figure 16b), §8.6 Security Implications and Countermeasures.
- **Chapter 9: Limitations and Threats to Validity** (p. 32): §9.1 Eight Concrete Methodological Boundaries.
- **Chapter 10: Research Contributions and Novelty** (p. 33): §10.1 Implemented Scope and Honest Positioning.
- **Chapter 11: Conclusion and Future Scope** (p. 34): §11.1 Summary and Future Work.
- **References** (pp. 34–35): IEEE References `[1]`–`[15]`.

---

## 4. Research Papers & Technical Standards Cited

1. `[1]` D. Boneh and R. Venkatesan (CRYPTO 1996) — *Hardness of Computing the Most Significant Bits of Secret Keys in Diffie-Hellman and Related Schemes* (`https://doi.org/10.1007/3-540-68697-5_11`).
2. `[2]` J. Breitner and N. Heninger (FC 2019) — *Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies* (`https://eprint.iacr.org/2019/023`).
3. `[3]` J. Jančár, V. Sedláček, P. Švenda, and M. Sýs (IACR TCHES 2020) — *Minerva: The Curse of ECDSA Nonces* (`https://eprint.iacr.org/2020/728`).
4. `[4]` S. Osaki and N. Kunihiro (SAC 2024 Preproceedings) — *Bias from Uniform Nonce: Revised Fourier Analysis-based Attack on ECDSA* (`https://sacworkshop.org/SAC24/preproceedings/OsakiKunihiro.pdf`).
5. `[5]` Y. Gao, J. Wang, H. Hu, and B. He (IACR ePrint 2024/296) — *Attacking ECDSA with Nonce Leakage by Lattice Sieving: Bridging the Gap with Fourier Analysis-based Attacks* (`https://eprint.iacr.org/2024/296`).
6. `[6]` N. A. Howgrave-Graham and N. P. Smart (2001) — *Lattice Attacks on Digital Signature Schemes*.
7. `[7]` D. Bleichenbacher (2000) — *On the Generation of One-Time Keys in DL Signature Schemes*.
8. `[8]` R. Kannan (1987) — *Minkowski's Convex Body Theorem and Integer Programming*.
9. `[9]` A. K. Lenstra, H. W. Lenstra Jr., and L. Lovász (1982) — *Factoring Polynomials with Rational Coefficients* (`https://doi.org/10.1007/BF01457454`).
10. `[10]` C. P. Schnorr and M. Euchner (1994) — *Lattice Basis Reduction: Improved Practical Algorithms and Solving Subset Sum Problems*.
11. `[11]` Certicom Research / SECG (2010) — *SEC 2: Recommended Elliptic Curve Domain Parameters* (`https://www.secg.org/sec2-v2.pdf`).
12. `[12]` P. Q. Nguyen and D. Stehlé (ANTS VII, 2006) — *LLL on the Average*.
13. `[13]` T. Pornin (IETF RFC 6979, 2013) — *Deterministic Usage of DSA and ECDSA* (`https://datatracker.ietf.org/doc/html/rfc6979`).
14. `[14]` NIST FIPS PUB 186-4 (2013) — *Digital Signature Standard (DSS)*.
15. `[15]` The FPLLL Development Team & SageMath Developers (2024) — *fplll Lattice Reduction Library and SageMath 10.9* (`https://www.sagemath.org`).

---

## 5. Mathematical Verification Summary

Every mathematical formula in Chapter 4 was cross-checked directly against Python/SageMath source code:

- **secp256k1 Curve Constants & Unnormalized Signer** (`src/ecdsa/signer.py`): Confirmed prime field $p = 2^{256} - 2^{32} - 977$, generator order $n$, cofactor $h = 1$, and raw modular signing $s_i \equiv k_i^{-1}(z_i + r_i d) \pmod n$ without low-$s$ canonicalization.
- **MSB Leakage & HNP Congruence** (`src/leakage/generator.py`, `src/hnp/equations.py`): Verified $k_i = \text{msb}_i \cdot 2^{256 - l} + k_{i,\text{LSB}}$ with $k_{i,\text{LSB}} \equiv \alpha_i d - t_i \pmod n$, where $\alpha_i = r_i s_i^{-1} \bmod n$, $\beta_i = z_i s_i^{-1} \bmod n$, and $t_i = (\text{msb}_i \cdot 2^{256 - l} - \beta_i) \bmod n$.
- **Centered Remainder Shifting** (`src/attacks/baseline.py`): Verified $e_i = k_{i,\text{LSB}} - 2^{255 - l}$ ($|e_i| \le 2^{255 - l}$) paired with shifted constant $u_i = (t_i + 2^{255 - l}) \bmod n$ (`u = (t + B_half) % self.n`).
- **Kannan Embedding Basis & Planted Vector** (`src/lattice/constructor.py`): Confirmed $(m + 2) \times (m + 2)$ row-basis matrix with `M[i, i] = 2^l * n`, `M[m, i] = 2^l * alpha_i`, `M[m, m] = 1`, `M[m+1, i] = 2^l * u_i`, `M[m+1, m+1] = n` (superseding incorrect draft claims of $2^l$ on `M[m, m]` or $2^{256}$ on `M[m+1, m+1]`). Confirmed left coefficient vector $C = (q_1, \dots, q_m, d, -1)$ gives $\mathbf{v} = C \cdot M = (2^l e_1, \dots, 2^l e_m, d, -n)$ and determinant $\det(M) = 2^{ml} n^{m+1}$.
- **Variable-Bound Noisy Extension** (`experiments/noisy_leakage/{model.py,estimator.py,variable_lattice.py}`): Verified synthetic Gaussian timing model in microseconds (`base_time = 1000.0`, `iter_time = 10.0`), Bayesian posterior prior $P(B=b) = 2^{b-257}$ inside $(256 - B)$-bit truncated normal likelihoods, and $(m + 2) \times (m + 2)$ weighted Kannan basis scaling $W_i = \lfloor n / 2^{u_i + 1} \rfloor$ with diagonal target scale $K \approx \lfloor n / 2 \rfloor$.
- **Candidate Verification & Diagnostics**: Confirmed candidate extraction checks both $\pm v_m \bmod n$ against $Q = [d_{\text{cand}}]G$, rejecting all spurious short vectors before reporting success.

---

## 6. Audited Experimental Figures

All numbers match raw repository CSV files and live execution outputs:

- **Phase 2A Baseline Grid** (`experiments/results/phase2a_full.csv`, `phase2a_diag_overlay.csv`): `250` LLL trials (`10` per cell × `25` cells), **22/250 (8.8%)** verified recoveries (`l=6, m=50 -> 2/10`; `l=8, m=40 -> 10/10`; `l=8, m=50 -> 10/10`), zero false positives (`625` candidates checked).
- **Phase 2A Boundary Sweep at `l = 8`** (`experiments/results/phase2a_boundary_l8_supplement.csv`): `120` paired evaluations across `20` master keys (`seeds 80000..80019`): `0/20` for `m <= 34`, first onset **12/20 (60.0%)** at `m = 36` (mean GH gap `+0.4469 bits`), rising to `20/20` at `m = 38` and `m = 40`.
- **Phase 2B Paired LLL vs. BKZ Comparison** (`experiments/results/phase2b_pilot_runs.csv`, `phase2b_pilot_summary.csv`): `205` total runs across `69` instances (`1` LLL-only failure `433600afc582718d` at `l=4, m=90`), yielding **`68` complete paired instances**: LLL **14/68 (20.6%)**, BKZ-10 **26/68 (38.2%)**, BKZ-20 **49/68 (72.1%)**. Paired `2x2` LLL vs. BKZ-20 table: `(14 Both, 35 BKZ-20 Only, 0 LLL Only, 19 Neither)`. Exact two-sided McNemar test on `35 vs. 0` discordant pairs: `p = 2 * 0.5^35 ≈ 5.8208 × 10^-11`. Verified median runtimes replace inflated claims in older drafts (e.g., `l=6, m=52`: `0.4401 s` LLL, `0.5418 s` BKZ-10, `0.5991 s` BKZ-20).
- **External Benchmark Configurations** (`experiments/results/phase2b_external_replication.csv`): **93/100** observed recoveries across 5 parameter configurations (`16/20`, `17/20`, `20/20`, `20/20`, `20/20`) executed in `(m+2)` Kannan SVP and compared candidly against Breitner & Heninger's `(m+1)` CVP setup.
- **Synthetic Noisy Timing Extension** (`experiments/noisy_leakage/results/noisy_leakage_summary.csv`): **36/40 (90.0%)** overall (`10/10` at `σ ∈ {0.0, 2.5, 5.0} µs`; `6/10` at `σ = 10.0 µs`, mean bound satisfaction `99.77%`, mean runtime `0.4321 s`), with explicit disclosure of conditionally preselected short-nonce pools (`forced_lz = 8`, `biased_prob = 1.0`).
- **Automated Regression Suite**: `sage -python -m pytest tests/ -v` -> **22 passed** in `38.92 s`.

---

## 7. Live Website Screenshots Included (Chapter 6)

Ten authentic full-resolution desktop screenshots (`1440x1120`, 2× DPI) captured from the locally running React/TypeScript frontend (`showcase/serve.py`, zero console/page errors) are embedded cleanly:

- **Figure 3**: Homepage Desktop View (Title thesis and four-metric empirical banner).
- **Figure 4**: Research Section — Phase 2A 5×5 Heatmap & `l = 8` onset disclosure (`m = 36`, `12/20`).
- **Figure 5**: Research Section — Phase 2B Paired LLL vs. BKZ-20 Grid & McNemar `p ≈ 5.82e-11`.
- **Figure 6**: Research Section — External Benchmarks (`93/100`) & SVP vs. CVP methodology notes.
- **Figure 7**: Research Section — Noisy Timing (`36/40` across `0.0–10.0 µs` jitter).
- **Figure 8**: Live Lab Execution — Preset Case 1 (`l=8, m=40, seed=7300`) -> `recovered=TRUE, verified=TRUE, 42D, +1.0712 bits, 0.433 s`.
- **Figure 9**: Live Lab Execution — Preset Case 2 (`l=5, m=50, seed=5400`) -> `recovered=FALSE, verified=FALSE, 52D, -0.5323 bits, 0.446 s`.
- **Figure 10**: Live Lab Execution — Custom Run (`l=12, m=40, seed=5555`) -> `recovered=TRUE, verified=TRUE, 42D, +4.9775 bits, +3.7776 bits margin, 0.3936 s`.
- **Figure 11**: Attack Pipeline Walkthrough — Stage 04 (Kannan Basis Reduction & vector trace).
- **Figure 12**: Methodology & Limitations View — Glossary, five scientific disclosures, ethics statement, and CLI reproduction command.

---

## 8. Ten-Round Internal Quality Review Log

1. **Pass 1 (Rubric Coverage Audit)**: Checked every CSET357 sub-criterion (`30 marks`); ensured problem statement, literature comparison table, design derivations, synchronized implementation diagrams, live demo walkthrough, results/statistics, limitations, and references were all present.
2. **Pass 2 (Problem Definition & Undergraduate Tone)**: Refined intro and objectives phrasing so tone reads as rigorous B.Tech. CSE academic writing with concrete deliverables and zero promotional exaggerations.
3. **Pass 3 (Literature Review & Citation Verification)**: Verified all `[1]`–`[15]` bibliographic entries, authors, publication venues/years, and clickable reference links, placing comparison directly in Table 1.
4. **Pass 4 (Mathematical Audit Against `src/`)**: Audited Equations `(1)`–`(15)`; corrected `M[m, m] = 1` and `M[m+1, m+1] = n` in Kannan basis `(9)`, fixed variable-bound noisy matrix dimension `D = m + 2`, and verified `e_i` / `u_i` signs.
5. **Pass 5 (Codebase & Architecture Sync)**: Synced symbol names (`ECDSA.sign`, `HNPEquations.derive_msb_equation`, `LeakageGenerator.leak_msb`, `LatticeConstructor.construct_hnp_matrix`, `BaselineAttack.run_msb_attack`, `MinervaLeakageEstimator`, `/api/demo/run`) and re-ran `pytest` (`22/22 passed`).
6. **Pass 6 (Experimental CSV Reconciliation)**: Reconciled Phase 2A (`22/250`), boundary sweep onset (`m = 36`, `12/20`), Phase 2B (`68` pairs vs. `205` total runs, LLL `14/68`, BKZ-20 `49/68`, discordant `35 vs. 0`, exact McNemar `p`), authentic median runtimes, `93/100` external benchmarks, and `36/40` microsecond noisy timing metrics.
7. **Pass 7 (Live Web Lab Execution & Screenshot Verification)**: Executed live HTTP calls via `showcase/serve.py` for Case 1 (`seed = 7300`), Case 2 (`seed = 5400`), and Custom (`l=12, m=40, seed=5555`), verifying zero console errors and consistent seed parity with `experiments/demo/run_demo.py`.
8. **Pass 8 (Novelty Boundaries & Threats to Validity)**: Separated prior art from original student engineering and added eight candid methodological limitations (Chapter 9) to preclude viva overclaiming.
9. **Pass 9 (Visual Page-by-Page Typography & Synchronization Pass)**: Rendered and inspected every PDF page; fixed a Page 5 TOC spill (`36 -> 35` pages), tightened TOC/LOF/LOT placement on Pages 4–5, prevented orphan inline-math punctuation, refined Table 5 column widths, improved long URL line breaking in References, added `<wbr>` breakpoints inside 64-char hex constants and module paths, and passed automated Pass-2 page verification (`0` mismatches, `0` `"??"` tokens) plus DOCX OOXML validation (`16` embedded PNGs, `60` OMML display containers, A4 portrait geometry, Times New Roman styles).
10. **Pass 10 (Final Viva Examiner Scrutiny)**: Verified clear technical answers across Chapters 4, 8, 9, and 10 for likely faculty questions: why `(m+2)` Kannan SVP differs from `(m+1)` CVP, why McNemar uses `35 vs. 0` discordant outcomes instead of `49 vs. 14`, why `-0.5323 bits` GH gap leads BKZ/LLL heuristics to miss in Case 2, why microsecond conditional pools are a benchmark idealization, and why `[d_cand]G = Q` rejects false positives cleanly.

---

## 9. Remaining Administrative Information Required from Student

- **Faculty Guide Name**: Still shown intentionally as `[Insert Faculty Guide Name]` on the cover page (`Page 1` of PDF and cover table in `.docx`), since no confirmed faculty advisor name existed in the repository or evaluation rubric. Replace this bracketed text directly inside Microsoft Word before final submission if your guide name is specified.
- **Additional Team Members / Group Number**: Not added (solo mini-project by Prikshit Sharma, `S24CSEU1823`; no fabricated partner names or certificates were inserted).

# NonceGuard Final Project Report — Condensation & Refinement Changelog

## 1. Summary of Changes
- **Original Report (`NonceGuard_Final_Report/`)**: `35` A4 pages (`5.78 MB` PDF, `5.04 MB` DOCX) — **preserved 100% untouched**.
- **Condensed Report (`NonceGuard_Condensed_Final_Report/`)**: `17` A4 pages (`3.73 MB` PDF, `2.98 MB` DOCX) — focused, concise academic submission with all CSET357 requirements, rubrics, equations, empirical tables, figures, screenshots, and references preserved.

## 2. Structural Consolidations & Removals
1. **Merged Mathematical Theory (Old Chapters 3 & 4 → New Chapter 3)**:
   - Consolidated ECDSA-to-HNP algebraic derivation, $(m+2)$-dimensional Kannan embedding, Gaussian Heuristic $\Delta_{\text{GH}}$, LLL vs. BKZ-$\beta$ comparison, Bayesian noisy-timing formulation, and `[d_cand]G = Q` verification into one cohesive Chapter 3 (Equations `(1)`–`(7)`).
2. **Streamlined Architecture & Code Listing Repetition (Old Chapter 5 → New Chapter 4)**:
   - Retained the modular architecture diagram (`Figure 1`), 5-stage pipeline diagram (`Figure 2`), key `src/` module responsibilities, and `22/22` pytest verification status while removing verbose file-tree boilerplate.
3. **Combined Website Screenshots (Old Chapter 6, 10 standalone figures → New Chapter 5, Figures 3–6)**:
   - Preserved the full desktop Homepage (`Figure 3`) and paired the remaining views into three high-resolution two-panel composite figures (`Figure 4`: Research Explorer Phase 2A & 2B; `Figure 5`: Live Lab Case 1 `TRUE` & Case 2 `FALSE`; `Figure 6`: Attack Pipeline Stage 04 & Methodology/Limitations), reducing 6 pages of oversized screenshots to ~2 pages without losing legibility.
4. **Unified Experimental Setup, Results & Discussion (Old Chapters 7 & 8 → New Chapter 6)**:
   - Paired each campaign's setup directly with its tables, figures, and interpretation (Phase 2A `22/250`, $l=8$ boundary sweep onset `m=36` `12/20`, Phase 2B McNemar `35 vs. 0` with Eq. `(8)`, External benchmarks `93/100`, Noisy timing `36/40`, and Defensive Countermeasures).
5. **Consolidated Contributions, Limitations & Conclusion (Old Chapters 9, 10 & 11 → New Chapter 7)**:
   - Eliminated triple repetition across Abstract, Contributions, Limitations, and Conclusion while preserving all eight methodological limitations and future scope.

## 3. Preserved Deliverables & Verification
- **University Branding & Metadata**: Official Bennett University crest/wordmark and SCSET emblem, `Prikshit Sharma`, `S24CSEU1823`, Faculty Guide `Dr. Sachin Choudhary`, `2026–2027`, with no `Evaluation Date` row.
- **Exact Quantitative Results Preserved**: `22/250` (`8.8%`), `m=36` (`12/20`), `14 / 35 / 0 / 19` (`20.6%` vs `72.1%`, BKZ-10 `38.2%`, exact McNemar $p \approx 5.82 \times 10^{-11}$), `93/100`, `36/40` (`σ ∈ {0.0, 2.5, 5.0, 10.0} µs`), Live Lab Case 1 (`l=8, m=40, seed=7300 -> TRUE, 0.4330 s, +1.0712b`), Case 2 (`l=5, m=50, seed=5400 -> FALSE, 0.4460 s, -0.5323b`), Custom (`l=12, m=40, seed=5555 -> TRUE, 0.3936 s`), `22/22` pytest suite, and all 15 IEEE references `[1]`–`[15]`.
- **Automated Validation**:
  - `NonceGuard_Final_Project_Report.pdf`: `pypdf.PdfReader(strict=True)` passed (`17` pages, `3.73 MB`, `0` TOC/LOF/LOT mismatches, `0` `"??"`, `min_chars=726`, `min_lum=183.1`, `max_lum=250.9`, all pages visually verified via Swift `PDFKit` contact sheet).
  - `NonceGuard_Final_Project_Report.docx`: ZIP `testzip()` passed, all XML/rels well-formed, `20` tables all with `<w:tblGrid>`, `12` embedded images all with valid `rId`s, `textutil -convert html` exited `0`, `2.98 MB`.

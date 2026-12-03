# NONCEGUARD — FINAL REPORT QUALITY ASSURANCE & REPAIR LOG

## 1. Forensic Diagnosis of the Broken 12.14 MB PDF

- **Symptom Investigated**: `NonceGuard_Final_Project_Report.pdf` (`12,137,948` bytes / `12.14 MB`, backed up untouched at `NonceGuard_Final_Report_Backup_Original/NonceGuard_Final_Project_Report_original_backup.pdf`) failed strict PDF parsing (`pypdf.errors.PdfReadError: Broken xref table`), reported `Error -3 while decompressing data: incorrect header check` across pages, and produced `0` extracted characters/images on affected pages.
- **Root Cause Identified**: Inspecting the raw file trailer revealed `\r\n` line-ending conversion and binary UTF-8 expansion (`startxref 6686864` against `12,137,948` file bytes, nearly doubling the original `6.38 MB` binary size). That binary text-mode mangling corrupted embedded `FlateDecode` binary streams and shifted every byte offset inside the cross-reference (`xref`) table. In addition, the six `clean_figures/*.png` plots previously contained `RGBA` alpha channels (`/SMask` PDF transparency streams).
- **Repair Executed**:
  1. Preserved the pre-repair `12.14 MB` PDF, pre-repair `5.99 MB` DOCX, and earlier compiler sources untouched inside `NonceGuard_Final_Report_Backup_Original/`.
  2. Flattened every plot (`clean_figures_rgb/`) and scaled/optimized every frontend screenshot (`web_screenshots_rgb/`, max width `1600 px`) into solid `RGB` PNGs with zero alpha channels or `/SMask` layers.
  3. Enforced explicit print-safe CSS (`@media print`, `#ffffff` background, `#111111` text, `-webkit-print-color-adjust: exact`) guaranteeing zero website dark-theme inheritance.
  4. Regenerated both `NonceGuard_Final_Project_Report.pdf` and `NonceGuard_Final_Project_Report.docx` directly from the verified Python/Markdown/KaTeX/Pandoc source pipeline.

---

## 2. Official Bennett University & SCSET Institutional Branding

- **University Source Used**: Downloaded official `Bennett-University-SCSET-Brochure-AY-2025.pdf` (`6.8 MB`, 28 pages, Adobe Illustrator 29.4 vector PDF) from `bennett.edu.in`.
- **Extracted Genuine Artwork** (no synthetic/AI/approximated SVGs):
  1. **Bennett University Crest & Wordmark** (`bennett_logo_print.png`, `1200 × 408` px RGB PNG): Cropped cleanly from the solid-white vector header on Page 28 of the official brochure.
  2. **SCSET Emblem** (`scset_emblem_print.png`, `520 × 471` px RGB PNG — yellow-orange circle paired with the upward-pointing red triangle): Extracted cleanly from the solid-white vector header on Page 6 of the official brochure.
- **Exact Institutional Wording Verified on Cover Page (Page 1)**:
  - `BENNETT UNIVERSITY`
  - `SCHOOL OF COMPUTER SCIENCE ENGINEERING AND TECHNOLOGY (SCSET)`
- **Confirmed Cover Metadata Preserved Without Fabrication**:
  - **Title**: `PROJECT REPORT` / `CSET357 – Modern Cryptography` / `NONCEGUARD` — *Lattice-Based Analysis of ECDSA Private-Key Recovery Under Partial and Noisy Nonce Leakage*
  - **Student Name**: `Prikshit Sharma`
  - **Enrollment Number**: `S24CSEU1823`
  - **Programme**: `B.Tech. Computer Science and Engineering (Cyber Security)`
  - **University**: `Bennett University, Greater Noida`
  - **Faculty Guide**: `[Insert Faculty Guide Name]` (retained honestly as unconfirmed placeholder)
  - **Evaluation Date / Session**: `19 November 2026` / `2026–2027`

---

## 3. Deliverable Specifications & Portal Compliance

| File | Location | Exact Size | Limit Check | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Final PDF Report** | `NonceGuard_Final_Report/NonceGuard_Final_Project_Report.pdf` | `6,065,084` bytes (`5.78 MB`) | `< 10 MB` (`57.8%` of cap) | Ready |
| **Final Word Report** | `NonceGuard_Final_Report/NonceGuard_Final_Project_Report.docx` | `5,287,393` bytes (`5.04 MB`) | `< 10 MB` (`50.4%` of cap) | Ready |
| **QA Verification Log** | `NonceGuard_Final_Report/NONCEGUARD_FINAL_REPORT_QA.md` | Markdown QA log | — | Ready |

---

## 4. Mandatory Part-7 Quality Check Results

1. **PDF Page Count & Dimensions**: **`35` A4 portrait pages** (`595.0 × 841.9 pt`), cover page unnumbered, pages `2–35` numbered at bottom center.
2. **Strict PDF Parser Validation (`pypdf.PdfReader(..., strict=True)`)**: Passed cleanly with **0** `Broken xref table` errors and **0** `FlateDecode` / zlib decompression errors.
3. **Searchability & Text Extraction**: Every single page (`P01`–`P35`) extracted clean text (`min_chars = 766`, `0` empty or `"??"` pages, `0` TOC/LOF/LOT mismatches against Pass-2 verification).
4. **Full 35-Page Visual Rendering & Contact Sheet**:
   - All `35` pages rendered independently via macOS `PDFKit` (`1.6×` scale) plus Page 1 independent thumbnail via `qlmanage` (`1400 px`).
   - Built and visually inspected full `7×5` contact sheet (`contact_sheet_all_35.png`, `1916 × 1912` px) alongside full-resolution spot inspections of `P01`, `P04`, `P06`, `P13`, `P18`, `P21`, `P26`, `P28`, and `P35`.
   - Quantitative grayscale luminance across all 35 rendered pages: **`[198.4, 248.3]`** (`0` = black, `255` = pure white), confirming **zero black full-page renders and zero blank pages**.
5. **Embedded Figures, Math & Website Screenshots**:
   - **PDF Image XObjects**: `18` total (`2` official Bennett/SCSET branding emblems on Cover + `2` architecture/pipeline diagrams + `10` genuine frontend screenshots across Homepage, Phase 2A, Phase 2B, Benchmarks, Noisy Timing, Live Lab Case 1/Case 2/Custom, Attack Pipeline, Methodology + `4` analytical plots in Chapter 8), all framed crisply on pure white `#FFFFFF` pages.
   - **Equations & References**: KaTeX display Equations `(1)`–`(15)` rendered without missing glyphs; IEEE References `[1]`–`[15]` preserved cleanly with intact URLs.
6. **DOCX Synchronization & XML Integrity**:
   - Well-formed OOXML verified across all XML/rels parts inside `NonceGuard_Final_Project_Report.docx`, containing `18` embedded PNG media assets, `60` OMML display containers (`oMathPara`), A4 portrait geometry (`11906 × 16838` dxa), Times New Roman styling with subtle `#163F82` Bennett Blue headings/table borders, `0` `"??"` tokens, and `0` unexpanded template tags.

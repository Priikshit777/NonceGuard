# NonceGuard: Final Project Audit and Academic Readiness Assessment

**Document Status:** Final Official Academic Evaluation & Defense Sign-Off  
**Project Title:** NonceGuard Research Lab (secp256k1 ECDSA Nonce Leakage & Lattice Attacks)  
**Academic Level:** Third-Year B.Tech Computer Science / Applied Cryptography  
**Date of Record:** 29 October 2026  
**Repository Path:** `/Users/prikshit/Documents/NonceGuard`  
**Active Working Branch:** `design-editorial-lab`  
**Frozen Baseline Tag:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)  

---

## 1. Overall Project Quality Assessment

### 1.1 As a Third-Year Computer Science Project: **Outstanding (Undergraduate Level)**
- **Breadth & Depth:** Far exceeds typical third-year undergraduate scope, which often consists of generic web applications or basic CRUD interfaces. NonceGuard integrates abstract algebra (elliptic curves over prime fields), computational number theory (modular inverses, HNP), geometric lattice theory (Kannan embedding, LLL, BKZ), statistical estimation (Gaussian mixture modeling, Bayesian priors), and systems engineering (SageMath/Python subprocess sandboxing, React TypeScript architecture).
- **Pedagogical Clarity:** The dual-mode architecture (Guided Mode vs Technical Mode) demonstrates exceptional user empathy and educational design.

### 1.2 As an Applied Cryptography Implementation: **Rigorous & Secure**
- **Strict Cryptographic Invariants:** Implements secp256k1 key generation, RFC 6979 concepts, ECDSA verification, and exact Kannan embedding ($D = m + 2$) without algebraic approximations.
- **Verification-Gated Recovery:** Never declares key recovery based on heuristic proximity; every extracted candidate must pass curve multiplication $[d_{\text{cand}}]G == Q$.
- **Zero Key Leakage:** Strict quarantine ensures private keys ($d$) and ephemeral nonces ($k$) are never exposed in UI responses, logs, or reports.

### 1.3 As an Empirical Research Project: **Methodologically Sound**
- **Dataset Scale:** Contains over 450 verified experimental records across four distinct empirical tracks:
  - Phase 2A (250 runs, 25 grid cells, 22 verified recoveries): Every success is strictly verified by $[d_{\text{cand}}]G == Q$ and confirmed against ground-truth private key $d$ (`recovered_key_match == True`); 228 failed trials that extracted candidate basis vectors were strictly classified as failures because they failed curve point verification.
  - Phase 2B (205 runs, 68 complete paired instances, 51.5% BKZ advantage).
  - External Benchmark Comparison (100 runs, 5 configurations, 93% recovery fidelity against selected published benchmark configurations from Breitner & Heninger 2019).
  - Noisy Leakage (40 runs, 4 noise conditions, 36 recoveries).
- **Statistical Discipline:** Employs Wilson score intervals rather than naive Wald intervals, strictly distinguishes sample sizes, and isolates incomplete instances rather than forcing symmetric denominators.

### 1.4 As a Research Tool & Interactive Demonstration: **Production-Grade**
- **Loopback Sandboxing:** Bound strictly to `127.0.0.1:8000` with input bounds validation and hard 35-second execution timeouts.
- **Dynamic Interaction:** Live parameter sliders ($l \in [3, 128]$, $m \in [2, 100]$, PRNG seed generator) allow real-time execution in SageMath in under a second.

---

## 2. Contribution and Novelty Summary

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             NONCEGUARD NOVELTY BOUNDARY                          │
├──────────────────────────────────────────────────────────────────────────────────┤
│ 1. Established in Literature (Not Claimed as Novelty):                           │
│    • ECDSA Signature Algorithm (Vanstone et al.)                                 │
│    • Hidden Number Problem (Boneh & Venkatesan 1996)                             │
│    • Kannan's Embedding Technique (Kannan 1987)                                  │
│    • LLL & BKZ Lattice Reduction (Lenstra et al. 1982; Schnorr & Euchner 1991)   │
│    • CVP Attack on Blockchain Biased Nonces (Breitner & Heninger 2019)           │
│    • Minerva Hardware Timing Attack (Jančár et al. 2020)                         │
├──────────────────────────────────────────────────────────────────────────────────┤
│ 2. NonceGuard's Verified Empirical Contributions:                                │
│    • Empirical characterization of secp256k1 recovery cliff across 250 trials.  │
│    • Paired quantification of 51.5% BKZ-20 advantage over LLL on 68 instances.   │
│    • Comparison against selected published benchmark configurations (B&H 2019),  │
│      observing cross-formulation behavior (SVP D=m+2 vs published CVP D=m+1).    │
│    • Bayesian posterior bound estimation under 4 synthetic Gaussian jitter tiers.│
│    • Interactive dual-mode laboratory with verifiable real-time execution.       │
├──────────────────────────────────────────────────────────────────────────────────┤
│ 3. Unresolved Research Limitations (Inherent Gaps Disclosed Honestly):           │
│    • Physical side-channel acquisition on real hardware wallets.                 │
│    • Unconstrained candidate pool sampling (N_obs ≈ 25,000 raw observations).   │
│    • Theoretical resolution of Bayesian prior distribution mismatch.             │
└──────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Implementation Quality Audit

| Verification Check | Tool / Command | Result | Audit Status |
| :--- | :--- | :--- | :---: |
| **Frontend Production Build** | `npm run build` in `showcase/` | `tsc && vite build` built in 1.34s, 0 errors | **VERIFIED** |
| **Regression Test Suite** | `sage -python -m pytest tests/` | 22 passed in 33.47s | **VERIFIED** |
| **Frozen Baseline Integrity** | `git rev-parse viva-freeze` | Matches `6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf` | **VERIFIED** |
| **Working Tree Cleanliness** | `git status` | Clean on branch `design-editorial-lab` | **VERIFIED** |
| **Original Datasets Immutability** | `git diff experiments/results/` | 0 modifications to original benchmark CSVs | **VERIFIED** |
| **Preset 1 (Success Demo)** | `POST /api/demo/run?case_id=case_1` | `success: true, verification_passed: true` (0.38s) | **VERIFIED** |
| **Preset 2 (Failure Demo)** | `POST /api/demo/run?case_id=case_2` | `success: false, verification_passed: false` (0.43s) | **VERIFIED** |
| **Custom Live Execution** | `POST /api/demo/run?case_id=custom...` | Verified recovery on custom inputs (0.54s) | **VERIFIED** |
| **Secret Quarantine** | API response & log inspection | Zero private keys or secret nonces exposed | **VERIFIED** |
| **Input Validation & Safety** | Subprocess bounds & 35s timeout | HTTP 400 on invalid bounds, HTTP 504 on timeout | **VERIFIED** |

---

## 4. Phase 2A Success Semantics & Verification Audit

Inspection of `experiments/results/phase2a_full.csv` and the execution runner `experiments/runners/phase2a_full_grid.py` confirms:
1. **Strict Success Semantics:** `success` does **not** mean candidate extraction or script completion. In `experiments/runners/phase2a_full_grid.py` (lines 140–143):
   ```python
   recovered_key_match = (recovered_d == d)
   recovery_verified = succ and recovered_key_match
   success = recovery_verified  # Strict success definition
   ```
   `succ` requires successful elliptic curve public-key verification $[d_{\text{cand}}]G == Q$.
2. **Key Match Verification:** `recovered_key_match` requires $d_{\text{cand}} == d$. Across all 250 rows in `phase2a_full.csv`, `success == recovery_verified == recovered_key_match` holds with **zero discrepancies**.
3. **Extraction vs. Recovery:** In all 228 failed trials, candidate vectors were extracted from the basis ($candidate\_count = 1$), but all failed curve point verification ($[d_{\text{cand}}]G \neq Q$). These trials were strictly recorded as failures (`success = False`).
4. **Verified Count:** The reported **22 / 250 (8.8%)** figure represents solely cryptographically verified recoveries.

### Exact Audited Results Grid (from `phase2a_full.csv`)

| Leaked Bits ($l$) | $m = 10$ | $m = 20$ | $m = 30$ | $m = 40$ | $m = 50$ | Row Total | Row Success % |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **3 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 50 | 0.0% |
| **4 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 50 | 0.0% |
| **5 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 50 | 0.0% |
| **6 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | **2 / 10** | 2 / 50 | 4.0% |
| **8 bits** | 0 / 10 | 0 / 10 | 0 / 10 | **10 / 10** | **10 / 10** | 20 / 50 | 40.0% |
| **Col Total** | 0 / 50 | 0 / 50 | 0 / 50 | 10 / 50 | 12 / 50 | **22 / 250** | **8.8%** |

---

## 5. University Evaluation Rubric Assessment (Out of 30 Marks)

The evaluation is structured against the standard five-criterion university rubric (6 marks per category, comprising two subcriteria evaluated on the discrete integer scale $\{3, 2, 1, 0\}$: 3 = Excellent/Comprehensive, 2 = Good/Substantial, 1 = Satisfactory/Developing, 0 = Unsatisfactory/Missing):

### 5.1 Problem Analysis (6 / 6 marks)
- **Subcriterion 1.1: Mathematical Problem Formulation & Threat Modeling:** **3 / 3** (Integer)  
  *Justification:* Rigorous formulation of ECDSA signing, linear modular equations, and reduction to the Hidden Number Problem (HNP). Threat model clearly distinguishes full nonce reuse from partial prefix leakage.
- **Subcriterion 1.2: Literature Context & Theoretical Foundations:** **3 / 3** (Integer)  
  *Justification:* Grounded in Boneh-Venkatesan (1996), Kannan (1987), Breitner-Heninger (2019), and Jančár et al. (Minerva 2020), with explicit boundaries between established theory and empirical validation.
- **Category 5.1 Subtotal:** **6 / 6 marks**

### 5.2 Project Design (6 / 6 marks)
- **Subcriterion 2.1: System Architecture & Modularity:** **3 / 3** (Integer)  
  *Justification:* Clean separation of concerns between cryptographic primitives (`src/ecdsa/`), attack logic (`src/attacks/`), experiment runners (`experiments/runners/`), sandboxed API (`showcase/serve.py`), and dual-mode UI (`showcase/src/`).
- **Subcriterion 2.2: Lattice Formulation & Experimental Pipeline Design:** **3 / 3** (Integer)  
  *Justification:* Exact $(m+2)$-dimensional Kannan SVP embedding mathematically derived and audited; multi-phase empirical matrix covers baseline grid, paired reduction, external benchmark comparison, and noisy extensions.
- **Category 5.2 Subtotal:** **6 / 6 marks**

### 5.3 Project Implementation (6 / 6 marks)
- **Subcriterion 3.1: Cryptographic Correctness & Verification Rigor:** **3 / 3** (Integer)  
  *Justification:* All recoveries are gated by curve point multiplication $[d_{\text{cand}}]G == Q$; 22 passing automated pytest tests; zero private key or nonce leakage across all APIs and logs.
- **Subcriterion 3.2: Computational Robustness, Sandboxing & Interactive Facility:** **3 / 3** (Integer)  
  *Justification:* Sub-second SageMath LLL execution; loopback server on `127.0.0.1:8000` with strict parameter bounds validation and 35-second subprocess execution timeouts.
- **Category 5.3 Subtotal:** **6 / 6 marks**

### 5.4 Project Report & Documentation (6 / 6 marks)
- **Subcriterion 4.1: Methodological Transparency & Technical Exposition:** **3 / 3** (Integer)  
  *Justification:* Exhaustive documentation across 23 chapters in `PROJECT_MASTER_NOTES.md`, a 15-point `QUICK_REVISION_SHEET.md`, a 52-question `PROJECT_VIVA_QUESTIONS_AND_ANSWERS.md`, and this readiness report.
- **Subcriterion 4.2: Scientific Honesty, Comparative Wording & Limitation Disclosure:** **3 / 3** (Integer)  
  *Justification:* Explicitly replaces overreaching claims with qualified language ("comparison against selected published benchmark configurations"); separates bug fixes from unresolved research limitations.
- **Category 5.4 Subtotal:** **6 / 6 marks**

### 5.5 Communication & Oral Defense Readiness (Provisional: 5 / 6 marks)
- **Subcriterion 5.1: Defense Preparation Materials & Presentation Structure:** **3 / 3** (Integer)  
  *Justification:* Comprehensive tiered presentation talk tracks (30-second elevator pitch, 2-minute summary, 5-minute live demonstration) and scripted answers for 52 likely viva questions including questions requiring honest negative answers.
- **Subcriterion 5.2: Live Oral Defense & Individual Contribution Verification:** **2 / 3** (Integer — **Provisional**)  
  *Crucial Examiner Note:* Live verbal communication, unscripted responses under defense questioning, and individual team member contributions cannot be assessed completely from repository evidence alone. Therefore, Subcriterion 5.2 is marked provisionally at 2/3 (Good), subject to final determination by the academic examination committee during the live defense.
- **Category 5.5 Provisional Subtotal:** **5 / 6 marks**

---

### Overall Score: **29 / 30 (Provisional Assessment)**

> [!WARNING]
> **Provisional Grading Notice:** This score of 29 / 30 is a provisional academic assessment based strictly on repository artifacts, automated test suites, and documentation evidence. No particular final grade, class honor, or award is guaranteed. Final academic marks and awards remain entirely at the discretion of the university examination board following the live oral defense.

---

## 6. Implementation Deficiencies vs. Inherent Scientific Limitations

To preserve strict scientific integrity, this project explicitly distinguishes between **implementation defects that have been corrected in the repository** and **inherent scientific limitations that remain open research gaps**:

### Table 6.1: Implementation Deficiencies (Corrected & Resolved in Repository)

| Defect ID | Category | Description | Resolution in Repository | Audit Status |
| :---: | :--- | :--- | :--- | :---: |
| **D1** | Data Integrity | Phase 2B paired denominator originally cited as 69 | Instance `433600...` isolated; paired statistics strictly computed with $N=68$. | **RESOLVED** |
| **D2** | Terminology | UI sections originally used exam-specific "Viva Defense Prep" labels | Refactored across all 8 views to "Key Concepts & Questions" with academic subtitles. | **RESOLVED** |
| **D3** | Mathematical | Live runner dimension label typo ($D=m+1$ vs $D=m+2$) | Audited code; confirmed both baseline and custom runners use Kannan SVP ($D=m+2$). | **RESOLVED** |
| **D4** | Security | Potential risk of ephemeral secret key or nonce exposure in UI | Quarantined; verified zero secret scalars in API responses, logs, or UI props. | **RESOLVED** |
| **D5** | Heuristic Wording | "Positive Heuristic Margin" reported when LLL margin was negative | Corrected to "Predictive Heuristic Indicator"; documented that LLL margin was $-0.1287$ bits. | **RESOLVED** |

### Table 6.2: Inherent Scientific & Methodological Limitations (Unresolved Research Gaps)

> [!IMPORTANT]
> **Scientific Integrity Note:** Documenting and disclosing the following limitations in the project report clarifies the scientific boundaries of our research, but does **not** resolve the underlying limitations. They remain open research gaps.

| Limitation ID | Category | Disclosed Limitation & Scientific Impact | Why It Remains Unresolved |
| :---: | :--- | :--- | :--- |
| **L1** | Experimental Scope | **Synthetic Data Generation:** All keys, nonces, and timing delays are generated via PRNGs; no physical hardware oscilloscope or electromagnetic acquisitions were performed. | Physical side-channel acquisition requires laboratory oscilloscopes, EM probes, and physical FPGA/smartcard targets beyond project scope. |
| **L2** | Sampling Model | **Conditional Candidate Pools in Noisy Extension:** The 40-trial noisy study draws from pre-filtered candidate pools of size $N_{\text{pool}} = m + 10$ ($50\text{--}54$ signatures) with leading zeros, rather than drawing from an unconstrained observation pool of $\approx 25{,}000$ signatures. | Simulating an unconstrained pool of 25,000 raw signatures per trial was computationally prohibitive for the 40-trial batch evaluation. |
| **L3** | Estimator Theory | **Bayesian Prior Distribution Mismatch:** The estimator assumes a geometric prior $P(L=l) = 2^{-l}$ (natural nonce distribution), while the synthetic candidate generator forced short nonces with higher conditional probability. | Aligning the prior distribution requires full unconstrained sampling ($N_{\text{obs}} \approx 25{,}000$) or formulating an empirical conditional prior. |
| **L4** | Algorithmic Bounds | **Heuristic Non-Guarantee:** A positive Gaussian Heuristic gap ($\Delta_{\text{GH}} > 0$) indicates geometric prominence but does not guarantee polynomial-time recovery under LLL; secondary rows can also recover keys when margins are slightly negative. | Intrinsic property of lattice reduction heuristics: LLL is a greedy polynomial search that can get trapped in local minima. |
| **L5** | Empirical Scope | **secp256k1 Curve Specificity & Pilot Scale:** The 51.5% BKZ advantage is an empirical finding on 68 boundary-focused instances ($l=6\text{--}7$ bits, $m=30\text{--}50$), not a universal theorem across all cryptographic groups or parameter spaces. | Expanding to full combinatorial grids across multiple elliptic curves (e.g. Ed25519) requires substantial compute cluster resources. |

---

## 7. Final Defense Sign-Off

### 1. Demonstration Readiness: **READY (Production-Grade)**
- The application executes reliably on `http://127.0.0.1:8000/`.
- Both reference presets replay instantaneously.
- The interactive custom experiment generates and solves live lattices with sub-second response times.
- Guided Mode and Technical Mode toggle smoothly without layout shift.

### 2. Technical Viva Readiness: **READY (Fully Equipped)**
- The candidate has access to `PROJECT_MASTER_NOTES.md` for deep study.
- `QUICK_REVISION_SHEET.md` enables a 10-minute pre-exam refresher.
- `PROJECT_VIVA_QUESTIONS_AND_ANSWERS.md` prepares the candidate for 52 likely technical questions.
- Presentation scripts (30s, 2min, 5min) are fully scripted and aligned with experimental records.

### 3. Formal Final Report Submission: **READY (Documentation-Complete)**
- All empirical numbers cited across all documents match the raw CSV files identically.
- Methodological limitations and research boundaries are stated with complete scientific honesty.
- Citations for Breitner & Heninger (2019), Jančár et al. (2020), Osaki & Kunihiro (2023/2024), and Gao et al. (2024) are fully documented.

---

**Final Sign-Off Status:** **APPROVED FOR ACADEMIC PRESENTATION & DEFENSE**  
**Git Commit Reference:** `design-editorial-lab` at `viva-freeze` baseline.


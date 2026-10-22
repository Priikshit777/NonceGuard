# NonceGuard: Phase 2A Documentation Errata & Epistemic Corrections

**Date:** 2026-10-22  
**Author:** Anti (Coding and Audit Agent)  
**Status:** Official Errata to `docs/PHASE2A_AUDIT.md` and `docs/PHASE2A_DIAGNOSTIC_REPORT.md`  
**Purpose:** Rectify overstatements, unwarranted theoretical claims, and attribution ambiguities in prior Phase 2A diagnostics, establishing strict epistemic separation between mathematical derivation, empirical LLL observations, and theoretical heuristics.

---

## 1. Scope & Core Principles

This erratum directly audits and amends the interpretive claims made in `docs/PHASE2A_AUDIT.md` and `docs/PHASE2A_DIAGNOSTIC_REPORT.md`. In accordance with NonceGuard research protocol:
1. **The original files remain unmodified** as historical records of prior audit milestones.
2. All prior statements asserting that null outcomes were "mathematically impossible" to recover, that exact SVP solvers "would fail", or that empirical findings represent "proof" or "universal thresholds" are formally retracted and replaced below.
3. Language in all forthcoming deliverables adheres strictly to empirical descriptions under tested parameterizations.

---

## 2. Errata: Sentence-by-Sentence Corrections

### Item 1: Claims Regarding Exact SVP Solvers
* **Source:** `docs/PHASE2A_DIAGNOSTIC_REPORT.md`, Section 1 (Executive Summary, Point 1, Line 16)  
  * **Original Text:**  
    > "In all null-row instances, the target vector norm exceeds the Gaussian Heuristic shortest-vector length ($\text{gap} < 0$). Under unique-SVP theory, the target vector is not the shortest vector, so even an exact SVP solver would fail."
  * **Issue:** Overstatement. The Gaussian Heuristic ($\lambda_{GH}$) is an *expected* first minimum for a typical random lattice (Gao et al., ePrint 2024/296, Definition 1), not a mathematical guarantee for a specific lattice with a planted secret vector. Furthermore, lattice algorithms (such as enumeration or sieving with predicates, e.g., Albrecht & Heninger EUROCRYPT 2021; Gao et al. 2024) are known to recover planted vectors up to $\|v\| \le \sqrt{4/3}\,\lambda_{GH}$ (a gap down to $-0.21$ bits) and even with non-zero probability beyond that (Gao et al., Figure 4). LLL's failure to find $v$ in a basis does not establish what an exact SVP solver or alternative algorithm would find.
  * **Corrected Wording:**  
    > "In all tested null-row instances, the target vector norm exceeds the expected shortest-vector length predicted by the Gaussian Heuristic ($\text{gap} < 0$). In this regime, the target vector is heuristically unlikely to be the shortest non-zero vector, so standard SVP-based recovery is not expected, and no evidence of an implementation defect was found."

* **Source:** `docs/PHASE2A_DIAGNOSTIC_REPORT.md`, Section 2 (Mathematical Framework, Point 1, Line 40)  
  * **Original Text:**  
    > "If $\text{gap} < 0$: $\|v\| > \lambda_{GH}$. The lattice contains exponentially many vectors shorter than $v$. Recovery by standard SVP/CVP is mathematically impossible."
  * **Issue:** Overstatement. Assumes a uniform random lattice distribution and declares impossibility.
  * **Corrected Wording:**  
    > "If $\text{gap} < 0$: $\|v\| > \lambda_{GH}$. Under the Gaussian Heuristic, a typical lattice of this determinant and dimension is expected to contain vectors shorter than $v$. Consequently, standard shortest-vector solvers are not expected to recover the target vector."

* **Source:** `docs/PHASE2A_DIAGNOSTIC_REPORT.md`, Section 4 (Verdict Rationale, Point 1, Line 164)  
  * **Original Text:**  
    > "The target vector is longer than the shortest vector expected in a random lattice of the same determinant. Even a hypothetical exact SVP solver would fail to recover $v$."
  * **Issue:** Conflates heuristic expectation with an absolute proof regarding exact SVP solvers.
  * **Corrected Wording:**  
    > "The target vector is longer than the expected first minimum under the Gaussian Heuristic. SVP-based recovery is heuristically not expected under these parameters, and no evidence of an implementation defect was found."

---

### Item 2: Attribution of Analytical Heuristics
* **Source:** `docs/PHASE2A_DIAGNOSTIC_REPORT.md`, Section 1 (Executive Summary, Line 16) & Section 3 (Overlay Insights, Line 121)  
  * **Original Text:**  
    > "Verification of the Research Lead's Hypothesis: The numerical Gaussian Heuristic overlay (D2) rigorously confirms the research lead's hand calculations."  
    > "Match with Research Lead Calculation: The hand calculation estimates (+2.3, +1.1, -1.0, +0.4, -0.8, -0.5) match the numerical data..."
  * **Issue:** Informal attribution of standard mathematical approximations (volume computation, Gamma-function Gaussian Heuristic, and LLL worst-case geometric progression $1.02^d$) to an individual.
  * **Corrected Wording:**  
    > "Confirmation of Standard Analytical Heuristics: The numerical Gaussian Heuristic overlay (D2) confirms standard analytical estimates derived from the lattice determinant and the Gaussian Heuristic. The closed-form approximations match the empirical instance metrics within $\pm 0.1$ bits."

---

### Item 3: Information-Theoretic Phrasing
* **Source:** `docs/PHASE2A_DIAGNOSTIC_REPORT.md`, Section 3 (Diagnostic D1, Line 66)  
  * **Original Text:**  
    > "The control demonstrates that the pipeline recovers 100% of keys as soon as the information-theoretic threshold $m \cdot l > 256$ is satisfied."
  * **Issue:** Violates project terminology guidelines forbidding "information-theoretic threshold" without empirical qualification.
  * **Corrected Wording:**  
    > "The control demonstrates that the pipeline recovers 100% of keys under the tested configuration as soon as the empirical information bound $m \cdot l > 256$ is satisfied."

---

### Item 4: Generalization of Recovery Boundaries
* **Source:** `docs/PHASE2A_DIAGNOSTIC_REPORT.md`, Section 5 (Status of Claims, Line 176)  
  * **Original Text:**  
    > "The boundary of LLL-based recovery on secp256k1 is governed by the Gaussian Heuristic: instances with negative gap fail unconditionally; instances with gap $\ge +1.1$ bits recover reliably."
  * **Issue:** Unqualified claim presented as a universal law rather than an empirical observation on the tested grid.
  * **Corrected Wording:**  
    > "Under the tested LLL configuration and clean MSB leakage on synthetic secp256k1 instances, the observed empirical recovery boundary aligns with the Gaussian Heuristic: instances with negative gap failed in all tested trials (0/10), while instances with margin $\ge +1.1$ bits achieved consistent recovery (10/10)."

---

## 3. Explicit Epistemic Scope of Diagnostic D4 (Independent Reference)

In `docs/PHASE2A_DIAGNOSTIC_REPORT.md` (Section 3, D4) and `docs/PHASE2A_AUDIT.md` (Section 8), Diagnostic D4 is cited as an "independent reference cross-check" achieving 100% agreement on 20 shared instances.

### What Diagnostic D4 DOES Establish:
1. **Verification of the Basis Reduction and Extraction Layer:** The reference script (`ReferenceHNP`) constructs the lattice using raw `fpylll.IntegerMatrix` and executes reduction via `fpylll.LLL.reduction(delta=0.99)`. It confirms that the SageMath matrix wrapper `M.LLL()` in `BaselineAttack` does not suffer from precision drops, silent numerical bugs, or basis-ordering artifacts.
2. **Deterministic Agreement:** When presented with identical HNP inputs $(\alpha_i, u_i)$, both implementations produce identical candidate outcomes across solvable, borderline, and sub-threshold regimes.

### What Diagnostic D4 DOES NOT Establish:
1. **No Independent Derivation Check:** `ReferenceHNP` reuses the same signing code (`src/ecdsa/signer.py`), the same MSB extraction logic (`src/leakage/generator.py`), the same algebraic HNP derivation ($\alpha_i = s_i^{-1} r_i$, $t_i = k_{MSB} 2^{256-l} - s_i^{-1} z_i$), and the same error recentering offset ($u_i = t_i + B/2$).
2. **Shared Assumptions:** If there were a systematic sign inversion, off-by-one bit shift, or convention mismatch in the shared equation derivation, both pipelines would share it identically.

### Where True Independent Validation Resides:
True independent mathematical validation is established by:
1. **Algebraic Invariant Verification (Stage 1a):** Independent re-verification that $v = C \cdot M$ holds exactly for $C$ computed directly from ground-truth secret nonces and private key without constructor code.
2. **External Published Replication (Stage 1c):** Replicating the published empirical benchmarks of Breitner & Heninger (FC 2019, Section 4.5) on secp256k1 parameters, demonstrating consistent recovery without relying on internal diagnostic artifacts.

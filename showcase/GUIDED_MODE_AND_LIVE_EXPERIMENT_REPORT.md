# NONCEGUARD RESEARCH LAB: GUIDED RESEARCH EXPERIENCE, INTERACTIVE EXPERIMENTS, AND VIVA PREPARATION REPORT

**Date:** 29 October 2026  
**Repository:** `/Users/prikshit/Documents/NonceGuard`  
**Git Branch:** `design-editorial-lab`  
**Baseline Frozen Commit / Tag:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)  
**Status:** Complete, Verified, Zero Baseline Invalidation  

---

## 1. Executive Summary

This report documents the implementation of the Guided Research Experience, Interactive Custom Experiment Engine, Noisy Timing Leakage section relabeling, and Academic Viva Defense Preparation system in the NonceGuard Research Lab application.

All modifications strictly preserve the frozen research baseline (`viva-freeze` = `6f2a4af`): no cryptographic algorithms in `src/` were altered, no historical experiment CSV files were overwritten or appended to, and all reported findings derive from actual mathematical execution and cryptographic public-key verification (`[d_cand]G == Q`).

---

## 2. Guided Mode vs. Technical Mode Architecture

The application now features a persistent, clearly labelled reading mode switch accessible in both desktop and mobile navigation:

$$\text{Mode Switch: } \Big[ \🧭 \text{ Guided Mode } \; \big| \; \🔬 \text{ Technical Mode } \Big]$$

Selection is persisted in browser local storage (`nonceguard-view-mode`). Switching modes alters presentation density and explanation level without changing underlying data or omitting empirical measurements.

### 2.1 Guided Mode (Default)
Guided Mode is structured so that anyone with basic programming knowledge can understand the research without formal training in lattice cryptanalysis. Each major research section opens with a 5-question plain-English narrative card:
1. **What are we investigating?** Core question addressed by the experiment.
2. **What did we implement?** Concrete implementation and execution protocol.
3. **What did the experiment actually show?** Quantitative empirical outcomes with exact denominators.
4. **Why does the result matter?** Cryptographic significance and real-world implications.
5. **What limitations should the reader understand?** Epistemological boundaries and caveats.

Technical details are encapsulated behind accessible, keyboard-interactive progressive disclosure cards (`DisclosureCard`):
- **Understand the mathematics:** Algebraic definitions and lattice embeddings explained step by step.
- **View experimental details:** Trial counts, parameter grids, and statistical confidence intervals.
- **Inspect the implementation:** Underlying software modules, scripts, and integrity hashes.
- **View scientific limitations:** Finite sample sizes, curve scope, and heuristic non-guarantees.

### 2.2 Technical Mode
Technical Mode exposes the complete mathematical formulation for researchers and cryptanalysts:
- Full algebraic congruences and modular inverse transformations.
- Complete Kannan embedding matrix architectures and scaling weights ($W_i = 2^l$).
- Exact determinant formulas ($\det(\mathcal{L}) = 2^{m \cdot l} \cdot n^{m+1}$) and Gaussian Heuristic evaluations using `scipy.special.gammaln`.
- Wilson score 95% confidence intervals with continuity correction.
- Root Hermite Factors ($\delta_0$) and projected sublattice block sizes ($\beta \in \{10, 20\}$).
- Complete diagnostic ledger with execution runtimes, target norms, heuristic gaps, and LLL margins.

---

## 3. Interactive Live Demonstration & Custom Experiment Engine

The live demonstration was audited and enhanced to provide both reproducible deterministic reference presets and a genuine custom experiment facility.

### 3.1 Execution Pipeline Architecture
- **Adapter Module:** `experiments/demo/run_custom_demo.py` (isolated from frozen baseline).
- **Backend Dispatcher:** `showcase/serve.py` bound strictly to loopback `127.0.0.1:8000`.
- **Subprocess Safety:** Non-shell execution using argument arrays (`["sage", "-python", "run_custom_demo.py", ...]`), parameter validation, and hard 35-second timeouts.
- **Secret Quarantine:** Private keys ($d$) and ephemeral nonces ($k_i$) are never returned in JSON responses, logged, or rendered in HTML. Only public verification status (`[d_cand]G == Q`) is reported.

### 3.2 Supported Parameters and Limits
| Parameter | Symbol | Supported Range | Default | Implementation Function |
| :--- | :---: | :---: | :---: | :--- |
| **Leaked Nonce Bits** | $l$ | $[3, 128]$ bits | $8$ | Determines unknown interval $2^{256-l}$ and scaling weights $W_i = 2^l$. |
| **Signature Count** | $m$ | $[2, 100]$ | $40$ | Sets lattice dimension $D = m + 2$ in Kannan $(m+2) \times (m+2)$ embedding. |
| **Random Seed** | $\text{seed}$ | $[0, 2^{32}-1]$ | $7300$ | Initializes deterministic PRNG for key, message, and nonce generation. |
| **Reduction Algorithm** | $\text{algo}$ | LLL only | LLL | FPLLL / SageMath polynomial-time reduction ($O(D^4 \log B)$). |

*Note on Algorithm Availability:* Only LLL is exposed in the live demonstration runner because its polynomial runtime (typically $0.3\text{--}1.5$ seconds) completes safely within interactive HTTP timeouts. BKZ block reduction requires exponentially higher runtime and was precomputed for the 68-instance Phase 2B pilot.

### 3.3 Reference Presets vs. Custom Runs
1. **Replay Successful Case (Preset 1):**
   - Parameters: $l=8$ bits, $m=40$ signatures, $\text{seed}=7300$.
   - Theoretical Info Load: $\rho_{\text{info}} = 1.25$ (overdetermined).
   - Expected Result: Verified Key Recovery ($\Delta_{\text{GH}} = +1.0712$ bits).
2. **Replay Failed-Recovery Case (Preset 2):**
   - Parameters: $l=5$ bits, $m=50$ signatures, $\text{seed}=5400$.
   - Theoretical Info Load: $\rho_{\text{info}} = 0.9766$ (sub-threshold).
   - Expected Result: Recovery Failure ($\Delta_{\text{GH}} = -0.5323$ bits).
3. **Interactive Custom Experiment:**
   - Sliders for $l \in [3, 64]$ and $m \in [10, 80]$.
   - Seed input with dynamic "Generate New Seed" button.
   - Computes dynamic $\rho_{\text{info}}$ indicator in real time.
   - Generates brand new synthetic ECDSA instance on `secp256k1`, performs LLL reduction, extracts candidate vectors, and authenticates via $[d_{\text{cand}}]G == Q$.

### 3.4 Actual Live Test Executions
All tests were executed against the active loopback server via HTTP POST:

```bash
# Test 1: Replay Preset 1 (Successful Case)
POST /api/demo/run?case_id=case_1
Result: success=true, verification_passed=true, runtime=0.385s, gap=+1.0712 bits

# Test 2: Replay Preset 2 (Failed-Recovery Case)
POST /api/demo/run?case_id=case_2
Result: success=false, verification_passed=false, runtime=0.431s, gap=-0.5323 bits

# Test 3: Custom Instance (l=6, m=48, seed=99999)
POST /api/demo/run?case_id=custom&l=6&m=48&seed=99999
Result: success=false, verification_passed=false, runtime=0.573s, gap=+0.3655 bits, margin=-1.0629 bits

# Test 4: Custom Instance (l=7, m=40, seed=123456)
POST /api/demo/run?case_id=custom&l=7&m=40&seed=123456
Result: success=true, verification_passed=true, runtime=0.394s, gap=+0.1148 bits, margin=-1.0851 bits

# Test 5: Input Validation (Invalid l=1)
POST /api/demo/run?case_id=custom&l=1&m=40&seed=7300
Result: HTTP 400 Bad Request: "Leaked bits l=1 out of valid range [3, 128]."
```

---

## 4. Noisy Timing Leakage — Section Relabeling and Disclosure

Per instructions, the noisy leakage section was updated to eliminate confusing internal project terminology:
- **Previous Title:** *"Noisy Nonce Leakage Extension (Phase 3)"*
- **Updated Section Title:** **"Noisy Timing Leakage — Experimental Extension"**
- **Status Badge:** **"Experimental · Partially Validated"**
- **Source Label:** **"Precomputed Experiment (40 Trials)"**

### 4.1 Plain-English Walkthrough in Guided Mode
1. **Timing Leakage:** Non-constant-time scalar multiplications finish faster for nonces with leading zeros.
2. **Timing Noise:** Measurement jitter ($\sigma$) blurs bit boundaries and introduces false positives.
3. **Estimator Role:** A Bayesian log-likelihood estimator calculates posterior bit-length distributions and assigns conservative bounds ($B_i$).
4. **Tested Conditions:** 4 profiles ($\rho_{\text{noise}} \in \{0.0, 0.25, 0.50, 1.00\}$) across 40 trials.
5. **Recovery Outcomes:** 36 verified recoveries ($10/10$ Zero, $10/10$ Low, $9/10$ Medium, $7/10$ Challenging).
6. **Key Limitations:** No physical oscilloscope/EM acquisitions; preselected candidate pool ($50\text{--}54$ short nonces) with documented Bayesian prior mismatch.

---

## 5. Academic Viva Defense Preparation Support

To assist in oral defense preparation, each of the 8 major research sections now includes an expandable, accessible **Viva Prep Panel** (`VivaPrepPanel.tsx`) containing 3 to 5 realistic examiner questions and grounded defense answers:

1. **Section 1 (Overview):**
   - What problem does NonceGuard investigate?
   - Why are ECDSA nonces critically important?
   - What is the primary contribution of this project?
2. **Section 2 (Baseline Recovery — Phase 2A):**
   - What is partial MSB leakage?
   - What is the Hidden Number Problem (HNP)?
   - Why do signature counts matter?
   - Why does every recovered candidate need cryptographic verification?
3. **Section 3 (LLL versus BKZ — Phase 2B):**
   - What is the difference between LLL and BKZ?
   - Why might stronger reduction help near the boundary?
   - What did our 68 paired instances show?
   - Why can we not generalize the pilot results universally?
4. **Section 4 (External Benchmark — §4.5):**
   - Which published research motivated the benchmark comparison?
   - How does our lattice formulation differ from Breitner-Heninger?
   - Why is this a comparison rather than an exact reproduction?
5. **Section 5 (Live Demonstration):**
   - What is the purpose of each preset demonstration?
   - How does the selected random seed affect reproducibility?
   - What happens when recovery fails?
   - How do we verify a candidate?
6. **Section 6 (Attack Pipeline):**
   - How does ECDSA produce its signature?
   - How does partial nonce information become an HNP constraint?
   - What is a lattice?
   - What does lattice reduction do?
   - How does public-key verification confirm a recovered candidate?
7. **Section 7 (Noisy Timing Leakage):**
   - What makes the leakage noisy?
   - How does the timing model work?
   - What is the estimator's role?
   - How does our extension differ from Minerva?
   - What remains unvalidated in the noisy extension?
8. **Section 8 (Methods and Boundaries):**
   - What do the Gaussian Heuristic gap and LLL margin measure?
   - What does the experimental evidence actually establish?
   - What are the main limitations?

---

## 6. Mathematical Accessibility & Standardized Notation

Mathematical explanations across the application have been systematically standardized:
1. **Mathematical Expression:** Displayed cleanly using KaTeX (`block={true}`).
2. **One-Sentence Plain English:** Immediate conceptual translation without jargon.
3. **Symbol Glossary:** Interactive chips breaking down every mathematical symbol.
4. **Role in Experiment:** Direct explanation of why this equation is evaluated.
5. **Progressive Derivation:** Expandable accordion revealing the full algebraic proof.

### Standardized Notation:
- **$\rho_{\text{info}} = \frac{m \cdot l}{256}$:** Cumulative information load ratio under clean MSB leakage.
- **$\rho_{\text{noise}} = \frac{\sigma}{t_{\text{iter}}}$:** Noise-to-signal ratio under synthetic Gaussian timing jitter.
- **Heuristic Non-Guarantee:** Explicit reminders that $\Delta_{\text{GH}} > 0$ and $\text{Margin}_{\text{LLL}} > 0$ are heuristic expectations, not mathematical recovery guarantees.

---

## 7. Verification & Validation Summary

| Test Category | Command / Inspection | Result | Status |
| :--- | :--- | :--- | :---: |
| **Production Build** | `npm run build` in `showcase/` | `tsc && vite build` succeeded in 1.74s, 0 errors | **PASS** |
| **Regression Suite** | `sage -python -m pytest tests/` | 22 passed in 32.75s | **PASS** |
| **Preset 1 (Success)** | `POST /api/demo/run?case_id=case_1` | `success: true, verification_passed: true` | **PASS** |
| **Preset 2 (Failure)** | `POST /api/demo/run?case_id=case_2` | `success: false, verification_passed: false` | **PASS** |
| **Custom Run 1** | `POST /api/demo/run?case_id=custom&l=6&m=48&seed=99999` | Correctly generated instance; sub-threshold non-recovery | **PASS** |
| **Custom Run 2** | `POST /api/demo/run?case_id=custom&l=7&m=40&seed=123456` | Correctly generated instance; verified recovery | **PASS** |
| **Input Validation** | `POST /api/demo/run?case_id=custom&l=1...` | HTTP 400 with structured validation error | **PASS** |
| **Timeout Protection** | Subprocess timeout limit | Hard 35s timeout enforced via `subprocess.run` | **PASS** |
| **Secret Quarantine** | JSON response & log inspection | Zero private keys ($d$) or secret nonces ($k$) returned | **PASS** |
| **Data Integrity** | `git status experiments/results/` | All baseline CSVs completely clean and unmodified | **PASS** |
| **Responsive Viewports**| Playwright inspection at 1440×900 and 1280×800 | Zero layout overflow or clipped content | **PASS** |
| **Console Errors** | `browser_console_messages` via MCP | Total messages: 0 (0 errors, 0 warnings) | **PASS** |

---

## 8. Preserved Runbook Instructions

To launch the local research server and interact with the updated application:

```bash
# 1. Activate SageMath environment (if applicable) and launch local server:
python3 showcase/serve.py --no-browser --port 8000

# 2. Access dashboard in browser:
http://127.0.0.1:8000/

# 3. Direct CLI execution of verified custom experiment:
sage -python experiments/demo/run_custom_demo.py --l 8 --m 40 --seed 7300 --algo LLL
```

---

## 9. Technical Verification of Lattice Matrix Dimension ($D = m + 2$)

### Matrix Formulation Audit
A rigorous audit of the code (`src/lattice/constructor.py`, `src/attacks/baseline.py`, `experiments/demo/run_demo.py`, and `experiments/demo/run_custom_demo.py`) confirms that NonceGuard uses an **integer Shortest Vector Problem (SVP) Kannan embedding** with exact dimension:
$$D = m + 2$$

For $m$ signatures and $l$ leaked bits, the basis matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$ is structured as follows:
$$\begin{pmatrix}
2^l n & 0 & \cdots & 0 & 0 & 0 \\
0 & 2^l n & \cdots & 0 & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
0 & 0 & \cdots & 2^l n & 0 & 0 \\
2^l \alpha_0 & 2^l \alpha_1 & \cdots & 2^l \alpha_{m-1} & 1 & 0 \\
2^l u_0 & 2^l u_1 & \cdots & 2^l u_{m-1} & 0 & n
\end{pmatrix}$$

1. **Rows $0$ to $m-1$ ($m$ rows):** Diagonal modular multipliers $2^l n$ handling integer multiples $c_i n$.
2. **Row $m$ (1 row):** Contains scaled HNP multipliers $2^l \alpha_i$ and plants $1$ at index $m$ to carry the secret key $d$.
3. **Row $m+1$ (1 row):** Contains scaled target constants $2^l u_i$ and plants $n$ at index $m+1$ to balance the modular reduction.

### Target Vector and Identity
The target vector $v$ embedded in the lattice is formed by the integer linear combination:
$$C = (c_0, c_1, \dots, c_{m-1}, d, -1) \in \mathbb{Z}^{m+2}$$
Evaluating $v = C \cdot M$:
$$v = \left(2^l e_0,\, 2^l e_1,\, \dots,\, 2^l e_{m-1},\, d,\, -n\right)$$
Because $v$ contains $m$ error terms ($2^l e_i$), $1$ key term ($d$), and $1$ modulus term ($-n$), the coordinate length is strictly $m + 2$.

### Distinction from the $(m+1)$ CVP Formulation
In prior literature (notably Breitner & Heninger, Financial Cryptography 2019, Section 4.5), the authors formulate the problem as a **Closest Vector Problem (CVP)** reduced with Babai's Nearest Plane. By taking signature pairs $(i, j)$ or designating the first signature as a pivot, they algebraically eliminate the secret key variable $d$, yielding an $(m+1) \times (m+1)$ basis. 

NonceGuard instead employs Kannan's SVP embedding, retaining $d$ as an explicit basis coordinate. Both the original frozen baseline and the custom live runner execute this exact $(m+2) \times (m+2)$ formulation. Any past reference to $D = m + 1$ was a documentation notation typo referencing the CVP literature rather than the running code.

---

## 10. Academic UI Refinement: Key Concepts & Questions Panels

To ensure the user interface reflects a professional research platform rather than an examination cram tool, all user-facing exam terminology was replaced:

| Former Label | Refactored Academic Label | Scope |
| :--- | :--- | :--- |
| `Viva Defense Prep` | `Key Concepts & Questions` | Section Panel Header Title |
| `Defense Talking Points` | `Research Discussion Points` | Subtitle / Explanatory Copy |
| `Key Viva Takeaway:` | `Key Insight:` | Question Callout Badge |
| `Defense: 29 Oct 2026` | `Release: 29 Oct 2026` | Navigation Rail Footer |
| `peer review and defense` | `peer review and research dissemination` | Limitations Body Prose |

### Section Contextual Subtitles
Each of the 8 research views displays a consistent primary title (`Key Concepts & Questions`) paired with a tailored contextual subtitle:
- **Overview:** *"Research motivation and core contributions"*
- **Baseline Recovery:** *"Understand the leakage model and recovery results"*
- **LLL vs BKZ:** *"Compare reduction methods and experimental findings"*
- **External Benchmark:** *"Explore prior research and formulation differences"*
- **Live Demonstration:** *"Understand the execution and verification results"*
- **Attack Pipeline:** *"Review the mathematical transformations"*
- **Noisy Timing Leakage:** *"Explore timing noise and estimator assumptions"*
- **Methods & Boundaries:** *"Review equations, methodology, and limitations"*


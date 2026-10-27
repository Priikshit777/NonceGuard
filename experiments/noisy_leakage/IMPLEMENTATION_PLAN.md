# NonceGuard Phase 3: Noisy Nonce Leakage Implementation Plan
**Research Module:** Minerva-Inspired Noisy ECDSA Nonce Timing Leakage & Variable-Bound HNP  
**Date:** Wednesday, 28 October 2026  
**Reference Paper:**  
Ján Jančár, Vladimír Sedláček, Petr Švenda, and Marek Sýs.  
*Minerva: The Curse of ECDSA Nonces — Systematic Analysis of Lattice Attacks on Noisy Leakage of Bit-Length of ECDSA Nonces.*  
Transactions on Cryptographic Hardware and Embedded Systems (TCHES), 2020(4), pp. 281–308.  
Official Paper & Research Artifacts: [https://minerva.crocs.fi.muni.cz/](https://minerva.crocs.fi.muni.cz/) | [https://github.com/crocs-muni/minerva](https://github.com/crocs-muni/minerva)  

---

## 1. Safety and Feasibility Audit

### 1.1 Git State & Branch Management
- **Current Branch:** `noisy-leakage-research` (cleanly branched from HEAD of `showcase` at commit `2de2974`).
- **Frozen Baseline Integrity:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`) remains preserved.
- **Strict Rule:** Baseline files in `src/` (`src/lattice/constructor.py`, `src/attacks/baseline.py`, `src/hnp/equations.py`, etc.) and frozen datasets in `experiments/results/` will **NOT** be modified. All noisy leakage code and results reside strictly in `experiments/noisy_leakage/` and `tests/test_noisy_leakage.py`.

### 1.2 Evaluation of Existing Components vs New Requirements

| Existing Component | Location | Evaluation for Phase 3 | Reuse Strategy |
|---|---|---|---|
| **Curve Parameters & Operations** | `src/ecdsa/signer.py` | secp256k1 curve parameters ($P, N, G_x, G_y$), point addition, scalar multiplication, modular inverse. | **Directly Reused**. Provides foundational arithmetic and public-key verification $[d_{\text{cand}}] \cdot G == Q$. |
| **Fixed-MSB Leakage** | `src/leakage/generator.py` | Extracts exact top $l$ bits ($k \gg (256-l)$). | **Not Reused**. Minerva leaks timing related to scalar bit-length $B$, corrupted by Gaussian noise. |
| **Fixed-Bound HNP Equations** | `src/hnp/equations.py` | Assumes identical shift $2^{256-l}$ across all signatures. | **Partially Reused as Reference**. A new equation generator `VariableHNPEquations` is required to handle per-signature bounds $B_i$. |
| **Fixed-Scale Kannan Matrix** | `src/lattice/constructor.py` | Assumes a single scalar scaling factor $2^l$ applied uniformly. | **Separate Implementation Required**. Variable bounds require individual diagonal column weights $W_i \approx \lfloor 2^{256} / B_i \rfloor$. |
| **Fixed-Bound Attack Solver** | `src/attacks/baseline.py` | Assumes uniform $l$ and fixed Kannan matrix. | **Separate Implementation Required**. Created in `experiments/noisy_leakage/variable_lattice.py`. |
| **Test Suite** | `tests/` | 12 existing tests for ECDSA, fixed HNP, Phase 1.5, and Phase 2B. | **Preserved Unchanged**. New tests added in `tests/test_noisy_leakage.py`. |
| **Showcase Dashboard** | `showcase/src/` | 7-tab React + Vite application. | **Extended with Tab 8**. Add "Noisy Leakage — Experimental" section without altering existing tabs. |

---

## 2. Research Methodology: The Minerva Leakage & Attack Model

### 2.1 The Scalar Multiplication Timing Model
In vulnerable implementations (e.g. standard binary or Montgomery ladder scalar multiplication without constant-length dummy iterations), the execution duration depends on the actual bit-length $B$ of the ephemeral nonce $k$:
$$B = \lfloor \log_2(k) \rfloor + 1 = 256 - \text{leading\_zeros}(k)$$
The observed execution time $T$ follows the linear model with additive Gaussian noise:
$$T = \text{base} + \text{iter\_time} \cdot B + \epsilon, \quad \epsilon \sim \mathcal{N}(0, \sigma^2)$$
- $\text{base}$: Constant overhead of pre-computation, hashing, and final signature encoding.
- $\text{iter\_time}$: Average execution time spent per bit of the scalar multiplier.
- $\sigma$: Standard deviation of system/side-channel noise.
- Dimensionless noise ratio: $\rho_{\text{noise}} = \frac{\sigma}{\text{iter\_time}}$.
  - $\rho_{\text{noise}} = 0$: Perfect noise-free timing (exact bit-length observable).
  - $\rho_{\text{noise}} = 0.5$: Moderate noise (slight overlap between adjacent bit-length distributions).
  - $\rho_{\text{noise}} \ge 1.0$: Challenging noise (significant overlap, requiring statistical filtering).

### 2.2 Attack-Facing Data vs Ground-Truth Separation
To ensure research integrity:
- **Observer / Attack-Facing Input:** Only $(r_i, s_i, z_i, Q, T_i)$ and public model metadata ($\text{base}, \text{iter\_time}, \sigma$).
- **Hidden Ground-Truth (Evaluation Only):** True nonce $k_i$, true bit-length $B_i$, true leading zeros $l_i$, exact noise $\epsilon_i$, private key $d$.
- Ground truth is used **exclusively** for post-experiment accuracy evaluation and diagnostic verification; it is strictly quarantined from the solver.

### 2.3 Minerva-Inspired Estimator: Sorting, Filtering & Geometric Bounding
1. **Sample Collection:** Generate $M$ signatures ($M \gg m$, e.g., $M = 2000$ to $10000$).
2. **Filtering by Smallest Timing:** Sort all signatures by observed execution time $T_i$ in ascending order. The signatures with the smallest $T_i$ have the highest posterior probability of being unusually short nonces ($B_i \ll 256$, i.e. large leading zero count $l_i \ge 4$).
3. **Subset Selection:** Select the top $m$ fastest signatures.
4. **Geometric Bound Assignment:**
   In Minerva, rather than assuming all $m$ nonces have the identical bound, the sorted observations receive variable bounds $B_i$:
   - For rank $i \in \{0, \dots, m-1\}$, the estimated leading zero count $l_i$ decreases (or bound $B_i$ increases) geometrically according to order statistics:
     $$B_i = 2^{256 - l_i}$$
   - Centering: each bounded variable $k_i \in [0, B_i)$ is recentered around midpoint $c_i = \lfloor B_i / 2 \rfloor$, so $e_i = k_i - c_i \in [-c_i, c_i]$.

---

## 3. Mathematical Formulation: Variable-Bound Kannan Lattice

### 3.1 Modular HNP Congruences
From ECDSA signature verification:
$$s_i \cdot k_i \equiv z_i + r_i \cdot d \pmod n \implies k_i \equiv s_i^{-1} z_i + s_i^{-1} r_i \cdot d \pmod n$$
Let $\alpha_i = (s_i^{-1} r_i) \bmod n$ and $\beta_i = (s_i^{-1} z_i) \bmod n$.
With $k_i = e_i + c_i$:
$$e_i \equiv \alpha_i \cdot d + (\beta_i - c_i) \pmod n$$
Setting $u_i = (c_i - \beta_i) \bmod n$, we obtain:
$$\alpha_i \cdot d - u_i \equiv e_i \pmod n$$
where $|e_i| \le c_i = B_i / 2 = 2^{256 - l_i - 1}$.

### 3.2 Diagonal Scaling Matrix with Variable Column Weights
To equalize the coordinate magnitudes in the Kannan target vector:
- Column weight for signature $i$: $W_i = 2^{l_i} = \lfloor 2^{256} / B_i \rfloor$.
- Scaled error: $W_i \cdot |e_i| \le 2^{l_i} \cdot 2^{256 - l_i - 1} = 2^{255} \approx \sqrt{n}/2$.
- The $(m+2) \times (m+2)$ matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$ is defined by:
  $$M = \begin{pmatrix}
  W_0 \cdot n & 0 & \dots & 0 & 0 & 0 \\
  0 & W_1 \cdot n & \dots & 0 & 0 & 0 \\
  \vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
  0 & 0 & \dots & W_{m-1} \cdot n & 0 & 0 \\
  W_0 \cdot \alpha_0 & W_1 \cdot \alpha_1 & \dots & W_{m-1} \cdot \alpha_{m-1} & 1 & 0 \\
  W_0 \cdot u_0 & W_1 \cdot u_1 & \dots & W_{m-1} \cdot u_{m-1} & 0 & n
  \end{pmatrix}$$
- Target vector:
  $$C = (c_0, c_1, \dots, c_{m-1}, d, -1) \in \mathbb{Z}^{m+2}$$
  $$v = C \cdot M = (W_0 \cdot e_0, W_1 \cdot e_1, \dots, W_{m-1} \cdot e_{m-1}, d, -n)$$
- Target norm:
  $$\|v\|_2 = \sqrt{\sum_{i=0}^{m-1} (W_i \cdot e_i)^2 + d^2 + n^2} \approx \sqrt{m+2} \cdot 2^{255}$$
- Determinant of lattice:
  $$\det(L) = \left(\prod_{i=0}^{m-1} W_i \cdot n\right) \cdot 1 \cdot n = n^{m+1} \cdot \prod_{i=0}^{m-1} W_i$$
- Gaussian Heuristic:
  $$\text{GH}(L) = \sqrt{\frac{m+2}{2\pi e}} \cdot (\det L)^{1/(m+2)}$$

### 3.3 Candidate Extraction & Verification
- Basis reduction (LLL or BKZ) yields a reduced basis $M_{\text{red}}$.
- For each row $w \in M_{\text{red}}$, if $w[m+1] = \pm n$, candidate key is $d_{\text{cand}} = \pm w[m] \bmod n$.
- Ground-truth validation: candidate is accepted **if and only if $[d_{\text{cand}}] \cdot G == Q$**.

---

## 4. Phase-by-Phase Execution Plan

1. **Phase 1: Timing Model (`experiments/noisy_leakage/model.py`)**
   - Implement `SyntheticTimingSigner` generating $(r_i, s_i, z_i, T_i)$ and hidden ground truth.
   - Support zero-noise baseline and configurable Gaussian noise $\sigma$.
   - Ensure clean isolation between attack-facing struct and ground-truth struct.

2. **Phase 2: Leakage Estimator (`experiments/noisy_leakage/estimator.py`)**
   - Implement sorting by observed time, top-$m$ filtering, and geometric bound assignment.
   - Diagnostic validation: compute true bit-length vs estimated bound overlap.

3. **Phase 3: Variable-Bound Lattice (`experiments/noisy_leakage/variable_lattice.py`)**
   - Implement `VariableLatticeConstructor` constructing the weighted $(m+2) \times (m+2)$ matrix.
   - Implement algebraic check $v = C \cdot M$.
   - Implement solver, candidate extraction, and $[d]G == Q$ verification.

4. **Phase 4: Controlled Experiments (`experiments/noisy_leakage/run_experiment.py`)**
   - Experiment 1: Zero-noise baseline ($\sigma / \text{iter\_time} = 0.0$).
   - Experiment 2: Low noise ($\sigma / \text{iter\_time} = 0.25$).
   - Experiment 3: Medium noise ($\sigma / \text{iter\_time} = 0.5$).
   - Experiment 4: High noise ($\sigma / \text{iter\_time} = 1.0$).
   - Save clean results in `experiments/noisy_leakage/results/noisy_leakage_pilot.csv`.

5. **Phase 5: Automated Regression Testing (`tests/test_noisy_leakage.py`)**
   - Implement all 10 required test categories.
   - Verify that all 12 original tests continue to pass.

6. **Phase 6: Dashboard Integration (`showcase/src/components/NoisyLeakageView.tsx`)**
   - Add Tab 8: "8. Noisy Leakage" with model explainer, interactive timing distribution visualizer, variable bound diagram, and verified experimental tables.
   - Update `showcase/src/App.tsx`, rebuild bundle, and verify via Playwright.

7. **Phase 7: Scientific Documentation**
   - Author `experiments/noisy_leakage/README.md`.
   - Author `experiments/noisy_leakage/METHODOLOGY.md`.
   - Author `experiments/noisy_leakage/IMPLEMENTATION_REPORT.md`.

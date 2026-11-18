# NonceGuard — Boundary-Resolution Study (Research Sprint A1)
## Fine-Grained Empirical Investigation of Signature Count Scaling at Fixed 8-Bit Nonce Leakage

> [!NOTE]
> **Exploratory Empirical Extension Disclosure**: This document reports a supplementary empirical investigation of the existing NonceGuard implementation. It does **not** claim the invention of a novel cryptographic attack, nor does it assert a universally applicable recovery threshold beyond the secp256k1 parameterization, lattice construction, and reduction algorithms evaluated herein. The historical 250-trial Phase 2A baseline dataset (`experiments/results/phase2a_full.csv`) remains preserved and unaltered.

---

### 1. Research Question

How does the observed empirical rate of ECDSA secp256k1 private-key recovery change as the signature count varies across the boundary region $m \in \{30, 32, 34, 36, 38, 40\}$, under a fixed leakage assumption of $l = 8$ leading nonce bits, when holding the Kannan embedding formulation and LLL reduction methodology strictly constant?

---

### 2. Motivation from the Historical Phase 2A Baseline

In the frozen Phase 2A parameter exploration (250 trials across 5 leakage levels $l \in \{3, 4, 5, 6, 8\}$ and 5 signature counts $m \in \{10, 20, 30, 40, 50\}$):
* At $l = 8, m = 10$: $0 / 10$ recoveries ($0\%$).
* At $l = 8, m = 20$: $0 / 10$ recoveries ($0\%$).
* At $l = 8, m = 30$: $0 / 10$ recoveries ($0\%$) [seeds 7200..7209].
* At $l = 8, m = 40$: $10 / 10$ recoveries ($100\%$) [seeds 7300..7309].
* At $l = 8, m = 50$: $10 / 10$ recoveries ($100\%$) [seeds 7400..7409].

Between $m = 30$ and $m = 40$, the historical baseline stepped in coarse increments of $\Delta m = 10$, leaving the exact morphology of the transition unobserved. This supplementary study resolves the critical interval with step size $\Delta m = 2$ ($m \in \{30, 32, 34, 36, 38, 40\}$) to empirically observe the onset of private-key recovery.

---

### 3. Experimental Design

* **Leakage**: Fixed $l = 8$ most significant bits (MSBs) known for each ephemeral nonce $k_i$.
* **Curve**: secp256k1 ($n \approx 2^{256}$, 256-bit order).
* **Configurations**: $m \in \{30, 32, 34, 36, 38, 40\}$ (6 levels).
* **Lattice Dimensions**: $D = m + 2 \in \{32, 34, 36, 38, 40, 42\}$.
* **Sample Size**: 20 recorded trials per signature count condition ($N = 120$ total executions).
* **Repeated-Measures / Nested Prefix Structure**: 
  To eliminate cross-instance variance in private-key entropy and signature randomness, 20 independent master instances were generated, each producing up to $m = 40$ signatures. Each instance was then evaluated across all 6 conditions using the corresponding signature prefix ($[:30], [:32], [:34], [:36], [:38], [:40]$). This produces a paired, repeated-measures evaluation across configurations.
* **Lattice Reduction**: Standard LLL reduction ($\delta = 0.99$, FPLLL via SageMath).
* **Verification Criterion**: Candidate scalar $d_{\text{cand}}$ extracted from the reduced basis is accepted as a successful recovery **if and only if** $[d_{\text{cand}}]G = Q$. No trial is counted as successful based on norm heuristics or intermediate lattice vectors alone.

---

### 4. Seed and Independence Policy

* **Master Seeds**: 20 distinct seeds: $80000, 80001, \dots, 80019$.
* **Collision Check**: Verified against all historical CSV files in `experiments/results/` and `experiments/noisy_leakage/results/`. Zero collisions exist with any historical seed (historical Phase 2A seeds used $3000..7409$).
* **Independence Across Master Seeds**: Each master seed initializes an independent pseudorandom sequence for the private key $d \in [1, n-1]$, messages $z_i \in [1, n-1]$, and nonces $k_i \in [1, n-1]$.
* **Pairing Within Instances**: Evaluations sharing the same master seed share the exact same underlying private key and prefix signatures.

---

### 5. Execution Environment

* **Hardware**: Apple Silicon (darwin arm64).
* **Software**: SageMath 10.9 (Python 3.14.3, FPLLL backend).
* **Execution Script**: [experiments/run_boundary_resolution.py](file:///Users/prikshit/Documents/NonceGuard/experiments/run_boundary_resolution.py).
* **Raw Dataset**: [experiments/results/phase2a_boundary_l8_supplement.csv](file:///Users/prikshit/Documents/NonceGuard/experiments/results/phase2a_boundary_l8_supplement.csv).
* **Subprocess Timeout**: 120 seconds per trial (no trial exceeded 1.0 second).

---

### 6. Raw Counts and Recovery Rates

All 120 planned trial executions completed successfully with status `OK`. Zero timeouts, exceptions, or missing rows occurred.

| Signature Count ($m$) | Lattice Dimension ($D$) | Completed Trials | Verified Recoveries | Recovery Rate | 95% Wilson CI | Median Runtime (s) | Mean Target Norm $\log_2 \|v\|$ | Mean Gaussian Heuristic $\log_2 \text{GH}$ | Mean Gap ($\log_2 \text{GH} - \log_2 \|v\|$) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **30** | 32 | 20 | 0 | **0.0%** | [0.0%, 16.1%] | 0.081s | 257.08 bits | 256.17 bits | **-0.904 bits** |
| **32** | 34 | 20 | 0 | **0.0%** | [0.0%, 16.1%] | 0.103s | 257.10 bits | 256.69 bits | **-0.405 bits** |
| **34** | 36 | 20 | 0 | **0.0%** | [0.0%, 16.1%] | 0.124s | 257.13 bits | 257.17 bits | **+0.043 bits** |
| **36** | 38 | 20 | 12 | **60.0%** | [38.7%, 78.1%] | 0.146s | 257.15 bits | 257.60 bits | **+0.447 bits** |
| **38** | 40 | 20 | 20 | **100.0%** | [83.9%, 100.0%] | 0.179s | 257.17 bits | 257.97 bits | **+0.806 bits** |
| **40** | 42 | 20 | 20 | **100.0%** | [83.9%, 100.0%] | 0.209s | 257.19 bits | 258.32 bits | **+1.134 bits** |

---

### 7. Repeated-Measures Instance Tracking

Because the 20 instances evaluate nested prefixes of the same signature sequence, we examine the recovery progression per master instance:

| Master Seed | $m=30$ | $m=32$ | $m=34$ | $m=36$ | $m=38$ | $m=40$ | First Recovery at $m$ |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 80000 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80001 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80002 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80003 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80004 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80005 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80006 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80007 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80008 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80009 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80010 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80011 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80012 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80013 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80014 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80015 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80016 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80017 | FAIL | FAIL | FAIL | FAIL | **PASS** | **PASS** | $m = 38$ |
| 80018 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |
| 80019 | FAIL | FAIL | FAIL | **PASS** | **PASS** | **PASS** | $m = 36$ |

> [!IMPORTANT]
> **Key Monotonicity Observation**: In this 20-instance nested sample, recovery behavior is strictly monotonic:
> 1. Zero instances succeed before $m = 36$.
> 2. At $m = 36$, exactly 12 of 20 instances ($60\%$) achieve recovery.
> 3. Every instance that recovers at $m = 36$ continues to recover at $m = 38$ and $m = 40$.
> 4. The remaining 8 instances that failed at $m = 36$ all recover at $m = 38$ ($100\%$ recovery rate at $m \ge 38$).

---

### 8. Visualizations

The three generated publication figures are archived in [reports/figures/](file:///Users/prikshit/Documents/NonceGuard/reports/figures/):

1. **Recovery Rate vs. Signature Count**:
   `reports/figures/boundary_resolution_recovery_rate.png`
   Displays the sharp sigmoidal step from $0\%$ ($m \le 34$) to $60\%$ ($m = 36$) and $100\%$ ($m \ge 38$), annotated with exact denominators and Wilson 95% confidence intervals.

2. **Gaussian Heuristic Gap Dynamics**:
   `reports/figures/boundary_resolution_gap.png`
   Shows the mean gap $\Delta = \log_2 \text{GH} - \log_2 \|v\|$ crossing the zero threshold between $m = 32$ ($\Delta = -0.405\text{b}$) and $m = 34$ ($\Delta = +0.043\text{b}$), reaching $+0.447\text{b}$ at $m = 36$ and $+0.806\text{b}$ at $m = 38$.

3. **Runtime Scaling**:
   `reports/figures/boundary_resolution_runtime.png`
   Demonstrates modest, sub-second LLL execution times scaling smoothly from $0.081\text{s}$ at $m = 30$ ($D = 32$) to $0.209\text{s}$ at $m = 40$ ($D = 42$).

---

### 9. Scientific Interpretation

1. **Information-Theoretic vs. Algorithmic Threshold**:
   The theoretical Gaussian Heuristic bound predicts that the target vector becomes shorter than the expected shortest vector in a random lattice ($\log_2 \text{GH} > \log_2 \|v\|$, or $\text{Gap} > 0$) around $m = 34$ (where mean gap $= +0.043\text{b}$). However, empirical recovery at $m = 34$ is $0 / 20$. 
   This lag illustrates that entering the Gaussian Heuristic sphere is a **necessary but insufficient** condition for polynomial-time LLL recovery: LLL has an approximation factor $\gamma \approx (2/\sqrt{3})^D$, requiring a positive margin ($\text{Gap} \ge +0.3\text{ to }+0.5\text{ bits}$) before the target vector reliably emerges as the shortest basis vector.

2. **Sharpness of the Transition**:
   The phase transition under LLL is remarkably steep: across just 4 additional signatures (from $m = 34$ to $m = 38$), the recovery rate jumps from $0\%$ to $100\%$. The midpoint is $m = 36$ ($60.0\%$).

3. **Consistency with Prior Work**:
   These findings are consistent with the asymptotic heuristic $m \cdot l > 256$. For $l = 8$, the threshold product $256 / 8 = 32$ signatures represents the absolute information-theoretic minimum. In practice, lattice embedding overhead ($+2$ dimensions) and LLL slack push the effective empirical threshold to $m = 36..38$ signatures.

---

### 10. Limitations

1. **Single Leakage Level**: This supplementary study focused exclusively on $l = 8$ bits. The width of the transition zone for smaller leakages ($l \in \{3, 4, 5, 6\}$) remains unmeasured at $\Delta m = 2$ granularity.
2. **Curve Specificity**: All trials were executed on secp256k1. Curves with different group orders or cofactor properties were not tested.
3. **Algorithm Scope**: Only standard LLL was evaluated in this boundary sweep. Stronger reduction algorithms (such as BKZ-20 or progressive sieving) would likely shift the boundary leftward toward $m \approx 32..34$.
4. **Noise-Free Nonces**: Ephemeral nonces in this sweep were exact synthetic MSB truncations. Real-world timing side channels exhibit measurement noise and jitter that further widen the transition boundary.

---

### 11. Instructions for Reproduction

To reproduce this experiment and regenerate the figures and CSV:

```bash
# 1. Run the boundary-resolution experiment (120 runs, ~45 seconds)
sage -python experiments/run_boundary_resolution.py

# 2. Regenerate the analysis plots
sage -python scripts/plot_boundary_resolution.py

# 3. Verify that the output CSV contains exactly 120 rows
python3 -c "
import csv
with open('experiments/results/phase2a_boundary_l8_supplement.csv') as f:
    rows = list(csv.DictReader(f))
assert len(rows) == 120
print('Verified: 120 completed rows present.')
"
```

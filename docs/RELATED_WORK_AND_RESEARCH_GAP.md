# NonceGuard: Related Work, Literature Comparison, and Research-Gap Analysis

**Document Status:** Final Academic Literature Review & Research-Gap Assessment  
**Project:** NonceGuard Research Lab (secp256k1 ECDSA Nonce Leakage & Lattice Attacks)  
**Target Date:** 29 October 2026  
**Repository Path:** `/Users/prikshit/Documents/NonceGuard`  
**Active Working Branch:** `design-editorial-lab`  
**Frozen Baseline Tag:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)  

---

## 1. Executive Overview

This document provides a rigorous, critical literature review and research-gap analysis for the NonceGuard research project. It situates NonceGuard's baseline implementation, experimental findings, and Phase 3 noisy-leakage extension within the broader landscape of lattice-based cryptanalysis and side-channel attacks on ECDSA.

The analysis is divided into four principal parts:
1. **Critical Analysis of Four Foundational Papers:** Comprehensive evaluation of Breitner & Heninger (2019), Jančár et al. (Minerva, 2020), Osaki & Kunihiro (2023/2024), and Gao et al. (2024), explicitly documenting methodology, assumptions, and differences from NonceGuard.
2. **Comparative Literature Matrix:** A structured multi-dimensional comparison contrasting leakage models, algorithmic paradigms, sample complexities, and empirical targets.
3. **Internal Code & Protocol Audit:** An architectural audit of NonceGuard’s existing implementation ([model.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/model.py), [estimator.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py), [run_experiment.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/run_experiment.py), [variable_lattice.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/variable_lattice.py)), isolating the documented tension between theoretical priors and conditional sampling.
4. **Research Direction Assessment:** An objective evaluation of the research question: *“How robust are ECDSA nonce-leakage bound estimators when the assumed nonce distribution differs from the distribution used to generate the observations?”*, defining mathematically grounded evaluation metrics, establishing strict formula discipline, and defining the minimum viable experiment.

---

## 2. In-Depth Study of Key Prior Works

```
                                ECDSA NONCE CRYPTANALYSIS TAXONOMY
                                                │
                 ┌──────────────────────────────┴──────────────────────────────┐
                 ▼                                                             ▼
     Lattice Reduction Paradigm                                  Fourier Analysis Paradigm
   (Low Sample Count, Exact Bounds)                           (High Sample Count, High Noise)
                 │                                                             │
        ┌────────┴────────┐                                                    │
        ▼                 ▼                                                    ▼
Exact / Truncated    Noisy Timing / Variable                           Multi-Bit Bit-Flip
  MSB Leakage             Bounds                                             Leakage
        │                 │                                                    │
  Breitner &        Jančár et al.       Gao et al.                        Osaki & Kunihiro
Heninger (2019)    (Minerva 2020)         (2024)                            (2023/2024)
 [CVP Dim m+1]     [Order-Stat HNP]   [Sieving+Pre-screen]                [Modular Bias LP]
        │                 │                    │                               │
        └────────┬────────┘                    │                               │
                 ▼                             │                               │
            NonceGuard                         │                               │
        [Kannan SVP Dim m+2,                   │                               │
       Bayesian Variable HNP]                  │                               │
                 │                             │                               │
                 └─────────────────────────────┴───────────────────────────────┘
```

---

### 2.1 Paper 1: Breitner and Heninger (2019)

* **Citation:** Joachim Breitner and Nadia Heninger. “Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies.” In *Financial Cryptography and Data Security (FC 2019)*, Lecture Notes in Computer Science, vol 11598, Springer, Cham, 2019, pp. 328–345. Full text: [IACR Cryptology ePrint Archive, Report 2019/023](https://eprint.iacr.org/2019/023.pdf).
* **Security Problem:** Insecure random number generation in cryptocurrency wallets (Bitcoin, Ethereum, Ripple) and Internet protocols (SSH, TLS) yielding nonces with bias in their top or bottom bits, permitting private signing key extraction.
* **Leakage Assumptions:** 
  - Nonces leak a fixed, known number of bits $l$ without noise (exact deterministic MSBs or LSBs: $k_i < 2^{256-l}$ or $k_i \equiv c \pmod{2^l}$).
  - Uniform leakage bounds across all observed signatures ($B_i = B$).
  - Ambiguous nonce signs in empirical blockchain data (the standard ECDSA signature equation $(s, -s)$ allows $k$ or $-k \pmod n$), requiring sign brute-forcing or recursive tree search.
* **Method Used:** 
  - Formulation of the Hidden Number Problem (HNP) as a Closest Vector Problem (CVP).
  - Crucially, Breitner & Heninger eliminate the private key scalar $d$ by pairing adjacent equations:
    $$t_i = s_i^{-1} r_i \pmod n, \quad a_i = s_i^{-1} z_i \pmod n$$
    $$t_0^{-1}(k_0 - a_0) \equiv d \equiv t_i^{-1}(k_i - a_i) \pmod n \implies k_i - t_i t_0^{-1} k_0 \equiv a_i - t_i t_0^{-1} a_0 \pmod n$$
  - This eliminates $d$ algebraically, producing an $(m+1) \times (m+1)$ lattice with determinant $B^2 n^{m-1}$.
  - The CVP instance is solved via Babai’s Nearest Plane algorithm, utilizing LLL or BKZ reduction.
* **Experimental Protocol:** Evaluated on secp256k1 using simulated and wild blockchain instances. For large leakage ($l \in \{128, 86, 66, 14, 8\}$), tested small signature counts ($m \in \{2, 3, 4, 20, 40\}$) using LLL. For small leakage ($l \in \{3, 4, 5\}$), evaluated BKZ with larger dimensions ($m \in [60, 110]$).
* **Main Results:**
  - Extracted hundreds of live Bitcoin and Ethereum private keys from public blockchains.
  - Established empirical recovery benchmark curves (§4.5, Table 1):
    - $m=2, l=128$: ~75% recovery in dimension 3 CVP.
    - $m=3, l=86$: ~95% recovery in dimension 4 CVP.
    - $m=4, l=66$: 100% recovery in dimension 5 CVP.
    - $m=20, l=14$: 100% recovery in dimension 21 CVP.
    - $m=40, l=8$: 100%* recovery in dimension 41 CVP (100% in 40 samples, 41-dim).
* **Relevance to NonceGuard:** Serves as NonceGuard's primary external validation benchmark for exact MSB leakage and the empirical reference for LLL's heuristic approximation factor ($1.02^D$).
* **How NonceGuard Differs:**
  - *Lattice Formulation:* NonceGuard implements Kannan’s primal embedding of dimension $(m+2) \times (m+2)$ containing the secret scalar $d$ directly in basis row $m$, rather than eliminating $d$ in an $(m+1)$ CVP lattice.
  - *Verification Mechanism:* NonceGuard verifies key candidates directly via curve point multiplication $[d_{\text{cand}}]G == Q$, avoiding the CVP Babai rounding step.
* **Documented vs. Inferred Differences:**
  - *Documented:* The $(m+2)$ SVP vs. $(m+1)$ CVP dimension difference and Kannan embedding structure are explicitly documented in [PHASE2B_VALIDATION.md](file:///Users/prikshit/Documents/NonceGuard/docs/PHASE2B_VALIDATION.md#L143), [ReplicationView.tsx](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/ReplicationView.tsx), and [FINAL_READINESS_REPORT.md](file:///Users/prikshit/Documents/NonceGuard/showcase/FINAL_READINESS_REPORT.md).
  - *Inferred:* The slight empirical performance differences at low dimensions ($m=2$: 80% vs 75%; $m=3$: 85% vs 95%) stem from the algorithmic difference between Babai nearest plane rounding and Kannan vector insertion.

---

### 2.2 Paper 2: Jančár, Sedláček, Švenda, and Sys (2020) — Minerva

* **Citation:** Ján Jančár, Vladimír Sedláček, Petr Švenda, and Marek Sys. “Minerva: The Curse of ECDSA Nonces.” In *IACR Transactions on Cryptographic Hardware and Embedded Systems (TCHES)*, 2020, Issue 4, pp. 281–308. Full text: [IACR Cryptology ePrint Archive, Report 2020/728](https://eprint.iacr.org/2020/728.pdf). Official Research Page: https://minerva.crocs.fi.muni.cz/.
* **Security Problem:** Hardware smartcards (Atmel AT90SC certified FIPS 140-2) and major cryptographic libraries (libgcrypt, wolfSSL, MatrixSSL, SunEC/OpenJDK, Crypto++) leak the bit-length of the ephemeral scalar $k$ during non-constant-time modular inversion or scalar multiplication.
* **Leakage Assumptions:**
  - Execution duration leaks scalar bit-length: $T_i = \text{base} + \text{iter\_time} \cdot B(k_i) + \varepsilon_i$, where $B(k) = \lfloor \log_2(k) \rfloor + 1$ and $\varepsilon_i \sim \mathcal{N}(0, \sigma^2)$.
  - Nonces are generated uniformly at random ($k \in [1, n-1]$). Consequently, short nonces appear with natural geometric probability: $P(B \le 256 - l) = 2^{-l}$.
  - The attacker can sample large pools of signatures ($N_{\text{obs}} \approx 10^3\text{--}10^5$) from an unconstrained physical or simulated interface.
* **Method Used:**
  - **Ranking & Filtering:** Observations are sorted by execution time $T_i$, and the fastest $m$ signatures are selected.
  - **Geometric Order Statistics:** Because the pool of size $N_{\text{obs}}$ is uniformly sampled, the $i$-th fastest signature follows the order statistics of the geometric distribution. Minerva assigns geometric quantile bounds:
    $$q_i = \frac{i - 0.5}{N_{\text{obs}}}, \quad B_i \approx 2^{256 - \lfloor -\log_2(q_i) \rfloor}$$
  - **Variable-Bound Lattice:** Constructs an HNP lattice where each row has an independent bound $B_i$, applying scaling weights $W_i = \lfloor 2^{256} / B_i \rfloor$ to balance coordinate variances. Solved using BKZ-20 or BKZ-30.
* **Experimental Protocol:** Tested across simulated data ($\rho = \sigma / t_{\text{iter}} = 0.00$), software libraries ($\rho \approx 1.35$), smartcards ($\rho \approx 1.215$), and the TPM-FAIL dataset ($\rho \approx 0.895$).
* **Main Results:**
  - Successfully recovered full private keys on 256-bit curves requiring only 500 signatures for simulated data, 1,200 for software libraries, 2,100 for smartcards, and 900 for TPM-FAIL (down from ~40,000 in original TPM-FAIL publications).
* **Relevance to NonceGuard:** Primary theoretical inspiration for NonceGuard's Phase 3 noisy-leakage extension.
* **How NonceGuard Differs:**
  1. *Bound Estimator Adaptation:* Minerva estimates bounds using rank-order quantiles from an unconstrained pool of size $N_{\text{obs}}$. NonceGuard implements a per-observation **Bayesian posterior log-likelihood estimator** ([estimator.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py)) evaluating $P(B=b | T_i) \propto P(T_i | B=b) P(B=b)$ to derive 95% or 99.9% credible upper bounds.
  2. *Observation Pool Protocol:* Minerva simulates or acquires massive pools ($N_{\text{obs}} \ge 25,000$). NonceGuard’s pilot experiment ([run_experiment.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/run_experiment.py)) adopts an **Approach B Preselected-Candidate Study Design**, generating a compact pool of $N_{\text{pool}} = 50\text{--}54$ signatures pre-filtered with $k < 2^{248}$ ($l \ge 8$).
  3. *Lattice Formulation:* NonceGuard applies an $(m+2) \times (m+2)$ Kannan embedding with variable diagonal weights $W_i = 2^{\hat{l}_i}$.
* **Documented vs. Inferred Differences:**
  - *Documented:* The Bayesian posterior adaptation, the preselected-candidate pool protocol ($N_{\text{pool}} = 50\text{--}54$), the lack of an unconstrained 25,000-signature simulation, and the Bayesian prior mismatch are explicitly documented in [IMPLEMENTATION_REPORT.md](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/IMPLEMENTATION_REPORT.md), [NoisyLeakageView.tsx](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/NoisyLeakageView.tsx), and [FINAL_READINESS_REPORT.md](file:///Users/prikshit/Documents/NonceGuard/showcase/FINAL_READINESS_REPORT.md).
  - *Inferred:* Minerva's empirical success under high noise ($\rho > 1.0$) relies heavily on aggressive pool sizes ($N > 40,000$) filtering the extreme tail of order statistics, whereas NonceGuard's 54-signature pool lacks sufficient depth to filter out heavy Gaussian noise.

---

### 2.3 Paper 3: Osaki and Kunihiro (ICISC 2023 / Springer LNCS 2024)

* **Citation:** Shunsuke Osaki and Noboru Kunihiro. “Extended Attacks on ECDSA with Noisy Multiple Bit Nonce Leakages.” In *Information Security and Cryptology – ICISC 2023*, edited by K. G. Paterson et al., Lecture Notes in Computer Science, vol 14561, Springer, Cham, 2024, pp. 163–184. DOI: [10.1007/978-981-97-1235-9_9](https://doi.org/10.1007/978-981-97-1235-9_9).
* **Security Problem:** Key recovery against ECDSA when partial nonce leakage is corrupted by noise across multiple bits, particularly in side-channel scenarios where classification errors occur in more than one bit.
* **Leakage Assumptions:**
  - Nonces leak multiple consecutive bits (e.g. $l$ bits from MSB), but each bit or block of bits is corrupted with an error probability $p \in (0, 0.5)$.
  - Leakage model operates on discrete bit-flip / crossover probabilities rather than continuous timing distributions.
  - Large observation pools are accessible (sample complexity $10^4\text{--}10^7$ signatures).
* **Method Used:**
  - **Fourier Analysis / Bleichenbacher-Style Framework:** Operates outside the lattice reduction paradigm.
  - Computes the Fourier transform of the probability distribution of the noisy nonce leakage.
  - Derives exact analytical expressions for the modular bias:
    $$\mathbb{E}\left[ e^{2\pi i k_j / n} \right]$$
  - Formulates a **Linear Programming (LP)** optimization problem (extending Aranha et al., ACM CCS 2020) to compute optimal window sizes and weights that maximize the bias-to-sample-size ratio.
* **Experimental Protocol:** Evaluated on synthetic leakage models for 131-bit and 160-bit elliptic curves under multi-bit noisy MSBs (e.g. 1 error-free MSB combined with 2 noisy MSBs at error rates $p \in [0.01, 0.2]$).
* **Main Results:**
  - Provided the first analytical calculation of modular bias for multi-bit noisy leakage.
  - Demonstrated that utilizing multiple noisy bits through LP optimization dramatically decreases the required signature count compared to discarding noisy bits or treating them as single-bit leakage.
* **Relevance to NonceGuard:** Establishes the primary theoretical alternative to lattice reduction for solving noisy HNP. NonceGuard relies on lattice reduction (SVP via LLL/BKZ), which requires minimal signatures ($m \approx 40$) but requires near-zero bound violations ($\mathcal{C} \approx 1.0$). Osaki & Kunihiro show that Fourier analysis tolerates high error rates ($p > 0.1$) but demands massive sample sizes ($N > 10^5$).
* **How NonceGuard Differs:**
  - NonceGuard operates in the lattice reduction paradigm on secp256k1; Osaki & Kunihiro operate in the Fourier analysis / Bleichenbacher bias paradigm on smaller curves.
  - NonceGuard models continuous Gaussian timing noise ($T \sim \mathcal{N}(\mu, \sigma^2)$) mapped to variable scalar bounds; Osaki & Kunihiro model discrete bit-flip error probabilities.
* **Documented vs. Inferred Differences:**
  - *Documented:* NonceGuard's documentation ([LIMITATIONS.md](file:///Users/prikshit/Documents/NonceGuard/docs/PHASE2A_ERRATA.md), [Limitations.tsx](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Limitations.tsx)) explicitly documents that its lattice implementation requires strict bound satisfaction ($k_i < B_i$) and does not employ Fourier transform methods.
  - *Inferred:* The mathematical incompatibility between lattice solvers (where 1 outlier can destroy the reduced basis) and Fourier attacks (where outliers merely attenuate the spectral peak) explains why NonceGuard requires Bayesian credible intervals set at 95%–99.9%.

---

### 2.4 Paper 4: Gao et al. (2024)

* **Citation:** Yiming Gao, Jinghui Wang, Honggang Hu, and Binang He. “Attacking ECDSA with Nonce Leakage by Lattice Sieving: Bridging the Gap with Fourier Analysis-based Attacks.” IACR Cryptology ePrint Archive, Report 2024/296, February 2024 (revised September 2024). Full text: [https://eprint.iacr.org/2024/296.pdf](https://eprint.iacr.org/2024/296.pdf).
* **Security Problem:** Solving HNP for ECDSA key recovery in the ultra-low leakage regime ($l = 1$ bit or sub-1-bit leakage, where only a fraction of signatures leak 1 bit) and in the presence of erroneous observations.
* **Leakage Assumptions:**
  - Nonces leak 1 MSB or a fraction of an MSB, with a small fraction of erroneous inputs (1%–2% inverted bits).
  - Massive signature collections are available (thousands to tens of thousands of signatures).
* **Method Used:**
  - **Lattice Sieving with Dimension Reduction:** Modifies Albrecht & Heninger’s (2014) lattice construction by introducing an integer parameter $x$, reducing the lattice dimension by approximately $(\log_2 x) / l$.
  - **Algorithmic Pipeline:**
    1. *Interval Reduction Algorithm:* Combines equations to narrow the unknown intervals.
    2. *Predicate Pruning & Pre-Screening:* Eliminates outlier signatures and erroneous observations before lattice reduction.
    3. *High-Dimensional Lattice Sieving:* Solves the reduced lattice using the General Sieve Kernel (G6K) with block sizes up to 120.
* **Experimental Protocol:** Evaluated on secp112r1, secp128r1, and secp160r1 curves. For secp160r1, tested 1-bit leakage with 1% and 2% erroneous observations using lattice dimensions around 120.
* **Main Results:**
  - Bridged the longstanding gap between lattice-based attacks (which previously failed for $l \le 2$ bits on 160-bit curves due to dimension explosion) and Fourier attacks.
  - Successfully broke secp160r1 with 1-bit and sub-1-bit leakage using lattice sieving, setting a new benchmark for lattice cryptanalysis with erroneous inputs.
* **Relevance to NonceGuard:** Represents the cutting-edge (2024) state of the art in lattice-based HNP with noisy/erroneous inputs. Highlights that robustness against noise in lattice attacks can be achieved either at the front-end (NonceGuard's statistical bound estimation) or in the back-end (Gao et al.'s predicate pruning and sieving).
* **How NonceGuard Differs:**
  - *Cryptographic Target & Dimension:* NonceGuard targets secp256k1 using low-dimensional lattices ($D \le 52$) solvable in polynomial time via LLL ($\sim 0.2\text{--}1.0$ s runtime). Gao et al. target smaller curves (160-bit) using exponential-time lattice sieving ($D \approx 120$) requiring extensive parallel computing.
  - *Noise Handling Mechanism:* Gao et al. filter out discrete bit errors using combinatorial predicates and interval reduction. NonceGuard handles continuous Gaussian timing noise by inflating per-signature bounds $B_i$ through Bayesian posterior quantiles.
* **Documented vs. Inferred Differences:**
  - *Documented:* NonceGuard’s design explicitly restricts its reduction engine to polynomial-time LLL and low-block BKZ ($\beta \le 20$) to guarantee interactive demonstration times ($< 30$ s), as documented in [FINAL_READINESS_REPORT.md](file:///Users/prikshit/Documents/NonceGuard/showcase/FINAL_READINESS_REPORT.md).
  - *Inferred:* Gao et al.'s pre-screening predicates operate on linear relations among modular differences; they cannot be applied directly to NonceGuard's continuous timing observations without first discretizing into binary bit-claims.

---

## 3. Systematic Literature Comparison Matrix

| Property | Breitner & Heninger (2019) | Jančár et al. (Minerva, 2020) | Osaki & Kunihiro (2023/2024) | Gao et al. (2024) | NonceGuard Research Lab (This Work) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Paper Venue** | FC 2019 / ePrint 2019/023 | TCHES 2020 / ePrint 2020/728 | ICISC 2023 / Springer LNCS | ePrint 2024/296 (Revised Sept 2024) | Baseline + Phase 3 Extension |
| **Cryptographic Curve** | secp256k1 (Bitcoin / Ethereum) | secp256k1, secp256r1, TPM | 131-bit, 160-bit curves | secp112r1, secp128r1, secp160r1 | **secp256k1** |
| **Leakage Channel** | Static RNG bug / Top-bit bias | Hardware & software execution timing | Multi-bit side-channel leakage | Low-bit side-channel / Faults | **Synthetic timing model & exact MSB** |
| **Leakage Character** | Exact deterministic MSBs/LSBs | Continuous execution duration $T$ | Discrete noisy bits (bit-flip prob $p$) | 1-bit or sub-1-bit with 1–2% errors | **Exact MSB (Ph. 2A) + Gaussian Noise (Ph. 3)** |
| **Noise Parameterization** | Zero noise ($\rho = 0.00$) | Continuous ratio $\rho = \sigma / t_{\text{iter}}$ | Discrete error rate $p \in [0.01, 0.20]$ | Discrete error fraction (1%–2%) | **$\rho_{\text{noise}} \in \{0.00, 0.25, 0.50, 1.00\}$** |
| **Core Solving Paradigm** | Lattice CVP (Babai Nearest Plane) | Variable-bound Lattice SVP/CVP | Fourier Analysis / Modular Bias (Bleichenbacher) | Lattice Sieving (G6K) with Predicates | **Kannan Embedding SVP ($D = m+2$)** |
| **Reduction / Solver Engine** | LLL, BKZ-20, BKZ-30 | LLL, BKZ-20, BKZ-30 (fplll) | Linear Programming (LP) optimization | G6K Lattice Sieving (block sizes 60–120) | **SageMath LLL & BKZ-10/20** |
| **Bound Assignment Method** | Uniform fixed bound $B = 2^{256-l}$ | Order-statistics geometric quantiles | Analytical modular bias expectation | Interval reduction & predicate pruning | **Bayesian posterior log-likelihood ($95\%$–$99.9\%$)** |
| **Sample Pool Size ($N$)** | $m$ signatures ($2 \le m \le 40$) | $N \approx 500\text{--}40,000$ signatures | $N \approx 10^4\text{--}10^7$ signatures | $N \approx 10^3\text{--}10^4$ signatures | **$N_{\text{pool}} = 50\text{--}54$ (Approach B Preselected)** |
| **Lattice Dimension ($D$)** | $D = m + 1$ (Eliminates $d$) | $D = m + 1$ or $m + 2$ | N/A (Non-lattice approach) | $D \approx 60\text{--}120$ (Reduced by $(\log x)/l$) | **$D = m + 2$ (Retains secret $d$ in row $m$)** |
| **Solving Runtime** | $< 1$ s (LLL) to minutes (BKZ) | $< 10$ s (LLL/BKZ) | Seconds (LP) to hours (FFT) | Hours to days (Lattice Sieving) | **$0.18\text{--}1.10$ s (LLL interactive)** |
| **Verification Gate** | $[d]G == Q$ and sign check | $[d]G == Q$ | $[d]G == Q$ | $[d]G == Q$ | **Strict $[d]G == Q$ (Cryptographic Gate)** |

---

## 4. Architectural Audit of NonceGuard Implementation

### 4.1 Implementation Structure
The relevant codebase components were inspected across `experiments/noisy_leakage/`:
1. [model.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/model.py): Defines `TimingModelConfig`, `NoisyTimingGenerator`, and segregates `AttackObservation` (attack-facing: $r, s, z, T$) from `GroundTruthLeakage` (quarantined: $k$, true $B$, noise sample).
2. [estimator.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py): Implements `MinervaLeakageEstimator` containing two bound assignment methods:
   - `estimate_from_posterior`: Computes $P(B=b \mid T) \propto \mathcal{N}(T; \text{base} + t_{\text{iter}} b, \sigma^2) \cdot P(B=b)$.
   - `filter_and_estimate`: Sorts observations and assigns bounds using either Bayesian posterior or order statistics.
   - `evaluate_estimation_accuracy`: Scientific diagnostic comparing inferred bounds against hidden ground truth.
3. [run_experiment.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/run_experiment.py): Executes the controlled 4-condition experiment ($\sigma \in \{0.0, 2.5, 5.0, 10.0\}$ with $t_{\text{iter}} = 10.0\,\mu\text{s}$).
4. [variable_lattice.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/variable_lattice.py): Implements `VariableLatticeConstructor`, building the $(m+2) \times (m+2)$ Kannan embedding with variable diagonal weights $W_i = 2^{\hat{l}_i}$.

### 4.2 The Prior Mismatch Phenomenon (Core Discovery)
Inspection of [estimator.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py#L70-L94) and [run_experiment.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/run_experiment.py#L79-L86) reveals a structural tension between the mathematical estimator and the experimental candidate pool:

```
                               THE BAYESIAN PRIOR MISMATCH
                               
     Mathematical Estimator Prior                           Candidate Generation Pool
     (Assumes Unconstrained Nonces)                       (Approach B Preselected Pool)
     
        P(B = 256) = 0.50000000                              P(B = 256) = 0.00000000
        P(B = 255) = 0.25000000                              P(B = 255) = 0.00000000
        P(B = 254) = 0.12500000                              P(B = 254) = 0.00000000
                 ...                                                  ...
        P(B = 248) = 0.00390625                              P(B = 248) ≈ 0.50000000
        P(B <= 248) ≈ 0.0039 (0.39%)                         P(B <= 248) = 1.0000 (100%)
                 │                                                    │
                 └──────────────────────────┬─────────────────────────┘
                                            ▼
                             Under Noise (rho = 1.00):
                 - Gaussian likelihood curves overlap heavily.
                 - Unconstrained prior exerts strong upward shrinkage.
                 - Inferred bounds widen from B <= 2^248 to B <= 2^250.
                 - Result: Information deficit, negative reduction margin,
                   and 4 recovery failures.
```

1. **Estimator Prior Definition:**
   In [estimator.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py#L90-L94), the prior probability for nonce bit-length $b \in [1, 256]$ is:
   $$P(B = 256) = \frac{1}{2}, \quad P(B = b) = 2^{b - 257} \quad \text{for } 1 \le b \le 255$$
   Under this prior, observing a nonce with $l \ge 8$ leading zeros ($B \le 248$) has prior probability:
   $$P(B \le 248) = \sum_{b=1}^{248} 2^{b - 257} = 2^{-8} \approx 0.00391 \quad (0.39\%)$$
2. **Experimental Candidate Pool Generation:**
   In [run_experiment.py](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/run_experiment.py#L157-L160), the candidate pool is generated using:
   `biased_prob = 1.0, forced_lz = 8, pool_size = m + 10`
   This generates $N_{\text{pool}} = 50\text{--}54$ signatures where **100% of candidate nonces satisfy $k < 2^{248}$ ($B \le 248$)**.
3. **Forensic Impact Under Noise:**
   - At $\rho_{\text{noise}} = 0.00$ or $0.25$, the sharp likelihood dominates the prior, accurately recovering keys ($10/10$).
   - At $\rho_{\text{noise}} = 1.00$ ($\sigma = 10.0\,\mu\text{s}$, equal to $t_{\text{iter}}$), the likelihood distributions for adjacent bit-lengths heavily overlap.
   - The geometric prior exerts strong upward conservative shrinkage, pulling the posterior toward $b \approx 249\text{--}250$ ($\bar{l} \approx 6.8$ bits).
   - This expands the assigned bounds $B_i = 2^{256 - \hat{l}_i}$, widening the lattice volume, turning the LLL reduction margin negative (mean margin $-0.46$ bits), and causing the 4 observed recovery failures in Challenging Noise.

---

## 5. Evaluation of Proposed Research Direction

### 5.1 The Proposed Research Question
> **“How robust are ECDSA nonce-leakage bound estimators when the assumed nonce distribution differs from the distribution used to generate the observations?”**

### 5.2 Research-Gap Assessment & Defensibility
- **Is this addressed in the literature?**
  - Breitner & Heninger (2019) assume exact, known leakage bounds; prior distribution mismatch does not arise.
  - Jančár et al. (Minerva, 2020) assume natural uniform sampling and asymptotic order statistics; they do not analyze the small-sample Bayesian prior mismatch.
  - Osaki & Kunihiro (2023/2024) evaluate Fourier modular bias, where distribution mismatch translates to spectral attenuation rather than lattice bound violations.
  - Gao et al. (2024) handle errors through combinatorial predicates, not prior distributions.
- **Novelty Assessment:**
  The literature lacks a controlled, empirical investigation of **estimator robustness under prior-distribution mismatch in small-sample lattice attacks**. NonceGuard is uniquely positioned to evaluate this because its codebase already contains:
  1. A parametric Bayesian posterior estimator ([estimator.py:L65](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py#L65)).
  2. A non-parametric order-statistic quantile estimator ([estimator.py:L153](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py#L153)).
  3. A quarantined ground-truth diagnostic engine ([estimator.py:L189](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py#L189)).

---

### 5.3 Controlled Experimental Design (2×2 Evaluation Matrix)

To investigate this research question rigorously, we propose a controlled 2×2 comparative study:

```
                            PROPOSED 2x2 EVALUATION MATRIX
                            
                                 SAMPLING REGIME
                     Natural Uniform            Conditional Preselected
                     (N_pool = 10,000)             (N_pool = 54, l >= 8)
                 ┌──────────────────────────┬──────────────────────────┐
  Minerva        │  Cell A1:                │  Cell A2:                │
  Order-Stat     │  Canonical Minerva       │  Order-statistics on     │
  Quantile       │  order-statistic baseline│  preselected pool        │
  Estimator      │  (Asymptotic assumption) │  (Sample size mismatch)  │
ESTIMATOR        ├──────────────────────────┼──────────────────────────┤
  NonceGuard     │  Cell B1:                │  Cell B2:                │
  Bayesian       │  Bayesian estimator on   │  Current Phase 3 status: │
  Posterior      │  natural uniform nonces  │  Prior distribution      │
  Estimator      │  (Prior is matched)      │  mismatch documented     │
                 └──────────────────────────┴──────────────────────────┘
```

#### Evaluation Conditions:
1. **Condition 1 (Natural Uniform Nonce Sampling):**
   - Nonces generated uniformly: $k_i \sim \mathcal{U}(1, n-1)$.
   - Observation pool size: $N_{\text{pool}} = 10,000$ signatures.
   - Filter: Select the top $m = 40$ fastest signatures.
   - *Theoretical property:* The unconstrained geometric prior $P(B=b) = 2^{b-257}$ matches the true physical sampling distribution.
2. **Condition 2 (Conditional Short-Nonce Sampling):**
   - Nonces generated with forced leading zeros: $k_i < 2^{248}$ ($B \le 248$).
   - Observation pool size: $N_{\text{pool}} = 54$ signatures.
   - Filter: Select the top $m = 44$ fastest signatures.
   - *Theoretical property:* Matches NonceGuard's current Phase 3 protocol, where 100% of candidates are short nonces.

#### Noise Conditions Tested:
- Evaluated across three calibrated noise ratios: $\rho_{\text{noise}} \in \{0.00, 0.50, 1.00\}$ ($\sigma \in \{0.0, 5.0, 10.0\}\,\mu\text{s}$, with $t_{\text{iter}} = 10.0\,\mu\text{s}$).

---

### 5.4 Mathematically Grounded Diagnostic Measures (Formula Discipline)

To prevent arbitrary or ungrounded claims, we define five mathematically rigorous diagnostic metrics. **In accordance with strict scientific discipline, these metrics are evaluated independently and MUST NOT be aggregated into an arbitrary composite score.**

#### Metric 1: Empirical Bound Coverage ($\mathcal{C}$)
* **Mathematical Definition:**
  $$\mathcal{C} = \frac{1}{m} \sum_{i=1}^{m} \mathbf{1}_{\{k_i < B_i\}}$$
  where $k_i$ is the true (hidden) secret nonce and $B_i$ is the assigned upper bound.
* **Interpretation:** Measures the fraction of selected signatures that satisfy the HNP boundary constraint.
* **Validation Mechanism:** Evaluated strictly *post-hoc* using quarantined `GroundTruthLeakage` records. It is never exposed to the attack algorithm.
* **Assumptions & Limitations:** A trivial estimator assigning $B_i = n$ achieves $\mathcal{C} = 1.0$ but yields zero information. Therefore, $\mathcal{C}$ must be evaluated alongside bound tightness.

#### Metric 2: Average Effective Bound Tightness ($\bar{l}_{\text{eff}}$)
* **Mathematical Definition:**
  $$\bar{l}_{\text{eff}} = \frac{1}{m} \sum_{i=1}^{m} \left( 256 - \log_2(B_i) \right) = \frac{1}{m} \sum_{i=1}^{m} \hat{l}_i$$
* **Interpretation:** Measures the average number of leading zero bits inferred by the estimator.
* **Validation Mechanism:** Computed directly from the assigned lattice scaling weights $W_i = 2^{\hat{l}_i}$.
* **Assumptions & Limitations:** Reflects theoretical information load. However, higher $\bar{l}_{\text{eff}}$ increases the risk of bound violation ($k_i \ge B_i$). The optimal estimator maximizes $\bar{l}_{\text{eff}}$ subject to $\mathcal{C} \ge 0.98$.

#### Metric 3: Verified Key-Recovery Rate ($P_{\text{succ}}$)
* **Mathematical Definition:**
  $$P_{\text{succ}} = \frac{1}{N_{\text{trials}}} \sum_{t=1}^{N_{\text{trials}}} \mathbf{1}_{\{[d_{\text{cand}, t}]G == Q\}}$$
  reported alongside the Wilson score 95% confidence interval $[p_{\text{lower}}, p_{\text{upper}}]$.
* **Interpretation:** The definitive empirical end-to-end success metric.
* **Validation Mechanism:** Dynamically gated by elliptic curve scalar multiplication against the public key $Q$.

#### Metric 4: Heuristic Reduction Margin ($\Delta_{\text{LLL}}$)
* **Mathematical Definition:**
  $$\Delta_{\text{LLL}} = \log_2(\text{GH}(L)) - \log_2(\|v\|_2) - D \cdot \log_2(1.02)$$
  where $\text{GH}(L) = \frac{\Gamma(D/2 + 1)^{1/D}}{\sqrt{\pi}} \cdot (\det L)^{1/D}$ is the Gaussian Heuristic, $\|v\|_2$ is the target vector norm, and $D = m + 2$.
* **Interpretation:** Predicts whether LLL is expected to recover the target vector within its average geometric approximation factor ($1.02^D$).
* **Assumptions & Limitations:** A positive margin correlates strongly with success but does not guarantee it; negative margins can occasionally recover keys via secondary basis vectors.

#### Metric 5: Computational Cost (Lattice Dimension & Runtime)
* **Mathematical Definition:** Wall-clock reduction time $t_{\text{solve}}$ (seconds) and matrix dimension $D = m + 2$.
* **Interpretation:** Ensures the attack remains tractable within interactive presentation constraints ($t_{\text{solve}} < 10$ s).

---

## 6. Required Conclusions & Research-Gap Synthesis

### 6.1 What Prior Research Has Already Established
1. **Lattice Tractability Boundaries for Exact Leakage:** Breitner & Heninger (2019) established that 256-bit ECDSA keys can be recovered in polynomial time with as few as $m = 2$ signatures ($l=128$) or $m = 40$ signatures ($l=8$), down to $l=3$ bits via BKZ.
2. **Feasibility of Timing Cryptanalysis on ECDSA:** Jančár et al. (Minerva, 2020) proved that scalar bit-length timing leakage can be converted into variable-bound HNP instances and solved using order-statistic bounds from large signature pools ($N \approx 25,000$).
3. **Fourier Resilience to Multi-Bit Noise:** Osaki & Kunihiro (2023/2024) proved that Fourier analysis can handle multi-bit noisy leakage without lattice bound failures, but requires sample sizes orders of magnitude larger ($N > 10^5$).
4. **Lattice Sieving with Erroneous Inputs:** Gao et al. (2024) proved that predicate pre-screening and lattice sieving can handle low-bit and erroneous leakage on small curves (160-bit).

### 6.2 What NonceGuard Demonstrably Contributes
1. **Independent Verification of Phase 2A/2B Empirical Boundaries:** NonceGuard provides an open-source, fully reproducible experimental benchmark on secp256k1 confirming the information-load threshold ($\rho_{\text{info}} \approx 1.0$) and documenting BKZ-20's empirical advantage ($+51.5\%$ margin advantage near the transition boundary in 68 paired instances).
2. **Kannan Embedding Formulation ($D = m+2$):** NonceGuard demonstrates that retaining the private scalar $d$ directly in the primal basis provides a clean algebraic verification structure ($v = C \cdot M$) that eliminates the sign brute-forcing required by CVP formulations.
3. **Bayesian Posterior Bound Formulation:** NonceGuard introduces a per-signature Bayesian posterior log-likelihood estimator that maps continuous Gaussian timing measurements to credible interval bounds $B_i$.
4. **Identification of Prior Distribution Mismatch:** NonceGuard documents that in small candidate pools ($N_{\text{pool}} = 50\text{--}54$), standard unconstrained geometric priors exert conservative upward shrinkage under noise, degrading lattice reduction margins.

### 6.3 What Remains Uncertain
1. **Crossover Robustness:** It is currently unknown at what exact noise ratio $\rho_{\text{noise}}$ the Bayesian posterior estimator outperforms non-parametric order-statistic quantiles under natural uniform sampling.
2. **Quantified Performance Degradation under Distributional Shift:** The exact quantitative decline in recovery rate when an estimator assuming a uniform prior is applied to pre-filtered pools has not been mapped systematically across intermediate sample sizes ($N_{\text{pool}} \in [100, 1000]$).

### 6.4 The Strongest Defensible Novelty Statement
> **“While existing literature evaluates noisy ECDSA nonce leakage either via asymptotic order statistics on large unconstrained pools (Minerva) or spectral bias optimization (Osaki & Kunihiro), the impact of prior-distribution mismatch on Bayesian bound estimators in small-sample lattice attacks has not been systematically investigated. NonceGuard identifies and documents this sensitivity, formulating a mathematically disciplined framework to evaluate estimator robustness when assumed nonce distributions diverge from observation-generation distributions.”**

### 6.5 Minimum Additional Experiment Needed
To evaluate the proposed research question definitively without altering existing results, the following minimal experiment is specified:
1. **Design:** Execute a 2×2 factorial experiment comparing (Estimator: Bayesian Posterior vs. Order-Statistic Quantile) × (Sampling: Natural Uniform $N=10,000$ vs. Preselected $N=54$).
2. **Parameterization:** Curve secp256k1, noise ratios $\rho_{\text{noise}} \in \{0.00, 0.50, 1.00\}$, $m = 40$ selected signatures, 10 deterministic seeds per cell (120 trials total).
3. **Outputs:** Record empirical coverage $\mathcal{C}$, effective tightness $\bar{l}_{\text{eff}}$, Gaussian Heuristic margin $\Delta_{\text{LLL}}$, and verified recovery rate $P_{\text{succ}}$ with Wilson 95% confidence intervals.
4. **Deliverable:** Store results in a separate CSV (`experiments/results/estimator_robustness_study.csv`) without modifying existing baseline or Phase 3 files.

---

## 7. Bibliographic References

1. **[Breitner-Heninger-2019]** Joachim Breitner and Nadia Heninger. “Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies.” In *Financial Cryptography and Data Security (FC 2019)*, LNCS 11598, Springer, 2019, pp. 328–345. Full text: https://eprint.iacr.org/2019/023.pdf.
2. **[Jancar-Minerva-2020]** Ján Jančár, Vladimír Sedláček, Petr Švenda, and Marek Sys. “Minerva: The Curse of ECDSA Nonces.” In *IACR Transactions on Cryptographic Hardware and Embedded Systems (TCHES)*, 2020(4), pp. 281–308. Full text: https://eprint.iacr.org/2020/728.pdf. Artifact: https://github.com/crocs-muni/minerva.
3. **[Osaki-Kunihiro-2023]** Shunsuke Osaki and Noboru Kunihiro. “Extended Attacks on ECDSA with Noisy Multiple Bit Nonce Leakages.” In *Information Security and Cryptology – ICISC 2023*, LNCS 14561, Springer, Cham, 2024, pp. 163–184. DOI: 10.1007/978-981-97-1235-9_9.
4. **[Gao-Sieving-2024]** Yiming Gao, Jinghui Wang, Honggang Hu, and Binang He. “Attacking ECDSA with Nonce Leakage by Lattice Sieving: Bridging the Gap with Fourier Analysis-based Attacks.” *IACR Cryptology ePrint Archive*, Report 2024/296, Feb. 2024 (revised Sept. 2024). Full text: https://eprint.iacr.org/2024/296.pdf.
5. **[Albrecht-Heninger-2014]** Martin R. Albrecht and Nadia Heninger. “On Bounding the Number of Signatures in Lattice Attacks on ECDSA.” *IACR Cryptology ePrint Archive*, Report 2014/192, 2014.
6. **[Bleichenbacher-2000]** Daniel Bleichenbacher. “On the Generation of One-Time Keys in DL Signature Schemes.” *IEEE P1363 Working Draft*, 2000.
7. **[Nguyen-Stehle-2006]** Phong Q. Nguyen and Damien Stehlé. “LLL on the Average, Numerically Accurate LLL, and Polynomial-Time Approximate GCD.” *Cryptology ePrint Archive*, Report 2006/184, 2006.
8. **[Aranha-CCS-2020]** Diego F. Aranha, Felipe Rodrigues Novaes, Akira Takahashi, Mehdi Tibouchi, and Yuval Yarom. “LadderLeak: Breaking ECDSA with Less than One Bit of Nonce Leakage.” In *ACM CCS 2020*, pp. 225–242.

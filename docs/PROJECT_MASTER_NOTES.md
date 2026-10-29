# NonceGuard: Master Project Study Notes and Academic Reference

**Document Classification:** Authoritative Technical Knowledge Base & Defense Guide  
**Project:** NonceGuard Research Lab (secp256k1 ECDSA Nonce Leakage & Lattice Cryptanalysis)  
**Academic Level:** Third-Year B.Tech Computer Science / Applied Cryptography  
**Date of Record:** 29 October 2026  
**Repository:** `/Users/prikshit/Documents/NonceGuard`  
**Active Working Branch:** `design-editorial-lab`  
**Frozen Baseline Tag:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)  

---

## Source-of-Truth Hierarchy

This knowledge base is constructed strictly according to the project's verification hierarchy:
1. **Source Code Execution:** Implementation logic in `src/`, `experiments/`, and `showcase/serve.py`.
2. **Raw Empirical Datasets:** Verified CSV files in `experiments/results/` and `experiments/noisy_leakage/results/`.
3. **Command Output & Live API:** Real-time SageMath / FPLLL execution results gated by public-key equality $[d_{\text{cand}}]G == Q$.
4. **Data Pipelines:** Export scripts (`build_data.py`) and generated frontend JSON files in `showcase/public/data/`.
5. **Rendered Interface:** The user-facing dashboard in `showcase/dist` (Guided Mode and Technical Mode).
6. **Literature & Reports:** Peer-reviewed papers and internal audit logs.

---

## Table of Contents

1. [Executive Overview](#1-executive-overview)
2. [Problem Statement & Cryptographic Context](#2-problem-statement--cryptographic-context)
3. [Research Objectives & Scope Mapping](#3-research-objectives--scope-mapping)
4. [Literature Review & Related Work](#4-literature-review--related-work)
5. [ECDSA Mathematical Fundamentals](#5-ecdsa-mathematical-fundamentals)
6. [Partial Nonce Leakage Models](#6-partial-nonce-leakage-models)
7. [The Hidden Number Problem (HNP) Formulation](#7-the-hidden-number-problem-hnp-formulation)
8. [Lattice Construction & Kannan Embedding](#8-lattice-construction--kannan-embedding)
9. [Lattice Reduction: LLL and BKZ Algorithms](#9-lattice-reduction-lll-and-bkz-algorithms)
10. [Gaussian Heuristic & Diagnostic Measures](#10-gaussian-heuristic--diagnostic-measures)
11. [Research Architecture & Implementation Mapping](#11-research-architecture--implementation-mapping)
12. [Phase 2A Baseline: Experimental Design & Findings](#12-phase-2a-baseline-experimental-design--findings)
13. [Phase 2B Pilot: LLL versus BKZ-20 Comparison](#13-phase-2b-pilot-lll-versus-bkz-20-comparison)
14. [Phase 2B External Benchmark: Replication Analysis](#14-phase-2b-external-benchmark-replication-analysis)
15. [Noisy Timing-Leakage Extension](#15-noisy-timing-leakage-extension)
16. [Cryptographic Verification Criterion](#16-cryptographic-verification-criterion)
17. [Frontend Architecture & Research Lab Interface](#17-frontend-architecture--research-lab-interface)
18. [Summary of Key Findings & Scientific Interpretation](#18-summary-of-key-findings--scientific-interpretation)
19. [Methodological Limitations & Threats to Validity](#19-methodological-limitations--threats-to-validity)
20. [Research Contributions, Boundaries & Novelty](#20-research-contributions-boundaries--novelty)
21. [Demonstration Runbook & Troubleshooting](#21-demonstration-runbook--troubleshooting)
22. [Presentation Talk Tracks (30s, 2min, 5min, Technical)](#22-presentation-talk-tracks)
23. [Alphabetical Technical Glossary](#23-alphabetical-technical-glossary)

---

## 1. Executive Overview

### One-Sentence Description
NonceGuard is an empirical research laboratory and interactive visualization platform that evaluates lattice-based private key recovery attacks against secp256k1 ECDSA signatures subject to exact and noisy partial nonce leakage.

### 30-Second Elevator Pitch
"In digital signature schemes like ECDSA, every signature requires a secret, one-time random number called a nonce. While complete nonce reuse catastrophically reveals the private key through basic algebra, even leaking a few bits of each nonce turns key recovery into a Hidden Number Problem solvable via lattice reduction. NonceGuard implements, measures, and visualizes this attack on secp256k1, empirically mapping theoretical recovery thresholds across 250 parameter grid trials, comparing LLL against BKZ-20 on 68 paired instances, comparing against selected published benchmark configurations, and extending the model to evaluate timing noise."

### One-Minute Summary
"The security of Bitcoin, Ethereum, and TLS authentication rests on the elliptic curve discrete logarithm problem. However, ECDSA signatures have an inherent vulnerability: if the ephemeral nonce $k$ is slightly biased—even leaking just 3 to 8 bits across multiple signatures—an attacker can formulate a system of linear modular inequalities known as the Hidden Number Problem (HNP). NonceGuard transforms these inequalities into an integer lattice using Kannan's $(m+2)$-dimensional embedding technique and solves for the private key using the LLL and BKZ algorithms. Our research platform empirically maps the recovery boundary across 250 baseline trials, demonstrates a 51.5% recovery advantage for BKZ-20 over LLL in 68 paired boundary instances, compares against selected published benchmark configurations from Breitner and Heninger (2019) with 93% overall recovery fidelity, and provides an experimental extension evaluating Bayesian bound estimation under synthetic timing jitter."

### Two-Minute Research Briefing
"NonceGuard addresses the gap between theoretical lattice cryptanalysis and empirical security evaluation for secp256k1 ECDSA signatures. 

The project has three pillars:
First, a rigorous cryptographic implementation in Python and SageMath that executes complete signature generation, controlled Most Significant Bit (MSB) leakage, Kannan lattice embedding ($D = m + 2$), LLL and BKZ basis reduction, candidate extraction, and mandatory public-key verification $[d_{\text{cand}}]G == Q$.

Second, comprehensive empirical benchmarking:
- **Phase 2A (Baseline):** 250 trials across 25 parameter configurations ($l \in \{3,4,5,6,8\}$ bits, $m \in \{10,20,30,40,50\}$ signatures). We observe an abrupt phase transition from 0% recovery at $\le 5$ bits to 100% recovery at $l=8$ bits ($m \ge 40$).
- **Phase 2B (LLL vs BKZ-20):** 68 strictly paired boundary instances ($l=6\text{--}7$ bits, $m=30\text{--}50$). In this pilot, BKZ-20 recovered the private key in 35 instances where LLL failed, showing an empirical advantage of 51.5% at the cost of higher runtime.
- **External Benchmark Comparison:** 100 trials comparing against selected configurations from Breitner & Heninger (Financial Cryptography 2019), achieving 93% aggregate recovery fidelity while evaluating cross-formulation behavior (SVP $D=m+2$ vs published CVP $D=m+1$).
- **Noisy Leakage Extension:** 40 trials across 4 Gaussian noise conditions ($\rho_{\text{noise}} \in \{0.0, 0.25, 0.50, 1.0\}$) achieving 36 verified recoveries using a Minerva-inspired Bayesian estimator on candidate pools.

Third, an interactive research dashboard with persistent Guided and Technical modes, live custom lattice experiment execution, and grounded defense explanations."

### Academic Abstract
> **Abstract**—The Elliptic Curve Digital Signature Algorithm (ECDSA) requires an ephemeral, cryptographically secure nonce for every signature generation. We present NonceGuard, an empirical investigation into lattice-based private key recovery attacks against secp256k1 ECDSA under partial nonce leakage. Using Kannan's $(m+2)$-dimensional Shortest Vector Problem (SVP) embedding, we convert Hidden Number Problem (HNP) instances into integer lattices reduced via the Lenstra-Lenstra-Lovász (LLL) and Block Korkine-Zolotarev (BKZ) algorithms. Through 250 systematic baseline trials, we map the empirical recovery boundary across leakage depths of 3 to 8 bits and signature counts of 10 to 50, identifying the empirical threshold where algebraic target vectors become the shortest non-zero basis elements. On 68 paired boundary instances, BKZ with block size $\beta=20$ achieved private key recovery in 51.5% of instances where LLL failed. Furthermore, we benchmark our formulation against selected published configurations from Breitner and Heninger (2019) across 100 trials (93% overall recovery) and introduce an experimental extension modeling Minerva-style noisy timing observations with a Bayesian posterior estimator (36/40 recoveries). We provide a web-based research environment that facilitates both conceptual understanding and parameter exploration. All recoveries are cryptographically confirmed by public-key verification $[d_{\text{cand}}]G == Q$.

### Research Problem & Justification
- **Cryptographic Threat:** Cryptographic hardware tokens, side-channel timing emissions, and weak pseudorandom number generators often leak subtle side-channel signals regarding nonce bit lengths.
- **Practical Importance:** Unlike full nonce reuse (which requires only two signatures and elementary modular arithmetic), partial leakage attacks require combining information across dozens of signatures into high-dimensional lattices. Understanding the exact empirical threshold where recovery transitions from impossible to reliable is vital for establishing cryptographic implementation standards.

---

## 2. Problem Statement & Cryptographic Context

### Digital Signatures and Asymmetric Authentication
A digital signature provides three essential security properties:
1. **Authentication:** Proves that the message was signed by the holder of the private key.
2. **Integrity:** Proves that the message was not modified in transit.
3. **Non-repudiation:** The signer cannot claim they did not generate the signature.

ECDSA operates over an elliptic curve group $E(\mathbb{F}_p)$ of prime order $n$, generated by a base point $G$.
- **Private Key:** A secret scalar $d \in [1, n-1]$.
- **Public Key:** A curve point $Q = [d]G \in E(\mathbb{F}_p)$.

### The Dual Role of the Nonce $k$
To sign a message hash $z = H(m) \pmod n$, the signer:
1. Samples an ephemeral secret integer $k \in [1, n-1]$ uniformly at random.
2. Computes the curve point $R = [k]G = (x_R, y_R)$.
3. Computes $r = x_R \pmod n$. (If $r = 0$, pick another $k$).
4. Computes $s = k^{-1}(z + r \cdot d) \pmod n$. (If $s = 0$, pick another $k$).
5. The signature is the pair $(r, s)$.

Notice that $k$ acts as a one-time blinding factor that masks the long-term private key $d$ in the scalar equation:
$$s \cdot k \equiv z + r \cdot d \pmod n$$

### Catastrophic Nonce Reuse vs. Partial Nonce Leakage

#### Case A: Nonce Reuse (Two Signatures with the Same Nonce)
If a signer uses the same nonce $k$ for two distinct messages $z_1$ and $z_2$, producing signatures $(r, s_1)$ and $(r, s_2)$ (notice $r$ is identical because $R = [k]G$):
$$s_1 \equiv k^{-1}(z_1 + r \cdot d) \pmod n \implies s_1 k \equiv z_1 + r \cdot d \pmod n$$
$$s_2 \equiv k^{-1}(z_2 + r \cdot d) \pmod n \implies s_2 k \equiv z_2 + r \cdot d \pmod n$$
Subtracting the two equations eliminates the private key $d$:
$$(s_1 - s_2) k \equiv (z_1 - z_2) \pmod n$$
$$k \equiv (z_1 - z_2)(s_1 - s_2)^{-1} \pmod n$$
Once $k$ is known, $d$ is immediately recovered:
$$d \equiv r^{-1}(s_1 k - z_1) \pmod n$$
This attack is deterministic, requires only $O(1)$ arithmetic operations, and was famously responsible for the Sony PlayStation 3 security failure (2010).

#### Case B: Partial Nonce Leakage (The NonceGuard Problem)
In real-world implementations, nonces are rarely reused identically. However, physical side channels (such as power consumption, electromagnetic radiation, or execution timing) or flawed PRNGs (such as biased modular reduction) may reveal partial information:
- The top $l$ Most Significant Bits (MSBs) are zeros or known constants.
- The execution time of scalar multiplication reveals that $k$ is shorter than 256 bits.

In this setting, no single signature reveals $d$, and subtracting two signatures leaves unknown error terms. The attacker must collect $m$ signatures and formulate a simultaneous modular optimization problem: **The Hidden Number Problem**.

---

## 3. Research Objectives & Scope Mapping

| # | Research Objective | Implementation Module | Empirical Dataset | Frontend Display | Verification Method |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **O1** | Formulate secp256k1 HNP as an integer lattice with Kannan embedding | `src/hnp/equations.py`<br>`src/lattice/constructor.py` | Unit tests & diagnostic outputs | Section 6: Attack Pipeline | Algebraic test: $v = C \cdot M$ holds identically |
| **O2** | Map baseline recovery boundary across $(l, m)$ parameter grid | `experiments/runners/`<br>`phase2a_full_grid.py` | `experiments/results/phase2a_full.csv` (250 runs) | Section 2: Baseline Recovery | Empirical matrix; Wilson 95% CIs; $[d_{\text{cand}}]G == Q$ |
| **O3** | Compare polynomial LLL against block reduction (BKZ-20) | `experiments/phase2b/`<br>`pilot_runner.py` | `experiments/results/phase2b_pilot_runs.csv` (205 runs) | Section 3: LLL vs BKZ Comparison | Paired instance analysis ($N=68$ pairs); runtime trade-offs |
| **O4** | Benchmark against published literature (Breitner & Heninger 2019) | `experiments/diagnostics/`<br>`external_replication.py` | `experiments/results/phase2b_external_replication.csv` (100 runs) | Section 4: External Benchmark | Configuration-specific recovery comparison; CVP vs SVP audit |
| **O5** | Extend model to evaluate synthetic noisy timing leakage | `experiments/noisy_leakage/`<br>`run_experiment.py` | `experiments/noisy_leakage/results/noisy_leakage_runs.csv` (40 runs) | Section 7: Noisy Timing Leakage | 4 noise conditions ($\sigma \in \{0, 2.5, 5, 10\}\mu\text{s}$); prior mismatch audit |
| **O6** | Deliver interactive live experiment facility & pedagogical research lab | `showcase/serve.py`<br>`experiments/demo/run_custom_demo.py` | Live execution via local loopback API | Section 5: Live Demonstration | Live parameter sliders ($l, m$, seed); $[d_{\text{cand}}]G == Q$ verification |

---

## 4. Literature Review & Related Work

```
                              TAXONOMY OF ECDSA NONCE CRYPTANALYSIS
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

### 4.1 Comparative Literature Matrix

| Dimension | Breitner & Heninger (2019) | Jančár et al. (Minerva, 2020) | Osaki & Kunihiro (2023/2024) | Gao et al. (2024) | **NonceGuard (This Project)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cryptographic Primitive** | ECDSA / secp256k1 | ECDSA / secp256k1, secp256r1 | ECDSA / Generic prime field | ECDSA / secp256k1 | **ECDSA / secp256k1** |
| **Leakage Channel** | Faulty PRNG / Public blockchain | Hardware timing (smartcards / libs) | Noisy multi-bit channel (EM/power) | Theoretical partial leakage | **Controlled MSB & Synthetic Timing** |
| **Noise Model** | Exact (Zero noise) | Gaussian jitter on duration | Independent bit error probability $p$ | Exact / Truncated | **Exact MSB & Gaussian Jitter ($\sigma$)** |
| **Mathematical Problem** | CVP (Closest Vector Problem) | Variable-bound HNP | Extended HNP / Linear Program | Filtered HNP / Sieving | **SVP Kannan Embedding ($D = m + 2$)** |
| **Algorithmic Tool** | Babai Nearest Plane + LLL/BKZ | BKZ-20 / BKZ-30 (FPLLL) | Fourier bias analysis + LP | Lattice Sieving (BDGL) | **LLL & BKZ-20 (FPLLL / SageMath)** |
| **Sample Complexity** | $m \in [2, 110]$ signatures | $N_{\text{obs}} \approx 10^3\text{--}10^5 \to m \approx 40$ | $N_{\text{obs}} \approx 10^5\text{--}10^7$ signatures | $m \approx 40\text{--}80$ signatures | **$m \in [10, 50]$ (Live: $m \in [2, 100]$)** |
| **Key Variable Handling** | **Eliminates $d$** (Dimension $m+1$) | Retains $d$ | Eliminates $d$ via Fourier sums | Retains $d$ | **Retains $d$ in basis row $m$ ($D=m+2$)** |
| **Empirical Status** | Public Bitcoin/Ethereum keys | Real smartcard keys extracted | Simulated error channels | Simulated lattice sieving | **Synthetic benchmarks + Live runner** |

---

### 4.2 In-Depth Analysis of Key Papers

#### Paper 1: Breitner and Heninger (Financial Cryptography 2019)
- **Title:** *Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies*
- **Problem:** Weak pseudorandom generators in cryptocurrency wallets generated nonces with biased high-order bits.
- **Formulation:** CVP via Babai's Nearest Plane. They eliminate $d$ across signature pairs:
  $$k_i - t_i t_0^{-1} k_0 \equiv a_i - t_i t_0^{-1} a_0 \pmod n$$
  This yields an $(m+1) \times (m+1)$ basis with determinant $B^2 n^{m-1}$.
- **Relevance to NonceGuard:** Serves as our primary external benchmark for exact leakage ($l \in \{8, 14, 66, 86, 128\}$).
- **Distinction:** NonceGuard uses Kannan's $(m+2)$-dimensional SVP embedding, placing $d$ directly in row $m$.

#### Paper 2: Jančár, Sedláček, Švenda, and Sys (TCHES 2020)
- **Title:** *Minerva: The Curse of ECDSA Nonces*
- **Problem:** Non-constant-time scalar multiplication and modular inversion in hardware tokens (Atmel AT90SC) leaked the bit length of $k$.
- **Formulation:** Timing observations $T_i = \text{base} + \text{iter\_time} \cdot B(k_i) + \varepsilon_i$. Observations are sorted, the fastest $m$ signatures are chosen, and geometric order statistics determine variable bounds $B_i$.
- **Relevance to NonceGuard:** Motivates NonceGuard's noisy timing extension and variable-bound lattice weighting $W_i = \lfloor 2^{256} / B_i \rfloor$.
- **Distinction:** NonceGuard uses a synthetic Gaussian channel with a Bayesian posterior estimator on pre-filtered candidate pools rather than sampling unconstrained hardware devices.

#### Paper 3: Osaki and Kunihiro (ICISC 2023 / 2024)
- **Title:** *Extended Attacks on ECDSA with Noisy Multiple Bit Nonce Leakages*
- **Problem:** Bit-flip noise in physical side channels where every bit of $k$ has error probability $p$.
- **Formulation:** When noise destroys the strict geometric bounds needed for lattices, Osaki and Kunihiro formulate key recovery as a modular bias detection problem using Bleichenbacher-style Fourier analysis and linear programming.
- **Relevance to NonceGuard:** Defines the theoretical boundary where lattice reduction fails: lattices require bounded error intervals, whereas Fourier methods tolerate pervasive random bit flips at the cost of requiring $10^5$ to $10^7$ signatures.

#### Paper 4: Gao, Wang, Hu, and He (IACR ePrint 2024)
- **Title:** *Attacking ECDSA with Nonce Leakage by Lattice Sieving: Bridging the Gap with Fourier Analysis-based Attacks*
- **Problem:** Bridging the sample-complexity gap between lattice reduction ($m \le 100$, low noise) and Fourier attacks ($m \ge 10^5$, high noise).
- **Formulation:** Uses lattice sieving (such as the BDGL sieve) rather than LLL/BKZ. Sieving operates on the full sphere of short vectors, allowing recovery from smaller leakage margins than BKZ.
- **Relevance to NonceGuard:** Identifies the cutting edge of modern lattice cryptanalysis (2024), highlighting that block reduction (BKZ-20 in NonceGuard) represents an intermediate efficiency-quality trade-off between polynomial LLL and exponential lattice sieving.

---

## 5. ECDSA Mathematical Fundamentals

### 5.1 Curve Parameters: secp256k1
NonceGuard operates exclusively on the Koblitz curve **secp256k1** specified in SEC 2:
- **Field Characteristic $p$:**
  $$p = 2^{256} - 2^{32} - 977 = \text{0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F}$$
- **Curve Equation:**
  $$y^2 \equiv x^3 + 7 \pmod p \quad (a = 0, b = 7)$$
- **Base Point $G = (G_x, G_y)$:**
  $$G_x = \text{0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798}$$
  $$G_y = \text{0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8}$$
- **Group Order $n$ (Prime):**
  $$n = \text{0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141}$$
  $$\log_2(n) \approx 256.0 \text{ bits}$$

### 5.2 Step-by-Step Signing Derivation
The signer possesses private key $d \in [1, n-1]$ and message hash $z \in [1, n-1]$.
1. Ephemeral nonce $k \leftarrow_R [1, n-1]$.
2. Curve point $R = [k]G = (x_R, y_R)$.
3. Scalar $r = x_R \pmod n$.
4. Signature scalar:
   $$s \equiv k^{-1}(z + r \cdot d) \pmod n$$

### 5.3 Rearranging into the Linear Modular Recovery Equation
To extract $d$, multiply both sides of the signature equation by $k$:
$$s \cdot k \equiv z + r \cdot d \pmod n$$
Since $s \in [1, n-1]$ and $\gcd(s, n) = 1$ ($n$ is prime), $s^{-1} \pmod n$ exists. Multiply by $s^{-1}$:
$$k \equiv s^{-1} z + s^{-1} r \cdot d \pmod n$$
Define the known public multipliers for signature $i$:
$$\alpha_i \equiv s_i^{-1} r_i \pmod n$$
$$\beta_i \equiv s_i^{-1} z_i \pmod n$$
The equation becomes:
$$k_i \equiv \beta_i + \alpha_i \cdot d \pmod n$$
Rearranging to isolate the unknown nonce:
$$k_i - \alpha_i \cdot d - \beta_i \equiv 0 \pmod n$$
There exists an integer $c_i \in \mathbb{Z}$ such that:
$$k_i - \alpha_i \cdot d + c_i \cdot n = \beta_i$$
This is the fundamental linear modular relationship linking the secret key $d$, the secret nonce $k_i$, and the public signature data $(\alpha_i, \beta_i)$.

---

## 6. Partial Nonce Leakage Models

### 6.1 Most Significant Bit (MSB) Leakage
In an exact $l$-bit MSB leakage model, the attacker learns the top $l$ bits of $k_i$.
Let the known prefix value be $val_i$ and the bit shift be $shift_i = 256 - l$:
$$k_i = (val_i \ll shift_i) + e_i^{\text{raw}}$$
where the unknown remainder $e_i^{\text{raw}}$ satisfies:
$$0 \le e_i^{\text{raw}} < 2^{256 - l} = B$$
Here, $B$ is the **leakage bound**.

### 6.2 Centering the Nonce Remainder
Lattice algorithms perform best when unknown variables are symmetric around zero.
Define the centered error term:
$$e_i = e_i^{\text{raw}} - \frac{B}{2}$$
Notice that $e_i$ satisfies:
$$-\frac{B}{2} \le e_i < \frac{B}{2} \implies |e_i| \le \frac{B}{2}$$
Substituting $e_i^{\text{raw}} = e_i + B/2$ into the nonce expression:
$$k_i = (val_i \cdot 2^{256-l}) + \frac{B}{2} + e_i$$
Define the known constant offset $t_i$:
$$t_i \equiv (val_i \cdot 2^{256-l}) - \beta_i \pmod n$$
Define the shifted target constant $u_i$:
$$u_i \equiv t_i + \frac{B}{2} \pmod n$$
Then the modular equation simplifies to:
$$e_i - \alpha_i \cdot d + u_i \equiv 0 \pmod n$$
This means there exists an integer $c_i \in \mathbb{Z}$ such that:
$$e_i - \alpha_i \cdot d + c_i \cdot n + u_i = 0 \implies e_i = \alpha_i \cdot d - u_i - c_i \cdot n$$
Because $|e_i| \le B/2 \ll n$, the value $\alpha_i \cdot d - u_i$ is extremely close to a multiple of $n$.

---

## 7. The Hidden Number Problem (HNP) Formulation

### 7.1 Formal Definition (Boneh & Venkatesan, 1996)
Let $\alpha_1, \dots, \alpha_m$ be uniformly distributed elements in $\mathbb{Z}_n$. An oracle provides approximations $u_i$ such that:
$$|(\alpha_i \cdot d - u_i) \pmod n| \le B$$
The objective is to recover the hidden scalar $d$.

### 7.2 Information-Theoretic Bound ($\rho_{\text{info}}$)
The private key $d$ contains $\log_2(n) \approx 256$ bits of entropy. Each signature leaking $l$ bits provides $l$ bits of information about $d$.
Define the **Information Load Ratio**:
$$\rho_{\text{info}} = \frac{m \cdot l}{256}$$
- **Sub-threshold ($\rho_{\text{info}} < 1.0$):** The total leaked bits ($m \cdot l$) are fewer than 256. The system is underdetermined; multiple candidate scalars $d'$ satisfy all leakage constraints. Key recovery is mathematically impossible.
- **Overdetermined ($\rho_{\text{info}} \ge 1.0$):** The total leaked bits exceed 256. The system has a unique solution. However, polynomial-time recovery depends on whether lattice reduction can find the short vector.

---

## 8. Lattice Construction & Kannan Embedding

### 8.1 What is a Lattice?
A lattice $\mathcal{L} \subset \mathbb{R}^D$ is the set of all integer linear combinations of $D$ linearly independent basis vectors $b_0, b_1, \dots, b_{D-1}$:
$$\mathcal{L} = \left\{ \sum_{i=0}^{D-1} c_i b_i \;\middle|\; c_i \in \mathbb{Z} \right\}$$
The basis vectors form the rows of a basis matrix $M \in \mathbb{Z}^{D \times D}$.

### 8.2 Kannan's Embedding Technique
To convert the inhomogeneous equations $e_i \equiv \alpha_i \cdot d - u_i \pmod n$ into a homogeneous Shortest Vector Problem (SVP), Kannan embeds the target constant vector and the modulus $n$ directly into the lattice basis.

NonceGuard scales each error term by $2^l$ to equalize coordinate magnitudes with the 256-bit scalar $d$:
$$\text{scale} = 2^l$$
For $m$ signatures, the basis matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$ is:

$$M = \begin{pmatrix}
2^l n & 0 & \cdots & 0 & 0 & 0 \\
0 & 2^l n & \cdots & 0 & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
0 & 0 & \cdots & 2^l n & 0 & 0 \\
2^l \alpha_0 & 2^l \alpha_1 & \cdots & 2^l \alpha_{m-1} & 1 & 0 \\
2^l u_0 & 2^l u_1 & \cdots & 2^l u_{m-1} & 0 & n
\end{pmatrix}$$

#### Matrix Structure:
- **Rows $0$ to $m-1$ ($m$ rows):** Diagonal scaled modular multipliers $2^l n$.
- **Row $m$ ($1$ row):** Scaled HNP multipliers $2^l \alpha_i$, with $1$ at index $m$ and $0$ at index $m+1$.
- **Row $m+1$ ($1$ row):** Scaled target constants $2^l u_i$, with $0$ at index $m$ and $n$ at index $m+1$.
- **Total Rows = $m + 2$. Total Columns = $m + 2$. Dimension $D = m + 2$.**

### 8.3 The Planted Target Vector $v$
Consider the integer coefficient vector:
$$C = (c_0, c_1, \dots, c_{m-1}, d, -1) \in \mathbb{Z}^{m+2}$$
Multiplying $C$ by the matrix $M$:
$$v = C \cdot M$$
For column $i \in [0, m-1]$:
$$v[i] = c_i (2^l n) + d (2^l \alpha_i) - 1 (2^l u_i) = 2^l (c_i n + \alpha_i d - u_i) = 2^l e_i$$
For column $m$:
$$v[m] = c_0(0) + \dots + d(1) - 1(0) = d$$
For column $m+1$:
$$v[m+1] = c_0(0) + \dots + d(0) - 1(n) = -n$$

Therefore, the target vector is:
$$\mathbf{v = \left( 2^l e_0,\, 2^l e_1,\, \dots,\, 2^l e_{m-1},\, d,\, -n \right)}$$

### 8.4 Target Vector Norm
The squared Euclidean norm of $v$ is:
$$\|v\|^2 = \sum_{i=0}^{m-1} (2^l e_i)^2 + d^2 + (-n)^2$$
Since $|e_i| \le B/2 = 2^{256-l-1}$, the scaled error is:
$$|2^l e_i| \le 2^l \cdot 2^{256-l-1} = 2^{255}$$
Furthermore, $d < n \approx 2^{256}$ and $n \approx 2^{256}$.
Each of the $m+2$ coordinates is bounded by $\approx 2^{256}$.
Therefore:
$$\|v\| \approx \sqrt{(m + 2)} \cdot 2^{255} \implies \log_2 \|v\| \approx 256.0 + 0.5 \log_2(m + 2) \text{ bits}$$

---

## 9. Lattice Reduction: LLL and BKZ Algorithms

### 9.1 The Shortest Vector Problem (SVP)
Given a lattice basis $M$, find the non-zero vector $v \in \mathcal{L}$ that minimizes $\|v\|$. In general lattices, exact SVP is NP-hard under randomized reductions. We therefore use polynomial- or quasi-polynomial-time approximation algorithms.

### 9.2 The Lenstra-Lenstra-Lovász (LLL) Algorithm
Introduced in 1982 by Arjen Lenstra, Hendrik Lenstra, and László Lovász.
- **Mechanism:** Operates on the Gram-Schmidt orthogonalization $b_i^*$ of the basis vectors. It repeatedly performs two operations:
  1. *Size reduction:* Subtracts integer multiples of $b_j$ from $b_i$ ($j < i$) to ensure Gram-Schmidt coefficients $|\mu_{i,j}| \le 0.5$.
  2. *Lovász swap condition:* Swaps adjacent vectors $b_i, b_{i-1}$ if:
     $$\delta \|b_{i-1}^*\|^2 > \|b_i^* + \mu_{i,i-1} b_{i-1}^*\|^2 \quad (\delta \in (0.25, 1], \text{ standard } \delta = 0.99)$$
- **Complexity:** Polynomial time $O(D^4 \log B)$ where $D$ is dimension and $B$ is coordinate bit size.
- **Approximation Guarantee:** LLL guarantees that the first vector $b_0$ satisfies:
  $$\|b_0\| \le 2^{(D-1)/2} \lambda_1(\mathcal{L})$$
  In practice, LLL behaves much better than its worst-case bound, exhibiting an empirical approximation factor of $\approx (1.02)^D$.

### 9.3 The Block Korkine-Zolotarev (BKZ) Algorithm
Introduced by Schnorr and Euchner (1991).
- **Mechanism:** Generalizes LLL by operating on blocks of size $\beta \ge 2$. While LLL solves SVP on 2-dimensional projections, BKZ calls an exact SVP enumeration subroutine on $\beta$-dimensional projected sub-lattices.
- **Block Size Trade-Off:**
  - $\beta = 2$: Equivalent to LLL ($O(D^4)$ polynomial time).
  - $\beta = 20$ (NonceGuard's Phase 2B pilot): Stronger basis reduction. Runtime increases moderately ($1.5\text{--}4.5\text{s}$ vs $0.5\text{s}$ for LLL).
  - $\beta \ge 50$: Exponential runtime $2^{O(\beta \log \beta)}$; inaccessible for live interactive use.

---

## 10. Gaussian Heuristic & Diagnostic Measures

### 10.1 The Gaussian Heuristic (GH)
The Gaussian Heuristic estimates the expected length of the shortest non-zero vector in a random $D$-dimensional lattice of determinant $\det(\mathcal{L})$:
$$\text{GH}(\mathcal{L}) = \frac{\Gamma(D/2 + 1)^{1/D}}{\sqrt{\pi}} \cdot (\det \mathcal{L})^{1/D}$$
In logarithmic form:
$$\log_2 \text{GH} = \frac{1}{D} \log_2(\det \mathcal{L}) + \log_2 \left( \frac{\Gamma(D/2 + 1)^{1/D}}{\sqrt{\pi}} \right)$$

### 10.2 Determinant Calculation for NonceGuard's Lattice
Because $M$ is lower-triangular, its determinant is the product of its diagonal elements:
$$\det(M) = (2^l n)^m \cdot 1 \cdot n = 2^{m \cdot l} \cdot n^{m+1}$$
$$\log_2 \det(M) = m \cdot l + (m + 1) \log_2(n) \approx m \cdot l + (m + 1) \cdot 256.0$$

### 10.3 The Gaussian Heuristic Gap ($\Delta_{\text{GH}}$)
The difference between the expected random shortest vector and our planted target vector:
$$\Delta_{\text{GH}} = \log_2 \text{GH} - \log_2 \|v\|$$
- $\Delta_{\text{GH}} > 0$: The planted target vector $v$ is geometrically shorter than random lattice vectors. The lattice has an unusually short vector.
- $\Delta_{\text{GH}} < 0$: Random vectors are shorter than $v$. The planted vector is buried in the lattice geometry.

### 10.4 The LLL Margin
LLL can only find vectors within its empirical approximation factor of $\approx (1.02)^D$.
In logarithmic form, $\log_2(1.02) \approx 0.0286$ bits per dimension:
$$\text{Margin}_{\text{LLL}} = \Delta_{\text{GH}} - 0.0286 \cdot D$$
- $\text{Margin}_{\text{LLL}} > 0$: Strong theoretical expectation of recovery via LLL.
- $\text{Margin}_{\text{LLL}} < 0$: LLL may stop before finding $v$; stronger reduction (BKZ) or more signatures may be required.

> **CRITICAL SCIENTIFIC CAVEAT:** A positive Gaussian Heuristic gap or LLL margin is an average-case heuristic, not a theorem. In structured lattices, boundary cases can succeed even with slightly negative margins if secondary basis vectors yield the key, while positive-gap instances can fail if LLL gets trapped in a local minimum.

---

## 11. Research Architecture & Implementation Mapping

```
                                  NONCEGUARD SYSTEM ARCHITECTURE
                                                │
         ┌──────────────────────────────────────┴──────────────────────────────────────┐
         ▼                                                                             ▼
┌─────────────────────────────────┐                                           ┌─────────────────────────────────┐
│     SageMath / Python Engine    │                                           │      Static React Showcase      │
│  (Cryptographic Implementation) │                                           │   (Visualization & Education)   │
├─────────────────────────────────┤                                           ├─────────────────────────────────┤
│ • src/ecdsa/signer.py           │                                           │ • src/App.tsx (Mode Switch)     │
│ • src/leakage/generator.py      │                                           │ • src/components/Overview.tsx   │
│ • src/hnp/equations.py          │                                           │ • src/components/Phase2A...     │
│ • src/lattice/constructor.py    │ ──── Precomputed Datasets (CSV / JSON) ─> │ • src/components/LllBkz...      │
│ • src/attacks/baseline.py       │                                           │ • src/components/Replication... │
│ • experiments/phase2a/          │                                           │ • src/components/Noisy...       │
│ • experiments/phase2b/          │                                           │ • src/components/DemoLauncher   │
│ • experiments/noisy_leakage/    │ <─── Live REST API (/api/demo/run) ────── │ • src/components/MathExplainer  │
│ • experiments/demo/run_custom...│                                           │ • src/components/VivaPrepPanel  │
└─────────────────────────────────┘                                           └─────────────────────────────────┘
```

### Complete Source File Mapping

| Architecture Stage | Source File | Exact Responsibility |
| :--- | :--- | :--- |
| **Curve & Signing** | `src/ecdsa/signer.py` | secp256k1 curve parameters, key generation, ECDSA signing, modular arithmetic. |
| **Leakage Generation** | `src/leakage/generator.py` | Extracts $l$ MSBs or LSBs from secret nonce $k$. |
| **HNP Equations** | `src/hnp/equations.py` | Computes $\alpha_i = s^{-1} r \pmod n$ and shifted target $u_i = (t_i + B/2) \pmod n$. |
| **Lattice Construction** | `src/lattice/constructor.py` | Assembles the $(m+2) \times (m+2)$ Kannan basis matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$. |
| **Baseline Reduction** | `src/attacks/baseline.py` | Executes FPLLL `M.LLL()`, extracts candidates, verifies $[d_{\text{cand}}]G == Q$. |
| **Phase 2A Runner** | `experiments/runners/phase2a_full_grid.py` | Runs the $5 \times 5$ grid (250 trials), logs to `phase2a_full.csv`. |
| **Phase 2B Pilot** | `experiments/phase2b/pilot_runner.py` | Runs paired LLL and BKZ-20 reductions on 68 instances, logs to `phase2b_pilot_runs.csv`. |
| **External Benchmark** | `experiments/diagnostics/external_replication.py` | Runs 100 trials comparing against Breitner & Heninger (2019). |
| **Noisy Extension** | `experiments/noisy_leakage/run_experiment.py`<br>`model.py`, `estimator.py`, `variable_lattice.py` | Simulates Gaussian timing jitter, Bayesian posterior estimation, variable-bound lattices. |
| **Live Demo Runner** | `experiments/demo/run_custom_demo.py` | Parameterized runner ($l \in [3, 128], m \in [2, 100]$, seed) with strict validation. |
| **Local Showcase Server** | `showcase/serve.py` | Python HTTP server on `127.0.0.1:8000`, safe subprocess execution, timeout gating. |
| **Data Export Script** | `showcase/scripts/build_data.py` | Converts experimental CSVs into validated static JSON files in `showcase/public/data/`. |

---

## 12. Phase 2A Baseline: Experimental Design & Findings

### 12.1 Experimental Protocol & Verified Success Criterion
- **Curve:** secp256k1 ($n \approx 2^{256}$).
- **Leakage Parameter $l$:** $\{3, 4, 5, 6, 8\}$ bits MSB.
- **Signature Count $m$:** $\{10, 20, 30, 40, 50\}$ signatures.
- **Grid Size:** $5 \times 5 = 25$ parameter configurations.
- **Trials per Cell:** 10 independent trials with distinct PRNG seeds ($N = 250$ total runs).
- **Algorithm:** Polynomial-time LLL ($\delta = 0.99$).
- **Success Criterion (Strictly Enforced):**
  - **Schema & Semantics of `phase2a_full.csv`:**
    - `candidate_count`: Integer count of potential private key candidates extracted from basis rows satisfying $v[m+1] = \pm n$.
    - `recovered_key_match`: Boolean verifying whether the extracted candidate equals the ground-truth secret key ($d_{\text{cand}} == d$).
    - `recovery_verified`: Strict conjunction `succ and recovered_key_match`, where `succ` requires $[d_{\text{cand}}]G == Q$.
    - `success`: Defined strictly as `recovery_verified`.
  - **Zero Discrepancies:** All 250 rows in `phase2a_full.csv` satisfy `success == recovery_verified == recovered_key_match` identically (0 mismatches).
  - **Candidate Extraction vs. Verified Recovery:** In all 228 failed trials, candidate vectors were extracted ($candidate\_count = 1$) due to the algebraic structure of the basis, but every candidate failed curve point verification ($[d_{\text{cand}}]G \neq Q$). These were strictly recorded as failures (`success = False`).
  - **Verified Result Count:** The reported **22 / 250 (8.8%)** figure strictly counts cryptographically verified key recoveries, not candidate extractions.

### 12.2 Exact Audited Results Grid (from `phase2a_full.csv`)

| Leaked Bits ($l$) | $m = 10$ | $m = 20$ | $m = 30$ | $m = 40$ | $m = 50$ | Row Total | Row Success % |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **3 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 50 | 0.0% |
| **4 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 50 | 0.0% |
| **5 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 50 | 0.0% |
| **6 bits** | 0 / 10 | 0 / 10 | 0 / 10 | 0 / 10 | **2 / 10** | 2 / 50 | 4.0% |
| **8 bits** | 0 / 10 | 0 / 10 | 0 / 10 | **10 / 10** | **10 / 10** | 20 / 50 | 40.0% |
| **Col Total** | 0 / 50 | 0 / 50 | 0 / 50 | 10 / 50 | 12 / 50 | **22 / 250** | **8.8%** |

### 12.3 Scientific Findings & Boundary Behavior
1. **The $l=8$ bits Cliff:** At $l=8$ bits and $m \ge 40$ signatures, recovery jumps abruptly to 100% (Wilson 95% CI: $[72.2\%, 100\%]$). Here, total information load $\rho_{\text{info}} = 40 \times 8 / 256 = 1.25 \ge 1.0$, and the Gaussian Heuristic gap is strongly positive (+1.07 bits).
2. **The $l=6$ bits Transition:** At $l=6, m=50$ ($\rho_{\text{info}} = 1.172$), recovery is 20% (2/10). This marks the boundary zone where LLL occasionally finds the vector, but usually gets trapped.
3. **Sub-threshold Infeasibility:** For $l \le 5$ bits, recovery is 0% across all tested signature counts ($m \le 50$) under polynomial LLL. Even at $l=5, m=50$, total leaked bits are $250 < 256$ ($\rho_{\text{info}} = 0.977 < 1.0$), making recovery information-theoretically impossible.

---

## 13. Phase 2B Pilot: LLL versus BKZ-20 Comparison

### 13.1 Purpose & Paired Experimental Design
To determine whether stronger lattice reduction can recover private keys in the difficult boundary region ($l=6\text{--}7$ bits) where LLL fails, Phase 2B evaluates Block Korkine-Zolotarev reduction with block size $\beta = 20$.
- **Design:** Paired execution on identical synthetic ECDSA instances (same private key, messages, and nonces).
- **Total Runs in `phase2b_pilot_runs.csv`:** 205 runs (69 LLL, 68 BKZ-10, 68 BKZ-20).
- **Unique Instances:** 69.
- **Complete Paired Instances (LLL and BKZ-20):** Exactly 68 instances.
- **Incomplete Instance:** Instance `433600afc582718d88fbdd723c3643e60c933b08500ccb765455ed7c0a73445d` ran LLL (`success=False`) but did not execute BKZ-20. It is excluded from the paired denominator.

### 13.2 Exact Paired Outcomes Matrix ($N = 68$)

| Paired Outcome Category | Count | Percentage ($N=68$) | Scientific Meaning |
| :--- | :---: | :---: | :--- |
| **Both Succeeded (LLL $\land$ BKZ-20)** | 14 | **20.6%** | Easiest instances; polynomial LLL was already sufficient. |
| **BKZ-20 Only (BKZ-20 $\land \neg$LLL)** | 35 | **51.5%** | **The BKZ Advantage:** Block reduction recovered the key where LLL failed. |
| **LLL Only (LLL $\land \neg$BKZ-20)** | 0 | **0.0%** | Confirms BKZ-20 never degraded a basis that LLL could solve. |
| **Neither Succeeded ($\neg$LLL $\land \neg$BKZ-20)** | 19 | **27.9%** | Severe boundary instances requiring $\beta > 20$ or more signatures. |
| **Total Complete Pairs** | **68** | **100.0%** | Strictly paired denominator. |

### 13.3 Runtime & Complexity Trade-Off
- **LLL Runtime:** Average $\approx 0.52$ seconds per instance ($D = 52$).
- **BKZ-20 Runtime:** Average $\approx 2.45$ seconds per instance ($D = 52$), ranging from $1.2$s to $4.8$s.
- **Caveat:** The observed 51.5% recovery advantage is an **empirical finding on 68 boundary-focused instances**, not a universal mathematical guarantee across all lattice dimensions.

---

## 14. Phase 2B External Benchmark: Comparison Against Published Literature

### 14.1 Motivation & Reference Research
NonceGuard benchmarks its Kannan formulation against published results from Breitner and Heninger (*Biased Nonce Sense*, Financial Cryptography 2019, Section 4.5, Table 1).

### 14.2 Exact Audited Results Table (`phase2b_external_replication.csv`)

| Leakage ($l$) | Signatures ($m$) | NonceGuard Dim ($D$) | B&H Published Dim | NonceGuard Observed | B&H Published | Alignment Status |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **128 bits** | 2 | 4 | 3 | **16 / 20 (80.0%)** | ~75% | Consistent ($+5.0\%$) |
| **86 bits** | 3 | 5 | 4 | **17 / 20 (85.0%)** | ~95% | Consistent ($-10.0\%$) |
| **66 bits** | 4 | 6 | 5 | **20 / 20 (100.0%)** | 100% | Exact match |
| **14 bits** | 20 | 22 | 21 | **20 / 20 (100.0%)** | 100% | Exact match |
| **8 bits** | 40 | 42 | 41 | **20 / 20 (100.0%)** | 100%* | Exact match |
| **Overall Total** | — | — | — | **93 / 100 (93.0%)** | — | High empirical consistency |

*\*Note on published rates:* The 100% figure for $l=8, m=40$ reflects Breitner & Heninger's reported 40-signature empirical test.

### 14.3 Methodological Distinctions: Formulations & Experimental Procedures
To preserve strict academic accuracy, this comparison must be distinguished from an identical software reproduction:
1. **Lattice Formulation Difference (SVP $D=m+2$ vs CVP $D=m+1$):**
   - **Breitner & Heninger (2019):** Eliminates the private key scalar $d$ by pairing adjacent equations, constructing an $(m+1) \times (m+1)$ Closest Vector Problem (CVP) lattice solved with Babai's Nearest Plane.
   - **NonceGuard:** Implements Kannan's $(m+2) \times (m+2)$ Shortest Vector Problem (SVP) embedding, retaining $d$ as an explicit basis coordinate in row $m$ and reducing via LLL / BKZ.
2. **Experimental Procedures Difference:**
   - Independent PRNG seeds, distinct programming language stacks (Python / SageMath / FPLLL vs. original C++ tooling), and sample allocations.
3. **Scientific Conclusion:** This evaluation represents a **comparison against selected published benchmark configurations**, confirming that both formulations observe the same underlying information-theoretic recovery thresholds on secp256k1.

---

## 15. Noisy Timing-Leakage Extension

### 15.1 Physical Timing Leakage Model
In hardware devices without constant-time scalar multiplication (e.g. Montgomery ladder or scalar blinding), the execution duration $T$ correlates with the bit-length of the nonce $k$:
$$T = \text{base} + t_{\text{iter}} \cdot \text{bit\_length}(k) + \varepsilon, \quad \varepsilon \sim \mathcal{N}(0, \sigma^2)$$
- $t_{\text{iter}} = 10.0\,\mu\text{s}$ per bit.
- $\sigma \in \{0.0, 2.5, 5.0, 10.0\}\,\mu\text{s}$ Gaussian jitter.
- Noise Ratio:
  $$\rho_{\text{noise}} = \frac{\sigma}{t_{\text{iter}}} \in \{0.00, 0.25, 0.50, 1.00\}$$

### 15.2 Minerva-Inspired Bayesian Estimator
The estimator ranks observations by execution duration and applies a Bayesian posterior model to estimate the number of leading zero bits $\hat{l}_i$. It computes individual bounds:
$$B_i = 2^{256 - \hat{l}_i}$$
In the variable-bound lattice, rows are weighted by:
$$W_i = \left\lfloor \frac{2^{256}}{B_i} \right\rfloor$$
This scales up the coordinates of signatures with higher confidence (more leading zeros).

### 15.3 Exact Audited Results Table (`noisy_leakage_runs.csv`)

| Noise Condition | Jitter ($\sigma$) | Noise Ratio ($\rho_{\text{noise}}$) | Candidate Pool ($N_{\text{pool}}$) | Selected ($m$) | Verified Recovery | Success % |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Zero-Noise Baseline** | $0.0\,\mu\text{s}$ | $0.00$ | 50 | 40 | **10 / 10** | **100.0%** |
| **Low Noise** | $2.5\,\mu\text{s}$ | $0.25$ | 50 | 40 | **10 / 10** | **100.0%** |
| **Moderate Noise** | $5.0\,\mu\text{s}$ | $0.50$ | 52 | 42 | **10 / 10** | **100.0%** |
| **Challenging Noise** | $10.0\,\mu\text{s}$ | $1.00$ | 54 | 44 | **6 / 10** | **60.0%** |
| **Aggregate Total** | — | — | — | — | **36 / 40** | **90.0%** |

### 15.4 Methodological Disclosures & Documented Limitations
1. **Conditional Candidate-Pool Sampling:** Each trial generates a candidate pool of size $N_{\text{pool}} = m + 10$ ($50\text{--}54$ signatures) that are pre-filtered to have leading zeros ($k < 2^{248}$). It does not simulate drawing from an unconstrained observation pool of $\approx 25{,}000$ signatures as in a full Minerva attack.
2. **Prior Distribution Mismatch:** The Bayesian estimator assumes a natural geometric distribution $P(L=l) = 2^{-l}$, whereas the synthetic candidate generator draws short nonces with higher conditional probability. This mismatch is documented as a theoretical limitation.
3. **Hardware Status:** No physical oscilloscope or electromagnetic measurements were collected; all timing data is synthetically modeled.
4. **Labeling:** The section is accurately titled **"Noisy Timing Leakage — Experimental Extension"** with badge **"Experimental · Partially Validated"**.

---

## 16. Cryptographic Verification Criterion

### 16.1 Extraction vs. Recovery
In lattice cryptanalysis, extracting a candidate scalar $d_{\text{cand}}$ from a reduced basis row does **not** constitute key recovery.
- An LLL-reduced basis often contains vectors where row components are non-zero integers that fail to satisfy the curve equation.
- Multiple candidates may emerge from different basis rows.

### 16.2 The Curve Verification Equation
Every candidate private key $d_{\text{cand}}$ is subjected to elliptic curve scalar multiplication:
$$[d_{\text{cand}}]G \stackrel{?}{=} Q$$
- **Verification PASS:** If $[d_{\text{cand}}]G == Q$, the private key is mathematically identical to the signer's private key. The attack is declared a verified success.
- **Verification FAIL:** If no row satisfies $[d_{\text{cand}}]G == Q$, the result is declared a recovery failure (`success = False`).

### 16.3 Secret Quarantine
To ensure scientific and implementation safety:
- Private keys ($d$) and ephemeral nonces ($k$) are **strictly quarantined**.
- Zero private keys or secret nonces appear in frontend UI displays, API responses, log outputs, or saved experiment records.

---

## 17. Frontend Architecture & Research Lab Interface

### 17.1 Dual-Mode Information Architecture
The frontend features a persistent mode switcher (stored in `localStorage`):
- **Guided Mode:** Designed for non-specialists. Each section answers five plain-English core questions:
  1. *What are we investigating?*
  2. *What did we implement?*
  3. *What did the experiment actually show?*
  4. *Why does the result matter?*
  5. *What limitations should the reader understand?*
  Includes progressive disclosure cards: *Understand the mathematics*, *View experimental details*, *Inspect the implementation*, *View scientific limitations*.
- **Technical Mode:** Exposes complete mathematical matrices, Kannan basis vectors, HNP transformations, algorithm parameters, dataset provenance, and CLI commands.

### 17.2 The 8 Major Application Sections

1. **1. Overview:** Project rationale, ECDSA vulnerabilities, research pillars, and verification summary.
2. **2. Baseline Recovery (Phase 2A):** Interactive heatmap of the $5 \times 5$ grid (250 runs, 22 recoveries), Wilson confidence intervals.
3. **3. LLL vs BKZ Comparison (Phase 2B):** Paired matrix on 68 instances, 51.5% BKZ advantage, runtime analysis.
4. **4. External Benchmark Comparison:** Breitner & Heninger comparison across 5 configurations (100 trials, 93 recoveries).
5. **5. Live Demonstration:** Deterministic presets ("Replay Successful Case", "Replay Failed-Recovery Case") plus Interactive Custom Experiment.
6. **6. Attack Pipeline:** 5-stage architectural walkthrough from key generation to verification with KaTeX equation explainers.
7. **7. Noisy Timing Leakage — Experimental Extension:** 4-condition timing jitter analysis (40 trials, 36 recoveries), Minerva disclosures.
8. **8. Methods, Reproducibility & Scientific Boundaries:** Gaussian Heuristic equations, notation separation, threats to validity.

### 17.3 Interactive Custom Experiment Facility
- **Supported Parameters:**
  - Leaked Bits ($l$): $3 \le l \le 128$.
  - Signatures ($m$): $2 \le m \le 100$.
  - Random Seed: $0 \le \text{seed} \le 2^{32} - 1$ (with PRNG generator button).
  - Reduction Algorithm: LLL (FPLLL / SageMath).
- **Execution Path:** The browser sends `POST /api/demo/run?case_id=custom&l=...&m=...&seed=...` to `showcase/serve.py`. The server validates parameters, invokes `experiments/demo/run_custom_demo.py` via Python/SageMath with a 35s timeout, verifies $[d_{\text{cand}}]G == Q$, and returns a structured JSON summary without leaking secrets.

---

## 18. Summary of Key Findings & Scientific Interpretation

| Research Track | Exact Sample Size | Verified Recoveries | Key Scientific Finding | Presentation Talk Line |
| :--- | :---: | :---: | :--- | :--- |
| **Phase 2A Baseline** | 250 trials across 25 cells | 22 / 250 (8.8%) | Sharp phase transition: 0% recovery for $l \le 5$ bits; 100% recovery for $l=8, m \ge 40$. | *"We observed an empirical cliff: 8 bits of leakage allows 100% recovery with 40 signatures, while 5 bits remains completely unrecoverable under LLL."* |
| **Phase 2B Pilot** | 68 complete paired runs | BKZ-20: 49/68 (72.1%)<br>LLL: 14/68 (20.6%) | BKZ-20 achieved a 51.5% margin advantage (35 instances) over LLL in the boundary zone. | *"On 68 boundary instances, BKZ-20 recovered the key in over half the cases where polynomial LLL failed, demonstrating the power of block reduction."* |
| **External Benchmark Comparison** | 100 trials across 5 configurations | 93 / 100 (93.0%) | Evaluated against selected Breitner & Heninger benchmark configurations using an SVP Kannan formulation ($D=m+2$) rather than published CVP ($D=m+1$). | *"Our SVP Kannan formulation observed 93% overall alignment with Breitner and Heninger's published CVP recovery rates across five benchmark configurations."* |
| **Noisy Extension** | 40 trials across 4 noise ratios | 36 / 40 (90.0%) | Minerva-inspired Bayesian weighting maintained 100% recovery up to $\sigma = 5.0\mu\text{s}$ ($\rho_{\text{noise}}=0.50$). | *"Under synthetic Gaussian jitter, our Bayesian estimator maintained verified key recovery up to noise ratios of 0.50, degrading to 60% at ratio 1.0."* |

---

## 19. Methodological Limitations & Threats to Validity

> [!IMPORTANT]
> **Scientific Boundary Disclosure:** Documenting and disclosing the following limitations in the project report clarifies the empirical boundaries of our research, but does **not** resolve the underlying scientific limitations. They remain open research frontiers.

1. **Synthetic Data Generation:** All signatures, keys, and timing delays are generated using Python/SageMath PRNGs. No physical hardware electromagnetic or power traces were analyzed.
2. **Conditional Candidate-Pool Design:** In the noisy-leakage extension, candidate pools of $N_{\text{pool}} = m + 10$ ($50\text{--}54$ signatures) were pre-filtered with short nonces, rather than collecting $\approx 25{,}000$ raw unconstrained signatures as in physical Minerva attacks.
3. **Bayesian Prior Mismatch:** The estimator assumes a geometric distribution $P(L=l) = 2^{-l}$, but candidates were generated with higher conditional short-nonce frequency.
4. **Heuristic Non-Guarantee:** Positive Gaussian Heuristic gap and LLL margin are heuristic expectations, not mathematical guarantees of recovery.
5. **Pilot Scope Caveat:** The 51.5% BKZ advantage is an empirical finding on 68 boundary-focused instances ($l=6\text{--}7$ bits, $m=30\text{--}50$), not a universal theorem across all cryptographic groups.
6. **Curve Specificity:** Experiments exclusively evaluated secp256k1; findings should not be assumed identical on Edwards curves (Ed25519) or different prime orders without empirical re-testing.

---

## 20. Research Contributions, Boundaries & Novelty

### A. Established Contributions (Prior Research)
- ECDSA signature scheme (Vanstone, Johnson, Menezes, 1990s).
- Hidden Number Problem (Boneh & Venkatesan, 1996).
- Kannan's embedding technique for inhomogeneous lattice problems (Kannan, 1987).
- LLL algorithm (Lenstra, Lenstra, Lovász, 1982).
- BKZ algorithm (Schnorr & Euchner, 1991).
- Exact MSB cryptocurrency attacks (Breitner & Heninger, 2019).
- Minerva timing attacks on ECDSA hardware (Jančár et al., 2020).

### B. What NonceGuard Implemented and Measured
- Complete, reproducible Python/SageMath implementation of secp256k1 HNP Kannan embedding ($D = m + 2$).
- Empirical mapping of the 250-trial Phase 2A recovery grid across $l \in [3, 8]$ and $m \in [10, 50]$.
- Paired comparison of LLL vs BKZ-20 across 68 boundary instances, quantifying the 51.5% recovery delta.
- Comparison against selected published benchmark configurations from Breitner & Heninger (100 trials, 93 recoveries), evaluating cross-formulation behavior (SVP vs CVP).
- Experimental extension testing Bayesian order-statistic bound estimation under 4 synthetic Gaussian jitter regimes.
- Interactive research laboratory with persistent Guided/Technical modes and live custom experiment generation.
- Strict cryptographic verification ($[d_{\text{cand}}]G == Q$) and secret key quarantine.

### C. What Remains Hypothesized or Proposed Future Work
- Physical acquisition of side-channel traces from production smartcards or hardware wallets.
- Simulating unconstrained observation pools ($N_{\text{obs}} \approx 25{,}000$) to eliminate conditional candidate pre-filtering.
- Higher-order block reduction ($\beta \ge 40$) and lattice sieving (Gao et al., 2024).

### Safe Novelty Statement
> "NonceGuard provides a verified empirical mapping of the lattice recovery boundary for secp256k1 ECDSA under partial nonce leakage. Its primary contributions are a controlled baseline evaluation across 250 trials, an empirical demonstration of a 51.5% recovery advantage for BKZ-20 over LLL on 68 paired boundary instances, a comparison against selected published benchmark configurations from Breitner & Heninger using an SVP Kannan embedding, and an interactive research tool that bridges theoretical lattice cryptanalysis with accessible visual demonstration."

### Claims the Student Must NEVER Make:
- ❌ *"We invented a new cryptographic attack on ECDSA."* (We implemented established HNP lattice attacks).
- ❌ *"We proved that BKZ is always 51.5% better than LLL."* (It is an empirical finding on 68 boundary instances).
- ❌ *"We reproduced the Minerva attack exactly."* (Minerva extracted physical smartcard keys; we tested a synthetic timing model).
- ❌ *"Positive Gaussian Heuristic gap guarantees recovery."* (It is a heuristic expectation; boundary instances vary).
- ❌ *"Our attack breaks all cryptocurrency wallets."* (It only applies if nonces leak systematic bits).

---

## 21. Demonstration Runbook & Troubleshooting

### Launching the Application
```bash
# 1. Ensure working directory is repository root:
cd /Users/prikshit/Documents/NonceGuard

# 2. Launch production server on loopback port 8000:
python3 showcase/serve.py --no-browser --port 8000

# 3. Access in web browser:
open http://127.0.0.1:8000/
```

### Live Demonstration Sequence
1. **Mode Demonstration:** Toggle the persistent **Guided Mode / Technical Mode** switch in the left rail. Point out how Guided Mode answers the 5 core questions in plain English, while Technical Mode exposes the Kannan matrices.
2. **Deterministic Presets:**
   - Click **5. Live Demonstration**.
   - Click **Replay Successful Case** ($l=8, m=40, \text{seed}=7300$). Show that LLL completes in $\approx 0.4\text{s}$, isolates the candidate, and passes $[d_{\text{cand}}]G == Q$.
   - Click **Replay Failed-Recovery Case** ($l=5, m=50, \text{seed}=5400$). Explain that because $m \cdot l = 250 < 256$ ($\rho_{\text{info}} = 0.977$), recovery fails, demonstrating that failed recovery is a valid scientific outcome.
3. **Interactive Custom Experiment:**
   - Select the **Interactive Custom Experiment** tab.
   - Set $l = 7$ bits, $m = 40$ signatures, click **Generate New Seed**, and select **Run Custom Experiment**.
   - Point out that the server validates parameters, generates synthetic signatures, executes real `M.LLL()` in SageMath, and cryptographically checks $[d_{\text{cand}}]G == Q$.
4. **Noisy Extension:**
   - Navigate to **7. Noisy Timing Leakage**.
   - Explain the 4 noise conditions and highlight the methodological disclosures regarding candidate filtering.
5. **Key Concepts & Questions:**
   - Open the **Key Concepts & Questions** accordion at the bottom of the view and walk through a representative question.

### Troubleshooting Port Conflicts
If port 8000 is occupied:
```bash
lsof -i :8000
kill -9 <PID>
# Or specify alternative port:
python3 showcase/serve.py --port 8080
```

---

## 22. Presentation Talk Tracks

### 30-Second Script
> "Good morning. My project is NonceGuard, an empirical research lab studying lattice attacks on ECDSA signatures on the secp256k1 curve. ECDSA requires a unique, secret nonce for every signature. While complete nonce reuse catastrophically leaks the private key, even leaking a few bits turns key recovery into a Hidden Number Problem. We construct integer lattices using Kannan's $(m+2)$-dimensional embedding, evaluate LLL and BKZ-20 reduction across over 500 experimental trials, benchmark against published literature, and provide an interactive demonstration of live private key recovery."

### Two-Minute Script
> "In cryptocurrency protocols like Bitcoin and Ethereum, digital signatures are created using ECDSA over secp256k1. Every signature uses an ephemeral secret nonce $k$. If an implementation leaks even a few bits of $k$ through timing or power side channels, the signer's long-term private key is threatened.
>
> In NonceGuard, we investigate this vulnerability through three empirical phases. First, we convert signature equations into the Hidden Number Problem and construct an $(m+2)$-dimensional integer lattice using Kannan's embedding technique. In Phase 2A, across 250 baseline trials, we map the recovery boundary, discovering an empirical transition cliff: 8 bits of leakage allows 100% recovery with 40 signatures, while 5 bits or fewer is completely unrecoverable under LLL.
>
> In Phase 2B, we evaluate Block Korkine-Zolotarev (BKZ) reduction with block size 20 on 68 boundary instances where LLL fails. We found that BKZ-20 achieved a 51.5% recovery advantage over LLL, recovering the key in 35 instances that polynomial reduction could not solve. We also compared our attack against selected published benchmark configurations from Breitner and Heninger (2019) across 100 trials, achieving 93% recovery fidelity, and evaluated synthetic timing jitter in our noisy-leakage extension.
>
> All recoveries are cryptographically confirmed by public-key equality $[d_{\text{cand}}]G == Q$, and our live research platform allows real-time execution of custom lattice experiments."

### Five-Minute Interactive Demonstration Script
1. **Introduction (1 min):** Open the application at `http://127.0.0.1:8000/`. Show the left navigation rail and switch between **Guided Mode** and **Technical Mode**. *"Notice how Guided Mode frames every section around five core research questions, making the cryptanalysis accessible without hiding scientific caveats."*
2. **Phase 2A Heatmap (1 min):** Click **2. Baseline Recovery**. Show the $5 \times 5$ grid. *"Here we see our 250 baseline trials. Notice that for 3, 4, and 5 bits, recovery is 0%. At 6 bits, 50 signatures, we see our first transition at 20%. But at 8 bits and 40 signatures, recovery jumps to 100%."*
3. **LLL vs BKZ (1 min):** Click **3. LLL vs BKZ Comparison**. Point to the paired matrix. *"On 68 boundary instances, LLL only solved 14 cases. BKZ-20 solved those 14 plus an additional 35 cases—a 51.5% empirical advantage, demonstrating the trade-off between reduction quality and runtime."*
4. **Live Custom Demo (1.5 min):** Click **5. Live Demonstration**. Select the **Interactive Custom Experiment** tab. Set $l=7$ bits and $m=40$ signatures. Click **Run Custom Experiment**. Watch the status indicator change to 'Solving Lattice...' and show the completed ledger. *"Notice that the system executed real LLL reduction in SageMath in 0.5 seconds, extracted the candidate, and verified that $[d_{\text{cand}}]G == Q$."*
5. **Conclusion & Limitations (0.5 min):** Open **8. Methods, Reproducibility & Scientific Boundaries**. *"Our research shows that partial leakage is a practical threat, but we emphasize that our results use synthetic models and do not represent physical hardware acquisitions."*

---

## 23. Alphabetical Technical Glossary

- **BKZ (Block Korkine-Zolotarev):** A blockwise lattice reduction algorithm that generalizes LLL by calling an exact SVP solver on $\beta$-dimensional projected sub-lattices.
- **Bound Coverage:** The proportion of signatures whose secret nonce remainder falls within the estimated interval $[-B/2, B/2]$.
- **Closest Vector Problem (CVP):** The computational problem of finding a lattice vector closest to a given non-lattice target vector.
- **ECDSA (Elliptic Curve Digital Signature Algorithm):** An asymmetric digital signature algorithm based on elliptic-curve scalar multiplication.
- **Gaussian Heuristic (GH):** An asymptotic estimate for the length of the shortest non-zero vector in a random lattice of dimension $D$ and determinant $\det(\mathcal{L})$.
- **Gaussian Heuristic Gap ($\Delta_{\text{GH}}$):** $\log_2(\text{GH}) - \log_2(\|v\|)$. Measures how much shorter the planted target vector is than random lattice vectors.
- **Hidden Number Problem (HNP):** A computational problem introduced by Boneh and Venkatesan (1996) where an attacker recovers a hidden scalar $d$ given linear modular approximations.
- **Information Load ($\rho_{\text{info}}$):** Ratio of total leaked bits to private key length: $\rho_{\text{info}} = (m \cdot l) / 256$.
- **Kannan's Embedding:** A technique that converts an inhomogeneous modular equation system into a homogeneous Shortest Vector Problem by adding basis rows for the target vector and modulus.
- **Lattice:** A discrete additive subgroup of $\mathbb{R}^D$ formed by all integer linear combinations of linearly independent basis vectors.
- **LLL (Lenstra-Lenstra-Lovász):** A polynomial-time ($O(D^4 \log B)$) lattice basis reduction algorithm that produces vectors within a factor of $2^{(D-1)/2}$ of the shortest vector.
- **LLL Margin:** $\Delta_{\text{GH}} - 0.0286 \cdot D$. Heuristic expectation accounting for LLL's empirical approximation factor.
- **Most Significant Bits (MSB):** The highest-order bits of a binary integer.
- **Noise Ratio ($\rho_{\text{noise}}$):** Ratio of timing jitter standard deviation to per-bit iteration duration: $\rho_{\text{noise}} = \sigma / t_{\text{iter}}$.
- **Nonce ($k$):** A "number used once"—the secret ephemeral scalar sampled during each ECDSA signature generation.
- **Public Key ($Q$):** The curve point $Q = [d]G$ corresponding to private key scalar $d$.
- **secp256k1:** The 256-bit Koblitz elliptic curve used in Bitcoin, Ethereum, and NonceGuard ($y^2 \equiv x^3 + 7 \pmod p$).
- **Shortest Vector Problem (SVP):** The problem of finding the non-zero lattice vector with minimal Euclidean norm.
- **Wilson Score Interval:** An asymmetric binomial confidence interval that provides statistically valid coverage even for extreme sample proportions ($0\%$ or $100\%$).

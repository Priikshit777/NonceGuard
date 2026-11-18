# NonceGuard: An Empirical Study of Lattice-Based ECDSA Private-Key Recovery Under Partial and Noisy Nonce Leakage

**Project Executive Summary & Compact Technical Report**  
*Third-Year B.Tech Computer Science and Engineering Mini-Project*  
**Student:** [Student Name] ([Enrollment Number]) | **Guide:** [Faculty Guide Name] | **Institution:** [Institution / University Name]  
**Session:** 2025–2026 | **Repository:** `https://github.com/Priikshit777/NonceGuard` (Commit Freeze: `6f2a4af`)

### 1. Project Overview & Problem Statement
The Elliptic Curve Digital Signature Algorithm (ECDSA) secures modern distributed systems, identity layers, and blockchain networks (such as Bitcoin and Ethereum). While ECDSA is provably secure under the Elliptic Curve Discrete Logarithm Problem (ECDLP), its mathematical structure exhibits extreme vulnerability to side-channel leakage in the per-signature ephemeral scalar (nonce $k$). If even partial information regarding $k$ (e.g., its Most Significant Bits or execution duration) leaks during signature generation, an adversary observing multiple signatures can formulate the linear relationships as an instance of the **Hidden Number Problem (HNP)** and reconstruct the long-term private key ($d$) using integer lattice-reduction algorithms. 

**NonceGuard** is an empirical research platform and software laboratory that implements, benchmarks, and demonstrates lattice-based private-key recovery against ECDSA on secp256k1. Rather than proposing a new cryptographic primitive, NonceGuard provides an audited, reproducible experimental framework evaluating recovery boundaries, comparing polynomial-time LLL against block-wise BKZ-20 reduction, replicating published benchmarks, and characterizing synthetic noisy side-channel measurements.

### 2. Mathematical Formulation & Lattice Embedding
ECDSA operates over the secp256k1 curve ($y^2 \equiv x^3 + 7 \pmod p$, group order $n \approx 2^{256}$). Given private key $d \in_R [1, n-1]$ and public key $Q = [d]G$, signing a message digest $z_i$ produces signature $(r_i, s_i)$ where $r_i = ([k_i]G)_x \bmod n$ and $s_i \equiv k_i^{-1}(z_i + r_i d) \pmod n$. 

Multiplying by $k_i s_i^{-1} \pmod n$ and substituting $t_i \equiv r_i s_i^{-1} \bmod n$ and $u_i \equiv z_i s_i^{-1} \pmod n$ yields the modular HNP relation:

$$k_i \equiv t_i d + u_i \pmod n \iff t_i d + u_i - q_i n = k_i$$

Under the Most Significant Bit (MSB) leakage model, the top $l$ bits of each nonce are known to be zero, bounding the nonces to $|k_i| < B = 2^{256 - l}$. NonceGuard constructs a Kannan Shortest Vector Problem (SVP) basis matrix $M \in \mathbb{Z}^{D \times D}$ of dimension $D = m + 2$ with coordinate scaling $2^l$:

$$M = \begin{pmatrix}
2^l \cdot n & 0 & \cdots & 0 & 0 & 0 \\
0 & 2^l \cdot n & \cdots & 0 & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
0 & 0 & \cdots & 2^l \cdot n & 0 & 0 \\
2^l \cdot t_1 & 2^l \cdot t_2 & \cdots & 2^l \cdot t_m & 2^l & 0 \\
2^l \cdot u_1 & 2^l \cdot u_2 & \cdots & 2^l \cdot u_m & 0 & 2^{256}
\end{pmatrix}$$

The integer coefficient vector $C = (-q_1, \dots, -q_m, d, 1)$ defines the planted lattice vector $\mathbf{v} = C \cdot M$:

$$\mathbf{v} = \begin{pmatrix} 2^l k_1, & 2^l k_2, & \dots, & 2^l k_m, & 2^l d, & 2^{256} \end{pmatrix} \in \mathcal{L}(M)$$

Because $|k_i| < 2^{256-l}$, each coordinate satisfies $|v_j| < 2^{256}$, resulting in an anomalously short vector of Euclidean norm $\|\mathbf{v}\| \approx \sqrt{m+2} \cdot 2^{256}$. Applying basis reduction (LLL or BKZ-20) discovers $\mathbf{v}$ and isolates candidate scalar $d_{\text{cand}} = |w_{m+1}| \cdot 2^{-l} \pmod n$.

**The Cryptographic Verification Gate:** Crucially, lattice reduction frequently isolates short vectors that do not correspond to the private key. NonceGuard routes all candidate vectors through an elliptic-curve point multiplication gate: $[d_{\text{cand}}]G \stackrel{?}{=} Q$. Only candidates that satisfy this equation are accepted as verified recoveries, ensuring zero false-positive classifications.

### 3. System Architecture & Execution Pipeline
NonceGuard is organized into three decoupled layers:
1. **Core Cryptographic Engine (`src/`):** Python and SageMath 10 modules implementing secp256k1 point arithmetic, RFC-compliant signature generation, MSB leakage simulation, HNP formulation, lattice basis construction, and reduction solvers (wrapping FPLLL).
2. **Experimental Suite (`experiments/`):** Automated multi-threaded runners executing parametric grid sweeps, paired algorithm benchmarks, external replications, and synthetic noisy timing simulations with persistent CSV logging.
3. **Interactive Research Dashboard (`showcase/`):** A modern React 19 and TypeScript web interface backed by a local Python server (`serve.py`, port 8000), offering a **Static Research Mode** (instant inspection of 595 historical runs) and a **Live Sandboxed Sandbox** (real-time execution with enforced 35s timeouts).

<div style="page-break-after: always;"></div>

### 4. Empirical Evaluation & Audited Experimental Results
The experimental campaign comprises **595 total executions** across four distinct scientific datasets. All reported metrics were verified directly against raw repository CSV logs:

| Evaluation Phase | Experimental Scope | Sample Size ($N$) | Verified Recoveries | Key Empirical Findings & Metrics |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 2A: Baseline Grid** (`phase2a_full.csv`) | $5 \times 5$ grid: $l \in [3, 8]$ bits, $m \in [10, 50]$ signatures, $D = m+2$ | 250 trials (10 per cell) | **22 / 250 (8.8%)** | **Sharp Phase Transition:** 0% recovery for $l \le 5$; 20% (2/10) at $l=6, m=50$; 100% (20/20) at $l=8, m \ge 40$. All 228 failed trials produced false vectors properly rejected by verification. |
| **Phase 2B: Paired LLL vs. BKZ-20** (`phase2b_pilot_runs.csv`) | Identical boundary instances: $l \in \{6, 7\}$ bits, $m \in [30, 50]$ | 68 complete paired instances | **BKZ-20: 49/68 (72.1%)** vs. **LLL: 14/68 (20.6%)** | **+51.5% BKZ Advantage:** BKZ-20 succeeded on 35 instances where LLL failed. 0 instances favored LLL. Mean runtime: LLL = 0.15s vs. BKZ-20 = 2.85s (19× computational trade-off). |
| **External Benchmark** (`phase2b_external_replication.csv`) | Breitner & Heninger (2019) configs: $l \in [8, 128]$, $m \in [2, 40]$ | 100 trials (20 per config) | **93 / 100 (93.0%)** | **Benchmark Parity:** Observed 80% ($m=2$), 85% ($m=3$), 100% ($m=4, 20, 40$). Reconciled historical 62.5% draft artifact. Kannan SVP ($D=m+2$) matched published CVP ($D=m+1$). |
| **Noisy Timing Extension** (`noisy_leakage_runs.csv`) | Gaussian timing jitter: $\rho_{\text{noise}} = \frac{\sigma}{10\,\mu\text{s}} \in [0.0, 1.0]$ | 40 trials (10 per condition) | **36 / 40 (90.0%)** | **Jitter Resilience:** 100% recovery for $\rho_{\text{noise}} \le 0.50$ ($\sigma \le 5.0\,\mu\text{s}$); declines to 60% at $\rho_{\text{noise}} = 1.00$. Bound satisfaction averaged 99.78% on pre-filtered candidate pools. |

### 5. Metric Demarcation & Theoretical Predictors
* **Information Load ($\rho_{\text{info}} = \frac{ml}{256}$):** Measures algebraic constraint density. When $\rho_{\text{info}} < 1.0$, recovery is information-theoretically impossible; empirical transition requires $\rho_{\text{info}} \ge 1.17$.
* **Noise-to-Signal Ratio ($\rho_{\text{noise}} = \frac{\sigma}{t_{\text{iter}}}$):** Measures physical timing uncertainty in the execution model $T_i = T_{\text{base}} + t_{\text{iter}} B(k_i) + \varepsilon_i$. It is strictly independent of $\rho_{\text{info}}$.
* **Predictive Heuristics:** Gaussian Heuristic gap and LLL margins provide qualitative bounds but fail as deterministic predictors on boundary lattices due to non-random lattice structure.

### 6. Testing, Verification & Quality Assurance
The codebase enforces rigorous software quality standards:
* **Automated Regression Suite:** 22/22 unit and integration tests passing in SageMath (`sage -python -m pytest tests/ -v`, execution time: 43.37s), covering curve point arithmetic, signature verification, algebraic invariants ($\mathbf{v} = C \cdot M$), and candidate extraction.
* **Frontend Verification:** Production build passes with 0 errors and 0 warnings (`npm run build`, 1.55s).
* **Defensive Integrity:** Zero false positives across 595 executions. All keys verified via $[d_{\text{cand}}]G == Q$.

### 7. Limitations & Threats to Validity
1. **Synthetic Observables:** Measurements are simulated numerically; no physical oscilloscopes or smartcards were probed.
2. **Conditional Pool Sampling:** The noisy extension evaluates candidate pools of size $N_{\text{pool}} = m + 10$ pre-filtered with short nonces, rather than unconstrained streams ($N \approx 50{,}000$).
3. **Bayesian Prior Mismatch:** The estimator assumes a geometric prior ($2^{b-256}$) over $[1, n-1]$, whereas the candidate pool was uniform over $[240, 248]$, introducing structural estimation bias.
4. **Scope Boundaries:** Evaluated on secp256k1 and reduction block sizes $\beta \le 20$.

### 8. Engineering Conclusions & Key Recommendations
1. **ECDSA Nonce Hygiene is Critical:** Leaking as few as 8 out of 256 bits across 40 signatures allows commodity PCs to recover private keys in under 200 milliseconds. Cryptographic software must unconditionally adopt **RFC 6979 deterministic nonces** and constant-time scalar point multiplication.
2. **Verification Gates are Mandatory:** Lattice reduction regularly outputs short vectors representing linear combinations of nonces rather than private keys. Cryptanalytic implementations must verify candidates before reporting success.

**Selected References:**  
[1] J. Breitner & N. Heninger, "Biased Nonce Sense," *FC 2019*, Springer, pp. 3–20.  
[2] J. Jančár et al., "Minerva: The Curse of ECDSA Nonces," *IACR ePrint 2020/728*, 2020.  
[3] N. Osaki & N. Kunihiro, "Extended Attacks on ECDSA with Noisy Nonce Leakages," *ICISC 2023*, Springer, 2024.  
[4] D. Boneh & R. Venkatesan, "Hardness of Computing Most Significant Bits," *CRYPTO '96*, Springer, pp. 129–142.  
[5] A. K. Lenstra, H. W. Lenstra, & L. Lovász, "Factoring Polynomials," *Math. Annalen*, vol. 261, pp. 515–534, 1982.

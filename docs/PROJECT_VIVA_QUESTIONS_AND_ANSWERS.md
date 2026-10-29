# NonceGuard: Comprehensive Academic Question Bank & Defense Guide

**Document Purpose:** Exhaustive viva question bank for the NonceGuard project.  
**Audience:** B.Tech Computer Science defense candidate and technical examiners.  
**Structure:** 52 questions across 14 categories with difficulty ratings, short answers, detailed answers, code/paper references, caveats, and honest boundary disclosures.  

---

## Difficulty Legend
- **[Basic]:** Fundamental definitions, cryptographic concepts, and high-level project goals.
- **[Intermediate]:** Mathematical derivations, lattice constructions, empirical findings, and algorithm comparisons.
- **[Technical]:** Deep algebraic properties, lattice heuristics, statistical nuances, source code architecture, and failure modes.

---

## Category 1: Basic Project Understanding

### Q1 [Basic]: What is NonceGuard in plain English?
- **Short Answer:** NonceGuard is an empirical research laboratory and interactive visualization platform that evaluates how partial nonce leakage in secp256k1 ECDSA signatures allows an attacker to recover the signer's private key using lattice reduction.
- **Detailed Answer:** The project implements the full mathematical pipeline: generating synthetic ECDSA signatures, introducing controlled Most Significant Bit (MSB) or noisy timing leakage, formulating the Hidden Number Problem (HNP), constructing an integer lattice using Kannan's $(m+2)$-dimensional embedding, and solving for the private key using LLL and BKZ algorithms. It evaluates these attacks across 250 baseline trials, 68 paired LLL/BKZ boundary instances, 100 benchmark validation trials, and 40 noisy extension trials.
- **Reference:** `src/attacks/baseline.py`, `docs/PROJECT_MASTER_NOTES.md` §1.
- **Caveat:** NonceGuard is an empirical analysis platform and pedagogical tool, not a newly invented cryptanalytic algorithm.

### Q2 [Basic]: What motivated this research?
- **Short Answer:** Real-world cryptographic implementations in hardware wallets, smartcards, and software libraries frequently leak side-channel timing or power information regarding ephemeral signing nonces, threatening financial assets secured by ECDSA.
- **Detailed Answer:** In cryptocurrencies like Bitcoin and Ethereum, private keys control digital assets directly. While developers know that nonce reuse is fatal, many assume that leaking "just a few bits" of a nonce is harmless. NonceGuard demonstrates empirically that leaking as few as 6 to 8 bits allows complete key recovery in under a second on standard commodity hardware.
- **Reference:** Breitner & Heninger (2019), Jančár et al. (Minerva, 2020).
- **Caveat:** The attack only applies if an implementation actually leaks systematic nonce information.

### Q3 [Basic]: What are the main deliverables of your project?
- **Short Answer:** A complete cryptographic implementation in Python/SageMath, a verified empirical benchmark suite ($>450$ recorded runs), an interactive dual-mode web dashboard with a live custom lattice runner, and comprehensive research documentation.
- **Detailed Answer:** The project comprises: (1) core cryptographic modules in `src/`, (2) empirical benchmark datasets in `experiments/results/`, (3) an interactive custom experiment runner (`experiments/demo/run_custom_demo.py`), (4) a static React showcase with Guided Mode and Technical Mode, and (5) verified academic reports.
- **Reference:** `showcase/`, `experiments/`, `src/`.
- **Caveat:** All experimental evidence is based on synthetic secp256k1 instances rather than physical hardware oscilloscope traces.

---

## Category 2: Research Problem & Motivation

### Q4 [Basic]: Why does ECDSA require a nonce for every signature?
- **Short Answer:** The nonce $k$ acts as an ephemeral blinding scalar that masks the long-term private key $d$ in the signature equation $s \equiv k^{-1}(z + r \cdot d) \pmod n$.
- **Detailed Answer:** Without $k$, the signature scalar would be $s \equiv z + r \cdot d \pmod n$, which would allow anyone to compute $d \equiv r^{-1}(s - z) \pmod n$ from a single signature. Randomly sampling $k \in [1, n-1]$ ensures that every signature appears randomized while remaining verifiable via $[s^{-1} z]G + [s^{-1} r]Q = R$.
- **Reference:** `src/ecdsa/signer.py`, SEC 1 v2.0.
- **Caveat:** The nonce must be both unique and uniformly random across all 256 bits.

### Q5 [Intermediate]: Why is partial nonce leakage dangerous even when 248 bits of the nonce remain secret?
- **Short Answer:** Although 248 bits remain unknown per signature, the signer's private key $d$ is constant across all signatures. Each signature provides $l$ bits of linear information about $d$, allowing an attacker to combine constraints across multiple signatures.
- **Detailed Answer:** If each signature leaks $l$ bits, $m$ signatures provide $m \cdot l$ bits of constraint on the 256-bit secret $d$. Once $m \cdot l \ge 256$ ($\rho_{\text{info}} \ge 1.0$), the system of modular inequalities becomes overdetermined and possesses a unique algebraic solution, which lattice reduction can isolate in polynomial time.
- **Reference:** Boneh & Venkatesan (1996), `docs/PROJECT_MASTER_NOTES.md` §6.
- **Caveat:** Reaching $m \cdot l \ge 256$ is necessary but not sufficient; polynomial lattice reduction also requires the lattice geometry to have a distinguishable target vector.

### Q6 [Basic]: What is the difference between nonce reuse and partial nonce leakage?
- **Short Answer:** Nonce reuse uses the exact same nonce twice, allowing deterministic recovery in two signatures via elementary algebra. Partial leakage reveals only a few bits of different nonces, requiring lattice reduction across dozens of signatures.
- **Detailed Answer:** Nonce reuse yields $(s_1 - s_2)k \equiv z_1 - z_2 \pmod n$, solving for $k$ and $d$ in $O(1)$ operations with zero lattice math. Partial leakage leaves large unknown error terms $e_i \in [-B/2, B/2]$, requiring high-dimensional lattice reduction (LLL/BKZ) to solve the Hidden Number Problem.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §2.
- **Caveat:** Both compromise the private key, but partial leakage requires significantly more signatures and algorithmic machinery.

---

## Category 3: ECDSA Fundamentals

### Q7 [Basic]: What elliptic curve does NonceGuard use and why?
- **Short Answer:** NonceGuard uses **secp256k1**, a 256-bit Koblitz curve specified by Certicom and used in Bitcoin, Ethereum, and TLS protocols.
- **Detailed Answer:** The curve is defined by $y^2 \equiv x^3 + 7 \pmod p$ over $\mathbb{F}_p$ with $p = 2^{256} - 2^{32} - 977$. It has prime group order $n \approx 2^{256}$ and cofactor $h = 1$. It was selected because it is the primary curve securing public blockchain transactions.
- **Reference:** `src/ecdsa/signer.py` lines 10–30.
- **Caveat:** While our results focus on secp256k1, the mathematical attack applies to any curve over a prime field (such as NIST P-256).

### Q8 [Intermediate]: How is an ECDSA signature mathematically verified?
- **Short Answer:** The verifier computes $u_1 \equiv s^{-1} z \pmod n$ and $u_2 \equiv s^{-1} r \pmod n$, then checks whether the $x$-coordinate of point $[u_1]G + [u_2]Q$ equals $r \pmod n$.
- **Detailed Answer:** Since $s \equiv k^{-1}(z + r \cdot d) \pmod n$, multiplying by $k \cdot s^{-1}$ gives $k \equiv s^{-1} z + s^{-1} r \cdot d \equiv u_1 + u_2 d \pmod n$. Multiplying by $G$:
  $$[k]G = [u_1 + u_2 d]G = [u_1]G + [u_2][d]G = [u_1]G + [u_2]Q = R$$
  The $x$-coordinate of $R$ equals $r$, confirming signature validity without exposing $d$ or $k$.
- **Reference:** `src/ecdsa/signer.py`.
- **Caveat:** Verification requires computing the modular inverse $s^{-1} \pmod n$.

### Q9 [Intermediate]: Derive the linear equation linking nonce $k$ and private key $d$.
- **Short Answer:** Multiply $s \equiv k^{-1}(z + r \cdot d) \pmod n$ by $k \cdot s^{-1}$ to obtain $k \equiv s^{-1} z + (s^{-1} r) d \pmod n$.
- **Detailed Answer:** 
  1. $s \cdot k \equiv z + r \cdot d \pmod n$.
  2. Multiply by $s^{-1} \pmod n$: $k \equiv s^{-1} z + s^{-1} r \cdot d \pmod n$.
  3. Define public constants $\alpha_i \equiv s_i^{-1} r_i \pmod n$ and $\beta_i \equiv s_i^{-1} z_i \pmod n$.
  4. Rearrange: $k_i - \alpha_i \cdot d - \beta_i \equiv 0 \pmod n$.
  5. There exists integer $c_i \in \mathbb{Z}$ such that $k_i - \alpha_i \cdot d + c_i \cdot n = \beta_i$.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §5.3.
- **Caveat:** This equation holds modulo prime $n$, not over the real numbers.

---

## Category 4: Nonces and Leakage

### Q10 [Basic]: What does Most Significant Bit (MSB) leakage mean?
- **Short Answer:** The attacker learns the highest $l$ bits of the 256-bit nonce $k$, which bounds the remaining unknown portion of the nonce to an interval of width $2^{256-l}$.
- **Detailed Answer:** If the top $l$ bits are known as an integer $val$, then $k = (val \ll (256 - l)) + e^{\text{raw}}$, where the unknown remainder $e^{\text{raw}}$ satisfies $0 \le e^{\text{raw}} < 2^{256-l} = B$.
- **Reference:** `src/leakage/generator.py`.
- **Caveat:** In our baseline experiments, the top $l$ bits are fixed to zero, meaning $k < 2^{256-l}$.

### Q11 [Intermediate]: Why is centering the error term necessary for lattice reduction?
- **Short Answer:** Uncentered remainders $e^{\text{raw}} \in [0, B)$ have a non-zero positive mean $B/2$, which makes the target vector longer. Centering yields $|e| \le B/2$, minimizing Euclidean norm.
- **Detailed Answer:** By defining $e = e^{\text{raw}} - B/2$, the error satisfies $-B/2 \le e < B/2 \implies |e| \le B/2$. Lattice reduction algorithms search for vectors with minimal Euclidean norm $\|v\| = \sqrt{\sum v_i^2}$. Halving the coordinate bounds reduces the squared norm by a factor of 4, keeping the target vector well below the Gaussian Heuristic.
- **Reference:** `src/hnp/equations.py`, `docs/PROJECT_MASTER_NOTES.md` §6.2.
- **Caveat:** Centering requires adjusting the public target constant: $u \equiv t + B/2 \pmod n$.

### Q12 [Basic]: What is the Information Load Ratio $\rho_{\text{info}}$?
- **Short Answer:** $\rho_{\text{info}} = (m \cdot l) / 256$. It measures the ratio of total leaked bits to the bit-length of the private key.
- **Detailed Answer:** secp256k1 keys have 256 bits of entropy. $m$ signatures leaking $l$ bits provide $m \cdot l$ bits. If $\rho_{\text{info}} < 1.0$, the system is mathematically underdetermined and cannot be solved. If $\rho_{\text{info}} \ge 1.0$, an algebraic solution is unique.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §7.2.
- **Caveat:** Having $\rho_{\text{info}} \ge 1.0$ is a necessary condition, but does not guarantee that polynomial LLL will find the vector.

---

## Category 5: HNP Mathematics

### Q13 [Intermediate]: How is HNP formally defined?
- **Short Answer:** Given random multipliers $\alpha_i \in \mathbb{Z}_n$ and approximations $u_i \in \mathbb{Z}_n$ satisfying $|(\alpha_i \cdot d - u_i) \pmod n| \le B$, recover the hidden scalar $d$.
- **Detailed Answer:** Introduced by Boneh and Venkatesan in 1996 to prove the hardness of the most significant bits of Diffie-Hellman keys. In ECDSA, the signature equation directly produces multipliers $\alpha_i = s_i^{-1} r_i \pmod n$ and targets $u_i = (s_i^{-1} z_i + B/2) \pmod n$, turning ECDSA key recovery into a standard HNP instance.
- **Reference:** Boneh & Venkatesan (1996), `src/hnp/equations.py`.
- **Caveat:** Standard HNP assumes uniform leakage bounds $B$; NonceGuard's noisy extension handles variable bounds $B_i$.

### Q14 [Technical]: Why can't we solve HNP using Gaussian elimination or linear algebra?
- **Short Answer:** The system contains $m$ equations with $m + 1$ unknowns (the secret key $d$ plus $m$ unknown nonce errors $e_1, \dots, e_m$), making it underdetermined over the field $\mathbb{Z}_n$.
- **Detailed Answer:** Over $\mathbb{Z}_n$, any choice of $d$ produces valid remainders $e_i \equiv \alpha_i d - u_i \pmod n$. What makes the solution unique is the **inequality constraint** $|e_i| \le B \ll n$. Standard linear algebra cannot incorporate modular inequality constraints; integer lattice reduction is specifically designed to find vectors that satisfy bounded Euclidean norms.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §7.

---

## Category 6: Lattice Construction & Kannan Embedding

### Q15 [Intermediate]: What is Kannan's embedding technique?
- **Short Answer:** Kannan's embedding converts an inhomogeneous equation system ($e_i \equiv \alpha_i d - u_i \pmod n$) into a homogeneous Shortest Vector Problem by appending basis rows for the target constants and modulus.
- **Detailed Answer:** By creating an integer basis matrix containing the modular multipliers $2^l n$, the HNP equations $2^l \alpha_i$ carrying $d$, and the constants $2^l u_i$ carrying $-1$, the inhomogeneous relation becomes a homogeneous integer vector multiplication $v = C \cdot M$, where $C = (c_0, \dots, c_{m-1}, d, -1) \in \mathbb{Z}^{m+2}$.
- **Reference:** Kannan (1987), `src/lattice/constructor.py`.
- **Caveat:** Kannan embedding increases the lattice dimension by 2 over the number of signatures ($D = m + 2$).

### Q16 [Technical]: Write down the exact matrix constructed in `src/lattice/constructor.py`.
- **Short Answer:** It is an $(m+2) \times (m+2)$ lower-triangular integer matrix with diagonal $2^l n$ in the top $m \times m$ block, row $m$ carrying $2^l \alpha_i$ and $1$, and row $m+1$ carrying $2^l u_i$ and $n$.
- **Detailed Answer:**
  $$M = \begin{pmatrix}
  2^l n & 0 & \cdots & 0 & 0 & 0 \\
  \vdots & \ddots & \vdots & \vdots & \vdots & \vdots \\
  0 & \cdots & 2^l n & 0 & 0 & 0 \\
  2^l \alpha_0 & \cdots & 2^l \alpha_{m-1} & 1 & 0 \\
  2^l u_0 & \cdots & 2^l u_{m-1} & 0 & n
  \end{pmatrix}$$
- **Reference:** `src/lattice/constructor.py` lines 15–34.
- **Caveat:** Row $m$ has $1$ at index $m$; row $m+1$ has $n$ at index $m+1$.

### Q17 [Technical]: Why is the lattice dimension $D = m + 2$ and not $m + 1$?
- **Short Answer:** NonceGuard formulates key recovery as a Shortest Vector Problem (SVP), which retains the secret key $d$ as an explicit coordinate at index $m$ and the modulus $n$ at index $m+1$, yielding $m$ error terms + $1$ key + $1$ modulus = $m + 2$.
- **Detailed Answer:** In Breitner & Heninger (2019), they eliminate $d$ across signature pairs to produce an $(m+1) \times (m+1)$ Closest Vector Problem (CVP) lattice. NonceGuard retains $d$ directly in the basis. The target vector $v = C \cdot M = (2^l e_0, \dots, 2^l e_{m-1}, d, -n)$ has exactly $m+2$ coordinates.
- **Reference:** `src/attacks/baseline.py` line 21, `docs/PROJECT_MASTER_NOTES.md` §8.
- **Caveat:** Published CVP formulations have dimension $m+1$; NonceGuard's SVP Kannan embedding is strictly $m+2$.

### Q18 [Intermediate]: What is the scaling factor $2^l$ and why is it used?
- **Short Answer:** It scales the error terms $e_i \in [-2^{256-l-1}, 2^{256-l-1}]$ so that their magnitude $|2^l e_i| \le 2^{255}$ matches the magnitude of $d < n \approx 2^{256}$.
- **Detailed Answer:** Without scaling, the error terms would have bit length $256 - l$, while $d$ and $n$ have bit length 256. Lattice reduction minimizes the overall Euclidean norm $\sum x_i^2$; if coordinates have vastly different scales, the reduction algorithm will favor minimizing the large coordinates ($d, n$) at the expense of distorting the small ones ($e_i$). Multiplying by $2^l$ balances the coordinate variances.
- **Reference:** `src/lattice/constructor.py` line 18.
- **Caveat:** In variable-bound lattices, individual weights $W_i = \lfloor 2^{256} / B_i \rfloor$ are used instead of a uniform $2^l$.

---

## Category 7: LLL versus BKZ

### Q19 [Basic]: What is the difference between LLL and BKZ?
- **Short Answer:** LLL is a polynomial-time algorithm that optimizes 2-dimensional basis blocks. BKZ generalizes LLL by calling an exact SVP solver on larger $\beta$-dimensional blocks, producing shorter vectors at higher computational cost.
- **Detailed Answer:** LLL operates in $O(D^4 \log B)$ time with an empirical approximation factor $\approx (1.02)^D$. BKZ with block size $\beta \ge 2$ achieves a stronger Hermite factor $\approx (\beta / (2\pi e))^{1/(2(\beta-1))}$, but its runtime scales as $2^{O(\beta \log \beta)}$.
- **Reference:** Schnorr & Euchner (1991), `docs/PROJECT_MASTER_NOTES.md` §9.
- **Caveat:** At $\beta=2$, BKZ is equivalent to LLL.

### Q20 [Intermediate]: What did your 68 paired instances in Phase 2B demonstrate?
- **Short Answer:** On 68 boundary instances, BKZ-20 recovered the private key in 35 instances where LLL failed, demonstrating an empirical recovery advantage of 51.5% at the cost of $\approx 5\times$ higher runtime.
- **Detailed Answer:** Out of 68 complete pairs:
  - Both Succeeded: 14 / 68 (20.6%).
  - BKZ-20 Only: 35 / 68 (51.5%).
  - LLL Only: 0 / 68 (0.0%).
  - Neither Succeeded: 19 / 68 (27.9%).
- **Reference:** `experiments/results/phase2b_pilot_runs.csv`, `docs/PROJECT_MASTER_NOTES.md` §13.
- **Caveat:** This 51.5% advantage is an empirical finding on 68 boundary instances, not a universal theorem.

### Q21 [Intermediate]: Why did one instance have an incomplete comparison in Phase 2B?
- **Short Answer:** Instance `433600afc582718d88fbdd723c3643e60c933b08500ccb765455ed7c0a73445d` executed LLL (`success=False`) but did not complete BKZ-20, leaving 68 complete pairs out of 69 unique instances.
- **Detailed Answer:** In `phase2b_pilot_runs.csv`, there are 205 total records: 69 LLL, 68 BKZ-10, and 68 BKZ-20. To maintain strict scientific integrity, the incomplete instance is reported separately and excluded from the paired denominator ($N=68$).
- **Reference:** `showcase/FINAL_READINESS_REPORT.md` §1.
- **Caveat:** Denominators must always be cited as 68, not 69.

### Q22 [Basic]: Why isn't BKZ-20 enabled in the live interactive runner?
- **Short Answer:** BKZ-20 execution in dimensions $D \ge 50$ can take several seconds to minutes, which exceeds standard HTTP request timeouts for a web UI.
- **Detailed Answer:** Polynomial LLL completes in $0.3\text{--}1.5$ seconds, providing immediate feedback for interactive web users. BKZ-20 is retained in the precomputed Phase 2B dataset where its execution times ($1.5\text{--}4.5\text{s}$) were safely benchmarked offline.
- **Reference:** `showcase/serve.py` lines 43–45.
- **Caveat:** We do not claim BKZ is available live when only LLL is exposed in the server runner.

---

## Category 8: Gaussian Heuristic & Diagnostic Measures

### Q23 [Intermediate]: What is the Gaussian Heuristic?
- **Short Answer:** The Gaussian Heuristic estimates the expected Euclidean length of the shortest non-zero vector in a random lattice of dimension $D$ and determinant $\det(\mathcal{L})$.
- **Detailed Answer:** Based on the volume of a $D$-dimensional hypersphere:
  $$\text{GH}(\mathcal{L}) = \frac{\Gamma(D/2 + 1)^{1/D}}{\sqrt{\pi}} \cdot (\det \mathcal{L})^{1/D}$$
  It represents the baseline vector length one would expect if the lattice had no special algebraic structure.
- **Reference:** `experiments/demo/run_custom_demo.py` lines 30–45.
- **Caveat:** It assumes a uniform distribution of lattice points in space.

### Q24 [Intermediate]: What is the Gaussian Heuristic gap $\Delta_{\text{GH}}$?
- **Short Answer:** $\Delta_{\text{GH}} = \log_2(\text{GH}) - \log_2(\|v\|)$. It measures how much shorter our planted target vector is compared to random lattice vectors.
- **Detailed Answer:** If $\Delta_{\text{GH}} > 0$, the target vector is shorter than the expected shortest vector of a random lattice, making it geometrically distinct. In our successful $l=8, m=40$ demonstration, $\Delta_{\text{GH}} = +1.07$ bits. In our failed $l=5, m=50$ demonstration, $\Delta_{\text{GH}} = -0.53$ bits.
- **Reference:** `showcase/src/components/DemoLauncher.tsx` line 630.
- **Caveat:** $\Delta_{\text{GH}} > 0$ is a necessary heuristic condition, not a sufficient guarantee of recovery.

### Q25 [Technical]: Why did Case 1 succeed despite having a negative LLL margin ($-0.1287$ bits)?
- **Short Answer:** The LLL margin incorporates a conservative worst-case approximation factor ($1.02^D$). In practice, LLL often finds vectors closer than its worst-case bound, and secondary basis rows can yield the key.
- **Detailed Answer:** Case 1 ($l=8, m=40, D=42$) has $\Delta_{\text{GH}} = +1.0712$ bits. The heuristic margin is $\Delta_{\text{GH}} - 0.0286 \times 42 = 1.0712 - 1.2012 = -0.1287$ bits. While slightly negative, the planted vector was still within LLL's reach, and row extraction isolated $d$, which passed curve verification $[d]G == Q$.
- **Reference:** `showcase/src/components/DemoLauncher.tsx` line 639.
- **Caveat:** This proves that the LLL margin is a predictive heuristic, not a rigid mathematical cutoff.

---

## Category 9: Experimental Design & Statistics

### Q26 [Basic]: What was the Phase 2A baseline experimental setup?
- **Short Answer:** A $5 \times 5$ parameter grid testing $l \in \{3, 4, 5, 6, 8\}$ bits against $m \in \{10, 20, 30, 40, 50\}$ signatures, with 10 trials per cell ($N = 250$ total trials) using LLL reduction.
- **Detailed Answer:** Each trial generated a fresh secp256k1 key pair and $m$ synthetic signatures with $l$ MSBs zeroed. LLL reduced the lattice, candidates were extracted, and success required cryptographic public-key equality $[d_{\text{cand}}]G == Q$ and confirmation with ground truth ($d_{\text{cand}} == d$). Out of 250 trials, exactly 22 verified recoveries occurred. In all 228 failed trials, candidates were extracted ($candidate\_count=1$) due to basis matrix structure, but failed curve verification.
- **Reference:** `experiments/results/phase2a_full.csv`, `experiments/runners/phase2a_full_grid.py`.
- **Caveat:** Success strictly measures verified key recovery, not candidate extraction.

### Q27 [Intermediate]: Why are Wilson score intervals used instead of standard normal confidence intervals?
- **Short Answer:** Standard Wald intervals ($\hat{p} \pm 1.96 \sqrt{\hat{p}(1-\hat{p})/n}$) collapse to zero width when the success rate is 0% or 100%. Wilson intervals provide statistically valid non-zero bounds for extreme proportions.
- **Detailed Answer:** At $l=8, m=40$, we observed $10/10$ (100%) success. A Wald interval would claim $100\% \pm 0\%$, which is statistically false. The Wilson 95% interval for $10/10$ with $n=10$ is $[72.2\%, 100\%]$, accurately reflecting the sampling uncertainty of a 10-trial test.
- **Reference:** `showcase/src/components/Phase2AExplorer.tsx`.
- **Caveat:** A 100% result in 10 trials does not mean recovery is 100% across thousands of trials.

### Q28 [Intermediate]: Where does the recovery phase transition occur in Phase 2A?
- **Short Answer:** Recovery transitions between $l=6$ and $l=8$ bits. At $l=6, m=50$, recovery is 20% (2/10); at $l=8, m \ge 40$, it jumps to 100% (20/20).
- **Detailed Answer:** For $l \le 5$ bits, recovery is 0% across all tested $m \le 50$. At $l=6, m=50$ ($\rho_{\text{info}} = 1.172$), the system is overdetermined, and LLL begins to recover keys in 20% of cases. At $l=8, m=40$ ($\rho_{\text{info}} = 1.25$), recovery becomes 100%.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §12.2.
- **Caveat:** With BKZ-20, this transition shifts downward to lower signature counts.

---

## Category 10: Published Research & Novelty

### Q29 [Intermediate]: How does NonceGuard's external benchmark compare to Breitner & Heninger (2019)?
- **Short Answer:** Across 100 trials evaluating 5 published benchmark configurations, NonceGuard observed 93 verified key recoveries (93% overall alignment), evaluating cross-formulation behavior between our $(m+2)$-dimensional SVP formulation and their $(m+1)$-dimensional CVP formulation.
- **Detailed Answer:** 
  - $l=128, m=2$: NonceGuard observed 80% (16/20) vs ~75% published.
  - $l=86, m=3$: NonceGuard observed 85% (17/20) vs ~95% published.
  - $l=66, m=4$: NonceGuard observed 100% (20/20) vs 100% published.
  - $l=14, m=20$: NonceGuard observed 100% (20/20) vs 100% published.
  - $l=8, m=40$: NonceGuard observed 100% (20/20) vs 100%* published.
  - *Methodological Differences:* Breitner & Heninger eliminate the private key $d$ between signature pairs to construct an $(m+1) \times (m+1)$ CVP lattice solved via Babai's Nearest Plane. NonceGuard embeds $d$ directly into an $(m+2) \times (m+2)$ SVP Kannan lattice reduced via LLL. Experimental procedures also differ in PRNG seeds and software environments.
- **Reference:** `experiments/results/phase2b_external_replication.csv`.
- **Caveat:** This is a comparison against selected published benchmark configurations across differing formulations and procedures, not an identical software reproduction.

### Q30 [Basic]: Did you invent a new attack on ECDSA?
- **Short Answer:** No. We implemented established Hidden Number Problem lattice attacks based on foundations by Boneh & Venkatesan (1996), Kannan (1987), and Breitner & Heninger (2019).
- **Detailed Answer:** Our contribution is an empirical implementation and evaluation framework: implementing the complete pipeline on secp256k1, mapping the recovery boundary across 250 baseline trials, measuring the BKZ-20 advantage on 68 paired instances, comparing against selected published benchmark configurations, and building an interactive research laboratory.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §20.
- **Caveat:** Never claim novelty for the underlying lattice algorithms or attack formulations.

### Q31 [Intermediate]: What is the exact research contribution of this project?
- **Short Answer:** An empirical implementation and evaluation framework characterizing the secp256k1 lattice recovery boundary, quantification of the BKZ-20 advantage in the boundary zone, comparison against selected published benchmark configurations, and a dual-mode interactive research tool.
- **Detailed Answer:** NonceGuard bridges the gap between theoretical lattice cryptanalysis and empirical demonstration, providing verified CSV records, reproducible SageMath scripts, and a web environment that allows researchers to explore parameter trade-offs interactively.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §20.
- **Caveat:** All findings are bounded by the synthetic experimental setup and pilot scale.

---

## Category 11: Noisy Timing Leakage

### Q32 [Intermediate]: How does the noisy timing leakage model work?
- **Short Answer:** We model non-constant-time scalar multiplication where execution duration $T$ correlates with nonce bit-length: $T = \text{base} + t_{\text{iter}} \cdot \text{bit\_length}(k) + \varepsilon$, affected by Gaussian noise $\varepsilon \sim \mathcal{N}(0, \sigma^2)$.
- **Detailed Answer:** With $t_{\text{iter}} = 10.0\,\mu\text{s}$, we test four noise levels $\sigma \in \{0.0, 2.5, 5.0, 10.0\}\,\mu\text{s}$, corresponding to noise ratios $\rho_{\text{noise}} \in \{0.00, 0.25, 0.50, 1.00\}$. A Bayesian posterior estimator infers variable bounds $B_i$, which are weighted in an HNP lattice.
- **Reference:** `experiments/noisy_leakage/model.py`.
- **Caveat:** The timing measurements are synthetically generated, not acquired from physical oscilloscopes.

### Q33 [Intermediate]: What did the 40-trial noisy leakage experiment show?
- **Short Answer:** The Bayesian estimator achieved 100% recovery (10/10) for noise ratios $0.00$, $0.25$, and $0.50$, degrading to 60% recovery (6/10) at noise ratio $1.00$, with 36/40 verified recoveries overall.
- **Detailed Answer:** At $\sigma \le 5.0\,\mu\text{s}$, the estimator correctly ranked short-nonce signatures, allowing variable-bound LLL to extract the key. At $\sigma = 10.0\,\mu\text{s}$ ($\rho_{\text{noise}} = 1.0$), noise caused estimation errors, resulting in 4 failed recoveries.
- **Reference:** `experiments/noisy_leakage/results/noisy_leakage_runs.csv`.
- **Caveat:** Each trial drew from candidate pools of $N_{\text{pool}} = m + 10$ ($50\text{--}54$ signatures) pre-filtered for short nonces.

### Q34 [Technical]: What is the Bayesian prior mismatch in the noisy extension?
- **Short Answer:** The estimator assumes a geometric prior $P(L=l) = 2^{-l}$ (the natural distribution of uniform nonces), but the candidate generator forced nonces to have leading zeros ($k < 2^{248}$) with higher conditional frequency.
- **Detailed Answer:** In unconstrained sampling, nonces with 8 leading zeros appear with probability $2^{-8} = 1/256$, requiring $\approx 25{,}000$ signatures to find 40 short nonces. To make 40 trials computationally tractable, our generator pre-filtered candidate pools. The estimator still applied the geometric prior, creating a documented theoretical prior mismatch.
- **Reference:** `experiments/noisy_leakage/IMPLEMENTATION_REPORT.md` §3.
- **Caveat:** We document this mismatch as a theoretical limitation rather than concealing it.

---

## Category 12: Frontend Architecture & Live Execution

### Q35 [Basic]: What are Guided Mode and Technical Mode?
- **Short Answer:** Guided Mode explains the research in plain English around five core questions per section with progressive disclosure cards. Technical Mode exposes full mathematical equations, matrices, and dataset provenance.
- **Detailed Answer:** A persistent mode toggle switches the presentation without altering the underlying data. Guided Mode provides high-level understanding for general readers; Technical Mode reveals Kannan matrices, Gram-Schmidt orthogonalizations, and CLI commands.
- **Reference:** `showcase/src/App.tsx`.
- **Caveat:** Toggling modes never alters the experimental data or results.

### Q36 [Intermediate]: How does the Live Custom Experiment work?
- **Short Answer:** The user selects $l$, $m$, and a random seed in the UI. The browser sends an HTTP POST request to `showcase/serve.py`, which validates the inputs, invokes SageMath to run LLL, verifies $[d_{\text{cand}}]G == Q$, and returns the verified result.
- **Detailed Answer:** The frontend executes `POST /api/demo/run?case_id=custom&l=...&m=...&seed=...`. The server enforces strict parameter bounds ($3 \le l \le 128$, $2 \le m \le 100$, 35s timeout) and calls `experiments/demo/run_custom_demo.py` via Python/SageMath. The output displays lattice dimension, Gaussian Heuristic gap, runtime, and verification status.
- **Reference:** `experiments/demo/run_custom_demo.py`, `showcase/serve.py`.
- **Caveat:** Only LLL is supported live; BKZ-20 is kept in precomputed benchmarks due to execution time.

### Q37 [Basic]: What is the purpose of the two deterministic presets in the Live Demo?
- **Short Answer:** They provide reproducible reference demonstrations: Preset 1 ($l=8, m=40$, seed 7300) demonstrates verified recovery; Preset 2 ($l=5, m=50$, seed 5400) demonstrates expected recovery failure.
- **Detailed Answer:** Repeating a deterministic experiment with fixed parameters and seed reproduces the exact same mathematical outcome, allowing examiners to verify the software's behavior reliably before testing arbitrary custom configurations.
- **Reference:** `showcase/src/components/DemoLauncher.tsx`.
- **Caveat:** Failed recovery in Preset 2 is a valid experimental outcome, not an application crash.

---

## Category 13: Testing & Reproducibility

### Q38 [Basic]: How is the project tested?
- **Short Answer:** We maintain a 22-test automated regression suite executed via SageMath (`sage -python -m pytest tests/`), testing ECDSA signing, HNP equations, leakage generation, lattice matrix structure, and noisy estimation.
- **Detailed Answer:** Tests cover:
  - `test_ecdsa.py`: Key generation, curve point verification, signature math.
  - `test_hnp.py`: HNP algebraic identity $v = C \cdot M$.
  - `test_leakage.py`: MSB and LSB bit extraction.
  - `test_noisy_leakage.py`: Timing jitter and Bayesian estimator bounds.
  - `test_phase1_5_validation.py` & `test_phase2b_validation.py`: Matrix dimensions and recovery logic.
- **Reference:** `tests/` directory (22 passed in 33.47s).
- **Caveat:** Tests verify cryptographic logic and invariants, not UI rendering.

### Q39 [Intermediate]: What is the frozen git tag `viva-freeze`?
- **Short Answer:** It is an immutable Git tag (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`) that freezes the core cryptographic implementation and benchmark datasets to guarantee auditability.
- **Detailed Answer:** To ensure scientific integrity, all experimental CSVs and core Python modules in `src/` are permanently locked at `viva-freeze`. All subsequent showcase enhancements, custom runners, and documentation operate without modifying the frozen baseline.
- **Reference:** `git rev-parse viva-freeze`.
- **Caveat:** We never run destructive commands (`git reset --hard`) that could compromise this tag.

---

## Category 14: Limitations & Threats to Validity

### Q40 [Intermediate]: Why didn't you collect physical oscilloscope traces from real hardware?
- **Short Answer:** Acquiring physical side-channel traces requires specialized laboratory hardware (high-bandwidth oscilloscopes, EM probes, FPGA targets) that was beyond the physical scope and budget of this project.
- **Detailed Answer:** Instead, we followed the methodology of established literature by modeling the physical channel mathematically: applying Gaussian noise to execution durations based on empirical timing parameters published in the Minerva study.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §19.
- **Caveat:** Our noisy extension results characterize the estimator's tolerance to Gaussian noise, not physical side-channel acquisition.

### Q41 [Intermediate]: Why do you emphasize that a positive GH gap does not guarantee recovery?
- **Short Answer:** The Gaussian Heuristic is an asymptotic average-case estimate for random lattices. In structured cryptographic lattices, LLL's greedy search can get trapped in local minima.
- **Detailed Answer:** In boundary configurations, the target vector may be shorter than the Gaussian Heuristic ($\Delta_{\text{GH}} > 0$), but LLL's polynomial approximation factor ($2^{(D-1)/2}$) is too coarse to isolate it. Conversely, secondary basis vectors can sometimes yield $d$ even when the margin is slightly negative.
- **Reference:** `docs/PROJECT_MASTER_NOTES.md` §10.
- **Caveat:** Cryptographic verification $[d_{\text{cand}}]G == Q$ is the only authoritative test of success.

---

## Questions We Must Answer Honestly

### Q42 [Technical]: Does NonceGuard work against deterministic nonces (RFC 6979)?
- **Honest Answer:** **No.** RFC 6979 generates nonces deterministically by computing HMAC-SHA256 over the private key and message hash ($k = \text{HMAC}(d, z)$). This produces pseudorandom nonces distributed uniformly across all 256 bits with zero systematic prefix bias, completely preventing MSB leakage attacks unless a physical side channel leaks the HMAC computation itself.

### Q43 [Technical]: What would happen if we ran your attack on NIST P-256 or Ed25519?
- **Honest Answer:** The mathematical HNP lattice formulation applies to any elliptic curve over a prime field. For NIST P-256, the matrix construction would be identical with $n_{\text{P256}}$. For Ed25519 (Edwards curve over $\mathbb{F}_{2^{255}-19}$), signatures use Schnorr-like equations $s \equiv k + H(R, Q, m)d \pmod \ell$, which also reduce to HNP, though our code specifically implements ECDSA and secp256k1 parameters.

### Q44 [Technical]: Why are only 10 trials per cell tested in Phase 2A?
- **Honest Answer:** Running 250 trials in Phase 2A took several hours during initial data collection. While 10 trials per cell provides pilot-level resolution to map the recovery cliff ($0\% \to 20\% \to 100\%$), it leaves sampling uncertainty characterized by Wilson intervals. A production benchmark would ideally run 100 trials per cell.

### Q45 [Technical]: What happened to the 69th instance in Phase 2B?
- **Honest Answer:** Instance `433600afc582718d88fbdd723c3643e60c933b08500ccb765455ed7c0a73445d` ran LLL (`success=False`) but did not execute BKZ-20 due to an interruption during batch execution. Rather than falsifying data or assuming an outcome, we report it as an incomplete run and compute paired statistics using the strictly paired denominator $N=68$.

### Q46 [Technical]: Is the noisy extension an exact reproduction of Minerva?
- **Honest Answer:** **No.** Minerva was a hardware attack that extracted private keys from physical Atmel smartcards by collecting thousands of raw timing observations. NonceGuard's extension is a Minerva-inspired synthetic study that evaluates how a Bayesian estimator handles Gaussian timing jitter on pre-filtered candidate pools.

### Q47 [Technical]: Can an attacker run your attack if nonces leak Least Significant Bits (LSB)?
- **Honest Answer:** **Yes.** LSB leakage ($k \equiv c \pmod{2^l}$) can be converted into HNP by multiplying the equation by $2^{-l} \pmod n$. Our codebase includes modular LSB extraction logic in `src/leakage/generator.py`, though our primary benchmark matrices focused on MSBs.

### Q48 [Technical]: What is the computational bottleneck in scaling to larger signature counts?
- **Honest Answer:** The lattice dimension is $D = m + 2$. LLL has complexity $O(D^4 \log B)$. When $m$ increases from 40 to 100, $D$ increases from 42 to 102, which increases LLL execution time by a factor of $(102/42)^4 \approx 35\times$. For BKZ with $\beta=20$, the runtime increases even more sharply.

### Q49 [Technical]: Why do your custom demo sliders limit $m$ to 80 in the UI if the backend supports 100?
- **Honest Answer:** To prevent browser timeouts. In dimension $D = 82$, LLL runs in $\approx 2.5$ seconds. In dimension $D = 102$, it can exceed 8 seconds depending on server CPU load. We capped the default UI slider at 80 to guarantee responsive sub-3-second interactions.

### Q50 [Technical]: Did you write all the lattice reduction code from scratch?
- **Honest Answer:** **No.** Implementing an efficient, numerically stable LLL or BKZ solver from scratch is a massive undertaking prone to floating-point precision errors. We used **FPLLL** through **SageMath**, which is the gold standard in academic lattice cryptanalysis. NonceGuard's original contribution is the cryptographic pipeline, HNP construction, Kannan matrix embedding, and empirical analysis.

### Q51 [Technical]: Why does the Gaussian Heuristic determinant include $(m+1) \log_2(n)$?
- **Honest Answer:** The basis matrix $M$ has dimension $m+2$. The top $m$ diagonal entries are $2^l n$, row $m$ has diagonal entry $1$, and row $m+1$ has diagonal entry $n$. The determinant is the product of diagonals: $\det(M) = (2^l n)^m \cdot 1 \cdot n = 2^{m \cdot l} \cdot n^{m+1}$. In bits, $\log_2 \det(M) = m \cdot l + (m + 1) \log_2(n)$.

### Q52 [Technical]: If you had another month to work on NonceGuard, what would you do?
- **Honest Answer:** (1) Implement an unconstrained observation pool ($N_{\text{obs}} \approx 25{,}000$) in the noisy extension to eliminate candidate pool pre-filtering. (2) Expand the Phase 2A grid to 100 trials per cell. (3) Connect a physical software-defined radio or oscilloscope to measure real electromagnetic side-channel traces from an Arduino or Raspberry Pi executing ECDSA.

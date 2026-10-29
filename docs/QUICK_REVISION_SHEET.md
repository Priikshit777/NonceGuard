# NonceGuard: Quick Revision Sheet (10–15 Minute Review)

**Document Purpose:** Rapid, high-density viva revision sheet for the NonceGuard research project.  
**Audience:** B.Tech Computer Science defense candidate.  
**Source of Truth:** [PROJECT_MASTER_NOTES.md](file:///Users/prikshit/Documents/NonceGuard/docs/PROJECT_MASTER_NOTES.md).  

---

### 1. The Project in One Sentence
> **NonceGuard is an empirical research laboratory and interactive visualization platform that evaluates lattice-based private key recovery attacks against secp256k1 ECDSA signatures subject to exact and noisy partial nonce leakage.**

---

### 2. The Core Problem in Three Bullets
- **Blinding Vulnerability:** Every ECDSA signature requires a secret, ephemeral scalar $k$ (the nonce) to blind the private key $d$ in the equation $s \equiv k^{-1}(z + r \cdot d) \pmod n$.
- **From Reuse to Leakage:** While identical nonce reuse ($k_1 = k_2$) reveals $d$ immediately through high school algebra, leaking even a few bits of $k$ across multiple signatures turns key recovery into a solvable system of modular inequalities.
- **Lattice Cryptanalysis:** By collecting $m$ signatures and formulating the Hidden Number Problem (HNP), an attacker can construct an integer lattice where the private key appears as an unusually short vector, recoverable via algorithms like LLL and BKZ.

---

### 3. The Core ECDSA Equation and Algebraic Derivation
- **Signing Equation:**
  $$s \equiv k^{-1}(z + r \cdot d) \pmod n$$
- **Linear Rearrangement:**
  $$k \equiv s^{-1} z + s^{-1} r \cdot d \pmod n$$
- **HNP Substitution:** Defining public constants $\alpha \equiv s^{-1} r \pmod n$ and $\beta \equiv s^{-1} z \pmod n$:
  $$k \equiv \beta + \alpha \cdot d \pmod n \implies k - \alpha \cdot d + c \cdot n = \beta \quad (c \in \mathbb{Z})$$
- **Centered Error Equation:** With known prefix value and remainder $|e| \le B/2$:
  $$e - \alpha \cdot d + u \equiv 0 \pmod n$$

---

### 4. What Nonce Leakage Means
- **Parameter $l$:** The number of known bits per signature (e.g., $l=8$ bits MSB).
- **Leakage Bound $B$:** The maximum magnitude of the unknown nonce remainder: $B = 2^{256 - l}$.
- **Centering:** We center the unknown remainder $e = e^{\text{raw}} - B/2$, ensuring $|e| \le B/2$.
- **Information Load ($\rho_{\text{info}}$):** Total leaked bits divided by private key length:
  $$\rho_{\text{info}} = \frac{m \cdot l}{256}$$
  - $\rho_{\text{info}} < 1.0$: Mathematically underdetermined; recovery is impossible.
  - $\rho_{\text{info}} \ge 1.0$: Overdetermined; unique algebraic solution exists.

---

### 5. The Hidden Number Problem (HNP) Concept
- Introduced by Boneh & Venkatesan (1996).
- An attacker receives $m$ random multipliers $\alpha_i \in \mathbb{Z}_n$ and approximations $u_i$ satisfying $|(\alpha_i \cdot d - u_i) \pmod n| \le B$.
- The goal is to isolate the single scalar $d$ that simultaneously satisfies all $m$ modular proximity conditions.

---

### 6. The Role of Lattice Reduction
- Finding the hidden vector in an HNP instance directly is an integer programming problem.
- By constructing an integer basis matrix, all linear combinations of modular wrap-arounds, the secret key, and the constant offsets form a discrete geometric grid (a lattice).
- The true key corresponds to a uniquely short target vector $v$ in this grid.
- **Lattice reduction** transforms an arbitrary, skewed basis into a nearly orthogonal basis of short vectors, revealing $v$.

---

### 7. What LLL and BKZ Do
- **LLL (Lenstra-Lenstra-Lovász, 1982):**
  - Polynomial runtime: $O(D^4 \log B)$ (typically $0.3\text{--}1.5$s in our experiments).
  - Inspects adjacent pairs of basis vectors (2D projections).
  - Empirical approximation factor $\approx (1.02)^D$.
- **BKZ (Block Korkine-Zolotarev, 1991):**
  - Block reduction algorithm with block size $\beta \ge 2$.
  - Runs exact SVP enumeration subroutines on $\beta$-dimensional blocks.
  - At $\beta=20$, it produces substantially shorter bases than LLL, solving boundary instances at the cost of higher runtime ($1.5\text{--}4.5$s vs $0.5$s).

---

### 8. The Meaning of Dimension $D = m + 2$
NonceGuard implements Kannan's Shortest Vector Problem (SVP) embedding:
$$M = \begin{pmatrix}
2^l n & 0 & \cdots & 0 & 0 & 0 \\
\vdots & \ddots & \vdots & \vdots & \vdots & \vdots \\
0 & \cdots & 2^l n & 0 & 0 & 0 \\
2^l \alpha_0 & \cdots & 2^l \alpha_{m-1} & 1 & 0 \\
2^l u_0 & \cdots & 2^l u_{m-1} & 0 & n
\end{pmatrix} \in \mathbb{Z}^{(m+2) \times (m+2)}$$
- **$m$ Rows ($0 \le i < m$):** Scaled modular multipliers $2^l n$.
- **1 Row (Row $m$):** Plants the secret key $d$ (multiplier $1$ at index $m$).
- **1 Row (Row $m+1$):** Plants the modular reduction constant $n$ at index $m+1$.
- **Target Vector Coordinates ($m+2$ elements):**
  $$v = C \cdot M = (2^l e_0,\, 2^l e_1,\, \dots,\, 2^l e_{m-1},\, d,\, -n)$$
- **Total Dimension:** $\mathbf{D = m + 2}$.  
  *(Note: Breitner & Heninger used CVP with Babai, which eliminates $d$ to produce dimension $m+1$. NonceGuard uses Kannan SVP, retaining $d$ to produce $m+2$.)*

---

### 9. The Public-Key Verification Rule
- Extracting a candidate $d_{\text{cand}}$ from a basis row does **not** prove recovery. In all 228 failed trials in Phase 2A, candidate vectors were extracted ($candidate\_count=1$) due to matrix structure, but failed curve verification.
- Every candidate must be verified by elliptic curve point multiplication:
  $$[d_{\text{cand}}]G \stackrel{?}{=} Q$$
- **Strict Verification Gate:** Recovery is declared successful (`success = True`) if and only if $[d_{\text{cand}}]G == Q$ and the candidate matches the secret key (`recovered_key_match == True`). In `phase2a_full.csv`, all 250 rows satisfy this conjunction with zero discrepancies.
- **Zero Secret Leaks:** Private keys ($d$) and nonces ($k$) are strictly quarantined and never returned in UI responses, logs, or reports.

---

### 10. Exact Verified Experimental Results

| Dataset | Sample Size | Verified Recoveries | Exact Empirical Findings |
| :--- | :---: | :---: | :--- |
| **Phase 2A Baseline** | 250 trials (25 cells) | **22 / 250 (8.8%)** | • Strict verified key recoveries ($[d_{\text{cand}}]G == Q$).<br>• $l \le 5$ bits: **0% (0/150)** across all $m \le 50$.<br>• $l=6, m=50$: **20% (2/10)** transition boundary.<br>• $l=8, m \ge 40$: **100% (20/20)** recovery cliff. |
| **Phase 2B Pilot** | 68 paired instances | BKZ-20: **49 / 68 (72.1%)**<br>LLL: **14 / 68 (20.6%)** | • Both Succeeded: **14 / 68 (20.6%)**.<br>• BKZ-20 Only: **35 / 68 (51.5%)** (The BKZ Advantage).<br>• LLL Only: **0 / 68 (0.0%)**.<br>• Neither Succeeded: **19 / 68 (27.9%)**.<br>*(1 incomplete instance excluded from pairs).* |
| **External Benchmark Comparison** | 100 trials (5 configs) | **93 / 100 (93.0%)** | • Comparison against selected published configs (B&H 2019).<br>• $l=128, m=2$: **16/20 (80%)** vs 75% published.<br>• $l=86, m=3$: **17/20 (85%)** vs 95% published.<br>• $l=66, m=4$: **20/20 (100%)** vs 100% published.<br>• $l=14, m=20$: **20/20 (100%)** vs 100% published.<br>• $l=8, m=40$: **20/20 (100%)** vs 100%* published. |
| **Noisy Extension** | 40 trials (4 conditions) | **36 / 40 (90.0%)** | • $\sigma=0.0\mu\text{s}$ ($\rho_{\text{noise}}=0.00$): **10/10 (100%)**.<br>• $\sigma=2.5\mu\text{s}$ ($\rho_{\text{noise}}=0.25$): **10/10 (100%)**.<br>• $\sigma=5.0\mu\text{s}$ ($\rho_{\text{noise}}=0.50$): **10/10 (100%)**.<br>• $\sigma=10.0\mu\text{s}$ ($\rho_{\text{noise}}=1.00$): **6/10 (60%)**. |

---

### 11. The Two Main Research References
1. **Breitner and Heninger (Financial Cryptography 2019):**
   *Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies.*
   - Discovered biased nonces on Bitcoin/Ethereum blockchains.
   - Used $(m+1)$-dimensional CVP with Babai's Nearest Plane.
   - Reference for exact MSB leakage thresholds and the empirical $(1.02)^D$ LLL factor.
2. **Jančár, Sedláček, Švenda, and Sys (TCHES 2020) — Minerva:**
   *Minerva: The Curse of ECDSA Nonces.*
   - Extracted private keys from smartcards and cryptographic libraries leaking nonce bit lengths via non-constant-time execution.
   - Used order statistics on timing observations to assign variable bounds in HNP lattices.

---

### 12. Defensible Novelty Statement
> *"NonceGuard provides an empirical validation and pedagogical analysis of lattice attacks on secp256k1 ECDSA. Its primary contributions are the controlled mapping of the Phase 2A recovery boundary across 250 trials, an empirical demonstration of a 51.5% recovery advantage for BKZ-20 over LLL on 68 paired boundary instances, a comparison against selected published benchmark configurations from Breitner & Heninger using Kannan's $(m+2)$ SVP embedding, and an interactive dual-mode research dashboard supporting live custom lattice experiment execution."*

---

### 13. The Main Methodological Limitations (Unresolved Research Gaps)
*(Note: Disclosing these limitations defines our scientific boundary; it does not resolve the underlying research gaps).*
1. **Synthetic Data:** All keys, nonces, and timing delays are generated via PRNGs; no physical hardware oscilloscope measurements were acquired.
2. **Conditional Candidate Pools:** The noisy extension uses candidate pools ($N_{\text{pool}} = m + 10 = 50\text{--}54$ signatures) pre-filtered for short nonces, rather than simulating an unconstrained pool of $\approx 25{,}000$ signatures.
3. **Prior Mismatch:** The Bayesian estimator assumes a geometric prior $P(L=l) = 2^{-l}$, whereas the synthetic generator sampled short nonces with higher conditional frequency.
4. **Heuristic Margins:** Positive Gaussian Heuristic gap does not guarantee polynomial-time recovery; secondary basis rows can recover keys even with negative LLL margins.
5. **Pilot Scope:** The 51.5% BKZ advantage is an empirical finding on 68 boundary instances ($l=6\text{--}7$ bits, $m=30\text{--}50$), not a universal theorem.

---

### 14. Exact Launch & Test Commands
```bash
# 1. Run full 22-test regression suite:
sage -python -m pytest tests/

# 2. Build production frontend assets:
cd showcase && npm run build && cd ..

# 3. Launch local showcase research server (loopback port 8000):
python3 showcase/serve.py --no-browser --port 8000

# 4. Open in browser:
open http://127.0.0.1:8000/

# 5. Direct CLI custom experiment execution:
sage -python experiments/demo/run_custom_demo.py --l 8 --m 40 --seed 7300 --algo LLL
```

---

### 15. Five Statements You Must NEVER Claim Under Questioning:
1. ❌ **"We invented a new cryptographic attack on ECDSA."**  
   *(Truth: We implemented and benchmarked established HNP lattice attacks).*
2. ❌ **"We proved mathematically that BKZ is always 51.5% better than LLL."**  
   *(Truth: 51.5% is an empirical advantage observed on 68 specific boundary instances).*
3. ❌ **"We reproduced the Minerva attack exactly."**  
   *(Truth: Minerva attacked real smartcard hardware; we evaluated a synthetic Gaussian timing model with candidate filtering).*
4. ❌ **"A positive Gaussian Heuristic gap guarantees private key recovery."**  
   *(Truth: The Gaussian Heuristic is an average-case geometric expectation; polynomial LLL can get trapped).*
5. ❌ **"Our tool can break any cryptocurrency wallet."**  
   *(Truth: The attack only succeeds if the wallet's signing implementation leaks systematic nonce bits).*

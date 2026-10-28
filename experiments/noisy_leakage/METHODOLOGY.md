# Methodology: Variable-Bound HNP and Noisy Nonce Leakage for ECDSA

This document details the mathematical theory, cryptographic formulations, algorithmic procedures, and evaluation protocols implemented in NonceGuard Phase 3.

---

## 1. The Physical and Algorithmic Leakage Model

### 1.1 Nonce Bit-Length Leakage in Scalar Multiplication
In standard ECDSA signature generation over the elliptic curve $\text{secp256k1}$ with generator $G$ of prime order $n$, the signer generates a per-message ephemeral nonce $k \in [1, n-1]$ and computes the curve point:
$$R = [k] G = (x_R, y_R)$$
$$r \equiv x_R \pmod n, \quad s \equiv k^{-1} (z + r \cdot d) \pmod n$$
where $d \in [1, n-1]$ is the private key and $z = \text{H}(m)$ is the 256-bit message digest.

In vulnerable cryptographic implementations—such as those analyzed in the Minerva study (Jančár et al., TCHES 2020) including Athena IDProtect smart cards, Infineon TPM chips, and certain OpenSSL / MatrixSSL software builds—the scalar multiplication $[k] G$ is implemented using algorithms whose execution duration depends directly on the bit length of the scalar.

Specifically, in algorithms such as standard Montgomery ladder or binary double-and-add without dummy operations, the loop iterations begin at the most significant non-zero bit of $k$. Let:
$$B = \lfloor \log_2(k) \rfloor + 1$$
denote the bit length of $k$. The number of leading zeros in a 256-bit representation is:
$$l_{\text{true}} = 256 - B$$

Because each bit addition/doubling step takes a relatively constant physical duration $\text{iter\_time}$, the base execution time scales linearly with $B$:
$$T_{\text{determ}} = \text{base} + \text{iter\_time} \cdot B$$

### 1.2 Synthetic Noisy Timing Model
In physical hardware and network environments, execution time measurements are corrupted by physical noise, clock jitter, bus contention, and OS scheduling jitter. Following Minerva, NonceGuard models the observed execution duration $T$ as:
$$T = \text{base} + \text{iter\_time} \cdot B + \varepsilon, \quad \varepsilon \sim \mathcal{N}(0, \sigma^2)$$

To evaluate leakage sensitivity independent of arbitrary clock frequency units, we parameterize the noise using the dimensionless ratio:
$$\rho = \frac{\sigma}{\text{iter\_time}}$$

For our calibrated secp256k1 simulation:
- $\text{base} = 1000.0\,\mu\text{s}$
- $\text{iter\_time} = 10.0\,\mu\text{s}$
- $\sigma \in \{0.0, 2.5, 5.0, 10.0\}\,\mu\text{s}$, corresponding to $\rho \in \{0.00, 0.25, 0.50, 1.00\}$.

---

## 2. Inferred Leakage Bounds & Tail Selection

### 2.1 The Nonce Bit-Length Prior Distribution
For a uniform random nonce $k \xleftarrow{\$} [1, n-1]$, the probability that $k$ has bit length $B = b$ is proportional to the number of integers in $[2^{b-1}, 2^b - 1]$:
$$P(B = b) = \frac{2^{b-1}}{n} \approx 2^{b - 256}, \quad 1 \le b \le 256$$

Notice that:
- $P(B = 256) \approx 0.50$
- $P(B \le 256 - l) \approx 2^{-l}$

Thus, nonces with $l \ge 8$ leading zeros occur naturally with probability $\approx 2^{-8} = 1 / 256$.

### 2.2 Tail Selection Protocol
Rather than attempting to attack random signatures (which almost always have $B \approx 256$), the attacker collects a large pool of $N$ signatures ($N \ge 25{,}000$) and measures their execution times $T_i$.
1. The attacker sorts the observations in **ascending order** of execution time:
   $$T_{(1)} \le T_{(2)} \le \dots \le T_{(N)}$$
2. The attacker selects the fastest $m$ signatures (where $m \approx 40\text{--}44$).
3. Under the linear model, unusually short durations strongly correlate with smaller values of $B$.

### 2.3 Bayesian Posterior Bounding
Given observed duration $T_i$, the conditional likelihood of observing $T_i$ given bit length $b$ is:
$$P(T_i \mid B = b) = \frac{1}{\sqrt{2\pi}\sigma} \exp\left( -\frac{(T_i - (\text{base} + \text{iter\_time} \cdot b))^2}{2\sigma^2} \right)$$
By Bayes' theorem, the posterior probability of bit length $b$ is:
$$P(B = b \mid T_i) \propto P(T_i \mid B = b) \cdot P(B = b)$$

To avoid underestimating $k_i$ (which would violate the lattice bound and cause attack failure), the estimator computes a conservative credible upper bound $B_{\text{max}, i}$ such that:
$$P(B \le B_{\text{max}, i} \mid T_i) \ge 0.999$$
From this conservative upper bound, the effective leaked bit count $l_i$ is assigned:
$$l_i = 256 - B_{\text{max}, i}$$
The corresponding nonce bound and center are:
$$B_i = 2^{256 - l_i}, \quad c_i = \lfloor B_i / 2 \rfloor$$
such that:
$$0 \le k_i < B_i \iff |k_i - c_i| \le \frac{B_i}{2}$$

---

## 3. Variable-Bound Hidden Number Problem (HNP)

### 3.1 Algebraic Transformation from ECDSA
From the ECDSA signature equation:
$$s_i \equiv k_i^{-1} (z_i + r_i d) \pmod n$$
Multiplying by $k_i \cdot s_i^{-1} \pmod n$:
$$k_i \equiv s_i^{-1} z_i + s_i^{-1} r_i d \pmod n$$
Let:
$$t_i \equiv s_i^{-1} z_i \pmod n, \quad u_i \equiv s_i^{-1} r_i \pmod n$$
Then:
$$k_i \equiv t_i + u_i d \pmod n \implies k_i = t_i + u_i d - q_i n \quad \text{for some } q_i \in \mathbb{Z}$$

Centering around $c_i$:
$$k_i - c_i = t_i - c_i + u_i d - q_i n$$

### 3.2 The Need for Variable Column Scaling
In standard fixed-MSB HNP, all signatures share an identical bound $B = 2^{256 - l}$, allowing a uniform column weight $W = 2^l$.

In noisy leakage, however, each selected signature $i$ has an individual bound $B_i = 2^{256 - l_i}$. If uniform column weights were used, error coordinates with larger bounds would dominate the Euclidean norm, destroying the shortest vector property.

NonceGuard introduces **variable column weights**:
$$W_i = 2^{l_i} = \left\lfloor \frac{2^{256}}{B_i} \right\rfloor$$
This scales every error term to roughly identical magnitude:
$$|k_i - c_i| \cdot W_i \le \frac{B_i}{2} \cdot \frac{2^{256}}{B_i} = 2^{255}$$

---

## 4. Variable-Bound Kannan Embedding Lattice

### 4.1 Lattice Basis Construction
Let $m$ be the number of selected signatures. NonceGuard constructs an $(m+2) \times (m+2)$ basis matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$ over the integers $\mathbb{Z}$, directly matching the implementation in `variable_lattice.py`:

$$
M = \begin{pmatrix}
W_0 n & 0 & \dots & 0 & 0 & 0 \\
0 & W_1 n & \dots & 0 & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
0 & 0 & \dots & W_{m-1} n & 0 & 0 \\
W_0 \alpha_0 & W_1 \alpha_1 & \dots & W_{m-1} \alpha_{m-1} & 1 & 0 \\
W_0 u_0 & W_1 u_1 & \dots & W_{m-1} u_{m-1} & 0 & n
\end{pmatrix}
$$

where:
- $\alpha_i \equiv s_i^{-1} r_i \pmod n$
- $\beta_i \equiv s_i^{-1} z_i \pmod n$
- Centering constant: $c_i = \lfloor B_i / 2 \rfloor$
- Offset parameter: $u_i \equiv (c_i - \beta_i) \pmod n$
- Diagonal weights: $W_i = 2^{l_i} = \lfloor 2^{256} / B_i \rfloor$

### 4.2 Target Vector and Coefficient Combination
From the HNP identity $k_i \equiv \beta_i + \alpha_i d \pmod n$, subtracting $c_i$ yields:
$$e_i = k_i - c_i \equiv \beta_i - c_i + \alpha_i d \equiv -u_i + \alpha_i d \pmod n$$
Thus, there exists an integer quotient $q_i \in \mathbb{Z}$ such that:
$$e_i - \alpha_i d + u_i = q_i n \implies q_i n + \alpha_i d - u_i = e_i$$

Consider the integer linear combination of rows:
$$C = (q_0, q_1, \dots, q_{m-1}, d, -1) \in \mathbb{Z}^{m+2}$$
The resulting lattice vector $v = C \cdot M$ has coordinates:
- For $0 \le i < m$:
  $$v_i = q_i (W_i n) + d (W_i \alpha_i) - 1 (W_i u_i) = W_i (q_i n + \alpha_i d - u_i) = W_i e_i = W_i (k_i - c_i)$$
- For coordinate $m$: $v_m = d \cdot 1 = d$
- For coordinate $m+1$: $v_{m+1} = -1 \cdot n = -n$

Thus, the target short vector is:
$$v = \Big( W_0 (k_0 - c_0), \; W_1 (k_1 - c_1), \; \dots, \; W_{m-1} (k_{m-1} - c_{m-1}), \; d, \; -n \Big) \in \mathcal{L}(M)$$

### 4.3 Target Vector Norm, Determinant & Gaussian Heuristic
Each coordinate of $v$ satisfies:
- For $0 \le i < m$: $|v_i| = W_i |k_i - c_i| \le \frac{B_i}{2} \cdot \frac{2^{256}}{B_i} = 2^{255}$
- For coordinate $m$: $|v_m| = d < n < 2^{256}$
- For coordinate $m+1$: $|v_{m+1}| = n < 2^{256}$

The squared Euclidean norm is bounded by:
$$\|v\|^2 \le m \cdot (2^{255})^2 + d^2 + n^2 \approx (2^{256})^2 \left( \frac{m}{4} + 2 \right)$$
$$\|v\| \approx 2^{256} \sqrt{\frac{m}{4} + 2}$$

For dimension $D = m + 2$, the lattice determinant is:
$$\det(\mathcal{L}(M)) = \left(\prod_{i=0}^{m-1} W_i n\right) \cdot 1 \cdot n = n^{m+1} \prod_{i=0}^{m-1} W_i = n^{m+1} \cdot 2^{\sum_{i=0}^{m-1} l_i}$$

The Gaussian heuristic prediction for the expected shortest vector in a random lattice of dimension $D$ is:
$$\text{GH}(\mathcal{L}) = \sqrt{\frac{D}{2\pi e}} \cdot (\det \mathcal{L})^{1/D}$$

> [!IMPORTANT]
> **Algebraic Invariant vs. LLL Solvability:**
> The exact identity $v = C \cdot M$ proves that the target vector $v$ containing the secret key $d$ algebraically belongs to the lattice $\mathcal{L}(M)$.
> However, $v = C \cdot M$ alone does **not** guarantee that LLL will recover $v$.
> LLL will isolate $v$ as the shortest basis vector **if and only if** $\|v\|$ is sufficiently shorter than the lattice spectrum (positive reduction margin: $\text{gap} - \alpha \cdot D > 0$).
> If timing noise causes the estimator to assign conservative bounds with lower $l_i$, $\det(\mathcal{L})$ drops, the margin becomes negative, and LLL will fail to find $v$ even though $v \in \mathcal{L}(M)$ remains algebraically exact.

---

## 5. Distinction: Minerva CVP vs. NonceGuard SVP Kannan Embedding

In the Minerva paper (Section 4 and Appendix), Jančár et al. formulate the recovery as a **Closest Vector Problem (CVP)** or Babai nearest plane problem over an $m$-dimensional lattice, utilizing a known target vector derived from the signature constants.

In NonceGuard, we employ the **Kannan embedding technique**, transforming the inhomogeneous problem into a homogeneous **Shortest Vector Problem (SVP)** in dimension $m+2$.
- **Advantages:** Kannan embedding can be solved directly by basis reduction (LLL / BKZ) without requiring a secondary Babai CVP solver pass.
- **Equivalence:** For positive reduction margins, both formulations succeed under identical bounds.
- **Verification:** Both formulations require cryptographic confirmation $[d_{\text{cand}}] G == Q$.

---

## 6. Strict Attack-Facing Data Isolation

To prevent synthetic leakage or data snooping from artificially inflating attack success, NonceGuard enforces strict architectural separation:

```
[ Synthetic Generator (model.py) ]
       │
       ├─► [ AttackObservation ]  ──► [ Estimator & Solver (variable_lattice.py) ]
       │     - message_hash z            - No private key access
       │     - signature (r, s)          - No ground truth access
       │     - public_key Q              - Only observed timing T
       │     - timing T                  - Candidate extraction: d_cand
       │                                 - Cryptographic verification: [d_cand]G == Q
       │
       └─► [ GroundTruthLeakage ] ──► [ Evaluation Audit (run_experiment.py) ]
             - true nonce k              - Post-hoc bound satisfaction audit
             - true bit length B         - Never exposed to lattice builder
             - private key d
```

Any implementation that passes true nonces, true bit lengths, or private keys to the solver is rejected by our automated tests (`test_attack_input_isolation`).

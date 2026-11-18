# NonceGuard Evaluator Demonstration Walkthrough

**Target Date:** 19 November 2026  
**Audience:** Cryptography Viva Examiners & Project Evaluators  
**Estimated Demonstration Time:** 8–12 Minutes

---

## 1. Pre-Demonstration Setup

1. Open your terminal at the repository root `/Users/prikshit/Documents/NonceGuard`.
2. Start the integrated research server:
   ```bash
   sage -python showcase/serve.py --port 5173
   ```
3. Open **[http://127.0.0.1:5173](http://127.0.0.1:5173)** in Google Chrome.
4. Keep a second terminal tab ready for running the test suite live.

---

## 2. 5-Stage Demonstration Sequence

```
+-----------------------------------------------------------------------------------------+
|                                    DEMONSTRATION FLOW                                   |
|                                                                                         |
|  [Stage 1: Hero & Scope]  -->  [Stage 2: Live Solver]  -->  [Stage 3: Research Data]   |
|  (00 / Home)                   (02 / Live Lab)              (01 / Research)             |
|  - Lattice background video    - Case 1: Positive Gap       - 5x5 Phase 2A grid         |
|  - 4 Scope markers:            - Case 2: Negative Gap       - Supplementary m=36 onset  |
|    22/250, 35/68, 93/100,      - Custom parameter test      - Phase 2B McNemar test     |
|    36/40                       - Raw backend payload        - 5 External benchmarks     |
|                                                                                         |
|                                        |                                                |
|                                        v                                                |
|                        [Stage 4: Mathematical Pipeline]                                 |
|                        (03 / Attack Pipeline)                                           |
|                        - 5 stages with KaTeX & videos V2/V3                             |
|                        - Planted vector vs reduced basis                                |
|                                                                                         |
|                                        |                                                |
|                                        v                                                |
|                        [Stage 5: Methodology & Test Suite]                              |
|                        (04 / Methodology + Terminal)                                    |
|                        - Calibrated limitations (GH heuristic, RFC 6979 scope)          |
|                        - Live execution: 22/22 pytest tests passing in terminal         |
+-----------------------------------------------------------------------------------------+
```

---

### STAGE 1: Problem Formulation & Scope Markers (`00 / Home`)

1. **Visual Presentation:**
   - Point out the hero section with the cinematic lattice reduction video (`V1`).
   - Mention the headline: *"Recovery is not the proof."* Explain that NonceGuard maintains strict separation between statistical evidence of lattice reduction and cryptographic verification of candidate keys.
2. **Signal Strip Metrics:**
   - **`22 / 250`**: Baseline Phase 2A empirical recoveries across 25 parameter configurations.
   - **`35 / 68`**: Phase 2B paired discordance (35 instances where BKZ-20 succeeded while LLL failed).
   - **`93 / 100`**: External benchmark replication across 5 published parameter regimes.
   - **`36 / 40`**: Synthetic noisy timing recoveries across 4 Gaussian jitter conditions.
   - Point out the strip note: *"Observed experimental records. 22 passing regression tests in latest reported run."*

---

### STAGE 2: Live Solver Execution (`02 / Live Lab`)

Click **Open lab** in the navigation bar to jump directly to the Live Lab.

1. **Demonstrate Case 1 (Expected SUCCESS):**
   - Click **Case 1: Positive Margin**.
   - Parameters: $l=8$ bits, $m=40$ signatures, Dimension $D=42$.
   - Click **Run backend**.
   - Show the live response:
     - `RECOVERED: TRUE`
     - `VERIFIED ([d]G == Q): TRUE`
     - Actual execution runtime (~0.45s) from SageMath.
     - Gaussian Heuristic gap: **+1.0712 bits** (positive, indicating target vector is shorter than typical random lattice vectors).
2. **Demonstrate Case 2 (Expected FAILURE):**
   - Click **Case 2: Negative Gap**.
   - Parameters: $l=5$ bits, $m=50$ signatures, Dimension $D=52$.
   - Click **Run backend**.
   - Show the live response:
     - `RECOVERED: FALSE`
     - `VERIFIED ([d]G == Q): FALSE`
     - Gaussian Heuristic gap: **-0.5323 bits** (negative, indicating target vector is longer than expected random lattice vectors).
3. **Demonstrate Custom Parameters:**
   - Select **Custom Parameters**.
   - Change leaked bits $l$ to `12`, signature count $m$ to `40`, and seed to `5555`.
   - Click **Run backend** $\rightarrow$ Show verified recovery in ~0.40s with a high positive gap (+4.98 bits).
4. **Inspect Raw Payload:**
   - Click **view raw backend payload** to prove that the telemetry is computed live by SageMath/FPLLL subprocesses, not simulated in JavaScript.

---

### STAGE 3: Empirical Findings & Statistical Rigor (`01 / Research`)

Navigate to **01 / Research** and walk through the tabs:

1. **Phase 2A Tab (Empirical Recovery Surface):**
   - Show the $5 \times 5$ interactive grid ($l \in \{3,4,5,6,8\} \times m \in \{10,20,30,40,50\}$).
   - Click cell $l=8, m=40$ ($10/10$ complete recovery, 42D).
   - Click cell $l=6, m=50$ ($2/10$ onset, 52D).
   - Click cell $l=5, m=50$ ($0/10$ sub-critical, 52D).
   - Point out the **Supplementary Boundary Resolution** disclosure card:
     - Formally explain that the first non-zero recovery onset occurs at $m=36$ ($12/20$) under the tested configuration.
     - Note that 0/20 at $m \le 34$ and 20/20 at $m \ge 38$ are observations from the supplementary run, not universal guarantees. Comparisons are paired across the same 20 synthetic seeds using nested prefixes.
2. **Phase 2B Tab (Paired Outcomes & McNemar Test):**
   - Show the $2 \times 2$ paired contingency table for the 68 complete comparisons.
   - Highlight the discordant cells: $n_{01} = 35$ (BKZ-20 only) vs. $n_{10} = 0$ (LLL only).
   - Walk through the exact two-sided McNemar test equation:
     $$p = 2 \times 0.5^{35} \approx 5.82 \times 10^{-11}$$
   - State clearly: *"This is statistical evidence of paired discordance in the observed sample, not mathematical proof beyond the measured instances."*
3. **Benchmarks Tab (External Replication):**
   - Show the 5 published benchmark configurations ($93/100$ total recoveries).
   - Mention the Breitner–Heninger $m=40, l=8$ row: 40 signatures, 248-bit nonces, 41-dimensional lattice; published success probability not explicitly stated in the cited section.
   - Emphasize the distinction between NonceGuard's Kannan embedding SVP formulation and published CVP-based formulations.
4. **Noisy Timing Tab (Gaussian Timing Extension):**
   - Show the 4 conditions: $\rho=0.00$ ($10/10$), $\rho=0.25$ ($10/10$), $\rho=0.50$ ($10/10$), $\rho=1.00$ ($6/10$).
   - Point out the disclosures: synthetic Gaussian model ($t_{\text{iter}} = 10\,\mu\text{s}$), conditionally preselected candidate pool, and theoretical-prior mismatch.

---

### STAGE 4: Mathematical Pipeline Walkthrough (`03 / Attack Pipeline`)

Click through the 5 stages on the pipeline rail:

1. **Stage 01 (Signatures):** Modular signature identity: $s_i k_i \equiv z_i + r_i d \pmod n$.
2. **Stage 02 (Leakage):** Known MSBs bound the unknown nonce remainder: $k_i = k_{\text{known}} + \varepsilon_i$, $0 \le \varepsilon_i < 2^{256-l}$.
3. **Stage 03 (HNP Transform):** Hidden Number Problem relation $|t_i d - u_i|_n < B$ with video `V3`.
4. **Stage 04 (Basis Reduction):** Kannan $(m+2) \times (m+2)$ embedding matrix and LLL/BKZ reduction with video `V2`. Emphasize the critical distinction: the planted target vector $v$ is distinct from the reduced basis vectors $\mathcal{B}_{\text{red}}$.
5. **Stage 05 (Verification):** Candidate key extraction along the penultimate basis coordinate followed by strict $[d_{\text{cand}}] G == Q$ public-key verification. Mention: zero false positives across all experiments.

---

### STAGE 5: Scientific Limitations & Live Test Suite (`04 / Methodology`)

1. **Review Calibrated Scientific Limitations in UI:**
   - 22 passing tests in latest reported execution.
   - McNemar test represents statistical evidence, not mathematical proof.
   - Zero false positives is an audited observation, not a universal guarantee.
   - Negative Gaussian Heuristic gap is an asymptotic heuristic indicator, not guaranteed proof of solver failure.
   - RFC 6979 and constant-time scalar multiplication mitigate specific PRNG entropy failures and execution-duration timing leakage; they do not protect against cache access patterns, power analysis, or physical fault injection.
2. **Execute the Regression Suite Live in Terminal:**
   Switch to terminal and run:
   ```bash
   sage -python -m pytest tests/ -v
   ```
   Show that all **22 tests pass** with green checkmarks in ~35 seconds.

---

## 3. Anticipated Viva Questions & Precise Answers

### Q1: Why did you use Kannan's embedding (SVP) instead of Babai's Nearest Plane (CVP)?
> **Answer:** Kannan's embedding reformulates the inhomogeneous Hidden Number Problem into an exact homogeneous Shortest Vector Problem by appending the target vector into an $(m+2)$-dimensional integer lattice. This enables using standard, highly optimized basis reduction algorithms (FPLLL's LLL and BKZ) directly without requiring separate CVP approximations.

### Q2: What does the exact McNemar p-value ($5.82 \times 10^{-11}$) prove?
> **Answer:** It does not prove that BKZ-20 is mathematically superior on all possible curves. It provides overwhelming statistical evidence that the 35 discordant recoveries where BKZ-20 succeeded and LLL failed (with zero instances of the reverse) are not attributable to chance in the 68 evaluated paired instances.

### Q3: Why is $m=36$ the onset of recovery at $l=8$ bits?
> **Answer:** At $l=8$ bits, the information load $\rho_{\text{info}} = m \times l / 256$ reaches $1.125 > 1.0$ at $m=36$. Geometrically, the Gaussian Heuristic gap becomes positive around $m=34$, but LLL requires an approximation factor buffer (the LLL margin) of approximately +0.3 to +0.5 bits before the target vector reliably emerges as the shortest basis row. In our paired 20-seed experiment, $m=36$ was the first instance where non-zero recovery ($12/20$) was observed.

### Q4: Does RFC 6979 or constant-time scalar multiplication protect against all side-channel attacks?
> **Answer:** No. RFC 6979 specifically addresses weak, biased, or broken pseudo-random number generators by deriving nonces deterministically from the private key and message hash via HMAC-SHA256. However, deterministic nonces do not protect against implementation-level leakage: if the subsequent scalar multiplication $k \cdot G$ or modular inversion $k^{-1} \bmod n$ exhibits variable cache-line access patterns, branch divergence, power consumption differences, or electromagnetic radiation, the secret nonce remains vulnerable to extraction. Similarly, constant-time multiplication mitigates simple execution-duration timing channels but does not prevent cache-timing, power analysis, or physical fault injection.


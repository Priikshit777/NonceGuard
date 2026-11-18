# NonceGuard: Complete Source Code Reference & Architectural Implementation Map

**Document Purpose:** Definitive, line-by-line developer and presenter guide to every research concept, cryptographic algorithm, lattice reduction procedure, and API endpoint in the NonceGuard repository (`/Users/prikshit/Documents/NonceGuard`).

---

## 1. Research Concept to Implementation Mapping Table

The following table provides an exact, verified mapping of every theoretical cryptographic and algorithmic concept to its concrete implementation in the codebase.

| Research Concept | File Path | Class / Function / Symbol | Architectural Purpose | Invocations & Caller Hierarchy |
| :--- | :--- | :--- | :--- | :--- |
| **secp256k1 Curve Parameters** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L4-L10) | `P`, `N`, `A`, `Gx`, `Gy` | Defines NIST/SECP 256-bit prime field order $p$, group order $n$, curve coefficient $a=0$, and generator point $G$. | Imported by all cryptographic and experimental modules. |
| **Modular Arithmetic Inverse** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L12-L28) | `inv_mod(k, p)` | Extended Euclidean Algorithm computing $k^{-1} \pmod p$ with zero-division assertion. | Called by `point_add`, `scalar_mult`, `ECDSA.sign`, and `HNPEquations`. |
| **Point Addition & Doubling** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L30-L46) | `point_add(p1, p2)` | Computes affine point addition $P_1 + P_2$ and point doubling $2P_1$ over Weierstrass curve $y^2 = x^3 + 7 \pmod p$. | Called by `scalar_mult`. |
| **Scalar Point Multiplication** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L48-L58) | `scalar_mult(k, point)` | Constant-time double-and-add algorithm computing $k \cdot P$ on the curve. | Called by `ECDSA.generate_keypair`, `ECDSA.sign`, and verification checks. |
| **ECDSA Keypair Generation** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L64-L70) | `ECDSA.generate_keypair()` | Samples private scalar $d \in_R [1, n-1]$ using `secrets.randbelow` and computes public key $Q = dG$. | Called by experiment runners and diagnostic scripts. |
| **ECDSA Signing** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L72-L86) | `ECDSA.sign(privkey, z, k=None)` | Produces signature $(r, s)$ where $r = (kG)_x \pmod n$ and $s = k^{-1}(z + r d) \pmod n$. | Called by runners; accepts injected biased nonces. |
| **ECDSA Verification** | [`src/ecdsa/signer.py`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L88-L100) | `ECDSA.verify(pubkey, z, r, s)` | Standard signature check computing $u_1 = z s^{-1}$, $u_2 = r s^{-1}$, asserting $(u_1 G + u_2 Q)_x \equiv r \pmod n$. | Called by diagnostic suites and unit tests (`tests/test_ecdsa.py`). |
| **MSB Nonce Leakage** | [`src/leakage/generator.py`](file:///Users/prikshit/Documents/NonceGuard/src/leakage/generator.py#L4-L12) | `LeakageGenerator.leak_msb(k, l)` | Extracts $l$ leading bits via `k >> (256 - l)` and returns known MSB integer and shift offset. | Called by `BaselineAttack.run_msb_attack` and `run_custom_demo.py`. |
| **LSB Nonce Leakage** | [`src/leakage/generator.py`](file:///Users/prikshit/Documents/NonceGuard/src/leakage/generator.py#L14-L21) | `LeakageGenerator.leak_lsb(k, l)` | Extracts $l$ trailing bits via `k & ((1 << l) - 1)`. | Available for dual-leakage experiments. |
| **HNP Linearization (MSB)** | [`src/hnp/equations.py`](file:///Users/prikshit/Documents/NonceGuard/src/hnp/equations.py#L5-L25) | `HNPEquations.derive_msb_equation(r, s, z, msb, shift)` | Derives $\alpha_i \equiv r_i s_i^{-1} \pmod n$ and $t_i \equiv (\text{MSB} \cdot 2^{\text{shift}} - z_i s_i^{-1}) \pmod n$. | Called by `BaselineAttack` to formulate bounded inequalities. |
| **HNP Algebraic Invariant Check** | [`src/hnp/equations.py`](file:///Users/prikshit/Documents/NonceGuard/src/hnp/equations.py#L27-L36) | `HNPEquations.verify_equation(...)` | Asserts $k_{\text{LSB}} \equiv \alpha d - t \pmod n$. | Called by validation suites (`tests/test_hnp.py`). |
| **Kannan Matrix Construction** | [`src/lattice/constructor.py`](file:///Users/prikshit/Documents/NonceGuard/src/lattice/constructor.py#L5-L35) | `LatticeConstructor.construct_hnp_matrix(...)` | Builds integer matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$ embedding modular equations into vector lattice. | Called by `BaselineAttack.run_msb_attack`. |
| **Shortest Vector Candidate Extraction** | [`src/attacks/baseline.py`](file:///Users/prikshit/Documents/NonceGuard/src/attacks/baseline.py#L12-L28) | `BaselineAttack.extract_candidates(basis, m, n)` | Scans reduced basis rows for target coordinates $v[m+1] = \pm n$ and extracts $d_{\text{cand}} = \mp v[m] \pmod n$. | Called by baseline attack after LLL reduction. |
| **Cryptographic Point Check** | [`src/attacks/baseline.py`](file:///Users/prikshit/Documents/NonceGuard/src/attacks/baseline.py#L65-L78) | In-line point multiplication check | Executes `scalar_mult(cand, (Gx, Gy)) == pubkey`. Only matches are accepted as verified. | Core defense against spurious lattice shortest vectors. |
| **Gaussian Heuristic Calculation** | [`experiments/demo/run_custom_demo.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/demo/run_custom_demo.py#L42-L55) | `compute_exact_gh(D, log2_det)` | Computes $\log_2(\sigma(\mathcal{L})) = \frac{\log_2(\det)}{D} + \frac{1}{2}\log_2(D/\pi) + \frac{\text{gammaln}(D/2+1)}{D \ln 2} - \frac{1}{2}\log_2(e)$. | Used by demo runner and diagnostic monitors. |
| **LLL Margin Metric** | [`experiments/demo/run_custom_demo.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/demo/run_custom_demo.py#L58-L62) | `compute_exact_margin(D, gap)` | Calculates $\text{margin} = \text{gap} - \frac{D-1}{4}\log_2(4/3)$, quantifying LLL's theoretical slack. | Emitted in execution telemetry. |
| **Custom Parameterized Live Runner** | [`experiments/demo/run_custom_demo.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/demo/run_custom_demo.py#L65-L165) | `run_parameterized_attack(l, m, seed)` | End-to-end execution of synthetic generation, lattice reduction, extraction, and verification for custom inputs. | Invoked as isolated subprocess by `serve.py`. |
| **Paired LLL vs BKZ Runner** | [`experiments/phase2b/pilot_runner.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/phase2b/pilot_runner.py#L180-L310) | `Phase2BPilotRunner.run_single_instance(...)` | Generates canonical instance, runs LLL, then feeds LLL basis into BKZ-10 and BKZ-20 under subprocess isolation. | Executed during Phase 2B pilot experiments. |
| **Root Hermite Factor Monitor** | [`experiments/phase2b/pilot_runner.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/phase2b/pilot_runner.py#L140-L155) | `compute_rhf(basis, D, log2_det)` | Computes $\delta_{\text{RHF}} = (\|b_1\| / (\det \mathcal{L})^{1/D})^{1/D}$. | Logged in `phase2b_pilot_runs.csv`. |
| **Synthetic Timing Noise Generator** | [`experiments/noisy_leakage/model.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/model.py#L50-L100) | `NoisyTimingGenerator.generate_observation(...)` | Generates execution time $T = t_{\text{base}} + t_{\text{iter}} \cdot B + \mathcal{N}(0, \sigma^2)$, segregating public vs quarantined truth. | Executed during noisy leakage experiment runs. |
| **Bayesian Nonce Bound Estimator** | [`experiments/noisy_leakage/estimator.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/estimator.py#L65-L145) | `MinervaLeakageEstimator.estimate_bayesian_posterior(...)` | Evaluates $P(B=b \mid T_i) \propto P(T_i \mid B=b) P(B=b)$ to determine credible upper bound $\hat{B}_i$. | Called by noisy leakage runner to filter signatures. |
| **Variable-Bound Kannan Lattice** | [`experiments/noisy_leakage/variable_lattice.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/variable_lattice.py#L40-L120) | `VariableLatticeConstructor.construct(...)` | Builds $(m+2) \times (m+2)$ Kannan embedding matrix with per-row diagonal weights $W_i = 2^{\hat{l}_i}$. | Called by `experiments/noisy_leakage/run_experiment.py`. |
| **Local Backend HTTP Server** | [`showcase/serve.py`](file:///Users/prikshit/Documents/NonceGuard/showcase/serve.py#L75-L145) | `NonceGuardRequestHandler` | Loopback server on 127.0.0.1:8000 handling `/api/demo/run`, parameter validation, and static routing. | Launched by `run_showcase.sh`. |
| **React Showcase Root** | [`showcase/src/App.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/App.tsx#L44-L525) | `App` | Top-level state manager controlling section routing, theme toggle, reading mode, and dataset ingestion. | Mounts at `#root` in `showcase/index.html`. |
| **Live Demo Instrument Controller** | [`showcase/src/components/DemoLauncher.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/DemoLauncher.tsx#L50-L210) | `DemoLauncher` | Renders parameter sliders, preset loaders, dispatches HTTP POST requests to backend, and displays verification proof. | Mounted in `App.tsx` on `#demo`. |

---

## 2. Directory Structure & File Provenance

```text
/Users/prikshit/Documents/NonceGuard
├── src/                               # Core Cryptographic Library (Python)
│   ├── ecdsa/
│   │   └── signer.py                  # secp256k1 curve parameters, point arithmetic, ECDSA sign/verify
│   ├── leakage/
│   │   └── generator.py               # Deterministic MSB/LSB nonce truncation & bit-shift logic
│   ├── hnp/
│   │   └── equations.py               # Linearization of ECDSA signatures into HNP parameters (alpha, t)
│   ├── lattice/
│   │   └── constructor.py             # Construction of (m+2)x(m+2) Kannan embedding integer matrices
│   └── attacks/
│       └── baseline.py                # LLL reduction execution, vector scanning, candidate key extraction
│
├── experiments/                       # Research Experiment Suites & Runners
│   ├── demo/
│   │   ├── run_demo.py                # Preset demonstration script (fixed seeds 7300 & 5400)
│   │   └── run_custom_demo.py         # Arbitrary parameter (l, m, seed) solver with strict safety bounds
│   ├── phase2b/
│   │   ├── instances.py               # Canonical HNP instance generator with SHA-256 instance hashing
│   │   └── pilot_runner.py            # Paired evaluation engine: LLL vs. BKZ-10 vs. BKZ-20 (timeout: 300s)
│   ├── noisy_leakage/
│   │   ├── model.py                   # Calibrated synthetic Gaussian execution timing latency model
│   │   ├── estimator.py               # Bayesian posterior log-likelihood estimator & quantile tracker
│   │   ├── variable_lattice.py        # Kannan matrix with non-uniform diagonal weighting W_i = 2^(l_i)
│   │   └── run_experiment.py          # 40-trial empirical evaluation across 4 noise ratios (0.0 to 1.0)
│   └── results/                       # Historical Recorded Empirical CSV Files
│       ├── phase2a_full.csv           # 250 trials across 25 parameter cells (l in [3..8], m in [10..60])
│       ├── phase2b_pilot_runs.csv     # 205 reduction runs (68 paired instances, b=35, c=0)
│       ├── phase2b_external_replication.csv # 100 trials replicating Minerva published configurations
│       └── phase2a_boundary_l8_supplement.csv # 120-run high-resolution study across m in [30..40]
│
├── showcase/                          # React + TypeScript Production Research Frontend
│   ├── serve.py                       # Python 3 loopback HTTP server (127.0.0.1:8000) with safe API proxy
│   ├── index.html                     # HTML5 entrypoint with KaTeX and Google Fonts
│   ├── src/
│   │   ├── App.tsx                    # Root routing controller, hash listener, and global dataset fetcher
│   │   ├── types.ts                   # TypeScript interfaces for all experimental datasets and telemetry
│   │   └── components/
│   │       ├── Overview.tsx           # Hero section, V1 video backdrop, telemetry summary, mode cards
│   │       ├── Phase2AExplorer.tsx    # 250-trial interactive heatmap grid with cell inspector drawer
│   │       ├── LllBkzComparison.tsx   # 68-pair comparison scatter plot, contingency matrix, runtime graphs
│   │       ├── ReplicationView.tsx    # External benchmark cards (Minerva / Breitner & Heninger)
│   │       ├── NoisyLeakageView.tsx   # 40-trial noisy timing jitter distribution and filtering thresholds
│   │       ├── DemoLauncher.tsx       # Live cryptographic runner with parameter sliders & verification badge
│   │       ├── PipelineExplainer.tsx  # 4-stage pedagogical walkthrough with V2/V3 video players & HNP graph
│   │       └── Limitations.tsx        # Structured limitations, synthetic disclosures, and theoretical glossary
│   └── public/
│       ├── data/                      # Precomputed JSON datasets compiled from historical CSVs
│       └── videos/                    # Web-optimized MP4 media assets & WebP/JPG poster frames
│
├── tests/                             # Automated Regression Suite (Pytest + SageMath)
│   ├── test_ecdsa.py                  # Point arithmetic, signature verification, and edge-case testing
│   ├── test_hnp.py                    # Algebraic validity of HNP linear transformations
│   ├── test_leakage.py                # MSB and LSB bit extraction accuracy assertions
│   ├── test_phase1_5_validation.py    # Dimension checks and determinant preservation
│   ├── test_phase2b_validation.py     # Unimodularity, control recovery, and wrong candidate rejection
│   └── test_noisy_leakage.py          # Ground-truth quarantine, bound satisfaction, and noise statistics
│
└── reports/                           # Academic Publications & Audit Dossiers
    ├── NonceGuard_Final_Faculty_Report.pdf  # Exact 2-page publication-grade report for lab faculty
    ├── NonceGuard_Lab_Readiness_Report_1Page.pdf # 1-page executive summary with faculty sign-off grid
    └── figures/                       # Publication plots, architectural diagrams, and captured screenshots
```

---

## 3. Detailed Walkthrough of Core Computational Routines

### 3.1 ECDSA Nonce Linearization to HNP
In [`src/hnp/equations.py`](file:///Users/prikshit/Documents/NonceGuard/src/hnp/equations.py), the transformation from a signature $(r_i, s_i)$ under message hash $z_i$ into an HNP linear inequality proceeds as follows:

```python
# 1. Compute modular inverses:
s_inv = inv_mod(s, n)

# 2. Derive linear coefficients:
alpha = (s_inv * r) % n        # t_i in standard notation
beta  = (s_inv * z) % n        # u_i base term

# 3. Incorporate known MSBs:
# Since k_i = (MSB << shift) + k_LSB:
known_k = (msb_val << shift) % n
t = (known_k - beta) % n       # Shifted offset

# Resulting relation:
# k_LSB ≡ (alpha * d - t) (mod n)
```

### 3.2 Kannan Embedding Matrix Construction
In [`src/lattice/constructor.py`](file:///Users/prikshit/Documents/NonceGuard/src/lattice/constructor.py), the lattice basis matrix $M$ is constructed as an $(m+2) \times (m+2)$ integer matrix:

$$\begin{pmatrix}
2^l \cdot n & 0 & \dots & 0 & 0 & 0 \\
0 & 2^l \cdot n & \dots & 0 & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
0 & 0 & \dots & 2^l \cdot n & 0 & 0 \\
2^l \cdot \alpha_1 & 2^l \cdot \alpha_2 & \dots & 2^l \cdot \alpha_m & 1 & 0 \\
2^l \cdot u_1 & 2^l \cdot u_2 & \dots & 2^l \cdot u_m & 0 & n
\end{pmatrix}$$

* Rows $0 \dots m-1$ enforce the modular congruence modulo $n$.
* Row $m$ encodes the unknown private key multiplier $d$.
* Row $m+1$ introduces the constant vector shift $u_i = t_i + 2^{256-l-1}$.
* Column scaling $2^l$ normalizes the coefficient magnitude relative to the target vector bound.

### 3.3 Candidate Private Key Extraction & Strict Verification
In [`src/attacks/baseline.py`](file:///Users/prikshit/Documents/NonceGuard/src/attacks/baseline.py) and [`experiments/demo/run_custom_demo.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/demo/run_custom_demo.py), rows of the LLL-reduced basis are searched for the target coordinates:

```python
# Target vector is expected to terminate with (..., ±d, ∓n)
candidates = []
for row in reduced_basis:
    last_val = row[m+1]
    if last_val == -n:
        d_cand = int(row[m]) % n
        if d_cand > 0:
            candidates.append(d_cand)
    elif last_val == n:
        d_cand = int(-row[m]) % n
        if d_cand > 0:
            candidates.append(d_cand)

# Cryptographic Point Verification (MANDATORY):
for cand in candidates:
    if scalar_mult(cand, (Gx, Gy)) == pubkey:
        verification_passed = True
        recovered_key = cand
        break
```
If no candidate satisfies $[d_{\text{cand}}]G = Q$, the execution correctly returns `verification_passed: False` and `success: False`. Spurious lattice vectors are never accepted as valid private keys.

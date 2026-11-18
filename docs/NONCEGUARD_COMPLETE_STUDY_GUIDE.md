# NonceGuard: Complete Project Study Guide & Faculty Viva Reference

**Target Repository:** `/Users/prikshit/Documents/NonceGuard`  
**Purpose:** Comprehensive, beginner-friendly technical reference, mathematical foundation, and viva defense guide for the entire NonceGuard project.

---

# Table of Contents
1. [Part 1: Complete Project Architecture](#part-1-complete-project-architecture)
2. [Part 2: Page-by-Page Application Reference](#part-2-page-by-page-application-reference)
3. [Part 3: Complete Mathematical Reference (Topics 1–26)](#part-3-complete-mathematical-reference)
4. [Part 4: Experiment-by-Experiment Reference](#part-4-experiment-by-experiment-reference)
5. [Part 5: Backend & Code Execution Walkthrough](#part-5-backend--code-execution-walkthrough)
6. [Part 6: Visualization & Interaction Reference](#part-6-visualization--interaction-reference)
7. [Part 7: Limitations & Scientific Accuracy Disclosures](#part-7-limitations--scientific-accuracy-disclosures)
8. [Part 8: Source Code Implementation Mapping](#part-8-source-code-implementation-mapping)
9. [Part 9: External Academic Literature & Citations](#part-9-external-academic-literature--citations)
10. [Part 10: 15-Lesson Structured Study Curriculum](#part-10-15-lesson-structured-study-curriculum)

---

# Part 1: Complete Project Architecture

### 1.1 What NonceGuard Is
NonceGuard is an empirical research laboratory and interactive visualization platform that evaluates the vulnerability of the **Elliptic Curve Digital Signature Algorithm (ECDSA)** when ephemeral random values (nonces) leak partial or noisy information. It pairs a rigorous Python/SageMath computational engine with a React/TypeScript frontend to demonstrate how partial nonce biases allow private keys to be reconstructed via lattice basis reduction.

### 1.2 The Core Problem Under Investigation
In ECDSA, knowing the private key $d$ allows an attacker to forge arbitrary digital signatures. Cryptographic standards guarantee that finding $d$ from the public key $Q = dG$ is computationally impossible because the Elliptic Curve Discrete Logarithm Problem (ECDLP) is intractable on secure curves like secp256k1. 

However, ECDSA relies on a per-signature random secret scalar called a **nonce** ($k$). NonceGuard investigates:
> *If an attacker cannot break ECDLP directly, but learns a tiny amount of side-channel information about the nonces (e.g., just 3 to 8 leading bits across several dozen signatures), can they reconstruct the full 256-bit private key $d$ using lattice algorithms?*

### 1.3 Why ECDSA Nonce Leakage Matters
Unlike RSA, where signature generation does not require ephemeral secrets, ECDSA requires a freshly sampled, perfectly uniform nonce $k \in [1, n-1]$ for every single signature:
* If a nonce is ever **reused** across two different messages, the private key can be computed instantly via basic algebra: $d \equiv (s_1 k - z_1) r_1^{-1} \pmod n$. (This was the exact flaw that allowed the PlayStation 3 code-signing key to be extracted in 2010).
* Even if nonces are never reused, **partial leakage** (e.g., knowing that the top 8 bits are zero because of microarchitectural cache misses or variable-time scalar multiplication loops) introduces statistical skew. NonceGuard demonstrates that this statistical bias exposes modular linear inequalities that lattice reduction algorithms can exploit.

### 1.4 Why the Hidden Number Problem (HNP) Is Relevant
In 1996, Dan Boneh and Venkatesan formulated the **Hidden Number Problem (HNP)**: finding a hidden field element $\alpha$ given many approximate modular multiples $t_i \alpha \pmod p$. In ECDSA, the signing equation is:
$$s_i k_i \equiv z_i + r_i d \pmod n$$
Rearranging for $k_i$:
$$k_i \equiv (r_i s_i^{-1}) d + (z_i s_i^{-1}) \pmod n$$
Letting $t_i = r_i s_i^{-1} \bmod n$ and $u_i = z_i s_i^{-1} \bmod n$, we obtain:
$$k_i \equiv t_i d + u_i \pmod n$$
When leading bits leak, $k_i$ is bounded by a known constant ($k_i < 2^{256-l}$). This converts ECDSA private-key recovery directly into an instance of the Hidden Number Problem.

### 1.5 Why Lattice Reduction Is Used
Lattices are discrete periodic grids of vectors in multidimensional space. Kannan's embedding technique formulates the HNP as a search for an unusually short non-zero vector in an $(m+1)$ or $(m+2)$-dimensional lattice. 
Lattice reduction algorithms—such as the **Lenstra–Lenstra–Lovász (LLL)** algorithm and the **Block Korkine–Zolotarev (BKZ)** algorithm—transform an arbitrary basis of a lattice into an almost-orthogonal basis consisting of short vectors. If the leakage $l$ and signature count $m$ provide sufficient mathematical constraint, the shortest vector in the reduced basis directly reveals the private key $d$.

### 1.6 What the Experimental Pipeline Does
The automated pipeline executes seven deterministic stages:
1. **Key Generation:** Generates a synthetic private key $d$ and public key $Q = dG$ on the secp256k1 curve.
2. **Biased Signature Sampling:** Produces $m$ signatures where nonces satisfy $k_i < 2^{256-l}$ ($l$ leading zero bits).
3. **Linearization:** Calculates HNP multipliers $t_i \equiv r_i s_i^{-1} \pmod n$ and shifts $u_i \equiv z_i s_i^{-1} \pmod n$.
4. **Lattice Construction:** Assembles the Kannan embedding matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$.
5. **Basis Reduction:** Executes LLL or BKZ-20 reduction using SageMath/FLINT.
6. **Candidate Extraction:** Scans the basis rows to extract candidate scalar $d_{\text{cand}}$.
7. **Public-Key Verification:** Checks whether $[d_{\text{cand}}]G = Q$ on secp256k1.

### 1.7 How the Frontend Communicates with the Backend
* The **React frontend** runs on Vite (port 5173).
* Precomputed experimental results (Phase 2A, Phase 2B, External Benchmarks, Noisy Leakage) are stored as static JSON files in `showcase/public/data/` and loaded client-side for zero latency and instant exploration.
* For the **Live Demonstration**, the frontend sends an HTTP POST request to `/api/demo/run` on the local Python server (`showcase/serve.py`, port 8000). The server validates inputs, launches SageMath in an isolated subprocess with a 35-second timeout, verifies candidate correctness, and returns structured JSON telemetry.

### 1.8 How Recovered Candidates Are Verified
A recovered vector from lattice reduction is **not** automatically assumed to be the private key. The pipeline enforces a mandatory elliptic curve check:
$$\text{verification\_passed} = ([d_{\text{cand}}]G \stackrel{?}{=} Q)$$
If the point multiplication does not equal the target public key $Q$, or if algebraic checks fail, the candidate is discarded as a spurious shortest vector.

### 1.9 Main Research Contributions
1. A reproducible, end-to-end Python/SageMath experimental framework for secp256k1 nonce leakage.
2. A 250-trial empirical baseline mapping recovery thresholds across $l \in [3, 8]$ and $m \in [10, 60]$.
3. A paired algorithm pilot (68 paired instances) rigorously quantifying BKZ-20's advantage over LLL ($p \approx 5.82 \times 10^{-11}$).
4. Replication of published benchmark configurations (100 trials, 93 recoveries).
5. A synthetic noisy timing-leakage extension evaluating Bayesian bound estimation under execution jitter.
6. A verified web laboratory featuring real-time backend execution.

### 1.10 What NonceGuard Does Not Claim
* NonceGuard does **not** claim to invent a new cryptographic attack (it studies the Boneh-Venkatesan HNP and Kannan embedding).
* It does **not** claim physical side-channel discovery on real smartcards or microprocessors (the timing model is synthetic Gaussian software jitter).
* It does **not** claim unconstrained real-world exploitability (the noisy extension uses preselected short-nonce candidates).
* It does **not** break secp256k1 when nonces are generated securely (e.g., via RFC 6979).

---

### 1.11 End-to-End System Architecture Diagram

```mermaid
graph TD
    subgraph Core_Crypto_Engine ["Core Cryptographic Engine (src/)"]
        EC["ECDSA Key & Signer<br/>(src/ecdsa/signer.py)"]
        LEAK["Leakage Model<br/>(src/leakage/generator.py)"]
        HNP["HNP Linearization<br/>(src/hnp/equations.py)"]
        LAT["Lattice Constructor<br/>(src/lattice/constructor.py)"]
        ATT["Baseline Solver<br/>(src/attacks/baseline.py)"]
    end

    subgraph Experiments ["Empirical Evaluation Suites (experiments/)"]
        P2A["Phase 2A Baseline<br/>(experiments/runners/)"]
        P2B["Phase 2B LLL vs BKZ<br/>(experiments/phase2b/)"]
        REP["Benchmark Replications<br/>(experiments/diagnostics/)"]
        NOISE["Noisy Timing Extension<br/>(experiments/noisy_leakage/)"]
    end

    subgraph Data_Artifacts ["Historical Experimental Data (experiments/results/)"]
        CSV_P2A[("phase2a_full.csv<br/>(250 trials)")]
        CSV_P2B[("phase2b_pilot_runs.csv<br/>(205 runs / 68 pairs)")]
        CSV_REP[("phase2b_external_replication.csv<br/>(100 trials)")]
        CSV_NOISE[("noisy_leakage_runs.csv<br/>(40 trials)")]
    end

    subgraph Data_Build ["Build Pipeline (showcase/scripts/)"]
        BUILD["build_data.py"]
        JSON_DATA[("showcase/public/data/*.json")]
    end

    subgraph Presentation_Layer ["Showcase Frontend (React + Vite)"]
        APP["App.tsx Router & Hash Listener"]
        OVERVIEW["Overview.tsx<br/>(Hero V1 Video)"]
        V_P2A["Phase2AExplorer.tsx<br/>(Heatmap Grid)"]
        V_P2B["LllBkzComparison.tsx<br/>(Paired Scatter)"]
        V_REP["ReplicationView.tsx<br/>(Benchmark Cards)"]
        V_NOISE["NoisyLeakageView.tsx<br/>(Noise Plots)"]
        V_PIPE["PipelineExplainer.tsx<br/>(Videos V2 & V3)"]
        V_DEMO["DemoLauncher.tsx<br/>(Live Controls)"]
        V_LIMIT["Limitations.tsx<br/>(Integrity Cards)"]
    end

    subgraph Live_Backend ["Live Demonstration Backend"]
        SERVER["showcase/serve.py<br/>(Port 8000 Loopback)"]
        RUNNER["run_custom_demo.py<br/>(SageMath Subprocess)"]
        SECP_CHECK["Point Check<br/>[d_cand]G == Q"]
    end

    EC --> LEAK --> HNP --> LAT --> ATT
    Core_Crypto_Engine --> Experiments
    P2A --> CSV_P2A
    P2B --> CSV_P2B
    REP --> CSV_REP
    NOISE --> CSV_NOISE

    CSV_P2A & CSV_P2B & CSV_REP & CSV_NOISE --> BUILD --> JSON_DATA
    JSON_DATA --> APP

    APP --> OVERVIEW & V_P2A & V_P2B & V_REP & V_NOISE & V_PIPE & V_DEMO & V_LIMIT

    V_DEMO -- "HTTP POST /api/demo/run" --> SERVER
    SERVER -- "Parameters (l, m, seed)" --> RUNNER
    RUNNER --> SECP_CHECK
    SECP_CHECK -- "Verification JSON" --> SERVER
    SERVER -- "HTTP 200 / 400" --> V_DEMO
```

---

# Part 2: Page-by-Page Application Reference

NonceGuard features eight dedicated research views accessible via top-level tab navigation or URL hash routing.

---

### Route 1: Overview (`#overview`)
* **A. Purpose:** Provides a high-impact, cinematic executive summary of the entire research project, introducing the problem, global telemetry metrics, quick-start matrix, and pedagogical mode toggle.
* **B. What Appears on Screen:**
  * **Hero Header:** Google Flow V1 cinematic lattice background video (`hero_lattice_v1.mp4`) with overlaid typography.
  * **Telemetry Ribbon:** Live badges showing curve (`secp256k1`), dataset size (`N=490+` empirical runs), baseline rate (`8.8%`), and code freeze tag (`viva-freeze`).
  * **Mode Selector:** Guided vs. Technical reading mode pill.
  * **Quick-Start Exploration Cards:** Direct jump buttons into Baseline Grid, LLL vs BKZ, and Live Demo.
* **C. Component Reference:** [`showcase/src/components/Overview.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Overview.tsx#L1-L320), mounted in `showcase/src/App.tsx:468`.
* **D. Data Source:** Ingests `phase2aData` (`phase2a_full.json`) and `phase2bData` (`phase2b_pilot.json`) loaded by `App.tsx`.
* **E. Interactions:**
  * Clicking "Explore Baseline Matrix" calls `onNavigate('phase2a')`.
  * Clicking "Launch Live Demonstration" calls `onNavigate('demo')`.
  * Toggling "Guided Mode" reveals simplified explanations; "Technical Mode" exposes mathematical notation.
* **F. Mathematical Foundation:**
  * Displayed ECDSA signing relation: $s \equiv k^{-1}(z + r d) \pmod n$.
  * Gaussian heuristic gap $\Delta$: distance between the expected shortest lattice vector and target projection.
* **G. Key Concepts to Understand:**
  1. What ECDSA is and where it is used (cryptocurrencies, TLS certificates).
  2. The distinction between full nonce reuse and partial nonce leakage.
  3. Why secp256k1 was chosen as the target curve.
  4. What the reading modes (Guided vs. Technical) do.
  5. What the `viva-freeze` tag represents.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: Why is NonceGuard necessary if ECDSA is mathematically secure?*  
    **A:** ECDSA's mathematical security assumes perfect, uniform randomness. In hardware or software implementations, physical side channels leak partial nonce bits, creating statistical vulnerabilities that lattice mathematics can break without solving discrete logarithms.
  * *Q2: What is the significance of the secp256k1 curve?*  
    **A:** It is the standard Koblitz curve specified by Certicom and used in Bitcoin, Ethereum, and major blockchain networks, with prime order $n \approx 2^{256}$.
  * *Q3: What does the telemetry banner communicate?*  
    **A:** It shows that the showcase is backed by real, audited experimental runs rather than simulated UI mockups.
  * *Q4: What is the role of Guided Mode?*  
    **A:** It adapts visual commentary for broader audiences while Technical Mode enables formal mathematical scrutiny.
  * *Q5: Is this a live blockchain exploit?*  
    **A:** No, it is an offline empirical laboratory evaluating the mathematical limits of lattice reduction.
* **I. Demonstration Instructions:**
  1. Open `http://localhost:5173/#overview`.
  2. Point out the hero video showing the geometric lattice transformation.
  3. Toggle between Guided and Technical mode to demonstrate pedagogical adaptability.
  4. Click "Explore Baseline Matrix" to transition smoothly to Phase 2A.

---

### Route 2: Phase 2A — Baseline Recovery (`#phase2a`)
* **A. Purpose:** Maps the empirical boundary of LLL-based private key recovery across 25 parameter configurations ($l \in [3, 8]$, $m \in [10, 60]$), proving that recovery requires reaching a super-critical threshold.
* **B. What Appears on Screen:**
  * **Interactive Heatmap Matrix:** Rows represent leaked bits $l \in \{3, 4, 5, 6, 7, 8\}$; columns represent signature counts $m \in \{10, 20, 30, 40, 50, 60\}$. Cells are color-coded from dark slate (0%) to electric lime (100%).
  * **Inspector Drawer:** Selecting any cell opens a sidebar displaying trial count ($N=10$), successes, empirical rate, Wilson 95% confidence interval, average runtime, and individual run seed hashes.
* **C. Component Reference:** [`showcase/src/components/Phase2AExplorer.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Phase2AExplorer.tsx#L1-L420), mounted in `showcase/src/App.tsx:476`.
* **D. Data Source:** `showcase/public/data/phase2a_full.json`, compiled from `experiments/results/phase2a_full.csv` (250 trials).
* **E. Interactions:**
  * Clicking any cell updates `selectedCell` state and displays exact seed-level trial logs in the right inspector drawer.
  * Hovering displays cell tooltips with empirical percentages.
* **F. Mathematical Foundation:**
  * Wilson Score Confidence Interval for binomial parameter $p$:
    $$\hat{p} \pm \frac{z}{1 + z^2/n}\sqrt{\frac{\hat{p}(1-\hat{p})}{n} + \frac{z^2}{4n^2}}$$
  * Theoretical Gaussian Heuristic gap condition:
    $$\Delta = \log_2(\sigma(\mathcal{L})) - \log_2(\|v_{\text{target}}\|)$$
    When $\Delta < 0$, LLL fails ($0\%$ recovery). When $\Delta > 0$, recovery emerges.
* **G. Key Concepts to Understand:**
  1. Meaning of $l$: number of known leading zero bits per nonce.
  2. Meaning of $m$: number of collected signatures.
  3. Why $l \le 5$ exhibits 0% recovery across all tested $m$.
  4. Why $l=8, m \ge 40$ achieves 100% deterministic recovery.
  5. The transition cell at $l=6, m=50$ (20% recovery).
* **H. Viva Preparation Questions & Answers:**
  * *Q1: Why are there 10 trials per cell?*  
    **A:** 10 independent trials provide a preliminary distribution check across different private keys and seeds within a manageable computational budget.
  * *Q2: Why could LLL not recover keys at $l=5$ even with $m=60$?*  
    **A:** At $l=5$, the target vector norm exceeds the lattice's expected minimum distance ($\Delta < 0$). LLL outputs a shorter spurious vector rather than the target private key.
  * *Q3: Does 100% at $l=8, m=40$ mean recovery is mathematically guaranteed?*  
    **A:** It means recovery succeeded across all 10 tested instances in this sample. It demonstrates high empirical probability, not an absolute mathematical theorem.
  * *Q4: What is the overall recovery rate across the grid?*  
    **A:** Exactly 22 recoveries out of 250 trials (8.8%).
  * *Q5: How long did LLL take per trial?*  
    **A:** Under 0.5 seconds for all cells with dimension $D \le 62$.
* **I. Demonstration Instructions:**
  1. Click cell $(l=5, m=50)$: point out the 0/10 recovery rate and negative gap in the inspector drawer.
  2. Click cell $(l=6, m=50)$: show the initial transition point with 2/10 recoveries.
  3. Click cell $(l=8, m=40)$: highlight the jump to 10/10 (100%) recovery and positive gap $\Delta > +1.0$ bits.

---

### Route 3: Phase 2B — LLL vs. BKZ (`#phase2b`)
* **A. Purpose:** Demonstrates how block Korkine-Zolotarev (BKZ) reduction overcomes boundary instances where standard polynomial-time LLL fails, rigorously evaluating 68 strictly paired instances.
* **B. What Appears on Screen:**
  * **Paired Scatter Plot:** Log-scale runtime vs. basis reduction quality (root Hermite factor).
  * **$2 \times 2$ Contingency Matrix:** Visual table comparing concordant and discordant outcomes.
  * **Filter Controls:** Toggle between "All Instances", "BKZ-20 Advantage Only", and "Concordant Failures".
* **C. Component Reference:** [`showcase/src/components/LllBkzComparison.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/LllBkzComparison.tsx#L1-L380), mounted in `showcase/src/App.tsx:485`.
* **D. Data Source:** `showcase/public/data/phase2b_pilot.json`, compiled from `experiments/results/phase2b_pilot_runs.csv` (205 reduction runs across 69 unique instances).
* **E. Interactions:**
  * Clicking contingency filter pills filters the paired instance list in real time.
  * Clicking an instance row highlights its position on the paired scatter plot.
* **F. Mathematical Foundation:**
  * Root Hermite Factor (RHF): $\delta_{\text{RHF}} = (\|b_1\| / (\det \mathcal{L})^{1/D})^{1/D}$. LLL yields $\delta \approx 1.013$; BKZ-20 yields $\delta \approx 1.008$.
  * Two-sided Exact McNemar Test on discordant pairs ($b=35, c=0$):
    $$p = 2 \times (0.5)^{35} = 5.820766 \times 10^{-11}$$
* **G. Key Concepts to Understand:**
  1. Difference between LLL ($\beta=2$) and BKZ ($\beta=10, 20$).
  2. What a paired experimental design means (identical instances fed to both solvers).
  3. Why LLL-only success was 0 (BKZ-20 monotonically preserves shorter bases).
  4. The 35 instances where BKZ-20 succeeded while LLL failed.
  5. The statistical meaning of the McNemar test.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: Why did you test BKZ-20 instead of BKZ-50 or higher?*  
    **A:** BKZ runtime grows exponentially with block size $\beta$. BKZ-20 provided an optimal trade-off: significant basis quality improvement with runtimes staying under 3 seconds per instance.
  * *Q2: What do the 35 discordant instances prove?*  
    **A:** They prove that in the boundary regime where the Gaussian gap is marginally positive, stronger reduction quality directly converts unrecovered instances into successful recoveries.
  * *Q3: Why are there 68 paired instances instead of 69?*  
    **A:** One instance at $(l=4, m=90)$ completed under LLL but timed out before BKZ-20 finished, so it was excluded to maintain strict pair integrity.
  * *Q4: What is the null hypothesis of the McNemar test?*  
    **A:** That LLL and BKZ-20 have an equal probability of success on discordant instances ($p=0.5$).
  * *Q5: Does BKZ-20 solve the $l=4$ barrier?*  
    **A:** No, all three algorithms failed at $l=4, m=90$ because the required lattice dimension ($D \ge 92$) requires larger block sizes ($\beta \ge 50$) or sieving.
* **I. Demonstration Instructions:**
  1. Navigate to `#phase2b`.
  2. Point out the Contingency Matrix showing `Both: 14`, `BKZ-20 Only: 35`, `LLL Only: 0`, and `Neither: 19`.
  3. Click the filter "BKZ-20 Advantage Only (35)" to isolate the instances where BKZ made the difference.
  4. Explain the McNemar exact $p$-value ($5.82 \times 10^{-11}$) verifying statistical significance.

---

### Route 4: External Benchmarks (`#replication`)
* **A. Purpose:** Validates NonceGuard's implementation by replicating parameter configurations from landmark published studies (Minerva / CVE-2019-15840 and Breitner & Heninger 2019).
* **B. What Appears on Screen:**
  * **Benchmark Summary Card:** Displays total replication rate (93/100, 93.0%).
  * **Configuration Breakdown Cards:** Five cards showing performance across $(m=2, l=128)$, $(m=3, l=86)$, $(m=4, l=66)$, $(m=20, l=14)$, and $(m=40, l=8)$.
  * **Methodological Distinction Banner:** Declares that these are comparative benchmark evaluations rather than exact hardware replications.
* **C. Component Reference:** [`showcase/src/components/ReplicationView.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/ReplicationView.tsx#L1-L260), mounted in `showcase/src/App.tsx:493`.
* **D. Data Source:** `showcase/public/data/replication.json`, compiled from `experiments/results/phase2b_external_replication.csv` (100 trials).
* **E. Interactions:**
  * Clicking individual benchmark configuration cards highlights parameters, literature context, and trial outcomes.
* **F. Mathematical Foundation:**
  * Low-dimension high-leakage relation: when $l=128$ bits leak, only $m=2$ signatures are required to create a lattice of dimension $D=4$ where the target vector norm is exceptionally small ($2^{128} \ll n$).
* **G. Key Concepts to Understand:**
  1. The Minerva vulnerability (CVE-2019-15840) and leading zero nonce leakage.
  2. How extreme leakage ($l=128$) dramatically reduces required signature count ($m=2$).
  3. Why NonceGuard replicated published parameter settings.
  4. The difference between synthetic parameter replication and physical oscilloscope side-channel capture.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: Why did you replicate external benchmarks?*  
    **A:** To ensure our HNP formulation, Kannan lattice construction, and candidate extraction logic produce results consistent with peer-reviewed literature.
  * *Q2: Why did $(m=2, l=128)$ achieve 16/20 instead of 20/20?*  
    **A:** With only 2 signatures, random modular fluctuations occasionally leave spurious lattice vectors shorter than the target vector.
  * *Q3: What paper established the $(40, 8)$ benchmark?*  
    **A:** Breitner and Heninger (Financial Cryptography 2019) demonstrated practical recovery on Bitcoin signatures with 8-bit nonce bias.
* **I. Demonstration Instructions:**
  1. Open `#replication`. Show the overall 93/100 recovery score.
  2. Highlight the trade-off: high leakage ($l=128$) requires few signatures ($m=2$), whereas low leakage ($l=8$) requires many signatures ($m=40$).

---

### Route 5: Noisy Timing Leakage (`#noisy-leakage`)
* **A. Purpose:** Explores how timing jitter impacts nonce estimation, presenting a 40-trial synthetic study across four calibrated Gaussian noise conditions with Bayesian bound estimation.
* **B. What Appears on Screen:**
  * **Prominent Synthetic Disclosure Banner:** Clearly declares that timing data is simulated Gaussian jitter, not physical hardware measurements.
  * **Noise Sensitivity Table:** 10 trials each at noise ratios $\sigma/t_{\text{iter}} \in \{0.0, 0.25, 0.50, 1.00\}$.
  * **Distribution Curve & Jitter Scatter:** Visualizes execution time spreading as $\sigma$ increases.
* **C. Component Reference:** [`showcase/src/components/NoisyLeakageView.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/NoisyLeakageView.tsx#L1-L340), mounted in `showcase/src/App.tsx:518`.
* **D. Data Source:** `showcase/public/data/noisy_leakage.json`, compiled from `experiments/noisy_leakage/results/noisy_leakage_runs.csv` (40 trials).
* **E. Interactions:**
  * Selecting a noise condition updates the active distribution curve and table rows.
* **F. Mathematical Foundation:**
  * Simulated execution time: $T_i = t_{\text{base}} + t_{\text{iter}} \cdot B_i + \mathcal{N}(0, \sigma^2)$.
  * Bayesian posterior estimation: $P(B=b \mid T_i) \propto P(T_i \mid B=b) P(B=b)$.
* **G. Key Concepts to Understand:**
  1. How execution timing reflects bit-length in non-constant-time scalar multiplication.
  2. What the noise ratio $\sigma/t_{\text{iter}}$ represents.
  3. Why recovery drops to 6/10 at $\sigma/t_{\text{iter}} = 1.00$.
  4. The preselected candidate pool disclosure ($l \ge 8$).
  5. The Bayesian prior mismatch limitation.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: Did you record real hardware timing?*  
    **A:** No, this is an explicit synthetic sensitivity investigation simulating Gaussian software jitter.
  * *Q2: Why does noise cause lattice attacks to fail?*  
    **A:** High jitter causes the Bayesian estimator to misclassify nonce lengths, violating the strict bound $k_i < \hat{B}_i$ and corrupting the lattice.
* **I. Demonstration Instructions:**
  1. Navigate to `#noisy-leakage`. Immediately point out the amber disclosure box.
  2. Compare $\sigma=0.0$ (10/10) vs. $\sigma=10.0$ (6/10).

---

### Route 6: Live Demonstration (`#demo`)
* **A. Purpose:** Provides an interactive cryptographic instrument allowing examiners to run live lattice reduction attacks against secp256k1 in real time, inspecting verifiable public-key recovery proofs.
* **B. What Appears on Screen:**
  * **Parameter Sliders:** Leaked bits $l \in [3, 16]$, Signatures $m \in [10, 60]$, Seed input.
  * **Preset Selector Buttons:** "Preset 1: Verified Success ($l=8, m=40$)" and "Preset 2: Known Failure ($l=5, m=50$)".
  * **Execution Console:** Displays real-time API state, execution duration, and lattice dimension.
  * **Verification Ledger:** Displays verification status (`PASS`/`FAIL`), point check $[d_{\text{cand}}]G \stackrel{?}{=} Q$, and algebraic consistency.
* **C. Component Reference:** [`showcase/src/components/DemoLauncher.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/DemoLauncher.tsx#L1-L490), mounted in `showcase/src/App.tsx:500`.
* **D. Data Source:** Live loopback HTTP API calls to `/api/demo/run` on `showcase/serve.py`.
* **E. Interactions:**
  * Clicking "Preset 1: Verified Success" sets $l=8, m=40, \text{seed}=7300$ and triggers execution.
  * Clicking "Preset 2: Known Failure" sets $l=5, m=50, \text{seed}=5400$ and triggers execution.
  * Clicking "Run Experiment" dispatches the current slider configuration.
* **F. Mathematical Foundation:**
  * Point verification: computes $[d_{\text{cand}}]G$ using secp256k1 curve equations and checks equality with public key $Q$.
  * Algebraic consistency check: asserts $(s_i k_i - h_i) r_i^{-1} \equiv d \pmod n$.
* **G. Key Concepts to Understand:**
  1. Real backend execution: SageMath executes on the host machine.
  2. Input boundary enforcement ($3 \le l \le 128, 2 \le m \le 100$).
  3. Subprocess isolation and 35-second execution timeout.
  4. Candidate verification rule: private keys are never accepted without $[d]G == Q$.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: How do you know the live demo isn't pre-recorded?*  
    **A:** You can enter any arbitrary 32-bit seed, and the backend executes SageMath fresh, returning execution runtime and live point verification proofs.
  * *Q2: Why is BKZ disabled in the live runner?*  
    **A:** High-dimension BKZ tour times can exceed interactive web timeouts. Only polynomial-time LLL ($< 1$ second) is enabled for live execution.
* **I. Demonstration Instructions:**
  1. Click "Preset 1: Verified Success". Watch the console execute in $\sim 0.4$ seconds and display the green `VERIFIED [d_cand]G == Q` badge.
  2. Click "Preset 2: Known Failure". Show that when gap is sub-critical, the system correctly reports failure without crashing.

---

### Route 7: Attack Pipeline (`#pipeline`)
* **A. Purpose:** Provides a 4-stage pedagogical walkthrough of the end-to-end mathematical attack flow, featuring Google Flow videos V2 and V3, an interactive HNP relationship graph, and an interactive 2D lattice basis reducer.
* **B. What Appears on Screen:**
  * **Stage 1 (Nonce Leakage):** Google Flow V3 network leakage video (`pipeline_network_v3.mp4`).
  * **Stage 2 (HNP Formulation):** Interactive HNP constraint graph (`HnpRelationshipGraph.tsx`).
  * **Stage 3 (Lattice Geometry):** Interactive 2D basis reduction simulator (`LatticeReductionInteractive.tsx`).
  * **Stage 4 (Reduction Math):** Google Flow V2 lattice basis transformation video (`reduction_transform_v2.mp4`).
* **C. Component Reference:** [`showcase/src/components/PipelineExplainer.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/PipelineExplainer.tsx#L1-L310), mounted in `showcase/src/App.tsx:506`.
* **D. Data Source:** Static interactive models and web-optimized video streams in `showcase/public/videos/`.
* **E. Interactions:**
  * Video play/pause buttons, seek bars, and fullscreen controls.
  * Parameter sliders on the interactive lattice simulator allowing manual basis skewing.
* **F. Mathematical Foundation:**
  * Matrix basis change: $B_{\text{reduced}} = U \cdot B_{\text{orig}}$, where $U \in \text{GL}_n(\mathbb{Z})$ has $\det(U) = \pm 1$.
* **G. Key Concepts to Understand:**
  1. The 4 sequential stages of the attack.
  2. The distinction between the 2D pedagogical lattice and the actual 42D research lattice.
  3. What unimodular transformations do to lattice determinants.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: Is the 2D lattice on this page the actual secp256k1 lattice?*  
    **A:** No, a 256-bit ECDSA attack lattice has dimension $D = m + 2 \approx 42$. The 2D visualizer is an educational illustration of basis reduction.
* **I. Demonstration Instructions:**
  1. Play Video V3 showing packet side-channel transmission.
  2. Scroll to the interactive 2D lattice and demonstrate how non-orthogonal vectors reduce to short, near-orthogonal basis vectors.

---

### Route 8: Methods & Limitations (`#limitations`)
* **A. Purpose:** Documents the theoretical foundations, algorithmic assumptions, and scientific boundaries of the project, ensuring academic transparency and honesty.
* **B. What Appears on Screen:**
  * **Five Core Limitation Cards:** Sample size limits, synthetic timing jitter, preselected candidate pools, curve scope (secp256k1 only), and benchmark reproduction differences.
  * **Mathematical Glossary:** Formal definitions of SVP, CVP, Kannan embedding, and Gaussian heuristic.
* **C. Component Reference:** [`showcase/src/components/Limitations.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Limitations.tsx#L1-L280), mounted in `showcase/src/App.tsx:512`.
* **D. Data Source:** Static academic documentation compiled from `docs/PHASE2A_ERRATA.md` and `docs/RELATED_WORK_AND_RESEARCH_GAP.md`.
* **E. Interactions:**
  * Collapsible glossary cards that expand on click.
* **F. Mathematical Foundation:**
  * Hermite factor definition and asymptotic runtime bounds for LLL ($O(D^5 \cdot \text{bits}^2)$) vs. BKZ ($2^{O(\beta)} \cdot \text{poly}(D)$).
* **G. Key Concepts to Understand:**
  1. Why academic integrity requires disclosing synthetic simulation constraints.
  2. How RFC 6979 prevents nonce leakage completely.
  3. The difference between Babai CVP and Kannan SVP embedding.
* **H. Viva Preparation Questions & Answers:**
  * *Q1: What is the primary defense against this attack?*  
    **A:** RFC 6979 deterministic nonce generation, which derives $k = \text{HMAC-SHA256}(d, z)$ deterministically, eliminating both RNG failures and side-channel leakage.
* **I. Demonstration Instructions:**
  1. Walk examiners through the 5 limitation cards, demonstrating intellectual honesty and deep technical understanding.

---

# Part 3: Complete Mathematical Reference

### Topic 1: Elliptic Curve Cryptography (ECC)
* **Simple Explanation:** Cryptography based on the algebraic structure of elliptic curves over finite fields.
* **Analogy:** Billiards on a curved surface: hitting a point $G$ multiple times $d$ lands on point $Q$. Finding $Q$ is easy; calculating how many times $d$ you hit the ball is nearly impossible.
* **Formulation:** $y^2 \equiv x^3 + ax + b \pmod p$.
* **Toy Example:** Over $\mathbb{F}_{23}$, $y^2 = x^3 + 1$. Points $(x, y)$ that satisfy the equation form an abelian group.
* **NonceGuard Connection:** Uses the secp256k1 curve ($y^2 = x^3 + 7 \pmod p$).
* **Source:** [`src/ecdsa/signer.py:4-10`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L4-L10).

### Topic 2: ECDSA
* **Simple Explanation:** The Elliptic Curve Digital Signature Algorithm, creating non-forgeable signatures.
* **Analogy:** A digital wax seal verifying author authenticity.
* **Formulation:** Private key $d$, Public key $Q = dG$. Signature is $(r, s)$.
* **Toy Example:** If $d=7, G=(2, 5)$, then $Q = 7 \cdot (2, 5)$.
* **Source:** [`src/ecdsa/signer.py:64-100`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L64-L100).

### Topic 3: Private Key, Public Key, and Generator Point
* **Simple Explanation:** $d \in [1, n-1]$ is a secret integer scalar. $G$ is a fixed standard base point. $Q = dG$ is the public curve point.
* **Formulation:** $Q = \underbrace{G + G + \dots + G}_{d \text{ times}}$.
* **Source:** [`src/ecdsa/signer.py:64-70`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L64-L70).

### Topic 4: ECDSA Signing and Verification
* **Formulation:**
  * Signing: $r = (kG)_x \bmod n$, $s \equiv k^{-1}(z + rd) \pmod n$.
  * Verification: $u_1 \equiv z s^{-1}$, $u_2 \equiv r s^{-1}$, check $(u_1 G + u_2 Q)_x \equiv r \pmod n$.
* **Source:** [`src/ecdsa/signer.py:72-100`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L72-L100).

### Topic 5: Message Hash ($z$)
* **Simple Explanation:** A 256-bit cryptographic digest of the message being signed ($z = \text{SHA-256}(M)$).
* **Source:** Passed as integer parameter `z` in `ECDSA.sign(privkey, z)`.

### Topic 6: Nonce ($k$)
* **Simple Explanation:** A temporary random integer sampled freshly for each signature. Must remain secret.
* **Source:** Generated via `secrets.randbelow(N)` in [`src/ecdsa/signer.py:75`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L75).

### Topic 7: Nonce Reuse Vulnerability
* **Simple Explanation:** Signing two messages ($z_1, z_2$) with the same $k$ exposes $d$:
  $$s_1 - s_2 \equiv k^{-1}(z_1 - z_2) \implies k \equiv (z_1 - z_2)(s_1 - s_2)^{-1} \pmod n$$
  $$d \equiv (s_1 k - z_1) r^{-1} \pmod n$$

### Topic 8: Partial Nonce Leakage
* **Simple Explanation:** Leaking $l$ leading bits means knowing that $k < 2^{256-l}$.
* **Source:** [`src/leakage/generator.py:4-12`](file:///Users/prikshit/Documents/NonceGuard/src/leakage/generator.py#L4-L12).

### Topic 9: MSB vs. LSB Leakage
* **MSB Leakage:** $k = \text{MSB} \cdot 2^{256-l} + k_{\text{LSB}}$, where $k_{\text{LSB}} < 2^{256-l}$.
* **LSB Leakage:** $k = k_{\text{MSB}} \cdot 2^l + \text{LSB}$.
* **Source:** `LeakageGenerator.leak_msb` and `LeakageGenerator.leak_lsb`.

### Topic 10: Modular Arithmetic
* **Simple Explanation:** Arithmetic over the integers wrapping around modulus $n$.
* **Source:** Extended Euclidean algorithm implemented in `inv_mod(k, p)`.

### Topic 11: ECDSA Signing Equation Manipulation
* $$s_i k_i \equiv z_i + r_i d \pmod n \iff k_i \equiv (r_i s_i^{-1}) d + (z_i s_i^{-1}) \pmod n$$

### Topic 12: Hidden Number Problem (HNP)
* **Formulation:** Given $(t_i, u_i)$, recover secret $d$ such that $|(t_i d + u_i \bmod n)| < B$.

### Topic 13: HNP Coefficient Derivation
* Let $t_i \equiv r_i s_i^{-1} \pmod n$ and $u_i \equiv z_i s_i^{-1} \pmod n$.
* **Source:** [`src/hnp/equations.py:5-25`](file:///Users/prikshit/Documents/NonceGuard/src/hnp/equations.py#L5-L25).

### Topic 14: Lattices
* **Simple Explanation:** A regular grid of points in $D$-dimensional space formed by integer linear combinations of basis vectors: $\mathcal{L} = \{ \sum c_i b_i \mid c_i \in \mathbb{Z} \}$.

### Topic 15: Basis and Lattice Dimension
* The dimension $D = m + 2$. The basis is represented as matrix $M \in \mathbb{Z}^{D \times D}$.

### Topic 16: Shortest Vector Problem (SVP)
* Find non-zero $v \in \mathcal{L}$ minimizing $\|v\|$. Known to be NP-hard under randomized reductions.

### Topic 17: Closest Vector Problem (CVP)
* Given target point $w \notin \mathcal{L}$, find lattice vector $v \in \mathcal{L}$ closest to $w$.

### Topic 18: Kannan Embedding Technique
* Converts a CVP instance into an SVP instance by embedding the target vector into an $(m+2)$-dimensional lattice.
* **Source:** [`src/lattice/constructor.py:5-35`](file:///Users/prikshit/Documents/NonceGuard/src/lattice/constructor.py#L5-L35).

### Topic 19: Gram-Schmidt Orthogonalization
* Algorithm decomposing basis vectors into mutually orthogonal vectors $b_i^*$, measuring lattice orthogonality defect.

### Topic 20: LLL Basis Reduction
* Polynomial-time algorithm (Lenstra–Lenstra–Lovász, 1982) guaranteeing:
  $$\|b_1\| \le 2^{(D-1)/4} (\det \mathcal{L})^{1/D}$$
* **Source:** `basis.LLL(delta=0.99)` in SageMath.

### Topic 21: BKZ Reduction
* Block Korkine–Zolotarev reduction: solves exact SVP inside local blocks of size $\beta$, achieving tighter bases than LLL at exponential cost in $\beta$.

### Topic 22: BKZ Block Size ($\beta$)
* Parameter controlling reduction strength. $\beta=2$ is LLL; $\beta=20$ significantly improves root Hermite factor.

### Topic 23: Gaussian Heuristic Gap ($\Delta$)
* Expected shortest vector norm: $\sigma(\mathcal{L}) = \frac{\Gamma(D/2 + 1)^{1/D}}{\sqrt{\pi}} (\det \mathcal{L})^{1/D}$.
* Gap: $\Delta = \log_2(\sigma(\mathcal{L})) - \log_2(\|v_{\text{target}}\|)$.
* **Source:** [`experiments/demo/run_custom_demo.py:42-55`](file:///Users/prikshit/Documents/NonceGuard/experiments/demo/run_custom_demo.py#L42-L55).

### Topic 24: LLL Margin
* $\text{margin} = \Delta - \frac{D-1}{4}\log_2(4/3)$. Measures whether LLL's worst-case approximation factor can separate the target vector.

### Topic 25: Public-Key Verification
* Point multiplication $[d_{\text{cand}}]G \stackrel{?}{=} Q$.
* **Source:** In-line validation across all attack modules.

### Topic 26: Why Candidates Are Not Automatically Valid
* Lattice reduction guarantees finding *some* short vector, but if $\Delta < 0$, the shortest vector is often an unrelated lattice vector rather than the target private key.

---

# Part 4: Experiment-by-Experiment Reference

### Experiment A: Phase 2A — Baseline Parameter Exploration
* **Plain Language:** We systematically tested how many signatures ($m$) and how much leakage ($l$) are needed for LLL to recover the private key.
* **Technical Details:**
  * Evaluated 25 parameter configurations: $l \in \{3, 4, 5, 6, 7, 8\}$ and $m \in \{10, 20, 30, 40, 50, 60\}$.
  * Executed 10 independent trials per cell ($N=250$ total trials).
  * **Observed Results:** Overall recovery: 22/250 (8.8%). $l \le 5$ yielded 0% across all $m$. At $l=6, m=50$, recovery emerged at 20%. At $l=8$, recovery jumped from 0% at $m=30$ to 100% at $m \ge 40$.
  * **Key Takeaway:** Demonstrates a sharp empirical threshold rather than a smooth linear gain.

### Experiment B: Phase 2B — LLL vs. BKZ-10 vs. BKZ-20
* **Plain Language:** We took instances where LLL struggled and tested whether stronger algorithms (BKZ) could solve them on identical inputs.
* **Technical Details:**
  * 205 total reduction runs across 69 unique problem instances.
  * 68 complete paired comparisons between LLL and BKZ-20.
  * **Paired Outcomes:** Both succeeded: 14; BKZ-20 only: 35; LLL only: 0; Neither succeeded: 19.
  * **Exact McNemar Test:** $p = 2 \times (0.5)^{35} \approx 5.82 \times 10^{-11}$.
  * **Key Takeaway:** BKZ-20 achieved a $+51.5\%$ statistically significant advantage on boundary instances without excessive runtime overhead ($< 3$ seconds).

### Experiment C: External Benchmark Replications
* **Plain Language:** We validated our solver against published configurations from the Minerva smartcard attack and Breitner-Heninger studies.
* **Technical Details:**
  * 100 total trials across 5 configurations: $(m=2, l=128): 16/20$; $(m=3, l=86): 17/20$; $(m=4, l=66): 20/20$; $(m=20, l=14): 20/20$; $(m=40, l=8): 20/20$. Total: 93/100 (93.0%).
  * **Key Takeaway:** Confirmed implementation correctness against peer-reviewed parameter baselines.

### Experiment D: Noisy Timing Leakage Extension
* **Plain Language:** We tested what happens when side-channel measurements have noise and jitter.
* **Technical Details:**
  * 40 trials evaluating 4 noise ratios: $\sigma/t_{\text{iter}} \in \{0.0, 0.25, 0.50, 1.00\}$.
  * **Observed Results:** 10/10 at noise 0.0, 0.25, and 0.50; 6/10 at noise 1.00. Total: 36/40 (90.0%).
  * **Disclosures:** Synthetic Gaussian jitter model; preselected short-nonce candidate pool ($l \ge 8$); not a hardware measurement.

---

# Part 5: Backend & Code Execution Walkthrough

### 5.1 Step-by-Step System Execution Trace
1. **Application Initialization:** Browser opens `http://localhost:5173`. `main.tsx` mounts `App.tsx` into `#root`.
2. **Hash Parsing:** `App.tsx` parses `window.location.hash` (defaulting to `#overview`).
3. **Dataset Ingestion:** `useEffect` fetches 6 precompiled JSON files from `showcase/public/data/`.
4. **Backend Readiness:** `showcase/serve.py` listens on `127.0.0.1:8000`.
5. **Live Request Dispatch:** In `#demo`, user clicks "Run Experiment". `DemoLauncher.tsx` posts JSON `{ l, m, seed, algo: "LLL" }` to `/api/demo/run`.
6. **Input Sanitation:** `serve.py` validates $3 \le l \le 128$, $2 \le m \le 100$, and algo == "LLL".
7. **Subprocess Execution:** `serve.py` invokes `sage -python experiments/demo/run_custom_demo.py` with a 35s timeout.
8. **Point Verification:** `run_custom_demo.py` checks $[d_{\text{cand}}]G == Q$.
9. **Structured Response:** JSON returns execution state, gap $\Delta$, runtime, and verification status.

---

### 5.2 Sequence Diagram: Live Demonstration Execution

```mermaid
sequenceDiagram
    autonumber
    actor Examiner as User / Faculty Examiner
    participant UI as DemoLauncher.tsx (React)
    participant Server as showcase/serve.py (HTTP)
    participant Runner as run_custom_demo.py (SageMath)
    participant Engine as src/ (Lattice & ECDSA)

    Examiner->>UI: Clicks "Run Experiment" (l=8, m=40, seed=7300)
    UI->>UI: Set state: running = true, clear prior errors
    UI->>Server: POST /api/demo/run {l: 8, m: 40, seed: 7300, algo: "LLL"}
    Server->>Server: Validate ranges: 3<=l<=128, 2<=m<=100, algo=="LLL"
    Server->>Runner: Launch isolated subprocess: sage -python run_custom_demo.py ...
    Runner->>Engine: Generate synthetic ECDSA keypair (d, Q = dG)
    Runner->>Engine: Sample m=40 signatures with l=8 leading zero bits
    Runner->>Engine: Linearize to HNP & construct (m+2)x(m+2) Kannan matrix
    Runner->>Engine: Compute metrics: det, target norm, Gaussian gap Δ
    Runner->>Engine: Execute LLL basis reduction (fpylll / SageMath)
    Runner->>Engine: Scan basis rows for target coordinates (..., ±d, ∓n)
    Runner->>Engine: Point multiplication check: [d_cand]G == Q on secp256k1
    Engine-->>Runner: Verified: [d_cand]G == Q matches target public key
    Runner-->>Server: Output JSON {success: true, verification_passed: true, runtime: 0.42s}
    Server-->>UI: HTTP 200 OK with telemetry payload
    UI->>UI: Set state: running = false, display VERIFIED badge
    UI-->>Examiner: Displays cryptographic verification proof
```

---

### 5.3 Local Execution Guide

To launch the entire platform locally from the repository root:

```bash
# Terminal 1: Start the Python API & Static File Server
python3 showcase/serve.py --port 8000

# Terminal 2: Start the Vite Frontend Development Server
cd showcase
npm run dev
```
Open `http://localhost:5173` in your browser.

To run the automated regression test suite:
```bash
sage -python -m pytest tests/ -v
```

---

# Part 6: Visualization & Interaction Reference

* **V1 Hero Video (`hero_lattice_v1.mp4`):** Cinematic 3D representation of an orthogonalizing lattice basis. *Type: Conceptual visualization.*
* **V2 Lattice Transformation Video (`reduction_transform_v2.mp4`):** Visualizes basis vectors shifting under unimodular shear operations. *Type: Conceptual visualization.*
* **V3 Cryptographic Network Video (`pipeline_network_v3.mp4`):** Depicts side-channel packet transmission and constraint coupling. *Type: Conceptual visualization.*
* **LatticeHeroCanvas (`LatticeHeroCanvas.tsx`):** Interactive HTML5 3D canvas rendering real-time vector projections. *Type: Interactive conceptual instrument.*
* **HnpRelationshipGraph (`HnpRelationshipGraph.tsx`):** SVG node graph displaying constraint coupling between signatures and private scalar $d$. *Type: Mathematical model.*
* **LatticeReductionInteractive (`LatticeReductionInteractive.tsx`):** 2D basis reduction instrument showing vector shortening. *Type: Pedagogical 2D illustration (actual research lattices are 42D).*
* **Phase 2A Baseline Heatmap:** Displays 250 empirical trial outcomes across 25 parameter cells. *Type: Real empirical data.*
* **Phase 2B Paired Scatter & Contingency Matrix:** Displays 68 paired reduction runs and McNemar statistical distributions. *Type: Real empirical data.*
* **Noisy Timing Jitter Plot:** Visualizes Gaussian timing spread across 4 noise conditions. *Type: Real empirical data.*
* **Live Experiment Instrument (`DemoLauncher.tsx`):** Dispatches real-time SageMath lattice reductions. *Type: Live computational instrument.*

---

# Part 7: Limitations & Scientific Accuracy Disclosures

1. **Sample Size Constraints:** Baseline parameter grid evaluates $N=10$ trials per cell. While demonstrating clear empirical transitions, larger samples are required for high-precision probability curves.
2. **Synthetic Timing Model:** Timing measurements simulate software execution jitter using calibrated Gaussian noise ($\sigma \le 10\,\mu\text{s}$); physical hardware oscilloscope electromagnetic traces were not measured.
3. **Preselected Candidate Pool:** The noisy timing experiment pre-filters signatures with $l \ge 8$, bypassing the massive 25,000-signature pool extraction required in real-world Minerva exploits.
4. **Curve Scope Limits:** All experiments evaluate secp256k1; performance on NIST P-256 or Edwards curves was not measured.
5. **Interactive Demo Scope:** Interactive runner exposes polynomial-time LLL only ($t < 1\text{s}$) to prevent web request timeouts; BKZ is presented via precomputed datasets.

---

# Part 8: Source Code Implementation Mapping

*(See [`docs/NONCEGUARD_SOURCE_CODE_REFERENCE.md`](file:///Users/prikshit/Documents/NonceGuard/docs/NONCEGUARD_SOURCE_CODE_REFERENCE.md) for complete line-by-line tables).*

* **Curve Parameters & Point Math:** [`src/ecdsa/signer.py:4-58`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L4-L58)
* **ECDSA Sign & Verify:** [`src/ecdsa/signer.py:64-100`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L64-L100)
* **Nonce Truncation:** [`src/leakage/generator.py:4-21`](file:///Users/prikshit/Documents/NonceGuard/src/leakage/generator.py#L4-L21)
* **HNP Linearization:** [`src/hnp/equations.py:5-36`](file:///Users/prikshit/Documents/NonceGuard/src/hnp/equations.py#L5-L36)
* **Kannan Matrix Construction:** [`src/lattice/constructor.py:5-35`](file:///Users/prikshit/Documents/NonceGuard/src/lattice/constructor.py#L5-L35)
* **Candidate Extraction & Verification:** [`src/attacks/baseline.py:12-78`](file:///Users/prikshit/Documents/NonceGuard/src/attacks/baseline.py#L12-L78)
* **Live Demo Server:** [`showcase/serve.py:40-145`](file:///Users/prikshit/Documents/NonceGuard/showcase/serve.py#L40-L145)

---

# Part 9: External Academic Literature & Citations

1. **Breitner and Heninger (2019):**  
   *Title:* "Biased Nonce Sense: Lattice Attacks Against Weak ECDSA Signatures in Cryptocurrencies."  
   *Publication:* Financial Cryptography and Data Security 2019, LNCS, vol 11598, pp. 3–20.  
   *Relevance:* Established the $(m=40, l=8)$ benchmark on Bitcoin signatures and formalized the $(m+2) \times (m+2)$ Kannan embedding matrix.
2. **Jančár et al. (Minerva, 2020):**  
   *Title:* "Minerva: The Curse of ECDSA Nonces."  
   *Publication:* IACR Transactions on Cryptographic Hardware and Embedded Systems (TCHES), 2020(4), pp. 281–308.  
   *Relevance:* Demonstrated practical timing leakage on smartcards and established variable-bound lattice reduction techniques.
3. **Osaki and Kunihiro (2023):**  
   *Title:* "Extended Attacks on ECDSA with Noisy Multiple Bit Nonce Leakages."  
   *Publication:* ICISC 2023, LNCS, vol 14561, pp. 163–184.  
   *Relevance:* Analyzed lattice bounds under Gaussian and uniform side-channel noise.
4. **NIST FIPS 186-5:**  
   *Title:* "Digital Signature Standard (DSS)."  
   *Relevance:* Official specification for ECDSA signature generation and verification.
5. **RFC 6979 (Pornin, 2013):**  
   *Title:* "Deterministic Usage of the Digital Signature Algorithm (DSA) and Elliptic Curve Digital Signature Algorithm (ECDSA)."  
   *Relevance:* The primary industry defense eliminating nonce leakage vulnerabilities.

---

# Part 10: 15-Lesson Structured Study Curriculum

### Lesson 1: Understanding NonceGuard from 10,000 Feet
* **Prerequisites:** Basic high school algebra and modular arithmetic.
* **Topics to Master:** What ECDSA is, why private keys must stay secret, why nonces are required, and what NonceGuard investigates.
* **Relevant Project Pages:** `#overview` ([Overview.tsx](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Overview.tsx)).
* **Learning Questions:**
  1. What is the fundamental difference between an asymmetric keypair and a per-signature nonce?
  2. Why does leaking 8 bits of a 256-bit number matter?
  3. What is the difference between an offline empirical laboratory and a live exploit?
* **Likely Viva Questions:**
  * *Q1: Give me a 60-second summary of your project.*  
    **A:** NonceGuard empirically investigates ECDSA private-key recovery when nonces leak leading bits. We model leakage on secp256k1, transform signatures into Hidden Number Problem lattices, evaluate LLL and BKZ reduction across 250 baseline trials and 68 paired instances, and demonstrate live verified recovery in an interactive research frontend.
  * *Q2: Is this a vulnerability in ECDSA itself or in implementations?*  
    **A:** It is strictly an implementation flaw. Standard ECDSA is mathematically secure if nonces are perfectly uniform; side-channel leakage breaks uniformity.

### Lesson 2: Elliptic Curve Cryptography & secp256k1
* **Prerequisites:** Modular arithmetic, prime fields $\mathbb{F}_p$.
* **Topics to Master:** Weierstrass curves, point addition, point doubling, scalar multiplication, generator point $G$, curve order $n$.
* **Relevant Files:** [`src/ecdsa/signer.py:4-58`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L4-L58).
* **Learning Questions:**
  1. Why can't we simply divide by $G$ to find $d$ from $Q = dG$?
  2. What is the difference between field order $p$ and group order $n$?
  3. How does `inv_mod` compute modular multiplicative inverses?
* **Likely Viva Questions:**
  * *Q1: What are the parameters of secp256k1?*  
    **A:** $y^2 = x^3 + 7 \pmod p$, where $p = 2^{256} - 2^{32} - 977$ and order $n \approx 2^{256}$.
  * *Q2: What is the Elliptic Curve Discrete Logarithm Problem (ECDLP)?*  
    **A:** Given $Q$ and $G$, finding scalar $d$ such that $Q = dG$ requires $O(\sqrt{n}) \approx 2^{128}$ operations using Pollard's rho, which is computationally infeasible.

### Lesson 3: ECDSA Signing and Verification
* **Prerequisites:** Hash functions, modular arithmetic modulo $n$.
* **Topics to Master:** Signing equation $s \equiv k^{-1}(z + rd) \pmod n$, verification check $(u_1 G + u_2 Q)_x \equiv r \pmod n$.
* **Relevant Files:** [`src/ecdsa/signer.py:64-100`](file:///Users/prikshit/Documents/NonceGuard/src/ecdsa/signer.py#L64-L100).
* **Learning Questions:**
  1. What happens if $s \equiv 0 \pmod n$?
  2. Why does the signature $(r, s)$ require two components?
  3. Prove algebraically why valid signatures satisfy the verification equation.
* **Likely Viva Questions:**
  * *Q1: Walk me through the algebra showing that verification succeeds for valid signatures.*  
    **A:** $u_1 G + u_2 Q = (z s^{-1})G + (r s^{-1})(dG) = s^{-1}(z + rd)G = (s^{-1} s k)G = kG$. Its $x$-coordinate is $(kG)_x \equiv r \pmod n$.

### Lesson 4: Nonces and Side-Channel Leakage
* **Prerequisites:** Bitwise operations, side-channel principles.
* **Topics to Master:** Why nonces must be secret, full nonce reuse algebra, partial leakage models (MSB vs LSB).
* **Relevant Files:** [`src/leakage/generator.py:4-21`](file:///Users/prikshit/Documents/NonceGuard/src/leakage/generator.py#L4-L21).
* **Learning Questions:**
  1. Show how two signatures with identical $k$ reveal $d$.
  2. How can physical timing leak the top bits of a nonce?
  3. What is the difference between $l=8$ leading zeros vs. arbitrary known bits?
* **Likely Viva Questions:**
  * *Q1: How does a cache side-channel leak nonce bits?*  
    **A:** If scalar multiplication uses a table of precomputed points with non-constant-time memory indexing, memory cache hits/misses reveal table indices, exposing leading bits.

### Lesson 5: The Hidden Number Problem (HNP)
* **Prerequisites:** Linear modular equations.
* **Topics to Master:** Boneh-Venkatesan HNP, rearranging ECDSA signing into $k_i \equiv t_i d + u_i \pmod n$.
* **Relevant Files:** [`src/hnp/equations.py:5-36`](file:///Users/prikshit/Documents/NonceGuard/src/hnp/equations.py#L5-L36).
* **Learning Questions:**
  1. Why is HNP classified as an overdetermined bounded distance decoding problem?
  2. Why can't we solve for $d$ directly using Gaussian elimination?
  3. What role does $s_i^{-1}$ play in deriving $t_i$ and $u_i$?
* **Likely Viva Questions:**
  * *Q1: Why can't standard modular linear algebra solve $k_i \equiv t_i d + u_i \pmod n$?*  
    **A:** Because each signature introduces a new unknown variable $k_i$. With $m$ signatures, we have $m+1$ unknowns ($k_1 \dots k_m$ and $d$) for $m$ equations. We need the inequality $k_i < 2^{256-l}$ to constrain the search space.

### Lesson 6: Lattice Mathematics & Kannan Embedding
* **Prerequisites:** Linear algebra, determinants, vector norms.
* **Topics to Master:** Lattices, basis matrices, determinant, SVP, CVP, Kannan $(m+2) \times (m+2)$ embedding.
* **Relevant Files:** [`src/lattice/constructor.py:5-35`](file:///Users/prikshit/Documents/NonceGuard/src/lattice/constructor.py#L5-L35).
* **Learning Questions:**
  1. What is the determinant of the Kannan matrix $M$?
  2. Why is row $m+1$ shifted by $n$?
  3. What is the target vector coordinates in the embedded lattice?
* **Likely Viva Questions:**
  * *Q1: What is the structure of the Kannan embedding matrix in NonceGuard?*  
    **A:** An $(m+2) \times (m+2)$ matrix where the upper $m \times m$ block has $2^l n$ on the diagonal, row $m$ contains scaled multipliers $2^l t_i$ and 1, and row $m+1$ contains scaled offsets $2^l u_i$ and $n$.

### Lesson 7: Basis Reduction Algorithms (LLL & BKZ)
* **Prerequisites:** Gram-Schmidt orthogonalization.
* **Topics to Master:** Lovász condition, LLL approximation factor, BKZ block size $\beta$, root Hermite factor.
* **Relevant Files:** [`src/attacks/baseline.py:30-60`](file:///Users/prikshit/Documents/NonceGuard/src/attacks/baseline.py#L30-L60).
* **Learning Questions:**
  1. What does the Lovász parameter $\delta = 0.99$ control?
  2. Why does BKZ-20 take longer than LLL?
  3. What is the theoretical root Hermite factor of LLL vs BKZ-20?
* **Likely Viva Questions:**
  * *Q1: How does LLL differ from BKZ?*  
    **A:** LLL operates on dimension-2 blocks in polynomial time ($O(D^5)$). BKZ operates on blocks of size $\beta \ge 2$, solving exact SVP inside each block, achieving tighter vectors at cost $2^{O(\beta)}$.

### Lesson 8: Phase 2A Baseline Experiments
* **Prerequisites:** Lesson 4, Lesson 6.
* **Topics to Master:** 250 trials, 25 parameter configurations, phase transition boundary at $l=8, m \ge 40$.
* **Relevant Files:** `experiments/results/phase2a_full.csv`, [`Phase2AExplorer.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Phase2AExplorer.tsx).
* **Learning Questions:**
  1. What was the observed recovery rate at $l=6, m=50$?
  2. Why did $l=8, m=30$ fail?
  3. How does the Gaussian gap correlate with empirical recovery?
* **Likely Viva Questions:**
  * *Q1: Explain the phase transition observed in Phase 2A.*  
    **A:** At $l \le 5$, recovery was 0/150 because the Gaussian gap is negative ($\Delta < 0$). At $l=8$, the gap becomes super-critical ($\Delta > 0$), transitioning from 0% at $m=30$ to 100% at $m=40$ and $m=50$.

### Lesson 9: Phase 2B Paired Comparative Pilot
* **Prerequisites:** Lesson 7, Lesson 8.
* **Topics to Master:** 205 runs, 68 paired instances, 35-0 discordant split, exact McNemar test.
* **Relevant Files:** `experiments/results/phase2b_pilot_runs.csv`, [`LllBkzComparison.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/LllBkzComparison.tsx).
* **Learning Questions:**
  1. Why did BKZ-20 never lose an instance solved by LLL?
  2. What is a discordant pair in statistical hypothesis testing?
  3. Calculate $p = 2 \times 0.5^{35}$.
* **Likely Viva Questions:**
  * *Q1: Why is the McNemar test appropriate here?*  
    **A:** The McNemar test evaluates paired nominal data where the same problem instances are tested under two different conditions (LLL vs BKZ-20), isolating algorithmic superiority from instance difficulty.

### Lesson 10: External Benchmark Replications
* **Prerequisites:** Lesson 1, Lesson 8.
* **Topics to Master:** Minerva Smartcard (CVE-2019-15840), Breitner & Heninger 2019, 93/100 replication.
* **Relevant Files:** `experiments/results/phase2b_external_replication.csv`, [`ReplicationView.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/ReplicationView.tsx).
* **Learning Questions:**
  1. Why does $l=128$ require only $m=2$ signatures?
  2. How do benchmark replications validate the codebase?
* **Likely Viva Questions:**
  * *Q1: How does NonceGuard compare to the Minerva paper?*  
    **A:** Minerva extracted nonces from smartcard timing leaks; NonceGuard replicates the mathematical lattice recovery parameters to confirm algorithmic correctness.

### Lesson 11: Noisy Timing Leakage Extension
* **Prerequisites:** Gaussian distributions, Bayesian inference.
* **Topics to Master:** Software latency jitter, Bayesian bound estimator, 36/40 trials, preselection disclosures.
* **Relevant Files:** [`experiments/noisy_leakage/model.py`](file:///Users/prikshit/Documents/NonceGuard/experiments/noisy_leakage/model.py), [`NoisyLeakageView.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/NoisyLeakageView.tsx).
* **Learning Questions:**
  1. What is the formula for the simulated timing model?
  2. Why did recovery drop at $\sigma = 10.0\,\mu\text{s}$?
* **Likely Viva Questions:**
  * *Q1: What are the main limitations of your noisy timing experiment?*  
    **A:** It uses simulated Gaussian noise rather than physical oscilloscope traces, and signatures are drawn from a pre-filtered short-nonce pool ($l \ge 8$).

### Lesson 12: Frontend & Interactive Visualizations
* **Prerequisites:** React, TypeScript, CSS custom properties.
* **Topics to Master:** Cyber-industrial design system, Google Flow video delivery, responsive layouts, data hydration.
* **Relevant Files:** [`showcase/src/App.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/App.tsx), [`showcase/src/index.css`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/index.css).
* **Learning Questions:**
  1. How does `App.tsx` handle deep-linking via hash routes?
  2. How does `IntersectionObserver` optimize video performance?
* **Likely Viva Questions:**
  * *Q1: How does the frontend load historical datasets without latency?*  
    **A:** Datasets are preprocessed into structured JSON files served statically from `showcase/public/data/` and loaded into React state during app initialization.

### Lesson 13: Backend Architecture & Live Demonstration
* **Prerequisites:** HTTP protocols, REST APIs, Python subprocesses.
* **Topics to Master:** `showcase/serve.py`, `run_custom_demo.py`, parameter sanitization, process timeouts.
* **Relevant Files:** [`showcase/serve.py`](file:///Users/prikshit/Documents/NonceGuard/showcase/serve.py), [`DemoLauncher.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/DemoLauncher.tsx).
* **Learning Questions:**
  1. What defensive bounds are enforced on `/api/demo/run`?
  2. How does the backend prevent denial-of-service?
* **Likely Viva Questions:**
  * *Q1: Walk me through what happens when I click "Run Experiment" in the live demo.*  
    **A:** The frontend posts the parameters to `/api/demo/run`. The server validates inputs, launches SageMath in an isolated subprocess with a 35-second timeout, runs LLL reduction, extracts candidates, verifies $[d_{\text{cand}}]G == Q$, and returns JSON telemetry.

### Lesson 14: Documented Limitations & Research Boundaries
* **Prerequisites:** Scientific methodology.
* **Topics to Master:** The 5 core limitations, synthetic vs real-world gaps, defenses (RFC 6979).
* **Relevant Files:** [`Limitations.tsx`](file:///Users/prikshit/Documents/NonceGuard/showcase/src/components/Limitations.tsx), `docs/PHASE2A_ERRATA.md`.
* **Learning Questions:**
  1. How does RFC 6979 eliminate nonce leakage?
  2. What is constant-time scalar multiplication?
* **Likely Viva Questions:**
  * *Q1: How can developers protect their systems from this attack?*  
    **A:** Use RFC 6979 deterministic nonce generation or constant-time elliptic curve implementations like `libsecp256k1` that eliminate timing and cache side channels.

### Lesson 15: Comprehensive Viva Defense Simulation
* **Prerequisites:** Lessons 1 through 14.
* **Topics to Master:** Handling examiner interruptions, defending statistical claims, explaining code architecture with poise.
* **Simulation Questions:**
  * *Q1: "Did you invent this attack?"*  
    **A:** No. The attack builds on the foundation of Boneh-Venkatesan and Kannan embedding. NonceGuard provides an empirical implementation, parameter characterization, paired algorithm evaluation, and an interactive research instrument.
  * *Q2: "Why should we trust that your candidate private key is correct?"*  
    **A:** Because we enforce mandatory elliptic curve point verification: a candidate is only certified if $[d_{\text{cand}}]G = Q$ on secp256k1.
  * *Q3: "Why did you use LLL instead of brute-forcing?"*  
    **A:** With 8 bits of leakage on a 256-bit scalar, 248 bits remain unknown per signature. Brute force would require $2^{248}$ operations, which is physically impossible. LLL solves the lattice in under 0.5 seconds.
  * *Q4: "What is your main empirical contribution?"*  
    **A:** Demonstrating that LLL exhibits a sharp non-linear threshold at $l=8, m \ge 40$, and proving that BKZ-20 provides a statistically significant $+51.5\%$ gain on boundary instances ($p < 10^{-10}$).
  * *Q5: "What would be the next step for this research?"*  
    **A:** Testing larger block sizes ($\beta \ge 50$) with sieving to investigate the $l=4$ barrier, and capturing physical electromagnetic traces from embedded hardware.

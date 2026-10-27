# NonceGuard Viva Defense Runbook
**Scheduled Presentation Date:** Thursday, 29 October 2026  
**Candidate Target Platform:** Apple Silicon (MacBook Air M1 / macOS)  
**Target Repository:** `/Users/prikshit/Documents/NonceGuard`  
**Git Provenance:** Tag `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)  
**Showcase Branch:** `showcase`  

---

## 1. Quick Launch & URLs

### Exact Launch Command (Root Launcher)
```bash
cd /Users/prikshit/Documents/NonceGuard
./run_showcase.sh
```
*Alternative direct Python invocation:*
```bash
python3 showcase/serve.py --port 8000
```

### URLs
- **Research Dashboard:** [`http://127.0.0.1:8000/`](http://127.0.0.1:8000/)
- **Direct Live Demo Tab:** [`http://127.0.0.1:8000/#demo`](http://127.0.0.1:8000/#demo)
- **Local API Demo Endpoint (Loopback Only):** [`http://127.0.0.1:8000/api/demo/run?case_id=case_1`](http://127.0.0.1:8000/api/demo/run?case_id=case_1)

---

## 2. Terminal Regression & Verification Commands

### Full Cryptographic Test Suite (12 passed in ~13s)
```bash
sage -python -m pytest
```

### Direct Terminal Synthetic Demonstration (Completed in ~2.5s)
```bash
sage -python experiments/demo/run_demo.py
```

### Clean Production Rebuild (if ever needed)
```bash
cd showcase && npm run build
```

---

## 3. Five-Minute Viva Demonstration Sequence

| Minute | Tab / Action | Speaking Target & Screen Actions | Key Evidence to Highlight |
|---|---|---|---|
| **0:00 – 1:00** | **Tab 1: Overview** (`#overview`) | **The Threat Model & Research Question:** Explain that ECDSA on `secp256k1` relies on ephemeral nonce secrecy. Physical side-channels (cache/timing) leak top bits ($l$). State core question: under what combinations of $(l, m)$ does Kannan lattice reduction extract $d$? | • Point to 4 headline metric cards.<br>• Emphasize badge: `noise: not implemented`.<br>• Show commit hash `viva-freeze (6f2a4af)`. |
| **1:00 – 2:00** | **Tab 2: Phase 2A Grid** (`#phase2a`) | **Phase 2A Experimental Boundary:** Click cell $l=8, m=40$ to pin inspector. Point out the sharp empirical transition: $0\%$ below $l=6$, onset at $l=6, m=50$ ($20\%$), and $100\%$ saturation at $l=8, m \ge 40$. Contrast uniform grid ($N=250$) with the diagnostic overlay. | • Cell inspector pins Wilson 95% CI: $[72.3\%, 100\%]$.<br>• Denominator: 25 parameter cells × 10 seeds = 250 runs.<br>• Overall LLL recovery rate: $22/250 = 8.8\%$. |
| **2:00 – 3:00** | **Tab 3: LLL vs BKZ** (`#phase2b`) | **Algorithmic Advantage of Stronger Reduction:** Walk through the 69 paired instances. Hover over the green card: in 35 instances, BKZ-20 succeeded where LLL completely failed. Hover over LLL-only: 0 instances. | • Contingency 2×2: Both=14, BKZ-20 only=35, LLL only=0, Neither=20.<br>• Caveat box: pilot evaluation on small samples ($n=3$ to $10$), not universal asymptotics. |
| **3:00 – 4:00** | **Tab 5: Live Demo** (`#demo`) | **Live Execution with Ground-Truth Verification:** Click **"Run Case 1 (Expected SUCCESS)"**. Watch live execution finish in ~0.5s. Point to `PUBLIC-KEY VERIFICATION ([d]G == Q): VERIFIED`. Then click **"Run Case 2 (Expected FAILURE)"**. Show that sub-threshold negative gap ($\Delta_{\text{GH}} = -0.53$ bits) yields genuine unrecovered failure, not a mockup. | • Case 1 ($l=8, m=40, D=42$): $\Delta_{\text{GH}} = +1.07$ bits, Key Verified = True.<br>• Case 2 ($l=5, m=50, D=52$): $\Delta_{\text{GH}} = -0.53$ bits, Key Verified = False.<br>• Emphasize loopback safety & zero secret leakage. |
| **4:00 – 5:00** | **Tab 6 & 7: Pipeline & Limitations** (`#pipeline`, `#limitations`) | **Methodological Rigor & Honest Science:** In Tab 6, click Stage 4 (Kannan Embedding) and Stage 6 (Public-Key Verification). In Tab 7, explicitly address the 4 required viva acknowledgments. | • Public-key check $[d]G == Q$ prevents false positives.<br>• Acknowledge heuristic nature of Gaussian gap.<br>• Explicitly concede noisy leakage is future work. |

---

## 4. Key Findings & Exact Ground-Truth Denominators

| Empirical Dimension | Verified Value | Exact Denominator | Scientific Interpretation |
|---|---|---|---|
| **Phase 2A Full Grid Runs** | **250 runs** | 5 leakage values ($l \in \{3,4,5,6,8\}$) × 5 signature counts ($m \in \{10,20,30,40,50\}$) × 10 seeds | Uniform, balanced exploration grid under standard LLL. |
| **Phase 2A Recoveries** | **22 verified** | 22 / 250 runs | **8.8% overall recovery rate**. Confined strictly to $l=6, m=50$ (2/10) and $l=8, m \ge 40$ (20/20). |
| **Phase 2B Pilot Runs** | **205 runs** | 69 LLL + 68 BKZ-10 + 68 BKZ-20 runs | Evaluated across 69 unique problem instances. |
| **Paired Instances (LLL vs BKZ-20)** | **69 instances** | 68 complete pairs + 1 LLL-only failure instance | **Both:** 14 (20.3%)<br>**BKZ-20 Only:** 35 (50.7%)<br>**LLL Only:** 0 (0.0%)<br>**Neither:** 20 (29.0%) |
| **Breitner-Heninger Replication** | **100 runs** | 5 parameter configurations × 20 seeds per cell | Confirms published thresholds ($m=2, l=128$: 80%; $m=3, l=86$: 85%; $m \ge 4$: 100%). |
| **Deterministic Demo Target** | **< 30.0s** | 2 cases executed sequentially | Actual execution time on M1: **2.50s total** (~0.5s per case). |

---

## 5. Critical Viva Talking Points

### 1. The Core Cryptographic Problem
- In ECDSA on `secp256k1`, each signature $(r, s)$ satisfies:
  $$s \equiv k^{-1}(z + r \cdot d) \pmod n$$
- If the ephemeral nonce $k$ is perfectly random, the secret key $d$ remains information-theoretically protected. However, physical side-channels (cache latency, branch predictors, power traces) often leak partial bits.

### 2. Why Partial Nonce Leakage Creates an HNP Problem
- Known MSB leakage decomposes $k_i = 2^{256-l} \cdot a_i + b_i$, where $a_i$ is known and $|b_i| < 2^{256-l}$.
- Multiplying by $s_i^{-1} \pmod n$ yields the Hidden Number Problem (Boneh-Venkatesan):
  $$t_i \cdot d - u_i \equiv b_i \pmod n$$
- This modular inequality is mapped to a Closest Vector Problem (CVP) and embedded into an $(m+2)$-dimensional Kannan integer lattice matrix $M$ with diagonal scaling $2^l$.

### 3. What the Phase 2A Experiments Establish
- Standard LLL exhibits a **sharp threshold behavior**, not a gradual linear increase:
  - For $l \le 5$ bits, recovery rate is exactly **0%** ($0/150$).
  - At $l = 6$ bits, recovery onset begins at $m = 50$ ($2/10 = 20\%$).
  - At $l = 8$ bits, recovery reaches **100% saturation** ($10/10$) once $m \ge 40$.
- Information load $\rho = \frac{m \cdot l}{256}$ must exceed $1.0$ for recovery, but $\rho > 1.0$ alone is insufficient without adequate basis reduction quality.

### 4. What the LLL vs BKZ Pilot Suggests
- In 35 out of 69 instances (50.7%), BKZ with block size $\beta=20$ recovered the private key where LLL failed completely.
- In 0 instances did LLL succeed where BKZ-20 failed.
- This demonstrates that basis reduction quality (Hermite factor $\delta_0 \approx 1.013$ for BKZ-20 vs $\approx 1.021$ for LLL) directly shifts the empirical solvability boundary into lower leakage regimes.

### 5. Why Public-Key Verification Matters
- Lattice reduction outputs a basis of short vectors. Inverting coordinate $(m+1)$ yields candidate scalars $d_{\text{cand}}$.
- Because short vectors may represent spurious linear combinations of nonces rather than the secret scalar, a candidate is accepted **if and only if $[d_{\text{cand}}] \cdot G == Q$**.
- This completely prevents false positive reporting.

### 6. Critical Limitations to Explicitly Acknowledge
1. **Pilot Sample Sizes:** Phase 2B sample sizes ($n=3$ to $10$ per cell) are preliminary pilot evaluations, not asymptotic proofs.
2. **Gaussian Heuristic is Predictive, Not Guaranteed:** Positive gap ($\Delta_{\text{GH}} > 0$) is a necessary heuristic condition, but does not guarantee polynomial-time recovery by LLL due to basis orthogonality defects.
3. **Difference with Published Formulations:** Breitner & Heninger formulate CVP in dimension $m+1$; NonceGuard implements Kannan embedding in dimension $m+2$.
4. **Noisy Nonce Leakage Unimplemented:** Although the wider project domain covers side-channel noise, **noisy leakage has NOT been experimentally implemented**. NonceGuard evaluates exact MSB leakage only.

---

## 6. Examiner Q&A Defense Strategy

| Anticipated Examiner Question | Recommended Response |
|---|---|
| *"Why did your Phase 2A recovery rate stop at 8.8% overall?"* | *"Because 250 runs span a rigorous, unbiased 5×5 parameter grid down to $l=3$ bits. Standard LLL cannot solve 256-bit HNP when $l \le 5$ bits. The 8.8% overall rate reflects the genuine cryptographic difficulty across sub-threshold regimes, with 100% saturation observed at $l=8, m \ge 40$."* |
| *"Why does your title mention noise if you haven't tested it?"* | *"We deliberately chose to maintain strict research integrity: rather than fabricating synthetic noise or presenting unverified simulations, we have explicitly marked noisy leakage as unimplemented across the UI and documentation, focusing our rigorous empirical validation on exact MSB leakage."* |
| *"Is Gaussian Heuristic gap a mathematical guarantee?"* | *"No. The Gaussian Heuristic assumes random spherical distribution of lattice points. In Kannan lattices with strong arithmetic structure, LLL's approximation factor $\alpha \approx 1.02^D$ creates an orthogonality defect. Thus, $\Delta_{\text{GH}} > 0$ is a necessary predictive indicator, not an absolute guarantee."* |
| *"Why did you use dimension $m+2$ instead of $m+1$?"* | *"We use Kannan's classic embedding with a bottom row scaling constant $2^{256}$ and a scalar coordinate row $d$, which forms an $(m+2) \times (m+2)$ matrix, transforming the inhomogeneous CVP into an exact homogeneous Shortest Vector Problem (SVP)."* |

---

## 7. Troubleshooting & Recovery Runbook

### Issue A: Port 8000 Already in Use
```bash
# Check what is occupying port 8000:
lsof -i :8000
# Run showcase on an alternative port:
python3 showcase/serve.py --port 8080
# Open in browser:
open http://127.0.0.1:8080/
```

### Issue B: Browser Fails to Open Automatically
The Python server accepts `--no-browser`. Simply open your preferred browser manually and navigate to:
```
http://127.0.0.1:8000/
```

### Issue C: No Active Internet / Examination Hall Mode
The application is 100% self-contained:
- All static assets and data files are served locally from `showcase/dist/`.
- System font fallbacks (`SF Mono`, `-apple-system`) render automatically on macOS.
- Zero external CDNs, cloud dependencies, or remote APIs are required.

### Issue D: Live Demo Subprocess Timeout or Interruption
If the SageMath daemon or demo process stalls during presentation:
```bash
# Run the synthetic demo directly in a terminal tab:
sage -python experiments/demo/run_demo.py
```
This produces the exact same verified algebraic and cryptographic output in < 3 seconds.

---

## 8. Backup Slide / Screenshot Reference Table

If the examination computer prohibits running Python or opening localhost servers, use the pre-generated high-resolution screenshots stored in `showcase/screenshots/`:

| Section | 1440 × 900 Screenshot | 1280 × 800 Screenshot | Purpose in Presentation |
|---|---|---|---|
| **1. Overview** | `showcase/screenshots/01_overview_1440x900.png` | `showcase/screenshots/01_overview_1280x800.png` | Shows headline metrics, methodology, and 5-stage pipeline. |
| **2. Phase 2A Grid** | `showcase/screenshots/02_phase2a_1440x900.png` | `showcase/screenshots/02_phase2a_1280x800.png` | Shows 5×5 heatmap, sharp boundary, and pinned parameter cell inspector. |
| **3. LLL vs BKZ** | `showcase/screenshots/03_phase2b_1440x900.png` | `showcase/screenshots/03_phase2b_1280x800.png` | Shows 69 paired instances and the 35 BKZ-20-only breakthrough card. |
| **4. Replication** | `showcase/screenshots/04_replication_1440x900.png` | `showcase/screenshots/04_replication_1280x800.png` | Shows Breitner-Heninger published vs observed comparison with CVP vs Kannan dims. |
| **5. Demo (Case 1)** | `showcase/screenshots/05_demo_case1_success_1440x900.png` | `showcase/screenshots/05_demo_case1_success_1280x800.png` | Shows live attack success, key verification passed, and runtime metrics. |
| **5. Demo (Case 2)** | `showcase/screenshots/05_demo_case2_failure_1440x900.png` | `showcase/screenshots/05_demo_case2_failure_1280x800.png` | Shows honest failure reporting on negative gap instance. |
| **6. Pipeline** | `showcase/screenshots/06_pipeline_1440x900.png` | `showcase/screenshots/06_pipeline_1280x800.png` | Shows interactive 6-stage diagram and deep dive mathematical formulas. |
| **7. Reproducibility** | `showcase/screenshots/07_limitations_1440x900.png` | `showcase/screenshots/07_limitations_1280x800.png` | Shows explicit limitations, frozen tag provenance, and reproducibility commands. |

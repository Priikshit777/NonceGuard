# MANUS MASTER PROMPT: NONCEGUARD FRONTEND REDESIGN
### Implementation-Ready Directive for Building a Publication-Grade Cryptanalytic Research Platform

```markdown
# MISSION BRIEFING: NONCEGUARD FRONTEND REDESIGN

You are tasked with creating a completely redesigned, visually sophisticated frontend prototype for **NonceGuard**, an advanced cryptanalytic research platform investigating lattice-based private-key recovery attacks against ECDSA (`secp256k1`) under partial and noisy nonce leakage.

The project includes a 22-test cryptographic regression suite, with all 22 tests passing in the latest reported execution, accompanied by high-quality cinematic assets. However, its current user interface suffers from **severe cognitive overload**: excessive card boxes, stacked warning badges, repeated question-and-answer panels, competing colors, and cramped data tables.

Your objective is to build a **dramatically better, calmer, publication-grade frontend prototype** that blends:
1. **Athletic Performance Engineering:** The razor-sharp typography, electric telemetry highlights, and kinetic precision of top-tier performance platforms.
2. **Cinematic Architectural Visuals:** Dramatic, tasteful use of the three existing Google Flow looping video assets.
3. **Scientific Publication Restraint:** Generous whitespace, elegant KaTeX mathematical typography, and calm, uncrowded layouts adhering to the principle: **ONE PAGE = ONE PRIMARY PURPOSE**.

---

## 1. EXPLICIT PROJECT BOUNDARIES & STRICT PROHIBITIONS

To maintain strict academic integrity and project focus, you must adhere to the following absolute constraints:

* **DO NOT Add New Features or Experiments:** Only implement the 8 existing sections defined in this specification. Do not invent new attack modes, blockchain monitors, or exploratory sweeps.
* **DO NOT Add Duplicate Viva Question Panels:** Do not render repeated 5-question viva accordions or guided-mode Q&A boxes at the top and bottom of pages. Oral defense notes belong in an optional, unobtrusive appendix or slide-over drawer only.
* **DO NOT Repeat Explanatory Cards Across Pages:** Introduce mathematical concepts (such as the information load ratio m · l / 256 or the Gaussian Heuristic gap) once in their proper context. Do not duplicate the same explanatory card on multiple screens.
* **DO NOT Use Excessive Metric Cards and Badges:** Avoid card fatigue. Limit decorative badges, status pills, and border-heavy containers. Use borderless typography and clean spacing to organize data.
* **DO NOT Invent or Alter Research Findings:** You must strictly use the verified historical numbers, exact denominators, and caveats provided in Section 6. Do not alter denominators or exaggerate claims.
* **DO NOT Replace the Current Backend or Simulate Experiments:** Do not write a new Python backend, database, authentication system, payment flow, or mock blockchain node. Do not create fake client-side simulations. Provide clean component props and callbacks so Antigravity (Anti) can wire your UI directly to the existing backend.
* **SEPARATE PROTOTYPE REQUIREMENT:** You are creating a standalone, exportable frontend prototype. Anti will inspect your exported code and selectively integrate accepted components, layouts, and styles into NonceGuard's existing Vite application and live SageMath backend.

---

## 2. CORE TECHNICAL STACK & CONSTRAINTS

* **Framework:** React 19 + TypeScript + Vite.
* **Styling:** Modern Tailwind CSS with custom theme variables.
* **Math Typesetting:** KaTeX (for all formulas, symbols, and matrix representations).
* **Icons:** `lucide-react`.
* **Data Handling:** Use the exact scientific design fixtures provided below. Do not claim the prototype is executing live on mainnet blockchains.
* **Integration Callbacks:** Provide clear, typed props for interactive actions (e.g. `onRunCase(caseId: 'case_1' | 'case_2')`, `onRunCustom(l: number, m: number, seed: number)`) that can easily connect to NonceGuard's existing Vite proxy and local backend (`/api/demo/run`).

---

## 3. BRAND IDENTITY & COLOR SYSTEM

Maintain NonceGuard's established visual identity, but apply it with editorial restraint:

* **Background (Graphite Black):**
  * Base canvas: `#0b0d10` (deep cosmic void)
  * Elevated surface / containers: `#12151b`
  * Subtle element borders: `#1e2430` (1px, delicate)
* **Primary Accent (Electric Lime):**
  * Main accent: `#34d399` / `#10b981` (high-velocity telemetry, successful key recovery, primary active states)
* **Secondary Accent (Icy Cyan):**
  * Accent: `#38bdf8` / `#0ea5e9` (mathematical vectors, information bounds, theoretical heuristics)
* **Tertiary / Warning (Muted Amber & Rose):**
  * Caution: `#fbbf24` (methodological disclosures, non-recovery zones)
  * Boundary failure: `#f43f5e` (0% recovery regions, rejected vectors)
* **Typography:**
  * Primary Display / Body: Inter or Geist (clean, neutral, high-legibility sans-serif)
  * Code / Telemetry / Mathematics: JetBrains Mono or Fira Code (strictly for equations, hashes, dimensions, runtimes)

---

## 4. ASSET UTILIZATION SPECIFICATION

You have access to three high-production Google Flow looping video assets with webp poster fallbacks. Use them deliberately:

1. **Asset V1 (`/videos/hero_lattice_v1.mp4`, poster: `/videos/hero_lattice_poster.webp`):**
   * **Role:** Global Hero Ambient Backdrop on the Homepage.
   * **Rule:** Must be positioned behind a subtle dark gradient overlay (opacity 0.25–0.35) so it never hinders the readability of headlines or calls to action.
2. **Asset V2 (`/videos/reduction_transform_v2.mp4`, poster: `/videos/reduction_transform_poster.webp`):**
   * **Role:** Dedicated visual anchor for **Lattice Basis Reduction** in the Attack Pipeline.
   * **Rule:** Place it in the stage explaining LLL and BKZ vector shortening, providing immediate visual intuition of high-dimensional shear and orthogonalization.
3. **Asset V3 (`/videos/pipeline_network_v3.mp4`, poster: `/videos/pipeline_network_poster.webp`):**
   * **Role:** Dedicated visual anchor for **Cryptographic Lineage / Signature-to-HNP Transformation**.
   * **Rule:** Illustrates how independent signatures bind partial nonce leaks into a unified linear congruence network.

---

## 5. NAVIGATION ARCHITECTURE

Replace the crowded, dropdown-heavy navigation with a streamlined four-pillar hierarchy:

```
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│  [NONCEGUARD]   Home   ·   Research   ·   Live Lab   ·   Methodology        [Integrity]  [Theme]│
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

1. **Home (`#overview`):** Cinematic research thesis, headline metrics, key cryptanalytic concepts, and solver instrument teaser.
2. **Research (`#research`):** Central empirical laboratory with a clean secondary pill bar switching between the 4 verified experimental chapters:
   * **Baseline Recovery (Phase 2A):** 250-trial empirical grid and boundary onset.
   * **LLL vs. BKZ-20 (Phase 2B):** 68-instance paired algorithmic comparison and exact McNemar test.
   * **External Benchmarks:** Breitner & Heninger (FC 2019) comparative replication (93/100 observed recoveries).
   * **Noisy Timing Jitter:** Synthetic Gaussian timing noise extension (36/40 observed recoveries).
3. **Live Lab (`#lab`):** The interactive cryptanalytic instrument. Dual preset modes (Case 1 positive recovery, Case 2 honest non-recovery) and custom parameter sliders within supported backend bounds.
4. **Methodology (`#methodology`):**
   * **Attack Pipeline:** Staged, interactive 5-step walkthrough of the mathematical transformation.
   * **Integrity & Boundaries:** Mathematical definitions glossary (Δ_GH, Margin, ρ_info), scientific non-goals, and reproducible CLI commands.

---

## 6. PAGE-LEVEL DESIGN & DATA SPECIFICATIONS

Every section must enforce the **ONE PAGE = ONE PRIMARY PURPOSE** rule:
- One clear headline.
- A concise 1-2 sentence lede.
- One dominant visual or interactive component.
- Clean supporting telemetry.
- No redundant question frameworks or stacked badge clutter.

### Section 1: Home / Research Thesis
* **Headline:** *"How much nonce leakage does it take to recover an ECDSA private key?"*
* **Lede:** *"An empirical study of LLL and block-size-20 BKZ lattice reduction against standard 256-bit ECDSA under controlled Most Significant Bit (MSB) truncation and synthetic side-channel timing jitter."*
* **Dominant Centerpiece:** Cinematic hero section backed by Video V1, featuring a clean, floating telemetry bar showing secp256k1 parameters ($D = m+2$, Kannan SVP) alongside high-contrast CTA buttons (*"Run Live Demonstration"*, *"Explore Empirical Research"*).
* **Metrics Band (Restrained Editorial Typography):**
  Present exactly four clean research figures using refined typographic hierarchy (no bulky cards):
  * `22 / 250` — Baseline Grid Recoveries (Phase 2A: 8.8% overall; 0% for $l \le 5$, 100% saturation at $l=8, m \ge 40$).
  * `35 / 68` — BKZ-20-Only Paired Successes (Phase 2B: 51.5 percentage-point paired outcome difference; 0 instances favored LLL).
  * `93 / 100` — External Benchmark Configuration Recoveries (across five selected published configurations from Breitner & Heninger 2019).
  * `36 / 40` — Synthetic Noisy-Timing Recoveries (Phase 3: 90.0% overall across four Gaussian jitter conditions).

### Section 2: Phase 2A — Baseline Recovery Grid
* **Headline:** *"Phase 2A Empirical Recovery Landscape"*
* **Lede:** *"Systematic mapping of private-key recovery across discrete leakage depths ($l \in \{3, 4, 5, 6, 8\}$ bits) and signature counts ($m \in \{10, 20, 30, 40, 50\}$ signatures) on secp256k1 under LLL reduction."*
* **Dominant Centerpiece:** A pristine, high-contrast $5 \times 5$ heatmap matrix ($l \in \{3,4,5,6,8\}$ by $m \in \{10,20,30,40,50\}$).
  * Clearly color-coded: Dark graphite for 0% recovery ($l \le 5$ bits across all $m$), electric lime for 100% recovery ($l=8, m \ge 40$).
  * Hovering/clicking a cell smoothly updates a dedicated floating **Cell Telemetry Drawer** showing trials (10), recoveries, lattice dimension ($D = m+2$), and Wilson 95% confidence intervals.
* **Supplementary Boundary Note:** A clean, collapsible contextual disclosure documenting the fine-grained supplementary sweep ($m \in [30, 40]$ at $l=8$ bits):
  * Document that 20 synthetic master instances were evaluated across signature counts using **nested signature prefixes**, making comparisons across $m$ **strictly paired**.
  * Report that **the first non-zero observed recovery rate occurred at $m = 36$ (12/20) under the tested configuration**.
  * Explicitly state that the 0/20 at $m \in \{30, 32, 34\}$ and 20/20 at $m \in \{38, 40\}$ are **observations from this supplementary experiment under pure LLL on secp256k1, not universal guarantees**.

### Section 3: Phase 2B — LLL vs. BKZ-20 Comparison
* **Headline:** *"Algorithmic Separation: LLL vs. BKZ-20"*
* **Lede:** *"Paired-instance evaluation demonstrating that block-size-20 BKZ reduction recovers keys from boundary leakage where LLL fails completely under the tested configurations."*
* **Dominant Centerpiece (Paired-Outcome Table as Primary Visualization):**
  Present the established paired contingency table as the visual core of this section:
  * **Both Succeeded:** 14 instances (20.6%)
  * **BKZ-20 Only Succeeded:** 35 instances (51.5%)
  * **LLL Only Succeeded:** 0 instances (0.0%)
  * **Neither Succeeded:** 19 instances (27.9%)
  * **Total Paired Instances:** 68
* **Scientific Statistical Reporting:**
  * Report a **51.5 percentage-point paired outcome difference** favoring BKZ-20 in the 68 tested comparisons ($35/68$ instances where BKZ-20 succeeded and LLL failed).
  * Exact two-sided McNemar significance callout:
    $$\text{Discordant pairs } n = 35 + 0 = 35, \quad p = 2 \times (0.5)^{35} = 5.820766 \times 10^{-11} \approx 5.82 \times 10^{-11}$$
  * **Integrity Guardrail:** Do **NOT** describe statistical significance as mathematical proof or claim universal BKZ superiority across unconstrained lattices. Describe it strictly as a statistically significant paired outcome difference in the 68 tested instances.

### Section 4: External Benchmarks (Breitner & Heninger Comparison)
* **Headline:** *"Comparative External Benchmark — Breitner & Heninger §4.5"*
* **Lede:** *"Comparing NonceGuard's Kannan embedding against published cryptocurrency nonce-leakage benchmarks from Financial Cryptography 2019."*
* **Dominant Centerpiece:** A side-by-side comparative table and bar visualization covering the five selected published benchmark configurations, using the exact reconciled dataset figures:
  * $m = 2, l = 128$: **16 / 20** NonceGuard observed (80.0%) vs **75%** Published (dim 3 CVP).
  * $m = 3, l = 86$: **17 / 20** NonceGuard observed (85.0%) vs **95%** Published (dim 4 CVP).
  * $m = 4, l = 66$: **20 / 20** NonceGuard observed (100.0%) vs **100%** Published (dim 5 CVP).
  * $m = 20, l = 14$: **20 / 20** NonceGuard observed (100.0%) vs **100%** Published (dim 21 CVP).
  * $m = 40, l = 8$: **20 / 20** NonceGuard observed (100.0%) vs published benchmark (40 signatures, 248-bit nonces, 41-dimensional lattice; published success probability not explicitly stated in the cited section).
  * **Overall:** **93 / 100 observed recoveries across five selected published benchmark configurations**.
* **Methodological Distinction Banner:** Explicitly preserve the methodological distinction between NonceGuard's Kannan embedding SVP formulation ($D = m+2$) solved via FPLLL/SageMath and Breitner & Heninger's CVP formulation ($D = m+1$) solved with Babai's nearest plane (comparative boundary analysis, not exact software reproduction).

### Section 5: Noisy Timing Jitter Extension
* **Headline:** *"Synthetic Noisy Timing Leakage"*
* **Lede:** *"Evaluating variable-bound Kannan lattices under synthetic Gaussian timing noise inspired by the Minerva vulnerability (Jančár et al., TCHES 2020)."*
* **Dominant Centerpiece (Clean Static Visualization):**
  Present the four established experimental conditions through a clean static comparison chart/table (do not invent sliders or interactive noise simulators):
  * **Timing Model Parameters:** Loop iteration time $t_{\text{iter}} = 10.0\,\mu\text{s}$; Gaussian jitter $\sigma \in \{0.0, 2.5, 5.0, 10.0\}\,\mu\text{s}$; noise-to-signal ratio $\rho_{\text{noise}} = \sigma / t_{\text{iter}}$.
  * **Condition 1 (Zero-Noise Baseline, $\rho_{\text{noise}} = 0.00$, $\sigma = 0.0\,\mu\text{s}$):** **10 / 10** recoveries (100.0%, $m=40, D=42$).
  * **Condition 2 (Low Noise, $\rho_{\text{noise}} = 0.25$, $\sigma = 2.5\,\mu\text{s}$):** **10 / 10** recoveries (100.0%, $m=40, D=42$).
  * **Condition 3 (Moderate Noise, $\rho_{\text{noise}} = 0.50$, $\sigma = 5.0\,\mu\text{s}$):** **10 / 10** recoveries (100.0%, $m=42, D=44$).
  * **Condition 4 (Challenging Noise, $\rho_{\text{noise}} = 1.00$, $\sigma = 10.0\,\mu\text{s}$):** **6 / 10** recoveries (60.0%, $m=44, D=46$).
  * **Overall:** **36 / 40 observed recoveries** (90.0%).
* **Required Methodological Disclosures:**
  * Disclose that data represents synthetic Gaussian simulations, not physical oscilloscope traces.
  * Disclose that candidate pools ($N_{\text{pool}} = m+10$) were conditionally preselected for short execution time.
  * Note the theoretical-prior mismatch between the uniform lattice bound and the geometric prior distribution of leading zero bits.

### Section 6: Live Cryptanalytic Demonstration
* **Headline:** *"Live Cryptanalytic Instrument"*
* **Lede:** *"Execute real-time secp256k1 key generation, MSB nonce leakage, Kannan lattice formulation, and LLL reduction with cryptographic verification."*
* **Dominant Centerpiece:** A high-precision terminal and telemetry dashboard providing clean integration props:
  * **Preset Case 1 (Expected SUCCESS):** $l = 8$ bits, $m = 40$ signatures, positive Gaussian Heuristic gap ($+1.07\text{b}$), verified key recovery. (The Live Lab must display the actual execution runtime returned dynamically by the existing backend response; never hard-code or simulate runtime values. When the backend is disconnected, display an appropriate unavailable state).
  * **Preset Case 2 (Expected FAILURE):** $l = 5$ bits, $m = 50$ signatures, negative gap ($-0.53\text{b}$), honest non-recovery.
  * **Custom Sweep Controls (Strict Supported Ranges):**
    * Leaked bits $l$: slider within $[3, 64]$ (backend supports up to 128).
    * Signature count $m$: slider within $[10, 80]$ (backend supports 2 to 100; lattice dimension $D = m + 2$).
    * Random seed: integer input $[0, 2^{32}-1]$ with a random seed generator button.
    * Algorithm: strictly `LLL` (FPLLL / SageMath).
  * **Integration Architecture:** Provide clear event callbacks:
    ```typescript
    interface LiveDemoProps {
      onRunPreset?: (caseId: 'case_1' | 'case_2') => Promise<void>;
      onRunCustom?: (params: { l: number; m: number; seed: number; algo: 'LLL' }) => Promise<void>;
      isRunning?: boolean;
      executionResult?: DemoRunResult | null;
    }
    ```
    Anti will wire these callbacks to the live backend route (`/api/demo/run`).

### Section 7: Attack Pipeline & Mathematical Formulation
* **Headline:** *"The Cryptanalytic Transformation Pipeline"*
* **Lede:** *"How partial ephemeral nonce leakage transforms nonlinear elliptic curve operations into a bounded integer shortest vector problem."*
* **Dominant Centerpiece:** An interactive **5-Stage Stepper** that eliminates vertical scrolling:
  * **Stage 1: ECDSA Signing Equation:**
    $$\text{ECDSA signature generation: } s_i \equiv k_i^{-1} (z_i + r_i d) \pmod n$$
    Multiplying by $s_i^{-1} k_i$ yields the relation for ephemeral nonce $k_i$:
    $$k_i \equiv t_i \cdot d + u_i \pmod n, \quad \text{where } t_i = r_i s_i^{-1} \pmod n, \; u_i = z_i s_i^{-1} \pmod n$$
  * **Stage 2: MSB Nonce Leakage & Zero-Centering:**
    The secret nonce $k_i$ is decomposed into a known leaked prefix $\text{known\_k}_i = a_i \cdot 2^{256-l}$ and unknown remainder $k_{i, \text{LSB}} \in [0, 2^{256-l}-1]$:
    $$k_i = a_i \cdot 2^{256-l} + k_{i, \text{LSB}}$$
    NonceGuard subtracts the center constant $2^{255-l}$ to form zero-centered noise:
    $$e_i = k_{i, \text{LSB}} - 2^{255-l}, \quad \text{with bounded range } |e_i| \le 2^{255-l}$$
    *(Backed by Video Asset V3: Pipeline Network Loop).*
  * **Stage 3: Hidden Number Problem (HNP) Linearization:**
    Substituting $k_i = a_i \cdot 2^{256-l} + 2^{255-l} + e_i$ into $k_i \equiv t_i d + u_i \pmod n$:
    $$\alpha_i \cdot d - \beta_i \equiv e_i \pmod n$$
    where $\alpha_i = r_i s_i^{-1} \pmod n$ and $\beta_i = (a_i 2^{256-l} + 2^{255-l} - z_i s_i^{-1}) \pmod n$.
  * **Stage 4: Kannan Embedding & Basis Reduction:**
    Formulate the $(m+2) \times (m+2)$ Kannan integer matrix $\mathcal{L}$ with scale factor $2^l$:
    $$M = \begin{pmatrix} 2^l \cdot n \cdot I_m & 0 & 0 \\ 2^l \cdot \vec{\alpha} & 1 & 0 \\ 2^l \cdot \vec{\beta} & 0 & n \end{pmatrix}$$
    The planted target vector is $v = (2^l e_1, \dots, 2^l e_m, d, -n) \in \mathcal{L}$. Basis reduced via LLL ($\delta=0.99$) or block-size-20 BKZ.
    *(Backed by Video Asset V2: Lattice Transformation Loop).*
  * **Stage 5: Verification Gate:**
    Distinguish the theoretical planted target vector $v \in \mathcal{L}$ from the vectors of the reduced basis $B_{\text{red}}$. Candidate extraction iterates through each reduced-basis row vector $b_j \in B_{\text{red}}$ (of length $D = m + 2$). In 1-based coordinate indexing, coordinates $1 \dots m$ correspond to scaled errors, coordinate $m+1$ (the penultimate coordinate) corresponds to $\pm d$, and coordinate $m+2$ (the final coordinate) corresponds to $\mp n$. When the final coordinate equals $\mp n$, candidate private key $d_{\text{candidate}} \equiv \pm b_{j, m+1} \pmod n$ is extracted. Each extracted candidate scalar is strictly verified against the public key on secp256k1:
    $$[d_{\text{candidate}}]G \stackrel{?}{=} Q$$

### Section 8: Methods, Glossary & Scientific Boundaries
* **Headline:** *"Scientific Rigor, Definitions & Boundaries"*
* **Lede:** *"Formal mathematical foundations, reproducibility protocols, and explicit research boundaries."*
* **Dominant Centerpiece:**
  * **Ethical & Defensive Boundaries Callout:** Highlighting that NonceGuard tests synthetic signatures; deterministic nonces (RFC 6979) and constant-time scalar multiplications remain secure; no live blockchain networks are exploited.
  * **Mathematical Reference Table:** Clear entries for $\Delta_{\text{GH}} = \log_2 \text{GH}(\mathcal{L}) - \log_2 \|v\|$, $\text{Margin}_{\text{LLL}} = \Delta_{\text{GH}} - 0.0286 D$, $\rho_{\text{info}} = m \cdot l / 256$, and $D = m + 2$.
  * **Reproducibility Hub:** Copyable shell commands to rerun test suites and experiment runners.

---

## 7. DELIVERABLES REQUIRED FROM MANUS

1. **A Complete Working Frontend Prototype:** Delivering all 8 redesigned pages with fluid client-side navigation.
2. **Modular Component Architecture:** Clean, well-typed TypeScript React components organized under `src/components/` and `src/views/`.
3. **Flawless Responsive Layouts:** Optimized for 4K/Desktop ($1920 \times 1080$, $1440 \times 900$), Tablet ($1024 \times 768$), and Mobile ($390 \times 844$).
4. **Interactive State:** Heatmap cell clicking, benchmark filtering, static noise comparisons, stage stepping, and live demo callback hooks.
5. **Asset Integration:** Tasteful embedding of videos V1, V2, and V3 with fallback poster states.
6. **Code Export:** Fully formatted, production-ready code with clean CSS/Tailwind configurations.
7. **Visual Validation Screenshots:** Capturing desktop and mobile views of all major sections for verification.
```

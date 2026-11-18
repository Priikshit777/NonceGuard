# NonceGuard — Comprehensive Frontend Critique & Visual Audit

**Audit Date:** 17 November 2026  
**Auditor:** Antigravity (Google DeepMind Agentic System)  
**Target Application:** NonceGuard Research Lab Showcase (`showcase/`)  
**Basis of Evaluation:** Actual browser viewport and full-page screenshots at Desktop ($1440 \times 900$) and Mobile ($390 \times 844$) captured in `reports/figures/audit/`, accompanied by direct code analysis of `showcase/src/components/`.

---

## Executive Overview: The Aesthetic Paradox of NonceGuard

NonceGuard currently possesses exceptional underlying assets:
1. High-production cinematic Google Flow video loops (V1 lattice hero, V2 lattice reduction transform, V3 pipeline dependency network).
2. Mathematically verified datasets with zero false positives observed across all audited experimental records.
3. A striking athletic/cyber-industrial color palette (deep graphite black `#0b0d10`, electric lime `#34d399` / `#10b981`, and icy cyan `#38bdf8`).

**However, the overall user experience is currently suffocating under extreme cognitive clutter.** The application suffers from the *"dashboard syndrome"*: treating every square inch of the viewport as real estate to be packed with cards, nested borders, pill badges, and duplicate textual explanations. Rather than feeling like a serene, authoritative scientific publication or a premium athletic performance platform, the interface often resembles an over-crowded security operations center dashboard.

To achieve academic excellence and international research impact, NonceGuard must transition from **cluttered dashboard** to **calm, focused, editorial research instrument**.

---

## Page-by-Page Critical Visual & Architectural Audit

### 1. Overview / Homepage (`Overview.tsx`)
*Captured Screenshots:* `desktop_vp_01_overview.png`, `desktop_full_01_overview.png`, `mobile_vp_01_overview.png`, `mobile_full_01_overview.png`

#### Visual & Architectural Flaws:
1. **Visual Clutter & Competing Focal Points:** The hero section attempts to display a full-width looping video backdrop, an eyebrow pill, a large display headline, a sub-paragraph, two primary call-to-action buttons, three trust badges, AND a 60 FPS "Lattice Geometry Stream" HUD card on the right column—all competing for attention simultaneously.
2. **Excessive Cards & Badge Stacking:** The homepage contains 19 separate card containers: 3 problem-beat cards, 4 giant statistics cards, 1 hero evidence card, 1 terminal teaser card with 3 feature badges, 1 large amber disclosure banner, 1 viva prep module with 5 question cards, and 3 footer column cards.
3. **Repeated Explanations:** The concept of $m \cdot l / 256$ is explained three separate times on the homepage alone (in the HUD, in the oversized stats section, and again in the interactive hero evidence figure).
4. **Typographic Discordance:** Heavy monospace font (`mono`) is overused for non-numeric prose, creating visual roughness. Headings transition abruptly between oversized display scale and microscopic badge labels.
5. **Too Many Competing Accent Colors:** Electric lime, icy cyan, caution amber, emerald green, and warning red all flash within the first two scroll folds.
6. **Mobile Degradation:** On mobile ($390 \times 844$), the two-column hero collapses into a monolithic stack of text, followed by the video HUD, pushing the primary call to action below the fold.

#### What Must Be Retained:
* The Google Flow V1 cinematic video backdrop (as a subtle, low-opacity geometric ambient background).
* The central cryptanalytic research question: *"How much nonce leakage does it take to recover an ECDSA private key?"*
* The core headline metrics:
  * $22/250$ baseline recoveries (Phase 2A).
  * A **51.5 percentage-point paired outcome difference** favoring BKZ-20 in the 68 tested comparisons (Phase 2B; exact McNemar $p \approx 5.82 \times 10^{-11}$).
  * **93/100 observed recoveries across five selected published benchmark configurations** from Breitner & Heninger (2019), preserving the distinction between Kannan embedding ($D = m+2$) and CVP ($D = m+1$).
  * Zero false positives observed across all audited experimental records (explicitly qualified as an empirical observation, not a universal guarantee).
* The live solver teaser and call to action.

#### What Must Be Redesigned / Simplified:
* Consolidate the hero right-column HUD into a single, elegant floating telemetry bar below the headline.
* Eliminate the 3 "problem beat cards" and replace them with a single clean, horizontally paced narrative flow.
* Redesign the 4 oversized stat cards into a unified, borderless cryptographic metrics band with generous horizontal whitespace.

---

### 2. Phase 2A — Baseline Recovery Explorer (`Phase2AExplorer.tsx`)
*Captured Screenshots:* `desktop_vp_02_phase2a.png`, `desktop_full_02_phase2a.png`, `mobile_vp_02_phase2a.png`, `mobile_full_02_phase2a.png`

#### Visual & Architectural Flaws:
1. **The "Guided Mode 5-Question Framework" Wall:** In Guided Mode, an enormous 5-column Q&A box occupies over 280px of vertical height at the very top of the page, pushing the actual empirical heatmap completely below the fold.
2. **Duplicate Viva Panels:** At the bottom of the page sits *another* 5-question viva accordion (`VivaPrepPanel.tsx`), creating a bizarre layout where 10 conceptual questions sandwich a single 5×5 table.
3. **Heatmap Cell Visual Noise:** Each cell in the 5×5 grid contains multiple layers of text, icons (checks/crosses), percentage labels, and colored badges. When hovered, an inspector panel pops up with 12 distinct metric rows, overwhelming the user.
4. **Subnav Tab Redundancy:** The sub-tabs (`5×5 Matrix`, `Informative D5 Grid`, `Predictor Diagnostics`) segment what could be a coherent, interactive narrative into fragmented views.

#### What Must Be Retained:
* The primary $5 \times 5$ empirical matrix ($l \in \{3,4,5,6,8\}$ by $m \in \{10,20,30,40,50\}$).
* The raw evidence citation: `experiments/results/phase2a_full.csv` (250 trials).
* Clear visual distinction between the 0% recovery zone and the 100% recovery region.

#### What Must Be Redesigned / Simplified:
* **Remove the top 5-question guided box entirely.** Replace it with a single, elegant 2-line executive summary: *"Empirical recovery remains strictly 0% for $l \le 5$ bits across all sample sizes. At $l = 8$ bits, recovery transitions sharply from 0% ($m \le 30$) to 100% ($m \ge 40$) in the baseline grid."*
* Include a clean contextual disclosure of the supplementary 120-run study: documenting that evaluations across signature counts are paired using nested signature prefixes across 20 synthetic master instances, that **the first non-zero observed recovery rate occurred at $m = 36$ (12/20) under the tested configuration**, and explicitly stating that the 0/20 at $m \in \{30, 32, 34\}$ and 20/20 at $m \in \{38, 40\}$ are observations from the supplementary experiment, not universal guarantees.
* Convert the cell inspector into a clean, contextual sidebar or floating drawer that only opens when a cell is actively selected.
* Render viva defense questions as an optional, unobtrusive side-drawer or collapsable appendix rather than a dominating page element.

---

### 3. Phase 2B — LLL vs. BKZ Algorithmic Comparison (`LllBkzComparison.tsx`)
*Captured Screenshots:* `desktop_vp_03_phase2b.png`, `desktop_full_03_phase2b.png`, `mobile_vp_03_phase2b.png`, `mobile_full_03_phase2b.png`

#### Visual & Architectural Flaws:
1. **Repetitive 5-Question Layout:** Exactly replicates the same top-heavy 5-question framework seen in Phase 2A, creating visual monotony across views.
2. **Cluttered Algorithmic Comparison Table:** The side-by-side comparison displays LLL, BKZ-10, and BKZ-20 across 8 parameter cells, but fills every cell with three competing status pills, time durations, and recovery rates.
3. **Hidden Statistical Significance:** The exact McNemar test calculation ($p \approx 5.82 \times 10^{-11}$) is buried inside an accordion rather than highlighted as the scientific centerpiece of the algorithmic study.
4. **Inconsistent Card Padding:** The summary cards at the top have varying internal paddings and border radiuses, making the grid appear misaligned.

#### What Must Be Retained:
* The paired 68-instance comparison dataset (`phase2b_pilot_runs.csv`).
* The central scientific finding: **a 51.5 percentage-point paired outcome difference in the 68 tested comparisons (35 instances succeeded under BKZ-20 where LLL failed, 0 instances favored LLL, 14 both succeeded, 19 neither).**
* The exact two-sided McNemar statistical proof ($p = 2 \times (0.5)^{35} \approx 5.82 \times 10^{-11}$).

#### What Must Be Redesigned / Simplified:
* Design a dominant, publication-grade comparative graphic (e.g., a paired parallel coordinate chart or high-contrast dumbbell plot) contrasting LLL vs BKZ-20 success rates.
* Move technical parameter controls ($\beta = 10$, $\beta = 20$, $\delta = 0.99$) into a compact technical disclosure panel.

---

### 4. External Benchmarks — Breitner & Heninger Comparison (`ReplicationView.tsx`)
*Captured Screenshots:* `desktop_vp_04_external_benchmarks.png`, `desktop_full_04_external_benchmarks.png`, `mobile_vp_04_external_benchmarks.png`, `mobile_full_04_external_benchmarks.png`

#### Visual & Architectural Flaws:
1. **Card Over-Segmentation:** The page splits into a top question card, a 2-column formulation distinction card, a 5-cell benchmark selector, an active cell inspector card, a data table, a math card, and a bottom viva card. There are 8 separate card boxes on a single page!
2. **Text Heaviness:** The explanation of why NonceGuard uses Kannan SVP ($D = m+2$) while Breitner & Heninger used CVP ($D = m+1$) is repeated in three separate text blocks.
3. **Poor Table Hierarchy:** The benchmark table fails to clearly visually align NonceGuard's empirical recovery rate (93/100) alongside Breitner-Heninger's published figures.

#### What Must Be Retained:
* The 100-trial empirical replication dataset (`phase2b_external_replication.csv`).
* **Accurate reporting:** Report **93/100 observed recoveries across five selected published benchmark configurations** from Breitner & Heninger (2019).
* The honest methodological distinction between NonceGuard's Kannan embedding SVP formulation ($D = m+2$) solved via FPLLL/SageMath and Breitner & Heninger's CVP formulation ($D = m+1$) solved with Babai's nearest plane.
* The 5 evaluated configurations ($m \in \{2, 3, 4, 20, 40\}$).

#### What Must Be Redesigned / Simplified:
* Replace the fragmented card layout with a clean **Split-View Architecture**:
  * **Left Side:** A single, authoritative benchmark comparison matrix with side-by-side bar indicators.
  * **Right Side:** A clear, elegant mathematical comparison diagram contrasting the lattice basis structures of SVP vs CVP.

---

### 5. Noisy Timing Leakage (`NoisyLeakageView.tsx`)
*Captured Screenshots:* `desktop_vp_05_noisy_leakage.png`, `desktop_full_05_noisy_leakage.png`, `mobile_vp_05_noisy_leakage.png`, `mobile_full_05_noisy_leakage.png`

#### Visual & Architectural Flaws:
1. **Experimental Badge Overload:** The page features 4 different warning/status badges ("Experimental · Partially Validated", "Precomputed Experiment (40 Trials)", "Minerva-Inspired Model", "Synthetic Lab Data") within the first 120 pixels of scroll.
2. **Confusing Condition Selector:** The 4 noise conditions ($\rho_{\text{noise}} \in \{0.10, 0.25, 0.50, 0.75\}$) are presented as chunky button cards with tiny text, making state switching clumsy.
3. **Scattered Timing Visuals:** The histogram of synthetic execution times and the lattice reduction success rates are split across separate cards with inconsistent axes.

#### What Must Be Retained:
* The 40-trial synthetic noisy timing dataset (36 recoveries / 40 trials, 90.0%).
* The rigorous disclosure that timing data is synthetic Gaussian jitter, not physical hardware traces.
* The noise parameter scaling ($\sigma \in [2.5, 18.75]\,\text{ns}$).

#### What Must Be Redesigned / Simplified:
* Consolidate the 4 noise conditions into a smooth interactive slider or segmented control.
* Combine the timing jitter distribution and recovery success probability into a single dual-axis visualization.
* Unify the multiple warning badges into a single, clean "Methodological Bounds" header pill.

---

### 6. Live Demonstration (`DemoLauncher.tsx`)
*Captured Screenshots:* `desktop_vp_06_live_demo.png`, `desktop_full_06_live_demo.png`, `mobile_vp_06_live_demo.png`, `mobile_full_06_live_demo.png`

#### Visual & Architectural Flaws:
1. **Instrument Complexity:** The launcher features preset toggles, case radio buttons, parameter sliders, seed generation buttons, command-line copy boxes, and an execution button—all crammed into a dense configuration box.
2. **Simulated vs. Real Confusion:** It is not immediately obvious to a first-time user that the live demonstration connects to a real SageMath backend running in the background, rather than playing back a mock animation.
3. **Execution State Flashing:** When a run executes, multiple badges change state simultaneously, creating visual turbulence.

#### What Must Be Retained:
* True backend execution via `sage -python showcase/serve.py` (`/api/demo/run`).
* Case 1 (Positive Margin, $l=8, m=40$, verified recovery in ~0.35s).
* Case 2 (Negative Gap, $l=5, m=50$, honest non-recovery).
* Custom parameter controls ($l \in [3, 16], m \in [5, 50], \text{seed}$).
* The cryptographic proof display: $[d_{\text{cand}}]G == Q$.

#### What Must Be Redesigned / Simplified:
* Transform the Live Demo into an **Athletic-Performance Research Instrument**:
  * Clean, dark console interface with a single prominent "Execute Attack" trigger.
  * Real-time progress visualization showing the 4 phases: Keypair Gen $\rightarrow$ Nonce Leakage $\rightarrow$ Kannan Embedding $\rightarrow$ LLL Reduction $\rightarrow$ Verification.
  * Crystal-clear telemetry readout of elapsed time, Gaussian Heuristic gap, and public-key verification match.

---

### 7. Attack Pipeline & Methodology (`PipelineExplainer.tsx`)
*Captured Screenshots:* `desktop_vp_07_attack_pipeline.png`, `desktop_full_07_attack_pipeline.png`, `mobile_vp_07_attack_pipeline.png`, `mobile_full_07_attack_pipeline.png`

#### Visual & Architectural Flaws:
1. **Overwhelming Scroll Depth:** This page is by far the longest in the app (over 3,200px scroll depth on desktop, over 5,400px on mobile). It includes an interactive reduction visualizer, two looping videos (V2 and V3), an interactive matrix explorer, and 5 expanded pipeline stages with full KaTeX formulas.
2. **Video Asset Cannibalization:** The Google Flow V2 (lattice reduction transform) and V3 (pipeline network) videos are placed in competing cards with redundant textual descriptions, diminishing their cinematic impact.
3. **Information Saturation:** Each of the 5 pipeline stages contains 6 subsections ("Plain English", "What is Known", "What is Computed", "What is Hidden", "KaTeX Equation", "Symbol Glossary"). Reading through all 5 stages feels like reading a raw textbook without visual pauses.

#### What Must Be Retained:
* The 5 rigorous mathematical stages (ECDSA signing $\rightarrow$ MSB leakage $\rightarrow$ HNP linearization $\rightarrow$ Kannan embedding $\rightarrow$ Vector extraction & verification).
* The Google Flow V2 and V3 video assets.
* The interactive Kannan matrix structure explanation.

#### What Must Be Redesigned / Simplified:
* Convert the 5 stacked text blocks into an interactive **Horizontal Stepper or Staged Flow**. The user selects Stage 1, 2, 3, 4, or 5, and the view smoothly focuses on that stage's equations and geometry without requiring infinite vertical scrolling.
* Assign Google Flow V2 specifically to Stage 4 (Basis Reduction) and V3 to the Stage 1-3 Transition, as full-bleed visual anchors rather than generic card thumbnails.

---

### 8. Methods & Limitations (`Limitations.tsx`)
*Captured Screenshots:* `desktop_vp_08_methods_limitations.png`, `desktop_full_08_methods_limitations.png`, `mobile_vp_08_methods_limitations.png`, `mobile_full_08_methods_limitations.png`

#### Visual & Architectural Flaws:
1. **Accordion Fatigue:** Features 8 separate collapsable concept accordions ($\Delta_{\text{GH}}$, $\text{Margin}_{\text{LLL}}$, $\rho_{\text{info}}$, $\rho_{\text{noise}}$, etc.), followed by 5 collapsable replication command boxes, followed by viva questions. The user spends all their time clicking accordions.
2. **Uniform Styling:** Critical cryptographic caveats (e.g., "Does NOT break live Bitcoin/Ethereum wallets") look identical to minor definitions (e.g., "Kannan dimension formula").

#### What Must Be Retained:
* The complete scientific disclosure: no live blockchain exploitation, synthetic Gaussian noise assumptions, heuristic vs. proof distinctions.
* The formal definitions of $\Delta_{\text{GH}}$, $\rho_{\text{info}}$, and Kannan embedding dimensions.
* Reproducibility CLI commands.

#### What Must Be Redesigned / Simplified:
* Design a clean, editorial **Research Charter & Glossary** layout.
* Highlight the 3 core non-goals / boundaries in a prominent, beautifully styled editorial callout box at the top.
* Format conceptual definitions as an alphabetical or categorical mathematical reference table rather than accordion clutter.

---

## The Proposed New Frontend Direction

### Visual Philosophy: "Athletic Precision Meets Pure Mathematics"
The new NonceGuard interface should blend:
1. **Athletic Performance Engineering:** The visceral precision of top-tier performance brands (dark graphite backgrounds, razor-sharp typography, electric lime telemetry highlights, high-refresh kinetic feedback).
2. **Cinematic Architectural Visuals:** Dramatic, tasteful use of the Google Flow V1, V2, and V3 looping lattice animations as ambient visual foundations.
3. **Publication-Grade Editorial Restraint:** Generous whitespace, elegant KaTeX mathematical typesetting, clean hierarchy, and zero frivolous card borders.

### The Cardinal Rule: ONE PAGE = ONE PRIMARY PURPOSE
Every single screen must adhere to this strict anatomical hierarchy:
* **One Clear Headline:** Immediately communicates the scientific question or finding.
* **A Short Narrative Lede (1-2 sentences):** Plain-English context without jargon clutter.
* **One Dominant Hero Visual or Interactive Instrument:** The centerpiece of the page (a matrix, a chart, or a live console).
* **A Compact Supporting Information Area:** Secondary metrics and parameters.
* **Technical Disclosures On Demand:** Deep mathematical proofs and reproduction commands accessible via clean tabs or side-drawers, never crowding the main canvas.

### Streamlined Navigation Architecture
Replace the current crowded top navigation and nested dropdowns with a four-pillar primary hierarchy:

```
┌────────────────────────────────────────────────────────────────────────┐
│  [NONCEGUARD]   Home   ·   Research   ·   Live Lab   ·   Methodology   │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Home (`/`):** Cinematic overview, core research narrative, headline metrics, and solver teaser.
2. **Research (`/research`):** Unified empirical hub with a clean secondary sub-bar:
   * **Baseline Recovery:** The Phase 2A 250-trial empirical grid and boundary onset.
   * **LLL vs. BKZ-20:** The Phase 2B 68-instance paired algorithmic comparison and McNemar proof.
   * **External Benchmarks:** Breitner & Heninger comparative replication (93/100 observed recoveries).
   * **Noisy Timing:** Synthetic Gaussian jitter extension (36/40 observed recoveries).
3. **Live Lab (`/lab`):** The focused, high-precision interactive cryptanalytic instrument (Presets 1 & 2 + Custom sweeps, connecting to SageMath).
4. **Methodology (`/methodology`):**
   * **Attack Pipeline:** Staged interactive walkthrough of the 5 cryptographic transformations.
   * **Integrity & Boundaries:** Formal mathematical glossary, scientific non-goals, and reproduction runbook.

*All 8 existing views and features are preserved; none are discarded.* The experience is simply curated into an intuitive, elegant, and mature scientific platform.

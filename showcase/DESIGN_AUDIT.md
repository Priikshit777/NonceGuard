# NonceGuard Research Lab — Design & Information Architecture Audit

**Author:** Principal Product Designer & Frontend Architect  
**Branch:** `design-editorial-lab` (branched from `noisy-leakage-research` at commit `3a9bee2`)  
**Target Freeze Commit:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)  
**Date:** October 28, 2026  

---

## 1. Executive Summary & Design Thesis

NonceGuard's original interface successfully captured the underlying cryptographic data and execution pipeline, but suffered from the common failure modes of "dark cybersecurity dashboards":
- High visual density with excessive borders, glowing cyan cards, and competing visual weights.
- Unclear hierarchy: research findings, caveats, mathematical formulas, and controls all had similar prominence.
- Overloaded Overview requiring significant cognitive load before the central research finding became apparent.
- Conflicting and stale status disclosures (e.g., `"noise: not implemented"` displayed alongside Phase 3 noisy-leakage experimental results).
- Monolithic navigation bar consuming horizontal space and clipping on standard presentation viewports.

### Design Thesis
> **"NonceGuard is an editorial research notebook with an interactive cryptographic instrument built into it."**
> A visitor should immediately read **one clear finding** supported by a primary evidence figure, understand the limits of the research, and then be able to test the claims interactively.

---

## 2. Principal Usability & Architecture Problems

| ID | Issue | Current Symptom | Impact | Design Remedy |
| :--- | :--- | :--- | :--- | :--- |
| **P-01** | **Visual Clutter & Aesthetic Misalignment** | Dark neon theme with glowing borders, multiple card layers, and dense monospace typography. | Reads like generic security marketing rather than a peer-reviewed research instrument. | Adopt an **editorial scientific publication** aesthetic with a default **light "paper" theme** (ideal for projection), subtle point-lattice texture, and a high-contrast dark theme alternative. |
| **P-02** | **Overloaded Overview** | Overview displays scope alert, 5-stage pipeline, navigation buttons, and 4 identical metric cards before any chart. | Visitor cannot identify the core finding in a 5-second cold glance. | Restructure Overview into the **5 Core Questions**: headline finding on the left, **Hero Evidence Figure** ($m \cdot l / 256$ vs. recovery rate) on the right, followed by 2 secondary facts and clear action buttons. Move full derivations to Reference. |
| **P-03** | **Stale & Conflicting Status Disclosures** | `manifest.json`, `Overview.tsx`, and `Limitations.tsx` hardcode `"noise: not implemented"`, while `App.tsx` and Tab 8 display Phase 3 noisy-leakage data. | Undermines credibility; contradicts the repository state on branch `noisy-leakage-research`. | Centralize all project statuses into a **Single Source of Truth** (`statusRegistry.ts` / updated `manifest.json`) that accurately characterizes Phase 3 as an *experimental preselected-candidate adaptation*. |
| **P-04** | **Ambiguous Evidence Vocabulary** | Measured benchmark rates, theoretical Gaussian Heuristic gaps, fitted model predictions, and failure states use overlapping colors and badges. | Users confuse heuristic estimates with measured recoveries. | Establish **Five Distinct Evidence Tiers** with unique colors, marker shapes, and labels: (1) Measured Baseline, (2) Measured Extension, (3) Heuristic / Theoretical, (4) Illustration, (5) Not Performed / Future. |
| **P-05** | **Negative Outcome Conflation** | Unsuccessful lattice reductions are labeled as "ATTACK FAILURE" with red danger styling. | Implies a bug or crash rather than a valid, expected experimental non-recovery below the threshold. | Replace "Failure" with neutral **"Not Recovered"** styling. Reserve error styling strictly for timeouts or subprocess faults. |
| **P-06** | **Raw LaTeX in UI Prose** | Concepts explorer displays unrendered LaTeX strings (e.g., `\Delta_{GH} = \log_2(GH(L))`) in plain `<code>` blocks. | Unpolished presentation; distracting backslashes and braces. | Render clean typographic mathematics with structured HTML/CSS or localized KaTeX without external CDNs. Provide "Copy LaTeX" controls. |
| **P-07** | **Horizontal Navigation Crowding** | Top navigation bar with 8 text-heavy buttons causes horizontal crowding and wrapping at 1280px and 1024px. | Difficult to scan; consumes vertical space. | Replace with a **persistent left rail** (at $\ge 1280\text{px}$), collapsible on laptops ($1024\text{px}\text{--}1279\text{px}$), and a slide-out drawer on tablet/mobile ($<900\text{px}$), grouped into: **Evidence**, **Instrument**, **Extension**, **Reference**. |

---

## 3. Status Reconciliation Audit (Single Source of Truth)

An exhaustive audit of status strings across all components, manifests, and data files revealed several discrepancies caused by incremental feature development:

| Source File | Stale / Inconsistent Label | Ground Truth in Repo | Reconciled Status String | Action Taken |
| :--- | :--- | :--- | :--- | :--- |
| `showcase/public/data/manifest.json:4` | `"noise_status": "not implemented"` | Phase 3 noisy-leakage experiment exists on branch with 40 trials (`noisy_leakage_runs.csv`). | `"noise_status": "experimental_extension_implemented"` | Update manifest build script (`build_data.py`) to include Phase 3 metadata and dataset entry. |
| `showcase/src/components/Overview.tsx:37` | `<span className="scope-badge-noise">noise: not implemented</span>` | Phase 3 is implemented as a synthetic preselected-candidate study. | Display accurate tier badge: `Extension: Synthetic Noise Study (Experimental)` | Replaced with dynamic status chip linked to Section 8. |
| `showcase/src/components/Overview.tsx:46` | `Noisy Leakage: Noisy nonce leakage has not been experimentally implemented` | Evaluated under synthetic Gaussian timing noise (40 trials, 36 recoveries). | `Noisy Leakage: Evaluated via synthetic Gaussian timing simulation (Minerva-inspired adaptation; no physical hardware traces).` | Updated scope disclosure text. |
| `showcase/src/components/Limitations.tsx:63-69` | `term: 'Noisy Leakage Unaddressed'`, `symbol: 'noise: not implemented'` | Noisy leakage extension is present on this branch; physical measurements remain unperformed. | `term: 'Synthetic Noise Extension vs Physical Capture'`, `symbol: 'synthetic model'` | Updated concept card to clearly distinguish synthetic simulation from physical oscilloscope acquisition. |
| `showcase/src/App.tsx:135` | Hardcoded `noise: Minerva study added` | Inconsistent phrasing with scope box. | Driven dynamically from `statusRegistry.ts`. | Removed hardcoded badge in favor of consistent evidence tier chip. |

---

## 4. New Information Architecture & Navigation Hierarchy

The application navigation is refactored from an unorganized 8-button row into **four functional groups** in a persistent left rail:

```
NonceGuard Research Lab
├── EVIDENCE
│   ├── Overview (Core finding, hero figure, action shortcuts)
│   ├── Baseline Recovery (5×5 uniform grid, D5 informative grid, predictor model)
│   ├── LLL vs BKZ (Paired contingency matrix, small multiples, runtime distributions)
│   └── External Replication (Breitner & Heninger §4.5 comparison)
├── INSTRUMENT
│   ├── Live Demonstration (Interactive dual-case solver with verifiable output ledger)
│   └── Attack Pipeline (Transformation ledger: known, computed, hidden + lattice matrix)
├── EXPERIMENTAL EXTENSION
│   └── Noisy Timing Leakage (Minerva-inspired preselected-candidate sensitivity study)
└── REFERENCE
    ├── Method & Mathematics (Equations, Kannan embedding, Gaussian Heuristic derivations)
    ├── Reproducibility & Environment (Commands, hashes, seeds, offline verification)
    └── Scientific Limitations (Scope, synthetic boundaries, non-guarantee disclosures)
```

---

## 5. The Five Evidence Tiers (Visual Vocabulary)

To prevent confusion between empirical measurements, mathematical estimates, and illustrations, every data presentation element will adhere to the following evidence tier system:

| Tier | Category | Fill / Border Style | Marker Shape | Semantic Meaning | Color (Light / Dark) |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **Tier 1** | **Measured Baseline** | Solid fill, crisp border | Filled Circle `●` | Verified empirical trials on synthetic ECDSA under clean MSB leakage. | Forest Green (`#1b7a4b` / `#34d399`) |
| **Tier 2** | **Measured Extension** | Solid fill with "EXP" chip | Filled Square `■` | Synthetic noisy timing simulation (Minerva-inspired adaptation; preselected candidate pool). | Amber Teal (`#0d828a` / `#2dd4bf`) |
| **Tier 3** | **Heuristic Estimate** | Dashed border, hollow fill | Hollow Circle `○` | Theoretical / predictive quantities (Gaussian Heuristic $\Delta_{\text{GH}}$, LLL margin, information ratio). | Deep Indigo (`#4338ca` / `#818cf8`) |
| **Tier 4** | **Illustration** | Dotted border, neutral fill | Dotted Triangle `▲` | Structural diagrams (matrix layout, conceptual transformations). | Slate Gray (`#475569` / `#94a3b8`) |
| **Tier 5** | **Not Performed** | Diagonal hatch / muted | Diagonal Cross `✕` | Work outside current scope (e.g., physical oscilloscope traces, live blockchain exploits). | Muted Rose (`#9f1239` / `#f43f5e`) |

---

## 6. Visual Design System Specifications

### 6.1 Theme Architecture: Dual Palette (Light Paper Default)
- **Light Theme ("Research Paper"):** Warm white paper background (`#fcfbf9`), subtle ink-gray card surfaces (`#ffffff`), hairline warm borders (`#e7e5e4`), crisp deep charcoal typography (`#1c1917`), and muted secondary text (`#57534e`). High readability under bright classroom projectors.
- **Dark Theme ("Lab Terminal"):** Deep slate background (`#090d16`), low-reflectance card surfaces (`#111827`), cool slate borders (`#1f2937`), and off-white typography (`#f3f4f6`).

### 6.2 Typography Tokens
- **Display & Headings:** Editorial serif stack (`"Iowan Old Style", "Palatino Linotype", "Palatino", "Georgia", serif`).
- **Body & Controls:** Humanist sans-serif stack (`system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`).
- **Metrics & lining numbers:** `font-variant-numeric: tabular-nums lining-nums`.
- **Code & Hashes:** Monospace stack (`ui-monospace, "SFMono-Regular", "Menlo", "Consolas", monospace`) strictly for seeds, commands, hashes, and parameters.
- **No Text Below 13px:** Minimum body size 15px (17px at $\ge 1440\text{px}$), metadata minimum 13px.

### 6.3 Progressive Disclosure Rules
1. **Immediate Viewport:** Core finding statement, Hero Figure, key headline sample counts ($250$, $22$, $69$, $40$), and evidence tier badges.
2. **On Interaction (Hover/Focus/Click):** Individual trial seeds, runtimes, exact coordinates, Wilson 95% confidence bounds.
3. **Expandable Details:** Algebraic proofs, matrix component breakdowns, raw command execution flags.
4. **Dedicated Reference:** Full mathematical derivations and consolidated limitations.

---

## 7. Approval & Next Steps

This design audit confirms that the redesign will preserve all existing data assets, maintain 100% test passing, protect the `viva-freeze` research baseline, and significantly elevate the scientific clarity of the NonceGuard Research Lab showcase.

Proceeding immediately to Phase B (Information Architecture & Status Registry) and Phase C (Design Tokens & CSS Implementation).

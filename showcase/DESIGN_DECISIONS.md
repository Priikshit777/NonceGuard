# NonceGuard Research Lab — Design Decisions Record

**Date:** 28 October 2026  
**Status:** Accepted & Implemented  
**Branch:** `design-editorial-lab`  
**Defense Date:** 29 October 2026  
**Frozen Baseline Tag:** `viva-freeze` (`6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf`)

---

## 1. Selected Base Creative Direction: Editorial Scientific Publication

### Options Evaluated:
1. **Direction A — Cybersecurity Investigation Console (Rejected):**
   * *Description:* High-contrast black background, dense terminal grids, glowing neon cyan/purple borders, status badges everywhere.
   * *Rationale for Rejection:* Reinforces cognitive overload, resembles generic dark security dashboards, and fundamentally misrepresents an academic research artifact as a commercial penetration testing utility.
2. **Direction B — Technical Engineering Console (Partly Adopted):**
   * *Description:* Blueprint styling with schematic matrices.
   * *Adoption:* Adopted selectively for Section 6 (*Attack Pipeline*) to illustrate the Kannan embedding matrix structure ($D = (m+2) \times (m+2)$) and algebraic transformation ledger.
3. **Direction C — Editorial Scientific Publication (Selected as Base Language):**
   * *Description:* Clean paper-toned aesthetic (`#fcfbf9`), classical serif headings (Iowan Old Style / Palatino), tabular lining numerals, generous measure (60–72 characters), and an interactive evidence figure as the core anchor.
   * *Rationale for Selection:* Immediately readable on classroom projection and laptop screens; puts scientific evidence, sample counts, and confidence intervals at the center rather than decorative widgets.

---

## 2. Visual Identity & Design Tokens

### Motifs & Geometry:
* **Point-Lattice Texture:** A subtle CSS radial-dot grid (`radial-gradient(var(--color-dot-grid) 1px, transparent 1px)`) deployed exclusively in the background of hero and section openers to evoke regular discrete geometry without interfering with prose legibility.
* **Interval Whiskers & Boundary Markers:** Formal Wilson 95% confidence intervals and dashed heuristic reference lines ($\rho = 1.0$) serve as the signature visual motif across all charts.
* **Prohibited Elements:** No padlocks, no hacker silhouettes, no falling matrix code, no cryptocurrency coin iconography, and no arbitrary animated glows.

### Typography:
* **Display & Headings:** Classical serif system stack: `"Iowan Old Style", "Palatino Linotype", "URW Palladio L", P052, Palatino, Georgia, serif`.
* **Body Prose:** Clean humanist sans-serif stack (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`) set at $17\text{px}$–$18.5\text{px}$ with line-height $1.65$ and character measure $60$–$72$ characters.
* **Mathematical Notation:** Formally rendered using locally bundled KaTeX ($v0.16.21$) with zero external network requests. Every display math block provides a "LaTeX" copy action.
* **Monospace:** Restricted strictly to hashes, seeds, file paths, and terminal commands. Never used for section headings or body prose.

### Theme Strategy:
* **Default:** Light "Paper" theme (`#fcfbf9` canvas, `#ffffff` raised cards, `#e7e3dc` hairline borders, `#1b222c` text). Designed specifically for bright classroom projectors.
* **Alternative:** Dark "Slate" theme (`#0c1017` canvas, `#141a24` raised cards, `#232f42` borders, `#e6edf3` text). Fully accessible, high-contrast, toggleable via persistent local storage.

---

## 3. The 5-Tier Evidence Vocabulary

To prevent confusion between measured empirical findings, mathematical models, and conceptual illustrations, five strictly standardized evidence tiers were implemented with unique symbols, colors, and border styles:

| Tier | Visual Style | Symbol | Definition & Scope |
| :--- | :--- | :---: | :--- |
| **Measured: Baseline** | Solid Emerald fill (`#15803d` / `#22c55e`) | `●` | Empirical results on synthetic secp256k1 under clean, controlled MSB nonce leakage. |
| **Measured: Extension (Exp)** | Solid Indigo fill (`#3730a3` / `#6366f1`) with `[Exp]` tag | `■` | Phase 3 synthetic Gaussian timing-noise study (40 trials across 4 noise conditions). |
| **Heuristic / Theoretical Estimate** | Dashed Amber outline, hollow circle (`#b45309` / `#f59e0b`) | `○` | Gaussian Heuristic gap ($\Delta_{GH}$), LLL margin, information bound ($\rho = 1.0$), fitted models. |
| **Illustration** | Dotted Sky outline (`#0284c7` / `#38bdf8`) | `▲` | Structural diagrams (e.g., Kannan matrix layout). Not empirical data. |
| **Not Performed / Future** | Muted Slate (`#64748b`) with explicit label | `✕` | Physical oscilloscope acquisitions, hardware side-channels, live network attacks. |

### Outcome Nomenclature:
* When a private key is not extracted, the state is explicitly labeled **"Not Recovered"** or **"Sub-threshold Non-recovery"**, never "Error" or "Failed" (since non-recovery below the information bound is the expected, scientifically valid outcome).
* Verification is strictly decoupled from recovery: `[d_cand] · G == Q` is verified independently before displaying the green verification seal.

---

## 4. Information Architecture & Structural Restructuring

### Overview:
* **Old Structure:** Four equal-weight KPI cards, dense walls of formulas, repeated methodology caveats competing for attention.
* **New Structure:** Clean 5-question narrative answering:
  1. *What is investigated?*
  2. *Why does it matter?*
  3. *What was built?*
  4. *What is the dominant finding?* (Hero Evidence Figure plotting $\rho = m \cdot l / 256$ vs recovery rate with Wilson intervals).
  5. *Where to explore next?* (Two direct CTAs: "Explore Empirical Evidence" and "Run Live Instrument").

### Baseline Recovery (Phase 2A):
* Separated into three distinct, non-overlapping views via tabbed navigation:
  1. *Uniform 5×5 Benchmark Grid* ($N = 250$ runs across 10 deterministic seeds).
  2. *D5 Informative Grid* ($\rho$-scaled fine-grained sampling, $N = 180$ runs).
  3. *Heuristic Gap Predictor Analysis* ($\Delta_{GH}$ logistic correlation).
* Cell inspection opens an adjacent detail panel with Wilson 95% CIs, exact lattice dimension ($D = m + 2$), mean runtime, and seed run IDs.

### LLL vs BKZ Comparison (Phase 2B):
* Replaced dense tables with a plain-language executive finding:
  * *Finding:* BKZ-20 achieves a $+50.7\%$ recovery margin advantage over LLL near the transition boundary ($35$ instances where BKZ-20 succeeded while LLL failed; $0$ instances where LLL succeeded while BKZ-20 failed).
* Added a $2 \times 2$ Paired Outcome Contingency Matrix ($N = 69$ paired instances) and small-multiples per-configuration comparison with median runtimes.
* Explicitly highlighted the small-sample pilot limitation ($n=10$ for $l=8$; $n=3$–$5$ for $l \in \{4,5,6\}$).

### Live Demonstration Instrument:
* Rebuilt as a 3-column physical laboratory console:
  * *Column 1:* Predefined configuration selector (Case 1: $l=8, m=40$, seed 7300; Case 2: $l=5, m=50$, seed 5400).
  * *Column 2:* Real-time execution monitor with live elapsed timer (50ms interval) and explicit state feedback (`idle`, `running`, `verified`, `not_recovered`, `error`, `timeout`).
  * *Column 3:* Formal Verification Ledger showing target norm, Gaussian Heuristic, gap bits, LLL margin, algebraic invariant check ($v == C \cdot M$), and cryptographic public-key match (`[d_cand] · G == Q`).
* **Zero Private Key Exposure:** Private scalars are strictly quarantined in the local Sage process and never rendered in HTML or returned over HTTP.

### Phase 3 Noisy Leakage Experimental Extension:
* Reconciled from stale `"noise not implemented"` labels into a dedicated, fully disclosed experimental research module.
* Prominently discloses the study design constraints (Approach B):
  * Synthetic timing simulation with calibrated Gaussian noise ($\sigma \in \{0.0, 2.5, 5.0, 10.0\}\mu s$).
  * Preselected candidate pool ($N_{pool} = 50$–$54$ short nonces with $k < 2^{248}$).
  * Clarifies that an unconstrained collection of $\sim 25,000$ random signatures was NOT simulated.
  * Physical oscilloscope/EM acquisitions were NOT performed.

---

## 5. Offline Isolation & Zero-Dependency Policy

* **Local KaTeX:** Bundled directly into `node_modules` and compiled into `dist/assets/` ($4$–$60\text{kB}$ WOFF2/TTF fonts). No CDN links.
* **System Font Stacks:** Eliminated Google Fonts `<link>` tags in `index.html`.
* **Zero External HTTP Requests:** Automated Playwright audit verified that the application emits zero network requests to external domains during operation.

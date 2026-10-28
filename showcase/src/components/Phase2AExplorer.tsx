import React, { useState } from 'react';
import {
  Phase2AFullDataset,
  D5GridDataset,
  DiagnosticOverlayDataset,
  Phase2AGridCell,
  DiagnosticOverlayInstance
} from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { Info, HelpCircle, Layers, ArrowRight, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import { MathView } from './MathView';
import { ViewMode } from '../types';
import { VivaPrepPanel } from './VivaPrepPanel';
import { phase2aVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

interface Phase2AExplorerProps {
  fullData: Phase2AFullDataset | null;
  d5Data: D5GridDataset | null;
  overlayData: DiagnosticOverlayDataset | null;
  viewMode?: ViewMode;
}

export const Phase2AExplorer: React.FC<Phase2AExplorerProps> = ({ fullData, d5Data, overlayData, viewMode = 'guided' }) => {
  const [activeTab, setActiveTab] = useState<'grid5x5' | 'd5grid' | 'predictors'>('grid5x5');
  const [selectedCell, setSelectedCell] = useState<Phase2AGridCell | null>(null);
  const [hoveredCell, setHoveredCell] = useState<Phase2AGridCell | null>(null);

  if (!fullData) {
    return <div className="state-box">Loading Phase 2A baseline dataset...</div>;
  }

  const leakedBits = fullData.parameters.leaked_bits;
  const signatureCounts = fullData.parameters.signature_counts;

  const getCell = (l: number, m: number): Phase2AGridCell | undefined => {
    return fullData.grid.find(c => c.leaked_bits === l && c.signature_count === m);
  };

  const activeInspectorCell = selectedCell || hoveredCell || getCell(8, 40) || fullData.grid[0];

  return (
    <div className={`section-phase2a mode-${viewMode}`} role="region" aria-label="Phase 2A Baseline Evidence">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="measured_baseline" size="sm" />
            <h2 className="section-title">Phase 2A Empirical Recovery Landscape</h2>
          </div>
          <span className="section-source-badge">Source: experiments/results/phase2a_full.csv</span>
        </div>
        <p className="section-description">
          Systematic empirical mapping of ECDSA key recovery under clean MSB nonce leakage across leakage depth (<span className="math-var">l</span>) and signature count (<span className="math-var">m</span>).
        </p>
      </header>

      {/* Guided Mode 5-Question Framework */}
      {viewMode === 'guided' && (
        <div className="guided-intro-card">
          <div className="guided-qa-grid">
            <div className="guided-qa-item">
              <span className="guided-q-num">1</span>
              <div>
                <strong>What are we investigating?</strong>
                <p>The exact threshold of partial MSB nonce leakage where lattice attacks become capable of recovering 256-bit ECDSA keys on secp256k1.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>What did we implement?</strong>
                <p>A systematic 5×5 parameter sweep (l ∈ [3, 8] bits, m ∈ [10, 50] signatures) with 10 trials per cell (250 runs total), plus an informative D5 sweep (180 runs).</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>What did the experiment show?</strong>
                <p>Zero recoveries occurred when l ≤ 5 bits across all m ≤ 50. Recovery started at l=6 bits (20% at m=50) and reached 100% saturation at l=8 bits with m ≥ 40.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>Why does the result matter?</strong>
                <p>It quantitatively pinpoints the vulnerability cliff: leaking just 8 bits from 40 signatures is sufficient to completely compromise the private key.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What limitations exist?</strong>
                <p>Tested solely under polynomial-time LLL reduction on secp256k1. Block reduction (BKZ) can shift the boundary, as evaluated in Phase 2B.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subnav Navigation */}
      <div className="subnav-tabs" role="tablist">
        <button
          className={`subnav-btn ${activeTab === 'grid5x5' ? 'active' : ''}`}
          onClick={() => setActiveTab('grid5x5')}
          role="tab"
          aria-selected={activeTab === 'grid5x5'}
        >
          <span>1. Uniform 5×5 Benchmark Grid (N = 250)</span>
        </button>
        <button
          className={`subnav-btn ${activeTab === 'd5grid' ? 'active' : ''}`}
          onClick={() => setActiveTab('d5grid')}
          role="tab"
          aria-selected={activeTab === 'd5grid'}
        >
          <span>2. D5 Informative Grid (ρ_info-scaled, N = 180)</span>
        </button>
        <button
          className={`subnav-btn ${activeTab === 'predictors' ? 'active' : ''}`}
          onClick={() => setActiveTab('predictors')}
          role="tab"
          aria-selected={activeTab === 'predictors'}
        >
          <span>3. Heuristic Gap Predictor Analysis</span>
        </button>
      </div>

      {/* Tab 1: Uniform 5x5 Benchmark Grid */}
      {activeTab === 'grid5x5' && (
        <div className="grid-explorer-layout">
          {/* Heatmap Matrix */}
          <div className="matrix-pane">
            <div className="pane-header">
              <h3 className="pane-title">5×5 Parameter Heatmap: Verified Recovery Rate</h3>
              <span className="pane-subtitle">10 deterministic seeds per parameter cell</span>
            </div>

            <div className="matrix-table-wrapper" role="region" aria-label="5x5 recovery rate matrix">
              <table className="heatmap-matrix-table">
                <thead>
                  <tr>
                    <th className="corner-head">
                      <span className="axis-label-row">Leakage (l) ↓</span>
                      <span className="axis-label-col">Sigs (m) →</span>
                    </th>
                    {signatureCounts.map(m => (
                      <th key={`head-m-${m}`} className="col-header">
                        <span className="header-m">m = {m}</span>
                        <span className="header-dim">D = {m + 2}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leakedBits.map((l) => (
                    <tr key={`row-l-${l}`}>
                      <th className="row-header">
                        <span className="header-l">{l} bits</span>
                        <span className="header-msb">MSB</span>
                      </th>
                      {signatureCounts.map((m) => {
                        const cell = getCell(l, m);
                        if (!cell) return <td key={`cell-${l}-${m}`} className="empty-cell">-</td>;

                        const isSelected = selectedCell?.leaked_bits === l && selectedCell?.signature_count === m;
                        const isZero = cell.successes === 0;
                        const isFull = cell.success_rate === 1.0;
                        const isPartial = cell.successes > 0 && cell.successes < cell.trials;

                        // Single-hue sequential class
                        let intensityClass = 'rate-0';
                        if (isFull) intensityClass = 'rate-100';
                        else if (cell.success_rate >= 0.75) intensityClass = 'rate-75';
                        else if (cell.success_rate >= 0.50) intensityClass = 'rate-50';
                        else if (cell.success_rate > 0) intensityClass = 'rate-20';

                        const rho = ((l * m) / 256).toFixed(2);

                        return (
                          <td
                            key={`cell-${l}-${m}`}
                            className={`heatmap-cell ${intensityClass} ${isSelected ? 'cell-selected' : ''}`}
                            onClick={() => setSelectedCell(cell)}
                            onMouseEnter={() => setHoveredCell(cell)}
                            onMouseLeave={() => setHoveredCell(null)}
                            tabIndex={0}
                            role="button"
                            aria-label={`Cell l=${l} bits, m=${m} signatures: ${cell.successes} of ${cell.trials} recovered (${(cell.success_rate * 100).toFixed(0)}%). Ratio rho_info=${rho}. Click to inspect details.`}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedCell(cell);
                              } else if (e.key === 'Escape') {
                                setSelectedCell(null);
                              }
                            }}
                          >
                            <div className="cell-inner">
                              <span className="cell-proportion">
                                {isZero ? '0 / 10' : `${cell.successes} / 10`}
                              </span>
                              <span className="cell-rate">
                                {isZero ? 'None' : `${(cell.success_rate * 100).toFixed(0)}%`}
                              </span>
                              <span className="cell-rho">
                                ρ_info = {rho}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Matrix Legend */}
            <div className="matrix-legend-row">
              <span className="legend-label">Recovery Scale:</span>
              <div className="legend-swatch rate-0">0% (Sub-threshold)</div>
              <div className="legend-swatch rate-20">20% (Onset)</div>
              <div className="legend-swatch rate-50">50%</div>
              <div className="legend-swatch rate-100">100% (Full Saturation)</div>
            </div>
          </div>

          {/* Side Inspector Panel */}
          <aside className="inspector-pane" aria-label="Selected Cell Inspector">
            <div className="pane-header">
              <h3 className="pane-title">Cell Configuration Inspector</h3>
              <span className="pane-subtitle">Parameter verification & metrics</span>
            </div>

            {activeInspectorCell ? (
              <div className="inspector-card">
                <div className="inspector-top-badge">
                  <span className="config-title">
                    <span className="math-var">l</span> = {activeInspectorCell.leaked_bits} bits &nbsp;·&nbsp; <span className="math-var">m</span> = {activeInspectorCell.signature_count} signatures
                  </span>
                  <span className={`status-pill ${activeInspectorCell.success_rate === 1.0 ? 'pill-success' : activeInspectorCell.success_rate > 0 ? 'pill-partial' : 'pill-zero'}`}>
                    {activeInspectorCell.success_rate === 1.0 ? '100% Solved' : activeInspectorCell.success_rate > 0 ? 'Partial Transition' : '0% Non-recovery'}
                  </span>
                </div>

                <div className="inspector-metrics-grid">
                  <div className="metric-box">
                    <span className="m-label">Information Ratio</span>
                    <span className="m-value">
                      <strong>ρ_info = {((activeInspectorCell.leaked_bits * activeInspectorCell.signature_count) / 256).toFixed(3)}</strong>
                    </span>
                    <span className="m-note">{activeInspectorCell.leaked_bits * activeInspectorCell.signature_count} / 256 bits</span>
                  </div>

                  <div className="metric-box">
                    <span className="m-label">Lattice Dimension</span>
                    <span className="m-value">D = {activeInspectorCell.dimension}</span>
                    <span className="m-note">{activeInspectorCell.signature_count} + 2 coordinates</span>
                  </div>

                  <div className="metric-box">
                    <span className="m-label">Verified Recoveries</span>
                    <span className="m-value highlight">
                      {activeInspectorCell.successes} / {activeInspectorCell.trials}
                    </span>
                    <span className="m-note">({(activeInspectorCell.success_rate * 100).toFixed(1)}%)</span>
                  </div>

                  <div className="metric-box">
                    <span className="m-label">Wilson 95% CI</span>
                    <span className="m-value">
                      [{(activeInspectorCell.wilson_ci_lower * 100).toFixed(1)}%, {(activeInspectorCell.wilson_ci_upper * 100).toFixed(1)}%]
                    </span>
                    <span className="m-note">Statistical uncertainty</span>
                  </div>

                  <div className="metric-box">
                    <span className="m-label">Mean LLL Runtime</span>
                    <span className="m-value">{activeInspectorCell.mean_runtime_s.toFixed(4)} s</span>
                    <span className="m-note">Average per seed</span>
                  </div>

                  <div className="metric-box">
                    <span className="m-label">Algorithm</span>
                    <span className="m-value">LLL (fpylll)</span>
                    <span className="m-note">δ = 0.99 Lovász</span>
                  </div>
                </div>

                <div className="inspector-runs-list">
                  <span className="runs-label">Deterministic Run Identifiers ({activeInspectorCell.run_ids.length} seeds):</span>
                  <div className="runs-chip-wrap">
                    {activeInspectorCell.run_ids.map(id => (
                      <code key={id} className="run-chip">{id}</code>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="inspector-empty">
                <Info size={24} />
                <p>Click or focus any heatmap cell to inspect its exact statistical intervals and execution metrics.</p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Tab 2: D5 Informative Grid */}
      {activeTab === 'd5grid' && (
        <div className="tab-d5-container">
          <div className="alert-box alert-info">
            <strong>Sampling Protocol Notice:</strong> The D5 Informative Grid evaluates 180 runs specifically focused along the transition boundary with variable signature counts scaled by information load <span className="math-var">ρ<sub>info</sub></span> ∈ [0.7, 1.4]. <strong>This dataset is non-uniform and is maintained strictly separate from the uniform 250-run Phase 2A benchmark.</strong>
          </div>

          <div className="table-responsive">
            <table className="data-table" aria-label="D5 informative grid table">
              <thead>
                <tr>
                  <th>Leakage (<span className="math-var">l</span>)</th>
                  <th>Target Info Ratio (<span className="math-var">ρ<sub>info</sub></span>)</th>
                  <th>Signatures (<span className="math-var">m</span>)</th>
                  <th>Lattice Dim (<span className="math-var">D</span>)</th>
                  <th>Recoveries</th>
                  <th>Success Rate</th>
                  <th>Wilson 95% CI</th>
                </tr>
              </thead>
              <tbody>
                {d5Data?.cells.map((c, i) => (
                  <tr key={`d5-${i}`}>
                    <td>{c.leaked_bits} bits</td>
                    <td><strong>{c.rho.toFixed(1)}</strong></td>
                    <td>{c.signature_count}</td>
                    <td>{c.dimension}</td>
                    <td>{c.successes} / {c.trials}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: c.success_rate === 1.0 ? 'var(--color-verified)' : c.success_rate > 0 ? 'var(--color-accent)' : 'var(--color-text-dim)' }}>
                        {(c.success_rate * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td>[{(c.wilson_ci_lower * 100).toFixed(1)}%, {(c.wilson_ci_upper * 100).toFixed(1)}%]</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Predictors Analysis */}
      {activeTab === 'predictors' && (
        <div className="tab-predictors-container">
          <div className="alert-box alert-info">
            <strong>Heuristic Estimation Notice:</strong> The Gaussian Heuristic gap <span className="math-var">Δ_GH = log₂(GH) − log₂‖v‖</span> measures whether the target vector encoding the private key is shorter than the expected shortest non-zero vector in a random lattice of the same determinant. <strong>A positive gap indicates heuristic solvability, not a mathematical guarantee of recovery.</strong>
          </div>

          <div className="predictors-summary-grid">
            <div className="predictor-card">
              <span className="pred-title">Positive Gap Instances (Δ_GH &gt; 0)</span>
              <p className="pred-desc">Instances where the planted target vector was shorter than the expected Minkowski bound. In the 250-run uniform grid, all 22 verified recoveries occurred within positive gap instances.</p>
            </div>
            <div className="predictor-card">
              <span className="pred-title">Sub-threshold Instances (Δ_GH &le; 0)</span>
              <p className="pred-desc">Instances where the target vector norm exceeded the Gaussian expected vector length. Zero recoveries were observed among sub-threshold instances under polynomial LLL.</p>
            </div>
          </div>
        </div>
      )}

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="phase2a-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="How Kannan embedding builds an (m+2) x (m+2) integer lattice from modular inequalities."
          >
            <p>
              Each signature yields an inequality <MathView math="t_i \cdot d - u_i \equiv e_i \pmod n" /> where <MathView math="|e_i| \le 2^{255-l}" />. Kannan's embedding multiplies each error by weight <MathView math="W = 2^l" />, producing target coordinates bounded by <MathView math="2^{255}" />. The resulting determinant is <MathView math="\det(\mathcal{L}) = 2^{m \cdot l} \cdot n^{m+1}" />.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View experimental details"
            description="Cell-by-cell configuration, Wilson score intervals, and runtime medians."
          >
            <p>
              Phase 2A full grid comprises 25 parameter cells with 10 independent trials each (250 runs total). All confidence intervals are evaluated using the Wilson score interval with continuity correction at 95% confidence.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Data pipeline scripts and CSV provenance."
          >
            <p>
              Executed via <code>experiments/phase2a/run_grid.py</code>. Results recorded in <code>experiments/results/phase2a_full.csv</code> with SHA-256 integrity verification against <code>showcase/public/data/manifest.json</code>.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Finite sample size per cell (N=10) and polynomial LLL boundary specificity."
          >
            <p>
              Each grid cell evaluates 10 trials; while Wilson 95% intervals characterize uncertainty, cells with 0% or 100% success may show transition shifts at larger sample sizes. All runs used polynomial-time LLL reduction.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="Baseline Recovery"
        contextSubtitle="Understand the leakage model and recovery results"
        questions={phase2aVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

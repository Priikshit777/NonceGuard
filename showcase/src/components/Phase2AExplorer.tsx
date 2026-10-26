import React, { useState } from 'react';
import { Phase2AFullDataset, D5GridDataset, DiagnosticOverlayDataset, Phase2AGridCell } from '../types';

interface Phase2AExplorerProps {
  fullData: Phase2AFullDataset | null;
  d5Data: D5GridDataset | null;
  overlayData: DiagnosticOverlayDataset | null;
}

export const Phase2AExplorer: React.FC<Phase2AExplorerProps> = ({ fullData, d5Data, overlayData }) => {
  const [activeTab, setActiveTab] = useState<'grid5x5' | 'd5grid' | 'predictors'>('grid5x5');
  const [selectedCell, setSelectedCell] = useState<Phase2AGridCell | null>(null);
  const [hoveredCell, setHoveredCell] = useState<Phase2AGridCell | null>(null);
  const [hoveredInstance, setHoveredInstance] = useState<any | null>(null);

  if (!fullData) {
    return <div className="state-box">Loading Phase 2A baseline dataset...</div>;
  }

  const leakedBits = fullData.parameters.leaked_bits;
  const signatureCounts = fullData.parameters.signature_counts;

  // Find cell in fullData
  const getCell = (l: number, m: number): Phase2AGridCell | undefined => {
    return fullData.grid.find(c => c.leaked_bits === l && c.signature_count === m);
  };

  // Color generator for heatmap cells
  const getCellBgColor = (rate: number, trials: number) => {
    if (trials === 0) return '#10151d';
    if (rate === 0) return '#151c27'; // 0% recovery
    if (rate < 0.25) return '#064e3b'; // low
    if (rate < 0.75) return '#047857'; // intermediate
    if (rate < 1.0) return '#059669'; // high
    return '#10b981'; // 100% saturation
  };

  const getCellTextColor = (rate: number) => {
    return rate >= 0.5 ? '#022c22' : '#f1f5f9';
  };

  // Filter instances for predictor view
  const instances = overlayData ? overlayData.instances : [];

  return (
    <div className="section-phase2a">
      <div className="card">
        <div className="card-title">
          <span>Phase 2A Experimental Exploration</span>
          <span className="card-subtitle">Source: {fullData.metadata.source_path}</span>
        </div>

        {/* Subnav Tabs */}
        <div className="subnav-tabs">
          <button
            className={`subnav-btn ${activeTab === 'grid5x5' ? 'active' : ''}`}
            onClick={() => setActiveTab('grid5x5')}
          >
            Original 5×5 Benchmark Grid (N=250)
          </button>
          <button
            className={`subnav-btn ${activeTab === 'd5grid' ? 'active' : ''}`}
            onClick={() => setActiveTab('d5grid')}
          >
            D5 Informative Grid (rho-scaled, N=180)
          </button>
          <button
            className={`subnav-btn ${activeTab === 'predictors' ? 'active' : ''}`}
            onClick={() => setActiveTab('predictors')}
          >
            Per-Instance Predictor Analysis (N=250)
          </button>
        </div>

        {/* TAB 1: 5x5 Benchmark Grid */}
        {activeTab === 'grid5x5' && (
          <div className="heatmap-container">
            <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '8px' }}>
              Empirical recovery rate heatmap across 25 parameter configurations. Each cell evaluated exactly 10 independent trials with synthetic <code>secp256k1</code> keypairs and MSB leakage under polynomial-time LLL reduction. Hover to inspect parameters; click to pin detailed metrics.
            </p>

            <table className="grid-table">
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', width: '130px' }}>Leaked Bits (l) \ Signatures (m)</th>
                  {signatureCounts.map(m => (
                    <th key={m} style={{ minWidth: '90px' }}>m = {m} (dim {m + 2})</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leakedBits.slice().reverse().map(l => (
                  <tr key={l}>
                    <th style={{ textAlign: 'left', background: 'var(--bg-card)' }}>
                      <strong>l = {l} bits</strong> <span style={{ color: 'var(--text-dim)', fontSize: '10px' }}>({(l/256*100).toFixed(1)}% leak)</span>
                    </th>
                    {signatureCounts.map(m => {
                      const cell = getCell(l, m);
                      if (!cell) return <td key={m}>—</td>;
                      const isSelected = selectedCell && selectedCell.leaked_bits === l && selectedCell.signature_count === m;
                      const isHovered = hoveredCell && hoveredCell.leaked_bits === l && hoveredCell.signature_count === m;
                      const bg = getCellBgColor(cell.success_rate, cell.trials);
                      const fg = getCellTextColor(cell.success_rate);
                      return (
                        <td
                          key={m}
                          className={`grid-cell-interactive ${isSelected ? 'selected' : ''}`}
                          style={{
                            backgroundColor: bg,
                            color: fg,
                            fontWeight: 700
                          }}
                          onClick={() => setSelectedCell(cell)}
                          onMouseEnter={() => setHoveredCell(cell)}
                          onMouseLeave={() => setHoveredCell(null)}
                        >
                          <div>{(cell.success_rate * 100).toFixed(0)}%</div>
                          <div style={{ fontSize: '10px', opacity: 0.85, fontWeight: 'normal' }}>
                            {cell.successes}/{cell.trials}
                          </div>

                          {/* Floating Micro-Tooltip */}
                          {isHovered && (
                            <div className="cell-tooltip animate-fade-in">
                              <div style={{ fontWeight: 700, color: '#38bdf8', marginBottom: '2px' }}>
                                l = {cell.leaked_bits} bits · m = {cell.signature_count} signatures
                              </div>
                              <div>Lattice Dimension: <strong>{cell.dimension}</strong></div>
                              <div>Recoveries: <strong>{cell.successes} / {cell.trials} ({(cell.success_rate * 100).toFixed(0)}%)</strong></div>
                              <div>Wilson 95% CI: <strong>[{(cell.wilson_ci_lower * 100).toFixed(1)}%, {(cell.wilson_ci_upper * 100).toFixed(1)}%]</strong></div>
                              <div>Mean Runtime: <strong>{cell.mean_runtime_s.toFixed(4)}s</strong></div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>


            {/* Legend */}
            <div className="legend-row">
              <span style={{ color: 'var(--text-dim)' }}>Recovery Rate Scale:</span>
              <div className="legend-item"><div className="legend-color" style={{ background: '#151c27', border: '1px solid #212c3d' }}></div> 0% (0/10)</div>
              <div className="legend-item"><div className="legend-color" style={{ background: '#064e3b' }}></div> 10%–20% (Sub-threshold)</div>
              <div className="legend-item"><div className="legend-color" style={{ background: '#047857' }}></div> 50%–80% (Transition)</div>
              <div className="legend-item"><div className="legend-color" style={{ background: '#10b981' }}></div> 100% (Saturated)</div>
            </div>

            {/* Cell Inspector */}
            <div className="inspector-panel">
              <div className="inspector-header">
                <div>
                  <strong>Cell Parameter Inspector:</strong>{' '}
                  {selectedCell ? (
                    <span style={{ color: 'var(--accent-cyan)' }}>
                      l = {selectedCell.leaked_bits} bits, m = {selectedCell.signature_count} signatures (Lattice Dimension {selectedCell.dimension})
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-dim)' }}>Click any heatmap cell above to view detailed metrics</span>
                  )}
                </div>
                {selectedCell && (
                  <span className={`badge-pill ${selectedCell.success_rate > 0 ? 'badge-success' : 'badge-failure'}`}>
                    {selectedCell.successes} / {selectedCell.trials} Recoveries ({(selectedCell.success_rate * 100).toFixed(0)}%)
                  </span>
                )}
              </div>

              {selectedCell ? (
                <div className="inspector-grid">
                  <div className="inspector-item">
                    <div className="label">Observed Success Rate</div>
                    <div className="val">{(selectedCell.success_rate * 100).toFixed(1)}% ({selectedCell.successes}/{selectedCell.trials})</div>
                  </div>
                  <div className="inspector-item">
                    <div className="label">Wilson 95% Confidence Interval</div>
                    <div className="val">[{(selectedCell.wilson_ci_lower * 100).toFixed(1)}%, {(selectedCell.wilson_ci_upper * 100).toFixed(1)}%]</div>
                  </div>
                  <div className="inspector-item">
                    <div className="label">Mean LLL Runtime</div>
                    <div className="val">{selectedCell.mean_runtime_s.toFixed(4)} s</div>
                  </div>
                  <div className="inspector-item">
                    <div className="label">Information Load (ρ = m · l / 256)</div>
                    <div className="val">{(selectedCell.signature_count * selectedCell.leaked_bits / 256).toFixed(3)}</div>
                  </div>
                </div>
              ) : (
                <div style={{ color: 'var(--text-dim)', fontSize: '12px' }}>
                  No cell selected. The original Phase 2A grid displays uniform <span className="math-var">n</span> = 10 trials across all 25 parameter configurations. Notice the sharp transition: zero recoveries occur below <span className="math-var">l</span> = 6, while <span className="math-var">l</span> = 8 reaches complete saturation (10/10) for <span className="math-var">m</span> ≥ 40.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: D5 Informative Grid */}
        {activeTab === 'd5grid' && (
          <div className="d5-container">
            <div className="alert-box alert-warning">
              <strong>Methodological Separation Requirement:</strong> The D5 Informative Grid (<span className="math-var">N</span> = 180) was non-uniformly sampled across <span className="math-var">ρ = m · l / 256</span> ∈ [0.7, 1.4] to probe the transition boundary. It features varying signature counts (<span className="math-var">m</span>) per cell and MUST NOT be merged with the uniform 250-run Phase 2A baseline grid.
            </div>

            {d5Data ? (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Leaked Bits (<span className="math-var">l</span>)</th>
                    <th>Target Load (<span className="math-var">ρ</span>)</th>
                    <th>Signatures (<span className="math-var">m</span>)</th>
                    <th>Lattice Dim</th>
                    <th>Trials</th>
                    <th>Successes</th>
                    <th>Success Rate</th>
                    <th>Wilson 95% CI</th>
                  </tr>
                </thead>
                <tbody>
                  {d5Data.cells.map((c, idx) => (
                    <tr key={idx}>
                      <td><strong>l = {c.leaked_bits}</strong></td>
                      <td><code>{c.rho.toFixed(2)}</code></td>
                      <td>{c.signature_count}</td>
                      <td>{c.dimension}</td>
                      <td>{c.trials}</td>
                      <td>{c.successes}</td>
                      <td>
                        <span className={`badge-pill ${c.success_rate > 0 ? 'badge-success' : 'badge-failure'}`}>
                          {(c.success_rate * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td>[{(c.wilson_ci_lower * 100).toFixed(1)}%, {(c.wilson_ci_upper * 100).toFixed(1)}%]</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="state-box">Loading D5 informative grid data...</div>
            )}
          </div>
        )}

        {/* TAB 3: Per-Instance Predictor Analysis */}
        {activeTab === 'predictors' && (
          <div className="predictors-container">
            <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '10px' }}>
              Comparison of empirical attack success against geometric and information predictors across all 250 Phase 2A instances.
            </p>

            {/* Hovered instance banner */}
            {hoveredInstance ? (
              <div style={{ background: '#090f19', border: '1px solid var(--accent-cyan)', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '12px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }} className="animate-fade-in">
                <span className="badge-pill badge-success">INSTANCE INSPECTION</span>
                <span><strong>Seed:</strong> <code>{hoveredInstance.seed}</code></span>
                <span><strong>Config:</strong> <span className="math-var">l</span> = {hoveredInstance.leaked_bits} bits, <span className="math-var">m</span> = {hoveredInstance.signature_count}</span>
                <span><strong>Lattice Dim:</strong> {hoveredInstance.dimension}</span>
                <span><strong>Gap Δ:</strong> <code style={{ color: hoveredInstance.gap > 0 ? '#34d399' : '#f87171' }}>{hoveredInstance.gap > 0 ? '+' : ''}{hoveredInstance.gap.toFixed(3)} bits</code></span>
                <span><strong>LLL Margin:</strong> <code>{hoveredInstance.margin > 0 ? '+' : ''}{hoveredInstance.margin.toFixed(3)} bits</code></span>
                <span><strong>Outcome:</strong> <strong style={{ color: hoveredInstance.success ? '#34d399' : '#f87171' }}>{hoveredInstance.success ? 'RECOVERED ([d]G==Q)' : 'FAILED'}</strong></span>
              </div>
            ) : (
              <div style={{ background: '#090f19', border: '1px solid var(--border-dim)', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '12px', color: 'var(--text-dim)' }}>
                Hover over any data point in either plot below to inspect individual run parameters, gap metrics, and cryptographic recovery outcomes.
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              {/* Gap vs Success Box */}
              <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '5px', border: '1px solid var(--border-dim)' }}>
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: '8px', fontSize: '14px' }}>
                  Gaussian Heuristic Gap: Δ = log₂(GH) − log₂(‖v‖₂)
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  Theoretical expectation: Δ &gt; 0 means the target vector norm is below the Gaussian Heuristic expectation of the shortest vector.
                </div>
                {renderScatterSVG(instances, 'gap', 'Gaussian Heuristic Gap (bits)', [-22, 5], hoveredInstance, setHoveredInstance)}
                <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--text-dim)', lineHeight: '1.4' }}>
                  <strong>Empirical Observation:</strong> While Δ &gt; 0 is geometrically favorable, LLL achieves zero recoveries at <span className="math-var">l</span> = 6, <span className="math-var">m</span> = 40 despite Δ ≈ +0.13 bits due to the LLL approximation penalty.
                </div>
              </div>

              {/* Margin vs Success Box */}
              <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '5px', border: '1px solid var(--border-dim)' }}>
                <div style={{ fontWeight: 600, color: '#fff', marginBottom: '8px', fontSize: '14px' }}>
                  LLL Margin: Margin = Δ − log₂(1.02) · <span className="math-var">D</span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  Penalizes the gap by the empirical LLL reduction approximation factor (≈ 0.0272 bits/dim vs theoretical 0.0286).
                </div>
                {renderScatterSVG(instances, 'margin', 'LLL Margin (bits)', [-25, 4], hoveredInstance, setHoveredInstance)}
                <div style={{ marginTop: '10px', fontSize: '11px', color: 'var(--accent-cyan)', lineHeight: '1.4' }}>
                  <strong>Sample-Fitted Boundary:</strong> Empirical 50% recovery occurs at Margin = −0.6462 bits. <em>(Label: fitted to this sample; uncertainty ±0.18 bits).</em>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Provenance footer */}
        <div className="provenance-bar">
          <span>Source: <code>{fullData.metadata.source_path}</code></span>
          <span>SHA-256: <code>{fullData.metadata.source_sha256.substring(0, 16)}...</code></span>
          <span>Sample Size: <strong>{fullData.metadata.total_runs} instances</strong></span>
        </div>
      </div>
    </div>
  );
};

// SVG Scatter Plot Renderer
function renderScatterSVG(
  instances: any[],
  field: 'gap' | 'margin',
  xLabel: string,
  xDomain: [number, number],
  hoveredInstance: any,
  setHoveredInstance: (inst: any) => void
) {
  const width = 380;
  const height = 180;
  const padLeft = 45;
  const padRight = 20;
  const padTop = 15;
  const padBottom = 35;

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const [minX, maxX] = xDomain;

  const scaleX = (val: number) => {
    const clamped = Math.max(minX, Math.min(maxX, val));
    return padLeft + ((clamped - minX) / (maxX - minX)) * innerW;
  };

  const scaleY = (success: boolean) => {
    const base = success ? padTop + innerH * 0.2 : padTop + innerH * 0.8;
    return base;
  };

  return (
    <div className="chart-container">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        {/* Axes */}
        <line x1={padLeft} y1={padTop + innerH} x2={padLeft + innerW} y2={padTop + innerH} className="axis-line" />
        <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + innerH} className="axis-line" />

        {/* Zero reference vertical line */}
        {minX <= 0 && maxX >= 0 && (
          <line
            x1={scaleX(0)}
            y1={padTop}
            x2={scaleX(0)}
            y2={padTop + innerH}
            stroke="#ef4444"
            strokeDasharray="4, 4"
            strokeWidth="1.5"
          />
        )}

        {/* Ticks and labels on X */}
        {[minX, (minX + maxX) / 2, 0, maxX].map((tick, i) => (
          <g key={i}>
            <line x1={scaleX(tick)} y1={padTop + innerH} x2={scaleX(tick)} y2={padTop + innerH + 4} stroke="var(--border-dim)" />
            <text x={scaleX(tick)} y={padTop + innerH + 16} className="tick-label" textAnchor="middle">{tick.toFixed(0)}</text>
          </g>
        ))}

        {/* Y Axis labels */}
        <text x={padLeft - 8} y={padTop + innerH * 0.2 + 4} className="tick-label" textAnchor="end" fill="#34d399">Success</text>
        <text x={padLeft - 8} y={padTop + innerH * 0.8 + 4} className="tick-label" textAnchor="end" fill="#f87171">Failure</text>

        {/* Scatter Points (sorted so successes render on top of failures) */}
        {[...instances].sort((a, b) => (a.success === b.success ? 0 : a.success ? 1 : -1)).map((inst, i) => {
          const cx = scaleX(inst[field]);
          const jitter = ((inst.seed % 17) - 8) * 1.5;
          const cy = scaleY(inst.success) + jitter;
          const isPointHovered = hoveredInstance && hoveredInstance.seed === inst.seed && hoveredInstance.signature_count === inst.signature_count && hoveredInstance.leaked_bits === inst.leaked_bits;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={isPointHovered ? 6.5 : (inst.success ? 4 : 3)}
              fill={inst.success ? '#10b981' : '#475569'}
              opacity={isPointHovered ? 1.0 : (inst.success ? 0.9 : 0.4)}
              stroke={isPointHovered ? '#fff' : (inst.success ? '#047857' : 'none')}
              strokeWidth={isPointHovered ? 2 : (inst.success ? 0.75 : 0)}
              className="scatter-point"
              onMouseEnter={() => setHoveredInstance(inst)}
              onClick={() => setHoveredInstance(inst)}
            >
              <title>{`Seed: ${inst.seed} | l=${inst.leaked_bits}b, m=${inst.signature_count} (dim ${inst.dimension}) | Gap: ${inst.gap > 0 ? '+' : ''}${inst.gap.toFixed(2)}b | Margin: ${inst.margin > 0 ? '+' : ''}${inst.margin.toFixed(2)}b | ${inst.success ? 'RECOVERED' : 'FAILED'}`}</title>
            </circle>
          );
        })}

        {/* X Axis title */}
        <text x={padLeft + innerW / 2} y={height - 5} className="axis-label" textAnchor="middle">{xLabel}</text>
      </svg>
    </div>
  );
}


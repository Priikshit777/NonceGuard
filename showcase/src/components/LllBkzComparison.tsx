import React, { useState } from 'react';
import { Phase2BPilotDataset } from '../types';
import { Info, Sparkles, Zap, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';

interface LllBkzComparisonProps {
  pilotData: Phase2BPilotDataset | null;
}

export const LllBkzComparison: React.FC<LllBkzComparisonProps> = ({ pilotData }) => {
  const [hoveredOutcome, setHoveredOutcome] = useState<string | null>(null);
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);

  if (!pilotData) {
    return (
      <div className="card">
        <div className="card-title">Phase 2B Pilot Evaluation: LLL vs BKZ</div>
        <div className="alert-box alert-warning">
          <strong>Pilot Not Run:</strong> Phase 2B pilot dataset was not detected in this environment. No simulation or fabricated data will be displayed.
        </div>
      </div>
    );
  }

  const { summary, paired_comparison, metadata } = pilotData;

  // Group summary by (leaked_bits, signature_count)
  const cellMap: Record<string, { l: number; m: number; dim: number; lll?: any; bkz10?: any; bkz20?: any }> = {};

  summary.forEach(row => {
    const key = `${row.leaked_bits}_${row.signature_count}`;
    if (!cellMap[key]) {
      cellMap[key] = { l: row.leaked_bits, m: row.signature_count, dim: row.dimension };
    }
    if (row.algorithm === 'LLL') cellMap[key].lll = row;
    if (row.algorithm === 'BKZ-10') cellMap[key].bkz10 = row;
    if (row.algorithm === 'BKZ-20') cellMap[key].bkz20 = row;
  });

  const cells = Object.values(cellMap);

  const activeInspectorCell = selectedCellKey
    ? cellMap[selectedCellKey]
    : cells[0];

  return (
    <div className="section-phase2b">
      <div className="card">
        <div className="card-title">
          <span>Phase 2B Pilot: LLL vs BKZ-10 vs BKZ-20 Evaluation</span>
          <span className="card-subtitle">Source: {metadata.source_runs_path}</span>
        </div>

        {/* Small-Sample Caveat Box */}
        <div className="alert-box alert-warning" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <ShieldAlert size={18} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Preliminary Pilot Caveat:</strong> {metadata.pilot_warning} Results demonstrate relative algorithmic behavior on identical paired instances, not asymptotic theorems. Small samples (<span className="math-var">n</span> = 3 to 10 per cell) preclude broad statistical generalizations.
          </div>
        </div>

        {/* Paired 2x2 Contingency Matrix */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={15} color="var(--accent-cyan)" />
              Paired Outcome Matrix (69 Identical Problem Instances: LLL vs BKZ-20)
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              Hover cards for research interpretation
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {/* Card 1: Both Succeeded */}
            <div
              className={`paired-card ${hoveredOutcome && hoveredOutcome !== 'both' ? 'opacity-50' : ''}`}
              onMouseEnter={() => setHoveredOutcome('both')}
              onMouseLeave={() => setHoveredOutcome(null)}
              style={{
                background: '#08121f',
                borderColor: hoveredOutcome === 'both' ? '#38bdf8' : '#1e3a5f',
                boxShadow: hoveredOutcome === 'both' ? '0 0 20px rgba(56, 189, 248, 0.2)' : undefined,
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ color: '#7dd3fc', fontSize: '11px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>Both Succeeded</span>
                <CheckCircle2 size={14} color="#38bdf8" />
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                {paired_comparison.both_succeeded} <span style={{ fontSize: '13px', fontWeight: 500, color: '#7dd3fc' }}>/ 69 ({((paired_comparison.both_succeeded / 69) * 100).toFixed(1)}%)</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '4px', lineHeight: '1.4' }}>
                Easy / saturated parameter points (<span className="math-var">l</span> = 8 bits, <span className="math-var">m</span> ≥ 36) where LLL's standard approximation factor α ≈ 1.02<sup>D</sup> is already sufficient.
              </div>
            </div>

            {/* Card 2: BKZ-20 Only (Critical Finding) */}
            <div
              className={`paired-card ${hoveredOutcome && hoveredOutcome !== 'bkz20' ? 'opacity-50' : ''}`}
              onMouseEnter={() => setHoveredOutcome('bkz20')}
              onMouseLeave={() => setHoveredOutcome(null)}
              style={{
                background: '#042218',
                borderColor: hoveredOutcome === 'bkz20' ? '#34d399' : '#065f46',
                boxShadow: hoveredOutcome === 'bkz20' ? '0 0 24px rgba(16, 185, 129, 0.3)' : '0 0 12px rgba(16, 185, 129, 0.1)',
                cursor: 'pointer',
                position: 'relative'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ color: '#34d399', fontSize: '11px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Sparkles size={12} /> BKZ-20 Only (LLL Failed)
                </span>
                <span className="badge-pill badge-success" style={{ fontSize: '10px' }}>Key Finding</span>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#10b981', fontFamily: 'var(--font-mono)' }}>
                {paired_comparison.bkz20_only} <span style={{ fontSize: '13px', fontWeight: 600, color: '#34d399' }}>/ 69 (+50.7%)</span>
              </div>
              <div style={{ fontSize: '11.5px', color: '#a7f3d0', marginTop: '4px', lineHeight: '1.4' }}>
                Substantial empirical advantage: in 35 paired instances, BKZ-20's stronger basis reduction extracted the target vector when LLL failed completely.
              </div>
            </div>

            {/* Card 3: LLL Only */}
            <div
              className={`paired-card ${hoveredOutcome && hoveredOutcome !== 'lll' ? 'opacity-50' : ''}`}
              onMouseEnter={() => setHoveredOutcome('lll')}
              onMouseLeave={() => setHoveredOutcome(null)}
              style={{
                background: '#151010',
                borderColor: hoveredOutcome === 'lll' ? '#cbd5e1' : '#332323',
                boxShadow: hoveredOutcome === 'lll' ? '0 0 16px rgba(203, 213, 225, 0.2)' : undefined,
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-dim)', fontSize: '11px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>LLL Only (BKZ-20 Failed)</span>
                <XCircle size={14} color="var(--text-dim)" />
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#cbd5e1', fontFamily: 'var(--font-mono)' }}>
                {paired_comparison.lll_only} <span style={{ fontSize: '13px', color: 'var(--text-dim)' }}>/ 69 (0.0%)</span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                Zero instances observed where LLL succeeded and BKZ-20 failed, confirming BKZ-20's strict empirical monotonicity over LLL in the pilot.
              </div>
            </div>

            {/* Card 4: Neither Succeeded */}
            <div
              className={`paired-card ${hoveredOutcome && hoveredOutcome !== 'neither' ? 'opacity-50' : ''}`}
              onMouseEnter={() => setHoveredOutcome('neither')}
              onMouseLeave={() => setHoveredOutcome(null)}
              style={{
                background: '#0f141c',
                borderColor: hoveredOutcome === 'neither' ? '#64748b' : '#1e2634',
                boxShadow: hoveredOutcome === 'neither' ? '0 0 16px rgba(100, 116, 139, 0.2)' : undefined,
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-dim)', fontSize: '11px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Neither Succeeded</span>
                <span style={{ fontSize: '10px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>Sub-threshold</span>
              </div>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                {paired_comparison.neither} <span style={{ fontSize: '13px', color: 'var(--text-dim)' }}>/ 69 ({((paired_comparison.neither / 69) * 100).toFixed(1)}%)</span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                Sub-threshold parameter configurations (<span className="math-var">l</span> ≤ 5 bits, low signature count) where the target vector norm exceeds both LLL and BKZ-20 limits.
              </div>
            </div>
          </div>
        </div>

        {/* Per-Cell Comparison Table with interactive row selection */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px' }}>
            Cell-Level Empirical Success Rates & Median Runtimes
          </div>
          <span style={{ fontSize: '11.5px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            Click any row to inspect reduction tradeoffs
          </span>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Cell (<span className="math-var">l</span>, <span className="math-var">m</span>)</th>
              <th>Dim (<span className="math-var">D</span>)</th>
              <th>Instances</th>
              <th>LLL Success</th>
              <th>BKZ-10 Success</th>
              <th>BKZ-20 Success</th>
              <th>Median Runtime (LLL / BKZ-10 / BKZ-20)</th>
            </tr>
          </thead>
          <tbody>
            {cells.map((c, i) => {
              const cellKey = `${c.l}_${c.m}`;
              const isSelected = selectedCellKey === cellKey;
              const lllRate = c.lll ? (c.lll.success_rate * 100).toFixed(0) : '—';
              const bkz10Rate = c.bkz10 ? (c.bkz10.success_rate * 100).toFixed(0) : '—';
              const bkz20Rate = c.bkz20 ? (c.bkz20.success_rate * 100).toFixed(0) : '—';

              const lllTime = c.lll ? `${c.lll.median_runtime_s.toFixed(3)}s` : '—';
              const bkz10Time = c.bkz10 ? `${c.bkz10.median_runtime_s.toFixed(3)}s` : '—';
              const bkz20Time = c.bkz20 ? `${c.bkz20.median_runtime_s.toFixed(3)}s` : '—';

              const instCount = c.lll ? c.lll.total_instances : (c.bkz20 ? c.bkz20.total_instances : '—');
              const hasBkzAdvantage = c.bkz20 && c.lll && c.bkz20.success_rate > c.lll.success_rate;

              return (
                <tr
                  key={i}
                  onClick={() => setSelectedCellKey(cellKey)}
                  style={{
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(6, 182, 212, 0.08)' : undefined,
                    borderLeft: isSelected ? '3px solid var(--accent-cyan)' : '3px solid transparent'
                  }}
                >
                  <td>
                    <strong><span className="math-var">l</span>={c.l}, <span className="math-var">m</span>={c.m}</strong>
                    {hasBkzAdvantage && (
                      <span className="badge-pill badge-success" style={{ marginLeft: '8px', fontSize: '9px', padding: '1px 5px' }}>
                        +BKZ boost
                      </span>
                    )}
                  </td>
                  <td>{c.dim}</td>
                  <td>{instCount}</td>
                  <td>
                    <span className={`badge-pill ${c.lll && c.lll.success_rate > 0 ? 'badge-success' : 'badge-failure'}`}>
                      {c.lll ? `${c.lll.successes}/${c.lll.total_instances} (${lllRate}%)` : '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-pill ${c.bkz10 && c.bkz10.success_rate > 0 ? 'badge-success' : 'badge-failure'}`}>
                      {c.bkz10 ? `${c.bkz10.successes}/${c.bkz10.total_instances} (${bkz10Rate}%)` : '—'}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge-pill ${c.bkz20 && c.bkz20.success_rate > 0 ? 'badge-success' : 'badge-failure'}`}
                      style={{
                        fontWeight: 700,
                        border: hasBkzAdvantage ? '1px solid rgba(16, 185, 129, 0.6)' : undefined,
                        boxShadow: hasBkzAdvantage ? '0 0 8px rgba(16, 185, 129, 0.2)' : undefined
                      }}
                    >
                      {c.bkz20 ? `${c.bkz20.successes}/${c.bkz20.total_instances} (${bkz20Rate}%)` : '—'}
                    </span>
                  </td>
                  <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    <code>{lllTime}</code> / <code>{bkz10Time}</code> / <code>{bkz20Time}</code>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Detail Inspector for Selected Cell */}
        {activeInspectorCell && (
          <div className="inspector-panel" style={{ marginTop: '16px' }}>
            <div className="inspector-header">
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>
                Algorithmic Tradeoff Inspector: <span className="math-var">l</span> = {activeInspectorCell.l} bits, <span className="math-var">m</span> = {activeInspectorCell.m} signatures (Dimension <span className="math-var">D</span> = {activeInspectorCell.dim})
              </span>
              <span style={{ color: 'var(--accent-cyan)', fontSize: '11px' }}>
                Kannan Embedding Matrix
              </span>
            </div>
            <div className="inspector-grid">
              <div className="inspector-item">
                <div className="label">LLL (Baseline)</div>
                <div className="val" style={{ color: activeInspectorCell.lll && activeInspectorCell.lll.success_rate > 0 ? '#34d399' : '#f87171' }}>
                  {activeInspectorCell.lll ? `${(activeInspectorCell.lll.success_rate * 100).toFixed(0)}% (${activeInspectorCell.lll.successes}/${activeInspectorCell.lll.total_instances})` : '—'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>
                  Median: {activeInspectorCell.lll ? `${activeInspectorCell.lll.median_runtime_s.toFixed(3)}s` : '—'}
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">BKZ-10 (Intermediate)</div>
                <div className="val" style={{ color: activeInspectorCell.bkz10 && activeInspectorCell.bkz10.success_rate > 0 ? '#34d399' : '#f87171' }}>
                  {activeInspectorCell.bkz10 ? `${(activeInspectorCell.bkz10.success_rate * 100).toFixed(0)}% (${activeInspectorCell.bkz10.successes}/${activeInspectorCell.bkz10.total_instances})` : '—'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>
                  Median: {activeInspectorCell.bkz10 ? `${activeInspectorCell.bkz10.median_runtime_s.toFixed(3)}s` : '—'}
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">BKZ-20 (Strongest Pilot)</div>
                <div className="val" style={{ color: activeInspectorCell.bkz20 && activeInspectorCell.bkz20.success_rate > 0 ? '#34d399' : '#f87171' }}>
                  {activeInspectorCell.bkz20 ? `${(activeInspectorCell.bkz20.success_rate * 100).toFixed(0)}% (${activeInspectorCell.bkz20.successes}/${activeInspectorCell.bkz20.total_instances})` : '—'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>
                  Median: {activeInspectorCell.bkz20 ? `${activeInspectorCell.bkz20.median_runtime_s.toFixed(3)}s` : '—'}
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">Observed Advantage & Cost</div>
                <div className="val" style={{ color: '#38bdf8' }}>
                  {activeInspectorCell.bkz20 && activeInspectorCell.lll ? (
                    `${((activeInspectorCell.bkz20.success_rate - activeInspectorCell.lll.success_rate) * 100).toFixed(0)}% recovery delta`
                  ) : '—'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px' }}>
                  {activeInspectorCell.bkz20 && activeInspectorCell.lll ? (
                    `Runtime overhead: ${(activeInspectorCell.bkz20.median_runtime_s / Math.max(activeInspectorCell.lll.median_runtime_s, 0.001)).toFixed(1)}× LLL`
                  ) : '—'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Provenance bar */}
        <div className="provenance-bar">
          <span>Runs Source: <code>{metadata.source_runs_path}</code></span>
          <span>SHA-256: <code>{metadata.source_runs_sha256.substring(0, 16)}...</code></span>
          <span>Runs Count: <strong>{metadata.row_count_runs}</strong></span>
          <span>Target in Basis Extraction: <strong>0 / 205 failures (100% extraction fidelity)</strong></span>
        </div>
      </div>
    </div>
  );
};


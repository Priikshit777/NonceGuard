import React, { useState } from 'react';
import { ReplicationDataset } from '../types';
import { BookOpen, HelpCircle, Layers, CheckCircle2, TrendingUp } from 'lucide-react';

interface ReplicationViewProps {
  replicationData: ReplicationDataset | null;
}

export const ReplicationView: React.FC<ReplicationViewProps> = ({ replicationData }) => {
  const [selectedRowIndex, setSelectedRowIndex] = useState<number | null>(0);

  if (!replicationData) {
    return <div className="state-box">Loading external replication data...</div>;
  }

  const { cells, metadata } = replicationData;
  const activeCell = selectedRowIndex !== null ? cells[selectedRowIndex] : cells[0];

  return (
    <div className="section-replication">
      <div className="card">
        <div className="card-title">
          <span>External Benchmark Replication: Breitner & Heninger §4.5</span>
          <span className="card-subtitle">Source: {metadata.source_path}</span>
        </div>

        {/* Citation and Formulation Callout */}
        <div className="alert-box alert-info">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <BookOpen size={16} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>Published Reference:</strong> {metadata.published_citation}
            </div>
          </div>
          <div style={{ marginTop: '8px', paddingLeft: '24px' }}>
            <strong>Mathematical Formulation Difference:</strong> {metadata.formulation_difference}
          </div>
          <div style={{ marginTop: '8px', paddingLeft: '24px' }}>
            <strong>Verification Distinction:</strong> NonceGuard observed values represent <em>independently verified</em> executions on synthetic data ([<span className="math-var">d</span>]<span className="math-var">G</span> == <span className="math-var">Q</span>). The published numbers represent <em>reported comparisons</em> cited directly from Breitner & Heninger Table 1 / Section 4.5.
          </div>
        </div>

        {/* Comparison Table with row hover & selection */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px' }}>
            Published vs Independently Observed Recovery Rates
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            Click row to inspect formulation & confidence interval
          </span>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Signatures (<span className="math-var">m</span>)</th>
              <th>Nonce Leakage (<span className="math-var">l</span>)</th>
              <th>Published Dim</th>
              <th>NonceGuard Dim</th>
              <th>Published Rate</th>
              <th>NonceGuard Observed Rate</th>
              <th>Wilson 95% Confidence Interval</th>
              <th>Mean Runtime</th>
            </tr>
          </thead>
          <tbody>
            {cells.map((c, i) => {
              const isSelected = selectedRowIndex === i;
              const obsPercent = (c.observed_rate * 100).toFixed(0);
              const pubPercent = (c.bh_published_rate * 100).toFixed(0);

              return (
                <tr
                  key={i}
                  onClick={() => setSelectedRowIndex(i)}
                  style={{
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(6, 182, 212, 0.08)' : undefined,
                    borderLeft: isSelected ? '3px solid var(--accent-cyan)' : '3px solid transparent'
                  }}
                >
                  <td>
                    <strong><span className="math-var">m</span> = {c.signature_count}</strong>
                  </td>
                  <td>
                    <span className="math-var">l</span> = {c.leaked_bits} MSB
                  </td>
                  <td>
                    <span className="tooltip-trigger">
                      dim {c.lattice_dim_bh} (CVP)
                      <span className="tooltip-box">
                        Breitner & Heninger formulate the attack as Closest Vector Problem (CVP) via Babai nearest-plane algorithm on lattice dimension m+1 = {c.lattice_dim_bh}.
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className="tooltip-trigger">
                      dim {c.lattice_dim_nonceguard} (Kannan)
                      <span className="tooltip-box">
                        NonceGuard embeds HNP into a Kannan-style Shortest Vector Problem (SVP) lattice of dimension D = m+2 = {c.lattice_dim_nonceguard}.
                      </span>
                    </span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>
                      ~{pubPercent}%
                    </span>
                  </td>
                  <td>
                    <span className={`badge-pill ${c.observed_rate >= 0.8 ? 'badge-success' : 'badge-failure'}`} style={{ fontWeight: 700 }}>
                      {c.successes} / {c.trials} ({obsPercent}%)
                    </span>
                  </td>
                  <td style={{ fontSize: '11px', color: '#cbd5e1' }}>
                    [{(c.wilson_ci_lower * 100).toFixed(1)}%, {(c.wilson_ci_upper * 100).toFixed(1)}%]
                  </td>
                  <td>
                    <code>{c.mean_runtime_s.toFixed(3)}s</code>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Detailed Comparison Inspector */}
        {activeCell && (
          <div className="inspector-panel" style={{ marginTop: '16px' }}>
            <div className="inspector-header">
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={15} color="var(--accent-cyan)" />
                Formulation & Confidence Inspector: <span className="math-var">m</span> = {activeCell.signature_count} signatures, <span className="math-var">l</span> = {activeCell.leaked_bits} bits
              </span>
              <span style={{ color: 'var(--accent-emerald)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                Reduction: BKZ-20
              </span>
            </div>

            <div className="inspector-grid">
              <div className="inspector-item">
                <div className="label">Published (Breitner & Heninger §4.5)</div>
                <div className="val" style={{ color: 'var(--accent-cyan)' }}>
                  ~{(activeCell.bh_published_rate * 100).toFixed(0)}% recovery
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>
                  Babai CVP Formulation (dim {activeCell.lattice_dim_bh})
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">NonceGuard Observed Benchmark</div>
                <div className="val" style={{ color: activeCell.observed_rate >= 0.8 ? '#34d399' : '#f87171' }}>
                  {(activeCell.observed_rate * 100).toFixed(0)}% ({activeCell.successes}/{activeCell.trials} trials)
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>
                  Kannan SVP Embedding (dim {activeCell.lattice_dim_nonceguard})
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">Wilson 95% Confidence Interval</div>
                <div className="val" style={{ color: '#f8fafc' }}>
                  [{(activeCell.wilson_ci_lower * 100).toFixed(1)}%, {(activeCell.wilson_ci_upper * 100).toFixed(1)}%]
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>
                  Sample size: n = {activeCell.trials} deterministic trials
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">Mean Execution Time</div>
                <div className="val">
                  <code>{activeCell.mean_runtime_s.toFixed(3)} seconds</code>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '4px' }}>
                  BKZ-20 reduction on secp256k1
                </div>
              </div>
            </div>

            {/* Visual Comparison Progress Bar */}
            <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.25)', padding: '12px', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                <span>Recovery Rate Comparison Visualizer</span>
                <span>Published ~{(activeCell.bh_published_rate * 100).toFixed(0)}% vs NonceGuard {(activeCell.observed_rate * 100).toFixed(0)}%</span>
              </div>
              <div style={{ height: '8px', background: 'var(--border-dim)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                {/* Published bar */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: `${activeCell.bh_published_rate * 100}%`,
                    background: 'rgba(6, 182, 212, 0.4)',
                    borderRight: '2px solid var(--accent-cyan)'
                  }}
                  title="Published Rate"
                />
                {/* Observed bar */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 0,
                    width: `${activeCell.observed_rate * 100}%`,
                    background: activeCell.observed_rate >= 0.8 ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                    opacity: 0.85
                  }}
                  title="Observed Rate"
                />
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '10.5px', color: 'var(--text-dim)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', background: 'var(--accent-cyan)', borderRadius: '2px' }} />
                  Published (B&H §4.5)
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '8px', height: '8px', background: 'var(--accent-emerald)', borderRadius: '2px' }} />
                  NonceGuard Observed (Kannan SVP)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Provenance bar */}
        <div className="provenance-bar">
          <span>Source: <code>{metadata.source_path}</code></span>
          <span>SHA-256: <code>{metadata.source_sha256.substring(0, 16)}...</code></span>
          <span>Sample Size: <strong>{metadata.row_count} runs (20 trials per point)</strong></span>
          <span>Reduction: <strong>BKZ-20</strong></span>
        </div>
      </div>
    </div>
  );
};


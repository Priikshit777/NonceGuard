import React from 'react';
import { ReplicationDataset } from '../types';

interface ReplicationViewProps {
  replicationData: ReplicationDataset | null;
}

export const ReplicationView: React.FC<ReplicationViewProps> = ({ replicationData }) => {
  if (!replicationData) {
    return <div className="state-box">Loading external replication data...</div>;
  }

  const { cells, metadata } = replicationData;

  return (
    <div className="section-replication">
      <div className="card">
        <div className="card-title">
          <span>External Benchmark Replication: Breitner & Heninger §4.5</span>
          <span className="card-subtitle">Source: {metadata.source_path}</span>
        </div>

        {/* Citation and Formulation Callout */}
        <div className="alert-box alert-info">
          <div>
            <strong>Published Reference:</strong> {metadata.published_citation}
          </div>
          <div style={{ marginTop: '6px' }}>
            <strong>Mathematical Formulation Difference:</strong> {metadata.formulation_difference}
          </div>
          <div style={{ marginTop: '6px' }}>
            <strong>Verification Distinction:</strong> NonceGuard observed values represent <em>independently verified</em> executions on synthetic data ([<span className="math-var">d</span>]<span className="math-var">G</span> == <span className="math-var">Q</span>). The published numbers represent <em>reported comparisons</em> cited directly from Breitner & Heninger Table 1 / Section 4.5.
          </div>
        </div>

        {/* Comparison Table */}
        <table className="data-table">
          <thead>
            <tr>
              <th>Signatures (<span className="math-var">m</span>)</th>
              <th>Nonce Leakage (<span className="math-var">l</span>)</th>
              <th>Published Lattice Dim</th>
              <th>NonceGuard Lattice Dim</th>
              <th>Published Recovery Rate</th>
              <th>NonceGuard Observed Rate</th>
              <th>Wilson 95% Confidence Interval</th>
              <th>Mean Runtime</th>
            </tr>
          </thead>
          <tbody>
            {cells.map((c, i) => {
              const obsPercent = (c.observed_rate * 100).toFixed(0);
              const pubPercent = (c.bh_published_rate * 100).toFixed(0);
              return (
                <tr key={i}>
                  <td><strong><span className="math-var">m</span> = {c.signature_count}</strong></td>
                  <td><span className="math-var">l</span> = {c.leaked_bits} MSB</td>
                  <td>dim {c.lattice_dim_bh} (CVP)</td>
                  <td>dim {c.lattice_dim_nonceguard} (Kannan)</td>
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
                  <td>[{(c.wilson_ci_lower * 100).toFixed(1)}%, {(c.wilson_ci_upper * 100).toFixed(1)}%]</td>
                  <td><code>{c.mean_runtime_s.toFixed(3)}s</code></td>
                </tr>
              );
            })}
          </tbody>
        </table>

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

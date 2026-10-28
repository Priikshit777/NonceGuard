import React, { useState } from 'react';
import { ReplicationDataset, ReplicationCell } from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { BookOpen, Layers, CheckCircle2, ArrowRight, Info, ExternalLink } from 'lucide-react';

interface ReplicationViewProps {
  replicationData: ReplicationDataset | null;
}

export const ReplicationView: React.FC<ReplicationViewProps> = ({ replicationData }) => {
  const [selectedCellIndex, setSelectedCellIndex] = useState<number>(0);

  if (!replicationData) {
    return <div className="state-box">Loading external replication data...</div>;
  }

  const { cells, metadata } = replicationData;
  const activeCell: ReplicationCell = cells[selectedCellIndex] || cells[0];

  return (
    <div className="section-replication" role="region" aria-label="External Benchmark Comparison — Breitner & Heninger §4.5">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="measured_baseline" size="sm" />
            <h2 className="section-title">External Benchmark Comparison — Breitner & Heninger §4.5</h2>
          </div>
          <span className="section-source-badge">Source: experiments/results/phase2b_external_replication.csv</span>
        </div>
        <p className="section-description">
          Comparative benchmark contrasting NonceGuard's Kannan embedding against published results from Breitner & Heninger (Financial Cryptography 2019, Section 4.5). Note: While evaluating the same leakage regimes, NonceGuard uses a Kannan embedding SVP formulation (dim D = m + 2) whereas Breitner & Heninger employed an (m + 1) CVP formulation with Babai nearest plane; settings are comparative benchmarks rather than identical reproduction settings.
        </p>
      </header>

      {/* Two-Column Formulation Distinction Notice (Adjacent to Numbers) */}
      <div className="formulation-distinction-grid">
        <div className="distinction-card published">
          <div className="card-badge-row">
            <span className="source-tag">Published Reference</span>
            <span className="dim-formula">Dim D = m + 1 (CVP)</span>
          </div>
          <h3 className="card-title">Breitner & Heninger (FC 2019)</h3>
          <p className="card-desc">
            Formulation eliminates one unknown nonce remainder variable across signature pairs, constructing an (<span className="math-var">m + 1</span>) × (<span className="math-var">m + 1</span>) Closest Vector Problem (CVP) lattice reduced with Babai's Nearest Plane.
          </p>
          <div className="citation-line">
            <BookOpen size={13} />
            <span>Financial Cryptography 2019, Section 4.5, Table 1</span>
          </div>
        </div>

        <div className="distinction-card observed">
          <div className="card-badge-row">
            <span className="source-tag our-project">NonceGuard Observed</span>
            <span className="dim-formula">Dim D = m + 2 (SVP)</span>
          </div>
          <h3 className="card-title">Kannan Embedding Formulation</h3>
          <p className="card-desc">
            Constructs an (<span className="math-var">m + 2</span>) × (<span className="math-var">m + 2</span>) Shortest Vector Problem (SVP) lattice where private scalar <span className="math-var">d</span> is embedded directly into coordinate index <span className="math-var">m</span> and verified via [<span className="math-var">d</span>]<span className="math-var">G</span> == <span className="math-var">Q</span>.
          </p>
          <div className="citation-line verified">
            <CheckCircle2 size={13} color="var(--color-verified)" />
            <span>100% Cryptographically Verified on secp256k1</span>
          </div>
        </div>
      </div>

      {/* Configuration Comparison Table with Adjacent Formulation Details */}
      <div className="replication-table-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">Configuration Comparison: Published vs. NonceGuard Observed</h3>
          <span className="subsection-subtitle">Select row to view exact formulation differences</span>
        </div>

        <div className="table-responsive">
          <table className="data-table" aria-label="Replication comparison table">
            <thead>
              <tr>
                <th>Signatures (<span className="math-var">m</span>)</th>
                <th>Leakage (<span className="math-var">l</span>)</th>
                <th>Published Dim</th>
                <th>NonceGuard Dim</th>
                <th>Published Rate (B&H)</th>
                <th>NonceGuard Observed Rate</th>
                <th>Wilson 95% CI</th>
                <th>Observed Mean Runtime</th>
              </tr>
            </thead>
            <tbody>
              {cells.map((c, i) => {
                const isSelected = selectedCellIndex === i;
                const obsRate = (c.observed_rate * 100).toFixed(0);
                const pubRate = (c.bh_published_rate * 100).toFixed(0);

                return (
                  <tr
                    key={`rep-cell-${i}`}
                    className={isSelected ? 'selected-row' : ''}
                    onClick={() => setSelectedCellIndex(i)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Configuration m=${c.signature_count}, l=${c.leaked_bits}: Published ${pubRate}%, Observed ${obsRate}%`}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedCellIndex(i); }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td><strong>m = {c.signature_count}</strong></td>
                    <td>{c.leaked_bits} bits</td>
                    <td className="mono">{c.lattice_dim_bh}</td>
                    <td className="mono highlight">{c.lattice_dim_nonceguard}</td>
                    <td>
                      <span className="published-rate-val">{pubRate}%</span>
                    </td>
                    <td>
                      <span className={`observed-rate-val ${c.observed_rate > 0 ? 'text-verified' : ''}`}>
                        <strong>{obsRate}%</strong> ({c.successes}/{c.trials})
                      </span>
                    </td>
                    <td>[{(c.wilson_ci_lower * 100).toFixed(1)}%, {(c.wilson_ci_upper * 100).toFixed(1)}%]</td>
                    <td className="mono">{c.mean_runtime_s.toFixed(4)} s</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Row Detail Callout */}
      {activeCell && (
        <div className="selected-replication-callout">
          <div className="callout-header">
            <h4 className="callout-title">
              Detailed Formulation Analysis: <span className="math-var">m</span> = {activeCell.signature_count} Signatures, <span className="math-var">l</span> = {activeCell.leaked_bits} Bits Nonce Leakage
            </h4>
            <span className="callout-sub">Ratio <span className="math-var">ρ<sub>info</sub></span> = {((activeCell.signature_count * activeCell.leaked_bits) / 256).toFixed(3)}</span>
          </div>

          <div className="callout-content-grid">
            <div className="callout-item">
              <span className="ci-label">Dimension Difference</span>
              <p className="ci-text">
                Published CVP dimension is <strong>{activeCell.lattice_dim_bh}</strong> vs. NonceGuard Kannan SVP dimension <strong>{activeCell.lattice_dim_nonceguard}</strong> (+1 dimension overhead to directly isolate the secret key scalar <span className="math-var">d</span> in basis row <span className="math-var">m</span>).
              </p>
            </div>
            <div className="callout-item">
              <span className="ci-label">Recovery Alignment</span>
              <p className="ci-text">
                Published rate: <strong>{(activeCell.bh_published_rate * 100).toFixed(0)}%</strong> vs. NonceGuard observed: <strong>{(activeCell.observed_rate * 100).toFixed(0)}%</strong>. Differences reflect the algebraic contrast between Babai CVP reduction and Kannan SVP embedding.
              </p>
            </div>
            <div className="callout-item">
              <span className="ci-label">Sample Size & Runtime</span>
              <p className="ci-text">
                Evaluated over <strong>{activeCell.trials} trials</strong> with average LLL reduction time of <strong>{activeCell.mean_runtime_s.toFixed(4)} seconds</strong> per instance.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

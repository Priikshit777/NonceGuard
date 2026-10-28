import React, { useState } from 'react';
import { ReplicationDataset, ReplicationCell, ViewMode } from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { BookOpen, Layers, CheckCircle2, ArrowRight, Info, ExternalLink } from 'lucide-react';
import { MathView } from './MathView';
import { VivaPrepPanel } from './VivaPrepPanel';
import { replicationVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

interface ReplicationViewProps {
  replicationData: ReplicationDataset | null;
  viewMode?: ViewMode;
}

export const ReplicationView: React.FC<ReplicationViewProps> = ({ replicationData, viewMode = 'guided' }) => {
  const [selectedCellIndex, setSelectedCellIndex] = useState<number>(0);

  if (!replicationData) {
    return <div className="state-box">Loading external replication data...</div>;
  }

  const { cells, metadata } = replicationData;
  const activeCell: ReplicationCell = cells[selectedCellIndex] || cells[0];

  return (
    <div className={`section-replication mode-${viewMode}`} role="region" aria-label="External Benchmark Comparison — Breitner & Heninger §4.5">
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

      {/* Guided Mode 5-Question Framework */}
      {viewMode === 'guided' && (
        <div className="guided-intro-card">
          <div className="guided-qa-grid">
            <div className="guided-qa-item">
              <span className="guided-q-num">1</span>
              <div>
                <strong>What are we investigating?</strong>
                <p>How NonceGuard's Kannan embedding SVP results compare against the foundational cryptocurrency nonce-leakage benchmark published by Breitner & Heninger (FC 2019).</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>What did we implement?</strong>
                <p>A comparative benchmark evaluating 5 key parameter configurations across 3, 4, 5, 20, and 40 signatures on secp256k1 using Kannan's (m+2) embedding.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>What did the benchmark show?</strong>
                <p>NonceGuard achieved 100% recovery for m=40 (l=8) and m=20 (l=16), matching published results. In small-m regimes (m=3, 4), our SVP formulation attained comparable recovery rates within expected formulation offsets.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>Why does the result matter?</strong>
                <p>It provides external validation that NonceGuard's lattice engine accurately reproduces established cryptanalytic thresholds independently.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What limitations exist?</strong>
                <p>This is a comparison across different lattice dimensions (m+2 SVP vs m+1 CVP), not a byte-for-byte replication of their proprietary CVP solver.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Two-Column Formulation Distinction Notice */}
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

      {/* Configuration Comparison Table */}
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
                <th>Nonce Bits Remaining</th>
                <th>B&H Published Rate</th>
                <th>NonceGuard Observed Rate</th>
                <th>Wilson 95% CI</th>
                <th>Dim (B&H vs NonceGuard)</th>
                <th>Mean Runtime</th>
              </tr>
            </thead>
            <tbody>
              {cells.map((cell, idx) => {
                const isSelected = idx === selectedCellIndex;
                return (
                  <tr
                    key={`rep-cell-${idx}`}
                    className={isSelected ? 'selected-row' : ''}
                    onClick={() => setSelectedCellIndex(idx)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Row m=${cell.signature_count}, l=${cell.leaked_bits}`}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedCellIndex(idx); }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td><strong>{cell.signature_count}</strong></td>
                    <td>{cell.leaked_bits} bits</td>
                    <td className="mono">{cell.nonce_bits} bits</td>
                    <td>
                      <span className="pill-badge pill-published">
                        {(cell.bh_published_rate * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td>
                      <span className="pill-badge pill-observed">
                        {(cell.observed_rate * 100).toFixed(0)}% ({cell.successes}/{cell.trials})
                      </span>
                    </td>
                    <td className="mono text-muted">
                      [{(cell.wilson_ci_lower * 100).toFixed(1)}%, {(cell.wilson_ci_upper * 100).toFixed(1)}%]
                    </td>
                    <td className="mono">{cell.lattice_dim_bh} vs {cell.lattice_dim_nonceguard}</td>
                    <td className="mono">{cell.mean_runtime_s.toFixed(3)}s</td>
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

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="replication-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="Comparing Babai CVP vs Kannan SVP lattice embeddings."
          >
            <p>
              In CVP, an attacker defines a target vector from known constant offsets and finds the closest lattice point via Babai's rounding or nearest-plane algorithm. In Kannan SVP, the target vector is embedded directly into the basis matrix, turning the inhomogeneous problem into a homogeneous Shortest Vector Problem.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View experimental details"
            description="Exact benchmark parameters, curve choice, and Wilson score intervals."
          >
            <p>
              Replication dataset: <code>experiments/results/phase2b_external_replication.csv</code>. Evaluates configurations corresponding to Table 1 and Section 4.5 of Breitner & Heninger (2019) on secp256k1.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Execution script in experiments/phase2b/."
          >
            <p>
              Executed using <code>experiments/phase2b/run_external_replication.py</code>. All recoveries require scalar point multiplication equality <span className="math-var">[d]G == Q</span>.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Algorithmic comparability boundaries."
          >
            <p>
              Because the lattice formulation is SVP (dim m+2) rather than CVP (dim m+1), and because FPLLL in SageMath is used instead of Breitner-Heninger's CVP solver, this is a comparative validation of the information boundary rather than an exact reproduction of software internals.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="External Benchmark"
        contextSubtitle="Explore prior research and formulation differences"
        questions={replicationVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

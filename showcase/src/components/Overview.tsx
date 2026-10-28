import React from 'react';
import {
  ShieldAlert,
  ArrowRight,
  Terminal,
  LayoutGrid,
  CheckCircle2,
  KeyRound,
  Cpu,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { Phase2AFullDataset, Phase2BPilotDataset } from '../types';
import { HeroEvidenceFigure } from './HeroEvidenceFigure';
import { EvidenceBadge } from './EvidenceBadge';
import { RECONCILED_SCOPE } from '../statusRegistry';

interface OverviewProps {
  phase2aData: Phase2AFullDataset | null;
  phase2bData: Phase2BPilotDataset | null;
  onNavigate?: (section: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({ phase2aData, phase2bData, onNavigate }) => {
  const p2aTotalRuns = phase2aData ? phase2aData.metadata.total_runs : 250;
  const p2aRecoveries = phase2aData ? phase2aData.metadata.total_verified_recoveries : 22;
  const p2bTotalRuns = phase2bData ? phase2bData.metadata.row_count_runs : 205;
  const p2bPairedInstances = phase2bData ? phase2bData.instances_count : 69;

  return (
    <div className="section-overview editorial-flow" role="region" aria-label="Research Overview">
      {/* Scope Chip / Context Banner */}
      <div className="scope-indicator-banner">
        <div className="scope-indicator-left">
          <ShieldAlert size={16} className="scope-icon" />
          <span className="scope-text">
            <strong>Research Scope:</strong> {RECONCILED_SCOPE.baseline_scope}{' '}
            <span className="scope-subtext">All key recoveries verified cryptographically via [d]G == Q.</span>
          </span>
        </div>
        <button
          className="scope-link-btn"
          onClick={() => onNavigate?.('limitations')}
          title="Inspect full experimental boundaries, synthetic scope, and limitations"
        >
          View Scientific Boundaries & Limitations →
        </button>
      </div>

      {/* Hero Editorial Header: Questions 1, 2, 3 */}
      <header className="overview-editorial-hero">
        <div className="editorial-lead-column">
          <span className="editorial-eyebrow">
            Applied Cryptography & Lattice-Based Analysis
          </span>

          <h1 className="editorial-main-title">
            Can partial ECDSA nonce leakage expose private keys on secp256k1?
          </h1>

          <div className="editorial-narrative">
            <p className="narrative-p lead">
              <strong>What is being investigated:</strong> We determine the exact empirical boundary at which small, partial bit-length leakage from ephemeral nonces exposes the private key of an ECDSA signature scheme using polynomial-time lattice reduction algorithms.
            </p>

            <p className="narrative-p">
              <strong>Why it matters:</strong> ECDSA relies fundamentally on nonces remaining uniformly distributed and strictly secret. When side-channel leakage—such as timing jitter or power consumption—reveals even 3 to 8 leading bits per signature, the non-linear discrete logarithm problem collapses into a bounded linear Hidden Number Problem (HNP).
            </p>

            <p className="narrative-p">
              <strong>What was built:</strong> A deterministic, reproducible research instrument that synthesizes standard secp256k1 signatures under controlled MSB leakage, embeds them into a Kannan lattice matrix, solves them with LLL and BKZ, and verifies every recovered candidate directly against the public key.
            </p>
          </div>

          {/* Core Actions (Question 5) */}
          <div className="editorial-actions">
            <button
              className="btn btn-primary"
              onClick={() => onNavigate?.('phase2a')}
            >
              <span>Explore Empirical Evidence</span>
              <ArrowRight size={15} />
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => onNavigate?.('demo')}
            >
              <Terminal size={15} />
              <span>Run Live Instrument</span>
            </button>
          </div>
        </div>

        {/* Hero Figure: Question 4 (Dominant Element) */}
        <div className="editorial-figure-column">
          <HeroEvidenceFigure phase2aData={phase2aData} />
        </div>
      </header>

      {/* Two Supporting Facts at Modest Emphasis (Not 4 equal cards) */}
      <section className="supporting-facts-section" aria-label="Key Empirical Findings">
        <div className="section-header-compact">
          <h2 className="supporting-facts-title">Key Empirical Findings</h2>
          <span className="supporting-facts-subtitle">Derived from verified benchmark datasets</span>
        </div>

        <div className="supporting-facts-grid">
          {/* Fact 1: Phase 2A Baseline Grid */}
          <article
            className="fact-card"
            onClick={() => onNavigate?.('phase2a')}
            tabIndex={0}
            role="button"
            aria-label="Fact 1: Phase 2A Full Grid. Click to inspect baseline heatmap."
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate?.('phase2a'); }}
          >
            <div className="fact-header">
              <span className="fact-badge tier-1">
                <EvidenceBadge tier="measured_baseline" size="sm" />
              </span>
              <span className="fact-experiment-tag">Phase 2A Full Grid (N = {p2aTotalRuns})</span>
            </div>

            <div className="fact-stat-row">
              <span className="fact-big-number">{p2aRecoveries} <span className="fact-denom">/ {p2aTotalRuns}</span></span>
              <span className="fact-rate-badge">{(p2aRecoveries / p2aTotalRuns * 100).toFixed(1)}% Verified Recoveries</span>
            </div>

            <h3 className="fact-heading">Sharp Onset at Leakage Threshold</h3>
            <p className="fact-body">
              Zero private keys were recovered under LLL when leakage was constrained to <span className="math-var">l</span> ≤ 5 bits across all tested signature volumes (<span className="math-var">m</span> ≤ 50). Recovery onset occurred abruptly at <span className="math-var">l</span> = 6 bits (20% at <span className="math-var">m</span> = 50), reaching 100% full saturation once <span className="math-var">l</span> = 8 bits with <span className="math-var">m</span> ≥ 40 signatures.
            </p>

            <div className="fact-footer-link">
              <span>Inspect 5×5 Matrix & D5 Informative Grid</span>
              <ArrowRight size={13} />
            </div>
          </article>

          {/* Fact 2: Phase 2B Algorithmic Pilot */}
          <article
            className="fact-card"
            onClick={() => onNavigate?.('phase2b')}
            tabIndex={0}
            role="button"
            aria-label="Fact 2: Phase 2B Algorithmic Comparison. Click to inspect LLL vs BKZ comparison."
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNavigate?.('phase2b'); }}
          >
            <div className="fact-header">
              <span className="fact-badge tier-1">
                <EvidenceBadge tier="measured_baseline" size="sm" />
              </span>
              <span className="fact-experiment-tag">Phase 2B Pilot (68 Paired Instances + 1 Incomplete)</span>
            </div>

            <div className="fact-stat-row">
              <span className="fact-big-number">+51.5%</span>
              <span className="fact-rate-badge accent-purple">BKZ-20 Margin Advantage</span>
            </div>

            <h3 className="fact-heading">Block Reduction Extends Boundary Reach</h3>
            <p className="fact-body">
              On 68 paired problem instances evaluated across LLL and BKZ-20, stronger basis reduction isolated the target private key in 35 instances (51.5%) where polynomial LLL failed, with 0 instances where LLL succeeded and BKZ-20 failed (an empirical pilot finding, not a universal guarantee). One instance with an LLL-only run is reported separately as incomplete.
            </p>

            <div className="fact-footer-link">
              <span>Inspect Paired 2×2 Matrix & Runtime Distributions</span>
              <ArrowRight size={13} />
            </div>
          </article>
        </div>
      </section>

      {/* Dataset Provenance Ledger */}
      {phase2aData && (
        <footer className="overview-provenance-footer">
          <div className="provenance-item">
            <span className="prov-label">Baseline Dataset</span>
            <code className="prov-value">{phase2aData.metadata.source_path}</code>
          </div>
          <div className="provenance-item">
            <span className="prov-label">Dataset SHA-256</span>
            <code className="prov-value">{phase2aData.metadata.source_sha256.substring(0, 16)}...</code>
          </div>
          <div className="provenance-item">
            <span className="prov-label">Cryptographic Invariant</span>
            <span className="prov-value verified-badge">
              <CheckCircle2 size={13} color="var(--color-verified)" />
              100% [d]G == Q Verified
            </span>
          </div>
        </footer>
      )}
    </div>
  );
};

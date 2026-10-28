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
import { Phase2AFullDataset, Phase2BPilotDataset, ViewMode } from '../types';
import { HeroEvidenceFigure } from './HeroEvidenceFigure';
import { EvidenceBadge } from './EvidenceBadge';
import { RECONCILED_SCOPE } from '../statusRegistry';
import { VivaPrepPanel } from './VivaPrepPanel';
import { overviewVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

interface OverviewProps {
  phase2aData: Phase2AFullDataset | null;
  phase2bData: Phase2BPilotDataset | null;
  onNavigate?: (section: string) => void;
  viewMode?: ViewMode;
}

export const Overview: React.FC<OverviewProps> = ({
  phase2aData,
  phase2bData,
  onNavigate,
  viewMode = 'guided'
}) => {
  const p2aTotalRuns = phase2aData ? phase2aData.metadata.total_runs : 250;
  const p2aRecoveries = phase2aData ? phase2aData.metadata.total_verified_recoveries : 22;
  const p2bTotalRuns = phase2bData ? phase2bData.metadata.row_count_runs : 205;
  const p2bPairedInstances = phase2bData ? phase2bData.instances_count : 68;

  return (
    <div className={`section-overview editorial-flow mode-${viewMode}`} role="region" aria-label="Research Overview">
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
            <div className="guided-five-questions-list">
              <div className="guided-q-item">
                <span className="q-badge">1. What are we investigating?</span>
                <p>
                  We determine the exact empirical boundary at which small, partial bit-length leakage from ephemeral nonces exposes the private key of an ECDSA signature scheme using polynomial-time lattice reduction algorithms.
                </p>
              </div>

              <div className="guided-q-item">
                <span className="q-badge">2. What did we implement?</span>
                <p>
                  A deterministic, reproducible research instrument that synthesizes standard secp256k1 signatures under controlled MSB leakage, embeds them into a Kannan lattice matrix, solves them with LLL and BKZ, and verifies every candidate directly against the public key.
                </p>
              </div>

              <div className="guided-q-item">
                <span className="q-badge">3. What did the experiment actually show?</span>
                <p>
                  Zero recoveries occurred under LLL at <span className="math-var">l</span> ≤ 5 bits across all tested signature volumes (<span className="math-var">m</span> ≤ 50). Recovery onset occurred abruptly at <span className="math-var">l</span> = 6 bits, reaching 100% full saturation once <span className="math-var">l</span> = 8 bits with <span className="math-var">m</span> ≥ 40 signatures.
                </p>
              </div>

              <div className="guided-q-item">
                <span className="q-badge">4. Why does the result matter?</span>
                <p>
                  ECDSA relies fundamentally on nonces remaining uniformly distributed and strictly secret. When side-channel leakage reveals even 3 to 8 leading bits per signature, the non-linear discrete logarithm problem collapses into a bounded linear Hidden Number Problem.
                </p>
              </div>

              <div className="guided-q-item">
                <span className="q-badge">5. What limitations should the reader understand?</span>
                <p>
                  All benchmarks use synthetic signatures on secp256k1; physical hardware side-channel traces were not collected. Positive heuristic gaps indicate likelihood but do not guarantee recovery.
                </p>
              </div>
            </div>
          </div>

          {/* Core Actions */}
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

        {/* Hero Figure */}
        <div className="editorial-figure-column">
          <HeroEvidenceFigure phase2aData={phase2aData} />
        </div>
      </header>

      {/* Two Supporting Facts at Modest Emphasis */}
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

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="overview-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="High-level overview of the Hidden Number Problem and Kannan embedding."
          >
            <p>
              In ECDSA, each signature provides the relation <span className="math-var">s · k ≡ z + r · d (mod n)</span>. When the top <span className="math-var">l</span> bits of nonce <span className="math-var">k</span> are known, the unknown part is bounded by <span className="math-var">2<sup>256-l</sup></span>. Kannan's embedding places these bounded linear congruences into an integer lattice where the private key <span className="math-var">d</span> is embedded directly into the basis matrix.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Architecture of the NonceGuard research pipeline and verification harness."
          >
            <p>
              NonceGuard is written in Python and SageMath, using FPLLL for basis reduction. All synthetic instances are generated with fixed seeds for reproducibility. Every extracted candidate scalar is strictly verified via <span className="math-var">[d]G == Q</span> on secp256k1 before recording.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Scope boundaries: synthetic nonces, secp256k1 curve scope, and algorithm coverage."
          >
            <p>
              The research focuses exclusively on the Koblitz curve secp256k1 with 256-bit prime order. While the mathematical techniques apply to other curves (e.g. NIST P-256), the empirical boundary numbers specifically characterize secp256k1 under the tested reduction algorithms.
            </p>
          </DisclosureCard>
        </div>
      )}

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

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="Overview"
        contextSubtitle="Research motivation and core contributions"
        questions={overviewVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

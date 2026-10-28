import React, { useState } from 'react';
import { Phase2BPilotDataset, ViewMode } from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { Info, Sparkles, Zap, ShieldAlert, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { MathView } from './MathView';
import { VivaPrepPanel } from './VivaPrepPanel';
import { phase2bVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

interface LllBkzComparisonProps {
  pilotData: Phase2BPilotDataset | null;
  viewMode?: ViewMode;
}

export const LllBkzComparison: React.FC<LllBkzComparisonProps> = ({ pilotData, viewMode = 'guided' }) => {
  const [selectedCellKey, setSelectedCellKey] = useState<string | null>(null);

  if (!pilotData) {
    return (
      <div className="section-phase2b">
        <div className="alert-box alert-warning">
          <strong>Pilot Data Not Detected:</strong> Phase 2B pilot dataset was not found. Run <code>python3 showcase/scripts/build_data.py</code> to generate derived JSON files.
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

  return (
    <div className={`section-phase2b mode-${viewMode}`} role="region" aria-label="LLL vs BKZ Algorithmic Comparison">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="measured_baseline" size="sm" />
            <h2 className="section-title">Lattice Reduction Hierarchy: LLL vs BKZ-10 vs BKZ-20</h2>
          </div>
          <span className="section-source-badge">Source: experiments/results/phase2b_pilot_runs.csv</span>
        </div>
        <p className="section-description">
          Empirical comparison of polynomial-time LLL against Block Korkine-Zolotarev (BKZ) reduction with block sizes <span className="math-var">β = 10</span> and <span className="math-var">β = 20</span> across identical paired problem instances.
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
                <p>Whether stronger block lattice reduction (BKZ with block size β=20) can recover keys from fewer leaked bits than polynomial-time LLL.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>What did we implement?</strong>
                <p>A paired-instance experiment evaluating 68 instances identically across LLL, BKZ-10, and BKZ-20 with shared seeds and inputs (plus 1 incomplete instance).</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>What did the experiment show?</strong>
                <p>BKZ-20 succeeded in 49/68 cases (72.1%) while LLL succeeded in 14/68 (20.6%). In 35 instances (51.5%), BKZ-20 recovered the key where LLL failed, with 0 instances where LLL succeeded and BKZ-20 failed.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>Why does the result matter?</strong>
                <p>It demonstrates that stronger reduction expands the attacker's reach into boundary cases where polynomial LLL is unable to separate the target vector.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What limitations exist?</strong>
                <p>This is a focused pilot near the boundary (l=6-7 bits, m=30-50), not a universal guarantee across all possible curves or lattice dimensions.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plain-Language Takeaway Banner */}
      <div className="editorial-takeaway-card">
        <div className="takeaway-badge">
          <Zap size={14} color="var(--color-accent)" />
          <span>Principal Experimental Finding (Empirical Pilot)</span>
        </div>
        <p className="takeaway-text">
          On 68 paired problem instances evaluated with identical seeds and inputs, <strong>BKZ-20 isolated the private key in 35 instances (51.5%) where polynomial LLL failed</strong>, with zero instances where LLL succeeded and BKZ-20 failed. This observed advantage is an empirical pilot finding on secp256k1, not a universal guarantee. One instance with an LLL-only run is reported separately as incomplete.
        </p>
      </div>

      {/* Paired 2x2 Matrix Block */}
      <div className="phase2b-paired-matrix-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">Paired Instance Outcomes (N = 68 Valid Paired Instances)</h3>
          <span className="subsection-subtitle">Deterministic identical instances compared across LLL and BKZ-20</span>
        </div>

        <div className="matrix-2x2-grid">
          <div className="matrix-cell success-both">
            <span className="cell-count">{paired_comparison.both_succeeded} / 68</span>
            <span className="cell-percent">({(paired_comparison.both_succeeded / 68 * 100).toFixed(1)}%)</span>
            <span className="cell-label">Both Succeeded</span>
            <p className="cell-desc">Well-conditioned above-threshold instances where both LLL and BKZ-20 recovered the key.</p>
          </div>

          <div className="matrix-cell bkz-only highlight-cell">
            <span className="cell-count">+{paired_comparison.bkz20_only} / 68</span>
            <span className="cell-percent">({(paired_comparison.bkz20_only / 68 * 100).toFixed(1)}%)</span>
            <span className="cell-label">BKZ-20 Succeeded Only</span>
            <p className="cell-desc">Critical transition instances where block reduction isolated keys missed by LLL.</p>
          </div>

          <div className="matrix-cell lll-only">
            <span className="cell-count">{paired_comparison.lll_only} / 68</span>
            <span className="cell-percent">(0.0%)</span>
            <span className="cell-label">LLL Succeeded Only</span>
            <p className="cell-desc">Zero instances observed where LLL succeeded and BKZ-20 failed.</p>
          </div>

          <div className="matrix-cell neither-succeeded">
            <span className="cell-count">{paired_comparison.neither} / 68</span>
            <span className="cell-percent">({(paired_comparison.neither / 68 * 100).toFixed(1)}%)</span>
            <span className="cell-label">Neither Succeeded</span>
            <p className="cell-desc">Deep sub-threshold instances where neither algorithm could isolate the target vector.</p>
          </div>
        </div>

        {/* Note on Incomplete Instance */}
        <div className="incomplete-instance-note">
          <Info size={14} />
          <span>
            <strong>Audit Note:</strong> 69 raw instances were recorded in <code>phase2b_pilot_runs.csv</code>. Exactly 68 instances have complete paired LLL and BKZ-20 runs. One instance (<code>l=6, m=40, seed=1004</code>) has an LLL-only run without a corresponding BKZ-20 evaluation and is documented separately as incomplete.
          </span>
        </div>
      </div>

      {/* Algorithmic Performance Cards by Parameter Cell */}
      <div className="phase2b-cells-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">Empirical Recovery Rate by Parameter Cell</h3>
          <span className="subsection-subtitle">Success rates and median runtimes across tested leakage configurations</span>
        </div>

        <div className="cells-grid">
          {cells.map((cell, idx) => {
            const lllRate = cell.lll ? cell.lll.success_rate : 0;
            const bkz10Rate = cell.bkz10 ? cell.bkz10.success_rate : 0;
            const bkz20Rate = cell.bkz20 ? cell.bkz20.success_rate : 0;
            const lllTime = cell.lll ? cell.lll.median_runtime_s : 0;
            const bkz20Time = cell.bkz20 ? cell.bkz20.median_runtime_s : 0;

            return (
              <div key={`p2b-cell-${idx}`} className="p2b-cell-card">
                <div className="cell-card-top">
                  <span className="cell-spec">l = {cell.l} bits · m = {cell.m} sigs</span>
                  <span className="dim-spec mono">D = {cell.dim}</span>
                </div>

                <div className="rate-bars-list">
                  <div className="rate-bar-item">
                    <div className="bar-label-row">
                      <span className="alg-name lll">● LLL</span>
                      <span className="alg-val">{(lllRate * 100).toFixed(0)}%</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill lll" style={{ width: `${lllRate * 100}%` }} />
                    </div>
                  </div>

                  <div className="rate-bar-item">
                    <div className="bar-label-row">
                      <span className="alg-name bkz10">▲ BKZ-10</span>
                      <span className="alg-val">{(bkz10Rate * 100).toFixed(0)}%</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill bkz10" style={{ width: `${bkz10Rate * 100}%` }} />
                    </div>
                  </div>

                  <div className="rate-bar-item">
                    <div className="bar-label-row">
                      <span className="alg-name bkz20">◆ BKZ-20</span>
                      <span className="alg-val">{(bkz20Rate * 100).toFixed(0)}%</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill bkz20" style={{ width: `${bkz20Rate * 100}%` }} />
                    </div>
                  </div>
                </div>

                {/* Runtime cost summary */}
                <div className="runtime-cost-row">
                  <span className="runtime-label"><Clock size={12} /> Median Time:</span>
                  <span className="runtime-values">LLL: {lllTime.toFixed(3)}s &nbsp;|&nbsp; BKZ-20: {bkz20Time.toFixed(3)}s</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="phase2b-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="Root Hermite Factors and block projection bounds for BKZ."
          >
            <p>
              BKZ reduces basis vectors by projecting sublattices of block size <span className="math-var">β</span> and finding shortest vectors in each block. The Root Hermite Factor drops from <span className="math-var">δ₀ ≈ 1.021</span> for LLL to <span className="math-var">δ₀ ≈ 1.013</span> for BKZ-20, guaranteeing shorter first basis vectors <span className="math-var">‖b₀‖ ≤ δ₀<sup>D</sup> · det(L)<sup>1/D</sup></span>.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View experimental details"
            description="Instance-by-instance pairing criteria and incomplete run explanation."
          >
            <p>
              Instances were paired by matching exact cryptographic tuples <code>(seed, l, m)</code>. Of the 69 total instances in the pilot CSV, 68 contained complete paired evaluations for both LLL and BKZ-20.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="SageMath / FPLLL wrapper parameters and execution scripts."
          >
            <p>
              Executed via <code>experiments/phase2b/run_pilot.py</code> with SageMath calling FPLLL. BKZ was invoked with block sizes 10 and 20. Cryptographic verification was strictly enforced for all candidate vectors.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Scope boundaries: focused pilot vs universal claim."
          >
            <p>
              The observed 51.5% margin advantage is an empirical finding on 68 paired instances concentrated near the critical boundary on secp256k1. It does not imply that BKZ-20 universally outperforms LLL by 51.5% across all possible parameters.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="LLL vs BKZ"
        contextSubtitle="Compare reduction methods and experimental findings"
        questions={phase2bVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

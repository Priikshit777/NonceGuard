import React, { useState } from 'react';
import { Phase2BPilotDataset } from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { Info, Sparkles, Zap, ShieldAlert, CheckCircle2, XCircle, Clock } from 'lucide-react';

interface LllBkzComparisonProps {
  pilotData: Phase2BPilotDataset | null;
}

export const LllBkzComparison: React.FC<LllBkzComparisonProps> = ({ pilotData }) => {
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
    <div className="section-phase2b" role="region" aria-label="LLL vs BKZ Algorithmic Comparison">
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

      {/* Plain-Language Takeaway Banner */}
      <div className="editorial-takeaway-card">
        <div className="takeaway-badge">
          <Zap size={14} color="var(--color-accent)" />
          <span>Principal Experimental Finding (Empirical Pilot)</span>
        </div>
        <h3 className="takeaway-headline">
          BKZ-20 demonstrates a +51.5% recovery margin advantage over LLL near the transition boundary in this pilot.
        </h3>
        <p className="takeaway-text">
          Across 68 paired problem instances near the recovery threshold, BKZ-20 recovered the private key in <strong>35 instances where polynomial LLL yielded no recovery</strong> (51.5% empirical advantage). In <strong>zero instances did LLL succeed where BKZ-20 failed</strong> (0/68). <strong>This observed advantage is an empirical result in this pilot, not a theorem or universal guarantee.</strong> However, BKZ-20 required substantial additional computational runtime. One incomplete instance with an LLL-only run is reported separately below.
        </p>
      </div>

      {/* Small-Sample Caveat Box */}
      <div className="alert-box alert-warning">
        <div className="alert-content-row">
          <ShieldAlert size={18} className="alert-icon-warn" />
          <div>
            <strong>Small-Sample Pilot Limitation:</strong> {metadata.pilot_warning} Results demonstrate relative algorithmic behavior on identical paired instances, not asymptotic theorems. Small per-cell sample sizes (<span className="math-var">n</span> = 3 to 10) preclude broad statistical generalization to other curve parameters.
          </div>
        </div>
      </div>

      {/* Paired 2x2 Contingency Matrix (68 Paired Instances) */}
      <div className="paired-matrix-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">Paired Outcome Contingency Matrix (N = 68 Paired Instances)</h3>
          <span className="subsection-subtitle">Direct paired outcome on identical (d, Q, k_i, r_i, s_i) instances</span>
        </div>

        <div className="contingency-grid-2x2">
          {/* Quadrant 1: Both Succeeded */}
          <div className="quadrant-card both-succeeded">
            <div className="quadrant-head">
              <span className="quadrant-marker">● Both Recovered</span>
              <span className="quadrant-count">{paired_comparison.both_succeeded} / 68</span>
            </div>
            <div className="quadrant-rate">{((paired_comparison.both_succeeded / 68) * 100).toFixed(1)}%</div>
            <p className="quadrant-desc">
              Instances where both polynomial LLL and BKZ-20 successfully recovered the private key (14/68 = 20.6%). Observed in above-threshold instances (<span className="math-var">l = 8</span>, <span className="math-var">m ≥ 40</span>).
            </p>
          </div>

          {/* Quadrant 2: BKZ-20 Only (The Advantage) */}
          <div className="quadrant-card bkz-only highlight-quadrant">
            <div className="quadrant-head">
              <span className="quadrant-marker">◆ BKZ-20 Only (Advantage)</span>
              <span className="quadrant-count">{paired_comparison.bkz20_only} / 68</span>
            </div>
            <div className="quadrant-rate">{((paired_comparison.bkz20_only / 68) * 100).toFixed(1)}%</div>
            <p className="quadrant-desc">
              <strong>The Advantage Zone:</strong> Instances where LLL failed to isolate the target vector, but BKZ-20 orthogonalization succeeded (35/68 = 51.5%). Concentrated in transition zones (<span className="math-var">l = 5, 6</span>). Empirical result in this pilot.
            </p>
          </div>

          {/* Quadrant 3: LLL Only */}
          <div className="quadrant-card lll-only zero-quadrant">
            <div className="quadrant-head">
              <span className="quadrant-marker">○ LLL Only</span>
              <span className="quadrant-count">{paired_comparison.lll_only} / 68</span>
            </div>
            <div className="quadrant-rate">0.0%</div>
            <p className="quadrant-desc">
              Zero instances (0/68 = 0.0%). In this pilot, BKZ-20 preserved all recoveries achieved by polynomial LLL on the evaluated benchmark instances.
            </p>
          </div>

          {/* Quadrant 4: Neither Succeeded */}
          <div className="quadrant-card neither-succeeded">
            <div className="quadrant-head">
              <span className="quadrant-marker">✕ Neither Recovered</span>
              <span className="quadrant-count">{paired_comparison.neither} / 68</span>
            </div>
            <div className="quadrant-rate">{((paired_comparison.neither / 68) * 100).toFixed(1)}%</div>
            <p className="quadrant-desc">
              Sub-threshold instances (<span className="math-var">l = 3, 4</span>) where total information load was insufficient for both algorithms (19/68 = 27.9%).
            </p>
          </div>
        </div>

        {/* Incomplete Instance Report */}
        <div className="incomplete-instance-callout">
          <div className="incomplete-callout-header">
            <Info size={14} color="var(--color-tier-illustration)" />
            <span className="incomplete-title">Incomplete Instance Reported Separately (1 Instance)</span>
          </div>
          <p className="incomplete-desc">
            Instance hash <code className="mono">433600afc582...</code> (<span className="math-var">l = 4</span>, <span className="math-var">m = 90</span>, seed <code className="mono">3724658183</code>, dimension <span className="math-var">D = 92</span>) completed polynomial LLL reduction with non-recovery (<code className="mono">success = False</code>, runtime 0.38s), but lacks an executed BKZ-20 reduction run in the pilot dataset. To maintain scientific integrity, this instance is excluded from the paired 2×2 contingency denominator (<span className="math-var">N = 68</span>) and reported separately as incomplete.
          </p>
        </div>
      </div>

      {/* Small Multiples Comparison across Configurations */}
      <div className="small-multiples-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">Configuration Comparison: Recovery Rates & Runtimes</h3>
          <span className="subsection-subtitle">Per-configuration performance across the 3 reduction algorithms</span>
        </div>

        <div className="small-multiples-grid">
          {cells.map((c, i) => {
            const lllRate = c.lll ? c.lll.success_rate : 0.0;
            const bkz10Rate = c.bkz10 ? c.bkz10.success_rate : 0.0;
            const bkz20Rate = c.bkz20 ? c.bkz20.success_rate : 0.0;

            const lllTime = c.lll ? c.lll.median_runtime_s : 0.0;
            const bkz20Time = c.bkz20 ? c.bkz20.median_runtime_s : 0.0;

            return (
              <div key={`sm-cell-${i}`} className="config-multiple-card">
                <div className="config-card-head">
                  <span className="config-card-title"><span className="math-var">l</span> = {c.l} bits, <span className="math-var">m</span> = {c.m} sigs</span>
                  <span className="config-card-dim">Dim D = {c.dim}</span>
                </div>

                {/* Algorithm Rates Strip */}
                <div className="rates-comparison-bars">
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
    </div>
  );
};

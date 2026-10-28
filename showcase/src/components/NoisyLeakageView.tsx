import React, { useState } from 'react';
import {
  NoisyLeakageDataset,
  NoisyLeakageSummaryRow
} from '../types';
import {
  Volume2,
  AlertTriangle,
  Info,
  CheckCircle2,
  XCircle,
  Binary,
  Cpu,
  Layers,
  ArrowRight,
  BookOpen,
  Terminal,
  Activity,
  Copy,
  Check
} from 'lucide-react';

interface NoisyLeakageViewProps {
  noisyData: NoisyLeakageDataset | null;
}

export const NoisyLeakageView: React.FC<NoisyLeakageViewProps> = ({ noisyData }) => {
  const [selectedNoiseRatio, setSelectedNoiseRatio] = useState<number>(0.25);
  const [selectedCondition, setSelectedCondition] = useState<string>('Low Noise (rho = 0.25)');
  const [copied, setCopied] = useState<boolean>(false);

  if (!noisyData) {
    return (
      <div className="card">
        <div className="card-title">Noisy Leakage — Experimental</div>
        <div className="alert-box alert-warning">
          <strong>Experimental Dataset Not Loaded:</strong> The noisy leakage experimental dataset (<code>noisy_leakage.json</code>) is not loaded.
        </div>
      </div>
    );
  }

  const { metadata, summary, sample_runs, timing_distribution_samples } = noisyData;

  const activeRow: NoisyLeakageSummaryRow =
    summary.find(s => s.condition_name === selectedCondition) || summary[1] || summary[0];

  const handleCopy = () => {
    navigator.clipboard.writeText('sage -python experiments/noisy_leakage/run_experiment.py');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="section-noisy-leakage">
      {/* Header Card */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Volume2 size={18} color="var(--accent-cyan)" />
            Noisy Leakage — Experimental Module
          </span>
          <span className="brand-badge">Minerva CHES 2020 · Variable-Bound HNP · secp256k1</span>
        </div>

        {/* Hardware & Simulation Disclosure Alert Box */}
        <div className="alert-box alert-warning" style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <AlertTriangle size={18} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Scientific Disclosure & Scope Notice:</strong> This experimental extension models the scalar bit-length timing leakage discovered by Jančár et al. (Minerva, CHES 2020) using calibrated synthetic timing parameters. 
            <strong> It does not represent physical hardware measurements</strong>, oscilloscope traces, or live device captures. Synthetic nonces and keys are generated strictly for academic evaluation of the variable-bound lattice formulation under Gaussian noise.
          </div>
        </div>

        <p style={{ color: '#e2e8f0', fontSize: '14px', lineHeight: '1.6', marginTop: '12px' }}>
          In vulnerable implementations, scalar multiplication execution time leaks the bit-length <span className="math-var">B</span> of the ephemeral nonce <span className="math-var">k</span>.
          Because measurements are corrupted by hardware or software noise, observations overlap. NonceGuard models this using the Minerva timing model:
        </p>

        {/* Timing Formula Box */}
        <div className="math-formula-box" style={{ margin: '14px 0', fontSize: '13px' }}>
          <div style={{ color: '#7dd3fc', fontWeight: 600, marginBottom: '4px' }}>
            Minerva Timing Leakage Model:
          </div>
          <div>
            <span className="math-var">T</span> = <span className="math-var">base</span> + <span className="math-var">iter_time</span> · <span className="math-var">B</span> + <span className="math-var">ε</span>, &nbsp;&nbsp;
            where <span className="math-var">B</span> = 256 − <span className="math-var">leading_zeros</span>(<span className="math-var">k</span>) &nbsp;and&nbsp; <span className="math-var">ε</span> ~ <span className="math-var">N</span>(0, <span className="math-var">σ</span><sup>2</sup>)
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>
            Normalized noise ratio: <span className="math-var">ρ</span> = <span className="math-var">σ</span> / <span className="math-var">iter_time</span> (e.g., <span className="math-var">iter_time</span> = 10.0 µs, <span className="math-var">σ</span> ∈ {'{0.0, 2.5, 5.0, 10.0}'} µs).
          </div>
        </div>
      </div>

      {/* Methodology Comparison: Fixed-MSB vs Noisy Bit-Length */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px', marginBottom: '16px' }}>
        <div className="card" style={{ background: '#070d15' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={14} />
            Phase 2A Baseline: Fixed-MSB Leakage
          </div>
          <ul style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.6', paddingLeft: '16px' }}>
            <li><strong>Leakage Type:</strong> Exact top <span className="math-var">l</span> most significant bits provided without error.</li>
            <li><strong>Bounds:</strong> Uniform across all <span className="math-var">m</span> signatures (<span className="math-var">B</span> = 2<sup>256−<span className="math-var">l</span></sup>).</li>
            <li><strong>Lattice Weights:</strong> Uniform diagonal scaling factor 2<sup><span className="math-var">l</span></sup>.</li>
            <li><strong>Error Profile:</strong> Exactly zero noise; deterministic truncation.</li>
          </ul>
        </div>

        <div className="card" style={{ background: '#0a101b', borderColor: 'var(--border-subtle)' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#38bdf8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Volume2 size={14} />
            Phase 3 Extension: Minerva-Inspired Noisy Leakage (Adaptation)
          </div>
          <ul style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.6', paddingLeft: '16px' }}>
            <li><strong>Leakage Model:</strong> Nonce bit-length <span className="math-var">B</span> inferred from execution duration <span className="math-var">T</span> under synthetic Gaussian noise.</li>
            <li><strong>Bound Estimation:</strong> Custom Bayesian posterior adaptation calculating 99.9% credible interval bound <span className="math-var">B<sub>i</sub></span> = 2<sup>256−<span className="math-var">l<sub>i</sub></span></sup> (vs. Minerva's order-statistic <span className="math-var">geom_bound</span>).</li>
            <li><strong>Lattice Weights:</strong> Individual diagonal weights <span className="math-var">W<sub>i</sub></span> = 2<sup><span className="math-var">l<sub>i</sub></span></sup> balancing every coordinate.</li>
            <li><strong>Simulated vs. Physical:</strong> Sensitivity exploration under synthetic Gaussian noise; not a physical hardware acquisition.</li>
          </ul>
        </div>
      </div>

      {/* Experimental Results Table */}
      <div className="card">
        <div className="card-title">
          <span>Empirical Noise-Sensitivity Study (4 Calibrated Profiles)</span>
          <span className="card-subtitle">Source: {metadata.source_summary_csv}</span>
        </div>

        <div className="alert-box alert-info" style={{ fontSize: '12px', lineHeight: '1.5', margin: '10px 0 14px 0' }}>
          <strong>Protocol Notice (Preselected-Candidate Study):</strong> This experiment evaluates variable-bound lattice recovery on preselected candidate pools of <span className="math-var">N</span><sub>pool</sub> = 50–54 signatures per trial (2,060 total across 40 trials) generated with short nonces (<span className="math-var">k</span> &lt; 2<sup>248</sup>, true leading zeros <span className="math-var">l</span> ≥ 8) and observed under synthetic Gaussian timing noise. 
          The fastest <span className="math-var">m</span> = 40–44 signatures are selected for lattice construction. 
          <strong> An unconstrained collection of thousands of random signatures was neither simulated nor experimentally measured.</strong>
        </div>

        <div className="table-wrapper">
          <table className="research-table">
            <thead>
              <tr>
                <th>Noise Condition</th>
                <th>Noise Ratio (<span className="math-var">ρ = σ / iter</span>)</th>
                <th>Lattice Sigs (<span className="math-var">m</span>)</th>
                <th>Candidate Pool (<span className="math-var">N</span><sub>pool</sub>)</th>
                <th>Lattice Dim (<span className="math-var">D</span>)</th>
                <th>Verified Recoveries</th>
                <th>Wilson 95% CI</th>
                <th>Mean LLL Runtime</th>
                <th>Mean Bound Sat.</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row, idx) => {
                const isSelected = row.condition_name === selectedCondition;
                const isHigh = row.noise_ratio >= 1.0;
                const poolPerTrial = row.selected_m + 10;
                return (
                  <tr
                    key={idx}
                    onClick={() => {
                      setSelectedCondition(row.condition_name);
                      setSelectedNoiseRatio(row.noise_ratio);
                    }}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(6, 182, 212, 0.12)' : undefined,
                      borderLeft: isSelected ? '3px solid var(--accent-cyan)' : '3px solid transparent'
                    }}
                  >
                    <td>
                      <strong>{row.condition_name}</strong>
                    </td>
                    <td>
                      <span className="badge-pill" style={{ fontFamily: 'var(--font-mono)' }}>
                        ρ = {row.noise_ratio.toFixed(2)}
                      </span>
                    </td>
                    <td>{row.selected_m}</td>
                    <td style={{ color: '#94a3b8' }}>{poolPerTrial}</td>
                    <td>{row.lattice_dim}</td>
                    <td>
                      <span style={{ color: row.success_rate >= 1.0 ? '#34d399' : isHigh ? '#fbbf24' : '#38bdf8', fontWeight: 700 }}>
                        {row.successes} / {row.trials} ({(row.success_rate * 100).toFixed(0)}%)
                      </span>
                    </td>
                    <td>[{(row.wilson_ci_lower * 100).toFixed(1)}%, {(row.wilson_ci_upper * 100).toFixed(1)}%]</td>
                    <td>{row.mean_runtime_s.toFixed(3)}s</td>
                    <td>
                      <span style={{ color: row.mean_bound_satisfaction_rate >= 0.99 ? '#34d399' : '#fbbf24' }}>
                        {(row.mean_bound_satisfaction_rate * 100).toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Selected Condition Inspector */}
        <div className="inspector-panel" style={{ marginTop: '16px' }}>
          <div className="inspector-header">
            <div>
              <strong>Active Condition Analysis:</strong>{' '}
              <span style={{ color: 'var(--accent-cyan)' }}>{activeRow.condition_name}</span>
            </div>
            <span className="brand-badge">
              {activeRow.successes} / {activeRow.trials} Recovered ({(activeRow.success_rate * 100).toFixed(0)}%)
            </span>
          </div>

          <div className="inspector-grid" style={{ marginTop: '12px' }}>
            <div className="inspector-metric">
              <div className="metric-num" style={{ color: activeRow.success_rate >= 1.0 ? '#34d399' : '#fbbf24' }}>
                {(activeRow.success_rate * 100).toFixed(0)}%
              </div>
              <div className="metric-desc">EMPIRICAL RECOVERY RATE</div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', marginTop: '2px' }}>
                {activeRow.successes} / {activeRow.trials} trials verified via [d]G == Q
              </div>
            </div>

            <div className="inspector-metric">
              <div className="metric-num" style={{ color: 'var(--accent-cyan)' }}>
                [{(activeRow.wilson_ci_lower * 100).toFixed(1)}%, {(activeRow.wilson_ci_upper * 100).toFixed(1)}%]
              </div>
              <div className="metric-desc">WILSON 95% CONFIDENCE INTERVAL</div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', marginTop: '2px' }}>
                Statistical uncertainty bound (n = 10)
              </div>
            </div>

            <div className="inspector-metric">
              <div className="metric-num" style={{ color: '#cbd5e1' }}>
                {activeRow.mean_runtime_s.toFixed(3)} s
              </div>
              <div className="metric-desc">MEAN LLL RUNTIME</div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', marginTop: '2px' }}>
                Lattice dim: {activeRow.lattice_dim} × {activeRow.lattice_dim}
              </div>
            </div>

            <div className="inspector-metric">
              <div className="metric-num" style={{ color: '#38bdf8' }}>
                {(activeRow.mean_bound_satisfaction_rate * 100).toFixed(1)}%
              </div>
              <div className="metric-desc">BOUND SATISFACTION RATE</div>
              <div style={{ fontSize: '10.5px', color: 'var(--text-dim)', marginTop: '2px' }}>
                Fraction where true k &lt; inferred bound B
              </div>
            </div>
          </div>

          <div style={{ marginTop: '12px', fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
            {activeRow.noise_ratio === 0.0 && (
              <span><strong>Interpretation (Zero-Noise):</strong> Corresponds to Minerva's simulated data baseline (sdev = 0). Timing directly exposes the scalar bit-length. With 100% bound satisfaction, LLL achieves 10/10 verified key recoveries in ~0.24s.</span>
            )}
            {activeRow.noise_ratio === 0.25 && (
              <span><strong>Interpretation (Low Noise):</strong> Custom sensitivity setting (σ = 2.5 µs). The Bayesian posterior estimator maintains 99.8% bound satisfaction, sustaining 10/10 verified key recoveries.</span>
            )}
            {activeRow.noise_ratio === 0.50 && (
              <span><strong>Interpretation (Moderate Noise):</strong> Custom sensitivity setting (σ = 5.0 µs). Increasing signature count to m = 42 compensates for mild distribution overlap, retaining 10/10 verified recoveries.</span>
            )}
            {activeRow.noise_ratio >= 1.0 && (
              <span><strong>Interpretation (Challenging Noise):</strong> Calibrated sensitivity setting (σ = 10.0 µs) roughly approximating the scale of TPM noise (sdev/iter ≈ 0.895). The 4 failed trials experienced negative reduction margins (margin &lt; 0 bits) due to conservative bound estimates (mean l ≈ 6.8 bits), while bound satisfaction remained 99.6% (8/10 trials had 100% satisfaction). Does not simulate higher-noise software (ρ ≈ 1.35) or smartcard (ρ ≈ 1.22) profiles.</span>
            )}
            <div style={{ marginTop: '6px', fontSize: '11px', color: '#64748b' }}>
              <em>Heuristic Note:</em> A positive Gaussian Heuristic gap or LLL margin provides a probabilistic expectation, not a mathematical guarantee of recovery. Similarly, negative margins reflect lower expected lattice gaps but do not strictly prevent recovery in individual instances.
            </div>
          </div>
        </div>
      </div>

      {/* Reproducibility & Terminal Command Card */}
      <div className="card">
        <div className="card-title">
          <span>Reproducibility & Execution Command</span>
          <span className="card-subtitle">Zero External Keys · Pure Loopback</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            Run the reproducible experimental suite directly in your SageMath environment:
          </span>
          <button className="btn" onClick={handleCopy} style={{ padding: '6px 12px', fontSize: '12px' }}>
            {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
            {copied ? 'Copied to Clipboard' : 'Copy Command'}
          </button>
        </div>

        <pre className="code-block" style={{ padding: '12px', fontSize: '13px', background: '#070b10' }}>
          sage -python experiments/noisy_leakage/run_experiment.py
        </pre>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', marginTop: '14px', fontSize: '11.5px', color: '#94a3b8' }}>
          <div>
            <strong style={{ color: '#e2e8f0' }}>Full Unit & Integration Suite:</strong><br />
            <code>sage -python -m pytest tests/test_noisy_leakage.py</code><br />
            (10/10 passed in 23.4s)
          </div>
          <div>
            <strong style={{ color: '#e2e8f0' }}>Reference Paper Citation:</strong><br />
            Jančár, Sedláček, Švenda, Sýs. <em>CHES 2020</em>.<br />
            Artifacts: <a href="https://github.com/crocs-muni/minerva" target="_blank" rel="noreferrer" style={{ color: 'var(--accent-cyan)' }}>github.com/crocs-muni/minerva</a>
          </div>
        </div>
      </div>
    </div>
  );
};

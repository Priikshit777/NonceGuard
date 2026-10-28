import React, { useState } from 'react';
import {
  NoisyLeakageDataset,
  NoisyLeakageSummaryRow
} from '../types';
import { EvidenceBadge } from './EvidenceBadge';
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
  Check,
  ShieldAlert
} from 'lucide-react';
import { MathView } from './MathView';

interface NoisyLeakageViewProps {
  noisyData: NoisyLeakageDataset | null;
}

export const NoisyLeakageView: React.FC<NoisyLeakageViewProps> = ({ noisyData }) => {
  const [selectedCondition, setSelectedCondition] = useState<string>('Low Noise (rho = 0.25)');
  const [copied, setCopied] = useState<boolean>(false);

  if (!noisyData) {
    return (
      <div className="section-noisy-leakage">
        <div className="alert-box alert-warning">
          <strong>Experimental Extension Not Found:</strong> The noisy leakage experimental dataset (<code>noisy_leakage.json</code>) was not detected.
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
    <div className="section-noisy-leakage" role="region" aria-label="Noisy Leakage Experimental Extension">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="measured_extension" size="sm" />
            <h2 className="section-title">Noisy Nonce Leakage Extension (Phase 3)</h2>
          </div>
          <span className="section-source-badge experimental">Experimental Extension · secp256k1</span>
        </div>
        <p className="section-description">
          Evaluation of variable-bound Kannan lattices under synthetic Gaussian timing noise inspired by Jančár et al. (Minerva, TCHES 2020).
        </p>
      </header>

      {/* Dedicated Comprehensive Protocol & Scope Disclosure Panel */}
      <div className="extension-scope-panel">
        <div className="panel-badge-row">
          <span className="protocol-badge">Experimental Study Protocol Disclosures</span>
          <EvidenceBadge tier="measured_extension" size="sm" />
        </div>

        <div className="disclosure-grid">
          <div className="disclosure-item">
            <span className="disc-title">1. Synthetic Timing Model</span>
            <p className="disc-text">
              Observations model scalar bit-length timing leakage via <MathView math="T_i = \text{base} + \text{iter\_time} \cdot B(k_i) + \varepsilon_i" /> where <MathView math="\varepsilon_i \sim \mathcal{N}(0, \sigma^2)" />. <strong>Physical oscilloscope or EM acquisitions were NOT performed.</strong>
            </p>
          </div>

          <div className="disclosure-item">
            <span className="disc-title">2. Minerva-Inspired Adaptation</span>
            <p className="disc-text">
              Leakage bounds are estimated using a custom Bayesian log-likelihood posterior adaptation with a 99.9% credible interval bound <MathView math="B_i = 2^{256 - l_i}" />, distinct from Minerva's rank-order statistics.
            </p>
          </div>

          <div className="disclosure-item">
            <span className="disc-title">3. Preselected-Candidate Study Design (Approach B)</span>
            <p className="disc-text">
              Each trial synthesizes candidate pools of <MathView math="N_{\text{pool}} = 50\text{--}54" /> signatures generated with short nonces (<MathView math="k < 2^{248}" />, true <MathView math="l \ge 8" /> bits), selecting the fastest 40–44 for lattice construction (2,060 signatures total across 40 trials). <strong>An unconstrained collection of ~25,000 random signatures was NOT simulated.</strong>
            </p>
          </div>

          <div className="disclosure-item">
            <span className="disc-title">4. Heuristic Margins & Non-guarantees</span>
            <p className="disc-text">
              Gaussian Heuristic gaps and LLL margins are heuristic indicators, not mathematical guarantees. In Challenging Noise (<MathView math="\rho_{\text{noise}} = 1.0" />), Trials 3 and 4 successfully recovered keys despite negative reduction margins via secondary reduced basis vectors.
            </p>
          </div>

          <div className="disclosure-item full-width-disc">
            <span className="disc-title">5. Bayesian Prior Mismatch Limitation</span>
            <p className="disc-text">
              The Bayesian estimator computes posterior bit-length distributions under the theoretical geometric prior for uniformly distributed nonces, <MathView math="P(B=b) = 2^{b-257}" />, where <MathView math="P(B=256) = 0.5" /> and short nonces are exponentially rare (<MathView math="P(B \le 248) \approx 2^{-8}" />). However, the experimental candidate pool was deliberately pre-filtered with 100% short nonces (<MathView math="k < 2^{248}" />, true <MathView math="l \ge 8" /> bits). Under noise, this prior mismatch exerts strong conservative shrinkage toward 256 bits, underestimating the true leakage. This theoretical prior mismatch is documented as an audited limitation of the synthetic study protocol without altering existing experimental results.
            </p>
          </div>
        </div>
      </div>

      {/* Experimental Summary Table across 4 Calibrated Profiles */}
      <div className="noisy-table-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">Calibrated Gaussian Noise Sensitivity Study (40 Trials Total)</h3>
          <span className="subsection-subtitle">10 independent deterministic seeds per noise condition</span>
        </div>

        <div className="table-responsive">
          <table className="data-table" aria-label="Noisy leakage results table">
            <thead>
              <tr>
                <th>Noise Condition</th>
                <th>Noise Ratio (<span className="math-var">ρ<sub>noise</sub> = σ / t<sub>iter</sub></span>)</th>
                <th>Jitter (<span className="math-var">σ</span>)</th>
                <th>Lattice Sigs (<span className="math-var">m</span>)</th>
                <th>Candidate Pool (<span className="math-var">N_pool</span>)</th>
                <th>Lattice Dim (<span className="math-var">D</span>)</th>
                <th>Verified Recoveries</th>
                <th>Wilson 95% CI</th>
                <th>Mean LLL Runtime</th>
                <th>Bound Sat.</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row, i) => {
                const isSelected = row.condition_name === selectedCondition;
                const isChallenging = row.noise_ratio >= 1.0;

                return (
                  <tr
                    key={`noisy-row-${i}`}
                    className={isSelected ? 'selected-row' : ''}
                    onClick={() => setSelectedCondition(row.condition_name)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${row.condition_name}: ${row.successes} of ${row.trials} recovered (${(row.success_rate * 100).toFixed(0)}%)`}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedCondition(row.condition_name); }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td><strong>{row.condition_name.replace('rho =', 'ρ_noise =')}</strong></td>
                    <td><span className="math-var">ρ<sub>noise</sub> = {row.noise_ratio.toFixed(2)}</span></td>
                    <td className="mono">{row.noise_sigma.toFixed(1)} µs</td>
                    <td>{row.selected_m}</td>
                    <td className="mono text-muted">{row.selected_m + 10}</td>
                    <td>{row.lattice_dim}</td>
                    <td>
                      <span className={`recovery-stat ${row.success_rate === 1.0 ? 'text-verified' : isChallenging ? 'text-amber' : ''}`}>
                        <strong>{row.successes} / {row.trials}</strong> ({(row.success_rate * 100).toFixed(0)}%)
                      </span>
                    </td>
                    <td>[{(row.wilson_ci_lower * 100).toFixed(1)}%, {(row.wilson_ci_upper * 100).toFixed(1)}%]</td>
                    <td className="mono">{row.mean_runtime_s.toFixed(3)} s</td>
                    <td className="mono text-verified">{(row.mean_bound_satisfaction_rate * 100).toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Condition Inspector */}
      {activeRow && (
        <div className="active-condition-callout">
          <div className="condition-callout-header">
            <div>
              <h4 className="condition-name-title">{activeRow.condition_name.replace('rho =', 'ρ_noise =')}</h4>
              <span className="condition-subtitle">Detailed condition audit & forensic analysis</span>
            </div>
            <span className={`condition-status-pill ${activeRow.success_rate === 1.0 ? 'pill-success' : 'pill-partial'}`}>
              {activeRow.successes} / {activeRow.trials} Recovered ({(activeRow.success_rate * 100).toFixed(0)}%)
            </span>
          </div>

          <div className="condition-metrics-grid">
            <div className="cond-metric">
              <span className="cm-label">Noise Ratio</span>
              <span className="cm-value">ρ<sub>noise</sub> = {activeRow.noise_ratio.toFixed(2)}</span>
              <span className="cm-note">σ = {activeRow.noise_sigma} µs, t_iter = 10.0 µs</span>
            </div>
            <div className="cond-metric">
              <span className="cm-label">Lattice Matrix</span>
              <span className="cm-value">Dim D = {activeRow.lattice_dim}</span>
              <span className="cm-note">{activeRow.selected_m} signatures + 2</span>
            </div>
            <div className="cond-metric">
              <span className="cm-label">Bound Satisfaction</span>
              <span className="cm-value highlight">{(activeRow.mean_bound_satisfaction_rate * 100).toFixed(1)}%</span>
              <span className="cm-note">Fraction where k_i &lt; B_i</span>
            </div>
            <div className="cond-metric">
              <span className="cm-label">Mean LLL Runtime</span>
              <span className="cm-value">{activeRow.mean_runtime_s.toFixed(3)} s</span>
              <span className="cm-note">Average per seed</span>
            </div>
          </div>

          <div className="forensic-insight-box">
            <Info size={15} className="insight-icon" />
            <p className="insight-text">
              {activeRow.noise_ratio === 0.0 && 'Zero-noise benchmark validating deterministic baseline recovery under ideal conditions (10/10 recovered).'}
              {activeRow.noise_ratio === 0.25 && 'Low-noise regime (σ = 2.5 µs). Sharp Gaussian likelihood dominates, sustaining 10/10 verified recoveries.'}
              {activeRow.noise_ratio === 0.50 && 'Moderate-noise regime (σ = 5.0 µs). Increasing signatures to m = 42 sustains 10/10 verified recoveries.'}
              {activeRow.noise_ratio === 1.00 && 'Challenging-noise regime (σ = 10.0 µs). Forensic CSV records show that all 4 failed trials had 100% bound satisfaction (44/44) and failed strictly due to negative reduction margins from conservative bound estimation.'}
            </p>
          </div>
        </div>
      )}

      {/* Reproducibility Command */}
      <div className="noisy-reproduce-bar">
        <div className="reproduce-label">
          <Terminal size={14} />
          <span>Reproduce 40-trial noisy leakage experiment:</span>
        </div>
        <div className="reproduce-input-row">
          <code className="reproduce-code">sage -python experiments/noisy_leakage/run_experiment.py</code>
          <button className="btn btn-secondary btn-sm" onClick={handleCopy}>
            {copied ? <Check size={13} color="var(--color-verified)" /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy Command'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  NoisyLeakageDataset,
  NoisyLeakageSummaryRow,
  ViewMode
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
  ShieldAlert,
  HelpCircle
} from 'lucide-react';
import { MathView } from './MathView';
import { VivaPrepPanel } from './VivaPrepPanel';
import { noisyLeakageVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

interface NoisyLeakageViewProps {
  noisyData: NoisyLeakageDataset | null;
  viewMode?: ViewMode;
}

export const NoisyLeakageView: React.FC<NoisyLeakageViewProps> = ({ noisyData, viewMode = 'guided' }) => {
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
    <div className={`section-noisy-leakage mode-${viewMode}`} role="region" aria-label="Noisy Timing Leakage Experimental Extension">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <span className="experimental-status-pill">Experimental · Partially Validated</span>
            <h2 className="section-title">Noisy Timing Leakage — Experimental Extension</h2>
          </div>
          <span className="section-source-badge experimental">Precomputed Experiment (40 Trials)</span>
        </div>
        <p className="section-description">
          Evaluation of variable-bound Kannan lattices under synthetic Gaussian timing noise inspired by Jančár et al. (Minerva, TCHES 2020). Recorded multi-trial results analyze how timing jitter impacts key recovery.
        </p>
      </header>

      {/* Guided Mode: 6 Key Questions */}
      {viewMode === 'guided' && (
        <div className="guided-noisy-narrative-card">
          <h3 className="guided-narrative-title">Research Walkthrough: Noisy Timing Leakage</h3>
          <div className="guided-qa-grid">
            <div className="guided-qa-item">
              <span className="guided-q-num">1</span>
              <div>
                <strong>What is timing leakage?</strong>
                <p>When scalar multiplication operations without constant-time masking finish earlier for nonces with leading zero bits, execution time leaks information about nonce bit length.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>Why does noise make leakage uncertain?</strong>
                <p>OS thread scheduling, cache misses, and measurement jitter add Gaussian noise to observed times, obscuring exact bit boundaries and introducing false candidates.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>How does the estimator infer nonce bounds?</strong>
                <p>A Bayesian posterior estimator computes probability distributions over nonce bit lengths and assigns conservative geometric bounds B_i for variable-bound Kannan lattices.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>What are the four recorded noise conditions?</strong>
                <p>Zero Noise (σ=0.0µs, ρ_noise=0.0), Low Noise (σ=1.25µs, ρ_noise=0.25), Medium Noise (σ=2.5µs, ρ_noise=0.50), and Challenging Noise (σ=5.0µs, ρ_noise=1.00).</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What were the verified recovery outcomes?</strong>
                <p>Across 40 recorded trials (10 per condition), 36 private keys were recovered with 100% public-key verification [d]G == Q (10/10 Zero, 10/10 Low, 9/10 Med, 7/10 Challenging).</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">6</span>
              <div>
                <strong>What are the key methodological limitations?</strong>
                <p>Physical hardware measurements were NOT taken. The study used preselected candidate pools (50-54 signatures) and a documented Bayesian prior mismatch, rather than sampling 25,000 random signatures.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scope and Transparency Disclosures */}
      <div className="extension-scope-panel">
        <div className="panel-badge-row">
          <span className="protocol-badge">Experimental Study Protocol Disclosures</span>
          <span className="precomputed-note">Precomputed dataset: experiments/results/noisy_leakage_summary.csv</span>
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
          <h3 className="subsection-title">Calibrated Gaussian Noise Sensitivity Study (40 Precomputed Trials)</h3>
          <span className="subsection-subtitle">10 independent deterministic seeds per noise condition (36/40 verified recoveries total)</span>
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
                      <span className={`pill-badge ${row.successes === row.trials ? 'pill-success' : 'pill-partial'}`}>
                        {row.successes}/{row.trials} ({(row.success_rate * 100).toFixed(0)}%)
                      </span>
                    </td>
                    <td className="mono text-muted">
                      [{(row.wilson_ci_lower * 100).toFixed(1)}%, {(row.wilson_ci_upper * 100).toFixed(1)}%]
                    </td>
                    <td className="mono">{row.mean_runtime_s.toFixed(3)}s</td>
                    <td>
                      <span className="sat-rate">{(row.mean_bound_satisfaction_rate * 100).toFixed(1)}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Condition Deep-Dive Card */}
      <div className="selected-condition-card">
        <div className="card-top-row">
          <div>
            <span className="eyebrow-tag">Inspecting Recorded Results</span>
            <h4 className="active-cond-name">{activeRow.condition_name.replace('rho =', 'ρ_noise =')}</h4>
          </div>
          <div className="cond-metrics-summary">
            <span className="metric-badge">
              <strong>{activeRow.successes} / {activeRow.trials}</strong> Recovered (100% [d]G == Q)
            </span>
            <span className="metric-badge mono">
              Mean Runtime: <strong>{activeRow.mean_runtime_s.toFixed(3)}s</strong>
            </span>
          </div>
        </div>

        <p className="cond-description">
          Under <span className="math-var">σ = {activeRow.noise_sigma.toFixed(2)} µs</span> jitter (<span className="math-var">ρ<sub>noise</sub> = {activeRow.noise_ratio.toFixed(2)}</span>), the Bayesian estimator selected the top <span className="math-var">m = {activeRow.selected_m}</span> ranked signatures from candidate pools of <span className="math-var">N<sub>pool</sub> = {activeRow.selected_m + 10}</span>.
          {activeRow.noise_ratio >= 1.0
            ? ' High timing noise resulted in 3 non-recoveries due to misranked nonces whose true bounds exceeded estimated limits.'
            : ' The estimator maintained high bound satisfaction rate, enabling reliable LLL reduction.'}
        </p>

        {/* Reproducibility Terminal Box */}
        <div className="terminal-fallback-box" style={{ marginTop: '16px' }}>
          <div className="terminal-label">Reproduce Precomputed 40-Trial Experiment in Terminal:</div>
          <div className="command-row">
            <code className="command-code">sage -python experiments/noisy_leakage/run_experiment.py</code>
            <button
              className="copy-command-btn"
              onClick={handleCopy}
              title="Copy reproduction command"
              aria-label="Copy reproduction command"
            >
              {copied ? <Check size={14} color="var(--color-verified)" /> : <Copy size={14} />}
            </button>
          </div>
        </div>
      </div>

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="noisy-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="Likelihood formulations, Bayesian posterior updates, and variable-bound lattice weighting."
          >
            <p>
              The timing model generates observations <MathView math="T_i = \text{base} + \text{iter\_time} \cdot b_i + \varepsilon_i" /> with <MathView math="\varepsilon_i \sim \mathcal{N}(0, \sigma^2)" />. Given <MathView math="T_i" />, the posterior probability for bit length <MathView math="b \in [1, 256]" /> is:
            </p>
            <div style={{ margin: '12px 0' }}>
              <MathView math="P(B_i = b \mid T_i) \propto \mathcal{N}(T_i \mid \text{base} + \text{iter\_time} \cdot b, \, \sigma^2) \cdot P(B_i = b)" block={true} />
            </div>
            <p>
              The 99.9% credible upper bound <MathView math="b_{\text{upper}}" /> determines the individual lattice weight <MathView math="W_i = \lfloor 2^{256} / 2^{256 - l_i} \rfloor" />.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View experimental details"
            description="Provenance, file hashes, and trial parameters for all 4 noise conditions."
          >
            <p>
              Source dataset: <code>experiments/results/noisy_leakage_runs.csv</code> (SHA-256: <code>{metadata.source_runs_sha256.substring(0, 16)}...</code>). Each row records random seed, true bit lengths, estimated bounds, reduction times, and cryptographic verification status.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Software modules in experiments/noisy_leakage/."
          >
            <p>
              The noisy leakage extension is implemented in:
              <br />• <code>model.py</code>: Synthetic timing generator with calibrated noise.
              <br />• <code>estimator.py</code>: Bayesian log-likelihood posterior calculator.
              <br />• <code>variable_lattice.py</code>: Generalized Kannan lattice with diagonal weights per observation.
              <br />• <code>run_experiment.py</code>: Multi-trial orchestrator executing all 40 runs.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Physical hardware scope, candidate filtering procedure, and prior mismatch."
          >
            <p>
              Physical oscilloscope acquisitions were not performed. The study used a pre-filtered pool of 50-54 signatures with short nonces rather than drawing ~25,000 unconstrained signatures, and a documented theoretical Bayesian prior mismatch exists between the candidate pool and the geometric prior.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="Noisy Timing Leakage"
        contextSubtitle="Explore timing noise and estimator assumptions"
        questions={noisyLeakageVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

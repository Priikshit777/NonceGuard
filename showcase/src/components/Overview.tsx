import React from 'react';
import {
  ShieldAlert,
  Binary,
  CheckCircle2,
  Cpu,
  Layers,
  KeyRound,
  Terminal,
  LayoutGrid,
  Scale,
  Workflow
} from 'lucide-react';
import { Phase2AFullDataset, Phase2BPilotDataset } from '../types';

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
    <div className="section-overview">
      {/* Scope Box */}
      <div className="scope-box">
        <div className="scope-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ShieldAlert size={18} color="#f59e0b" />
            Cryptographic Scope & Integrity Boundaries
          </span>
          <span className="scope-badge-noise">noise: not implemented</span>
        </div>
        <p>
          <strong>Synthetic Data Only:</strong> All experiments evaluate synthetic ECDSA keys and signatures generated on standard <code>secp256k1</code> curve parameters. No real user keys, live funds, or network data were accessed or evaluated.
        </p>
        <p style={{ marginTop: '6px' }}>
          <strong>Configuration-Specific Empirical Results:</strong> Results represent deterministic executions under controlled Most Significant Bit (MSB) leakage and tested lattice reduction configurations (Kannan embedding, LLL, BKZ-10, BKZ-20). They do not imply universal cryptographic hardness or vulnerability under arbitrary settings.
        </p>
        <p style={{ marginTop: '6px' }}>
          <strong>Noisy Leakage:</strong> Noisy nonce leakage has <em>not</em> been experimentally implemented in this research.
        </p>
      </div>

      {/* Abstract & Research Question */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Binary size={18} color="var(--accent-cyan)" />
            Research Question & Methodology
          </span>
          <span className="brand-badge">secp256k1 · HNP · Kannan Embedding</span>
        </div>
        <p style={{ fontSize: '14px', color: '#e2e8f0', marginBottom: '14px', lineHeight: '1.6' }}>
          <strong>Core Research Question:</strong> Under what precise empirical combinations of known Most Significant Nonce Bits (<span className="math-var">l</span>) and signature counts (<span className="math-var">m</span>) can an ECDSA private key on <code>secp256k1</code> be recovered using polynomial-time lattice reduction algorithms, and how accurately do the Gaussian Heuristic and reduction quality models predict the empirical recovery boundary?
        </p>

        <div style={{ background: '#0b1119', padding: '14px 18px', borderRadius: '6px', border: '1px solid #1f2b3e', marginBottom: '16px' }}>
          <div style={{ color: '#38bdf8', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Layers size={14} />
            Experimental Pipeline in 5 Formal Stages
          </div>
          <ol style={{ paddingLeft: '18px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.7' }}>
            <li>Generate synthetic keypair (<span className="math-var">d</span>, <span className="math-var">Q = dG</span>) and <span className="math-var">m</span> valid ECDSA signatures (<span className="math-var">r<sub>i</sub></span>, <span className="math-var">s<sub>i</sub></span>) on <code>secp256k1</code>.</li>
            <li>Simulate controlled MSB leakage by providing the exact leading <span className="math-var">l</span> bits of each ephemeral nonce <span className="math-var">k<sub>i</sub></span>.</li>
            <li>Algebraically transform the leakage into Hidden Number Problem (HNP) equations modulo group order <span className="math-var">n</span>.</li>
            <li>Embed the HNP inequalities into an (<span className="math-var">m</span> + 2) × (<span className="math-var">m</span> + 2) Kannan lattice matrix scaled by diagonal weights 2<sup><span className="math-var">l</span></sup>.</li>
            <li>Execute lattice reduction (LLL or BKZ) and accept key recovery if and only if [<span className="math-var">d</span>]<span className="math-var">G</span> == <span className="math-var">Q</span>.</li>
          </ol>
        </div>

        {/* Quick Launch Buttons */}
        {onNavigate && (
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px solid var(--border-dim)' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('demo')} style={{ padding: '8px 14px' }}>
              <Terminal size={14} />
              Run Live Attack Demo (Tab 5) →
            </button>
            <button className="btn" onClick={() => onNavigate('phase2a')} style={{ padding: '8px 14px' }}>
              <LayoutGrid size={14} />
              Explore Phase 2A Heatmap →
            </button>
            <button className="btn" onClick={() => onNavigate('phase2b')} style={{ padding: '8px 14px' }}>
              <Scale size={14} />
              Compare LLL vs BKZ →
            </button>
            <button className="btn" onClick={() => onNavigate('pipeline')} style={{ padding: '8px 14px' }}>
              <Workflow size={14} />
              Inspect Attack Pipeline →
            </button>
          </div>
        )}
      </div>

      {/* Headline Metric Cards with Strict Denominators */}
      <div className="metrics-grid">
        {/* Metric 1 */}
        <div
          className="metric-card metric-card-runs card-accent-cyan"
          onClick={() => onNavigate?.('phase2a')}
          style={{ cursor: onNavigate ? 'pointer' : 'default' }}
          title="Click to explore Phase 2A Grid"
        >
          <div className="metric-header">
            <div className="metric-label">
              <Layers size={13} className="metric-icon" color="var(--accent-cyan)" />
              Phase 2A Full Grid Runs
            </div>
            <div className="tooltip-trigger" tabIndex={0} aria-label="Metric Information">
              <span style={{ fontSize: '11px', color: 'var(--text-dim)', border: '1px solid var(--border-dim)', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
              <div className="tooltip-box">
                <strong>Phase 2A Grid Scope:</strong> 5×5 parameter matrix across leakage depths (<span className="math-var">l</span> ∈ {'{3,4,5,6,8}'}) and signature counts (<span className="math-var">m</span> ∈ {'{10,20,30,40,50}'}) with 10 deterministic seeds per cell under standard LLL.
              </div>
            </div>
          </div>
          <div className="metric-value">{p2aTotalRuns}</div>
          <div className="metric-denom">Denominator: 5×5 grid × 10 seeds (uniform)</div>
          <div className="metric-note" style={{ color: 'var(--accent-cyan)' }}>Algorithm: LLL (SageMath / fpylll) →</div>
        </div>

        {/* Metric 2 */}
        <div
          className="metric-card metric-card-recoveries card-accent-amber"
          onClick={() => onNavigate?.('phase2a')}
          style={{ cursor: onNavigate ? 'pointer' : 'default' }}
          title="Click to inspect Phase 2A recoveries"
        >
          <div className="metric-header">
            <div className="metric-label">
              <KeyRound size={13} className="metric-icon" color="#fbbf24" />
              Phase 2A Verified Recoveries
            </div>
            <div className="tooltip-trigger" tabIndex={0} aria-label="Metric Information">
              <span style={{ fontSize: '11px', color: 'var(--text-dim)', border: '1px solid var(--border-dim)', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
              <div className="tooltip-box">
                <strong>Sharp Recovery Boundary:</strong> 8.8% overall recovery under LLL. Zero recoveries observed below <span className="math-var">l</span> = 6; rapid onset at <span className="math-var">l</span> = 6 (20% at <span className="math-var">m</span> = 50); full 100% saturation at <span className="math-var">l</span> = 8, <span className="math-var">m</span> ≥ 40.
              </div>
            </div>
          </div>
          <div className="metric-value">{p2aRecoveries} <span style={{ fontSize: '14px', color: '#94a3b8' }}>/ {p2aTotalRuns}</span></div>
          <div className="metric-denom">Overall Recovery Rate: {(p2aRecoveries / p2aTotalRuns * 100).toFixed(1)}%</div>
          <div className="metric-note" style={{ color: '#fbbf24' }}>Zero recoveries at <span className="math-var">l</span> ≤ 5; 10/10 at <span className="math-var">l</span> = 8, <span className="math-var">m</span> ≥ 40 →</div>
        </div>

        {/* Metric 3 */}
        <div
          className="metric-card metric-card-pilot card-accent-purple"
          onClick={() => onNavigate?.('phase2b')}
          style={{ cursor: onNavigate ? 'pointer' : 'default' }}
          title="Click to compare LLL vs BKZ pilot"
        >
          <div className="metric-header">
            <div className="metric-label">
              <Cpu size={13} className="metric-icon" color="#c084fc" />
              Phase 2B Pilot Reduction Runs
            </div>
            <div className="tooltip-trigger" tabIndex={0} aria-label="Metric Information">
              <span style={{ fontSize: '11px', color: 'var(--text-dim)', border: '1px solid var(--border-dim)', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
              <div className="tooltip-box">
                <strong>Algorithmic Comparison:</strong> Evaluates 69 paired problem instances comparing LLL, BKZ-10, and BKZ-20. BKZ-20 demonstrates +50.7% empirical recovery advantage over LLL in the transition boundary.
              </div>
            </div>
          </div>
          <div className="metric-value">{p2bTotalRuns}</div>
          <div className="metric-denom">Evaluated across {p2bPairedInstances} paired instances</div>
          <div className="metric-note" style={{ color: '#c084fc' }}>Algorithms: LLL, BKZ-10, BKZ-20 →</div>
        </div>

        {/* Metric 4 */}
        <div
          className="metric-card metric-card-verify card-accent-emerald"
          onClick={() => onNavigate?.('demo')}
          style={{ cursor: onNavigate ? 'pointer' : 'default' }}
          title="Click to run live cryptographic demonstration"
        >
          <div className="metric-header">
            <div className="metric-label">
              <CheckCircle2 size={13} className="metric-icon" color="var(--accent-emerald)" />
              Cryptographic Verification
            </div>
            <div className="tooltip-trigger" tabIndex={0} aria-label="Metric Information">
              <span style={{ fontSize: '11px', color: 'var(--text-dim)', border: '1px solid var(--border-dim)', borderRadius: '50%', width: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
              <div className="tooltip-box">
                <strong>Ground-Truth Guarantee:</strong> 100% of reported private key recoveries have been mathematically verified against public keys via [<span className="math-var">d</span>]<span className="math-var">G</span> == <span className="math-var">Q</span>. Zero heuristic or vector-only claims.
              </div>
            </div>
          </div>
          <div className="metric-value" style={{ color: 'var(--accent-emerald)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={22} color="var(--accent-emerald)" />
            100%
          </div>
          <div className="metric-denom">Ground truth: [<span className="math-var">d</span>]<span className="math-var">G</span> == <span className="math-var">Q</span> verified</div>
          <div className="metric-note">Test Live in Demo Launcher (Tab 5) →</div>
        </div>
      </div>


      {/* Provenance note */}
      {phase2aData && (
        <div className="provenance-bar">
          <span>Source: <code>{phase2aData.metadata.source_path}</code></span>
          <span>SHA-256: <code>{phase2aData.metadata.source_sha256.substring(0, 16)}...</code></span>
          <span>Generated: <code>{phase2aData.metadata.generation_time_utc.replace('T', ' ').substring(0, 19)} UTC</code></span>
        </div>
      )}
    </div>
  );
};


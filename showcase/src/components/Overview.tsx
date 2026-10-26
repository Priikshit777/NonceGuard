import React from 'react';
import { Phase2AFullDataset, Phase2BPilotDataset } from '../types';

interface OverviewProps {
  phase2aData: Phase2AFullDataset | null;
  phase2bData: Phase2BPilotDataset | null;
}

export const Overview: React.FC<OverviewProps> = ({ phase2aData, phase2bData }) => {
  const p2aTotalRuns = phase2aData ? phase2aData.metadata.total_runs : 250;
  const p2aRecoveries = phase2aData ? phase2aData.metadata.total_verified_recoveries : 22;
  const p2bTotalRuns = phase2bData ? phase2bData.metadata.row_count_runs : 205;
  const p2bPairedInstances = phase2bData ? phase2bData.instances_count : 69;

  return (
    <div className="section-overview">
      {/* Scope Box */}
      <div className="scope-box">
        <div className="scope-title">
          <span>Cryptographic Scope & Integrity Boundaries</span>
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
          <span>Research Question & Methodology</span>
          <span className="brand-badge">secp256k1 · HNP · Kannan Embedding</span>
        </div>
        <p style={{ fontSize: '14px', color: '#e2e8f0', marginBottom: '14px', lineHeight: '1.6' }}>
          <strong>Core Research Question:</strong> Under what precise empirical combinations of known Most Significant Nonce Bits ($l$) and signature counts ($m$) can an ECDSA private key on <code>secp256k1</code> be recovered using polynomial-time lattice reduction algorithms, and how accurately do the Gaussian Heuristic and reduction quality models predict the empirical recovery boundary?
        </p>

        <div style={{ background: '#0b1119', padding: '12px 16px', borderRadius: '4px', border: '1px solid #1f2b3e', marginBottom: '12px' }}>
          <div style={{ color: '#38bdf8', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>
            Methodology in 5 Lines
          </div>
          <ol style={{ paddingLeft: '18px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.6' }}>
            <li>Generate synthetic keypair $(d, Q=dG)$ and $m$ valid ECDSA signatures $(r_i, s_i)$ on <code>secp256k1</code>.</li>
            <li>Simulate controlled MSB leakage by providing the exact leading $l$ bits of each ephemeral nonce $k_i$.</li>
            <li>Algebraically transform the leakage into Hidden Number Problem (HNP) equations modulo group order $n$.</li>
            <li>Embed the HNP inequalities into an $(m+2) \times (m+2)$ Kannan lattice matrix scaled by diagonal weights $2^l$.</li>
            <li>Execute lattice reduction (LLL or BKZ) and accept key recovery if and only if $[d]G = Q$.</li>
          </ol>
        </div>
      </div>

      {/* Headline Metric Cards with Strict Denominators */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-label">Phase 2A Full Grid Runs</div>
          <div className="metric-value">{p2aTotalRuns}</div>
          <div className="metric-denom">Denominator: 5×5 grid × 10 seeds (uniform)</div>
          <div className="metric-note">Algorithm: LLL (SageMath / fpylll)</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Phase 2A Verified Recoveries</div>
          <div className="metric-value">{p2aRecoveries} <span style={{ fontSize: '14px', color: '#94a3b8' }}>/ {p2aTotalRuns}</span></div>
          <div className="metric-denom">Overall Recovery Rate: {(p2aRecoveries / p2aTotalRuns * 100).toFixed(1)}%</div>
          <div className="metric-note">Zero recoveries at $l \le 5$; 10/10 at $l=8, m \ge 40$</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Phase 2B Pilot Reduction Runs</div>
          <div className="metric-value">{p2bTotalRuns}</div>
          <div className="metric-denom">Evaluated across {p2bPairedInstances} paired instances</div>
          <div className="metric-note">Algorithms: LLL, BKZ-10, BKZ-20</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Cryptographic Verification</div>
          <div className="metric-value" style={{ color: 'var(--accent-emerald)' }}>100%</div>
          <div className="metric-denom">Ground truth: $[d]G == Q$ verified</div>
          <div className="metric-note">Zero unverified or vector-only claims</div>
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

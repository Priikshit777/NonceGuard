import React from 'react';

export const Limitations: React.FC = () => {
  return (
    <div className="section-limitations">
      <div className="card">
        <div className="card-title">
          <span>Reproducibility, Research Integrity & Scientific Limitations</span>
          <span className="card-subtitle">Verified Environment & Frozen Commit</span>
        </div>

        {/* Research Integrity Note */}
        <div className="alert-box alert-info" style={{ marginBottom: '20px' }}>
          <strong style={{ color: '#fff', fontSize: '13px' }}>Research Integrity Standard:</strong>
          <p style={{ marginTop: '4px' }}>
            All headline numbers, recovery percentages, confidence intervals, and runtime distributions displayed in this showcase are derived strictly from SHA-256 verified experimental result CSV files. No synthetic simulation, extrapolated data points, or unverified claims are presented. The title of the wider research area mentions noise, but noisy leakage was not experimentally evaluated and is explicitly identified as unaddressed future work.
          </p>
        </div>

        {/* Reproducibility Metadata Table */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', marginBottom: '8px' }}>
            Verified Reproduction Environment
          </div>
          <table className="data-table">
            <tbody>
              <tr>
                <td style={{ width: '220px' }}><strong>Git Frozen Tag</strong></td>
                <td><code>viva-freeze</code></td>
              </tr>
              <tr>
                <td><strong>Frozen Commit SHA</strong></td>
                <td><code>6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf</code></td>
              </tr>
              <tr>
                <td><strong>Active Showcase Branch</strong></td>
                <td><code>showcase</code> (strictly non-invasive, 0 edits to research core)</td>
              </tr>
              <tr>
                <td><strong>Python / SageMath Version</strong></td>
                <td>SageMath 10.9+ with Python 3.12+ (Apple Silicon macOS supported)</td>
              </tr>
              <tr>
                <td><strong>Lattice Reduction Engine</strong></td>
                <td><code>fpylll</code> 0.6.4+ (FPLLL backend)</td>
              </tr>
              <tr>
                <td><strong>Target Elliptic Curve</strong></td>
                <td><code>secp256k1</code> (256-bit prime group order <span className="math-var">n</span>)</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Exact Commands */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', marginBottom: '8px' }}>
            Exact Verification & Execution Commands
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            <div style={{ background: '#0b1119', border: '1px solid #1f2b3e', padding: '12px', borderRadius: '4px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Run Regression Test Suite</div>
              <pre style={{ margin: '6px 0', color: '#38bdf8', fontSize: '12px' }}><code>sage -python -m pytest</code></pre>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>12 tests covering ECDSA, HNP, leakage, and regression.</div>
            </div>

            <div style={{ background: '#0b1119', border: '1px solid #1f2b3e', padding: '12px', borderRadius: '4px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Run Deterministic CLI Demo</div>
              <pre style={{ margin: '6px 0', color: '#38bdf8', fontSize: '12px' }}><code>sage -python experiments/demo/run_demo.py</code></pre>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Executes 2 cases (positive margin and negative gap) in &lt; 3.0s.</div>
            </div>

            <div style={{ background: '#0b1119', border: '1px solid #1f2b3e', padding: '12px', borderRadius: '4px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Rebuild Derived Datasets</div>
              <pre style={{ margin: '6px 0', color: '#38bdf8', fontSize: '12px' }}><code>python3 showcase/scripts/build_data.py</code></pre>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Computes SHA-256 hashes and refreshes public JSON datasets.</div>
            </div>
          </div>
        </div>

        {/* Limitations Supported by Evidence */}
        <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', marginBottom: '8px' }}>
          Identified Scientific Limitations
        </div>
        <ul style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.7' }}>
          <li>
            <strong>Synthetic Data Only:</strong> Keypairs and nonces are pseudo-randomly generated from system entropy. Real-world implementations may exhibit complex side-channel variations or structured flaws not captured by clean truncation.
          </li>
          <li>
            <strong>MSB Truncation Only:</strong> All experiments evaluated Most Significant Bit (MSB) leakage. Least Significant Bit (LSB) or arbitrary bit leakage involves altered coefficient scalings not benchmarked in Phase 2A/2B.
          </li>
          <li>
            <strong>No Noisy Leakage Evaluation:</strong> In physical side-channel analysis, measurements frequently contain bit-flip noise. Noise models were not implemented or benchmarked in this project.
          </li>
          <li>
            <strong>Pilot Sample Size Caveats:</strong> Phase 2B pilot experiments utilized small sample sizes (<span className="math-var">n</span> = 10 for <span className="math-var">l</span> = 8; <span className="math-var">n</span> = 3 to 5 for <span className="math-var">l</span> ∈ [4, 5, 6]). These provide empirical evidence of BKZ-20 advantage over LLL, but must not be interpreted as universal statistical guarantees.
          </li>
          <li>
            <strong>Heuristic Predictor Boundary:</strong> The Gaussian Heuristic is a volume-based statistical estimator for random lattices; it does not constitute a mathematical proof of recovery or failure for any specific deterministic lattice.
          </li>
          <li>
            <strong>No Claim of ECDSA Vulnerability:</strong> Properly implemented ECDSA using cryptographically secure, uniform, uncompromised nonces (e.g. RFC 6979) remains secure against Hidden Number Problem lattice reduction attacks.
          </li>
        </ul>


        {/* Provenance bar */}
        <div className="provenance-bar">
          <span>Integrity Check: <code>git diff --stat viva-freeze -- src tests docs experiments scripts</code> = 0 lines</span>
          <span>Status: <strong>FROZEN FOR VIVA (Thu 29 Oct 2026)</strong></span>
        </div>
      </div>
    </div>
  );
};

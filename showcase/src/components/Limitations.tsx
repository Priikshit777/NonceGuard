import React, { useState } from 'react';
import { BookOpen, ShieldCheck, Terminal, Copy, Check, ChevronDown, ChevronUp, AlertCircle, Cpu } from 'lucide-react';

interface ConceptDefinition {
  id: string;
  term: string;
  symbol?: string;
  summary: string;
  detail: string;
  mathFormula?: string;
}

const CONCEPTS: ConceptDefinition[] = [
  {
    id: 'gh-gap',
    term: 'Gaussian Heuristic Gap',
    symbol: 'Δ_GH',
    summary: 'Predictive gap between Gaussian expected shortest vector and target embedding norm.',
    detail: 'Defined as Δ_GH = log2(GH(L)) − log2(||v||). When positive (Δ_GH > 0), the target vector v encoding the secret key is asymptotically shorter than the expected shortest non-zero vector in a random lattice of the same determinant, making lattice recovery feasible.',
    mathFormula: 'GH(\\mathcal{L}) = \\frac{1}{\\sqrt{\\pi}} \\cdot \\Gamma\\left(\\frac{D}{2} + 1\\right)^{1/D} \\cdot \\det(\\mathcal{L})^{1/D}'
  },
  {
    id: 'lll-margin',
    term: 'LLL Approximation Margin',
    symbol: 'Margin_LLL',
    summary: 'Penalized gap accounting for LLL exponential approximation factor α ≈ 1.02^D.',
    detail: 'Accounts for the polynomial-time approximation guarantee of LLL. Since LLL guarantees finding a vector within α ≈ 1.02^D of the true shortest vector, a positive margin (Margin > 0) indicates that LLL is theoretically capable of isolating the target vector without requiring BKZ.',
    mathFormula: '\\text{Margin} = \\Delta_{GH} - D \\cdot \\log_2(1.02)'
  },
  {
    id: 'lattice-dim',
    term: 'Kannan Lattice Dimension',
    symbol: 'D = m + 2',
    summary: 'Dimension of the full Kannan embedding matrix for m signatures.',
    detail: 'For m signatures, the Kannan embedding matrix contains m equations for modular relations, 1 row for the secret key scaling d, and 1 row for the homogenizing offset vector (−N), yielding an exact dimension D = m + 2.',
    mathFormula: 'D = m + 2 \\quad (\\text{vs } m + 1 \\text{ in CVP formulations})'
  },
  {
    id: 'msb-leakage',
    term: 'MSB Nonce Truncation',
    symbol: 'l \\in \\{3, 4, 5, 6, 8\\}',
    summary: 'Clean knowledge of the most significant bits of each per-signature ephemeral nonce k.',
    detail: 'The ephemeral nonce satisfies k = (msb << shift) + k_lsb, where k_lsb ∈ [0, 2^(256−l) − 1]. NonceGuard centers the error around 0 by subtracting B/2 = 2^(256−l−1), minimizing the norm of the embedded target vector.',
    mathFormula: 'e_i = k_i \\pmod{2^{256-l}} - 2^{256-l-1}, \\quad |e_i| \\le 2^{256-l-1}'
  },
  {
    id: 'hnp',
    term: 'Hidden Number Problem (HNP)',
    symbol: 't_i - \\alpha_i d \\equiv e_i \\pmod N',
    summary: 'Boneh-Venkatesan problem formulation translating ECDSA signatures into lattice relations.',
    detail: 'Using the ECDSA relation s_i ≡ k_i^(-1)(z_i + r_i d) mod N, one derives α_i ≡ s_i^(-1) r_i mod N and t_i ≡ (known_k_i − s_i^(-1) z_i + B/2) mod N, turning nonce leakage into a system of bounded-distance modular equations.',
    mathFormula: '\\alpha_i \\cdot d - e_i \\equiv u_i \\pmod N'
  },
  {
    id: 'bkz-block',
    term: 'BKZ Block Size',
    symbol: 'β \\in \\{10, 20\\}',
    summary: 'Block size parameter in the Block Korkine-Zolotarev lattice reduction hierarchy.',
    detail: 'BKZ-β runs SVP reduction on local projected sublattices of dimension β. As β increases, the Hermite factor decreases (stronger basis quality), but runtime scales exponentially with β. NonceGuard evaluates β=10 and β=20 against LLL (β=2).',
    mathFormula: '\\delta_{\\beta} = \\left(\\frac{\\beta}{2\\pi e} (\\pi \\beta)^{1/\\beta}\\right)^{1/(2(\\beta-1))}'
  },
  {
    id: 'noisy-leakage',
    term: 'Noisy Leakage Unaddressed',
    symbol: 'noise: not implemented',
    summary: 'Physical side channels frequently contain bit errors; noisy HNP was not implemented.',
    detail: 'Real physical electromagnetic or power side-channel traces often contain measurement inaccuracies and bit flips. NonceGuard experiments exclusively evaluated exact, noiseless MSB truncation. Noisy HNP algorithms (e.g. BPV or Bleichenbacher Fourier methods) were not implemented.',
    mathFormula: '\\text{Status: Frozen viva baseline without noise}'
  },
  {
    id: 'synthetic-scope',
    term: 'Synthetic secp256k1 Scope',
    symbol: 'secp256k1',
    summary: 'Evaluations use synthetic pseudo-random keys and signatures, not production key material.',
    detail: 'All signing operations and keys are synthetically generated according to SEC 2 specifications using system entropy. Ground truth keys d are verified exclusively via the public key relation [d]G == Q, with zero real-world blockchain wallets targeted or compromised.',
    mathFormula: '[d]G = Q \\in E(\\mathbb{F}_p)'
  }
];

export const Limitations: React.FC = () => {
  const [expandedConcept, setExpandedConcept] = useState<string | null>('gh-gap');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 2000);
    });
  };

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

        {/* Interactive Cryptographic Concepts Explorer */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={16} color="var(--accent-cyan)" />
              Interactive Cryptographic Concept Explorer
            </div>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              Click concept to view mathematical definitions
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {CONCEPTS.map(c => {
              const isExpanded = expandedConcept === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => setExpandedConcept(isExpanded ? null : c.id)}
                  style={{
                    background: isExpanded ? 'rgba(6, 182, 212, 0.08)' : 'var(--bg-card)',
                    border: `1px solid ${isExpanded ? 'var(--accent-cyan)' : 'var(--border-dim)'}`,
                    borderRadius: '6px',
                    padding: '14px',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                    boxShadow: isExpanded ? '0 4px 16px rgba(6, 182, 212, 0.15)' : undefined
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong style={{ color: '#fff', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {c.term}
                    </strong>
                    {c.symbol && (
                      <span className="status-tag" style={{ fontSize: '10px', padding: '2px 6px', color: 'var(--accent-cyan)' }}>
                        {c.symbol}
                      </span>
                    )}
                  </div>

                  <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: '1.45', margin: 0 }}>
                    {c.summary}
                  </p>

                  {isExpanded && (
                    <div className="animate-fade-in" style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid var(--border-dim)', fontSize: '11.5px', color: '#cbd5e1', lineHeight: '1.5' }}>
                      <p>{c.detail}</p>
                      {c.mathFormula && (
                        <div className="math-formula-box" style={{ margin: '8px 0 0 0', fontSize: '11.5px' }}>
                          <code>{c.mathFormula}</code>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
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

        {/* Exact Commands with Click-to-Copy */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', marginBottom: '8px' }}>
            Exact Verification & Execution Commands
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {/* Command 1: Pytest */}
            <div style={{ background: '#0b1119', border: '1px solid #1f2b3e', padding: '14px', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Run Regression Test Suite</span>
                <button
                  className="btn"
                  onClick={() => copyToClipboard('sage -python -m pytest', 'pytest')}
                  style={{ padding: '2px 8px', fontSize: '10px' }}
                >
                  {copiedCmd === 'pytest' ? <Check size={12} color="var(--accent-emerald)" /> : <Copy size={12} />}
                  {copiedCmd === 'pytest' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: '8px 0', color: '#38bdf8', fontSize: '12px' }}><code>sage -python -m pytest</code></pre>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>12 tests covering ECDSA, HNP, leakage, and regression.</div>
            </div>

            {/* Command 2: Demo */}
            <div style={{ background: '#0b1119', border: '1px solid #1f2b3e', padding: '14px', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Run Deterministic CLI Demo</span>
                <button
                  className="btn"
                  onClick={() => copyToClipboard('sage -python experiments/demo/run_demo.py', 'demo')}
                  style={{ padding: '2px 8px', fontSize: '10px' }}
                >
                  {copiedCmd === 'demo' ? <Check size={12} color="var(--accent-emerald)" /> : <Copy size={12} />}
                  {copiedCmd === 'demo' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: '8px 0', color: '#38bdf8', fontSize: '12px' }}><code>sage -python experiments/demo/run_demo.py</code></pre>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Executes 2 cases (positive margin and negative gap) in &lt; 3.0s.</div>
            </div>

            {/* Command 3: Build Data */}
            <div style={{ background: '#0b1119', border: '1px solid #1f2b3e', padding: '14px', borderRadius: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Rebuild Derived Datasets</span>
                <button
                  className="btn"
                  onClick={() => copyToClipboard('python3 showcase/scripts/build_data.py', 'build')}
                  style={{ padding: '2px 8px', fontSize: '10px' }}
                >
                  {copiedCmd === 'build' ? <Check size={12} color="var(--accent-emerald)" /> : <Copy size={12} />}
                  {copiedCmd === 'build' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: '8px 0', color: '#38bdf8', fontSize: '12px' }}><code>python3 showcase/scripts/build_data.py</code></pre>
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


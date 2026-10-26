import React from 'react';

export const PipelineExplainer: React.FC = () => {
  return (
    <div className="section-pipeline">
      <div className="card">
        <div className="card-title">
          <span>Cryptographic Attack Pipeline</span>
          <span className="card-subtitle">Algebraic HNP Transformation & Kannan Lattice Embedding</span>
        </div>

        <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '20px' }}>
          This diagram outlines the complete algebraic and geometric recovery pipeline matching the validated implementation in <code>src/</code> and documentation in <code>docs/HNP_DERIVATION.md</code> and <code>docs/LATTICE_CONSTRUCTION.md</code>.
        </p>

        {/* Step-by-Step Flow */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {/* Step 1 */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px' }}>
            <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              Step 1 · Synthetic Signatures
            </div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              ECDSA Signing on secp256k1
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              For message hashes $z_i$, signatures $(r_i, s_i)$ satisfy:
              <pre style={{ margin: '8px 0', padding: '6px', background: '#0a0e14', borderRadius: '3px', color: '#38bdf8' }}>
                s_i * k_i ≡ z_i + r_i * d (mod n)
              </pre>
              where $k_i$ is an ephemeral nonce and $d$ is the unknown private scalar.
            </div>
          </div>

          {/* Step 2 */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px' }}>
            <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              Step 2 · Controlled Leakage
            </div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              MSB Nonce Decomposition
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Top $l$ bits $a_i$ of each nonce $k_i$ are provided, decomposing the nonce as:
              <pre style={{ margin: '8px 0', padding: '6px', background: '#0a0e14', borderRadius: '3px', color: '#38bdf8' }}>
                k_i = 2^(256-l)*a_i + b_i
              </pre>
              where $b_i$ is strictly bounded by $|b_i| &lt; 2^(256-l).
            </div>
          </div>

          {/* Step 3 */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px' }}>
            <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              Step 3 · HNP Transformation
            </div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              Hidden Number Problem
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Multiplying by $s_i^{-1} \pmod n$ yields the standard HNP relation:
              <pre style={{ margin: '8px 0', padding: '6px', background: '#0a0e14', borderRadius: '3px', color: '#38bdf8' }}>
                t_i * d - u_i ≡ b_i (mod n)
              </pre>
              where $t_i = r_i s_i^{-1}$ and $u_i = 2^(256-l)*a_i - z_i s_i^{-1} (mod n).
            </div>
          </div>

          {/* Step 4 */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px' }}>
            <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              Step 4 · Kannan Embedding
            </div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              Lattice Matrix Construction
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              An $(m+2) \times (m+2)$ basis matrix $M$ is formed with diagonal weights $2^l$. The target vector is:
              <pre style={{ margin: '8px 0', padding: '6px', background: '#0a0e14', borderRadius: '3px', color: '#38bdf8' }}>
                v = (-b_1*2^l, ..., d, 2^256)
              </pre>
              with expected Euclidean norm ||v||_2 ≈ sqrt(m+2) · 2^256.
            </div>
          </div>

          {/* Step 5 */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px' }}>
            <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              Step 5 · Basis Reduction
            </div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              LLL / BKZ Reduction
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Lattice reduction algorithms output a reduced basis whose shortest vectors are scanned for candidates:
              <pre style={{ margin: '8px 0', padding: '6px', background: '#0a0e14', borderRadius: '3px', color: '#38bdf8' }}>
                ± v_(m+1) = d_(cand)
              </pre>
              Targeting the private scalar directly from column $m+1$.
            </div>
          </div>

          {/* Step 6 */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px' }}>
            <div style={{ color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>
              Step 6 · Cryptographic Verification
            </div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>
              Independent Ground-Truth Check
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Candidate scalars are multiplied by curve base generator $G$:
              <pre style={{ margin: '8px 0', padding: '6px', background: '#0a0e14', borderRadius: '3px', color: '#34d399' }}>
                [d_(cand)] * G == Q
              </pre>
              Accepted if and only if the equality holds exactly.
            </div>
          </div>
        </div>

        {/* Provenance note */}
        <div className="provenance-bar">
          <span>Formal Derivations: <code>docs/HNP_DERIVATION.md</code> & <code>docs/LATTICE_CONSTRUCTION.md</code></span>
          <span>Curve Parameters: <code>secp256k1 (256-bit order n)</code></span>
        </div>
      </div>
    </div>
  );
};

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
              For message hashes <span className="math-var">z<sub>i</sub></span>, signatures (<span className="math-var">r<sub>i</sub></span>, <span className="math-var">s<sub>i</sub></span>) satisfy:
              <div className="math-formula-box">
                s<sub>i</sub> · k<sub>i</sub> ≡ z<sub>i</sub> + r<sub>i</sub> · d (mod n)
              </div>
              where <span className="math-var">k<sub>i</sub></span> is an ephemeral nonce and <span className="math-var">d</span> is the unknown private scalar.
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
              Top <span className="math-var">l</span> bits <span className="math-var">a<sub>i</sub></span> of each nonce <span className="math-var">k<sub>i</sub></span> are provided, decomposing the nonce as:
              <div className="math-formula-box">
                k<sub>i</sub> = 2<sup>256−l</sup> · a<sub>i</sub> + b<sub>i</sub>
              </div>
              where <span className="math-var">b<sub>i</sub></span> is strictly bounded: |<span className="math-var">b<sub>i</sub></span>| &lt; 2<sup>256−<span className="math-var">l</span></sup>.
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
              Multiplying by <span className="math-var">s<sub>i</sub><sup>−1</sup></span> (mod <span className="math-var">n</span>) yields the standard HNP relation:
              <div className="math-formula-box">
                t<sub>i</sub> · d − u<sub>i</sub> ≡ b<sub>i</sub> (mod n)
              </div>
              where <span className="math-var">t<sub>i</sub> = r<sub>i</sub> · s<sub>i</sub><sup>−1</sup></span> and <span className="math-var">u<sub>i</sub> = 2<sup>256−l</sup> · a<sub>i</sub> − z<sub>i</sub> · s<sub>i</sub><sup>−1</sup></span> (mod <span className="math-var">n</span>).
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
              An (<span className="math-var">m</span> + 2) × (<span className="math-var">m</span> + 2) basis matrix <span className="math-var">M</span> is formed with diagonal weights 2<sup><span className="math-var">l</span></sup>. The target vector is:
              <div className="math-formula-box">
                v = (−b₁·2<sup>l</sup>, ..., d, 2<sup>256</sup>)
              </div>
              with expected Euclidean norm ‖<span className="math-var">v</span>‖₂ ≈ √(<span className="math-var">m</span> + 2) · 2<sup>256</sup>.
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
              <div className="math-formula-box">
                ± v<sub>m+1</sub> = d<sub>cand</sub>
              </div>
              Targeting the private scalar directly from column <span className="math-var">m</span> + 1.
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
              Candidate scalars are multiplied by curve base generator <span className="math-var">G</span>:
              <div className="math-formula-box" style={{ color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)', borderLeftColor: '#10b981' }}>
                [d<sub>cand</sub>] · G == Q
              </div>
              Accepted if and only if the elliptic curve point equality holds exactly.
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

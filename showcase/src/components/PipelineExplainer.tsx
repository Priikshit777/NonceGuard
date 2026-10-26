import React, { useState } from 'react';
import {
  Workflow,
  Key,
  ShieldCheck,
  Binary,
  Layers,
  Cpu,
  ArrowRight,
  Database,
  ArrowDown
} from 'lucide-react';

interface StageDetail {
  id: number;
  title: string;
  subtitle: string;
  input: string;
  operation: string;
  output: string;
  formula: string;
  details: string;
}

const STAGES: StageDetail[] = [
  {
    id: 1,
    title: 'ECDSA Signing on secp256k1',
    subtitle: 'Signature Generation & Scalar Binding',
    input: 'Secret scalar d, curve generator G, and message hashes zᵢ',
    operation: 'Ephemeral nonce kᵢ sampled uniformly; signature (rᵢ, sᵢ) computed',
    output: 'm valid ECDSA signature pairs (rᵢ, sᵢ) and message digests zᵢ',
    formula: 'sᵢ · kᵢ ≡ zᵢ + rᵢ · d (mod n)',
    details: 'ECDSA signatures bind the unknown private key d through ephemeral nonce kᵢ. If nonces are uniformly random and independent, d is computationally secure.'
  },
  {
    id: 2,
    title: 'Controlled MSB Nonce Leakage',
    subtitle: 'Partial Nonce Decomposition',
    input: 'Complete 256-bit ephemeral nonces kᵢ',
    operation: 'Extract leading l most significant bits; compute remainder bounds',
    output: 'Known prefix aᵢ and bounded remainder |bᵢ| < 2²⁵⁶⁻ˡ',
    formula: 'kᵢ = 2²⁵⁶⁻ˡ · aᵢ + bᵢ',
    details: 'In physical side-channels, timing or power leakage exposes the top l bits aᵢ. The unknown remainder bᵢ is strictly bounded by 2²⁵⁶⁻ˡ.'
  },
  {
    id: 3,
    title: 'HNP Equation Transformation',
    subtitle: 'Modular Algebraic Elimination',
    input: 'Signatures (rᵢ, sᵢ), hashes zᵢ, and partial nonce prefixes aᵢ',
    operation: 'Multiply by sᵢ⁻¹ (mod n); isolate private scalar d into modular linear form',
    output: 'Standard HNP congruence relations tᵢ · d − uᵢ ≡ bᵢ (mod n)',
    formula: 'tᵢ · d − uᵢ ≡ bᵢ (mod n),   tᵢ = rᵢ·sᵢ⁻¹, uᵢ = 2²⁵⁶⁻ˡ·aᵢ − zᵢ·sᵢ⁻¹',
    details: 'Converts ECDSA non-linear verification into the standard Hidden Number Problem (HNP) introduced by Boneh-Venkatesan.'
  },
  {
    id: 4,
    title: 'Kannan Lattice Embedding',
    subtitle: 'Geometric CVP-to-SVP Formulation',
    input: 'HNP multipliers tᵢ, offsets uᵢ, leakage scaling 2ˡ',
    operation: 'Construct (m+2) × (m+2) integer matrix M with diagonal weight 2ˡ',
    output: 'Integer lattice matrix M ∈ ℤ⁽ᵐ⁺²⁾ˣ⁽ᵐ⁺²⁾ containing target short vector v',
    formula: 'v = (−b₁·2ˡ, ..., −bₘ·2ˡ, d, 2²⁵⁶)  with ‖v‖₂ ≈ √(m+2)·2²⁵⁶',
    details: 'Embeds bounded distance decoding into shortest vector problem (SVP). The target vector norm is designed to sit below the Gaussian Heuristic.'
  },
  {
    id: 5,
    title: 'Lattice Basis Reduction',
    subtitle: 'Polynomial LLL or BKZ Block Reduction',
    input: 'Unreduced Kannan lattice basis M',
    operation: 'Execute LLL or BKZ-10 / BKZ-20; scan reduced basis for short vectors',
    output: 'Reduced basis vectors; extract candidate scalar d_cand = ±v_(m+1)',
    formula: '± vₘ₊₁ = d_cand   (scanned from coordinate m+1)',
    details: 'Lattice reduction discovers short basis vectors. When reduction approximation quality exceeds the gap, the target vector emerges as a basis element.'
  },
  {
    id: 6,
    title: 'Ground-Truth Verification',
    subtitle: 'Cryptographic Validation against Public Key',
    input: 'Candidate scalar d_cand and public key Q = d·G',
    operation: 'Elliptic curve point multiplication [d_cand]G over secp256k1',
    output: 'Boolean verification status: EXACT MATCH (Key Recovered) or REJECT',
    formula: '[d_cand] · G == Q',
    details: 'Zero false positives permitted. Acceptance occurs if and only if the elliptic curve scalar multiplication perfectly matches the original public key.'
  }
];

export const PipelineExplainer: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const current = STAGES.find(s => s.id === activeStep) || STAGES[0];

  return (
    <div className="section-pipeline">
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Workflow size={18} color="var(--accent-cyan)" />
            Interactive Cryptographic Attack Pipeline
          </span>
          <span className="card-subtitle">Algebraic HNP Transformation & Kannan Lattice Embedding</span>
        </div>

        <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '16px' }}>
          Explore each formal stage of the NonceGuard recovery pipeline. Hover or click any stage to inspect the algebraic inputs, transformations, and mathematical formulations matching <code>src/</code> and <code>docs/HNP_DERIVATION.md</code>.
        </p>

        {/* Step-by-Step Flow Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px', marginBottom: '20px' }}>
          {STAGES.map(stage => {
            const isActive = stage.id === activeStep;
            return (
              <div
                key={stage.id}
                className={`pipeline-step-interactive ${isActive ? 'active' : ''}`}
                onClick={() => setActiveStep(stage.id)}
                onMouseEnter={() => setActiveStep(stage.id)}
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveStep(stage.id); }}
                style={{
                  borderColor: isActive ? 'var(--accent-cyan)' : 'var(--border-dim)'
                }}
              >
                <div className="step-num">
                  <span>Step {stage.id} of 6</span>
                  {isActive && <span className="badge-pill badge-success" style={{ fontSize: '10px' }}>ACTIVE INSPECTION</span>}
                </div>
                <div className="step-title">{stage.title}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  {stage.subtitle}
                </div>
                <div className="math-formula-box" style={{ fontSize: '11.5px', margin: '6px 0' }}>
                  {stage.formula}
                </div>
                <div className="step-flow-badge">
                  <span className="step-flow-pill">IN: {stage.id === 1 ? 'd, G, z' : stage.id === 2 ? 'kᵢ' : stage.id === 3 ? 'r, s, a' : stage.id === 4 ? 'HNP Eq' : stage.id === 5 ? 'Lattice M' : 'd_cand'}</span>
                  <span className="step-flow-pill" style={{ color: 'var(--accent-cyan)' }}>→ OUT: {stage.id === 1 ? '(rᵢ, sᵢ)' : stage.id === 2 ? 'aᵢ, bᵢ' : stage.id === 3 ? 'tᵢ, uᵢ' : stage.id === 4 ? 'Matrix M' : stage.id === 5 ? 'd_cand' : '[d]G==Q'}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Stage Deep-Dive Panel */}
        <div style={{ background: '#090e17', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '18px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)' }} className="animate-fade-in">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid var(--border-dim)', paddingBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="brand-badge">Stage {current.id} Deep Dive</span>
              <strong style={{ color: '#fff', fontSize: '15px' }}>{current.title}</strong>
            </div>
            <span style={{ fontSize: '11.5px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              Click or hover any card above to inspect dataflow
            </span>
          </div>

          <div className="inspector-grid" style={{ marginBottom: '14px' }}>
            <div className="inspector-item">
              <div className="label">Stage Inputs</div>
              <div className="val" style={{ color: '#93c5fd', fontSize: '12px' }}>{current.input}</div>
            </div>
            <div className="inspector-item">
              <div className="label">Mathematical Operation</div>
              <div className="val" style={{ color: '#cbd5e1', fontSize: '12px' }}>{current.operation}</div>
            </div>
            <div className="inspector-item">
              <div className="label">Stage Outputs</div>
              <div className="val" style={{ color: '#34d399', fontSize: '12px' }}>{current.output}</div>
            </div>
          </div>

          <div style={{ fontSize: '12.5px', color: '#cbd5e1', lineHeight: '1.6' }}>
            <strong>Cryptographic Context:</strong> {current.details}
          </div>
        </div>

        {/* Provenance note */}
        <div className="provenance-bar">
          <span>Formal Derivations: <code>docs/HNP_DERIVATION.md</code> & <code>docs/LATTICE_CONSTRUCTION.md</code></span>
          <span>Curve Parameters: <code>secp256k1 (256-bit order n)</code></span>
          <span>Target Vector Ground Truth: <strong>Validated against [d]G == Q</strong></span>
        </div>
      </div>
    </div>
  );
};


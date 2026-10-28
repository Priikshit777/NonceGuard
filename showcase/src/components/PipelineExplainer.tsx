import React, { useState } from 'react';
import {
  Workflow,
  Key,
  ShieldCheck,
  Binary,
  Layers,
  Cpu,
  ArrowDown,
  Info,
  ChevronDown,
  ChevronUp,
  Grid
} from 'lucide-react';
import { EvidenceBadge } from './EvidenceBadge';
import { MathView } from './MathView';

interface PipelineStage {
  id: number;
  title: string;
  subtitle: string;
  known: string;
  computed: string;
  hidden: string;
  formulaLatex: string;
  explanation: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 1,
    title: 'Stage 1: ECDSA Signature Generation on secp256k1',
    subtitle: 'Public Key Binding via Ephemeral Scalar',
    known: 'Curve parameters (p, a, b, G, n), public key Q = [d]G, message digest z_i, and signature pair (r_i, s_i).',
    computed: 'Signatures generated via s_i \\equiv k_i^{-1} (z_i + r_i d) \\pmod n with r_i = ([k_i]G)_x.',
    hidden: 'Private scalar d \\in [1, n-1] and ephemeral nonce k_i \\in [1, n-1].',
    formulaLatex: 's_i \\cdot k_i \\equiv z_i + r_i \\cdot d \\pmod n',
    explanation: 'In standard ECDSA, each signature binds private key d to an ephemeral scalar k_i. If k_i is generated with cryptographically strong entropy, d cannot be solved from (r_i, s_i) in polynomial time.'
  },
  {
    id: 2,
    title: 'Stage 2: Controlled Partial Nonce Leakage (MSB)',
    subtitle: 'Decomposition into Known Prefix and Bounded Remainder',
    known: 'Top l most significant bits of each nonce, denoted prefix a_i = \\lfloor k_i / 2^{256-l} \\rfloor.',
    computed: 'Error bound B_i = 2^{256-l} and error center c_i = \\lfloor B_i / 2 \\rfloor = 2^{255-l}.',
    hidden: 'Remainder b_i = k_i - 2^{256-l} a_i with 0 \\le b_i < 2^{256-l}. Centered error e_i = b_i - c_i.',
    formulaLatex: 'k_i = 2^{256-l} \\cdot a_i + b_i, \\quad |e_i| \\le 2^{255-l}',
    explanation: 'Side-channel leakage (e.g. branch execution time or power dissipation) leaks leading bits a_i. NonceGuard subtracts center constant c_i so the error distribution e_i is symmetric around zero with maximum norm |e_i| \\le 2^{255-l}.'
  },
  {
    id: 3,
    title: 'Stage 3: Transformation to Hidden Number Problem (HNP)',
    subtitle: 'Algebraic Modular Elimination',
    known: 'Modular multipliers t_i \\equiv r_i s_i^{-1} \\pmod n and constant offsets u_i \\equiv (2^{256-l} a_i + c_i - z_i s_i^{-1}) \\pmod n.',
    computed: 'Inversion of s_i mod n and modular linear congruence isolating private key d.',
    hidden: 'True private key d and centered error values e_i.',
    formulaLatex: 't_i \\cdot d - u_i \\equiv e_i \\pmod n, \\quad |e_i| \\le 2^{255-l}',
    explanation: 'Multiplying the signature equation by s_i^{-1} isolates the private scalar d into Boneh-Venkatesan\'s Hidden Number Problem. The system consists of m linear modular inequalities with small unknown errors e_i.'
  },
  {
    id: 4,
    title: 'Stage 4: Kannan Embedding into Full Integer Lattice',
    subtitle: 'Geometric CVP-to-SVP Formulation',
    known: 'Diagonal scaling weights W_i = 2^l = \\lfloor 2^{256} / B_i \\rfloor, modulus n, and dimension D = m + 2.',
    computed: 'Construction of (m+2) × (m+2) integer basis matrix M over \\mathbb{Z}.',
    hidden: 'Planted short target vector v = C \\cdot M.',
    formulaLatex: 'v = \\Big( W_0 e_0, \\, W_1 e_1, \\, \\dots, \\, W_{m-1} e_{m-1}, \\, d, \\, -n \\Big) \\in \\mathcal{L}(M)',
    explanation: 'Weights W_i = 2^l scale each coordinate error to |W_i e_i| \\le 2^{255}. The combination vector C = (q_0, \\dots, q_{m-1}, d, -1) produces a deliberately short planted lattice vector v whose norm \\|v\\| \\approx \\sqrt{m+2} \\cdot 2^{255} is designed to sit below the Gaussian Heuristic.'
  },
  {
    id: 5,
    title: 'Stage 5: Lattice Reduction (LLL or BKZ)',
    subtitle: 'Polynomial Basis Orthogonalization',
    known: 'Basis matrix M, reduction algorithm parameters (LLL δ = 0.99 or BKZ block size β ∈ {10, 20}).',
    computed: 'Reduced basis matrix M_{red} = U \\cdot M with unimodular transform U \\in \\text{GL}_{m+2}(\\mathbb{Z}).',
    hidden: 'Target vector position among the reduced basis rows.',
    formulaLatex: '\\|b_0\\| \\le 2^{(D-1)/4} \\cdot \\det(\\mathcal{L})^{1/D}',
    explanation: 'LLL performs iterative Gram-Schmidt size reduction and Lovász condition swaps. If the reduction margin is positive, the target vector v appears as the shortest basis vector b_0 or in an adjacent secondary row.'
  },
  {
    id: 6,
    title: 'Stage 6: Candidate Extraction & Cryptographic Verification',
    subtitle: 'Uncompromising Public-Key Equality Check',
    known: 'Basis vector coordinates, curve generator G, and public key Q.',
    computed: 'Extraction of d_{cand} = |b_{i, m}| and scalar multiplication Q_{cand} = [d_{cand}]G.',
    hidden: 'None: private key d is revealed if and only if verification succeeds.',
    formulaLatex: '[d_{cand}] \\cdot G == Q \\implies \\text{VERIFIED KEY RECOVERY}',
    explanation: 'Every candidate scalar extracted from the reduced basis is tested against the public key. No recovery is accepted based on vector length, determinant, or heuristic gap alone.'
  }
];

export const PipelineExplainer: React.FC = () => {
  const [expandedStage, setExpandedStage] = useState<number | null>(4); // Stage 4 default open

  const toggleStage = (id: number) => {
    setExpandedStage(expandedStage === id ? null : id);
  };

  return (
    <div className="section-pipeline-explainer" role="region" aria-label="Mathematical Attack Pipeline">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="illustration" size="sm" />
            <h2 className="section-title">Cryptographic Attack Pipeline: Transformation Ledger</h2>
          </div>
          <span className="section-source-badge">Kannan Embedding (D = m + 2) over secp256k1</span>
        </div>
        <p className="section-description">
          Detailed mathematical progression transforming partial MSB nonce leakage into an integer shortest vector problem (SVP). Each stage identifies known attacker inputs, computed transformations, and quarantined secrets.
        </p>
      </header>

      {/* Structural Lattice Matrix Diagram (Tier 4: Illustration) */}
      <div className="structural-matrix-card">
        <div className="matrix-card-header">
          <div className="matrix-card-title">
            <Grid size={16} />
            <span>Kannan Embedding Matrix Architecture: Dimension D = (m + 2) × (m + 2)</span>
          </div>
          <EvidenceBadge tier="illustration" size="sm" />
        </div>

        <p className="matrix-card-desc">
          The integer matrix <span className="math-var">M</span> maps HNP congruences into a lattice <span className="math-var">ℒ(M)</span> where secret scalar <span className="math-var">d</span> is embedded into coordinate index <span className="math-var">m</span>:
        </p>

        {/* Matrix Visualization Block */}
        <div className="matrix-table-container">
          <table className="matrix-visual-table" aria-label="Kannan matrix structure illustration">
            <thead>
              <tr>
                <th className="corner-th">Block / Row</th>
                <th>Col 0 (<span className="math-var">sig 0</span>)</th>
                <th>Col 1 (<span className="math-var">sig 1</span>)</th>
                <th>...</th>
                <th>Col <span className="math-var">m-1</span></th>
                <th className="highlight-col">Col <span className="math-var">m</span> (Secret Key)</th>
                <th className="highlight-col">Col <span className="math-var">m+1</span> (Homogenizer)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="row-label"><strong>Rows 0 ... m-1</strong> (Modulus Block)</td>
                <td className="matrix-cell diag"><span className="math-var">W₀ · n</span></td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell zero">...</td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell zero">0</td>
              </tr>
              <tr>
                <td className="row-label"><strong>Row 1</strong></td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell diag"><span className="math-var">W₁ · n</span></td>
                <td className="matrix-cell zero">...</td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell zero">0</td>
              </tr>
              <tr>
                <td className="row-label"><strong>Row m</strong> (Multiplier Row)</td>
                <td className="matrix-cell term"><span className="math-var">W₀ · α₀</span></td>
                <td className="matrix-cell term"><span className="math-var">W₁ · α₁</span></td>
                <td className="matrix-cell term">...</td>
                <td className="matrix-cell term"><span className="math-var">{"W_{m-1} · α_{m-1}"}</span></td>
                <td className="matrix-cell key-scale"><strong>1</strong></td>
                <td className="matrix-cell zero">0</td>
              </tr>
              <tr>
                <td className="row-label"><strong>Row m+1</strong> (Offset Row)</td>
                <td className="matrix-cell offset"><span className="math-var">W₀ · u₀</span></td>
                <td className="matrix-cell offset"><span className="math-var">W₁ · u₁</span></td>
                <td className="matrix-cell offset">...</td>
                <td className="matrix-cell offset"><span className="math-var">{"W_{m-1} · u_{m-1}"}</span></td>
                <td className="matrix-cell zero">0</td>
                <td className="matrix-cell homo"><strong>n</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="matrix-target-vector-box">
          <span className="target-label">Target Planted Vector:</span>
          <MathView
            math="v = C \cdot M = \Big( W_0 (k_0 - c_0), \; W_1 (k_1 - c_1), \; \dots, \; W_{m-1}(k_{m-1} - c_{m-1}), \; d, \; -n \Big)"
            block
            copyable
          />
        </div>
      </div>

      {/* Sequential Transformation Ledger */}
      <div className="transformation-ledger">
        <div className="ledger-header-row">
          <h3 className="ledger-title">Transformation Ledger: 6 Verified Stages</h3>
          <span className="ledger-subtitle">Click stage to inspect algebraic derivations</span>
        </div>

        <div className="stages-stack">
          {PIPELINE_STAGES.map((st) => {
            const isExpanded = expandedStage === st.id;
            return (
              <article
                key={`stage-${st.id}`}
                className={`stage-card ${isExpanded ? 'expanded' : ''}`}
                aria-expanded={isExpanded}
              >
                <div
                  className="stage-card-header"
                  onClick={() => toggleStage(st.id)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleStage(st.id); }}
                >
                  <div className="stage-header-left">
                    <span className="stage-number">{st.id}</span>
                    <div>
                      <h4 className="stage-title">{st.title}</h4>
                      <span className="stage-subtitle">{st.subtitle}</span>
                    </div>
                  </div>
                  <div className="stage-header-right">
                    <span className="stage-toggle-icon">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="stage-card-body">
                    {/* 3-State Information Box */}
                    <div className="state-information-triad">
                      <div className="triad-box known">
                        <span className="triad-label">Known to Attacker</span>
                        <p className="triad-content">{st.known}</p>
                      </div>
                      <div className="triad-box computed">
                        <span className="triad-label">Computed / Transformed</span>
                        <p className="triad-content">{st.computed}</p>
                      </div>
                      <div className="triad-box hidden">
                        <span className="triad-label">Quarantined Secrets</span>
                        <p className="triad-content">{st.hidden}</p>
                      </div>
                    </div>

                    {/* Formula Box */}
                    <div className="stage-formula-block">
                      <span className="formula-label">Governing Algebraic Congruence:</span>
                      <MathView math={st.formulaLatex} block copyable />
                    </div>

                    <p className="stage-explanation-text">
                      {st.explanation}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

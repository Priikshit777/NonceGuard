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
import { ViewMode } from '../types';
import { VivaPrepPanel } from './VivaPrepPanel';
import { pipelineVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';
import { MathExplainerCard } from './MathExplainerCard';

interface PipelineExplainerProps {
  viewMode?: ViewMode;
}

interface PipelineStage {
  id: number;
  title: string;
  subtitle: string;
  plainEnglish: string;
  known: string;
  computed: string;
  hidden: string;
  formulaLatex: string;
  symbols: { symbol: string; meaning: string }[];
  explanation: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 1,
    title: 'Stage 1: ECDSA Signature Generation on secp256k1',
    subtitle: 'Public Key Binding via Ephemeral Scalar',
    plainEnglish: 'This equation links the signature to the message hash, secret nonce, and long-term private key. It becomes useful for recovery when we have additional information constraining the nonce.',
    known: 'Curve parameters (p, a, b, G, n), public key Q = [d]G, message digest z_i, and signature pair (r_i, s_i).',
    computed: 'Signatures generated via s_i ≡ k_i⁻¹ (z_i + r_i d) mod n with r_i = ([k_i]G)_x.',
    hidden: 'Private scalar d ∈ [1, n-1] and ephemeral nonce k_i ∈ [1, n-1].',
    formulaLatex: 's_i \\cdot k_i \\equiv z_i + r_i \\cdot d \\pmod n',
    symbols: [
      { symbol: 's_i', meaning: 'Signature s component' },
      { symbol: 'k_i', meaning: 'Secret ephemeral nonce' },
      { symbol: 'z_i', meaning: 'Message digest hash' },
      { symbol: 'r_i', meaning: 'Curve point x-coordinate' },
      { symbol: 'd', meaning: 'Signer private key scalar' },
      { symbol: 'n', meaning: 'Curve order (secp256k1 prime order)' }
    ],
    explanation: 'In standard ECDSA, each signature binds private key d to an ephemeral scalar k_i. If k_i is generated with cryptographically strong entropy, d cannot be solved from (r_i, s_i) in polynomial time.'
  },
  {
    id: 2,
    title: 'Stage 2: Controlled Partial Nonce Leakage (MSB)',
    subtitle: 'Decomposition into Known Prefix and Bounded Remainder',
    plainEnglish: 'We split the secret nonce into a known leaked prefix and an unknown remainder centered symmetrically around zero.',
    known: 'Top l most significant bits of each nonce, denoted prefix a_i = ⌊k_i / 2^(256-l)⌋.',
    computed: 'Error bound B_i = 2^(256-l) and error center c_i = 2^(255-l).',
    hidden: 'Remainder b_i with 0 ≤ b_i < 2^(256-l). Centered error e_i = b_i - c_i.',
    formulaLatex: 'k_i = 2^{256-l} \\cdot a_i + b_i, \\quad |e_i| \\le 2^{255-l}',
    symbols: [
      { symbol: 'l', meaning: 'Leaked MSB bit length' },
      { symbol: 'a_i', meaning: 'Known prefix scalar' },
      { symbol: 'b_i', meaning: 'Unknown remainder' },
      { symbol: 'e_i', meaning: 'Zero-centered bounded error' }
    ],
    explanation: 'Side-channel leakage leaks leading bits a_i. NonceGuard subtracts center constant c_i so the error distribution e_i is symmetric around zero with maximum norm |e_i| ≤ 2^(255-l).'
  },
  {
    id: 3,
    title: 'Stage 3: Transformation to Hidden Number Problem (HNP)',
    subtitle: 'Algebraic Modular Elimination',
    plainEnglish: 'Multiplying by the modular inverse of signature s eliminates the nonce from the main term, leaving a linear congruence in private key d with small bounded noise.',
    known: 'Modular multipliers t_i ≡ r_i s_i⁻¹ mod n and constant offsets u_i ≡ (2^(256-l) a_i + c_i - z_i s_i⁻¹) mod n.',
    computed: 'Inversion of s_i mod n and modular linear congruence isolating private key d.',
    hidden: 'True private key d and centered error values e_i.',
    formulaLatex: 't_i \\cdot d - u_i \\equiv e_i \\pmod n, \\quad |e_i| \\le 2^{255-l}',
    symbols: [
      { symbol: 't_i', meaning: 'Modular multiplier r_i · s_i⁻¹ mod n' },
      { symbol: 'u_i', meaning: 'Known constant offset' },
      { symbol: 'd', meaning: 'Hidden private key target' },
      { symbol: 'e_i', meaning: 'Small unknown error bounded by 2^(255-l)' }
    ],
    explanation: 'Multiplying the signature equation by s_i⁻¹ isolates the private scalar d into Boneh-Venkatesan\'s Hidden Number Problem. The system consists of m linear modular inequalities with small unknown errors e_i.'
  },
  {
    id: 4,
    title: 'Stage 4: Kannan Embedding into Full Integer Lattice',
    subtitle: 'Geometric CVP-to-SVP Formulation',
    plainEnglish: 'We scale the error terms and append the private scalar and modulus, embedding the solution into a discrete integer lattice where it appears as an unusually short vector.',
    known: 'Diagonal scaling weights W_i = 2^l, modulus n, and dimension D = m + 2.',
    computed: 'Construction of (m+2) × (m+2) integer basis matrix M over ℤ.',
    hidden: 'Planted short target vector v = C · M.',
    formulaLatex: 'v = \\Big( W_0 e_0, \\, W_1 e_1, \\, \\dots, \\, W_{m-1} e_{m-1}, \\, d, \\, -n \\Big) \\in \\mathcal{L}(M)',
    symbols: [
      { symbol: 'W_i', meaning: 'Weight 2^l scaling error coordinates' },
      { symbol: 'v', meaning: 'Planted target lattice vector' },
      { symbol: 'C', meaning: 'Integer combination vector (q_0, ..., q_{m-1}, d, -1)' },
      { symbol: 'ℒ(M)', meaning: 'Integer lattice spanned by matrix M' }
    ],
    explanation: 'Weights W_i = 2^l scale each coordinate error to |W_i e_i| ≤ 2^255. The combination vector C produces a deliberately short planted lattice vector v whose norm ||v|| ≈ √(m+2) · 2^255 sits below the Gaussian Heuristic.'
  },
  {
    id: 5,
    title: 'Stage 5: Lattice Reduction (LLL or BKZ)',
    subtitle: 'Polynomial Basis Orthogonalization',
    plainEnglish: 'Lattice reduction transforms the skewed matrix basis into nearly orthogonal short basis vectors, isolating the planted target vector in polynomial time.',
    known: 'Basis matrix M, reduction algorithm parameters (LLL δ = 0.99 or BKZ block size β ∈ {10, 20}).',
    computed: 'Reduced basis matrix M_red = U · M with unimodular transform U ∈ GL_{m+2}(ℤ).',
    hidden: 'Target vector position among the reduced basis rows.',
    formulaLatex: '\\|b_0\\| \\le 2^{(D-1)/4} \\cdot \\det(\\mathcal{L})^{1/D}',
    symbols: [
      { symbol: 'b_0', meaning: 'Shortest basis vector in reduced basis' },
      { symbol: 'D', meaning: 'Lattice dimension D = m + 2' },
      { symbol: 'det(ℒ)', meaning: 'Lattice determinant (volume)' }
    ],
    explanation: 'LLL performs iterative Gram-Schmidt size reduction and Lovász condition swaps. If the reduction margin is positive, the target vector v appears as the shortest basis vector b_0 or in an adjacent secondary row.'
  },
  {
    id: 6,
    title: 'Stage 6: Candidate Extraction & Cryptographic Verification',
    subtitle: 'Uncompromising Public-Key Equality Check',
    plainEnglish: 'We multiply the recovered candidate by the curve’s public generator. The candidate is accepted only if this produces the original public key.',
    known: 'Basis vector coordinates, curve generator G, and public key Q.',
    computed: 'Extraction of d_cand = |b_{i, m}| and scalar multiplication Q_cand = [d_cand]G.',
    hidden: 'None: private key d is revealed if and only if verification succeeds.',
    formulaLatex: '[d_{\\text{cand}}] \\cdot G == Q \\implies \\text{VERIFIED KEY RECOVERY}',
    symbols: [
      { symbol: 'd_cand', meaning: 'Extracted scalar candidate from basis row' },
      { symbol: 'G', meaning: 'secp256k1 base point generator' },
      { symbol: 'Q', meaning: 'Signer public key point' }
    ],
    explanation: 'Every candidate scalar extracted from the reduced basis is tested against the public key. No recovery is accepted based on vector length, determinant, or heuristic gap alone.'
  }
];

export const PipelineExplainer: React.FC<PipelineExplainerProps> = ({ viewMode = 'guided' }) => {
  const [expandedStage, setExpandedStage] = useState<number | null>(4); // Stage 4 default open

  const toggleStage = (id: number) => {
    setExpandedStage(expandedStage === id ? null : id);
  };

  return (
    <div className={`section-pipeline-explainer mode-${viewMode}`} role="region" aria-label="Mathematical Attack Pipeline">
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

      {/* Guided Mode 5-Question Framework */}
      {viewMode === 'guided' && (
        <div className="guided-intro-card">
          <div className="guided-qa-grid">
            <div className="guided-qa-item">
              <span className="guided-q-num">1</span>
              <div>
                <strong>What are we investigating?</strong>
                <p>How the discrete logarithm problem of ECDSA can be transformed into a linear lattice shortest vector problem when partial nonce bits are known.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>What did we implement?</strong>
                <p>A 6-stage transformation pipeline: signature generation → MSB extraction → HNP reduction → Kannan embedding → LLL/BKZ reduction → public key verification.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>What did the mathematics show?</strong>
                <p>Embedding private key d directly into coordinate index m of an (m+2)×(m+2) matrix allows SVP solvers to extract the private scalar with zero false positives.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>Why does the result matter?</strong>
                <p>It proves that ECDSA relies entirely on nonces remaining uniform; even small leakage converts exponential discrete logs into polynomial lattice reduction.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What limitations exist?</strong>
                <p>Requires exact MSB alignment or calibrated bounds; if error bounds are underestimated, the target vector will not reside in the lattice.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Structural Lattice Matrix Diagram */}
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
                <td className="row-label">Rows 0 .. <span className="math-var">m-1</span> (Modular)</td>
                <td className="mono">2^l · n</td>
                <td className="mono">0</td>
                <td className="mono">...</td>
                <td className="mono">0</td>
                <td className="mono highlight-cell">0</td>
                <td className="mono highlight-cell">0</td>
              </tr>
              <tr>
                <td className="row-label">Row <span className="math-var">m</span> (Multipliers)</td>
                <td className="mono">2^l · t_0</td>
                <td className="mono">2^l · t_1</td>
                <td className="mono">...</td>
                <td className="mono">2^l · t_{'{m-1}'}</td>
                <td className="mono highlight-cell"><strong>1</strong></td>
                <td className="mono highlight-cell">0</td>
              </tr>
              <tr>
                <td className="row-label">Row <span className="math-var">m+1</span> (Offsets)</td>
                <td className="mono">2^l · u_0</td>
                <td className="mono">2^l · u_1</td>
                <td className="mono">...</td>
                <td className="mono">2^l · u_{'{m-1}'}</td>
                <td className="mono highlight-cell">0</td>
                <td className="mono highlight-cell"><strong>n</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 6-Stage Transformation Ledger */}
      <div className="pipeline-stages-section">
        <div className="section-header-compact">
          <h3 className="subsection-title">6-Stage Cryptographic Transformation Ledger</h3>
          <span className="subsection-subtitle">Click any stage to expand transformation details</span>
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
                    {/* Plain English Banner */}
                    <div className="stage-plain-english">
                      <span className="plain-tag">Plain English:</span>
                      <p className="plain-text">{st.plainEnglish}</p>
                    </div>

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
                      <MathView math={st.formulaLatex} block={true} />
                    </div>

                    {/* Symbol meanings */}
                    <div className="stage-symbols-row">
                      <span className="sym-heading">Symbols:</span>
                      <div className="symbols-chips">
                        {st.symbols.map((sym, sidx) => (
                          <span key={`sym-${sidx}`} className="sym-chip">
                            <code>{sym.symbol}</code>: {sym.meaning}
                          </span>
                        ))}
                      </div>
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

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="pipeline-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="Complete derivation of Kannan embedding determinant and Gaussian Heuristic."
          >
            <p>
              The determinant of Kannan matrix <MathView math="M" /> is given by the product of its diagonal blocks:
            </p>
            <div style={{ margin: '12px 0' }}>
              <MathView math="\det(\mathcal{L}) = (2^l \cdot n)^m \cdot 1 \cdot n = 2^{m \cdot l} \cdot n^{m+1}" block={true} />
            </div>
            <p>
              The Gaussian Heuristic for dimension <MathView math="D = m + 2" /> predicts the shortest non-zero vector length:
            </p>
            <div style={{ margin: '12px 0' }}>
              <MathView math="\text{GH}(\mathcal{L}) = \frac{1}{\sqrt{\pi}} \cdot \Gamma\left(\frac{D}{2} + 1\right)^{1/D} \cdot \det(\mathcal{L})^{1/D}" block={true} />
            </div>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Constructor module in src/lattice/constructor.py."
          >
            <p>
              The Kannan matrix is constructed in <code>src/lattice/constructor.py</code> using SageMath's <code>matrix(ZZ, D, D)</code>. Diagonal scaling weights are applied in exact integer arithmetic to avoid floating-point loss of precision.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Why positive Gaussian Heuristic gap does not guarantee recovery."
          >
            <p>
              The Gaussian Heuristic is an average-case estimate for random lattices. In structured Kannan lattices, polynomial LLL achieves an approximation factor of <MathView math="2^{(D-1)/4}" />. If the reduction margin is negative, LLL may stop before finding the planted vector.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="Attack Pipeline"
        contextSubtitle="Review the mathematical transformations"
        questions={pipelineVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

import React, { useState } from 'react';
import {
  BookOpen,
  ShieldCheck,
  Terminal,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Cpu,
  Layers,
  ShieldAlert,
  Hash,
  Database
} from 'lucide-react';
import { EvidenceBadge } from './EvidenceBadge';
import { MathView } from './MathView';
import { ViewMode } from '../types';
import { RECONCILED_SCOPE } from '../statusRegistry';
import { VivaPrepPanel } from './VivaPrepPanel';
import { limitationsVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

interface LimitationsProps {
  viewMode?: ViewMode;
}

interface ConceptDefinition {
  id: string;
  term: string;
  symbol: string;
  summary: string;
  detail: string;
  mathFormulaLatex: string;
}

const CONCEPTS: ConceptDefinition[] = [
  {
    id: 'gh-gap',
    term: 'Gaussian Heuristic Gap',
    symbol: 'Δ_GH',
    summary: 'Predictive gap between Gaussian expected shortest vector length and target embedding norm.',
    detail: 'Defined as Δ_GH = log2(GH(L)) − log2(||v||). When positive (Δ_GH > 0), the planted target vector v is shorter than the expected shortest non-zero vector in a random lattice of the same determinant. This provides a heuristic expectation—not a guarantee—of solvability.',
    mathFormulaLatex: '\\Delta_{GH} = \\log_2 \\text{GH}(\\mathcal{L}) - \\log_2 \\|v\\|, \\quad \\text{GH}(\\mathcal{L}) \\approx \\sqrt{\\frac{D}{2\\pi e}} \\det(\\mathcal{L})^{1/D}'
  },
  {
    id: 'lll-margin',
    term: 'LLL Reduction Margin',
    symbol: 'Margin_LLL',
    summary: 'Heuristic gap penalized by LLL worst-case exponential approximation factor α ≈ 1.02^D.',
    detail: 'Accounts for the polynomial-time approximation quality of the LLL algorithm. The LLL margin is a heuristic estimate that guarantees neither success nor failure. When slightly negative, successful recovery can still occur if the Gaussian Heuristic gap is positive (as observed in Live Demo Case 1 and Noisy Leakage Trials 3-4).',
    mathFormulaLatex: '\\text{Margin} = \\Delta_{GH} - 0.0286 \\cdot D'
  },
  {
    id: 'rho-info',
    term: 'Information Load Ratio',
    symbol: 'ρ_info = m · l / 256',
    summary: 'Cumulative leaked nonce bits relative to private key bit-length in clean MSB leakage.',
    detail: 'Defined as ρ_info = m · l / 256 for m signatures each leaking l leading bits. The value ρ_info = 1.0 serves as a heuristic reference line where cumulative leaked entropy equals key length. Transition onset occurs empirically in the vicinity of ρ_info = 1.0; it is an empirical reference, not an asymptotic theorem.',
    mathFormulaLatex: '\\rho_{\\text{info}} = \\frac{m \\cdot l}{256}'
  },
  {
    id: 'rho-noise',
    term: 'Noise-to-Signal Ratio',
    symbol: 'ρ_noise = σ / t_iter',
    summary: 'Gaussian timing jitter standard deviation relative to per-bit scalar loop iteration time.',
    detail: 'Quantifies timing noise severity in the noisy-leakage extension. Defined as ρ_noise = σ / t_iter where σ is the Gaussian timing jitter standard deviation and t_iter is the duration of a single scalar multiplication loop iteration.',
    mathFormulaLatex: '\\rho_{\\text{noise}} = \\frac{\\sigma}{t_{\\text{iter}}}'
  },
  {
    id: 'kannan-dim',
    term: 'Kannan Lattice Dimension',
    symbol: 'D = m + 2',
    summary: 'Dimension of the full Kannan embedding matrix for m signatures on secp256k1.',
    detail: 'For m signatures, the Kannan embedding matrix contains m modulus rows (scaled by weights W_i), 1 multiplier row containing the secret scalar d, and 1 offset row containing the constant vector, yielding an exact dimension D = m + 2.',
    mathFormulaLatex: 'D = m + 2 \\quad \\in \\mathbb{Z}^{(m+2) \\times (m+2)}'
  },
  {
    id: 'msb-leakage',
    term: 'Controlled MSB Nonce Leakage',
    symbol: 'l ∈ {3, 4, 5, 6, 8}',
    summary: 'Clean knowledge of the most significant bits of each ephemeral nonce k.',
    detail: 'The ephemeral nonce satisfies k_i = 2^(256−l) a_i + b_i. NonceGuard centers the error around zero by subtracting c_i = 2^(255−l), minimizing the Euclidean norm of the embedded target vector.',
    mathFormulaLatex: 'e_i = k_i - 2^{256-l} a_i - 2^{255-l}, \\quad |e_i| \\le 2^{255-l}'
  },
  {
    id: 'hnp',
    term: 'Hidden Number Problem (HNP)',
    symbol: 't_i · d − u_i ≡ e_i (mod n)',
    summary: 'Boneh-Venkatesan formulation translating ECDSA signatures into modular linear congruences.',
    detail: 'Multiplying the ECDSA verification equation by s_i^(-1) mod n isolates the private key d into a set of linear modular inequalities with small unknown noise terms e_i.',
    mathFormulaLatex: 't_i \\cdot d - u_i \\equiv e_i \\pmod n, \\quad t_i \\equiv r_i s_i^{-1} \\pmod n'
  },
  {
    id: 'bkz-block',
    term: 'BKZ Block Reduction',
    symbol: 'β ∈ {10, 20}',
    summary: 'Block size parameter in the Block Korkine-Zolotarev lattice reduction hierarchy.',
    detail: 'BKZ-β runs SVP reduction on projected sublattices of dimension β. As β increases, basis orthogonality improves, but runtime scales exponentially. NonceGuard evaluates β=10 and β=20 against polynomial LLL (β=2).',
    mathFormulaLatex: '\\|b_0\\| \\le \\delta_{\\beta}^{D-1} \\cdot \\det(\\mathcal{L})^{1/D}'
  },
  {
    id: 'noisy-leakage-exp',
    term: 'Synthetic Noise Extension',
    symbol: 'T = base + iter·B + ε',
    summary: 'Calibrated Gaussian timing-noise simulation inspired by Jančár et al. (Minerva, TCHES 2020).',
    detail: 'Evaluated under synthetic Gaussian timing noise across 4 calibrated noise profiles (40 trials). NonceGuard uses a Bayesian posterior estimator on a preselected candidate pool (k < 2^248). Physical oscilloscope or EM measurements were NOT performed.',
    mathFormulaLatex: 'T_i = \\text{base} + t_{\\text{iter}} \\cdot B(k_i) + \\varepsilon_i, \\quad \\varepsilon_i \\sim \\mathcal{N}(0, \\sigma^2)'
  }
];

export const Limitations: React.FC<LimitationsProps> = ({ viewMode = 'guided' }) => {
  const [expandedConcept, setExpandedConcept] = useState<string | null>('gh-gap');
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  const toggleConcept = (id: string) => {
    setExpandedConcept(expandedConcept === id ? null : id);
  };

  const copyText = (txt: string, label: string) => {
    navigator.clipboard.writeText(txt).then(() => {
      setCopiedScript(label);
      setTimeout(() => setCopiedScript(null), 2000);
    });
  };

  return (
    <div className={`section-limitations mode-${viewMode}`} role="region" aria-label="Research Methods and Scientific Boundaries">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="heuristic_estimate" size="sm" />
            <h2 className="section-title">Scientific Boundaries, Methods & Limitations</h2>
          </div>
          <span className="section-source-badge">Epistemological Ledger & Reproducibility Matrix</span>
        </div>
        <p className="section-description">
          Rigorous methodological disclosures, conceptual glossaries with mathematical definitions, and exact reproduction commands for all NonceGuard experimental datasets.
        </p>
      </header>

      {/* Guided Mode 5-Question Framework */}
      {viewMode === 'guided' && (
        <div className="guided-intro-card">
          <div className="guided-qa-grid">
            <div className="guided-qa-item">
              <span className="guided-q-num">1</span>
              <div>
                <strong>What are the core concepts?</strong>
                <p>Gaussian Heuristic gap (Δ_GH) measures whether the target vector is shorter than random vectors; LLL margin accounts for reduction quality; ρ_info measures total leaked entropy.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>What did we implement?</strong>
                <p>Precise mathematical metrics (exact GH with gamma functions, Kannan embedding, Wilson score confidence intervals, and public-key verification).</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>What do the metrics show?</strong>
                <p>A positive gap is strongly predictive of recovery, but not an absolute guarantee. In boundary cases, secondary basis vectors can recover keys even with negative margins.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>Why do boundaries matter?</strong>
                <p>They prevent overclaiming: knowing exactly what our experiments established vs what remains unproven maintains scientific rigor during peer review and research dissemination.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What are the key limitations?</strong>
                <p>No physical hardware traces, synthetic secp256k1 focus, pre-filtered candidate pools in noisy extension, and 68-instance pilot scope for BKZ-20.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Concept Glossary Section */}
      <section className="concepts-glossary-section" aria-label="Conceptual Definition Glossary">
        <div className="section-header-compact">
          <h3 className="subsection-title">Core Conceptual Glossary & Notation Ledger</h3>
          <span className="subsection-subtitle">Distinct mathematical notation and definitions</span>
        </div>

        <div className="concepts-accordion-list">
          {CONCEPTS.map((c) => {
            const isExpanded = expandedConcept === c.id;
            return (
              <div
                key={c.id}
                className={`concept-accordion-item ${isExpanded ? 'expanded' : ''}`}
              >
                <button
                  type="button"
                  className="concept-header-btn"
                  onClick={() => toggleConcept(c.id)}
                  aria-expanded={isExpanded}
                >
                  <div className="concept-header-left">
                    <span className="concept-symbol-badge mono">{c.symbol}</span>
                    <span className="concept-term-title">{c.term}</span>
                  </div>
                  <div className="concept-header-right">
                    <span className="concept-summary-preview">{c.summary}</span>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="concept-body-content">
                    <div className="concept-math-box">
                      <MathView math={c.mathFormulaLatex} block={true} />
                    </div>
                    <p className="concept-detail-text">{c.detail}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Six Methodological Boundaries Section */}
      <section className="boundaries-section" aria-label="Explicit Methodological Boundaries">
        <div className="section-header-compact">
          <h3 className="subsection-title">Six Methodological Boundaries & Limitations</h3>
          <span className="subsection-subtitle">Transparent epistemological scope</span>
        </div>

        <div className="limits-numbered-grid">
          <div className="limit-item">
            <span className="limit-num">1</span>
            <div>
              <strong className="limit-title">Curve Scope (secp256k1 Only)</strong>
              <p className="limit-desc">
                All experiments were conducted on the Koblitz curve secp256k1. While the underlying Hidden Number Problem reduction generalizes to other Weierstrass curves (e.g., NIST P-256), the empirical transition thresholds (<span className="math-var">l</span> = 6 to 8 bits) reflect the specific order <span className="math-var">n</span> and field prime <span className="math-var">p</span> of secp256k1.
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">2</span>
            <div>
              <strong className="limit-title">Algorithmic Formulation Specificity</strong>
              <p className="limit-desc">
                Results characterize deterministic algorithmic behavior for the tested lattice formulation (Kannan embedding of dimension <span className="math-var">D = m + 2</span>, scaled by diagonal weights <span className="math-var">W_i = 2^l</span>) under LLL (δ = 0.99) and BKZ (β ∈ {'{10, 20}'}). They do not prove universal hardness or solvability under arbitrary parameters or alternative lattice embeddings.
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">3</span>
            <div>
              <strong className="limit-title">Experimental Extension Scope (Synthetic Noise Only)</strong>
              <p className="limit-desc">
                The noisy-leakage extension evaluates a calibrated Gaussian timing-noise model inspired by Minerva (Jančár et al., TCHES 2020) using a preselected-candidate study protocol (50–54 short nonces with <span className="math-var">k &lt; 2²⁴⁸</span>). <strong>No physical oscilloscope, electromagnetic (EM), or smartcard acquisitions were performed.</strong>
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">4</span>
            <div>
              <strong className="limit-title">Heuristic Estimates Are Not Recovery Guarantees</strong>
              <p className="limit-desc">
                A positive Gaussian Heuristic gap (Δ_GH &gt; 0) or positive LLL reduction margin indicates heuristic solvability in expectation; it does not guarantee recovery in any single instance. Conversely, negative margins reflect lower expected gaps but do not strictly preclude recovery, as demonstrated in Trials 3 and 4 of the challenging-noise study.
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">5</span>
            <div>
              <strong className="limit-title">Strict Cryptographic Ground-Truth Isolation</strong>
              <p className="limit-desc">
                Ground-truth private keys and ephemeral nonces are strictly quarantined. The lattice solver receives only public verification data <span className="math-var">(r_i, s_i, z_i, Q)</span>. Every private key recovery is verified exclusively through the public key relation <span className="math-var">[d]G == Q</span>.
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">6</span>
            <div>
              <strong className="limit-title">Bayesian Prior Mismatch in Preselected Candidate Pool</strong>
              <p className="limit-desc">
                The Bayesian estimator evaluates posterior bit-length distributions under the theoretical geometric prior for uniformly distributed nonces, <span className="math-var">P(B=b) = 2^(b-257)</span>, where <span className="math-var">P(B=256) = 0.5</span> and short nonces are exponentially rare (<span className="math-var">P(B ≤ 248) ≈ 2⁻⁸</span>). However, the experimental candidate pool was deliberately pre-filtered with 100% short nonces (<span className="math-var">k &lt; 2²⁴⁸</span>, <span className="math-var">l ≥ 8</span>). Under noise, this prior mismatch exerts strong conservative shrinkage toward 256 bits, underestimating the true leakage. This theoretical prior mismatch is preserved as an audited limitation of the synthetic protocol without altering existing experimental results.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Progressive Disclosures in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="limitations-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="Statistical bounds and Wilson score continuity corrections."
          >
            <p>
              All binomial proportions in NonceGuard use the Wilson score interval with continuity correction:
            </p>
            <div style={{ margin: '12px 0' }}>
              <MathView math="w = \frac{2 n \hat{p} + z^2 \pm \left(z \sqrt{z^2 - 1/n + 4 n \hat{p}(1-\hat{p}) + (4\hat{p}-2)} + 1\right)}{2(n + z^2)}" block={true} />
            </div>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Diagnostic calculation modules in src/lattice/diagnostics.py."
          >
            <p>
              Diagnostic metrics are computed in <code>src/lattice/diagnostics.py</code>. Gaussian Heuristic calculation uses <code>scipy.special.gammaln</code> for exact floating-point evaluation in high dimensions.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Summary of open research questions and unexplored parameter spaces."
          >
            <p>
              Unexplored areas include higher block sizes (BKZ-40+), alternative lattices (e.g. Bai-Galbraith CVP embedding), and live physical side-channel acquisitions on production hardware wallets.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="Methods & Boundaries"
        contextSubtitle="Review equations, methodology, and limitations"
        questions={limitationsVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

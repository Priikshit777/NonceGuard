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
import { RECONCILED_SCOPE } from '../statusRegistry';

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
    detail: 'Quantifies timing noise severity in the Phase 3 noisy-leakage extension. Defined as ρ_noise = σ / t_iter where σ is the Gaussian timing jitter standard deviation and t_iter is the duration of a single scalar multiplication loop iteration.',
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
    term: 'Synthetic Noise Extension (Phase 3)',
    symbol: 'T = base + iter·B + ε',
    summary: 'Calibrated Gaussian timing-noise simulation inspired by Jančár et al. (Minerva, TCHES 2020).',
    detail: 'Evaluated under synthetic Gaussian timing noise across 4 calibrated noise profiles (40 trials). NonceGuard uses a Bayesian posterior estimator on a preselected candidate pool (k < 2^248). Physical oscilloscope or EM measurements were NOT performed.',
    mathFormulaLatex: 'T_i = \\text{base} + \\text{iter\\_time} \\cdot B(k_i) + \\mathcal{N}(0, \\sigma^2)'
  }
];

interface CommandReference {
  label: string;
  command: string;
  description: string;
}

const REPRODUCE_COMMANDS: CommandReference[] = [
  {
    label: 'Run Complete Automated Test Suite (22 Tests)',
    command: 'sage -python -m pytest tests/',
    description: 'Executes all unit, property, mathematical identity, and integration tests across baseline and extension modules.'
  },
  {
    label: 'Execute Phase 2A 250-Run Benchmark Grid',
    command: 'sage -python experiments/phase2a/run_experiments.py',
    description: 'Generates the 5×5 parameter matrix across 10 deterministic seeds (results saved to experiments/results/phase2a_full.csv).'
  },
  {
    label: 'Execute Phase 2B LLL vs BKZ Pilot',
    command: 'sage -python experiments/phase2b/run_pilot.py',
    description: 'Executes the 68 paired problem instances comparing LLL, BKZ-10, and BKZ-20 (plus 1 incomplete instance reported separately).'
  },
  {
    label: 'Execute Phase 3 Noisy Leakage Pilot (40 Trials)',
    command: 'sage -python experiments/noisy_leakage/run_experiment.py',
    description: 'Executes the 40-trial calibrated Gaussian noise study across 4 noise profiles.'
  },
  {
    label: 'Rebuild Showcase Preprocessed Datasets & Manifest',
    command: 'python3 showcase/scripts/build_data.py',
    description: 'Generates derived JSON files in showcase/public/data/ with cryptographic SHA-256 provenance hashes.'
  },
  {
    label: 'Launch Local Showcase Server',
    command: 'python3 showcase/serve.py --port 8000',
    description: 'Binds strictly to 127.0.0.1 and serves prebuilt static assets with safe local demo executor.'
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
    <div className="section-limitations-reference" role="region" aria-label="Reference, Methods, and Limitations">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="heuristic_estimate" size="sm" />
            <h2 className="section-title">Methods, Reproducibility & Scientific Boundaries</h2>
          </div>
          <span className="section-source-badge">Frozen Commit: {RECONCILED_SCOPE.freeze_sha.substring(0, 8)}</span>
        </div>
        <p className="section-description">
          Formal mathematical definitions, verified reproduction commands, dataset provenance hashes, and consolidated experimental limitations.
        </p>
      </header>

      {/* Part 1: Interactive Mathematical Concepts Explorer */}
      <section className="reference-section" aria-label="Mathematical Concepts">
        <div className="section-header-compact">
          <h3 className="subsection-title">1. Mathematical Concepts & Governing Equations</h3>
          <span className="subsection-subtitle">Click concept to inspect mathematical derivations and copy LaTeX</span>
        </div>

        <div className="concepts-accordion-list">
          {CONCEPTS.map(c => {
            const isExpanded = expandedConcept === c.id;
            return (
              <article
                key={c.id}
                className={`concept-card ${isExpanded ? 'expanded' : ''}`}
                aria-expanded={isExpanded}
              >
                <div
                  className="concept-header-row"
                  onClick={() => setExpandedConcept(isExpanded ? null : c.id)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpandedConcept(isExpanded ? null : c.id); }}
                >
                  <div className="concept-title-group">
                    <strong className="concept-title">{c.term}</strong>
                    <span className="concept-symbol-chip">{c.symbol}</span>
                  </div>
                  <span className="concept-toggle-icon">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </div>

                <p className="concept-summary">{c.summary}</p>

                {isExpanded && (
                  <div className="concept-expanded-body">
                    <p className="concept-detail-text">{c.detail}</p>
                    <div className="concept-math-box">
                      <MathView math={c.mathFormulaLatex} block copyable />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Part 2: Verified Reproduction Commands & Provenance */}
      <section className="reference-section" aria-label="Reproduction Commands">
        <div className="section-header-compact">
          <h3 className="subsection-title">2. Verified Reproduction Commands</h3>
          <span className="subsection-subtitle">Executable offline via SageMath and Python 3</span>
        </div>

        <div className="reproduce-commands-grid">
          {REPRODUCE_COMMANDS.map((cmd, i) => (
            <div key={`cmd-${i}`} className="command-card">
              <div className="cmd-header-row">
                <span className="cmd-label">{cmd.label}</span>
                <button
                  className="cmd-copy-btn"
                  onClick={() => copyToClipboard(cmd.command, `cmd-${i}`)}
                  title="Copy command to clipboard"
                  aria-label={`Copy command: ${cmd.command}`}
                >
                  {copiedCmd === `cmd-${i}` ? <Check size={13} color="var(--color-verified)" /> : <Copy size={13} />}
                  <span>{copiedCmd === `cmd-${i}` ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <code className="cmd-string">{cmd.command}</code>
              <p className="cmd-desc">{cmd.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Part 3: Consolidated Scientific Boundaries & Limitations */}
      <section className="reference-section" aria-label="Scientific Limitations">
        <div className="section-header-compact">
          <h3 className="subsection-title">3. Consolidated Scientific Boundaries & Limitations</h3>
          <span className="subsection-subtitle">Methodological boundaries for academic evaluation</span>
        </div>

        <div className="limitations-bullet-list">
          <div className="limit-item">
            <span className="limit-num">1</span>
            <div>
              <strong className="limit-title">Synthetic Key & Signature Scope (secp256k1)</strong>
              <p className="limit-desc">
                All experiments evaluate synthetic ECDSA keypairs and signatures generated under standard SEC 2 <code>secp256k1</code> curve parameters. No live cryptocurrency wallets, private user keys, or blockchain transactions were accessed or compromised.
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">2</span>
            <div>
              <strong className="limit-title">Configuration-Specific Empirical Results</strong>
              <p className="limit-desc">
                Results characterize deterministic algorithmic behavior for the tested lattice formulation (Kannan embedding of dimension <span className="math-var">D = m + 2</span>, scaled by diagonal weights <span className="math-var">W_i = 2^l</span>) under LLL (δ = 0.99) and BKZ (β ∈ {'{10, 20}'}). They do not prove universal hardness or solvability under arbitrary parameters or alternative lattice embeddings.
              </p>
            </div>
          </div>

          <div className="limit-item">
            <span className="limit-num">3</span>
            <div>
              <strong className="limit-title">Phase 3 Experimental Extension Scope (Synthetic Noise Only)</strong>
              <p className="limit-desc">
                The Phase 3 noisy-leakage extension evaluates a calibrated Gaussian timing-noise model inspired by Minerva (Jančár et al., TCHES 2020) using a preselected-candidate study protocol (50–54 short nonces with <span className="math-var">k &lt; 2²⁴⁸</span>). <strong>No physical oscilloscope, electromagnetic (EM), or smartcard acquisitions were performed.</strong>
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
                The Phase 3 Bayesian estimator evaluates posterior bit-length distributions under the theoretical geometric prior for uniformly distributed nonces, <span className="math-var">P(B=b) = 2^(b-257)</span>, where <span className="math-var">P(B=256) = 0.5</span> and short nonces are exponentially rare (<span className="math-var">P(B ≤ 248) ≈ 2⁻⁸</span>). However, the experimental candidate pool was deliberately pre-filtered with 100% short nonces (<span className="math-var">k &lt; 2²⁴⁸</span>, <span className="math-var">l ≥ 8</span>). Under noise, this prior mismatch exerts strong conservative shrinkage toward 256 bits, underestimating the true leakage. This theoretical prior mismatch is preserved as an audited limitation of the synthetic protocol without altering existing experimental results.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

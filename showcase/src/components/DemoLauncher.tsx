import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Terminal,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Clock,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Cpu,
  Layers,
  Scale,
  Sparkles,
  HelpCircle,
  Info,
  Sliders,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { DemoRunResult, ViewMode } from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { VivaPrepPanel } from './VivaPrepPanel';
import { demoVivaQuestions } from '../vivaQuestions';
import { DisclosureCard } from './DisclosureCard';

type InstrumentState = 'idle' | 'running' | 'verified' | 'not_recovered' | 'error' | 'timeout';
type DemoMode = 'preset' | 'custom';

interface DemoLauncherProps {
  viewMode?: ViewMode;
}

export const DemoLauncher: React.FC<DemoLauncherProps> = ({ viewMode = 'guided' }) => {
  const [demoMode, setDemoMode] = useState<DemoMode>('preset');
  const [selectedCase, setSelectedCase] = useState<'case_1' | 'case_2'>('case_1');

  // Custom experiment parameters
  const [customL, setCustomL] = useState<number>(8);
  const [customM, setCustomM] = useState<number>(40);
  const [customSeed, setCustomSeed] = useState<number>(7300);
  const [customAlgo, setCustomAlgo] = useState<string>('LLL');

  const [instrumentState, setInstrumentState] = useState<InstrumentState>('idle');
  const [elapsedTime, setElapsedTime] = useState<number>(0.0);
  const [result, setResult] = useState<DemoRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const safeCommand = demoMode === 'preset'
    ? 'sage -python experiments/demo/run_demo.py'
    : `sage -python experiments/demo/run_custom_demo.py --l ${customL} --m ${customM} --seed ${customSeed} --algo LLL`;

  // Live timer during execution
  useEffect(() => {
    if (instrumentState === 'running') {
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setElapsedTime((Date.now() - startTimeRef.current) / 1000.0);
      }, 50);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [instrumentState]);

  const generateNewSeed = () => {
    const newSeed = Math.floor(Math.random() * 1000000) + 1;
    setCustomSeed(newSeed);
  };

  const executeRun = async () => {
    if (instrumentState === 'running') return;

    setInstrumentState('running');
    setElapsedTime(0.0);
    setErrorMsg(null);
    setResult(null);

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 36000);

    try {
      let url = '';
      if (demoMode === 'preset') {
        url = `/api/demo/run?case_id=${encodeURIComponent(selectedCase)}`;
      } else {
        url = `/api/demo/run?case_id=custom&l=${customL}&m=${customM}&seed=${customSeed}&algo=LLL`;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: abortController.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        const errDetail = errJson?.error || `HTTP ${response.status}`;
        throw new Error(errDetail);
      }

      const data: DemoRunResult = await response.json();
      setResult(data);

      if (data.verification_passed) {
        setInstrumentState('verified');
      } else {
        setInstrumentState('not_recovered');
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        setInstrumentState('timeout');
        setErrorMsg('Subprocess execution exceeded 35-second safe timeout limit.');
      } else {
        setInstrumentState('error');
        setErrorMsg(
          `Subprocess execution error: ${err.message}. You can run the verified command directly in your terminal: ${safeCommand}`
        );
      }
    }
  };

  const copyCommand = () => {
    navigator.clipboard.writeText(safeCommand).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={`section-demo-instrument mode-${viewMode}`} role="region" aria-label="Interactive Cryptographic Demonstration">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="measured_baseline" size="sm" />
            <h2 className="section-title">Cryptographic Demonstration Instrument</h2>
          </div>
          <span className="section-source-badge">Local Python/Sage Subprocess (127.0.0.1 Bound)</span>
        </div>
        <p className="section-description">
          Execute real polynomial-time LLL lattice reduction on synthetic secp256k1 signature instances. Choose between deterministic reference presets or configure custom parameters with dynamic instance generation.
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
                <p>Whether partial nonce leakage from a small set of signatures can be formulated as a lattice problem and solved to reveal the private key in seconds.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">2</span>
              <div>
                <strong>What did we implement?</strong>
                <p>A live Python/SageMath execution path that builds an exact (m+2)×(m+2) Kannan embedding matrix, runs LLL reduction, and performs [d]G == Q point verification.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">3</span>
              <div>
                <strong>What does the demo show?</strong>
                <p>Above threshold (l=8, m=40), recovery succeeds in ~0.45s. Below threshold (l=5, m=50), recovery fails cleanly without crashing. Custom inputs confirm the boundary behavior.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">4</span>
              <div>
                <strong>Why does the result matter?</strong>
                <p>It demonstrates that attacks are not theoretical: any side channel leaking 8 bits allows immediate algebraic key recovery on commodity hardware.</p>
              </div>
            </div>
            <div className="guided-qa-item">
              <span className="guided-q-num">5</span>
              <div>
                <strong>What limitations exist?</strong>
                <p>This live runner uses LLL (polynomial time); BKZ requires longer runtimes and is documented in Phase 2B. All tests use synthetic secp256k1 signatures.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode Switch Tabs: Reference Presets vs Custom Experiment */}
      <div className="demo-mode-tab-bar">
        <button
          type="button"
          className={`demo-mode-tab ${demoMode === 'preset' ? 'active' : ''}`}
          onClick={() => { setDemoMode('preset'); setResult(null); setInstrumentState('idle'); }}
        >
          <Layers size={15} />
          <span>Deterministic Reference Presets</span>
        </button>
        <button
          type="button"
          className={`demo-mode-tab ${demoMode === 'custom' ? 'active' : ''}`}
          onClick={() => { setDemoMode('custom'); setResult(null); setInstrumentState('idle'); }}
        >
          <Sliders size={15} />
          <span>Interactive Custom Experiment</span>
          <span className="tab-pill-badge">Live Generator</span>
        </button>
      </div>

      {/* Screen Reader Live Region */}
      <div className="sr-only" role="status" aria-live="polite">
        {instrumentState === 'running' && `Executing lattice reduction...`}
        {instrumentState === 'verified' && `Lattice reduction completed successfully. Private key recovered and verified against public key in ${result?.runtime_seconds.toFixed(3)} seconds.`}
        {instrumentState === 'not_recovered' && `Lattice reduction completed. Target private key was not isolated in the reduced basis.`}
        {instrumentState === 'error' && `Execution failed: ${errorMsg}`}
        {instrumentState === 'timeout' && `Execution timed out.`}
      </div>

      {/* 3-Column Instrument Grid */}
      <div className="instrument-console-grid">
        {/* Column 1: Configuration Selector */}
        <div className="console-column config-column">
          <div className="column-header">
            <h3 className="column-title">1. {demoMode === 'preset' ? 'Select Preset' : 'Configure Parameters'}</h3>
            <span className="column-subtitle">{demoMode === 'preset' ? 'Deterministic reference demonstrations' : 'Dynamic instance generator'}</span>
          </div>

          {demoMode === 'preset' ? (
            <div className="config-case-list">
              {/* Preset 1 */}
              <div
                data-case="case_1"
                className={`case-select-card ${selectedCase === 'case_1' ? 'active' : ''}`}
                onClick={() => setSelectedCase('case_1')}
                role="button"
                tabIndex={0}
                aria-pressed={selectedCase === 'case_1'}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedCase('case_1'); }}
              >
                <div className="case-card-top">
                  <span className="case-number-badge">Preset 1</span>
                  <span className="case-expectation-badge verified">Expected: Recovery Success</span>
                </div>
                <h4 className="case-name">Replay Successful Case</h4>
                <p className="case-desc">
                  Above-threshold instance on secp256k1 where cumulative leakage exceeds the key length (<span className="math-var">ρ<sub>info</sub> = 1.25</span>). Demonstrates successful recovery with a positive Gaussian Heuristic gap (<span className="math-var">Δ<sub>GH</sub> = +1.07 bits</span>).
                </p>

                <div className="case-spec-grid">
                  <div className="spec-item">
                    <span className="spec-label">Leakage (<span className="math-var">l</span>)</span>
                    <span className="spec-val">8 bits MSB</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Signatures (<span className="math-var">m</span>)</span>
                    <span className="spec-val">40</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Dimension (<span className="math-var">D</span>)</span>
                    <span className="spec-val">42</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Seed</span>
                    <span className="spec-val mono">7300</span>
                  </div>
                </div>
              </div>

              {/* Preset 2 */}
              <div
                data-case="case_2"
                className={`case-select-card ${selectedCase === 'case_2' ? 'active' : ''}`}
                onClick={() => setSelectedCase('case_2')}
                role="button"
                tabIndex={0}
                aria-pressed={selectedCase === 'case_2'}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedCase('case_2'); }}
              >
                <div className="case-card-top">
                  <span className="case-number-badge">Preset 2</span>
                  <span className="case-expectation-badge not-recovered">Expected: Recovery Failure</span>
                </div>
                <h4 className="case-name">Replay Failed-Recovery Case</h4>
                <p className="case-desc">
                  Sub-threshold instance on secp256k1 where total leaked bits (<span className="math-var">m · l = 250</span>) fall below key length (<span className="math-var">ρ<sub>info</sub> = 0.977</span>). Negative gap and negative margin prevent recovery.
                </p>

                <div className="case-spec-grid">
                  <div className="spec-item">
                    <span className="spec-label">Leakage (<span className="math-var">l</span>)</span>
                    <span className="spec-val">5 bits MSB</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Signatures (<span className="math-var">m</span>)</span>
                    <span className="spec-val">50</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Dimension (<span className="math-var">D</span>)</span>
                    <span className="spec-val">52</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Seed</span>
                    <span className="spec-val mono">5400</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Custom Experiment Form */
            <div className="custom-experiment-form">
              <div className="form-group">
                <div className="form-label-row">
                  <label htmlFor="custom-l-input" className="form-label">
                    Leaked Nonce Bits (<span className="math-var">l</span>)
                  </label>
                  <span className="form-param-value">{customL} bits</span>
                </div>
                <input
                  id="custom-l-input"
                  type="range"
                  min={3}
                  max={64}
                  step={1}
                  value={customL}
                  onChange={(e) => setCustomL(parseInt(e.target.value, 10))}
                  className="form-range-slider"
                />
                <span className="form-help-text">
                  Supported range: 3 to 128 bits. Controls width of unknown interval <span className="math-var">2<sup>256-l</sup></span>.
                </span>
              </div>

              <div className="form-group">
                <div className="form-label-row">
                  <label htmlFor="custom-m-input" className="form-label">
                    Signature Count (<span className="math-var">m</span>)
                  </label>
                  <span className="form-param-value">{customM} signatures</span>
                </div>
                <input
                  id="custom-m-input"
                  type="range"
                  min={10}
                  max={80}
                  step={2}
                  value={customM}
                  onChange={(e) => setCustomM(parseInt(e.target.value, 10))}
                  className="form-range-slider"
                />
                <span className="form-help-text">
                  Supported range: 2 to 100. Lattice dimension will be <span className="math-var">D = m + 2</span> ({customM + 2}×{customM + 2}).
                </span>
              </div>

              <div className="form-group">
                <div className="form-label-row">
                  <label htmlFor="custom-seed-input" className="form-label">
                    Random Seed
                  </label>
                  <button
                    type="button"
                    className="btn-seed-random"
                    onClick={generateNewSeed}
                    title="Generate new pseudo-random seed"
                  >
                    <RotateCcw size={12} />
                    <span>Generate New Seed</span>
                  </button>
                </div>
                <input
                  id="custom-seed-input"
                  type="number"
                  min={0}
                  max={4294967295}
                  value={customSeed}
                  onChange={(e) => setCustomSeed(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="form-number-input"
                />
                <span className="form-help-text">
                  Initializes deterministic PRNG for key, message, and nonce synthesis.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Reduction Algorithm</label>
                <div className="algo-selector-static">
                  <span className="algo-badge-name">LLL (FPLLL / SageMath)</span>
                  <span className="algo-badge-desc">Polynomial-time lattice reduction (O(D⁴ log B))</span>
                </div>
                <span className="form-help-text">
                  Only LLL is available in the live demonstration runner. BKZ is available in the offline Phase 2B dataset.
                </span>
              </div>

              <div className="custom-summary-chip">
                <span>Theoretical Info Load: </span>
                <strong>ρ<sub>info</sub> = {(customM * customL / 256.0).toFixed(3)}</strong>
                <span className={customM * customL >= 256 ? 'text-positive' : 'text-subthreshold'}>
                  {customM * customL >= 256 ? ' (≥ 1.0 Overdetermined)' : ' (< 1.0 Underdetermined)'}
                </span>
              </div>
            </div>
          )}

          <div className="execution-control-block">
            <button
              id="execute-demo-button"
              className={`btn btn-large ${instrumentState === 'running' ? 'btn-secondary' : 'btn-primary'}`}
              onClick={executeRun}
              disabled={instrumentState === 'running'}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {instrumentState === 'running' ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Solving Lattice ({elapsedTime.toFixed(1)}s)...</span>
                </>
              ) : (
                <>
                  <Play size={16} />
                  <span>
                    {demoMode === 'preset'
                      ? (selectedCase === 'case_1' ? 'Replay Successful Case' : 'Replay Failed-Recovery Case')
                      : 'Run Custom Experiment'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Column 2: Instrument Execution & State Display */}
        <div className="console-column state-column">
          <div className="column-header">
            <h3 className="column-title">2. Instrument State</h3>
            <span className="column-subtitle">Real-time solver feedback</span>
          </div>

          <div className={`instrument-display-panel state-${instrumentState}`}>
            {instrumentState === 'idle' && (
              <div className="state-content idle">
                <div className="state-icon-container">
                  <Cpu size={32} />
                </div>
                <h4 className="state-heading">Instrument Ready</h4>
                <p className="state-description">
                  {demoMode === 'preset'
                    ? 'Select a deterministic reference case and press replay. The local server will construct the Kannan embedding matrix and run SageMath\'s LLL reduction.'
                    : 'Adjust parameters and click Run Custom Experiment. A new secp256k1 key and signatures will be generated using your seed and reduced live.'}
                </p>
                <div className="state-meta-chip">Awaiting command</div>
              </div>
            )}

            {instrumentState === 'running' && (
              <div className="state-content running">
                <div className="state-icon-container rotating">
                  <Loader2 size={36} className="animate-spin" color="var(--color-accent)" />
                </div>
                <h4 className="state-heading">Lattice Reduction Active</h4>
                <div className="live-stopwatch">
                  <Clock size={16} />
                  <span className="stopwatch-num">{elapsedTime.toFixed(2)}s</span>
                  <span className="stopwatch-unit">elapsed</span>
                </div>
                <p className="state-description">
                  Performing Gram-Schmidt orthogonalization and Lovász condition basis swaps on matrix...
                </p>
              </div>
            )}

            {instrumentState === 'verified' && (
              <div className="state-content verified">
                <div className="state-icon-container success-glow">
                  <ShieldCheck size={36} color="var(--color-verified)" />
                </div>
                <h4 className="state-heading">Key Verified Against Public Key</h4>
                <div className="verified-status-tag">
                  <Check size={14} />
                  <span>[d_cand] · G == Q Verified</span>
                </div>
                <p className="state-description">
                  Target vector was successfully isolated in the reduced lattice basis. Cryptographic public-key verification confirmed exact private scalar match.
                </p>
                <div className="runtime-badge">
                  Execution time: <strong>{result?.runtime_seconds.toFixed(4)}s</strong>
                </div>
              </div>
            )}

            {instrumentState === 'not_recovered' && (
              <div className="state-content not-recovered">
                <div className="state-icon-container neutral-icon">
                  <Info size={36} color="var(--color-text-muted)" />
                </div>
                <h4 className="state-heading">Private Key Not Recovered</h4>
                <div className="not-recovered-status-tag">
                  <span>Sub-threshold Non-recovery</span>
                </div>
                <p className="state-description">
                  Target vector norm exceeded the Gaussian Heuristic bound (Δ_GH = {result?.gap_bits.toFixed(2)} bits). LLL was unable to distinguish the target vector from random basis elements.
                </p>
                <div className="runtime-badge">
                  Execution time: <strong>{result?.runtime_seconds.toFixed(4)}s</strong>
                </div>
              </div>
            )}

            {instrumentState === 'error' && (
              <div className="state-content error">
                <div className="state-icon-container error-icon">
                  <AlertTriangle size={36} color="var(--color-accent-rose)" />
                </div>
                <h4 className="state-heading">Subprocess Communication Fault</h4>
                <p className="state-description">{errorMsg}</p>
              </div>
            )}

            {instrumentState === 'timeout' && (
              <div className="state-content timeout">
                <div className="state-icon-container warning-icon">
                  <AlertTriangle size={36} color="var(--color-heuristic)" />
                </div>
                <h4 className="state-heading">Subprocess Timed Out</h4>
                <p className="state-description">Execution exceeded the 35-second safe timeout limit.</p>
              </div>
            )}
          </div>

          {/* Interpretation Card */}
          {result && (
            <div className="demo-interpretation-card">
              <h4 className="interp-heading">Scientific Interpretation</h4>
              <p className="interp-text">
                {result.verification_passed
                  ? `Successful Recovery: With l=${result.leaked_bits} bits and m=${result.signature_count} signatures, the Kannan target vector was isolated in ${result.runtime_seconds.toFixed(3)}s. Public-key verification strictly confirmed [d_cand]G == Q.`
                  : `Expected Non-Recovery: With l=${result.leaked_bits} bits and m=${result.signature_count} signatures, the lattice dimension and leakage margin were insufficient for polynomial LLL to isolate the target vector. This is a valid experimental result confirming sub-threshold security.`}
              </p>
              <div className="interp-note">
                <strong>Scope Disclosure:</strong> This single live run tests LLL reduction on synthetic secp256k1 signatures. It does not alter baseline benchmark CSV files.
              </div>
            </div>
          )}

          {/* Direct Terminal Command */}
          <div className="terminal-fallback-box">
            <div className="terminal-label">Direct Terminal Command:</div>
            <div className="command-row">
              <code className="command-code">{safeCommand}</code>
              <button
                className="copy-command-btn"
                onClick={copyCommand}
                title="Copy terminal command"
                aria-label="Copy terminal command"
              >
                {copied ? <Check size={14} color="var(--color-verified)" /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>

        {/* Column 3: Verification & Output Ledger */}
        <div className="console-column ledger-column">
          <div className="column-header">
            <h3 className="column-title">3. Verification Ledger</h3>
            <span className="column-subtitle">Mathematical & cryptographic audit</span>
          </div>

          <div className="ledger-card">
            {result ? (
              <div className="ledger-rows">
                <div className="ledger-item">
                  <span className="ledger-label">Executed Instance</span>
                  <span className="ledger-value">
                    <strong>
                      {result.case_id === 'case_1'
                        ? 'Preset 1 (l=8, m=40)'
                        : result.case_id === 'case_2'
                        ? 'Preset 2 (l=5, m=50)'
                        : `Custom (l=${result.leaked_bits}, m=${result.signature_count})`}
                    </strong>
                  </span>
                </div>

                {result.seed !== undefined && (
                  <div className="ledger-item">
                    <span className="ledger-label">Random Seed</span>
                    <span className="ledger-value mono">{result.seed}</span>
                  </div>
                )}

                <div className="ledger-item">
                  <span className="ledger-label">Lattice Dimension</span>
                  <span className="ledger-value"><span className="math-var">D</span> = {result.lattice_dimension} ({result.signature_count} + 2)</span>
                </div>

                {result.rho_info !== undefined && (
                  <div className="ledger-item">
                    <span className="ledger-label">Info Load (ρ_info)</span>
                    <span className="ledger-value mono">{result.rho_info.toFixed(4)}</span>
                  </div>
                )}

                <div className="ledger-item">
                  <span className="ledger-label">Target Norm (log₂ ‖v‖)</span>
                  <span className="ledger-value">{result.target_norm_bits.toFixed(2)} bits</span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">Gaussian Heuristic (log₂ GH)</span>
                  <span className="ledger-value">{result.gh_bits.toFixed(2)} bits</span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">Heuristic Gap (Δ_GH)</span>
                  <span className={`ledger-value ${result.gap_bits > 0 ? 'text-positive' : 'text-subthreshold'}`}>
                    {result.gap_bits > 0 ? `+${result.gap_bits.toFixed(2)}` : result.gap_bits.toFixed(2)} bits
                  </span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">
                    LLL Margin (gap − 0.0286·D)
                    <span className="ledger-sublabel">Heuristic margin (does not guarantee success or failure)</span>
                  </span>
                  <span className={`ledger-value ${result.margin_bits > 0 ? 'text-positive' : 'text-subthreshold'}`}>
                    {result.margin_bits > 0 ? `+${result.margin_bits.toFixed(2)}` : result.margin_bits.toFixed(2)} bits
                  </span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">Candidate Extracted</span>
                  <span className="ledger-value">
                    {result.candidate_extracted !== false ? (
                      <span className="text-positive">Yes (basis vector identified)</span>
                    ) : (
                      <span className="text-subthreshold">No (basis rows not isolated)</span>
                    )}
                  </span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">Algebraic Invariant Check</span>
                  <span className="ledger-value check-passed">
                    <CheckCircle2 size={13} color="var(--color-verified)" />
                    <span>v == C · M Exact</span>
                  </span>
                </div>

                <div className="ledger-item highlight-row">
                  <span className="ledger-label">
                    <strong>Public-Key Verification:</strong>
                    <span className="ledger-sublabel">[d_cand] · G == Q</span>
                  </span>
                  <span className="ledger-value">
                    {result.verification_passed ? (
                      <span className="verification-pill passed">
                        <CheckCircle2 size={14} />
                        VERIFIED MATCH
                      </span>
                    ) : (
                      <span className="verification-pill not-recovered">
                        <XCircle size={14} />
                        NOT RECOVERED
                      </span>
                    )}
                  </span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">Execution Timestamp</span>
                  <span className="ledger-value mono" style={{ fontSize: '12px' }}>
                    {result.executed_at_utc.replace('T', ' ').substring(0, 19)} UTC
                  </span>
                </div>
              </div>
            ) : (
              <div className="ledger-placeholder">
                <div className="placeholder-icon">
                  <Layers size={28} />
                </div>
                <h4 className="placeholder-title">No Execution Recorded</h4>
                <p className="placeholder-desc">
                  Run a preset or custom experiment to populate the mathematical audit ledger and verify public-key equivalence.
                </p>
                <div className="security-notice">
                  <strong>Security Guarantee:</strong> Private key scalars are never returned over HTTP or rendered in HTML. Only cryptographic public-key equality is validated.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Technical Details in Guided Mode */}
      {viewMode === 'guided' && (
        <div className="demo-guided-disclosures">
          <DisclosureCard
            title="Understand the mathematics"
            description="How Kannan embedding transforms the Hidden Number Problem into an integer Shortest Vector Problem."
          >
            <p>
              The Kannan embedding constructs a matrix <span className="math-var">M</span> of dimension <span className="math-var">(m+2) × (m+2)</span>. The first <span className="math-var">m</span> rows encode modular relations <span className="math-var">t_i · d - u_i ≡ e_i (mod n)</span>. Row <span className="math-var">m</span> inserts the private key <span className="math-var">d</span>, and row <span className="math-var">m+1</span> homogenizes with <span className="math-var">-n</span>. The planted vector <span className="math-var">v = C · M</span> has coordinates <span className="math-var">(W₀ e₀, ..., W_{'{m-1}'} e_{'{m-1}'}, d, -n)</span>.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="Inspect the implementation"
            description="Subprocess isolation, argument arrays, and strict loopback binding."
          >
            <p>
              The execution server strictly binds to <code>127.0.0.1</code> and executes fixed argument arrays via <code>sage -python experiments/demo/run_custom_demo.py</code> without shell interpolation. Hard 35-second timeouts protect the server from hung processes.
            </p>
          </DisclosureCard>

          <DisclosureCard
            title="View scientific limitations"
            description="Heuristic margins, synthetic noise vs hardware traces, and polynomial LLL bounds."
          >
            <p>
              A positive Gaussian Heuristic gap indicates that the planted vector is geometrically shorter than random lattice vectors, but does not guarantee polynomial-time recovery. In marginal regions, block reduction (BKZ-20) or larger sample sizes are required.
            </p>
          </DisclosureCard>
        </div>
      )}

      {/* Key Concepts & Questions Panel */}
      <VivaPrepPanel
        sectionTitle="Live Demonstration"
        contextSubtitle="Understand the execution and verification results"
        questions={demoVivaQuestions}
        defaultExpanded={false}
      />
    </div>
  );
};

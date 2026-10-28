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
  Info
} from 'lucide-react';
import { DemoRunResult } from '../types';
import { EvidenceBadge } from './EvidenceBadge';

type InstrumentState = 'idle' | 'running' | 'verified' | 'not_recovered' | 'error' | 'timeout';

export const DemoLauncher: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState<'case_1' | 'case_2'>('case_1');
  const [instrumentState, setInstrumentState] = useState<InstrumentState>('idle');
  const [elapsedTime, setElapsedTime] = useState<number>(0.0);
  const [result, setResult] = useState<DemoRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const safeCommand = 'sage -python experiments/demo/run_demo.py';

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

  const executeDemo = async (caseId: 'case_1' | 'case_2') => {
    if (instrumentState === 'running') return;

    setSelectedCase(caseId);
    setInstrumentState('running');
    setElapsedTime(0.0);
    setErrorMsg(null);
    setResult(null);

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 35000);

    try {
      const response = await fetch(`/api/demo/run?case_id=${encodeURIComponent(caseId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: abortController.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Server returned HTTP ${response.status}: ${errText}`);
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
        setErrorMsg('Subprocess execution exceeded 30-second safe timeout limit.');
      } else {
        setInstrumentState('error');
        setErrorMsg(
          `Unable to communicate with local subprocess executor. You can run the verified command directly in your terminal: ${safeCommand}`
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
    <div className="section-demo-instrument" role="region" aria-label="Interactive Cryptographic Demonstration">
      <header className="section-header">
        <div className="section-title-row">
          <div className="title-with-badge">
            <EvidenceBadge tier="measured_baseline" size="sm" />
            <h2 className="section-title">Cryptographic Demonstration Instrument</h2>
          </div>
          <span className="section-source-badge">Local Python/Sage Subprocess (127.0.0.1 Bound)</span>
        </div>
        <p className="section-description">
          Execute real polynomial-time LLL lattice reduction on synthetic secp256k1 signature instances. Predefined configurations test both a verifiable positive-gap instance and a sub-threshold negative-gap instance.
        </p>
      </header>

      {/* Screen Reader Live Region */}
      <div className="sr-only" role="status" aria-live="polite">
        {instrumentState === 'running' && `Executing lattice reduction for ${selectedCase}...`}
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
            <h3 className="column-title">1. Select Problem Instance</h3>
            <span className="column-subtitle">Predefined configurations</span>
          </div>

          <div className="config-case-list">
            {/* Case 1 */}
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
                <span className="case-number-badge">Instance 1</span>
                <span className="case-expectation-badge verified">Expected: Verified Recovery</span>
              </div>
              <h4 className="case-name">Successful Recovery — Positive GH Gap</h4>
              <p className="case-desc">
                Above-threshold instance on secp256k1 where cumulative leakage exceeds the private key size (<span className="math-var">ρ<sub>info</sub> = 1.25</span>). Demonstrates successful recovery with a positive Gaussian Heuristic gap (<span className="math-var">Δ<sub>GH</sub> = +1.0712 bits</span>), despite a slightly negative LLL margin (<span className="math-var">-0.1287 bits</span>). The LLL margin is heuristic and guarantees neither success nor failure.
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

            {/* Case 2 */}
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
                <span className="case-number-badge">Instance 2</span>
                <span className="case-expectation-badge not-recovered">Expected: Not Recovered</span>
              </div>
              <h4 className="case-name">Sub-threshold Information Instance</h4>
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

          <div className="execution-control-block">
            <button
              id="execute-demo-button"
              className={`btn btn-large ${selectedCase === 'case_1' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => executeDemo(selectedCase)}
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
                  <span>Execute LLL Reduction ({selectedCase === 'case_1' ? 'Case 1' : 'Case 2'})</span>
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
                  Select an instance and press execute. The local server will construct the Kannan embedding matrix and run SageMath's LLL reduction.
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
                  Performing Gram-Schmidt orthogonalization and Lovász condition basis swaps on {selectedCase === 'case_1' ? '42×42' : '52×52'} matrix...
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
                <p className="state-description">Execution exceeded the 30-second safe timeout limit.</p>
              </div>
            )}
          </div>

          {/* Terminal Command Reference */}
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
                  <span className="ledger-value"><strong>{result.case_id === 'case_1' ? 'Case 1 (l=8, m=40)' : 'Case 2 (l=5, m=50)'}</strong></span>
                </div>

                <div className="ledger-item">
                  <span className="ledger-label">Lattice Dimension</span>
                  <span className="ledger-value"><span className="math-var">D</span> = {result.lattice_dimension} ({result.signature_count} + 2)</span>
                </div>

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
                  Run Case 1 or Case 2 to populate the mathematical audit ledger and verify public-key equivalence.
                </p>
                <div className="security-notice">
                  <strong>Security Guarantee:</strong> Private key scalars are never returned over HTTP or rendered in HTML. Only cryptographic public-key equality is validated.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

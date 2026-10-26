import React, { useState } from 'react';
import { DemoRunResult } from '../types';

export const DemoLauncher: React.FC = () => {
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeCase, setActiveCase] = useState<string | null>(null);
  const [result, setResult] = useState<DemoRunResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const safeCommand = 'sage -python experiments/demo/run_demo.py';

  const runDemoCase = async (caseId: 'case_1' | 'case_2') => {
    setIsRunning(true);
    setActiveCase(caseId);
    setErrorMsg(null);
    setResult(null);

    try {
      const response = await fetch(`/api/demo/run?case_id=${encodeURIComponent(caseId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Server returned HTTP ${response.status}: ${errText}`);
      }

      const data: DemoRunResult = await response.json();
      setResult(data);
    } catch (err: any) {
      console.warn('Backend execution error:', err);
      setErrorMsg(
        `Unable to reach local demo backend or subprocess execution timed out. You can run the verified command directly in your terminal: ${safeCommand}`
      );
    } finally {
      setIsRunning(false);
    }
  };

  const copyCommand = () => {
    navigator.clipboard.writeText(safeCommand).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="section-demo">
      <div className="card">
        <div className="card-title">
          <span>Live Deterministic Demonstration Launcher</span>
          <span className="card-subtitle">Local Subprocess Executor (127.0.0.1 Bound)</span>
        </div>

        <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '14px' }}>
          This launcher executes the verified deterministic research demo (<code>experiments/demo/run_demo.py</code>) via a safe local backend bound strictly to <code>127.0.0.1</code>. The backend accepts only predefined case identifiers and uses argument arrays with a 30-second subprocess timeout.
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
          <button
            className="btn btn-primary"
            onClick={() => runDemoCase('case_1')}
            disabled={isRunning}
          >
            {isRunning && activeCase === 'case_1' ? 'Executing Case 1...' : 'Run Case 1: Positive Margin (Expected SUCCESS)'}
          </button>

          <button
            className="btn btn-danger"
            onClick={() => runDemoCase('case_2')}
            disabled={isRunning}
          >
            {isRunning && activeCase === 'case_2' ? 'Executing Case 2...' : 'Run Case 2: Negative Gap (Expected FAILURE)'}
          </button>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="alert-box alert-warning">
            <strong>Subprocess Notice:</strong> {errorMsg}
          </div>
        )}

        {/* Result Card */}
        {result && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-dim)', borderRadius: '5px', padding: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid var(--border-dim)', paddingBottom: '8px' }}>
              <div>
                <strong style={{ color: '#fff', fontSize: '15px' }}>{result.case_title}</strong>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                  Executed at: {result.executed_at_utc.replace('T', ' ').substring(0, 19)} UTC
                </div>
              </div>
              <span className={`badge-pill ${result.success ? 'badge-success' : 'badge-failure'}`} style={{ fontSize: '12px', padding: '4px 10px' }}>
                {result.success ? 'ATTACK SUCCESS' : 'ATTACK FAILURE'}
              </span>
            </div>

            <div className="inspector-grid">
              <div className="inspector-item">
                <div className="label">Parameters</div>
                <div className="val">l = {result.leaked_bits} bits, m = {result.signature_count} signatures</div>
              </div>

              <div className="inspector-item">
                <div className="label">Lattice Dimension</div>
                <div className="val">D = {result.lattice_dimension} (Kannan matrix)</div>
              </div>

              <div className="inspector-item">
                <div className="label">Reduction Algorithm</div>
                <div className="val">{result.reduction_algorithm}</div>
              </div>

              <div className="inspector-item">
                <div className="label">LLL Execution Runtime</div>
                <div className="val">{result.runtime_seconds.toFixed(4)} s</div>
              </div>

              <div className="inspector-item">
                <div className="label">Gaussian Heuristic Gap</div>
                <div className="val" style={{ color: result.gap_bits > 0 ? '#34d399' : '#f87171' }}>
                  {result.gap_bits > 0 ? '+' : ''}{result.gap_bits.toFixed(4)} bits
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">LLL Margin (gap - 0.0286*D)</div>
                <div className="val">{result.margin_bits.toFixed(4)} bits</div>
              </div>

              <div className="inspector-item">
                <div className="label">Algebraic Check (v = C*M)</div>
                <div className="val">{result.algebraic_check_passed ? 'PASSED (Exact)' : 'FAILED'}</div>
              </div>

              <div className="inspector-item">
                <div className="label">Public-Key Verification ([d]G == Q)</div>
                <div className="val" style={{ color: result.verification_passed ? '#34d399' : '#f87171' }}>
                  {result.verification_passed ? 'VERIFIED (True)' : 'UNVERIFIED / NONE'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Read-only Manual Execution Instructions */}
        <div style={{ background: '#0a0e14', border: '1px solid var(--border-dim)', borderRadius: '4px', padding: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)' }}>
              Manual Terminal Reproduction Command
            </span>
            <button className="btn" onClick={copyCommand}>
              {copied ? 'Copied to Clipboard!' : 'Copy Safe Command'}
            </button>
          </div>
          <pre style={{ color: '#38bdf8', fontSize: '13px', overflowX: 'auto', padding: '8px 0' }}>
            <code>{safeCommand}</code>
          </pre>
          <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '6px' }}>
            Target execution time: &lt; 30 seconds (measured: 2.73s). Executes both Case 1 and Case 2 sequentially on synthetic keys.
          </div>
        </div>

        {/* Safety & Integrity Note */}
        <div className="provenance-bar">
          <span>Security Policy: <strong>Zero Private Keys or Raw Secrets Returned</strong></span>
          <span>Target Script: <code>experiments/demo/run_demo.py</code></span>
          <span>Local Binding: <code>127.0.0.1 only</code></span>
        </div>
      </div>
    </div>
  );
};

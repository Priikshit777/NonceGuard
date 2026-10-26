import React, { useState } from 'react';
import { Play, Terminal, CheckCircle2, XCircle, Copy, Check, Clock, AlertTriangle, Loader2, ShieldCheck, Cpu } from 'lucide-react';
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
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={18} color="var(--accent-cyan)" />
            Live Deterministic Demonstration Launcher
          </span>
          <span className="card-subtitle">Local Subprocess Executor (127.0.0.1 Bound)</span>
        </div>

        <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '18px', lineHeight: '1.6' }}>
          This launcher executes the verified deterministic research demo (<code>experiments/demo/run_demo.py</code>) via a safe local backend bound strictly to <code>127.0.0.1</code>. The backend accepts only predefined case identifiers and uses argument arrays with a 30-second subprocess timeout.
        </p>

        {/* Pre-run Case Comparison Cards with distinct visual identities */}
        <div className="demo-preset-grid">
          {/* Preset Case 1: Solvable */}
          <div className="preset-card preset-card-success" style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong style={{ color: '#fff', fontSize: '14.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={16} color="var(--accent-emerald)" />
                  Case 1: Positive Margin Instance
                </strong>
                <span className="badge-pill badge-success">Expected SUCCESS</span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.45' }}>
                Solvable configuration on secp256k1 where the target vector norm is below the Gaussian Heuristic bound, allowing LLL reduction to recover the private key.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <span className="status-tag">Leak: <span className="math-var">l</span> = 8 bits MSB</span>
                <span className="status-tag">Signatures: <span className="math-var">m</span> = 40</span>
                <span className="status-tag">Lattice Dim: <span className="math-var">D</span> = 42</span>
                <span className="status-tag">Seed: 7300</span>
                <span className="status-tag" style={{ color: '#34d399', background: 'rgba(16, 185, 129, 0.1)' }}>
                  Gap: +1.07 bits
                </span>
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => runDemoCase('case_1')}
              disabled={isRunning}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {isRunning && activeCase === 'case_1' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Executing LLL Reduction...</span>
                </>
              ) : (
                <>
                  <Play size={14} />
                  <span>Run Case 1 (Expected SUCCESS)</span>
                </>
              )}
            </button>
          </div>

          {/* Preset Case 2: Sub-threshold */}
          <div className="preset-card preset-card-failure" style={{ borderColor: 'rgba(244, 63, 94, 0.3)' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <strong style={{ color: '#fff', fontSize: '14.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Cpu size={16} color="var(--accent-rose)" />
                  Case 2: Negative Gap Instance
                </strong>
                <span className="badge-pill badge-failure">Expected FAILURE</span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: '1.45' }}>
                Sub-threshold configuration where the target vector norm exceeds the Gaussian Heuristic expectation. LLL fails to isolate the target vector.
              </p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <span className="status-tag">Leak: <span className="math-var">l</span> = 5 bits MSB</span>
                <span className="status-tag">Signatures: <span className="math-var">m</span> = 50</span>
                <span className="status-tag">Lattice Dim: <span className="math-var">D</span> = 52</span>
                <span className="status-tag">Seed: 5400</span>
                <span className="status-tag" style={{ color: '#f87171', background: 'rgba(244, 63, 94, 0.1)' }}>
                  Gap: −0.53 bits
                </span>
              </div>
            </div>
            <button
              className="btn btn-danger"
              onClick={() => runDemoCase('case_2')}
              disabled={isRunning}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {isRunning && activeCase === 'case_2' ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Executing LLL Reduction...</span>
                </>
              ) : (
                <>
                  <Play size={14} />
                  <span>Run Case 2 (Expected FAILURE)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="alert-box alert-warning">
            <strong>Subprocess Notice:</strong> {errorMsg}
          </div>
        )}

        {/* Result Card with Smooth Fade-in */}
        {result && (
          <div className="animate-fade-in" style={{ background: 'var(--bg-card)', border: `1px solid ${result.success ? 'rgba(16, 185, 129, 0.4)' : 'rgba(244, 63, 94, 0.4)'}`, borderRadius: '8px', padding: '18px', marginBottom: '20px', boxShadow: result.success ? '0 8px 24px rgba(16, 185, 129, 0.15)' : '0 8px 24px rgba(244, 63, 94, 0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid var(--border-dim)', paddingBottom: '10px' }}>
              <div>
                <strong style={{ color: '#fff', fontSize: '15px' }}>{result.case_title}</strong>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                  Executed at: {result.executed_at_utc.replace('T', ' ').substring(0, 19)} UTC (Subprocess Wall Time: {result.runtime_seconds.toFixed(4)}s)
                </div>
              </div>
              <span className={`badge-pill ${result.success ? 'badge-success' : 'badge-failure'}`} style={{ fontSize: '12px', padding: '5px 12px', fontWeight: 700 }}>
                {result.success ? 'ATTACK SUCCESS: KEY RECOVERED' : 'ATTACK FAILURE: TARGET NOT FOUND'}
              </span>
            </div>

            <div className="inspector-grid">
              <div className="inspector-item">
                <div className="label">Parameters</div>
                <div className="val"><span className="math-var">l</span> = {result.leaked_bits} bits, <span className="math-var">m</span> = {result.signature_count} signatures</div>
              </div>

              <div className="inspector-item">
                <div className="label">Lattice Dimension</div>
                <div className="val"><span className="math-var">D</span> = {result.lattice_dimension} (Kannan matrix)</div>
              </div>

              <div className="inspector-item">
                <div className="label">Reduction Engine</div>
                <div className="val">{result.reduction_algorithm}</div>
              </div>

              <div className="inspector-item">
                <div className="label">Reduction Runtime</div>
                <div className="val"><code>{result.runtime_seconds.toFixed(4)} s</code></div>
              </div>

              <div className="inspector-item">
                <div className="label">Gaussian Heuristic Gap</div>
                <div className="val" style={{ color: result.gap_bits > 0 ? '#34d399' : '#f87171' }}>
                  {result.gap_bits > 0 ? '+' : ''}{result.gap_bits.toFixed(4)} bits
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">LLL Margin (gap − 0.0286 · D)</div>
                <div className="val" style={{ color: result.margin_bits > 0 ? '#34d399' : '#f87171' }}>
                  {result.margin_bits > 0 ? '+' : ''}{result.margin_bits.toFixed(4)} bits
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">Algebraic Check (v = C · M)</div>
                <div className="val" style={{ color: result.algebraic_check_passed ? '#34d399' : '#f87171' }}>
                  {result.algebraic_check_passed ? 'PASSED (Exact Lattice Vector)' : 'FAILED'}
                </div>
              </div>

              <div className="inspector-item">
                <div className="label">Public-Key Verification ([d]G == Q)</div>
                <div className="val" style={{ color: result.verification_passed ? '#34d399' : '#f87171' }}>
                  {result.verification_passed ? 'VERIFIED (Ground-truth Match)' : 'UNVERIFIED / NONE'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Read-only Manual Execution Instructions */}
        <div style={{ background: '#0a0e14', border: '1px solid var(--border-dim)', borderRadius: '6px', padding: '14px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#fff', fontFamily: 'var(--font-mono)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={14} color="var(--accent-cyan)" />
              Manual Terminal Reproduction Command
            </span>
            <button className="btn" onClick={copyCommand} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px' }}>
              {copied ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
              {copied ? 'Copied to Clipboard!' : 'Copy Safe Command'}
            </button>
          </div>

          <pre style={{ color: '#38bdf8', fontSize: '13px', overflowX: 'auto', padding: '8px 0', margin: 0 }}>
            <code>{safeCommand}</code>
          </pre>
          <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '8px' }}>
            Target execution time: &lt; 30 seconds (measured: 2.63s). Executes both Case 1 and Case 2 sequentially on synthetic keys with zero private keys logged.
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


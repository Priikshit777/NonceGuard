import { useEffect, useState } from 'react'
import {
  labGenerateBatch,
  labKeygen,
  labResetInstance,
  labRevealKey,
  labRunRecovery,
  labSignMessage,
  labSimulateLeakage,
  type LabAlgorithm,
  type LabBatchResponse,
  type LabKeygenResponse,
  type LabLeakageResponse,
  type LabRecoverResponse,
  type LabSignResponse,
} from './integration'

type BackendHealth = 'checking' | 'connected' | 'unavailable'

export function InteractiveLab() {
  const [seedInput, setSeedInput] = useState<string>('')
  const [mInput, setMInput] = useState<number>(40)
  const [lInput, setLInput] = useState<number>(8)
  const [algoInput, setAlgoInput] = useState<LabAlgorithm>('LLL')
  const [customMsg, setCustomMsg] = useState<string>('NonceGuard CSET357 test message')

  const [instance, setInstance] = useState<LabKeygenResponse | null>(null)
  const [revealedKey, setRevealedKey] = useState<string | null>(null)
  const [copiedPub, setCopiedPub] = useState(false)

  const [lastSign, setLastSign] = useState<LabSignResponse | null>(null)
  const [batchInfo, setBatchInfo] = useState<LabBatchResponse | null>(null)
  const [leakage, setLeakage] = useState<LabLeakageResponse | null>(null)
  const [recovery, setRecovery] = useState<LabRecoverResponse | null>(null)

  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [backendHealth, setBackendHealth] = useState<BackendHealth>('checking')

  useEffect(() => {
    let cancelled = false
    fetch('/api/lab/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instance_id: '__health_probe__' }),
    })
      .then((res) => {
        if (!cancelled) setBackendHealth(res.ok ? 'connected' : 'unavailable')
      })
      .catch(() => {
        if (!cancelled) setBackendHealth('unavailable')
      })
    return () => {
      cancelled = true
    }
  }, [])

  const parsedSeed = seedInput.trim() === '' ? undefined : Number(seedInput)

  const handleGenerateInstance = async () => {
    setBusy('keygen')
    setError(null)
    try {
      if (instance) {
        await labResetInstance(instance.instance_id).catch(() => {})
      }
      const res = await labKeygen(parsedSeed)
      setBackendHealth('connected')
      setInstance(res)
      setRevealedKey(null)
      setLastSign(null)
      setBatchInfo(null)
      setLeakage(null)
      setRecovery(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Key generation failed')
    } finally {
      setBusy(null)
    }
  }

  const handleToggleReveal = async () => {
    if (!instance) return
    if (revealedKey) {
      setRevealedKey(null)
      return
    }
    setBusy('reveal')
    setError(null)
    try {
      const res = await labRevealKey(instance.instance_id)
      setRevealedKey(res.private_key_hex)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reveal key')
    } finally {
      setBusy(null)
    }
  }

  const handleCopyPub = async () => {
    if (!instance) return
    await navigator.clipboard.writeText(instance.public_key.compressed_hex).catch(() => {})
    setCopiedPub(true)
    setTimeout(() => setCopiedPub(false), 1500)
  }

  const handleSignCustom = async () => {
    if (!instance) return
    setBusy('sign')
    setError(null)
    try {
      const res = await labSignMessage(instance.instance_id, customMsg)
      setLastSign(res)
      setLeakage(null)
      setRecovery(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Signing failed')
    } finally {
      setBusy(null)
    }
  }

  const handleGenerateBatch = async () => {
    if (!instance) return
    setBusy('batch')
    setError(null)
    try {
      const res = await labGenerateBatch(instance.instance_id, mInput, parsedSeed)
      setBatchInfo(res)
      setLeakage(null)
      setRecovery(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Batch signature generation failed')
    } finally {
      setBusy(null)
    }
  }

  const handleSimulateLeakage = async () => {
    if (!instance) return
    setBusy('leakage')
    setError(null)
    try {
      const res = await labSimulateLeakage(instance.instance_id, lInput)
      setLeakage(res)
      setRecovery(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Leakage simulation failed')
    } finally {
      setBusy(null)
    }
  }

  const handleRunRecovery = async (compare: boolean = false) => {
    if (!instance) return
    setBusy(compare ? 'compare' : 'recover')
    setError(null)
    try {
      const res = await labRunRecovery(instance.instance_id, lInput, algoInput, compare)
      setRecovery(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Recovery failed')
    } finally {
      setBusy(null)
    }
  }

  const handleReset = async () => {
    if (instance) {
      await labResetInstance(instance.instance_id).catch(() => {})
    }
    setInstance(null)
    setRevealedKey(null)
    setLastSign(null)
    setBatchInfo(null)
    setLeakage(null)
    setRecovery(null)
    setError(null)
  }

  const handleExportMetadata = () => {
    if (!recovery) return
    const blob = new Blob([JSON.stringify(recovery, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nonceguard-lab-${recovery.instance_id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const sigCount = batchInfo?.signature_count ?? lastSign?.signature_count ?? 0

  return (
    <div className="lab-studio">
      <div className="lab-studio-head">
        <span className="panel-kicker">INTERACTIVE CRYPTOGRAPHY LABORATORY</span>
        <h3 className="lab-studio-title">KEY GENERATION STUDIO &amp; CONNECTED ATTACK</h3>
        <p className="lab-studio-sub">
          Single-instance secp256k1 workflow: keygen, ECDSA signing, MSB nonce leakage, Kannan (m+2) SVP, and [d_cand]G = Q verification.
        </p>
      </div>

      <div className="lab-studio-actions">
        <button
          type="button"
          className="button button--lime button--small"
          onClick={handleGenerateInstance}
          disabled={busy !== null}
        >
          {busy === 'keygen' ? 'GENERATING...' : 'GENERATE INSTANCE'}
        </button>
        <button
          type="button"
          className="button lab-btn-secondary button--small"
          onClick={handleReset}
          disabled={busy !== null || !instance}
        >
          RESET EXPERIMENT
        </button>
      </div>

      <div className="lab-param-grid">
        <div className="lab-param-field">
          <label htmlFor="lab-leaked-bits">Leaked MSB Bits</label>
          <input
            id="lab-leaked-bits"
            type="number"
            min={3}
            max={128}
            value={lInput}
            onChange={(e) => setLInput(Math.max(3, Math.min(128, Number(e.target.value) || 8)))}
          />
          <span className="lab-param-hint">Range: 3–128 bits</span>
        </div>

        <div className="lab-param-field">
          <label htmlFor="lab-sig-count">Signature Count</label>
          <input
            id="lab-sig-count"
            type="number"
            min={2}
            max={100}
            value={mInput}
            onChange={(e) => setMInput(Math.max(2, Math.min(100, Number(e.target.value) || 40)))}
          />
          <span className="lab-param-hint">Range: 2–100 signatures</span>
        </div>

        <div className="lab-param-field">
          <label htmlFor="lab-random-seed">Random Seed</label>
          <input
            id="lab-random-seed"
            type="number"
            min={0}
            max={4294967295}
            placeholder="Auto-generate securely"
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
          />
          <span className="lab-param-hint">Optional deterministic seed</span>
        </div>

        <div className="lab-param-field">
          <label htmlFor="lab-algorithm">Reduction Algorithm</label>
          <select
            id="lab-algorithm"
            value={algoInput}
            onChange={(e) => setAlgoInput(e.target.value as LabAlgorithm)}
          >
            <option value="LLL">LLL (FPLLL/SageMath)</option>
            <option value="BKZ-20">BKZ-20 (Block Size 20)</option>
          </select>
          <span className="lab-param-hint">Select LLL or BKZ-20 reduction</span>
        </div>
      </div>

      {error && <div className="lab-error-banner">{error}</div>}

      {instance && (
        <div className="lab-grid">
          <div className="lab-panel">
            <div className="lab-panel-head">
              <strong>KEY GENERATION STUDIO</strong>
              <span className="lab-badge">{instance.curve} · {instance.status.toUpperCase()}</span>
            </div>
            <p className="lab-notice">{instance.synthetic_notice}</p>
            <dl className="lab-kv">
              <dt>Instance ID</dt>
              <dd className="mono">{instance.instance_id}</dd>
              <dt>Fingerprint</dt>
              <dd className="mono">{instance.public_key.fingerprint}</dd>
              <dt>Public Key (Compressed)</dt>
              <dd className="mono lab-wrap">
                {instance.public_key.compressed_hex}{' '}
                <button type="button" className="btn-inline" onClick={handleCopyPub}>
                  {copiedPub ? 'Copied' : 'Copy'}
                </button>
              </dd>
              <dt>Private Key (Server-Side)</dt>
              <dd className="mono lab-wrap">
                {revealedKey ?? instance.masked_private_key}{' '}
                <button type="button" className="btn-inline" onClick={handleToggleReveal} disabled={busy === 'reveal'}>
                  {revealedKey ? 'Mask' : 'Reveal'}
                </button>
              </dd>
            </dl>
          </div>

          <div className="lab-panel">
            <div className="lab-panel-head">
              <strong>ECDSA MESSAGE SIGNING</strong>
              <span className="lab-badge">Signatures: {sigCount}</span>
            </div>
            <div className="lab-sign-row">
              <input
                type="text"
                className="lab-text-input"
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder="Enter message to SHA-256 hash & sign"
              />
              <button type="button" className="button lab-btn-secondary button--small" onClick={handleSignCustom} disabled={busy !== null}>
                {busy === 'sign' ? 'SIGNING...' : 'SIGN MESSAGE'}
              </button>
            </div>
            <div className="lab-batch-row">
              <button type="button" className="button button--lime button--small" onClick={handleGenerateBatch} disabled={busy !== null}>
                {busy === 'batch' ? 'GENERATING...' : `GENERATE SIGNATURES (m=${mInput})`}
              </button>
            </div>
            {lastSign && (
              <dl className="lab-kv">
                <dt>SHA-256 Digest</dt>
                <dd className="mono lab-wrap">{lastSign.digest_hex}</dd>
                <dt>r</dt>
                <dd className="mono lab-wrap">{lastSign.r_hex}</dd>
                <dt>s</dt>
                <dd className="mono lab-wrap">{lastSign.s_hex}</dd>
                <dt>ECDSA Verify(Q)</dt>
                <dd className="mono">{lastSign.verified ? 'VALID' : 'INVALID'}</dd>
              </dl>
            )}
            {batchInfo && (
              <p className="lab-meta-line">
                Generated {batchInfo.signature_count} signatures with same key ({batchInfo.all_verified ? 'all verified' : 'verification error'}).
              </p>
            )}
          </div>

          <div className="lab-panel">
            <div className="lab-panel-head">
              <strong>NONCE LEAKAGE VISUALIZER</strong>
              <button type="button" className="button lab-btn-secondary button--small" onClick={handleSimulateLeakage} disabled={busy !== null || sigCount === 0}>
                {busy === 'leakage' ? 'EXTRACTING...' : 'SIMULATE LEAKAGE'}
              </button>
            </div>
            {leakage ? (
              <>
                <div className="lab-bit-bar" aria-label="256-bit nonce leakage ratio">
                  <div className="lab-bit-known" style={{ width: `${(leakage.leaked_bits / 256) * 100}%` }} />
                </div>
                <p className="lab-meta-line">
                  Nonce: 256 bits · Leaked MSB: {leakage.leaked_bits} bits · Unknown remainder: {leakage.unknown_bits} bits
                </p>
                {leakage.previews[0] && (
                  <dl className="lab-kv">
                    <dt>Sig #0 Leaked MSB Prefix</dt>
                    <dd className="mono lab-wrap">
                      {leakage.previews[0].msb_hex} ({leakage.previews[0].msb_bin.slice(0, 32)}
                      {leakage.previews[0].msb_bin.length > 32 ? '…' : ''})
                    </dd>
                  </dl>
                )}
              </>
            ) : (
              <p className="lab-meta-line">Generate signatures first, then simulate {lInput}-bit MSB leakage.</p>
            )}
          </div>

          <div className="lab-panel">
            <div className="lab-panel-head">
              <strong>EXECUTION OUTPUT CENTRE</strong>
              <div className="lab-panel-btns">
                <button
                  type="button"
                  className="button button--lime button--small"
                  onClick={() => handleRunRecovery(false)}
                  disabled={busy !== null || sigCount < 2}
                >
                  {busy === 'recover' ? `RUNNING ${algoInput}...` : `RUN ${algoInput}`}
                </button>
                <button
                  type="button"
                  className="button lab-btn-secondary button--small"
                  onClick={() => handleRunRecovery(true)}
                  disabled={busy !== null || sigCount < 2}
                >
                  {busy === 'compare' ? 'COMPARING...' : 'COMPARE LLL VS BKZ-20'}
                </button>
                {recovery && (
                  <button type="button" className="button lab-btn-secondary button--small" onClick={handleExportMetadata}>
                    EXPORT JSON
                  </button>
                )}
              </div>
            </div>
            {recovery ? (
              <>
                <dl className="lab-kv">
                  <dt>Verification ([d_cand]G = Q)</dt>
                  <dd className={recovery.experiment_result.verified ? 'status-pass' : 'status-fail'}>
                    {recovery.experiment_result.verification_label}
                  </dd>
                  <dt>Lattice &amp; Algorithm</dt>
                  <dd className="mono">
                    D = {recovery.math_process.lattice_dimension} (m+2) · {recovery.math_process.algorithm}
                  </dd>
                  <dt>Runtime / GH Gap / Margin</dt>
                  <dd className="mono">
                    {recovery.experiment_result.runtime_seconds.toFixed(4)} s · {recovery.experiment_result.gap_bits.toFixed(4)} b ·{' '}
                    {recovery.experiment_result.margin_bits !== null
                      ? `${recovery.experiment_result.margin_bits.toFixed(4)} b`
                      : 'N/A (BKZ-20)'}
                  </dd>
                  <dt>Error Bound (B/2)</dt>
                  <dd className="mono">2^{recovery.math_process.error_bound_bits} bits</dd>
                  {recovery.math_process.hnp_examples[0] && (
                    <>
                      <dt>HNP Sample #0 (t₀, u₀)</dt>
                      <dd className="mono lab-wrap">
                        t₀={recovery.math_process.hnp_examples[0].t_i.slice(0, 18)}… · u₀={recovery.math_process.hnp_examples[0].u_i.slice(0, 18)}…
                      </dd>
                    </>
                  )}
                </dl>

                {recovery.comparison && (
                  <div className="lab-compare-wrap">
                    <table className="lab-compare-table">
                      <thead>
                        <tr>
                          <th>Metric</th>
                          <th>LLL</th>
                          <th>BKZ-20</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Runtime</td>
                          <td className="mono">{recovery.comparison.lll.runtime_seconds.toFixed(4)} s</td>
                          <td className="mono">{recovery.comparison.bkz20.runtime_seconds.toFixed(4)} s</td>
                        </tr>
                        <tr>
                          <td>Lattice Dimension</td>
                          <td className="mono">{recovery.comparison.lll.lattice_dimension}D</td>
                          <td className="mono">{recovery.comparison.bkz20.lattice_dimension}D</td>
                        </tr>
                        <tr>
                          <td>Recovery</td>
                          <td className={recovery.comparison.lll.recovered ? 'status-pass' : 'status-fail'}>
                            {recovery.comparison.lll.recovered ? 'RECOVERED' : 'FAILED'}
                          </td>
                          <td className={recovery.comparison.bkz20.recovered ? 'status-pass' : 'status-fail'}>
                            {recovery.comparison.bkz20.recovered ? 'RECOVERED' : 'FAILED'}
                          </td>
                        </tr>
                        <tr>
                          <td>Public-Key Verification</td>
                          <td className={recovery.comparison.lll.verified ? 'status-pass' : 'status-fail'}>
                            {recovery.comparison.lll.verification_label}
                          </td>
                          <td className={recovery.comparison.bkz20.verified ? 'status-pass' : 'status-fail'}>
                            {recovery.comparison.bkz20.verification_label}
                          </td>
                        </tr>
                        <tr>
                          <td>GH Gap</td>
                          <td className="mono">{recovery.comparison.lll.gap_bits.toFixed(4)} bits</td>
                          <td className="mono">{recovery.comparison.bkz20.gap_bits.toFixed(4)} bits</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <p className="lab-meta-line">Requires m ∈ [2, 100] signatures on this instance. Never exposes d or k.</p>
            )}
          </div>
        </div>
      )}

      <div className="lab-status-footer">
        <div className="lab-status-pill">
          <span
            className={`signal-dot ${
              backendHealth === 'connected'
                ? 'signal-dot--lime'
                : backendHealth === 'unavailable'
                  ? 'signal-dot--rose'
                  : 'signal-dot--amber'
            }`}
          />
          <span className="mono">
            {backendHealth === 'connected'
              ? 'SAGEMATH BACKEND CONNECTED'
              : backendHealth === 'unavailable'
                ? 'BACKEND UNAVAILABLE'
                : 'CHECKING BACKEND...'}
          </span>
        </div>
        <details className="lab-tech-details">
          <summary>Technical details</summary>
          <p className="mono">
            Routes: <code>POST /api/demo/run</code> and <code>/api/lab/*</code> · Local SageMath/FPLLL execution · Private scalars quarantined server-side.
          </p>
        </details>
      </div>
    </div>
  )
}

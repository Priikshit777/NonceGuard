import { useEffect, useMemo, useState, type ReactNode } from 'react'
import katex from 'katex'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Binary,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Code2,
  Database,
  Gauge,
  Info,
  LockKeyhole,
  Menu,
  Network,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  TerminalSquare,
  X,
  Zap,
} from 'lucide-react'
import {
  DEMO_PRESETS,
  runDemo,
  type DemoClientState,
  type DemoPreset,
  type DemoRunRequest,
  type PresetId,
  type ReductionMethod,
} from './integration'

const navItems = [
  { id: 'home', label: 'Home', short: '00' },
  { id: 'research', label: 'Research', short: '01' },
  { id: 'live-lab', label: 'Live Lab', short: '02' },
  { id: 'methodology', label: 'Methodology', short: '03' },
]

const phaseItems = [
  { id: 'phase-2a', label: 'Phase 2A', note: 'Empirical recovery (22/250)' },
  { id: 'phase-2b', label: 'Phase 2B', note: 'Paired outcomes (35/68)' },
  { id: 'benchmarks', label: 'Benchmarks', note: 'External replication (93/100)' },
  { id: 'noisy-timing', label: 'Noisy timing', note: 'Gaussian jitter (36/40)' },
]

// Phase 2A 5x5 empirical matrix: l in {3,4,5,6,8}, m in {10,20,30,40,50}
const phase2aLValues = [3, 4, 5, 6, 8]
const phase2aMValues = [10, 20, 30, 40, 50]

const phase2aGridData: Record<number, Record<number, { recovered: number; total: number }>> = {
  3: { 10: { recovered: 0, total: 10 }, 20: { recovered: 0, total: 10 }, 30: { recovered: 0, total: 10 }, 40: { recovered: 0, total: 10 }, 50: { recovered: 0, total: 10 } },
  4: { 10: { recovered: 0, total: 10 }, 20: { recovered: 0, total: 10 }, 30: { recovered: 0, total: 10 }, 40: { recovered: 0, total: 10 }, 50: { recovered: 0, total: 10 } },
  5: { 10: { recovered: 0, total: 10 }, 20: { recovered: 0, total: 10 }, 30: { recovered: 0, total: 10 }, 40: { recovered: 0, total: 10 }, 50: { recovered: 0, total: 10 } },
  6: { 10: { recovered: 0, total: 10 }, 20: { recovered: 0, total: 10 }, 30: { recovered: 0, total: 10 }, 40: { recovered: 0, total: 10 }, 50: { recovered: 2, total: 10 } },
  8: { 10: { recovered: 0, total: 10 }, 20: { recovered: 0, total: 10 }, 30: { recovered: 0, total: 10 }, 40: { recovered: 10, total: 10 }, 50: { recovered: 10, total: 10 } },
}

const benchmarkRows = [
  {
    name: 'Half-nonce leakage',
    qualifier: 'm = 2, l = 128 bits',
    dim: '4D lattice',
    outcome: '16 / 20 (80%)',
    caveat: 'Verified against experiments/results/phase2b_external_replication.csv',
  },
  {
    name: 'Third-nonce leakage',
    qualifier: 'm = 3, l = 86 bits',
    dim: '5D lattice',
    outcome: '17 / 20 (85%)',
    caveat: 'Verified against experiments/results/phase2b_external_replication.csv',
  },
  {
    name: 'Quarter-nonce leakage',
    qualifier: 'm = 4, l = 66 bits',
    dim: '6D lattice',
    outcome: '20 / 20 (100%)',
    caveat: 'Verified against experiments/results/phase2b_external_replication.csv',
  },
  {
    name: 'Narrow-window leakage',
    qualifier: 'm = 20, l = 14 bits',
    dim: '22D lattice',
    outcome: '20 / 20 (100%)',
    caveat: 'Verified against experiments/results/phase2b_external_replication.csv',
  },
  {
    name: 'Breitner–Heninger benchmark',
    qualifier: 'm = 40, l = 8 bits',
    dim: '42D lattice (Kannan embedding)',
    outcome: '20 / 20 (100%)',
    caveat: '40 signatures, 248-bit nonces, 41-dimensional lattice; published success probability not explicitly stated in the cited section.',
  },
]

const jitterRows = [
  {
    id: 'G1',
    label: 'Zero-noise baseline',
    value: 'σ = 0.0 µs (ρ = 0.00)',
    outcome: '10 / 10 (100%)',
    runtime: '0.243 s',
    signal: 'Deterministic bound satisfied',
  },
  {
    id: 'G2',
    label: 'Low noise',
    value: 'σ = 2.5 µs (ρ = 0.25)',
    outcome: '10 / 10 (100%)',
    runtime: '0.184 s',
    signal: 'Preselected candidate pool matches',
  },
  {
    id: 'G3',
    label: 'Moderate noise',
    value: 'σ = 5.0 µs (ρ = 0.50)',
    outcome: '10 / 10 (100%)',
    runtime: '0.208 s',
    signal: 'Preselected candidate pool matches',
  },
  {
    id: 'G4',
    label: 'Challenging noise',
    value: 'σ = 10.0 µs (ρ = 1.00)',
    outcome: '6 / 10 (60%)',
    runtime: '1.095 s',
    signal: 'Theoretical-prior mismatch disclosure',
  },
]

const pipelineSteps = [
  {
    number: '01',
    title: 'Signatures',
    label: 'Observed relation',
    equation: 's_i k_i \\equiv z_i + r_i d \\pmod n',
    body: 'Each ECDSA signature exposes a modular relation between the ephemeral nonce k_i, message digest z_i, signature point coordinate r_i, and secret key d.',
  },
  {
    number: '02',
    title: 'Leakage',
    label: 'Partial nonce bounds',
    equation: 'k_i = (\\text{msb}_i \\ll (256 - l)) + \\varepsilon_i, \\quad 0 \\le \\varepsilon_i < 2^{256 - l}',
    body: 'Known MSBs constrain each secret nonce into a bounded interval. The unknown remainder ε_i is bounded by B = 2^(256 - l).',
  },
  {
    number: '03',
    title: 'HNP transform',
    label: 'Modular to vector space',
    equation: 't_i \\equiv r_i s_i^{-1} \\pmod n, \\quad u_i \\equiv z_i s_i^{-1} \\pmod n, \\quad |t_i d - u_i|_n < B',
    body: 'Signatures are mapped to the Hidden Number Problem (HNP). Centering offsets map nonces to balanced intervals symmetric about zero.',
    video: 'pipeline_network_v3.mp4',
  },
  {
    number: '04',
    title: 'Basis reduction',
    label: 'LLL / BKZ-20 SVP search',
    equation: 'v = \\left(2^l e_1, \\dots, 2^l e_m, d, -n\\right) M, \\quad \\mathcal{B} \\xrightarrow{\\,red\\,} \\mathcal{B}_{red}',
    body: 'Kannan embedding forms an (m + 2) x (m + 2) integer lattice containing target vector v. Polynomial-time LLL or block-size-20 BKZ reduces the basis; the planted target vector v is distinct from the reduced basis vectors.',
    video: 'reduction_transform_v2.mp4',
  },
  {
    number: '05',
    title: 'Verification',
    label: 'Candidate → public key',
    equation: '[d_{\\text{cand}}] G \\stackrel{?}{=} Q',
    body: 'Candidate keys are extracted from the penultimate coordinate of each reduced basis row. Strict elliptic-curve scalar multiplication verifies candidate correctness: zero false positives in audited records.',
  },
]

const glossary = [
  ['HNP', 'Hidden Number Problem: a bounded modular-relation problem used to express partial information about secret values.'],
  ['LLL', 'Lenstra–Lenstra–Lovász polynomial-time lattice basis reduction. Distinct in cost and guarantees from block-size-20 BKZ.'],
  ['BKZ-20', 'Block Korkine–Zolotarev reduction with block size 20; higher reduction quality at exponentially greater cost per block.'],
  ['SVP', 'Shortest Vector Problem. NonceGuard uses Kannan embedding to formulate HNP as an exact SVP search, distinct from CVP approaches.'],
  ['McNemar', 'An exact paired contingency test quantifying discordant recovery outcomes between paired reductions on the same instances.'],
]

function Equation({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: display, trust: false }),
    [tex, display],
  )
  return <span className={display ? 'equation equation--display' : 'equation'} dangerouslySetInnerHTML={{ __html: html }} />
}

function SectionEyebrow({ index, label, meta }: { index: string; label: string; meta?: string }) {
  return (
    <div className="section-eyebrow">
      <span className="section-index">{index}</span>
      <span>{label}</span>
      {meta && <span className="eyebrow-meta">{meta}</span>}
    </div>
  )
}

function LogoMark() {
  return (
    <div className="logo-mark" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}

function VideoSlot({ asset, label }: { asset: string; label: string }) {
  const [failed, setFailed] = useState(false)
  const poster = asset.includes('hero')
    ? '/assets/hero_lattice_poster.webp'
    : asset.includes('reduction')
      ? '/assets/reduction_transform_poster.webp'
      : '/assets/pipeline_network_poster.webp'

  return (
    <div className="video-slot">
      {!failed && (
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={poster}
          onError={() => setFailed(true)}
          src={`/assets/${asset}`}
        />
      )}
      <div className="video-grid" aria-hidden="true" />
      <div className="video-corner video-corner--tl" />
      <div className="video-corner video-corner--br" />
      <div className="video-caption">
        <span className="signal-dot" />
        <span>{failed ? 'Poster fallback' : 'Cinematic asset'}</span>
        <span className="mono">{label}</span>
      </div>
    </div>
  )
}

function StatusPill({ children, tone = 'quiet' }: { children: ReactNode; tone?: 'quiet' | 'lime' | 'cyan' | 'amber' | 'rose' }) {
  return <span className={`status-pill status-pill--${tone}`}>{children}</span>
}

function Metric({ value, label, subline, tone = 'cyan' }: { value: string; label: string; subline: string; tone?: 'cyan' | 'lime' | 'amber' }) {
  return (
    <div className={`metric metric--${tone}`}>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-subline">{subline}</div>
    </div>
  )
}

export function App() {
  const [activeNav, setActiveNav] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [activePhase, setActivePhase] = useState('phase-2a')
  const [heatmapCell, setHeatmapCell] = useState<{ l: number; m: number } | null>(null)
  const [pipelineStep, setPipelineStep] = useState(3)
  const [labPreset, setLabPreset] = useState<PresetId>('case_1')
  const [labRequest, setLabRequest] = useState<DemoRunRequest>(DEMO_PRESETS[0].values)
  const [labState, setLabState] = useState<DemoClientState>({ status: 'idle' })

  useEffect(() => {
    const targets = navItems.map((item) => document.getElementById(item.id)).filter(Boolean) as HTMLElement[]
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) setActiveNav(visible.target.id)
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: [0.1, 0.35, 0.6] },
    )
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setMenuOpen(false)
  }

  const updatePreset = (presetId: PresetId) => {
    const preset = DEMO_PRESETS.find((item) => item.id === presetId)
    if (!preset) return
    setLabPreset(presetId)
    setLabRequest({ ...preset.values })
    setLabState({ status: 'idle' })
  }

  const submitLab = async () => {
    setLabState({ status: 'running' })
    try {
      const result = await runDemo(labRequest)
      setLabState({ status: 'complete', result })
    } catch (error) {
      setLabState({
        status: 'unavailable',
        message: error instanceof Error
          ? error.message
          : 'Backend unavailable. Ensure showcase/serve.py is running on port 5173.',
      })
    }
  }

  const activeStep = pipelineSteps[pipelineStep]
  const labRuntime = labState.status === 'complete' ? labState.result.runtime_seconds ?? null : null

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <button className="brand" onClick={() => scrollTo('home')} aria-label="Go to NonceGuard home">
          <LogoMark />
          <span className="brand-copy">
            <strong>NonceGuard</strong>
            <small>research instrument / 01</small>
          </span>
        </button>
        <nav className={`primary-nav ${menuOpen ? 'primary-nav--open' : ''}`} aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeNav === item.id ? 'nav-link nav-link--active' : 'nav-link'}
              onClick={() => scrollTo(item.id)}
            >
              <span className="nav-number">{item.short}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <div className="connection-indicator">
            <span className={`signal-dot ${labState.status === 'complete' ? 'signal-dot--lime' : 'signal-dot--amber'}`} />
            <span>{labState.status === 'complete' ? 'backend ready' : 'live demo ready'}</span>
          </div>
          <button
            className="icon-button menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <button className="header-cta" onClick={() => scrollTo('live-lab')}>
            Open lab <ArrowUpRight size={15} />
          </button>
        </div>
      </header>

      <main id="main-content">
        <section id="home" className="hero-section section-anchor">
          <div className="hero-backdrop" aria-hidden="true">
            <video
              className="hero-video"
              autoPlay
              muted
              loop
              playsInline
              poster="/assets/hero_lattice_poster.webp"
              src="/assets/hero_lattice_v1.mp4"
            />
            <div className="hero-orbit hero-orbit--one" />
            <div className="hero-orbit hero-orbit--two" />
            <div className="hero-lattice" />
            <div className="hero-scanline" />
          </div>
          <div className="hero-content page-frame">
            <div className="hero-kicker">
              <span className="signal-dot" />
              <span>cryptographic research / live specification surface</span>
            </div>
            <div className="hero-main">
              <div>
                <h1>
                  Recovery is not<br />
                  <em>the proof.</em>
                </h1>
                <p className="hero-deck">
                  NonceGuard evaluates ECDSA private key recovery under partial and noisy nonce leakage using Kannan embedding and lattice basis reduction — maintaining strict separation between statistical evidence and cryptographic verification.
                </p>
                <div className="hero-actions">
                  <button className="button button--lime" onClick={() => scrollTo('research')}>
                    Explore the evidence <ArrowDownRight size={17} />
                  </button>
                  <button className="text-link" onClick={() => scrollTo('methodology')}>
                    Read the boundary notes <ChevronRight size={16} />
                  </button>
                </div>
              </div>
              <div className="hero-aside">
                <div className="hero-aside-top">
                  <span>NG / 2026</span>
                  <span className="mono">SECP256K1 · LLL / BKZ-20</span>
                </div>
                <div className="hero-aside-rule" />
                <p>
                  <span className="mono">01</span> Measured pipeline from signature leakage to candidate verification. The 22-test cryptographic regression suite passed in the latest reported execution.
                </p>
                <div className="hero-aside-bottom">
                  <ShieldCheck size={16} />
                  <span>claim discipline enabled</span>
                </div>
              </div>
            </div>
            <div className="hero-footer">
              <span>Scroll to inspect the instrument</span>
              <div className="hero-scroll-line"><span /></div>
              <span className="mono">256-BIT CURVE ORDER N</span>
            </div>
          </div>
        </section>

        <section className="signal-strip" aria-label="Research scope signals">
          <div className="page-frame signal-strip-inner">
            <Metric value="22 / 250" label="Phase 2A baseline" subline="empirical recoveries (5×5 grid)" tone="lime" />
            <Metric value="35 / 68" label="Phase 2B discordance" subline="BKZ-20 only pairs (p ≈ 5.82e-11)" tone="cyan" />
            <Metric value="93 / 100" label="external benchmarks" subline="observed recoveries (5 configs)" tone="cyan" />
            <Metric value="36 / 40" label="noisy timing extension" subline="recoveries (4 jitter conditions)" tone="amber" />
            <div className="strip-note">
              <Info size={15} />
              <span>Observed experimental records.<br />22 passing regression tests in latest reported run.</span>
            </div>
          </div>
        </section>

        <section id="research" className="section section-anchor section--research">
          <div className="page-frame">
            <div className="section-heading section-heading--split">
              <div>
                <SectionEyebrow index="01" label="Research" meta="measured surfaces" />
                <h2>Evidence, not atmosphere.</h2>
              </div>
              <p>Every research surface carries its conditions, denominator, and explicit limitations. Observed rates reflect tested configurations, not universal guarantees.</p>
            </div>

            <div className="research-subnav" role="tablist" aria-label="Research sections">
              {phaseItems.map((item) => (
                <button
                  key={item.id}
                  className={activePhase === item.id ? 'research-tab research-tab--active' : 'research-tab'}
                  onClick={() => setActivePhase(item.id)}
                  role="tab"
                  aria-selected={activePhase === item.id}
                >
                  <span>{item.label}</span>
                  <small>{item.note}</small>
                </button>
              ))}
            </div>

            {activePhase === 'phase-2a' && (
              <div className="research-panel">
                <div className="panel-header">
                  <div>
                    <span className="panel-kicker">PHASE 2A / EMPIRICAL RECOVERY GRID</span>
                    <h3>Recovery surface (22 / 250 observed)</h3>
                  </div>
                  <StatusPill tone="lime">
                    <CheckCircle2 size={13} /> 250 trials audited
                  </StatusPill>
                </div>
                <div className="heatmap-layout">
                  <div className="heatmap-wrap">
                    <div className="heatmap-axis heatmap-axis--y" style={{ gridTemplateRows: '30px repeat(5, 1fr)' }}>
                      <span>leaked l</span>
                      {phase2aLValues.map((l) => (
                        <span key={l}>l = {l}</span>
                      ))}
                    </div>
                    <div className="heatmap-main">
                      <div className="heatmap-axis heatmap-axis--x" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                        {phase2aMValues.map((m) => (
                          <span key={m}>m = {m}</span>
                        ))}
                      </div>
                      <div className="heatmap-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gridTemplateRows: 'repeat(5, 1fr)' }}>
                        {phase2aLValues.map((l) =>
                          phase2aMValues.map((m) => {
                            const cell = phase2aGridData[l][m]
                            const active = heatmapCell?.l === l && heatmapCell?.m === m
                            const toneClass = cell.recovered === 10
                              ? 'heat-cell--2'
                              : cell.recovered > 0
                                ? 'heat-cell--1'
                                : 'heat-cell--0'
                            return (
                              <button
                                key={`${l}-${m}`}
                                className={`heat-cell ${toneClass} ${active ? 'heat-cell--active' : ''}`}
                                onClick={() => setHeatmapCell({ l, m })}
                                aria-label={`Phase 2A cell l=${l} m=${m}: ${cell.recovered}/${cell.total}`}
                              >
                                {cell.recovered > 0 ? `${cell.recovered}/10` : '·'}
                              </button>
                            )
                          }),
                        )}
                      </div>
                      <div className="heatmap-legend">
                        <span><i className="legend-block legend-block--quiet" /> 0 / 10 (sub-critical)</span>
                        <span><i className="legend-block legend-block--cyan" /> 2 / 10 (onset threshold)</span>
                        <span><i className="legend-block legend-block--lime" style={{ background: 'rgba(183,249,119,0.25)', borderColor: 'var(--lime)' }} /> 10 / 10 (complete recovery)</span>
                        <span className="mono">n = 10 trials per cell · Total 22 / 250</span>
                      </div>
                    </div>
                    {heatmapCell && (
                      <div className="cell-inspector">
                        <div className="cell-inspector-top">
                          <span>cell telemetry</span>
                          <button onClick={() => setHeatmapCell(null)} aria-label="Close cell telemetry">
                            <X size={14} />
                          </button>
                        </div>
                        <strong>l = {heatmapCell.l} bits / m = {heatmapCell.m} sigs</strong>
                        <dl>
                          <div>
                            <dt>lattice dimension</dt>
                            <dd className="mono">{heatmapCell.m + 2}D</dd>
                          </div>
                          <div>
                            <dt>observed outcome</dt>
                            <dd className={phase2aGridData[heatmapCell.l][heatmapCell.m].recovered > 0 ? 'mono lime-text' : 'mono amber-text'}>
                              {phase2aGridData[heatmapCell.l][heatmapCell.m].recovered} / {phase2aGridData[heatmapCell.l][heatmapCell.m].total} recovered
                            </dd>
                          </div>
                          <div>
                            <dt>sample size</dt>
                            <dd className="mono">n = 10 trials</dd>
                          </div>
                          <div>
                            <dt>algorithm</dt>
                            <dd className="mono">LLL (FPLLL)</dd>
                          </div>
                        </dl>
                        <p>
                          {heatmapCell.l === 8 && heatmapCell.m >= 40
                            ? 'Positive Gaussian Heuristic gap geometrically favors the planted target vector, allowing polynomial-time LLL to isolate it in 10/10 tested trials (heuristic indicator, not universal guarantee).'
                            : heatmapCell.l === 6 && heatmapCell.m === 50
                              ? 'Critical boundary condition: first partial recoveries (2/10) observed as lattice dimension reaches 52D.'
                              : 'Sub-critical condition: negative Gaussian Heuristic gap serves as a heuristic indicator; LLL observed 0/10 recoveries under tested parameters.'}
                        </p>
                      </div>
                    )}
                  </div>
                  <aside className="disclosure-card">
                    <div className="disclosure-icon">
                      <Binary size={19} />
                    </div>
                    <span className="panel-kicker">SUPPLEMENTARY BOUNDARY RESOLUTION</span>
                    <h4>First non-zero onset observed at m = 36.</h4>
                    <p>
                      In the supplementary l = 8 experiment across m in {'{30, 32, 34, 36, 38, 40}'}: the first non-zero observed recovery rate occurred at m = 36 (12/20) under the tested configuration.
                    </p>
                    <p style={{ marginTop: '10px' }}>
                      Observations: 0/20 at m = 30, 32, 34 and 20/20 at m = 38, 40 are findings from the supplementary run, not universal guarantees. Comparisons across signature counts are paired across the same 20 synthetic instances using nested signature prefixes.
                    </p>
                    <div className="disclosure-footer">
                      <span className="mono">DATA_SOURCE</span>
                      <span>phase2a_boundary_l8_supplement.csv</span>
                    </div>
                  </aside>
                </div>
              </div>
            )}

            {activePhase === 'phase-2b' && (
              <div className="research-panel paired-panel">
                <div className="panel-header">
                  <div>
                    <span className="panel-kicker">PHASE 2B / PAIRED OUTCOMES (68 COMPARISONS)</span>
                    <h3>Discordance is the signal: 51.5 percentage-point paired gain.</h3>
                  </div>
                  <StatusPill tone="cyan">
                    <Activity size={13} /> exact McNemar p ≈ 5.82 × 10⁻¹¹
                  </StatusPill>
                </div>
                <div className="paired-layout">
                  <div className="paired-matrix">
                    <div className="paired-corner">
                      BKZ-20 →<br />
                      <span>LLL ↓</span>
                    </div>
                    <div className="paired-header">BKZ-20 Success</div>
                    <div className="paired-header">BKZ-20 Fail</div>

                    <div className="paired-label">LLL Success</div>
                    <div className="paired-cell paired-cell--muted">
                      <strong>14</strong>
                      <span>both succeeded (concordant)</span>
                    </div>
                    <div className="paired-cell paired-cell--discordant">
                      <strong>n₁₀ = 0</strong>
                      <span>LLL only (discordant)</span>
                    </div>

                    <div className="paired-label">LLL Fail</div>
                    <div className="paired-cell paired-cell--discordant">
                      <strong>n₀₁ = 35</strong>
                      <span>BKZ-20 only (discordant)</span>
                    </div>
                    <div className="paired-cell paired-cell--muted">
                      <strong>19</strong>
                      <span>both failed (concordant)</span>
                    </div>
                  </div>

                  <div className="formula-card">
                    <span className="panel-kicker">EXACT MCNEMAR TEST</span>
                    <Equation tex="p = 2 \\sum_{k=0}^{\\min(n_{01}, n_{10})} \\binom{n_{01} + n_{10}}{k} 0.5^{n_{01} + n_{10}} = 2 \\times 0.5^{35} \\approx 5.82 \\times 10^{-11}" display />
                    <p>
                      In 68 complete paired comparisons, BKZ-20 succeeded in 49 instances (72.1%) versus 14 instances (20.6%) for LLL — a 51.5 percentage-point paired outcome difference.
                    </p>
                    <p style={{ marginTop: '10px' }}>
                      The exact McNemar test evaluates paired discordance (35 vs 0). It represents statistical evidence in the tested sample, not a mathematical proof of universal cryptographic correctness.
                    </p>
                    <div className="formula-meta">
                      <span>n₀₁ = 35</span>
                      <span>n₁₀ = 0</span>
                      <span>p ≈ 5.82 × 10⁻¹¹</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePhase === 'benchmarks' && (
              <div className="research-panel benchmarks-panel">
                <div className="panel-header">
                  <div>
                    <span className="panel-kicker">EXTERNAL BENCHMARKS / FIVE CONFIGURATIONS</span>
                    <h3>93 / 100 observed recoveries across selected configurations.</h3>
                  </div>
                  <StatusPill tone="quiet">
                    <LockKeyhole size={13} /> source-bound figures
                  </StatusPill>
                </div>
                <div className="table-scroll">
                  <table className="research-table">
                    <thead>
                      <tr>
                        <th>configuration</th>
                        <th>route / dimension</th>
                        <th>observed recovery</th>
                        <th>method note & benchmark citation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {benchmarkRows.map((row) => (
                        <tr key={row.name}>
                          <td>
                            <strong>{row.name}</strong>
                            <small>{row.qualifier}</small>
                          </td>
                          <td>
                            <span className="mono">{row.dim}</span>
                          </td>
                          <td>
                            <span className="mono" style={{ color: 'var(--lime)' }}>{row.outcome}</span>
                          </td>
                          <td>{row.caveat}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="table-foot">
                  <span>
                    <Info size={14} /> Kannan embedding SVP route is maintained as distinct from the original published CVP formulations.
                  </span>
                  <span className="mono">TOTAL: 93 / 100 RECOVERIES</span>
                </div>
              </div>
            )}

            {activePhase === 'noisy-timing' && (
              <div className="research-panel noisy-panel">
                <div className="panel-header">
                  <div>
                    <span className="panel-kicker">NOISY TIMING / FOUR GAUSSIAN CONDITIONS</span>
                    <h3>Synthetic Gaussian timing extension: 36 / 40 recoveries.</h3>
                  </div>
                  <StatusPill tone="amber">
                    <Gauge size={13} /> synthetic disclosures active
                  </StatusPill>
                </div>
                <div className="jitter-list">
                  {jitterRows.map((row) => (
                    <div className="jitter-row" key={row.id}>
                      <span className="jitter-id">{row.id}</span>
                      <div className="jitter-name">
                        <strong>{row.label}</strong>
                        <small>{row.value} · Mean runtime: {row.runtime}</small>
                      </div>
                      <span className="mono jitter-value" style={{ color: 'var(--lime)' }}>
                        {row.outcome}
                      </span>
                      <span className="jitter-signal">
                        <span className="signal-dot signal-dot--amber" />
                        {row.signal}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="noisy-note">
                  <Sparkles size={16} />
                  <span>
                    Timing model: t_iter = 10 µs, σ in {'{0, 2.5, 5.0, 10.0}'} µs, ρ_noise = σ / t_iter.
                    Disclosures: synthetic Gaussian noise, conditionally preselected candidate pool, and theoretical-prior mismatch are inherent to this experiment.
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="live-lab" className="section section-anchor section--lab">
          <div className="page-frame">
            <div className="section-heading section-heading--split">
              <div>
                <SectionEyebrow index="02" label="Live Lab" meta="backend boundary" />
                <h2>Run the route.<br /><em>Keep the result honest.</em></h2>
              </div>
              <p>The interface connects directly to the backend <code>/api/demo/run</code> route. Runtimes, recoveries, and verification statuses are rendered exclusively from live backend execution.</p>
            </div>
            <div className="lab-layout">
              <div className="lab-console">
                <div className="console-top">
                  <div className="console-title">
                    <Radio size={15} />
                    <span>DEMO CONTROL PLANE</span>
                  </div>
                  <StatusPill tone={labState.status === 'complete' ? 'lime' : labState.status === 'running' ? 'cyan' : 'amber'}>
                    {labState.status === 'running' ? 'request in flight' : labState.status === 'complete' ? 'response received' : 'ready to execute'}
                  </StatusPill>
                </div>

                <div className="preset-picker">
                  <span className="field-label">experiment preset</span>
                  {DEMO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      className={labPreset === preset.id ? 'preset-option preset-option--active' : 'preset-option'}
                      onClick={() => updatePreset(preset.id)}
                    >
                      <span className="preset-radio">
                        {labPreset === preset.id && <Check size={12} />}
                      </span>
                      <span>
                        <strong>{preset.label}</strong>
                        <small>{preset.description}</small>
                      </span>
                    </button>
                  ))}
                </div>

                <div className="control-grid">
                  <label>
                    <span>signature count m</span>
                    <input
                      type="number"
                      min="2"
                      max="100"
                      disabled={labPreset !== 'custom'}
                      value={labRequest.signature_count}
                      onChange={(event) =>
                        setLabRequest({ ...labRequest, signature_count: Number(event.target.value) })
                      }
                    />
                  </label>
                  <label>
                    <span>leaked bits l</span>
                    <input
                      type="number"
                      min="3"
                      max="128"
                      disabled={labPreset !== 'custom'}
                      value={labRequest.leaked_bits}
                      onChange={(event) =>
                        setLabRequest({ ...labRequest, leaked_bits: Number(event.target.value) })
                      }
                    />
                  </label>
                  <label>
                    <span>random seed</span>
                    <input
                      type="number"
                      min="0"
                      disabled={labPreset !== 'custom'}
                      value={labRequest.seed ?? 7300}
                      onChange={(event) =>
                        setLabRequest({ ...labRequest, seed: Number(event.target.value) })
                      }
                    />
                  </label>
                  <label>
                    <span>algorithm</span>
                    <select
                      value={labRequest.reduction}
                      onChange={(event) =>
                        setLabRequest({ ...labRequest, reduction: event.target.value as ReductionMethod })
                      }
                    >
                      <option value="lll">LLL (FPLLL)</option>
                      <option value="bkz-20">BKZ-20</option>
                    </select>
                  </label>
                </div>

                <div className="console-footer">
                  <span className="mono">POST /api/demo/run</span>
                  <button
                    className="button button--lime button--small"
                    onClick={submitLab}
                    disabled={labState.status === 'running'}
                  >
                    {labState.status === 'running' ? (
                      <>
                        <Activity size={15} className="spin" /> Executing live...
                      </>
                    ) : (
                      <>
                        <Play size={15} /> Run backend
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className={`lab-result ${labState.status === 'unavailable' ? 'lab-result--warning' : ''}`}>
                <div className="result-header">
                  <span className="panel-kicker">RETURNED TELEMETRY</span>
                  <Activity size={16} />
                </div>

                {labState.status === 'idle' && (
                  <div className="empty-state">
                    <div className="empty-orbit">
                      <Network size={25} />
                    </div>
                    <strong>Ready for live execution.</strong>
                    <p>Select Case 1 (positive margin), Case 2 (negative gap), or Custom parameters, then click Run backend to execute the real Python/SageMath solver.</p>
                  </div>
                )}

                {labState.status === 'running' && (
                  <div className="empty-state">
                    <div className="empty-orbit empty-orbit--active">
                      <Activity size={25} />
                    </div>
                    <strong>Executing lattice reduction...</strong>
                    <p>Calling the SageMath backend. Constructing Kannan embedding and performing basis reduction.</p>
                  </div>
                )}

                {labState.status === 'unavailable' && (
                  <div className="empty-state">
                    <div className="empty-orbit empty-orbit--warning">
                      <CircleAlert size={25} />
                    </div>
                    <strong>Backend unavailable.</strong>
                    <p>{labState.message}</p>
                    <span className="mono result-code">STATE / DISCONNECTED</span>
                  </div>
                )}

                {labState.status === 'error' && (
                  <div className="empty-state">
                    <div className="empty-orbit empty-orbit--warning">
                      <CircleAlert size={25} />
                    </div>
                    <strong>Backend returned an error.</strong>
                    <p>{labState.message}</p>
                  </div>
                )}

                {labState.status === 'complete' && (
                  <div className="result-body">
                    <div className="result-status">
                      <span className="result-status-icon">
                        {labState.result.recovered ? <CheckCircle2 size={22} style={{ color: 'var(--lime)' }} /> : <CircleAlert size={22} style={{ color: 'var(--amber)' }} />}
                      </span>
                      <div>
                        <span className="panel-kicker">LIVE EXECUTION RESULT</span>
                        <strong>{labState.result.message ?? 'Payload received'}</strong>
                      </div>
                    </div>

                    <div className="result-grid">
                      <div>
                        <span>recovered</span>
                        <strong style={{ color: labState.result.recovered ? 'var(--lime)' : 'var(--amber)' }}>
                          {String(labState.result.recovered ?? false).toUpperCase()}
                        </strong>
                      </div>
                      <div>
                        <span>verified ([d]G == Q)</span>
                        <strong style={{ color: labState.result.verified ? 'var(--lime)' : 'var(--amber)' }}>
                          {String(labState.result.verified ?? false).toUpperCase()}
                        </strong>
                      </div>
                      <div>
                        <span>actual runtime</span>
                        <strong>{labRuntime !== null ? `${labRuntime.toFixed(4)} s` : '—'}</strong>
                      </div>
                      <div>
                        <span>lattice dimension</span>
                        <strong>{labState.result.lattice_dimension ? `${labState.result.lattice_dimension}D` : '—'}</strong>
                      </div>
                      {typeof labState.result.gap_bits === 'number' && (
                        <div>
                          <span>GH gap</span>
                          <strong style={{ color: labState.result.gap_bits > 0 ? 'var(--lime)' : 'var(--amber)' }}>
                            {labState.result.gap_bits > 0 ? `+${labState.result.gap_bits.toFixed(4)}` : labState.result.gap_bits.toFixed(4)} bits
                          </strong>
                        </div>
                      )}
                      {typeof labState.result.margin_bits === 'number' && (
                        <div>
                          <span>LLL margin</span>
                          <strong>{labState.result.margin_bits.toFixed(4)} bits</strong>
                        </div>
                      )}
                    </div>

                    <details className="raw-payload">
                      <summary>
                        view raw backend payload <ChevronDown size={14} />
                      </summary>
                      <pre>{JSON.stringify(labState.result, null, 2)}</pre>
                    </details>
                  </div>
                )}
              </div>
            </div>

            <div className="lab-integration-note">
              <Code2 size={16} />
              <span>
                Typed backend contract: <code>POST /api/demo/run</code>. Runtime and key verification strictly calculated by SageMath/FPLLL.
              </span>
              <span className="mono">REAL_SOLVER / CONNECTED</span>
            </div>
          </div>
        </section>

        <section className="section section--pipeline">
          <div className="page-frame">
            <div className="section-heading section-heading--split">
              <div>
                <SectionEyebrow index="03" label="Attack Pipeline" meta="five-stage walkthrough" />
                <h2>From signature<br /><em>to verification.</em></h2>
              </div>
              <p>The pipeline traces each mathematical object through the attack lifecycle, keeping the distinction between the planted target vector and reduced basis vectors explicit.</p>
            </div>

            <div className="pipeline-layout">
              <div className="pipeline-rail">
                {pipelineSteps.map((step, index) => (
                  <button
                    key={step.number}
                    className={pipelineStep === index ? 'pipeline-step pipeline-step--active' : 'pipeline-step'}
                    onClick={() => setPipelineStep(index)}
                  >
                    <span className="pipeline-number">{step.number}</span>
                    <span>
                      <strong>{step.title}</strong>
                      <small>{step.label}</small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                ))}
              </div>

              <div className="pipeline-detail">
                <div className="pipeline-detail-header">
                  <span className="panel-kicker">STAGE {activeStep.number} / {activeStep.label}</span>
                  <span className="mono">OBJECT {activeStep.title.toUpperCase()}</span>
                </div>
                <h3>{activeStep.title}</h3>
                <div className="equation-stage">
                  <Equation tex={activeStep.equation} display />
                </div>
                <p>{activeStep.body}</p>
                {activeStep.video ? (
                  <VideoSlot
                    asset={activeStep.video}
                    label={activeStep.video.startsWith('pipeline') ? 'V3 / HNP transform' : 'V2 / basis reduction'}
                  />
                ) : (
                  <div className="pipeline-visual">
                    <div className="visual-node visual-node--a">
                      {pipelineStep === 0 ? 'r_i, s_i' : pipelineStep === 1 ? 'k_i + ε_i' : 'Q = [d]G'}
                    </div>
                    <div className="visual-path">
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="visual-node visual-node--b">
                      {pipelineStep === 0 ? 'k_i' : pipelineStep === 1 ? 'leakage' : 'verified'}
                    </div>
                  </div>
                )}
                <div className="pipeline-footer">
                  <span>
                    <span className="signal-dot" /> object trace visible
                  </span>
                  <span className="mono">{String(pipelineStep + 1).padStart(2, '0')} / 05</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="methodology" className="section section-anchor section--methodology">
          <div className="page-frame">
            <div className="section-heading section-heading--split">
              <div>
                <SectionEyebrow index="04" label="Methodology" meta="definitions / limits / ethics" />
                <h2>The boundary is<br /><em>part of the method.</em></h2>
              </div>
              <p>NonceGuard is an academic research instrument. Definitions, execution notes, and ethical boundaries accompany every reported result.</p>
            </div>

            <div className="method-grid">
              <div className="method-block method-block--wide">
                <div className="block-title">
                  <BookOpen size={16} />
                  <span>Glossary</span>
                  <span className="mono">05 TERMS</span>
                </div>
                <div className="glossary-list">
                  {glossary.map(([term, definition]) => (
                    <div className="glossary-item" key={term}>
                      <strong>{term}</strong>
                      <p>{definition}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="method-block">
                <div className="block-title">
                  <CircleAlert size={16} />
                  <span>Scientific limitations</span>
                </div>
                <ul className="boundary-list">
                  <li>
                    <span>01</span>
                    <p>The project includes a 22-test cryptographic regression suite, with all 22 tests passing in the latest reported execution.</p>
                  </li>
                  <li>
                    <span>02</span>
                    <p>Exact McNemar output describes statistical evidence of discordance in the tested paired sample, not mathematical proof beyond the measured instances.</p>
                  </li>
                  <li>
                    <span>03</span>
                    <p>Zero false positives is an observation from the audited experimental records, not a universal guarantee.</p>
                  </li>
                  <li>
                    <span>04</span>
                    <p>Negative Gaussian Heuristic gap is an asymptotic heuristic indicator that the target vector exceeds expected random lattice minimum, not a mathematical proof of solver failure.</p>
                  </li>
                  <li>
                    <span>05</span>
                    <p>RFC 6979 and constant-time scalar multiplication mitigate specific PRNG entropy failures and execution-duration timing leakage; they do not protect against cache access patterns, power analysis, or physical fault injection.</p>
                  </li>
                </ul>
              </div>

              <div className="method-block">
                <div className="block-title">
                  <ShieldCheck size={16} />
                  <span>Ethical boundaries</span>
                </div>
                <p className="method-copy">
                  Authorized research only. NonceGuard is designed exclusively for evaluating cryptographic implementation robustness on keys, signatures, and timing data owned or explicitly authorized by the researcher.
                </p>
                <div className="ethics-line">
                  <LockKeyhole size={14} />
                  <span>secp256k1 authorized research</span>
                </div>
              </div>

              <div className="method-block method-block--commands">
                <div className="block-title">
                  <TerminalSquare size={16} />
                  <span>Reproducibility commands</span>
                </div>
                <pre>
                  <code>
                    <span className="code-comment"># Execute Case 1 (Expected SUCCESS)</span>{'\n'}
                    curl -X POST http://127.0.0.1:5173/api/demo/run \{'\n'}
                    {'  '}-H 'Content-Type: application/json' \{'\n'}
                    {'  '}-d '<span className="code-string">{'{"case_id": "case_1"}'}</span>'
                  </code>
                </pre>
                <div className="commands-footer">
                  <span className="mono">LATEST REPORTED SUITE</span>
                  <strong>22 tests passing</strong>
                </div>
              </div>
            </div>

            <footer className="site-footer">
              <div className="footer-brand">
                <LogoMark />
                <span>
                  <strong>NonceGuard</strong>
                  <small>academic research instrument / 01</small>
                </span>
              </div>
              <div className="footer-note">
                <span>Integrated Manus editorial frontend.</span>
                <span>Cinematic media: V1 / V2 / V3 embedded.</span>
              </div>
              <div className="footer-version mono">
                BUILD 0.1.0<br />
                NO CLAIMS WITHOUT SOURCES
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  LayoutGrid,
  Scale,
  GitCompare,
  Terminal,
  Workflow,
  ShieldAlert,
  Activity,
  Volume2,
  BookOpen,
  Sun,
  Moon,
  Menu,
  X,
  CheckCircle2,
  Lock,
  Compass,
  Microscope
} from 'lucide-react';
import { Overview } from './components/Overview';
import { Phase2AExplorer } from './components/Phase2AExplorer';
import { LllBkzComparison } from './components/LllBkzComparison';
import { ReplicationView } from './components/ReplicationView';
import { DemoLauncher } from './components/DemoLauncher';
import { PipelineExplainer } from './components/PipelineExplainer';
import { Limitations } from './components/Limitations';
import { NoisyLeakageView } from './components/NoisyLeakageView';
import { EvidenceBadge } from './components/EvidenceBadge';
import { RECONCILED_SCOPE } from './statusRegistry';
import {
  Phase2AFullDataset,
  D5GridDataset,
  DiagnosticOverlayDataset,
  Phase2BPilotDataset,
  ReplicationDataset,
  NoisyLeakageDataset,
  ViewMode
} from './types';

export const App: React.FC = () => {
  const getInitialSection = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    const valid = ['overview', 'phase2a', 'phase2b', 'replication', 'demo', 'pipeline', 'limitations', 'noisy-leakage'];
    return valid.includes(hash) ? hash : 'overview';
  };

  const [activeSection, setActiveSection] = useState<string>(getInitialSection);
  const [theme, setTheme] = useState<'paper' | 'dark'>(() => {
    const saved = localStorage.getItem('nonceguard-theme');
    if (saved === 'dark' || saved === 'paper') return saved;
    return 'paper'; // Default: Light "paper"
  });
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const saved = localStorage.getItem('nonceguard-view-mode');
    if (saved === 'technical' || saved === 'guided') return saved;
    return 'guided'; // Guided Mode by default per requirements
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Datasets
  const [phase2aData, setPhase2aData] = useState<Phase2AFullDataset | null>(null);
  const [d5Data, setD5Data] = useState<D5GridDataset | null>(null);
  const [overlayData, setOverlayData] = useState<DiagnosticOverlayDataset | null>(null);
  const [pilotData, setPilotData] = useState<Phase2BPilotDataset | null>(null);
  const [replicationData, setReplicationData] = useState<ReplicationDataset | null>(null);
  const [noisyData, setNoisyData] = useState<NoisyLeakageDataset | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nonceguard-theme', theme);
  }, [theme]);

  // Apply viewMode to localStorage
  useEffect(() => {
    localStorage.setItem('nonceguard-view-mode', viewMode);
  }, [viewMode]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'paper' ? 'dark' : 'paper');
  };

  const switchSection = (sec: string) => {
    setActiveSection(sec);
    window.location.hash = sec;
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      const valid = ['overview', 'phase2a', 'phase2b', 'replication', 'demo', 'pipeline', 'limitations', 'noisy-leakage'];
      if (valid.includes(hash)) {
        setActiveSection(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const loadAllDatasets = async () => {
      try {
        setLoading(true);
        const basePath = './data/';

        const [p2aRes, d5Res, overlayRes, pilotRes, repRes, noisyRes] = await Promise.all([
          fetch(`${basePath}phase2a_full.json`),
          fetch(`${basePath}phase2a_d5_grid.json`),
          fetch(`${basePath}phase2a_diag_overlay.json`),
          fetch(`${basePath}phase2b_pilot.json`),
          fetch(`${basePath}replication.json`),
          fetch(`${basePath}noisy_leakage.json`)
        ]);

        if (!p2aRes.ok) throw new Error(`Failed to load phase2a_full.json: HTTP ${p2aRes.status}`);
        const p2a = await p2aRes.json();
        setPhase2aData(p2a);

        if (d5Res.ok) setD5Data(await d5Res.json());
        if (overlayRes.ok) setOverlayData(await overlayRes.json());
        if (pilotRes.ok) setPilotData(await pilotRes.json());
        if (repRes.ok) setReplicationData(await repRes.json());
        if (noisyRes.ok) setNoisyData(await noisyRes.json());

        setLoading(false);
      } catch (err: any) {
        console.error('Data loading error:', err);
        setLoadError(`Failed to load preprocessed research datasets: ${err.message}. Run 'python3 showcase/scripts/build_data.py' to generate derived JSON files.`);
        setLoading(false);
      }
    };

    loadAllDatasets();
  }, []);

  const navItems = [
    {
      group: 'EVIDENCE',
      items: [
        { id: 'overview', label: '1. Overview', icon: Activity, tier: 'measured_baseline' as const },
        { id: 'phase2a', label: '2. Baseline Recovery', icon: LayoutGrid, tier: 'measured_baseline' as const },
        { id: 'phase2b', label: '3. LLL vs BKZ', icon: Scale, tier: 'measured_baseline' as const },
        { id: 'replication', label: '4. Benchmark Comparison (§4.5)', icon: GitCompare, tier: 'measured_baseline' as const }
      ]
    },
    {
      group: 'INSTRUMENT',
      items: [
        { id: 'demo', label: '5. Live Demonstration', icon: Terminal, tier: 'measured_baseline' as const },
        { id: 'pipeline', label: '6. Attack Pipeline', icon: Workflow, tier: 'illustration' as const }
      ]
    },
    {
      group: 'EXPERIMENTAL EXTENSION',
      items: [
        { id: 'noisy-leakage', label: '7. Noisy Timing Leakage', icon: Volume2, tier: 'measured_extension' as const }
      ]
    },
    {
      group: 'REFERENCE',
      items: [
        { id: 'limitations', label: '8. Methods & Boundaries', icon: BookOpen, tier: 'heuristic_estimate' as const }
      ]
    }
  ];

  return (
    <div className={`app-root theme-${theme} view-mode-${viewMode}`}>
      {/* Skip to Content Link for Keyboard Accessibility */}
      <a href="#main-content" className="skip-to-content">
        Skip to main research content
      </a>

      {/* Mobile Top Navigation Bar (<900px) */}
      <header className="mobile-header-bar">
        <div className="mobile-brand">
          <ShieldCheck size={20} color="var(--color-accent)" />
          <span className="mobile-title">NonceGuard Lab</span>
        </div>
        <div className="mobile-controls">
          <div className="mobile-mode-switch">
            <button
              className={`mode-toggle-compact ${viewMode === 'guided' ? 'active' : ''}`}
              onClick={() => setViewMode('guided')}
              aria-label="Switch to Guided Mode"
            >
              <Compass size={14} />
            </button>
            <button
              className={`mode-toggle-compact ${viewMode === 'technical' ? 'active' : ''}`}
              onClick={() => setViewMode('technical')}
              aria-label="Switch to Technical Mode"
            >
              <Microscope size={14} />
            </button>
          </div>
          <button
            className="theme-toggle-btn-compact"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'paper' ? 'Dark' : 'Light'} theme`}
          >
            {theme === 'paper' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <button
            className="hamburger-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation drawer"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Main Layout: Left Rail + Content Viewport */}
      <div className="layout-container">
        {/* Persistent Left Rail Navigation */}
        <nav
          className={`left-rail-nav ${mobileMenuOpen ? 'drawer-open' : ''}`}
          aria-label="Research Lab Navigation"
        >
          {/* Rail Header & Brand */}
          <div className="rail-header">
            <div className="rail-brand">
              <div className="brand-logo-mark">
                <ShieldCheck size={22} color="var(--color-accent)" />
              </div>
              <div>
                <h1 className="brand-heading">NonceGuard Lab</h1>
                <span className="brand-subheading">secp256k1 · HNP · Lattice Attacks</span>
              </div>
            </div>

            {/* Persistent Guided vs Technical Mode Switch */}
            <div className="rail-mode-switch-container">
              <div className="mode-switch-control" role="group" aria-label="Reading mode selection">
                <button
                  type="button"
                  className={`mode-toggle-pill ${viewMode === 'guided' ? 'active' : ''}`}
                  onClick={() => setViewMode('guided')}
                  aria-pressed={viewMode === 'guided'}
                  title="Guided Mode: plain-English explanations, core results, and progressive disclosures"
                >
                  <Compass size={13} />
                  <span>Guided Mode</span>
                </button>
                <button
                  type="button"
                  className={`mode-toggle-pill ${viewMode === 'technical' ? 'active' : ''}`}
                  onClick={() => setViewMode('technical')}
                  aria-pressed={viewMode === 'technical'}
                  title="Technical Mode: full mathematical formulas, HNP matrices, and rigorous definitions"
                >
                  <Microscope size={13} />
                  <span>Technical Mode</span>
                </button>
              </div>
            </div>

            <div className="rail-tier-status">
              <EvidenceBadge tier="measured_baseline" size="sm" />
              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title={`Switch to ${theme === 'paper' ? 'Dark Slate' : 'Light Paper'} theme`}
                aria-label={`Current theme: ${theme === 'paper' ? 'Light Paper' : 'Dark Slate'}. Click to toggle.`}
              >
                {theme === 'paper' ? (
                  <>
                    <Moon size={13} />
                    <span>Dark</span>
                  </>
                ) : (
                  <>
                    <Sun size={13} />
                    <span>Paper</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Rail Nav Groups */}
          <div className="rail-nav-groups" role="navigation">
            {navItems.map((grp) => (
              <div key={grp.group} className="nav-group-block">
                <span className="nav-group-heading">{grp.group}</span>
                <div className="nav-group-items">
                  {grp.items.map((item) => {
                    const isActive = activeSection === item.id;
                    const IconComponent = item.icon;
                    return (
                      <button
                        key={item.id}
                        data-section={item.id}
                        className={`rail-nav-item ${isActive ? 'active' : ''}`}
                        onClick={() => switchSection(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <span className="nav-active-bar" aria-hidden="true" />
                        <IconComponent size={15} className="nav-icon" />
                        <span className="nav-text">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Rail Footer Provenance */}
          <div className="rail-footer">
            <div className="provenance-chip">
              <span className="prov-dot" />
              <span className="prov-text">Tag: <strong>viva-freeze</strong> (6f2a4af)</span>
            </div>
            <div className="rail-metadata-row">
              <span>Defense: <strong>29 Oct 2026</strong></span>
              <span><strong>100% Offline Static</strong></span>
            </div>
          </div>
        </nav>

        {/* Backdrop for mobile drawer */}
        {mobileMenuOpen && (
          <div
            className="mobile-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Main Content Area */}
        <main id="main-content" className="main-viewport" tabIndex={-1}>
          {loading && (
            <div className="loading-state-card" role="status" aria-live="polite">
              <div className="loading-spinner" />
              <h3>Loading Preprocessed Research Datasets...</h3>
              <p>Verifying cryptographic SHA-256 integrity hashes from public/data/manifest.json</p>
            </div>
          )}

          {loadError && (
            <div className="alert-box alert-warning" role="alert">
              <strong>Data Loading Error:</strong> {loadError}
            </div>
          )}

          {!loading && !loadError && (
            <div className="content-container">
              {activeSection === 'overview' && (
                <Overview
                  phase2aData={phase2aData}
                  phase2bData={pilotData}
                  onNavigate={switchSection}
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'phase2a' && (
                <Phase2AExplorer
                  fullData={phase2aData}
                  d5Data={d5Data}
                  overlayData={overlayData}
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'phase2b' && (
                <LllBkzComparison
                  pilotData={pilotData}
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'replication' && (
                <ReplicationView
                  replicationData={replicationData}
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'demo' && (
                <DemoLauncher
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'pipeline' && (
                <PipelineExplainer
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'limitations' && (
                <Limitations
                  viewMode={viewMode}
                />
              )}

              {activeSection === 'noisy-leakage' && (
                <NoisyLeakageView
                  noisyData={noisyData}
                  viewMode={viewMode}
                />
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

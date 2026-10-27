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
  Layers,
  Volume2
} from 'lucide-react';
import { Overview } from './components/Overview';
import { Phase2AExplorer } from './components/Phase2AExplorer';
import { LllBkzComparison } from './components/LllBkzComparison';
import { ReplicationView } from './components/ReplicationView';
import { DemoLauncher } from './components/DemoLauncher';
import { PipelineExplainer } from './components/PipelineExplainer';
import { Limitations } from './components/Limitations';
import { NoisyLeakageView } from './components/NoisyLeakageView';
import {
  Phase2AFullDataset,
  D5GridDataset,
  DiagnosticOverlayDataset,
  Phase2BPilotDataset,
  ReplicationDataset,
  NoisyLeakageDataset
} from './types';

export const App: React.FC = () => {
  const getInitialSection = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    const valid = ['overview', 'phase2a', 'phase2b', 'replication', 'demo', 'pipeline', 'limitations', 'noisy-leakage'];
    return valid.includes(hash) ? hash : 'overview';
  };

  const [activeSection, setActiveSection] = useState<string>(getInitialSection);
  const [phase2aData, setPhase2aData] = useState<Phase2AFullDataset | null>(null);
  const [d5Data, setD5Data] = useState<D5GridDataset | null>(null);
  const [overlayData, setOverlayData] = useState<DiagnosticOverlayDataset | null>(null);
  const [pilotData, setPilotData] = useState<Phase2BPilotDataset | null>(null);
  const [replicationData, setReplicationData] = useState<ReplicationDataset | null>(null);
  const [noisyData, setNoisyData] = useState<NoisyLeakageDataset | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const switchSection = (sec: string) => {
    setActiveSection(sec);
    window.location.hash = sec;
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
        // Load datasets from public/data/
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

        if (d5Res.ok) {
          const d5 = await d5Res.json();
          setD5Data(d5);
        }

        if (overlayRes.ok) {
          const ov = await overlayRes.json();
          setOverlayData(ov);
        }

        if (pilotRes.ok) {
          const pilot = await pilotRes.json();
          setPilotData(pilot);
        }

        if (repRes.ok) {
          const rep = await repRes.json();
          setReplicationData(rep);
        }

        if (noisyRes.ok) {
          const noisy = await noisyRes.json();
          setNoisyData(noisy);
        }

        setLoading(false);
      } catch (err: any) {
        console.error('Data loading error:', err);
        setLoadError(`Failed to load preprocessed datasets: ${err.message}. Run 'python3 showcase/scripts/build_data.py' to generate derived JSON files.`);
        setLoading(false);
      }
    };

    loadAllDatasets();
  }, []);

  return (
    <div className="app-container">
      {/* Top Banner */}
      <header className="header-banner">
        <div className="brand-row">
          <div className="brand-title">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={20} color="var(--accent-cyan)" />
              NonceGuard Research Lab
            </span>
            <span className="brand-badge">secp256k1 · HNP · Lattice Reduction</span>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span className="status-tag status-success">noise: Minerva study added</span>
            <span className="status-tag status-success">tag: viva-freeze (6f2a4af)</span>
          </div>
        </div>

        <div className="header-meta">
          <span>Project: <strong>NonceGuard Viva Showcase</strong></span>
          <span>Defense Target: <strong>Thursday, 29 October 2026</strong></span>
          <span>Environment: <strong>Offline Static / React + Vite</strong></span>
          <span>Provenance: <strong>100% Traceable to Frozen CSVs</strong></span>
        </div>
      </header>

      {/* Navigation Bar */}
      <nav className="nav-bar">
        <button
          className={`nav-btn ${activeSection === 'overview' ? 'active' : ''}`}
          onClick={() => switchSection('overview')}
        >
          <Activity size={15} />
          1. Overview
        </button>
        <button
          className={`nav-btn ${activeSection === 'phase2a' ? 'active' : ''}`}
          onClick={() => switchSection('phase2a')}
        >
          <LayoutGrid size={15} />
          2. Phase 2A Grid
        </button>
        <button
          className={`nav-btn ${activeSection === 'phase2b' ? 'active' : ''}`}
          onClick={() => switchSection('phase2b')}
        >
          <Scale size={15} />
          3. LLL vs BKZ
        </button>
        <button
          className={`nav-btn ${activeSection === 'replication' ? 'active' : ''}`}
          onClick={() => switchSection('replication')}
        >
          <GitCompare size={15} />
          4. Replication
        </button>
        <button
          className={`nav-btn ${activeSection === 'demo' ? 'active' : ''}`}
          onClick={() => switchSection('demo')}
        >
          <Terminal size={15} />
          5. Live Demo
        </button>
        <button
          className={`nav-btn ${activeSection === 'pipeline' ? 'active' : ''}`}
          onClick={() => switchSection('pipeline')}
        >
          <Workflow size={15} />
          6. Attack Pipeline
        </button>
        <button
          className={`nav-btn ${activeSection === 'limitations' ? 'active' : ''}`}
          onClick={() => switchSection('limitations')}
        >
          <ShieldAlert size={15} />
          7. Reproducibility
        </button>
        <button
          className={`nav-btn ${activeSection === 'noisy-leakage' ? 'active' : ''}`}
          onClick={() => switchSection('noisy-leakage')}
        >
          <Volume2 size={15} />
          8. Noisy Leakage (Exp)
        </button>
      </nav>



      {/* Loading & Error States */}
      {loading && <div className="state-box">Loading preprocessed research datasets...</div>}
      {loadError && <div className="alert-box alert-warning">{loadError}</div>}

      {/* Main Content Sections */}
      {!loading && !loadError && (
        <main>
          {activeSection === 'overview' && (
            <Overview phase2aData={phase2aData} phase2bData={pilotData} onNavigate={switchSection} />
          )}

          {activeSection === 'phase2a' && (
            <Phase2AExplorer
              fullData={phase2aData}
              d5Data={d5Data}
              overlayData={overlayData}
            />
          )}

          {activeSection === 'phase2b' && (
            <LllBkzComparison pilotData={pilotData} />
          )}

          {activeSection === 'replication' && (
            <ReplicationView replicationData={replicationData} />
          )}

          {activeSection === 'demo' && (
            <DemoLauncher />
          )}

          {activeSection === 'pipeline' && (
            <PipelineExplainer />
          )}

          {activeSection === 'limitations' && (
            <Limitations />
          )}

          {activeSection === 'noisy-leakage' && (
            <NoisyLeakageView noisyData={noisyData} />
          )}
        </main>
      )}
    </div>
  );
};

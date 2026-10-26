import React, { useState, useEffect } from 'react';
import { Overview } from './components/Overview';
import { Phase2AExplorer } from './components/Phase2AExplorer';
import { LllBkzComparison } from './components/LllBkzComparison';
import { ReplicationView } from './components/ReplicationView';
import { DemoLauncher } from './components/DemoLauncher';
import { PipelineExplainer } from './components/PipelineExplainer';
import { Limitations } from './components/Limitations';
import {
  Phase2AFullDataset,
  D5GridDataset,
  DiagnosticOverlayDataset,
  Phase2BPilotDataset,
  ReplicationDataset
} from './types';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('overview');
  const [phase2aData, setPhase2aData] = useState<Phase2AFullDataset | null>(null);
  const [d5Data, setD5Data] = useState<D5GridDataset | null>(null);
  const [overlayData, setOverlayData] = useState<DiagnosticOverlayDataset | null>(null);
  const [pilotData, setPilotData] = useState<Phase2BPilotDataset | null>(null);
  const [replicationData, setReplicationData] = useState<ReplicationDataset | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const loadAllDatasets = async () => {
      try {
        setLoading(true);
        // Load datasets from public/data/
        const basePath = './data/';

        const [p2aRes, d5Res, overlayRes, pilotRes, repRes] = await Promise.all([
          fetch(`${basePath}phase2a_full.json`),
          fetch(`${basePath}phase2a_d5_grid.json`),
          fetch(`${basePath}phase2a_diag_overlay.json`),
          fetch(`${basePath}phase2b_pilot.json`),
          fetch(`${basePath}replication.json`)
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
            <span>NonceGuard Research Lab</span>
            <span className="brand-badge">secp256k1 · HNP · Lattice Reduction</span>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span className="status-tag status-warning">noise: not implemented</span>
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
          onClick={() => setActiveSection('overview')}
        >
          1. Overview & Scope
        </button>
        <button
          className={`nav-btn ${activeSection === 'phase2a' ? 'active' : ''}`}
          onClick={() => setActiveSection('phase2a')}
        >
          2. Phase 2A Explorer
        </button>
        <button
          className={`nav-btn ${activeSection === 'phase2b' ? 'active' : ''}`}
          onClick={() => setActiveSection('phase2b')}
        >
          3. LLL vs BKZ Evaluation
        </button>
        <button
          className={`nav-btn ${activeSection === 'replication' ? 'active' : ''}`}
          onClick={() => setActiveSection('replication')}
        >
          4. External Replication
        </button>
        <button
          className={`nav-btn ${activeSection === 'demo' ? 'active' : ''}`}
          onClick={() => setActiveSection('demo')}
        >
          5. Live Demo Launcher
        </button>
        <button
          className={`nav-btn ${activeSection === 'pipeline' ? 'active' : ''}`}
          onClick={() => setActiveSection('pipeline')}
        >
          6. Attack Pipeline
        </button>
        <button
          className={`nav-btn ${activeSection === 'limitations' ? 'active' : ''}`}
          onClick={() => setActiveSection('limitations')}
        >
          7. Reproducibility & Limitations
        </button>
      </nav>

      {/* Loading & Error States */}
      {loading && <div className="state-box">Loading preprocessed research datasets...</div>}
      {loadError && <div className="alert-box alert-warning">{loadError}</div>}

      {/* Main Content Sections */}
      {!loading && !loadError && (
        <main>
          {activeSection === 'overview' && (
            <Overview phase2aData={phase2aData} phase2bData={pilotData} />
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
        </main>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { MathView } from './MathView';
import { ChevronDown, ChevronUp, BookOpen, Layers } from 'lucide-react';
import { ViewMode } from '../types';

export interface SymbolDef {
  symbol: string;
  meaning: string;
}

interface MathExplainerCardProps {
  title?: string;
  equationLatex: string;
  plainEnglish: string;
  symbols: SymbolDef[];
  roleInExperiment: string;
  derivationLatex?: string;
  derivationNotes?: string;
  viewMode?: ViewMode;
}

export const MathExplainerCard: React.FC<MathExplainerCardProps> = ({
  title,
  equationLatex,
  plainEnglish,
  symbols,
  roleInExperiment,
  derivationLatex,
  derivationNotes,
  viewMode = 'guided'
}) => {
  const [derivationOpen, setDerivationOpen] = useState<boolean>(viewMode === 'technical');

  return (
    <div className={`math-explainer-card mode-${viewMode}`}>
      {title && (
        <div className="math-card-header">
          <span className="math-card-title">{title}</span>
        </div>
      )}

      {/* 1. Mathematical Expression */}
      <div className="math-equation-display">
        <MathView math={equationLatex} block={true} />
      </div>

      {/* 2. One-sentence plain-English explanation */}
      <div className="math-plain-english-block">
        <span className="plain-english-tag">Plain English</span>
        <p className="plain-english-text">{plainEnglish}</p>
      </div>

      {/* 3. Symbol Glossary Table */}
      <div className="math-symbols-block">
        <span className="block-label">Important Symbols</span>
        <div className="symbols-chips-grid">
          {symbols.map((item, idx) => (
            <div key={`sym-${idx}`} className="symbol-chip">
              <code className="symbol-code">{item.symbol}</code>
              <span className="symbol-meaning">{item.meaning}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Role in the experiment */}
      <div className="math-role-block">
        <span className="block-label">Role in Experiment</span>
        <p className="role-text">{roleInExperiment}</p>
      </div>

      {/* 5. Complete derivation (Expandable in Guided, open or expandable in Technical) */}
      {(derivationLatex || derivationNotes) && (
        <div className="math-derivation-accordion">
          <button
            type="button"
            className="derivation-toggle-btn"
            onClick={() => setDerivationOpen(!derivationOpen)}
            aria-expanded={derivationOpen}
          >
            <div className="derivation-toggle-left">
              <BookOpen size={14} />
              <span>{derivationOpen ? 'Hide complete mathematical derivation' : 'Understand the complete mathematical derivation'}</span>
            </div>
            {derivationOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {derivationOpen && (
            <div className="derivation-expanded-content">
              {derivationLatex && (
                <div className="derivation-math">
                  <MathView math={derivationLatex} block={true} />
                </div>
              )}
              {derivationNotes && (
                <p className="derivation-notes">{derivationNotes}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

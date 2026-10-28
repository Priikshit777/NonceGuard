import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';

export interface VivaQuestion {
  question: string;
  answer: string;
  takeaway?: string;
}

const SECTION_SUBTITLES: Record<string, string> = {
  'Overview': 'Research motivation and core contributions',
  'Baseline Recovery': 'Understand the leakage model and recovery results',
  'LLL vs BKZ': 'Compare reduction methods and experimental findings',
  'External Benchmark': 'Explore prior research and formulation differences',
  'Live Demonstration': 'Understand the execution and verification results',
  'Attack Pipeline': 'Review the mathematical transformations',
  'Noisy Timing Leakage': 'Explore timing noise and estimator assumptions',
  'Noisy Leakage': 'Explore timing noise and estimator assumptions',
  'Methods & Boundaries': 'Review equations, methodology, and limitations',
  'Methods and Limitations': 'Review equations, methodology, and limitations',
};

interface VivaPrepPanelProps {
  sectionTitle: string;
  contextSubtitle?: string;
  questions: VivaQuestion[];
  defaultExpanded?: boolean;
}

export const VivaPrepPanel: React.FC<VivaPrepPanelProps> = ({
  sectionTitle,
  contextSubtitle,
  questions,
  defaultExpanded = false
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [openIndex, setOpenIndex] = useState<number | null>(null); // Collapsed by default

  const toggleQuestion = (idx: number) => {
    setOpenIndex(prev => prev === idx ? null : idx);
  };

  const subtitle = contextSubtitle || SECTION_SUBTITLES[sectionTitle] || 'Test your understanding of this research area.';

  return (
    <div className="viva-prep-panel" role="region" aria-label={`Key Concepts & Questions for ${sectionTitle}`}>
      <button
        type="button"
        className="viva-prep-header-btn"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls={`concepts-content-${sectionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
      >
        <div className="viva-prep-title-group">
          <div className="viva-icon-badge" aria-hidden="true">
            <HelpCircle size={16} />
          </div>
          <div>
            <span className="viva-badge-text">Key Concepts & Questions</span>
            <span className="viva-panel-sub">{subtitle} ({questions.length} Questions)</span>
          </div>
        </div>
        <div className="viva-toggle-icon" aria-hidden="true">
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {isExpanded && (
        <div
          id={`concepts-content-${sectionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
          className="viva-prep-content"
        >
          <p className="viva-intro-note">
            Technical questions and grounded answers based on NonceGuard's codebase, empirical CSV records, and cryptographic verifications.
          </p>

          <div className="viva-questions-list">
            {questions.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={`q-item-${idx}`} className={`viva-q-card ${isOpen ? 'active-q' : ''}`}>
                  <button
                    type="button"
                    className="viva-q-toggle"
                    onClick={() => toggleQuestion(idx)}
                    aria-expanded={isOpen}
                  >
                    <div className="q-label-group">
                      <HelpCircle size={15} className="q-icon" aria-hidden="true" />
                      <span className="q-text">{item.question}</span>
                    </div>
                    {isOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
                  </button>

                  {isOpen && (
                    <div className="viva-answer-body">
                      <p className="viva-answer-text">{item.answer}</p>
                      {item.takeaway && (
                        <div className="viva-takeaway">
                          <CheckCircle2 size={13} className="takeaway-icon" aria-hidden="true" />
                          <span><strong>Key Insight:</strong> {item.takeaway}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

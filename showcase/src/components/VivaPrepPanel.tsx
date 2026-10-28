import React, { useState } from 'react';
import { GraduationCap, ChevronDown, ChevronUp, HelpCircle, CheckCircle2 } from 'lucide-react';

export interface VivaQuestion {
  question: string;
  answer: string;
  takeaway?: string;
}

interface VivaPrepPanelProps {
  sectionTitle: string;
  questions: VivaQuestion[];
  defaultExpanded?: boolean;
}

export const VivaPrepPanel: React.FC<VivaPrepPanelProps> = ({
  sectionTitle,
  questions,
  defaultExpanded = false
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First question open by default when panel is open

  const toggleQuestion = (idx: number) => {
    setOpenIndex(prev => prev === idx ? null : idx);
  };

  return (
    <div className="viva-prep-panel" role="region" aria-label={`Viva Defense Prep for ${sectionTitle}`}>
      <button
        type="button"
        className="viva-prep-header-btn"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls={`viva-content-${sectionTitle.toLowerCase().replace(/\s+/g, '-')}`}
      >
        <div className="viva-prep-title-group">
          <div className="viva-icon-badge">
            <GraduationCap size={16} />
          </div>
          <div>
            <span className="viva-badge-text">Viva Defense Prep</span>
            <span className="viva-panel-sub">Key Questions & Defense Talking Points ({questions.length} Questions)</span>
          </div>
        </div>
        <div className="viva-toggle-icon">
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>

      {isExpanded && (
        <div
          id={`viva-content-${sectionTitle.toLowerCase().replace(/\s+/g, '-')}`}
          className="viva-prep-content"
        >
          <p className="viva-intro-note">
            Grounded defense answers based on NonceGuard's codebase, empirical CSV records, and cryptographic verifications.
          </p>

          <div className="viva-questions-list">
            {questions.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={`viva-q-${idx}`} className={`viva-q-card ${isOpen ? 'active-q' : ''}`}>
                  <button
                    type="button"
                    className="viva-q-toggle"
                    onClick={() => toggleQuestion(idx)}
                    aria-expanded={isOpen}
                  >
                    <div className="q-label-group">
                      <HelpCircle size={15} className="q-icon" />
                      <span className="q-text">{item.question}</span>
                    </div>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isOpen && (
                    <div className="viva-answer-body">
                      <p className="viva-answer-text">{item.answer}</p>
                      {item.takeaway && (
                        <div className="viva-takeaway">
                          <CheckCircle2 size={13} className="takeaway-icon" />
                          <span><strong>Key Viva Takeaway:</strong> {item.takeaway}</span>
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

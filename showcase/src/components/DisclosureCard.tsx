import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

interface DisclosureCardProps {
  title: string;
  description: string;
  badge?: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  children: React.ReactNode;
}

export const DisclosureCard: React.FC<DisclosureCardProps> = ({
  title,
  description,
  badge,
  icon,
  defaultOpen = false,
  forceOpen = false,
  children
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const open = forceOpen || isOpen;

  return (
    <div className={`disclosure-card ${open ? 'card-open' : 'card-closed'}`}>
      <button
        type="button"
        className="disclosure-header-btn"
        onClick={() => !forceOpen && setIsOpen(!isOpen)}
        aria-expanded={open}
        aria-disabled={forceOpen}
      >
        <div className="disclosure-title-wrap">
          <div className="disclosure-icon-wrap">
            {icon || <BookOpen size={16} />}
          </div>
          <div>
            <div className="disclosure-title-line">
              <span className="disclosure-title">{title}</span>
              {badge && <span className="disclosure-badge">{badge}</span>}
            </div>
            <p className="disclosure-desc">{description}</p>
          </div>
        </div>
        {!forceOpen && (
          <div className="disclosure-chevron">
            {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        )}
      </button>

      {open && (
        <div className="disclosure-body" role="region">
          {children}
        </div>
      )}
    </div>
  );
};

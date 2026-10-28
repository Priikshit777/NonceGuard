import React, { useState } from 'react';
import { EVIDENCE_TIERS, EvidenceTier } from '../statusRegistry';

interface EvidenceBadgeProps {
  tier: EvidenceTier;
  showDescription?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const EvidenceBadge: React.FC<EvidenceBadgeProps> = ({
  tier,
  showDescription = false,
  size = 'md',
  className = ''
}) => {
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const def = EVIDENCE_TIERS[tier];

  return (
    <span
      className={`evidence-badge-wrapper tier-${tier} size-${size} ${className}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
      tabIndex={0}
      role="note"
      aria-label={`${def.name}: ${def.description}`}
    >
      <span className="tier-marker" aria-hidden="true">{def.symbol}</span>
      <span className="tier-label">{def.badgeLabel}</span>
      
      {showTooltip && (
        <span className="evidence-popover" role="tooltip">
          <strong className="popover-title">{def.name} ({def.code})</strong>
          <span className="popover-desc">{def.description}</span>
        </span>
      )}
    </span>
  );
};

import React, { useState } from 'react';
import katex from 'katex';
import { Copy, Check } from 'lucide-react';

interface MathViewProps {
  math: string;
  block?: boolean;
  copyable?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const MathView: React.FC<MathViewProps> = ({
  math,
  block = false,
  copyable = false,
  className = '',
  ariaLabel
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  let renderedHtml = '';
  try {
    renderedHtml = katex.renderToString(math, {
      displayMode: block,
      throwOnError: false,
      output: 'html'
    });
  } catch (err) {
    renderedHtml = `<span class="katex-fallback">${math}</span>`;
  }

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(math).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!block) {
    return (
      <span
        className={`math-inline ${className}`}
        aria-label={ariaLabel || math}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
    );
  }

  return (
    <div className={`math-block-container ${className}`}>
      <div
        className="math-display-scroll"
        tabIndex={0}
        role="region"
        aria-label={ariaLabel || `Mathematical formula: ${math}`}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
      {copyable && (
        <button
          className="math-copy-btn"
          onClick={handleCopy}
          title="Copy as LaTeX formula"
          aria-label="Copy formula as LaTeX"
        >
          {copied ? (
            <>
              <Check size={12} color="var(--color-verified)" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>LaTeX</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

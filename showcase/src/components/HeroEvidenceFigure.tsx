import React, { useState } from 'react';
import { Phase2AFullDataset, Phase2AGridCell } from '../types';
import { EvidenceBadge } from './EvidenceBadge';
import { Info, BarChart2 } from 'lucide-react';

interface HeroEvidenceFigureProps {
  phase2aData: Phase2AFullDataset | null;
}

interface DataPoint {
  l: number;
  m: number;
  rho: number;
  rate: number;
  ciLower: number;
  ciUpper: number;
  trials: number;
  successes: number;
  dimension: number;
}

export const HeroEvidenceFigure: React.FC<HeroEvidenceFigureProps> = ({ phase2aData }) => {
  const [selectedPoint, setSelectedPoint] = useState<DataPoint | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);
  const [showTableView, setShowTableView] = useState<boolean>(false);

  // Extract and compute points from phase2aData
  const points: DataPoint[] = React.useMemo(() => {
    if (!phase2aData || !phase2aData.grid) return [];
    return phase2aData.grid.map((cell: Phase2AGridCell) => {
      const rho = (cell.leaked_bits * cell.signature_count) / 256.0;
      return {
        l: cell.leaked_bits,
        m: cell.signature_count,
        rho: parseFloat(rho.toFixed(3)),
        rate: cell.success_rate,
        ciLower: cell.wilson_ci_lower,
        ciUpper: cell.wilson_ci_upper,
        trials: cell.trials,
        successes: cell.successes,
        dimension: cell.dimension
      };
    }).sort((a, b) => a.rho - b.rho);
  }, [phase2aData]);

  // Coordinate mapping for SVG (width 680, height 320, padding left 60, right 30, top 30, bottom 50)
  const svgWidth = 660;
  const svgHeight = 290;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 44;

  const minRho = 0.0;
  const maxRho = 1.65;

  const getX = (rho: number) => {
    return padLeft + ((rho - minRho) / (maxRho - minRho)) * (svgWidth - padLeft - padRight);
  };

  const getY = (rate: number) => {
    return padTop + (1.0 - rate) * (svgHeight - padTop - padBottom);
  };

  const boundaryX = getX(1.0);
  const activeDetail = hoveredPoint || selectedPoint || (points.length > 0 ? points.find(p => p.rho >= 1.25 && p.rate === 1.0) || points[points.length - 1] : null);

  return (
    <div className="hero-figure-card" role="region" aria-label="Hero Evidence Chart: Recovery Rate versus Information Load Ratio">
      <div className="hero-figure-header">
        <div>
          <div className="figure-category-badge">
            <EvidenceBadge tier="measured_baseline" size="sm" />
            <span className="figure-dataset-tag">Phase 2A Baseline Grid (250 Trials, secp256k1)</span>
          </div>
          <h3 className="hero-figure-title">
            Empirical Recovery Rate vs. Information Load Ratio (<span className="math-var">ρ<sub>info</sub> = m · l / 256</span>)
          </h3>
          <p className="hero-figure-subtitle">
            Cumulative leaked nonce bits relative to private key bit-length. Transition onset occurs above the heuristic reference <span className="math-var">ρ<sub>info</sub> = 1.0</span>.
          </p>
        </div>

        <button
          className="toggle-view-btn"
          onClick={() => setShowTableView(!showTableView)}
          title="Toggle between chart and accessible data table"
          aria-expanded={showTableView}
        >
          <BarChart2 size={13} />
          <span>{showTableView ? 'Show Chart' : 'Show Data Table'}</span>
        </button>
      </div>

      {!showTableView ? (
        <div className="svg-chart-wrapper">
          <svg
            className="hero-chart-svg"
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label="Scatter plot showing recovery rate against information load ratio with 95% Wilson confidence whiskers"
          >
            <defs>
              <linearGradient id="gridLatticeShade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--color-bg-sunken)" stopOpacity="0.4" />
                <stop offset="60%" stopColor="var(--color-bg-sunken)" stopOpacity="0.1" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Sub-threshold shaded zone (rho < 1.0) */}
            <rect
              x={padLeft}
              y={padTop}
              width={Math.max(0, boundaryX - padLeft)}
              height={svgHeight - padTop - padBottom}
              fill="url(#gridLatticeShade)"
            />

            {/* Horizontal Grid Lines */}
            {[0.0, 0.25, 0.5, 0.75, 1.0].map((rateVal) => {
              const y = getY(rateVal);
              return (
                <g key={`y-grid-${rateVal}`}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgWidth - padRight}
                    y2={y}
                    stroke="var(--color-border-hairline)"
                    strokeDasharray={rateVal === 0.0 || rateVal === 1.0 ? 'none' : '2,3'}
                  />
                  <text
                    x={padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="chart-axis-label"
                  >
                    {Math.round(rateVal * 100)}%
                  </text>
                </g>
              );
            })}

            {/* Vertical Grid Lines & Ticks */}
            {[0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6].map((rhoVal) => {
              const x = getX(rhoVal);
              return (
                <g key={`x-grid-${rhoVal}`}>
                  <line
                    x1={x}
                    y1={padTop}
                    x2={x}
                    y2={svgHeight - padBottom}
                    stroke={rhoVal === 1.0 ? 'transparent' : 'var(--color-border-hairline)'}
                    strokeDasharray="2,3"
                  />
                  <text
                    x={x}
                    y={svgHeight - padBottom + 16}
                    textAnchor="middle"
                    className="chart-axis-label"
                  >
                    {rhoVal.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Heuristic Reference Line (rho = 1.0) */}
            <line
              x1={boundaryX}
              y1={padTop}
              x2={boundaryX}
              y2={svgHeight - padBottom}
              stroke="var(--color-heuristic)"
              strokeWidth="1.75"
              strokeDasharray="4,4"
            />
            <text
              x={boundaryX - 6}
              y={padTop + 14}
              textAnchor="end"
              className="chart-heuristic-label"
            >
              Heuristic Reference (ρ_info = 1.0)
            </text>

            {/* S-curve trend guide (indicative sigmoid) */}
            <path
              d={`M ${getX(0.1)} ${getY(0.0)} L ${getX(0.95)} ${getY(0.0)} Q ${getX(1.1)} ${getY(0.1)} ${getX(1.2)} ${getY(0.5)} T ${getX(1.35)} ${getY(1.0)} L ${getX(1.6)} ${getY(1.0)}`}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
              strokeOpacity="0.4"
              strokeDasharray="3,3"
            />

            {/* Confidence Interval Whiskers & Data Points */}
            {points.map((pt, idx) => {
              const cx = getX(pt.rho);
              const cy = getY(pt.rate);
              const yLow = getY(pt.ciLower);
              const yHigh = getY(pt.ciUpper);
              const isSelected = selectedPoint?.rho === pt.rho && selectedPoint?.l === pt.l;
              const isHovered = hoveredPoint?.rho === pt.rho && hoveredPoint?.l === pt.l;
              const isZero = pt.rate === 0.0;
              const isFull = pt.rate === 1.0;

              return (
                <g
                  key={`point-${idx}-${pt.l}-${pt.m}`}
                  className={`chart-data-point ${isSelected ? 'selected' : ''} ${isHovered ? 'hovered' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`Point l=${pt.l} bits, m=${pt.m} signatures, rho=${pt.rho}, recovery rate ${Math.round(pt.rate * 100)}%, Wilson interval ${Math.round(pt.ciLower * 100)}% to ${Math.round(pt.ciUpper * 100)}%`}
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  onFocus={() => setHoveredPoint(pt)}
                  onBlur={() => setHoveredPoint(null)}
                  onClick={() => setSelectedPoint(pt)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPoint(pt);
                    } else if (e.key === 'Escape') {
                      setSelectedPoint(null);
                    }
                  }}
                >
                  {/* Vertical Whisker for Wilson 95% Confidence Interval */}
                  {pt.rate > 0 && (
                    <>
                      <line
                        x1={cx}
                        y1={yLow}
                        x2={cx}
                        y2={yHigh}
                        stroke="var(--color-text-muted)"
                        strokeWidth="1.2"
                      />
                      <line
                        x1={cx - 3}
                        y1={yLow}
                        x2={cx + 3}
                        y2={yLow}
                        stroke="var(--color-text-muted)"
                        strokeWidth="1.2"
                      />
                      <line
                        x1={cx - 3}
                        y1={yHigh}
                        x2={cx + 3}
                        y2={yHigh}
                        stroke="var(--color-text-muted)"
                        strokeWidth="1.2"
                      />
                    </>
                  )}

                  {/* Marker Circle */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 6.5 : isHovered ? 5.5 : isZero ? 3.5 : 4.5}
                    fill={isZero ? 'var(--color-bg-sunken)' : isFull ? 'var(--color-verified)' : 'var(--color-accent)'}
                    stroke={isZero ? 'var(--color-text-dim)' : 'var(--color-bg-card)'}
                    strokeWidth={isSelected || isHovered ? 2.5 : 1.5}
                  />
                </g>
              );
            })}

            {/* Axis Titles */}
            <text
              x={padLeft + (svgWidth - padLeft - padRight) / 2}
              y={svgHeight - 10}
              textAnchor="middle"
              className="chart-axis-title"
            >
              Information Load Ratio (ρ_info = m · l / 256)
            </text>

            <text
              x={-((svgHeight - padTop - padBottom) / 2 + padTop)}
              y={16}
              textAnchor="middle"
              transform="rotate(-90)"
              className="chart-axis-title"
            >
              Verified Key Recovery Rate
            </text>
          </svg>
        </div>
      ) : (
        /* Accessible Table Alternative */
        <div className="table-responsive" style={{ maxHeight: '280px', overflowY: 'auto' }}>
          <table className="data-table" aria-label="Tabular representation of hero evidence data">
            <thead>
              <tr>
                <th>Leakage (<span className="math-var">l</span>)</th>
                <th>Signatures (<span className="math-var">m</span>)</th>
                <th>Ratio (<span className="math-var">ρ<sub>info</sub></span>)</th>
                <th>Lattice Dim (<span className="math-var">D</span>)</th>
                <th>Recoveries</th>
                <th>Success Rate</th>
                <th>Wilson 95% CI</th>
              </tr>
            </thead>
            <tbody>
              {points.map((pt, i) => (
                <tr
                  key={`tbl-pt-${i}`}
                  className={selectedPoint?.rho === pt.rho && selectedPoint?.l === pt.l ? 'selected-row' : ''}
                  onClick={() => setSelectedPoint(pt)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>{pt.l} bits</td>
                  <td>{pt.m}</td>
                  <td><strong>{pt.rho}</strong></td>
                  <td>{pt.dimension}</td>
                  <td>{pt.successes} / {pt.trials}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: pt.rate === 1.0 ? 'var(--color-verified)' : pt.rate > 0 ? 'var(--color-accent)' : 'var(--color-text-dim)' }}>
                      {(pt.rate * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td>[{(pt.ciLower * 100).toFixed(1)}%, {(pt.ciUpper * 100).toFixed(1)}%]</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Inspector Bar for Active Point */}
      {activeDetail && (
        <div className="hero-detail-inspector" role="status" aria-live="polite">
          <div className="inspector-pill">
            <span className="pill-label">Configuration</span>
            <span className="pill-value"><span className="math-var">l</span> = {activeDetail.l} bits, <span className="math-var">m</span> = {activeDetail.m} sigs</span>
          </div>
          <div className="inspector-pill">
            <span className="pill-label">Information Load</span>
            <span className="pill-value"><strong><span className="math-var">ρ<sub>info</sub></span> = {activeDetail.rho}</strong></span>
          </div>
          <div className="inspector-pill">
            <span className="pill-label">Lattice Dimension</span>
            <span className="pill-value"><span className="math-var">D</span> = {activeDetail.dimension}</span>
          </div>
          <div className="inspector-pill">
            <span className="pill-label">Recovery Rate</span>
            <span className="pill-value highlight" style={{ color: activeDetail.rate === 1.0 ? 'var(--color-verified)' : activeDetail.rate > 0 ? 'var(--color-accent)' : 'var(--color-text-muted)' }}>
              {activeDetail.successes} / {activeDetail.trials} ({(activeDetail.rate * 100).toFixed(0)}%)
            </span>
          </div>
          <div className="inspector-pill">
            <span className="pill-label">Wilson 95% CI</span>
            <span className="pill-value">[{(activeDetail.ciLower * 100).toFixed(1)}%, {(activeDetail.ciUpper * 100).toFixed(1)}%]</span>
          </div>
        </div>
      )}

      {/* Chart Legend */}
      <div className="hero-chart-legend">
        <div className="legend-item">
          <span className="legend-marker marker-verified">●</span>
          <span>Full Recovery (100% Saturation)</span>
        </div>
        <div className="legend-item">
          <span className="legend-marker marker-partial">●</span>
          <span>Partial Transition (<span className="math-var">ρ<sub>info</sub> &gt; 1.0</span>)</span>
        </div>
        <div className="legend-item">
          <span className="legend-marker marker-zero">○</span>
          <span>Sub-threshold Non-recovery (0%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-marker marker-heuristic">---</span>
          <span>Heuristic Reference (<span className="math-var">ρ<sub>info</sub> = 1.0</span>)</span>
        </div>
      </div>
    </div>
  );
};

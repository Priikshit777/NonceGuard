/**
 * showcase/src/statusRegistry.ts
 * Single source of truth for evidence tiers, research statuses, and outcome definitions.
 * Prevents stale or conflicting disclosures across components.
 */

export type EvidenceTier =
  | 'measured_baseline'
  | 'measured_extension'
  | 'heuristic_estimate'
  | 'illustration'
  | 'not_performed';

export interface EvidenceTierDefinition {
  tier: EvidenceTier;
  code: string;
  name: string;
  badgeLabel: string;
  symbol: string;
  description: string;
  colorLight: string;
  colorDark: string;
  borderColorLight: string;
  borderColorDark: string;
}

export const EVIDENCE_TIERS: Record<EvidenceTier, EvidenceTierDefinition> = {
  measured_baseline: {
    tier: 'measured_baseline',
    code: 'TIER-1',
    name: 'Measured Empirical Baseline',
    badgeLabel: 'Measured: Baseline',
    symbol: '●',
    description: 'Empirically executed and verified on synthetic ECDSA under clean MSB nonce leakage.',
    colorLight: '#166534', // forest green
    colorDark: '#34d399',  // emerald
    borderColorLight: '#bbf7d0',
    borderColorDark: '#065f46'
  },
  measured_extension: {
    tier: 'measured_extension',
    code: 'TIER-2',
    name: 'Measured Experimental Extension',
    badgeLabel: 'Measured: Extension (Exp)',
    symbol: '■',
    description: 'Synthetic Gaussian timing leakage simulation (Minerva-inspired adaptation; preselected-candidate pool).',
    colorLight: '#0f766e', // teal
    colorDark: '#2dd4bf',  // bright teal
    borderColorLight: '#99f6e4',
    borderColorDark: '#134e4a'
  },
  heuristic_estimate: {
    tier: 'heuristic_estimate',
    code: 'TIER-3',
    name: 'Heuristic / Theoretical Estimate',
    badgeLabel: 'Heuristic Estimate',
    symbol: '○',
    description: 'Calculated mathematical estimate (e.g. Gaussian Heuristic, LLL margin, information ratio). Provides expectation, not proof.',
    colorLight: '#4338ca', // indigo
    colorDark: '#818cf8',  // light indigo
    borderColorLight: '#c7d2fe',
    borderColorDark: '#3730a3'
  },
  illustration: {
    tier: 'illustration',
    code: 'TIER-4',
    name: 'Conceptual Illustration',
    badgeLabel: 'Illustration',
    symbol: '▲',
    description: 'Structural diagram or schematic illustration of algorithms and matrix layouts (not derived from raw measurement).',
    colorLight: '#475569', // slate
    colorDark: '#94a3b8',  // light slate
    borderColorLight: '#cbd5e1',
    borderColorDark: '#334155'
  },
  not_performed: {
    tier: 'not_performed',
    code: 'TIER-5',
    name: 'Not Performed / Outside Scope',
    badgeLabel: 'Not Performed',
    symbol: '✕',
    description: 'Experiment or measurement not conducted (e.g. physical oscilloscope acquisition, live blockchain key retrieval).',
    colorLight: '#9f1239', // rose
    colorDark: '#fb7185',  // soft rose
    borderColorLight: '#fecdd3',
    borderColorDark: '#881337'
  }
};

export interface ResearchOutcome {
  key: string;
  label: string;
  description: string;
  tier: EvidenceTier;
}

export const RESEARCH_OUTCOMES = {
  VERIFIED_RECOVERY: {
    key: 'verified_recovery',
    label: 'Verified Key Recovery',
    description: 'Candidate private scalar mathematically verified via [d]G == Q on secp256k1.',
    tier: 'measured_baseline' as EvidenceTier
  },
  NOT_RECOVERED: {
    key: 'not_recovered',
    label: 'Not Recovered',
    description: 'Expected sub-threshold experimental result where lattice reduction did not isolate the target vector.',
    tier: 'measured_baseline' as EvidenceTier
  },
  HEURISTIC_SOLVABLE: {
    key: 'heuristic_solvable',
    label: 'Positive Heuristic Gap',
    description: 'Predicted solvable instance (Δ_GH > 0 or Margin > 0). Heuristic expectation, not a mathematical guarantee.',
    tier: 'heuristic_estimate' as EvidenceTier
  },
  HEURISTIC_SUBTHRESHOLD: {
    key: 'heuristic_subthreshold',
    label: 'Negative Heuristic Gap',
    description: 'Target vector norm exceeds expected shortest vector bound (Δ_GH < 0).',
    tier: 'heuristic_estimate' as EvidenceTier
  }
};

export const RECONCILED_SCOPE = {
  project_title: 'NonceGuard Research Lab',
  subtitle: 'Lattice Attacks on ECDSA with Partial Nonce Leakage',
  baseline_scope: 'Synthetic secp256k1 keypairs under controlled Most Significant Bit (MSB) nonce leakage.',
  experimental_extension_status: 'Minerva-Inspired Preselected-Candidate Study (Partially Validated)',
  hardware_status: 'Physical oscilloscope / electromagnetic acquisitions were NOT performed.',
  freeze_tag: 'viva-freeze',
  freeze_sha: '6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf'
};

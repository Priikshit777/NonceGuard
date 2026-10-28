export interface DatasetMetadata {
  dataset_name: string;
  source_path: string;
  source_sha256: string;
  row_count: number;
  generation_time_utc: string;
  noise_status: string;
  [key: string]: any;
}

export interface Phase2AGridCell {
  leaked_bits: number;
  signature_count: number;
  dimension: number;
  trials: number;
  successes: number;
  success_rate: number;
  wilson_ci_lower: number;
  wilson_ci_upper: number;
  mean_runtime_s: number;
  run_ids: string[];
}

export interface Phase2AFullDataset {
  metadata: DatasetMetadata;
  parameters: {
    leaked_bits: number[];
    signature_counts: number[];
    trials_per_cell: number;
  };
  grid: Phase2AGridCell[];
  runs: any[];
}

export interface DiagnosticOverlayInstance {
  experiment_id: string;
  seed: number;
  leaked_bits: number;
  signature_count: number;
  dimension: number;
  rho: number;
  log2_det: number;
  log2_v_norm: number;
  log2_gh: number;
  gap: number;
  margin: number;
  success: boolean;
  target_in_basis: boolean;
  runtime_seconds: number;
}

export interface DiagnosticOverlayDataset {
  metadata: DatasetMetadata;
  instances: DiagnosticOverlayInstance[];
}

export interface D5Cell {
  leaked_bits: number;
  rho: number;
  signature_count: number;
  dimension: number;
  trials: number;
  successes: number;
  success_rate: number;
  wilson_ci_lower: number;
  wilson_ci_upper: number;
}

export interface D5GridDataset {
  metadata: DatasetMetadata;
  cells: D5Cell[];
  runs: any[];
}

export interface Phase2BSummaryRow {
  leaked_bits: number;
  signature_count: number;
  dimension: number;
  algorithm: string;
  block_size: number;
  total_instances: number;
  successes: number;
  success_rate: number;
  wilson_ci_lower: number;
  wilson_ci_upper: number;
  median_runtime_s: number;
  iqr_runtime_s: number;
  mean_gap: number;
  mean_rhf: number;
  shorter_vector_found: number;
  target_in_basis_not_extracted: number;
}

export interface IncompleteInstance {
  instance_key: string;
  instance_hash: string;
  leaked_bits: number;
  signature_count: number;
  seed: number;
  dimension: number;
  algorithms_present: string[];
  algorithms_missing: string[];
  lll_success: boolean;
  status: string;
  note: string;
}

export interface Phase2BPilotDataset {
  metadata: DatasetMetadata;
  summary: Phase2BSummaryRow[];
  paired_comparison: {
    total_paired_instances: number;
    both_succeeded: number;
    bkz20_only: number;
    lll_only: number;
    neither: number;
  };
  incomplete_instances?: IncompleteInstance[];
  instances_count: number;
  total_raw_instances?: number;
}

export interface ReplicationCell {
  signature_count: number;
  leaked_bits: number;
  nonce_bits: number;
  lattice_dim_nonceguard: number;
  lattice_dim_bh: number;
  trials: number;
  successes: number;
  observed_rate: number;
  wilson_ci_lower: number;
  wilson_ci_upper: number;
  bh_published_rate: number;
  mean_runtime_s: number;
}

export interface ReplicationDataset {
  metadata: DatasetMetadata;
  cells: ReplicationCell[];
  runs: any[];
}

export type ViewMode = 'guided' | 'technical';

export interface DemoRunResult {
  case_id: string;
  case_title: string;
  leaked_bits: number;
  signature_count: number;
  lattice_dimension: number;
  reduction_algorithm: string;
  runtime_seconds: number;
  total_elapsed_seconds?: number;
  seed?: number;
  rho_info?: number;
  candidate_extracted?: boolean;
  success: boolean;
  verification_passed: boolean;
  gap_bits: number;
  margin_bits: number;
  target_norm_bits: number;
  gh_bits: number;
  algebraic_check_passed: boolean;
  executed_at_utc: string;
}

export interface NoisyLeakageSummaryRow {
  condition_name: string;
  noise_sigma: number;
  iter_time: number;
  noise_ratio: number;
  selected_m: number;
  lattice_dim: number;
  trials: number;
  successes: number;
  success_rate: number;
  wilson_ci_lower: number;
  wilson_ci_upper: number;
  mean_runtime_s: number;
  mean_bound_satisfaction_rate: number;
}

export interface NoisyTimingSample {
  true_bit_length: number;
  leading_zeros: number;
  pure_time: number;
  time_low_noise: number;
  time_med_noise: number;
  time_high_noise: number;
}

export interface NoisyLeakageDataset {
  metadata: {
    dataset_name: string;
    reference_paper: string;
    paper_url: string;
    source_runs_csv: string;
    source_runs_sha256: string;
    source_summary_csv: string;
    source_summary_sha256: string;
    total_trials: number;
    generated_at_utc: string;
    hardware_disclosure: string;
    leakage_model: string;
  };
  summary: NoisyLeakageSummaryRow[];
  sample_runs: any[];
  timing_distribution_samples: NoisyTimingSample[];
}


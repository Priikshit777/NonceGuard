export type ReductionMethod = 'lll' | 'bkz-20'

export type PresetId = 'case_1' | 'case_2' | 'custom'

export interface DemoPreset {
  id: PresetId
  label: string
  description: string
  values: DemoRunRequest
}

export interface DemoRunRequest {
  case_id: PresetId
  signature_count: number
  leaked_bits: number
  seed?: number
  reduction: ReductionMethod
}

export interface DemoRunResponse {
  case_id?: string
  case_title?: string
  status?: string
  recovered?: boolean
  verified?: boolean
  runtime_seconds?: number
  runtime_ms?: number
  lattice_dimension?: number
  gap_bits?: number
  margin_bits?: number
  target_norm_bits?: number
  gh_bits?: number
  algebraic_check_passed?: boolean
  message?: string
  [key: string]: unknown
}

export type DemoClientState =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'unavailable'; message: string }
  | { status: 'complete'; result: DemoRunResponse }
  | { status: 'error'; message: string }

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'case_1',
    label: 'Case 1: Positive Margin (Expected SUCCESS)',
    description: 'l=8 leaked bits, m=40 signatures, 42D lattice. Gaussian Heuristic gap > 0.',
    values: {
      case_id: 'case_1',
      signature_count: 40,
      leaked_bits: 8,
      seed: 7300,
      reduction: 'lll',
    },
  },
  {
    id: 'case_2',
    label: 'Case 2: Negative Gap (Expected FAILURE)',
    description: 'l=5 leaked bits, m=50 signatures, 52D lattice. Negative GH gap leads to recovery failure.',
    values: {
      case_id: 'case_2',
      signature_count: 50,
      leaked_bits: 5,
      seed: 5400,
      reduction: 'lll',
    },
  },
  {
    id: 'custom',
    label: 'Custom Parameters (Live Runner)',
    description: 'Configurable m ∈ [2, 100], l ∈ [3, 128], and seed for interactive testing.',
    values: {
      case_id: 'custom',
      signature_count: 40,
      leaked_bits: 8,
      seed: 7300,
      reduction: 'lll',
    },
  },
]

export async function runDemo(request: DemoRunRequest): Promise<DemoRunResponse> {
  const payload = request.case_id === 'custom'
    ? {
        case_id: 'custom',
        l: Math.max(3, Math.min(128, request.leaked_bits)),
        m: Math.max(2, Math.min(100, request.signature_count)),
        seed: request.seed !== undefined ? Math.max(0, request.seed) : 7300,
        algo: 'LLL',
      }
    : { case_id: request.case_id }

  const response = await fetch('/api/demo/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorText = await response.text().catch(() => '')
    throw new Error(`Backend returned HTTP ${response.status}: ${errorText || 'Unknown error'}`)
  }

  const raw = await response.json()
  return {
    ...raw,
    recovered: Boolean(raw.success),
    verified: Boolean(raw.verification_passed),
    runtime_seconds: typeof raw.runtime_seconds === 'number' ? raw.runtime_seconds : undefined,
    message: raw.case_title ?? (raw.success ? 'Key recovered and verified' : 'Attack finished — key not recovered'),
  } as DemoRunResponse
}


// ============================================================================
// Interactive Cryptography Laboratory API (/api/lab/*)
// ============================================================================

export interface LabPublicKey {
  qx_hex: string
  qy_hex: string
  uncompressed_hex: string
  compressed_hex: string
  fingerprint: string
}

export interface LabKeygenResponse {
  instance_id: string
  curve: string
  key_source: string
  synthetic_notice: string
  masked_private_key: string
  public_key: LabPublicKey
  expires_in_seconds: number
  status: string
}

export interface LabSignResponse {
  instance_id: string
  index: number
  message_preview: string
  digest_hex: string
  r_hex: string
  s_hex: string
  verified: boolean
  signature_count: number
}

export interface LabBatchResponse {
  instance_id: string
  signature_count: number
  all_verified: boolean
  samples: Array<{
    index: number
    digest_hex: string
    r_hex: string
    s_hex: string
    verified: boolean
  }>
}

export interface LabLeakagePreview {
  index: number
  msb_hex: string
  msb_bin: string
  leaked_bits: number
  unknown_bits: number
}

export interface LabLeakageResponse {
  instance_id: string
  nonce_bits: number
  leaked_bits: number
  unknown_bits: number
  signature_count: number
  previews: LabLeakagePreview[]
}

export interface LabRecoverResponse {
  instance_id: string
  key_info: {
    curve: string
    public_key: LabPublicKey
    key_source: string
  }
  signature_info: {
    count: number
    samples: Array<{
      index: number
      digest_hex: string
      r_hex: string
      s_hex: string
    }>
  }
  leakage_info: {
    leaked_bits: number
    unknown_bits: number
    known_prefixes: Array<{
      index: number
      msb_hex: string
      msb_bin: string
    }>
  }
  math_process: {
    hnp_examples: Array<{
      index: number
      t_i: string
      u_i: string
    }>
    error_bound_bits: number
    error_bound_hex: string
    lattice_dimension: number
    algorithm: string
  }
  experiment_result: {
    runtime_seconds: number
    gap_bits: number
    margin_bits: number | null
    gh_bits: number
    target_norm_bits: number
    candidates_checked: number
    recovered: boolean
    verified: boolean
    verification_label: 'VERIFIED' | 'NOT VERIFIED'
  }
  comparison?: {
    lll: LabSingleAlgoResult
    bkz20: LabSingleAlgoResult
  } | null
}

export type LabAlgorithm = 'LLL' | 'BKZ-20'

export interface LabSingleAlgoResult {
  algorithm: LabAlgorithm
  lattice_dimension: number
  runtime_seconds: number
  gh_bits: number
  target_norm_bits: number
  gap_bits: number
  margin_bits: number | null
  candidates_checked: number
  recovered: boolean
  verified: boolean
  verification_label: 'VERIFIED' | 'NOT VERIFIED'
}

async function postLabJson<T>(endpoint: string, payload: Record<string, unknown>): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`)
  }
  return data as T
}

export const labKeygen = (seed?: number) =>
  postLabJson<LabKeygenResponse>('/api/lab/keygen', seed !== undefined ? { seed } : {})

export const labRevealKey = (instance_id: string) =>
  postLabJson<{ instance_id: string; private_key_hex: string; synthetic_notice: string }>(
    '/api/lab/reveal-key',
    { instance_id },
  )

export const labSignMessage = (instance_id: string, message: string) =>
  postLabJson<LabSignResponse>('/api/lab/sign', { instance_id, message })

export const labGenerateBatch = (instance_id: string, m: number, seed?: number) =>
  postLabJson<LabBatchResponse>('/api/lab/generate-batch', {
    instance_id,
    m,
    ...(seed !== undefined ? { seed } : {}),
  })

export const labSimulateLeakage = (instance_id: string, l: number) =>
  postLabJson<LabLeakageResponse>('/api/lab/leakage', { instance_id, l })

export const labRunRecovery = (
  instance_id: string,
  l: number,
  algo: LabAlgorithm = 'LLL',
  compare: boolean = false,
) => postLabJson<LabRecoverResponse>('/api/lab/recover', { instance_id, l, algo, compare })

export const labResetInstance = (instance_id: string) =>
  postLabJson<{ instance_id: string; cleared: boolean; status: string }>('/api/lab/reset', {
    instance_id,
  })

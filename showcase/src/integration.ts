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


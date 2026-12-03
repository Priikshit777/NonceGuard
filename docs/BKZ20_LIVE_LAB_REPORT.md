# NonceGuard Live Lab — BKZ-20 & Fair LLL Comparison Report

## 1. Backend Audit Findings
- **Existing BKZ-20 Engine**: `experiments/phase2b/pilot_runner.py` executes BKZ-20 via `fpylll` (`LLL.reduction(B, delta=0.99)` followed by `BKZ.reduction(B, BKZ.Param(block_size=20, strategies=BKZ.DEFAULT_STRATEGY, flags=BKZ.AUTO_ABORT | BKZ.MAX_LOOPS, max_loops=8))`).
- **Live Lab Integration**: `experiments/demo/run_lab_recover.py` and `showcase/lab_session.py` now construct the unreduced `(m+2) × (m+2)` Kannan matrix once (`LatticeConstructor.construct_hnp_matrix`) and spawn independent `fpylll.IntegerMatrix` copies from the unreduced matrix for `"LLL"` and `"BKZ-20"`. Neither algorithm ever receives the other's reduced basis.
- **Safeguards**: Subprocess timeouts are enforced (`35.0s` for LLL, `60.0s` for BKZ-20 / comparison -> HTTP 504 on `TimeoutExpired`), private scalars/nonces remain quarantined, and every candidate is accepted only if `[d_cand]G == Q`.

## 2. Frontend Updates
- `showcase/src/InteractiveLab.tsx` & `showcase/src/integration.ts`:
  - Replaced the fixed LLL control with a two-option `<select>` (`LLL (FPLLL/SageMath)` and `BKZ-20 (Block Size 20)`).
  - Added `[ COMPARE LLL VS BKZ-20 ]` alongside `[ RUN LLL / RUN BKZ-20 ]` and rendered the side-by-side comparison table (`Runtime`, `Lattice Dimension`, `Recovery`, `Public-Key Verification`, `GH Gap`).

## 3. Verification Results
- **Frontend Build**: `cd showcase && npm run build` (`tsc && vite build`) exited `0`.
- **Pytest Suite**: `sage -python -m pytest tests/` — **`26 passed in 58.92s`** (`22` existing regression tests + `4` interactive lab tests covering LLL success/failure, BKZ-20 execution, same-instance LLL vs BKZ-20 fair comparison, and `TimeoutExpired` handling).
- **Live UI Verification**: Verified end-to-end on `http://127.0.0.1:8000/` (`l=6, m=52, seed=80001`), confirming live comparison table rendering and `[d_cand]G == Q` verification.

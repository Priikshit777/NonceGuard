# NonceGuard Interactive Cryptography Lab — API & Verification Report

## 1. Architecture & Secret-Quarantine Invariants
- **Server-Side Session Store** (`showcase/lab_session.py`): Ephemeral in-memory `secp256k1` instances with 30-minute TTL auto-expiration. Private scalars `d` and ephemeral nonces `k` are never persisted to disk, never logged, and never returned in ordinary API responses or exported JSON.
- **Single-Instance Continuity**: Every step (`keygen` → `sign` / `generate-batch` → `leakage` → `recover`) operates on the exact same `instance_id` keypair `(d, Q)` and actual nonces `k_i`.
- **SageMath/FPLLL Execution**: `experiments/demo/run_lab_recover.py` receives only public `(qx, qy, l, r_i, s_i, z_i, msb_val_i, shift)` via `stdin` JSON, builds the `(m+2) × (m+2)` Kannan lattice, runs `M.LLL()`, and verifies `[d_cand]G == Q`.

## 2. Backend Endpoints (`showcase/serve.py`)
- `POST /api/lab/keygen` — Generates synthetic `secp256k1` keypair via `ECDSA.generate_keys()` (or optional `seed`). Returns `instance_id`, `curve`, `public_key` (`compressed_hex`, `fingerprint`), and `masked_private_key`.
- `POST /api/lab/reveal-key` — Explicit local-only reveal of the synthetic scalar.
- `POST /api/lab/sign` — SHA-256 hashes a custom message, signs via `ECDSA.sign(z, d)`, and verifies via `ECDSA.verify(z, (r, s), Q)`.
- `POST /api/lab/generate-batch` — Generates `m ∈ [2, 100]` verified signatures on the same instance.
- `POST /api/lab/leakage` — Extracts `l ∈ [3, 128]` MSB bits via `LeakageGenerator.leak_msb(k, l, 256)` on the actual nonces.
- `POST /api/lab/recover` — Runs `experiments/demo/run_lab_recover.py` in SageMath and returns structured Key, Signature, Leakage, Mathematical Process (`t_i`, `u_i`, `D = m + 2`, `B/2`), and Experiment Result (`VERIFIED` / `NOT VERIFIED`, runtime, GH gap, LLL margin).
- `POST /api/lab/reset` — Clears the instance from memory.

## 3. Verification Summary
- **Frontend Build**: `cd showcase && npm run build` (`tsc && vite build`) exited `0` (`dist/assets/index-DjHDcEZQ.js`).
- **Pytest Suite**: `sage -python -m pytest tests/` — **`24 passed in 51.09s`** (`22` existing regression tests + `2` new end-to-end interactive lab tests in `tests/test_interactive_lab.py` covering both `VERIFIED` recovery at `l=8, m=40` and `NOT VERIFIED` at `l=5, m=50`, plus secret-quarantine assertions).
- **Historical Data**: Zero modifications to `experiments/` CSVs or frozen research results.

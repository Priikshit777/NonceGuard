# Phase 2A Protocol: Clean-Leakage Baseline Benchmark

## Research Objective
Measure the empirical relationship between leaked nonce bits, number of signatures, and LLL recovery success rate using the validated HNP + LLL model.

## Experimental Parameters
* **Leakage Type**: MSB only
* **Leaked Bits**: 3, 4, 5, 6, 8
* **Signature Counts**: 10, 20, 30, 40, 50
* **Reduction Algorithm**: LLL only
* **Trials per combination**: 10 deterministic trials (Total: 250 experiments)

## Synthetic & Clean Constraints
- **Keys**: Deterministically generated synthetic secp256k1 keys. No live funds.
- **Leakage**: 100% reliable/clean. No noise or false bits are introduced.
- **Target**: Baseline empirical scaling of standard LLL against the ideal MSB centered-error primal lattice embedding.

## Success Definition
A trial is evaluated as SUCCESS if and only if:
1. The LLL-reduced basis yields at least one candidate scalar.
2. The candidate matches the true private key.
3. The candidate independently validates against the target public key via scalar multiplication ($Q = d_{cand} \cdot G$).

## Output Requirements
The runner must export metrics sequentially into a CSV including: `experiment_id`, `seed`, `leakage_type`, `leaked_bits`, `signature_count`, `reduction_algorithm`, `success`, `recovery_verified`, `runtime_seconds`, `lattice_dimension`, `candidate_count`, `recovered_key_match`.

*(Note: The initial run is restricted to a 27-experiment pilot to validate feasibility and runtime before committing to the full 250-point grid.)*

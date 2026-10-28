"""
experiments/demo/run_custom_demo.py: Isolated runner for parameterized custom ECDSA attacks.

Allows user-specified parameters (l, m, seed) executed through the verified
NonceGuard Kannan embedding SVP pipeline:
1. Deterministic ECDSA key & signature generation on secp256k1 using provided seed.
2. Exact MSB leakage extraction using LeakageGenerator.
3. Kannan (m+2) x (m+2) lattice construction.
4. Metric calculation: target norm, Gaussian Heuristic, gap, and LLL margin.
5. Polynomial-time LLL reduction (FPLLL / SageMath).
6. Candidate key extraction from basis rows.
7. Strict public-key verification [d_cand]G == Q.
8. Output structured JSON strictly suppressing private keys and nonces.

Safety Constraints:
- Non-shell execution.
- Bounded input ranges: l in [3, 128], m in [2, 100], seed in [0, 2^32 - 1].
- Strictly LLL algorithm support.
- Does NOT alter baseline experimental CSVs.
"""

import argparse
import json
import math
import os
import random
import secrets
import sys
import time
from datetime import datetime, timezone
from scipy.special import gammaln

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul, inv_mod
from src.leakage.generator import LeakageGenerator
from src.lattice.constructor import LatticeConstructor
from src.attacks.baseline import BaselineAttack
from sage.all import vector, ZZ


def compute_exact_gh(D: int, log2_det: float) -> float:
    ln2 = math.log(2.0)
    return (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1.0) / ln2)


def run_custom_experiment(l: int, m: int, seed: int, algo: str = "LLL") -> dict:
    # 1. Strict input validation
    if not (3 <= l <= 128):
        raise ValueError(f"Leaked bits l={l} out of valid range [3, 128].")
    if not (2 <= m <= 100):
        raise ValueError(f"Signature count m={m} out of valid range [2, 100].")
    if not (0 <= seed <= 0xFFFFFFFF):
        raise ValueError(f"Seed {seed} out of valid range [0, 2^32 - 1].")
    if algo.upper() != "LLL":
        raise ValueError(f"Algorithm '{algo}' is not supported in the live runner. Only 'LLL' is available.")

    t0 = time.time()

    # 2. Deterministic instance generation
    random.seed(seed)
    def mock_randbelow(n): return random.randint(0, n - 1)
    orig_rb = secrets.randbelow
    secrets.randbelow = mock_randbelow
    try:
        d, Q = ECDSA.generate_keys()
        sigs = []
        for _ in range(m):
            z = mock_randbelow(N)
            (r, s), k = ECDSA.sign(z, d)
            msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=256)
            sigs.append((r, s, z, msb_val, shift, k))
    finally:
        secrets.randbelow = orig_rb

    # 3. HNP Formulation & Target Vector
    B = 1 << (256 - l)
    B_half = 1 << (256 - l - 1)
    scale = 1 << l

    alphas = []
    us = []
    e_vals = []
    c_vals = []

    for (r, s, z, msb_val, shift, k) in sigs:
        s_inv = inv_mod(s, N)
        alpha = (s_inv * r) % N
        beta = (s_inv * z) % N
        known_k = (msb_val << shift) % N
        t = (known_k - beta) % N
        u = (t + B_half) % N

        k_lsb = k & (B - 1)
        e = k_lsb - B_half

        alphas.append(alpha)
        us.append(u)
        e_vals.append(e)

        num = e - alpha * d + u
        assert num % N == 0, "Algebraic divisibility failure!"
        c_vals.append(num // N)

    v_coords = [scale * e for e in e_vals] + [d, -N]
    v_vec = vector(ZZ, v_coords)
    C_vec = vector(ZZ, c_vals + [d, -1])

    # Construct matrix and verify algebraic embedding
    M = LatticeConstructor.construct_hnp_matrix(alphas, us, N, l, m)
    v_calc = C_vec * M
    v_in_lattice = bool(v_calc == v_vec)

    # 4. Metrics
    v_norm_sq = sum(x * x for x in v_coords)
    log2_v_norm = 0.5 * math.log2(float(v_norm_sq))
    log2_N = math.log2(float(N))
    log2_det = m * l + (m + 1) * log2_N
    dim = m + 2
    log2_gh = compute_exact_gh(dim, log2_det)
    gap = log2_gh - log2_v_norm
    margin = gap - math.log2(1.02) * dim
    rho_info = round(m * l / 256.0, 4)

    # 5. Run LLL reduction
    attack = BaselineAttack(curve_n=N)
    old_stdout = sys.stdout
    sys.stdout = open(os.devnull, "w")
    try:
        t_attack_start = time.time()
        signatures_data = [(r, s, z, msb, sh) for (r, s, z, msb, sh, _) in sigs]
        succ, rec_d, lll_time = attack.run_msb_attack(signatures_data, Q, l, bit_length=256)
        attack_runtime = time.time() - t_attack_start
    finally:
        sys.stdout.close()
        sys.stdout = old_stdout

    # 6. Cryptographic Public-Key Verification
    key_match = (rec_d == d) if rec_d is not None else False
    verified = False
    if rec_d is not None and rec_d > 0:
        verified = (point_mul(rec_d, (Gx, Gy)) == Q)

    actual_success = bool(succ and key_match and verified)
    total_elapsed = round(time.time() - t0, 4)

    # Structured result strictly omitting secret keys/nonces
    return {
        "case_id": "custom",
        "case_title": f"Custom Experiment: l={l} bits, m={m} sigs, seed={seed}",
        "leaked_bits": l,
        "signature_count": m,
        "seed": seed,
        "rho_info": rho_info,
        "lattice_dimension": dim,
        "reduction_algorithm": "LLL (FPLLL / SageMath)",
        "runtime_seconds": round(attack_runtime, 4),
        "total_elapsed_seconds": total_elapsed,
        "candidate_extracted": bool(rec_d is not None),
        "verification_passed": verified,
        "success": actual_success,
        "gap_bits": round(gap, 4),
        "margin_bits": round(margin, 4),
        "target_norm_bits": round(log2_v_norm, 4),
        "gh_bits": round(log2_gh, 4),
        "algebraic_check_passed": v_in_lattice,
        "executed_at_utc": datetime.now(timezone.utc).isoformat()
    }


def main():
    parser = argparse.ArgumentParser(description="NonceGuard Custom Live Experiment Runner")
    parser.add_argument("--l", type=int, required=True, help="Leaked nonce bits [3, 128]")
    parser.add_argument("--m", type=int, required=True, help="Number of signatures [2, 100]")
    parser.add_argument("--seed", type=int, required=True, help="Random seed [0, 2^32 - 1]")
    parser.add_argument("--algo", type=str, default="LLL", help="Reduction algorithm (LLL only)")
    args = parser.parse_args()

    try:
        result = run_custom_experiment(args.l, args.m, args.seed, args.algo)
        print(json.dumps(result, indent=2))
    except Exception as e:
        err_res = {
            "error": str(e),
            "success": False,
            "verification_passed": False,
            "executed_at_utc": datetime.now(timezone.utc).isoformat()
        }
        print(json.dumps(err_res, indent=2), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

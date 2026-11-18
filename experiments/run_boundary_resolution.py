#!/usr/bin/env python3
"""
experiments/run_boundary_resolution.py: Boundary-Resolution Study for NonceGuard.

Research Question:
How does observed ECDSA private-key recovery vary with signature count m in {30, 32, 34, 36, 38, 40}
under fixed leakage l=8 bits, holding the recovery methodology constant?

Design:
- 20 independent master seeds (80000..80019) generating 20 reproducible instances of up to 40 signatures.
- Paired, repeated evaluation across m in {30, 32, 34, 36, 38, 40} using signature prefixes.
- Pure LLL reduction in (m+2) x (m+2) Kannan embedding lattice.
- Strict cryptographic verification: candidate key is valid if and only if [d_cand]G == Q.
- Metric diagnostics: Target norm ||v||, Gaussian Heuristic GH, gap = log2(GH) - log2(||v||), LLL margin.
- Resumable CSV output to experiments/results/phase2a_boundary_l8_supplement.csv without recording private keys.
"""

import os
import sys
import csv
import time
import math
import random
import secrets
import signal
import traceback
from pathlib import Path
from scipy.special import gammaln

# Ensure project root is on sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul, inv_mod
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from src.attacks.baseline import BaselineAttack
from sage.all import vector, ZZ


class TimeoutException(Exception):
    pass


def timeout_handler(signum, frame):
    raise TimeoutException("Subprocess timeout exceeded.")


def compute_exact_gh(D: int, log2_det: float) -> float:
    """Exact Gaussian Heuristic for dimension D and determinant in bits."""
    ln2 = math.log(2.0)
    return (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1.0) / ln2)


def generate_master_instance(master_seed: int, max_sigs: int = 40, l: int = 8):
    """
    Generates a reproducible master instance of keys and max_sigs signatures
    using deterministic PRNG seeding.
    """
    random.seed(master_seed)

    def mock_randbelow(n):
        return random.randint(0, n - 1)

    orig_rb = secrets.randbelow
    secrets.randbelow = mock_randbelow
    try:
        d, Q = ECDSA.generate_keys()
        sigs = []
        for _ in range(max_sigs):
            z = mock_randbelow(N)
            (r, s), k = ECDSA.sign(z, d)
            msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=256)
            sigs.append((r, s, z, msb_val, shift, k))
    finally:
        secrets.randbelow = orig_rb

    return d, Q, sigs


def evaluate_prefix_instance(d, Q, sigs_prefix, l: int, timeout_sec: int = 120):
    """
    Evaluates a specific signature prefix under LLL reduction.
    Returns: dict of empirical and mathematical diagnostic metrics.
    """
    m = len(sigs_prefix)
    dim = m + 2
    scale = 1 << l
    B = 1 << (256 - l)
    B_half = 1 << (256 - l - 1)

    # 1. HNP Equations & Theoretical Diagnostics
    alphas = []
    us = []
    e_vals = []
    c_vals = []

    for (r, s, z, msb_val, shift, k) in sigs_prefix:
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
        if num % N != 0:
            raise ValueError("Algebraic HNP relation failed!")
        c_vals.append(num // N)

    v_coords = [scale * e for e in e_vals] + [d, -N]
    v_vec = vector(ZZ, v_coords)
    C_vec = vector(ZZ, c_vals + [d, -1])

    M = LatticeConstructor.construct_hnp_matrix(alphas, us, N, l, m)
    v_calc = C_vec * M
    algebraic_check_passed = (v_calc == v_vec)

    # 2. Metric Calculations
    v_norm_sq = sum(x * x for x in v_coords)
    log2_v_norm = 0.5 * math.log2(float(v_norm_sq))
    log2_N = math.log2(float(N))
    log2_det = m * l + (m + 1) * log2_N
    log2_gh = compute_exact_gh(dim, log2_det)
    gap = log2_gh - log2_v_norm
    margin = gap - math.log2(1.02) * dim

    # 3. Execution of Attack
    attack = BaselineAttack(curve_n=N)
    old_stdout = sys.stdout
    sys.stdout = open(os.devnull, "w")

    signal.signal(signal.SIGALRM, timeout_handler)
    signal.alarm(timeout_sec)
    t0 = time.time()

    status = "OK"
    failure_category = "NONE"
    succ = False
    rec_d = None
    candidate_count = 0
    key_match = False
    verified = False

    try:
        # Extract row candidates directly
        signatures_data = [(r, s, z, msb, sh) for (r, s, z, msb, sh, _) in sigs_prefix]
        M_red = M.LLL()
        runtime = time.time() - t0
        candidates = attack.extract_candidates(M_red, m, N)
        candidate_count = len(candidates)

        for cand in candidates:
            # Cryptographic verification check: [cand]G == Q
            if cand > 0 and point_mul(cand, (Gx, Gy)) == Q:
                rec_d = cand
                verified = True
                break

        key_match = (rec_d == d)
        succ = (rec_d is not None and verified and key_match)

        if not succ:
            if candidate_count == 0:
                failure_category = "NO_CANDIDATE"
            elif not verified:
                failure_category = "VERIFICATION_FAILED"
            else:
                failure_category = "KEY_MISMATCH"

    except TimeoutException:
        runtime = time.time() - t0
        status = "TIMEOUT"
        failure_category = "TIMEOUT"
    except Exception as ex:
        runtime = time.time() - t0
        status = "EXCEPTION"
        failure_category = "SETUP_EXCEPTION"
    finally:
        signal.alarm(0)
        sys.stdout.close()
        sys.stdout = old_stdout

    return {
        "runtime_seconds": round(runtime, 4),
        "success": succ,
        "recovery_verified": verified,
        "recovered_key_match": key_match,
        "candidate_count": candidate_count,
        "status": status,
        "failure_category": failure_category,
        "target_norm_bits": round(log2_v_norm, 4),
        "gh_bits": round(log2_gh, 4),
        "gap_bits": round(gap, 4),
        "margin_bits": round(margin, 4),
        "algebraic_check_passed": algebraic_check_passed,
    }


def main():
    print("=" * 70)
    print("NONCEGUARD — RESEARCH SPRINT A1: BOUNDARY-RESOLUTION STUDY")
    print("Leakage: l=8 bits | Signature counts m in {30, 32, 34, 36, 38, 40}")
    print("Design: 20 Master Seeds x 6 Nested Slices = 120 Repeated-Measures Runs")
    print("=" * 70)

    l = 8
    m_values = [30, 32, 34, 36, 38, 40]
    num_instances = 20
    master_seeds = [80000 + i for i in range(num_instances)]

    out_dir = PROJECT_ROOT / "experiments" / "results"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_csv = out_dir / "phase2a_boundary_l8_supplement.csv"

    # Support resumability: inspect already completed runs
    completed_keys = set()
    if out_csv.exists():
        with open(out_csv, "r", newline="") as f:
            reader = csv.DictReader(f)
            for row in reader:
                completed_keys.add((int(row["master_seed"]), int(row["signature_count"])))
        print(f"[*] Found existing CSV with {len(completed_keys)} completed runs. Resuming...")

    fieldnames = [
        "experiment_id",
        "trial_index",
        "master_seed",
        "leakage_bits",
        "signature_count",
        "reduction_algorithm",
        "lattice_dimension",
        "runtime_seconds",
        "success",
        "recovery_verified",
        "candidate_count",
        "recovered_key_match",
        "status",
        "failure_category",
        "target_norm_bits",
        "gh_bits",
        "gap_bits",
        "margin_bits",
        "algebraic_check_passed",
    ]

    file_mode = "a" if completed_keys else "w"
    with open(out_csv, file_mode, newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        if not completed_keys:
            writer.writeheader()

        total_runs = num_instances * len(m_values)
        run_counter = len(completed_keys)

        for trial_idx, seed in enumerate(master_seeds):
            # Generate 40 signatures once per master seed instance
            d, Q, sigs_40 = generate_master_instance(seed, max_sigs=40, l=l)

            for m in m_values:
                if (seed, m) in completed_keys:
                    continue

                run_counter += 1
                exp_id = f"bnd_l8_m{m:02d}_s{seed}"

                # Evaluate prefix
                res = evaluate_prefix_instance(d, Q, sigs_40[:m], l=l)

                row = {
                    "experiment_id": exp_id,
                    "trial_index": trial_idx,
                    "master_seed": seed,
                    "leakage_bits": l,
                    "signature_count": m,
                    "reduction_algorithm": "LLL",
                    "lattice_dimension": m + 2,
                    **res,
                }
                writer.writerow(row)
                f.flush()

                succ_str = "SUCCESS (VERIFIED)" if res["success"] else f"FAIL ({res['failure_category']})"
                print(
                    f"[{run_counter:03d}/{total_runs}] Seed {seed} | m={m} (D={m+2}) -> {succ_str} in {res['runtime_seconds']:.3f}s | Gap={res['gap_bits']:+.3f}"
                )

    print("\n" + "=" * 70)
    print(f"EXPERIMENT COMPLETE: 120 trials saved to {out_csv}")
    print("=" * 70)


if __name__ == "__main__":
    main()

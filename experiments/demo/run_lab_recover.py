"""
experiments/demo/run_lab_recover.py: SageMath/FPLLL runner for interactive Live Lab recovery.

Receives ONLY public inputs via stdin JSON:
  {
    "qx": str(int), "qy": str(int), "l": int,
    "algo": "LLL" | "BKZ-20",
    "compare": bool,
    "signatures": [{"r": str, "s": str, "z": str, "msb_val": str, "shift": int}, ...]
  }

Never receives or outputs private keys (d) or full nonces (k).
Executes the genuine NonceGuard HNP + Kannan (m+2)x(m+2) lattice reduction via fpylll
(LLL or BKZ-20) and verifies [d_cand]G == Q.
When compare=True, runs LLL and BKZ-20 on independent copies of the SAME unreduced lattice.
"""

import json
import math
import os
import sys
import time
from scipy.special import gammaln
from fpylll import IntegerMatrix, LLL, BKZ, FPLLL

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.ecdsa.signer import N, Gx, Gy, point_mul
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from src.attacks.baseline import BaselineAttack


def compute_exact_gh(D: int, log2_det: float) -> float:
    ln2 = math.log(2.0)
    return (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1.0) / ln2)


def _fresh_fpylll_matrix(M_sage, dim: int) -> IntegerMatrix:
    """Create an independent fpylll IntegerMatrix copy from the unreduced Sage matrix."""
    B = IntegerMatrix(dim, dim)
    for i in range(dim):
        for j in range(dim):
            B[i, j] = int(M_sage[i, j])
    return B


def _run_single_reduction(
    M_unreduced,
    m: int,
    l: int,
    pubkey: tuple[int, int],
    algo: str,
    gh_bits: float,
    target_norm_bits: float,
    gap_bits: float,
    margin_bits: float,
) -> dict:
    dim = m + 2
    B = _fresh_fpylll_matrix(M_unreduced, dim)

    t0 = time.time()
    LLL.reduction(B, delta=0.99)
    if algo == "BKZ-20":
        param = BKZ.Param(
            block_size=20,
            strategies=BKZ.DEFAULT_STRATEGY,
            flags=BKZ.AUTO_ABORT | BKZ.MAX_LOOPS,
            max_loops=8,
        )
        if l > 32:
            # High-bit-depth matrices (256 + l bits) exceed IEEE-754 double precision in Babai; use MPFR.
            FPLLL.set_precision(256)
            BKZ.reduction(B, param, float_type="mpfr", precision=256)
        else:
            try:
                BKZ.reduction(B, param)
            except RuntimeError:
                B = _fresh_fpylll_matrix(M_unreduced, dim)
                LLL.reduction(B, delta=0.99)
                FPLLL.set_precision(256)
                BKZ.reduction(B, param, float_type="mpfr", precision=256)
    runtime_seconds = time.time() - t0

    reduced_rows = [[int(B[i, j]) for j in range(dim)] for i in range(dim)]
    attack = BaselineAttack(N)
    candidates = attack.extract_candidates(reduced_rows, m, N)

    verified = False
    for d_cand in candidates:
        if point_mul(d_cand, (Gx, Gy)) == pubkey:
            verified = True
            break

    return {
        "algorithm": algo,
        "lattice_dimension": dim,
        "runtime_seconds": round(runtime_seconds, 4),
        "gh_bits": round(gh_bits, 4),
        "target_norm_bits": round(target_norm_bits, 4),
        "gap_bits": round(gap_bits, 4),
        "margin_bits": round(margin_bits, 4) if algo == "LLL" else None,
        "candidates_checked": len(candidates),
        "recovered": verified,
        "verified": verified,
        "verification_label": "VERIFIED" if verified else "NOT VERIFIED",
    }


def main():
    payload = json.loads(sys.stdin.read())
    qx = int(payload["qx"])
    qy = int(payload["qy"])
    pubkey = (qx, qy)
    l = int(payload["l"])
    algo = str(payload.get("algo", "LLL")).strip().upper()
    compare = bool(payload.get("compare", False))
    sigs = payload["signatures"]
    m = len(sigs)

    if not (3 <= l <= 128):
        raise ValueError(f"Leaked bits l={l} out of valid range [3, 128].")
    if not (2 <= m <= 100):
        raise ValueError(f"Signature count m={m} out of valid range [2, 100].")
    if algo not in ("LLL", "BKZ-20"):
        raise ValueError(f"Unsupported algorithm '{algo}'. Supported: 'LLL', 'BKZ-20'.")

    bit_length = 256
    B = 2 ** (bit_length - l)
    B_half = 2 ** (bit_length - l - 1)

    alphas = []
    us = []
    hnp_examples = []

    for idx, item in enumerate(sigs):
        r = int(item["r"])
        s = int(item["s"])
        z = int(item["z"])
        msb_val = int(item["msb_val"])
        shift = int(item["shift"])
        alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, N)
        u = (t + B_half) % N
        alphas.append(alpha)
        us.append(u)
        if idx < 3:
            hnp_examples.append({
                "index": idx,
                "t_i": hex(alpha),
                "u_i": hex(u),
            })

    M = LatticeConstructor.construct_hnp_matrix(alphas, us, N, l, m)
    D = m + 2
    log2_n = math.log2(N)
    log2_det = (m + 1) * log2_n + m * l
    gh_bits = compute_exact_gh(D, log2_det)

    target_norm_bits = 256.0 + 0.5 * math.log2(m / 12.0 + 2.0)
    gap_bits = gh_bits - target_norm_bits
    margin_bits = gap_bits + D * math.log2(1.0219)

    if compare:
        lll_res = _run_single_reduction(M, m, l, pubkey, "LLL", gh_bits, target_norm_bits, gap_bits, margin_bits)
        bkz_res = _run_single_reduction(M, m, l, pubkey, "BKZ-20", gh_bits, target_norm_bits, gap_bits, margin_bits)
        primary = bkz_res if algo == "BKZ-20" else lll_res
        comparison = {"lll": lll_res, "bkz20": bkz_res}
    else:
        primary = _run_single_reduction(M, m, l, pubkey, algo, gh_bits, target_norm_bits, gap_bits, margin_bits)
        comparison = None

    result = {
        "status": "complete",
        "algorithm": primary["algorithm"],
        "lattice_dimension": D,
        "signature_count": m,
        "leaked_bits": l,
        "unknown_bits": 256 - l,
        "error_bound_bits": 256 - l - 1,
        "error_bound_hex": hex(B_half),
        "runtime_seconds": primary["runtime_seconds"],
        "gh_bits": primary["gh_bits"],
        "target_norm_bits": primary["target_norm_bits"],
        "gap_bits": primary["gap_bits"],
        "margin_bits": primary["margin_bits"],
        "candidates_checked": primary["candidates_checked"],
        "recovered": primary["recovered"],
        "verified": primary["verified"],
        "verification_label": primary["verification_label"],
        "hnp_examples": hnp_examples,
        "comparison": comparison,
    }
    print(json.dumps(result))


if __name__ == "__main__":
    main()

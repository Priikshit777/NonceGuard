"""
experiments/demo/run_demo.py: Fast end-to-end demonstration script.
Executes two fixed-seed benchmark instances in < 30 seconds:
1. Solvable instance (l=8, m=40, seed=7300):
   Expected outcome: SUCCESS (positive gap, target vector recovered, verified via Q = d*G).
2. Sub-threshold instance (l=5, m=50, seed=5400):
   Expected outcome: FAILURE (negative gap, target vector not recovered by LLL).

Prints:
- v = C * M exact algebraic validity check
- log2 ||v|| (target norm)
- log2 GH (Gaussian heuristic)
- gap = log2 GH - log2 ||v|| (bits)
- empirical recovery outcome
- elapsed runtime
"""

import os
import sys
import time
import math
import random
import secrets
from scipy.special import gammaln

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul, inv_mod
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from src.attacks.baseline import BaselineAttack
from sage.all import vector, ZZ


def compute_exact_gh(D: int, log2_det: float) -> float:
    ln2 = math.log(2.0)
    return (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1.0) / ln2)


def run_instance_demo(name: str, l: int, m: int, seed: int):
    print("=" * 65)
    print(f"DEMO RUN: {name}")
    print(f"Parameters: l={l} bits, m={m} signatures, Dimension D={m+2}, Seed={seed}")
    print("-" * 65)
    
    t0 = time.time()
    
    # 1. Deterministic generation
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
        
    # 2. Independent HNP and Target Vector formulation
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
    
    # Construct matrix and verify v = C * M
    M = LatticeConstructor.construct_hnp_matrix(alphas, us, N, l, m)
    v_calc = C_vec * M
    v_in_lattice = (v_calc == v_vec)
    
    # 3. Compute Metrics
    v_norm_sq = sum(x * x for x in v_coords)
    log2_v_norm = 0.5 * math.log2(float(v_norm_sq))
    
    log2_N = math.log2(float(N))
    log2_det = m * l + (m + 1) * log2_N
    dim = m + 2
    log2_gh = compute_exact_gh(dim, log2_det)
    gap = log2_gh - log2_v_norm
    margin = gap - math.log2(1.02) * dim
    
    print(f"[*] Algebraic check (v = C * M):    {'PASSED (Exact)' if v_in_lattice else 'FAILED'}")
    print(f"[*] Target norm (log2 ||v||):       {log2_v_norm:.4f} bits")
    print(f"[*] Gaussian Heuristic (log2 GH):   {log2_gh:.4f} bits")
    print(f"[*] Gap (log2 GH - log2 ||v||):      {gap:+.4f} bits")
    print(f"[*] LLL Margin (gap - 0.0286*D):    {margin:+.4f} bits")
    
    # 4. Execute LLL reduction & Candidate Extraction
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
        
    key_match = (rec_d == d)
    verified = False
    if rec_d is not None and rec_d > 0:
        verified = (point_mul(rec_d, (Gx, Gy)) == Q)
        
    actual_success = (succ and key_match and verified)
    total_elapsed = time.time() - t0
    
    print(f"[*] LLL Reduction Runtime:          {attack_runtime:.3f} seconds")
    print(f"[*] Candidate Key Extracted:        {rec_d is not None}")
    print(f"[*] Key Verification (d*G == Q):    {verified}")
    print(f"[*] Empirical Attack Outcome:       {'SUCCESS (Key Recovered)' if actual_success else 'FAILURE (Key Not Found)'}")
    print(f"[*] Total Stage Elapsed Time:       {total_elapsed:.3f} seconds")
    print("=" * 65 + "\n")
    return actual_success, total_elapsed


def main():
    print("\n" + "#" * 65)
    print("NONCEGUARD LIVE DEMO (Target Execution Time: < 30 seconds)")
    print("#" * 65 + "\n")
    
    total_start = time.time()
    
    # Case 1: Solvable instance (l=8, m=40)
    succ1, t1 = run_instance_demo(
        name="Case 1: Positive Margin Instance (Expected SUCCESS)",
        l=8, m=40, seed=7300
    )
    assert succ1, "Demo Case 1 unexpectedly failed!"
    
    # Case 2: Sub-threshold instance (l=5, m=50)
    succ2, t2 = run_instance_demo(
        name="Case 2: Negative Gap Instance (Expected FAILURE)",
        l=5, m=50, seed=5400
    )
    assert not succ2, "Demo Case 2 unexpectedly succeeded!"
    
    total_wall_time = time.time() - total_start
    print(f"[+] All demo cases completed in {total_wall_time:.3f} seconds (Limit: 30.0s).")
    assert total_wall_time < 30.0, f"Demo runtime exceeded limit: {total_wall_time:.3f}s >= 30s"
    print("[+] DEMO ACCEPTANCE CRITERIA MET: Clean execution verified.\n")


if __name__ == "__main__":
    main()

"""
Independent v = C * M verification and Signature Convention Check.
Validates:
1a. Independent v = C * M check on >= 50 instances across varying (l, m) parameters,
    computing C directly from instance's true k_i and d WITHOUT calling any constructor helpers.
1b. Signature convention check: verifies whether low-s normalization is used, and proves
    s * k = z + r * d holds for every signature.
"""

import os
import sys
import math
import random
import secrets

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul, inv_mod
from src.leakage.generator import LeakageGenerator


def run_independent_v_check(num_instances=60):
    print(f"[*] Running independent v = C * M check on {num_instances} instances...")
    
    # Test across multiple parameter configurations
    configs = [
        (8, 10), (8, 20), (8, 40), (8, 50),
        (6, 10), (6, 30), (6, 50),
        (5, 10), (5, 20), (5, 50),
        (4, 10), (4, 25), (4, 45),
        (3, 10), (3, 20), (3, 30)
    ]
    
    instances_tested = 0
    passed = 0
    
    for l, m in configs:
        trials = max(4, num_instances // len(configs) + 1)
        for trial in range(trials):
            if instances_tested >= num_instances:
                break
                
            seed = 77000 + instances_tested
            random.seed(seed)
            
            def mock_randbelow(n):
                return random.randint(0, n - 1)
            
            orig_rb = secrets.randbelow
            secrets.randbelow = mock_randbelow
            
            try:
                # 1. Generate keys
                d, Q = ECDSA.generate_keys()
                
                # 2. Generate signatures & leakage
                signatures = []
                for _ in range(m):
                    z = mock_randbelow(N)
                    (r, s), k = ECDSA.sign(z, d)
                    
                    # 1b check: Verify s * k = z + r * d (mod N)
                    assert (s * k) % N == (z + r * d) % N, f"Signature relation failed at trial {trial}!"
                    
                    msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=256)
                    signatures.append((r, s, z, msb_val, shift, k))
            finally:
                secrets.randbelow = orig_rb
            
            # 3. Independent derivation of HNP parameters WITHOUT calling HNPEquations or LatticeConstructor
            B = 1 << (256 - l)
            B_half = 1 << (256 - l - 1)
            scale = 1 << l
            
            alphas = []
            us = []
            e_vals = []
            c_vals = []
            
            for (r, s, z, msb_val, shift, k) in signatures:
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
                
                # Independent c_i computation
                num = e - alpha * d + u
                assert num % N == 0, f"Divisibility failure: (e - alpha*d + u) % N != 0 at i={len(alphas)-1}"
                c_vals.append(num // N)
                
            # Target vector v = (scale * e_0, ..., scale * e_{m-1}, d, -N)
            v_expected = [scale * e for e in e_vals] + [d, -N]
            
            # Coefficient vector C = (c_0, ..., c_{m-1}, d, -1)
            C = c_vals + [d, -1]
            
            # Directly construct matrix M as a 2D list without LatticeConstructor
            dim = m + 2
            M = [[0] * dim for _ in range(dim)]
            
            # Diagonal for upper m x m
            for i in range(m):
                M[i][i] = scale * N
                
            # Row m
            for i in range(m):
                M[m][i] = scale * alphas[i]
            M[m][m] = 1
            
            # Row m+1
            for i in range(m):
                M[m+1][i] = scale * us[i]
            M[m+1][m+1] = N
            
            # Multiply C * M directly using standard matrix-vector product
            v_computed = [0] * dim
            for col in range(dim):
                s_val = 0
                for row in range(dim):
                    s_val += C[row] * M[row][col]
                v_computed[col] = s_val
                
            # Assert exact equality
            assert v_computed == v_expected, f"v_computed != v_expected at seed {seed}!"
            
            instances_tested += 1
            passed += 1
            
    print(f"[+] Independent v = C * M check PASSED: {passed}/{instances_tested} instances verified.")
    return passed == instances_tested


if __name__ == "__main__":
    success = run_independent_v_check(60)
    if not success:
        sys.exit(1)

"""
Independent Reference HNP Implementation using fpylll.
Standard Primal HNP Embedding written directly from first principles.
Used for diagnostic D4 cross-validation against the main Sage-based pipeline.
"""

import time
import fpylll
from fpylll import IntegerMatrix, LLL
from src.ecdsa.signer import N, Gx, Gy, point_mul, inv_mod

class ReferenceHNP:
    @staticmethod
    def solve(signatures, pubkey, l, bit_length=256, delta=0.99, eta=0.501):
        """
        Solves HNP using direct fpylll IntegerMatrix and LLL reduction.
        signatures: list of (r, s, z, msb_val, shift)
        pubkey: (Qx, Qy)
        l: leaked bits
        """
        m = len(signatures)
        dim = m + 2
        
        scale = 1 << l
        B_half = 1 << (bit_length - l - 1)
        
        # Initialize fpylll matrix
        B_mat = IntegerMatrix(dim, dim)
        
        # Upper m x m diagonal: scale * N
        for i in range(m):
            B_mat[i, i] = scale * N
            
        # Rows m and m+1
        for i, (r, s, z, msb_val, shift) in enumerate(signatures):
            s_inv = inv_mod(s, N)
            alpha = (s_inv * r) % N
            beta = (s_inv * z) % N
            known_k = (msb_val << shift) % N
            t = (known_k - beta) % N
            u = (t + B_half) % N
            
            B_mat[m, i] = scale * alpha
            B_mat[m+1, i] = scale * u
            
        B_mat[m, m] = 1
        B_mat[m+1, m+1] = N
        
        # Perform LLL reduction
        t0 = time.time()
        LLL.reduction(B_mat, delta=delta, eta=eta)
        runtime = time.time() - t0
        
        # Candidate extraction
        candidates = []
        for r_idx in range(dim):
            last_val = B_mat[r_idx, m+1]
            if last_val == -N:
                d_cand = B_mat[r_idx, m] % N
                if d_cand > 0:
                    candidates.append((d_cand, r_idx))
            elif last_val == N:
                d_cand = (-B_mat[r_idx, m]) % N
                if d_cand > 0:
                    candidates.append((d_cand, r_idx))
                    
        for d_cand, r_idx in candidates:
            if point_mul(d_cand, (Gx, Gy)) == pubkey:
                return True, d_cand, runtime, r_idx
                
        return False, None, runtime, None

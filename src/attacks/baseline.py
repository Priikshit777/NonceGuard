import time
from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from sage.all import vector, ZZ

class BaselineAttack:
    def __init__(self, curve_n=N):
        self.n = curve_n

    def extract_candidates(self, reduced_basis, m, n):
        """
        Extracts potential private keys from the reduced basis.
        Target vector v is expected to have:
        v[m] = +/- d
        v[m+1] = -/+ n
        """
        candidates = []
        for row in reduced_basis:
            last_val = row[m+1]
            if last_val == -n:
                d_cand = int(row[m]) % n
                if d_cand > 0:
                    candidates.append(d_cand)
            elif last_val == n:
                d_cand = int(-row[m]) % n
                if d_cand > 0:
                    candidates.append(d_cand)
        return candidates

    def run_msb_attack(self, signatures, pubkey, l, bit_length=256):
        m = len(signatures)
        alphas = []
        us = []
        
        B = 2 ** (bit_length - l)
        B_half = 2 ** (bit_length - l - 1)
        
        for (r, s, z, msb_val, shift) in signatures:
            alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, self.n)
            u = (t + B_half) % self.n
            alphas.append(alpha)
            us.append(u)
            
        print(f"[*] HNP Equations built for {m} signatures.")
        print(f"[*] Constructing {m+2}x{m+2} Lattice Matrix...")
        
        start_time = time.time()
        M = LatticeConstructor.construct_hnp_matrix(alphas, us, self.n, l, m)
        
        print(f"[*] Lattice Dimension: {m+2}x{m+2}")
        print(f"[*] Parameters: m={m}, l={l}, B={B}")
        print(f"[*] Scaling Factor: 2^{l} = {2**l}")
        
        print("[*] Running LLL reduction...")
        M_red = M.LLL()
        lll_time = time.time() - start_time
        
        print(f"[*] LLL completed in {lll_time:.3f} seconds.")
        print("[*] Extracting candidates...")
        
        candidates = self.extract_candidates(M_red, m, self.n)
        
        print(f"[*] Found {len(candidates)} potential candidates.")
        
        # Verify candidates
        for d_cand in candidates:
            # Check Q = d * G
            Q_cand = ECDSA.generate_keys_with_d(d_cand)
            if Q_cand == pubkey:
                return True, d_cand, lll_time
                
        return False, None, lll_time

# Extend ECDSA for utility
def generate_keys_with_d(d):
    from src.ecdsa.signer import point_mul, Gx, Gy
    return point_mul(d, (Gx, Gy))

ECDSA.generate_keys_with_d = staticmethod(generate_keys_with_d)

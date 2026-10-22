import unittest
import secrets
from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from src.attacks.baseline import BaselineAttack
import random

class TestPhase1_5_Validation(unittest.TestCase):
    def setUp(self):
        self.seeds = [1, 2, 3, 42, 1337]

    def _deterministic_setup(self, seed):
        random.seed(seed)
        # Hack to make secrets deterministic for the test
        def mock_randbelow(n):
            return random.randint(0, n-1)
        
        original_randbelow = secrets.randbelow
        secrets.randbelow = mock_randbelow
        
        d, Q = ECDSA.generate_keys()
        return d, Q, mock_randbelow, original_randbelow

    def test_hnp_equations_exact(self):
        for seed in self.seeds:
            d, Q, mock_rb, orig_rb = self._deterministic_setup(seed)
            
            m = 5
            l = 8
            bit_length = 256
            B = 2 ** (bit_length - l)
            B_half = 2 ** (bit_length - l - 1)
            
            for _ in range(m):
                z = mock_rb(N)
                sig, k = ECDSA.sign(z, d)
                r, s = sig
                
                msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=bit_length)
                alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, N)
                u = (t + B_half) % N
                
                # Check exact K_LSB
                k_lsb = k & (B - 1)
                
                # Equation: K_LSB == (alpha * d - t) mod n
                self.assertEqual(k_lsb, (alpha * d - t) % N)
                
                # Centered error: e == K_LSB - B/2
                e = k_lsb - B_half
                
                # Derived from u: (alpha * d - u) mod n == e (modulo n)
                # Note: in Python % N is positive, so we must be careful with negative e.
                derived_e = (alpha * d - u) % N
                if derived_e > N // 2:
                    derived_e -= N
                
                self.assertEqual(e, derived_e)
                
            secrets.randbelow = orig_rb

    def test_lattice_construction_dimensions_and_entries(self):
        for seed in self.seeds:
            d, Q, mock_rb, orig_rb = self._deterministic_setup(seed)
            
            m = 5
            l = 8
            bit_length = 256
            B = 2 ** (bit_length - l)
            B_half = 2 ** (bit_length - l - 1)
            
            alphas = []
            us = []
            e_vals = []
            
            for _ in range(m):
                z = mock_rb(N)
                sig, k = ECDSA.sign(z, d)
                r, s = sig
                msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=bit_length)
                alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, N)
                u = (t + B_half) % N
                
                alphas.append(alpha)
                us.append(u)
                
                k_lsb = k & (B - 1)
                e_vals.append(k_lsb - B_half)
                
            scale = 2 ** l
            M = LatticeConstructor.construct_hnp_matrix(alphas, us, N, l, m)
            
            # Assert dimensions
            self.assertEqual(M.nrows(), m + 2)
            self.assertEqual(M.ncols(), m + 2)
            
            # Check a few entries
            self.assertEqual(M[0, 0], scale * N)
            self.assertEqual(M[m, 0], scale * alphas[0])
            self.assertEqual(M[m+1, 0], scale * us[0])
            self.assertEqual(M[m, m], 1)
            self.assertEqual(M[m+1, m+1], N)
            
            # Assert target vector is in the lattice (independent of LLL)
            # Row multipliers: c_1, ..., c_m, d, -1
            # c_i satisfies: c_i * n + alpha_i * d - u_i = e_i (exact integer math)
            # So c_i = (e_i - alpha_i * d + u_i) / n
            
            from sage.all import vector, ZZ
            
            c_vals = []
            for i in range(m):
                numerator = e_vals[i] - alphas[i] * d + us[i]
                self.assertEqual(numerator % N, 0)
                c_vals.append(numerator // N)
                
            coeff_vec = vector(ZZ, c_vals + [d, -1])
            target_vec = coeff_vec * M
            
            # The target vector should be: (scale * e_1, ..., scale * e_m, d, -n)
            for i in range(m):
                self.assertEqual(target_vec[i], scale * e_vals[i])
            self.assertEqual(target_vec[m], d)
            self.assertEqual(target_vec[m+1], -N)
            
            secrets.randbelow = orig_rb

    def test_failure_mode(self):
        # Deliberately feed too few signatures (e.g. 2 sigs for 8 bits) to ensure it fails cleanly
        seed = 999
        d, Q, mock_rb, orig_rb = self._deterministic_setup(seed)
        
        m = 2
        l = 8
        bit_length = 256
        
        signatures = []
        for _ in range(m):
            z = mock_rb(N)
            sig, k = ECDSA.sign(z, d)
            r, s = sig
            msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=bit_length)
            signatures.append((r, s, z, msb_val, shift))
            
        secrets.randbelow = orig_rb
        
        attack = BaselineAttack(curve_n=N)
        # Suppress prints for tests
        import sys, os
        old_stdout = sys.stdout
        sys.stdout = open(os.devnull, 'w')
        try:
            success, recovered_d, runtime = attack.run_msb_attack(signatures, Q, l, bit_length)
        finally:
            sys.stdout.close()
            sys.stdout = old_stdout
            
        self.assertFalse(success)
        self.assertIsNone(recovered_d)

if __name__ == '__main__':
    unittest.main()

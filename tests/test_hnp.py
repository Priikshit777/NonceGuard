import unittest
import secrets
from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations

class TestHNP(unittest.TestCase):
    def test_hnp_equation_validity(self):
        d, Q = ECDSA.generate_keys()
        z = secrets.randbelow(N)
        
        sig, k = ECDSA.sign(z, d)
        r, s = sig
        
        l = 8
        msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=256)
        
        alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, n=N)
        
        is_valid = HNPEquations.verify_equation(alpha, t, d, k, shift, n=N)
        self.assertTrue(is_valid, "HNP equation validation failed.")

if __name__ == '__main__':
    unittest.main()

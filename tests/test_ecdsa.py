import unittest
from src.ecdsa.signer import ECDSA, N, inv_mod

class TestECDSA(unittest.TestCase):
    def test_sign_verify(self):
        d, Q = ECDSA.generate_keys()
        z = 0x1234567890abcdef
        sig, k = ECDSA.sign(z, d)
        
        # Verify mathematically
        r, s = sig
        k_inv = inv_mod(k, N)
        s_check = (k_inv * (z + r * d)) % N
        self.assertEqual(s, s_check)
        
        # Verify cryptographically
        is_valid = ECDSA.verify(z, sig, Q)
        self.assertTrue(is_valid)

if __name__ == '__main__':
    unittest.main()

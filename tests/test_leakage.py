import unittest
from src.leakage.generator import LeakageGenerator

class TestLeakage(unittest.TestCase):
    def test_msb_leakage(self):
        k = 0xABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789
        l = 8
        msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=256)
        
        self.assertEqual(shift, 248)
        self.assertEqual(msb_val, 0xAB)
        
        # Reconstruct k to ensure K_LSB fits
        k_lsb = k & ((1 << shift) - 1)
        k_reconstructed = (msb_val << shift) + k_lsb
        self.assertEqual(k, k_reconstructed)

if __name__ == '__main__':
    unittest.main()

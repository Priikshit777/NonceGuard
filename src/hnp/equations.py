from src.ecdsa.signer import inv_mod, N

class HNPEquations:
    @staticmethod
    def derive_msb_equation(r, s, z, msb_val, shift, n=N):
        """
        Derives the HNP equation parameters (alpha, t) for MSB leakage.
        Equation: K_LSB ≡ alpha * d - t (mod n)
        
        Where:
        alpha = s^-1 * r
        t = msb_val * 2^shift - s^-1 * z
        """
        s_inv = inv_mod(s, n)
        alpha = (s_inv * r) % n
        beta = (s_inv * z) % n
        
        # K_MSB * 2^shift
        known_k = (msb_val << shift) % n
        
        t = (known_k - beta) % n
        return alpha, t

    @staticmethod
    def verify_equation(alpha, t, d, k, shift, n=N):
        """
        Verifies that K_LSB ≡ alpha * d - t (mod n).
        """
        mask = (1 << shift) - 1
        k_lsb = k & mask
        
        rhs = (alpha * d - t) % n
        return k_lsb == rhs

import secrets

# secp256k1 parameters
P = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F
N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
A = 0
Gx = 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798
Gy = 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8

def inv_mod(k, p):
    if k == 0:
        raise ZeroDivisionError('division by zero')
    if k < 0:
        return p - inv_mod(-k, p)
    s, old_s = 0, 1
    t, old_t = 1, 0
    r, old_r = p, k
    while r != 0:
        quotient = old_r // r
        old_r, r = r, old_r - quotient * r
        old_s, s = s, old_s - quotient * s
        old_t, t = t, old_t - quotient * t
    gcd, x, y = old_r, old_s, old_t
    return x % p

def point_add(p1, p2):
    if p1 is None: return p2
    if p2 is None: return p1
    x1, y1 = p1
    x2, y2 = p2
    if x1 == x2 and y1 != y2:
        return None
    if x1 == x2:
        m = (3 * x1 * x1 + A) * inv_mod(2 * y1, P)
    else:
        m = (y1 - y2) * inv_mod(x1 - x2, P)
    m = m % P
    x3 = (m * m - x1 - x2) % P
    y3 = (m * (x1 - x3) - y1) % P
    return (x3, y3)

def point_mul(k, pt):
    n = pt
    result = None
    for i in range(256):
        if (k >> i) & 1:
            result = point_add(result, n)
        n = point_add(n, n)
    return result

class ECDSA:
    @staticmethod
    def generate_keys():
        d = secrets.randbelow(N - 1) + 1
        Q = point_mul(d, (Gx, Gy))
        return d, Q

    @staticmethod
    def sign(z, d, k=None):
        if k is None:
            k = secrets.randbelow(N - 1) + 1
        R = point_mul(k, (Gx, Gy))
        r = R[0] % N
        if r == 0:
            return ECDSA.sign(z, d)
        
        k_inv = inv_mod(k, N)
        s = (k_inv * (z + r * d)) % N
        if s == 0:
            return ECDSA.sign(z, d)
        return (r, s), k

    @staticmethod
    def verify(z, signature, Q):
        r, s = signature
        if r < 1 or r >= N or s < 1 or s >= N:
            return False
        w = inv_mod(s, N)
        u1 = (z * w) % N
        u2 = (r * w) % N
        R = point_add(point_mul(u1, (Gx, Gy)), point_mul(u2, Q))
        if R is None:
            return False
        return R[0] % N == r

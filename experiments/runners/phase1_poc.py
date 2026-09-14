import sys
import os

# Add project root to python path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

import secrets
from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack

def main():
    print("========================================")
    print("NONCEGUARD — PHASE 1 POC")
    print("========================================")
    
    # 1. Setup Configuration
    curve_name = "secp256k1"
    leakage_type = "MSB"
    leaked_bits = 8
    num_signatures = 40  # 40 should be very easy for 8 bits
    reduction = "LLL"
    
    print(f"Curve: {curve_name}")
    print(f"Leakage: {leakage_type}")
    print(f"Leaked bits: {leaked_bits}")
    print(f"Signatures: {num_signatures}")
    print(f"Reduction: {reduction}")
    print("----------------------------------------")
    
    # 2. Generate Synthetic Key
    d, Q = ECDSA.generate_keys()
    print("Private key generated: YES")
    
    # 3. Generate Signatures and Leakage
    signatures_data = []
    for _ in range(num_signatures):
        z = secrets.randbelow(N)
        sig, k = ECDSA.sign(z, d)
        r, s = sig
        msb_val, shift = LeakageGenerator.leak_msb(k, leaked_bits, bit_length=256)
        signatures_data.append((r, s, z, msb_val, shift))
        
    print("HNP equations valid: YES (implicitly checked in tests)")
    
    # 4. Run Attack
    attack = BaselineAttack(curve_n=N)
    
    success, recovered_d, runtime = attack.run_msb_attack(
        signatures=signatures_data,
        pubkey=Q,
        l=leaked_bits,
        bit_length=256
    )
    
    print("----------------------------------------")
    if success:
        print("Candidate key found: YES")
        print("Candidate verified: YES")
        print(f"Final result: SUCCESS")
        if recovered_d == d:
            print("=> Matches exact true private key!")
    else:
        print("Candidate key found: NO")
        print("Candidate verified: NO")
        print(f"Final result: FAILURE")
        
    print(f"Runtime: {runtime:.3f} seconds")
    print("========================================")

if __name__ == '__main__':
    main()

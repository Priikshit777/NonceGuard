import sys
import os
import csv
import time
import secrets
import random

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack

def main():
    bits = 6
    sigs = 40
    seed = 99999
    
    random.seed(seed)
    def mock_randbelow(n):
        return random.randint(0, n-1)
    orig_rb = secrets.randbelow
    secrets.randbelow = mock_randbelow
    
    try:
        d, Q = ECDSA.generate_keys()
        signatures_data = []
        for _ in range(sigs):
            z = mock_randbelow(N)
            sig, k = ECDSA.sign(z, d)
            r, s = sig
            msb_val, shift = LeakageGenerator.leak_msb(k, bits, bit_length=256)
            signatures_data.append((r, s, z, msb_val, shift))
    finally:
        secrets.randbelow = orig_rb
    
    attack = BaselineAttack(curve_n=N)
    
    start_time = time.time()
    success, recovered_d, _, candidate_count = attack.run_msb_attack(
        signatures=signatures_data,
        pubkey=Q,
        l=bits,
        bit_length=256
    )
    runtime = time.time() - start_time
    
    if candidate_count is None:
        candidate_count = 0
        
    recovered_key_match = (recovered_d == d)
    recovery_verified = success and recovered_key_match
    final_success = recovery_verified
    
    status = "OK"
    lattice_dim = sigs + 2
    
    schema = [
        'experiment_id', 'seed', 'leakage_type', 'leaked_bits', 
        'signature_count', 'reduction_algorithm', 'success', 
        'recovery_verified', 'runtime_seconds', 'lattice_dimension', 
        'candidate_count', 'recovered_key_match', 'status'
    ]
    
    row = [
        "smoke_001", seed, 'MSB', bits, 
        sigs, 'LLL', final_success, 
        recovery_verified, round(runtime, 4), lattice_dim, 
        candidate_count, recovered_key_match, status
    ]
    
    print("Schema:", ",".join(schema))
    print("Record:", ",".join(map(str, row)))

if __name__ == "__main__":
    main()

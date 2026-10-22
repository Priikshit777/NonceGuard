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
    # Pilot grid per user request
    leaked_bits_list = [4, 6, 8]
    num_signatures_list = [20, 30, 40]
    trials = 3
    base_seed = 2000
    
    os.makedirs('experiments/results', exist_ok=True)
    csv_file = 'experiments/results/phase2a_pilot.csv'
    
    with open(csv_file, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([
            'experiment_id', 'seed', 'leakage_type', 'leaked_bits', 
            'signature_count', 'reduction_algorithm', 'success', 
            'recovery_verified', 'runtime_seconds', 'lattice_dimension', 
            'candidate_count', 'recovered_key_match', 'software_env'
        ])
        
        experiment_id = 0
        for leaked_bits in leaked_bits_list:
            for num_sigs in num_signatures_list:
                for trial_idx in range(trials):
                    experiment_id += 1
                    seed = base_seed + leaked_bits * 1000 + num_sigs * 10 + trial_idx
                    
                    random.seed(seed)
                    def mock_randbelow(n):
                        return random.randint(0, n-1)
                    orig_rb = secrets.randbelow
                    secrets.randbelow = mock_randbelow
                    
                    try:
                        d, Q = ECDSA.generate_keys()
                        signatures_data = []
                        for _ in range(num_sigs):
                            z = mock_randbelow(N)
                            sig, k = ECDSA.sign(z, d)
                            r, s = sig
                            msb_val, shift = LeakageGenerator.leak_msb(k, leaked_bits, bit_length=256)
                            signatures_data.append((r, s, z, msb_val, shift))
                    finally:
                        secrets.randbelow = orig_rb
                        
                    attack = BaselineAttack(curve_n=N)
                    
                    # Suppress attack prints
                    old_stdout = sys.stdout
                    sys.stdout = open(os.devnull, 'w')
                    try:
                        start_time = time.time()
                        # Unpack 4 values now
                        success, recovered_d, _, candidate_count = attack.run_msb_attack(
                            signatures=signatures_data,
                            pubkey=Q,
                            l=leaked_bits,
                            bit_length=256
                        )
                        runtime = time.time() - start_time
                    finally:
                        sys.stdout.close()
                        sys.stdout = old_stdout
                        
                    recovered_key_match = (recovered_d == d)
                    recovery_verified = success and recovered_key_match
                    lattice_dim = num_sigs + 2
                    
                    writer.writerow([
                        experiment_id, seed, 'MSB', leaked_bits, 
                        num_sigs, 'LLL', success, 
                        recovery_verified, round(runtime, 4), lattice_dim, 
                        candidate_count, recovered_key_match, 'SageMath 10.9'
                    ])
                    f.flush()
                    print(f"[*] Pilot Exp {experiment_id}/27: bits={leaked_bits}, sigs={num_sigs}, trial={trial_idx} -> Success={success} ({runtime:.3f}s)")

if __name__ == '__main__':
    main()

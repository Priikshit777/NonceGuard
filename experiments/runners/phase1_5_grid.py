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
    leaked_bits_list = [4, 6, 8]
    num_signatures_list = [20, 30, 40]
    trials = 5
    base_seed = 1000
    
    os.makedirs('experiments/results', exist_ok=True)
    csv_file = 'experiments/results/phase1_5_grid.csv'
    
    with open(csv_file, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([
            'leaked_bits', 'num_signatures', 'seed', 'success',
            'runtime_seconds', 'recovered_d', 'verified'
        ])
        
        for leaked_bits in leaked_bits_list:
            for num_sigs in num_signatures_list:
                for trial_idx in range(trials):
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
                    
                    # Suppress attack prints to keep console clean
                    old_stdout = sys.stdout
                    sys.stdout = open(os.devnull, 'w')
                    try:
                        start_time = time.time()
                        success, recovered_d, _ = attack.run_msb_attack(
                            signatures=signatures_data,
                            pubkey=Q,
                            l=leaked_bits,
                            bit_length=256
                        )
                        runtime = time.time() - start_time
                    finally:
                        sys.stdout.close()
                        sys.stdout = old_stdout
                        
                    verified = success and (recovered_d == d)
                    
                    writer.writerow([
                        leaked_bits, num_sigs, seed, success,
                        round(runtime, 4), recovered_d, verified
                    ])
                    f.flush()
                    print(f"[*] Done: bits={leaked_bits}, sigs={num_sigs}, trial={trial_idx} -> Success={success}")

if __name__ == '__main__':
    main()

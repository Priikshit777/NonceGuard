import csv
import sys
import random
import secrets
import os
import time

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack

def main():
    csv_path = 'experiments/results/phase2a_full.csv'
    rows = []
    
    with open(csv_path, 'r') as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append(r)
            
    print(f"[*] Total rows found: {len(rows)}")
    assert len(rows) == 250, f"Expected 250 rows, got {len(rows)}"
    
    # Invariant Check
    invariant_violations = 0
    for r in rows:
        succ = r['success'] == 'True'
        rec = r['recovery_verified'] == 'True'
        match = r['recovered_key_match'] == 'True'
        if succ:
            if not rec or not match:
                print(f"[!] Invariant violation in row: {r['experiment_id']}")
                invariant_violations += 1
                
    if invariant_violations == 0:
        print("[*] Invariant verified: success == recovery_verified == recovered_key_match holds across all rows.")
    else:
        print(f"[!] Found {invariant_violations} invariant violations.")
        
    # Pick 3 trials for reproducibility spot-check
    trials_to_check = [rows[0], rows[125], rows[-1]] 
    # Let's try to pick a mix of success and failure if possible
    successes = [r for r in rows if r['success'] == 'True']
    failures = [r for r in rows if r['success'] == 'False']
    
    check_rows = []
    if successes:
        check_rows.append(successes[0])
        if len(successes) > 1:
            check_rows.append(successes[-1])
    if failures:
        check_rows.append(failures[0])
        if len(failures) > 1 and len(check_rows) < 3:
            check_rows.append(failures[-1])
            
    # Pad if needed
    while len(check_rows) < 3 and len(check_rows) < len(rows):
        check_rows.append(rows[len(check_rows)])
        
    print(f"[*] Selected {len(check_rows)} rows for reproducibility checks.")
    
    for r in check_rows:
        seed = int(r['seed'])
        bits = int(r['leaked_bits'])
        sigs = int(r['signature_count'])
        expected_success = r['success'] == 'True'
        
        print(f"    -> Testing {r['experiment_id']}: bits={bits}, sigs={sigs}, expected_success={expected_success}")
        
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
                rx, s = sig
                msb_val, shift = LeakageGenerator.leak_msb(k, bits, bit_length=256)
                signatures_data.append((rx, s, z, msb_val, shift))
        finally:
            secrets.randbelow = orig_rb
            
        attack = BaselineAttack(curve_n=N)
        
        # Suppress output
        old_stdout = sys.stdout
        sys.stdout = open(os.devnull, 'w')
        try:
            succ, recovered_d, _, cand_count = attack.run_msb_attack(
                signatures=signatures_data,
                pubkey=Q,
                l=bits,
                bit_length=256
            )
        finally:
            sys.stdout.close()
            sys.stdout = old_stdout
            
        recovered_key_match = (recovered_d == d)
        actual_success = succ and recovered_key_match
        
        if actual_success == expected_success:
            print(f"       [PASS] Outcome matched ({actual_success}).")
        else:
            print(f"       [FAIL] Outcome mismatched! Expected {expected_success}, got {actual_success}.")
            
if __name__ == '__main__':
    main()

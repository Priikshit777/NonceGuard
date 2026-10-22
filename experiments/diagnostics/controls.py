"""
Diagnostic Script D1 & D4:
- D1: Positive controls (l=16, m=10; l=8, m=60; l=8, m=80; 10 trials each)
- D4: Independent cross-check on 20 shared instances comparing BaselineAttack vs ReferenceHNP
Outputs to experiments/results/phase2a_diag_controls.csv
"""

import sys
import os
import csv
import time
import random
import secrets

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack
from experiments.diagnostics.reference_hnp import ReferenceHNP
import fpylll
import sage.all

GIT_COMMIT = "652087963ea2f3aca134a9f73a91491580891659"
FPYLLL_VERSION = getattr(fpylll, "__version__", "unknown")
SAGE_VERSION = sage.all.version()

def generate_instance(seed, l, m, bit_length=256):
    random.seed(seed)
    def mock_randbelow(n):
        return random.randint(0, n - 1)
        
    orig_rb = secrets.randbelow
    secrets.randbelow = mock_randbelow
    try:
        d, Q = ECDSA.generate_keys()
        sigs = []
        for _ in range(m):
            z = mock_randbelow(N)
            (r, s), k = ECDSA.sign(z, d)
            msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=bit_length)
            sigs.append((r, s, z, msb_val, shift))
    finally:
        secrets.randbelow = orig_rb
        
    return d, Q, sigs

def run_d1_controls():
    print("=" * 60)
    print("RUNNING DIAGNOSTIC D1: POSITIVE CONTROLS")
    print(f"Commit: {GIT_COMMIT}")
    print(f"Sage: {SAGE_VERSION}")
    print(f"fpylll: {FPYLLL_VERSION}")
    print("=" * 60)
    
    test_configs = [
        (16, 10, 10, 8100),  # l=16, m=10, 10 trials, base seed 8100
        (8, 60, 10, 8200),   # l=8, m=60, 10 trials, base seed 8200
        (8, 80, 10, 8300)    # l=8, m=80, 10 trials, base seed 8300
    ]
    
    attack = BaselineAttack(curve_n=N)
    results = []
    
    for l, m, num_trials, base_seed in test_configs:
        print(f"\n[*] Testing Positive Control: l={l}, m={m} ({num_trials} trials)...")
        success_count = 0
        for trial in range(num_trials):
            seed = base_seed + trial
            d, Q, sigs = generate_instance(seed, l, m)
            
            old_stdout = sys.stdout
            sys.stdout = open(os.devnull, 'w')
            try:
                res = attack.run_msb_attack(sigs, Q, l, 256)
                succ, rec_d, runtime, cand_count = res[0], res[1], res[2], res[3]
            finally:
                sys.stdout.close()
                sys.stdout = old_stdout
                
            rec_match = (rec_d == d)
            rec_ver = succ and rec_match
            if rec_ver:
                success_count += 1
                
            results.append({
                'diagnostic_type': 'D1_POSITIVE_CONTROL',
                'experiment_id': f"d1_l{l}_m{m}_{trial:02d}",
                'seed': seed,
                'leaked_bits': l,
                'signature_count': m,
                'lattice_dimension': m + 2,
                'main_success': rec_ver,
                'main_runtime': round(runtime, 4),
                'ref_success': 'N/A',
                'ref_runtime': 'N/A',
                'agreement': 'N/A',
                'recovered_key_match': rec_match,
                'status': 'OK',
                'git_commit': GIT_COMMIT,
                'fpylll_version': FPYLLL_VERSION
            })
            print(f"  Trial {trial+1}/{num_trials} (seed={seed}): Success={rec_ver} ({runtime:.3f}s)")
            
        print(f"[+] Result for l={l}, m={m}: {success_count}/{num_trials} success rate ({(success_count/num_trials)*100:.1f}%)")
        
    return results

def run_d4_cross_check():
    print("\n" + "=" * 60)
    print("RUNNING DIAGNOSTIC D4: INDEPENDENT CROSS-CHECK (20 SHARED INSTANCES)")
    print("Comparing main BaselineAttack (Sage) vs ReferenceHNP (pure fpylll)")
    print("=" * 60)
    
    # 20 shared instances across 4 regimes (5 each):
    # 1. Solvable: l=8, m=40
    # 2. Near-threshold: l=6, m=50
    # 3. Sub-threshold: l=5, m=50
    # 4. Deep sub-threshold: l=4, m=30
    shared_configs = [
        (8, 40, 5, 9100, "solvable"),
        (6, 50, 5, 9200, "near_threshold"),
        (5, 50, 5, 9300, "sub_threshold"),
        (4, 30, 5, 9400, "deep_sub_threshold")
    ]
    
    attack = BaselineAttack(curve_n=N)
    results = []
    
    total_agreements = 0
    total_instances = 0
    
    for l, m, count, base_seed, regime in shared_configs:
        print(f"\n[*] Regime '{regime}': l={l}, m={m} (5 instances)...")
        for i in range(count):
            total_instances += 1
            seed = base_seed + i
            d, Q, sigs = generate_instance(seed, l, m)
            
            # 1. Run main pipeline
            old_stdout = sys.stdout
            sys.stdout = open(os.devnull, 'w')
            try:
                res_main = attack.run_msb_attack(sigs, Q, l, 256)
                main_succ, main_d, main_time, _ = res_main[0], res_main[1], res_main[2], res_main[3]
            finally:
                sys.stdout.close()
                sys.stdout = old_stdout
            main_verified = main_succ and (main_d == d)
            
            # 2. Run independent reference
            ref_succ, ref_d, ref_time, _ = ReferenceHNP.solve(sigs, Q, l, 256)
            ref_verified = ref_succ and (ref_d == d)
            
            agreed = (main_verified == ref_verified)
            if agreed:
                total_agreements += 1
                
            results.append({
                'diagnostic_type': 'D4_CROSS_CHECK',
                'experiment_id': f"d4_{regime}_{i:02d}",
                'seed': seed,
                'leaked_bits': l,
                'signature_count': m,
                'lattice_dimension': m + 2,
                'main_success': main_verified,
                'main_runtime': round(main_time, 4),
                'ref_success': ref_verified,
                'ref_runtime': round(ref_time, 4),
                'agreement': agreed,
                'recovered_key_match': (main_verified and ref_verified) if main_verified else (main_d == d),
                'status': 'OK',
                'git_commit': GIT_COMMIT,
                'fpylll_version': FPYLLL_VERSION
            })
            print(f"  Instance {total_instances:02d} (seed={seed}, {regime}): Main={main_verified} ({main_time:.2f}s) | Ref={ref_verified} ({ref_time:.2f}s) -> Agree: {agreed}")
            
    print(f"\n[+] Total D4 Agreement: {total_agreements}/{total_instances} ({(total_agreements/total_instances)*100:.1f}%)")
    return results

def main():
    os.makedirs('experiments/results', exist_ok=True)
    out_csv = 'experiments/results/phase2a_diag_controls.csv'
    
    d1_results = run_d1_controls()
    d4_results = run_d4_cross_check()
    all_results = d1_results + d4_results
    
    fieldnames = [
        'diagnostic_type', 'experiment_id', 'seed', 'leaked_bits', 
        'signature_count', 'lattice_dimension', 'main_success', 
        'main_runtime', 'ref_success', 'ref_runtime', 'agreement', 
        'recovered_key_match', 'status', 'git_commit', 'fpylll_version'
    ]
    
    with open(out_csv, 'w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for r in all_results:
            writer.writerow(r)
            
    print(f"\n[*] All controls and cross-check results written to {out_csv}")

if __name__ == '__main__':
    main()

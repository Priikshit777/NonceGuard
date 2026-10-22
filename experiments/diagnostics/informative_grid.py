"""
Diagnostic Script D5: Informative Grid
Tests recovery boundary across normalized leakage load rho = m * l / 256:
m = ceil(rho * 256 / l) for rho in {0.7, 0.9, 1.0, 1.1, 1.3, 1.6}, l in {4, 6, 8}.
10 trials each (180 total runs).
Outputs to experiments/results/phase2a_diag_grid.csv
"""

import sys
import os
import csv
import time
import math
import random
import secrets

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack
import fpylll
import sage.all

GIT_COMMIT = "652087963ea2f3aca134a9f73a91491580891659"
FPYLLL_VERSION = getattr(fpylll, "__version__", "unknown")
SAGE_VERSION = sage.all.version()

def generate_instance(seed, l, m, bit_length=256):
    random.seed(seed)
    def mock_randbelow(n): return random.randint(0, n - 1)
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

def main():
    print("=" * 60)
    print("RUNNING DIAGNOSTIC D5: INFORMATIVE GRID")
    print(f"Commit: {GIT_COMMIT}")
    print(f"Sage: {SAGE_VERSION}")
    print(f"fpylll: {FPYLLL_VERSION}")
    print("=" * 60)
    
    leaked_bits_list = [4, 6, 8]
    rho_list = [0.7, 0.9, 1.0, 1.1, 1.3, 1.6]
    trials_per_cell = 10
    base_seed = 23000
    dim_cap = 170
    
    out_csv = 'experiments/results/phase2a_diag_grid.csv'
    os.makedirs('experiments/results', exist_ok=True)
    
    fieldnames = [
        'experiment_id', 'seed', 'leaked_bits', 'rho', 'signature_count', 
        'lattice_dimension', 'success', 'recovery_verified', 
        'recovered_key_match', 'candidate_count', 'runtime_seconds', 
        'status', 'git_commit', 'fpylll_version'
    ]
    
    attack = BaselineAttack(curve_n=N)
    
    with open(out_csv, 'w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        
        for l_idx, l in enumerate(leaked_bits_list):
            for rho_idx, rho in enumerate(rho_list):
                m = math.ceil(rho * 256.0 / l)
                dim = m + 2
                
                if dim > dim_cap:
                    print(f"[!] SKIPPING l={l}, rho={rho}, m={m}: dim={dim} > {dim_cap}")
                    continue
                    
                cell_successes = 0
                cell_times = []
                print(f"\n[*] Evaluating D5 cell: l={l}, rho={rho} -> m={m} (dim={dim})...")
                
                for trial in range(trials_per_cell):
                    seed = base_seed + 1000 * l_idx + 100 * rho_idx + trial
                    exp_id = f"d5_l{l}_rho{rho}_{trial:02d}"
                    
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
                        cell_successes += 1
                    cell_times.append(runtime)
                    
                    row = {
                        'experiment_id': exp_id,
                        'seed': seed,
                        'leaked_bits': l,
                        'rho': rho,
                        'signature_count': m,
                        'lattice_dimension': dim,
                        'success': rec_ver,
                        'recovery_verified': rec_ver,
                        'recovered_key_match': rec_match,
                        'candidate_count': cand_count if cand_count is not None else 0,
                        'runtime_seconds': round(runtime, 4),
                        'status': 'OK',
                        'git_commit': GIT_COMMIT,
                        'fpylll_version': FPYLLL_VERSION
                    }
                    writer.writerow(row)
                    f.flush()
                    
                avg_time = sum(cell_times) / len(cell_times)
                print(f"  [+] Cell l={l}, rho={rho} (m={m}): Success = {cell_successes}/{trials_per_cell} ({(cell_successes/trials_per_cell)*100:.0f}%) | Avg time = {avg_time:.3f}s")
                
    print(f"\n[*] All D5 grid records written to {out_csv}")

if __name__ == '__main__':
    main()

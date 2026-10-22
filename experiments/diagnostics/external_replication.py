"""
Diagnostic Script: External Replication of Breitner & Heninger (FC 2019, Section 4.5)
Runs LLL with 20 trials each at:
1. (l=128, m=2)  -> 128-bit nonces (BH published: ~75% in dim 3)
2. (l=86, m=3)   -> 170-bit nonces (BH published: ~95% in dim 4)
3. (l=66, m=4)   -> 190-bit nonces (BH published: 100% in dim 5)
4. (l=14, m=20)  -> 242-bit nonces (BH published: 100% in dim 21)
5. (l=8, m=40)   -> 248-bit nonces (BH published: 40 samples, 41-dim)

NonceGuard lattice dimension is m+2 (BH eliminated y, giving m+1).
Uses the EXISTING attack code (BaselineAttack) UNCHANGED.
Outputs to experiments/results/phase2b_external_replication.csv
"""

import sys
import os
import csv
import time
import math
import random
import secrets

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../'))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack


def wilson_interval(k, n, confidence=0.95):
    if n == 0:
        return 0.0, 0.0, 0.0
    z = 1.959963984540054  # 95%
    p = float(k) / float(n)
    denom = 1.0 + (z**2) / n
    center = (p + (z**2) / (2.0 * n)) / denom
    margin = (z * math.sqrt((p * (1.0 - p) / n) + ((z**2) / (4.0 * (n**2))))) / denom
    return p, max(0.0, center - margin), min(1.0, center + margin)


def generate_replication_instance(seed, l, m, bit_length=256):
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


def run_replication():
    print("=" * 65)
    print("RUNNING EXTERNAL REPLICATION OF BREITNER & HENINGER (FC 2019 §4.5)")
    print("=" * 65)
    
    test_cells = [
        {"cell_name": "l128_m2",  "l": 128, "m": 2,  "nonce_bits": 128, "bh_published": "75%",  "bh_dim": 3},
        {"cell_name": "l86_m3",   "l": 86,  "m": 3,  "nonce_bits": 170, "bh_published": "95%",  "bh_dim": 4},
        {"cell_name": "l66_m4",   "l": 66,  "m": 4,  "nonce_bits": 190, "bh_published": "100%", "bh_dim": 5},
        {"cell_name": "l14_m20",  "l": 14,  "m": 20, "nonce_bits": 242, "bh_published": "100%", "bh_dim": 21},
        {"cell_name": "l8_m40",   "l": 8,   "m": 40, "nonce_bits": 248, "bh_published": "100%*", "bh_dim": 41},
    ]
    
    trials_per_cell = 20
    base_seed = 50000
    
    out_csv = "experiments/results/phase2b_external_replication.csv"
    os.makedirs("experiments/results", exist_ok=True)
    
    fieldnames = [
        "experiment_id", "seed", "leaked_bits", "nonce_bits", "signature_count",
        "lattice_dim", "bh_dim", "bh_published_rate", "success",
        "recovery_verified", "recovered_key_match", "runtime_seconds", "status"
    ]
    
    attack = BaselineAttack(curve_n=N)
    summary_results = []
    
    with open(out_csv, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        
        for c_idx, cell in enumerate(test_cells):
            l = cell["l"]
            m = cell["m"]
            dim = m + 2
            success_count = 0
            times = []
            
            print(f"\n[*] Cell {c_idx+1}/5: {cell['cell_name']} (l={l}, m={m}, dim={dim}) vs BH dim={cell['bh_dim']}...")
            
            for t in range(trials_per_cell):
                seed = base_seed + 1000 * c_idx + t
                exp_id = f"rep_{cell['cell_name']}_t{t:02d}"
                
                d, Q, sigs = generate_replication_instance(seed, l, m)
                
                old_stdout = sys.stdout
                sys.stdout = open(os.devnull, "w")
                status = "OK"
                succ = False
                rec_d = None
                runtime = 0.0
                try:
                    res = attack.run_msb_attack(sigs, Q, l, bit_length=256)
                    succ = res[0]
                    rec_d = res[1]
                    runtime = res[2]
                except Exception as e:
                    status = "EXCEPTION"
                finally:
                    sys.stdout.close()
                    sys.stdout = old_stdout
                    
                match = (rec_d == d)
                verified = succ and match
                actual_success = verified
                if actual_success:
                    success_count += 1
                times.append(runtime)
                
                writer.writerow({
                    "experiment_id": exp_id,
                    "seed": seed,
                    "leaked_bits": l,
                    "nonce_bits": cell["nonce_bits"],
                    "signature_count": m,
                    "lattice_dim": dim,
                    "bh_dim": cell["bh_dim"],
                    "bh_published_rate": cell["bh_published"],
                    "success": actual_success,
                    "recovery_verified": verified,
                    "recovered_key_match": match,
                    "runtime_seconds": round(runtime, 4),
                    "status": status
                })
                f.flush()
                
            p, ci_low, ci_high = wilson_interval(success_count, trials_per_cell)
            summary_results.append({
                "cell": cell,
                "success_count": success_count,
                "p": p,
                "ci_low": ci_low,
                "ci_high": ci_high,
                "avg_time": sum(times) / len(times)
            })
            print(f"    Outcome: {success_count}/{trials_per_cell} ({p*100:.1f}%) [95% CI: {ci_low*100:.1f}% - {ci_high*100:.1f}%] (BH published: {cell['bh_published']})")

    print("\n" + "=" * 65)
    print("REPLICATION SUMMARY TABLE")
    print("=" * 65)
    print(f"{'Cell':<10} | {'Nonce Len':<10} | {'(l, m)':<10} | {'NG Dim':<8} | {'BH Dim':<8} | {'BH Rate':<10} | {'NonceGuard Rate':<18} | {'Wilson 95% CI':<20}")
    print("-" * 105)
    for res in summary_results:
        c = res["cell"]
        print(f"{c['cell_name']:<10} | {c['nonce_bits']:<10} | ({c['l']},{c['m']}){'':<4} | {c['m']+2:<8} | {c['bh_dim']:<8} | {c['bh_published']:<10} | {res['success_count']}/{trials_per_cell} ({res['p']*100:.1f}%){'':<7} | [{res['ci_low']*100:.1f}%, {res['ci_high']*100:.1f}%]")
    print("=" * 65)


if __name__ == "__main__":
    run_replication()

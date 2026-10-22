import sys
import os
import csv
import time
import secrets
import random
import signal
import traceback

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator
from src.attacks.baseline import BaselineAttack

class TimeoutException(Exception):
    pass

def timeout_handler(signum, frame):
    raise TimeoutException("Timeout")

def run_smoke_test():
    print("[*] Running Smoke Test (Not logged to CSV)...")
    base_seed = 99999
    bits = 6
    sigs = 40
    random.seed(base_seed)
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
    old_stdout = sys.stdout
    sys.stdout = open(os.devnull, 'w')
    try:
        success, recovered_d, _, candidate_count = attack.run_msb_attack(
            signatures=signatures_data,
            pubkey=Q,
            l=bits,
            bit_length=256
        )
    finally:
        sys.stdout.close()
        sys.stdout = old_stdout
        
    print(f"[*] Smoke Test completed. Success={success}, candidates={candidate_count}")
    print("[*] Starting Full Grid...\n")

def main():
    leaked_bits_list = [3, 4, 5, 6, 8]
    num_signatures_list = [10, 20, 30, 40, 50]
    trials = 10
    base_seed = 3000
    timeout_seconds = 300  # 5 minutes
    
    os.makedirs('experiments/results', exist_ok=True)
    csv_file = 'experiments/results/phase2a_full.csv'
    exceptions_file = 'experiments/results/phase2a_exceptions.log'
    
    run_smoke_test()
    
    with open(csv_file, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow([
            'experiment_id', 'seed', 'leakage_type', 'leaked_bits', 
            'signature_count', 'reduction_algorithm', 'success', 
            'recovery_verified', 'runtime_seconds', 'lattice_dimension', 
            'candidate_count', 'recovered_key_match', 'status'
        ])
        
        experiment_id = 0
        for bits_index, leaked_bits in enumerate(leaked_bits_list):
            for sigcount_index, num_sigs in enumerate(num_signatures_list):
                for trial_idx in range(trials):
                    experiment_id += 1
                    seed = base_seed + 1000 * bits_index + 100 * sigcount_index + trial_idx
                    
                    random.seed(seed)
                    def mock_randbelow(n):
                        return random.randint(0, n-1)
                    orig_rb = secrets.randbelow
                    secrets.randbelow = mock_randbelow
                    
                    status = "OK"
                    success = False
                    recovery_verified = False
                    recovered_key_match = False
                    runtime = 0.0
                    candidate_count = 0
                    
                    try:
                        d, Q = ECDSA.generate_keys()
                        signatures_data = []
                        for _ in range(num_sigs):
                            z = mock_randbelow(N)
                            sig, k = ECDSA.sign(z, d)
                            r, s = sig
                            msb_val, shift = LeakageGenerator.leak_msb(k, leaked_bits, bit_length=256)
                            signatures_data.append((r, s, z, msb_val, shift))
                    except Exception as e:
                        secrets.randbelow = orig_rb
                        status = "EXCEPTION"
                        with open(exceptions_file, 'a') as ef:
                            ef.write(f"Setup Exception at exp_id={experiment_id}, seed={seed}: {e}\n")
                            ef.write(traceback.format_exc() + "\n")
                    else:
                        secrets.randbelow = orig_rb
                        attack = BaselineAttack(curve_n=N)
                        old_stdout = sys.stdout
                        sys.stdout = open(os.devnull, 'w')
                        
                        signal.signal(signal.SIGALRM, timeout_handler)
                        signal.alarm(timeout_seconds)
                        start_time = time.time()
                        
                        try:
                            succ, recovered_d, _, cand_count = attack.run_msb_attack(
                                signatures=signatures_data,
                                pubkey=Q,
                                l=leaked_bits,
                                bit_length=256
                            )
                            runtime = time.time() - start_time
                            candidate_count = cand_count
                            if cand_count is None:
                                candidate_count = 0
                                
                            recovered_key_match = (recovered_d == d)
                            recovery_verified = succ and recovered_key_match
                            success = recovery_verified # Strict success definition
                            
                            # Enforce invariant
                            if success and (not recovery_verified or not recovered_key_match):
                                status = "EXCEPTION"
                                success = False
                                recovery_verified = False
                                recovered_key_match = False
                                with open(exceptions_file, 'a') as ef:
                                    ef.write(f"Invariant Violation at exp_id={experiment_id}, seed={seed}\n")
                        except TimeoutException:
                            runtime = time.time() - start_time
                            status = "TIMEOUT"
                        except Exception as e:
                            runtime = time.time() - start_time
                            status = "EXCEPTION"
                            with open(exceptions_file, 'a') as ef:
                                ef.write(f"Attack Exception at exp_id={experiment_id}, seed={seed}: {e}\n")
                                ef.write(traceback.format_exc() + "\n")
                        finally:
                            signal.alarm(0)
                            sys.stdout.close()
                            sys.stdout = old_stdout
                        
                    lattice_dim = num_sigs + 2
                    
                    writer.writerow([
                        f"p2a_{experiment_id:04d}", seed, 'MSB', leaked_bits, 
                        num_sigs, 'LLL', success, 
                        recovery_verified, round(runtime, 4), lattice_dim, 
                        candidate_count, recovered_key_match, status
                    ])
                    f.flush()
                    print(f"[*] Exp {experiment_id}/250: bits={leaked_bits}, sigs={num_sigs}, trial={trial_idx} -> Success={success}, Status={status} ({runtime:.3f}s)")

if __name__ == '__main__':
    main()

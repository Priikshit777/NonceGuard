"""
Diagnostic Script D2 & D3:
- D2: Per-instance overlay on the Phase 2A grid with fresh seeds:
      lattice dim, exact log2 det, log2 ||v||, log2 GH, gap, success, runtime,
      target norm-rank, and programmatic check that v = C * M.
- D3: Full-basis scan at (l=5, m=50) and (l=6, m=50) to verify whether any row
      yields the true private key and whether the target vector is present.
Outputs to experiments/results/phase2a_diag_overlay.csv
"""

import sys
import os
import csv
import time
import math
import random
import secrets
from scipy.special import gammaln

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul, inv_mod
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from src.attacks.baseline import BaselineAttack
from sage.all import vector, ZZ
import fpylll

GIT_COMMIT = "652087963ea2f3aca134a9f73a91491580891659"
FPYLLL_VERSION = getattr(fpylll, "__version__", "unknown")

def compute_gh_exact(D, log2_det):
    """
    Computes exact log2 of Gaussian Heuristic:
    GH = (1/sqrt(pi)) * Gamma(D/2 + 1)^(1/D) * det^(1/D)
    log2(GH) = (1/D) * log2_det - 0.5 * log2(pi) + (1/D) * (gammaln(D/2 + 1) / ln(2))
    """
    ln2 = math.log(2)
    log2_gh = (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1) / ln2)
    return log2_gh

def compute_gh_stirling(D, log2_det):
    """
    Stirling approximation for log2 GH:
    log2(GH) = (1/D) * log2_det + 0.5 * log2(D / (2 * pi * e))
    """
    return (1.0 / D) * log2_det + 0.5 * math.log2(D / (2.0 * math.pi * math.e))

def run_d2_and_d3():
    print("=" * 60)
    print("RUNNING DIAGNOSTIC D2 & D3: GAUSSIAN HEURISTIC OVERLAY & FULL-BASIS SCAN")
    print("=" * 60)
    
    leaked_bits_list = [3, 4, 5, 6, 8]
    sig_count_list = [10, 20, 30, 40, 50]
    trials_per_cell = 10
    base_seed = 13000  # Fresh seeds, distinct from Phase 2A (3000..7409)
    
    attack = BaselineAttack(curve_n=N)
    results = []
    
    out_csv = 'experiments/results/phase2a_diag_overlay.csv'
    os.makedirs('experiments/results', exist_ok=True)
    
    fieldnames = [
        'experiment_id', 'seed', 'leaked_bits', 'signature_count', 
        'lattice_dimension', 'log2_det', 'log2_v_norm', 'log2_gh', 
        'log2_gh_stirling', 'gap', 'v_in_lattice', 'success', 
        'target_in_basis', 'target_norm_rank', 'target_row_index', 
        'full_scan_success', 'candidate_count', 'runtime_seconds', 
        'status', 'git_commit', 'fpylll_version'
    ]
    
    exp_count = 0
    total_exps = len(leaked_bits_list) * len(sig_count_list) * trials_per_cell
    
    with open(out_csv, 'w', newline='') as f_csv:
        writer = csv.DictWriter(f_csv, fieldnames=fieldnames)
        writer.writeheader()
        
        for l_idx, l in enumerate(leaked_bits_list):
            for m_idx, m in enumerate(sig_count_list):
                cell_successes = 0
                cell_target_found = 0
                cell_gaps = []
                
                print(f"\n[*] Processing grid cell: l={l}, m={m} (dim={m+2})...")
                
                for trial in range(trials_per_cell):
                    exp_count += 1
                    seed = base_seed + 1000 * l_idx + 100 * m_idx + trial
                    exp_id = f"d2_l{l}_m{m}_t{trial:02d}"
                    
                    random.seed(seed)
                    def mock_randbelow(n): return random.randint(0, n - 1)
                    orig_rb = secrets.randbelow
                    secrets.randbelow = mock_randbelow
                    
                    try:
                        d, Q = ECDSA.generate_keys()
                        sigs = []
                        alphas = []
                        us = []
                        e_vals = []
                        
                        bit_length = 256
                        B = 1 << (bit_length - l)
                        B_half = 1 << (bit_length - l - 1)
                        scale = 1 << l
                        
                        for _ in range(m):
                            z = mock_randbelow(N)
                            (r, s), k = ECDSA.sign(z, d)
                            msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=bit_length)
                            sigs.append((r, s, z, msb_val, shift))
                            
                            alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, N)
                            u = (t + B_half) % N
                            alphas.append(alpha)
                            us.append(u)
                            
                            k_lsb = k & (B - 1)
                            e_vals.append(k_lsb - B_half)
                    finally:
                        secrets.randbelow = orig_rb
                        
                    dim = m + 2
                    
                    # 1. Target vector derivation
                    # True target vector v = (scale * e_1, ..., scale * e_m, d, -N)
                    v_coords = [scale * e for e in e_vals] + [d, -N]
                    v_vec = vector(ZZ, v_coords)
                    
                    # Exact integer coefficients: c_i = (e_i - alpha_i * d + u_i) / N
                    c_vals = []
                    for i in range(m):
                        num = e_vals[i] - alphas[i] * d + us[i]
                        assert num % N == 0, f"Integer coefficient division failure at i={i}"
                        c_vals.append(num // N)
                    C_vec = vector(ZZ, c_vals + [d, -1])
                    
                    # 2. Lattice construction
                    M = LatticeConstructor.construct_hnp_matrix(alphas, us, N, l, m)
                    
                    # 3. Programmatic check: v = C * M
                    v_computed = C_vec * M
                    v_in_lattice = (v_computed == v_vec)
                    assert v_in_lattice, f"CRITICAL: v != C * M for seed={seed}"
                    
                    # 4. Norm and Gaussian Heuristic
                    # ||v||^2 = sum(v_i^2)
                    v_norm_sq = sum(x * x for x in v_coords)
                    log2_v_norm = 0.5 * math.log2(v_norm_sq)
                    
                    # Exact log2 det
                    log2_N = math.log2(N)
                    log2_det = m * l + (m + 1) * log2_N
                    
                    log2_gh = compute_gh_exact(dim, log2_det)
                    log2_gh_stirling = compute_gh_stirling(dim, log2_det)
                    gap = log2_gh - log2_v_norm
                    cell_gaps.append(gap)
                    
                    # 5. Run LLL
                    t0 = time.time()
                    M_red = M.LLL()
                    runtime = time.time() - t0
                    
                    # 6. Standard extraction
                    candidates = attack.extract_candidates(M_red, m, N)
                    success = False
                    for d_cand in candidates:
                        if point_mul(d_cand, (Gx, Gy)) == Q:
                            success = True
                            break
                            
                    if success:
                        cell_successes += 1
                        
                    # 7. Check if target vector v appears in M_red
                    target_in_basis = False
                    target_row_index = None
                    target_norm_rank = None
                    
                    # Check each row for +/- v
                    for r_idx, row in enumerate(M_red):
                        if row == v_vec or row == -v_vec:
                            target_in_basis = True
                            target_row_index = r_idx
                            break
                            
                    if target_in_basis:
                        cell_target_found += 1
                        # Compute norm rank
                        row_norms = [(sum(x * x for x in r), idx) for idx, r in enumerate(M_red)]
                        row_norms.sort(key=lambda item: item[0])
                        for rank_idx, (_, orig_idx) in enumerate(row_norms):
                            if orig_idx == target_row_index:
                                target_norm_rank = rank_idx + 1  # 1-based rank
                                break
                                
                    # 8. Full-basis scan for D3 (and general verification)
                    # Check whether ANY row yields d via d_cand * G == Q
                    full_scan_success = False
                    for r_idx, row in enumerate(M_red):
                        # Test positive sign
                        d1 = int(row[m]) % N
                        if d1 > 0 and point_mul(d1, (Gx, Gy)) == Q:
                            full_scan_success = True
                            break
                        # Test negative sign
                        d2 = int(-row[m]) % N
                        if d2 > 0 and point_mul(d2, (Gx, Gy)) == Q:
                            full_scan_success = True
                            break
                        # Test normalized by column m+1 if non-zero
                        last_c = int(row[m+1])
                        if last_c != 0 and last_c % N != 0:
                            try:
                                inv_last = inv_mod((-last_c) % N, N)
                                d3 = (int(row[m]) * inv_last) % N
                                if d3 > 0 and point_mul(d3, (Gx, Gy)) == Q:
                                    full_scan_success = True
                                    break
                            except Exception:
                                pass
                                
                    rec = {
                        'experiment_id': exp_id,
                        'seed': seed,
                        'leaked_bits': l,
                        'signature_count': m,
                        'lattice_dimension': dim,
                        'log2_det': round(log2_det, 4),
                        'log2_v_norm': round(log2_v_norm, 4),
                        'log2_gh': round(log2_gh, 4),
                        'log2_gh_stirling': round(log2_gh_stirling, 4),
                        'gap': round(gap, 4),
                        'v_in_lattice': v_in_lattice,
                        'success': success,
                        'target_in_basis': target_in_basis,
                        'target_norm_rank': target_norm_rank if target_norm_rank is not None else 'N/A',
                        'target_row_index': target_row_index if target_row_index is not None else 'N/A',
                        'full_scan_success': full_scan_success,
                        'candidate_count': len(candidates),
                        'runtime_seconds': round(runtime, 4),
                        'status': 'OK',
                        'git_commit': GIT_COMMIT,
                        'fpylll_version': FPYLLL_VERSION
                    }
                    writer.writerow(rec)
                    f_csv.flush()
                    results.append(rec)
                    
                mean_gap = sum(cell_gaps) / len(cell_gaps)
                print(f"  [+] Cell l={l}, m={m}: Mean Gap = {mean_gap:+.2f} bits | Success = {cell_successes}/10 | Target Found = {cell_target_found}/10")
                
    print(f"\n[*] All D2 & D3 records written to {out_csv}")
    return results

if __name__ == '__main__':
    run_d2_and_d3()

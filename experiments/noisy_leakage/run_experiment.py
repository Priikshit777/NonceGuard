"""
experiments/noisy_leakage/run_experiment.py: Controlled Noisy Nonce Leakage Experiments.

Executes a reproducible, deterministic experimental study evaluating key recovery
across 4 calibrated noise profiles:
1. Zero-Noise Baseline (rho = 0.00, sigma = 0.0)
2. Low-Noise Simulation (rho = 0.25, sigma = 2.5)
3. Moderate-Noise Simulation (rho = 0.50, sigma = 5.0)
4. High-Noise Simulation (rho = 1.00, sigma = 10.0)

Results are recorded in:
- experiments/noisy_leakage/results/noisy_leakage_runs.csv
- experiments/noisy_leakage/results/noisy_leakage_summary.csv

Strictly isolates attack-facing data from hidden ground truth.
All key recoveries are verified against the public key ([d] * G == Q).
"""

import csv
import math
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Dict, Any

# Ensure project root in path
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from experiments.noisy_leakage.model import NoisyTimingGenerator, TimingModelConfig
from experiments.noisy_leakage.estimator import MinervaLeakageEstimator
from experiments.noisy_leakage.variable_lattice import VariableLatticeConstructor


RESULTS_DIR = PROJECT_ROOT / "experiments" / "noisy_leakage" / "results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

RUNS_CSV = RESULTS_DIR / "noisy_leakage_runs.csv"
SUMMARY_CSV = RESULTS_DIR / "noisy_leakage_summary.csv"


def compute_wilson_score_interval(successes: int, trials: int, confidence: float = 0.95) -> tuple[float, float]:
    """Calculates Wilson score interval for binomial proportions."""
    if trials == 0:
        return 0.0, 0.0
    z = 1.95996  # 95% confidence
    p_hat = successes / trials
    denom = 1.0 + (z**2) / trials
    center = (p_hat + (z**2) / (2.0 * trials)) / denom
    margin = (z * math.sqrt((p_hat * (1.0 - p_hat) / trials) + (z**2) / (4.0 * trials**2))) / denom
    return max(0.0, center - margin), min(1.0, center + margin)


def run_single_trial(
    seed: int,
    noise_sigma: float,
    iter_time: float,
    base_time: float,
    pool_size: int,
    selected_m: int,
    biased_prob: float,
    forced_lz: int,
    reduction_algo: str = "LLL"
) -> Dict[str, Any]:
    """
    Executes a single end-to-end trial under a fixed deterministic seed.
    """
    config = TimingModelConfig(
        curve_bit_width=256,
        base_time=base_time,
        iter_time=iter_time,
        noise_sigma=noise_sigma
    )
    generator = NoisyTimingGenerator(config)

    # 1. Generate pool of signatures
    dataset = generator.generate_dataset(
        count=pool_size,
        seed=seed,
        biased_nonce_prob=biased_prob,
        forced_leading_zeros=forced_lz
    )

    # 2. Estimate bounds on fastest subset (using attack-facing observations ONLY)
    estimator = MinervaLeakageEstimator(config)
    estimates = estimator.filter_and_estimate(
        dataset.observations,
        subset_size=selected_m,
        method="bayesian_posterior",
        target_confidence=0.95,
        min_leading_zeros=4
    )

    # 3. Ground-truth diagnostic check (for scientific recording only)
    accuracy = estimator.evaluate_estimation_accuracy(estimates, dataset.ground_truth)

    # 4. Construct variable-bound Kannan lattice and solve
    constructor = VariableLatticeConstructor()
    gt_nonces = [dataset.ground_truth[est.observation.index].nonce_k for est in estimates]

    solve_res = constructor.solve(
        estimates=estimates,
        public_key=dataset.public_key,
        reduction_algorithm=reduction_algo,
        ground_truth_nonces=gt_nonces,
        private_key=dataset.evaluation_private_key
    )

    est_lz_vals = [e.estimated_leading_zeros for e in estimates]

    return {
        "seed": seed,
        "noise_sigma": noise_sigma,
        "iter_time": iter_time,
        "noise_ratio": config.noise_ratio,
        "pool_size": pool_size,
        "selected_m": selected_m,
        "lattice_dim": selected_m + 2,
        "reduction_algo": reduction_algo,
        "min_est_lz": min(est_lz_vals),
        "max_est_lz": max(est_lz_vals),
        "mean_est_lz": round(sum(est_lz_vals) / len(est_lz_vals), 2),
        "bound_satisfaction_rate": accuracy.bound_satisfaction_rate,
        "mean_estimation_error": accuracy.mean_estimation_error,
        "success": solve_res.success,
        "recovery_verified": solve_res.verification_passed,
        "runtime_seconds": solve_res.runtime_seconds,
        "candidate_count": solve_res.candidate_count,
        "gh_bits": solve_res.gaussian_heuristic_bits,
        "target_norm_bits": solve_res.target_norm_bits,
        "gap_bits": solve_res.gap_bits,
        "margin_bits": solve_res.margin_bits
    }


def run_experiment_suite():
    """
    Runs the full controlled experimental matrix across calibrated noise profiles.
    """
    print("=" * 70)
    print("NONCEGUARD PHASE 3: NOISY NONCE LEAKAGE CONTROLLED EXPERIMENTS")
    print("=" * 70)
    print(f"[*] Started at: {datetime.now(timezone.utc).isoformat()}")
    print(f"[*] Results directory: {RESULTS_DIR}")
    print("-" * 70)

    # Noise conditions: sigma / iter_time
    # iter_time = 10.0 us
    iter_time = 10.0
    base_time = 1000.0

    # 4 calibrated conditions
    noise_conditions = [
        {"name": "Zero-Noise Baseline", "sigma": 0.0, "m": 40, "biased_prob": 1.0, "forced_lz": 8, "trials": 10},
        {"name": "Low Noise (rho = 0.25)", "sigma": 2.5, "m": 40, "biased_prob": 1.0, "forced_lz": 8, "trials": 10},
        {"name": "Moderate Noise (rho = 0.50)", "sigma": 5.0, "m": 42, "biased_prob": 1.0, "forced_lz": 8, "trials": 10},
        {"name": "Challenging Noise (rho = 1.00)", "sigma": 10.0, "m": 44, "biased_prob": 1.0, "forced_lz": 8, "trials": 10},
    ]

    base_seed = 9100
    all_runs: List[Dict[str, Any]] = []
    summary_rows: List[Dict[str, Any]] = []

    for cond in noise_conditions:
        c_name = cond["name"]
        sigma = cond["sigma"]
        m = cond["m"]
        b_prob = cond["biased_prob"]
        forced_lz = cond["forced_lz"]
        num_trials = cond["trials"]
        ratio = sigma / iter_time

        print(f"\n[+] Executing Condition: {c_name} (sigma={sigma}, rho={ratio:.2f}, m={m}, D={m+2}, n={num_trials})")
        
        cond_successes = 0
        cond_runtimes = []
        cond_sats = []

        for t in range(num_trials):
            trial_seed = base_seed + len(all_runs)
            run_id = f"nl_s{sigma:.1f}_m{m}_t{t:02d}"
            
            t_start = time.time()
            res = run_single_trial(
                seed=trial_seed,
                noise_sigma=sigma,
                iter_time=iter_time,
                base_time=base_time,
                pool_size=m + 10,
                selected_m=m,
                biased_prob=b_prob,
                forced_lz=forced_lz
            )
            elapsed = time.time() - t_start

            res["run_id"] = run_id
            res["condition_name"] = c_name
            all_runs.append(res)

            if res["recovery_verified"]:
                cond_successes += 1
            cond_runtimes.append(res["runtime_seconds"])
            cond_sats.append(res["bound_satisfaction_rate"])

            status_str = "SUCCESS (Verified)" if res["recovery_verified"] else "FAILURE"
            print(f"    Trial {t+1:02d}/{num_trials}: {status_str} | Runtime: {res['runtime_seconds']:.3f}s | Gap: {res['gap_bits']:+.2f}b | Bound Sat: {res['bound_satisfaction_rate']*100:.0f}%")

        succ_rate = cond_successes / num_trials
        ci_low, ci_high = compute_wilson_score_interval(cond_successes, num_trials)
        mean_rt = sum(cond_runtimes) / len(cond_runtimes)
        mean_sat = sum(cond_sats) / len(cond_sats)

        summary_rows.append({
            "condition_name": c_name,
            "noise_sigma": sigma,
            "iter_time": iter_time,
            "noise_ratio": ratio,
            "selected_m": m,
            "lattice_dim": m + 2,
            "trials": num_trials,
            "successes": cond_successes,
            "success_rate": round(succ_rate, 4),
            "wilson_ci_lower": round(ci_low, 4),
            "wilson_ci_upper": round(ci_high, 4),
            "mean_runtime_s": round(mean_rt, 4),
            "mean_bound_satisfaction_rate": round(mean_sat, 4)
        })

    # Write runs CSV
    fieldnames_runs = list(all_runs[0].keys())
    with open(RUNS_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_runs)
        writer.writeheader()
        writer.writerows(all_runs)
    print(f"\n[+] Wrote {len(all_runs)} trial records to {RUNS_CSV}")

    # Write summary CSV
    fieldnames_sum = list(summary_rows[0].keys())
    with open(SUMMARY_CSV, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames_sum)
        writer.writeheader()
        writer.writerows(summary_rows)
    print(f"[+] Wrote {len(summary_rows)} condition summaries to {SUMMARY_CSV}")

    print("\n" + "=" * 70)
    print("EXPERIMENTAL SUMMARY TABLE:")
    print("-" * 70)
    print(f"{'Condition':<30} | {'Ratio':<6} | {'m':<4} | {'Recoveries':<12} | {'Wilson 95% CI':<16} | {'Mean Sat'}")
    print("-" * 70)
    for s in summary_rows:
        ci_str = f"[{s['wilson_ci_lower']*100:.1f}%, {s['wilson_ci_upper']*100:.1f}%]"
        rec_str = f"{s['successes']}/{s['trials']} ({s['success_rate']*100:.0f}%)"
        print(f"{s['condition_name']:<30} | {s['noise_ratio']:<6.2f} | {s['selected_m']:<4} | {rec_str:<12} | {ci_str:<16} | {s['mean_bound_satisfaction_rate']*100:.1f}%")
    print("=" * 70 + "\n")


if __name__ == "__main__":
    run_experiment_suite()

"""
experiments/noisy_leakage/export_showcase_data.py: Exports Noisy Leakage Experimental Results to JSON.
"""

import csv
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
RESULTS_DIR = REPO_ROOT / "experiments" / "noisy_leakage" / "results"
PUBLIC_DATA_DIR = REPO_ROOT / "showcase" / "public" / "data"
DIST_DATA_DIR = REPO_ROOT / "showcase" / "dist" / "data"

RUNS_CSV = RESULTS_DIR / "noisy_leakage_runs.csv"
SUMMARY_CSV = RESULTS_DIR / "noisy_leakage_summary.csv"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def export():
    if not SUMMARY_CSV.exists() or not RUNS_CSV.exists():
        print("[-] Results CSVs missing, run run_experiment.py first.")
        return

    runs_sha = sha256_file(RUNS_CSV)
    summary_sha = sha256_file(SUMMARY_CSV)

    with open(SUMMARY_CSV, "r", encoding="utf-8") as f:
        summary_rows = list(csv.DictReader(f))

    with open(RUNS_CSV, "r", encoding="utf-8") as f:
        runs_rows = list(csv.DictReader(f))

    # Convert numeric fields
    for s in summary_rows:
        s["noise_sigma"] = float(s["noise_sigma"])
        s["iter_time"] = float(s["iter_time"])
        s["noise_ratio"] = float(s["noise_ratio"])
        s["selected_m"] = int(s["selected_m"])
        s["lattice_dim"] = int(s["lattice_dim"])
        s["trials"] = int(s["trials"])
        s["successes"] = int(s["successes"])
        s["success_rate"] = float(s["success_rate"])
        s["wilson_ci_lower"] = float(s["wilson_ci_lower"])
        s["wilson_ci_upper"] = float(s["wilson_ci_upper"])
        s["mean_runtime_s"] = float(s["mean_runtime_s"])
        s["mean_bound_satisfaction_rate"] = float(s["mean_bound_satisfaction_rate"])

    # Sample distribution points for interactive timing distribution visualizer
    # Simulated timing points for B in [246, 248, 250, 252, 254, 256] across noise levels
    timing_points = []
    base_t = 1000.0
    iter_t = 10.0
    import random
    rng = random.Random(42)
    for b in [248, 250, 252, 254, 256]:
        for _ in range(15):
            t_pure = base_t + iter_t * b
            t_low = t_pure + rng.gauss(0, 2.5)
            t_med = t_pure + rng.gauss(0, 5.0)
            t_high = t_pure + rng.gauss(0, 10.0)
            timing_points.append({
                "true_bit_length": b,
                "leading_zeros": 256 - b,
                "pure_time": t_pure,
                "time_low_noise": round(t_low, 1),
                "time_med_noise": round(t_med, 1),
                "time_high_noise": round(t_high, 1)
            })

    output = {
        "metadata": {
            "dataset_name": "Phase 3: Minerva-Inspired Noisy Leakage Pilot",
            "reference_paper": "Jančár et al., 'Minerva: The Curse of ECDSA Nonces', TCHES 2020",
            "paper_url": "https://minerva.crocs.fi.muni.cz/",
            "source_runs_csv": "experiments/noisy_leakage/results/noisy_leakage_runs.csv",
            "source_runs_sha256": runs_sha,
            "source_summary_csv": "experiments/noisy_leakage/results/noisy_leakage_summary.csv",
            "source_summary_sha256": summary_sha,
            "total_trials": len(runs_rows),
            "generated_at_utc": datetime.now(timezone.utc).isoformat(),
            "hardware_disclosure": "Simulation study calibrated to reported timing parameters. Does NOT use or claim real hardware measurements.",
            "leakage_model": "T = base + iter_time * B + noise (Gaussian)"
        },
        "summary": summary_rows,
        "sample_runs": runs_rows[:12],
        "timing_distribution_samples": timing_points
    }

    PUBLIC_DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_public = PUBLIC_DATA_DIR / "noisy_leakage.json"
    with open(out_public, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2)
    print(f"[+] Wrote {out_public}")

    if DIST_DATA_DIR.exists():
        out_dist = DIST_DATA_DIR / "noisy_leakage.json"
        with open(out_dist, "w", encoding="utf-8") as f:
            json.dump(output, f, indent=2)
        print(f"[+] Wrote {out_dist}")


if __name__ == "__main__":
    export()

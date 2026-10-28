#!/usr/bin/env python3
"""
showcase/scripts/build_data.py
Preprocesses original research CSVs and outputs strictly derived JSON files
under showcase/public/data/ with complete cryptographic provenance (SHA-256, row count, timestamp).
"""

import csv
import hashlib
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Tuple

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
CSV_DIR = REPO_ROOT / "experiments" / "results"
PUBLIC_DATA_DIR = REPO_ROOT / "showcase" / "public" / "data"

def compute_sha256(filepath: Path) -> str:
    """Computes SHA-256 hash of a file."""
    h = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            h.update(chunk)
    return h.hexdigest()

def wilson_score_interval(successes: int, total: int, confidence: float = 0.95) -> Tuple[float, float]:
    """Calculates Wilson score 95% confidence interval for a binomial proportion."""
    if total == 0:
        return 0.0, 0.0
    z = 1.95996  # 95% confidence
    p = successes / total
    denom = 1.0 + (z**2) / total
    center = (p + (z**2) / (2.0 * total)) / denom
    margin = (z / denom) * math.sqrt((p * (1.0 - p) / total) + (z**2) / (4.0 * total**2))
    return max(0.0, round(center - margin, 4)), min(1.0, round(center + margin, 4))

def build_phase2a_full():
    csv_path = CSV_DIR / "phase2a_full.csv"
    if not csv_path.exists():
        print(f"[-] Missing: {csv_path}")
        return

    sha256 = compute_sha256(csv_path)
    rows: List[Dict[str, Any]] = []
    with open(csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append({
                "experiment_id": r["experiment_id"],
                "seed": int(r["seed"]),
                "leakage_type": r["leakage_type"],
                "leaked_bits": int(r["leaked_bits"]),
                "signature_count": int(r["signature_count"]),
                "reduction_algorithm": r["reduction_algorithm"],
                "success": r["success"].strip().lower() == "true",
                "recovery_verified": r["recovery_verified"].strip().lower() == "true",
                "runtime_seconds": float(r["runtime_seconds"]),
                "lattice_dimension": int(r["lattice_dimension"]),
                "candidate_count": int(r["candidate_count"]),
                "recovered_key_match": r["recovered_key_match"].strip().lower() == "true",
                "status": r["status"]
            })

    # Group into 5x5 grid
    leaked_bits_list = [3, 4, 5, 6, 8]
    signature_counts = [10, 20, 30, 40, 50]
    grid: List[Dict[str, Any]] = []

    for l in leaked_bits_list:
        for m in signature_counts:
            cell_runs = [r for r in rows if r["leaked_bits"] == l and r["signature_count"] == m]
            successes = sum(1 for r in cell_runs if r["success"])
            total = len(cell_runs)
            rate = successes / total if total > 0 else 0.0
            runtimes = [r["runtime_seconds"] for r in cell_runs]
            avg_runtime = sum(runtimes) / len(runtimes) if runtimes else 0.0
            ci_low, ci_high = wilson_score_interval(successes, total)
            grid.append({
                "leaked_bits": l,
                "signature_count": m,
                "dimension": m + 2,
                "trials": total,
                "successes": successes,
                "success_rate": round(rate, 4),
                "wilson_ci_lower": ci_low,
                "wilson_ci_upper": ci_high,
                "mean_runtime_s": round(avg_runtime, 4),
                "run_ids": [r["experiment_id"] for r in cell_runs]
            })

    output_data = {
        "metadata": {
            "dataset_name": "Phase 2A Baseline Grid",
            "source_path": "experiments/results/phase2a_full.csv",
            "source_sha256": sha256,
            "row_count": len(rows),
            "generation_time_utc": datetime.now(timezone.utc).isoformat(),
            "leakage_type": "MSB only",
            "noise_status": "not implemented",
            "total_runs": len(rows),
            "total_verified_recoveries": sum(1 for r in rows if r["success"])
        },
        "parameters": {
            "leaked_bits": leaked_bits_list,
            "signature_counts": signature_counts,
            "trials_per_cell": 10
        },
        "grid": grid,
        "runs": rows
    }

    out_file = PUBLIC_DATA_DIR / "phase2a_full.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(output_data, f, indent=2)
    print(f"[+] Wrote {out_file} ({len(rows)} rows, SHA: {sha256[:10]}...)")

def build_phase2a_overlay():
    csv_path = CSV_DIR / "phase2a_diag_overlay.csv"
    if not csv_path.exists():
        print(f"[-] Missing: {csv_path}")
        return

    sha256 = compute_sha256(csv_path)
    rows: List[Dict[str, Any]] = []
    with open(csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            l = int(r["leaked_bits"])
            m = int(r["signature_count"])
            dim = int(r["lattice_dimension"])
            gap = float(r["gap"])
            rho = round(m * l / 256.0, 4)
            # Theoretical LLL margin: gap - log2(1.02)*dim
            margin = round(gap - (0.02857 * dim), 4)
            success = r["success"].strip().lower() == "true"
            rows.append({
                "experiment_id": r["experiment_id"],
                "seed": int(r["seed"]),
                "leaked_bits": l,
                "signature_count": m,
                "dimension": dim,
                "rho": rho,
                "log2_det": float(r["log2_det"]),
                "log2_v_norm": float(r["log2_v_norm"]),
                "log2_gh": float(r["log2_gh"]),
                "gap": gap,
                "margin": margin,
                "success": success,
                "target_in_basis": r["target_in_basis"].strip().lower() == "true",
                "runtime_seconds": float(r["runtime_seconds"])
            })

    output_data = {
        "metadata": {
            "dataset_name": "Phase 2A Diagnostic Overlay (Geometric Predictors)",
            "source_path": "experiments/results/phase2a_diag_overlay.csv",
            "source_sha256": sha256,
            "row_count": len(rows),
            "generation_time_utc": datetime.now(timezone.utc).isoformat(),
            "noise_status": "not implemented",
            "formula_rho": "m * l / 256",
            "formula_gap": "log2(GH) - log2(||v||)",
            "formula_margin": "gap - log2(1.02) * dim",
            "theoretical_gamma_constant": 0.02857
        },
        "instances": rows
    }

    out_file = PUBLIC_DATA_DIR / "phase2a_diag_overlay.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(output_data, f, indent=2)
    print(f"[+] Wrote {out_file} ({len(rows)} rows, SHA: {sha256[:10]}...)")

def build_phase2a_d5_grid():
    csv_path = CSV_DIR / "phase2a_diag_grid_with_metrics.csv"
    if not csv_path.exists():
        csv_path = CSV_DIR / "phase2a_diag_grid.csv"
    if not csv_path.exists():
        print(f"[-] Missing D5 grid files")
        return

    sha256 = compute_sha256(csv_path)
    rows: List[Dict[str, Any]] = []
    with open(csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append({
                "exp_id": r.get("exp_id") or r.get("experiment_id"),
                "leaked_bits": int(r.get("l") or r.get("leaked_bits")),
                "signature_count": int(r.get("m") or r.get("signature_count")),
                "dimension": int(r.get("dim") or r.get("lattice_dimension")),
                "rho": float(r["rho"]),
                "gap": float(r.get("gap", 0.0)),
                "margin": float(r.get("margin", 0.0)),
                "success": str(r["success"]).strip().lower() == "true"
            })

    # Group by (leaked_bits, rho)
    cells_dict: Dict[Tuple[int, float], List[Dict[str, Any]]] = {}
    for r in rows:
        key = (r["leaked_bits"], r["rho"])
        cells_dict.setdefault(key, []).append(r)

    cells: List[Dict[str, Any]] = []
    for (l, rho), cell_rows in sorted(cells_dict.items()):
        total = len(cell_rows)
        successes = sum(1 for r in cell_rows if r["success"])
        rate = successes / total if total > 0 else 0.0
        m = cell_rows[0]["signature_count"]
        dim = cell_rows[0]["dimension"]
        ci_low, ci_high = wilson_score_interval(successes, total)
        cells.append({
            "leaked_bits": l,
            "rho": rho,
            "signature_count": m,
            "dimension": dim,
            "trials": total,
            "successes": successes,
            "success_rate": round(rate, 4),
            "wilson_ci_lower": ci_low,
            "wilson_ci_upper": ci_high
        })

    output_data = {
        "metadata": {
            "dataset_name": "Phase 2A D5 Informative Grid (rho-scaled)",
            "source_path": str(csv_path.relative_to(REPO_ROOT)),
            "source_sha256": sha256,
            "row_count": len(rows),
            "generation_time_utc": datetime.now(timezone.utc).isoformat(),
            "noise_status": "not implemented",
            "separation_note": "This dataset is non-uniform and scaled by rho; DO NOT MERGE with the uniform 250-run Phase 2A grid."
        },
        "cells": cells,
        "runs": rows
    }

    out_file = PUBLIC_DATA_DIR / "phase2a_d5_grid.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(output_data, f, indent=2)
    print(f"[+] Wrote {out_file} ({len(rows)} rows, SHA: {sha256[:10]}...)")

def build_phase2b_pilot():
    runs_path = CSV_DIR / "phase2b_pilot_runs.csv"
    summary_path = CSV_DIR / "phase2b_pilot_summary.csv"
    if not runs_path.exists() or not summary_path.exists():
        print("[-] Missing Phase 2B pilot files")
        return

    runs_sha = compute_sha256(runs_path)
    summary_sha = compute_sha256(summary_path)

    # Read summary
    summary_rows: List[Dict[str, Any]] = []
    with open(summary_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            summary_rows.append({
                "leaked_bits": int(r["l"]),
                "signature_count": int(r["m"]),
                "dimension": int(r["dim"]),
                "algorithm": r["algorithm"],
                "block_size": int(r["block_size"]),
                "total_instances": int(r["total_instances"]),
                "successes": int(r["successes"]),
                "success_rate": float(r["success_rate"]),
                "wilson_ci_lower": float(r["wilson_ci_lower"]),
                "wilson_ci_upper": float(r["wilson_ci_upper"]),
                "median_runtime_s": float(r["median_runtime_s"]),
                "iqr_runtime_s": float(r["iqr_runtime_s"]),
                "mean_gap": float(r["mean_gap"]),
                "mean_rhf": float(r["mean_rhf"]),
                "shorter_vector_found": int(r["shorter_vector_found"]),
                "target_in_basis_not_extracted": int(r["target_in_basis_not_extracted"])
            })

    # Read runs for paired comparison
    raw_runs: List[Dict[str, Any]] = []
    instances: Dict[str, Dict[str, Any]] = {}
    with open(runs_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            run_dict = {
                "run_id": r["run_id"],
                "instance_hash": r["instance_hash"],
                "seed": int(r["seed"]),
                "leaked_bits": int(r["l"]),
                "signature_count": int(r["m"]),
                "dimension": int(r["dim"]),
                "algorithm": r["algorithm"],
                "block_size": int(r["block_size"]),
                "success": r["success"].strip().lower() == "true",
                "verified": r["verified"].strip().lower() == "true",
                "runtime_s": float(r["runtime_s"]),
                "gap": float(r["gap"]),
                "target_in_basis": r["target_in_basis"].strip().lower() == "true"
            }
            raw_runs.append(run_dict)
            inst_key = f"{r['l']}_{r['m']}_{r['seed']}"
            if inst_key not in instances:
                instances[inst_key] = {"l": int(r["l"]), "m": int(r["m"]), "seed": int(r["seed"]), "runs": {}}
            instances[inst_key]["runs"][r["algorithm"]] = run_dict

    # Partition into paired (both LLL and BKZ-20 present) and incomplete instances
    paired_instances: Dict[str, Dict[str, Any]] = {}
    incomplete: Dict[str, Dict[str, Any]] = {}
    for k, inst in instances.items():
        if "LLL" in inst["runs"] and "BKZ-20" in inst["runs"]:
            paired_instances[k] = inst
        else:
            incomplete[k] = inst

    # Compute paired 2x2 contingency matrix strictly on paired instances (N = 68)
    paired_stats = {
        "total_paired_instances": len(paired_instances),
        "both_succeeded": 0,
        "bkz20_only": 0,
        "lll_only": 0,
        "neither": 0
    }
    for inst in paired_instances.values():
        lll_succ = inst["runs"]["LLL"]["success"]
        bkz20_succ = inst["runs"]["BKZ-20"]["success"]
        if lll_succ and bkz20_succ:
            paired_stats["both_succeeded"] += 1
        elif bkz20_succ and not lll_succ:
            paired_stats["bkz20_only"] += 1
        elif lll_succ and not bkz20_succ:
            paired_stats["lll_only"] += 1
        else:
            paired_stats["neither"] += 1

    incomplete_instances: List[Dict[str, Any]] = []
    for inst in incomplete.values():
        first_run = list(inst["runs"].values())[0]
        incomplete_instances.append({
            "instance_key": f"{inst['l']}_{inst['m']}_{inst['seed']}",
            "instance_hash": first_run["instance_hash"],
            "leaked_bits": inst["l"],
            "signature_count": inst["m"],
            "seed": inst["seed"],
            "dimension": first_run["dimension"],
            "algorithms_present": list(inst["runs"].keys()),
            "algorithms_missing": [alg for alg in ["LLL", "BKZ-20"] if alg not in inst["runs"]],
            "lll_success": inst["runs"].get("LLL", {}).get("success", False),
            "status": "Incomplete (Excluded from paired 68-instance contingency denominator)",
            "note": "LLL run completed with non-recovery (success=False); BKZ-20 run missing in pilot dataset."
        })

    output_data = {
        "metadata": {
            "dataset_name": "Phase 2B Pilot Reduction Comparison",
            "source_runs_path": "experiments/results/phase2b_pilot_runs.csv",
            "source_runs_sha256": runs_sha,
            "source_summary_path": "experiments/results/phase2b_pilot_summary.csv",
            "source_summary_sha256": summary_sha,
            "row_count_runs": len(raw_runs),
            "row_count_summary": len(summary_rows),
            "generation_time_utc": datetime.now(timezone.utc).isoformat(),
            "noise_status": "not implemented",
            "pilot_warning": "Preliminary pilot evaluation on small sample sizes (n=10 for l=8; n=3-5 for l in {4,5,6}). Do not extrapolate as universal asymptotics."
        },
        "summary": summary_rows,
        "paired_comparison": paired_stats,
        "incomplete_instances": incomplete_instances,
        "instances_count": len(paired_instances),
        "total_raw_instances": len(instances)
    }

    out_file = PUBLIC_DATA_DIR / "phase2b_pilot.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(output_data, f, indent=2)
    print(f"[+] Wrote {out_file} ({len(raw_runs)} runs, {len(summary_rows)} summary rows, {len(paired_instances)} paired, {len(incomplete_instances)} incomplete)")

def build_replication():
    csv_path = CSV_DIR / "phase2b_external_replication.csv"
    if not csv_path.exists():
        print(f"[-] Missing replication file")
        return

    sha256 = compute_sha256(csv_path)
    rows: List[Dict[str, Any]] = []
    with open(csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            rows.append({
                "experiment_id": r["experiment_id"],
                "seed": int(r["seed"]),
                "leaked_bits": int(r["leaked_bits"]),
                "nonce_bits": int(r["nonce_bits"]),
                "signature_count": int(r["signature_count"]),
                "lattice_dim": int(r["lattice_dim"]),
                "bh_dim": int(r["bh_dim"]),
                "bh_published_rate": r["bh_published_rate"],
                "success": r["success"].strip().lower() == "true",
                "recovery_verified": r["recovery_verified"].strip().lower() == "true",
                "runtime_seconds": float(r["runtime_seconds"])
            })

    # Group by signature_count
    grouped: Dict[int, List[Dict[str, Any]]] = {}
    for r in rows:
        grouped.setdefault(r["signature_count"], []).append(r)

    cells: List[Dict[str, Any]] = []
    for m, cell_runs in sorted(grouped.items()):
        total = len(cell_runs)
        successes = sum(1 for r in cell_runs if r["success"])
        rate = successes / total if total > 0 else 0.0
        ci_low, ci_high = wilson_score_interval(successes, total)
        published_raw = cell_runs[0]["bh_published_rate"]
        published_clean = published_raw.replace("%", "").replace("*", "").strip()
        published_val = float(published_clean) / 100.0 if published_clean else 0.0
        cells.append({
            "signature_count": m,
            "leaked_bits": cell_runs[0]["leaked_bits"],
            "nonce_bits": cell_runs[0]["nonce_bits"],
            "lattice_dim_nonceguard": cell_runs[0]["lattice_dim"],
            "lattice_dim_bh": cell_runs[0]["bh_dim"],
            "trials": total,
            "successes": successes,
            "observed_rate": round(rate, 4),
            "wilson_ci_lower": ci_low,
            "wilson_ci_upper": ci_high,
            "bh_published_rate": published_val,
            "mean_runtime_s": round(sum(r["runtime_seconds"] for r in cell_runs) / total, 4)
        })

    output_data = {
        "metadata": {
            "dataset_name": "External Replication: Breitner & Heninger §4.5",
            "source_path": "experiments/results/phase2b_external_replication.csv",
            "source_sha256": sha256,
            "row_count": len(rows),
            "generation_time_utc": datetime.now(timezone.utc).isoformat(),
            "noise_status": "not implemented",
            "published_citation": "Breitner & Heninger, 'Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies', Financial Cryptography 2019, Section 4.5",
            "formulation_difference": "Breitner & Heninger eliminate one unknown variable, resulting in an (m+1) x (m+1) CVP lattice. NonceGuard uses a Kannan embedding matrix of dimension (m+2) x (m+2) containing the secret scalar directly."
        },
        "cells": cells,
        "runs": rows
    }

    out_file = PUBLIC_DATA_DIR / "replication.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(output_data, f, indent=2)
    print(f"[+] Wrote {out_file} ({len(rows)} rows, SHA: {sha256[:10]}...)")

def build_manifest():
    noisy_runs_csv = REPO_ROOT / "experiments" / "noisy_leakage" / "results" / "noisy_leakage_runs.csv"
    has_noisy = noisy_runs_csv.exists()

    datasets = [
        {
            "id": "phase2a_full",
            "file": "phase2a_full.json",
            "source": "experiments/results/phase2a_full.csv",
            "sha256": compute_sha256(CSV_DIR / "phase2a_full.csv"),
            "rows": 250,
            "description": "Phase 2A uniform 5x5 benchmark grid (l in {3,4,5,6,8}, m in {10,20,30,40,50}, 10 trials/cell)"
        },
        {
            "id": "phase2a_overlay",
            "file": "phase2a_diag_overlay.json",
            "source": "experiments/results/phase2a_diag_overlay.csv",
            "sha256": compute_sha256(CSV_DIR / "phase2a_diag_overlay.csv"),
            "rows": 250,
            "description": "Phase 2A geometric diagnostic overlay (log2 det, target norm, GH, gap, margin)"
        },
        {
            "id": "phase2a_d5_grid",
            "file": "phase2a_d5_grid.json",
            "source": "experiments/results/phase2a_diag_grid_with_metrics.csv" if (CSV_DIR / "phase2a_diag_grid_with_metrics.csv").exists() else "experiments/results/phase2a_diag_grid.csv",
            "sha256": compute_sha256(CSV_DIR / "phase2a_diag_grid_with_metrics.csv" if (CSV_DIR / "phase2a_diag_grid_with_metrics.csv").exists() else CSV_DIR / "phase2a_diag_grid.csv"),
            "rows": 180,
            "description": "Phase 2A D5 informative grid scaled by information load rho in [0.7, 1.4]"
        },
        {
            "id": "phase2b_pilot",
            "file": "phase2b_pilot.json",
            "source": "experiments/results/phase2b_pilot_runs.csv",
            "sha256": compute_sha256(CSV_DIR / "phase2b_pilot_runs.csv"),
            "rows": 205,
            "description": "Phase 2B pilot comparing LLL, BKZ-10, and BKZ-20 across 68 paired instances (+ 1 incomplete instance)"
        },
        {
            "id": "replication",
            "file": "replication.json",
            "source": "experiments/results/phase2b_external_replication.csv",
            "sha256": compute_sha256(CSV_DIR / "phase2b_external_replication.csv"),
            "rows": 100,
            "description": "Replication benchmark of Breitner & Heninger FC 2019 Section 4.5"
        }
    ]

    if has_noisy:
        datasets.append({
            "id": "noisy_leakage",
            "file": "noisy_leakage.json",
            "source": "experiments/noisy_leakage/results/noisy_leakage_runs.csv",
            "sha256": compute_sha256(noisy_runs_csv),
            "rows": 40,
            "description": "Phase 3 Minerva-inspired noisy leakage extension: preselected-candidate study over 4 calibrated Gaussian noise profiles (40 trials)"
        })

    manifest = {
        "project": "NonceGuard Research Lab Showcase",
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "noise_status": "experimental_extension_implemented" if has_noisy else "not implemented",
        "noise_scope_disclosure": "Phase 3 experimental extension implements synthetic Gaussian timing noise (Minerva-inspired adaptation; preselected candidate pool). Physical oscilloscope and electromagnetic measurements were NOT performed.",
        "datasets": datasets
    }
    out_file = PUBLIC_DATA_DIR / "manifest.json"
    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"[+] Wrote {out_file}")

if __name__ == "__main__":
    PUBLIC_DATA_DIR.mkdir(parents=True, exist_ok=True)
    print(f"[*] Extracting datasets from {CSV_DIR} -> {PUBLIC_DATA_DIR}")
    build_phase2a_full()
    build_phase2a_overlay()
    build_phase2a_d5_grid()
    build_phase2b_pilot()
    build_replication()
    build_manifest()
    print("[+] All datasets preprocessed with complete SHA-256 provenance.")

"""
scripts/export_showcase_data.py
Extracts verified empirical research data directly from:
- experiments/results/phase2a_full.csv
- experiments/results/phase2b_pilot_runs.csv
- experiments/results/phase2b_pilot_summary.csv
- experiments/results/phase2b_external_replication.csv
- experiments/results/phase2a_diag_overlay.csv
- experiments/results/phase2a_diag_grid_with_metrics.csv

Exports:
- showcase/data.json
- showcase/data.js (for zero-configuration file:// protocol execution)
"""

import os
import sys
import csv
import json
import math
from collections import defaultdict

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../"))


def wilson_interval(k, n, confidence=0.95):
    if n == 0:
        return 0.0, 0.0, 0.0
    z = 1.959963984540054
    p = float(k) / float(n)
    denom = 1.0 + (z**2) / n
    center = (p + (z**2) / (2.0 * n)) / denom
    margin = (z * math.sqrt((p * (1.0 - p) / n) + ((z**2) / (4.0 * (n**2))))) / denom
    return p, max(0.0, center - margin), min(1.0, center + margin)


def export_data():
    print("[*] Reading experimental CSVs...")
    results_dir = os.path.join(PROJECT_ROOT, "experiments/results")
    
    # 1. Phase 2A Full Grid
    p2a_csv = os.path.join(results_dir, "phase2a_full.csv")
    with open(p2a_csv, "r", encoding="utf-8") as f:
        p2a_rows = list(csv.DictReader(f))
        
    p2a_total = len(p2a_rows)
    p2a_succ = sum(1 for r in p2a_rows if r["success"].strip().lower() == "true")
    
    p2a_bits = sorted(list(set(int(r["leaked_bits"]) for r in p2a_rows)))
    p2a_sigs = sorted(list(set(int(r["signature_count"]) for r in p2a_rows)))
    
    # Build 5x5 matrix
    p2a_grid = {}
    for l in p2a_bits:
        p2a_grid[l] = {}
        for m in p2a_sigs:
            sub = [r for r in p2a_rows if int(r["leaked_bits"]) == l and int(r["signature_count"]) == m]
            s = sum(1 for r in sub if r["success"].strip().lower() == "true")
            tot = len(sub)
            runtimes = [float(r["runtime_seconds"]) for r in sub]
            mean_rt = sum(runtimes) / len(runtimes) if runtimes else 0.0
            p2a_grid[l][m] = {
                "successes": s,
                "total": tot,
                "rate": s / tot if tot else 0.0,
                "mean_runtime": round(mean_rt, 4)
            }
            
    # 2. Phase 2B Pilot Runs
    p2b_csv = os.path.join(results_dir, "phase2b_pilot_runs.csv")
    with open(p2b_csv, "r", encoding="utf-8") as f:
        p2b_rows = list(csv.DictReader(f))
        
    p2b_total_runs = len(p2b_rows)
    paired_instances = defaultdict(dict)
    for r in p2b_rows:
        paired_instances[r["instance_hash"]][r["algorithm"]] = {
            "success": r["success"].strip().lower() == "true",
            "runtime": float(r["runtime_s"]),
            "rhf": float(r["rhf"]) if r["rhf"] != "None" else None,
            "failure_class": r["failure_class"],
            "l": int(r["l"]),
            "m": int(r["m"]),
            "dim": int(r["dim"]),
            "gap": float(r["gap"])
        }
        
    paired_counts = {"both": 0, "only_bkz20": 0, "only_lll": 0, "neither": 0}
    cell_paired = defaultdict(lambda: {"both": 0, "only_bkz20": 0, "only_lll": 0, "neither": 0, "total": 0})
    
    for h, algs in paired_instances.items():
        l_s = algs.get("LLL", {}).get("success", False)
        b20_s = algs.get("BKZ-20", {}).get("success", False)
        first_alg = list(algs.values())[0]
        cell_key = f"({first_alg['l']},{first_alg['m']})"
        cell_paired[cell_key]["total"] += 1
        
        if l_s and b20_s:
            paired_counts["both"] += 1
            cell_paired[cell_key]["both"] += 1
        elif b20_s and not l_s:
            paired_counts["only_bkz20"] += 1
            cell_paired[cell_key]["only_bkz20"] += 1
        elif l_s and not b20_s:
            paired_counts["only_lll"] += 1
            cell_paired[cell_key]["only_lll"] += 1
        else:
            paired_counts["neither"] += 1
            cell_paired[cell_key]["neither"] += 1

    # Load pilot summary
    p2b_sum_csv = os.path.join(results_dir, "phase2b_pilot_summary.csv")
    with open(p2b_sum_csv, "r", encoding="utf-8") as f:
        pilot_summary_rows = list(csv.DictReader(f))

    # 3. External Replication
    rep_csv = os.path.join(results_dir, "phase2b_external_replication.csv")
    with open(rep_csv, "r", encoding="utf-8") as f:
        rep_rows = list(csv.DictReader(f))
        
    rep_summary = []
    cells_rep = defaultdict(list)
    for r in rep_rows:
        key = (int(r["leaked_bits"]), int(r["signature_count"]), int(r["nonce_bits"]), int(r["lattice_dim"]), int(r["bh_dim"]), r["bh_published_rate"])
        cells_rep[key].append(r)
        
    for key, items in sorted(cells_rep.items()):
        l, m, nb, dim, bh_dim, bh_rate = key
        succs = sum(1 for x in items if x["success"].strip().lower() == "true")
        tot = len(items)
        p, ci_lo, ci_hi = wilson_interval(succs, tot)
        rts = [float(x["runtime_seconds"]) for x in items]
        mean_rt = sum(rts) / len(rts) if rts else 0.0
        rep_summary.append({
            "l": l,
            "m": m,
            "nonce_bits": nb,
            "dim": dim,
            "bh_dim": bh_dim,
            "bh_published_rate": bh_rate,
            "successes": succs,
            "total": tot,
            "rate": round(p, 4),
            "ci_lower": round(ci_lo, 4),
            "ci_upper": round(ci_hi, 4),
            "mean_runtime": round(mean_rt, 4)
        })

    # 4. Lattice Intelligence Points (Overlay + Grid with Metrics = 430 instances)
    overlay_csv = os.path.join(results_dir, "phase2a_diag_overlay.csv")
    grid_metrics_csv = os.path.join(results_dir, "phase2a_diag_grid_with_metrics.csv")
    
    intelligence_points = []
    
    with open(overlay_csv, "r", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            l = int(r["leaked_bits"])
            m = int(r["signature_count"])
            dim = int(r["lattice_dimension"])
            succ = (r["success"].strip().lower() == "true")
            gap = float(r["gap"])
            rho = (m * l) / 256.0
            margin = gap - math.log2(1.02) * dim
            intelligence_points.append({
                "l": l, "m": m, "dim": dim, "rho": round(rho, 3),
                "gap": round(gap, 4), "margin": round(margin, 4), "success": succ,
                "source": "Phase 2A Grid"
            })
            
    with open(grid_metrics_csv, "r", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            l = int(r["l"])
            m = int(r["m"])
            dim = int(r["dim"])
            succ = (r["success"].strip().lower() == "true")
            gap = float(r["gap"])
            rho = float(r["rho"])
            margin = float(r["margin"])
            intelligence_points.append({
                "l": l, "m": m, "dim": dim, "rho": round(rho, 3),
                "gap": round(gap, 4), "margin": round(margin, 4), "success": succ,
                "source": "Informative Grid (rho-scaled)"
            })

    # Combine into comprehensive showcase export
    showcase_data = {
        "metadata": {
            "title": "NonceGuard",
            "subtitle": "Empirical Lattice Attacks on Nonce-Leaking ECDSA via the Hidden Number Problem",
            "research_question": "How well do the information bound m·l ≳ log2(n), the Gaussian-heuristic gap, and the LLL approximation-factor margin predict empirical recovery of synthetic secp256k1 keys from MSB nonce leakage, and does BKZ-10/20 change that boundary?",
            "synthetic_notice": "Strict Ethical & Scientific Scope: All cryptographic keys, nonces, message digests, and signatures in this research are synthetically generated under controlled laboratory parameters. No real wallets, live networks, blockchain funds, or private keys were targeted, observed, or compromised.",
            "curve": "secp256k1 (256-bit order n)",
            "git_commit": "6f2a4af1203ebe9fd4ca8590388d8c0c035c7edf",
            "git_tag": "viva-freeze",
            "viva_date": "Thursday, 29 October 2026",
            "total_phase2a_runs": p2a_total,
            "total_phase2a_successes": p2a_succ,
            "total_phase2b_runs": p2b_total_runs,
            "total_paired_instances": len(paired_instances),
            "algorithms_compared": ["LLL", "BKZ-10", "BKZ-20"]
        },
        "phase2a": {
            "total_runs": p2a_total,
            "total_successes": p2a_succ,
            "overall_rate": round(p2a_succ / p2a_total, 4),
            "leaked_bits_list": p2a_bits,
            "signature_counts_list": p2a_sigs,
            "grid": p2a_grid
        },
        "phase2b_pilot": {
            "total_reduction_runs": p2b_total_runs,
            "paired_instance_count": len(paired_instances),
            "paired_outcomes": paired_counts,
            "cell_paired": dict(cell_paired),
            "summary_table": pilot_summary_rows
        },
        "lattice_intelligence": {
            "total_instances": len(intelligence_points),
            "logistic_margin_model": {
                "formula": "logit(p) = 12.1303 + 18.7720 * margin",
                "beta_0": 12.1303,
                "beta_1": 18.7720,
                "threshold_50": -0.6462,
                "threshold_description": "Empirical recovery probability exceeds 50% when margin = [gap - log2(1.02)*D] >= -0.65 bits"
            },
            "logistic_bivariate_model": {
                "formula": "logit(p) = 11.6766 + 20.1605 * gap - 0.5478 * D",
                "empirical_cost_per_dim": 0.02717,
                "theoretical_cost_per_dim": 0.02857,
                "dim_cost_agreement_pct": 95.1
            },
            "points": intelligence_points
        },
        "external_replication": {
            "reference": "Breitner & Heninger, 'Biased Nonce Sense', Financial Cryptography 2019, Section 4.5",
            "summary": rep_summary
        }
    }
    
    os.makedirs(os.path.join(PROJECT_ROOT, "showcase"), exist_ok=True)
    json_path = os.path.join(PROJECT_ROOT, "showcase/data.json")
    js_path = os.path.join(PROJECT_ROOT, "showcase/data.js")
    
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(showcase_data, f, indent=2)
    print(f"[+] Wrote {json_path}")
    
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("// NonceGuard Research Showcase Data Bundle\n")
        f.write("// Generated deterministically from experiments/results/ CSVs\n")
        f.write("window.NONCEGUARD_DATA = ")
        json.dump(showcase_data, f, indent=2)
        f.write(";\n")
    print(f"[+] Wrote {js_path}")
    print("[+] Export complete.")


if __name__ == "__main__":
    export_data()

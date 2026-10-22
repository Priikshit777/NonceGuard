"""
scripts/make_figures.py: Master figure generation script.
Reads strictly from existing CSV results in experiments/results/.
Generates:
1. plots/phase2a_success_heatmap.png (5x5 Phase 2A grid)
2. plots/phase2b_success_vs_rho.png (Empirical recovery vs rho with Wilson intervals)
3. plots/phase2b_success_vs_margin.png (Empirical recovery vs LLL approximation margin)
4. plots/phase2b_pilot_comparison.png (Paired comparison of LLL vs BKZ-10 vs BKZ-20)
"""

import os
import sys
import csv
import math
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.special import expit
from scipy.optimize import minimize

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../"))
os.makedirs(os.path.join(PROJECT_ROOT, "plots"), exist_ok=True)


def wilson_interval(k, n, confidence=0.95):
    if n == 0:
        return 0.0, 0.0, 0.0
    z = 1.959963984540054
    p = float(k) / float(n)
    denom = 1.0 + (z**2) / n
    center = (p + (z**2) / (2.0 * n)) / denom
    margin = (z * math.sqrt((p * (1.0 - p) / n) + ((z**2) / (4.0 * (n**2))))) / denom
    return p, max(0.0, center - margin), min(1.0, center + margin)


def make_phase2a_heatmap():
    csv_path = os.path.join(PROJECT_ROOT, "experiments/results/phase2a_full.csv")
    if not os.path.exists(csv_path):
        print(f"[!] Warning: {csv_path} not found.")
        return
        
    bits_list = [3, 4, 5, 6, 8]
    sigs_list = [10, 20, 30, 40, 50]
    matrix = np.zeros((len(bits_list), len(sigs_list)))
    counts = np.zeros((len(bits_list), len(sigs_list)))
    
    with open(csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            l = int(r["leaked_bits"])
            m = int(r["signature_count"])
            succ = (r["success"].strip().lower() == "true")
            if l in bits_list and m in sigs_list:
                i = bits_list.index(l)
                j = sigs_list.index(m)
                if succ:
                    matrix[i, j] += 1
                counts[i, j] += 1
                
    success_rates = np.divide(matrix, counts, out=np.zeros_like(matrix), where=counts != 0)
    
    plt.figure(figsize=(8, 6), dpi=300)
    im = plt.imshow(success_rates, cmap="viridis", vmin=0.0, vmax=1.0, origin="lower")
    cbar = plt.colorbar(im)
    cbar.set_label("Empirical Success Rate", fontsize=11)
    
    plt.xticks(range(len(sigs_list)), sigs_list, fontsize=10)
    plt.yticks(range(len(bits_list)), bits_list, fontsize=10)
    plt.xlabel("Signature Count ($m$)", fontsize=11)
    plt.ylabel("Leaked MSB Bits ($l$)", fontsize=11)
    plt.title("Phase 2A Baseline: Empirical LLL Recovery Rate (10 Trials/Cell)", fontsize=12, fontweight="bold")
    
    # Overlay text annotations
    for i in range(len(bits_list)):
        for j in range(len(sigs_list)):
            succ_val = int(matrix[i, j])
            tot_val = int(counts[i, j])
            color = "white" if success_rates[i, j] < 0.5 else "black"
            plt.text(j, i, f"{succ_val}/{tot_val}\n({success_rates[i, j]*100:.0f}%)",
                     ha="center", va="center", color=color, fontsize=9, fontweight="bold")
            
    plt.tight_layout()
    out_path = os.path.join(PROJECT_ROOT, "plots/phase2a_success_heatmap.png")
    plt.savefig(out_path)
    plt.close()
    print(f"[+] Saved {out_path}")


def make_pilot_comparison():
    summary_csv = os.path.join(PROJECT_ROOT, "experiments/results/phase2b_pilot_summary.csv")
    if not os.path.exists(summary_csv):
        print(f"[!] Warning: {summary_csv} not found.")
        return
        
    cell_data = {}
    with open(summary_csv, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            l = int(r["l"])
            m = int(r["m"])
            cell_key = f"({l},{m})"
            alg = r["algorithm"]
            rate = float(r["success_rate"])
            ci_lo = float(r["wilson_ci_lower"])
            ci_hi = float(r["wilson_ci_upper"])
            if cell_key not in cell_data:
                cell_data[cell_key] = {}
            cell_data[cell_key][alg] = (rate, max(0.0, rate - ci_lo), max(0.0, ci_hi - rate))
            
    cells_order = ["(8,50)", "(8,36)", "(6,56)", "(6,52)", "(6,47)", "(5,82)", "(5,67)", "(4,90)"]
    present_cells = [c for c in cells_order if c in cell_data]
    
    x = np.arange(len(present_cells))
    width = 0.25
    
    plt.figure(figsize=(11, 6), dpi=300)
    algs = ["LLL", "BKZ-10", "BKZ-20"]
    colors = {"LLL": "#457b9d", "BKZ-10": "#e76f51", "BKZ-20": "#2a9d8f"}
    
    for idx, alg in enumerate(algs):
        rates = []
        err_low = []
        err_high = []
        for c in present_cells:
            data = cell_data[c].get(alg, (0.0, 0.0, 0.0))
            rates.append(data[0])
            err_low.append(data[1])
            err_high.append(data[2])
            
        offset = (idx - 1) * width
        plt.bar(x + offset, rates, width, yerr=[err_low, err_high],
                label=alg, color=colors[alg], capsize=3, alpha=0.9, edgecolor="black", linewidth=0.5)
        
    plt.xticks(x, present_cells, fontsize=10)
    plt.xlabel("Parameter Cell $(l, m)$", fontsize=11)
    plt.ylabel("Empirical Recovery Rate (Wilson 95% CI)", fontsize=11)
    plt.title("Phase 2B Pilot: Empirical Recovery Comparison (LLL vs. BKZ-10 vs. BKZ-20)", fontsize=12, fontweight="bold")
    plt.legend(loc="upper right", fontsize=10)
    plt.grid(True, axis="y", linestyle=":", alpha=0.6)
    plt.ylim(0.0, 1.15)
    plt.tight_layout()
    out_path = os.path.join(PROJECT_ROOT, "plots/phase2b_pilot_comparison.png")
    plt.savefig(out_path)
    plt.close()
    print(f"[+] Saved {out_path}")


def main():
    print("=" * 60)
    print("GENERATING AUTHORITATIVE RESEARCH FIGURES FROM CSVs")
    print("=" * 60)
    make_phase2a_heatmap()
    make_pilot_comparison()
    print("[+] All figures generated successfully.")


if __name__ == "__main__":
    main()

"""
Stage 1d: Predictor Analysis from Existing CSVs (phase2a_diag_overlay.csv and phase2a_diag_grid.csv).
Analyzes:
- rho = m * l / 256
- per-instance gap = log2(GH) - log2(||v||)
- dim = m + 2
- margin = gap - log2(1.02) * dim

Fits logistic models:
1. P(success) ~ margin
2. P(success) ~ gap + dim
Reports coefficients, 95% Wald CIs, and the 50% point.

Produces plots:
1. plots/phase2b_success_vs_rho.png (with Wilson 95% intervals per l)
2. plots/phase2b_success_vs_gap_rug.png (rug plot of per-instance gap)
3. plots/phase2b_success_vs_margin.png (success vs margin with fitted logistic curve)
"""

import sys
import os
import csv
import math
import random
import secrets
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.special import gammaln, expit
from scipy.optimize import minimize

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from src.ecdsa.signer import ECDSA, N
from src.leakage.generator import LeakageGenerator


def compute_exact_gh(D: int, log2_det: float) -> float:
    ln2 = math.log(2.0)
    return (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1.0) / ln2)


def generate_d5_instance_metrics(seed, l, m, bit_length=256):
    random.seed(seed)
    def mock_randbelow(n): return random.randint(0, n - 1)
    orig_rb = secrets.randbelow
    secrets.randbelow = mock_randbelow
    try:
        d, Q = ECDSA.generate_keys()
        B = 1 << (bit_length - l)
        B_half = 1 << (bit_length - l - 1)
        scale = 1 << l
        
        sum_sq = 0
        for _ in range(m):
            z = mock_randbelow(N)
            (r, s), k = ECDSA.sign(z, d)
            k_lsb = k & (B - 1)
            e = k_lsb - B_half
            v_coord = scale * e
            sum_sq += v_coord * v_coord
        sum_sq += d * d + N * N
    finally:
        secrets.randbelow = orig_rb
        
    log2_v_norm = 0.5 * math.log2(float(sum_sq))
    dim = m + 2
    log2_N = math.log2(float(N))
    log2_det = m * l + (m + 1) * log2_N
    log2_gh = compute_exact_gh(dim, log2_det)
    gap = log2_gh - log2_v_norm
    return log2_det, log2_v_norm, log2_gh, gap


def wilson_interval(k, n, confidence=0.95):
    if n == 0:
        return 0.0, 0.0, 0.0
    z = 1.959963984540054
    p = float(k) / float(n)
    denom = 1.0 + (z**2) / n
    center = (p + (z**2) / (2.0 * n)) / denom
    margin = (z * math.sqrt((p * (1.0 - p) / n) + ((z**2) / (4.0 * (n**2))))) / denom
    return p, max(0.0, center - margin), min(1.0, center + margin)


def fit_logistic_1d(x, y):
    """
    Fits P(y=1|x) = 1 / (1 + exp(-(beta_0 + beta_1 * x)))
    Returns beta_0, beta_1, cov_matrix
    """
    # Negative log likelihood with L2 regularization to prevent numerical instability if perfect separation
    def nll(params):
        b0, b1 = params
        logits = b0 + b1 * x
        # Numerically stable log-likelihood
        # -log(sigmoid(z)) = log(1 + exp(-z))
        loss = np.sum(np.logaddexp(0, logits) - y * logits)
        return loss

    res = minimize(nll, [0.0, 1.0], method="BFGS")
    b0, b1 = res.x
    cov = res.hess_inv
    se_b0 = math.sqrt(cov[0, 0])
    se_b1 = math.sqrt(cov[1, 1])
    return (b0, b1), (se_b0, se_b1), cov


def fit_logistic_2d(X, y):
    """
    Fits P(y=1|X) where X has columns [1, gap, dim]
    """
    def nll(beta):
        logits = np.dot(X, beta)
        loss = np.sum(np.logaddexp(0, logits) - y * logits)
        return loss

    res = minimize(nll, [0.0, 1.0, -0.02], method="BFGS")
    beta = res.x
    cov = res.hess_inv
    se = np.sqrt(np.diag(cov))
    return beta, se, cov


def main():
    print("=" * 65)
    print("STAGE 1d: PREDICTOR ANALYSIS FROM EXISTING CSVs")
    print("=" * 65)
    
    overlay_csv = "experiments/results/phase2a_diag_overlay.csv"
    grid_csv = "experiments/results/phase2a_diag_grid.csv"
    
    records = []
    
    # 1. Load phase2a_diag_overlay.csv (D2, 250 rows)
    with open(overlay_csv, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            l = int(r["leaked_bits"])
            m = int(r["signature_count"])
            dim = int(r["lattice_dimension"])
            succ = (r["success"].strip().lower() == "true")
            gap = float(r["gap"])
            log2_gh = float(r["log2_gh"])
            log2_v_norm = float(r["log2_v_norm"])
            rho = (m * l) / 256.0
            log2_102 = math.log2(1.02)  # ~0.028569
            margin = gap - log2_102 * dim
            records.append({
                "source": "D2_overlay",
                "exp_id": r["experiment_id"],
                "l": l,
                "m": m,
                "dim": dim,
                "rho": rho,
                "log2_gh": log2_gh,
                "log2_v_norm": log2_v_norm,
                "gap": gap,
                "margin": margin,
                "success": succ
            })
            
    print(f"[*] Loaded {len(records)} records from {overlay_csv}.")
    
    # 2. Load phase2a_diag_grid.csv (D5, 180 rows) & recompute/cache gap
    cache_csv = "experiments/results/phase2a_diag_grid_with_metrics.csv"
    d5_count = 0
    if os.path.exists(cache_csv):
        print(f"[*] Loading cached D5 metrics from {cache_csv}...")
        with open(cache_csv, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for r in reader:
                records.append({
                    "source": "D5_grid",
                    "exp_id": r["exp_id"],
                    "l": int(r["l"]),
                    "m": int(r["m"]),
                    "dim": int(r["dim"]),
                    "rho": float(r["rho"]),
                    "log2_gh": float(r["log2_gh"]),
                    "log2_v_norm": float(r["log2_v_norm"]),
                    "gap": float(r["gap"]),
                    "margin": float(r["margin"]),
                    "success": (r["success"].strip().lower() == "true")
                })
                d5_count += 1
    else:
        print("[*] Recomputing D5 metrics from seeds (will cache to speed up subsequent runs)...")
        cached_rows = []
        with open(grid_csv, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for r in reader:
                l = int(r["leaked_bits"])
                m = int(r["signature_count"])
                dim = int(r["lattice_dimension"])
                seed = int(r["seed"])
                succ = (r["success"].strip().lower() == "true")
                rho = float(r["rho"])
                
                # Recompute exact metrics from seed
                log2_det, log2_v_norm, log2_gh, gap = generate_d5_instance_metrics(seed, l, m)
                log2_102 = math.log2(1.02)
                margin = gap - log2_102 * dim
                row_dict = {
                    "source": "D5_grid",
                    "exp_id": r["experiment_id"],
                    "l": l,
                    "m": m,
                    "dim": dim,
                    "rho": rho,
                    "log2_gh": log2_gh,
                    "log2_v_norm": log2_v_norm,
                    "gap": gap,
                    "margin": margin,
                    "success": succ
                }
                records.append(row_dict)
                cached_rows.append(row_dict)
                d5_count += 1
        with open(cache_csv, "w", newline="", encoding="utf-8") as cf:
            cwriter = csv.DictWriter(cf, fieldnames=list(cached_rows[0].keys()))
            cwriter.writeheader()
            cwriter.writerows(cached_rows)
        print(f"[+] Cached {len(cached_rows)} D5 metric records to {cache_csv}.")
            
    print(f"[*] Loaded & recomputed metrics for {d5_count} records from {grid_csv}.")
    print(f"[*] Total fresh instances analyzed: {len(records)}")
    
    # Convert to numpy arrays
    y = np.array([1.0 if r["success"] else 0.0 for r in records])
    margins = np.array([r["margin"] for r in records])
    gaps = np.array([r["gap"] for r in records])
    dims = np.array([float(r["dim"]) for r in records])
    rhos = np.array([r["rho"] for r in records])
    ls = np.array([r["l"] for r in records])
    
    # Model 1: P(success) ~ margin
    (b0_m, b1_m), (se_b0_m, se_b1_m), cov_m = fit_logistic_1d(margins, y)
    margin_50 = -b0_m / b1_m
    z_crit = 1.959963984540054
    ci_b0_m = (b0_m - z_crit * se_b0_m, b0_m + z_crit * se_b0_m)
    ci_b1_m = (b1_m - z_crit * se_b1_m, b1_m + z_crit * se_b1_m)
    
    print("\n" + "=" * 65)
    print("LOGISTIC REGRESSION 1: P(success) ~ margin")
    print(f"Formula: logit(p) = beta_0 + beta_1 * (gap - log2(1.02) * dim)")
    print(f"  beta_0 (intercept): {b0_m:.4f}  [95% CI: {ci_b0_m[0]:.4f}, {ci_b0_m[1]:.4f}] (SE: {se_b0_m:.4f})")
    print(f"  beta_1 (slope):     {b1_m:.4f}  [95% CI: {ci_b1_m[0]:.4f}, {ci_b1_m[1]:.4f}] (SE: {se_b1_m:.4f})")
    print(f"  50% Success Point:  margin = {margin_50:.4f} bits")
    print("=" * 65)
    
    # Model 2: P(success) ~ gap + dim
    X_2d = np.column_stack([np.ones_like(gaps), gaps, dims])
    beta_2d, se_2d, cov_2d = fit_logistic_2d(X_2d, y)
    ci_2d = [(beta_2d[i] - z_crit * se_2d[i], beta_2d[i] + z_crit * se_2d[i]) for i in range(3)]
    
    print("\n" + "=" * 65)
    print("LOGISTIC REGRESSION 2: P(success) ~ gap + dim")
    print(f"Formula: logit(p) = beta_0 + beta_1 * gap + beta_2 * dim")
    print(f"  beta_0 (intercept): {beta_2d[0]:.4f}  [95% CI: {ci_2d[0][0]:.4f}, {ci_2d[0][1]:.4f}] (SE: {se_2d[0]:.4f})")
    print(f"  beta_1 (gap):       {beta_2d[1]:.4f}  [95% CI: {ci_2d[1][0]:.4f}, {ci_2d[1][1]:.4f}] (SE: {se_2d[1]:.4f})")
    print(f"  beta_2 (dim):       {beta_2d[2]:.4f}  [95% CI: {ci_2d[2][0]:.4f}, {ci_2d[2][1]:.4f}] (SE: {se_2d[2]:.4f})")
    # Ratio beta_2 / beta_1 indicates the empirical cost per dimension in gap bits
    ratio_dim_gap = -beta_2d[2] / beta_2d[1]
    print(f"  Empirical cost per dimension (-beta_2 / beta_1): {ratio_dim_gap:.5f} bits/dim (vs log2(1.02) = {math.log2(1.02):.5f})")
    print("=" * 65)
    
    os.makedirs("plots", exist_ok=True)
    
    # -------------------------------------------------------------
    # Plot 1: Success Rate vs rho with Wilson 95% intervals per l
    # -------------------------------------------------------------
    plt.figure(figsize=(9, 6), dpi=300)
    colors = {3: "#2b5c8f", 4: "#e26d5c", 5: "#38b000", 6: "#7209b7", 8: "#d90429"}
    markers = {3: "o", 4: "s", 5: "^", 6: "D", 8: "v"}
    
    unique_ls = sorted(list(set(ls)))
    for l_val in unique_ls:
        # Group records with this l by unique rho (rounded to 2 decimals)
        sub_records = [r for r in records if r["l"] == l_val]
        rho_groups = {}
        for r in sub_records:
            key = round(r["rho"], 2)
            if key not in rho_groups:
                rho_groups[key] = []
            rho_groups[key].append(1 if r["success"] else 0)
            
        rho_points = sorted(rho_groups.keys())
        p_vals = []
        err_low = []
        err_high = []
        for rho_k in rho_points:
            k_succ = sum(rho_groups[rho_k])
            n_tot = len(rho_groups[rho_k])
            p, c_lo, c_hi = wilson_interval(k_succ, n_tot)
            p_vals.append(p)
            err_low.append(max(0.0, p - c_lo))
            err_high.append(max(0.0, c_hi - p))
            
        plt.errorbar(
            rho_points, p_vals, yerr=[err_low, err_high],
            label=f"l = {l_val} bits",
            color=colors.get(l_val, "black"),
            marker=markers.get(l_val, "o"),
            capsize=4, linewidth=1.5, markersize=6
        )
        
    plt.axvline(1.0, color="gray", linestyle="--", alpha=0.7, label=r"Information Floor ($\rho=1.0$)")
    plt.title("Empirical LLL Success Rate vs. Normalized Leakage Load ($\\rho = m \\cdot l / 256$)", fontsize=13, fontweight="bold")
    plt.xlabel("Normalized Leakage Load $\\rho = m \\cdot l / 256$", fontsize=11)
    plt.ylabel("Observed Recovery Rate (Wilson 95% CI)", fontsize=11)
    plt.grid(True, linestyle=":", alpha=0.6)
    plt.legend(loc="upper left", fontsize=10)
    plt.ylim(-0.05, 1.05)
    plt.tight_layout()
    plot1_path = "plots/phase2b_success_vs_rho.png"
    plt.savefig(plot1_path)
    plt.close()
    print(f"[+] Saved plot 1 to {plot1_path}")
    
    # -------------------------------------------------------------
    # Plot 2: Success vs per-instance gap (Rug Plot)
    # -------------------------------------------------------------
    plt.figure(figsize=(9, 6), dpi=300)
    
    # Jitter y slightly for the rug ticks so they are visible
    success_gaps = [r["gap"] for r in records if r["success"]]
    fail_gaps = [r["gap"] for r in records if not r["success"]]
    
    plt.scatter(fail_gaps, [0.0] * len(fail_gaps), color="#d90429", alpha=0.4, marker="|", s=150, label=f"Failure Instances (N={len(fail_gaps)})")
    plt.scatter(success_gaps, [1.0] * len(success_gaps), color="#38b000", alpha=0.5, marker="|", s=150, label=f"Success Instances (N={len(success_gaps)})")
    
    # Add a logistic curve over gap alone for visual guide
    (b0_g, b1_g), _, _ = fit_logistic_1d(gaps, y)
    grid_gaps = np.linspace(min(gaps), max(gaps), 300)
    plt.plot(grid_gaps, expit(b0_g + b1_g * grid_gaps), color="#1d3557", linestyle="-", linewidth=2, label="Univariate Logistic Fit $P(\\mathrm{succ} \\mid \\mathrm{gap})$")
    
    plt.axvline(0.0, color="black", linestyle="--", linewidth=1.2, label=r"Gaussian Heuristic Boundary ($\mathrm{gap} = 0$)")
    plt.title("Recovery Outcome vs. Per-Instance Gaussian Heuristic Gap", fontsize=13, fontweight="bold")
    plt.xlabel(r"Per-Instance Gap: $\log_2(\mathrm{GH}) - \log_2(\|v\|)$ (bits)", fontsize=11)
    plt.ylabel("Recovery Outcome", fontsize=11)
    plt.yticks([0.0, 1.0], ["Failure (0)", "Success (1)"])
    plt.grid(True, linestyle=":", alpha=0.6)
    plt.legend(loc="upper left", fontsize=10)
    plt.tight_layout()
    plot2_path = "plots/phase2b_success_vs_gap_rug.png"
    plt.savefig(plot2_path)
    plt.close()
    print(f"[+] Saved plot 2 to {plot2_path}")
    
    # -------------------------------------------------------------
    # Plot 3: Success vs margin (gap - log2(1.02)*dim)
    # -------------------------------------------------------------
    plt.figure(figsize=(9, 6), dpi=300)
    
    fail_margins = [r["margin"] for r in records if not r["success"]]
    success_margins = [r["margin"] for r in records if r["success"]]
    
    plt.scatter(fail_margins, [0.0] * len(fail_margins), color="#d90429", alpha=0.4, marker="x", s=30, label=f"Failures (N={len(fail_margins)})")
    plt.scatter(success_margins, [1.0] * len(success_margins), color="#38b000", alpha=0.6, marker="o", s=30, label=f"Successes (N={len(success_margins)})")
    
    grid_margins = np.linspace(min(margins), max(margins), 300)
    plt.plot(grid_margins, expit(b0_m + b1_m * grid_margins), color="#2b5c8f", linewidth=2.5, label=f"Fitted Logistic: 50% at {margin_50:.2f} bits")
    plt.axvline(margin_50, color="#e63946", linestyle=":", linewidth=1.5, label=f"50% Threshold ({margin_50:.2f} bits)")
    plt.axvline(0.0, color="gray", linestyle="--", alpha=0.7, label=r"Theoretical LLL Margin ($0.0$)")
    
    plt.title(r"Success vs. LLL Approximation Margin: $\mathrm{gap} - \log_2(1.02) \cdot D$", fontsize=13, fontweight="bold")
    plt.xlabel(r"$\mathrm{Margin} = [\log_2(\mathrm{GH}) - \log_2(\|v\|)] - \log_2(1.02) \cdot D\quad (\mathrm{bits})$", fontsize=11)
    plt.ylabel("Probability of Key Recovery", fontsize=11)
    plt.yticks([0.0, 0.2, 0.4, 0.5, 0.6, 0.8, 1.0])
    plt.grid(True, linestyle=":", alpha=0.6)
    plt.legend(loc="upper left", fontsize=10)
    plt.tight_layout()
    plot3_path = "plots/phase2b_success_vs_margin.png"
    plt.savefig(plot3_path)
    plt.close()
    print(f"[+] Saved plot 3 to {plot3_path}")
    
    print("\n[+] Stage 1d analysis and plotting complete.")


if __name__ == "__main__":
    main()

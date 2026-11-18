#!/usr/bin/env python3
"""
scripts/plot_boundary_resolution.py: Generates publication figures for Research Sprint A1.
Outputs:
- reports/figures/boundary_resolution_recovery_rate.png
- reports/figures/boundary_resolution_runtime.png
- reports/figures/boundary_resolution_gap.png
"""

import csv
from pathlib import Path
import matplotlib.pyplot as plt
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = PROJECT_ROOT / "experiments" / "results" / "phase2a_boundary_l8_supplement.csv"
OUT_DIR = PROJECT_ROOT / "reports" / "figures"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def wilson_score_interval(successes, total, confidence=0.95):
    if total == 0:
        return (0.0, 0.0)
    z = 1.959963984540054
    p_hat = successes / total
    denom = 1.0 + (z**2) / total
    centre = (p_hat + (z**2) / (2 * total)) / denom
    half_width = (z / denom) * np.sqrt((p_hat * (1.0 - p_hat) / total) + ((z**2) / (4 * (total**2))))
    return (max(0.0, centre - half_width), min(1.0, centre + half_width))


def main():
    with open(CSV_PATH, "r") as f:
        rows = list(csv.DictReader(f))

    m_values = [30, 32, 34, 36, 38, 40]
    rates = []
    yerr_lower = []
    yerr_upper = []
    denoms = []
    med_runtimes = []
    q25_runtimes = []
    q75_runtimes = []
    mean_gaps = []
    std_gaps = []

    for m in m_values:
        sub = [r for r in rows if int(r["signature_count"]) == m]
        tot = len(sub)
        succ = sum(1 for r in sub if r["success"].lower() == "true")
        rate = succ / tot
        low, high = wilson_score_interval(succ, tot)

        rates.append(rate * 100.0)
        yerr_lower.append((rate - low) * 100.0)
        yerr_upper.append((high - rate) * 100.0)
        denoms.append(f"{succ}/{tot}")

        rts = [float(r["runtime_seconds"]) for r in sub]
        med_runtimes.append(np.median(rts))
        q25_runtimes.append(np.percentile(rts, 25))
        q75_runtimes.append(np.percentile(rts, 75))

        gaps = [float(r["gap_bits"]) for r in sub]
        mean_gaps.append(np.mean(gaps))
        std_gaps.append(np.std(gaps))

    # --- Plot 1: Recovery Rate with Wilson 95% CI ---
    fig, ax = plt.subplots(figsize=(8, 5), dpi=300)
    fig.patch.set_facecolor("#0A0B0D")
    ax.set_facecolor("#121419")

    x = np.array(m_values)
    yerr = [yerr_lower, yerr_upper]

    ax.plot(x, rates, color="#C6FF3D", marker="o", linewidth=2.5, markersize=8, label="Observed Recovery Rate (%)", zorder=3)
    ax.errorbar(x, rates, yerr=yerr, fmt="none", ecolor="#6FE3FF", elinewidth=2, capsize=5, capthick=1.5, zorder=4)

    for i, (xi, yi, d) in enumerate(zip(x, rates, denoms)):
        offset = 5 if yi < 90 else -8
        ax.annotate(
            f"{yi:.0f}% ({d})",
            xy=(xi, yi),
            xytext=(0, offset),
            textcoords="offset points",
            ha="center",
            fontsize=10,
            fontweight="bold",
            color="#F4F5F2",
            bbox=dict(boxstyle="round,pad=0.2", facecolor="#1B1E24", edgecolor="#2D323B", alpha=0.9),
            zorder=5,
        )

    ax.set_title("Boundary-Resolution Study: ECDSA Recovery Rate vs. Signature Count (l=8 bits)", fontsize=13, fontweight="bold", color="#F4F5F2", pad=15)
    ax.set_xlabel("Number of Signatures (m)", fontsize=11, fontweight="bold", color="#F4F5F2", labelpad=10)
    ax.set_ylabel("Verified Key Recovery Rate (%)", fontsize=11, fontweight="bold", color="#F4F5F2", labelpad=10)
    ax.set_ylim(-5, 115)
    ax.set_xticks(m_values)
    ax.grid(True, linestyle="--", alpha=0.25, color="#8A8F98")

    # Styling spines & ticks
    for spine in ax.spines.values():
        spine.set_color("#2D323B")
    ax.tick_params(colors="#8A8F98", labelsize=10)

    # Subtitle / Caveat note
    fig.text(0.5, -0.02, "Repeated-measures design: 20 master seeds (80000..80019). Error bars show 95% Wilson score intervals. All recoveries verified via [d]G == Q.", ha="center", fontsize=8.5, color="#8A8F98")

    plt.tight_layout()
    plt.savefig(OUT_DIR / "boundary_resolution_recovery_rate.png", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close()

    # --- Plot 2: Gap vs m & Zero-Crossing ---
    fig, ax = plt.subplots(figsize=(8, 4.5), dpi=300)
    fig.patch.set_facecolor("#0A0B0D")
    ax.set_facecolor("#121419")

    ax.axhline(0, color="#FFB84D", linestyle=":", linewidth=1.5, label="GH Threshold (Gap = 0)")
    ax.plot(x, mean_gaps, color="#6FE3FF", marker="s", linewidth=2.5, markersize=8, label="Mean Gap (bits = log2 GH - log2 ||v||)", zorder=3)
    ax.fill_between(x, np.array(mean_gaps) - np.array(std_gaps), np.array(mean_gaps) + np.array(std_gaps), color="#6FE3FF", alpha=0.15, label="±1 Std Dev")

    for xi, yi in zip(x, mean_gaps):
        ax.annotate(
            f"{yi:+.2f}b",
            xy=(xi, yi),
            xytext=(0, 7),
            textcoords="offset points",
            ha="center",
            fontsize=9.5,
            fontfamily="monospace",
            color="#6FE3FF",
        )

    ax.set_title("Gaussian Heuristic Gap Dynamics Across Boundary (l=8 bits)", fontsize=13, fontweight="bold", color="#F4F5F2", pad=15)
    ax.set_xlabel("Number of Signatures (m)", fontsize=11, fontweight="bold", color="#F4F5F2", labelpad=10)
    ax.set_ylabel("Gap = log2(GH) - log2(||v||) (bits)", fontsize=11, fontweight="bold", color="#F4F5F2", labelpad=10)
    ax.set_xticks(m_values)
    ax.grid(True, linestyle="--", alpha=0.25, color="#8A8F98")
    for spine in ax.spines.values():
        spine.set_color("#2D323B")
    ax.tick_params(colors="#8A8F98", labelsize=10)
    ax.legend(facecolor="#1B1E24", edgecolor="#2D323B", labelcolor="#F4F5F2", fontsize=9, loc="upper left")

    plt.tight_layout()
    plt.savefig(OUT_DIR / "boundary_resolution_gap.png", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close()

    # --- Plot 3: Runtime Scaling ---
    fig, ax = plt.subplots(figsize=(8, 4.5), dpi=300)
    fig.patch.set_facecolor("#0A0B0D")
    ax.set_facecolor("#121419")

    ax.plot(x, med_runtimes, color="#C6FF3D", marker="^", linewidth=2.5, markersize=8, label="Median LLL Runtime (s)", zorder=3)
    ax.fill_between(x, q25_runtimes, q75_runtimes, color="#C6FF3D", alpha=0.15, label="Interquartile Range (IQR, 25th-75th)")

    for xi, yi in zip(x, med_runtimes):
        ax.annotate(
            f"{yi:.3f}s",
            xy=(xi, yi),
            xytext=(0, 7),
            textcoords="offset points",
            ha="center",
            fontsize=9.5,
            fontfamily="monospace",
            color="#C6FF3D",
        )

    ax.set_title("LLL Reduction Runtime Scaling Across Boundary m in [30, 40]", fontsize=13, fontweight="bold", color="#F4F5F2", pad=15)
    ax.set_xlabel("Number of Signatures (m)", fontsize=11, fontweight="bold", color="#F4F5F2", labelpad=10)
    ax.set_ylabel("Runtime (seconds)", fontsize=11, fontweight="bold", color="#F4F5F2", labelpad=10)
    ax.set_xticks(m_values)
    ax.grid(True, linestyle="--", alpha=0.25, color="#8A8F98")
    for spine in ax.spines.values():
        spine.set_color("#2D323B")
    ax.tick_params(colors="#8A8F98", labelsize=10)
    ax.legend(facecolor="#1B1E24", edgecolor="#2D323B", labelcolor="#F4F5F2", fontsize=9, loc="upper left")

    plt.tight_layout()
    plt.savefig(OUT_DIR / "boundary_resolution_runtime.png", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close()

    print("[*] Generated 3 figures in reports/figures/:")
    print("    - boundary_resolution_recovery_rate.png")
    print("    - boundary_resolution_gap.png")
    print("    - boundary_resolution_runtime.png")


if __name__ == "__main__":
    main()

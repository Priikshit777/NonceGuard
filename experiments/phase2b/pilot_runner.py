"""
Phase 2B Pilot Runner: Paired evaluation of LLL, BKZ-10, and BKZ-20.
Enforces killable subprocess isolation (600s per-run timeout, 3h wall-clock cap),
exact metric extraction, unimodularity checks, and strict failure classification.
"""

import os
import sys

# Ensure repository root is on sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

import json
import time
import math
import subprocess
from datetime import datetime
from collections import defaultdict

from src.ecdsa.signer import N, Gx, Gy, point_mul
from experiments.phase2b.instances import Phase2BInstance, get_existing_seeds, compute_gaussian_heuristic

GIT_COMMIT = "652087963ea2f3aca134a9f73a91491580891659"


def wilson_score_interval(k: int, n: int, confidence: float = 0.95):
    """
    Computes Wilson score confidence interval for binomial proportion.
    """
    if n == 0:
        return 0.0, 0.0
    z = 1.959963984540054  # 95% confidence
    p = k / n
    denom = 1 + z**2 / n
    center = (p + z**2 / (2 * n)) / denom
    margin = (z / denom) * math.sqrt(p * (1 - p) / n + z**2 / (4 * n**2))
    lower = max(0.0, center - margin)
    upper = min(1.0, center + margin)
    return lower, upper


def run_worker_process(args_json_str: str):
    """
    Worker function executed in a dedicated subprocess.
    Reduces the lattice with fpylll, checks unimodularity if requested,
    extracts candidates, tests EC verification, and returns JSON.
    """
    import fpylll
    from fpylll import IntegerMatrix, LLL, BKZ
    from sage.all import Matrix, ZZ

    args = json.loads(args_json_str)
    l = args["l"]
    m = args["m"]
    idx = args["idx"]
    algorithm = args["algorithm"]
    block_size = args["block_size"]
    delta = args.get("delta", 0.99)
    check_unimodularity = args.get("check_unimodularity", False)

    # Reconstruct instance
    inst = Phase2BInstance(l, m, idx)
    dim = inst.dim

    # Initialize fpylll IntegerMatrix
    B = IntegerMatrix(dim, dim)
    for i in range(dim):
        for j in range(dim):
            B[i, j] = int(inst.M_sage[i, j])

    # Initialize transformation matrices if checking unimodularity
    U_lll = IntegerMatrix.identity(dim) if check_unimodularity else None
    U_bkz = IntegerMatrix.identity(dim) if (check_unimodularity and algorithm != "LLL") else None

    t0 = time.time()
    # 1. Identical LLL preprocessing for all algorithms
    if check_unimodularity:
        LLL.reduction(B, U=U_lll, delta=delta)
    else:
        LLL.reduction(B, delta=delta)

    # 2. BKZ reduction if specified
    if algorithm in ("BKZ-10", "BKZ-20"):
        param = BKZ.Param(
            block_size=block_size,
            strategies=BKZ.DEFAULT_STRATEGY,
            flags=BKZ.AUTO_ABORT | BKZ.MAX_LOOPS,
            max_loops=8
        )
        if check_unimodularity:
            BKZ.reduction(B, param, U=U_bkz)
        else:
            BKZ.reduction(B, param)

    runtime_s = time.time() - t0

    # 3. Unimodularity validation on small instances
    if check_unimodularity:
        U_lll_sage = Matrix(ZZ, dim, dim, [U_lll[i, j] for i in range(dim) for j in range(dim)])
        B_red_sage = Matrix(ZZ, dim, dim, [B[i, j] for i in range(dim) for j in range(dim)])
        if algorithm == "LLL":
            U_total_sage = U_lll_sage
        else:
            U_bkz_sage = Matrix(ZZ, dim, dim, [U_bkz[i, j] for i in range(dim) for j in range(dim)])
            U_total_sage = U_bkz_sage * U_lll_sage

        det_U = U_total_sage.determinant()
        assert abs(det_U) == 1, f"Unimodularity failed: |det(U)| = {abs(det_U)} != 1"
        assert U_total_sage * inst.M_sage == B_red_sage, "Transformation check failed: U * M != B_red"
        # Determinant preservation: |det(B_red)| == |det(M)|
        det_B_red = B_red_sage.determinant()
        det_M = inst.M_sage.determinant()
        assert abs(det_B_red) == abs(det_M), f"Determinant preservation failed: {abs(det_B_red)} != {abs(det_M)}"

    # 4. Metric Extraction
    # Norm of b_1
    b1_norm_sq = sum(B[0, j]**2 for j in range(dim))
    log2_b1_norm = 0.5 * math.log2(float(b1_norm_sq))
    
    # Root Hermite Factor
    log2_rhf = (log2_b1_norm - (inst.log2_det / dim)) / dim
    rhf = 2.0 ** log2_rhf

    # Row norms and target presence
    row_norm_sqs = []
    target_in_basis = False
    for i in range(dim):
        row_coords = [B[i, j] for j in range(dim)]
        row_sq = sum(x * x for x in row_coords)
        row_norm_sqs.append(row_sq)
        if row_coords == inst.v_coords or row_coords == [-x for x in inst.v_coords]:
            target_in_basis = True

    # Target rank
    sorted_row_sqs = sorted(row_norm_sqs)
    target_rank = sum(1 for norm_sq in sorted_row_sqs if norm_sq < inst.v_norm_sq) + 1

    # 5. Candidate Extraction & Verification
    verified = False
    recovered_d = None

    # Standard HNP extraction (+- N in last coordinate)
    for i in range(dim):
        last_val = B[i, inst.m + 1]
        if last_val == -N:
            d_cand = B[i, inst.m] % N
            if d_cand > 0 and point_mul(d_cand, (Gx, Gy)) == inst.Q:
                verified = True
                recovered_d = d_cand
                break
        elif last_val == N:
            d_cand = (-B[i, inst.m]) % N
            if d_cand > 0 and point_mul(d_cand, (Gx, Gy)) == inst.Q:
                verified = True
                recovered_d = d_cand
                break

    # Full-basis scan across ALL rows if not yet verified
    if not verified:
        for i in range(dim):
            d_pos = B[i, inst.m] % N
            if d_pos > 0 and point_mul(d_pos, (Gx, Gy)) == inst.Q:
                verified = True
                recovered_d = d_pos
                break
            d_neg = (-B[i, inst.m]) % N
            if d_neg > 0 and point_mul(d_neg, (Gx, Gy)) == inst.Q:
                verified = True
                recovered_d = d_neg
                break

    # 6. Failure Classification
    success = verified
    if success:
        failure_class = "none"
    elif target_in_basis and not verified:
        failure_class = "target_in_basis_not_extracted"
    elif log2_b1_norm < inst.log2_target_norm:
        failure_class = "shorter_vector_found"
    else:
        failure_class = "other_error"

    result = {
        "status": "ok",
        "instance_hash": inst.instance_hash,
        "seed": inst.seed,
        "l": l,
        "m": m,
        "dim": dim,
        "algorithm": algorithm,
        "block_size": block_size,
        "delta": delta,
        "float_type": "default",
        "threads": 1,
        "success": success,
        "verified": verified,
        "failure_class": failure_class,
        "runtime_s": runtime_s,
        "log2_det": inst.log2_det,
        "log2_target_norm": inst.log2_target_norm,
        "log2_gh": inst.log2_gh,
        "gap": inst.gap,
        "log2_b1_norm": log2_b1_norm,
        "rhf": rhf,
        "target_rank": target_rank,
        "target_in_basis": target_in_basis,
        "fpylll_version": getattr(fpylll, "__version__", "unknown")
    }
    print(json.dumps(result))


def execute_reduction_job(job_spec: dict, timeout_seconds: int = 600) -> dict:
    """
    Executes a reduction job in a killable subprocess with a strict timeout.
    """
    job_spec_str = json.dumps(job_spec)
    cmd = [sys.executable, "-u", __file__, "--worker", job_spec_str]

    t0 = time.time()
    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=timeout_seconds
        )
        wall_time = time.time() - t0

        if proc.returncode != 0:
            return {
                "status": "error",
                "failure_class": "numeric_error" if "precision" in proc.stderr.lower() else "other_error",
                "runtime_s": wall_time,
                "error_msg": proc.stderr.strip()[:300]
            }

        # Parse worker JSON output
        for line in proc.stdout.splitlines():
            line = line.strip()
            if line.startswith("{") and line.endswith("}"):
                try:
                    data = json.loads(line)
                    if data.get("status") == "ok":
                        return data
                except Exception:
                    pass

        return {
            "status": "error",
            "failure_class": "other_error",
            "runtime_s": wall_time,
            "error_msg": f"Failed to parse worker stdout: {proc.stdout.strip()[:200]}"
        }

    except subprocess.TimeoutExpired:
        wall_time = time.time() - t0
        return {
            "status": "timeout",
            "failure_class": "timeout",
            "runtime_s": wall_time,
            "error_msg": f"Timeout expired after {timeout_seconds}s"
        }
    except Exception as exc:
        wall_time = time.time() - t0
        return {
            "status": "error",
            "failure_class": "other_error",
            "runtime_s": wall_time,
            "error_msg": str(exc)
        }


def run_phase2b_pilot():
    """
    Orchestrates the Phase 2B pilot across all cells and algorithms.
    """
    import fpylll
    FPYLLL_VERSION = getattr(fpylll, "__version__", "unknown")

    runs_csv_path = "experiments/results/phase2b_pilot_runs.csv"
    summary_csv_path = "experiments/results/phase2b_pilot_summary.csv"

    # Enforce safe non-destructive operation
    assert not os.path.exists(runs_csv_path), f"FATAL: {runs_csv_path} already exists! Aborting."
    assert not os.path.exists(summary_csv_path), f"FATAL: {summary_csv_path} already exists! Aborting."

    # Pilot experimental design:
    # Control cell: (8, 50) x 5 instances
    # Experimental cells: (8, 36), (6, 47), (6, 52), (6, 56), (5, 67), (5, 82), (4, 90), (4, 103) x 10 instances
    cells = [
        {"l": 8, "m": 50, "count": 5, "is_control": True},
        {"l": 8, "m": 36, "count": 10, "is_control": False},
        {"l": 6, "m": 47, "count": 10, "is_control": False},
        {"l": 6, "m": 52, "count": 10, "is_control": False},
        {"l": 6, "m": 56, "count": 10, "is_control": False},
        {"l": 5, "m": 67, "count": 10, "is_control": False},
        {"l": 5, "m": 82, "count": 10, "is_control": False},
        {"l": 4, "m": 90, "count": 10, "is_control": False},
        {"l": 4, "m": 103, "count": 10, "is_control": False},
    ]

    # Pre-verify seeds and instances
    existing_seeds = get_existing_seeds()
    print("=" * 70)
    print("NONCEGUARD PHASE 2B PILOT: LLL vs BKZ-10 vs BKZ-20")
    print(f"Git Commit: {GIT_COMMIT}")
    print(f"fpylll Version: {FPYLLL_VERSION}")
    print(f"Existing historical seeds loaded: {len(existing_seeds)}")
    print("=" * 70)

    # 1. Pre-generate and validate all shared instances
    instances_by_cell = {}
    total_instances = sum(c["count"] for c in cells)
    print(f"[*] Pre-generating {total_instances} shared instances and verifying v = C * M...")
    
    for cell in cells:
        l = cell["l"]
        m = cell["m"]
        count = cell["count"]
        inst_list = []
        for idx in range(count):
            inst = Phase2BInstance(l, m, idx, existing_seeds=existing_seeds)
            inst_list.append(inst)
        instances_by_cell[(l, m)] = inst_list

    print(f"[+] All {total_instances} instances generated and verified (100% v = C * M match).\n")

    # 2. Execution Setup
    algorithms = [
        ("LLL", 0),
        ("BKZ-10", 10),
        ("BKZ-20", 20)
    ]

    runs_data = []
    pilot_start_time = time.time()
    max_wall_clock_s = 3 * 3600  # 3 hours cap

    runs_csv_fields = [
        "run_id", "instance_hash", "seed", "l", "m", "dim", "algorithm",
        "block_size", "delta", "float_type", "threads", "success", "verified",
        "failure_class", "runtime_s", "log2_det", "log2_target_norm", "log2_gh",
        "gap", "log2_b1_norm", "rhf", "target_rank", "target_in_basis",
        "git_commit", "fpylll_version", "timestamp"
    ]

    # Run order:
    # 1. Control cell (8, 50) first to satisfy immediate verification check
    # 2. Remaining cells in ascending dimension order
    sorted_cells = [c for c in cells if c["is_control"]] + sorted(
        [c for c in cells if not c["is_control"]], key=lambda c: c["m"] + 2
    )

    unimodularity_checked_counts = defaultdict(int)

    for cell in sorted_cells:
        l = cell["l"]
        m = cell["m"]
        dim = m + 2
        is_control = cell["is_control"]
        inst_list = instances_by_cell[(l, m)]

        print(f"\n[*] Processing cell: l={l}, m={m} (dim={dim}, count={len(inst_list)}, control={is_control})...")

        for idx, inst in enumerate(inst_list):
            for algo_name, block_size in algorithms:
                elapsed_total = time.time() - pilot_start_time
                if elapsed_total > max_wall_clock_s:
                    print(f"FATAL: Total wall clock budget cap exceeded ({elapsed_total:.1f}s > {max_wall_clock_s}s)! Stopping.")
                    break

                # Unimodularity check on first 5 small instances per algorithm (D <= 60)
                check_unimod = False
                if dim <= 60 and unimodularity_checked_counts[algo_name] < 5:
                    check_unimod = True
                    unimodularity_checked_counts[algo_name] += 1

                job_spec = {
                    "l": l,
                    "m": m,
                    "idx": idx,
                    "algorithm": algo_name,
                    "block_size": block_size,
                    "delta": 0.99,
                    "check_unimodularity": check_unimod
                }

                run_id = f"p2b_{algo_name.lower().replace('-', '')}_l{l}_m{m}_i{idx:02d}"
                res = execute_reduction_job(job_spec, timeout_seconds=600)

                timestamp = datetime.utcnow().isoformat() + "Z"

                if res.get("status") == "ok":
                    # Assert instance hash matches
                    assert res["instance_hash"] == inst.instance_hash, "Instance hash mismatch across algorithms!"

                    run_entry = {
                        "run_id": run_id,
                        "instance_hash": res["instance_hash"],
                        "seed": res["seed"],
                        "l": l,
                        "m": m,
                        "dim": dim,
                        "algorithm": algo_name,
                        "block_size": block_size,
                        "delta": 0.99,
                        "float_type": res["float_type"],
                        "threads": 1,
                        "success": res["success"],
                        "verified": res["verified"],
                        "failure_class": res["failure_class"],
                        "runtime_s": round(res["runtime_s"], 4),
                        "log2_det": round(res["log2_det"], 4),
                        "log2_target_norm": round(res["log2_target_norm"], 4),
                        "log2_gh": round(res["log2_gh"], 4),
                        "gap": round(res["gap"], 4),
                        "log2_b1_norm": round(res["log2_b1_norm"], 4),
                        "rhf": round(res["rhf"], 6),
                        "target_rank": res["target_rank"],
                        "target_in_basis": res["target_in_basis"],
                        "git_commit": GIT_COMMIT,
                        "fpylll_version": FPYLLL_VERSION,
                        "timestamp": timestamp
                    }

                    # Check stop conditions
                    if res["failure_class"] == "target_in_basis_not_extracted":
                        print(f"FATAL: target_in_basis_not_extracted observed on run {run_id}! STOPPING.")
                        runs_data.append(run_entry)
                        _write_runs_and_summary(runs_data, runs_csv_path, summary_csv_path, runs_csv_fields)
                        sys.exit(1)

                else:
                    # Timeout or execution error
                    run_entry = {
                        "run_id": run_id,
                        "instance_hash": inst.instance_hash,
                        "seed": inst.seed,
                        "l": l,
                        "m": m,
                        "dim": dim,
                        "algorithm": algo_name,
                        "block_size": block_size,
                        "delta": 0.99,
                        "float_type": "default",
                        "threads": 1,
                        "success": False,
                        "verified": False,
                        "failure_class": res.get("failure_class", "other_error"),
                        "runtime_s": round(res.get("runtime_s", 600.0), 4),
                        "log2_det": round(inst.log2_det, 4),
                        "log2_target_norm": round(inst.log2_target_norm, 4),
                        "log2_gh": round(inst.log2_gh, 4),
                        "gap": round(inst.gap, 4),
                        "log2_b1_norm": "N/A",
                        "rhf": "N/A",
                        "target_rank": "N/A",
                        "target_in_basis": False,
                        "git_commit": GIT_COMMIT,
                        "fpylll_version": FPYLLL_VERSION,
                        "timestamp": timestamp
                    }

                runs_data.append(run_entry)
                status_str = "SUCC" if run_entry["success"] else f"FAIL({run_entry['failure_class']})"
                print(f"  [{algo_name}] inst {idx:02d}: {status_str} in {run_entry['runtime_s']}s (rhf={run_entry['rhf']})")

        # Check control cell acceptance condition
        if is_control:
            ctrl_runs = [r for r in runs_data if r["l"] == l and r["m"] == m]
            for a_name, _ in algorithms:
                a_succ = sum(1 for r in ctrl_runs if r["algorithm"] == a_name and r["success"])
                print(f"[*] Control cell check: {a_name} = {a_succ}/{len(inst_list)}")
                if a_succ != len(inst_list):
                    print(f"FATAL: Control cell ({l}, {m}) failed for {a_name} ({a_succ}/{len(inst_list)})! STOPPING.")
                    _write_runs_and_summary(runs_data, runs_csv_path, summary_csv_path, runs_csv_fields)
                    sys.exit(1)

    # Write output CSVs
    _write_runs_and_summary(runs_data, runs_csv_path, summary_csv_path, runs_csv_fields)
    print("\n[+] Phase 2B pilot run complete. Output files written successfully.")


def _write_runs_and_summary(runs_data, runs_csv_path, summary_csv_path, fields):
    """
    Writes runs CSV and computes aggregated summary CSV.
    """
    import csv

    # 1. Write runs CSV
    with open(runs_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        for row in runs_data:
            writer.writerow(row)

    # 2. Compute and write summary CSV
    # Group by (l, m, algorithm)
    grouped = defaultdict(list)
    for r in runs_data:
        grouped[(r["l"], r["m"], r["algorithm"])].append(r)

    summary_fields = [
        "l", "m", "dim", "algorithm", "block_size", "total_instances",
        "successes", "success_rate", "wilson_ci_lower", "wilson_ci_upper",
        "median_runtime_s", "iqr_runtime_s", "mean_gap", "mean_rhf",
        "shorter_vector_found", "target_in_basis_not_extracted",
        "timeout", "numeric_error", "other_error"
    ]

    summary_rows = []
    for (l, m, algo), row_list in sorted(grouped.items(), key=lambda x: (x[0][1], x[0][0], x[0][2])):
        dim = m + 2
        block_size = row_list[0]["block_size"]
        tot = len(row_list)
        succ = sum(1 for r in row_list if r["success"])
        rate = succ / tot if tot > 0 else 0.0
        ci_low, ci_high = wilson_score_interval(succ, tot)

        runtimes = sorted([float(r["runtime_s"]) for r in row_list])
        median_rt = runtimes[tot // 2] if tot > 0 else 0.0
        q75 = runtimes[int(0.75 * tot)] if tot > 0 else 0.0
        q25 = runtimes[int(0.25 * tot)] if tot > 0 else 0.0
        iqr_rt = q75 - q25

        mean_gap = sum(float(r["gap"]) for r in row_list) / tot

        valid_rhfs = [float(r["rhf"]) for r in row_list if r["rhf"] != "N/A"]
        mean_rhf = sum(valid_rhfs) / len(valid_rhfs) if valid_rhfs else "N/A"

        shorter_vec = sum(1 for r in row_list if r["failure_class"] == "shorter_vector_found")
        target_not_ext = sum(1 for r in row_list if r["failure_class"] == "target_in_basis_not_extracted")
        timeout_cnt = sum(1 for r in row_list if r["failure_class"] == "timeout")
        numeric_err = sum(1 for r in row_list if r["failure_class"] == "numeric_error")
        other_err = sum(1 for r in row_list if r["failure_class"] == "other_error")

        summary_rows.append({
            "l": l,
            "m": m,
            "dim": dim,
            "algorithm": algo,
            "block_size": block_size,
            "total_instances": tot,
            "successes": succ,
            "success_rate": round(rate, 4),
            "wilson_ci_lower": round(ci_low, 4),
            "wilson_ci_upper": round(ci_high, 4),
            "median_runtime_s": round(median_rt, 4),
            "iqr_runtime_s": round(iqr_rt, 4),
            "mean_gap": round(mean_gap, 4),
            "mean_rhf": round(mean_rhf, 6) if isinstance(mean_rhf, float) else "N/A",
            "shorter_vector_found": shorter_vec,
            "target_in_basis_not_extracted": target_not_ext,
            "timeout": timeout_cnt,
            "numeric_error": numeric_err,
            "other_error": other_err
        })

    with open(summary_csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=summary_fields)
        writer.writeheader()
        for row in summary_rows:
            writer.writerow(row)


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--worker":
        if len(sys.argv) > 2:
            run_worker_process(sys.argv[2])
        else:
            print(json.dumps({"status": "error", "error_msg": "Missing worker argument"}))
    else:
        run_phase2b_pilot()

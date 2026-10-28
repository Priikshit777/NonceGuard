# NonceGuard Phase 3: Noisy Nonce Leakage Research Extension

An academic research extension to **NonceGuard** evaluating the vulnerability of ECDSA (secp256k1) to noisy side-channel timing leakage in ephemeral nonce generation.

---

## 1. Principal Literature Reference

This module implements and evaluates an isolated synthetic leakage model grounded in the landmark cryptographic research:

> **Ján Jančár, Vladimír Sedláček, Petr Švenda, and Marek Sýs.**  
> *"Minerva: The Curse of ECDSA Nonces"*  
> **Transactions on Cryptographic Hardware and Embedded Systems (TCHES)**, Volume 2020, Issue 4, pp. 281–308.  
> DOI / Official Research Page: [https://minerva.crocs.fi.muni.cz/](https://minerva.crocs.fi.muni.cz/)  
> Official Artifact Repository: [https://github.com/crocs-muni/minerva](https://github.com/crocs-muni/minerva)

### Licensing and Provenance Notice
The Minerva research artifacts are released under the MIT License by the Centre for Research on Cryptography and Security (CRACS), Masaryk University. NonceGuard adapts the mathematical timing model, order-statistic / Bayesian leakage bounding concepts, and variable-bound lattice formulation for secp256k1 while maintaining an independent, verified implementation in SageMath / Python.

---

## 2. Scientific Scope & Hardware Disclosure

> [!WARNING]
> **SIMULATION DISCLOSURE:** All experiments in this module are executed against a **calibrated synthetic timing model** running in software (SageMath / Python).  
> **No physical hardware measurements**, oscilloscope voltage traces, electromagnetic probes, or smart-card/TPM captures were conducted or used.  
> The private keys, messages, and nonces are generated synthetically under fixed random seeds for academic evaluation of lattice reduction performance under noise.

---

## 3. Directory Structure

```
experiments/noisy_leakage/
├── README.md                     # Research overview and reproduction guide (this document)
├── METHODOLOGY.md                # Mathematical derivations, HNP formulation & lattice algebra
├── IMPLEMENTATION_PLAN.md        # Initial safety audit, phase roadmap, and technical design
├── IMPLEMENTATION_REPORT.md      # Empirical benchmarks, parameter choices, and threats to validity
├── model.py                      # Synthetic noisy timing generator (Minerva timing model)
├── estimator.py                  # Leakage estimation and variable bound assignment
├── variable_lattice.py           # Variable-bound Kannan lattice builder and verified solver
├── run_experiment.py             # 40-trial empirical benchmark suite across 4 noise profiles
├── export_showcase_data.py       # Exporter for React + Vite interactive dashboard
└── results/
    ├── noisy_leakage_runs.csv    # Individual trial records (40 rows)
    └── noisy_leakage_summary.csv # Aggregated statistical summary across noise conditions
```

---

## 4. Key Experimental Findings

The module evaluated **40 independent synthetic trials** (10 per noise profile) on secp256k1 using FPLLL-backed LLL reduction in SageMath:

| Noise Condition | Noise Ratio ($\rho = \sigma / \text{iter}$) | Lattice Sigs ($m$) | Candidate Pool ($N_{\text{pool}}$) | Lattice Dim ($m+2$) | Verified Key Recoveries | Wilson 95% CI | Mean LLL Runtime | Mean Bound Sat. |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Zero-Noise Baseline** | $\rho = 0.00$ ($\sigma = 0.0\,\mu\text{s}$) | 40 | 50 | 42 | **10 / 10 (100%)** | $[72.2\%, 100\%]$ | 0.243 s | 100.0% |
| **Low Noise** | $\rho = 0.25$ ($\sigma = 2.5\,\mu\text{s}$) | 40 | 50 | 42 | **10 / 10 (100%)** | $[72.2\%, 100\%]$ | 0.183 s | 99.8% |
| **Moderate Noise** | $\rho = 0.50$ ($\sigma = 5.0\,\mu\text{s}$) | 42 | 52 | 44 | **10 / 10 (100%)** | $[72.2\%, 100\%]$ | 0.207 s | 99.8% |
| **Challenging Noise** | $\rho = 1.00$ ($\sigma = 10.0\,\mu\text{s}$) | 44 | 54 | 46 | **6 / 10 (60%)** | $[31.3\%, 83.2\%]$ | 1.095 s | 99.6% |

### Key Observations:
1. **Preselected-Candidate Protocol Notice:** The experiment evaluates lattice recovery on preselected candidate pools of $N_{\text{pool}} = 50\text{--}54$ signatures per trial (2,060 total across 40 trials) generated with short nonces ($k < 2^{248}$, true leading zeros $l \ge 8$) and observed under synthetic Gaussian timing noise, selecting the fastest $m = 40\text{--}44$ for lattice reduction. **An unconstrained collection of thousands of random signatures was neither simulated nor experimentally measured.**
2. **Prior Distribution Mismatch:** The Bayesian estimator uses an unconstrained geometric prior $P(B = b) = 2^{b-257}$ over all bit lengths, whereas the generated candidate pool contains only short nonces ($B \le 248$). Under noise, this mismatch pulls the posterior toward larger bit lengths, causing the estimator to assign conservative bounds ($\bar{l} \approx 6.8$ bits).
3. **Information Deficit at $\rho = 1.00$:** Under challenging noise ($\sigma = \text{iter\_time} = 10\,\mu\text{s}$), the 4 failed trials were caused by **negative reduction margins** ($\text{margin} < 0$ bits) resulting from conservative leakage bound estimation, not bound violations (8/10 trials maintained 100% bound satisfaction). Note that reduction margins are heuristic expectations, not mathematical guarantees of recovery.
4. **Cryptographic Ground Truth Isolation:** True private keys and ground-truth nonces are strictly quarantined. The solver receives only $(r_i, s_i, z_i, Q, T_i)$ and inferred bounds $(t_i, B_i, W_i)$. Every recovered candidate $d_{\text{cand}}$ is verified against public key $Q = [d_{\text{cand}}] G$.

---

## 5. Quick Start & Reproduction

### Prerequisites
- **SageMath 10.x** (with `fplll` lattice reduction library).
- Python 3.11+ environment inside Sage (`sage -python`).

### Run the Empirical Experiment Suite (40 Trials)
```bash
# Execute the 40-trial empirical experiment across all 4 noise profiles
sage -python experiments/noisy_leakage/run_experiment.py
```
Output files are saved to `experiments/noisy_leakage/results/noisy_leakage_runs.csv` and `noisy_leakage_summary.csv`.

### Run Automated Unit and Integration Tests (10/10 Passing)
```bash
# Run isolated noisy leakage test suite
sage -python -m pytest tests/test_noisy_leakage.py -v
```

### Run Full Regression Suite (All 22 Tests Passing)
```bash
# Run complete NonceGuard regression test suite (12 baseline + 10 noisy leakage)
sage -python -m pytest tests/
```

### Launch the Interactive Showcase Dashboard
```bash
# Launch the static local server (strictly loopback 127.0.0.1:8000)
python3 showcase/serve.py --no-browser --port 8000
```
Navigate to Tab 8: **"Noisy Leakage — Experimental"** in your browser.

---

## 6. Detailed Documentation Links
- [METHODOLOGY.md](METHODOLOGY.md): Mathematical formulations, timing model derivations, variable-bound Kannan embedding, and public key verification protocol.
- [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md): Experimental parameter choices, empirical analysis, threats to validity, comparison with Minerva benchmarks, and open questions.
- [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md): Initial safety audit, Git preservation strategy, and phased development roadmap.

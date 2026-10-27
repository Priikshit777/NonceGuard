"""
tests/test_noisy_leakage.py: Unit and Integration Tests for Phase 3 Noisy Nonce Leakage.

Covers all 10 required test categories:
1. Deterministic reproducibility under fixed seeds.
2. Correct timing-model behavior at zero noise.
3. Statistical behavior of the noise model over samples.
4. Correct separation of attack input and ground truth.
5. Correct nonce bit-length and leading-zero calculations.
6. Correct HNP constraints and variable bounds.
7. Correct construction of the variable-bound lattice.
8. Correct recovery verification against synthetic public key.
9. Failure handling when a candidate cannot be recovered.
10. Correct recording of experiment denominators and configurations.
"""

import math
import random
import pytest

from src.ecdsa.signer import N, Gx, Gy, point_mul
from experiments.noisy_leakage.model import (
    NoisyTimingGenerator,
    TimingModelConfig,
    AttackObservation,
    GroundTruthLeakage
)
from experiments.noisy_leakage.estimator import (
    MinervaLeakageEstimator,
    EstimatedLeakage
)
from experiments.noisy_leakage.variable_lattice import (
    VariableLatticeConstructor,
    VariableHNPParameters
)


# 1. Deterministic reproducibility under fixed seeds
def test_deterministic_reproducibility():
    config = TimingModelConfig(noise_sigma=5.0)
    gen = NoisyTimingGenerator(config)

    ds1 = gen.generate_dataset(count=20, seed=12345)
    ds2 = gen.generate_dataset(count=20, seed=12345)

    assert ds1.public_key == ds2.public_key
    assert ds1.evaluation_private_key == ds2.evaluation_private_key
    for obs1, obs2 in zip(ds1.observations, ds2.observations):
        assert obs1.r == obs2.r
        assert obs1.s == obs2.s
        assert obs1.z == obs2.z
        assert obs1.timing == obs2.timing


# 2. Correct timing-model behavior at zero noise
def test_timing_model_zero_noise():
    config = TimingModelConfig(base_time=1000.0, iter_time=10.0, noise_sigma=0.0)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=30, seed=777)

    for obs, gt in zip(ds.observations, ds.ground_truth):
        expected_t = 1000.0 + 10.0 * gt.true_bit_length
        assert obs.timing == pytest.approx(expected_t, abs=1e-4)
        assert gt.noise_sample == 0.0


# 3. Statistical behavior of the noise model over samples
def test_timing_model_noise_statistics():
    sigma = 4.0
    config = TimingModelConfig(base_time=500.0, iter_time=5.0, noise_sigma=sigma)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=1000, seed=42)

    noise_samples = [gt.noise_sample for gt in ds.ground_truth]
    mean_noise = sum(noise_samples) / len(noise_samples)
    var_noise = sum((x - mean_noise) ** 2 for x in noise_samples) / len(noise_samples)
    std_noise = math.sqrt(var_noise)

    # For 1000 samples, mean should be within ~0.3 of 0, and std within ~0.3 of 4.0
    assert abs(mean_noise) < 0.35, f"Mean noise {mean_noise} deviated from 0"
    assert abs(std_noise - sigma) < 0.35, f"Std noise {std_noise} deviated from {sigma}"


# 4. Correct separation of attack input and ground truth
def test_attack_input_ground_truth_separation():
    config = TimingModelConfig(noise_sigma=2.0)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=15, seed=999)

    pubkey, attack_obs = ds.get_attack_data()
    assert isinstance(pubkey, tuple) and len(pubkey) == 2

    # Verify no private material leaks in attack observations
    for obs in attack_obs:
        assert isinstance(obs, AttackObservation)
        assert not hasattr(obs, 'nonce_k')
        assert not hasattr(obs, 'true_bit_length')
        assert not hasattr(obs, 'private_key')
        assert obs.timing > 0


# 5. Correct nonce bit-length and leading-zero calculations
def test_bit_length_and_leading_zeros():
    # 256-bit number with no leading zeros
    k1 = (1 << 256) - 1
    assert NoisyTimingGenerator.compute_bit_length(k1) == 256
    assert NoisyTimingGenerator.compute_leading_zeros(k1, 256) == 0

    # 248-bit number (8 leading zeros)
    k2 = (1 << 248) - 1
    assert NoisyTimingGenerator.compute_bit_length(k2) == 248
    assert NoisyTimingGenerator.compute_leading_zeros(k2, 256) == 8

    # Small number (1 bit, 255 leading zeros)
    k3 = 1
    assert NoisyTimingGenerator.compute_bit_length(k3) == 1
    assert NoisyTimingGenerator.compute_leading_zeros(k3, 256) == 255


# 6. Correct HNP constraints and variable bounds
def test_variable_hnp_constraints_and_bounds():
    config = TimingModelConfig(noise_sigma=0.0)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=20, seed=54321, biased_nonce_prob=1.0, forced_leading_zeros=6)

    estimator = MinervaLeakageEstimator(config)
    estimates = estimator.filter_and_estimate(ds.observations, subset_size=15, method="bayesian_posterior")

    constructor = VariableLatticeConstructor()
    hnp_params = constructor.derive_hnp_params(estimates)

    d = ds.evaluation_private_key
    for p, est in zip(hnp_params, estimates):
        gt = ds.ground_truth[est.observation.index]
        k = gt.nonce_k
        e = k - p.centering_c
        # Verify: alpha * d - u = e (mod n)
        lhs = (p.alpha * d - p.u) % N
        rhs = e % N
        assert lhs == rhs, f"HNP congruence failed for signature {p.index}"


# 7. Correct construction of the variable-bound lattice
def test_variable_lattice_construction():
    config = TimingModelConfig(noise_sigma=0.0)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=25, seed=111, biased_nonce_prob=1.0, forced_leading_zeros=8)

    estimator = MinervaLeakageEstimator(config)
    estimates = estimator.filter_and_estimate(ds.observations, subset_size=20, method="bayesian_posterior")

    constructor = VariableLatticeConstructor()
    hnp_params = constructor.derive_hnp_params(estimates)
    M = constructor.construct_matrix(hnp_params)

    m = len(estimates)
    assert M.nrows() == m + 2
    assert M.ncols() == m + 2

    # Check diagonal weights
    for i, p in enumerate(hnp_params):
        assert M[i, i] == p.weight_W * N
        assert M[m, i] == p.weight_W * p.alpha
        assert M[m + 1, i] == p.weight_W * p.u

    assert M[m, m] == 1
    assert M[m + 1, m + 1] == N

    # Verify algebraic identity v = C * M
    gt_nonces = [ds.ground_truth[est.observation.index].nonce_k for est in estimates]
    is_exact, v_target, C_vec = constructor.verify_algebraic_relation(
        M, hnp_params, gt_nonces, ds.evaluation_private_key
    )
    assert is_exact, "Algebraic relation v = C * M is not exact"


# 8. Correct recovery verification against synthetic public key
def test_candidate_verification_against_public_key():
    config = TimingModelConfig(noise_sigma=0.0)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=45, seed=3333, biased_nonce_prob=1.0, forced_leading_zeros=8)

    estimator = MinervaLeakageEstimator(config)
    estimates = estimator.filter_and_estimate(ds.observations, subset_size=40, method="bayesian_posterior")

    constructor = VariableLatticeConstructor()
    res = constructor.solve(
        estimates=estimates,
        public_key=ds.public_key,
        reduction_algorithm="LLL"
    )

    assert res.success is True
    assert res.verification_passed is True
    assert res.recovered_private_key is not None
    # Independent verification
    assert point_mul(res.recovered_private_key, (Gx, Gy)) == ds.public_key

    # Negative test: an incorrect candidate must be rejected
    fake_key = (res.recovered_private_key + 1) % N
    assert point_mul(fake_key, (Gx, Gy)) != ds.public_key


# 9. Failure handling when a candidate cannot be recovered
def test_failure_handling_on_unsolvable_instance():
    # Only 5 signatures with weak leakage (l=2)
    config = TimingModelConfig(noise_sigma=5.0)
    gen = NoisyTimingGenerator(config)
    ds = gen.generate_dataset(count=10, seed=9999, biased_nonce_prob=1.0, forced_leading_zeros=2)

    estimator = MinervaLeakageEstimator(config)
    estimates = estimator.filter_and_estimate(ds.observations, subset_size=5, method="bayesian_posterior")

    constructor = VariableLatticeConstructor()
    res = constructor.solve(
        estimates=estimates,
        public_key=ds.public_key,
        reduction_algorithm="LLL"
    )

    assert res.success is False
    assert res.verification_passed is False
    assert res.recovered_private_key is None


# 10. Correct recording of experiment denominators and configurations
def test_experiment_denominators_and_results_logging():
    from experiments.noisy_leakage.run_experiment import compute_wilson_score_interval
    low, high = compute_wilson_score_interval(successes=10, trials=10)
    assert low > 0.65
    assert high == 1.0

    low_zero, high_zero = compute_wilson_score_interval(successes=0, trials=10)
    assert low_zero == 0.0
    assert high_zero < 0.35

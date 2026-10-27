"""
experiments/noisy_leakage/estimator.py: Minerva-Inspired Leakage Estimation & Bound Assignment.

Implements statistical estimation of nonce bounds from noisy timing measurements based on:
Jančár et al., "Minerva: The curse of ECDSA nonces" (TCHES 2020).

Methods implemented:
1. Timing Ranking: Sort observations in ascending order of execution time.
2. Fast-Subset Filtering: Select top m observations with shortest execution times.
3. Geometric / Bayesian Bound Assignment: Assign individual bounds B_i = 2^(256 - l_i)
   and centering constants c_i = B_i / 2 to each selected signature, either via:
   - Order-statistics geometric quantiles, or
   - Full Bayesian posterior credible bounds under Gaussian noise.
4. Ground-Truth Diagnostic Evaluation: Quarantined evaluation helper to benchmark
   how often true nonces satisfy the inferred bounds.
"""

import math
from dataclasses import dataclass
from typing import List, Dict, Tuple, Optional

from experiments.noisy_leakage.model import AttackObservation, GroundTruthLeakage, TimingModelConfig


@dataclass(frozen=True)
class EstimatedLeakage:
    """
    Estimated bound and scaling parameters for an individual signature.
    Passed directly into the variable-bound HNP and lattice constructor.
    """
    observation: AttackObservation
    rank: int                      # Rank in sorted timing order (0 = fastest)
    estimated_bit_length: int     # Estimated upper bound on bit length (B_hat <= 256)
    estimated_leading_zeros: int  # Estimated lower bound on leading zeros (l_hat = 256 - B_hat)
    bound_B: int                  # B = 2^B_hat
    centering_c: int              # c = B / 2 = 2^(B_hat - 1)
    weight_W: int                 # Lattice diagonal weight: W = 2^l_hat = 2^(256 - B_hat)
    confidence: float             # Posterior confidence / percentile score


@dataclass(frozen=True)
class EstimationAccuracyReport:
    """
    Diagnostic accuracy report comparing inferred bounds to hidden ground truth.
    Used for scientific validation only; never fed to solver.
    """
    total_selected: int
    bound_satisfied_count: int
    bound_satisfaction_rate: float  # Fraction of signatures where true k_i < bound_B
    mean_estimated_lz: float
    mean_true_lz: float
    mean_estimation_error: float    # mean(estimated_bit_length - true_bit_length)
    max_underestimation: int       # largest case where true_bit_length > estimated_bit_length


class MinervaLeakageEstimator:
    """
    Estimator for converting noisy timing observations into variable HNP bounds.
    """

    def __init__(self, config: Optional[TimingModelConfig] = None):
        self.config = config or TimingModelConfig()

    def estimate_from_posterior(
        self,
        obs: AttackObservation,
        target_confidence: float = 0.95
    ) -> Tuple[int, float]:
        """
        Computes the high-confidence upper bound on nonce bit-length B via Bayesian posterior.
        
        Prior: P(B = b) = 2^(b - 257) for b in [1, 255], and P(B = 256) = 1/2.
        Likelihood: P(T | B = b) = Normal(base + iter_time * b, sigma^2).
        Posterior: P(B = b | T) proportional to P(T | B = b) * P(B = b).
        """
        sigma = self.config.noise_sigma
        base = self.config.base_time
        iter_time = self.config.iter_time

        # If zero noise, determine exact bit length directly
        if sigma <= 0.0 or iter_time <= 0.0:
            b_exact = round((obs.timing - base) / iter_time)
            b_clamped = max(1, min(256, b_exact))
            return b_clamped, 1.0

        # Compute log-unnormalized posterior for each possible bit length b in 1..256
        log_posts = []
        for b in range(1, 257):
            # Prior log probability
            if b == 256:
                log_prior = -1.0 * math.log(2.0)
            else:
                log_prior = (b - 257) * math.log(2.0)

            # Gaussian log likelihood
            expected_t = base + iter_time * b
            diff = obs.timing - expected_t
            log_lik = -0.5 * (diff / sigma) ** 2

            log_posts.append((b, log_prior + log_lik))

        # Numerically stable softmax normalization
        max_lp = max(lp for _, lp in log_posts)
        probs = [(b, math.exp(lp - max_lp)) for b, lp in log_posts]
        sum_probs = sum(p for _, p in probs)
        norm_probs = [(b, p / sum_probs) for b, p in probs]

        # Cumulative probability to find credible upper bound
        cum = 0.0
        bound_b = 256
        for b, p in norm_probs:
            cum += p
            if cum >= target_confidence:
                bound_b = b
                break

        return bound_b, cum

    def filter_and_estimate(
        self,
        observations: List[AttackObservation],
        subset_size: int,
        method: str = "bayesian_posterior",
        target_confidence: float = 0.95,
        min_leading_zeros: int = 2
    ) -> List[EstimatedLeakage]:
        """
        Orders observations by timing, filters the top subset, and assigns variable bounds.
        
        Args:
            observations: Full pool of attack-facing observations.
            subset_size: Number of fastest signatures m to select.
            method: 'bayesian_posterior' or 'order_statistics'.
            target_confidence: Credible level for Bayesian upper bound (default 0.95).
            min_leading_zeros: Minimum leading zero constraint to enforce.
        """
        if subset_size > len(observations):
            raise ValueError(f"subset_size ({subset_size}) exceeds observation count ({len(observations)})")

        # 1. Sort observations in ascending order of observed execution time
        sorted_obs = sorted(observations, key=lambda o: o.timing)

        # 2. Select top m fastest signatures
        selected = sorted_obs[:subset_size]

        estimated: List[EstimatedLeakage] = []

        total_N = len(observations)

        for rank, obs in enumerate(selected):
            if method == "bayesian_posterior":
                b_hat, conf = self.estimate_from_posterior(obs, target_confidence=target_confidence)
            elif method == "order_statistics":
                # Geometric order-statistic quantile:
                # Rank rank out of total_N has empirical quantile q = (rank + 0.5) / total_N
                # Expected leading zeros: l_hat = floor(-log2(q))
                q = (rank + 0.5) / total_N
                lz_raw = math.floor(-math.log2(q))
                # Adjust for noise margin if sigma > 0
                noise_penalty = math.ceil(self.config.noise_ratio) if self.config.noise_ratio > 0 else 0
                lz_hat = max(min_leading_zeros, lz_raw - noise_penalty)
                b_hat = 256 - lz_hat
                conf = 1.0 - q
            else:
                raise ValueError(f"Unknown estimation method: {method}")

            # Ensure bounds stay strictly within [1, 256]
            b_hat = max(1, min(256 - min_leading_zeros, b_hat))
            lz_hat = 256 - b_hat

            bound_B = 1 << b_hat
            centering_c = 1 << (b_hat - 1)
            weight_W = 1 << lz_hat

            estimated.append(EstimatedLeakage(
                observation=obs,
                rank=rank,
                estimated_bit_length=b_hat,
                estimated_leading_zeros=lz_hat,
                bound_B=bound_B,
                centering_c=centering_c,
                weight_W=weight_W,
                confidence=round(conf, 4)
            ))

        return estimated

    @staticmethod
    def evaluate_estimation_accuracy(
        estimated: List[EstimatedLeakage],
        ground_truth: List[GroundTruthLeakage]
    ) -> EstimationAccuracyReport:
        """
        Compares inferred bounds against hidden ground truth for post-hoc scientific audit.
        """
        gt_map: Dict[int, GroundTruthLeakage] = {gt.index: gt for gt in ground_truth}

        satisfied = 0
        total = len(estimated)
        sum_est_lz = 0.0
        sum_true_lz = 0.0
        sum_err = 0.0
        max_under = 0

        for est in estimated:
            gt = gt_map[est.observation.index]
            sum_est_lz += est.estimated_leading_zeros
            sum_true_lz += gt.true_leading_zeros

            # Error in bit length: estimated - true (positive means conservative upper bound)
            err = est.estimated_bit_length - gt.true_bit_length
            sum_err += err

            # Check if true nonce satisfies bound: k < bound_B
            if gt.nonce_k < est.bound_B:
                satisfied += 1
            else:
                under = gt.true_bit_length - est.estimated_bit_length
                if under > max_under:
                    max_under = under

        rate = satisfied / total if total > 0 else 0.0
        return EstimationAccuracyReport(
            total_selected=total,
            bound_satisfied_count=satisfied,
            bound_satisfaction_rate=round(rate, 4),
            mean_estimated_lz=round(sum_est_lz / total, 2) if total else 0.0,
            mean_true_lz=round(sum_true_lz / total, 2) if total else 0.0,
            mean_estimation_error=round(sum_err / total, 2) if total else 0.0,
            max_underestimation=max_under
        )

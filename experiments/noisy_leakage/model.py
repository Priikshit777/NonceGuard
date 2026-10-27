"""
experiments/noisy_leakage/model.py: Synthetic Noisy Timing Leakage Model based on Minerva.

Implements the Minerva (CHES 2020) timing leakage model for ECDSA on secp256k1:
    T = base + iter_time * B + noise
where:
    B = bit_length(k) = 256 - leading_zeros(k)
    noise ~ Normal(0, sigma^2)

Strictly separates attack-facing observations (r, s, z, T, public_key) from hidden
ground-truth evaluation data (nonce k, true B, true leading zeros, noise, private key d).
"""

import math
import random
from dataclasses import dataclass
from typing import List, Tuple, Optional

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul


@dataclass(frozen=True)
class AttackObservation:
    """
    Attack-facing signature observation.
    Contains strictly the information legitimately observable by a side-channel attacker.
    Never contains private keys, true nonces, or ground-truth bit lengths.
    """
    index: int
    r: int
    s: int
    z: int
    timing: float  # Observed signing time T (e.g. in microseconds or clock cycles)


@dataclass(frozen=True)
class GroundTruthLeakage:
    """
    Hidden ground truth for experimental evaluation and verification only.
    Quarantined from the attack pipeline.
    """
    index: int
    nonce_k: int
    true_bit_length: int
    true_leading_zeros: int
    base_time: float
    iter_time: float
    pure_time: float
    noise_sample: float
    observed_time: float
    seed: int


@dataclass(frozen=True)
class TimingModelConfig:
    """
    Configuration parameters for the Minerva timing model.
    """
    curve_bit_width: int = 256
    base_time: float = 1000.0      # Base constant execution time overhead (cycles/us)
    iter_time: float = 10.0        # Time increment per bit of scalar multiplier
    noise_sigma: float = 0.0       # Standard deviation of additive Gaussian noise

    @property
    def noise_ratio(self) -> float:
        """Dimensionless noise ratio: sigma / iter_time."""
        return self.noise_sigma / self.iter_time if self.iter_time > 0 else 0.0


@dataclass
class SyntheticDataset:
    """
    Full generated dataset containing segregated attack-facing and ground-truth records.
    """
    config: TimingModelConfig
    public_key: Tuple[int, int]
    observations: List[AttackObservation]
    ground_truth: List[GroundTruthLeakage]
    _private_key: int  # Evaluation only; accessed exclusively via evaluation property

    @property
    def evaluation_private_key(self) -> int:
        """Access private key for ground-truth cryptographic verification only."""
        return self._private_key

    def get_attack_data(self) -> Tuple[Tuple[int, int], List[AttackObservation]]:
        """Returns strictly the public key and attack observations."""
        return self.public_key, self.observations


class NoisyTimingGenerator:
    """
    Generates synthetic ECDSA signatures with Minerva-style bit-length timing leakage.
    """

    def __init__(self, config: Optional[TimingModelConfig] = None):
        self.config = config or TimingModelConfig()

    @staticmethod
    def compute_bit_length(k: int) -> int:
        """Computes true bit-length of positive integer k: B = floor(log2(k)) + 1."""
        if k <= 0:
            return 0
        return k.bit_length()

    @staticmethod
    def compute_leading_zeros(k: int, bit_width: int = 256) -> int:
        """Computes true number of leading zero bits against the fixed bit_width."""
        b = NoisyTimingGenerator.compute_bit_length(k)
        return max(0, bit_width - b)

    def generate_dataset(
        self,
        count: int,
        seed: int,
        private_key: Optional[int] = None,
        biased_nonce_prob: float = 0.0,
        forced_leading_zeros: int = 0
    ) -> SyntheticDataset:
        """
        Generates a synthetic dataset of `count` signatures with noisy timing observations.
        
        Args:
            count: Number of signatures to generate.
            seed: Master random seed for deterministic reproducibility.
            private_key: Optional fixed private key (if None, generated from seed).
            biased_nonce_prob: Fraction of nonces generated with intentional leading zeros
                              (used to model short nonces or simulate specific leakage filters).
            forced_leading_zeros: Number of leading zeros when biased_nonce_prob applies.
        """
        rng = random.Random(seed)

        if private_key is None:
            d = rng.randint(1, N - 1)
        else:
            d = private_key
        Q = point_mul(d, (Gx, Gy))

        observations: List[AttackObservation] = []
        ground_truth: List[GroundTruthLeakage] = []

        for i in range(count):
            item_seed = rng.randint(0, 2**32 - 1)
            item_rng = random.Random(item_seed)

            # Generate message hash
            z = item_rng.randint(1, N - 1)

            # Generate nonce k in [1, N-1]
            if biased_nonce_prob > 0.0 and item_rng.random() < biased_nonce_prob:
                # Generate nonce with forced leading zeros
                max_k = 1 << (self.config.curve_bit_width - forced_leading_zeros)
                k = item_rng.randint(1, max_k - 1)
            else:
                # Standard uniform random nonce
                k = item_rng.randint(1, N - 1)

            # Compute standard ECDSA signature
            (r, s), _ = ECDSA.sign(z, d, k=k)

            # Calculate true bit length and leading zeros
            B = self.compute_bit_length(k)
            lz = self.compute_leading_zeros(k, self.config.curve_bit_width)

            # Compute Minerva timing: T = base + iter_time * B + noise
            pure_t = self.config.base_time + self.config.iter_time * B
            if self.config.noise_sigma > 0.0:
                noise = item_rng.gauss(0.0, self.config.noise_sigma)
            else:
                noise = 0.0
            observed_t = pure_t + noise

            # Attack observation (sanitized)
            obs = AttackObservation(
                index=i,
                r=r,
                s=s,
                z=z,
                timing=round(observed_t, 4)
            )
            observations.append(obs)

            # Ground truth (quarantined)
            gt = GroundTruthLeakage(
                index=i,
                nonce_k=k,
                true_bit_length=B,
                true_leading_zeros=lz,
                base_time=self.config.base_time,
                iter_time=self.config.iter_time,
                pure_time=round(pure_t, 4),
                noise_sample=round(noise, 4),
                observed_time=round(observed_t, 4),
                seed=item_seed
            )
            ground_truth.append(gt)

        return SyntheticDataset(
            config=self.config,
            public_key=Q,
            observations=observations,
            ground_truth=ground_truth,
            _private_key=d
        )

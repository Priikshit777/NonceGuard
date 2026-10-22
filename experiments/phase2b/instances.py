"""
Deterministic instance generation and mathematical validation for Phase 2B.
Enforces seed namespace isolation, collision checks against historical CSVs,
canonical instance hashing, and exact pre-reduction v = C * M validation.
"""

import os
import sys

# Ensure repository root is on sys.path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../"))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

import glob
import csv
import math
import hashlib
import random
import secrets
from scipy.special import gammaln

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul
from src.leakage.generator import LeakageGenerator
from src.hnp.equations import HNPEquations
from src.lattice.constructor import LatticeConstructor
from sage.all import vector, ZZ


def get_existing_seeds(results_dir="experiments/results"):
    """
    Collects all seeds recorded across all historical CSVs in experiments/results/.
    """
    existing_seeds = set()
    for path in glob.glob(os.path.join(results_dir, "*.csv")):
        # Only check existing historical files, ignoring any phase2b files
        if "phase2b" in os.path.basename(path):
            continue
        try:
            with open(path, "r", encoding="utf-8") as f:
                reader = csv.DictReader(f)
                for row in reader:
                    if "seed" in row and row["seed"]:
                        s = row["seed"].strip()
                        existing_seeds.add(s)
                        try:
                            existing_seeds.add(int(s))
                        except ValueError:
                            pass
        except Exception:
            pass
    return existing_seeds


def derive_seed(l: int, m: int, idx: int, existing_seeds=None) -> int:
    """
    Derives an integer seed deterministically from sha256("phase2b|l|m|idx").
    Asserts no collision against any seed in existing CSVs.
    """
    seed_str = f"phase2b|{l}|{m}|{idx}"
    digest = hashlib.sha256(seed_str.encode("utf-8")).hexdigest()
    # 32-bit unsigned integer derived from the first 8 hex characters
    seed_int = int(digest[:8], 16)
    
    if existing_seeds is not None:
        assert seed_int not in existing_seeds, f"Seed collision detected: {seed_int} in existing seeds!"
        assert str(seed_int) not in existing_seeds, f"Seed collision detected: {seed_int} in existing seeds!"
        assert digest not in existing_seeds, f"Digest collision detected: {digest} in existing seeds!"
        
    return seed_int


def compute_gaussian_heuristic(D: int, log2_det: float) -> float:
    """
    Computes exact log2 of Gaussian Heuristic using Gamma function:
    GH = (1/sqrt(pi)) * Gamma(D/2 + 1)^(1/D) * det^(1/D)
    log2(GH) = (1/D) * log2_det - 0.5 * log2(pi) + (1/D) * (ln Gamma(D/2 + 1) / ln 2)
    """
    ln2 = math.log(2)
    log2_gh = (1.0 / D) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / D) * (gammaln(D / 2.0 + 1) / ln2)
    return log2_gh


class Phase2BInstance:
    """
    Encapsulates a single validated Phase 2B synthetic ECDSA HNP instance.
    """
    def __init__(self, l: int, m: int, idx: int, bit_length: int = 256, existing_seeds=None):
        self.l = l
        self.m = m
        self.idx = idx
        self.bit_length = bit_length
        self.dim = m + 2
        
        # 1. Deterministic seed derivation & collision check
        self.seed = derive_seed(l, m, idx, existing_seeds=existing_seeds)
        
        # 2. Deterministic synthetic instance generation
        random.seed(self.seed)
        def mock_randbelow(n):
            return random.randint(0, n - 1)
            
        orig_randbelow = secrets.randbelow
        secrets.randbelow = mock_randbelow
        
        try:
            self.d, self.Q = ECDSA.generate_keys()
            self.signatures = []  # list of (r, s, z, msb_val, shift, k)
            self.alphas = []
            self.us = []
            self.e_vals = []
            
            B = 1 << (bit_length - l)
            B_half = 1 << (bit_length - l - 1)
            self.scale = 1 << l
            
            for _ in range(m):
                z = mock_randbelow(N)
                (r, s), k = ECDSA.sign(z, self.d)
                msb_val, shift = LeakageGenerator.leak_msb(k, l, bit_length=bit_length)
                self.signatures.append((r, s, z, msb_val, shift, k))
                
                alpha, t = HNPEquations.derive_msb_equation(r, s, z, msb_val, shift, N)
                u = (t + B_half) % N
                self.alphas.append(alpha)
                self.us.append(u)
                
                k_lsb = k & (B - 1)
                self.e_vals.append(k_lsb - B_half)
        finally:
            secrets.randbelow = orig_randbelow
            
        # 3. Canonical Instance Hashing
        # hash of d, Q, and all (r, s, z, msb_val, shift, k)
        canonical_str = f"d={self.d}|Q=({self.Q[0]},{self.Q[1]})|" + "|".join(
            f"{r},{s},{z},{msb},{sh},{k}" for (r, s, z, msb, sh, k) in self.signatures
        )
        self.instance_hash = hashlib.sha256(canonical_str.encode("utf-8")).hexdigest()
        
        # 4. Target Vector and Coefficient Vector
        # v = (scale * e_1, ..., scale * e_m, d, -N)
        self.v_coords = [self.scale * e for e in self.e_vals] + [self.d, -N]
        self.v_vec = vector(ZZ, self.v_coords)
        
        # Independent coefficients c_i = (e_i - alpha_i * d + u_i) / N
        self.c_vals = []
        for i in range(m):
            numerator = self.e_vals[i] - self.alphas[i] * self.d + self.us[i]
            assert numerator % N == 0, f"Integer coefficient division failure at i={i}"
            self.c_vals.append(numerator // N)
            
        self.C_vec = vector(ZZ, self.c_vals + [self.d, -1])
        
        # 5. Lattice Construction & Programmatic v = C * M check
        self.M_sage = LatticeConstructor.construct_hnp_matrix(self.alphas, self.us, N, l, m)
        v_computed = self.C_vec * self.M_sage
        assert v_computed == self.v_vec, f"CRITICAL: v != C * M for instance {self.instance_hash}"
        
        # 6. Exact Metrics: Determinant, Target Norm, Gaussian Heuristic, Gap
        self.v_norm_sq = sum(x * x for x in self.v_coords)
        self.log2_target_norm = 0.5 * math.log2(float(self.v_norm_sq))
        
        # det = 2^(m*l) * N^(m+1)
        log2_N = math.log2(float(N))
        self.log2_det = m * l + (m + 1) * log2_N
        
        self.log2_gh = compute_gaussian_heuristic(self.dim, self.log2_det)
        self.gap = self.log2_gh - self.log2_target_norm

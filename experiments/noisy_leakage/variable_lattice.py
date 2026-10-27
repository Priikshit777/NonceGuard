"""
experiments/noisy_leakage/variable_lattice.py: Variable-Bound Kannan Lattice Builder & Solver.

Implements the variable-weight Kannan embedding for Hidden Number Problem instances
with non-uniform per-signature bounds, as required by the Minerva leakage model.

Key differences from baseline fixed-bound lattice:
1. Each signature column i has its own diagonal scaling weight:
       W_i = 2^(l_i) = floor(2^256 / B_i)
   This balances each scaled error coordinate |W_i * e_i| <= 2^255 regardless of
   whether the observation leaked 3, 5, or 8 bits.
2. The lattice matrix dimension is (m + 2) x (m + 2).
3. The exact algebraic relationship v = C * M is verifiable independently.
4. Candidates are extracted from reduced basis rows and strictly verified against
   the public key: [d_cand] * G == Q.
"""

import math
import time
from dataclasses import dataclass
from typing import List, Tuple, Optional

from sage.all import Matrix, ZZ, vector

from src.ecdsa.signer import inv_mod, point_mul, Gx, Gy, N
from experiments.noisy_leakage.estimator import EstimatedLeakage


@dataclass(frozen=True)
class VariableHNPParameters:
    """Calculated HNP parameters for a single variable-bound observation."""
    index: int
    alpha: int       # s^(-1) * r mod n
    beta: int        # s^(-1) * z mod n
    centering_c: int # B_i / 2
    u: int           # (c_i - beta_i) mod n
    bound_B: int     # Upper bound B_i
    weight_W: int    # Column weight W_i = 2^(256 - bit_length)


@dataclass(frozen=True)
class LatticeSolveResult:
    """Result of running lattice reduction and candidate key extraction."""
    success: bool
    recovered_private_key: Optional[int]
    verification_passed: bool
    runtime_seconds: float
    dimension: int
    candidate_count: int
    gaussian_heuristic_bits: float
    target_norm_bits: Optional[float]
    gap_bits: Optional[float]
    margin_bits: Optional[float]


class VariableLatticeConstructor:
    """
    Constructs and solves variable-bound Kannan lattices for HNP instances.
    """

    def __init__(self, curve_n: int = N):
        self.n = curve_n

    def derive_hnp_params(self, estimates: List[EstimatedLeakage]) -> List[VariableHNPParameters]:
        """
        Derives modular HNP equation parameters (alpha_i, u_i) and column weights W_i
        for each estimated observation.
        """
        params: List[VariableHNPParameters] = []
        for est in estimates:
            obs = est.observation
            s_inv = inv_mod(obs.s, self.n)
            alpha = (s_inv * obs.r) % self.n
            beta = (s_inv * obs.z) % self.n

            c = est.centering_c
            u = (c - beta) % self.n

            params.append(VariableHNPParameters(
                index=obs.index,
                alpha=alpha,
                beta=beta,
                centering_c=c,
                u=u,
                bound_B=est.bound_B,
                weight_W=est.weight_W
            ))
        return params

    def construct_matrix(self, hnp_params: List[VariableHNPParameters]) -> Matrix:
        """
        Constructs the (m + 2) x (m + 2) integer lattice matrix with variable diagonal weights W_i.
        
        Matrix structure:
        - Diagonal entries for i < m: M[i, i] = W_i * n
        - Row m (private key row): M[m, i] = W_i * alpha_i, M[m, m] = 1
        - Row m+1 (offset row): M[m+1, i] = W_i * u_i, M[m+1, m+1] = n
        """
        m = len(hnp_params)
        dim = m + 2
        M = Matrix(ZZ, dim, dim)

        # Upper m x m diagonal block
        for i, p in enumerate(hnp_params):
            M[i, i] = p.weight_W * self.n

        # Row m: private key row
        for i, p in enumerate(hnp_params):
            M[m, i] = p.weight_W * p.alpha
        M[m, m] = 1

        # Row m+1: offset row
        for i, p in enumerate(hnp_params):
            M[m + 1, i] = p.weight_W * p.u
        M[m + 1, m + 1] = self.n

        return M

    def verify_algebraic_relation(
        self,
        M: Matrix,
        hnp_params: List[VariableHNPParameters],
        ground_truth_nonces: List[int],
        private_key: int
    ) -> Tuple[bool, vector, vector]:
        """
        Verifies that target short vector v = C * M belongs to lattice L(M).
        
        v = [W_0 * e_0, W_1 * e_1, ..., W_(m-1) * e_(m-1), d, -n]
        where e_i = k_i - c_i, and q_i = (e_i - alpha_i * d + u_i) // n.
        """
        m = len(hnp_params)
        e_coords = []
        q_coords = []

        for i, p in enumerate(hnp_params):
            k = ground_truth_nonces[i]
            e = k - p.centering_c
            e_coords.append(e)

            num = e - (p.alpha * private_key) + p.u
            assert num % self.n == 0, f"Algebraic divisibility failed at signature {i}"
            q_coords.append(num // self.n)

        # Theoretical target vector v and combination vector C
        v_target = vector(ZZ, [hnp_params[i].weight_W * e_coords[i] for i in range(m)] + [private_key, -self.n])
        C_vec = vector(ZZ, q_coords + [private_key, -1])

        v_calc = C_vec * M
        is_exact = (v_calc == v_target)
        return is_exact, v_target, C_vec

    def compute_gaussian_heuristic(self, hnp_params: List[VariableHNPParameters]) -> float:
        """
        Computes log2(GH(L)) for the variable-weight Kannan lattice:
        det(L) = n^(m+1) * prod(W_i)
        GH(L) = sqrt(dim / (2 * pi * e)) * det(L)^(1 / dim)
        """
        from scipy.special import gammaln
        m = len(hnp_params)
        dim = m + 2

        log2_n = math.log2(float(self.n))
        sum_log2_w = sum(math.log2(float(p.weight_W)) for p in hnp_params)
        log2_det = (m + 1) * log2_n + sum_log2_w

        ln2 = math.log(2.0)
        log2_gh = (1.0 / dim) * log2_det - 0.5 * math.log2(math.pi) + (1.0 / dim) * (gammaln(dim / 2.0 + 1.0) / ln2)
        return log2_gh

    def extract_candidates(self, reduced_basis: Matrix, m: int) -> List[int]:
        """
        Extracts candidate secret keys from reduced lattice basis rows.
        Scans coordinate m for rows where row[m+1] == +/- n, or direct coordinate checks.
        """
        candidates: List[int] = []
        seen = set()

        def add_cand(val: int):
            d_cand = val % self.n
            if 1 <= d_cand < self.n and d_cand not in seen:
                seen.add(d_cand)
                candidates.append(d_cand)

        for row in reduced_basis:
            last_val = row[m + 1]
            cand_val = row[m]

            if last_val == -self.n:
                add_cand(int(cand_val))
            elif last_val == self.n:
                add_cand(int(-cand_val))
            elif last_val == 0:
                # Row orthogonal to n
                if cand_val != 0:
                    add_cand(int(cand_val))
                    add_cand(int(-cand_val))

        return candidates

    def solve(
        self,
        estimates: List[EstimatedLeakage],
        public_key: Tuple[int, int],
        reduction_algorithm: str = "LLL",
        block_size: int = 20,
        ground_truth_nonces: Optional[List[int]] = None,
        private_key: Optional[int] = None
    ) -> LatticeSolveResult:
        """
        Constructs and reduces the variable-bound Kannan lattice, extracts candidates,
        and verifies key recovery against the public key.
        """
        t0 = time.time()
        m = len(estimates)
        dim = m + 2

        # 1. Derive HNP parameters & construct matrix
        hnp_params = self.derive_hnp_params(estimates)
        M = self.construct_matrix(hnp_params)

        # 2. Compute theoretical metrics
        log2_gh = self.compute_gaussian_heuristic(hnp_params)

        log2_v_norm: Optional[float] = None
        gap_bits: Optional[float] = None
        margin_bits: Optional[float] = None

        if ground_truth_nonces is not None and private_key is not None:
            _, v_target, _ = self.verify_algebraic_relation(M, hnp_params, ground_truth_nonces, private_key)
            norm_sq = sum(int(x) ** 2 for x in v_target)
            log2_v_norm = 0.5 * math.log2(float(norm_sq))
            gap_bits = log2_gh - log2_v_norm
            margin_bits = gap_bits - (math.log2(1.02) * dim)

        # 3. Execute basis reduction
        t_red_start = time.time()
        if reduction_algorithm == "LLL":
            M_red = M.LLL()
        elif reduction_algorithm == "BKZ":
            M_red = M.BKZ(block_size=block_size)
        else:
            raise ValueError(f"Unsupported reduction algorithm: {reduction_algorithm}")
        reduction_time = time.time() - t_red_start

        # 4. Extract candidates
        candidates = self.extract_candidates(M_red, m)

        # 5. Verify every candidate against public key: [d_cand] * G == Q
        recovered_key: Optional[int] = None
        verified = False

        for d_cand in candidates:
            Q_cand = point_mul(d_cand, (Gx, Gy))
            if Q_cand == public_key:
                recovered_key = d_cand
                verified = True
                break

        total_runtime = time.time() - t0

        return LatticeSolveResult(
            success=verified,
            recovered_private_key=recovered_key,
            verification_passed=verified,
            runtime_seconds=round(total_runtime, 4),
            dimension=dim,
            candidate_count=len(candidates),
            gaussian_heuristic_bits=round(log2_gh, 4),
            target_norm_bits=round(log2_v_norm, 4) if log2_v_norm is not None else None,
            gap_bits=round(gap_bits, 4) if gap_bits is not None else None,
            margin_bits=round(margin_bits, 4) if margin_bits is not None else None
        )

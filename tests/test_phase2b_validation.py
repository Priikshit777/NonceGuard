"""
Unit and integration tests for Phase 2B pilot infrastructure.
Validates:
(1) Control instance (l=8, m=60) recovers under LLL and BKZ-10;
(2) v = C * M exact algebraic validity;
(3) Unimodularity (|det U| = 1) and lattice determinant preservation;
(4) Deterministic instance hashing repeatability;
(5) Rejection of deliberately corrupted/wrong private key candidates;
(6) Subprocess timeout handling and failure classification.
"""

import unittest
import time
import math
from fpylll import IntegerMatrix, LLL, BKZ
from sage.all import Matrix, ZZ

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul
from experiments.phase2b.instances import Phase2BInstance, derive_seed
from experiments.phase2b.pilot_runner import execute_reduction_job, wilson_score_interval


class TestPhase2BValidation(unittest.TestCase):
    def test_control_recovery(self):
        """
        Test 1: Control instance (l=8, m=60) recovers under LLL and BKZ-10.
        """
        inst = Phase2BInstance(8, 60, 0)
        dim = inst.dim

        # 1. Test LLL
        B_lll = IntegerMatrix(dim, dim)
        for i in range(dim):
            for j in range(dim):
                B_lll[i, j] = int(inst.M_sage[i, j])

        LLL.reduction(B_lll, delta=0.99)

        recovered_lll = False
        for i in range(dim):
            for d_cand in (B_lll[i, inst.m] % N, (-B_lll[i, inst.m]) % N):
                if d_cand > 0 and point_mul(d_cand, (Gx, Gy)) == inst.Q:
                    recovered_lll = True
                    break
            if recovered_lll:
                break
        self.assertTrue(recovered_lll, "Control instance (8, 60) failed to recover under LLL!")

        # 2. Test BKZ-10
        B_bkz = IntegerMatrix(dim, dim)
        for i in range(dim):
            for j in range(dim):
                B_bkz[i, j] = int(inst.M_sage[i, j])

        LLL.reduction(B_bkz, delta=0.99)
        param = BKZ.Param(
            block_size=10,
            strategies=BKZ.DEFAULT_STRATEGY,
            flags=BKZ.AUTO_ABORT | BKZ.MAX_LOOPS,
            max_loops=8
        )
        BKZ.reduction(B_bkz, param)

        recovered_bkz = False
        for i in range(dim):
            for d_cand in (B_bkz[i, inst.m] % N, (-B_bkz[i, inst.m]) % N):
                if d_cand > 0 and point_mul(d_cand, (Gx, Gy)) == inst.Q:
                    recovered_bkz = True
                    break
            if recovered_bkz:
                break
        self.assertTrue(recovered_bkz, "Control instance (8, 60) failed to recover under BKZ-10!")

    def test_v_equals_C_M(self):
        """
        Test 2: v = C * M check holds across multiple parameter regimes.
        """
        test_cases = [
            (8, 20, 1),
            (6, 30, 2),
            (5, 40, 3),
            (4, 30, 4),
        ]
        for l, m, idx in test_cases:
            inst = Phase2BInstance(l, m, idx)
            v_calc = inst.C_vec * inst.M_sage
            self.assertEqual(v_calc, inst.v_vec, f"v != C * M for l={l}, m={m}, idx={idx}")

    def test_unimodularity_and_determinant_preservation(self):
        """
        Test 3: Unimodularity check (|det(U)| = 1) and lattice determinant preservation
        on small instances (D <= 60).
        """
        inst = Phase2BInstance(8, 20, 0)
        dim = inst.dim

        # LLL Unimodularity
        B_lll = IntegerMatrix(dim, dim)
        for i in range(dim):
            for j in range(dim):
                B_lll[i, j] = int(inst.M_sage[i, j])
        U_lll = IntegerMatrix.identity(dim)
        LLL.reduction(B_lll, U=U_lll, delta=0.99)

        U_lll_sage = Matrix(ZZ, dim, dim, [U_lll[i, j] for i in range(dim) for j in range(dim)])
        B_lll_sage = Matrix(ZZ, dim, dim, [B_lll[i, j] for i in range(dim) for j in range(dim)])

        self.assertEqual(abs(U_lll_sage.determinant()), 1, "LLL transformation matrix is not unimodular!")
        self.assertEqual(U_lll_sage * inst.M_sage, B_lll_sage, "LLL U * M != B_red!")
        self.assertEqual(abs(B_lll_sage.determinant()), abs(inst.M_sage.determinant()), "LLL changed determinant!")

        # BKZ Unimodularity
        B_bkz = IntegerMatrix(dim, dim)
        for i in range(dim):
            for j in range(dim):
                B_bkz[i, j] = int(inst.M_sage[i, j])
        U_pre = IntegerMatrix.identity(dim)
        LLL.reduction(B_bkz, U=U_pre, delta=0.99)

        U_bkz = IntegerMatrix.identity(dim)
        param = BKZ.Param(
            block_size=10,
            strategies=BKZ.DEFAULT_STRATEGY,
            flags=BKZ.AUTO_ABORT | BKZ.MAX_LOOPS,
            max_loops=4
        )
        BKZ.reduction(B_bkz, param, U=U_bkz)

        U_pre_sage = Matrix(ZZ, dim, dim, [U_pre[i, j] for i in range(dim) for j in range(dim)])
        U_bkz_sage = Matrix(ZZ, dim, dim, [U_bkz[i, j] for i in range(dim) for j in range(dim)])
        B_bkz_sage = Matrix(ZZ, dim, dim, [B_bkz[i, j] for i in range(dim) for j in range(dim)])
        U_total = U_bkz_sage * U_pre_sage

        self.assertEqual(abs(U_total.determinant()), 1, "BKZ transformation matrix is not unimodular!")
        self.assertEqual(U_total * inst.M_sage, B_bkz_sage, "BKZ U * M != B_red!")
        self.assertEqual(abs(B_bkz_sage.determinant()), abs(inst.M_sage.determinant()), "BKZ changed determinant!")

    def test_deterministic_instance_hash(self):
        """
        Test 4: Deterministic instance generation produces identical instance hashes.
        """
        inst1 = Phase2BInstance(8, 36, 5)
        inst2 = Phase2BInstance(8, 36, 5)
        self.assertEqual(inst1.instance_hash, inst2.instance_hash, "Instance hashes differ for same seed!")
        self.assertEqual(inst1.v_coords, inst2.v_coords, "Target vectors differ for same seed!")

        # Different index should produce different hash
        inst3 = Phase2BInstance(8, 36, 6)
        self.assertNotEqual(inst1.instance_hash, inst3.instance_hash, "Distinct instances have colliding hash!")

    def test_wrong_candidate_rejection(self):
        """
        Test 5: Deliberately wrong candidates are rejected by the independent verification check.
        """
        inst = Phase2BInstance(8, 50, 0)
        true_d = inst.d
        true_Q = inst.Q

        # Verify true d matches
        self.assertEqual(point_mul(true_d, (Gx, Gy)), true_Q)

        # Perturbed candidates
        wrong_candidates = [
            (true_d + 1) % N,
            (true_d - 1) % N,
            (true_d + 1000) % N,
            1,
            N - 1,
            123456789
        ]
        for wrong_d in wrong_candidates:
            self.assertNotEqual(
                point_mul(wrong_d, (Gx, Gy)),
                true_Q,
                f"False positive! Wrong candidate {wrong_d} matched public key!"
            )

    def test_timeout_handler(self):
        """
        Test 6: Timeout path in execute_reduction_job correctly classifies timeout.
        """
        job_spec = {
            "l": 4,
            "m": 103,
            "idx": 0,
            "algorithm": "BKZ-20",
            "block_size": 20,
            "delta": 0.99
        }
        # Force a timeout with 0.0001 second limit
        res = execute_reduction_job(job_spec, timeout_seconds=0.0001)
        self.assertEqual(res.get("status"), "timeout")
        self.assertEqual(res.get("failure_class"), "timeout")


if __name__ == "__main__":
    unittest.main()

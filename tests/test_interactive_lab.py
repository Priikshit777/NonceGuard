import json
from showcase import lab_session


def test_interactive_lab_full_success_and_quarantine():
    # 1. Generate synthetic keypair
    kg = lab_session.create_instance(seed=7300)
    iid = kg["instance_id"]
    assert kg["curve"] == "secp256k1"
    assert "private_key_hex" not in kg
    assert "•" in kg["masked_private_key"]

    # 2. Sign custom message & verify
    s_res = lab_session.sign_custom_message(iid, "NonceGuard test message")
    assert s_res["verified"] is True
    assert s_res["signature_count"] == 1
    assert "k" not in s_res

    # 3. Generate m=40 signatures on the SAME instance
    b_res = lab_session.generate_signature_batch(iid, m=40, seed=7300)
    assert b_res["signature_count"] == 40
    assert b_res["all_verified"] is True

    # 4. Simulate l=8 MSB leakage on actual nonces
    l_res = lab_session.simulate_leakage(iid, l=8)
    assert l_res["leaked_bits"] == 8
    assert l_res["unknown_bits"] == 248
    assert len(l_res["previews"]) == 5

    # 5. Run SageMath recovery & verify [d_cand]G == Q
    rec = lab_session.run_recovery(iid, l=8)
    assert rec["experiment_result"]["verified"] is True
    assert rec["experiment_result"]["verification_label"] == "VERIFIED"
    assert rec["math_process"]["lattice_dimension"] == 42
    raw_json = json.dumps(rec)
    assert "d_cand" not in raw_json

    # 6. Reset & clear
    rst = lab_session.reset_instance(iid)
    assert rst["cleared"] is True


def test_interactive_lab_failure_regime():
    kg = lab_session.create_instance(seed=5400)
    iid = kg["instance_id"]
    lab_session.generate_signature_batch(iid, m=50, seed=5400)
    rec = lab_session.run_recovery(iid, l=5)
    assert rec["experiment_result"]["verified"] is False
    assert rec["experiment_result"]["verification_label"] == "NOT VERIFIED"
    assert rec["experiment_result"]["gap_bits"] < 0
    lab_session.reset_instance(iid)


def test_interactive_lab_bkz20_and_fair_comparison():
    # Borderline regime where BKZ-20 shines on the same instance
    kg = lab_session.create_instance(seed=80001)
    iid = kg["instance_id"]
    lab_session.generate_signature_batch(iid, m=52, seed=80001)

    # Single BKZ-20 execution
    bkz_only = lab_session.run_recovery(iid, l=6, algo="BKZ-20", compare=False)
    assert bkz_only["math_process"]["algorithm"] == "BKZ-20"
    assert bkz_only["math_process"]["lattice_dimension"] == 54
    assert bkz_only["comparison"] is None

    # Same-instance LLL vs BKZ-20 fair comparison
    comp = lab_session.run_recovery(iid, l=6, algo="BKZ-20", compare=True)
    assert comp["comparison"] is not None
    lll_res = comp["comparison"]["lll"]
    bkz_res = comp["comparison"]["bkz20"]
    assert lll_res["algorithm"] == "LLL"
    assert bkz_res["algorithm"] == "BKZ-20"
    assert lll_res["lattice_dimension"] == bkz_res["lattice_dimension"] == 54
    assert lll_res["gap_bits"] == bkz_res["gap_bits"]
    assert bkz_res["verified"] is True
    assert bkz_res["verification_label"] == "VERIFIED"
    assert "d_cand" not in json.dumps(comp)

    lab_session.reset_instance(iid)


def test_interactive_lab_timeout_handling(monkeypatch):
    import subprocess
    kg = lab_session.create_instance(seed=7300)
    iid = kg["instance_id"]
    lab_session.generate_signature_batch(iid, m=10, seed=7300)

    def _raise_timeout(*args, **kwargs):
        raise subprocess.TimeoutExpired(cmd="sage", timeout=60.0)

    monkeypatch.setattr(subprocess, "run", _raise_timeout)
    try:
        try:
            lab_session.run_recovery(iid, l=8, algo="BKZ-20", compare=True)
            assert False, "Expected TimeoutExpired"
        except subprocess.TimeoutExpired:
            pass
    finally:
        lab_session.reset_instance(iid)


def test_interactive_lab_bkz20_high_leakage_mpfr():
    # Regression test for l=85, m=46, seed=3 where double-precision Babai threw infinite loop
    kg = lab_session.create_instance(seed=3)
    iid = kg["instance_id"]
    lab_session.generate_signature_batch(iid, m=46, seed=3)
    res = lab_session.run_recovery(iid, l=85, algo="BKZ-20", compare=False)
    assert res["experiment_result"]["verified"] is True
    assert res["experiment_result"]["verification_label"] == "VERIFIED"
    lab_session.reset_instance(iid)

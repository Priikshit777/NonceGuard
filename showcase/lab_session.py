"""
showcase/lab_session.py: Ephemeral server-side session store for NonceGuard Interactive Live Lab.

Security invariants:
- In-memory only (never persisted to disk).
- Automatic TTL expiration (30 minutes).
- Private keys (d) and ephemeral nonces (k) are NEVER returned in ordinary API responses,
  logs, or exported experiment metadata.
- All cryptographic operations use src/ecdsa/signer.py, src/leakage/generator.py,
  and SageMath (experiments/demo/run_lab_recover.py).
"""

import hashlib
import json
import os
import random
import secrets
import subprocess
import sys
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from src.ecdsa.signer import ECDSA, N, Gx, Gy, point_mul
from src.leakage.generator import LeakageGenerator

LAB_RECOVER_SCRIPT = REPO_ROOT / "experiments" / "demo" / "run_lab_recover.py"
TTL_SECONDS = 1800

_LOCK = threading.Lock()
_SESSIONS: dict[str, dict] = {}


def _prune_expired() -> None:
    now = time.time()
    expired = [sid for sid, s in _SESSIONS.items() if now > s["expires_at"]]
    for sid in expired:
        _SESSIONS.pop(sid, None)


def _get_session(instance_id: str) -> dict:
    if not instance_id or not isinstance(instance_id, str):
        raise ValueError("Missing or invalid instance_id.")
    with _LOCK:
        _prune_expired()
        sess = _SESSIONS.get(instance_id)
        if sess is None:
            raise ValueError("Demonstration instance not found or expired. Please generate a new instance.")
        sess["expires_at"] = time.time() + TTL_SECONDS
        return sess


def _format_pubkey(Q: tuple[int, int]) -> dict:
    qx, qy = Q
    uncompressed = "04" + f"{qx:064x}" + f"{qy:064x}"
    prefix = "02" if (qy % 2 == 0) else "03"
    compressed = prefix + f"{qx:064x}"
    fingerprint = hashlib.sha256(bytes.fromhex(uncompressed)).hexdigest()[:16].upper()
    return {
        "qx_hex": f"0x{qx:064x}",
        "qy_hex": f"0x{qy:064x}",
        "uncompressed_hex": uncompressed,
        "compressed_hex": compressed,
        "fingerprint": fingerprint,
    }


def _mask_scalar(d: int) -> str:
    h = f"{d:064x}"
    return f"0x{h[:4]}{'•' * 56}{h[-4:]}"


def create_instance(seed: int | None = None) -> dict:
    if seed is not None:
        if not (0 <= seed <= 0xFFFFFFFF):
            raise ValueError(f"Seed {seed} out of valid range [0, 2^32 - 1].")
        rng = random.Random(seed)
        d = rng.randrange(1, N)
        Q = point_mul(d, (Gx, Gy))
        source = f"deterministic-seed-{seed}"
    else:
        d, Q = ECDSA.generate_keys()
        source = "csprng-secrets"

    instance_id = f"ng-{secrets.token_hex(8)}"
    expires_at = time.time() + TTL_SECONDS
    pub = _format_pubkey(Q)

    with _LOCK:
        _prune_expired()
        _SESSIONS[instance_id] = {
            "instance_id": instance_id,
            "d": d,
            "Q": Q,
            "pub": pub,
            "seed": seed,
            "source": source,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "expires_at": expires_at,
            "signatures": [],
            "last_leakage_l": None,
        }

    return {
        "instance_id": instance_id,
        "curve": "secp256k1",
        "key_source": source,
        "synthetic_notice": "SYNTHETIC EDUCATIONAL TEST KEY — NOT FOR PRODUCTION OR MAINNET USE",
        "masked_private_key": _mask_scalar(d),
        "public_key": pub,
        "expires_in_seconds": TTL_SECONDS,
        "status": "generated",
    }


def reveal_private_key(instance_id: str) -> dict:
    sess = _get_session(instance_id)
    return {
        "instance_id": instance_id,
        "private_key_hex": f"0x{sess['d']:064x}",
        "synthetic_notice": "TEST-ONLY SYNTHETIC SCALAR — NEVER PERSISTED OR LOGGED",
    }


def sign_custom_message(instance_id: str, message: str) -> dict:
    if not isinstance(message, str) or not message.strip():
        raise ValueError("Message must be a non-empty string.")
    if len(message) > 4096:
        raise ValueError("Message exceeds 4096 character limit.")

    sess = _get_session(instance_id)
    digest_bytes = hashlib.sha256(message.encode("utf-8")).digest()
    z = int.from_bytes(digest_bytes, "big") % N
    if z == 0:
        z = 1

    (r, s), k = ECDSA.sign(z, sess["d"])
    verified = ECDSA.verify(z, (r, s), sess["Q"])

    with _LOCK:
        idx = len(sess["signatures"])
        sess["signatures"].append({
            "index": idx,
            "message_preview": message[:80],
            "digest_hex": digest_bytes.hex(),
            "z": z,
            "r": r,
            "s": s,
            "k": k,
            "verified": verified,
            "msb_val": None,
            "shift": None,
        })
        total = len(sess["signatures"])

    return {
        "instance_id": instance_id,
        "index": idx,
        "message_preview": message[:80],
        "digest_hex": digest_bytes.hex(),
        "r_hex": f"0x{r:064x}",
        "s_hex": f"0x{s:064x}",
        "verified": verified,
        "signature_count": total,
    }


def generate_signature_batch(instance_id: str, m: int, seed: int | None = None) -> dict:
    if not (2 <= m <= 100):
        raise ValueError(f"Signature count m={m} out of valid range [2, 100].")
    if seed is not None and not (0 <= seed <= 0xFFFFFFFF):
        raise ValueError(f"Seed {seed} out of valid range [0, 2^32 - 1].")

    sess = _get_session(instance_id)
    rng = random.Random(seed) if seed is not None else None

    new_sigs = []
    for idx in range(m):
        msg = f"NonceGuard-Lab-{instance_id}-msg-{idx}"
        digest_bytes = hashlib.sha256(msg.encode("utf-8")).digest()
        z = int.from_bytes(digest_bytes, "big") % N
        if z == 0:
            z = 1
        k_override = rng.randrange(1, N) if rng is not None else None
        (r, s), k = ECDSA.sign(z, sess["d"], k=k_override)
        verified = ECDSA.verify(z, (r, s), sess["Q"])
        new_sigs.append({
            "index": idx,
            "message_preview": msg,
            "digest_hex": digest_bytes.hex(),
            "z": z,
            "r": r,
            "s": s,
            "k": k,
            "verified": verified,
            "msb_val": None,
            "shift": None,
        })

    with _LOCK:
        sess["signatures"] = new_sigs
        sess["last_leakage_l"] = None

    return {
        "instance_id": instance_id,
        "signature_count": len(new_sigs),
        "all_verified": all(item["verified"] for item in new_sigs),
        "samples": [
            {
                "index": item["index"],
                "digest_hex": item["digest_hex"],
                "r_hex": f"0x{item['r']:064x}",
                "s_hex": f"0x{item['s']:064x}",
                "verified": item["verified"],
            }
            for item in new_sigs[:5]
        ],
    }


def simulate_leakage(instance_id: str, l: int) -> dict:
    if not (3 <= l <= 128):
        raise ValueError(f"Leaked bits l={l} out of valid range [3, 128].")

    sess = _get_session(instance_id)
    if not sess["signatures"]:
        raise ValueError("No signatures available. Sign a message or generate a signature batch first.")

    previews = []
    with _LOCK:
        for item in sess["signatures"]:
            msb_val, shift = LeakageGenerator.leak_msb(item["k"], l, bit_length=256)
            item["msb_val"] = msb_val
            item["shift"] = shift
            if len(previews) < 5:
                previews.append({
                    "index": item["index"],
                    "msb_hex": hex(msb_val),
                    "msb_bin": format(msb_val, f"0{l}b"),
                    "leaked_bits": l,
                    "unknown_bits": 256 - l,
                })
        sess["last_leakage_l"] = l

    return {
        "instance_id": instance_id,
        "nonce_bits": 256,
        "leaked_bits": l,
        "unknown_bits": 256 - l,
        "signature_count": len(sess["signatures"]),
        "previews": previews,
    }


def run_recovery(instance_id: str, l: int, algo: str = "LLL", compare: bool = False) -> dict:
    if not (3 <= l <= 128):
        raise ValueError(f"Leaked bits l={l} out of valid range [3, 128].")
    algo_norm = str(algo).strip().upper()
    if algo_norm not in ("LLL", "BKZ-20"):
        raise ValueError(f"Unsupported algorithm '{algo}'. Supported: 'LLL', 'BKZ-20'.")

    sess = _get_session(instance_id)
    sigs = sess["signatures"]
    m = len(sigs)
    if not (2 <= m <= 100):
        raise ValueError(f"Need between 2 and 100 signatures for Kannan lattice recovery (currently {m}).")

    # Ensure leakage corresponds to the requested l on the actual nonces k
    if sess.get("last_leakage_l") != l:
        simulate_leakage(instance_id, l)

    qx, qy = sess["Q"]
    public_payload = {
        "qx": str(qx),
        "qy": str(qy),
        "l": l,
        "algo": algo_norm,
        "compare": bool(compare),
        "signatures": [
            {
                "r": str(item["r"]),
                "s": str(item["s"]),
                "z": str(item["z"]),
                "msb_val": str(item["msb_val"]),
                "shift": int(item["shift"]),
            }
            for item in sigs
        ],
    }

    timeout_s = 60.0 if (algo_norm == "BKZ-20" or compare) else 35.0
    proc = subprocess.run(
        ["sage", "-python", str(LAB_RECOVER_SCRIPT)],
        cwd=str(REPO_ROOT),
        input=json.dumps(public_payload),
        capture_output=True,
        text=True,
        timeout=timeout_s,
        check=True,
    )
    sage_res = json.loads(proc.stdout)

    return {
        "instance_id": instance_id,
        "key_info": {
            "curve": "secp256k1",
            "public_key": sess["pub"],
            "key_source": sess["source"],
        },
        "signature_info": {
            "count": m,
            "samples": [
                {
                    "index": item["index"],
                    "digest_hex": item["digest_hex"],
                    "r_hex": f"0x{item['r']:064x}",
                    "s_hex": f"0x{item['s']:064x}",
                }
                for item in sigs[:5]
            ],
        },
        "leakage_info": {
            "leaked_bits": l,
            "unknown_bits": 256 - l,
            "known_prefixes": [
                {
                    "index": item["index"],
                    "msb_hex": hex(item["msb_val"]),
                    "msb_bin": format(item["msb_val"], f"0{l}b"),
                }
                for item in sigs[:5]
            ],
        },
        "math_process": {
            "hnp_examples": sage_res.get("hnp_examples", []),
            "error_bound_bits": sage_res.get("error_bound_bits"),
            "error_bound_hex": sage_res.get("error_bound_hex"),
            "lattice_dimension": sage_res.get("lattice_dimension"),
            "algorithm": sage_res.get("algorithm", algo_norm),
        },
        "experiment_result": {
            "runtime_seconds": sage_res.get("runtime_seconds"),
            "gap_bits": sage_res.get("gap_bits"),
            "margin_bits": sage_res.get("margin_bits"),
            "gh_bits": sage_res.get("gh_bits"),
            "target_norm_bits": sage_res.get("target_norm_bits"),
            "candidates_checked": sage_res.get("candidates_checked"),
            "recovered": sage_res.get("recovered"),
            "verified": sage_res.get("verified"),
            "verification_label": sage_res.get("verification_label"),
        },
        "comparison": sage_res.get("comparison"),
    }


def reset_instance(instance_id: str) -> dict:
    with _LOCK:
        existed = _SESSIONS.pop(instance_id, None) is not None
    return {
        "instance_id": instance_id,
        "cleared": existed,
        "status": "cleared",
    }

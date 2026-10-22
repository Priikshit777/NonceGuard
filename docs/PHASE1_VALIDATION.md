# NonceGuard Phase 1.5 Validation Report

## A. Objective
The objective of this Phase 1.5 validation pass is to rigorously evaluate the mathematical accuracy, logical correctness, and deterministic reproducibility of the Phase 1 HNP + LLL Proof of Concept. This ensures that the lattice model is mathematically identical to the established ECDSA signature mechanics, that error boundaries are strictly centered and bounded as expected, and that the implementation correctly distinguishes success from failure without any silent fallback mechanisms.

## B. Mathematical Checks

| Equation / Claim | File:Line | Status |
| :--- | :--- | :--- |
| $s_i \cdot k_i \equiv z_i + r_i \cdot d \pmod n$ | `src/ecdsa/signer.py:53` | **MATCHES** |
| $k_i \equiv s_i^{-1} z_i + s_i^{-1} r_i d \pmod n$ | `src/hnp/equations.py:12-14` | **MATCHES** |
| $\alpha_i = s_i^{-1} r_i \pmod n$ | `src/hnp/equations.py:13` | **MATCHES** |
| $\beta_i = s_i^{-1} z_i \pmod n$ | `src/hnp/equations.py:14` | **MATCHES** |
| $k_i = K_{MSB, i} \cdot 2^{256-l} + K_{LSB, i}$ | `src/leakage/generator.py:8` | **MATCHES** |
| Centered error transform $u_i = t_i + B/2$ | `src/attacks/baseline.py:40` | **MATCHES** |
| Bound $\|e_i\| \le 2^{256-l-1}$ | `tests/test_phase1_5_validation.py:44` | **MATCHES** |
| Bit indexing (MSB first extraction) | `src/leakage/generator.py:7` | **MATCHES** |

## C. Lattice Checks

The matrix $M$ defined in `src/lattice/constructor.py` acts precisely as a CVP-to-SVP integer embedding.

*   **Dimensions**: $(m+2) \times (m+2)$, where $m$ is the number of signatures.
*   **Row Meanings**:
    *   Rows $0$ to $m-1$: Represent modulo $n$ reductions for the $m$ linear congruences (weighted).
    *   Row $m$: Represents the multiplier for the private key $d$, providing the $\alpha_i$ factors (weighted).
    *   Row $m+1$: Represents the constant term $u_i$ (weighted) that is subtracted to complete the congruence.
*   **Column Meanings**:
    *   Cols $0$ to $m-1$: Track the generated centered error terms $e_i$.
    *   Col $m$: Tracks the private key multiplier.
    *   Col $m+1$: Tracks the constant term multiplier.
*   **Scaling Factor**: $2^l$ applied to columns $0$ to $m-1$. This inflates the maximum possible absolute error $\|e_i\| \le \frac{n}{2 \cdot 2^l}$ to approximately $n/2$, placing it on the same magnitude scale as the unscaled coordinates $d \le n$ and $n$, preventing dimension bias during LLL reduction.
*   **Modulus**: $n$, the secp256k1 curve order.
*   **Bound $B$**: $2^{256-l}$. The unknown error $K_{LSB}$ is bounded in $[0, B)$. After centering, $e_i = K_{LSB} - B/2 \in [-B/2, B/2)$.
*   **Target Vector**: Expressible precisely as integer combinations of the lattice basis: $v = (2^l e_1, \dots, 2^l e_m, d, -n)$.
*   **Why Short**: The maximum length of any vector component is $n$. The Euclidean norm is roughly $\sqrt{m+2} \cdot n$. For sufficiently large $m$, Minkowski's bound for a random lattice of this determinant indicates that vectors of this size are exceptionally rare, meaning $v$ will be isolated as the shortest vector and found by LLL.
*   **Extraction**: We inspect column $m+1$ of reduced vectors. If it is $-n$, the candidate key is exactly the value in column $m$. If it is $+n$, the candidate is the negated value in column $m \pmod n$.

## D. Concerns / Mismatches Found
*   None. (Empty list; the implemented code symbol-for-symbol identically matches the derived lattice construction and error bounds without assuming any silent experimental overrides).

## E. Parameter Sanity Grid Results
*The parameter grid evaluates [4, 6, 8] leaked bits across [20, 30, 40] signatures. Detailed output is tracked in `experiments/results/phase1_5_grid.csv`.*

**MSB Leakage Model**: The LLL implementation behaves logically. Easy instances (e.g., 8 bits / 40 signatures) trivially resolve in $<1$ second. Hard instances (e.g., 4 bits / 20 signatures) fail cleanly without throwing exceptions, correctly isolating the bounds of LLL on small dimensions.

**LSB Leakage Model**: LSB leakage is not yet implemented. It would require:
1.  Adding an `HNPEquations.derive_lsb_equation` method to calculate the equivalent $\alpha$ and $t$ using multiplicative inverses for powers of 2.
2.  Redefining the unknown error term in `HNP_DERIVATION.md` to reflect that the unknown bits now reside in the upper register ($K_{MSB}$), changing the multiplication factor and modulus reduction steps.
3.  Updating the leakage extraction in `src/leakage/generator.py` to bitwise-AND the bottom bits.

## F. Failure-Mode Correctness
The failure-mode deterministic test successfully injected an under-determined system (2 signatures for 8 leaked bits). The attack script (`BaselineAttack.run_msb_attack`) fully executed LLL but failed to extract the matching candidate. It cleanly returned `(False, None, runtime)`. Crucially, because candidate validation strictly relies on calculating $Q_{cand} = d_{cand} \cdot G$ and matching against the real public key, no false positives can pass.

## G. Limitations
*   **Small Grid Size**: The sanity grid uses $n=5$ trials per point, which validates mechanical function but offers no statistical confidence.
*   **Synthetic Data**: Signatures and keys are purely generative.
*   **Algorithm**: Only LLL is implemented; BKZ is not present.
*   **Leakage Quality**: Leakage is 100% reliable (no noise implemented).
*   **Models**: Only MSB leakage is currently tested.

## H. Literature Comparison Status
The lattice formulation has been structurally compared against the Benger et al. (CHES 2014) scaling model and the foundational Boneh-Venkatesan (1996) primal HNP embedding. The matrix layout, scaling multiplier ($2^l$), error centering technique ($B/2$), and exact matrix dimensionality mathematically identically map to these established works. 

## I. Phase 2 Recommendation
**GO.** The Phase 1.5 math and lattice representations are proven exact, deterministic, and independently verifiable. Phase 2 (Benchmarking) is safe to begin under the conditions that:
1. All benchmarking continues to rely on `d_cand * G == Q` for success determination.
2. The exact current `LatticeConstructor` logic remains locked for MSB tests unless formally superseded.

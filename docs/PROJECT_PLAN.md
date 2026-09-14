# NonceGuard Project Plan

## Project Title
NonceGuard: An Empirical Study of Lattice-Based ECDSA Key Recovery Under Partial and Noisy Nonce Leakage

## Research Objective
The objective is to build an empirical benchmark framework to study how different factors—such as nonce leakage quantity, number of signatures, leakage reliability (noise), and lattice reduction strength (LLL vs. BKZ)—affect the success and computational cost of HNP-based ECDSA key recovery.

## Research Question
"How do leakage quantity, signature volume, reduction strength, and leakage reliability affect HNP-based ECDSA key recovery?"

*(Broader Question: "How do different HNP-solving strategies behave under controlled partial and noisy nonce leakage, and where are the practical boundaries between classical lattice reduction and modern HNP-solving techniques?")*

## Why This Problem Matters
While theoretical and standard HNP + LLL/BKZ attacks on ECDSA are well-established, practical implementations often rely on perfect side-channel leakage. Understanding the specific thresholds where lattice reduction fails due to noise or insufficient data is critical for both offensive evaluations and defensive implementations.

## Mathematical Foundation
- **ECDSA Formulation**: Based on standard secp256k1 signing operations.
- **HNP Formulation**: The Hidden Number Problem translates the known signatures and partial knowledge of the nonce into a set of linear congruences.
- **Lattice Construction**: The congruences are embedded into a lattice such that the target private key corresponds to the shortest vector in the lattice. *(Specific formulations require verification against standard literature).*

## Threat / Leakage Model
- **Attacker Capabilities**: Access to a set of valid ECDSA signatures, messages, and the public key.
- **Leakage**: The attacker obtains a specific number of MSB or LSB of the nonce for each signature.
- **Noise**: The obtained bits may have controlled error rates (e.g., 95% correct, 5% incorrect).

## Planned Attack Pipeline
1. Generate synthetic private key (secp256k1).
2. Generate synthetic ECDSA signatures.
3. Generate controlled nonce leakage.
4. Construct the HNP instance.
5. Construct the corresponding lattice.
6. Apply lattice reduction (LLL / BKZ).
7. Extract the candidate private key.
8. Verify candidate key against public key/signatures.

## Experimental Variables
- **Leakage type**: MSB / LSB
- **Leaked bits**: 3, 4, 5, 6, 8 bits
- **Number of signatures**: 10, 20, 30, 40, 50
- **Reduction algorithm**: LLL, BKZ-10, BKZ-20
- **Noise levels**: 100%, 95%, 90%, 80% correct

## Metrics
- Attack Success / Failure (Binary, based on strict key verification)
- Runtime and Computational Cost
- Lattice Dimension
- Verification Result

## Planned Phases
- **Phase 0**: Research & Technical Design
- **Phase 1**: Minimal Working Attack (Proof of Concept)
- **Phase 2**: Testing (Unit and Integration)
- **Phase 3**: Benchmark Harness (Clean Leakage)
- **Phase 4**: Noisy Leakage Benchmark
- **Phase 5**: Analysis and Visualization
- **Phase 6**: Exploration of Modern Methods (e.g., Guessing-Bits)

## Scope Limitations
- Synthetic data only; no live funds or real keys.
- Focus on secp256k1.
- Project scope constrained to a 5th-semester B.Tech level.
- Excludes implementation of entirely novel lattice constructions.

## Reproducibility Strategy
- Use fixed, recorded random seeds across all experiments.
- Log all experimental parameters, software versions, and hardware configurations in CSV/JSON formats.

## Safety Boundaries
- Ensure the code cannot be accidentally pointed at live cryptographic wallets.
- Strictly separate cryptographic generation from attack logic.

# NonceGuard Research Gap Analysis

## Established Work
The core vulnerabilities of ECDSA with biased or leaked nonces have been known for decades. Standard attacks model this as a Hidden Number Problem (HNP) and solve it using lattice reduction techniques (LLL, BKZ). 

## Existing Implementations
Many existing Proofs-of-Concept and academic scripts demonstrate HNP-based key recovery. However, they are often scattered, lack rigorous benchmarking frameworks, or assume perfectly clean leakage.

## Our Proposed Contribution
Our contribution is an **empirical benchmark framework** and an exhaustive study of the boundaries of standard attacks. We systematically evaluate the trade-offs between leaked bits, signature volume, lattice reduction strength, and, crucially, **leakage noise/unreliability**. 

*(Note: Our benchmark/atlas is our proposed contribution / requires verification. We are evaluating existing techniques, not inventing new lattice constructions.)*

## Claims We Must NOT Make
- We must not claim that the basic ECDSA + HNP + LLL attack is our novel invention.
- We must not claim to have broken secp256k1 inherently; we are exploiting controlled side-channel leakage.
- We must not assert that our experimental boundaries represent an absolute theoretical limit, but rather empirical performance within the defined constraints.

## Remaining Novelty Uncertainty
The exact empirical thresholds (e.g., where BKZ-20 fails under 90% noisy leakage with 40 signatures) are unknown and will form the core of the project's findings. Evaluating whether modern methods (like Guessing-Bits or Predicate-BDD) provide tangible benefits under these specific constraints remains a topic for Phase 6 exploration.

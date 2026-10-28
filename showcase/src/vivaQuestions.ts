import { VivaQuestion } from './components/VivaPrepPanel';

export const overviewVivaQuestions: VivaQuestion[] = [
  {
    question: "What problem does NonceGuard investigate?",
    answer: "NonceGuard investigates how small amounts of partial ephemeral nonce leakage (3 to 8 leading bits per signature) in ECDSA over secp256k1 can be leveraged to recover the signer's full 256-bit private key using polynomial-time lattice reduction algorithms.",
    takeaway: "Even minor side-channel leakage breaks discrete-logarithm security when multiple signatures are combined."
  },
  {
    question: "Why are ECDSA nonces critically important?",
    answer: "In ECDSA, each signature requires a secret scalar k uniformly chosen from [1, n-1]. If nonces repeat or leak even partial bits, the non-linear relationship can be rearranged into linear modular equations that expose private key d.",
    takeaway: "Nonces must remain completely unpredictable, uniform, and confidential; nonce reuse or bias is catastrophic."
  },
  {
    question: "What is the primary contribution of this project?",
    answer: "NonceGuard provides a reproducible, end-to-end empirical framework that constructs Kannan embedding lattices from partial MSB leakage, maps the empirical transition boundary for secp256k1 (0% recovery at l<=5 bits up to 100% at l=8, m>=40), evaluates LLL vs BKZ-20 on 68 paired instances, benchmarks against published literature (Breitner-Heninger 2019), and explores noisy timing leakage under a Minerva-inspired model.",
    takeaway: "Empirically characterizes the transition from discrete-log hardness to lattice tractability on secp256k1 with 100% cryptographic public-key verification."
  }
];

export const phase2aVivaQuestions: VivaQuestion[] = [
  {
    question: "What is partial MSB leakage?",
    answer: "MSB (Most Significant Bit) leakage occurs when an implementation leaks the top l bits of ephemeral nonce k. In timing side channels, small nonces (with leading zeros) compute faster; in cache or power side channels, bit-by-bit execution may reveal prefixes. Knowing the top l bits constrains the remaining unknown nonce bits to an interval of width 2^(256-l).",
    takeaway: "Knowing the top l bits constrains the remaining unknown nonce bits to an interval of width 2^(256-l)."
  },
  {
    question: "What is the Hidden Number Problem (HNP)?",
    answer: "Formulated by Boneh and Venkatesan (1996), the HNP asks to recover a hidden scalar d given multipliers t_i and approximations to (t_i * d mod n). In ECDSA, rearranging the signature equation s_i * k_i = z_i + r_i * d mod n isolates private key d into standard HNP congruences.",
    takeaway: "HNP converts modular discrete-log relationships into bounded linear equations solvable via lattice SVP/CVP."
  },
  {
    question: "Why do signature counts matter?",
    answer: "Each signature provides an independent equation with l bits of information. To recover a 256-bit key, the information-theoretic threshold requires m * l >= 256 (rho_info >= 1.0). In practice, polynomial-time algorithms like LLL require an overdetermined system (rho_info >= 1.25) to overcome basis reduction approximations.",
    takeaway: "Lower per-signature leakage l requires higher signature volume m to reach solvable lattice dimensions."
  },
  {
    question: "Why does every recovered candidate need cryptographic verification?",
    answer: "Lattice reduction produces short basis vectors, but not all short vectors encode the true private scalar d. A candidate d_cand extracted from a basis vector is only genuine if scalar multiplication [d_cand]G reproduces the signer's public key Q exactly. NonceGuard gates all recovery metrics on [d_cand]G == Q.",
    takeaway: "Vector shortness and determinant gaps are heuristic; only [d_cand]G == Q constitutes mathematical proof of recovery."
  }
];

export const phase2bVivaQuestions: VivaQuestion[] = [
  {
    question: "What is the difference between LLL and BKZ?",
    answer: "LLL is a polynomial-time algorithm (O(D^4 log B)) that inspects adjacent 2-dimensional basis blocks. BKZ (Block Korkine-Zolotarev) operates on larger block sizes beta (e.g. beta=20), calling exact SVP solvers within each projected block for a much stronger basis reduction at exponential block-size cost.",
    takeaway: "BKZ achieves shorter vectors than LLL at the price of higher computational runtime."
  },
  {
    question: "Why might stronger reduction help near the boundary?",
    answer: "Near the empirical boundary (e.g. l=6 bits, m=40-50), the target vector sits slightly outside the Lovász approximation bound of LLL. BKZ-20's smaller Root Hermite Factor (delta_0 approx 1.013 vs LLL's 1.021) allows it to isolate shorter planted vectors that LLL misses.",
    takeaway: "Block reduction shifts the recovery boundary toward lower signature counts and smaller leakage margins."
  },
  {
    question: "What did our 68 paired instances show?",
    answer: "Across 68 paired instances with identical seeds and inputs, BKZ-20 succeeded in 49/68 cases (72.1%) while LLL succeeded in 14/68 (20.6%). In 35 instances (51.5%), BKZ-20 recovered the key where LLL failed, with 0 instances where LLL succeeded and BKZ-20 failed. One additional instance has an LLL-only result and is documented separately as incomplete.",
    takeaway: "Demonstrates a 51.5% empirical recovery advantage for BKZ-20 in the near-boundary transition region."
  },
  {
    question: "Why can we not generalize the pilot results universally?",
    answer: "The 68 paired instances represent a focused pilot concentrated near the critical boundary (l=6-7 bits, m=30-50). They are not a random sample across all possible curves, dimensions, or leakage models, so the 51.5% margin is an empirical pilot finding, not a universal theorem.",
    takeaway: "Empirical findings characterize this specific secp256k1 parameter regime rather than all lattice reductions."
  }
];

export const replicationVivaQuestions: VivaQuestion[] = [
  {
    question: "Which published research motivated the benchmark comparison?",
    answer: "Breitner and Heninger's 2019 paper 'Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies', which analyzed Bitcoin/Ethereum signature vulnerabilities under biased nonces.",
    takeaway: "NonceGuard benchmarks against the foundational empirical work in cryptocurrency lattice cryptanalysis."
  },
  {
    question: "How does our lattice formulation differ from Breitner-Heninger?",
    answer: "Breitner and Heninger used an m-dimensional CVP Babai nearest plane formulation. NonceGuard implements Kannan's (m+2)-dimensional embedding, which plants the private key and modular offset into an integer SVP basis reduced directly via LLL/BKZ.",
    takeaway: "Kannan embedding solves SVP on an (m+2) integer lattice without a separate Babai round."
  },
  {
    question: "Why is this a comparison rather than an exact reproduction?",
    answer: "Our experiments use a different lattice embedding dimension (m+2 vs m), different basis scaling weights, synthetic secp256k1 instances, and SageMath/FPLLL rather than Breitner-Heninger's specific CVP solver implementation. The comparison validates that our recovery rates match published thresholds while operating through a distinct SVP formulation.",
    takeaway: "Validates the underlying mathematical threshold independently across different algorithmic formulations."
  }
];

export const demoVivaQuestions: VivaQuestion[] = [
  {
    question: "What is the purpose of each preset demonstration?",
    answer: "Preset 1 (l=8, m=40, seed=7300) demonstrates an above-threshold instance (rho_info=1.25) where a positive Gaussian Heuristic gap (+1.07 bits) leads to successful LLL recovery. Preset 2 (l=5, m=50, seed=5400) demonstrates a sub-threshold instance (rho_info=0.98, gap=-0.53 bits) where recovery fails predictably.",
    takeaway: "Presets provide reproducible reference points showing both sides of the empirical phase transition."
  },
  {
    question: "How does the selected random seed affect reproducibility?",
    answer: "The seed deterministically initializes the PRNG for private key generation, ephemeral nonces k_i, and message hashes z_i. Running with the identical seed and parameters produces the exact same signatures, lattice matrix, reduction steps, and candidate vector.",
    takeaway: "Complete end-to-end determinism ensures any examiner or peer can reproduce the exact run independently."
  },
  {
    question: "What happens when recovery fails?",
    answer: "A failed recovery is a valid experimental outcome, not a software bug. When the lattice dimension and leakage margin are below threshold, LLL's reduced basis does not contain the planted target vector, and none of the basis rows satisfy [d_cand]G == Q.",
    takeaway: "Non-recovery confirms that sub-threshold instances remain cryptographically secure against the tested reduction algorithm."
  },
  {
    question: "How do we verify a candidate?",
    answer: "For each basis row vector b_i, candidate scalar d_cand = |b_{i, m}| is extracted. We perform point multiplication [d_cand]G on secp256k1 and compare the resulting point to signer's public key Q. If equal, the private key is authenticated.",
    takeaway: "Cryptographic verification guarantees zero false positives; keys are never accepted on heuristics alone."
  }
];

export const pipelineVivaQuestions: VivaQuestion[] = [
  {
    question: "How does ECDSA produce its signature?",
    answer: "For a message hash z and private key d, the signer chooses secret nonce k, computes curve point (x_1, y_1) = [k]G, sets r = x_1 mod n, and computes s = k^(-1)(z + r*d) mod n. The signature is the pair (r, s).",
    takeaway: "Signature binds ephemeral k, secret d, message z, and curve point coordinate r."
  },
  {
    question: "How does partial nonce information become an HNP constraint?",
    answer: "Rearranging s = k^(-1)(z + r*d) gives s*k = z + r*d mod n. Multiplying by s^(-1) gives k = s^(-1)z + s^(-1)r*d mod n. If the top l bits of k are known as prefix a, we write k = a*2^(256-l) + b where 0 <= b < 2^(256-l). This yields a modular linear inequality in private key d.",
    takeaway: "Partial knowledge converts an unknown modular scalar into a bounded error term."
  },
  {
    question: "What is a lattice?",
    answer: "A lattice L is the set of all integer linear combinations of linearly independent basis vectors b_0, ..., b_{D-1} in R^D. In NonceGuard, the basis matrix M defines a discrete integer grid containing all modular relations of the HNP instances.",
    takeaway: "A discrete integer subgroup of Euclidean space where short vectors encode algebraic relations."
  },
  {
    question: "What does lattice reduction do?",
    answer: "Given an arbitrary, skewed basis for lattice L, reduction algorithms (LLL, BKZ) find a new basis whose vectors are short and nearly orthogonal. If the planted target vector containing d is shorter than random lattice vectors, reduction finds it.",
    takeaway: "Transforms an intractable search problem into polynomial-time shortest vector discovery."
  },
  {
    question: "How does public-key verification confirm a recovered candidate?",
    answer: "We compute Q_cand = [d_cand]G. Due to the hardness of the Elliptic Curve Discrete Logarithm Problem (ECDLP), it is computationally infeasible to find d_cand != d such that [d_cand]G == Q. Thus, point equality strictly confirms recovery.",
    takeaway: "Relies on ECDLP asymmetry to authenticate the recovery with absolute certainty."
  }
];

export const noisyLeakageVivaQuestions: VivaQuestion[] = [
  {
    question: "What makes the leakage noisy?",
    answer: "In real-world physical side channels, execution times are corrupted by operating system scheduling, cache interrupts, measurement jitter, and thermal noise. Instead of clean MSB bits, the attacker observes continuous timing values T_i affected by Gaussian noise epsilon_i ~ N(0, sigma^2).",
    takeaway: "Noise creates uncertainty about the exact bit length and bounds of the nonce."
  },
  {
    question: "How does the timing model work?",
    answer: "In scalar multiplication (e.g. Montgomery ladder or double-and-add without constant-time masking), the execution time is proportional to the nonce bit-length: T_i = base + iter_time * bit_length(k_i) + epsilon_i. Signatures with leading zeros execute in fewer iterations and take less time.",
    takeaway: "Elapsed time serves as a noisy proxy for nonce bit length."
  },
  {
    question: "What is the estimator's role?",
    answer: "The estimator takes noisy timing observations T_i and computes posterior probabilities for each nonce's bit length using Gaussian likelihood and Bayes' rule. It ranks signatures to select the most likely short nonces and sets conservative geometric bounds B_i for variable-bound Kannan lattices.",
    takeaway: "Converts noisy analog timing observations into discrete geometric lattice bounds."
  },
  {
    question: "How does our extension differ from Minerva?",
    answer: "Minerva (Jančár et al. 2020) analyzed physical hardware vulnerabilities on Athena IDProtect smartcards using rank-order empirical distributions. NonceGuard's extension is a synthetic software study using a calibrated Gaussian noise model and a Bayesian posterior bound estimator.",
    takeaway: "A synthetic Minerva-inspired algorithmic adaptation, not a physical hardware reproduction."
  },
  {
    question: "What remains unvalidated in the noisy extension?",
    answer: "Physical oscilloscope/EM power traces were not acquired. Furthermore, candidate pools were pre-filtered with 50-54 short nonces rather than filtering from an unconstrained stream of ~25,000 random signatures, and a known theoretical Bayesian prior mismatch exists between the candidate pool and the geometric prior.",
    takeaway: "Results establish synthetic feasibility under noise, with documented protocol constraints."
  }
];

export const limitationsVivaQuestions: VivaQuestion[] = [
  {
    question: "What do the Gaussian Heuristic gap and LLL margin measure?",
    answer: "The Gaussian Heuristic predicts the expected length of the shortest non-zero vector in a random lattice of dimension D and determinant det(L). The gap Delta_GH = log2(GH) - log2(||v||) measures how much shorter the target vector is than random vectors. The LLL margin (Delta_GH - 0.0286*D) accounts for LLL's worst-case approximation factor.",
    takeaway: "Heuristic figures of merit indicating whether the target vector is likely to be isolated."
  },
  {
    question: "What does the experimental evidence actually establish?",
    answer: "The experiments establish that on secp256k1, MSB nonce leakage of l >= 8 bits allows 100% verified key recovery under LLL with m >= 40 signatures, that l <= 5 bits resists LLL across m <= 50, that BKZ-20 provides an empirical +51.5% recovery advantage near the boundary, and that noisy timing leakage can be solved with variable-bound lattices.",
    takeaway: "Rigorous empirical mapping of the secp256k1 HNP transition boundary with zero false positives."
  },
  {
    question: "What are the main limitations?",
    answer: "1) Hardware traces were not collected; 2) Noisy candidate pools used pre-filtered signatures rather than unconstrained sampling; 3) Phase 2B BKZ-20 was evaluated on a 68-instance pilot, not a universal benchmark; 4) secp256k1 was the sole curve tested; 5) Positive heuristic margins do not guarantee recovery.",
    takeaway: "Clear scientific boundaries prevent overgeneralization beyond the measured evidence."
  }
];

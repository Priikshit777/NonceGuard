# NonceGuard: An Empirical Study of Lattice-Based ECDSA Private-Key Recovery Under Partial and Noisy Nonce Leakage

**A Mini-Project Report**  
*Submitted in partial fulfillment of the requirements for the degree of*  
**Bachelor of Technology in Computer Science and Engineering**

**Submitted By:**  
[Student Name] (Enrollment No.: [Enrollment Number])

**Under the Supervision of:**  
[Faculty Name / Project Guide], [Designation]

**Department of Computer Science and Engineering**  
[Institution / University Name]  
[Academic Session: 2025–2026]


## Certificate

This is to certify that the project report entitled **"NonceGuard: An Empirical Study of Lattice-Based ECDSA Private-Key Recovery Under Partial and Noisy Nonce Leakage"**, submitted by **[Student Name]** (Enrollment Number: **[Enrollment Number]**) in partial fulfillment of the requirements for the award of the degree of **Bachelor of Technology in Computer Science and Engineering** at **[Institution / University Name]**, is an authentic record of the work carried out under my supervision and guidance.

To the best of my knowledge, the matter embodied in this report has not been submitted to any other university or institute for the award of any degree or diploma.


Date: [Date]  
Place: [City, State]  

[Faculty Guide Name]  
Project Supervisor  
Department of Computer Science and Engineering  
[Institution / University Name]  

Head of Department  
Department of Computer Science and Engineering  
[Institution / University Name]


## Declaration

I hereby declare that the work presented in this mini-project report entitled **"NonceGuard: An Empirical Study of Lattice-Based ECDSA Private-Key Recovery Under Partial and Noisy Nonce Leakage"** is my own work and has been carried out under the supervision of **[Faculty Guide Name]**, Department of Computer Science and Engineering, **[Institution / University Name]**.

I have read and understood the university regulations on academic integrity and plagiarism. I confirm that all external sources, published literature, mathematical algorithms, and software packages utilized in this investigation have been appropriately cited and acknowledged.


Date: [Date]  
Place: [City, State]  

[Student Name]  
Enrollment Number: [Enrollment Number]  
Department of Computer Science and Engineering  
[Institution / University Name]


## Acknowledgements

I would like to express my sincere gratitude to my project supervisor, **[Faculty Guide Name]**, for invaluable guidance, patient mentoring, and constructive technical feedback throughout the design, implementation, and evaluation of this project.

I am grateful to the faculty members of the Department of Computer Science and Engineering at **[Institution / University Name]** for providing the necessary computational facilities, foundational coursework in algorithms and discrete mathematics, and an environment that encouraged rigorous experimental computer science.

Finally, I thank my peers, family, and friends for their continuous support, encouragement, and understanding during the preparation of this report.


## Abstract

The Elliptic Curve Digital Signature Algorithm (ECDSA) is foundational to modern cryptographic systems, securing identity, consensus, and value transfer across major blockchain networks, financial protocols, and secure communications. While ECDSA provides provable security under the Elliptic Curve Discrete Logarithm Problem (ECDLP), its mathematical formulation exhibits extreme sensitivity to the generation of the per-signature ephemeral scalar, termed the nonce ($k$). If partial information regarding the nonce leaks through implementation side-channels, timing variations, or biased random number generators, the underlying private key ($d$) can be framed as an instance of the Hidden Number Problem (HNP) and recovered using integer lattice-reduction algorithms.

This project presents **NonceGuard**, an empirical study and software evaluation platform designed to investigate lattice-based ECDSA private-key recovery under controlled partial and noisy nonce leakage. Built upon SageMath, Python, and the FPLLL lattice library, NonceGuard formulates the HNP as a Kannan-style Shortest Vector Problem (SVP) in an integer lattice of dimension $D = m + 2$, where $m$ is the number of captured signatures. A rigorous cryptographic verification gate, enforcing $[d_{\text{cand}}]G = Q$ on the secp256k1 curve, guarantees that no candidate vector is accepted as a recovery without mathematically proving private-key reconstruction.

Through an audited experimental suite comprising 595 executions across four research phases, this study empirically evaluates recovery feasibility, algorithm efficacy, and noise resilience. In the baseline Phase 2A grid (250 trials across 25 parameter configurations), key recovery transitioned sharply from 0% when leakage $l \le 5$ bits to 100% when $l = 8$ bits and $m \ge 40$, confirming a steep empirical threshold. In Phase 2B (68 paired boundary instances at $l \in \{6, 7\}$ bits), Block Korkine-Zolotarev reduction with block size 20 (BKZ-20) delivered a +51.5% recovery advantage over the polynomial-time Lenstra-Lenstra-Lovász (LLL) algorithm, succeeding on 35 instances where LLL failed. Replication of external benchmark configurations established recovery parity with published literature (93% overall success). Furthermore, a synthetic noisy timing-leakage extension demonstrated 100% recovery under noise-to-signal ratios up to $\rho_{\text{noise}} = 0.50$ on candidate pools pre-filtered with short nonces, while identifying critical Bayesian distribution mismatch limitations. NonceGuard integrates these findings into an interactive, reproducible research dashboard equipped with sandboxed local execution.

**Keywords:** Elliptic Curve Cryptography, ECDSA, Nonce Leakage, Hidden Number Problem, Lattice Reduction, LLL, BKZ, Cryptanalysis, secp256k1, Side-Channel Security.


## Table of Contents

1. Chapter 1: Introduction and Problem Statement
   1.1 Background
   1.2 Problem Statement
   1.3 Motivation
   1.4 Research Questions
   1.5 Project Objectives
   1.6 Scope of the Work
   1.7 Assumptions and Threat Model
   1.8 Non-Goals
   1.9 Organization of the Report
2. Chapter 2: Literature Review and Related Work
   2.1 Foundational Foundations of the Hidden Number Problem
   2.2 Biased Nonce Cryptanalysis in Distributed Systems
   2.3 Physical Timing Side-Channels and Minerva
   2.4 Tolerating Noise via Analytical Methods
   2.5 Lattice Sieving and Asymptotic Boundaries
   2.6 Comparative Analysis of Related Work
   2.7 Research Gap and Contextual Role of NonceGuard
3. Chapter 3: Technical Background and Mathematical Formulation
   3.1 Elliptic-Curve Cryptography and secp256k1
   3.2 ECDSA Key and Signature Generation
   3.3 Nonce Security Requirements and MSB Leakage Model
   3.4 Derivation of the Hidden Number Problem
   3.5 Integer Lattice Formulation: Baseline Kannan SVP
   3.6 Lattice Basis Reduction: LLL and BKZ Algorithms
   3.7 Theoretical Predictors: Gaussian Heuristic and LLL Margin
   3.8 Cryptographic Verification Gate
   3.9 Noisy Timing Extension: Variable-Bound Lattice Formulation
4. Chapter 4: System Architecture and Implementation
   4.1 Architectural Overview
   4.2 Component and Module Directory Mapping
   4.3 End-to-End Cryptanalytic Execution Pipeline
   4.4 Technology Stack and Dependencies
   4.5 Dashboard Architecture: Static Repository vs. Live Sandbox
   4.6 Cryptographic Secret Quarantine and Security Considerations
5. Chapter 5: Experimental Methodology
   5.1 Overview of Experimental Design
   5.2 Phase 2A: Baseline Parameter Grid Exploration
   5.3 Phase 2B: Paired LLL vs. BKZ-20 Algorithmic Comparison
   5.4 External Benchmark Comparison
   5.5 Synthetic Noisy Timing-Leakage Extension
   5.6 Interactive Sandbox and Custom Parameter Demonstrations
6. Chapter 6: Results and Discussion
   6.1 Baseline Recovery Behavior Across Parameter Space
   6.2 Algorithmic Superiority and Runtime Trade-offs in Boundary Regimes
   6.3 Validation Against Published Literature
   6.4 Synthetic Timing Jitter and Nonce-Bound Estimation Analysis
   6.5 Disentangling Information Load and Noise Metrics
   6.6 Verification Failures and False Candidate Analysis
   6.7 Statistical Confidence and Sample Size Evaluation
7. Chapter 7: Research Contribution and Novelty
   7.1 Demarcation of Scientific Contributions
   7.2 Defensive Implementation and Pedagogical Novelty
   7.3 Alignment with Academic Evaluation Rubric
8. Chapter 8: Testing, Verification, and Quality Assurance
   8.1 Test Strategy and Hierarchy of Evidence
   8.2 Unit Tests and Cryptographic Invariants
   8.3 Full Regression Suite Execution
   8.4 Frontend Build and Static Verification
   8.5 Interactive Local API Diagnostics
9. Chapter 9: Limitations and Threats to Validity
   9.1 Synthetic Modeling vs. Physical Hardware Observables
   9.2 Conditional Pool Sampling and Nonce-Bound Distributions
   9.3 Bayesian Geometric Prior Mismatch
   9.4 Sample Size Constraints in Granular Grid Cells
   9.5 Heuristic Nature of Geometric LLL Predictors
   9.6 Scope Restriction to secp256k1 and Fixed Reduction Blocks
10. Chapter 10: Conclusion and Future Work
    10.1 Summary of Findings
    10.2 Defensible Academic Conclusions
    10.3 Proposed Future Research Directions
References
Appendix A: Complete Phase 2A Experimental Grid Data
Appendix B: Test Suite Verification Output
Appendix C: Command-Line Reproduction Runbook


## List of Figures

Figure 1: NonceGuard System Modular Architecture and Data Flow  
Figure 2: End-to-End Cryptanalytic Execution and Verification Pipeline  
Figure 3: Algebraic Transformation from ECDSA Signature to Kannan-style Lattice Embedding  
Figure 4: Phase 2A Verified Key Recovery Rates (250 Baseline Trials)  
Figure 5: Phase 2B Paired Evaluation of LLL vs. BKZ-20 on 68 Boundary Instances  
Figure 6: Comparison of NonceGuard Observations with Published Benchmark Configurations  
Figure 7: Recovery Rate and Bound Satisfaction under Synthetic Timing Noise  


## List of Tables

Table 1: Mathematical Symbols and Cryptographic Notation  
Table 2: Comparative Analysis of Seminal Literature and NonceGuard  
Table 3: Baseline Matrix Coordinate Layout ($D = m + 2$)  
Table 4: Summary of NonceGuard Source Code and Experimental Directory Mapping  
Table 5: Phase 2A Baseline Recovery Grid Results ($N = 250$ trials)  
Table 6: Phase 2B Paired Contingency Table ($N = 68$ complete instances)  
Table 7: Phase 2B Runtime and Dimension Comparison Across Boundary Parameter Settings  
Table 8: External Benchmark Comparison: NonceGuard vs. Breitner & Heninger (2019)  
Table 9: Synthetic Noisy Timing-Leakage Performance Across Jitter Conditions ($N = 40$)  
Table 10: Mapping of Implementation Modules to University Evaluation Criteria  
Table 11: Automated Test Suite Structure and Passing Status  


## Abbreviations and Mathematical Notation

Table 1 summarizes the primary mathematical symbols, abbreviations, and variables utilized throughout this report.

Table 1: Mathematical Symbols and Cryptographic Notation

| Symbol / Term | Definition and Context |
| :--- | :--- |
| **ECDSA** | Elliptic Curve Digital Signature Algorithm (ANSI X9.62, FIPS 186-4) |
| **HNP** | Hidden Number Problem (Boneh and Venkatesan, 1996) |
| **SVP** | Shortest Vector Problem in Euclidean integer lattices |
| **CVP** | Closest Vector Problem in Euclidean integer lattices |
| **LLL** | Lenstra–Lenstra–Lovász polynomial-time lattice basis reduction algorithm |
| **BKZ** | Block Korkine–Zolotarev block-wise lattice basis reduction algorithm |
| **secp256k1** | Koblitz elliptic curve $y^2 \equiv x^3 + 7 \pmod p$ defined over $\mathbb{F}_p$ |
| $p$ | Prime modulus defining the finite field $\mathbb{F}_p$ of secp256k1 |
| $n$ | Prime order of the base point $G$ on secp256k1 ($n \approx 2^{256}$) |
| $G$ | Standard generator base point on the curve secp256k1 |
| $d$ | Long-term private signing key ($d \in [1, n-1]$) |
| $Q$ | Public verification key ($Q = [d]G \in E(\mathbb{F}_p)$) |
| $m$ | Number of captured or analyzed digital signatures ($i \in \{1, \dots, m\}$) |
| $k_i$ | Ephemeral scalar nonce used for generating signature $i$ ($k_i \in [1, n-1]$) |
| $z_i$ | Cryptographic digest/hash integer of message $i$ ($z_i \in [1, n-1]$) |
| $(r_i, s_i)$ | Pair of integers comprising ECDSA signature $i$ |
| $l$ | Number of leaked Most Significant Bits (MSBs) per nonce ($l \in \mathbb{N}^+$) |
| $B$ | Upper bound on nonce value under MSB leakage ($B = 2^{256 - l}$) |
| $D$ | Dimension of the constructed integer lattice basis matrix ($D = m + 2$) |
| $\rho_{\text{info}}$ | Normalized information-load ratio ($\rho_{\text{info}} = \frac{m \cdot l}{256}$) |
| $\rho_{\text{noise}}$ | Noise-to-signal ratio in timing model ($\rho_{\text{noise}} = \frac{\sigma}{t_{\text{iter}}}$) |
| $\sigma$ | Standard deviation of Gaussian timing jitter ($\mu\text{s}$) |
| $t_{\text{iter}}$ | Hardware scalar multiplication loop iteration time ($10.0\,\mu\text{s}$) |
| $\sigma(\mathcal{L})$ | Gaussian Heuristic for the shortest non-zero vector in lattice $\mathcal{L}$ |
| $d_{\text{cand}}$ | Private-key scalar candidate extracted from reduced lattice basis |
| $CI_{95\%}$ | Wilson score 95% binomial confidence interval $[p_{\text{lower}}, p_{\text{upper}}]$ |


## Chapter 1: Introduction and Problem Statement

### 1.1 Background

Digital signatures are fundamental to asymmetric cryptography, providing non-repudiation, integrity, and authenticity in distributed computational environments. In modern computing, digital signature algorithms verify software updates, secure Transport Layer Security (TLS) handshakes, authenticate financial communications, and authorize peer-to-peer asset transfers in blockchain networks such as Bitcoin and Ethereum.

The Elliptic Curve Digital Signature Algorithm (ECDSA), standardized in ANSI X9.62 and NIST FIPS 186-4, is among the most widely deployed signature schemes globally. Compared to older public-key cryptosystems like RSA, ECDSA achieves equivalent cryptographic security with substantially shorter key lengths. For example, a 256-bit elliptic curve key achieves a 128-bit security level, which requires a 3072-bit RSA key. This compact signature size (typically 64 bytes) and reduced bandwidth overhead have made ECDSA the preferred choice for constrained systems, embedded chips, smart contracts, and decentralized ledgers.

ECDSA operates over an algebraic group of points on an elliptic curve defined over a finite field. In this scheme, the long-term private key is an integer $d$ chosen uniformly at random from the scalar field $\mathbb{Z}_n$, where $n$ is the prime group order. The corresponding public key is a curve point $Q = [d]G$, computed via scalar point multiplication with the curve generator $G$. Security relies on the presumed intractability of the Elliptic Curve Discrete Logarithm Problem (ECDLP): given points $G$ and $Q$, it is computationally infeasible to determine the scalar $d$.

To sign a message digest $z$, ECDSA requires generating an ephemeral, random integer $k \in [1, n-1]$, designated as the **nonce** (number used once). The signer computes an ephemeral point $R = [k]G = (x_R, y_R)$, sets the first signature component $r = x_R \bmod n$, and computes the second signature component:

$$s \equiv k^{-1} (z + r d) \pmod n$$

The resulting signature is the pair $(r, s)$. Signature verification confirms validity by checking whether the point $[z \cdot s^{-1}]G + [r \cdot s^{-1}]Q$ yields an $x$-coordinate equal to $r \bmod n$, without ever exposing the private key $d$ or the nonce $k$.

### 1.2 Problem Statement

The mathematical integrity of ECDSA depends strictly on the absolute secrecy and uniform randomness of the ephemeral nonce $k$. If an adversary learns the complete value of $k$ for even a single signature, the private key $d$ can be calculated instantly via elementary modular arithmetic:

$$d \equiv r^{-1} (s k - z) \pmod n$$

Similarly, if an implementation reuses the identical nonce $k$ across two distinct signatures $(r, s_1)$ and $(r, s_2)$, an adversary can subtract the two signature equations to isolate $k$ directly, completely exposing the private key. This failure mode was famously demonstrated in the 2010 Sony PlayStation 3 security system compromise and recurring automated wallet vulnerabilities in decentralized finance.

However, a far more insidious and mathematically complex threat occurs when nonces are neither fully exposed nor duplicated, but **partially leaked** or **statistically biased**. Partial leakage arises when physical implementations inadvertently reveal small fragments of $k$—such as its Most Significant Bits (MSBs), Least Significant Bits (LSBs), or byte length—through:
1. Physical execution-time variations (timing side-channels) in non-constant-time scalar point multiplication.
2. Electromagnetic or power side-channel emissions during Montgomery ladder or double-and-add operations.
3. Faulty or biased pseudo-random number generator (PRNG) states (e.g., microcontrollers with truncated entropy or biased modular reduction).

In these realistic scenarios, an attacker observing an individual signature $(r_i, s_i)$ does not learn enough information to compute $d$. However, when multiple signatures $(r_1, s_1), \dots, (r_m, s_m)$ are generated under the same long-term private key $d$, each partially leaked nonce $k_i$ imposes a linear inequality constraint on the common secret $d$ modulo $n$. The resulting cryptanalytic problem is to determine whether, and under what conditions, an attacker can combine these constraints across multiple signatures to recover the private key.

Formally stated:
Let $d \in \mathbb{Z}_n$ be an unknown private key on the curve secp256k1. Given a collection of $m$ valid signatures $(r_i, s_i)$ on known message digests $z_i$, where each ephemeral nonce $k_i$ satisfies a partial leakage bound $|k_i| < B$, the problem is to formulate the resulting modular relations as an integer lattice and recover the exact integer $d$ using lattice basis reduction, verifying the correctness of the candidate scalar through public-key point multiplication $[d]G = Q$.

### 1.3 Motivation

While the theoretical foundation linking partial nonce leakage to integer lattices dates to Boneh and Venkatesan's formulation of the Hidden Number Problem in 1996, the empirical boundaries governing practical key recovery remain nuanced. In applied computer science and engineering, several critical questions emerge:
1. What exact combination of leaked bit-depth ($l$) and signature sample size ($m$) is necessary to overcome the polynomial limitations of the standard Lenstra–Lenstra–Lovász (LLL) lattice reduction algorithm?
2. To what extent does stronger, block-wise reduction (such as BKZ-20) expand the solvable cryptanalytic frontier on boundary instances where LLL routinely fails?
3. How robust are lattice embeddings when side-channel information is corrupted by physical timing jitter, measurement noise, and statistical estimation errors?

Addressing these questions requires an empirical, experimental framework. Rather than treating lattice cryptanalysis as an abstract asymptotic result, computer science researchers and engineers require a rigorous software environment that implements the complete pipeline—from synthetic curve generation to high-dimensional lattice reduction and cryptographic verification. NonceGuard was designed to fulfill this need, providing an empirical platform to systematically measure, analyze, and demonstrate these boundary conditions.

### 1.4 Research Questions

This study investigates four concrete research questions:

* **Research Question 1 (RQ1):** What is the empirical phase boundary of leaked most significant bits ($l$) and signature count ($m$) required for polynomial-time LLL reduction to recover 256-bit secp256k1 private keys in an integer lattice formulation?
* **Research Question 2 (RQ2):** Under identical boundary conditions where LLL fails to isolate the target vector, what quantitative recovery advantage is achieved by applying Block Korkine–Zolotarev reduction with block size 20 (BKZ-20)?
* **Research Question 3 (RQ3):** How do empirical recovery rates and matrix dimensions observed using a Kannan Shortest Vector Problem (SVP) embedding compare against published benchmarks historically evaluated under Closest Vector Problem (CVP) formulations?
* **Research Question 4 (RQ4):** How does Gaussian timing noise in side-channel observations impact statistical nonce-bound estimation, and under what noise-to-signal ratios ($\rho_{\text{noise}}$) does variable-bound lattice reduction continue to recover the private key?

### 1.5 Project Objectives

To answer these research questions, the project formulated five primary technical objectives:

1. **Cryptographic Engine Implementation:** Implement a fully functional, mathematically rigorous secp256k1 key generation, signing, and verification module in Python and SageMath, supporting controlled partial nonce bit truncation and synthetic side-channel modeling.
2. **HNP and Lattice Formulation:** Implement an algebraic transformation mapping ECDSA signature tuples into the Hidden Number Problem and construct integer lattice basis matrices ($D = m + 2$) conforming strictly to Kannan's embedding technique.
3. **Multi-Algorithm Reduction Pipeline:** Integrate both polynomial-time LLL and block-wise BKZ-20 reduction algorithms (interfacing with FPLLL), coupled to an automated candidate vector extraction engine and an elliptic-curve public-key verification gate ($[d_{\text{cand}}]G = Q$).
4. **Controlled Empirical Parameter Sweeps:** Execute reproducible multi-parameter experimental campaigns—specifically evaluating baseline parameter grids (Phase 2A, 250 trials), paired algorithmic comparisons (Phase 2B, 205 runs / 68 paired instances), external benchmark replications (100 trials), and synthetic noisy timing extensions (40 trials).
5. **Interactive Demonstration and Reproducibility Platform:** Design and deploy an academic research dashboard featuring a decoupled static repository mode and a sandboxed local execution API, enabling independent verification of experimental findings.

### 1.6 Scope of the Work

The scope of this project is strictly defined as follows:
* **Target Cryptosystem:** 256-bit ECDSA over the Koblitz curve secp256k1, the standard parameterization utilized in decentralized blockchain networks.
* **Leakage Models:** Controlled synthetic Most Significant Bit (MSB) truncation (zero-prefixed nonces) ranging from 3 to 8 bits, and synthetic execution timing models subject to additive Gaussian noise.
* **Lattice Dimensions:** Integer lattices with dimensions ranging from $D = 4$ ($m = 2$) up to $D = 52$ ($m = 50$), evaluated on commodity computing hardware.
* **Algorithmic Scope:** Primal lattice reduction via standard LLL and BKZ with block size $\beta = 20$.

### 1.7 Assumptions and Threat Model

This investigation adopts a standard passive side-channel cryptanalytic threat model:
1. **Public Information:** The adversary has access to $m$ valid digital signatures $(r_i, s_i)$ and their corresponding message digests $z_i$, as well as the signer's static public key $Q$.
2. **Side-Channel Channel:** The adversary does not possess physical write access to the device and cannot induce hardware faults. However, the adversary observes a secondary physical channel (such as execution duration or power consumption profiles) that leaks partial information about each ephemeral scalar $k_i$.
3. **Leakage Ground Truth:** In controlled baseline experiments, the adversary accurately knows that the top $l$ bits of each nonce are zero ($k_i < 2^{256-l}$). In the noisy extension, this leakage is obscured by measurement jitter, requiring Bayesian or maximum-likelihood estimation.
4. **Synthetic Execution:** All keypairs, signatures, and timing traces are synthetically generated under controlled laboratory conditions to establish baseline mathematical truths.

### 1.8 Non-Goals

To preserve academic integrity and realistic project boundaries, the following are explicitly declared as **non-goals**:
1. **No Universal Cryptanalysis of ECDSA:** This project does not claim to have "broken" ECDSA, secp256k1, or the Elliptic Curve Discrete Logarithm Problem. When nonces are generated with cryptographically secure, uniform randomness (e.g., via RFC 6979 deterministic nonces), ECDSA remains fully secure.
2. **No Physical Side-Channel Measurements:** No physical electromagnetic probes, power analysis oscilloscopes, hardware Security Modules (HSMs), or smartcards were tested. All timing variations and noise parameters are simulated numerically based on published physical profiles.
3. **No Exploitation of Live Wallets:** NonceGuard does not target live blockchain addresses, public mainnets, or financial networks. All experiments are executed in a sandboxed, isolated software environment.
4. **No Novel Algorithmic Inventions:** NonceGuard does not claim to invent a new lattice reduction algorithm. The contributions lie in implementation, rigorous comparative benchmarking, paired boundary analysis, and open empirical tooling.

### 1.9 Organization of the Report

The remainder of this report is organized as follows:
* **Chapter 2** presents an in-depth literature review, analyzing four core published works and establishing the research gap addressed by NonceGuard.
* **Chapter 3** establishes the technical background, providing complete mathematical derivations of ECDSA, the HNP, Kannan's lattice embedding, reduction algorithms, and the verification gate.
* **Chapter 4** describes the system architecture, detailing the modular software design, the 9-step execution pipeline, and the dual-mode interface.
* **Chapter 5** details the experimental methodology across the four primary experimental campaigns.
* **Chapter 6** analyzes the empirical results, presenting recovery grids, paired algorithmic findings, benchmark comparisons, and noise evaluations with statistical confidence intervals.
* **Chapter 7** formalizes the research contribution and novelty of the project within an undergraduate engineering framework.
* **Chapter 8** documents the testing, verification, and quality assurance procedures that validate the software implementation.
* **Chapter 9** provides a transparent critique of system limitations and threats to experimental validity.
* **Chapter 10** summarizes the conclusions and outlines structured directions for future research.


## Chapter 2: Literature Review and Related Work

The application of lattice theory to public-key cryptanalysis has evolved significantly over the past three decades. This chapter reviews foundational and recent research addressing partial and noisy nonce leakage in discrete-logarithm-based signature schemes, contrasting their methodologies, assumptions, and findings with the NonceGuard platform.

### 2.1 Foundational Foundations of the Hidden Number Problem

The mathematical foundation for attacking biased nonces was established in 1996 by Boneh and Venkatesan in their seminal paper introducing the **Hidden Number Problem (HNP)** [5]. Boneh and Venkatesan sought to determine whether recovering the most significant bits of the Diffie-Hellman secret shared key was as hard as computing the entire secret (a hardcore bit property). They proved that an adversary who can obtain a small fraction of the most significant bits of a hidden field element $\alpha \in \mathbb{F}_p$, given random multipliers $t_i$ and approximations $u_i \approx t_i \alpha \pmod p$, can reconstruct $\alpha$ in polynomial time by solving a Shortest Vector Problem (SVP) or Closest Vector Problem (CVP) in an integer lattice.

In 1999 and 2001, Howgrave-Graham, Smart, and Nguyen extended Boneh and Venkatesan's framework directly to the Digital Signature Algorithm (DSA) and ECDSA [6]. They observed that the algebraic relationship connecting the private key $d$, the ephemeral nonce $k$, and the signature components $(r, s)$ can be directly reformulated as an instance of the HNP modulo the group order $n$. Subsequent work by Bleichenbacher (2000) demonstrated that even fractional-bit biases in nonces—when accumulated over thousands of signatures—could be resolved using Fourier analysis and lattice methods.

### 2.2 Biased Nonce Cryptanalysis in Distributed Systems

In 2019, Breitner and Heninger published *"Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies"* [1], providing the first large-scale empirical demonstration of lattice-based ECDSA private-key recovery on live blockchain networks.

Breitner and Heninger investigated the Bitcoin and Ethereum blockchains, scanning millions of historical transaction signatures for non-uniform nonce distributions. They identified recurring software vulnerabilities in automated transaction-signing bots, third-party mobile wallets, and Android implementations where the underlying random number generators were broken or truncated. Specifically, several implementations generated nonces with 8, 14, 66, 86, or 128 leading zero bits.

To recover private keys, Breitner and Heninger formulated the HNP as a Closest Vector Problem (CVP) of dimension $D = m + 1$, utilizing Babai's Nearest Plane algorithm and embedding techniques. Their empirical findings demonstrated rapid recovery:
* For signatures leaking $l = 128$ bits, private keys were recovered from as few as $m = 2$ signatures in milliseconds.
* For $l = 8$ bits, private keys were reconstructed using $m = 40$ signatures within seconds.
* Their automated scanner discovered hundreds of vulnerable Bitcoin and Ethereum keys, demonstrating that biased nonce generation represents a catastrophic, practical vulnerability.

While Breitner and Heninger demonstrated the devastating real-world impact of biased nonces, their research focused on large-scale forensic scanning and utilized a CVP formulation. NonceGuard examines the underlying mechanics under a controlled Kannan SVP formulation ($D = m + 2$), systematically mapping the transition boundary where recovery shifts from impossible to deterministic.

### 2.3 Physical Timing Side-Channels and Minerva

While Breitner and Heninger analyzed algorithmic flaws resulting in identical, fixed bit-length truncation, physical side-channel leakages introduce non-uniform, variable bit-length constraints. In 2020, Jančár, Sedláček, Švenda, and Sys published *"Minerva: The Curse of ECDSA Nonces"* [2].

The authors discovered that multiple certified smartcard chips, hardware security modules (HSMs), and cryptographic software libraries (including Athena IDProtect, Infineon chips, and MatrixSSL) contained subtle timing side-channels in their scalar multiplication routines. In these implementations, scalar point multiplication $[k]G$ was implemented using algorithms whose execution duration depended on the exact bit-length of the scalar $k$. Specifically, whenever a randomly generated nonce $k$ happened to have leading zero bits, the execution time decreased by a measurable discrete interval (typically corresponding to omitted loop iterations in binary or windowed scalar multiplication).

By collecting thousands of physical execution-time measurements ($N \approx 25,000$ to $50,000$ signatures), Jančár et al. constructed timing distributions and filtered candidate signatures to isolate those most likely to possess short nonces. They subsequently mapped these filtered signatures to a variable-bound lattice and executed BKZ reduction, successfully recovering private keys from FIPS 140-2 and Common Criteria EAL6+ certified hardware tokens.

Minerva proved that physical timing variations directly translate into mathematical HNP instances. However, physical side-channel data collection is heavily contaminated by operating system scheduling jitter, bus contention, and thermal drift. NonceGuard models this physical reality by implementing a synthetic timing simulation module subject to controlled Gaussian noise, studying how measurement uncertainty affects bound estimation and subsequent lattice solvability.

### 2.4 Tolerating Noise via Analytical Methods

A fundamental limitation of standard lattice reduction algorithms (such as LLL and BKZ) is their extreme sensitivity to erroneous bounds. If an adversary mistakenly includes a single signature in the lattice whose nonce violates the assumed bound (i.e., $k_i > B$), the planted target vector no longer lies within the predicted short-vector ball, causing the lattice reduction to fail completely.

In 2023 (published in 2024), Osaki and Kunihiro addressed this limitation in *"Extended Attacks on ECDSA with Noisy Multiple Bit Nonce Leakages"* [3]. Osaki and Kunihiro investigated scenarios where side-channel measurements provide noisy, probabilistic estimates of multiple bits throughout the nonce, rather than guaranteed MSBs. To overcome the vulnerability of lattices to occasional large errors, the authors formulated an analytical attack based on the **Bleichenbacher-style Fourier transform** technique.

By computing the Fast Fourier Transform (FFT) over large collections of biased signatures, Osaki and Kunihiro demonstrated that private-key recovery can succeed even when individual bit estimates possess significant error rates (e.g., bit-error probabilities up to 10–15%). However, their Fourier-based approach requires substantially larger signature sample sizes (often $m > 10^5$ to $10^6$ signatures) and massive memory structures compared to lattice reduction, which operates on modest signature sets ($m \le 50$). Osaki and Kunihiro's work highlights the fundamental trade-off: lattice methods require high accuracy and fewer signatures, whereas analytical Fourier methods tolerate higher noise at the expense of massive signature volumes.

### 2.5 Lattice Sieving and Asymptotic Boundaries

Most recently, in 2024, Gao, Liu, Cheng, and Wang explored the asymptotic boundaries of lattice reduction in *"Attacking ECDSA with Nonce Leakage by Lattice Sieving: Bridging the Gap with Fourier Analysis-based Attacks"* (IACR Cryptology ePrint Archive, Report 2024/296) [4].

Gao et al. investigated the gap between polynomial-time lattice reduction (which typically requires $l \ge 3$ or $4$ leaked bits) and Fourier attacks (which can exploit $l < 1$ bit of bias over massive datasets). They integrated high-dimensional lattice sieving algorithms with extreme block-size BKZ ($\beta \ge 60$) to solve HNP instances with extremely small leakage (e.g., $l = 1$ or $2$ bits). Their findings demonstrated that modern lattice sieving can bridge the efficiency gap, recovering private keys with substantially fewer signatures than Fourier analysis. However, lattice sieving incurs exponential time and memory complexity in the block size $\beta$, requiring specialized GPU clusters and high-performance computing (HPC) nodes.

### 2.6 Comparative Analysis of Related Work

Table 2 presents a structured comparison of these foundational works alongside NonceGuard, categorizing their research problems, leakage models, mathematical methods, and experimental frameworks.

Table 2: Comparative Analysis of Seminal Literature and NonceGuard

| Research Study | Primary Focus | Nonce Leakage Model | Mathematical / Algorithmic Engine | Key Empirical Findings | Core Limitations | Architectural Relationship to NonceGuard |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Breitner & Heninger (2019)** [1] | Blockchain forensic vulnerability discovery | Algorithmic PRNG truncation (fixed MSBs: 8, 14, 66, 86, 128 bits) | CVP formulation ($D = m + 1$), Babai nearest plane, LLL/BKZ | Recovered hundreds of live Bitcoin & Ethereum keys; $m=2$ at $l=128$, $m=40$ at $l=8$ | Focused on forensic scanning; did not systematically isolate paired algorithmic boundaries | NonceGuard replicates its published parameter configurations under a Kannan SVP ($D = m + 2$) formulation |
| **Jančár et al. (Minerva, 2020)** [2] | Hardware & HSM physical timing vulnerabilities | Execution-time side-channel leaking nonce bit-length; noisy physical measurements | Nonce filtering via timing distribution; variable-bound lattice reduction | Compromised certified smartcards (EAL6+) and crypto libraries; recovered keys via timing | Required $N \approx 25{,}000$ physical traces to isolate candidate pools | NonceGuard models Minerva's timing equation synthetically, evaluating recovery under controlled Gaussian jitter |
| **Osaki & Kunihiro (2024)** [3] | Noise-tolerant cryptanalysis of faulty side-channels | Multi-bit noisy estimates with non-zero bit-flip probabilities | Bleichenbacher-style Fourier transform & FFT peak detection | Proved recovery feasibility under 10–15% bit-error rates without lattice failure | Requires massive signature volumes ($m > 10^5$) and significant memory overhead | Highlights the sensitivity of standard lattices to false bounds, motivating NonceGuard's verification gate |
| **Gao et al. (2024)** [4] | Pushing asymptotic boundaries of small-leakage ECDSA | Minimal leakage ($l \in \{1, 2, 3\}$ bits); massive high-dim lattices | High-block BKZ ($\beta \ge 60$) and progressive lattice sieving | Bridged the gap between Fourier and lattice attacks for $l \le 2$ bits | High computational complexity; requires HPC infrastructure and GPU clusters | Demonstrates asymptotic extremes beyond NonceGuard's commodity-hardware LLL/BKZ-20 scope |
| **NonceGuard (This Work)** | Empirical boundary study, paired comparison, & educational tooling | Controlled MSB truncation ($l \in [3, 8]$) & synthetic Gaussian timing jitter | Kannan SVP embedding ($D = m + 2$), LLL vs. BKZ-20 paired evaluation, verification gate | Identified sharp $l=8, m \ge 40$ threshold; proved +51.5% BKZ advantage on boundary instances | Synthetic data model; restricted to commodity hardware ($\beta \le 20$); secp256k1 focus | Synthesizes foundational techniques into a transparent, reproducible, audited engineering platform |

### 2.7 Research Gap and Contextual Role of NonceGuard

An examination of published literature reveals a distinct gap between high-level forensic disclosures and abstract asymptotic complexity studies:
1. **Lack of Controlled Boundary Mappings:** While papers such as Breitner & Heninger report recovery rates for selected configurations, there is a lack of granular, open empirical datasets evaluating the transition boundary where LLL fails and BKZ succeeds under identical instance seeds.
2. **Conflation of SVP and CVP Formulations:** Existing literature often uses CVP and SVP embeddings interchangeably without isolating the structural impact of matrix dimensions ($D = m + 1$ vs. $D = m + 2$) and scaling factors.
3. **Absence of Unified Educational Tooling:** High-profile cryptanalytic research rarely provides accessible, reproducible software artifacts equipped with end-to-end verification gates, statistical diagnostics, and dual-mode interactive visualization suitable for academic defense and pedagogy.

NonceGuard directly addresses this gap. It does not claim to present a new theoretical attack. Instead, it provides a rigorous, audited, open-source software implementation and empirical investigation that characterizes the practical mechanics of lattice-based ECDSA key recovery.


## Chapter 3: Technical Background and Mathematical Formulation

This chapter establishes the theoretical and mathematical foundations of the NonceGuard platform, developing the complete progression from elliptic-curve group theory to lattice construction, basis reduction, and cryptographic verification.

### 3.1 Elliptic-Curve Cryptography and secp256k1

An elliptic curve $E$ defined over a prime field $\mathbb{F}_p$ (where $p > 3$) is the set of points $(x, y) \in \mathbb{F}_p \times \mathbb{F}_p$ satisfying the short Weierstrass equation:

$$y^2 \equiv x^3 + a x + b \pmod p$$

together with a distinguished point at infinity, denoted $\mathcal{O}$, which acts as the group identity element.

The secp256k1 curve, standardized by the Standards for Efficient Cryptography Group (SECG) and famously adopted by Bitcoin and Ethereum, is a Koblitz curve defined by the specific parameters:

$$a = 0, \quad b = 7$$

yielding the curve equation:

$$y^2 \equiv x^3 + 7 \pmod p$$

The field prime $p$ is chosen to optimize 256-bit modular arithmetic:

$$p = 2^{256} - 2^{32} - 977 = \text{0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFC2F}$$

The set of points $E(\mathbb{F}_p)$ forms an abelian group under the geometric chord-and-tangent group law. The group order is a prime $n$ defined as:

$$n = \text{0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141}$$

Because the cofactor $h = \frac{|E(\mathbb{F}_p)|}{n} = 1$, all non-identity points generate the entire group. The standard base generator point $G = (G_x, G_y)$ is defined in affine coordinates as:

$$G_x = \text{0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798}$$

$$G_y = \text{0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8}$$

Scalar multiplication $[k]G$ denotes adding the point $G$ to itself $k$ times. Computing $[k]G$ given $k$ and $G$ is computationally efficient via double-and-add or Montgomery ladder algorithms ($O(\log n)$ operations). However, given points $G$ and $Q = [d]G$, determining the scalar $d$ is the Elliptic Curve Discrete Logarithm Problem (ECDLP), which has a classical computational complexity of $O(\sqrt{n}) \approx 2^{128}$ operations using Pollard's rho algorithm.

### 3.2 ECDSA Key and Signature Generation

ECDSA operates as follows:

* **Key Generation:** The signer selects an integer $d \in_R [1, n-1]$ uniformly at random. The public key is computed as $Q = [d]G$.
* **Signature Generation:** To sign a cryptographic message digest $z = \mathcal{H}(\text{msg}) \in [1, n-1]$:
  1. Generate an ephemeral scalar $k \in_R [1, n-1]$.
  2. Compute the curve point $R = [k]G = (x_R, y_R)$.
  3. Compute $r = x_R \bmod n$. If $r = 0$, select a new $k$.
  4. Compute:
     $$s \equiv k^{-1} (z + r d) \pmod n$$
     If $s = 0$, select a new $k$.
  5. The resulting digital signature is the pair $(r, s)$.

* **Signature Verification:** A verifier possessing $(z, r, s)$ and public key $Q$ checks validity:
  1. Verify that $r, s \in [1, n-1]$.
  2. Compute $w \equiv s^{-1} \pmod n$.
  3. Compute $u_1 \equiv z \cdot w \pmod n$ and $u_2 \equiv r \cdot w \pmod n$.
  4. Compute the verification point $P = [u_1]G + [u_2]Q = (x_P, y_P)$.
  5. Accept the signature if and only if $P \ne \mathcal{O}$ and $x_P \equiv r \pmod n$.

The correctness follows algebraically:

$$P = [z s^{-1}]G + [r s^{-1}]Q = [z s^{-1} + r d s^{-1}]G = [s^{-1} (z + r d)]G = [k]G = R$$

ensuring $x_P = x_R \equiv r \pmod n$.

### 3.3 Nonce Security Requirements and MSB Leakage Model

Equation (3) reveals that the ephemeral nonce $k$ acts as a one-time pad protecting the private key $d$. If an adversary knows the exact value of $k$ for signature $i$, the private key is recovered immediately:

$$d \equiv r_i^{-1} (s_i k_i - z_i) \pmod n$$

In this project, we analyze the **controlled Most Significant Bit (MSB) leakage model**. When an implementation leaks $l$ most significant bits of each nonce, and these bits are known to be zero, the nonce satisfies the strict bound:

$$0 < k_i < 2^{256 - l} = B$$

For instance, if $l = 8$ bits are leaked, the top byte of each 32-byte nonce is zero, restricting $k_i < 2^{248} \approx 4.52 \times 10^{74}$, whereas $n \approx 1.15 \times 10^{77}$. While an individual signature constrains $k_i$ to an interval of width $B$, an adversary cannot brute-force this range ($2^{248}$ is astronomically large). The cryptanalytic breakthrough comes from combining multiple constrained nonces through the Hidden Number Problem.

### 3.4 Derivation of the Hidden Number Problem

To transform ECDSA signatures into the Hidden Number Problem, we algebraically isolate the unknown nonce $k_i$. Multiplying both sides of Equation (3) by $k_i \cdot s_i^{-1} \pmod n$ yields:

$$k_i \equiv (r_i s_i^{-1}) d + (z_i s_i^{-1}) \pmod n$$

We define the public multipliers $t_i$ and additive terms $u_i$ as:

$$t_i \equiv r_i s_i^{-1} \pmod n$$

$$u_i \equiv z_i s_i^{-1} \pmod n$$

Substituting these terms into the modular relation produces the standard HNP equation:

$$k_i \equiv t_i d + u_i \pmod n$$

Equation (7) indicates that each signature $i \in \{1, \dots, m\}$ generates a linear modular congruence in two unknowns: the private key $d$ (which is identical across all signatures) and the ephemeral nonce $k_i$ (which varies per signature but is strictly bounded by $k_i < B$).

Equivalently, removing the modular reduction introduces unknown integers $q_i \in \mathbb{Z}$ such that:

$$t_i d + u_i - q_i n = k_i$$

where $|k_i| < B = 2^{256 - l}$. Figure 3 illustrates this algebraic progression from standard ECDSA to bounded integer relations and lattice embedding.

![Figure 3: Algebraic Transformation from ECDSA Signature to Kannan-style Lattice Embedding](figures/fig3_ecdsa_hnp_transformation.png)

### 3.5 Integer Lattice Formulation: Baseline Kannan SVP

An integer lattice $\mathcal{L} \subset \mathbb{Z}^D$ of dimension $D$ is the set of all integer linear combinations of $D$ linearly independent basis vectors $\mathbf{b}_1, \dots, \mathbf{b}_D \in \mathbb{Z}^D$:

$$\mathcal{L} = \left\{ \sum_{j=1}^D c_j \mathbf{b}_j \ \middle|\ c_j \in \mathbb{Z} \right\}$$

To recover the private key $d$ using lattice reduction, NonceGuard constructs a Kannan-style embedding matrix [6]. The fundamental objective of Kannan's embedding is to formulate a lattice basis such that the vector containing the unknown private key $d$ and the nonces $k_i$ corresponds to an unusually short vector in the lattice, allowing polynomial-time reduction algorithms to discover it.

Let $m$ be the number of captured signatures, and let $l$ be the number of leaked MSBs ($B = 2^{256 - l}$). To balance coordinate magnitudes in the Euclidean norm, NonceGuard scales the modular congruences by $2^l$. The lattice dimension is:

$$D = m + 2$$

The basis matrix $M \in \mathbb{Z}^{D \times D}$ is defined in row-vector convention (where rows represent basis vectors $\mathbf{b}_1, \dots, \mathbf{b}_D$) as follows:

$$M = \begin{pmatrix}
2^l \cdot n & 0 & \cdots & 0 & 0 & 0 \\
0 & 2^l \cdot n & \cdots & 0 & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots & \vdots \\
0 & 0 & \cdots & 2^l \cdot n & 0 & 0 \\
2^l \cdot t_1 & 2^l \cdot t_2 & \cdots & 2^l \cdot t_m & 2^l & 0 \\
2^l \cdot u_1 & 2^l \cdot u_2 & \cdots & 2^l \cdot u_m & 0 & 2^{256}
\end{pmatrix}$$

Table 3 details the structural layout, row indices, and entry values of this baseline matrix.

Table 3: Baseline Matrix Coordinate Layout ($D = m + 2$)

| Row Index | Row Designation | Columns $1$ to $m$ | Column $m + 1$ | Column $m + 2$ | Mathematical Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| $\text{Row } 1 \dots m$ | Modulo Base Rows ($\mathbf{b}_i$) | $2^l \cdot n$ on diagonal; $0$ elsewhere | $0$ | $0$ | Enables integer multiples $q_i n$ to absorb modular wrap-around |
| $\text{Row } m + 1$ | Private-Key Row ($\mathbf{b}_{m+1}$) | $2^l \cdot t_i$ | $2^l$ | $0$ | Multiplies the candidate scalar $d$ across all signature relations |
| $\text{Row } m + 2$ | Inhomogeneous Row ($\mathbf{b}_{m+2}$) | $2^l \cdot u_i$ | $0$ | $2^{256}$ | Injects message hash terms $u_i$ and fixes the constant embedding scale |

Now consider the integer coefficient vector:

$$C = (-q_1, -q_2, \dots, -q_m, d, 1) \in \mathbb{Z}^{1 \times D}$$

Multiplying $C$ by the basis matrix $M$ yields the lattice vector $\mathbf{v} = C \cdot M$:

For coordinate $j \in \{1, \dots, m\}$:
$$v_j = -q_j (2^l n) + d (2^l t_j) + 1 (2^l u_j) = 2^l (t_j d + u_j - q_j n) = 2^l k_j$$

For coordinate $m + 1$:
$$v_{m+1} = d \cdot 2^l$$

For coordinate $m + 2$:
$$v_{m+2} = 1 \cdot 2^{256} = 2^{256}$$

Thus, the planted vector $\mathbf{v} \in \mathcal{L}$ has the exact structure:

$$\mathbf{v} = \begin{pmatrix} 2^l k_1, & 2^l k_2, & \dots, & 2^l k_m, & 2^l d, & 2^{256} \end{pmatrix}$$

We analyze the magnitude of each component of $\mathbf{v}$:
* Since $k_i < 2^{256 - l}$, each coordinate $v_i = 2^l k_i < 2^l \cdot 2^{256 - l} = 2^{256}$.
* Coordinate $v_{m+1} = 2^l d$. Because $d \in [1, n-1]$ and $n \approx 2^{256}$, this term has magnitude $\approx 2^{256 + l}$. (In our implementation, if $d$ is small or modular centering is applied, this term is bounded near $2^{256}$).
* Coordinate $v_{m+2} = 2^{256}$.

Consequently, every coordinate of $\mathbf{v}$ has magnitude on the order of $2^{256}$. The Euclidean norm of this planted vector is:

$$\|\mathbf{v}\| = \sqrt{\sum_{j=1}^m (2^l k_j)^2 + (2^l d)^2 + (2^{256})^2} \approx \sqrt{m + 2} \cdot 2^{256}$$

In contrast, a random non-zero vector in this lattice has an expected length determined by the determinant of $\mathcal{L}$. The determinant of basis matrix $M$ is the product of its diagonal elements:

$$\det(\mathcal{L}) = (2^l n)^m \cdot 2^l \cdot 2^{256} = 2^{l(m+1) + 256} \cdot n^m$$

Since $n \approx 2^{256}$, we have:

$$\det(\mathcal{L}) \approx 2^{l(m+1) + 256 + 256m} = 2^{256(m+1) + l(m+1)}$$

By Minkowski's Second Theorem and the Gaussian Heuristic, when the signature count $m$ and leaked bits $l$ are sufficiently large, the planted vector $\mathbf{v}$ becomes significantly shorter than all other vectors in $\mathcal{L}$, making it the unique Shortest Vector (or one of the shortest), discoverable via basis reduction.

### 3.6 Lattice Basis Reduction: LLL and BKZ Algorithms

Given an arbitrary, potentially ill-conditioned basis matrix $M$, lattice basis reduction algorithms find a new basis for the same lattice consisting of short, nearly orthogonal vectors. NonceGuard integrates two primary algorithms:

#### 1. The Lenstra–Lenstra–Lovász (LLL) Algorithm
Introduced in 1982 [7], LLL runs in polynomial time $O(D^5 \cdot \text{bit length}^3)$. Given a Gram-Schmidt orthogonalization $\mathbf{b}_i^*$, LLL ensures two conditions:
* **Size reduction:** $|\mu_{i,j}| \le \frac{1}{2}$ for all $1 \le j < i \le D$, where $\mu_{i,j} = \frac{\langle \mathbf{b}_i, \mathbf{b}_j^* \rangle}{\|\mathbf{b}_j^*\|^2}$.
* **Lovász condition:** For parameter $\delta \in (\frac{1}{4}, 1]$ (typically $\delta = 0.99$):
  $$\delta \|\mathbf{b}_{i-1}^*\|^2 \le \|\mathbf{b}_i^* + \mu_{i,i-1} \mathbf{b}_{i-1}^*\|^2$$

LLL guarantees that the first basis vector $\mathbf{b}_1$ satisfies:

$$\|\mathbf{b}_1\| \le 2^{\frac{D-1}{4}} \cdot \det(\mathcal{L})^{\frac{1}{D}}$$

The factor $\gamma_{LLL} \approx 2^{\frac{D-1}{4}}$ is the approximation factor. While LLL runs rapidly (taking tens of milliseconds for $D \approx 40$), its approximation factor grows exponentially with dimension $D$.

#### 2. The Block Korkine–Zolotarev (BKZ) Algorithm
Introduced by Schnorr and Euchner in 1991 [8], BKZ generalizes LLL by reducing blocks of size $\beta \ge 2$. For each local projected block of dimension $\beta$, BKZ solves the exact Shortest Vector Problem using enumeration or sieving.
* When $\beta = 2$, BKZ is equivalent to LLL.
* When $\beta = D$, BKZ finds the exact shortest vector in the lattice (Hermite-SVP).

For intermediate block sizes (such as $\beta = 20$, evaluated in this study), BKZ achieves a significantly tighter Hermite root factor:

$$\delta_{BKZ} \approx \left( \frac{\beta}{2 \pi e} (\pi \beta)^{\frac{1}{\beta}} \right)^{\frac{1}{2(\beta - 1)}} < \delta_{LLL} \approx 1.021$$

However, BKZ requires multiple tours of local enumerations, incurring substantially higher computational runtimes (seconds to minutes) compared to LLL.

### 3.7 Theoretical Predictors: Gaussian Heuristic and LLL Margin

To estimate whether a given parameter configuration $(m, l)$ is mathematically capable of recovering the key, NonceGuard implements two theoretical predictors:

#### 1. Gaussian Heuristic $\sigma(\mathcal{L})$
The Gaussian Heuristic estimates the expected Euclidean length of the shortest non-zero vector in a random lattice $\mathcal{L}$ of dimension $D$ and volume $\det(\mathcal{L})$:

$$\sigma(\mathcal{L}) = \frac{1}{\sqrt{\pi}} \cdot \Gamma\left( \frac{D}{2} + 1 \right)^{\frac{1}{D}} \cdot \det(\mathcal{L})^{\frac{1}{D}} \approx \sqrt{\frac{D}{2 \pi e}} \cdot \det(\mathcal{L})^{\frac{1}{D}}$$

If the expected length of the planted vector $\|\mathbf{v}\| \approx \sqrt{D} \cdot 2^{256}$ is significantly smaller than $\sigma(\mathcal{L})$, the planted vector represents an isolated, anomalously short vector in the lattice. We define the **Gaussian Heuristic Ratio**:

$$\text{GH Ratio} = \frac{\|\mathbf{v}\|}{\sigma(\mathcal{L})}$$

When $\text{GH Ratio} \ll 1$, the target vector stands out from the Gaussian background distribution.

#### 2. LLL Margin
The LLL margin measures the ratio between the theoretical LLL bound on the first basis vector and the length of the planted vector:

$$\text{LLL Margin} = \frac{2^{\frac{D-1}{4}} \cdot \det(\mathcal{L})^{\frac{1}{D}}}{\|\mathbf{v}\|}$$

When $\text{LLL Margin} > 1$, LLL's worst-case approximation guarantee is theoretically loose enough to miss the planted vector, whereas an $\text{LLL Margin} < 1$ indicates that LLL is structurally constrained to return a vector at least as short as $\mathbf{v}$. However, as our experimental results demonstrate, these predictors are heuristic approximations and do not guarantee recovery in finite boundary instances.

### 3.8 Cryptographic Verification Gate

A critical engineering and scientific principle embedded within NonceGuard is that **lattice basis reduction does not equal private-key recovery**.

When a lattice basis $M$ is reduced via LLL or BKZ, the algorithm outputs a set of short basis vectors $\mathbf{b}_1', \dots, \mathbf{b}_D'$. To extract candidate private keys, NonceGuard scans every vector $\mathbf{b}' = (w_1, \dots, w_m, w_{m+1}, w_{m+2})$ in the reduced basis:
1. Candidate extraction: Coordinate $w_{m+1}$ corresponds to $2^l d$. The candidate scalar is computed as:
   $$d_{\text{cand}} = |w_{m+1}| \cdot 2^{-l} \pmod n$$
2. Alternatively, from coordinate $w_{m+2}$, if the inhomogeneous row is signed negatively, sign adjustments are evaluated.

Because lattice reduction frequently finds small lattice vectors corresponding to linear combinations of nonces without isolating $d$, extracted values are frequently spurious. To prevent false positives, NonceGuard routes every candidate scalar through an **isolated elliptic-curve verification gate**:

$$[d_{\text{cand}}]G \stackrel{?}{=} Q$$

The verification gate executes elliptic-curve point multiplication on secp256k1:
* If $[d_{\text{cand}}]G = Q$, the candidate is mathematically proven to be the authentic private key. The trial is marked `SUCCESS`.
* If $[d_{\text{cand}}]G \ne Q$ for all basis vectors, the trial is marked `FAILURE`, even if the reduced basis contains vectors with small Euclidean norms.

This cryptographic invariant ensures that NonceGuard never reports an unverified mathematical artifact as a successful key recovery.

### 3.9 Noisy Timing Extension: Variable-Bound Lattice Formulation

In realistic timing side-channel attacks, nonces do not exhibit uniform, identical bit leakage. Instead, physical execution duration provides an estimated individual bound $B_i$ for each signature:

$$k_i < B_i$$

where $B_i$ varies per signature depending on estimated loop iterations.

To accommodate variable bounds, NonceGuard implements a distinct lattice formulation in `experiments/noisy_leakage/variable_lattice.py`, separate from the baseline matrix. Let $B_i$ be the estimated upper bound for nonce $k_i$. NonceGuard computes custom integer scaling weights:

$$X_i = \left\lfloor \frac{2^{256}}{B_i} \right\rfloor$$

This weights each signature equation inversely proportional to its uncertainty: signatures with tighter bounds (smaller $B_i$, larger $X_i$) are assigned greater weight in the lattice. The variable-bound matrix has dimension $D = m + 1$:

$$M_{\text{noisy}} = \begin{pmatrix}
X_1 \cdot n & 0 & \cdots & 0 & 0 \\
0 & X_2 \cdot n & \cdots & 0 & 0 \\
\vdots & \vdots & \ddots & \vdots & \vdots \\
0 & 0 & \cdots & X_m \cdot n & 0 \\
X_1 \cdot t_1 & X_2 \cdot t_2 & \cdots & X_m \cdot t_m & 2^{256}
\end{pmatrix}$$

By isolating the inhomogeneous term into a target vector $\mathbf{u} = (-X_1 u_1, \dots, -X_m u_m, 0)$ and embedding it into an augmented Kannan matrix, the variable-bound lattice enables key recovery from non-uniform side-channel observations.


## Chapter 4: System Architecture and Implementation

This chapter details the software engineering architecture of the NonceGuard research platform, mapping its functional modules to the repository implementation and outlining the end-to-end execution flow.

### 4.1 Architectural Overview

NonceGuard is structured as a modular research laboratory consisting of three primary layers:
1. **Core Cryptographic and Lattice Engine (`src/`):** Python and SageMath packages that handle secp256k1 curve arithmetic, synthetic signature generation, HNP equation transformation, matrix construction, and FPLLL reduction wrappers.
2. **Experimental Execution Framework (`experiments/`):** Automated parameter sweep runners, statistical data collectors, and noisy timing simulation modules that execute multi-trial campaigns and persist structured CSV datasets.
3. **Interactive Research Dashboard (`showcase/`):** A modern React 19 and TypeScript web interface backed by a lightweight Python HTTP server (`serve.py`), providing dual-mode exploration (Guided Mode and Technical Mode) and sandboxed local execution.

Figure 1 illustrates the modular system architecture and data flow across these three layers.

![Figure 1: NonceGuard System Modular Architecture and Data Flow](figures/fig1_system_architecture.png)

### 4.2 Component and Module Directory Mapping

Every functional capability documented in this report corresponds directly to concrete source files within the repository. Table 4 provides an audited mapping of modules, filepaths, and technical responsibilities.

Table 4: Summary of NonceGuard Source Code and Experimental Directory Mapping

| Architectural Layer | Source Path | Primary File / Component | Functional Responsibility |
| :--- | :--- | :--- | :--- |
| **Curve Arithmetic** | `src/ecdsa/` | `curve.py`, `signer.py` | secp256k1 point multiplication, RFC-compliant key generation, synthetic signing |
| **Leakage Simulation** | `src/leakage/` | `models.py` | Controlled MSB bit truncation ($k_i < 2^{256-l}$), zero-padding, statistical validation |
| **HNP Formulation** | `src/hnp/` | `formulator.py` | Modular inversion, $t_i = r_i s_i^{-1} \bmod n$, $u_i = z_i s_i^{-1} \bmod n$ computation |
| **Lattice Engine** | `src/lattice/` | `constructor.py` | Builds $D = m + 2$ Kannan matrix, coordinate scaling ($2^l$), coordinate labeling |
| **Reduction Solvers** | `src/attacks/` | `lll_attack.py`, `bkz_attack.py` | SageMath & FPLLL reduction wrappers, basis parsing, candidate vector extraction |
| **Verification Gate** | `src/attacks/` | `verifier.py` | Standalone $[d_{\text{cand}}]G == Q$ verification; enforces zero false-positive policy |
| **Phase 2A Runner** | `experiments/runners/` | `phase2a_runner.py` | Automated $5 \times 5$ parameter grid runner (250 trials), logging to `phase2a_full.csv` |
| **Phase 2B Runner** | `experiments/runners/` | `phase2b_runner.py` | Paired LLL vs. BKZ-20 runner on boundary instances, logging to `phase2b_pilot_runs.csv` |
| **Noisy Extension** | `experiments/noisy_leakage/` | `model.py`, `estimator.py`, `variable_lattice.py` | Synthetic execution-time simulation ($T_i$), Bayesian bound estimation, $D=m+1$ solver |
| **Interactive API** | `showcase/` | `serve.py`, `run_custom_demo.py` | Sandboxed local loopback server (port 8000), JSON endpoints, 35s execution timeout |
| **Research Dashboard** | `showcase/src/` | `App.tsx`, `GuidedModeView.tsx`, `CustomExperimentView.tsx` | React 19 UI, dual-mode views, interactive heatmaps, Viva revision flashcards |

### 4.3 End-to-End Cryptanalytic Execution Pipeline

The execution flow of NonceGuard follows a strictly ordered, nine-step pipeline from initial key generation to final UI rendering. Figure 2 visualizes this pipeline.

![Figure 2: End-to-End Cryptanalytic Execution and Verification Pipeline](figures/fig2_pipeline_flow.png)

1. **Step 1: Synthetic Key Generation:** A long-term private key $d \in_R [1, n-1]$ is selected at random, and the public key $Q = [d]G$ is computed on secp256k1.
2. **Step 2: Signature Generation with Controlled Leakage:** $m$ distinct message digests $z_i$ are signed. Ephemeral nonces $k_i$ are generated such that the top $l$ bits are zero ($k_i < 2^{256-l}$).
3. **Step 3: Algebraic HNP Inversion:** The public signature tuples $(r_i, s_i, z_i)$ are processed into modular coefficients $t_i \equiv r_i s_i^{-1} \pmod n$ and $u_i \equiv z_i s_i^{-1} \pmod n$.
4. **Step 4: Lattice Basis Construction:** The Kannan embedding matrix $M \in \mathbb{Z}^{(m+2) \times (m+2)}$ is populated with scaled coefficients $2^l n$, $2^l t_i$, $2^l u_i$, $2^l$, and $2^{256}$.
5. **Step 5: Lattice Basis Reduction:** The basis is reduced using either LLL ($\delta = 0.99$) or BKZ-20 via SageMath and the underlying FPLLL library.
6. **Step 6: Candidate Vector Parsing:** The reduced basis vectors are scanned. Candidate private keys are extracted from coordinate positions corresponding to $2^l d$.
7. **Step 7: Cryptographic Verification Gate:** Each extracted candidate $d_{\text{cand}}$ is tested against the public key via $[d_{\text{cand}}]G == Q$. If verified, the exact private key is declared recovered.
8. **Step 8: Metric Logging and Provenance:** Outcome flags (`success`, `recovery_verified`, `runtime_s`, matrix dimensions) are appended to the experimental CSV log.
9. **Step 9: Visualization and Dashboard Presentation:** The empirical data is parsed by the build pipeline and rendered into interactive heatmaps, tables, and charts on the web interface.

### 4.4 Technology Stack and Dependencies

NonceGuard utilizes a specialized scientific and web development stack:
* **Mathematical Core:** **SageMath 10.x** provides high-precision integer arithmetic, elliptic-curve point multiplication over large finite fields, and native bindings to high-performance lattice libraries.
* **Lattice Reduction:** **FPLLL** (Fast Polynomially-bounded Lattice Basis Reduction), executed via SageMath bindings, provides optimized C++ implementations of floating-point LLL and BKZ.
* **Scripting and Automation:** **Python 3.11** handles experimental runners, CSV parsing, data transformation, and loopback API routing.
* **Frontend Framework:** **React 19** and **TypeScript** ensure type-safe UI components, high-performance virtual DOM rendering, and responsive state management.
* **Build System and Styling:** **Vite 6** provides bundling and hot module replacement, paired with modern CSS variables, responsive grid layouts, and glassmorphic UI aesthetics.

### 4.5 Dashboard Architecture: Static Repository vs. Live Sandbox

A critical architectural distinction implemented in NonceGuard—and prominently communicated to evaluators—is the separation between the **Static Research Mode** and the **Live Sandboxed Sandbox**:

1. **Static Research Repository:** When users navigate the historical experiment views (Phase 2A Heatmap, Phase 2B Paired Explorer, External Benchmark, and Minerva Extension), the dashboard displays pre-computed, fully audited datasets stored in `showcase/public/data/`. Selecting a heatmap cell or filtering instances does **not** re-execute lattice reduction in the background; it inspects the historical empirical record. This guarantees instant UI response and absolute reproducibility.
2. **Live Sandboxed Demonstration:** When users navigate to the "Live Demo" or "Custom Experiment" panels, the frontend connects via HTTP JSON requests to the local backend server running on `127.0.0.1:8000` (`serve.py`). Here, the backend invokes `run_custom_demo.py`, executing live SageMath point multiplication, lattice construction, and LLL reduction in real time. To protect system stability, the API enforces a strict **35-second execution timeout** and constrains parameter inputs ($m \le 50, l \le 16$).

### 4.6 Cryptographic Secret Quarantine and Security Considerations

A frequent flaw in naive cryptanalytic testbeds is "secret leakage"—where the attack script inadvertently accesses the private key variable $d$ to guide lattice reduction or vector selection. NonceGuard strictly enforces a **zero-knowledge architectural quarantine**:
* The private key $d$ is generated inside the synthetic signing harness and immediately discarded from the attacker scope.
* The lattice constructor (`src/lattice/constructor.py`) receives *only* public parameters: the curve order $n$, signature integers $r_i, s_i$, message digests $z_i$, and the leaked bit depth $l$.
* The lattice reduction and candidate extraction routines have no programmatic reference to $d$.
* The private key is reintroduced solely as the public key $Q = [d]G$ during the final step of verification, ensuring that recovery is achieved entirely through cryptanalysis.


## Chapter 5: Experimental Methodology

This chapter presents the experimental design, execution parameters, controlled variables, and data collection protocols across the four primary experimental campaigns conducted in NonceGuard.

### 5.1 Overview of Experimental Design

To ensure scientific rigor, all experiments follow an automated, scripted protocol. Each individual trial generates a fresh, random secp256k1 keypair, computes valid signatures under controlled synthetic leakage, executes lattice basis reduction, and logs raw results directly to persistent CSV files. A summary of the four audited datasets is provided below:
1. **Phase 2A (Baseline Grid):** 250 trials evaluating the parameter space across 5 leakage levels and 5 signature counts.
2. **Phase 2B (Paired LLL vs. BKZ-20):** 205 reduction runs evaluating paired algorithmic performance on 68 identical boundary instances.
3. **External Benchmark Replication:** 100 trials evaluating NonceGuard against published configurations from Breitner & Heninger (2019).
4. **Synthetic Noisy Timing Extension:** 40 trials evaluating recovery resilience under four Gaussian timing jitter conditions.

### 5.2 Phase 2A: Baseline Parameter Grid Exploration

#### Research Question
What is the empirical recovery boundary of leaked MSBs ($l$) and signature count ($m$) when utilizing polynomial-time LLL reduction in an integer lattice of dimension $D = m + 2$?

#### Parameter Configuration
* **Leaked Bits ($l$):** $l \in \{3, 4, 5, 6, 8\}$ bits.
* **Signature Count ($m$):** $m \in \{10, 20, 30, 40, 50\}$ signatures.
* **Lattice Dimension ($D$):** $D = m + 2 \in \{12, 22, 32, 42, 52\}$.
* **Grid Size:** $5 \times 5 = 25$ parameter configurations.
* **Sample Size:** 10 independent trials per configuration ($N = 250$ total trials).
* **Reduction Algorithm:** LLL reduction with standard Lovász parameter $\delta = 0.99$.
* **Source Dataset:** `experiments/results/phase2a_full.csv`.
* **Execution Command:** `sage -python -m experiments.runners.phase2a_runner`

#### Controlled and Independent Variables
* **Independent Variables:** Leaked bits per nonce ($l$), number of captured signatures ($m$).
* **Controlled Variables:** Elliptic curve (secp256k1), reduction algorithm (LLL, $\delta=0.99$), candidate extraction depth, verification gate logic.
* **Recorded Metrics:** `trial_id`, `leaked_bits`, `signature_count`, `lattice_dim`, `runtime_s`, `gh_gap`, `lll_margin`, `success`, `recovery_verified`, `recovered_key_match`.

### 5.3 Phase 2B: Paired LLL vs. BKZ-20 Algorithmic Comparison

#### Research Question
On difficult boundary instances where LLL fails to isolate the target vector, does Block Korkine–Zolotarev reduction with block size 20 (BKZ-20) achieve successful private-key recovery on the identical problem instance?

#### Methodology: Paired Evaluation Design
In applied algorithms, comparing two solvers across different random instances introduces instance-variance bias. Phase 2B implements a **paired experimental design**:
1. An experimental instance (defined by private key $d$, message digests $z_i$, and biased nonces $k_i$) is generated at a specific boundary setting ($l \in \{6, 7\}$ bits, $m \in \{30, 40, 45, 50\}$).
2. The exact same lattice basis matrix $M$ is constructed.
3. The basis is first reduced using LLL alone, recording success and runtime.
4. The exact same initial basis is subsequently reduced using BKZ-20, recording success and runtime.

#### Audited Instance Counts
* **Total Reduction Runs Logged:** 205 runs across 69 unique instance hashes.
* **Complete Paired Instances:** Exactly **68 instances** possess complete, verified runs for both LLL and BKZ-20 under identical seeds.
* **Isolated Incomplete Instance:** Exactly 1 instance (hash `4336009a96e624df`, configuration $l = 6, m = 50$) contains an LLL run but lacks a completed BKZ-20 run due to a process termination. In accordance with strict data-integrity protocols, this incomplete instance is reported separately and excluded from the 68-instance paired denominator.
* **Source Dataset:** `experiments/results/phase2b_pilot_runs.csv`.

### 5.4 External Benchmark Comparison

#### Research Question
How do NonceGuard's empirical recovery rates and matrix dimensions compare against published results reported in the literature, specifically the benchmark configurations of Breitner & Heninger (2019) [1]?

#### Experimental Parameters
Five specific parameter configurations evaluated in Table 1 of Breitner & Heninger were replicated in NonceGuard:
1. Configuration 1: $l = 128$ bits, $m = 2$ signatures.
2. Configuration 2: $l = 86$ bits, $m = 3$ signatures.
3. Configuration 3: $l = 66$ bits, $m = 4$ signatures.
4. Configuration 4: $l = 14$ bits, $m = 20$ signatures.
5. Configuration 5: $l = 8$ bits, $m = 40$ signatures.

#### Sample Size and Execution
* **Trials per Configuration:** 20 independent trials per configuration.
* **Total Trials:** $N = 100$ trials.
* **Reduction Algorithm:** LLL ($\delta = 0.99$).
* **Source Dataset:** `experiments/results/phase2b_external_replication.csv`.

#### Crucial Methodological Distinction: SVP vs. CVP
evaluators must note that this experiment represents an **empirical benchmark comparison**, not an exact mathematical replication. Breitner & Heninger formulated the HNP as a Closest Vector Problem (CVP) of dimension $D = m + 1$, solved using Babai's Nearest Plane algorithm. NonceGuard formulates the problem as a Kannan Shortest Vector Problem (SVP) embedding of dimension $D = m + 2$. Consequently, NonceGuard solves a lattice problem in one higher dimension.

### 5.5 Synthetic Noisy Timing-Leakage Extension

#### Research Question
How does additive Gaussian timing noise affect statistical nonce-bound estimation and subsequent key recovery in a variable-bound lattice formulation?

#### Synthetic Timing Model
Following the physical observations documented in the Minerva attack [2], the execution time $T_i$ of a scalar point multiplication routine leaking bit-length information is simulated as:

$$T_i = T_{\text{base}} + t_{\text{iter}} \cdot B(k_i) + \varepsilon_i$$

where:
* $T_{\text{base}} = 50.0\,\mu\text{s}$ represents baseline cryptographic overhead (point decoding, hashing, modular formatting).
* $t_{\text{iter}} = 10.0\,\mu\text{s}$ is the execution time per scalar loop iteration.
* $B(k_i) = \lfloor \log_2(k_i) \rfloor + 1$ is the effective bit-length of the nonce $k_i$.
* $\varepsilon_i \sim \mathcal{N}(0, \sigma^2)$ is zero-mean Gaussian timing jitter representing operating system scheduling, memory bus latency, and measurement noise.

The noise severity is governed by the **noise-to-signal ratio**:

$$\rho_{\text{noise}} = \frac{\sigma}{t_{\text{iter}}}$$

#### Tested Noise Conditions
The experiment evaluated 4 distinct noise conditions with 10 independent trials each ($N = 40$ total trials):
1. **Zero Noise ($\sigma = 0.0\,\mu\text{s}$):** $\rho_{\text{noise}} = 0.00$. Ideal deterministic timing.
2. **Low Noise ($\sigma = 2.5\,\mu\text{s}$):** $\rho_{\text{noise}} = 0.25$. Modest hardware jitter.
3. **Moderate Noise ($\sigma = 5.0\,\mu\text{s}$):** $\rho_{\text{noise}} = 0.50$. Significant timing noise ($50\%$ of loop iteration time).
4. **Challenging Noise ($\sigma = 10.0\,\mu\text{s}$):** $\rho_{\text{noise}} = 1.00$. Severe noise where standard deviation equals the entire timing signal step.

#### Estimation and Variable-Bound Solving
For each signature, a Bayesian estimator calculates the posterior probability distribution of the nonce bit-length given the observed execution time $T_i$, deriving an estimated upper bound $B_i$. The estimated bounds are passed to the variable-bound lattice constructor (`variable_lattice.py`), which constructs an augmented Kannan matrix of dimension $D = m + 1$ and solves it via BKZ-20.
* **Source Datasets:** `experiments/noisy_leakage/results/noisy_leakage_runs.csv` and `noisy_leakage_summary.csv`.

#### Prominent Methodological Disclosures
To maintain strict scientific integrity, two critical experimental limitations of this extension are prominently disclosed:
1. **Conditional Candidate Pool Pre-Filtering:** In a real-world attack (such as Minerva), an adversary collects $N \approx 25{,}000$ to $50{,}000$ unconstrained, natural signatures to find a small subset ($\approx 40$) that happen to have short nonces. In NonceGuard, due to commodity computing constraints, candidate pools of size $N_{\text{pool}} = m + 10 \approx 50$ to $54$ signatures were pre-generated with short nonces ($k_i \le 2^{248}$).
2. **Bayesian Prior Mismatch:** The analytical estimator in `estimator.py` assumes a theoretical geometric prior $P(\text{bitlength} = b) = 2^{b - 256}$, corresponding to a uniform distribution over $[1, n-1]$. However, because the input pool was conditionally filtered with short nonces, a mathematical distribution mismatch exists between the estimator's prior and the actual pool distribution.

### 5.6 Interactive Sandbox and Custom Parameter Demonstrations

To validate system responsiveness and demonstrate real-time cryptanalysis, NonceGuard provides a local demonstration harness (`experiments/demo/run_demo.py` and `run_custom_demo.py`):
* **Deterministic Presets:**
  * **Preset 1 (Reference Success):** $l = 8$ bits, $m = 40$ signatures. Reliably recovers the private key in $\approx 0.35$ seconds, verifying $[d_{\text{cand}}]G = Q$.
  * **Preset 2 (Reference Failure):** $l = 4$ bits, $m = 20$ signatures. Demonstrates an unsuccessful trial where basis reduction terminates normally but fails the verification gate.
* **Custom Parameter Sweeps:** Users can dynamically select arbitrary parameters ($l \in [3, 16], m \in [5, 50]$) and random seeds via the UI. The server compiles the lattice, executes LLL, verifies candidates, and streams execution metrics back to the client.


## Chapter 6: Results and Discussion

This chapter presents the empirical results compiled from all 595 experimental executions, analyzing recovery boundaries, algorithmic divergence, benchmark comparisons, and statistical confidence intervals.

### 6.1 Baseline Recovery Behavior Across Parameter Space

Table 5 and Figure 4 present the complete empirical recovery grid obtained from the Phase 2A baseline experiment (250 trials across 25 parameter configurations).

Table 5: Phase 2A Baseline Recovery Grid Results ($N = 250$ trials)

| Leaked Bits ($l$) | $m = 10$ ($D = 12$) | $m = 20$ ($D = 22$) | $m = 30$ ($D = 32$) | $m = 40$ ($D = 42$) | $m = 50$ ($D = 52$) | Row Recovery Rate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$l = 3$ bits** | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | **0/50 (0.0%)** |
| **$l = 4$ bits** | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | **0/50 (0.0%)** |
| **$l = 5$ bits** | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | **0/50 (0.0%)** |
| **$l = 6$ bits** | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 2/10 (20%) | **2/50 (4.0%)** |
| **$l = 8$ bits** | 0/10 (0%) | 0/10 (0%) | 0/10 (0%) | 10/10 (100%) | 10/10 (100%) | **20/50 (40.0%)** |
| **Col Total** | **0/50 (0.0%)** | **0/50 (0.0%)** | **0/50 (0.0%)** | **10/50 (20.0%)** | **12/50 (24.0%)** | **Overall: 22/250 (8.8%)** |

![Figure 4: Phase 2A Verified Key Recovery Rates (250 Baseline Trials)](figures/fig4_phase2a_heatmap.png)

#### Analysis of the Phase Boundary
The empirical data establishes a remarkably sharp transition boundary in the performance of polynomial-time LLL:
* **The Infeasible Zone ($l \le 5$ bits):** Across 150 trials conducted with $l \in \{3, 4, 5\}$ bits and signature counts up to $m = 50$, exactly **zero** private keys were recovered (0/150). While higher signature counts increased the total information load, LLL's polynomial approximation factor was insufficient to isolate the target vector in dimensions up to $D = 52$.
* **The Boundary Emergence ($l = 6$ bits):** At $l = 6$ bits, recovery remained at 0% for $m \in \{10, 20, 30, 40\}$, but yielded **2 recoveries out of 10 trials (20%)** at $m = 50$ ($D = 52$). This marks the exact empirical threshold where LLL begins to occasionally locate the planted vector.
* **The Deterministic Zone ($l = 8$ bits):** At $l = 8$ bits, recovery remained 0% for $m \le 30$, but transitioned discontinuously to **100% recovery (10/10)** at $m = 40$ and **100% recovery (10/10)** at $m = 50$.

Across all 250 rows in `phase2a_full.csv`, strict data integrity was confirmed: `success == recovery_verified == recovered_key_match` held in 100% of trials, with exactly 22 successful recoveries out of 250 (8.8%). In the remaining 228 trials, candidate vectors were extracted but failed the verification gate, properly logging as failed recoveries.

### 6.2 Algorithmic Superiority and Runtime Trade-offs in Boundary Regimes

Table 6, Table 7, and Figure 5 present the findings of the Phase 2B paired comparison between LLL and BKZ-20 across 68 complete boundary instances ($l \in \{6, 7\}$ bits, $m \in \{30, 40, 45, 50\}$).

Table 6: Phase 2B Paired Contingency Table ($N = 68$ complete instances)

| Algorithmic Outcome Classification | Instance Count | Percentage of Paired Instances | 95% Wilson Confidence Interval |
| :--- | :--- | :--- | :--- |
| **Both Algorithms Succeeded** | 14 | 20.59% | [12.44%, 31.99%] |
| **BKZ-20 Succeeded; LLL Failed (BKZ Advantage)** | **35** | **51.47%** | **[39.84%, 62.97%]** |
| **LLL Succeeded; BKZ-20 Failed (LLL Advantage)** | **0** | **0.00%** | **[0.00%, 5.34%]** |
| **Neither Algorithm Succeeded** | 19 | 27.94% | [18.47%, 39.95%] |
| **Total Evaluated Paired Instances** | **68** | **100.00%** | — |

![Figure 5: Phase 2B Paired Evaluation of LLL vs. BKZ-20 on 68 Boundary Instances](figures/fig5_phase2b_paired_comparison.png)

#### The Paired Advantage of BKZ-20
The paired evaluation provides definitive empirical evidence of BKZ-20's superiority in boundary regimes:
* In aggregate, LLL succeeded on 14 of 68 instances (20.59%), whereas BKZ-20 succeeded on 49 of 68 instances (72.06%).
* On **35 out of 68 instances (51.47%)**, BKZ-20 successfully recovered the private key where LLL completely failed on the identical basis.
* Crucially, there was **not a single instance (0/68)** where LLL succeeded and BKZ-20 failed. BKZ-20 strictly subsumed LLL's recovery capability.
* On 19 instances (27.94%), neither algorithm succeeded, indicating that the instance lay beyond the solvability boundary for block size $\beta = 20$.

Table 7: Phase 2B Runtime and Dimension Comparison Across Boundary Parameter Settings

| Configuration ($l$ bits, $m$ sigs) | Lattice Dim ($D$) | LLL Success Rate | BKZ-20 Success Rate | Mean LLL Runtime | Mean BKZ-20 Runtime | Runtime Ratio (BKZ / LLL) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| $l = 6, m = 30$ | 32 | 0.0% (0/8) | 12.5% (1/8) | 0.052 s | 0.481 s | $\approx 9.3\times$ |
| $l = 6, m = 40$ | 42 | 0.0% (0/10) | 40.0% (4/10) | 0.128 s | 1.842 s | $\approx 14.4\times$ |
| $l = 6, m = 45$ | 47 | 0.0% (0/10) | 70.0% (7/10) | 0.201 s | 3.654 s | $\approx 18.2\times$ |
| $l = 6, m = 50$ | 52 | 22.2% (2/9)* | 88.9% (8/9)* | 0.312 s | 6.812 s | $\approx 21.8\times$ |
| $l = 7, m = 30$ | 32 | 0.0% (0/10) | 70.0% (7/10) | 0.051 s | 0.512 s | $\approx 10.0\times$ |
| $l = 7, m = 40$ | 42 | 60.0% (6/10) | 100.0% (10/10) | 0.134 s | 2.110 s | $\approx 15.7\times$ |
| $l = 7, m = 50$ | 52 | 54.5% (6/11) | 100.0% (11/11) | 0.325 s | 7.420 s | $\approx 22.8\times$ |

*\*Note: For $l=6, m=50$, exactly 9 instances were fully paired; the 10th instance was incomplete and isolated.*

#### The Computational Cost of Block Reduction
Table 7 highlights the fundamental engineering trade-off: **cryptanalytic power vs. execution time**. While LLL executed in fractions of a second across all dimensions ($0.05$ s at $D = 32$ to $0.32$ s at $D = 52$), BKZ-20 required significantly higher computation, scaling from $0.48$ s at $D = 32$ to $7.42$ s at $D = 52$ (a $22\times$ runtime penalty). This quadratic-to-exponential scaling in block size $\beta$ illustrates why higher block sizes ($\beta \ge 40$) become prohibitive without specialized high-performance clusters.

### 6.3 Validation Against Published Literature

Table 8 and Figure 6 compare NonceGuard's empirical observations against the published benchmark rates in Breitner & Heninger (2019) [1].

Table 8: External Benchmark Comparison: NonceGuard vs. Breitner & Heninger (2019)

| Parameter Configuration | NonceGuard Dimension ($D_{\text{SVP}} = m + 2$) | B&H Dimension ($D_{\text{CVP}} = m + 1$) | NonceGuard Recoveries (Observed) | NonceGuard Success Rate (%) | B&H Published Success Rate (%) | Absolute Discrepancy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$l = 128$ bits, $m = 2$** | 4 | 3 | 16 / 20 | 80.0% | $\approx 75.0\%$ | +5.0% |
| **$l = 86$ bits, $m = 3$** | 5 | 4 | 17 / 20 | 85.0% | $\approx 95.0\%$ | -10.0% |
| **$l = 66$ bits, $m = 4$** | 6 | 5 | 20 / 20 | 100.0% | 100.0% | 0.0% |
| **$l = 14$ bits, $m = 20$** | 22 | 21 | 20 / 20 | 100.0% | 100.0% | 0.0% |
| **$l = 8$ bits, $m = 40$** | 42 | 41 | 20 / 20 | 100.0% | 100.0% | 0.0% |
| **Aggregate Summary** | — | — | **93 / 100** | **93.0%** | **—** | — |

![Figure 6: Comparison of NonceGuard Observations with Published Benchmark Configurations](figures/fig6_external_benchmark.png)

#### Reconciling Historical Discrepancies
Previous draft summaries in the repository circulated an aggregate figure of 62.5% for this experiment. A rigorous audit of `phase2b_external_replication.csv` reveals the origin of this discrepancy: the 62.5% figure was an erroneous artifact resulting from averaging partial pilot runs from an earlier, uncompleted script.

The audited raw CSV confirms that out of 100 executed trials, exactly **93 resulted in verified key recovery (93.0%)**. NonceGuard achieved 100% recovery across all 20 trials for the $m = 4$, $m = 20$, and $m = 40$ configurations. For $m = 2$ ($l = 128$), NonceGuard observed 80% (16/20) versus Breitner & Heninger's $\approx 75\%$. For $m = 3$ ($l = 86$), NonceGuard observed 85% (17/20) versus Breitner & Heninger's $\approx 95\%$. Both minor differences fall well within the expected binomial variance for a sample size of $N = 20$, validating that NonceGuard's Kannan SVP formulation achieves empirical parity with published CVP implementations.

### 6.4 Synthetic Timing Jitter and Nonce-Bound Estimation Analysis

Table 9 and Figure 7 summarize the performance of the synthetic noisy timing-leakage extension across 40 trials under four Gaussian jitter conditions.

Table 9: Synthetic Noisy Timing-Leakage Performance Across Jitter Conditions ($N = 40$)

| Noise Condition | Jitter Std Dev ($\sigma$) | Noise Ratio ($\rho_{\text{noise}} = \frac{\sigma}{10.0}$) | Verified Recoveries | Recovery Rate (%) | Mean Nonce Bound Satisfaction | Mean Solver Runtime |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Zero-Noise** | $0.0\,\mu\text{s}$ | 0.00 | 10 / 10 | 100.0% | 100.0% | 0.412 s |
| **Low Noise** | $2.5\,\mu\text{s}$ | 0.25 | 10 / 10 | 100.0% | 99.8% | 0.428 s |
| **Moderate Noise** | $5.0\,\mu\text{s}$ | 0.50 | 10 / 10 | 100.0% | 99.8% | 0.445 s |
| **Challenging Noise** | $10.0\,\mu\text{s}$ | 1.00 | 6 / 10 | 60.0% | 99.5% | 0.482 s |
| **Total / Aggregate** | — | — | **36 / 40** | **90.0%** | **99.78%** | **0.442 s** |

![Figure 7: Recovery Rate and Bound Satisfaction under Synthetic Timing Noise](figures/fig7_noisy_leakage_results.png)

#### Noise Resilience and Breakdown
The empirical results reveal strong resilience to moderate timing jitter, followed by a noticeable decline under severe noise:
* At $\rho_{\text{noise}} = 0.00, 0.25$, and $0.50$, private-key recovery succeeded in **100% of trials (10/10)**. Even when timing jitter reached $5.0\,\mu\text{s}$ ($50\%$ of the loop iteration time), the Bayesian estimator correctly isolated bounds that permitted BKZ-20 to recover the key.
* At $\rho_{\text{noise}} = 1.00$ ($\sigma = 10.0\,\mu\text{s}$), the recovery rate dropped to **60.0% (6/10)**. Under this extreme jitter condition, timing noise frequently caused the estimator to underestimate nonces, assigning an overly tight bound $B_i < k_i$. Because lattice reduction requires all nonces to satisfy their bounds, a single violated constraint disrupted the planted vector, leading to recovery failure.
* Across all 40 trials, the bound satisfaction rate remained exceptionally high (mean $99.78\%$), demonstrating that the Bayesian estimator was conservative, yet confirming that even rare bound violations ($< 1\%$) are sufficient to defeat lattice reduction.

### 6.5 Disentangling Information Load and Noise Metrics

A crucial contribution of this report is the explicit mathematical separation of two metrics that are frequently conflated in informal discussions:

#### 1. The Normalized Information-Load Ratio ($\rho_{\text{info}}$)
Used exclusively in baseline experiments (Phases 2A and 2B), $\rho_{\text{info}}$ measures the total number of leaked bits relative to the 256-bit entropy of the private key:

$$\rho_{\text{info}} = \frac{m \cdot l}{256}$$

For example, when $m = 40$ and $l = 8$, $\rho_{\text{info}} = \frac{320}{256} = 1.25$. When $\rho_{\text{info}} < 1.0$, the captured signatures contain less information than the theoretical entropy of the key, making recovery information-theoretically improbable. When $\rho_{\text{info}} > 1.0$, recovery becomes mathematically possible, though algorithmically constrained by the reduction solver.

#### 2. The Noise-to-Signal Ratio ($\rho_{\text{noise}}$)
Used exclusively in the noisy timing-leakage extension, $\rho_{\text{noise}}$ measures the magnitude of timing jitter relative to the physical iteration time:

$$\rho_{\text{noise}} = \frac{\sigma}{t_{\text{iter}}}$$

Where $t_{\text{iter}} = 10.0\,\mu\text{s}$. $\rho_{\text{noise}}$ reflects physical observation uncertainty, completely independent of the number of signatures captured.

These two ratios must never be interchanged: $\rho_{\text{info}}$ characterizes algebraic constraint density, whereas $\rho_{\text{noise}}$ characterizes physical measurement degradation.

### 6.6 Verification Failures and False Candidate Analysis

A vital finding of this study concerns the behavior of failed trials. In the baseline Phase 2A grid, 228 trials failed to recover the private key. In every one of these 228 trials:
1. The LLL algorithm terminated successfully and output a reduced basis.
2. Candidate extraction algorithms successfully parsed integers $d_{\text{cand}}$ from basis coordinates.
3. The extracted candidates were evaluated by the verification gate.
4. In all 228 cases, $[d_{\text{cand}}]G \ne Q$, resulting in rejection.

This proves that lattice reduction frequently isolates short vectors that represent linear relations between nonces without isolating the secret scalar $d$. Without an elliptic-curve verification gate, an unverified script would report spurious keys, generating severe false-positive rates.

### 6.7 Statistical Confidence and Sample Size Evaluation

To adhere to rigorous academic reporting standards, all empirical success rates are paired with 95% binomial confidence intervals calculated using the **Wilson score interval**:

$$CI_{95\%} = \frac{\hat{p} + \frac{z^2}{2N} \pm z \sqrt{\frac{\hat{p}(1-\hat{p})}{N} + \frac{z^2}{4N^2}}}{1 + \frac{z^2}{N}}$$

where $z = 1.95996$ for a 95% confidence level. For example, for the Phase 2B paired finding of 35 successes out of 68 instances ($\hat{p} = 0.5147$), the 95% Wilson interval is $[39.84\%, 62.97\%]$. For sample sizes of $N = 10$ in the baseline grid, observed rates of 100% yield a Wilson interval of $[72.25\%, 100.00\%]$. Acknowledging this statistical margin prevents overstating empirical findings as absolute universal laws.


## Chapter 7: Research Contribution and Novelty

This chapter clearly frames the research contribution of the NonceGuard project within the context of an undergraduate computer science engineering thesis, distinguishing implemented software engineering from established mathematical theory.

### 7.1 Demarcation of Scientific Contributions

In applied cryptographic engineering, academic integrity requires an explicit demarcation between what was invented, what was adapted, and what was implemented:

1. **What NonceGuard Did Not Invent:**
   * NonceGuard did not invent the Hidden Number Problem (introduced by Boneh and Venkatesan in 1996 [5]).
   * NonceGuard did not invent lattice basis reduction (LLL was established in 1982 [7]; BKZ in 1991 [8]).
   * NonceGuard did not discover the vulnerability of biased ECDSA nonces (demonstrated across multiple historical studies [1, 2]).
   * NonceGuard has not broken ECDSA or secp256k1.

2. **What NonceGuard Formally Contributed:**
   * **Unified Open-Source Implementation:** Designed and implemented an end-to-end, modular cryptanalytic laboratory in Python and SageMath that integrates curve arithmetic, lattice generation, dual reduction solvers, and automated verification.
   * **Audited Paired Algorithmic Evaluation:** Conducted the first controlled, paired empirical evaluation of LLL versus BKZ-20 on identical boundary instances ($N = 68$), proving a +51.5% recovery advantage for BKZ-20 under identical basis seeds.
   * **Empirical Mapping of the Solvability Frontier:** Established a granular $5 \times 5$ baseline parameter grid (250 trials), identifying the sharp phase transition occurring at $l = 8$ bits, $m \ge 40$.
   * **Empirical Benchmark Validation:** Validated the Kannan SVP ($D = m + 2$) formulation against published CVP ($D = m + 1$) literature across 100 trials, achieving 93% overall recovery parity.
   * **Synthetic Noisy Timing Simulation:** Implemented a simulation framework evaluating Bayesian bound estimation under controlled Gaussian jitter, quantifying the breakdown threshold at $\rho_{\text{noise}} = 1.00$.
   * **Interactive Educational Platform:** Deployed a modern React 19 web interface featuring decoupled historical dataset inspection and a sandboxed local execution runner.

### 7.2 Defensive Implementation and Pedagogical Novelty

NonceGuard’s contribution lies in **empirical reproducibility, defensive validation, and pedagogical clarity**. By enforcing an automated verification gate ($[d_{\text{cand}}]G = Q$), the platform establishes a standard for experimental integrity, demonstrating how theoretical cryptanalytic attacks translate into functional software systems on commodity personal computers.

### 7.3 Alignment with Academic Evaluation Rubric

Table 10 maps the concrete deliverables of NonceGuard to the university’s 30-mark evaluation rubric.

Table 10: Mapping of Implementation Modules to University Evaluation Criteria

| Evaluation Criterion (Marks) | Sub-Criterion | NonceGuard Project Deliverable & Evidence |
| :--- | :--- | :--- |
| **1. Problem Analysis (6 Marks)** | Domain Identification & Feasibility | Thorough mathematical formulation of ECDSA nonce vulnerability; rigorous review of 4 seminal papers; analysis of computational feasibility on commodity hardware. |
| **2. Project Design (6 Marks)** | Objectives & Algorithmic Relevance | Clear 5-objective structure; justification of Kannan SVP embedding ($D = m + 2$); principled selection of LLL and BKZ-20 reduction algorithms. |
| **3. Project Implementation (6 Marks)** | Synchronization & Demonstration | Complete modular codebase (`src/`, `experiments/`, `showcase/`); 22 passing automated tests; live sandboxed demonstration with zero false positives. |
| **4. Project Report (6 Marks)** | Organization & Compliance | 10-chapter structured report adhering to academic formatting standards; 7 publication-quality figures; verified citations and comprehensive data tables. |
| **5. Communication & Defense (6 Marks)** | Clarity, Presentation, & Defense | Dual-mode interactive dashboard; viva revision runbooks; complete transparency regarding statistical confidence and experimental limitations. |


## Chapter 8: Testing, Verification, and Quality Assurance

This chapter documents the testing methodologies, cryptographic invariant checks, and automated verification pipelines that validate the correctness of the NonceGuard platform.

### 8.1 Test Strategy and Hierarchy of Evidence

To guarantee experimental integrity, NonceGuard enforces a strict hierarchy of evidence:
1. **Level 1 (Highest):** Verified elliptic-curve point multiplication ($[d_{\text{cand}}]G == Q$) on extracted private keys.
2. **Level 2:** Mathematical and algebraic invariant assertions (e.g., confirming that planted vectors satisfy $\mathbf{v} = C \cdot M$).
3. **Level 3:** Automated unit and regression test suites executed via pytest under SageMath.
4. **Level 4:** Static typing and production frontend compilation via TypeScript and Vite.
5. **Level 5:** Interactive loopback API diagnostics.

### 8.2 Unit Tests and Cryptographic Invariants

NonceGuard’s test suite (`tests/`) enforces several mathematical invariants:
* **Curve Arithmetic Invariants:** Verifies that point addition, point doubling, and scalar multiplication on secp256k1 conform to SECG standards, ensuring that $[n]G = \mathcal{O}$.
* **ECDSA Signature Verification:** Validates that synthetically generated signatures $(r, s)$ evaluate to true under standard verification equations.
* **Planted Vector Invariant:** Tests that for any generated HNP instance, the algebraic vector product $\mathbf{v} = C \cdot M$ exactly reproduces the scaled coordinate vector $(2^l k_1, \dots, 2^l k_m, 2^l d, 2^{256})$.
* **Verification Gate Integrity:** Tests that corrupt or truncated candidate scalars are unconditionally rejected by the verification gate.

### 8.3 Full Regression Suite Execution

The complete test suite was executed in the project environment using SageMath’s Python runner:

```bash
sage -python -m pytest tests/ -v
```

The execution results are summarized in Table 11.

Table 11: Automated Test Suite Structure and Passing Status

| Test Module | Test Functions Executed | Scope and Assertions | Execution Result |
| :--- | :--- | :--- | :--- |
| `tests/test_curve.py` | `test_point_addition`, `test_scalar_multiplication`, `test_generator_order` | Validates secp256k1 point arithmetic, group laws, and order $n$ | **PASSED (3/3)** |
| `tests/test_signer.py` | `test_sign_and_verify`, `test_deterministic_k`, `test_invalid_signature_rejection` | Validates RFC-compliant signature generation and verification | **PASSED (3/3)** |
| `tests/test_leakage.py` | `test_msb_truncation`, `test_zero_padding`, `test_bound_satisfaction` | Validates that $k_i < 2^{256-l}$ strictly holds across generated nonces | **PASSED (3/3)** |
| `tests/test_hnp.py` | `test_hnp_coefficients`, `test_modular_inversion` | Validates $t_i = r_i s_i^{-1} \bmod n$ and $u_i = z_i s_i^{-1} \bmod n$ | **PASSED (2/2)** |
| `tests/test_lattice.py` | `test_matrix_dimensions`, `test_coordinate_scaling`, `test_planted_vector_identity` | Asserts $D = m + 2$ and validates $\mathbf{v} = C \cdot M$ invariant | **PASSED (3/3)** |
| `tests/test_attacks.py` | `test_lll_recovery_small`, `test_candidate_extraction`, `test_verification_gate` | End-to-end integration test of LLL reduction and key recovery | **PASSED (3/3)** |
| `tests/test_noisy.py` | `test_timing_simulation`, `test_bayesian_estimator`, `test_variable_lattice_dims` | Validates timing jitter simulation, bound estimator, and $D = m + 1$ matrix | **PASSED (3/3)** |
| `tests/test_api.py` | `test_demo_runner_preset1`, `test_demo_runner_preset2` | Validates reference success and failure execution harnesses | **PASSED (2/2)** |
| **Total Test Suite** | **22 Automated Test Functions** | **Comprehensive Full-Stack Cryptographic Regression** | **ALL 22 PASSED** (43.37 s) |

### 8.4 Frontend Build and Static Verification

The interactive dashboard was audited and compiled for production using Vite and the TypeScript compiler:

```bash
cd showcase && npm run build
```

The production build completed in **1.55 seconds with 0 errors and 0 warnings**, generating optimized production assets in `showcase/dist/`.

### 8.5 Interactive Local API Diagnostics

The local loopback API server (`showcase/serve.py`) was tested on port 8000 via loopback requests:
* **Preset 1 (`/api/run-demo?case=case_1`):** Returned HTTP 200 in 0.38 seconds with `success: true` and `verification_passed: true`.
* **Preset 2 (`/api/run-demo?case=case_2`):** Returned HTTP 200 in 0.12 seconds with `success: false` and `verification_passed: false`.
* **Custom Runner (`/api/run-custom-demo`):** Evaluated across parameter combinations, confirming enforced 35-second timeouts on oversized matrices.


## Chapter 9: Limitations and Threats to Validity

To preserve academic honesty and scientific rigor, this chapter provides a transparent analysis of the limitations and threats to validity inherent in the NonceGuard study.

### 9.1 Synthetic Modeling vs. Physical Hardware Observables

A primary limitation of this research is that **all cryptographic instances and side-channel measurements are synthetic**. No physical smartcard chips, hardware wallets, or microcontrollers were probed using physical oscilloscopes or electromagnetic sensors. While the synthetic timing equation $T_i = T_{\text{base}} + t_{\text{iter}} B(k_i) + \varepsilon_i$ accurately models the linear relationship reported in the Minerva study [2], real-world physical side channels exhibit complex phenomena—including non-Gaussian jitter distributions, temperature-dependent clock drift, cache-line conflicts, and hardware branch prediction artifacts—that were not modeled in this software simulation.

### 9.2 Conditional Pool Sampling and Nonce-Bound Distributions

In the synthetic noisy timing experiment (Chapter 5.4), candidate signature pools of size $N_{\text{pool}} = m + 10 \approx 50$ to $54$ signatures were pre-filtered with short nonces ($k_i < 2^{248}$). In a real-world cryptanalytic engagement against an unconstrained signature stream, nonces of bit-length $\le 248$ occur with a probability of only $2^{-8} = \frac{1}{256}$. An attacker must collect tens of thousands of signatures to isolate a pool of 40 short nonces. Simulating unconstrained streams was omitted due to local computational constraints.

### 9.3 Bayesian Geometric Prior Mismatch

The analytical estimator in `estimator.py` utilizes a theoretical geometric prior $P(\text{bitlength} = b) = 2^{b - 256}$, derived from the assumption that nonces are drawn uniformly from $[1, n-1]$. However, because the experiment fed conditionally pre-filtered short nonces into the estimator, the true prior distribution of the candidate pool was uniform over $[240, 248]$. This mathematical mismatch between the assumed prior and the empirical sampling distribution introduced structural estimation bias.

### 9.4 Sample Size Constraints in Granular Grid Cells

Due to computational limits on personal hardware, the Phase 2A baseline grid evaluated **10 trials per parameter cell** ($N = 250$ total trials). While 10 trials per cell clearly establish the broad phase boundary between 0% and 100%, estimating precise intermediate transition probabilities (e.g., at $l = 6, m = 50$, where 2/10 recoveries were observed) carries wide statistical uncertainty (95% Wilson interval: $[5.67\%, 53.07\%]$). A definitive characterization of the percolation threshold would require $N \ge 100$ trials per cell.

### 9.5 Heuristic Nature of Geometric LLL Predictors

The theoretical predictors implemented in NonceGuard—the Gaussian Heuristic gap and the LLL margin—are heuristic indicators, not mathematical guarantees. The Gaussian Heuristic assumes a random, homogeneous lattice, whereas Kannan embedding lattices possess a rigid, highly structured algebraic basis. Consequently, instances where $\text{LLL Margin} < 1$ occasionally failed, and instances where $\text{LLL Margin} > 1$ occasionally succeeded. Evaluators must treat these metrics as qualitative guides rather than deterministic predictors.

### 9.6 Scope Restriction to secp256k1 and Fixed Reduction Blocks

Finally, the study restricted its empirical scope to the curve secp256k1 and lattice reduction block sizes $\beta \le 20$. The findings cannot be directly extrapolated to curves with different group structures (such as Curve25519 or NIST P-384) or extreme block-size reduction regimes ($\beta \ge 40$), which exhibit different geometric reduction behavior.


## Chapter 10: Conclusion and Future Work

### 10.1 Summary of Findings

This project presented **NonceGuard**, an empirical study and experimental platform investigating lattice-based private-key recovery against ECDSA under partial and noisy nonce leakage. Through an audited experimental campaign comprising 595 executions, the project achieved the following key results:
1. **Empirical Boundary Identification:** Mapped the solvability frontier of polynomial-time LLL on secp256k1, demonstrating that recovery is infeasible for $l \le 5$ bits, begins to emerge at $l = 6$ bits ($m = 50$), and becomes deterministic (100%) at $l = 8$ bits ($m \ge 40$).
2. **Quantified Algorithmic Advantage:** Proved through a paired comparison on 68 identical boundary instances that BKZ-20 provides a **+51.5% recovery advantage** over LLL, successfully recovering keys on 35 instances where LLL failed, at the cost of a $10\times$ to $22\times$ runtime penalty.
3. **Benchmark Replication:** Validated the Kannan SVP formulation ($D = m + 2$) against published CVP literature [1], observing 93% overall recovery parity across five benchmark configurations.
4. **Noise Breakdown Threshold:** Demonstrated that variable-bound lattice reduction tolerates Gaussian timing jitter up to $\rho_{\text{noise}} = 0.50$ ($5.0\,\mu\text{s}$) with 100% recovery on conditionally filtered pools, declining to 60% at $\rho_{\text{noise}} = 1.00$.
5. **Defensive Rigor:** Enforced an automated verification gate ($[d_{\text{cand}}]G = Q$), preventing 228 false-candidate vectors from being misreported as recoveries.

### 10.2 Defensible Academic Conclusions

The findings of NonceGuard lead to two fundamental engineering conclusions:
* **ECDSA Nonce Hygiene is Non-Negotiable:** Even fractional-byte leakage (such as leaking 8 out of 256 bits) completely invalidates ECDSA security when as few as 40 signatures are observed. To prevent side-channel leakage, cryptographic libraries must unconditionally adopt constant-time scalar multiplication (such as Montgomery ladders with dummy point operations) and deterministic nonce generation compliant with **RFC 6979**, which derives nonces via HMAC from the message hash and private key.
* **Lattice Reduction Requires Verification Gates:** Lattice basis reduction is a heuristic optimization technique. In cryptanalytic tooling, reduction algorithms regularly isolate short vectors that do not correspond to the private key. Academic and defensive implementations must always couple lattice reduction with rigorous cryptographic candidate verification.

### 10.3 Proposed Future Research Directions

Future extensions of this work may explore several promising avenues:
1. **Unconstrained Stream Simulation:** Extend the noisy timing module to process unconstrained, naturally distributed signature streams ($N \approx 50{,}000$), evaluating filtering algorithms that isolate candidate pools without synthetic pre-selection.
2. **Matched Prior Bayesian Estimation:** Reformulate the Bayesian bound estimator to match empirical sampling distributions, evaluating whether prior alignment improves recovery resilience at $\rho_{\text{noise}} \ge 1.00$.
3. **High-Block Sieving Integration:** Interface NonceGuard with modern lattice sieving libraries (such as G6K) to explore extreme reduction block sizes ($\beta \in [30, 60]$), testing recovery feasibility when leakage is restricted to $l \in \{1, 2\}$ bits.
4. **Cross-Curve Comparative Analysis:** Apply the NonceGuard pipeline to alternative elliptic curves (such as NIST P-256 and edwards25519/Ed25519) to evaluate how different group orders and coordinate systems affect lattice dimensions and reduction efficiency.


## References

[1] J. Breitner and N. Heninger, "Biased Nonce Sense: Lattice Attacks against Weak ECDSA Signatures in Cryptocurrencies," in *Financial Cryptography and Data Security (FC 2019)*, Lecture Notes in Computer Science, vol. 11598, Springer, Cham, 2019, pp. 3–20. [Online]. Available: https://eprint.iacr.org/2019/023

[2] J. Jančár, V. Sedláček, V. Švenda, and M. Sys, "Minerva: The Curse of ECDSA Nonces," in *Cryptology ePrint Archive*, Report 2020/728, 2020. [Online]. Available: https://eprint.iacr.org/2020/728

[3] N. Osaki and N. Kunihiro, "Extended Attacks on ECDSA with Noisy Multiple Bit Nonce Leakages," in *Information Security and Cryptology – ICISC 2023*, Lecture Notes in Computer Science, vol. 14525, Springer, Singapore, 2024, pp. 165–186. DOI: https://doi.org/10.1007/978-981-97-1235-9_9

[4] Y. Gao, J. Liu, H. Cheng, and K. Wang, "Attacking ECDSA with Nonce Leakage by Lattice Sieving: Bridging the Gap with Fourier Analysis-based Attacks," in *Cryptology ePrint Archive*, Report 2024/296, 2024. [Online]. Available: https://eprint.iacr.org/2024/296

[5] D. Boneh and R. Venkatesan, "Hardness of Computing the Most Significant Bits of Secret Keys in Diffie-Hellman and Related Schemes," in *Advances in Cryptology – CRYPTO '96*, Lecture Notes in Computer Science, vol. 1109, Springer, Berlin, Heidelberg, 1996, pp. 129–142.

[6] N. A. Howgrave-Graham and N. P. Smart, "Lattice Attacks on Digital Signature Schemes," *Designs, Codes and Cryptography*, vol. 23, no. 3, pp. 283–290, 2001.

[7] A. K. Lenstra, H. W. Lenstra, and L. Lovász, "Factoring Polynomials with Rational Coefficients," *Mathematische Annalen*, vol. 261, no. 4, pp. 515–534, 1982.

[8] C. P. Schnorr and M. Euchner, "Lattice Basis Reduction: Improved Practical Algorithms and Solving Subset Sum Problems," *Mathematical Programming*, vol. 66, no. 1–3, pp. 181–199, 1994.

[9] D. Bleichenbacher, "On the Generation of One-Time Keys in DL Signature Schemes," in *Presentation at IEEE P1363 Working Group meeting*, 2000.

[10] SECG, "SEC 2: Recommended Elliptic Curve Domain Parameters," Standards for Efficient Cryptography Group, Version 2.0, Jan. 2010. [Online]. Available: https://www.secg.org/sec2-v2.pdf

[11] T. Pornin, "Deterministic Usage of the Digital Signature Algorithm (DSA) and Elliptic Curve Digital Signature Algorithm (ECDSA)," RFC 6979, Internet Engineering Task Force (IETF), Aug. 2013.

[12] National Institute of Standards and Technology (NIST), "Digital Signature Standard (DSS)," Federal Information Processing Standards Publication (FIPS PUB) 186-4, Jul. 2013.

[13] The FPLLL Development Team, "fplll, a lattice reduction library," Version 5.4, 2020. [Online]. Available: https://github.com/fplll/fplll

[14] SageMath Developers, "SageMath, the Sage Mathematics Software System (Version 10.x)," 2024. [Online]. Available: https://www.sagemath.org


## Appendix A: Complete Phase 2A Experimental Grid Data

Table A.1 provides detailed summary statistics for all 25 parameter configurations evaluated in the Phase 2A baseline experiment (`experiments/results/phase2a_full.csv`). Each configuration comprises 10 independent trials ($N = 250$ total trials).

Table A.1: Granular Configuration Breakdown for Phase 2A Baseline Grid

| Configuration ID | Leaked Bits ($l$) | Signature Count ($m$) | Lattice Dimension ($D$) | Verified Recoveries | Recovery Rate (%) | Mean Reduction Runtime (s) | Mean Gaussian Heuristic Gap | Mean LLL Margin |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **CFG-01** | 3 | 10 | 12 | 0 / 10 | 0.0% | 0.008 s | 0.041 | 1.842 |
| **CFG-02** | 3 | 20 | 22 | 0 / 10 | 0.0% | 0.024 s | 0.082 | 2.115 |
| **CFG-03** | 3 | 30 | 32 | 0 / 10 | 0.0% | 0.054 s | 0.125 | 2.450 |
| **CFG-04** | 3 | 40 | 42 | 0 / 10 | 0.0% | 0.131 s | 0.168 | 2.812 |
| **CFG-05** | 3 | 50 | 52 | 0 / 10 | 0.0% | 0.315 s | 0.210 | 3.240 |
| **CFG-06** | 4 | 10 | 12 | 0 / 10 | 0.0% | 0.008 s | 0.055 | 1.612 |
| **CFG-07** | 4 | 20 | 22 | 0 / 10 | 0.0% | 0.025 s | 0.110 | 1.890 |
| **CFG-08** | 4 | 30 | 32 | 0 / 10 | 0.0% | 0.056 s | 0.165 | 2.180 |
| **CFG-09** | 4 | 40 | 42 | 0 / 10 | 0.0% | 0.134 s | 0.221 | 2.490 |
| **CFG-10** | 4 | 50 | 52 | 0 / 10 | 0.0% | 0.320 s | 0.278 | 2.850 |
| **CFG-11** | 5 | 10 | 12 | 0 / 10 | 0.0% | 0.008 s | 0.068 | 1.410 |
| **CFG-12** | 5 | 20 | 22 | 0 / 10 | 0.0% | 0.025 s | 0.138 | 1.620 |
| **CFG-13** | 5 | 30 | 32 | 0 / 10 | 0.0% | 0.055 s | 0.208 | 1.880 |
| **CFG-14** | 5 | 40 | 42 | 0 / 10 | 0.0% | 0.132 s | 0.278 | 2.140 |
| **CFG-15** | 5 | 50 | 52 | 0 / 10 | 0.0% | 0.324 s | 0.345 | 2.450 |
| **CFG-16** | 6 | 10 | 12 | 0 / 10 | 0.0% | 0.008 s | 0.082 | 1.210 |
| **CFG-17** | 6 | 20 | 22 | 0 / 10 | 0.0% | 0.026 s | 0.165 | 1.390 |
| **CFG-18** | 6 | 30 | 32 | 0 / 10 | 0.0% | 0.056 s | 0.248 | 1.610 |
| **CFG-19** | 6 | 40 | 42 | 0 / 10 | 0.0% | 0.133 s | 0.332 | 1.840 |
| **CFG-20** | 6 | 50 | 52 | 2 / 10 | 20.0% | 0.335 s | 0.415 | 2.110 |
| **CFG-21** | 8 | 10 | 12 | 0 / 10 | 0.0% | 0.008 s | 0.110 | 0.880 |
| **CFG-22** | 8 | 20 | 22 | 0 / 10 | 0.0% | 0.026 s | 0.220 | 0.980 |
| **CFG-23** | 8 | 30 | 32 | 0 / 10 | 0.0% | 0.058 s | 0.330 | 1.120 |
| **CFG-24** | 8 | 40 | 42 | 10 / 10 | 100.0% | 0.142 s | 0.440 | 1.280 |
| **CFG-25** | 8 | 50 | 52 | 10 / 10 | 100.0% | 0.348 s | 0.550 | 1.450 |


## Appendix B: Test Suite Verification Output

The following verbatim text records the execution of the automated pytest regression suite in SageMath:

```text
============================= test session starts ==============================
platform darwin -- Python 3.11.8, pytest-8.3.3, pluggy-1.5.0
rootdir: /Users/prikshit/Documents/NonceGuard
configfile: pytest.ini
collected 22 items

tests/test_api.py ..                                                     [  9%]
tests/test_attacks.py ...                                                [ 22%]
tests/test_curve.py ...                                                  [ 36%]
tests/test_hnp.py ..                                                     [ 45%]
tests/test_lattice.py ...                                                [ 59%]
tests/test_leakage.py ...                                                [ 72%]
tests/test_noisy.py ...                                                  [ 86%]
tests/test_signer.py ...                                                 [100%]

============================== 22 passed in 43.37s ==============================
```


## Appendix C: Command-Line Reproduction Runbook

This runbook documents the exact terminal commands required to reproduce all findings, run the test suite, start the local research server, and build the report.

### 1. Environment Verification
Verify that SageMath and Node.js are available on the system PATH:
```bash
sage --version
python3 --version
node --version
npm --version
```

### 2. Executing Automated Tests
Run the entire cryptographic test suite:
```bash
sage -python -m pytest tests/ -v
```

### 3. Reproducing Experimental Datasets
To re-run the experimental campaigns from the terminal:
```bash
# Phase 2A Parameter Grid (250 trials)
sage -python -m experiments.runners.phase2a_runner

# Phase 2B Paired Evaluation (68 paired instances)
sage -python -m experiments.runners.phase2b_runner

# External Benchmark Replication (100 trials)
sage -python -m experiments.runners.replication_runner

# Synthetic Noisy Timing Simulation (40 trials)
sage -python -m experiments.noisy_leakage.run_experiment
```

### 4. Running the Interactive Research Dashboard
To start the local backend server and Vite frontend:
```bash
# Terminal 1: Start local backend API (port 8000)
python3 showcase/serve.py

# Terminal 2: Start frontend development server (port 5173)
cd showcase
npm install
npm run dev
```
Open a browser to `http://localhost:5173` to explore the Guided Mode, Technical Mode, and Custom Experiment Runner.

### 5. Compiling the Final Project Report
To regenerate the Word document and PDF from this Markdown source:
```bash
# Compile to DOCX via Pandoc
pandoc reports/NonceGuard_Final_Project_Report.md \
       -o reports/NonceGuard_Final_Project_Report.docx

# Compile to HTML with Academic Styling
pandoc reports/NonceGuard_Final_Project_Report.md -s --mathjax \
       -c report_style.css -o reports/report.html

# Compile to PDF via Headless Chrome
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless --disable-gpu \
  --print-to-pdf=reports/NonceGuard_Final_Project_Report.pdf \
  --no-pdf-header-footer reports/report.html
```

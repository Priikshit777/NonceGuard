# NonceGuard Experiment Protocol

## Initial Experiment Plan

### Core Parameters
- **Curve**: secp256k1
- **Data**: Synthetic private keys and signatures
- **Leakage Model**: MSB leakage initially

### Variables for Clean Leakage Grid
- **Leaked bits**: 3, 4, 5, 6, 8 bits
- **Number of signatures**: 10, 20, 30, 40, 50
- **Reduction Algorithms**: LLL, BKZ-10, BKZ-20

### Trial Configuration
- Start with **20–30 trials** per parameter grid point.
- Ensure all random seeds are recorded for deterministic reproducibility.

### Variables for Noisy Leakage Grid (Phase 4)
- **Noise Levels** (percentage of correct leakage): 
  - 100%
  - 95%
  - 90%
  - 80%

### Metrics to Record
- **Success Rate**: Did the lattice reduction yield the correct private key? (Strictly verified against public key)
- **Runtime**: Execution time for lattice reduction.
- **Lattice Dimension**: Based on the number of signatures.
- **Verification Result**: True/False for the candidate key.

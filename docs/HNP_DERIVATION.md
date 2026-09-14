# NonceGuard: HNP Equation Derivation

## ECDSA Background
The standard ECDSA signature equation over a group of order $n$ is:
$$s \equiv k^{-1}(z + r \cdot d) \pmod n$$
where:
- $k$: random nonce (256-bit)
- $z$: message hash
- $r, s$: signature components
- $d$: private key

## Isolating the Nonce
To format this as a Hidden Number Problem (HNP), we want to create a linear equation in the unknowns $k$ and $d$. 

Multiply both sides by $k$:
$$s \cdot k \equiv z + r \cdot d \pmod n$$

Multiply by $s^{-1} \pmod n$:
$$k \equiv s^{-1} \cdot z + s^{-1} \cdot r \cdot d \pmod n$$

Let:
- $\alpha = s^{-1} \cdot r \pmod n$
- $\beta = s^{-1} \cdot z \pmod n$

Then:
$$k \equiv \alpha \cdot d + \beta \pmod n$$

## Applying MSB Leakage
Assume the attacker learns the $l$ most significant bits of $k$.
The nonce $k$ can be expressed as:
$$k = K_{MSB} \cdot 2^{256-l} + K_{LSB}$$
where:
- $K_{MSB}$: known top $l$ bits.
- $K_{LSB}$: unknown lower $(256-l)$ bits.
- $2^{256-l}$: the shift factor.

Substitute into the HNP equation:
$$K_{MSB} \cdot 2^{256-l} + K_{LSB} \equiv \alpha \cdot d + \beta \pmod n$$

Isolate the unknown $K_{LSB}$:
$$K_{LSB} \equiv \alpha \cdot d + \beta - K_{MSB} \cdot 2^{256-l} \pmod n$$

Let $t = K_{MSB} \cdot 2^{256-l} - \beta \pmod n$.
Then:
$$K_{LSB} \equiv \alpha \cdot d - t \pmod n$$
which is commonly written as:
$$\alpha \cdot d - K_{LSB} \equiv t \pmod n$$

## Bounded Error Term
In standard HNP notation, the equation takes the form:
$$\alpha \cdot d - \text{error} \equiv t \pmod n$$
Here, the unknown $K_{LSB}$ perfectly aligns with the error term. 
The bound of this error term is $0 \le K_{LSB} < 2^{256-l}$. Because this bound is significantly smaller than $n$, the system of equations across multiple signatures can be solved using lattice reduction (e.g., LLL, BKZ).

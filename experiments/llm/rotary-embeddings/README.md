# Rotary Position Embedding (RoPE)

RoPE applies a 2D rotation matrix to each adjacent pair `(x_{2i}, x_{2i+1})` with angle `m * θ^(-2i / d_h)`.

Key properties verified in this repository's tests:
1. **Norm preservation:** `||R(m) x||₂ == ||x||₂`
2. **Relative position dot product:** `<R(m+Δ)q, R(n+Δ)k> == <R(m)q, R(n)k>`

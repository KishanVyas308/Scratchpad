# Causal Self-Attention

During autoregressive language modeling, token `t` must only attend to tokens `0..t`.

Masking future entries (`k > q`) with `-∞` before softmax guarantees:
- `exp(-∞) = 0` so future probabilities are strictly zero.
- Every row still sums cleanly to `1.0`.
- Changing any future token never affects earlier outputs.

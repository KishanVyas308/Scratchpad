# 3D Transformer Explorer

A complete, mathematically verified 3D cutaway of a modern **decoder-only, pre-norm Transformer**.

## What You Can Explore

- **Level 0:** Full model stack (Token Embeddings → Repeated Blocks → Final RMSNorm → LM Head → Next-Token Softmax).
- **Level 1:** Exploded Transformer block showing residual highways (`u = x + Attn(RMSNorm(x))`, `y = u + FFN(RMSNorm(u))`).
- **Level 2:** Grouped-Query Attention computation graph with Q/K/V projections, RoPE, head sharing, causal masking, and output projection.
- **Level 3:** Interactive operation labs for Causal Attention, BPE, RoPE, RMSNorm, SwiGLU, GQA/MQA, and KV-Cache decoding.
- **Level 4:** Real numerical execution trace with every intermediate matrix and vector computed deterministically.

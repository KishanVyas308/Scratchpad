# RMSNorm

Root Mean Square Layer Normalization removes the mean-centering step of LayerNorm while preserving re-scaling invariance:

`RMSNorm(x) = (x / sqrt(mean(x²) + ε)) * γ`

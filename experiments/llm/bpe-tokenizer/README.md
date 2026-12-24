# Byte Pair Encoding (BPE) Tokenizer

BPE compresses frequent adjacent symbol pairs into new subword tokens.

## Training vs Inference

1. **Training:** Count all adjacent pairs in the corpus, merge the highest-frequency pair, repeat `N` times.
2. **Encoding (Inference):** Apply the frozen ordered list of merge rules to new text.

export interface ComponentExplanation {
  id: string;
  title: string;
  subtitle: string;
  intuition: string;
  mechanism: string;
  latex: string;
  shapesIn: string;
  shapesOut: string;
  exampleNote: string;
  pytorch: string;
  commonMistakes: string[];
  invariants: string[];
  furtherReading: Array<{ title: string; url: string }>;
}

export const EXPLANATIONS: Record<string, ComponentExplanation> = {
  model: {
    id: 'model',
    title: 'Decoder-Only Pre-Norm Transformer',
    subtitle: 'Modern autoregressive LLM architecture (Llama / Qwen / Mistral family)',
    intuition:
      'A Transformer reads a sequence of tokens and predicts the probability distribution of the next token by passing hidden vectors through a stack of identical refinement blocks.',
    mechanism:
      'Token IDs are mapped to embeddings, refined sequentially by N pre-norm blocks (RMSNorm → GQA Self-Attention + Residual → RMSNorm → SwiGLU FFN + Residual), normalized once more, and projected to vocabulary logits.',
    latex: String.raw`x^{(l+1)} = u^{(l)} + \mathrm{SwiGLU}(\mathrm{RMSNorm}(u^{(l)})), \quad u^{(l)} = x^{(l)} + \mathrm{GQA}(\mathrm{RMSNorm}(x^{(l)}))`,
    shapesIn: '[B, S] (int64 token IDs)',
    shapesOut: '[B, S, V] (float logits)',
    exampleNote: 'Use the miniature configuration to inspect exact values at every layer.',
    pytorch: `class TransformerBlock(nn.Module):
    def forward(self, x, freqs_cis, mask):
        u = x + self.attn(self.norm1(x), freqs_cis, mask)
        y = u + self.ffn(self.norm2(u))
        return y`,
    commonMistakes: [
      'Mixing post-norm equations (from the 2017 paper) with pre-norm modern LLM diagrams.',
      'Forgetting the final RMSNorm before the LM Head in pre-norm architectures.',
    ],
    invariants: [
      'Causal invariance: modifying token t+k never changes logits at position t.',
      'Residual stream preserves dimension d_model across every block.',
    ],
    furtherReading: [
      { title: 'Attention Is All You Need (2017)', url: 'https://arxiv.org/abs/1706.03762' },
      { title: 'LLaMA: Open and Efficient Foundation Language Models', url: 'https://arxiv.org/abs/2302.13971' },
    ],
  },
  embedding: {
    id: 'embedding',
    title: 'Token Embeddings',
    subtitle: 'Discrete token ID → dense vector lookup',
    intuition:
      'Neural networks operate on continuous vectors, not integers. The embedding matrix acts as a learned lookup dictionary mapping each token ID to a vector.',
    mechanism:
      'For each integer token ID t in [0, V-1], row t of E ∈ ℝ^{V×d_model} is copied into the initial residual stream. Unlike the 2017 Transformer, modern models inject position via RoPE inside attention rather than adding sinusoidal vectors here.',
    latex: String.raw`X_0[t] = E[\text{id}_t] \in \mathbb{R}^{d_{\text{model}}}`,
    shapesIn: '[B, S]',
    shapesOut: '[B, S, d_model]',
    exampleNote: 'Every row of the initial matrix corresponds directly to one input token.',
    pytorch: `self.tok_embeddings = nn.Embedding(vocab_size, d_model)
x = self.tok_embeddings(token_ids)  # [B, S, d_model]`,
    commonMistakes: [
      'Assuming token ID 5 is numerically "closer" to 6 than to 100 — IDs are arbitrary indices.',
      'Double-applying absolute positional embeddings when RoPE is already used in attention.',
    ],
    invariants: [
      'Identical token IDs always produce identical initial embedding vectors.',
    ],
    furtherReading: [
      { title: 'RoFormer (RoPE)', url: 'https://arxiv.org/abs/2104.09864' },
    ],
  },
  block: {
    id: 'block',
    title: 'Transformer Block',
    subtitle: 'Residual communication (attention) + residual computation (SwiGLU)',
    intuition:
      'Think of the residual stream as a shared conveyor belt. Attention reads from previous positions and writes context back; SwiGLU processes each token independently and writes refined features back.',
    mechanism:
      'Pre-norm stabilizes gradients by normalizing inputs before each sublayer while leaving the main residual path completely unnormalized and linear from input to output.',
    latex: String.raw`u = x + \mathrm{Attention}(\mathrm{RMSNorm}(x)), \qquad y = u + \mathrm{FFN}(\mathrm{RMSNorm}(u))`,
    shapesIn: '[B, S, d_model]',
    shapesOut: '[B, S, d_model]',
    exampleNote: 'Click Attention, RMSNorm, or SwiGLU to drill into their internal computation.',
    pytorch: `def forward(self, x):
    u = x + self.attn(self.attn_norm(x))
    return u + self.ffn(self.ffn_norm(u))`,
    commonMistakes: [
      'Passing the normalized tensor into the residual addition instead of the original x.',
      'Assuming attention and FFN change the sequence length S or width d_model.',
    ],
    invariants: [
      'Input and output tensor shapes are strictly identical: [B, S, d_model].',
    ],
    furtherReading: [
      { title: 'On Layer Normalization in the Transformer Architecture', url: 'https://arxiv.org/abs/2002.04745' },
    ],
  },
  rmsnorm: {
    id: 'rmsnorm',
    title: 'RMSNorm',
    subtitle: 'Root Mean Square Layer Normalization',
    intuition:
      'Keeps activation magnitudes well-behaved across deep stacks of layers without the extra cost of subtracting the mean.',
    mechanism:
      'Divides each token vector by the square root of its mean squared value (plus ε for numerical stability), then multiplies element-wise by a learned scale vector γ.',
    latex: String.raw`\mathrm{RMSNorm}(x)_i = \frac{x_i}{\sqrt{\frac{1}{d}\sum_{j=1}^{d} x_j^2 + \varepsilon}} \cdot \gamma_i`,
    shapesIn: '[B, S, d_model]',
    shapesOut: '[B, S, d_model]',
    exampleNote: 'Open the RMSNorm lab to edit input elements and watch every intermediate value update.',
    pytorch: `class RMSNorm(nn.Module):
    def __init__(self, dim, eps=1e-5):
        super().__init__()
        self.eps = eps
        self.weight = nn.Parameter(torch.ones(dim))

    def forward(self, x):
        rms = torch.sqrt(x.pow(2).mean(-1, keepdim=True) + self.eps)
        return (x / rms) * self.weight`,
    commonMistakes: [
      'Confusing LayerNorm (mean-centered + beta shift) with RMSNorm (scale-only, no mean subtraction).',
      'Forgetting ε inside the square root, causing division by zero on zero vectors.',
    ],
    invariants: [
      'Scaling an input vector by a positive constant c > 0 leaves RMSNorm(c·x) unchanged (as ε → 0).',
    ],
    furtherReading: [
      { title: 'Root Mean Square Layer Normalization (Zhang & Sennrich, 2019)', url: 'https://arxiv.org/abs/1910.07467' },
    ],
  },
  attention: {
    id: 'attention',
    title: 'Grouped-Query Self-Attention (GQA)',
    subtitle: 'Causal token-to-token routing with shared KV heads',
    intuition:
      'Each token asks a question (Query), inspects what earlier tokens advertise (Keys), and blends their information (Values) using normalized relevance weights.',
    mechanism:
      'Q has H heads while K and V have H_kv heads (where H % H_kv == 0). Each group of H/H_kv query heads shares one K/V head, dramatically shrinking KV-cache memory during inference.',
    latex: String.raw`\mathrm{Attn}(Q, K, V) = \mathrm{softmax}\!\left(\frac{Q_{\text{rope}} K_{\text{rope}}^T}{\sqrt{d_h}} + M_{\text{causal}}\right) V`,
    shapesIn: '[B, S, d_model]',
    shapesOut: '[B, S, d_model]',
    exampleNote: 'Click any head or operation node to inspect exact scores, masks, and weights.',
    pytorch: `scores = (q_rope @ k_rope.transpose(-2, -1)) / math.sqrt(head_dim)
scores = scores.masked_fill(causal_mask, float('-inf'))
probs = F.softmax(scores, dim=-1)
out = probs @ v`,
    commonMistakes: [
      'Masking with 0 instead of -∞ before softmax (exp(0) = 1 leaks future information!).',
      'Applying RoPE to Value (V) vectors — RoPE is only applied to Q and K.',
      'Forgetting to scale by 1/√d_h, pushing softmax into saturated gradients.',
    ],
    invariants: [
      'Every row of the attention probability matrix sums to 1.0.',
      'Upper-triangular future entries (k > q) have probability exactly 0.0.',
    ],
    furtherReading: [
      { title: 'GQA: Training Generalized Multi-Query Transformer Models', url: 'https://arxiv.org/abs/2305.13245' },
    ],
  },
  rope: {
    id: 'rope',
    title: 'Rotary Position Embedding (RoPE)',
    subtitle: 'Encoding relative token offsets via 2D plane rotations',
    intuition:
      'Instead of adding a position number to a vector, RoPE rotates pairs of coordinates by an angle proportional to the token position. The dot product between two rotated vectors depends only on their distance (m - n).',
    mechanism:
      'For each dimension pair (2i, 2i+1), rotate by θ_i(m) = m · θ^(-2i/d_h). Low indices rotate rapidly (local syntax); high indices rotate slowly (long-range context).',
    latex: String.raw`\begin{pmatrix} x'_{2i} \\ x'_{2i+1} \end{pmatrix} = \begin{pmatrix} \cos(m\omega_i) & -\sin(m\omega_i) \\ \sin(m\omega_i) & \cos(m\omega_i) \end{pmatrix} \begin{pmatrix} x_{2i} \\ x_{2i+1} \end{pmatrix}`,
    shapesIn: '[B, H, S, d_h]',
    shapesOut: '[B, H, S, d_h]',
    exampleNote: 'Open the RoPE lab to shift m and n together and verify dot-product invariance.',
    pytorch: `def apply_rope(x, cos, sin):
    x1, x2 = x[..., 0::2], x[..., 1::2]
    return torch.stack([x1 * cos - x2 * sin, x1 * sin + x2 * cos], dim=-1).flatten(-2)`,
    commonMistakes: [
      'Applying RoPE to V instead of only Q and K.',
      'Using odd head dimensions (pair rotation requires even d_h).',
    ],
    invariants: [
      'Norm preservation: ||R(m)x||₂ = ||x||₂ for any position m.',
      'Relative offset invariance: <R(m+Δ)q, R(n+Δ)k> = <R(m)q, R(n)k>.',
    ],
    furtherReading: [
      { title: 'RoFormer: Enhanced Transformer with Rotary Position Embedding', url: 'https://arxiv.org/abs/2104.09864' },
    ],
  },
  swiglu: {
    id: 'swiglu',
    title: 'SwiGLU Feed-Forward Network',
    subtitle: 'Gated non-linear MLP applied token-wise',
    intuition:
      'A multiplicative gate lets the network dynamically control which features flow forward, acting like a soft learned switch inside each token’s computation.',
    mechanism:
      'Two parallel projections (gate and up) expand the vector to ffn_dim. SiLU activates the gate branch, which multiplies the up branch element-wise, then W_down projects back to d_model.',
    latex: String.raw`\mathrm{SwiGLU}(x) = \left(\mathrm{SiLU}(x W_{\text{gate}}) \odot (x W_{\text{up}})\right) W_{\text{down}}`,
    shapesIn: '[B, S, d_model]',
    shapesOut: '[B, S, d_model]',
    exampleNote: 'Hidden width expands from d_model to ffn_dim before compressing back.',
    pytorch: `def forward(self, x):
    return self.w_down(F.silu(self.w_gate(x)) * self.w_up(x))`,
    commonMistakes: [
      'Using standard 2-matrix ReLU MLP parameter counts when budgeting SwiGLU (which has 3 matrices).',
      'Thinking FFN mixes information across tokens — it is strictly position-wise.',
    ],
    invariants: [
      'Position independence: modifying token j does not change FFN output at token i ≠ j.',
    ],
    furtherReading: [
      { title: 'GLU Variants Improve Transformer (Shazeer, 2020)', url: 'https://arxiv.org/abs/2002.05202' },
    ],
  },
  lm_head: {
    id: 'lm_head',
    title: 'LM Head & Next-Token Softmax',
    subtitle: 'Hidden state → vocabulary logits → probability distribution',
    intuition:
      'After the final block and final RMSNorm, the vector for the last token is scored against every word in the vocabulary to pick what comes next.',
    mechanism:
      'A linear projection maps [d_model] → [V] producing unnormalized logits. Softmax converts those logits into probabilities summing to 1.',
    latex: String.raw`\text{logits} = \mathrm{RMSNorm}(x^{(L)}) W_{\text{LM}}, \qquad P(w_i \mid x_{<t}) = \frac{e^{\text{logits}_i}}{\sum_j e^{\text{logits}_j}}`,
    shapesIn: '[B, S, d_model]',
    shapesOut: '[B, S, V]',
    exampleNote: 'During inference, only the final token position S-1 is needed for next-token sampling.',
    pytorch: `logits = self.lm_head(self.final_norm(x))
probs = F.softmax(logits[:, -1, :], dim=-1)
next_id = torch.argmax(probs, dim=-1)`,
    commonMistakes: [
      'Applying softmax inside the model during training when CrossEntropyLoss already expects raw logits.',
    ],
    invariants: [
      'Vocabulary probabilities are non-negative and sum to 1.0.',
    ],
    furtherReading: [
      { title: 'Using the Output Embedding to Improve Language Models', url: 'https://arxiv.org/abs/1608.05859' },
    ],
  },
};

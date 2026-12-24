import math
import torch
import torch.nn.functional as F


def causal_attention(q: torch.Tensor, k: torch.Tensor, v: torch.Tensor):
    """
    Causal scaled dot-product self-attention.
    q, k, v: [batch, heads, seq_len, head_dim]
    """
    d_k = q.size(-1)
    scores = (q @ k.transpose(-2, -1)) / math.sqrt(d_k)
    seq_len = q.size(-2)
    mask = torch.triu(
        torch.ones(seq_len, seq_len, dtype=torch.bool, device=q.device),
        diagonal=1,
    )
    scores = scores.masked_fill(mask, float("-inf"))
    weights = F.softmax(scores, dim=-1)
    out = weights @ v
    return out, weights


if __name__ == "__main__":
    torch.manual_seed(0)
    b, h, s, d = 1, 2, 5, 4
    q = torch.randn(b, h, s, d)
    k = torch.randn(b, h, s, d)
    v = torch.randn(b, h, s, d)

    out, weights = causal_attention(q, k, v)
    assert out.shape == (b, h, s, d)
    assert torch.allclose(weights.sum(dim=-1), torch.ones(b, h, s), atol=1e-6)
    upper = torch.triu(torch.ones(s, s, dtype=torch.bool), diagonal=1)
    assert torch.all(weights[..., upper] == 0)

    # Causal invariance: changing future tokens cannot alter earlier outputs
    q2, k2, v2 = q.clone(), k.clone(), v.clone()
    q2[:, :, 3:, :] = torch.randn_like(q2[:, :, 3:, :])
    k2[:, :, 3:, :] = torch.randn_like(k2[:, :, 3:, :])
    v2[:, :, 3:, :] = torch.randn_like(v2[:, :, 3:, :])
    out2, _ = causal_attention(q2, k2, v2)
    assert torch.allclose(out[:, :, :3, :], out2[:, :, :3, :], atol=1e-6)
    print("All causal self-attention invariants passed.")

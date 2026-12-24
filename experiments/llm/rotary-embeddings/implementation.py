import torch


def apply_rope(x: torch.Tensor, positions: torch.Tensor, theta: float = 10000.0):
    """
    Applies Rotary Position Embedding (RoPE) to adjacent dimension pairs.
    x: [..., seq_len, head_dim] (head_dim must be even)
    positions: [seq_len]
    """
    d = x.size(-1)
    assert d % 2 == 0, "head_dim must be even for RoPE"
    inv_freq = theta ** (-torch.arange(0, d, 2, device=x.device).float() / d)
    angles = positions.unsqueeze(-1).float() * inv_freq
    cos, sin = torch.cos(angles), torch.sin(angles)
    x0, x1 = x[..., 0::2], x[..., 1::2]
    return torch.stack([x0 * cos - x1 * sin, x0 * sin + x1 * cos], dim=-1).flatten(-2)


if __name__ == "__main__":
    torch.manual_seed(0)
    q = torch.randn(1, 4)
    k = torch.randn(1, 4)
    m = torch.tensor([3])
    n = torch.tensor([7])

    rq = apply_rope(q, m)
    rk = apply_rope(k, n)

    # Shape & norm preservation
    assert rq.shape == q.shape
    assert torch.allclose(torch.norm(rq), torch.norm(q), atol=1e-6)

    # Relative-position dot-product invariance under simultaneous shift
    base_dot = (rq * rk).sum()
    shift = 11
    shifted_dot = (apply_rope(q, m + shift) * apply_rope(k, n + shift)).sum()
    assert torch.allclose(base_dot, shifted_dot, atol=1e-5)
    print("All RoPE invariants passed.")

/* Writes the PyTorch code: pyParts gives the snippets in "With code", pyFile gives the whole exported file. */

function pyParts(s) {
  const o = {};
  o.norm =
    s.norm == "rms"
      ? `# RMSNorm: rescale to typical size 1, then a learned gain
def Norm(d):
    return nn.RMSNorm(d)`
      : `# LayerNorm: center, rescale, then a learned gain and shift
def Norm(d):
    return nn.LayerNorm(d)`;
  o.pos = {
    rope: `def rope(x):  # x: batch, heads, tokens, head_dim
    T, d = x.shape[-2:]
    freq = 10000 ** (-torch.arange(0, d, 2, device=x.device) / d)
    angle = torch.arange(T, device=x.device)[:, None] * freq
    a, b = x[..., 0::2], x[..., 1::2]
    turned = (a * angle.cos() - b * angle.sin(), a * angle.sin() + b * angle.cos())
    return torch.stack(turned, -1).flatten(-2)`,
    alibi: `def alibi(H, T, device):  # one slope per head, penalty grows with distance
    slope = 2.0 ** (-8 * torch.arange(1, H + 1, device=device) / H)
    p = torch.arange(T, device=device)
    return -slope[:, None, None] * (p[:, None] - p[None]).clamp(min=0)`,
    learned: `# in Model.__init__
self.pos = nn.Embedding(cfg.ctx, cfg.d)
# in Model.forward
x = x + self.pos(torch.arange(T, device=ids.device))`,
    sin: `def sinusoid(T, d, device):
    p = torch.arange(T, device=device)[:, None]
    freq = 10000 ** (-torch.arange(0, d, 2, device=device) / d)
    return torch.stack(((p * freq).sin(), (p * freq).cos()), -1).flatten(-2)`,
    rel: `# in Attention.__init__: a learned bias for every distance, per head and per word
self.rel = nn.Linear(cfg.d, cfg.heads * 16, bias=False)
self.table = nn.Parameter(torch.randn(16, cfg.ctx) * 0.02)
# in Attention.forward
bias = self.rel(x).view(B, T, self.H, 16).transpose(1, 2) @ self.table[:, :T]
p = torch.arange(T, device=x.device)
back = (p[:, None] - p).clamp(min=0)
score = score + bias.gather(-1, back.expand(B, self.H, T, T))`,
    nope: "# no position code: the causal mask is the only hint of order",
  }[s.pos];
  const mla = s.attn == "mla";
  const kv = {
    mha: "cfg.heads",
    gqa: "cfg.kv_heads",
    mqa: "1",
  }[s.attn];
  const win = s.range == "win";
  o.attn = `class Attention(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.H, self.hd = cfg.heads, cfg.d // cfg.heads
        self.q = nn.Linear(cfg.d, cfg.d, bias=False)
${
  mla
    ? `        # DeepSeek also keeps a small separate RoPE part; left out here
        self.down = nn.Linear(cfg.d, cfg.latent, bias=False)
        self.k = nn.Linear(cfg.latent, cfg.d, bias=False)
        self.v = nn.Linear(cfg.latent, cfg.d, bias=False)`
    : `        self.kv = ${kv}
        self.k = nn.Linear(cfg.d, self.kv * self.hd, bias=False)
        self.v = nn.Linear(cfg.d, self.kv * self.hd, bias=False)`
}
        self.o = nn.Linear(cfg.d, cfg.d, bias=False)
${win ? "        self.window = cfg.window\n" : ""}${
    s.pos == "rel"
      ? `        self.rel = nn.Linear(cfg.d, cfg.heads * 16, bias=False)
        self.table = nn.Parameter(torch.randn(16, cfg.ctx) * 0.02)
`
      : ""
  }
    def forward(self, x):
        B, T, _ = x.shape
        split = lambda t: t.view(B, T, -1, self.hd).transpose(1, 2)
${
  mla
    ? `        c = self.down(x)  # the only thing a KV cache would need to store
        q, k, v = split(self.q(x)), split(self.k(c)), split(self.v(c))`
    : `        q, k, v = split(self.q(x)), split(self.k(x)), split(self.v(x))
${
  s.attn == "mha"
    ? ""
    : `        k, v = (t.repeat_interleave(self.H // self.kv, 1) for t in (k, v))  # share
`
}`.trimEnd()
}
${s.pos == "rope" ? "        q, k = rope(q), rope(k)\n" : ""}        score = q @ k.transpose(-2, -1) / self.hd ** 0.5
${
  s.pos == "alibi"
    ? "        score = score + alibi(self.H, T, x.device)\n"
    : s.pos == "rel"
      ? `        # learned bias for each head, word and distance
        bias = self.rel(x).view(B, T, self.H, 16).transpose(1, 2) @ self.table[:, :T]
        p = torch.arange(T, device=x.device)
        back = (p[:, None] - p).clamp(min=0)
        score = score + bias.gather(-1, back.expand(B, self.H, T, T))
`
      : ""
}        see = torch.ones(T, T, dtype=torch.bool, device=x.device).tril()
${win ? "        see = see.triu(1 - self.window)\n" : ""}        share = score.masked_fill(~see, float('-inf')).softmax(-1)
        return self.o((share @ v).transpose(1, 2).reshape(B, T, -1))`;
  const glu = `    def __init__(self, cfg):
        super().__init__()
        self.value = nn.Linear(cfg.d, cfg.hidden, bias=False)
        self.gate = nn.Linear(cfg.d, cfg.hidden, bias=False)
        self.out = nn.Linear(cfg.hidden, cfg.d, bias=False)

    def forward(self, x):
        return self.out(F.silu(self.gate(x)) * self.value(x))`;
  const plain = `    def __init__(self, cfg):
        super().__init__()
        self.widen = nn.Linear(cfg.d, cfg.hidden, bias=False)
        self.narrow = nn.Linear(cfg.hidden, cfg.d, bias=False)

    def forward(self, x):
        return self.narrow(F.${s.ffn}(self.widen(x)))`;
  const net = s.ffn == "swiglu" ? glu : plain;
  o.ffn =
    s.nets == "moe"
      ? `class Expert(nn.Module):
${net}


class FeedForward(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.router = nn.Linear(cfg.d, cfg.experts, bias=False)
        self.experts = nn.ModuleList(Expert(cfg) for _ in range(cfg.experts))
        self.top = cfg.top

    def forward(self, x):
        score, pick = self.router(x).topk(self.top, -1)
        share, out = score.softmax(-1), torch.zeros_like(x)
        for e, expert in enumerate(self.experts):
            *where, slot = (pick == e).nonzero(as_tuple=True)
            where = tuple(where)
            if slot.numel():
                out[where] += share[(*where, slot)][:, None] * expert(x[where])
        return out`
      : `class FeedForward(nn.Module):
${net}`;
  const pl = s.place;
  o.block = `class DecoderBlock(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.attn, self.ffn = Attention(cfg), FeedForward(cfg)
        self.norm1, self.norm2 = Norm(cfg.d), Norm(cfg.d)
${pl == "sand" ? "        self.norm3, self.norm4 = Norm(cfg.d), Norm(cfg.d)\n" : ""}
    def forward(self, x):
${
  pl == "pre"
    ? `        x = x + self.attn(self.norm1(x))
        x = x + self.ffn(self.norm2(x))`
    : pl == "post"
      ? `        x = self.norm1(x + self.attn(x))
        x = self.norm2(x + self.ffn(x))`
      : `        x = x + self.norm3(self.attn(self.norm1(x)))
        x = x + self.norm4(self.ffn(self.norm2(x)))`
}
        return x`;
  const LN = +s.loop.slice(1);
  o.loop =
    LN < 2
      ? `# in Model.forward
for block in self.blocks:
    x = block(x)`
      : `# in Model.__init__: both gates start closed
self.forget = nn.Parameter(torch.zeros(cfg.d))
self.let_in = nn.Parameter(torch.zeros(cfg.d))
# in Model.forward
for block in self.blocks[:a]:  # before the loop
    x = block(x)
start = x
for i in range(self.passes):
    if i:  # restart, plus a message from the last pass
        message = F.rms_norm(x, x.shape[-1:])
        x = (1 - self.forget.tanh()) * start + self.let_in.tanh() * message
    for block in self.blocks[a:b]:  # same weights every pass
        x = block(x)
for block in self.blocks[b:]:  # after the loop
    x = block(x)`;
  o.head =
    s.tie == "tied"
      ? `# in Model.__init__: reuse the embedding table
self.head.weight = self.embed.weight
# in Model.forward
logits = self.head(x)`
      : `# in Model.__init__: a second table, just for output
self.head = nn.Linear(cfg.d, cfg.vocab, bias=False)
# in Model.forward
logits = self.head(x)`;
  o.emb = `# in Model.__init__
self.embed = nn.Embedding(cfg.vocab, cfg.d)
# in Model.forward
x = self.embed(ids)  # batch, tokens -> batch, tokens, d`;
  o.res = `# in DecoderBlock.forward
${o.block.split("def forward(self, x):\n")[1].split("\n        return")[0].replace(/^ {8}/gm, "")}`;
  o.tok = `import tiktoken
enc = tiktoken.get_encoding("gpt2")
ids = enc.encode("The cat sat because it was")`;
  o.soft = "probs = (logits[:, -1] / temperature).softmax(-1)  # last position only";
  o.samp = `next_id = torch.multinomial(probs, 1)
ids = torch.cat([ids, next_id], 1)  # and run the model again`;
  return o;
}

function pyFile(s, base) {
  const o = pyParts(s);
  const r = REAL_MODELS[base];
  const abs = s.pos == "learned" || s.pos == "sin";
  return `"""Decoder-only transformer, exported from "What makes an LLM?".
Started from ${r.n}. Sizes below are small enough for a laptop.
The real ${r.n}: d=${r.d}, layers=${r.L}, heads=${r.H}, vocab=${r.V}.
${base == "ds" ? "Simplified: the real model has 3 dense layers first, then 256 experts (8 used\nper token) plus 1 shared expert, and sigmoid routing.\n" : base == "gpt2" ? "Linear layers have no biases here; the ones in GPT-2 do.\n" : base == "ink" ? "Simplified: the real model mixes the loop message into every looped layer with\nword-dependent gates, has 1 full-attention layer in every 6, and adds attention\nresiduals, short convolutions and an output gate, all left out here.\n" : "Rotary base is 10000 as in the RoPE paper; Llama 3 uses 500000.\n"}"""
from dataclasses import dataclass
import torch
import torch.nn as nn
import torch.nn.functional as F


@dataclass
class Config:
    vocab: int = 1000
    ctx: int = 256
    d: int = 256
    layers: int = 4
    heads: int = 8
    hidden: int = ${s.ffn == "relu" || s.ffn == "gelu" ? 1024 : 704}
${s.attn == "gqa" ? "    kv_heads: int = 2\n" : ""}${s.attn == "mla" ? "    latent: int = 64\n" : ""}${s.range == "win" ? "    window: int = 64\n" : ""}${s.nets == "moe" ? "    experts: int = 8\n    top: int = 2\n" : ""}${
    s.loop != "l1"
      ? `    passes: int = ${s.loop.slice(1)}  # times the middle half of the layers runs
`
      : ""
  }

${o.norm}


${s.pos == "rope" || s.pos == "alibi" || s.pos == "sin" ? o.pos + "\n\n\n" : ""}${o.attn}


${o.ffn}


${o.block}


class Model(nn.Module):
    def __init__(self, cfg):
        super().__init__()
        self.embed = nn.Embedding(cfg.vocab, cfg.d)
${s.pos == "learned" ? "        self.pos = nn.Embedding(cfg.ctx, cfg.d)\n" : ""}        self.blocks = nn.ModuleList(DecoderBlock(cfg) for _ in range(cfg.layers))
${s.place == "post" ? "" : "        self.norm = Norm(cfg.d)\n"}        self.head = nn.Linear(cfg.d, cfg.vocab, bias=False)
${
  s.loop != "l1"
    ? `        self.passes, self.core = cfg.passes, (cfg.layers // 4, cfg.layers - cfg.layers // 4)
        self.forget = nn.Parameter(torch.zeros(cfg.d))  # both gates start closed
        self.let_in = nn.Parameter(torch.zeros(cfg.d))
`
    : ""
}        for p in self.parameters():
            if p.dim() > 1:
                nn.init.normal_(p, std=0.02)
${s.tie == "tied" ? "        self.head.weight = self.embed.weight\n" : ""}
    def forward(self, ids):
        B, T = ids.shape
        x = self.embed(ids)
${s.pos == "learned" ? "        x = x + self.pos(torch.arange(T, device=ids.device))\n" : s.pos == "sin" ? "        x = x * x.shape[-1] ** 0.5 + sinusoid(T, x.shape[-1], ids.device)\n" : ""}${
    +s.loop.slice(1) < 2
      ? `        for block in self.blocks:
            x = block(x)`
      : `        a, b = self.core
` + o.loop.split("# in Model.forward\n")[1].replace(/^/gm, "        ")
  }
        return self.head(${s.place == "post" ? "x" : "self.norm(x)"})


if __name__ == "__main__":
    cfg = Config()
    model = Model(cfg)
    ids = torch.randint(cfg.vocab, (2, 32))
    print(model(ids).shape, sum(p.numel() for p in model.parameters()))
`;
}

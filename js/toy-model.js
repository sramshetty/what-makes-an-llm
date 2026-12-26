/* The real, very small transformer that runs in the browser: 6 tokens, 8 numbers per token, 4 heads, 1 block.
   ToyModel.forward(design, weights, ids, record) fills `record` with one entry per step of the diagram:
     k = step key ('emb', 'n1a', 'attn', 'r1', ...), id = kind of step ('norm', 'attention', ...),
     a = numbers coming in, b = numbers going out, ps = loop pass, off = step removed.
   A matrix is { r: rows, c: columns, d: flat list of numbers }. */

const ToyModel = (() => {
  const VOC = [
    "The",
    "cat",
    "dog",
    "bird",
    "sat",
    "ran",
    "hid",
    "because",
    "it",
    "was",
    "tired",
    "hungry",
    "cold",
  ];
  const D = 8;
  const H = 4;
  const HD = 2;
  const F = 12;
  const PAIR = {
    cat: "tired",
    dog: "hungry",
    bird: "cold",
  };
  /* matrices with reverse-mode gradients */
  const mk = (r, c, d) => ({
    r,
    c,
    d: d || new Float64Array(r * c),
    g: null,
    b: null,
  });
  let tape = null;
  const out = (r, c, b) => {
    const t = mk(r, c);
    if (tape) {
      t.g = new Float64Array(r * c);
      t.b = b;
      tape.push(t);
    }
    return t;
  };
  const G = (t) => t.g || (t.g = new Float64Array(t.r * t.c));
  const mm = (a, b) => {
    const o = out(a.r, b.c, (o) => {
      const ga = G(a);
      const gb = G(b);
      for (let i = 0; i < a.r; i++) {
        for (let k = 0; k < a.c; k++) {
          let s = 0;
          const x = a.d[i * a.c + k];
          for (let j = 0; j < b.c; j++) {
            const g = o.g[i * b.c + j];
            s += g * b.d[k * b.c + j];
            gb[k * b.c + j] += g * x;
          }
          ga[i * a.c + k] += s;
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      for (let k = 0; k < a.c; k++) {
        const x = a.d[i * a.c + k];
        for (let j = 0; j < b.c; j++) {
          o.d[i * b.c + j] += x * b.d[k * b.c + j];
        }
      }
    }
    return o;
  };
  const T = (a) => {
    const o = out(a.c, a.r, (o) => {
      const g = G(a);
      for (let i = 0; i < a.r; i++) {
        for (let j = 0; j < a.c; j++) {
          g[i * a.c + j] += o.g[j * a.r + i];
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      for (let j = 0; j < a.c; j++) {
        o.d[j * a.r + i] = a.d[i * a.c + j];
      }
    }
    return o;
  };
  const add = (a, b) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      const y = G(b);
      o.g.forEach((g, i) => {
        x[i] += g;
        y[i] += g;
      });
    });
    o.d.forEach((_, i) => (o.d[i] = a.d[i] + b.d[i]));
    return o;
  };
  const mul = (a, b) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      const y = G(b);
      o.g.forEach((g, i) => {
        x[i] += g * b.d[i];
        y[i] += g * a.d[i];
      });
    });
    o.d.forEach((_, i) => (o.d[i] = a.d[i] * b.d[i]));
    return o;
  };
  const scale = (a, k) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      o.g.forEach((g, i) => (x[i] += g * k));
    });
    a.d.forEach((v, i) => (o.d[i] = v * k));
    return o;
  };
  const act = (a, f, df) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      o.g.forEach((g, i) => (x[i] += g * df(a.d[i])));
    });
    a.d.forEach((v, i) => (o.d[i] = f(v)));
    return o;
  };
  const cols = (a, s, n) => {
    const o = out(a.r, n, (o) => {
      const x = G(a);
      for (let i = 0; i < a.r; i++) {
        for (let j = 0; j < n; j++) {
          x[i * a.c + s + j] += o.g[i * n + j];
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      for (let j = 0; j < n; j++) {
        o.d[i * n + j] = a.d[i * a.c + s + j];
      }
    }
    return o;
  };
  const cat = (l) => {
    const c = l.reduce((s, t) => s + t.c, 0);
    const r = l[0].r;
    const o = out(r, c, (o) => {
      let s = 0;
      for (const t of l) {
        const x = G(t);
        for (let i = 0; i < r; i++) {
          for (let j = 0; j < t.c; j++) {
            x[i * t.c + j] += o.g[i * c + s + j];
          }
        }
        s += t.c;
      }
    });
    let s = 0;
    for (const t of l) {
      for (let i = 0; i < r; i++) {
        for (let j = 0; j < t.c; j++) {
          o.d[i * c + s + j] = t.d[i * t.c + j];
        }
      }
      s += t.c;
    }
    return o;
  };
  const rows = (a, ix) => {
    const o = out(ix.length, a.c, (o) => {
      const x = G(a);
      ix.forEach((r, i) => {
        for (let j = 0; j < a.c; j++) {
          x[r * a.c + j] += o.g[i * a.c + j];
        }
      });
    });
    ix.forEach((r, i) => {
      for (let j = 0; j < a.c; j++) {
        o.d[i * a.c + j] = a.d[r * a.c + j];
      }
    });
    return o;
  };
  /* each row times one number from column k of w */
  const byCol = (a, w, k) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      const y = G(w);
      for (let i = 0; i < a.r; i++) {
        for (let j = 0; j < a.c; j++) {
          const g = o.g[i * a.c + j];
          x[i * a.c + j] += g * w.d[i * w.c + k];
          y[i * w.c + k] += g * a.d[i * a.c + j];
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      for (let j = 0; j < a.c; j++) {
        o.d[i * a.c + j] = a.d[i * a.c + j] * w.d[i * w.c + k];
      }
    }
    return o;
  };
  const soft = (a, ok = () => true) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      for (let i = 0; i < a.r; i++) {
        let s = 0;
        for (let j = 0; j < a.c; j++) {
          s += o.g[i * a.c + j] * o.d[i * a.c + j];
        }
        for (let j = 0; j < a.c; j++) {
          x[i * a.c + j] += o.d[i * a.c + j] * (o.g[i * a.c + j] - s);
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      let m = -1 / 0;
      let s = 0;
      for (let j = 0; j < a.c; j++) {
        if (ok(i, j)) {
          m = Math.max(m, a.d[i * a.c + j]);
        }
      }
      for (let j = 0; j < a.c; j++) {
        if (ok(i, j)) {
          s += o.d[i * a.c + j] = Math.exp(a.d[i * a.c + j] - m);
        }
      }
      for (let j = 0; j < a.c; j++) {
        o.d[i * a.c + j] /= s;
      }
    }
    return o;
  };
  const unit = (a, ln) => {
    const n = a.c;
    const S = [];
    const C = new Float64Array(a.d);
    const o = out(a.r, n, (o) => {
      const x = G(a);
      for (let i = 0; i < a.r; i++) {
        let p = 0;
        let m = 0;
        for (let j = 0; j < n; j++) {
          p += o.g[i * n + j] * C[i * n + j];
        }
        const t = [];
        for (let j = 0; j < n; j++) {
          t[j] = o.g[i * n + j] / S[i] - (C[i * n + j] * p) / (n * S[i] ** 3);
          m += t[j] / n;
        }
        for (let j = 0; j < n; j++) {
          x[i * n + j] += t[j] - (ln ? m : 0);
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      let m = 0;
      let s = 0;
      if (ln) {
        for (let j = 0; j < n; j++) {
          m += a.d[i * n + j] / n;
        }
        for (let j = 0; j < n; j++) {
          C[i * n + j] -= m;
        }
      }
      for (let j = 0; j < n; j++) {
        s += C[i * n + j] ** 2 / n;
      }
      S[i] = Math.sqrt(s + 1e-5);
      for (let j = 0; j < n; j++) {
        o.d[i * n + j] = C[i * n + j] / S[i];
      }
    }
    return o;
  };
  /* each number times a learned weight shared by all rows */
  const byRow = (a, w) => {
    const o = out(a.r, a.c, (o) => {
      const x = G(a);
      const y = G(w);
      for (let i = 0; i < a.r; i++) {
        for (let j = 0; j < a.c; j++) {
          const g = o.g[i * a.c + j];
          x[i * a.c + j] += g * w.d[j];
          y[j] += g * a.d[i * a.c + j];
        }
      }
    });
    for (let i = 0; i < a.r; i++) {
      for (let j = 0; j < a.c; j++) {
        o.d[i * a.c + j] = a.d[i * a.c + j] * w.d[j];
      }
    }
    return o;
  };
  /* row i of a holds one value per distance; place it at column i - distance */
  const byDist = (a) => {
    const n = a.r;
    const o = out(n, n, (o) => {
      const x = G(a);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j <= i; j++) {
          x[i * a.c + i - j] += o.g[i * n + j];
        }
      }
    });
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        o.d[i * n + j] = a.d[i * a.c + i - j];
      }
    }
    return o;
  };
  const th = [Math.tanh, (x) => 1 - Math.tanh(x) ** 2];
  const less = [(x) => 1 - Math.tanh(x), (x) => Math.tanh(x) ** 2 - 1];
  const TH = 0.6;
  const turn = (a, sg = 1) => {
    const o = out(a.r, 2, (o) => {
      const x = G(a);
      for (let i = 0; i < a.r; i++) {
        const c = Math.cos(i * TH);
        const s = Math.sin(i * TH);
        x[2 * i] += c * o.g[2 * i] + s * o.g[2 * i + 1];
        x[2 * i + 1] += -s * o.g[2 * i] + c * o.g[2 * i + 1];
      }
    });
    for (let i = 0; i < a.r; i++) {
      const c = Math.cos(i * TH);
      const s = Math.sin(i * TH);
      o.d[2 * i] = c * a.d[2 * i] - s * a.d[2 * i + 1];
      o.d[2 * i + 1] = s * a.d[2 * i] + c * a.d[2 * i + 1];
    }
    return o;
  };
  const A = {
    relu: [(x) => Math.max(0, x), (x) => (x > 0 ? 1 : 0)],
    gelu: [
      (x) => x / (1 + Math.exp(-1.702 * x)),
      (x) => {
        const s = 1 / (1 + Math.exp(-1.702 * x));
        return s + 1.702 * x * s * (1 - s);
      },
    ],
    silu: [
      (x) => x / (1 + Math.exp(-x)),
      (x) => {
        const s = 1 / (1 + Math.exp(-x));
        return s + x * s * (1 - s);
      },
    ],
  };
  const SIN = (() => {
    const t = mk(6, D);
    for (let p = 0; p < 6; p++) {
      for (let i = 0; i < D; i++) {
        t.d[p * D + i] = (i % 2 ? Math.cos : Math.sin)(p / 100 ** ((2 * (i >> 1)) / D));
      }
    }
    return t;
  })();
  const LAT = 4;
  const E = 4;
  const EF = 6;
  function init(s) {
    let q = s.seed || 7;
    const u = () => {
      q = (q * 16807) % 2147483647;
      return q / 2147483647;
    };
    const n = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(6.2832 * u());
    const w = (r, c, k) => {
      const t = mk(r, c);
      for (let i = 0; i < r * c; i++) {
        t.d[i] = n() * k;
      }
      return t;
    };
    const kv = s.attn == "mha" ? 4 : s.attn == "gqa" ? 2 : 1;
    const W = {
      E: w(13, D, 0.5),
    };
    if (s.pos == "learned") {
      W.P = w(6, D, 0.3);
    }
    W.Q = w(D, H * HD, 0.4);
    if (s.attn == "mla") {
      W.Dn = w(D, LAT, 0.5);
      W.K = w(LAT, H * HD, 0.5);
      W.V = w(LAT, H * HD, 0.5);
    } else {
      W.K = w(D, kv * HD, 0.4);
      W.V = w(D, kv * HD, 0.4);
    }
    W.O = w(H * HD, D, 0.4);
    if (s.nets == "moe") {
      W.R = w(D, E, 0.4);
      for (let e = 0; e < E; e++) {
        if (s.ffn == "swiglu") {
          W["a" + e] = w(D, EF, 0.4);
        }
        W["b" + e] = w(D, EF, 0.4);
        W["c" + e] = w(EF, D, 0.4);
      }
    } else {
      W.A = w(D, F, 0.4);
      if (s.ffn == "swiglu") {
        W.B = w(D, F, 0.4);
      }
      W.C = w(F, D, 0.4);
    }
    if (s.tie != "tied") {
      W.U = w(13, D, 0.4);
    }
    if (s.pos == "rel") {
      W.Rq = w(D, H * 2, 0.4);
      W.Rt = w(H * 2, 6, 0.4);
    }
    if (loops(s) > 1) {
      W.g1 = mk(1, D);
      W.g2 = mk(1, D);
    }
    return W;
  }
  /* both loop gates start at 0: closed, so every pass begins training as a plain repeat */
  const loops = (s) => +(s.loop || "l1").slice(1);
  /* one forward pass; rec collects every intermediate result for the page */
  function forward(s, W, ids, rec) {
    const off = s.off || {};
    const n = ids.length;
    let ps = 0;
    const push = (k, id, a, b, x = {}) => {
      if (rec) {
        rec.push({
          k,
          id,
          a,
          b,
          ps,
          off: !!off[k],
          ...x,
        });
      }
      return b;
    };
    const nrm = (x, k) => push(k, "norm", x, off[k] ? x : unit(x, s.norm == "ln"));
    let x = rows(W.E, ids);
    push("emb", "embedding", null, x);
    if (s.pos == "learned" || s.pos == "sin") {
      const p =
        s.pos == "sin"
          ? mk(n, D, SIN.d.slice(0, n * D))
          : rows(
              W.P,
              ids.map((_, i) => i),
            );
      x = push("pos", "position", x, off.pos ? x : add(x, p), {
        p,
      });
    }
    const win = s.range == "win" ? 4 : 99;
    const ok = (i, j) => j <= i && j > i - win;
    const attn = (x) => {
      const kv = s.attn == "mha" ? 4 : s.attn == "gqa" ? 2 : 1;
      const Q = mm(x, W.Q);
      const c = s.attn == "mla" ? mm(x, W.Dn) : x;
      const K = mm(c, W.K);
      const V = mm(c, W.V);
      const hs = [];
      const o = [];
      const rq = s.pos == "rel" ? mm(x, W.Rq) : null;
      for (let h = 0; h < H; h++) {
        const g = s.attn == "mla" ? h : Math.floor((h * kv) / H);
        let q = cols(Q, h * HD, HD);
        let k = cols(K, g * HD, HD);
        const q0 = q;
        const k0 = k;
        if (s.pos == "rope") {
          q = turn(q);
          k = turn(k);
        }
        let z = scale(mm(q, T(k)), 1 / Math.sqrt(HD));
        const raw = z;
        if (s.pos == "alibi") {
          const m = mk(n, n);
          for (let i = 0; i < n; i++) {
            for (let j = 0; j <= i; j++) {
              m.d[i * n + j] = -(i - j) * 2 ** -(2 * h + 2);
            }
          }
          z = add(z, m);
        }
        if (s.pos == "rel") {
          z = add(z, byDist(mm(cols(rq, h * 2, 2), rows(W.Rt, [h * 2, h * 2 + 1]))));
        }
        const p = soft(z, ok);
        const v = cols(V, g * HD, HD);
        hs.push({
          z,
          p,
          g,
          raw,
          q0,
          k0,
          v,
        });
        o.push(mm(p, v));
      }
      const y = mm(cat(o), W.O);
      return push("attn", "attention", x, off.attn ? mk(n, D) : y, {
        hs,
        ok,
        lat: s.attn == "mla" ? c : null,
      });
    };
    const ffn = (x) => {
      let y;
      let e = {};
      if (s.nets == "moe") {
        const r = mm(x, W.R);
        const top = [];
        for (let i = 0; i < n; i++) {
          top.push(
            [...r.d.slice(i * E, i * E + E)]
              .map((v, j) => [v, j])
              .sort((a, b) => b[0] - a[0])
              .slice(0, 2)
              .map((v) => v[1]),
          );
        }
        const p = soft(r, (i, j) => top[i].includes(j));
        const ex = [];
        for (let k = 0; k < E; k++) {
          const u = mm(x, W["b" + k]);
          const o = mm(
            s.ffn == "swiglu" ? mul(mm(x, W["a" + k]), act(u, ...A.silu)) : act(u, ...A[s.ffn]),
            W["c" + k],
          );
          ex.push(o);
          const t = byCol(o, p, k);
          y = y ? add(y, t) : t;
        }
        e = {
          r,
          p,
          top,
          ex,
        };
      } else if (s.ffn == "swiglu") {
        const v = mm(x, W.A);
        const g = mm(x, W.B);
        const a = act(g, ...A.silu);
        const m = mul(v, a);
        y = mm(m, W.C);
        e = {
          v,
          g,
          on: a,
          m,
        };
      } else {
        const v = mm(x, W.A);
        const a = act(v, ...A[s.ffn]);
        y = mm(a, W.C);
        e = {
          v,
          on: a,
        };
      }
      return push("ffn", "feed-forward", x, off.ffn ? mk(n, D) : y, e);
    };
    const sub = (x, f, i) => {
      let y = x;
      if (s.place != "post") {
        y = nrm(y, `n${i}a`);
      }
      y = f(y);
      if (s.place == "sand") {
        y = nrm(y, `n${i}b`);
      }
      x = push("r" + i, "residual", x, off["r" + i] ? y : add(x, y), {
        e: y,
      });
      return s.place == "post" ? nrm(x, `n${i}c`) : x;
    };
    /* looped models run the block again with the same weights. Every pass starts from the same rows and gets a gated message from the pass before */
    const start = x;
    const N = loops(s);
    const lens = [];
    const read = (x) =>
      mm(s.place != "post" && !off.nf ? unit(x, s.norm == "ln") : x, T(s.tie == "tied" ? W.E : W.U));
    const lp = [];
    for (let i = 1; i <= N; i++) {
      ps = 0;
      if (i > 1) {
        const m = unit(x, false);
        const keep = act(W.g1, ...less);
        const let_ = act(W.g2, ...th);
        const a = byRow(start, keep);
        const b = byRow(m, let_);
        x = add(a, b);
        if (rec) {
          lp.push({
            k: "loop",
            id: "looping",
            a: start,
            m,
            b: x,
            keep,
            let_,
            lp: i,
            ps: 0,
            off: false,
            lens,
          });
        }
      }
      ps = i;
      x = sub(x, attn, 1);
      x = sub(x, ffn, 2);
      if (rec && N > 1) {
        const z = soft(read(x));
        lens.push(Array.from(z.d.slice((n - 1) * 13)));
      }
    }
    ps = 0;
    if (rec) {
      rec.push(...lp);
    }
    if (s.place != "post") {
      x = nrm(x, "nf");
    }
    const z = push("head", "output-head", x, mm(x, T(s.tie == "tied" ? W.E : W.U)));
    if (!rec) {
      return z;
    }
    const p = soft(z);
    push("soft", "softmax", z, p);
    push("samp", "sampling", p, p);
    return p;
  }
  const SENT = [];
  for (const a in PAIR) {
    for (const v of ["sat", "ran", "hid"]) {
      SENT.push(["The", a, v, "because", "it", "was", PAIR[a]].map((t) => VOC.indexOf(t)));
    }
  }
  function* train(s, steps = 260) {
    const W = init(s);
    const ps = Object.values(W);
    const m = ps.map((p) => new Float64Array(p.d.length));
    const v = ps.map((p) => new Float64Array(p.d.length));
    const clean = {
      ...s,
      off: {},
    };
    let L = 0;
    for (let t = 1; t <= steps; t++) {
      ps.forEach((p) => (p.g = new Float64Array(p.d.length)));
      L = 0;
      for (const q of SENT) {
        tape = [];
        const z = forward(clean, W, q.slice(0, 6));
        const n = z.c;
        for (let i = 0; i < 6; i++) {
          let mx = -1 / 0;
          let sm = 0;
          for (let j = 0; j < n; j++) {
            mx = Math.max(mx, z.d[i * n + j]);
          }
          const e = [];
          for (let j = 0; j < n; j++) {
            sm += e[j] = Math.exp(z.d[i * n + j] - mx);
          }
          const w = (i == 5 ? 3 : 0.6) / 9;
          for (let j = 0; j < n; j++) {
            z.g[i * n + j] = w * (e[j] / sm - (j == q[i + 1] ? 1 : 0));
          }
          if (i == 5) {
            L -= Math.log(e[q[6]] / sm) / 9;
          }
        }
        for (let k = tape.length - 1; k >= 0; k--) {
          if (tape[k].b) {
            tape[k].b(tape[k]);
          }
        }
      }
      tape = null;
      if (L < (s.range == "win" && loops(s) < 2 ? 1.13 : 0.07) && t > 40) {
        break;
      }
      yield t;
      const lr = 0.03 * Math.min(1, t / 15) * (t > steps * 0.7 ? 0.4 : 1);
      ps.forEach((p, k) =>
        p.d.forEach((x, i) => {
          const g = p.g[i] + 0.0008 * x;
          m[k][i] = 0.9 * m[k][i] + 0.1 * g;
          v[k][i] = 0.99 * v[k][i] + 0.01 * g * g;
          p.d[i] = x - (lr * (m[k][i] / (1 - 0.9 ** t))) / (Math.sqrt(v[k][i] / (1 - 0.99 ** t)) + 1e-8);
        }),
      );
    }
    ps.forEach((p) => (p.g = null));
    return {
      W,
      L,
    };
  }
  return {
    loops,
    VOC,
    PAIR,
    train,
    forward,
    init,
    D,
    H,
    F,
    SENT,
  };
})();

const REAL_MODELS = {
  gpt2: {
    n: "GPT-2",
    d: 768,
    L: 12,
    H: 12,
    V: 50257,
    by: "124M parameters",
  },
  llama: {
    n: "Llama 3 8B",
    d: 4096,
    L: 32,
    H: 32,
    V: 128256,
    by: "8B parameters",
  },
  ds: {
    n: "DeepSeek-V3",
    d: 7168,
    L: 61,
    H: 128,
    V: 129280,
    by: "671B parameters",
  },
  ink: {
    n: "Inkling 2 Mini",
    d: 2304,
    L: 24,
    H: 24,
    V: 200058,
    by: "26B parameters",
  },
};

const STARTING_DESIGNS = {
  gpt2: {
    pos: "learned",
    norm: "ln",
    place: "pre",
    attn: "mha",
    range: "full",
    ffn: "gelu",
    tie: "tied",
  },
  llama: {
    pos: "rope",
    norm: "rms",
    place: "pre",
    attn: "gqa",
    range: "full",
    ffn: "swiglu",
    tie: "untied",
  },
  ds: {
    pos: "rope",
    norm: "rms",
    place: "pre",
    attn: "mla",
    range: "full",
    ffn: "swiglu",
    nets: "moe",
    tie: "untied",
  },
};

for (const k in STARTING_DESIGNS) {
  STARTING_DESIGNS[k].loop = "l1";
  STARTING_DESIGNS[k].nets ??= "one";
}

STARTING_DESIGNS.ink = {
  pos: "rel",
  norm: "rms",
  place: "pre",
  attn: "gqa",
  range: "win",
  ffn: "swiglu",
  nets: "moe",
  tie: "untied",
  loop: "l3",
};

const DESIGN_KEYS = ["pos", "norm", "place", "attn", "range", "ffn", "tie", "loop", "nets"];

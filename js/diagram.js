/* The transformer diagram. */

const stepName = (s) =>
  ({
    looping: "Loop",
    tokens: "Tokenizer",
    embedding: "Embedding",
    position: "Position",
    norm: s.k == "nf" ? "Final norm" : "Norm",
    attention: "Self-attention",
    residual: "Add",
    "feed-forward": "Feed-forward",
    "output-head": "LM head",
    softmax: "Softmax",
    sampling: "Pick a word",
  })[s.id];

const stepTag = (s) =>
  ({
    position: OPTION_NAMES[state.pos],
    norm: OPTION_NAMES[state.norm],
    attention: OPTION_NAMES[state.attn],
    "feed-forward":
      state.nets == "moe" ? "MoE with " + OPTION_NAMES[state.ffn] : "MLP with " + OPTION_NAMES[state.ffn],
  })[s.id] || "";

const stepColor = (s) => (s.id == "residual" ? "var(--add)" : `var(--${MODULES[s.id].c})`);

const splitSteps = () => {
  const a = steps.findIndex((s) => /^(n1a|attn)$/.test(s.k));
  const b = steps.findLastIndex((s) => /^(r2|n2c)$/.test(s.k));
  return [steps.slice(0, a), steps.slice(a, b + 1), steps.slice(b + 1)];
};

const positionInAttention = () => ["rope", "alibi", "rel"].includes(state.pos);
const stepClass = (s) => (s.k == state.at ? "on " : "") + (s.off ? "off" : "");

function drawDiagram() {
  if (!weightsReady()) {
    return;
  }
  const [a, b, c] = splitSteps();
  const X = 164;
  const w = 172;
  const gap = 16;
  const bh = 36;
  let y = 24;
  let h = `<text x="${X}" y="14" text-anchor="middle" style="font-size:15px">${sentenceWords().join(" ")}</text>`;
  let st = 0;
  const line = 'stroke="var(--ink)" stroke-width="2.5"';
  const go = (y1, y2) => `<path d="M${X} ${y1}V${y2}" ${line} marker-end="url(#ah)"/>`;
  const link = () => {
    h += go(y, y + gap - 3);
    y += gap;
  };
  const tap = (s, t) =>
    `<g role="button" tabindex="0" data-go="${s.k}" class="${stepClass(s)}" ${s.k == state.at ? 'aria-current="step"' : ""} aria-label="${stepName(s)}${/1/.test(s.k) && s.k != "nf" ? ", first half of the block" : /2/.test(s.k) ? ", second half of the block" : ""}${s.off ? ", removed" : ""}">${t}</g>`;
  const put = (s) => {
    const small = s.id == "residual" || s.id == "position";
    const m = y + (small ? 13 : bh / 2);
    if (s.id == "residual" && !s.off) {
      h += `<path d="M${X} ${st}H52V${m}H${X - 16}" fill="none" ${line} marker-end="url(#ah)"/>`;
    }
    h += tap(
      s,
      small
        ? `<circle cx="${X}" cy="${m}" r="22" fill="transparent"/><circle class="bx" cx="${X}" cy="${m}" r="13" fill="var(--panel)" ${line}/><path d="M${X - 7} ${m}h14M${X} ${m - 7}v14" ${line}/>${s.id == "position" ? `<path d="M236 ${m}H${X + 16}" ${line}/><rect x="230" y="${m - 15}" width="108" height="30" rx="9" fill="var(--pos)"/><text x="284" y="${m + 5}" text-anchor="middle">${OPTION_NAMES[state.pos]}</text>` : ""}`
        : `<rect class="bx" x="${X - w / 2}" y="${y}" width="${w}" height="${bh}" rx="9" fill="${stepColor(s)}"/><text x="${X}" y="${m + 5}" text-anchor="middle" style="font-size:16px">${stepName(s)}${s.id == "feed-forward" && state.nets == "moe" ? " (MoE)" : ""}</text>`,
    );
    if (s.id == "attention" && positionInAttention()) {
      h += `<g role="button" tabindex="0" data-pop="position" aria-label="${OPTION_NAMES[state.pos]}: compare position methods"><path d="M272 ${m}H${X + w / 2}" ${line}/><rect class="bx" x="268" y="${m - 15}" width="68" height="30" rx="9" fill="var(--pos)"/><text x="302" y="${m + 5}" text-anchor="middle">${OPTION_NAMES[state.pos]}</text><text x="302" y="${m + 30}" text-anchor="middle" style="font-size:13px">${state.pos == "rope" ? "on Q and K" : "on scores"}</text></g>`;
    }
    y += small ? 26 : bh;
  };
  const sub2 = (s) => s.k == "n2a" || (s.k == "ffn" && state.place == "post");
  link();
  a.forEach((s, i) => {
    put(s);
    if (i < a.length - 1) {
      link();
    }
  });
  const top = y + 14;
  const ya = y;
  y += 42;
  st = top + 13;
  h += "<!--blk-->" + go(ya, y - 3);
  b.forEach((s, i) => {
    if (i && sub2(s)) {
      h += go(y, y + 27);
      st = y + 11;
      y += 30;
    }
    put(s);
    if (i < b.length - 1 && !sub2(b[i + 1])) {
      link();
    }
  });
  const end = y + 16;
  h = h.replace(
    "<!--blk-->",
    `<rect x="30" y="${top}" width="314" height="${end - top}" rx="20" fill="var(--panel)" stroke="var(--loop)" stroke-width="3"/>${["Decoder", "block", "× " + REAL_MODELS[state.base].L].map((t, i) => `<text x="334" y="${end - 52 + i * 19}" text-anchor="end" style="font-size:15px">${t}</text>`).join("")}`,
  );
  const lo = c[0]?.id == "looping" ? c.shift() : null;
  if (lo) {
    const j = end + 24;
    h +=
      `<path d="M${X} ${j}H360V${ya + 7}H${X + 4}" fill="none" ${line} marker-end="url(#ah)"/>` +
      tap(
        lo,
        `<rect class="bx" x="212" y="${j - 16}" width="118" height="32" rx="9" fill="var(--again)"/><text x="271" y="${j + 5}" text-anchor="middle" style="font-size:16px">Loop: ${ToyModel.loops(state)} passes</text>`,
      );
  }
  h += go(y, y + (lo ? 67 : 31));
  y += lo ? 70 : 34;
  c.forEach((s, i) => {
    put(s);
    link();
  });
  h += `<text x="${X}" y="${y + 12}" text-anchor="middle" style="font-size:15px">next word</text>`;
  $("map").innerHTML =
    `<svg viewBox="22 0 ${lo ? 346 : 330} ${y + 20}" role="group" aria-label="Transformer diagram, read from top to bottom" style="max-width:420px;margin:auto"><defs><marker id="ah" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8Z" fill="var(--ink)"/></marker></defs>${h}</svg>`;
}

const canRemove = (k) => /^(n|attn|ffn|r1|r2|pos)/.test(k);

function toggleStep(k) {
  state.off = {
    ...state.off,
    [k]: !state.off[k],
  };
  recompute();
}

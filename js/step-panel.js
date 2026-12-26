/* The panel beside the diagram: text, grids, options and one animation per step (STEP_ANIMATIONS). */

const cellTint = (v) => 1.05 * Math.tanh(v / 2.2);

const gridHtml = (t, o = {}) =>
  `<div class="g ${o.dim ? "dim" : ""} ${o.c || ""}" style="grid-template-columns:repeat(${t.c},minmax(0,1fr))">${Array.from(t.d, (v, i) => `<i class="${((i / t.c) | 0) == state.row ? "r" : ""}${o.old && Math.abs(o.old.d[i] - v) > 0.1 ? " ch" : ""}" data-v="${v.toFixed(2)}" data-w="${(i / t.c) | 0}" data-n="${(i % t.c) + 1}" style="background:${valueColor(cellTint(v))}"></i>`).join("")}</div>`;

const stepGrid = (s, f, o = {}) =>
  gridHtml(s[f], {
    ...o,
    old: compareSteps?.find((q) => q.k == s.k)?.[f],
  });

const wordLabels = () =>
  `<div class="lab">${sentenceWords()
    .map((w, i) => `<button data-row="${i}" aria-pressed="${i == state.row}">${w}</button>`)
    .join("")}</div>`;

const gridRow = (l) =>
  `<div class="gs">${wordLabels()}${l.map(([t, g, op, c]) => `${op ? `<span class="op">${op}</span>` : ""}<div class="gw ${c || ""}"><p>${t}</p>${g}</div>`).join("")}</div>`;

/* where did swapping the animal change the numbers? */
function changedText(s) {
  const f = s.id == "output-head" ? "a" : "b";
  const t = s[f];
  const u = compareSteps.find((q) => q.k == s.k)?.[f];
  if (!u) {
    return "";
  }
  const d = [0, 1, 2, 3, 4, 5].map((i) =>
    Math.max(...rowValues(t, i).map((v, j) => Math.abs(v - u.d[i * t.c + j]))),
  );
  const l = [0, 1, 2, 3, 4, 5].filter((i) => d[i] > 0.1);
  const any = [0, 1, 2, 3, 4, 5].filter((i) => d[i] > 1e-6);
  return (
    `<b>Outlined numbers changed by more than 0.1 when “${state.cmp}” became “${state.who}”.</b> ` +
    (!any.length
      ? "What comes out of this step does not depend on the animal."
      : !l.length
        ? "Here the animal changes the result only slightly, by less than that."
        : any.length == 1 && any[0] == 1
          ? "So far that is only the animal’s own row. No other word knows about it yet."
          : l.length == 1 && l[0] == 1
            ? "That is only the animal’s own row. Other words changed a little."
            : `The change has spread to later words${l.includes(5) ? ", including “was”" : ""}. Only attention can carry it there. “The” comes before the animal and cannot look ahead, so it never changes.`) +
    ' <button class="ln" id="hide">Hide</button>'
  );
}

let stageCleanups = [];
let shownOptions;

const resetStage = () => {
  stageCleanups.forEach((f) => f());
  stageCleanups = [];
};

function drawStage(move) {
  if (!weightsReady()) {
    return;
  }
  const s = steps.find((q) => q.k == state.at);
  const i = steps.indexOf(s);
  const el = $("st");
  const from =
    move == 1 && !reducedMotion && s.k != "nf" ? el.querySelector(".aft .g")?.getBoundingClientRect() : null;
  resetStage();
  el.style.setProperty("--c", stepColor(s) == "var(--add)" ? "var(--addh)" : stepColor(s));
  const opt0 =
    MODULES[s.id].k && DESIGN_KEYS.includes(MODULES[s.id].k)
      ? MODULES[s.id].o[state[MODULES[s.id].k]]
      : Object.values(MODULES[s.id].o)[0];
  const id = s.id;
  const opts =
    id == "feed-forward" && state.nets == "moe"
      ? [
          opt0[0],
          "",
          EXPERTS_TEXT[2] + `</p><p><b>${ACTIVATION_TITLES[state.ffn]}.</b> ` + opt0[2],
          EXPERTS_TEXT[3],
          [...EXPERTS_TEXT[4], ...opt0[4]],
        ]
      : opt0;
  const A = s.a;
  const B = s.b;
  const out = `Edited`;
  let g = "";
  if (id == "embedding") {
    g = gridRow([
      [
        "Word number",
        `<div class="lab" style="flex:none">${sentenceWords()
          .map(
            (w) =>
              `<button tabindex="-1" style="background:var(--tok);text-align:center">${ToyModel.VOC.indexOf(w)}</button>`,
          )
          .join("")}</div>`,
        "",
        "sm",
      ],
      ["Its row in the table", stepGrid(s, "b"), "→", "aft x3"],
    ]);
  }
  if (id == "position") {
    g = gridRow([
      ["Word", stepGrid(s, "a"), "", "bef"],
      ["Place", stepGrid(s, "p"), "+"],
      ["Both", stepGrid(s, "b"), "=", "aft"],
    ]);
  }
  if (id == "norm") {
    g = gridRow([
      ["Before", stepGrid(s, "a"), "", "bef"],
      ["After", stepGrid(s, "b"), "→", "aft"],
    ]);
  }
  if (id == "attention" || id == "feed-forward") {
    g = gridRow([
      ["What comes in", stepGrid(s, "a"), "", "bef"],
      ["Output", stepGrid(s, "b"), "→", "aft"],
    ]);
  }
  if (id == "residual") {
    g = gridRow([
      ["Saved copy", stepGrid(s, "a")],
      ["Edit", stepGrid(s, "e"), "+", "bef"],
      ["Updated", stepGrid(s, "b"), "=", "aft"],
    ]);
  }
  if (id == "looping") {
    g = gridRow([
      ["Starting rows", stepGrid(s, "a")],
      ["Message", stepGrid(s, "m"), "+"],
      [`Into pass ${s.lp}`, stepGrid(s, "b"), "→", "aft"],
    ]);
  }
  if (id == "output-head") {
    g = gridRow([
      [
        "Finished rows",
        stepGrid(s, "a", {
          dim: 1,
        }),
        "",
        "bef",
      ],
    ]);
  }
  const txt = s.off
    ? `This step is removed, so ${id == "norm" ? "the rows pass through unchanged" : id == "residual" ? "the edit replaces the row instead of being added to it" : id == "position" ? "no order information is added" : "its output is all zeros"}. The rest of the trained model stays the same.`
    : STEP_INTRO[id] +
      (steps[i - 1] && /^(n1a|attn)$/.test(s.k) && !/^n1a$/.test(steps[i - 1].k)
        ? ` The frame in the diagram is one decoder block. The real ${REAL_MODELS[state.base].n} ${state.base == "ink" ? "stores 24 of them and runs the middle 12 three times" : `stacks ${REAL_MODELS[state.base].L} of them`}; this toy has one.`
        : "");
  const deep =
    s.off || id == "sampling"
      ? ""
      : `${STEP_BIG_PICTURE[id]()}</p><p>` +
        (id == "attention" && state.attn != "mha"
          ? "Each token compares its query with the keys of earlier tokens and mixes in their values. "
          : id == "feed-forward"
            ? mlpText()
            : "") +
        opts[2] +
        (id == "tokens"
          ? " This toy keeps it simpler: one token per word."
          : id == "attention"
            ? "</p><p><b>Why “self”?</b> Queries, keys and values all come from the same sequence. In cross-attention, the keys and values come from a different one. The 2017 translation model used both; decoder-only models like these use only self-attention.</p><p><b>Why divide by √d<sub>k</sub>?</b> If the numbers in Q and K are independent, average 0 and have a variance of 1, their dot product has a variance of d<sub>k</sub>, the number of entries in a key (2 here). Dividing by √d<sub>k</sub> brings that back to 1. Without it, keys with many entries give very large scores, which push softmax toward all or nothing, where gradients almost vanish and learning stalls."
            : "");
  const pp = pyParts(state);
  const code =
    pp[
      {
        tokens: "tok",
        embedding: "emb",
        position: "pos",
        norm: "norm",
        attention: "attn",
        residual: "res",
        looping: "loop",
        "feed-forward": "ffn",
        "output-head": "head",
        softmax: "soft",
        sampling: "samp",
      }[id]
    ];
  const papers = [
    ...new Set(
      id == "norm" && state.place != "pre"
        ? [...opts[4], ...MODULES["norm-placement"].o[state.place][4]]
        : opts[4],
    ),
  ];
  el.innerHTML = `<div class="hd"><h2>${stepName(s)}<small>${stepTag(s)}</small></h2><div id="flow"><button class="ic" data-step="-1" aria-label="Previous step" ${i ? "" : 'disabled style="opacity:.35"'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="btn" data-step="1">${i < steps.length - 1 ? "Next step" : "Start over"}</button></div></div>
 <div class="bd">${
   ToyModel.loops(state) > 1 && (s.ps || s.lp)
     ? `<div class="ps"><div class="seg" role="group" aria-label="Pass">${[1, 2, 3]
         .slice(s.lp ? 1 : 0, ToyModel.loops(state))
         .map(
           (p) =>
             `<button data-pass="${p}" aria-pressed="${p == (s.lp || state.pass)}">${s.lp ? "Into pass" : "Pass"} ${p}</button>`,
         )
         .join("")}</div><span>Same weights in every pass, new numbers.</span></div>`
     : ""
 }<p>${txt}</p>${deep ? `<details id="more" ${state.more ? "open" : ""}><summary>In more detail</summary><p>${deep}</p></details>` : ""}${s.off ? "" : analogyHtml(id)}${g ? `<div>${g}<p id="rd" style="margin-top:8px">${id == "attention" || id == "feed-forward" ? `The ${state.place == "sand" ? "Add step below" : "next step"} adds this output to the row. ` : ""}${compareSteps ? changedText(s) : id == "embedding" ? "One row per word. Pink is above zero, blue is below, faint is near zero. Pick a word to follow it." : id == "output-head" ? `Only the row for “${sentenceWords()[state.row]}” is used to guess what follows it.` : `Pink is above zero, blue is below. Following “${sentenceWords()[state.row]}”; pick another word to follow it instead.`}</p></div>` : ""}<div class="how" id="how"></div>
 ${state.lvl == "code" ? `<p style="font-size:15px">In: ${shapeText(s, 0)}. Out: ${shapeText(s, 1)}.</p><pre><code>${escapeHtml(code)}</code></pre>` : ""}
 ${(s.k == "r2" ? (shownOptions = ["loop"]) : (shownOptions = STEP_OPTIONS[id])) ? `<div class="sw">${shownOptions.map((k) => `<div role="group" aria-label="${OPTION_GROUPS[k][0]}"><span>${OPTION_GROUPS[k][0]}</span>${OPTION_GROUPS[k][1].map((v) => `<button class="v" data-set="${k}" data-val="${v}" aria-pressed="${state[k] == v}">${OPTION_NAMES[v]}</button>`).join("")}<em>${OPTION_HINTS[state[k]]}</em></div>`).join("")}</div>` : ""}
 <div class="act">${canRemove(s.k) ? `<button class="ln" data-pull="${s.k}">${s.off ? "Put it back" : "Remove this step"}</button>` : ""}${(STEP_POPUPS[id] || []).map(([p, t]) => `<button class="ln" data-pop="${p}">${t}</button>`).join("")}<details><summary>${papers.length > 1 ? "Papers" : "Paper"}</summary><ul>${papers.map(paperLink).join("")}</ul></details></div></div>`;
  const H = $("how");
  if (s.off || (id == "residual" && s.off)) {
    H.remove();
  } else {
    STEP_ANIMATIONS[id](H, s);
  }
  const rd = $("rd");
  const rest = rd?.innerHTML;
  el.querySelectorAll(".gs .g").forEach((q) => {
    q.onpointerover = (e) => {
      const c = e.target;
      if (!c.dataset.v) {
        return;
      }
      if (!rd.style.minHeight) {
        rd.style.minHeight = rd.offsetHeight + "px";
      }
      rd.textContent = `“${sentenceWords()[c.dataset.w]}”, number ${c.dataset.n} of 8: ${formatSigned(c.dataset.v)}`;
    };
    q.onpointerleave = (e) => {
      if (e.pointerType == "touch") {
        return;
      }
      rd.innerHTML = rest;
      rd.style.minHeight = "";
    };
  });
  const bf = el.querySelector(".bef .g");
  const af = el.querySelector(".aft .g");
  if (!reducedMotion && move) {
    if (from && bf) {
      const r = bf.getBoundingClientRect();
      bf.animate(
        [
          {
            transform: `translate(${from.left - r.left}px,${from.top - r.top}px) scale(${from.width / r.width},1)`,
            transformOrigin: "0 0",
          },
          {
            transform: "none",
            transformOrigin: "0 0",
          },
        ],
        {
          duration: 520,
          easing: "cubic-bezier(.3,.8,.3,1)",
        },
      );
    }
    if (af) {
      const n = af.children.length / 6;
      [...af.children].forEach((c, j) =>
        c.animate(
          [
            {
              opacity: 0,
              transform: "scale(.4)",
            },
            {
              opacity: 1,
              transform: "none",
            },
          ],
          {
            duration: 260,
            delay: (from ? 420 : 60) + ((j / n) | 0) * 70,
            fill: "backwards",
          },
        ),
      );
    }
  }
  pinStage();
}

/* the MLP as spreadsheet formulas, with the toy's real weights for the first neuron */
const mlpAnalogy = () => {
  const experts = state.nets == "moe";
  const gated = state.ffn == "swiglu";
  const w = experts ? weights[gated ? "a0" : "b0"] : weights.A;
  const amount = (i) => Math.abs(w.d[i * w.c]).toFixed(1);
  const sign = (i) => (w.d[i * w.c] < 0 ? "−" : "+");
  const sum = `${sign(0) == "−" ? "−" : ""}${amount(0)} × 1st number ${sign(1)} ${amount(1)} × 2nd number ${sign(2)} …`;
  return `<p>Think of a spreadsheet, with this word’s 8 numbers in one row. ${experts ? "Each expert" : "The MLP"} adds ${experts ? 6 : 12} new columns, called neurons. Each one is a formula that mixes all 8 numbers, and the amounts are learned:</p>
    <p class="formula">${gated ? `gate × (${sum})` : `${OPTION_NAMES[state.ffn]}(${sum})`}</p>
    <p>${gated ? "The gate is a second learned formula, which turns the result up or down." : `${OPTION_NAMES[state.ffn]} is a fixed rule for each result. It is not learned.`} A last set of formulas mixes the new columns back into 8 numbers.</p>`;
};

const analogyHtml = (id) => {
  const ff = id == "feed-forward";
  const l = ANALOGIES[ff ? (state.nets == "moe" ? "moe" : state.ffn) : id];
  return `<div class="like">${ff ? `<h3>The network: an MLP</h3>${mlpAnalogy()}<h3>${ACTIVATION_TITLES[state.nets == "moe" ? "moe" : state.ffn]}</h3>` : ""}<p>${l[0]}</p>${l[1] ? `<dl>${l[1].map((q) => `<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join("")}</dl>` : ""}${l[2] ? `<p>${l[2]}</p>` : ""}</div>`;
};

const paperLink = (p) =>
  `<li><a href="https://arxiv.org/abs/${PAPERS[p][2]}" target="_blank" rel="noopener">${PAPERS[p][0]}, ${PAPERS[p][1]}</a></li>`;

const shapeText = (s, o) =>
  (({
    tokens: ["text", "6 token IDs"],
    embedding: ["6 token IDs", "6 tokens × 8"],
    "output-head": ["6 tokens × 8", "6 tokens × 13 words"],
    softmax: ["6 × 13 scores", "6 × 13 probabilities"],
    sampling: ["13 probabilities", "1 token ID"],
  })[s.id] || ["6 tokens × 8", "6 tokens × 8"])[o];

const pinStage = () => {
  const e = $("st");
  e.style.top = Math.min(12, innerHeight - e.offsetHeight - 12) + "px";
};

/* equation whose parts light up with the steps: [[html, [steps]], ...] */
function equation(p, parts) {
  const e = addHtml(
    p,
    `<div class="eqb">${parts.map((q) => `<span><b>${q[0]}</b><small>${q[2] || ""}</small></span>`).join("")}</div>`,
  );
  return (k) =>
    [...e.children].forEach((c, i) => (c.className = (parts[i][1] || []).includes(k) ? "lit" : ""));
}

const barsHtml = (a, mx, c, o = {}) =>
  `<div class="bars" ${o.h ? `style="height:${o.h}px"` : ""}>${Array.from(a, (v, i) => {
    const h = Math.min(50, (Math.abs(v) / mx) * 50);
    return `<i class="${i === o.f ? "f" : ""}" style="opacity:${o.dim && o.dim(i) ? 0.25 : 1}"><b style="height:${Math.max(h, 1.5)}%;top:${v < 0 ? 50 : 50 - Math.max(h, 1.5)}%;background:${c || (v < 0 ? "var(--lo)" : "var(--hi)")}"></b></i>`;
  }).join("")}</div>`;

const rowValues = (t, i = state.row) => Array.from(t.d.slice(i * t.c, i * t.c + t.c));

const wordBars = (l) =>
  `<div class="wb">${l.map(([w, x, t, c]) => `<span>${w}</span><div><b style="width:${x * 100}%;${c ? `background:${c}` : ""}"></b></div><span>${t}</span>`).join("")}</div>`;

const STEP_ANIMATIONS = {
  tokens(panel) {
    const w = sentenceWords();
    const v = addHtml(
      panel,
      `<div style="display:flex;flex-wrap:wrap;gap:8px">${w.map((t, i) => `<div style="text-align:center"><span class="tk" style="display:block;background:${WORD_COLORS[i]};transition:margin .4s var(--ease)">${t}</span><span class="f id" style="display:inline-block;font-weight:600;font-size:20px;margin-top:8px;transition:opacity .4s,transform .4s var(--spring)">${ToyModel.VOC.indexOf(t)}</span></div>`).join("")}</div>`,
    );
    const l = addHtml(
      panel,
      `<p style="margin:14px 0 6px;font-size:15px">The whole vocabulary of this toy: 13 words</p>`,
    );
    const t = addHtml(
      panel,
      `<div class="toks" style="gap:5px">${ToyModel.VOC.map((q, i) => `<span style="font-size:15px;padding:3px 9px;border-radius:8px;background:var(--panel);transition:background .3s"><b>${i}</b> ${q}</span>`).join("")}</div>`,
    );
    const d = [...v.querySelectorAll(".id")];
    const c = [...t.children];
    addPlayer(
      panel,
      [
        "Cut the sentence into pieces. Here every word is one piece.",
        ...w.map((q) => `“${q}” is number ${ToyModel.VOC.indexOf(q)} in the list.`),
        "From here on the model never sees letters, only these numbers.",
      ],
      (k) => {
        d.forEach((e, i) => {
          e.style.opacity = i < k ? 1 : 0;
          e.style.transform = i < k ? "" : "translateY(-10px)";
        });
        c.forEach(
          (e, i) =>
            (e.style.background =
              k > 0 && k < 7 && ToyModel.VOC.indexOf(w[k - 1]) == i ? "var(--tok)" : "var(--panel)"),
        );
      },
      1100,
    );
  },
  embedding(panel) {
    const E = weights.E;
    const use = sentenceWords().map((w) => ToyModel.VOC.indexOf(w));
    addHtml(
      panel,
      `<p style="font-size:15px;margin-bottom:8px">The full table: one row for each of the 13 words it knows. Your sentence uses the bright ones.</p><div>${ToyModel.VOC.map(
        (w, i) =>
          `<div style="display:grid;grid-template-columns:84px minmax(0,1fr);align-items:center;gap:8px;opacity:${use.includes(i) ? 1 : 0.55};margin-bottom:2px"><span style="font-size:14px;line-height:18px"><b>${i}</b> ${w}</span><div class="g" style="grid-template-columns:repeat(8,minmax(0,1fr))">${rowValues(
            E,
            i,
          )
            .map((v) => `<i style="height:16px;background:${valueColor(v / 2)}"></i>`)
            .join("")}</div></div>`,
      ).join("")}</div>`,
    );
    panel.insertAdjacentHTML(
      "afterbegin",
      '<div class="eqb"><span><b>x = E[word number]</b><small>one row of the table</small></span></div>',
    );
  },
  position(panel, step) {
    const L = equation(panel, [
      ["x", [], "word row"],
      ["+"],
      [state.pos == "sin" ? "sin / cos (place)" : "W[place]", [0], "place row"],
    ]);
    L(0);
    const a = rowValues(step.a);
    const p = rowValues(step.p);
    const b = rowValues(step.b);
    addHtml(
      panel,
      `<div class="nb"><span>${sentenceWords()[state.row]}</span>${barsHtml(a, 2)}<span>place ${state.row + 1}</span>${barsHtml(p, 2, "var(--gate)")}<span>both</span>${barsHtml(b, 2)}</div>`,
    );
  },
  norm(panel, step) {
    const x = rowValues(step.a);
    const ln = state.norm == "ln";
    const m = x.reduce((a, b) => a + b) / 8;
    const c = ln ? x.map((v) => v - m) : x;
    const r = Math.sqrt(c.reduce((a, b) => a + b * b, 0) / 8 + 1e-5);
    const y = c.map((v) => v / r);
    const L = equation(
      panel,
      ln
        ? [
            ["("],
            ["x", [0], "the row"],
            ["− mean", [1], "its average"],
            [")"],
            ["/ std", [2], "typical size"],
          ]
        : [["x", [0], "the row"], ["/"], ["√mean(x²)", [1], "typical size"]],
    );
    const v = addHtml(panel, "<div></div>");
    const F = ln ? [x, c, y] : [x, y];
    const w = sentenceWords()[state.row];
    addPlayer(
      panel,
      ln
        ? [
            `The row for “${w}” as it arrives.`,
            `Shift it so the bars balance around zero. The average was ${formatSigned(m.toFixed(2))}.`,
            `Divide by its typical size, ${r.toFixed(2)}, so the typical bar is now 1 tall.`,
          ]
        : [
            `The row for “${w}” as it arrives.`,
            `Its typical size is ${r.toFixed(2)}. Divide by that, so the typical bar is now 1 tall. The pattern stays the same.`,
          ],
      (k) => {
        L(k);
        if (!v.firstChild) {
          v.innerHTML = barsHtml(F[k], 2.6, "", {
            h: 110,
          });
        } else {
          morphBars(v, F[k], 2.6);
        }
      },
      2000,
    );
  },
  attention(panel, step) {
    const w = sentenceWords();
    const hs = step.hs;
    const n = state.row;
    const me = w[n];
    const sh = (i) =>
      Array.from(
        {
          length: 6,
        },
        (_, j) => hs[i].p.d[n * 6 + j],
      );
    const K0 = designKey() + n;
    if (state.head0 != K0) {
      const m = [0, 1, 2, 3].map((i) => (n > 0 ? sh(i)[1] : 0));
      state.head = m.indexOf(Math.max(...m));
      state.head0 = K0;
    }
    /* wiring: which heads share keys and values */
    const kv = {
      mha: 4,
      gqa: 2,
      mqa: 1,
      mla: 1,
    }[state.attn];
    const mla = state.attn == "mla";
    const mem = {
      mha: 16,
      gqa: 8,
      mqa: 4,
      mla: 4,
    }[state.attn];
    const X4 = (i) => 50 + i * 100;
    const y0 = mla ? 84 : 0;
    const mt = (t, x, y) =>
      Array.from(
        t.d,
        (v, i) =>
          `<rect x="${x + (i % t.c) * 16}" y="${y + ((i / t.c) | 0) * 10}" width="15" height="9" rx="2" stroke="var(--ink)" stroke-opacity=".15" style="fill:${valueColor(cellTint(v))}"/>`,
      ).join("") +
      `<rect x="${x - 1.5}" y="${y + n * 10 - 1.5}" width="${t.c * 16 + 2}" height="12" rx="3" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
    const to = (i) => (mla ? 200 : kv == 4 ? X4(i) : kv == 2 ? 100 + 200 * (i >> 1) : 200);
    const win = state.range == "win";
    addHtml(
      panel,
      `<h3>The mask: ${win ? "causal, with a sliding window" : "causal"}</h3><p style="font-size:15px;margin-bottom:8px">Each row is one word, and pink marks what it may look at. ${win ? "Later words are hidden, and so is anything more than three words back." : "Later words are hidden."} Without this, the model could peek at the next word in training instead of learning to predict it.</p><svg viewBox="0 0 400 172" role="img" aria-label="${win ? "Each word sees itself and up to three words before it" : "Each word sees itself and all earlier words, and no later ones"}">${w.map((t, i) => `<text x="${93 + i * 56}" y="14" text-anchor="middle">${t}</text><text x="58" y="${39 + i * 25}" text-anchor="end"${i == n ? ' style="font-weight:600"' : ""}>${t}</text>${w.map((_, j) => `<rect x="${66 + j * 56}" y="${23 + i * 25}" width="54" height="22" rx="5" fill="var(--${step.ok(i, j) ? "attn" : "idle"})"/>`).join("")}`).join("")}<rect x="64" y="${21 + n * 25}" width="338" height="26" rx="7" fill="none" stroke="var(--ink)" stroke-width="2.5"/></svg><p style="font-size:15px;display:flex;flex-wrap:wrap;gap:2px 18px;margin:8px 0 20px">${[
        ["attn", "can see"],
        ["idle", "hidden by the mask"],
      ]
        .map(
          ([c, t]) =>
            `<span><i style="display:inline-block;width:14px;height:14px;border-radius:4px;margin-right:6px;vertical-align:-2px;background:var(--${c})"></i>${t}</span>`,
        )
        .join(
          "",
        )}</p><h3>The heads</h3><p style="font-size:15px;margin-bottom:6px">Four heads, each running its own search under that same mask. A sheet shows which word (row) looks at which (column), and gray is hidden. Pick one.</p><div class="sheets">${hs.map((q, i) => `<button data-head="${i}" aria-pressed="${i == state.head}"><div class="g" style="grid-template-columns:repeat(6,1fr)">${Array.from(q.p.d, (v, k) => `<i style="background:${step.ok((k / 6) | 0, k % 6) ? mixColor(v * 1.1, "var(--hi)") : "var(--idle)"}"></i>`).join("")}</div>Head ${i + 1}</button>`).join("")}</div>
 <svg class="wire" viewBox="0 0 400 ${mla ? 204 : 92}" role="img" aria-label="Which heads share keys and values">${[0, 1, 2, 3].map((i) => `<path fill="none" stroke="var(--ink)" stroke-width="${i == state.head ? 5 : 2.5}" ${mla ? 'stroke-dasharray="6 5"' : ""}/>`).join("")}${mla ? `${hs.map((q, i) => `<text x="${X4(i) - 20}" y="13" text-anchor="middle">K</text><text x="${X4(i) + 20}" y="13" text-anchor="middle">V</text>${mt(q.k0, X4(i) - 36, 19)}${mt(q.v, X4(i) + 4, 19)}`).join("")}<rect x="160" y="134" width="80" height="68" rx="9" fill="var(--tok)"/>${mt(step.lat, 168, 138)}<text x="150" y="164" text-anchor="end">compressed latent</text><text x="150" y="183" text-anchor="end">6 words × 4</text><text x="250" y="173">only this is stored</text>` : [0, 1, 2, 3].map(() => `<g class="kv"><rect x="-42" y="50" width="84" height="36" rx="11" fill="var(--tok)"/><text y="73" text-anchor="middle">K, V</text></g>`).join("")}</svg>
 <div class="mem"><span>${
   {
     mha: "Each head has its own keys and values (K, V).",
     gqa: "Heads 1 and 2 share a set of keys and values (K, V). So do heads 3 and 4. That is a group size of 2, which is a design choice: bigger groups store less, but can cost some quality.",
     mqa: "All four heads share one set of keys and values (K, V).",
     mla: `Each word’s 8 numbers are compressed to 4. Every head reads all 4 and uses its own learned weights to build a key (K) and a value (V), 2 numbers each. The outlined rows belong to “${me}”.`,
   }[state.attn]
 } The model keeps these in memory so it does not redo them for each new word. Stored per word: ${mem} numbers${mem < 16 ? ", where separate keys and values (MHA) need 16" : ""}.${mla ? " Real MLA stores a few more, for RoPE." : ""}</span>${Array.from(
   {
     length: 16,
   },
   (_, i) => `<i class="${i < mem ? "f" : ""}"></i>`,
 ).join("")}</div>`,
    );
    const wp = [...panel.querySelectorAll(".wire path")];
    const kg = [...panel.querySelectorAll(".kv")];
    const pose = (t) =>
      wp.forEach((p, i) => {
        const x = X4(i) + (to(i) - X4(i)) * t;
        p.setAttribute("d", `M${X4(i)} ${y0}C${X4(i)} ${y0 + 26} ${x} ${y0 + 24} ${x} ${y0 + 50}`);
        kg[i]?.setAttribute("transform", `translate(${x})`);
      });
    let on = 1;
    stageCleanups.push(() => (on = 0));
    if (reducedMotion || state.wired == state.attn) {
      pose(1);
    } else {
      state.wired = state.attn;
      const t0 = performance.now() + 250;
      const f = (q) => {
        if (!on) {
          return;
        }
        const t = Math.min(1, Math.max(0, (q - t0) / 800));
        pose(t * t * (3 - 2 * t));
        if (t < 1) {
          requestAnimationFrame(f);
        }
      };
      pose(0);
      requestAnimationFrame(f);
    }
    /* the search itself, drawn with this head's real queries and keys: they are 2 numbers long, so they are arrows */
    const H = hs[state.head];
    const q = [H.q0.d[2 * n], H.q0.d[2 * n + 1]];
    const ks = w.map((_, j) => [H.k0.d[2 * j], H.k0.d[2 * j + 1]]);
    const len = (v) => Math.hypot(...v);
    const deg = (v) => -Math.atan2(v[1], v[0]) * 57.2958;
    const ml = Math.max(...ks.map(len), 1e-6);
    const L = (v) => Math.max(6, (len(v) / ml) * 22);
    const lq = 22;
    const raw = (j) => H.raw.d[n * 6 + j];
    const z = (j) => H.z.d[n * 6 + j];
    const p = sh(state.head);
    const best = p.indexOf(Math.max(...p));
    const rope = state.pos == "rope";
    const ali = state.pos == "alibi";
    const rel = state.pos == "rel";
    const X = (i) => 33 + i * 66.8;
    const TURN = -0.6 * 57.2958;
    const E = equation(panel, [
      ["softmax(", ["s"], "into percentages"],
      ["Q·Kᵀ", ["q", "r", "m"], "match"],
      ["/ √d<sub>k</sub>", ["m"], "keep variance near 1"],
      ...(ali
        ? [["− m·distance", ["d"], "far counts less"]]
        : rel
          ? [["+ bias(distance)", ["d"], "learned per distance"]]
          : []),
      ["+ causal mask", ["h"], win ? "hide ahead and far back" : "hide what’s ahead"],
      [")"],
      ["· V", ["v"], "content"],
    ]);
    const g = addHtml(
      panel,
      `<div><svg viewBox="0 0 400 214" role="img" aria-label="Where ${me} looks"><g class="arcs"></g>${w.map((t, i) => `<g class="wd" style="transition:opacity .3s"><rect x="${X(i) - 31}" y="78" width="62" height="32" rx="9" fill="${i == n ? "var(--ink)" : "var(--panel)"}"/><text x="${X(i)}" y="99" text-anchor="middle" style="${i == n ? "fill:var(--on)" : ""}">${t}</text><g transform="translate(${X(i)} 146)"><circle r="27" fill="var(--panel)"/><g class="ar k"><path d="M0 0H${L(ks[i])}" stroke="var(--hi)" stroke-width="6" stroke-linecap="round"/></g><g class="ar q"><path d="M0 0H${lq}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/></g></g><text class="n" x="${X(i)}" y="196" text-anchor="middle" style="font-size:15px"></text></g>`).join("")}</svg><p style="font-size:15px;display:flex;flex-wrap:wrap;gap:2px 18px"><span><b style="color:var(--ink)">Thin arrow</b>: the query of “${me}”</span><span><b style="color:var(--hit)">Pink arrow</b>: that word’s key</span></p><div class="mxr" style="min-height:58px;margin-top:8px"></div></div>`,
    );
    const wd = [...g.querySelectorAll(".wd")];
    const arcs = g.querySelector(".arcs");
    const mx = g.querySelector(".mxr");
    const steps = [
      [
        "q",
        `“${me}” sends out its search, the thin arrow. Every word shows its key, the pink arrow, like the title of a page.`,
      ],
      ...(rope
        ? [
            [
              "r",
              `So far nothing says what order the words are in. RoPE turns each arrow by its place: a little for the 2nd word, more for the 6th. Now the match also depends on how far apart two words are.`,
            ],
          ]
        : []),
      [
        "m",
        "Compare them. Arrows that are long and point the same way give a high match. Opposite arrows give a negative one.",
      ],
      ...(ali
        ? [
            [
              "d",
              `ALiBi lowers each match by distance. ${state.head < 2 ? `This head takes off ${(2 ** -(2 * state.head + 2)).toFixed(2)} for each step back.` : "This head takes off almost nothing, so it can look far. Head 1 is much stricter."}`,
            ],
          ]
        : rel
          ? [
              [
                "d",
                "Nothing so far says what order the words are in. So each match gets a learned bonus or penalty for its distance. This head has its own preferences.",
              ],
            ]
          : []),
      [
        "h",
        n < 5
          ? `The causal mask hides the words after “${me}”. It may not peek ahead.${state.range == "win" && n > 3 ? " It also sees only four words, itself included, so anything further back is hidden." : ""}`
          : state.range == "win"
            ? `The mask leaves only the last four words visible, so “${state.who}” is hidden.${ToyModel.loops(state) > 1 ? " An earlier pass can still have passed it along through a word in between." : ""}`
            : "The causal mask hides words that come later. “was” is the last word, so there is nothing to hide. Pick an earlier word to see it at work.",
      ],
      [
        "s",
        `Softmax turns matches into percentages. In this head, “${me}” takes most from “${w[best]}” (${formatPercent(p[best])}).`,
      ],
      [
        "v",
        "Now read the pages. The values are blended in those percentages, and all four heads’ results are joined into one output.",
      ],
    ];
    const ix = (c) => steps.findIndex((q) => q[0] == c);
    addPlayer(
      panel,
      steps.map((q) => q[1]),
      (k) => {
        const c = steps[k][0];
        const past = (x) => ix(x) >= 0 && k >= ix(x);
        E(c);
        wd.forEach((e, j) => {
          const ok = step.ok(n, j);
          e.style.opacity = past("h") && !ok ? 0.22 : 1;
          const t = past("r");
          e.querySelector(".k").style.transform = `rotate(${deg(ks[j]) + (t ? j * TURN : 0)}deg)`;
          e.querySelector(".q").style.transform = `rotate(${deg(q) + (t ? n * TURN : 0)}deg)`;
          e.querySelector(".n").textContent = !past("m")
            ? ""
            : past("h") && !ok
              ? "hidden"
              : past("s")
                ? formatPercent(p[j])
                : formatSigned((past("d") ? z(j) : raw(j)).toFixed(1));
        });
        arcs.innerHTML = !past("s")
          ? ""
          : p
              .map((q, j) =>
                q < 0.01
                  ? ""
                  : j == n
                    ? `<path d="M${X(j) - 13} 78C${X(j) - 32} 42 ${X(j) + 32} 42 ${X(j) + 13} 78" fill="none" stroke="var(--hi)" stroke-opacity=".8" stroke-width="${1 + q * 13}"/>`
                    : `<path d="M${X(n)} 78C${X(n)} ${62 - (n - j) * 14} ${X(j)} ${62 - (n - j) * 14} ${X(j)} 78" fill="none" stroke="var(--hi)" stroke-opacity=".8" stroke-width="${1 + q * 13}"/>`,
              )
              .join("");
        mx.innerHTML =
          c == "v"
            ? `<p style="font-size:15px;margin-bottom:4px">What “${me}” takes in, from head ${state.head + 1}</p><div style="display:flex;height:30px;gap:2px;border-radius:9px;overflow:hidden">${p.map((q, j) => (q < 0.005 ? "" : `<span class="f" style="flex:${q} 1 0;background:${WORD_COLORS[j]};display:grid;place-items:center;overflow:hidden;white-space:nowrap;font-size:14px">${q > 0.14 ? w[j] : ""}</span>`)).join("")}</div>`
            : "";
      },
      3000,
    );
  },
  residual(panel, step) {
    const a = rowValues(step.a);
    const e = rowValues(step.e);
    const b = rowValues(step.b);
    const i = e.map(Math.abs).indexOf(Math.max(...e.map(Math.abs)));
    const L = equation(panel, [
      ["x", [0], "saved copy"],
      ["+ f(x)", [1], "edit"],
      ["→ new x", [2], "updated row"],
    ]);
    const mx = Math.max(2, ...a.map(Math.abs), ...b.map(Math.abs));
    const v = addHtml(
      panel,
      `<div class="nb"><span>saved copy</span>${barsHtml(a, mx, "", {
        f: i,
      })}<span>edit</span>${barsHtml(e, mx, "", {
        f: i,
      })}<span>updated</span>${barsHtml(b, mx, "", {
        f: i,
      })}</div>`,
    );
    const r = [...v.children];
    addPlayer(
      panel,
      [
        `A copy of “${sentenceWords()[state.row]}” was set aside at the start of this half of the block. In the diagram it travels along the side path.`,
        "This is the edit that came out of the steps since then.",
        `Add them, number by number. The biggest change, shaded: ${formatSigned(a[i].toFixed(2))} plus ${formatSigned(e[i].toFixed(2))} is ${formatSigned((+a[i].toFixed(2) + +e[i].toFixed(2)).toFixed(2))}.${step.k == "r2" ? `${state.place == "post" ? " One more norm and the block ends." : " That ends the block."} ${state.base == "ds" ? "The real DeepSeek-V3 stacks 61 blocks, and the first 3 use an ordinary feed-forward layer instead of experts." : state.base == "ink" ? "The real Inkling 2 Mini stores 24 blocks and visits 48, because the middle 12 run three times." : `The real ${REAL_MODELS[state.base].n} stacks ${REAL_MODELS[state.base].L} blocks, each with its own numbers.`}` : ""}`,
      ],
      (k) => {
        L(k);
        r.forEach((q, j) => (q.style.opacity = j >> 1 <= k || j % 2 == 0 ? 1 : 0.08));
      },
      2300,
    );
  },
  looping(panel, step) {
    const w = sentenceWords()[state.row];
    const a = rowValues(step.a);
    const m = rowValues(step.m);
    const b = rowValues(step.b);
    const k1 = Array.from(step.keep.d);
    const k2 = Array.from(step.let_.d);
    const L = equation(panel, [
      ["next ="],
      ["(1 − forget)", [2], "part to keep"],
      ["⊙ start", [0], "same every pass"],
      ["+"],
      ["gate", [2], "part to let in"],
      ["⊙ message", [1], "from the last pass"],
    ]);
    const mx = Math.max(1.5, ...[...a, ...m, ...b].map(Math.abs));
    const gm = Math.max(...k1.map(Math.abs), ...k2.map(Math.abs), 1);
    addHtml(
      panel,
      `<p style="font-size:15px;margin-bottom:6px">What the model would say for “was” if it stopped after each pass</p><div class="wb" style="grid-template-columns:58px minmax(0,1fr) 104px;margin-bottom:14px">${step.lens
        .map((p, i) => {
          const j = p.indexOf(Math.max(...p));
          return `<span>Pass ${i + 1}</span><div><b style="width:${p[j] * 100}%;background:${ToyModel.VOC[j] == ToyModel.PAIR[state.who] && p[j] > 0.5 ? "var(--ok)" : "var(--idle)"}"></b></div><span>${p[j] < 0.5 ? "unsure" : ToyModel.VOC[j]}, ${formatPercent(p[j])}</span>`;
        })
        .join("")}</div>`,
    );
    const g = addHtml(
      panel,
      `<div class="nb"><span>start</span>${barsHtml(a, mx)}<span>message</span>${barsHtml(m, mx)}<span>keep, let in</span><div style="display:flex;gap:4px;height:44px">${k1.map((v, i) => `<i style="flex:1;display:flex;gap:2px;align-items:end;background:var(--panel);border-radius:6px;overflow:hidden"><b style="flex:1;height:${Math.max(3, (Math.abs(v) / gm) * 100)}%;background:var(--gold)"></b><b style="flex:1;height:${Math.max(3, (Math.abs(k2[i]) / gm) * 100)}%;background:var(--gate)"></b></i>`).join("")}</div><span>into pass ${step.lp}</span>${barsHtml(b, mx)}</div>`,
    );
    const q = [...g.children];
    addPlayer(
      panel,
      [
        `Start again from the same place: the row for “${w}” as it was before the loop.`,
        `Pass ${step.lp - 1} worked something out about “${w}”. Its result, scaled to a standard size, comes back as a message.`,
        `Learned gates decide how to mix them. Yellow is how much of the start to keep, green how strongly the message comes in, for each of the 8 numbers. A gate can also flip a sign.`,
        `That mix goes through the same block, with the same weights, as pass ${step.lp}.${step.lp == step.lens.length ? " After it, the rows leave the loop." : ""}`,
      ],
      (k) => {
        L(k);
        q.forEach((e, j) => (e.style.opacity = j >> 1 <= k || j % 2 == 0 ? 1 : 0.08));
      },
      2500,
    );
  },
  "feed-forward"(panel, step) {
    const me = sentenceWords()[state.row];
    if (state.nets == "moe") {
      animateExperts(panel, step, me);
      drawExpert(panel, step, me);
      return;
    }
    addHtml(panel, "<h3>The MLP: widen, activate, narrow</h3>");
    if (state.ffn == "swiglu") {
      animateGlu(
        panel,
        rowValues(step.v),
        rowValues(step.g),
        rowValues(step.on),
        rowValues(step.m),
        rowValues(step.b),
        me,
        rowValues(step.a),
      );
      drawActivationCurve(panel, rowValues(step.g), rowValues(step.on), "silu", me);
      return;
    }
    drawActivationCurve(panel, rowValues(step.v), rowValues(step.on), state.ffn, me);
    const v = rowValues(step.v);
    const a = rowValues(step.on);
    const b = rowValues(step.b);
    const nm = OPTION_NAMES[state.ffn];
    const mx = Math.max(1, ...v.map(Math.abs));
    const L = equation(panel, [
      ["W₂", [2], "mix down"],
      ["·"],
      [nm + "(", [1], "activation"],
      ["W₁x", [0], "spread out"],
      [")"],
    ]);
    const off = a.filter((q) => (state.ffn == "relu" ? q == 0 : Math.abs(q) < 0.12)).length;
    const N = drawNetwork(panel, rowValues(step.a), weights.A, v, a, weights.C, b, nm);
    const g = addHtml(
      panel,
      `<div class="nb"><span>12 neurons</span>${barsHtml(v, mx)}<span>after ${nm}</span>${barsHtml(a, mx, "var(--gate)")}<span>output</span>${barsHtml(b, Math.max(1, ...b.map(Math.abs)))}</div>`,
    );
    const r = [...g.children];
    addPlayer(
      panel,
      [
        `Spread the 8 numbers for “${me}” over 12 neurons. Each neuron adds them up with its own weights.`,
        `${nm} ${state.ffn == "relu" ? `sets every negative neuron to zero. ${off} of 12 are now zero.` : `shrinks the negative neurons to nearly nothing. ${off} of 12 now come out within 0.12 of zero.`}`,
        "Mix the 12 neurons back down to 8 numbers. Neurons at zero add nothing. That is the output.",
      ],
      (k) => {
        L(k);
        N(k);
        r.forEach((q, j) => (q.style.opacity = j >> 1 <= k || j % 2 == 0 ? 1 : 0.08));
      },
      2500,
    );
  },
  "output-head"(panel, step) {
    const z = rowValues(step.b);
    const o = z.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    const L = equation(panel, [
      ["score ="],
      ["h", [0], `row for “${sentenceWords()[state.row]}”`],
      ["·"],
      [state.tie == "tied" ? "E[word]" : "U[word]", [0], "that word’s row"],
    ]);
    L(0);
    addHtml(
      panel,
      `<p style="font-size:15px;margin-bottom:8px">How well each word fits after “${sentenceWords()[state.row]}”. Green is a good fit. Blue is a bad one, and the longer the worse. Showing the best six and the worst.</p>`,
    );
    const mx = Math.max(...z.map(Math.abs));
    addHtml(
      panel,
      wordBars(
        [...o.slice(0, 6), o[12]].map(([v, i]) => [
          ToyModel.VOC[i],
          Math.abs(v) / mx,
          formatSigned(v.toFixed(1)),
          v < 0 ? "var(--lo)" : "",
        ]),
      ),
    );
  },
  softmax(panel, step) {
    const z = rowValues(step.a);
    const top = z
      .map((v, i) => [v, i])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 7)
      .map((q) => q[1]);
    const L = equation(panel, [
      ["exp(", [1], "make positive"],
      ["z / T", [0, 1], "score / temperature"],
      [")"],
      ["/"],
      ["Σ exp(z / T)", [2], "total of all 13"],
    ]);
    const v = addHtml(panel, "<div></div>");
    const f = (k) => {
      L(k);
      const e = z.map((q) => Math.exp(q / state.T));
      const t = e.reduce((a, b) => a + b);
      const m = Math.max(...z.map(Math.abs));
      const em = Math.max(...e);
      const l = top.map((i) =>
        k == 0
          ? [
              ToyModel.VOC[i],
              Math.abs(z[i]) / m,
              formatSigned(z[i].toFixed(1)),
              z[i] < 0 ? "var(--lo)" : "var(--idle)",
            ]
          : k == 1
            ? [
                ToyModel.VOC[i],
                e[i] / em,
                e[i] >= 1e4 ? e[i].toExponential(0).replace("+", "") : e[i].toFixed(e[i] < 10 ? 1 : 0),
                "var(--gold)",
              ]
            : [ToyModel.VOC[i], e[i] / t, formatPercent(e[i] / t)],
      );
      if (!v.firstChild) {
        v.innerHTML = wordBars(l);
      } else {
        const c = v.firstChild.children;
        l.forEach(([, x, n, col], i) => {
          const b = c[i * 3 + 1].firstElementChild;
          b.style.width = x * 100 + "%";
          b.style.background = col || "var(--ok)";
          c[i * 3 + 2].textContent = n;
        });
      }
    };
    const pl = addPlayer(
      panel,
      [
        `The scores for what follows “${sentenceWords()[state.row]}”. Seven of 13 words shown.`,
        "Divide each score by the temperature, then raise e to that power. Everything becomes positive, and leads grow.",
        "Divide each by the total of all 13. Now they are chances that add up to 100%.",
      ],
      f,
      2400,
    );
    addSlider(
      panel,
      "Temperature",
      0.3,
      3,
      0.1,
      state.T,
      (x) => {
        state.T = x;
        pl.redo();
        drawHeader();
      },
      (x) => x.toFixed(1),
    );
    addHtml(
      panel,
      '<p style="font-size:15px">Low temperature makes it surer of its favorite. High temperature gives other words more of a chance.</p>',
    );
  },
  sampling(panel, step) {
    const z = rowValues(steps.find((q) => q.k == "soft").a);
    const e = z.map((q) => Math.exp(q / state.T));
    const t = e.reduce((a, b) => a + b);
    const p = e.map((q) => q / t);
    const top = p
      .map((v, i) => [v, i])
      .sort((a, b) => b[0] - a[0])
      .slice(0, 5);
    const w = sentenceWords()
      .slice(0, state.row + 1)
      .join(" ");
    addHtml(
      panel,
      `<p class="f" style="font-size:20px;font-weight:500;margin-bottom:12px">${w} <span class="pk" style="background:var(--c);border-radius:9px;padding:3px 10px">…</span></p>`,
    );
    const v = addHtml(panel, wordBars(top.map(([q, i]) => [ToyModel.VOC[i], q, formatPercent(q)])));
    const b = addHtml(panel, '<button class="btn" style="margin-top:14px">Pick a word</button>');
    const pk = panel.querySelector(".pk");
    let id = 0;
    stageCleanups.push(() => clearInterval(id));
    b.onclick = () => {
      clearInterval(id);
      let u = Math.random();
      let j = p.findIndex((q) => (u -= q) < 0);
      if (j < 0) {
        j = top[0][1];
      }
      let n = reducedMotion ? 0 : 9;
      const f = () => {
        pk.textContent = ToyModel.VOC[n > 0 ? top[n % 5][1] : j];
        if (n-- <= 0) {
          clearInterval(id);
        }
      };
      id = setInterval(f, 75);
      f();
    };
    addHtml(
      panel,
      `<p style="font-size:15px;margin-top:12px">Pick a few times. ${state.T != 1 ? `The temperature you set, ${state.T.toFixed(1)}, applies here too.` : "Raise the temperature in the softmax step to see more variety."}</p>`,
    );
  },
};

/* the MLP as a network, drawn with the real weights: x -> v -> after the activation -> output. Returns a function that shows it up to a phase */
function drawNetwork(p, x, A, v, a, C, b, nm) {
  const n = v.length;
  const pos = (c, i) => 240 + (i - (c - 1) / 2) * (c > 8 ? 26 : 36);
  const Y = [18, 92, 146, 222];
  const mesh = (f, F, t, y1, y2) => {
    const c = f.map((q, i) =>
      Array.from(
        {
          length: t,
        },
        (_, j) => q * F.d[i * t + j],
      ),
    );
    const m = Math.max(1e-6, ...c.flat().map(Math.abs));
    return c
      .map((r, i) =>
        r
          .map((q, j) => {
            const k = Math.abs(q) / m;
            return `<path d="M${pos(f.length, i)} ${y1}L${pos(t, j)} ${y2}" stroke="${q < 0 ? "var(--lo)" : "var(--hi)"}" stroke-width="${(0.6 + k * 4).toFixed(1)}" stroke-opacity="${(0.15 + k * 0.7).toFixed(2)}"/>`;
          })
          .join(""),
      )
      .join("");
  };
  const dots = (l, y) =>
    l
      .map(
        (q, i) =>
          `<circle cx="${pos(l.length, i)}" cy="${y}" r="10" stroke="var(--ink)" stroke-width="1.5" style="fill:${valueColor(cellTint(q))}"/>`,
      )
      .join("");
  const lab = (t, y) => `<text x="0" y="${y + 5}">${t}</text>`;
  const e = addHtml(
    p,
    `<div><svg class="net" viewBox="0 0 400 240" role="img" aria-label="A network that turns 8 numbers into ${n}, applies ${nm} to each, and turns them back into 8"><rect x="80" y="74" width="320" height="90" rx="14" fill="var(--panel)"/>${lab("8 in", Y[0])}${lab(n + " inside", Y[1])}${lab(nm, Y[2])}${lab("8 out", Y[3])}<g>${mesh(x, A, n, Y[0], Y[1])}${dots(v, Y[1])}</g><g>${v.map((_, i) => `<path d="M${pos(n, i)} ${Y[1] + 10}V${Y[2] - 10}" stroke="var(--gate)" stroke-width="4"/>`).join("")}${dots(a, Y[2])}</g><g>${mesh(a, C, 8, Y[2] + 10, Y[3])}${dots(b, Y[3])}</g>${dots(x, Y[0])}</svg><p class="cap">Every crossing line is a learned weight, and thicker lines carry more. The straight green lines are ${nm == "SwiGLU" ? "the gates, one per number. The table that makes the gates is not drawn." : "the activation. It has no weights and handles each number alone."}</p></div>`,
  );
  const g = [...e.querySelectorAll(".net g")];
  return (k) => g.forEach((q, i) => (q.style.opacity = i <= k ? 1 : 0.08));
}

const panelBelow = (h) => {
  const d = document.createElement("div");
  d.className = "how";
  h.after(d);
  return d;
};

/* the activation on its own: its curve, with this word's real numbers on it */
function drawActivationCurve(h, v, a, f, me, where = "the MLP") {
  const p = panelBelow(h);
  const nm = f == "silu" ? "SiLU" : OPTION_NAMES[f];
  const F = {
    relu: (x) => Math.max(0, x),
    gelu: (x) => x / (1 + Math.exp(-1.702 * x)),
    silu: (x) => x / (1 + Math.exp(-x)),
  }[f];
  const R = Math.max(3, ...v.map(Math.abs));
  const X = (x) => 200 + (x / R) * 185;
  const Y = (y) => 150 - (y / R) * 130;
  const every = R > 12 ? 5 : R > 5 ? 2 : 1;
  const ticks = [];
  for (let n = every; n < R * 0.98; n += every) {
    ticks.push(n);
  }
  const tickText = (x, y, anchor, n) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:13px">${formatSigned(n)}</text>`;
  const axes = `<path d="M8 150H392M200 12V156${ticks.map((n) => `M${X(n)} 146v8M${X(-n)} 146v8M196 ${Y(n)}h8`).join("")}" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2"/>${[0, ...ticks].map((n) => tickText(X(n), 184, "middle", n) + (n ? tickText(X(-n), 184, "middle", -n) + tickText(190, Y(n) + 5, "end", n) : "")).join("")}`;
  addHtml(p, `<h3>Inside ${where}: the ${nm} activation</h3>`);
  addHtml(
    p,
    `<svg viewBox="0 0 400 190" role="img" aria-label="The ${nm} curve with ${v.length} numbers on it">${axes}<path d="${Array.from(
      {
        length: 81,
      },
      (_, i) => {
        const x = -R + (i * R) / 40;
        return (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(F(x)).toFixed(1);
      },
    ).join(
      "",
    )}" fill="none" stroke="var(--gate)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${v.map((x, i) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(a[i]).toFixed(1)}" r="6.5" fill="${x < 0 ? "var(--lo)" : "var(--hi)"}" stroke="var(--ink)" stroke-width="1.5"/>`).join("")}</svg>`,
  );
  addHtml(
    p,
    `<p style="font-size:15px;margin-top:8px">Each dot is one of the ${v.length} ${f == "silu" ? "gate numbers" : "neurons"} for “${me}”. Read across for the number going in, and up for what comes out. ${
      {
        relu: "Everything left of the middle is flattened to exactly zero. Everything right of it passes unchanged.",
        gelu: "Large negative numbers come out near zero, small ones dip just below it, and large positive ones pass almost unchanged.",
        silu: "Large negative numbers nearly shut the gate, and large positive ones open it wide. The result is then multiplied with the values.",
      }[f]
    }</p>`,
  );
}

/* each expert is an MLP too: open the one this word relies on most */
function drawExpert(h, s, me) {
  const pr = rowValues(s.p);
  const e = pr.indexOf(Math.max(...pr));
  const x = rowValues(s.a);
  const gated = state.ffn == "swiglu";
  const A = weights["a" + e];
  const B = weights["b" + e];
  const nm = OPTION_NAMES[state.ffn];
  const by = (t) =>
    Array.from(
      {
        length: t.c,
      },
      (_, j) => x.reduce((q, z, i) => q + z * t.d[i * t.c + j], 0),
    );
  const u = by(B);
  const F = {
    relu: (z) => Math.max(0, z),
    gelu: (z) => z / (1 + Math.exp(-1.702 * z)),
    swiglu: (z) => z / (1 + Math.exp(-z)),
  }[state.ffn];
  const g = u.map(F);
  const v = gated ? by(A) : u;
  const m = gated ? v.map((q, j) => q * g[j]) : g;
  drawActivationCurve(h, u, g, gated ? "silu" : state.ffn, me, `expert ${e + 1}`);
  const p = panelBelow(h);
  addHtml(p, `<h3>Inside expert ${e + 1}: a small MLP with ${nm}</h3>`);
  addHtml(
    p,
    `<p style="font-size:15px;margin-bottom:10px">The expert “${me}” relies on most. All four are built like this, each with its own weights.</p>`,
  );
  drawNetwork(p, x, gated ? A : B, v, m, weights["c" + e], rowValues(s.ex[e]), nm)(2);
}

function morphBars(v, a, mx) {
  [...v.querySelectorAll(".bars i b")].forEach((b, i) => {
    const h = Math.max(1.5, Math.min(50, (Math.abs(a[i]) / mx) * 50));
    b.style.height = h + "%";
    b.style.top = (a[i] < 0 ? 50 : 50 - h) + "%";
    b.style.background = a[i] < 0 ? "var(--lo)" : "var(--hi)";
  });
}

/* gated feed-forward: each column is one neuron, read from top to bottom */
function animateGlu(h, v, g, a, m, b, me, x) {
  const L = equation(h, [
    ["W₂", [3], "mix down"],
    ["· ("],
    ["W<sub>v</sub>x", [0, 2], "values"],
    ["⊙", [2]],
    ["SiLU(W<sub>g</sub>x)", [1, 2], "gates"],
    [")"],
  ]);
  const mx = Math.max(1, ...v.map(Math.abs));
  const gm = Math.max(1, ...a.map(Math.abs));
  const mm = Math.max(1, ...m.map(Math.abs));
  const shut = (i) => Math.abs(a[i]) < 0.3;
  const ns = shut(0) ? 1 : 0;
  const S1 = a.filter((_, i) => shut(i)).length;
  const op =
    a
      .map((_, i) => i)
      .filter((i) => !shut(i))
      .sort((x, y) => Math.abs(m[y]) - Math.abs(m[x]))[0] ?? 0;
  const cl = a
    .map((_, i) => i)
    .filter(shut)
    .sort((x, y) => Math.abs(v[y]) - Math.abs(v[x]))[0];
  const N = drawNetwork(h, x, weights.A, v, m, weights.C, b, "SwiGLU");
  const q = addHtml(
    h,
    `<div class="nb"><span>12 values</span>${barsHtml(v, mx, "", {
      f: cl,
    })}<span>gates</span><div class="gt" style="display:flex;gap:4px;height:40px">${a.map((x, i) => `<i style="flex:1;border-radius:6px;background:var(--panel);position:relative;overflow:hidden;${i == cl ? "box-shadow:0 0 0 2px var(--ink)" : ""}"><b style="position:absolute;left:0;right:0;bottom:0;height:0;transition:height .6s var(--ease);background:var(--gate)" data-h="${Math.max(4, Math.min(100, (Math.max(0, x) / gm) * 100))}"></b></i>`).join("")}</div><span>passed on</span>${barsHtml(
      m,
      mm,
      "",
      {
        f: cl,
      },
    )}<span>output</span>${barsHtml(b, Math.max(1, ...b.map(Math.abs)))}</div>`,
  );
  const r = [...q.children];
  const gb = [...q.querySelectorAll(".gt b")];
  const n = (x) => formatSigned(x.toFixed(2));
  const ex =
    cl == null
      ? `For example ${n(v[op])} × ${n(a[op])} = ${n(m[op])}.`
      : `In the marked column, ${n(v[cl])} × ${n(a[cl])} = ${n(m[cl])}, so ${Math.abs(m[cl]) < 0.1 ? "almost nothing gets through" : "only a small part gets through" + (a[cl] < 0 ? ", with its sign flipped" : "")}.`;
  addPlayer(
    h,
    [
      `Turn the 8 numbers for “${me}” into 12 values it might pass on.`,
      `From the same row, make 12 gates. The taller the green bar, the more gets through. ${S1} of 12 are nearly shut.`,
      `Multiply each value by the gate below it. ${ex}`,
      "Mix what got through back down to 8 numbers. That is the output.",
    ],
    (k) => {
      L(k);
      N([0, 0, 1, 2][k]);
      r.forEach((e, j) => (e.style.opacity = j >> 1 <= k || j % 2 == 0 ? 1 : 0.08));
      gb.forEach((e) => (e.style.height = k >= 1 ? e.dataset.h + "%" : 0));
    },
    3000,
  );
}

/* mixture of experts: words are routed to two of four networks */
function animateExperts(h, s, me) {
  const w = sentenceWords();
  const n = state.row;
  const r = rowValues(s.r);
  const p = rowValues(s.p);
  const pk = s.top;
  const X = (i) => 33 + i * 66.8;
  const Xe = (i) => 50 + i * 100;
  const [e1, e2] = [...pk[n]].sort((a, b) => p[b] - p[a]);
  const cnt = [0, 1, 2, 3].map((e) => pk.filter((t) => t.includes(e)).length);
  const bz = [1, 2, 3, 4].filter((e) => cnt[e - 1] == Math.max(...cnt));
  const il = [1, 2, 3, 4].filter((e) => !cnt[e - 1]);
  const E = equation(h, [
    ["output ="],
    [formatPercent(p[e1]), [2, 3], "router"],
    ["× E" + (e1 + 1) + "(x)", [3], "its advice"],
    ["+"],
    [formatPercent(p[e2]), [2, 3], "router"],
    ["× E" + (e2 + 1) + "(x)", [3], "its advice"],
  ]);
  const g = addHtml(
    h,
    `<div><svg viewBox="0 0 400 262" role="img" aria-label="Words routed to experts"><g class="w"></g>${w.map((t, i) => `<g class="t" style="transition:opacity .4s"><rect x="${X(i) - 31}" y="4" width="62" height="32" rx="9" fill="${i == n ? "var(--ink)" : WORD_COLORS[i]}"/><text x="${X(i)}" y="25" text-anchor="middle" style="${i == n ? "fill:var(--on)" : ""}">${t}</text></g>`).join("")}<rect x="120" y="72" width="160" height="36" rx="11" fill="var(--norm)"/><text x="200" y="95" text-anchor="middle" style="font-size:16px">Router</text>${[0, 1, 2, 3].map((i) => `<g class="e" style="transition:opacity .4s"><rect x="${Xe(i) - 42}" y="178" width="84" height="48" rx="12" fill="var(--c)"/><text x="${Xe(i)}" y="200" text-anchor="middle" style="font-size:16px">Expert ${i + 1}</text><text x="${Xe(i)}" y="218" text-anchor="middle">${OPTION_NAMES[state.ffn]}</text><text class="n" x="${Xe(i)}" y="248" text-anchor="middle" style="font-size:15px"></text></g>`).join("")}</svg><div class="mxr" style="transition:opacity .4s"></div></div>`,
  );
  const T = [...g.querySelectorAll(".t")];
  const X2 = [...g.querySelectorAll(".e")];
  const wires = g.querySelector(".w");
  const mx = g.querySelector(".mxr");
  const big = Math.max(
    ...[e1, e2].flatMap((e) => rowValues(s.ex[e]).map((v) => Math.abs(v * p[e]))),
    ...rowValues(s.b).map(Math.abs),
    0.1,
  );
  const down = (i, e, c, t) =>
    `<path d="M200 108C200 150 ${Xe(e)} 134 ${Xe(e)} 178" fill="none" stroke="${c}" stroke-width="${t}" stroke-linecap="round"/>`;
  const up = (i, c) =>
    `<path d="M${X(i)} 36C${X(i)} 60 200 48 200 72" fill="none" stroke="${c}" stroke-width="4"/>`;
  addPlayer(
    h,
    [
      `Four experts, each a complete small feed-forward network with ${OPTION_NAMES[state.ffn]} inside. Sending every word through all of them would cost four times the work.`,
      `“${me}” goes to the router, which scores how well each expert suits it.`,
      `Only the best two are used: expert ${e1 + 1} and expert ${e2 + 1}. The percentages say how much each one’s advice will count.`,
      `Both experts give an answer. Expert ${e1 + 1}’s counts for ${formatPercent(p[e1])}, expert ${e2 + 1}’s for ${formatPercent(p[e2])}. Added together, that is the output for “${me}”.`,
      `All six words at once. Each used two experts, so half the work of using all four. ${bz.length == 4 ? "The load was even" : bz.length > 1 ? `Experts ${bz.join(" and ")} were the busiest` : `Expert ${bz[0]} was the busiest`}${il.length ? `, and expert${il.length > 1 ? "s" : ""} ${il.join(" and ")} had nothing to do` : ""}. Real models are trained to spread the load.`,
    ],
    (k) => {
      E(k);
      const A = k == 0 ? [] : k < 4 ? [n] : [0, 1, 2, 3, 4, 5];
      T.forEach((t, i) => (t.style.opacity = k == 0 || A.includes(i) ? 1 : 0.3));
      wires.innerHTML =
        k == 0
          ? ""
          : k == 1
            ? up(n, "var(--ink)") + [0, 1, 2, 3].map((e) => down(n, e, "var(--ink)", 1.5)).join("")
            : k < 4
              ? up(n, "var(--ink)") + [e1, e2].map((e) => down(n, e, "var(--ink)", 2 + p[e] * 12)).join("")
              : A.map(
                  (i) =>
                    up(i, i == n ? "var(--ink)" : WORD_COLORS[i]) +
                    pk[i]
                      .map(
                        (e, j) =>
                          `<g transform="translate(${(i - 2.5) * 4} 0)">${down(i, e, i == n ? "var(--ink)" : WORD_COLORS[i], 3.5)}</g>`,
                      )
                      .join(""),
                ).join("");
      X2.forEach((e, i) => {
        const used = k < 2 || (k < 4 ? pk[n].includes(i) : cnt[i] > 0);
        e.style.opacity = used ? 1 : 0.3;
        e.querySelector(".n").textContent =
          k == 0
            ? ""
            : k == 1
              ? "fit " + formatSigned(r[i].toFixed(1))
              : k < 4
                ? used
                  ? formatPercent(p[i])
                  : "not used"
                : cnt[i] + (cnt[i] == 1 ? " word" : " words");
      });
      mx.style.opacity = k >= 3 ? 1 : 0.12;
      if (!mx.firstChild) {
        mx.innerHTML = `<div class="nb"><span>expert ${e1 + 1}</span>${barsHtml(
          rowValues(s.ex[e1]).map((v) => v * p[e1]),
          big,
        )}<span>expert ${e2 + 1}</span>${barsHtml(
          rowValues(s.ex[e2]).map((v) => v * p[e2]),
          big,
        )}<span>output</span>${barsHtml(rowValues(s.b), big)}</div>`;
      }
    },
    3000,
  );
}

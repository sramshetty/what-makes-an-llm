/* The app: what is selected, training, and redrawing.
   state = { base: starting model, pos, norm, place, attn, range, ffn, tie, loop, nets: the design,
             off: removed steps, lvl: 'easy' or 'code', at: open step, row: followed word, head: open head,
             who: animal, cmp: animal to compare with, T: temperature, pass: loop pass } */

const $ = (i) => document.getElementById(i);
const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)").matches;
const escapeHtml = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");

let state = {
  base: "llama",
  ...STARTING_DESIGNS.llama,
  off: {},
  lvl: "easy",
  at: "tok",
  row: 5,
  head: 0,
  who: "cat",
  cmp: "",
  T: 1,
  pass: 1,
};

/* saved state may be old, partial or damaged: keep only what is valid */
function cleanState(v) {
  if (v && !v.loop) {
    v = {
      ...v,
      loop: "l1",
    };
  }
  if (v && !v.nets) {
    v = {
      ...v,
      nets: v.ffn == "moe" ? "moe" : "one",
      ffn: v.ffn == "moe" ? "swiglu" : v.ffn,
    };
  }
  if (!v || !STARTING_DESIGNS[v.base] || !DESIGN_KEYS.every((k) => OPTION_GROUPS[k][1].includes(v[k]))) {
    return state;
  }
  const n = (x, a, b, d) => (Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : d);
  const o = {
    ...state,
    lvl: v.lvl == "code" ? "code" : "easy",
    at: String(v.at),
    pass: Math.round(n(v.pass, 1, 3, 1)),
    row: Math.round(n(v.row, 0, 5, 5)),
    head: 0,
    T: n(v.T, 0.3, 3, 1),
    more: !!v.more,
    off:
      v.off && typeof v.off == "object"
        ? {
            ...v.off,
          }
        : {},
    who: ToyModel.PAIR[v.who] ? v.who : "cat",
    cmp: ToyModel.PAIR[v.cmp] ? v.cmp : "",
    base: v.base,
    wired: "",
    head0: "",
  };
  DESIGN_KEYS.forEach((k) => (o[k] = v[k]));
  return o;
}

try {
  const v = JSON.parse(localStorage.getItem("byo-llm2"));
  state = cleanState(v);
} catch {}

let weights = null;
let steps = [];
let compareSteps = null;
let buildCount = 0;
let weightsKey = "";
let keepStep = null;
const WORD_COUNT = 6;
const sentenceWords = () => ["The", state.who, "sat", "because", "it", "was"];
const designKey = () => DESIGN_KEYS.map((k) => state[k]).join();
const weightsCache = {};
const formatNumber = (v) => v.toLocaleString("en-US");
const formatSigned = (v) => String(v).replace("-", "−");
const formatPercent = (v) => (v > 0.995 ? "100%" : v > 0 && v < 0.01 ? "<1%" : Math.round(v * 100) + "%");
const sleep = (t) => new Promise((r) => setTimeout(r, t));

/* the weights in W belong to the design in wk; while a new design trains, nothing is redrawn from mismatched parts */
const weightsReady = () => weightsKey == designKey();

async function buildModel() {
  const k = designKey();
  const me = ++buildCount;
  const on = document.activeElement?.dataset?.set ? document.activeElement : null;
  const y = on?.getBoundingClientRect().top;
  if (!weightsCache[k] && PRETRAINED[k]) {
    weightsCache[k] = unpackWeights(state, PRETRAINED[k]);
  }
  if (!weightsCache[k]) {
    $("ans").textContent = "…";
    $("ans").className = "";
    $("why").textContent = "Training your version on nine short sentences";
    $("st").setAttribute("aria-busy", "true");
    document.querySelectorAll("#st [data-set]").forEach((b) => {
      const p = state[b.dataset.set] == b.dataset.val;
      if (p && b.getAttribute("aria-pressed") != "true") {
        b.parentElement.querySelector("em").textContent = "Retraining the toy with this choice…";
      }
      b.setAttribute("aria-pressed", p);
    });
    await sleep(30);
    let r;
    let t = performance.now();
    /* a few designs miss with one random start, so try another */
    for (const seed of [7, 11, 23, 42]) {
      const g = ToyModel.train({
        ...state,
        seed,
        off: {},
      });
      while (!(r = g.next()).done) {
        if (performance.now() - t > 20) {
          await sleep(0);
          t = performance.now();
          if (me != buildCount) {
            return;
          }
        }
      }
      if (state.range == "win" || r.value.L < 0.2) {
        break;
      }
    }
    weightsCache[k] = r.value.W;
  }
  if (me != buildCount) {
    return;
  }
  weights = weightsCache[k];
  weightsKey = k;
  $("st").removeAttribute("aria-busy");
  recompute();
  if (popupId == "tensor") {
    drawPopup();
  }
  /* keep the clicked option under the pointer when the panel above it changes height */
  if (on && !dialog.open) {
    const b = document.querySelector(`[data-set="${on.dataset.set}"][data-val="${on.dataset.val}"]`);
    if (b) {
      scrollBy(0, b.getBoundingClientRect().top - y);
    }
  }
}

/* redraw without losing keyboard focus */
function keepFocus(f) {
  const a = document.activeElement;
  const d = a?.dataset || {};
  const q = d.set
    ? `[data-set="${d.set}"][data-val="${d.val}"]`
    : ["go", "row", "head", "pull", "base", "who", "lvl", "step", "pass"]
        .filter((k) => d[k])
        .map((k) => `[data-${k}="${d[k]}"]`)[0] || (a?.id && a != document.body ? "#" + a.id : "");
  f();
  if (q && !dialog.open && !a.isConnected) {
    const b = document.querySelector(q);
    (b && !b.disabled ? b : document.querySelector('#st [data-step="1"]'))?.focus({
      preventScroll: true,
    });
  }
}

function unpackWeights(s, str) {
  const w = ToyModel.init(s);
  const a = str.split(",");
  let i = 0;
  for (const k in w) {
    for (let j = 0; j < w[k].d.length; j++) {
      w[k].d[j] = a[i++] / 1000;
    }
  }
  return w;
}

/* recompute everything for the current sentence */
function recompute() {
  if (weightsReady()) {
    keepFocus(drawAll);
  }
}

function drawAll() {
  const r = [];
  const ids = (w) => w.map((t) => ToyModel.VOC.indexOf(t));
  ToyModel.forward(state, weights, ids(sentenceWords()), r);
  if (state.cmp == state.who) {
    state.cmp = "";
  }
  compareSteps = null;
  if (state.cmp) {
    compareSteps = [];
    const w = sentenceWords();
    w[1] = state.cmp;
    ToyModel.forward(state, weights, ids(w), compareSteps);
  }
  const LP = ToyModel.loops(state);
  state.pass = Math.min(state.pass || 1, LP);
  const here = (q) => (q.lp ? q.lp == Math.max(2, state.pass) : !q.ps || q.ps == state.pass);
  compareSteps = compareSteps && compareSteps.filter(here);
  steps = [
    {
      k: "tok",
      id: "tokens",
    },
    ...r.filter(here),
  ];
  if (!steps.some((s) => s.k == state.at)) {
    state.at =
      state.at == "loop" ? "r2" : state.at == "pos" ? "attn" : steps.find((s) => s.id == "norm")?.k || "emb";
  }
  drawHeader();
  drawDiagram();
  drawStage();
}

const outputProbs = () => {
  const z = Array.from(steps.find((s) => s.k == "soft").a.d.slice(5 * 13, 6 * 13));
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp((v - m) / state.T));
  const t = e.reduce((a, b) => a + b);
  return e.map((v) => v / t);
};

function drawHeader() {
  if (!weightsReady()) {
    return;
  }
  const p = outputProbs();
  const i = p.indexOf(Math.max(...p));
  const right = ToyModel.PAIR[state.who];
  const pr = p[ToyModel.VOC.indexOf(right)];
  const ok = ToyModel.VOC[i] == right && pr > 0.5 && !state.off.attn;
  $("ans").textContent = ToyModel.VOC[i];
  $("ans").className = ok ? "" : "bad";
  $("why").textContent = state.off.attn
    ? "No word can look back at the animal now, so the answer is the same for all three."
    : ok
      ? `${formatPercent(pr)} sure.${state.cmp ? "" : " Swap the animal and watch which numbers change."}${state.range == "win" && ToyModel.loops(state) > 1 ? ` “was” cannot see “${state.who}” directly, so the loop has to relay it.` : ""}`
      : state.range == "win" && !Object.values(state.off).some(Boolean)
        ? `It can only see the last four words, itself included, so “${state.who}” is out of sight. This is a guess, ${formatPercent(p[i])} sure.`
        : ToyModel.VOC[i] == right
          ? `Right word, but only ${formatPercent(pr)} sure.`
          : `It should say “${right}”, but now gives that ${formatPercent(pr)}.`;
  const b = STARTING_DESIGNS[state.base];
  const ch = DESIGN_KEYS.filter((k) => state[k] != b[k]).map((k) =>
    k == "place"
      ? `norm ${OPTION_NAMES[state[k]].toLowerCase()}`
      : k == "nets"
        ? state.nets == "moe"
          ? "experts"
          : "one network"
        : k == "loop"
          ? state.loop == "l1"
            ? "no loop"
            : "block runs " + OPTION_NAMES[state.loop].toLowerCase()
          : k == "range"
            ? state.range == "win"
              ? "short window"
              : "full attention"
            : k == "pos" && state[k] == "nope"
              ? "no position"
              : k == "tie"
                ? `${OPTION_NAMES[state[k]].toLowerCase()} output table`
                : OPTION_NAMES[state[k]],
  );
  const of = steps.filter((s) => s.off).map((s) => "no " + stepName(s).toLowerCase());
  const all = [...ch, ...of, ...(state.T != 1 ? ["temperature " + state.T.toFixed(1)] : [])];
  $("base").innerHTML = Object.keys(REAL_MODELS)
    .map((k) => `<button data-base="${k}" aria-pressed="${k == state.base}">${REAL_MODELS[k].n}</button>`)
    .join("");
  $("chg").innerHTML =
    (all.length
      ? `Your version: ${all.join(", ")} <button class="ln" id="undo">Undo changes</button> `
      : "") + `<button class="ln" id="exp">Export as PyTorch</button>`;
  $("lvl").innerHTML = [
    ["easy", "Explanation"],
    ["code", "With code"],
  ]
    .map(([k, t]) => `<button data-lvl="${k}" aria-pressed="${k == state.lvl}">${t}</button>`)
    .join("");
  $("who").innerHTML = Object.keys(ToyModel.PAIR)
    .map((a) => `<button data-who="${a}" aria-pressed="${a == state.who}">${a}</button>`)
    .join("");
  try {
    localStorage.setItem("byo-llm2", JSON.stringify(state));
  } catch {}
}

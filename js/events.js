/* Clicks, keys, links, and starting the page. */

function goToStep(k, move) {
  state.at = k;
  state.wired = "";
  keepFocus(() => {
    drawHeader();
    drawDiagram();
    drawStage(move);
  }); /* a new step starts at its top */
  if (
    innerWidth <= 700
      ? move != 1 || $("st").getBoundingClientRect().top < 0
      : document.querySelector("main").getBoundingClientRect().top < -60
  ) {
    (innerWidth <= 700 ? $("st") : document.querySelector("main")).scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }
}

function setOption(k, v) {
  if (state[k] === v) {
    return;
  }
  state[k] = v;
  state.off = {};
  buildModel();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button,[role=button]");
  if (!b) {
    return;
  }
  const q = b.dataset;
  const refocus = (s) =>
    document.querySelector(s)?.focus({
      preventScroll: true,
    });
  if (q.pop) {
    openPopup(q.pop, b);
  } else if (q.go) {
    goToStep(q.go, 2);
    refocus(`[data-go="${q.go}"]`);
  }
  if (q.step) {
    const i = steps.findIndex((s) => s.k == state.at) + +q.step;
    if (steps[i]) {
      goToStep(steps[i].k, +q.step);
    } else {
      goToStep("tok", 2);
    }
  }
  if (q.row) {
    keepStep = +(document.querySelector("#st .scrub")?.value ?? 0);
    state.row = +q.row;
    drawStage();
    keepStep = null;
    refocus(`[data-row="${q.row}"]`);
  }
  if (q.head) {
    keepStep = +(document.querySelector("#st .scrub")?.value ?? 0);
    state.head = +q.head;
    drawStage();
    keepStep = null;
    refocus(`[data-head="${q.head}"]`);
  }
  if (q.set) {
    setOption(q.set, q.val);
    refocus(`[data-set="${q.set}"][data-val="${q.val}"]`);
  }
  if (q.pull) {
    toggleStep(q.pull);
  }
  if (q.who && q.who != state.who) {
    state.cmp = state.who;
    state.who = q.who;
    if (state.at == "tok") {
      state.at = "emb";
    }
    recompute();
    refocus(`[data-who="${q.who}"]`);
  }
  if (b.id == "hide") {
    state.cmp = "";
    recompute();
  }
  if (q.pass) {
    keepStep = +(document.querySelector("#st .scrub")?.value ?? 0);
    state.pass = +q.pass;
    recompute();
    keepStep = null;
  }
  if (q.base) {
    state = {
      ...state,
      ...STARTING_DESIGNS[q.base],
      base: q.base,
      off: {},
      T: 1,
      pass: 1,
    };
    buildModel();
  }
  if (q.lvl) {
    state.lvl = q.lvl;
    drawHeader();
    drawStage();
    refocus(`[data-lvl="${q.lvl}"]`);
  }
  if (q.tab) {
    popupOption = q.tab;
    drawPopup();
    refocus(`[data-tab="${popupOption}"]`);
  }
  if (b.id == "undo") {
    state = {
      ...state,
      ...STARTING_DESIGNS[state.base],
      off: {},
      T: 1,
    };
    buildModel();
    $("exp").focus({
      preventScroll: true,
    });
  }
  if (b.id == "copy-bibtex") {
    copyText(b, $("bibtex"));
  }
  if (b.id == "exp") {
    openExport(b);
  }
  if (b.id == "use" && b.ariaDisabled != "true") {
    setOption(MODULES[popupId].k, popupOption);
    b.ariaDisabled = "true";
    b.textContent = "In your model";
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.key == "Enter" || e.key == " ") && e.target.matches?.("g[role=button]")) {
    e.preventDefault();
    e.target.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
      }),
    );
  }
});

addEventListener("resize", pinStage);

document.addEventListener(
  "toggle",
  (e) => {
    if (e.target.id == "more") {
      state.more = e.target.open;
      pinStage();
    }
  },
  true,
);

function startApp(x) {
  state = cleanState(x);
  buildModel();
  const h = location.hash.slice(1);
  if (POPUPS.includes(h)) {
    openPopup(h);
  }
}

window.claude?.hot?.snapshot?.(() => state);

if (window.claude?.hot?.ready) {
  window.claude.hot.ready(startApp);
} else {
  startApp(window.claude?.hot?.data);
}

addEventListener("hashchange", () => {
  const h = location.hash.slice(1);
  if (POPUPS.includes(h)) {
    if (h != popupId) {
      openPopup(h);
    }
  } else if (dialog.open) {
    dialog.close();
  }
});

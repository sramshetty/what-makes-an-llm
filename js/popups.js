/* Opening, closing and drawing the pop-ups, and the PyTorch export. */

let popupId = null;
let popupOption = null;
let popupCleanups = [];
let popupOpener = null;
let popupBar = "";
const dialog = $("dlg");
const POPUPS = ["tokens", "tensor", "position", "norm-placement", "attention", "sampling"];

function openPopup(id, from) {
  if (!MODULES[id]) {
    return;
  }
  if (from) {
    popupOpener = from;
  }
  popupId = id;
  popupBar = "";
  const m = MODULES[id];
  popupOption = DESIGN_KEYS.includes(m.k) ? state[m.k] : id == "sampling" ? "topp" : Object.keys(m.o)[0];
  dialog.style.setProperty("--c", `var(--${m.c})`);
  $("dt").textContent = m.n;
  $("prev").style.display = $("next").style.display = "";
  showDialog(from);
  drawPopup();
  if (location.hash.slice(1) != id) {
    history.replaceState(null, "", "#" + id);
  }
}

function showDialog(from) {
  if (!dialog.open) {
    dialog.showModal();
    if (!reducedMotion) {
      const q = from?.getBoundingClientRect();
      const r = dialog.getBoundingClientRect();
      const dx = q ? q.left + q.width / 2 - r.left - r.width / 2 : 0;
      const dy = q ? q.top + q.height / 2 - r.top - r.height / 2 : 40;
      dialog.animate(
        [
          {
            transform: `translate(${dx}px,${dy}px) scale(.3,.15)`,
            opacity: 0.3,
          },
          {
            transform: "none",
            opacity: 1,
          },
        ],
        {
          duration: 320,
          easing: "cubic-bezier(.25,1.12,.45,1)",
        },
      );
    }
  }
  dialog.scrollTop = 0;
}

const clearPopup = () => {
  popupCleanups.forEach((f) => f());
  popupCleanups = [];
};

function drawPopup() {
  const m = MODULES[popupId];
  const o = m.o[popupOption];
  const ks = Object.keys(m.o);
  const sw = DESIGN_KEYS.includes(m.k);
  $("tabs").style.display = ks.length > 1 ? "" : "none";
  $("tabs").innerHTML = ks
    .map((k) => `<button data-tab="${k}" aria-pressed="${k == popupOption}">${o && m.o[k][0]}</button>`)
    .join("");
  document.querySelector(".cols").className = "cols";
  $("txt").innerHTML =
    `${ks.length > 1 ? `<h3>${o[0] == "None" ? "No position encoding" : o[0]}</h3>` : ""}<p>${o[2]}</p>${o[3] ? `<div class="eq">${o[3]}</div>` : ""}${sw ? `<button class="btn use" id="use" ${state[m.k] == popupOption ? 'aria-disabled="true"' : ""}>${state[m.k] == popupOption ? "In your model" : "Use in my model"}</button>` : ""}${o[4].length ? `<div><h3 style="font-size:17px">Papers</h3><ul>${o[4].map(paperLink).join("")}</ul></div>` : ""}`;
  clearPopup();
  const s = $("stage");
  s.innerHTML = "";
  const k = stageCleanups;
  const l = state.lvl;
  stageCleanups = popupCleanups;
  POPUP_DEMOS[popupId](s, popupOption);
  popupCleanups = stageCleanups;
  stageCleanups = k;
}

function openExport(from) {
  popupId = "export";
  popupOpener = from;
  clearPopup();
  dialog.style.setProperty("--c", "var(--out)");
  $("dt").textContent = "Export as PyTorch";
  $("prev").style.display = $("next").style.display = "none";
  $("tabs").style.display = "none";
  document.querySelector(".cols").className = "cols one";
  const t = pyFile(state, state.base);
  $("stage").innerHTML = '<pre style="max-height:52dvh"><code></code></pre>';
  $("stage").querySelector("code").textContent = t;
  $("txt").innerHTML =
    '<p>Your design as one file that runs with PyTorch 2.4 or newer. It starts untrained, at laptop size, and builds the pieces you chose. Steps you removed are put back.</p><button class="btn use" id="copy">Copy code</button>';
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(t);
      $("copy").textContent = "Copied";
    } catch {
      getSelection().selectAllChildren($("stage").querySelector("code"));
      $("copy").textContent = "Selected, press copy";
    }
  };
  showDialog(from);
}

$("close").onclick = () => dialog.close();

dialog.onclick = (e) => {
  if (e.target == dialog) {
    dialog.close();
  }
};

dialog.addEventListener("close", () => {
  if (dialog.open) {
    return;
  }
  clearPopup();
  $("stage").innerHTML = "";
  const p = popupId;
  popupId = null;
  history.replaceState(null, "", "#build");
  (popupOpener?.isConnected
    ? popupOpener
    : document.querySelector(`#st [data-pop="${p}"]`) ||
      document.querySelector(`[data-pop="${p}"]`) ||
      $("exp")
  )?.focus({
    preventScroll: true,
  });
});

const changePopup = (n) => openPopup(POPUPS[(POPUPS.indexOf(popupId) + n + POPUPS.length) % POPUPS.length]);
$("prev").onclick = () => changePopup(-1);
$("next").onclick = () => changePopup(1);

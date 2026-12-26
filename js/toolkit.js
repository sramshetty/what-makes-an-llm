/* Small building blocks: colors, sliders, chips and the step player. */

const addHtml = (p, h) => {
  p.insertAdjacentHTML("beforeend", h);
  return p.lastElementChild;
};

const mixColor = (v, a = "var(--c)") =>
  `color-mix(in srgb,${a} ${Math.round(100 * Math.min(1, Math.max(0, v)))}%,var(--panel))`;

const valueColor = (v) => mixColor(Math.abs(v), v < 0 ? "var(--lo)" : "var(--hi)");

const fakeRandom = (a, b = 0) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + 3) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

const vectorHtml = (n, f) =>
  `<div class="vec">${Array.from(
    {
      length: n,
    },
    (_, i) => `<i style="background:${valueColor(f(i))}"></i>`,
  ).join("")}</div>`;

let nextControlId = 0;

function addSlider(p, label, min, max, step, val, fn, show = (v) => v) {
  const id = "c" + nextControlId++;
  const e = addHtml(
    p,
    `<div class="ctl"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output for="${id}"></output></div>`,
  );
  const i = e.children[1];
  const go = () => {
    e.children[2].textContent = show(+i.value);
    fn(+i.value);
  };
  i.oninput = go;
  go();
  return i;
}

function addChips(p, arr, on, fn) {
  const e = addHtml(p, '<div class="toks"></div>');
  const go = (i) => {
    e.innerHTML = arr.map((t, j) => `<button class="tk" aria-pressed="${i == j}">${t}</button>`).join("");
    [...e.children].forEach(
      (b, j) =>
        (b.onclick = () => {
          go(j);
          fn(j);
          e.children[j].focus({
            preventScroll: true,
          });
        }),
    );
  };
  go(on);
  return e;
}

/* copy an element's text; if the browser refuses, select it instead */
async function copyText(button, element) {
  try {
    await navigator.clipboard.writeText(element.textContent);
    button.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(element);
    button.textContent = "Selected, press copy";
  }
}

/* step player: play button + scrubber + caption */
const PLAY_ICON = '<path d="M8 5l11 7-11 7z"/>';
const PAUSE_ICON = '<path d="M8 5v14M16 5v14" stroke-width="4"/>';

function addPlayer(p, caps, fn, ms = 1900) {
  const n = typeof caps == "function" ? caps.n : caps.length - 1;
  const cap = typeof caps == "function" ? caps : (i) => caps[i];
  const pop = !!p.closest("#dlg");
  const see = p.lastElementChild;
  const e = addHtml(
    p,
    `<div class="play"><button class="ic" aria-label="Play"><svg viewBox="0 0 24 24">${PLAY_ICON}</svg></button><input type="range" class="scrub" min="0" max="${n}" step="1" value="0" aria-label="Step"><p aria-live="polite"></p></div>`,
  );
  const [b, r, t] = e.children;
  let id = 0;
  let w = 0;
  let io = null;
  const go = (i) => {
    r.value = i;
    r.setAttribute("aria-valuetext", `Step ${i + 1} of ${n + 1}`);
    t.innerHTML = cap(i);
    fn(i);
  };
  const hold = () => {
    clearTimeout(w);
    io?.disconnect();
    io = null;
  };
  const stop = () => {
    hold();
    clearTimeout(id);
    id = 0;
    t.ariaLive = "polite";
    b.setAttribute("aria-label", "Play");
    b.firstElementChild.innerHTML = PLAY_ICON;
  };
  /* each step stays up long enough to read its caption */
  const next = () => {
    if (+r.value >= n) {
      return stop();
    }
    id = setTimeout(
      () => {
        go(+r.value + 1);
        next();
      },
      Math.max(ms, 600 + t.textContent.split(" ").length * 230),
    );
  };
  const play = (now) => {
    hold();
    t.ariaLive = "off";
    b.setAttribute("aria-label", "Pause");
    b.firstElementChild.innerHTML = PAUSE_ICON;
    if (+r.value >= n) {
      go(0);
    } else if (now) {
      go(+r.value + 1);
    }
    next();
  };
  b.onclick = () => (id ? stop() : play(true));
  r.oninput = () => {
    stop();
    go(+r.value);
  };
  r.onpointerdown = stop;
  const from = pop ? null : keepStep;
  if (!pop) {
    keepStep = null;
  }
  go(from == null ? 0 : Math.min(from, n));
  /* reserve room for the longest caption, so nothing below moves while it plays */
  const fit = () => {
    if (!t.isConnected) {
      return;
    }
    const g = addHtml(
      e,
      `<p aria-hidden="true" style="position:absolute;visibility:hidden;min-height:0;width:${t.offsetWidth}px"></p>`,
    );
    let m = 0;
    for (let i = 0; i <= n; i++) {
      g.innerHTML = cap(i);
      m = Math.max(m, g.offsetHeight);
    }
    g.remove();
    t.style.minHeight = m + "px";
  };
  const end = () => {
    stop();
    removeEventListener("resize", fit);
  };
  fit();
  document.fonts?.ready.then(() => {
    fit();
    pinStage();
  });
  addEventListener("resize", fit);
  (pop ? popupCleanups : stageCleanups).push(end);
  /* start by itself once the picture is on screen */
  if (!reducedMotion && from == null) {
    io = new IntersectionObserver(
      (q) => {
        if (q.some((x) => x.isIntersecting)) {
          io?.disconnect();
          io = null;
          w = setTimeout(play, 700);
        }
      },
      {
        threshold: 0.35,
      },
    );
    io.observe(see || e);
  }
  return {
    go,
    redo: () => fn(+r.value),
    stop,
    end,
  };
}

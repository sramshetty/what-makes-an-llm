/* The animations inside the pop-ups: POPUP_DEMOS[id](panel, option). */

const TOKENIZER_EXAMPLES = [
  {
    s: "The cat sat because it",
    by: [84, 104, 101, 32, 99, 97, 116, 32, 115, 97, 116, 32, 98, 101, 99, 97, 117, 115, 101, 32, 105, 116],
    lab: [
      "T",
      "h",
      "e",
      " ",
      "c",
      "a",
      "t",
      " ",
      "s",
      "a",
      "t",
      " ",
      "b",
      "e",
      "c",
      "a",
      "u",
      "s",
      "e",
      " ",
      "i",
      "t",
    ],
    merges: [
      {
        c: [2],
        r: 258,
      },
      {
        c: [8],
        r: 264,
      },
      {
        c: [6, 10],
        r: 265,
      },
      {
        c: [4],
        r: 269,
      },
      {
        c: [21],
        r: 270,
      },
      {
        c: [12],
        r: 275,
      },
      {
        c: [13],
        r: 307,
      },
      {
        c: [18],
        r: 325,
      },
      {
        c: [20],
        r: 340,
      },
      {
        c: [1],
        r: 464,
      },
      {
        c: [16],
        r: 559,
      },
      {
        c: [14],
        r: 639,
      },
      {
        c: [17],
        r: 682,
      },
      {
        c: [15],
        r: 780,
      },
      {
        c: [9],
        r: 3332,
      },
      {
        c: [5],
        r: 3797,
      },
    ],
    T: [
      {
        a: 0,
        b: 3,
        id: 464,
      },
      {
        a: 3,
        b: 7,
        id: 3797,
      },
      {
        a: 7,
        b: 11,
        id: 3332,
      },
      {
        a: 11,
        b: 19,
        id: 780,
      },
      {
        a: 19,
        b: 22,
        id: 340,
      },
    ],
  },
  {
    s: "Unbelievable tokenization!",
    by: [
      85, 110, 98, 101, 108, 105, 101, 118, 97, 98, 108, 101, 32, 116, 111, 107, 101, 110, 105, 122, 97, 116,
      105, 111, 110, 33,
    ],
    lab: [
      "U",
      "n",
      "b",
      "e",
      "l",
      "i",
      "e",
      "v",
      "a",
      "b",
      "l",
      "e",
      " ",
      "t",
      "o",
      "k",
      "e",
      "n",
      "i",
      "z",
      "a",
      "t",
      "i",
      "o",
      "n",
      "!",
    ],
    merges: [
      {
        c: [13],
        r: 256,
      },
      {
        c: [24],
        r: 261,
      },
      {
        c: [21],
        r: 265,
      },
      {
        c: [17],
        r: 268,
      },
      {
        c: [14],
        r: 284,
      },
      {
        c: [11],
        r: 293,
      },
      {
        c: [23],
        r: 295,
      },
      {
        c: [22],
        r: 341,
      },
      {
        c: [9],
        r: 397,
      },
      {
        c: [4],
        r: 417,
      },
      {
        c: [6],
        r: 494,
      },
      {
        c: [19],
        r: 528,
      },
      {
        c: [10],
        r: 540,
      },
      {
        c: [20],
        r: 1634,
      },
      {
        c: [1],
        r: 3118,
      },
      {
        c: [16],
        r: 3464,
      },
      {
        c: [3],
        r: 6667,
      },
      {
        c: [7],
        r: 11203,
      },
      {
        c: [15],
        r: 11241,
      },
    ],
    T: [
      {
        a: 0,
        b: 2,
        id: 3118,
      },
      {
        a: 2,
        b: 5,
        id: 6667,
      },
      {
        a: 5,
        b: 8,
        id: 11203,
      },
      {
        a: 8,
        b: 12,
        id: 540,
      },
      {
        a: 12,
        b: 18,
        id: 11241,
      },
      {
        a: 18,
        b: 25,
        id: 1634,
      },
      {
        a: 25,
        b: 26,
        id: 0,
      },
    ],
  },
  {
    s: "naïve café 🙂",
    by: [110, 97, 195, 175, 118, 101, 32, 99, 97, 102, 195, 169, 32, 240, 159, 153, 130],
    lab: ["n", "a", "c3", "af", "v", "e", " ", "c", "a", "f", "c3", "a9", " ", "f0", "9f", "99", "82"],
    merges: [
      {
        c: [7],
        r: 269,
      },
      {
        c: [5],
        r: 303,
      },
      {
        c: [8],
        r: 1275,
      },
      {
        c: [1],
        r: 2616,
      },
      {
        c: [11],
        r: 2634,
      },
      {
        c: [14],
        r: 8582,
      },
      {
        c: [13],
        r: 12520,
      },
      {
        c: [9],
        r: 19945,
      },
      {
        c: [16],
        r: 25081,
      },
      {
        c: [3],
        r: 26884,
      },
      {
        c: [15],
        r: 32485,
      },
      {
        c: [4],
        r: 38776,
      },
      {
        c: [10],
        r: 40304,
      },
    ],
    T: [
      {
        a: 0,
        b: 2,
        id: 2616,
      },
      {
        a: 2,
        b: 6,
        id: 38776,
      },
      {
        a: 6,
        b: 12,
        id: 40304,
      },
      {
        a: 12,
        b: 17,
        id: 32485,
      },
    ],
  },
];

const WORD_COLORS = [1, 2, 3, 4, 5, 6, 7].map((i) => `var(--w${i})`);

const POPUP_DEMOS = {
  tokens(panel, option) {
    if (option == "bytes") {
      return byteDemo(panel);
    }
    let k = 0;
    const pick = addHtml(panel, "<div></div>");
    const box = addHtml(panel, '<div class="view" style="min-height:250px;padding-top:16px"></div>');
    let pl = null;
    const show = () => {
      if (pl) {
        pl.end();
      }
      [...panel.querySelectorAll(".play")].forEach((e) => e.remove());
      const t = TOKENIZER_EXAMPLES[k];
      const n = t.by.length;
      box.innerHTML = `<div style="display:flex;flex-wrap:wrap;align-content:start;row-gap:10px">${t.lab.map((l) => `<span class="f" style="transition:margin .35s var(--ease),border-radius .35s,background .35s;font-size:18px;font-weight:500;line-height:44px;height:44px;text-align:center;min-width:19px;padding:0 3px">${l == " " ? "·" : l}</span>`).join("")}</div><p style="margin:18px 0 8px"><span class="big"></span> <span class="w"></span></p><div class="toks ids"></div>`;
      const ch = [...box.firstChild.children];
      const big = box.querySelector(".big");
      const w = box.querySelector(".w");
      const ids = box.querySelector(".ids");
      const paint = (cut) => {
        let c = -1;
        const st = ch.map((_, i) => {
          if (cut.has(i)) {
            c++;
          }
          return c;
        });
        ch.forEach((e, i) => {
          const a = cut.has(i);
          const z = i == n - 1 || cut.has(i + 1);
          const l = a ? 10 : 0;
          const r = z ? 10 : 0;
          e.style.background =
            WORD_COLORS[(option == "bytes" ? i : [...cut].filter((x) => x <= i).pop()) % 7];
          e.style.borderRadius = `${l}px ${r}px ${r}px ${l}px`;
          e.style.marginRight = z ? "5px" : "0";
        });
        big.textContent = cut.size;
        w.textContent = cut.size == 1 ? "token" : "tokens";
      };
      const cap = (i) =>
        i == 0
          ? "Start with single bytes; the dot marks a space. Then replay the learned merges, earliest first. A lower ID was learned earlier."
          : i <= t.merges.length
            ? `Merge ${i} makes piece ${formatNumber(t.merges[i - 1].r)}.`
            : "No learned merge applies anymore. Each piece is swapped for its ID.";
      cap.n = t.merges.length + 1;
      pl = addPlayer(
        panel,
        cap,
        (i) => {
          const cut = new Set(ch.keys());
          t.merges.slice(0, i).forEach((m) => m.c.forEach((c) => cut.delete(c)));
          paint(cut);
          ids.style.visibility = i > t.merges.length ? "" : "hidden";
          if (!ids.firstChild) {
            ids.innerHTML = t.T.map(
              (x) =>
                `<span class="tk" style="background:${WORD_COLORS[x.a % 7]}">${formatNumber(x.id).replace(",", "")}</span>`,
            ).join("");
          }
        },
        900,
      );
      const row0 = box.firstChild;
      row0.style.minHeight = row0.offsetHeight + "px";
    };
    addChips(
      pick,
      TOKENIZER_EXAMPLES.map((t) => t.s),
      0,
      (i) => {
        k = i;
        show();
      },
    );
    show();
    if (option == "bpe") {
      addHtml(panel, '<p class="hint">Real merges and IDs from GPT-2’s vocabulary.</p>');
    }
  },
  position(panel, option) {
    if (option == "rope") {
      const th = [1, 0.45, 0.2, 0.09];
      let p = 1;
      let k = 3;
      const ord = (n) => n + (["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || "th");
      const g = addHtml(
        panel,
        `<div class="view"><p style="margin-bottom:10px">“it” looks back at “${state.who}”. Each word brings a list of numbers, taken two at a time. Every pair is drawn as one arrow, in that word’s color.</p><div class="sent toks" style="align-items:start;min-height:62px;margin-bottom:12px"></div><svg viewBox="0 14 400 124" role="img" aria-label="Rotating query and key pairs">${th.map((t, i) => `<g transform="translate(${50 + i * 100} 62)"><circle r="42" fill="var(--panel)"/><path class="arc" fill="var(--c)"/><g class="k"><path d="M0 0H36" stroke="var(--hi)" stroke-width="6" stroke-linecap="round"/></g><g class="q"><path d="M0 0H36" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/></g><text y="68" text-anchor="middle">pair ${i + 1}</text></g>`).join("")}</svg><p class="f big" style="font-size:22px;text-align:center;margin-top:12px"></p><p class="mean" style="text-align:center;min-height:3.1em;margin-top:6px"></p></div>`,
      );
      const go = () => {
        g.querySelectorAll("g[transform^=translate]").forEach((e, i) => {
          const a = (p + k) * th[i];
          const b = p * th[i];
          const q = e.querySelector(".q");
          const kk = e.querySelector(".k");
          q.setAttribute("transform", `rotate(${-a * 57.3})`);
          kk.setAttribute("transform", `rotate(${-b * 57.3})`);
          const df = (k * th[i]) % (2 * Math.PI);
          const r = 24;
          const A = [r * Math.cos(b), -r * Math.sin(b)];
          const B = [r * Math.cos(b + df), -r * Math.sin(b + df)];
          e.querySelector(".arc").setAttribute(
            "d",
            k ? `M0 0L${A}A${r} ${r} 0 ${df > Math.PI ? 1 : 0} 0 ${B}Z` : "",
          );
        });
        const m = th.reduce((a, t) => a + Math.cos(k * t), 0) / 4;
        const pill = (t, n, bg, fg) =>
          `<div style="text-align:center"><span class="tk" style="display:block;background:${bg};color:${fg}">${t}</span><span class="hint">${n}</span></div>`;
        const gap = (n, t) =>
          n > 0
            ? `<span style="font-size:15px;line-height:34px;color:var(--soft)">${n} word${n > 1 ? "s" : ""} ${t}</span>`
            : "";
        g.querySelector(".sent").innerHTML =
          gap(p, "before") +
          (k
            ? pill(state.who, `key, ${ord(p + 1)} word`, "var(--hi)", "var(--ink)") + gap(k - 1, "between")
            : "") +
          pill("it", `query, ${ord(p + k + 1)} word`, "var(--ink)", "var(--on)");
        g.querySelector(".big").textContent = `Match from rotation: ${formatSigned(m.toFixed(2))}`;
        g.querySelector(".mean").textContent = !k
          ? "“it” is compared with itself. There is no distance, so the arrows overlap and the match is full."
          : m > 0.6
            ? `The arrows still mostly line up, so being ${k} apart barely weakens the match.`
            : m > 0.15
              ? `Some arrows have turned apart, so being ${k} apart weakens the match.`
              : `The arrows mostly disagree, so at ${k} apart rotation leaves little or no match.`;
      };
      addSlider(panel, "Move both words", 0, 40, 1, 1, (x) => {
        p = x;
        go();
      });
      addSlider(panel, "Distance between", 0, 20, 1, 3, (x) => {
        k = x;
        go();
      });
      addHtml(
        panel,
        '<p style="margin-top:12px">Move both words along the sentence: every arrow spins, but the shaded gaps and the match stay the same. Then change the distance.</p><p style="margin-top:10px">To show position alone, both words start with identical arrows here. In a real model the starting arrows come from the words themselves, so the attention score mixes what the words are with how far apart they are.</p>',
      );
      return;
    }
    if (option == "alibi") {
      let h = 2;
      const N = 8;
      const g = addHtml(
        panel,
        `<div class="view"><div class="mx" style="grid-template-columns:repeat(${N},minmax(0,1fr))">${'<span class="c"></span>'.repeat(N * N)}</div></div>`,
      );
      const c = [...g.querySelectorAll(".c")];
      addSlider(
        panel,
        "Head",
        1,
        8,
        1,
        3,
        (x) => {
          h = x;
          const m = 2 ** -h;
          c.forEach((e, i) => {
            const r = (i / N) | 0;
            const q = i % N;
            e.textContent = q > r ? "" : (r - q) * m ? "−" + ((r - q) * m).toFixed(m < 0.1 ? 2 : 1) : "0";
            e.style.background = q > r ? "transparent" : mixColor(1 - ((r - q) * m) / 2.2);
          });
        },
        (x) => x + " of 8",
      );
      addHtml(
        panel,
        '<p style="margin-top:12px">Each row is a token looking back. Zero means no penalty. Slide through the heads: head 1 barely looks past its neighbors, while head 8 hardly notices distance.</p>',
      );
      return;
    }
    if (option == "rel") {
      const N = 8;
      const F = [
        (d) => 1.4 * Math.exp(-((d - 1) ** 2) / 0.5) - 0.35,
        (d) => 0.9 - 0.32 * d,
        (d) => 1.5 * Math.exp(-((d - 3) ** 2) / 1.2) - 0.4,
        (d) => (d == 0 ? -1.1 : 0.25 + 0.09 * d),
      ];
      const g = addHtml(
        panel,
        `<div class="view"><div class="mx" style="grid-template-columns:repeat(${N},minmax(0,1fr))">${'<span class="c"></span>'.repeat(N * N)}</div></div>`,
      );
      const c = [...g.querySelectorAll(".c")];
      addSlider(
        panel,
        "Head",
        1,
        4,
        1,
        1,
        (x) =>
          c.forEach((e, i) => {
            const r = (i / N) | 0;
            const q = i % N;
            const b = F[x - 1](r - q);
            e.textContent = q > r ? "" : (b >= 0 ? "+" : "−") + Math.abs(b).toFixed(1);
            e.style.background = q > r ? "transparent" : valueColor(b / 1.5);
          }),
        (x) => x + " of 4",
      );
      addHtml(
        panel,
        '<p style="margin-top:12px">Each row is a token looking back. Pink raises the match, blue lowers it. Head 1 prefers the previous token and head 3 one that is three back: patterns that ALiBi cannot learn. In the real model the numbers also shift with the token doing the looking.</p><p class="hint">Made-up values, to show the kind of pattern a head can learn.</p>',
      );
      return;
    }
    if (option == "nope") {
      const N = 8;
      const g = addHtml(
        panel,
        `<div class="view"><div class="mx" style="grid-template-columns:repeat(${N},minmax(0,1fr))">${Array.from(
          {
            length: N * N,
          },
          (_, i) => `<span class="c" style="background:var(--panel)"></span>`,
        ).join("")}</div></div>`,
      );
      const c = [...g.querySelectorAll(".c")];
      const cap = (i) =>
        i
          ? `Token ${i} can see ${i} token${i > 1 ? "s" : ""}, so an even spread gives each ${i == 1 ? "all" : "1/" + i} of its attention. That number alone hints at its position.`
          : "No position signal is added anywhere. The causal mask is all there is.";
      cap.n = N;
      addPlayer(
        panel,
        cap,
        (k) =>
          c.forEach((e, i) => {
            const r = ((i / N) | 0) + 1;
            const on = i % N < r;
            e.style.background = on ? (r == k ? "var(--c)" : "var(--panel)") : "transparent";
            e.textContent = on && r == k ? (r == 1 ? "1" : "1/" + r) : "";
          }),
        1100,
      );
      return;
    }
    const n = 24;
    const sin = option == "sin";
    const f = (p, i) =>
      sin
        ? (i % 2 ? Math.cos : Math.sin)(p / 10000 ** ((2 * (i >> 1)) / n))
        : 0.75 * Math.sin(p * (0.12 + 0.1 * Math.abs(fakeRandom(i, 9))) + 6 * fakeRandom(i, 4)) +
          0.25 * fakeRandom(p, i);
    const N = 20;
    const g = addHtml(
      panel,
      `<div class="view"><p class="hint" style="margin-bottom:6px">${sin ? "Fixed" : "Trained"} position table: one row per position</p><div class="tb" style="display:grid;gap:2px">${Array.from(
        {
          length: N,
        },
        (_, p) =>
          `<div class="vec" style="gap:2px;transition:opacity .2s">${Array.from(
            {
              length: n,
            },
            (_, i) => `<i style="height:9px;border-radius:3px;background:${valueColor(f(p, i))}"></i>`,
          ).join("")}</div>`,
      ).join("")}</div><div class="sm" style="margin-top:14px"></div></div>`,
    );
    const rows = [...g.querySelector(".tb").children];
    const sm = g.querySelector(".sm");
    addSlider(panel, "Position", 0, 24, 1, 3, (p) => {
      rows.forEach((r, i) => (r.style.opacity = i == p ? 1 : 0.35));
      const G = (l, h) =>
        `<div class="row" style="grid-template-columns:86px minmax(0,1fr)"><span>${l}</span>${h}</div>`;
      const ok = sin || p < N;
      sm.innerHTML =
        G(
          "Token",
          vectorHtml(n, (i) => fakeRandom(7, i) * 0.8),
        ) +
        G("+ position", ok ? vectorHtml(n, (i) => f(p, i)) : "<b>No row for this position</b>") +
        G(
          "= input",
          ok ? vectorHtml(n, (i) => (fakeRandom(7, i) * 0.8 + f(p, i)) / 1.5) : "<b>The model stops here</b>",
        );
    });
    addHtml(
      panel,
      `<p style="margin-top:12px">${sin ? "The left columns flicker quickly, the right ones barely change. Positions past the drawn table still work, because the formula never runs out." : "Slide past 19. This toy table has 20 rows, and there is nothing to look up beyond the last one."}</p>`,
    );
  },
  "norm-placement"(panel, option) {
    const pre = option != "post";
    const y = 78;
    const B = (x, yy, t, c, w = 52) =>
      `<rect x="${x - w / 2}" y="${yy - 15}" width="${w}" height="30" rx="9" fill="${c}"/><text x="${x}" y="${yy + 5}" text-anchor="middle">${t}</text>`;
    const L = [0, 1]
      .map((i) => {
        const o = 20 + i * 190;
        const z = 150;
        return `<path d="M${o} ${y}V${z}H${o + 130}V${y}" fill="none" stroke="var(--ink)" stroke-width="3" opacity=".35"/>${option == "post" ? B(o + 66, z, i ? "FFN" : "Attn", i ? "var(--ffn)" : "var(--attn)") + `<g class="hit">${B(o + 162, y, "norm", "var(--norm)", 46)}</g>` : option == "pre" ? B(o + 34, z, "norm", "var(--norm)") + B(o + 96, z, i ? "FFN" : "Attn", i ? "var(--ffn)" : "var(--attn)") : B(o + 16, z, "norm", "var(--norm)", 40) + B(o + 65, z, i ? "FFN" : "Attn", i ? "var(--ffn)" : "var(--attn)", 42) + B(o + 114, z, "norm", "var(--norm)", 40)}<circle cx="${o + 130}" cy="${y}" r="11" fill="var(--ink)"/><path d="M${o + 124} ${y}h12M${o + 130} ${y - 6}v12" stroke="var(--on)" stroke-width="3"/>`;
      })
      .join("");
    addHtml(
      panel,
      `<div class="view"><svg viewBox="0 0 400 200" role="img" aria-label="Main path and sublayers"><path d="M0 ${y}H400" stroke="var(--ink)" stroke-width="7"/><text x="4" y="36">Main path</text>${L}<circle class="dot" r="9" cy="${y}" cx="0" fill="var(--hi)" stroke="var(--panel)" stroke-width="3"/></svg><p class="f big" style="font-size:20px;margin-top:8px"></p></div>`,
    );
    const dot = panel.querySelector(".dot");
    const t = panel.querySelector(".big");
    if (reducedMotion) {
      t.textContent = pre ? "Main path: never rescaled" : "Main path: rescaled after every sublayer";
    } else {
      let on = 1;
      let t0 = 0;
      stageCleanups.push(() => (on = 0));
      const f = (q) => {
        if (!on) {
          return;
        }
        t0 = t0 || q;
        const x = ((q - t0) / 9) % 470;
        dot.setAttribute("cx", Math.min(x, 400));
        const n = pre ? 0 : (x > 182) + (x > 372);
        t.textContent = `Times rescaled on the main path: ${n}`;
        requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }
    addHtml(
      panel,
      `<p style="margin-top:12px">${pre ? "The dot is the running signal. It passes both sublayers and only ever has things added to it." : "The dot has to pass through a norm after every sublayer. Over dozens of layers those rescalings pile up, for gradients too."}</p>`,
    );
  },
  attention(panel, option) {
    const body = addHtml(panel, "<div></div>");
    const heads = () => {
      const n = 8;
      const X = (i) => 25 + i * 50;
      const G = {
        mha: (i) => i,
        gqa: (i) => ((i >> 1) << 1) + 0.5,
        mqa: () => 3.5,
        mla: () => 3.5,
      };
      const cnt = {
        mha: 16,
        gqa: 8,
        mqa: 2,
        mla: 2.875,
      };
      const t = G[option];
      body.innerHTML = `<svg viewBox="0 0 400 230" role="img" aria-label="Query heads linked to key and value heads">${Array.from(
        {
          length: n,
        },
        (_, i) =>
          `<path class="ln" stroke="${option == "mla" ? "var(--loop)" : "var(--ink)"}" ${option == "mla" ? 'stroke-dasharray="5 5"' : ""} stroke-width="3" fill="none"/>`,
      ).join("")}${
        option == "mla"
          ? `<rect x="100" y="146" width="200" height="40" rx="12" fill="var(--pos)"/><text x="200" y="171" text-anchor="middle">cached latent</text>`
          : Array.from(
              {
                length: n,
              },
              (_, i) =>
                `<g class="kv"><rect x="-20" y="146" width="40" height="40" rx="11" fill="var(--tok)"/><text y="171" text-anchor="middle">KV</text></g>`,
            ).join("")
      }${Array.from(
        {
          length: n,
        },
        (_, i) =>
          `<circle cx="${X(i)}" cy="36" r="20" fill="${WORD_COLORS[i % 7]}"/><text x="${X(i)}" y="41" text-anchor="middle">Q${i + 1}</text>`,
      ).join("")}<text x="200" y="218" text-anchor="middle">${
        option == "mla"
          ? "every head rebuilds its own K and V from it"
          : {
              mha: "8 key/value heads for 8 queries",
              gqa: "group size 2: 4 key/value heads for 8 queries",
              mqa: "1 key/value head for 8 queries",
            }[option]
      }</text></svg><p style="margin:8px 0 8px">KV cache per token</p>${["mha", "gqa", "mqa", "mla"].map((k) => `<div class="row" style="grid-template-columns:86px minmax(0,1fr) 44px;${k == option ? "font-weight:700" : ""}"><span style="line-height:1.25">${MODULES.attention.o[k][0]}${k == "gqa" ? '<span class="hint" style="display:block;font-weight:400">group size 2</span>' : ""}</span><div><div class="hb" style="width:${popupBar ? (cnt[k] / 16) * 100 : 0}%;background:${k == (popupBar || option) ? "var(--hi)" : "var(--panel)"}" data-k="${k}" data-w="${(cnt[k] / 16) * 100}"></div></div><span>${k == "mha" ? "100%" : k == "gqa" ? "50%" : k == "mqa" ? "13%" : "18%"}</span></div>`).join("")}<p class="hint">Toy setup: 8 heads of 64, a GQA group size of 2 (two queries share one key/value head), an MLA latent of 160 plus 24 for RoPE. Real models vary the group and latent sizes.</p>`;
      const kv = [...body.querySelectorAll(".kv")];
      const ln = [...body.querySelectorAll(".ln")];
      let on = 1;
      stageCleanups.push(() => (on = 0));
      const pos = (p) => {
        for (let i = 0; i < n; i++) {
          const x = X(i) + (X(t(i)) - X(i)) * p;
          if (kv[i]) {
            kv[i].setAttribute("transform", `translate(${x})`);
          }
          ln[i].setAttribute(
            "d",
            `M${X(i)} 56C${X(i)} 96 ${option == "mla" ? 120 + i * 23 : x} 106 ${option == "mla" ? 120 + i * 23 : x} 146`,
          );
        }
      };
      const T0 = performance.now() + 500;
      const f = (q) => {
        if (!on) {
          return;
        }
        const p = reducedMotion ? 1 : Math.min(1, Math.max(0, (q - T0) / 900));
        pos(p * p * (3 - 2 * p));
        if (p < 1) {
          requestAnimationFrame(f);
        }
      };
      pos(reducedMotion ? 1 : 0);
      if (!reducedMotion) {
        requestAnimationFrame(f);
      }
      const w = setTimeout(
        () =>
          body.querySelectorAll(".hb").forEach((e) => {
            e.style.width = e.dataset.w + "%";
            e.style.background = e.dataset.k == option ? "var(--hi)" : "var(--panel)";
          }),
        60,
      );
      popupBar = option;
      stageCleanups.push(() => clearTimeout(w));
    };
    heads();
  },
  sampling(panel, option) {
    const w = [" was", " slept", " ran", " had", " purred", " is", " looked", " banana"];
    const p = [0.42, 0.19, 0.13, 0.1, 0.07, 0.05, 0.03, 0.01];
    let keep = [];
    let q = [];
    let id = 0;
    stageCleanups.push(() => clearInterval(id));
    const g = addHtml(
      panel,
      `<div class="view"><p style="margin-bottom:10px">The cat sat because it <b class="pick" style="background:var(--c);border-radius:8px;padding:3px 9px">…</b></p>${w.map((t, i) => `<div class="row" style="grid-template-columns:70px minmax(0,1fr) 46px"><span>${t}</span><div style="background:var(--panel);border-radius:7px"><div class="hb"></div></div><span class="f"></span></div>`).join("")}</div>`,
    );
    const r = [...g.querySelectorAll(".row")];
    const pick = g.querySelector(".pick");
    const go = (x) => {
      const top = p[0];
      let c = 0;
      keep = p.map((a, i) =>
        option == "greedy"
          ? i == 0
          : option == "topk"
            ? i < x
            : option == "minp"
              ? a >= x * top - 1e-9
              : ((c += a), c - a < x - 1e-9),
      );
      const t = p.reduce((a, b, i) => a + (keep[i] ? b : 0), 0);
      q = p.map((a, i) => (keep[i] ? a / t : 0));
      r.forEach((e, i) => {
        const b = e.querySelector(".hb");
        b.style.width = (keep[i] ? q[i] : p[i]) * 100 + "%";
        b.style.background = keep[i] ? "var(--ok)" : "var(--idle)";
        e.style.opacity = keep[i] ? 1 : 0.8;
        e.lastElementChild.textContent = keep[i] ? Math.round(q[i] * 100) + "%" : "cut";
      });
      pick.textContent = "…";
    };
    if (option == "greedy") {
      go();
    }
    if (option == "topk") {
      addSlider(panel, "Keep k", 1, 8, 1, 3, go);
    }
    if (option == "topp") {
      addSlider(panel, "Keep top p", 0.1, 1, 0.05, 0.75, go, (x) => Math.round(x * 100) + "%");
    }
    if (option == "minp") {
      addSlider(panel, "Fraction of top", 0.02, 1, 0.02, 0.2, go, (x) => Math.round(x * 100) + "%");
    }
    const b = addHtml(panel, `<button class="btn" style="margin-top:12px">Pick a token</button>`);
    b.onclick = () => {
      clearInterval(id);
      let u = Math.random();
      let j = q.findIndex((a) => (u -= a) < 0);
      if (j < 0) {
        j = 0;
      }
      const ks = q.map((a, i) => (a ? i : -1)).filter((i) => i >= 0);
      let n = reducedMotion ? 0 : 10;
      const f = () => {
        const h = n > 0 ? ks[n % ks.length] : j;
        r.forEach((e, i) => (e.style.background = i == h ? "var(--panel)" : ""));
        r.forEach((e) => (e.style.borderRadius = "8px"));
        pick.textContent = w[h];
        if (n-- <= 0) {
          clearInterval(id);
        }
      };
      id = setInterval(f, 75);
      f();
    };
    addHtml(
      panel,
      `<p style="margin-top:12px">${option == "greedy" ? "Pick as often as you like: greedy decoding never changes its mind." : "Pick a few times. Tokens that were cut can never appear, and the rest are rescaled to fill the gap."}</p><p class="hint">Made-up probabilities.</p>`,
    );
  },
  tensor(panel) {
    if (!weightsReady()) {
      addHtml(panel, "<p>The toy model is still training. This opens in a moment.</p>");
      return;
    }
    const an = ["cat", "dog", "bird"];
    const T = an.map((a) => {
      const r = [];
      ToyModel.forward(
        {
          ...state,
          off: {},
        },
        weights,
        ["The", a, "sat", "because", "it", "was"].map((t) => ToyModel.VOC.indexOf(t)),
        r,
      );
      return r.find((q) => q.k == "r1").b;
    });
    let rx = -18;
    let ry = -32;
    let st = 0;
    /* the six outside faces of the block: columns, rows, placement, value at column x and row y */
    const at3 = (z, y, x) => T[z].d[y * 8 + x];
    const FACES = [
      [8, 6, "translateZ(45px)", (x, y) => at3(0, y, x)],
      [8, 6, "rotateY(180deg) translateZ(45px)", (x, y) => at3(2, y, 7 - x)],
      [3, 6, "rotateY(90deg) translateZ(120px)", (x, y) => at3(x, y, 7)],
      [3, 6, "rotateY(-90deg) translateZ(120px)", (x, y) => at3(2 - x, y, 0)],
      [8, 3, "rotateX(90deg) translateZ(84px)", (x, y) => at3(2 - y, 0, x)],
      [8, 3, "rotateX(-90deg) translateZ(84px)", (x, y) => at3(y, 5, x)],
    ];
    const v = addHtml(
      panel,
      `<div class="view" style="height:300px;display:grid;place-items:center;perspective:900px;touch-action:pan-y;cursor:grab;user-select:none" tabindex="0" role="img" aria-label="Block of 3 sentences by 6 words by 8 numbers. Arrow keys turn it."><div class="cube" style="position:relative;width:240px;height:168px;transform-style:preserve-3d;transition:transform .5s var(--ease)">${FACES.map(
        ([w, h, tf, f]) =>
          `<div class="sl" style="position:absolute;width:${w == 3 ? 90 : 240}px;height:${h == 3 ? 90 : 168}px;left:${w == 3 ? 75 : 0}px;top:${h == 3 ? 39 : 0}px;transform:${tf};backface-visibility:hidden;display:grid;grid-template-columns:repeat(${w},1fr);grid-template-rows:repeat(${h},1fr);gap:2px;transition:opacity .4s,background .4s">${Array.from(
            {
              length: w * h,
            },
            (_, i) => f(i % w, (i / w) | 0),
          )
            .map(
              (x, i) =>
                `<i data-i="${i}" style="border-radius:4px;background:${valueColor(x / 2)};box-shadow:0 0 0 1px color-mix(in srgb,var(--ink) 12%,transparent);transition:opacity .5s"></i>`,
            )
            .join("")}</div>`,
      ).join("")}</div></div>`,
    );
    const c = v.firstElementChild;
    const sl = [...c.children];
    const pose = () => {
      c.style.transform =
        st == 3 ? `rotateX(${rx}deg) rotateY(${ry}deg) scaleZ(1)` : "rotateX(0deg) rotateY(0deg) scaleZ(.01)";
    };
    addPlayer(
      panel,
      [
        "One number. On its own it says very little.",
        "A row of 8 numbers: everything the model knows about the word “was” right now. This is also called a vector.",
        "A grid of 6 words × 8 numbers: the whole sentence. This is also called a matrix, and it is the shape you see at every step on the main page.",
        "A block of 3 sentences × 6 words × 8 numbers. “The cat sat…” is at the front, then “The dog sat…”, and “The bird sat…” is at the back. Drag to turn it.",
      ],
      (k) => {
        st = k;
        sl.forEach((e, z) => {
          e.style.opacity = z == 0 || k == 3 ? 1 : 0;
          e.style.background = k == 3 ? "color-mix(in srgb,var(--ink) 25%,var(--panel))" : "transparent";
          if (z == 0) {
            [...e.children].forEach(
              (q, i) => (q.style.opacity = k == 0 ? +(i == 41) : k == 1 ? +(i >= 40) : 1),
            );
          }
        });
        pose();
      },
      2600,
    );
    v.onkeydown = (e) => {
      const d = {
        ArrowLeft: [0, -15],
        ArrowRight: [0, 15],
        ArrowUp: [15, 0],
        ArrowDown: [-15, 0],
      }[e.key];
      if (!d || st != 3) {
        return;
      }
      e.preventDefault();
      rx = Math.max(-70, Math.min(70, rx + d[0]));
      ry += d[1];
      pose();
    };
    v.onpointerdown = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const a = rx;
      const b = ry;
      if (st != 3) {
        return;
      }
      c.style.transition = "none";
      const mv = (q) => {
        ry = b + (q.clientX - x) * 0.5;
        rx = Math.max(-70, Math.min(70, a - (q.clientY - y) * 0.4));
        pose();
      };
      const up = () => {
        c.style.transition = "";
        removeEventListener("pointermove", mv);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
      };
      addEventListener("pointermove", mv);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    };
    addHtml(
      panel,
      '<p style="font-size:15px;margin-top:12px">The third dimension can be many sentences at once (a batch), as here, or the separate heads inside attention. With both, heads become a 4th dimension: sentences × words × heads × numbers per head.</p>',
    );
  },
};

/* one character at a time drops into its bytes */
function byteDemo(s) {
  let k = 2;
  let pl = null;
  const enc = new TextEncoder();
  const pick = addHtml(s, "<div></div>");
  const box = addHtml(s, '<div class="view" style="min-height:270px;padding-top:16px"></div>');
  const show = () => {
    pl?.end();
    s.querySelectorAll(".play").forEach((e) => e.remove());
    const t = TOKENIZER_EXAMPLES[k];
    const ch = [...t.s];
    const B = ch.map((c) => [...enc.encode(c)]);
    const n = t.by.length;
    box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:12px 6px">${ch.map((c, i) => `<div class="cg" style="display:grid;justify-items:center;gap:7px;transition:opacity .3s"><span class="f" style="font-size:22px;font-weight:500;line-height:38px;height:38px;width:100%;min-width:34px;text-align:center;border-radius:10px;background:${WORD_COLORS[i % 7]};transition:transform .3s var(--spring)">${c == " " ? "·" : c}</span><div style="display:flex;gap:3px">${B[i].map((b) => `<b class="f by" style="font-weight:500;font-size:14px;line-height:28px;min-width:32px;text-align:center;border-radius:8px;background:var(--panel);box-shadow:inset 0 -3px 0 ${WORD_COLORS[i % 7]};transition:opacity .35s,transform .4s var(--spring)">${b}</b>`).join("")}</div></div>`).join("")}</div><div class="cmp" style="margin-top:18px;transition:opacity .4s"><div class="wb" style="grid-template-columns:70px minmax(0,1fr) 84px"><span>Bytes</span><div><b style="width:100%;background:var(--gold)"></b></div><span>${n} tokens</span><span>BPE</span><div><b style="width:${(t.T.length / n) * 100}%;background:var(--gold)"></b></div><span>${t.T.length} tokens</span></div></div>`;
    const g = [...box.querySelectorAll(".cg")];
    const cap = (i) =>
      i == 0
        ? "Computers already store text as bytes, which are numbers from 0 to 255. A byte tokenizer uses those directly."
        : i <= ch.length
          ? ch[i - 1] == " "
            ? "A space is a byte too: 32."
            : `“${ch[i - 1]}” is stored as ${B[i - 1].length == 1 ? "one byte" : B[i - 1].length + " bytes"}: ${B[i - 1].join(", ")}.`
          : `That gives ${n} tokens, where BPE needs ${t.T.length}. Nothing had to be learned, but every later step has more to process.`;
    cap.n = ch.length + 1;
    pl = addPlayer(
      s,
      cap,
      (i) => {
        g.forEach((e, j) => {
          e.style.opacity = i == 0 || i > ch.length || j < i ? 1 : 0.45;
          e.firstElementChild.style.transform = j == i - 1 ? "translateY(-5px)" : "";
          e.querySelectorAll(".by").forEach((b) => {
            b.style.opacity = j < i ? 1 : 0;
            b.style.transform = j < i ? "" : "translateY(-26px)";
          });
        });
        box.querySelector(".cmp").style.opacity = i > ch.length ? 1 : 0;
      },
      620,
    );
  };
  addChips(
    pick,
    TOKENIZER_EXAMPLES.map((t) => t.s),
    k,
    (i) => {
      k = i;
      show();
    },
  );
  show();
}

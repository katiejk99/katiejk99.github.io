// =============================================================
// @hungy_kt media kit: renders the page from data.js and notes.js.
//
// Links you can send:
//   /media-kit/                         the whole kit
//   /media-kit/#reel-<id>               opens one reel's stats and notes
//   /media-kit/?for=Brand%20Name        "Prepared for Brand Name", and the
//                                       email button names the brand
//   /media-kit/?for=Brand&pick=id1,id2  those reels first, marked "Picked for You"
//   /media-kit/?edit                    write your notes in the browser
// =============================================================
(() => {
  const K = window.MEDIA_KIT;
  const BASE_NOTES = window.MEDIA_KIT_NOTES || {};
  if (!K) return;

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const brand = (params.get("for") || "").trim().slice(0, 60);
  const picks = (params.get("pick") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const editing = params.has("edit");
  const A = K.account;
  const reels = K.reels || [];
  const byId = Object.fromEntries(reels.map((r) => [r.id, r]));

  // ---------- small helpers ----------
  // el("p", { class: "x", text: "hi" }, child, child): text is always set as
  // text, never parsed as HTML
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid);
    return n;
  }
  const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
  const num = (n) => (n >= 10000 ? compact.format(n) : Math.round(n).toLocaleString("en-US"));
  const pct = (n) => `${+n.toFixed(1)}%`;
  const day = (iso) =>
    new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const interactions = (s) => s.likes + s.comments + s.saves + s.shares;
  const er = (r) => (interactions(r.stats) / r.stats.reach) * 100;
  const plural = (w) => (/[^aeiou]y$/i.test(w) ? w.slice(0, -1) + "ies" : w + "s");
  const COLORS = ["var(--peach)", "var(--yellow)", "var(--mint)", "var(--sky)"];
  const TILTS = [-1.2, 0.9, -0.6, 1.1, -0.9, 0.7];

  // ---------- notes: ==highlight==, **bold**, blank line = new paragraph ----------
  const DRAFT_KEY = "hungy-kt-media-kit-note-drafts";
  let drafts = {};
  if (editing) {
    try {
      drafts = JSON.parse(localStorage.getItem(DRAFT_KEY)) || {};
    } catch {
      drafts = {};
    }
  }
  const noteOf = (id) => (id in drafts ? drafts[id] : BASE_NOTES[id]) || "";
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const inline = (s) =>
    esc(s)
      .replace(/==([\s\S]+?)==/g, "<mark>$1</mark>")
      .replace(/\*\*([\s\S]+?)\*\*/g, "<b>$1</b>")
      .replace(/\n/g, "<br>");
  const noteHTML = (s) =>
    s.trim()
      ? s.trim().split(/\n\s*\n/).map((p) => `<p>${inline(p.trim())}</p>`).join("")
      : "";
  // the line shown on a reel's card: the first highlight, else the first sentence
  function pullQuote(s) {
    const m = s.match(/==([\s\S]+?)==/);
    if (m) return { text: m[1].replace(/\*\*/g, ""), marked: true };
    const first = s.replace(/\*\*/g, "").trim().split(/(?<=[.!?])\s/)[0] || "";
    return { text: first.length > 90 ? first.slice(0, 88).trimEnd() + "…" : first, marked: false };
  }

  // ---------- header, banner, personal links ----------
  if (K.sample) $(".sample-banner").hidden = false;
  const updated = K.updated ? `Updated ${day(K.updated)}` : "";
  $("[data-updated]").textContent = ["Media Kit", updated].filter(Boolean).join(" · ");
  if (brand) {
    $(".prepared").hidden = false;
    $("[data-brand]").textContent = brand;
    document.title = `@hungy_kt · Media Kit for ${brand}`;
  }
  const subject = `Partnership Inquiry: ${brand || "Your Brand"} × @hungy_kt`;
  const body = `Hi Katie,\n\nBrand: ${brand}\nWhat we'd like to promote:\nTiming:\nBudget range:\n\nFound you through your media kit.`;
  const mailto = `mailto:${K.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $$("[data-mailto]").forEach((a) => (a.href = mailto));
  $("[data-dm]").href = `https://ig.me/m/${K.instagram}`;
  $("[data-email-line]").textContent = `${K.email} · @${K.instagram}`;

  // ---------- At a Glance ----------
  const period = K.period || "";
  const source = ["Instagram Insights", period, updated].filter(Boolean).join(" · ");
  $("[data-period]").textContent = source;
  const method =
    "Engagement rate = (likes + comments + saves + shares) ÷ accounts reached. " +
    "Typical views is the median per reel, so one viral reel doesn't inflate it.";
  $("[data-method]").textContent = method;
  $("[data-footer-method]").textContent = `Stats from ${source}.`;

  const tiles = [
    {
      label: "Followers",
      value: num(A.followers),
      delta: A.followerGrowth ? `+${num(A.followerGrowth)} in ${period.replace(/^last\s+/i, "") || "this period"}` : "",
    },
    { label: "Typical Reel Views", value: num(A.medianViews), sub: "Median views per reel" },
    { label: "Engagement Rate", value: pct(A.engagementRate), sub: "Of accounts reached" },
    { label: "Saves per Reel", value: num(A.avgSaves), sub: "Average; people save places to visit" },
    { label: "Shares per Reel", value: num(A.avgShares), sub: "Average; sent to the friend they'll go with" },
    { label: "Followers in the Bay Area", value: pct(A.bayArea), sub: "Local enough to actually visit" },
  ];
  $("[data-tiles]").append(
    ...tiles.map((t) =>
      el(
        "div",
        { class: "tile" },
        el("span", { class: "mono", text: t.label }),
        el("b", { class: "value", text: t.value }),
        t.delta ? el("span", { class: "delta up", text: `↑ ${t.delta}` }) : el("span", { class: "hint", text: t.sub })
      )
    )
  );

  // ---------- Audience charts ----------
  // ranked bars: one hue, square at the baseline, rounded at the data end,
  // the figure at the end of every row
  function bars(rows, unit) {
    const max = Math.max(...rows.map((r) => r[1]));
    return el(
      "div",
      { class: "bars" },
      rows.map(([name, v]) =>
        el(
          "div",
          { class: "bar-row", "data-tip-value": pct(v), "data-tip-label": `${name} · ${unit}` },
          el("span", { class: "name", text: name }),
          el("span", { class: "bar" }, el("span", { class: "fill", style: `width: ${(v / max) * 100}%` })),
          el("span", { class: "fig", text: pct(v) })
        )
      )
    );
  }
  // one whole split into parts: share printed inside each block that has
  // room, names in the legend
  function split(parts, label, unit) {
    const total = parts.reduce((s, p) => s + p[1], 0) || 1;
    const seg = el(
      "div",
      { class: "seg", role: "img", "aria-label": `${label}: ${parts.map(([n, v]) => `${n} ${pct(v)}`).join(", ")}` },
      parts.map(([name, v], i) =>
        el(
          "span",
          { style: `flex: ${v} 1 0; background: var(--s${i + 1})`, "data-tip-value": pct(v), "data-tip-label": `${name} · ${unit}` },
          (v / total) * 100 >= 12 ? pct(v) : ""
        )
      )
    );
    const legend = el(
      "ul",
      { class: "legend" },
      parts.map(([name], i) => el("li", {}, el("i", { style: `background: var(--s${i + 1})` }), name))
    );
    return [seg, legend];
  }
  const aud = K.audience || {};
  const chart = (key, node) => {
    const fig = $(`[data-chart="${key}"]`);
    if (!node) fig.remove();
    else fig.append(...[node].flat());
  };
  chart("cities", aud.cities?.length && bars(aud.cities, "of followers"));
  chart("ages", aud.ages?.length && bars(aud.ages, "of followers"));
  chart("gender", aud.gender?.length && split(aud.gender, "Gender", "of followers"));
  chart("countries", aud.countries?.length && bars(aud.countries, "of followers"));

  // ---------- Featured reels ----------
  const state = { filter: "all", sort: "featured" }; // picked reels lead the featured order
  const filters = [["all", "All"]];
  if (picks.some((id) => byId[id])) filters.push(["picked", brand ? `Picked for ${brand}` : "Picked for You"]);
  if (reels.some((r) => r.partner)) filters.push(["partner", "Partnerships"]);
  [...new Set(reels.map((r) => r.category).filter(Boolean))].forEach((c) => filters.push(["cat:" + c, plural(c)]));

  const sorters = {
    featured: (a, b) => order(a) - order(b),
    views: (a, b) => b.stats.views - a.stats.views,
    saves: (a, b) => b.stats.saves - a.stats.saves,
    shares: (a, b) => b.stats.shares - a.stats.shares,
    er: (a, b) => er(b) - er(a),
    newest: (a, b) => (b.posted || "").localeCompare(a.posted || ""),
  };
  // featured order puts reels picked for a brand first
  function order(r) {
    const p = picks.indexOf(r.id);
    return p >= 0 ? p - 1000 : reels.indexOf(r);
  }
  function visible() {
    const f = state.filter;
    return reels
      .filter((r) =>
        f === "all" ? true : f === "picked" ? picks.includes(r.id) : f === "partner" ? !!r.partner : r.category === f.slice(4)
      )
      .sort(sorters[state.sort]);
  }

  const chips = $("[data-filters]");
  chips.append(
    ...filters.map(([key, label]) =>
      el("button", {
        type: "button",
        "data-filter": key,
        text: label,
        onclick: () => {
          state.filter = key;
          renderGrid();
        },
      })
    )
  );
  $("[data-sort]").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderGrid();
  });

  function cover(r, i) {
    const frame = el("span", { class: "frame", style: `--c: ${COLORS[i % COLORS.length]}` });
    if (r.cover) frame.append(el("img", { src: r.cover, alt: "", loading: "lazy" }));
    else
      frame.append(
        el("span", { class: "ph" }, el("span", { class: "ph-title", text: r.title }), el("span", { class: "ph-play", "aria-hidden": "true" }))
      );
    return frame;
  }

  function renderGrid() {
    $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === state.filter));
    const list = visible();
    const views = list.reduce((s, r) => s + r.stats.views, 0);
    const reach = list.reduce((s, r) => s + r.stats.reach, 0);
    const inter = list.reduce((s, r) => s + interactions(r.stats), 0);
    $("[data-summary]").textContent = list.length
      ? `${list.length} ${list.length === 1 ? "reel" : "reels"} · ${num(views)} views · ${pct((inter / reach) * 100)} engagement`
      : "No reels here yet.";

    $("[data-reels]").replaceChildren(
      ...list.map((r) => {
        const i = reels.indexOf(r);
        const frame = cover(r, i);
        if (picks.includes(r.id)) frame.append(el("span", { class: "badge pick", text: "Picked for You" }));
        else if (r.partner) frame.append(el("span", { class: "badge", text: "Partnership" }));
        frame.append(el("span", { class: "plays", text: `▶ ${num(r.stats.views)}` }));
        const q = pullQuote(noteOf(r.id));
        return el(
          "button",
          {
            type: "button",
            class: "reel",
            style: `--r: ${TILTS[i % TILTS.length]}deg`,
            "aria-label": `${r.title}, ${r.place}. ${num(r.stats.views)} views. Open stats and notes.`,
            onclick: () => openReel(r.id, "push"),
          },
          frame,
          el(
            "span",
            { class: "cap" },
            el("b", { class: "place", text: r.place }),
            el("span", { class: "mono", text: [r.area, r.posted && day(r.posted)].filter(Boolean).join(" · ") }),
            q.text ? el("span", { class: "quote" }, q.marked ? el("mark", { text: q.text }) : q.text) : null
          )
        );
      })
    );
  }

  // ---------- one reel's stats and notes ----------
  const dlg = $("dialog.sheet");
  const sheet = $("[data-sheet]");
  let currentId = null;
  let pushed = false;

  function compare(ratio, word) {
    if (!isFinite(ratio)) return null;
    if (ratio >= 1.05) return el("span", { class: "delta up", text: `↑ ${ratio.toFixed(1)}× ${word}` });
    if (ratio <= 0.95) return el("span", { class: "delta down", text: `↓ ${ratio.toFixed(1)}× ${word}` });
    return el("span", { class: "delta", text: `≈ ${word}` });
  }
  function stat(label, value, extra) {
    return el("div", { class: "rstat" }, el("span", { class: "mono", text: label }), el("b", { text: value }), extra || null);
  }

  function noteCard(r) {
    const text = noteOf(r.id);
    if (!text && !editing) return null;
    const box = el("div", { class: "note-body", "data-placeholder": "Write a note about this reel…" });
    box.innerHTML = noteHTML(text);
    const card = el("div", { class: "sticky note-card", style: "--r: -.6deg" }, el("span", { class: "mono", text: "Katie's Note" }));
    if (editing) {
      box.contentEditable = "true";
      box.setAttribute("role", "textbox");
      box.setAttribute("aria-multiline", "true");
      box.setAttribute("aria-label", `Note on ${r.title}`);
      const keep = (e) => e.preventDefault(); // keep the text selection when pressing a button
      card.append(
        el(
          "div",
          { class: "note-tools" },
          el("button", { type: "button", text: "Highlight", onmousedown: keep, onclick: () => (highlight(box), saveNote(r.id, box, true)) }),
          el("button", { type: "button", text: "Remove Highlight", onmousedown: keep, onclick: () => (unhighlight(box), saveNote(r.id, box, true)) }),
          el("span", { class: "mono", text: "Select words, then Highlight" })
        )
      );
      let t;
      box.addEventListener("input", () => {
        clearTimeout(t);
        t = setTimeout(() => saveNote(r.id, box, false), 250);
      });
    }
    card.append(box);
    return card;
  }

  function renderSheet(r) {
    const s = r.stats;
    const list = visible().some((x) => x.id === r.id) ? visible() : [...reels].sort(sorters.featured);
    const at = list.findIndex((x) => x.id === r.id);
    const kicker = r.partner ? `Partnership with ${r.partner}` : "Organic Reel";
    const meta = [r.place, r.area, r.posted && `Posted ${day(r.posted)}`, r.length && clock(r.length)].filter(Boolean).join(" · ");
    const erDiff = er(r) - A.engagementRate;
    const watched = r.length ? Math.round((s.avgWatch / r.length) * 100) : null;

    const media = el("div", { class: "sheet-media" }, cover(r, reels.indexOf(r)));
    if (r.url) media.append(el("a", { class: "btn", href: r.url, target: "_blank", rel: "noopener", text: "Watch on Instagram ↗" }));
    else media.append(el("p", { class: "mono no-link", text: "Instagram Link Coming Soon" }));

    const results = (r.results || []).filter((x) => x.text);
    const info = el(
      "div",
      { class: "sheet-info" },
      el("p", { class: "mono kicker", text: [kicker, r.category].filter(Boolean).join(" · ") }),
      el("h3", { class: "sheet-title", id: "sheet-title", text: r.title }),
      el("p", { class: "meta", text: meta }),
      el(
        "div",
        { class: "rstats" },
        stat("Views", num(s.views), compare(s.views / A.medianViews, "typical")),
        stat("Accounts Reached", num(s.reach)),
        stat("Likes", num(s.likes)),
        stat("Comments", num(s.comments)),
        stat("Saves", num(s.saves), compare(s.saves / A.avgSaves, "avg")),
        stat("Shares", num(s.shares), compare(s.shares / A.avgShares, "avg")),
        stat("Avg Watch Time", `${+s.avgWatch.toFixed(1)}s`, watched != null ? el("span", { class: "hint", text: `${watched}% of the reel` }) : null),
        stat(
          "Engagement Rate",
          pct(er(r)),
          el("span", { class: `delta ${erDiff >= 0.1 ? "up" : erDiff <= -0.1 ? "down" : ""}`, text: `${erDiff >= 0 ? "↑ +" : "↓ −"}${Math.abs(erDiff).toFixed(1)} pts vs account` })
        )
      ),
      s.nonFollowers != null
        ? el(
            "figure",
            { class: "who" },
            el("figcaption", { class: "mono", text: "Who Saw It · Accounts Reached" }),
            split(
              [
                ["Don't follow me yet", s.nonFollowers],
                ["Followers", 100 - s.nonFollowers],
              ],
              "Who saw it",
              "of accounts reached"
            )
          )
        : null,
      noteCard(r),
      results.length
        ? el(
            "div",
            { class: "results" },
            el("p", { class: "mono", text: "What Happened" }),
            el(
              "ul",
              {},
              results.map((x) =>
                el("li", {}, el("span", { class: "src", text: x.source === "partner" ? "Partner Reported" : "Observed" }), " ", x.text)
              )
            )
          )
        : null
    );

    const go = (step) => openReel(list[(at + step + list.length) % list.length].id, "replace");
    const nav = el(
      "div",
      { class: "sheet-nav" },
      el("button", { type: "button", class: "btn alt", text: "← Previous", onclick: () => go(-1), disabled: list.length < 2 }),
      el("span", { class: "mono", text: `${at + 1} of ${list.length}` }),
      el("button", { type: "button", class: "btn alt", text: "Copy Link to This Reel", onclick: () => copy(location.href, "Link copied") }),
      el("button", { type: "button", class: "btn alt", text: "Next →", onclick: () => go(1), disabled: list.length < 2 })
    );
    sheet.replaceChildren(el("div", { class: "sheet-grid" }, media, info), nav);
    sheet._go = go;
  }

  function openReel(id, mode) {
    const r = byId[id];
    if (!r) return;
    currentId = id;
    renderSheet(r);
    const url = location.pathname + location.search + "#reel-" + id;
    if (mode === "push") {
      history.pushState({ reel: id }, "", url);
      pushed = true;
    } else if (mode === "replace") history.replaceState(history.state, "", url);
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    sheet.scrollTop = 0;
  }
  const reelFromHash = () => (location.hash.startsWith("#reel-") ? decodeURIComponent(location.hash.slice(6)) : null);

  dlg.addEventListener("close", () => {
    currentId = null;
    if (!reelFromHash()) return;
    if (pushed) {
      pushed = false;
      history.back();
    } else history.replaceState(history.state, "", location.pathname + location.search);
  });
  $("[data-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => e.target === dlg && dlg.close()); // click outside the sheet
  dlg.addEventListener("keydown", (e) => {
    if (e.target.closest("[contenteditable], input, select, textarea")) return;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step && sheet._go) {
      e.preventDefault();
      sheet._go(step);
    }
  });
  window.addEventListener("popstate", () => {
    const id = reelFromHash();
    if (id && byId[id]) openReel(id, "none");
    else if (dlg.open) {
      pushed = false;
      dlg.close();
    }
  });
  // links like href="#reel-morning-buns" (the Partners list) open the pop-up
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#reel-"]');
    if (!a) return;
    e.preventDefault();
    openReel(decodeURIComponent(a.getAttribute("href").slice(6)), "push");
  });

  // ---------- Partners ----------
  const partnerNames = [...new Set(reels.map((r) => r.partner).filter(Boolean))];
  const others = (K.otherPartners || []).filter((n) => !partnerNames.includes(n));
  if (!partnerNames.length && !others.length) {
    $("#partners").remove();
    $('.tabs a[href="#partners"]').remove();
  } else {
    $("[data-partners]").append(
      ...partnerNames.map((name, i) => {
        const r = reels.find((x) => x.partner === name);
        return el(
          "a",
          { class: "partner", href: `#reel-${r.id}`, style: `--c: ${COLORS[i % COLORS.length]}; --r: ${TILTS[i % TILTS.length]}deg` },
          el("b", { text: name }),
          el("span", { class: "mono", text: `${r.category || "Reel"} · ${num(r.stats.views)} views →` })
        );
      }),
      ...others.map((name, i) =>
        el(
          "span",
          { class: "partner", style: `--c: var(--paper); --r: ${TILTS[(i + partnerNames.length) % TILTS.length]}deg` },
          el("b", { text: name })
        )
      )
    );
  }

  // ---------- Work Together ----------
  $("[data-rates-note]").textContent = K.showRates ? "Starting Rates · USD" : "Rates on Request";
  $("[data-packages]").append(
    ...(K.packages || []).map((p, i) =>
      el(
        "div",
        { class: "sticky", style: `--c: ${COLORS[(i + 1) % COLORS.length]}; --r: ${TILTS[i % TILTS.length]}deg` },
        el("span", { class: "mono", text: "Package" }),
        el("b", { text: p.name }),
        K.showRates ? el("p", { class: "rate", text: p.rate == null ? "Custom" : `From $${p.rate.toLocaleString("en-US")}` }) : null,
        el(
          "ul",
          {},
          (p.includes || []).map((x) => el("li", { text: x }))
        )
      )
    )
  );
  $("[data-addons]").append(...(K.addOns || []).map(([name, what]) => el("li", {}, el("b", { text: name }), ` · ${what}`)));

  // ---------- print: every reel's stats and notes, since pop-ups don't print ----------
  $("[data-print-reels]").append(
    el("h3", { text: "Featured Reels in Detail" }),
    ...[...reels].sort(sorters.featured).map((r) => {
      const s = r.stats;
      const note = el("div", { class: "note-body" });
      note.innerHTML = noteHTML(noteOf(r.id));
      return el(
        "article",
        { class: "print-reel" },
        el("b", { text: `${r.title} · ${r.place}` }),
        el("p", { class: "mono", text: [r.partner ? `Partnership with ${r.partner}` : "Organic", r.area, r.posted && day(r.posted), r.url].filter(Boolean).join(" · ") }),
        el(
          "p",
          {
            text: `${num(s.views)} views · ${num(s.reach)} reached · ${num(s.likes)} likes · ${num(s.comments)} comments · ${num(s.saves)} saves · ${num(s.shares)} shares · ${pct(er(r))} engagement · ${s.nonFollowers ?? "–"}% non-followers`,
          }
        ),
        note,
        ...(r.results || []).map((x) => el("p", { class: "res", text: `${x.source === "partner" ? "Partner reported" : "Observed"}: ${x.text}` }))
      );
    })
  );
  $("[data-print]").addEventListener("click", () => window.print());

  // ---------- contact buttons, toast ----------
  const toast = $(".toast");
  let toastTimer;
  function say(msg) {
    // a modal dialog sits above everything else, so the toast moves into it while it's open
    const host = dlg.open ? dlg : document.body;
    if (toast.parentElement !== host) host.append(toast);
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 2400);
  }
  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
      say(msg);
      return true;
    } catch {
      say("Couldn't copy here. Select and copy it instead.");
      return false;
    }
  }
  $("[data-copy-email]").addEventListener("click", () => copy(K.email, "Email copied"));

  // ---------- hover readout for the audience charts ----------
  const tip = $(".tip");
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-tip-value]");
    if (!t) return (tip.hidden = true);
    const host = t.closest("dialog") || document.body;
    if (tip.parentElement !== host) host.append(tip);
    tip.replaceChildren(el("b", { text: t.dataset.tipValue }), " ", t.dataset.tipLabel);
    tip.hidden = false;
  });
  document.addEventListener("pointermove", (e) => {
    if (tip.hidden) return;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + "px";
    tip.style.top = e.clientY + 16 + "px";
  });
  document.addEventListener("scroll", () => (tip.hidden = true), { passive: true });

  // ---------- section tabs follow the scroll ----------
  const tabs = $$(".tabs a");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        tabs.forEach((t) => {
          const on = t.getAttribute("href") === "#" + en.target.id;
          t.classList.toggle("on", on);
          if (on) {
            t.setAttribute("aria-current", "true");
            t.parentElement.scrollTo({ left: Math.max(0, t.offsetLeft - 24) });
          } else t.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-35% 0px -60% 0px" }
  );
  $$(".paper > section").forEach((s) => spy.observe(s));
  const bar = $(".tabs");
  const onScroll = () => bar.classList.toggle("stuck", bar.getBoundingClientRect().top <= 0 && scrollY > 0);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- edit mode: write notes, then export notes.js ----------
  function saveNote(id, box, redraw) {
    drafts[id] = toMarkup(box);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
    } catch {
      /* private mode: drafts last until the tab closes */
    }
    if (redraw) box.innerHTML = noteHTML(drafts[id]);
    renderGrid();
  }
  // contenteditable HTML back to ==highlight== / **bold** text
  function markup(node, inMark, inBold) {
    let out = "";
    for (const n of node.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) out += n.data;
      else if (n.nodeName === "BR") out += "\n";
      else if (n.nodeName === "MARK") {
        const t = markup(n, true, inBold);
        out += inMark || !t.trim() ? t : `==${t}==`;
      } else if (n.nodeName === "B" || n.nodeName === "STRONG") {
        const t = markup(n, inMark, true);
        out += inBold || !t.trim() ? t : `**${t}**`;
      } else if (n.nodeName === "P" || n.nodeName === "DIV") out += `\n\n${markup(n, inMark, inBold)}\n\n`;
      else out += markup(n, inMark, inBold);
    }
    return out;
  }
  const toMarkup = (box) =>
    markup(box, false, false)
      .replace(/\u00a0/g, " ")
      .replace(/====/g, "") // two touching highlights become one
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .join("\n\n");

  function highlight(box) {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return;
    const r = sel.getRangeAt(0);
    if (!box.contains(r.commonAncestorContainer)) return;
    // one highlight per paragraph, so a selection across paragraphs still works
    const paras = $$("p", box).filter((p) => r.intersectsNode(p));
    const pieces = (paras.length ? paras : [box]).map((p) => {
      const sub = document.createRange();
      sub.selectNodeContents(p);
      if (p.contains(r.startContainer)) sub.setStart(r.startContainer, r.startOffset);
      if (p.contains(r.endContainer)) sub.setEnd(r.endContainer, r.endOffset);
      return sub;
    });
    pieces.forEach((sub) => {
      if (sub.collapsed || !sub.toString().trim()) return;
      const m = document.createElement("mark");
      m.append(sub.extractContents());
      sub.insertNode(m);
    });
    sel.removeAllRanges();
  }
  function unhighlight(box) {
    const sel = getSelection();
    if (!sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    $$("mark", box)
      .filter((m) => r.intersectsNode(m))
      .forEach((m) => m.replaceWith(...m.childNodes));
  }

  function notesFile() {
    const all = { ...BASE_NOTES, ...drafts };
    const ids = reels.map((r) => r.id);
    const keys = [...ids, ...Object.keys(all).filter((k) => !ids.includes(k))].filter((k) => all[k]);
    return (
      "// Your notes on each featured reel, keyed by the reel's id in data.js.\n" +
      "//   ==text==   draws a highlighter over text (the first one also shows on the reel's card)\n" +
      "//   **text**   bold\n" +
      "//   a blank line (\\n\\n) starts a new paragraph\n" +
      "// Easiest way to write them: open katiek.im/media-kit/?edit, write in each\n" +
      '// reel\'s pop-up, then press "Copy notes.js" and paste it over this file.\n' +
      "window.MEDIA_KIT_NOTES = {\n" +
      keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(all[k])}`).join(",\n") +
      "\n};\n"
    );
  }
  if (editing) {
    document.body.classList.add("editing");
    $(".editbar").hidden = false;
    $(".editbar").addEventListener("click", async (e) => {
      const what = e.target.closest("[data-export]")?.dataset.export;
      if (what === "copy") {
        if (await copy(notesFile(), "Copied. Paste it over docs/media-kit/notes.js")) return;
      }
      if (what === "copy" || what === "download") {
        const a = el("a", { href: URL.createObjectURL(new Blob([notesFile()], { type: "text/javascript" })), download: "notes.js" });
        a.click();
        URL.revokeObjectURL(a.href);
      }
      if (what === "discard" && confirm("Discard every note draft in this browser?")) {
        localStorage.removeItem(DRAFT_KEY);
        location.reload();
      }
    });
  }

  // ---------- go ----------
  renderGrid();
  const first = reelFromHash();
  if (first && byId[first]) openReel(first, "none");
})();

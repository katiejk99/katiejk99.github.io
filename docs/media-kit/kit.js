// =============================================================
// @hungy_kt media kit: renders the page from data.js, stats.js and notes.js.
//
// Links you can send:
//   /media-kit/                         the whole kit
//   /media-kit/#reel-<id>               opens one reel's stats and notes
//   /media-kit/?for=Brand%20Name        "Prepared for Brand Name", and the
//                                       email button names the brand
//   /media-kit/?for=Brand&pick=id1,id2  those reels first, marked "Picked for You"
//   /media-kit/?edit                    write your notes in the browser
//
// Every number is rounded down for display (324,747 shows as 324K).
// =============================================================
(() => {
  const K = window.MEDIA_KIT;
  const BASE_NOTES = window.MEDIA_KIT_NOTES || {};
  if (!K) return;

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const brand = (params.get("for") || "").trim().slice(0, 60);
  // ---------- numbers: stats.js, pulled from Instagram, onto the reels in data.js ----------
  // A reel is matched to its stats by the shortcode in its url (or its shortcode
  // field, for a trial reel that has no link yet). One with no stats yet is left
  // out until the next refresh pulls them.
  const S = window.MEDIA_KIT_STATS || {};
  const codeOf = (r) => r.shortcode || (r.url || "").match(/instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/)?.[1];
  const statsOf = (r) => (S.reels || {})[codeOf(r)];
  const ADDS_UP = ["views", "likes", "comments", "saves", "shares"];
  function withStats(r) {
    if (r.videos) {
      // a brand with more than one reel: its numbers are theirs added up
      for (const v of r.videos) if (!(v.stats = statsOf(v))) return skip(r, v.url);
      r.stats = Object.fromEntries(ADDS_UP.map((k) => [k, r.videos.reduce((n, v) => n + v.stats[k], 0)]));
      Object.assign(r.stats, { reach: null, avgWatch: null, skip: null }); // unique accounts and averages don't add up
      const dates = r.videos.map((v) => v.stats.posted).sort();
      [r.posted, r.latest] = [dates[0], dates[dates.length - 1]];
      r.cover ||= r.videos[0].cover;
      return true;
    }
    const s = statsOf(r);
    if (!s) return skip(r, r.url || "no link");
    const { posted, ...nums } = s;
    Object.assign(r, { stats: nums, posted, latest: posted });
    for (const ep of r.series || []) {
      const e = statsOf(ep);
      if (!e) return skip(r, ep.url);
      Object.assign(ep, { posted: e.posted, views: e.views, avgWatch: e.avgWatch });
    }
    return true;
  }
  function skip(r, which) {
    console.warn(`media kit: no stats yet for ${r.id} (${which}); it shows after the next refresh`);
    return false;
  }
  const reels = (K.reels || []).filter(withStats);
  const partnerWork = (K.partnerWork || []).filter(withStats);
  const all = [...reels, ...partnerWork];
  const byId = Object.fromEntries(all.map((r) => [r.id, r]));
  const picks = (params.get("pick") || "").split(",").map((s) => s.trim()).filter((id) => reels.some((r) => r.id === id));
  const editing = params.has("edit");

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
  // numbers only ever round down; the tiny nudge keeps 0.29 × 100 from becoming 28
  const floorTo = (n, d = 0) => Math.floor(n * 10 ** d + 1e-9) / 10 ** d;
  const full = (n) => Math.floor(n).toLocaleString("en-US");
  function short(n) {
    if (n >= 1e6) return floorTo(n / 1e6, 2) + "M";
    if (n >= 1e5) return floorTo(n / 1e3) + "K";
    if (n >= 1e3) return floorTo(n / 1e3, 1) + "K";
    return full(n);
  }
  const pct = (n, d = 1) => floorTo(n, d).toFixed(d) + "%";
  const secs = (n) => floorTo(n, 1).toFixed(1) + "s";
  // dates show in Pacific time, the way the Bay Area sees them on Instagram
  const when = (iso, opts) =>
    new Date(iso.includes("T") ? iso : iso + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", ...opts });
  const day = (iso) => when(iso, { month: "short", day: "numeric", year: "numeric" });
  const month = (iso) => when(iso, { month: "short", year: "numeric" });
  const interactions = (s) => s.likes + s.comments + s.saves + s.shares;
  const er = (r) => (interactions(r.stats) / r.stats.views) * 100; // engagement per view
  const COLORS = ["var(--peach)", "var(--yellow)", "var(--mint)", "var(--sky)"];
  const TILTS = [-1.2, 0.9, -0.6, 1.1, -0.9, 0.7];
  const asOf = S.pulledAt ? month(S.pulledAt) : "";
  const asOfText = asOf ? `As of ${asOf}` : "";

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
  // numbers in a note stay current: {views} {shares} {saves} {likes} {comments}
  // {reach} and {watch} (average seconds) are the reel's latest stats, and
  // {seriesViews} {seriesWatchMin} {seriesWatchMax} cover all of a series' reels.
  // Edit mode shows them as written, so they survive Copy notes.js.
  function withNumbers(text, r) {
    const s = r?.stats;
    if (!s || !text.includes("{")) return text;
    const eps = r.series || (r.videos || []).map((v) => v.stats);
    const watches = eps.map((e) => e.avgWatch).filter((x) => x != null);
    const counts = { views: s.views, shares: s.shares, saves: s.saves, likes: s.likes, comments: s.comments, reach: s.reach };
    if (eps.length) counts.seriesViews = eps.reduce((n, e) => n + e.views, 0);
    const seconds = { watch: s.avgWatch };
    if (watches.length) Object.assign(seconds, { seriesWatchMin: Math.min(...watches), seriesWatchMax: Math.max(...watches) });
    return text.replace(/\{(\w+)\}/g, (m, k) =>
      counts[k] != null ? short(counts[k]) : seconds[k] != null ? String(Math.floor(seconds[k])) : m
    );
  }
  const noteFor = (r) => withNumbers(noteOf(r.id), r);
  // the line shown on a reel's card: the first highlight, else the first sentence
  function pullQuote(s) {
    const m = s.match(/==([\s\S]+?)==/);
    if (m) return { text: m[1].replace(/\*\*/g, ""), marked: true };
    const first = s.replace(/\*\*/g, "").trim().split(/(?<=[.!?])\s/)[0] || "";
    return { text: first.length > 90 ? first.slice(0, 88).trimEnd() + "…" : first, marked: false };
  }

  // ---------- header, banner, personal links ----------
  if (K.sample) $(".sample-banner").hidden = false;
  $("[data-updated]").textContent = ["Media Kit", asOf && `Stats as of ${asOf}`].filter(Boolean).join(" · ");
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
  // the profiles, linked: "@hungy_kt on Instagram and Threads"
  const profiles = [
    { name: "Instagram", url: `https://www.instagram.com/${K.instagram}/` },
    K.threads && { name: "Threads", url: `https://www.threads.com/@${K.threads}` },
  ].filter(Boolean);
  const profileLink = (p) => el("a", { href: p.url, target: "_blank", rel: "noopener", text: p.name });
  const profileLinks = () => profiles.flatMap((p, i) => [i ? " and " : "", profileLink(p)]).filter(Boolean);
  $("[data-email-line]").append(`${K.email} · @${K.instagram} on `, ...profileLinks());
  $$("[data-as-of]").forEach((n) => (n.textContent = asOfText));

  // ---------- The Short Version: headline numbers ----------
  const Y = S.year || {};
  $("[data-creds-reels]")?.replaceChildren(
    el("b", { text: `${full(Y.over10k)} reels over 10K views` }),
    ` in ${Y.label}, ${full(Y.over100k)} over 100K`
  );
  $("[data-period]").textContent = [`${Y.label} Reels`, asOfText].filter(Boolean).join(" · ");
  $("[data-method]").textContent =
    `Totals cover every reel I posted in ${Y.label}. ` +
    "Engagement = (likes + comments + shares + saves) ÷ views. " +
    "Skip rate is the share of views that swiped away in the first 3 seconds.";
  $("[data-footer-method]").textContent = `Stats from Instagram Insights${asOf ? `, as of ${asOf}` : ""}.`;

  const tiles = [
    { label: "Reel Views", value: short(Y.views), sub: `Every reel posted in ${Y.label}, added up` },
    { label: "Shares", value: short(Y.shares), sub: "Times a reel was sent to someone" },
    { label: "Saves", value: short(Y.saves), sub: "Times a reel was saved for later" },
    { label: "Likes", value: short(Y.likes), sub: `On ${Y.label} reels` },
    { label: "Reels Over 10K Views", value: full(Y.over10k), sub: `${full(Y.over50k)} over 50K, ${full(Y.over100k)} over 100K` },
    { label: "Reels Posted", value: full(Y.reels), sub: `In ${Y.label}, more than ${Math.floor(Y.reels / weeksOf(Y))} a week` },
  ];
  // weeks the year's reels were posted over: all 52, or up to today for the current year
  function weeksOf(y) {
    const start = Date.UTC(+y.label, 0, 1), end = Math.min(Date.now(), Date.UTC(+y.label + 1, 0, 1));
    return Math.max(1, (end - start) / (7 * 864e5));
  }
  const tile = (t) =>
    el("div", { class: "tile" }, el("span", { class: "mono", text: t.label }), el("b", { class: "value", text: t.value }), el("span", { class: "hint", text: t.sub }));
  $("[data-tiles]").append(...tiles.map(tile));

  // ---------- Audience ----------
  const aud = S.audience || {};
  const share = (v) => (v / (aud.total || 1)) * 100;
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
          { class: "bar-row", "data-tip-value": pct(share(v)), "data-tip-label": `${name} · ${unit}` },
          el("span", { class: "name", text: name }),
          el("span", { class: "bar" }, el("span", { class: "fill", style: `width: ${(v / max) * 100}%` })),
          el("span", { class: "fig", text: pct(share(v)) })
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
      { class: "seg", role: "img", "aria-label": `${label}: ${parts.map(([n, v]) => `${n} ${pct(share(v))}`).join(", ")}` },
      parts.map(([name, v], i) =>
        el(
          "span",
          { style: `flex: ${v} 1 0; background: var(--s${i + 1})`, "data-tip-value": pct(share(v)), "data-tip-label": `${name} · ${unit}` },
          (v / total) * 100 >= 12 ? pct(share(v)) : ""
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
  const chart = (key, node) => {
    const fig = $(`[data-chart="${key}"]`);
    if (!node) fig.remove();
    else fig.append(...[node].flat());
  };
  chart("cities", aud.cities?.length && bars(aud.cities, "of followers"));
  chart("ages", aud.ages?.length && bars(aud.ages, "of followers"));
  chart("gender", aud.gender?.length && split(aud.gender, "Gender", "of followers"));
  chart("countries", aud.countries?.length && bars(aud.countries, "of followers"));

  const topAge = [...(aud.ages || [])].sort((a, b) => b[1] - a[1])[0];
  const audTiles = [
    aud.followers && { label: "Followers", value: full(aud.followers), sub: `Reels reach far past them: my top reel reached ${short(Math.max(...reels.map((r) => r.stats.reach)))} accounts` },
    aud.bayArea && { label: "In Bay Area Cities", value: pct(share(aud.bayArea), 0), sub: "At least: Instagram only lists cities with 3+ followers" },
    topAge && { label: `Aged ${topAge[0]}`, value: pct(share(topAge[1]), 0), sub: "My largest age group" },
  ].filter(Boolean);
  if (audTiles.length) $("[data-aud-tiles]").append(...audTiles.map(tile));
  else $("[data-aud-tiles]").remove();

  // ---------- Featured reels ----------
  const state = { filter: "all", sort: "featured" }; // picked reels lead the featured order
  const filters = [["all", "All"]];
  if (picks.length) filters.push(["picked", brand ? `Picked for ${brand}` : "Picked for You"]);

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
    return reels.filter((r) => state.filter === "all" || picks.includes(r.id)).sort(sorters[state.sort]);
  }

  const chips = $("[data-filters]");
  if (filters.length < 2) chips.hidden = true;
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

  // a reel's picture: its cover, or a colored card with its view count
  function cover(r, i) {
    const frame = el("span", { class: "frame", style: `--c: ${COLORS[i % COLORS.length]}` });
    if (r.cover) frame.append(el("img", { src: r.cover, alt: "", loading: "lazy" }), el("span", { class: "plays", text: `▶ ${short(r.stats.views)}` }));
    else
      frame.append(
        el(
          "span",
          { class: "ph" },
          el("span", { class: "ph-play", "aria-hidden": "true" }),
          el("span", { class: "ph-num", text: short(r.stats.views) }),
          el("span", { class: "ph-sub", text: r.series ? "Views on the Finale" : "Views" })
        )
      );
    return frame;
  }
  const inPartnerWork = (r) => partnerWork.includes(r);
  const colorOf = (r) => (inPartnerWork(r) ? partnerWork.indexOf(r) + 2 : reels.indexOf(r)); // partner work starts on mint
  const seriesViews = (r) => r.series.reduce((s, ep) => s + ep.views, 0);
  const where = (r) => [r.place !== r.title && r.place !== r.partner && r.place, r.area].filter(Boolean);

  // ---------- reel cards: the Instagram player, then what a brand needs to know ----------
  // Players load from Instagram's embed.js once a card comes near the screen.
  // Until then, or if Instagram is blocked, the card shows a colored cover that
  // links to the reel.
  let igScript = null;
  function loadInstagram() {
    if (window.instgrm) return Promise.resolve();
    igScript ||= new Promise((ok, fail) => {
      const s = el("script", { src: "https://www.instagram.com/embed.js", async: true });
      s.onload = ok;
      s.onerror = fail;
      document.body.append(s);
    });
    return igScript;
  }
  // Instagram's player squeezes its header below about 380px: a long audio name
  // wraps to three lines and runs into the video. So on a card narrower than
  // 400px, lay the player out at 400px and scale it down to fit.
  const IG_MIN = 400;
  function fitPlayer(slot) {
    const f = $("iframe", slot);
    if (!f || !slot.clientWidth) return; // its tab is hidden; the ResizeObserver refits it when it shows
    const scale = Math.min(1, slot.clientWidth / IG_MIN);
    slot.classList.toggle("scaled", scale < 1);
    slot.style.setProperty("--ig-scale", scale);
    slot.style.height = scale < 1 ? `${f.offsetHeight * scale}px` : ""; // the scaled player's height on the page
  }
  const playerResized = new ResizeObserver((entries) => entries.forEach((en) => fitPlayer(en.target.closest(".player")))); // embed.js sets the height
  const playerAdded = new MutationObserver((records) =>
    records.forEach((rec) =>
      rec.addedNodes.forEach((n) => {
        if (n.tagName !== "IFRAME") return;
        playerResized.observe(n);
        fitPlayer(rec.target);
      })
    )
  );
  addEventListener("resize", () => $$(".player").forEach(fitPlayer));
  const nearScreen = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        nearScreen.unobserve(en.target);
        playerAdded.observe(en.target, { childList: true });
        // embed.js swaps this blockquote for the player; the cover inside stays if it can't
        en.target.replaceChildren(
          el("blockquote", { class: "instagram-media", "data-instgrm-permalink": en.target.dataset.url, "data-instgrm-version": "14" }, ...en.target.childNodes)
        );
        loadInstagram()
          .then(() => window.instgrm?.Embeds.process())
          .catch(() => {});
      }),
    { rootMargin: "800px 0px" }
  );
  // owner: the card's reel, when src is one of its videos
  function player(src, owner = src) {
    const title = owner === src ? src.title : `${owner.title}: ${src.title}`;
    const fallback = src.url
      ? el(
          "a",
          { class: "ig-fallback", href: src.url, target: "_blank", rel: "noopener", "aria-label": `Watch ${title} on Instagram` },
          cover(src, colorOf(owner)),
          el("span", { class: "ig-watch", text: "Watch on Instagram ↗" })
        )
      : el("div", { class: "no-player" }, cover(src, colorOf(owner)), el("span", { class: "ig-watch no-link", text: "Instagram Link Coming Soon" }));
    const slot = el("div", { class: "player", "data-reel": owner.id, "data-url": src.url || "" }, fallback);
    if (src.url) nearScreen.observe(slot);
    return slot;
  }
  // the numbers under a featured reel's player
  function keyNumbers(r) {
    const s = r.stats;
    const views = r.series ? [`Finale ${short(s.views)} views`, `${short(seriesViews(r))} across ${r.series.length} reels`] : [`${short(s.views)} views`];
    return [...views, `${short(s.shares)} shares`, `${short(s.saves)} saves`].join(" · ");
  }
  // partner: true for the Partner Work cards, which lead with the brand
  function caption(r, partner) {
    const q = pullQuote(noteFor(r));
    const name = partner ? r.partner : r.title;
    return [
      el("span", { class: "mono card-kind", text: [!partner && picks.includes(r.id) && "Picked for You", ...kindOf(r)].filter(Boolean).join(" · ") }),
      el("h3", { class: "name", text: name }),
      el("span", { class: "mono", text: [partner && r.code && `Code ${r.code}`, ...where(r), r.posted && month(r.posted)].filter(Boolean).join(" · ") }),
      el("span", { class: "nums", text: partner ? leadLine(r) : keyNumbers(r) }),
      q.text ? el("span", { class: "quote" }, q.marked ? el("mark", { text: q.text }) : q.text) : null,
      el("button", {
        type: "button",
        class: "btn alt open-stats",
        "aria-label": `${name}: stats and notes`,
        text: "Stats & Notes →",
        onclick: () => openReel(r.id, "push"),
      }),
    ].filter(Boolean);
  }
  function card(r, partner) {
    // a brand with more than one reel gets a card across the row, its reels side by side
    const media = r.videos
      ? el("div", { class: "players" }, r.videos.map((v) => el("div", { class: "video" }, el("span", { class: "mono video-title", text: v.title }), player(v, r))))
      : player(r);
    return el("article", { class: r.videos ? "reel multi" : "reel", "data-card": r.id }, media, el("div", { class: "cap" }, caption(r, partner)));
  }
  // Moving a player in the page can reload it, so cards are built once and only
  // moved when the order changes (moveBefore keeps the player playing where supported).
  const cards = new Map();
  const partnerCards = new Map(); // Partner Work, built with that section below
  function place(grid, node, ref) {
    if (node.isConnected && grid.moveBefore) grid.moveBefore(node, ref);
    else grid.insertBefore(node, ref);
  }

  function renderGrid() {
    $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === state.filter));
    const list = visible();
    const views = list.reduce((s, r) => s + r.stats.views, 0);
    const shares = list.reduce((s, r) => s + r.stats.shares, 0);
    $("[data-summary]").textContent = list.length
      ? [`${list.length} ${list.length === 1 ? "reel" : "reels"}`, `${short(views)} views`, `${short(shares)} shares`, asOfText].filter(Boolean).join(" · ")
      : "No reels here yet.";

    const grid = $("[data-reels]");
    list.forEach((r, i) => {
      if (!cards.has(r.id)) cards.set(r.id, card(r, false));
      const c = cards.get(r.id);
      c.hidden = false;
      $(".cap", c).replaceChildren(...caption(r, false)); // notes can change in edit mode
      if (grid.children[i] !== c) place(grid, c, grid.children[i] || null);
    });
    for (const [id, c] of cards) if (!list.some((r) => r.id === id)) c.hidden = true;
    for (const [id, c] of partnerCards) $(".cap", c).replaceChildren(...caption(byId[id], true));
  }

  // ---------- one reel's stats and notes ----------
  const dlg = $("dialog.sheet");
  const sheet = $("[data-sheet]");
  let pushed = false;

  // "Stats as of Dec 2026", "Early Stats · As of Dec 2026" for a reel under a week
  // old, or the reel's own statsNote, e.g. "The Finale's Stats · As of Dec 2026"
  const pulled = S.pulledAt ? Date.parse(S.pulledAt) : 0;
  const isEarly = (r) => pulled && r.latest && pulled - Date.parse(r.latest) < 7 * 864e5;
  function statsLabel(r) {
    const n = r.videos?.length;
    const which = n ? ` for ${n === 2 ? "Both" : `All ${n}`} Reels, Added Up` : "";
    const name = r.statsNote || (isEarly(r) ? "Early Stats" : n ? "Stats" : "");
    return name ? `${name}${which} · As of ${asOf}` : `Stats as of ${asOf}`;
  }
  const hint = (text) => el("span", { class: "hint", text });
  // a collab's reels: "Dec 23 and Dec 27, 2026", or "Dec 2 to Dec 27, 2026" for more
  const postedDays = (r) =>
    r.latest && r.latest !== r.posted
      ? `${when(r.posted, { month: "short", day: "numeric" })} ${r.videos?.length > 2 ? "to" : "and"} ${day(r.latest)}`
      : day(r.posted);
  const stat = (label, value, extra) =>
    el("div", { class: "rstat" }, el("span", { class: "mono", text: label }), el("b", { text: value }), extra || null);

  function statGrid(r) {
    const s = r.stats;
    // raw numbers only, no comparisons with other reels
    const cells = [
      stat("Views", full(s.views)),
      s.reach != null ? stat("Accounts Reached", full(s.reach)) : null,
      stat("Shares", full(s.shares), hint("Sent to someone")),
      stat("Saves", full(s.saves), hint("Saved for later")),
      stat("Likes", full(s.likes), hint(`${full(s.comments)} ${s.comments === 1 ? "comment" : "comments"}`)),
      stat("Engagement", pct(er(r))),
      s.skip != null ? stat("Skip Rate", pct(s.skip, 0), hint("Swiped away in 3s")) : null,
      s.avgWatch != null ? stat("Avg Watch", secs(s.avgWatch)) : null,
    ];
    if (r.redemptions != null) cells.unshift(stat("Code Redemptions", full(r.redemptions)));
    return el("div", { class: "rstats" }, cells);
  }

  // a series' reels, or a collab's: each one's date, views and watch time
  function seriesList(r) {
    const eps = r.series || r.videos?.map((v) => ({ title: v.title, url: v.url, ...v.stats }));
    if (!eps?.length) return null;
    const total = eps.reduce((n, ep) => n + ep.views, 0);
    const head = r.series ? `The Series · ${eps.length} Reels` : eps.length === 2 ? "Both Reels" : `The ${eps.length} Reels`;
    return el(
      "div",
      { class: "series" },
      el("p", { class: "mono", text: `${head} · ${full(total)} Views` }),
      el(
        "ol",
        {},
        eps.map((ep) =>
          el(
            "li",
            {},
            el("span", { text: when(ep.posted, { month: "short", day: "numeric" }) }),
            el("span", { class: "ep-stats", text: [ep.title, `${full(ep.views)} views`, ep.avgWatch != null && `${secs(ep.avgWatch)} watch`].filter(Boolean).join(" · ") }),
            el("a", {
              href: ep.url,
              target: "_blank",
              rel: "noopener",
              text: "Watch ↗",
              "aria-label": `Watch ${ep.title || `the ${day(ep.posted)} reel`}, ${full(ep.views)} views, on Instagram`,
            })
          )
        )
      )
    );
  }

  function noteCard(r) {
    const text = noteOf(r.id);
    if (!text && !editing) return null;
    const box = el("div", { class: "note-body", "data-placeholder": "Write a note about this reel…" });
    box.innerHTML = noteHTML(editing ? text : withNumbers(text, r)); // edit mode keeps {views} and the like as written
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

  // "Creator Collab · Via Snackpass Creators Program", or "Organic · Side Quest · Series · 6 Reels"
  const kindOf = (r) =>
    (r.partner
      ? [r.deal || "Collab", r.via && `Via ${r.via}`, r.videos && `${r.videos.length} Reels`]
      : ["Organic", r.tag, r.series && `Series · ${r.series.length} Reels`]
    ).filter(Boolean);
  // prev / next walk through the reel's own group: the grid as shown, or the partner work
  const groupOf = (r) =>
    inPartnerWork(r) ? partnerWork : visible().some((x) => x.id === r.id) ? visible() : [...reels].sort(sorters.featured);

  function renderSheet(r) {
    const list = groupOf(r);
    const at = list.findIndex((x) => x.id === r.id);
    const posted = r.videos ? `Posted ${postedDays(r)}` : r.posted && `${r.series ? "Finale posted" : "Posted"} ${day(r.posted)}`;
    const meta = [...where(r), posted, r.code && `Code ${r.code}`].filter(Boolean).join(" · ");

    // the thumbnail opens the reel too; the button below is the one keyboards and screen readers use
    const pic = cover(r, colorOf(r));
    const media = el(
      "div",
      { class: "sheet-media" },
      r.url ? el("a", { class: "sheet-cover", href: r.url, target: "_blank", rel: "noopener", tabindex: "-1", "aria-hidden": "true" }, pic) : pic
    );
    if (r.url) media.append(el("a", { class: "btn", href: r.url, target: "_blank", rel: "noopener", text: "Watch on Instagram ↗" }));
    else if (!r.videos) media.append(el("p", { class: "mono no-link", text: "Instagram Link Coming Soon" })); // a collab's reels each link below

    const results = (r.results || []).filter((x) => x.text);
    const info = el(
      "div",
      { class: "sheet-info" },
      el("p", { class: "mono kicker", text: kindOf(r).join(" · ") }),
      el("h3", { class: "sheet-title", id: "sheet-title", text: r.title }),
      el("p", { class: "meta", text: meta }),
      el("p", { class: "mono stats-note", text: statsLabel(r) }),
      statGrid(r),
      noteCard(r),
      seriesList(r),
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
    if (!reelFromHash()) return;
    if (pushed) {
      pushed = false;
      history.back();
    } else history.replaceState(history.state, "", location.pathname + location.search + (tab && tab !== tabIds[0] ? "#" + tab : ""));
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
  // links like href="#reel-oval-studio" (the Partner Work cards) open the pop-up
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#reel-"]');
    if (!a) return;
    e.preventDefault();
    openReel(decodeURIComponent(a.getAttribute("href").slice(6)), "push");
  });

  // ---------- Partner Work ----------
  function leadLine(r) {
    const views = `${short(r.stats.views)} views${r.videos ? ` across ${r.videos.length} reels` : ""}`;
    if (r.redemptions != null) return `${full(r.redemptions)} code redemptions`;
    if (r.lead === "engagement") return `${pct(er(r))} engagement · ${views}`;
    if (r.lead === "shares") return `${short(r.stats.shares)} shares · ${views}`;
    return `${views} · ${short(r.stats.likes)} likes`;
  }
  // every collab, newest first: featured reels made with a brand, then the partner work
  const collabs = [...reels.filter((r) => r.partner), ...partnerWork].sort(sorters.newest);
  const also = K.alsoWorkedWith || [];
  const snack = K.snackpass?.url ? K.snackpass : null;
  if (!collabs.length && !also.length && !snack) {
    $("#tab-partners").remove();
    $('.tabs a[href="#partners"]').remove();
  } else {
    collabs.forEach((r) => partnerCards.set(r.id, card(r, true)));
    $("[data-partners]").append(...partnerCards.values());
    if (also.length) {
      const line = $("[data-also]");
      line.hidden = false;
      line.append(el("span", { class: "mono", text: "Also Worked With" }), " ", also.join(" · "));
    }
    if (snack) {
      const line = $("[data-snackpass]");
      line.hidden = false;
      line.append(
        el("span", { text: snack.text || "" }),
        el("a", { class: "btn alt", href: snack.url, target: "_blank", rel: "noopener", text: `${snack.label || "Snackpass Media Kit"} ↗` })
      );
    }
  }

  // ---------- The Short Version: best reels, audience, collabs in one screen ----------
  // a reel in one line, raw numbers only: its views and whichever of shares or
  // saves stood out more, e.g. "147K views · 6.5K shares" or "18.4K views · 343 saves"
  function headline(r) {
    if (r.series) return `${short(seriesViews(r))} views across ${r.series.length} reels`;
    const B = K.baseline || {};
    const above = (k, per1k) => (r.stats[k] / r.stats.views) * 1000 / (per1k || 1); // vs the median reel, per 1,000 views
    const pick = above("saves", B.savesPer1k) > above("shares", B.sharesPer1k) ? "saves" : "shares";
    return `${short(r.stats.views)} views · ${short(r.stats[pick])} ${pick}`;
  }
  const item = (name, text, href, external) => {
    const kids = [el("b", { text: name }), el("span", { text })];
    if (!href) return el("li", {}, ...kids);
    return el("li", {}, el("a", { href, ...(external ? { target: "_blank", rel: "noopener" } : {}) }, ...kids));
  };
  const topCountry = (aud.countries || [])[0];
  const inCountry = (name) => `in ${/^United /.test(name) ? "the " : ""}${name}`;
  const columns = [
    {
      title: "Best Reels",
      items: [...reels].sort(sorters.featured).map((r) => item(r.title, [headline(r), r.partner && r.deal].filter(Boolean).join(" · "), `#reel-${r.id}`)),
      more: ["#reels", "Every Reel, With Stats →"],
    },
    {
      title: "Audience",
      items: [
        aud.followers && item(full(aud.followers), "followers"),
        aud.bayArea && item(`At least ${pct(share(aud.bayArea), 0)}`, "in Bay Area cities"),
        topAge && item(pct(share(topAge[1]), 0), `aged ${topAge[0]}`),
        topCountry && item(pct(share(topCountry[1]), 0), inCountry(topCountry[0])),
      ].filter(Boolean),
      more: ["#audience", "Full Breakdown →"],
    },
    {
      title: "Collabs",
      items: [
        // the Snackpass media kit link sits once, under Partner Work
        ...collabs.map((r) => item(r.partner, [r.deal, r.videos && `${r.videos.length} reels`, r.via && `via ${r.via}`, r.code && `code ${r.code}`].filter(Boolean).join(" · "), `#reel-${r.id}`)),
      ],
      more: ["#partners", "Partner Work →"],
    },
  ].filter((c) => c.items.length);
  $("[data-brief]").append(
    ...columns.map((c) =>
      el(
        "div",
        { class: "brief-col" },
        el("p", { class: "mono", text: c.title }),
        el("ul", {}, c.items),
        $("#tab-" + c.more[0].slice(1)) ? el("a", { class: "more", href: c.more[0], text: c.more[1] }) : null
      )
    )
  );
  // Work With Me: email, Instagram and Threads as big buttons with their icons
  const icon = (id) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ico");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#i-${id}`);
    svg.append(use);
    return svg;
  };
  const contactChip = (id, label, value, href, color, external) =>
    el(
      "a",
      { class: "contact-link", href, style: `--c: var(--${color})`, ...(external ? { target: "_blank", rel: "noopener" } : {}) },
      icon(id),
      // an email address may wrap after its @, never mid-word
      el("span", {}, el("span", { class: "mono", text: label }), el("b", {}, ...value.split(/(?<=@)/).flatMap((part, i) => (i ? [el("wbr"), part] : [part]))))
    );
  const colorsFor = { Instagram: "peach", Threads: "mint" };
  $("[data-brief-contact]").append(
    el("p", { class: "mono", text: "Work With Me" }),
    el(
      "div",
      { class: "contact-links" },
      contactChip("mail", "Email", K.email, mailto, "yellow"),
      ...profiles.map((p) => contactChip(p.name.toLowerCase(), p.name, `@${p.name === "Threads" ? K.threads : K.instagram}`, p.url, colorsFor[p.name], true))
    )
  );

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
  function printReel(r) {
    const s = r.stats;
    const note = el("div", { class: "note-body" });
    note.innerHTML = noteHTML(noteFor(r));
    const series = r.series && r.series.reduce((sum, ep) => sum + ep.views, 0);
    const links = r.videos ? r.videos.map((v) => v.url) : [r.url];
    return el(
      "article",
      { class: "print-reel" },
      el("b", { text: r.title }),
      el("p", { class: "mono", text: [...kindOf(r), ...where(r), r.posted && (r.videos ? postedDays(r) : day(r.posted)), r.code && `Code ${r.code}`, ...links].filter(Boolean).join(" · ") }),
      el("p", {
        text:
          `${statsLabel(r)}: ${full(s.views)} views · ${s.reach != null ? `${full(s.reach)} reached · ` : ""}${full(s.shares)} shares · ` +
          `${full(s.saves)} saves · ${full(s.likes)} likes · ${full(s.comments)} comments · ${pct(er(r))} engagement` +
          (s.avgWatch != null ? ` · ${secs(s.avgWatch)} avg watch` : "") +
          (s.skip != null ? ` · ${pct(s.skip, 0)} skip rate` : "") +
          (r.redemptions != null ? ` · ${full(r.redemptions)} code redemptions` : ""),
      }),
      series ? el("p", { class: "res", text: `Whole series: ${r.series.length} reels, ${full(series)} views` }) : null,
      r.videos
        ? el("p", { class: "res", text: "Each reel: " + r.videos.map((v) => `${v.title}, ${full(v.stats.views)} views`).join("; ") })
        : null,
      note,
      ...(r.results || []).map((x) => el("p", { class: "res", text: `${x.source === "partner" ? "Partner reported" : "Observed"}: ${x.text}` }))
    );
  }
  $("[data-print-reels]").append(
    el("h3", { text: "Featured Reels in Detail" }),
    ...[...reels].sort(sorters.featured).map(printReel),
    partnerWork.length ? el("h3", { text: "Partner Work in Detail" }) : null,
    ...partnerWork.map(printReel)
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

  // ---------- tabs: one section at a time, like the main site ----------
  // The URL hash picks the tab (#audience, #reels, ...), so links, the back
  // button and bookmarks all work. Sections are named "tab-..." so a hash never
  // makes the browser jump past the header. A reel's link (#reel-...) opens its
  // pop-up over whichever tab is showing.
  const tabs = $$(".tabs a");
  const sections = $$(".paper > section");
  const tabIds = sections.map((s) => s.id.replace("tab-", ""));
  let tab = null;
  function showTab(id, scroll) {
    if (!tabIds.includes(id)) id = tabIds[0];
    tab = id;
    sections.forEach((s) => s.classList.toggle("active", s.id === "tab-" + id));
    tabs.forEach((t) => {
      const on = t.getAttribute("href") === "#" + id;
      t.classList.toggle("on", on);
      if (on) {
        t.setAttribute("aria-current", "page");
        t.parentElement.scrollTo({ left: Math.max(0, t.offsetLeft - 24) });
      } else t.removeAttribute("aria-current");
    });
    if (scroll) {
      const top = $(".book").getBoundingClientRect().top + scrollY - 70;
      if (scrollY > top) scrollTo({ top: Math.max(0, top) });
    }
  }
  // the tab a URL asks for: a tab's own hash, or for a reel, the tab it's on
  function tabFor(hash) {
    const h = hash.slice(1);
    if (tabIds.includes(h)) return h;
    const r = h.startsWith("reel-") && byId[decodeURIComponent(h.slice(5))];
    if (r) return inPartnerWork(r) && tabIds.includes("partners") ? "partners" : "reels";
    return null;
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!tabIds.includes(id)) return;
    e.preventDefault();
    if (location.hash !== "#" + id) history.pushState(null, "", location.pathname + location.search + "#" + id);
    showTab(id, true);
  });
  addEventListener("popstate", () => {
    if (reelFromHash()) return; // a reel's pop-up opens over the current tab
    showTab(tabFor(location.hash) || tabIds[0], false);
  });
  showTab(tabFor(location.hash) || tabIds[0], false);

  const bar = $(".tabs");
  const onScroll = () => bar.classList.toggle("stuck", bar.getBoundingClientRect().top <= 0 && scrollY > 0);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Desktop: make the page just tall enough for the side tabs (phones put
  // them above the page, so there it's only as tall as the tab's content).
  const tabNav = bar.querySelector("nav");
  const paper = $(".paper");
  const fitPaper = () => {
    const side = getComputedStyle(tabNav).flexDirection === "column";
    // the tabs are pinned while you scroll, so measure from where they start
    const top = bar.offsetTop + parseFloat(getComputedStyle(tabNav).marginTop);
    const need = top + tabNav.offsetHeight - paper.offsetTop + 18;
    paper.style.setProperty("--tabs-h", side ? need + "px" : "0px");
  };
  new ResizeObserver(fitPaper).observe(tabNav);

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
    const notes = { ...BASE_NOTES, ...drafts };
    const ids = all.map((r) => r.id);
    const keys = [...ids, ...Object.keys(notes).filter((k) => !ids.includes(k))].filter((k) => notes[k]);
    return (
      "// Your notes on each featured reel, keyed by the reel's id in data.js.\n" +
      "//   ==text==   draws a highlighter over text (the first one also shows on the reel's card)\n" +
      "//   **text**   bold\n" +
      "//   a blank line (\\n\\n) starts a new paragraph\n" +
      "// Easiest way to write them: open katiek.im/media-kit/?edit, write in each\n" +
      '// reel\'s pop-up, then press "Copy notes.js" and paste it over this file.\n' +
      "// Numbers here are rounded down, the same as the page (324,747 is 324K).\n" +
      "window.MEDIA_KIT_NOTES = {\n" +
      keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(notes[k])}`).join(",\n") +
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

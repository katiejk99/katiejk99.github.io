// =============================================================
// @hungy_kt media kit: the reels, their links and the page's words.
//
// This file is the words and links. The numbers (every reel's stats, the
// 2026 totals, followers and audience) live in stats.js, which a daily
// refresh rewrites from Instagram Insights through Windsor.ai: see
// tools/media-kit-refresh.md. The page matches each reel here to its stats
// by the shortcode in its url, so a reel needs its link before it has numbers.
//
// Your written notes on each reel live in notes.js, keyed by reel id.
// Page copy (headline, process steps) lives in index.html.
// =============================================================

window.MEDIA_KIT = {
  sample: false,
  email: "hungy.ktkim@gmail.com", // content-creation inbox
  instagram: "hungy_kt",
  threads: "hungy_kt", // linked next to Instagram; leave blank to hide

  // the median reel from Jun to Dec 2026. Not shown on the page (raw numbers
  // only): it only picks whether a reel's line in The Short Version shows its
  // shares or its saves, whichever is further above this median per 1,000 views
  baseline: {
    window: "Jun to Dec 2026",
    views: 2900,
    skip: 43, // % of views that swiped away in the first 3 seconds
    avgWatch: 7.8, // seconds
    sharesPer1k: 1.6,
    savesPer1k: 2.2,
    engagement: 3.0, // % = (likes + comments + shares + saves) ÷ views
  },

  // ---------- Featured reels, in this order ----------
  // id:        short and unique; it is the link to the reel's pop-up,
  //            e.g. katiek.im/media-kit/#reel-apple-park
  // url:       the reel's Instagram link (blank shows "Link Coming Soon")
  // cover:     a 9:16 image in covers/, e.g. "covers/apple-park.jpg"
  //            (blank shows a colored card with the view count)
  // statsNote: replaces "Stats" in "Stats · As of Dec 2026" above the reel's
  //            numbers. Reels under a week old show "Early Stats" on their own.
  // series:    for a run of reels: each one's url, in order. The reel's own
  //            url (and stats) are the finale's
  // tag:       an extra label for an organic reel, e.g. "Side Quest"
  // partner:   for a collab, the brand; it then also gets a Partner Work card
  //            (deal, via and lead work as in partnerWork below)
  // results:   optional outcomes; source "partner" = the brand told you,
  //            "observed" = you saw it yourself
  reels: [
    {
      id: "dim-sum-symphony",
      url: "https://www.instagram.com/reel/DWK3saUjChm/",
      cover: "covers/dim-sum-symphony.jpg",
      title: "Dim Sum Symphony",
      place: "Nova Vista Symphony",
      area: "",
    },
    {
      id: "in-n-out",
      url: "https://www.instagram.com/reel/DZO9zvCOMpa/",
      cover: "covers/in-n-out.jpg",
      title: "In-N-Out for the Road",
      place: "In-N-Out",
      area: "",
      tag: "Side Quest",
    },
    {
      // organic: went to the show and made a reel about it, not a collab
      id: "phantom-of-the-opera",
      url: "https://www.instagram.com/reel/Dekmv-4h4lP/",
      cover: "covers/phantom-of-the-opera.jpg",
      title: "The Phantom of the Opera",
      place: "Center for the Performing Arts",
      area: "San Jose",
    },
    {
      id: "state-bird",
      url: "https://www.instagram.com/reel/Ddra67CNXJA/",
      cover: "covers/state-bird.jpg",
      title: "State Bird Provisions",
      place: "State Bird Provisions",
      area: "San Francisco",
    },
    {
      id: "apple-park",
      url: "https://www.instagram.com/reel/DdFsyojPGDj/",
      cover: "covers/apple-park.jpg",
      title: "Apple Park Water Bottle Quest",
      place: "Apple Park Visitor Center",
      area: "Cupertino",
      tag: "Side Quest",
      statsNote: "The Finale's Stats",
      series: [
        { url: "https://www.instagram.com/reel/DZ-23h_yInh/" },
        { url: "https://www.instagram.com/reel/DaCL_c5JW-J/" },
        { url: "https://www.instagram.com/reel/DaYPbLyJosn/" },
        { url: "https://www.instagram.com/reel/DaXeH8LPX6X/" },
        { url: "https://www.instagram.com/reel/DdFNNe0S6gd/" },
        { url: "https://www.instagram.com/reel/DdFsyojPGDj/" },
      ],
      results: [{ source: "observed", text: "An Apple Park Visitor Center employee recognized me from the reels at checkout." }],
    },
    {
      id: "yutori",
      // posted as a trial reel, then shared to the main feed; the link stayed
      // the same. Organic, not a collab
      url: "https://www.instagram.com/reel/DhLTEX9SST1/",
      cover: "covers/yutori.jpg",
      title: "Yutori",
      place: "Yutori",
      area: "Palo Alto",
    },
  ],

  // ---------- Partner work: its own section, not in the reel grid ----------
  // The section also lists the featured reels that have a partner. Same
  // fields as a reel, plus:
  // partner:     the brand
  // deal:        what kind of collab it was
  // via:         the program it came through, if any
  // lead:        the number the card leads with: "engagement", "shares" or "views"
  // code:        a discount code, if there was one
  // redemptions: code uses, once the brand shares them; replaces views on the card
  // videos:      more than one reel for the same brand: each one's title, url and
  //              cover. Its card plays them all, and its numbers are theirs added up
  partnerWork: [
    {
      id: "q-specialty",
      partner: "Q Specialty Coffee",
      deal: "Creator Collab",
      lead: "views",
      title: "Q Specialty Coffee",
      place: "Q Specialty Coffee",
      area: "San Francisco",
      videos: [
        { title: "At the Café", url: "https://www.instagram.com/reel/DhSXHAQBvPC/", cover: "covers/q-specialty-cafe.jpg" },
        { title: "Strawberry Matcha at Home", url: "https://www.instagram.com/reel/DheAt_zhVZI/", cover: "covers/q-specialty-matcha.jpg" },
      ],
    },
    {
      id: "cafe-kazka",
      // posted as a trial reel, then shared to the main feed on Dec 21, 2026;
      // the link stayed the same
      url: "https://www.instagram.com/reel/DhMGMG-BhB0/",
      cover: "covers/cafe-kazka.jpg",
      title: "Café Kazka",
      place: "Café Kazka",
      area: "Foster City",
      partner: "Café Kazka",
      deal: "Creator Collab",
      via: "Snackpass Creators Program",
      lead: "shares",
    },
    {
      id: "oval-studio",
      partner: "Oval Studio",
      deal: "Creator Collab",
      lead: "engagement",
      url: "https://www.instagram.com/reel/DdEtF3kTPU7/",
      cover: "covers/oval-studio.jpg",
      title: "Oval Studio Salt Bread",
      place: "Oval Studio",
      area: "",
    },
    {
      id: "hanpoom-pan",
      partner: "Hanpoom",
      deal: "Brand Collab",
      lead: "views",
      code: "PAN12",
      redemptions: null,
      url: "https://www.instagram.com/reel/DcCx8z9uRKL/",
      cover: "covers/hanpoom-pan.jpg",
      title: "Hanpoom Eisenberg Pan",
      place: "Hanpoom",
      area: "",
    },
  ],

  // Other brands, listed under Partner Work. Add a name only after you've
  // confirmed it's OK to show.
  alsoWorkedWith: [],

  // A link under Partner Work to the collabs done through the Snackpass app
  snackpass: {
    url: "https://snackpass.co/media-kit/hungy_kt",
    label: "My Snackpass Media Kit",
    text: "More collabs, done through the Snackpass Creators Program.",
  },

  // ---------- Work Together ----------
  showRates: false, // false shows "Rates on Request" instead of the numbers below
  packages: [
    {
      name: "One Reel",
      rate: 600,
      includes: [
        "One 20–45 second reel on @hungy_kt",
        "Collab post, so it shows on your profile too",
        "Story share on posting day",
        "Stats report 7 days after posting",
      ],
    },
    {
      name: "Reel + Stories",
      rate: 850,
      includes: ["One reel, as above", "Three-frame story set with a link sticker", "Story highlight kept up for 30 days", "Stats report 7 days after posting"],
    },
    {
      name: "Tasting Series",
      rate: null, // null = always "Custom"
      includes: ["Three reels over 4–6 weeks", "Menu launches, seasonal items or a neighborhood guide", "Monthly stats report"],
    },
  ],
  addOns: [
    ["Paid Usage Rights", "Run the reel as your own ad; priced per 30 days"],
    ["Raw Footage", "Unedited clips for your own channels"],
    ["Rush Turnaround", "Posted within 5 days of the visit"],
  ],
};

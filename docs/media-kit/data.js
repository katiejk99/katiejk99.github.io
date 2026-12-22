// =============================================================
// @hungy_kt media kit: the numbers and the reels.
//
// Numbers come from Instagram Insights through Windsor.ai (connector
// "instagram", account hungy_kt), pulled Dec 21, 2026. A null field means
// Instagram didn't report it, not zero.
//
// Rules for this file:
//   - Use numbers as pulled. The page rounds them down for display.
//   - "vs" multiples compare a reel with the median reel from Jun to Dec
//     2026 (see baseline). Shares and saves are compared per 1,000 views.
//     Recompute them if the window changes. They aren't industry benchmarks.
//   - When you refresh the numbers, change asOf too.
//
// Your written notes on each reel live in notes.js, keyed by reel id.
// Page copy (headline, process steps) lives in index.html.
// =============================================================

window.MEDIA_KIT = {
  sample: false,
  asOf: "2026-12-21", // the day these numbers were pulled; shown as "As of Dec 2026"
  email: "hungy.ktkim@gmail.com", // content-creation inbox
  instagram: "hungy_kt",
  threads: "hungy_kt", // linked next to Instagram; leave blank to hide

  // ---------- The Short Version: every reel posted in 2026 ----------
  year: {
    label: "2026",
    reels: 305,
    views: 1460000,
    shares: 18900,
    saves: 4100,
    likes: 53800,
    over10k: 16,
    over50k: 5,
    over100k: 2,
  },

  // the median reel from Jun to Dec 2026, which every "vs" multiple was worked
  // out against. Neither is shown on the page (raw numbers only); vs only picks
  // whether a reel's line in The Short Version shows its shares or its saves
  baseline: {
    window: "Jun to Dec 2026",
    views: 2900,
    skip: 43, // % of views that swiped away in the first 3 seconds
    avgWatch: 7.8, // seconds
    sharesPer1k: 1.6,
    savesPer1k: 2.2,
    engagement: 3.0, // % = (likes + comments + shares + saves) ÷ views
  },

  // ---------- Audience: follower counts from Insights ----------
  // total is the followers Instagram has location, age and gender for
  // (followers is the full count). Cities only list places with 3+ followers.
  audience: {
    followers: 889, // Windsor, Dec 21, 2026 at 18:57 UTC
    total: 876,
    bayArea: 235, // San Francisco, San Jose, Santa Clara, Mountain View, Sunnyvale,
    // Fremont, Oakland, Berkeley, Milpitas, Redwood City, South San Francisco,
    // Cupertino, Emeryville, Union City, San Mateo, San Leandro, Concord
    cities: [
      ["San Francisco", 70],
      ["New York", 53],
      ["San Jose", 50],
      ["Calgary", 22],
      ["Santa Clara", 21],
      ["Los Angeles", 20],
    ],
    ages: [
      ["13–17", 15],
      ["18–24", 129],
      ["25–34", 494],
      ["35–44", 136],
      ["45–54", 53],
      ["55+", 49],
    ],
    gender: [
      ["Women", 326],
      ["Men", 239],
      ["Not Specified", 311],
    ],
    countries: [
      ["United States", 606],
      ["Canada", 60],
      ["United Kingdom", 52],
      ["Australia", 36],
    ],
  },

  // ---------- Featured reels, in this order ----------
  // id:        short and unique; it is the link to the reel's pop-up,
  //            e.g. katiek.im/media-kit/#reel-apple-park
  // url:       the reel's Instagram link (blank shows "Link Coming Soon")
  // cover:     a 9:16 image in covers/, e.g. "covers/apple-park.jpg"
  //            (blank shows a colored card with the view count)
  // posted:    when it went up, in UTC as Instagram reports it; the page
  //            shows the date in Pacific time
  // stats:     avgWatch is in seconds, skip is the % of views that swiped
  //            away in the first 3 seconds
  // vs:        multiples against the baseline above (views, shares, saves,
  //            avgWatch, engagement); not shown, see baseline
  // statsNote: replaces "Stats as of Dec 2026" above the reel's numbers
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
      posted: "2026-03-22T02:27:00Z",
      stats: { views: 324747, reach: 206620, likes: 20756, comments: 51, saves: 935, shares: 7952, avgWatch: 5.925, skip: 27.0 },
      vs: { shares: 15, engagement: 3 },
    },
    {
      id: "in-n-out",
      url: "https://www.instagram.com/reel/DZO9zvCOMpa/",
      cover: "covers/in-n-out.jpg",
      title: "In-N-Out for the Road",
      place: "In-N-Out",
      area: "",
      tag: "Side Quest",
      posted: "2026-06-06T06:09:44Z",
      stats: { views: 147969, reach: 106577, likes: 8590, comments: 112, saves: 611, shares: 6580, avgWatch: 8.095, skip: 42.9 },
      vs: { shares: 28, saves: 1.9, engagement: 3.5 },
    },
    {
      id: "korean-food-la",
      url: "https://www.instagram.com/reel/DcuZP1rv5wZ/",
      cover: "covers/korean-food-la.jpg",
      title: "Korean Food in LA",
      place: "Jinsol Gukbap + Rōk Cafe",
      area: "Los Angeles",
      posted: "2026-09-01T00:44:00Z",
      stats: { views: 18402, reach: 13868, likes: 408, comments: 5, saves: 343, shares: 194, avgWatch: 8.951, skip: 40.9 },
      vs: { saves: 8.4, shares: 6.7, engagement: 1.7 },
    },
    {
      id: "state-bird",
      url: "https://www.instagram.com/reel/Ddra67CNXJA/",
      cover: "covers/state-bird.jpg",
      title: "State Bird Provisions",
      place: "State Bird Provisions",
      area: "San Francisco",
      posted: "2026-09-24T17:43:00Z",
      stats: { views: 19102, reach: 16030, likes: 722, comments: 7, saves: 158, shares: 248, avgWatch: 12.245, skip: 29.4 },
      vs: { shares: 8.2, saves: 3.7, avgWatch: 1.6, engagement: 2 },
    },
    {
      id: "apple-park",
      url: "https://www.instagram.com/reel/DdFsyojPGDj/",
      cover: "covers/apple-park.jpg",
      title: "Apple Park Water Bottle Quest",
      place: "Apple Park Visitor Center",
      area: "Cupertino",
      tag: "Side Quest",
      posted: "2026-09-10T01:54:00Z",
      // these stats are the finale's; the whole series is listed below
      stats: { views: 34091, reach: 24712, likes: 1844, comments: 10, saves: 21, shares: 40, avgWatch: 19.706, skip: 23.6 },
      vs: { avgWatch: 2.5, engagement: 1.9 },
      statsNote: "The Finale's Stats · As of Dec 2026",
      series: [
        { url: "https://www.instagram.com/reel/DZ-23h_yInh/", posted: "2026-06-24T20:34:27Z", views: 56420, avgWatch: 15.45 },
        { url: "https://www.instagram.com/reel/DaCL_c5JW-J/", posted: "2026-06-26T04:33:16Z", views: 3089, avgWatch: 15.26 },
        { url: "https://www.instagram.com/reel/DaYPbLyJosn/", posted: "2026-07-04T17:10:22Z", views: 2629, avgWatch: 18.859 },
        { url: "https://www.instagram.com/reel/DaXeH8LPX6X/", posted: "2026-07-04T10:02:13Z", views: 2551, avgWatch: 18.386 },
        { url: "https://www.instagram.com/reel/DdFNNe0S6gd/", posted: "2026-09-09T21:21:00Z", views: 23366, avgWatch: 23.304 },
        { url: "https://www.instagram.com/reel/DdFsyojPGDj/", posted: "2026-09-10T01:54:00Z", views: 34091, avgWatch: 19.706 },
      ],
      results: [{ source: "observed", text: "An Apple Park Visitor Center employee recognized me from the reels at checkout." }],
    },
    {
      id: "yutori",
      // Still a trial reel, so it isn't on the main feed: no link or player
      // until it is. Once it's shared to the main feed, put its link in url
      // (as a trial it was https://www.instagram.com/reel/DhLTEX9SST1/; use the
      // new link if it changed). Stats pulled Dec 21 at 21:42 UTC, about
      // 29 hours after posting. Multiples computed against the baseline above.
      url: "",
      cover: "covers/yutori.jpg",
      title: "Yutori",
      place: "Yutori",
      area: "Palo Alto",
      posted: "2026-12-20T16:11:30Z",
      stats: { views: 21201, reach: 17944, likes: 282, comments: 4, saves: 205, shares: 168, avgWatch: 10.78, skip: 27.6 },
      vs: { shares: 4.9, saves: 4.3, avgWatch: 1.3 },
      statsNote: "Early Stats · Dec 2026",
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
  partnerWork: [
    {
      id: "cafe-kazka",
      // Posted as a trial reel and shared to the main feed on Dec 21, 2026;
      // the link stayed the same. Stats pulled Dec 21 at 18:48 UTC, about
      // 19 hours after posting. Multiples computed against the baseline above.
      url: "https://www.instagram.com/reel/DhMGMG-BhB0/",
      cover: "covers/cafe-kazka.jpg",
      title: "Café Kazka",
      place: "Café Kazka",
      area: "Foster City",
      partner: "Café Kazka",
      deal: "Creator Collab",
      via: "Snackpass Creators Program",
      lead: "shares",
      posted: "2026-12-20T23:38:16Z",
      stats: { views: 24757, reach: 20893, likes: 305, comments: 2, saves: 381, shares: 666, avgWatch: 10.25, skip: 41.0 },
      vs: { shares: 16, saves: 6.9, avgWatch: 1.3, engagement: 1.8 },
      statsNote: "First-Day Stats · Dec 2026",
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
      posted: "2026-09-09T16:39:00Z",
      stats: { views: 4554, reach: 3211, likes: 211, comments: 16, saves: 10, shares: 18, avgWatch: 8.514, skip: 39.5 },
      vs: { views: 1.5, shares: 2.5, engagement: 1.8 },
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
      posted: "2026-08-15T02:12:00Z",
      stats: { views: 5836, reach: 4734, likes: 132, comments: 8, saves: 25, shares: 7, avgWatch: 9.4, skip: 50.9 },
      vs: { views: 2, saves: 1.9 },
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

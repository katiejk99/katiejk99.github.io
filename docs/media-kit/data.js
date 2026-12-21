// =============================================================
// @hungy_kt media kit: the numbers and the reels.
//
// SAMPLE DATA. Every number, place and reel below is a placeholder.
// Copy real numbers from Instagram Insights (Professional Dashboard,
// last 90 days), then set `sample: false` to remove the banner.
//
// Your written notes on each reel live in notes.js, keyed by reel id.
// Page copy (headline, process steps) lives in index.html.
// =============================================================

window.MEDIA_KIT = {
  sample: true,
  updated: "2026-12-21", // the day you copied these numbers from Insights
  period: "Last 90 Days", // the Insights window the numbers cover
  email: "hungy.ktkim@gmail.com", // content-creation inbox
  instagram: "hungy_kt",

  // ---------- At a Glance ----------
  account: {
    followers: 12400,
    followerGrowth: 1150, // new followers in the period
    medianViews: 9800, // median views per reel; each reel is compared with this
    engagementRate: 9.6, // % = (likes + comments + saves + shares) ÷ accounts reached
    avgSaves: 410, // per reel
    avgShares: 280, // per reel
    bayArea: 71, // % of followers in Bay Area cities
  },

  // ---------- Audience (% of followers, from Insights > Audience) ----------
  audience: {
    cities: [
      ["San Francisco", 31],
      ["San Jose", 12],
      ["Oakland", 9],
      ["Palo Alto", 6],
      ["Berkeley", 5],
      ["Mountain View", 4],
    ],
    ages: [
      ["13–17", 1],
      ["18–24", 24],
      ["25–34", 47],
      ["35–44", 18],
      ["45–54", 6],
      ["55+", 4],
    ],
    gender: [
      ["Women", 64],
      ["Men", 36],
    ],
    countries: [
      ["United States", 88],
      ["Canada", 4],
      ["South Korea", 2],
    ],
  },

  // ---------- Featured reels ----------
  // id:        short and unique; it is the link to the reel's pop-up,
  //            e.g. katiek.im/media-kit/#reel-ramen-night
  // url:       the reel's Instagram link (blank hides "Watch on Instagram")
  // cover:     a 9:16 image in covers/, e.g. "covers/ramen-night.jpg"
  //            (blank shows a colored card with the place name)
  // partner:   the brand's name for a paid or gifted partnership; blank = organic
  // stats:     from the reel's Insights; avgWatch is in seconds,
  //            nonFollowers is the % of accounts reached who don't follow you
  // results:   optional outcomes; source "partner" = the brand told you,
  //            "observed" = you saw it yourself (comments, DMs, tags)
  reels: [
    {
      id: "ramen-night",
      url: "",
      cover: "",
      title: "The Ramen Line Worth Standing In",
      place: "Sample Ramen Bar",
      area: "Japantown, SF",
      category: "Restaurant",
      posted: "2026-10-04",
      length: 32,
      partner: "",
      stats: { views: 48200, reach: 39100, likes: 2400, comments: 118, saves: 1320, shares: 710, avgWatch: 14.2, nonFollowers: 74 },
      results: [{ source: "observed", text: "Comments filled with people tagging who they'd bring; 60+ DMs asking for the exact order." }],
    },
    {
      id: "morning-buns",
      url: "",
      cover: "",
      title: "Worth the 7am Alarm",
      place: "Sample Bakery",
      area: "Noe Valley, SF",
      category: "Bakery",
      posted: "2026-11-08",
      length: 24,
      partner: "Sample Bakery Co.",
      stats: { views: 31500, reach: 26800, likes: 1900, comments: 96, saves: 1480, shares: 520, avgWatch: 11.8, nonFollowers: 61 },
      results: [
        { source: "partner", text: "The featured morning bun sold out by 11am the Saturday after posting." },
        { source: "observed", text: "Top comment thread was people planning weekend visits." },
      ],
    },
    {
      id: "taco-crawl",
      url: "",
      cover: "",
      title: "Five Taquerias, One Afternoon, Ranked",
      place: "Sample Taqueria",
      area: "Mission, SF",
      category: "Restaurant",
      posted: "2026-09-12",
      length: 41,
      partner: "",
      stats: { views: 22800, reach: 19900, likes: 1500, comments: 210, saves: 900, shares: 640, avgWatch: 16.4, nonFollowers: 66 },
      results: [],
    },
    {
      id: "matcha-ranking",
      url: "",
      cover: "",
      title: "Ranking Six Matcha Lattes",
      place: "Sample Tea House",
      area: "Palo Alto",
      category: "Café",
      posted: "2026-11-29",
      length: 38,
      partner: "Sample Tea Co.",
      stats: { views: 18400, reach: 15600, likes: 1200, comments: 88, saves: 1100, shares: 450, avgWatch: 15.1, nonFollowers: 58 },
      results: [{ source: "partner", text: "The promo code in the caption was used 140 times in two weeks." }],
    },
    {
      id: "dim-sum",
      url: "",
      cover: "",
      title: "Sunday Dim Sum for Four",
      place: "Sample Dim Sum House",
      area: "Richmond, SF",
      category: "Restaurant",
      posted: "2026-08-23",
      length: 29,
      partner: "",
      stats: { views: 14100, reach: 12300, likes: 980, comments: 61, saves: 620, shares: 300, avgWatch: 12.0, nonFollowers: 52 },
      results: [],
    },
    {
      id: "kbbq",
      url: "",
      cover: "",
      title: "South Bay KBBQ, Honestly",
      place: "Sample Korean BBQ",
      area: "Santa Clara",
      category: "Restaurant",
      posted: "2026-12-06",
      length: 35,
      partner: "",
      stats: { views: 9900, reach: 8700, likes: 520, comments: 31, saves: 210, shares: 90, avgWatch: 13.3, nonFollowers: 47 },
      results: [],
    },
  ],

  // Partners with no featured reel (partners on featured reels are listed automatically)
  otherPartners: ["Sample Brand Co."],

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

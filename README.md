# katiejk99.github.io

Katie's personal website, served from `docs/` at [katiek.im](https://katiek.im).

- `docs/index.html` – the whole site (single page, "field notes in a notebook" style)
- `docs/style.css` – styles
- `docs/icons/katie.jpg` – profile photo
- `docs/Katie_Kim_Resume.pdf` – resume linked from the site
- `docs/media-kit/` – the @hungy_kt media kit at [katiek.im/media-kit/](https://katiek.im/media-kit/) (below)

The old `work.html`, `projects.html`, `education.html` and `resume.html` pages redirect to the matching section so existing links keep working.

## Media kit (`docs/media-kit/`)

A standalone page for brand outreach, reached from the Media Kit button in the main
site's top bar, by link, or through search. Its canonical address is
`https://katiek.im/media-kit/`, so search engines list that one address rather
than each `?for=` or `&pick=` link you send.

| File | What goes in it |
|---|---|
| `data.js` | The words and links: the six featured reels, partner work (a brand with more than one reel lists them in `videos`), packages and rates |
| `stats.js` | Every number from Instagram: each reel's stats, the 2026 totals, followers and audience. Written by `tools/media-kit-stats.py`; don't edit it by hand |
| `notes.js` | Your written note on each reel, keyed by reel id. `==words==` highlights them; the first highlight also shows on the reel's card. `{views}`, `{shares}`, `{saves}` and the like fill in the reel's latest numbers |
| `covers/` | Reel covers, 9:16 JPGs (up to 720×1280, under 200 KB), named in each reel's `cover`. They're the reels' own Instagram thumbnails (Windsor's `media_thumbnail_url`), saved here because those links expire. A cover shows in the pop-up, and on a card until its Instagram player loads |
| `index.html` | Page copy: headline, stickers, credentials, how-it-works steps |
| `kit.js`, `kit.css` | How it renders; builds on `../style.css` |

**Refreshing the numbers:** a daily scheduled task pulls them from Windsor.ai
(connector `instagram`, account hungy_kt), rewrites `stats.js` and merges the
change. The steps are in `tools/media-kit-refresh.md`, so you can also run them
yourself. The refresh script refuses a pull that's missing a reel or where views
went down, and leaves the page as it was. The pull's date sets "As of Dec 2026";
reels under a week old say "Early Stats". The page rounds every number down for
display (324,747 shows as 324K), and engagement is (likes + comments + shares +
saves) ÷ views. The page shows raw numbers only, never comparisons with your other
reels. The median reel in `baseline` only chooses whether a reel's line in The Short
Version shows shares or saves. The Beli ranks can't be pulled (Beli's terms ban
automated access), so they're typed into `index.html`. Rates stay hidden
("Rates on Request") until `showRates: true`.

**Tabs:** like the main site, the kit shows one section at a time (Overview,
Audience, Reels, Partners, Rates, Contact), with the tabs pinned to the top of the
screen on phones. The URL's `#` picks the tab, so links and the back button work.
Save as PDF still prints every section.

**The Short Version:** the one-screen summary at the top, for people who won't
scroll to the reels: the 2026 totals, each featured reel's views and its shares or
saves, the audience, the collabs and how to reach you. It's built from
`stats.js`, so it changes with each refresh. Printed or saved as a PDF, it's page 1
on its own.

**Rules from the handoff:** no em dashes in page copy; feature only the six
chosen reels (backups are swaps, not shown); a trial reel gets its link only once
it's on the main feed (use the new link if it changed); add a brand to
`alsoWorkedWith` only once it's confirmed OK to show.

**Writing notes:** open `katiek.im/media-kit/?edit` (or the local copy), open a reel,
type in its note, select words and press **Highlight**. Drafts stay in that browser;
press **Copy notes.js** (or **Download notes.js**) and paste it over `docs/media-kit/notes.js`.

**Links to send:**

- `katiek.im/media-kit/` – the kit, opening on Overview
- `katiek.im/media-kit/#audience` – opens that tab (`#reels`, `#partners`, `#work-together` and `#contact` work the same way)
- `katiek.im/media-kit/#reel-<id>` – opens one reel's stats and notes over its tab, e.g. `#reel-apple-park`
- `katiek.im/media-kit/?for=Brand%20Name` – "Prepared for Brand Name", and the email button fills in the brand
- `katiek.im/media-kit/?for=Brand%20Name&pick=<id>,<id>` – those reels first, marked "Picked for You", e.g. `&pick=state-bird,phantom-of-the-opera`

**Instagram players:** every card in Featured Reels and Partner Work plays its reel
through Instagram's embed (from each reel's `url`). Players load once their tab is
open and you scroll near them. If Instagram is blocked, a card keeps its cover, which links to the reel.
Below about 380px, Instagram's player squeezes its header (a long audio name wraps
to three lines and runs into the video), so on a card narrower than 400px it's laid
out at 400px and scaled down to fit.

**Save as PDF** prints every reel's stats and notes, since the players and pop-ups don't print.

To preview locally: `cd docs && python3 -m http.server`, then open
`http://localhost:8000/media-kit/`.

# katiejk99.github.io

Katie's personal website, served from `docs/` at [katiek.im](https://katiek.im).

- `docs/index.html` – the whole site (single page, "field notes in a notebook" style)
- `docs/style.css` – styles
- `docs/icons/katie.jpg` – profile photo
- `docs/Katie_Kim_Resume.pdf` – resume linked from the site
- `docs/media-kit/` – the @hungy_kt media kit at [katiek.im/media-kit/](https://katiek.im/media-kit/) (below)

The old `work.html`, `projects.html`, `education.html` and `resume.html` pages redirect to the matching section so existing links keep working.

## Media kit (`docs/media-kit/`)

A standalone page for brand outreach. It isn't linked from the main site, and it
asks search engines not to index it (`noindex`), so it's reached by link.

| File | What goes in it |
|---|---|
| `data.js` | Every number and every featured reel: account stats, audience, the reels and their stats, partners, packages and rates |
| `notes.js` | Your written note on each reel, keyed by reel id. `==words==` highlights them; the first highlight also shows on the reel's card |
| `covers/` (create it) | Optional reel covers, 9:16 JPGs (about 720×1280, under 200 KB), named in each reel's `cover` |
| `index.html` | Page copy: headline, niche stickers, credentials, how-it-works steps |
| `kit.js`, `kit.css` | How it renders; builds on `../style.css` |

**To fill it in:** copy numbers from Instagram Insights (Professional Dashboard, last
90 days) into `data.js`, add one entry per reel you want to feature, then set
`sample: false`, which removes the "Sample Data" banner. Rates stay hidden
("Rates on Request") until `showRates: true`.

**Writing notes:** open `katiek.im/media-kit/?edit` (or the local copy), open a reel,
type in its note, select words and press **Highlight**. Drafts stay in that browser;
press **Copy notes.js** (or **Download notes.js**) and paste it over `docs/media-kit/notes.js`.

**Links to send:**

- `katiek.im/media-kit/` – the whole kit
- `katiek.im/media-kit/#reel-<id>` – opens one reel's stats and notes
- `katiek.im/media-kit/?for=Brand%20Name` – "Prepared for Brand Name", and the email button fills in the brand
- `katiek.im/media-kit/?for=Brand%20Name&pick=<id>,<id>` – those reels first, marked "Picked for You"

**Save as PDF** prints every reel's stats and notes, since the pop-ups don't print.

To preview locally: `cd docs && python3 -m http.server`, then open
`http://localhost:8000/media-kit/`.
